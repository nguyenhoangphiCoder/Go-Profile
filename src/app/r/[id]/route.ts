import { NextRequest, NextResponse } from "next/server";
import { resolveAndRecordClick } from "@/features/public/queries";
import { shouldSkipClickTracking } from "@/features/public/bot-detector";

interface RouteProps {
  params: Promise<{
    id: string;
  }>;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

function resolveSafeRedirectLocation(rawTarget: string, origin: string): string | null {
  const target = rawTarget.trim();
  if (/[\r\n\u0000-\u001f]/.test(target)) return null;
  if (/^https?:\/\//i.test(target)) return target;
  if (target.startsWith("/") && !target.startsWith("//")) {
    return new URL(target, origin).toString();
  }
  if (/^(tel|mailto):/i.test(target)) return target;
  return null;
}

export async function GET(req: NextRequest, { params }: RouteProps) {
  const { id } = await params;

  if (!id || !UUID_REGEX.test(id)) {
    return new NextResponse("Liên kết không hợp lệ", { status: 404 });
  }

  const userAgent = req.headers.get("user-agent");
  const skipTracking = shouldSkipClickTracking(req.method, req.headers, userAgent);

  const result = await resolveAndRecordClick(id, skipTracking);

  if (!result.valid || !result.targetUrl) {
    return new NextResponse("Liên kết không tồn tại hoặc đã ngừng hoạt động", {
      status: 404,
      headers: NO_CACHE_HEADERS,
    });
  }

  // Chế độ ghi nhận click ngầm (dùng cho nút số điện thoại mở bảng chọn Gọi / Zalo)
  if (req.nextUrl.searchParams.get("track") === "1") {
    return new NextResponse(null, {
      status: 204,
      headers: NO_CACHE_HEADERS,
    });
  }

  // Chuyển hướng tạm thời HTTP 307 bảo toàn method và không lưu cache (P07.05)
  const location = resolveSafeRedirectLocation(result.targetUrl, req.nextUrl.origin);
  if (!location) {
    return new NextResponse("Đích chuyển hướng không hợp lệ", {
      status: 400,
      headers: NO_CACHE_HEADERS,
    });
  }

  if (/^https?:\/\//i.test(location)) {
    return NextResponse.redirect(location, {
      status: 307,
      headers: NO_CACHE_HEADERS,
    });
  }

  return new NextResponse(null, {
    status: 307,
    headers: {
      ...NO_CACHE_HEADERS,
      Location: location,
    },
  });
}

export async function HEAD(req: NextRequest, { params }: RouteProps) {
  const { id } = await params;

  if (!id || !UUID_REGEX.test(id)) {
    return new NextResponse(null, { status: 404 });
  }

  // Phương thức HEAD: luôn bỏ qua việc ghi nhận click (P07.07)
  const result = await resolveAndRecordClick(id, true);

  if (!result.valid || !result.targetUrl) {
    return new NextResponse(null, { status: 404, headers: NO_CACHE_HEADERS });
  }

  const location = resolveSafeRedirectLocation(result.targetUrl, req.nextUrl.origin);
  if (!location) {
    return new NextResponse(null, { status: 400, headers: NO_CACHE_HEADERS });
  }

  return new NextResponse(null, {
    status: 307,
    headers: {
      ...NO_CACHE_HEADERS,
      Location: location,
    },
  });
}
