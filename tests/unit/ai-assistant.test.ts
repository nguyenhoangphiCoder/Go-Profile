import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { aiGuideRequestSchema } from "@/features/ai-assistant/schemas";
import {
  buildSystemInstruction,
  extractQuickLinks,
  getRouteContextHint,
  getSuggestedPrompts,
} from "@/features/ai-assistant/knowledge-base";

const mockGetWorkspaceContext = vi.fn();

vi.mock("@/features/workspace/context", () => ({
  getWorkspaceContext: () => mockGetWorkspaceContext(),
}));

describe("AI Assistant Schemas & Knowledge Base", () => {
  it("validates a valid request payload", () => {
    const result = aiGuideRequestSchema.safeParse({
      messages: [{ role: "user", content: "Cách sửa menu?" }],
      pathname: "/admin/pages",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty messages or overly long content", () => {
    expect(
      aiGuideRequestSchema.safeParse({
        messages: [],
      }).success
    ).toBe(false);

    expect(
      aiGuideRequestSchema.safeParse({
        messages: [{ role: "user", content: "   " }],
      }).success
    ).toBe(false);

    expect(
      aiGuideRequestSchema.safeParse({
        messages: [{ role: "user", content: "a".repeat(2001) }],
      }).success
    ).toBe(false);
  });

  it("extracts only whitelisted /admin quick links and strips unsafe URLs", () => {
    const raw = [
      "Bạn vào mục cấu hình website để đổi số điện thoại theo từng trang.",
      "[LINK:/admin/site|Mở Cấu hình Website]",
      "[LINK:/admin/site|Trùng lặp]",
      "[LINK:https://evil.example.com|Link lạ]",
      "[LINK:/admin/branches|Quản lý Chi nhánh]",
    ].join("\n");

    const { reply, quickLinks } = extractQuickLinks(raw);

    expect(reply).toBe("Bạn vào mục cấu hình website để đổi số điện thoại theo từng trang.");
    expect(quickLinks).toEqual([
      { href: "/admin/site", label: "Mở Cấu hình Website" },
      { href: "/admin/branches", label: "Quản lý Chi nhánh" },
    ]);
  });

  it("returns contextual route hints and suggested prompts", () => {
    expect(getRouteContextHint("/admin/pages/abc-123")).toContain("Page Editor");
    expect(getRouteContextHint("/admin/site")).toContain("Menu 2 cấp");
    expect(getSuggestedPrompts("/admin/pages/abc-123").some((p) => p.kind === "write")).toBe(true);
    expect(getSuggestedPrompts("/admin/branches").length).toBeGreaterThan(0);

    const sysPrompt = buildSystemInstruction({
      pathname: "/admin/site",
      workspaceName: "Gờ Càfê",
      roleLabel: "Chủ sở hữu (Owner)",
    });
    expect(sysPrompt).toContain("Gờ Càfê");
    expect(sysPrompt).toContain("/admin/site");
    expect(sysPrompt).toContain("info@go-cafe.com");
  });
});

describe("POST /api/admin/ai-guide", () => {
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    mockGetWorkspaceContext.mockReset();
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    if (originalGeminiKey !== undefined) {
      process.env.GEMINI_API_KEY = originalGeminiKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });

  it("returns 401 when user is not authenticated", async () => {
    mockGetWorkspaceContext.mockResolvedValue(null);
    const { POST } = await import("@/app/api/admin/ai-guide/route");

    const req = new Request("http://localhost/api/admin/ai-guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Chào AI" }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 when payload is invalid", async () => {
    mockGetWorkspaceContext.mockResolvedValue({
      user: { userId: "user-1", email: "admin@go-cafe.com", displayName: "Admin" },
      isPlatformAdmin: true,
      workspace: { id: "ws-1", name: "Gờ Càfê" },
      role: "owner",
      workspaces: [],
    });

    const { POST } = await import("@/app/api/admin/ai-guide/route");

    const req = new Request("http://localhost/api/admin/ai-guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [] }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns graceful unconfigured guide when GEMINI_API_KEY is not set", async () => {
    mockGetWorkspaceContext.mockResolvedValue({
      user: { userId: "user-1", email: "admin@go-cafe.com", displayName: "Admin" },
      isPlatformAdmin: true,
      workspace: { id: "ws-1", name: "Gờ Càfê" },
      role: "owner",
      workspaces: [],
    });

    const { POST } = await import("@/app/api/admin/ai-guide/route");

    const req = new Request("http://localhost/api/admin/ai-guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "user", content: "Cách sửa menu?" }],
        pathname: "/admin/pages",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.configured).toBe(false);
    expect(data.reply).toContain("GEMINI_API_KEY");
    expect(data.quickLinks).toEqual([{ href: "/admin/guide", label: "Mở Cẩm nang hướng dẫn" }]);
  });
});
