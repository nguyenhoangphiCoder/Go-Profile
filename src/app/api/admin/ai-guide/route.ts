import { NextResponse } from "next/server";
import { getWorkspaceContext } from "@/features/workspace/context";
import { aiGuideRequestSchema, type AiGuideResponse } from "@/features/ai-assistant/schemas";
import { buildSystemInstruction, extractQuickLinks } from "@/features/ai-assistant/knowledge-base";

const DEFAULT_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
] as const;
const RATE_LIMIT_MAX_REQUESTS = 30;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 giờ

/**
 * Giới hạn tần suất đơn giản theo từng user trong bộ nhớ tiến trình
 * để bảo vệ quota Gemini API khỏi spam ngoài ý muốn.
 */
const userRequestTimestamps = new Map<string, number[]>();

function checkRateLimit(userId: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (userRequestTimestamps.get(userId) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    userRequestTimestamps.set(userId, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  userRequestTimestamps.set(userId, recent);
  return { allowed: true };
}

function getRoleLabel(isPlatformAdmin: boolean, role: string | null): string {
  if (isPlatformAdmin) return "Quản trị hệ thống (Platform Admin)";
  switch (role) {
    case "owner":
      return "Chủ sở hữu (Owner)";
    case "admin":
      return "Quản trị viên (Admin)";
    case "editor":
      return "Biên tập viên (Editor)";
    case "viewer":
      return "Chỉ xem (Viewer)";
    default:
      return "Thành viên";
  }
}

interface GeminiCandidatePart {
  text?: string;
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: GeminiCandidatePart[];
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

export async function POST(request: Request) {
  const ctx = await getWorkspaceContext();
  if (!ctx) {
    return NextResponse.json(
      { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const parsed = aiGuideRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Yêu cầu không hợp lệ." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const response: AiGuideResponse = {
      configured: false,
      reply:
        "Trợ lý AI chưa được kết nối **GEMINI_API_KEY** trên máy chủ.\n\n" +
        "**Cách kích hoạt trong 2 phút (miễn phí):**\n" +
        "1. Truy cập `aistudio.google.com/apikey` và tạo 1 API Key miễn phí.\n" +
        "2. Vào **Vercel → Settings → Environment Variables**, thêm biến `GEMINI_API_KEY` (chọn Production & Secret).\n" +
        "3. Bấm **Redeploy** là Trợ lý AI sẽ hoạt động ngay.\n\n" +
        "Trong lúc chờ kích hoạt, bạn có thể xem nhanh tài liệu hướng dẫn tích hợp sẵn bên dưới.",
      quickLinks: [{ href: "/admin/guide", label: "Mở Cẩm nang hướng dẫn" }],
    };
    return NextResponse.json(response, { status: 200 });
  }

  const rate = checkRateLimit(ctx.user.userId);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã hỏi quá ${RATE_LIMIT_MAX_REQUESTS} lượt trong 1 giờ. Vui lòng thử lại sau ít phút.`,
      },
      {
        status: 429,
        headers: rate.retryAfterSeconds
          ? { "Retry-After": String(rate.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const { messages, pathname } = parsed.data;
  const configuredModel = process.env.GEMINI_MODEL?.trim();
  const candidateModels = configuredModel ? [configuredModel] : [...DEFAULT_GEMINI_MODELS];
  const systemInstruction = buildSystemInstruction({
    pathname,
    workspaceName: ctx.workspace?.name ?? "Gờ Càfê",
    roleLabel: getRoleLabel(ctx.isPlatformAdmin, ctx.role),
  });

  const contents = messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  try {
    let lastErrorStatus = 502;
    let lastErrorMessage = "Trợ lý AI tạm thời không phản hồi. Vui lòng thử lại.";

    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 1200,
          },
        }),
        signal: AbortSignal.timeout(25_000),
      });

      const data = (await res.json().catch(() => null)) as GeminiResponsePayload | null;

      if (!res.ok) {
        const apiMsg = data?.error?.message || "";
        const isModelUnavailable =
          res.status === 404 ||
          /no longer available|not found|not supported/i.test(apiMsg);

        if (isModelUnavailable && candidateModels.length > 1) {
          lastErrorStatus = 502;
          lastErrorMessage = apiMsg || lastErrorMessage;
          continue;
        }

        if (res.status === 429) {
          return NextResponse.json(
            { error: "Trợ lý AI đang đạt giới hạn lượt gọi tạm thời. Vui lòng thử lại sau 1 phút." },
            { status: 429 }
          );
        }
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          return NextResponse.json(
            {
              error:
                "Không thể kết nối Gemini API (API Key chưa hợp lệ hoặc chưa bật quyền). Vui lòng kiểm tra lại GEMINI_API_KEY trên Vercel.",
            },
            { status: 502 }
          );
        }
        lastErrorStatus = 502;
        lastErrorMessage = apiMsg || lastErrorMessage;
        break;
      }

      const rawText = (data?.candidates?.[0]?.content?.parts ?? [])
        .map((p) => p.text ?? "")
        .join("")
        .trim();

      if (!rawText) {
        return NextResponse.json(
          { error: "Trợ lý AI chưa tạo được câu trả lời. Bạn hãy thử diễn đạt lại câu hỏi nhé." },
          { status: 502 }
        );
      }

      const { reply, quickLinks } = extractQuickLinks(rawText);

      const payload: AiGuideResponse = {
        reply,
        quickLinks,
        configured: true,
        model,
      };

      return NextResponse.json(payload, { status: 200 });
    }

    return NextResponse.json({ error: lastErrorMessage }, { status: lastErrorStatus });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    return NextResponse.json(
      {
        error: isTimeout
          ? "Trợ lý AI phản hồi quá lâu. Vui lòng thử lại câu hỏi ngắn hơn."
          : "Không thể kết nối đến dịch vụ AI. Vui lòng kiểm tra mạng và thử lại.",
      },
      { status: 504 }
    );
  }
}
