"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  X,
  Send,
  RotateCcw,
  Copy,
  Check,
  ArrowUpRight,
  Loader2,
  BookOpen,
  PenLine,
} from "lucide-react";
import { getSuggestedPrompts } from "@/features/ai-assistant/knowledge-base";
import type { AiGuideResponse, AiQuickLink } from "@/features/ai-assistant/schemas";

interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  quickLinks?: AiQuickLink[];
  isError?: boolean;
}

interface AiGuideWidgetProps {
  workspaceName: string;
}

/**
 * Render markdown nhẹ (đậm, mã inline, danh sách) an toàn bằng React node,
 * không dùng dangerouslySetInnerHTML.
 */
function renderInlineFormatting(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-neutral-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-neutral-800 border border-neutral-200/70"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function RichReplyText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed text-neutral-700">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={i} className="h-1" />;
        }
        if (/^[-•*]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-1.5 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600/70" />
              <span className="flex-1">
                {renderInlineFormatting(trimmed.replace(/^[-•*]\s+/, ""))}
              </span>
            </div>
          );
        }
        const numberedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (numberedMatch) {
          return (
            <div key={i} className="flex items-start gap-1.5 pl-0.5">
              <span className="shrink-0 font-semibold text-amber-700">{numberedMatch[1]}</span>
              <span className="flex-1">{renderInlineFormatting(numberedMatch[2])}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineFormatting(trimmed)}</p>;
      })}
    </div>
  );
}

export function AiGuideWidget({ workspaceName }: AiGuideWidgetProps) {
  const pathname = usePathname() || "/admin";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const msgSeqRef = useRef(0);

  const nextId = (prefix: string) => {
    msgSeqRef.current += 1;
    return `${prefix}-${msgSeqRef.current}`;
  };

  const suggestions = getSuggestedPrompts(pathname);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  async function sendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessageItem = {
      id: nextId("u"),
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const payloadMessages = nextHistory
        .filter((m) => !m.isError)
        .slice(-14)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/admin/ai-guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payloadMessages,
          pathname,
        }),
      });

      const data = (await res.json().catch(() => null)) as
        (AiGuideResponse & { error?: string }) | null;

      if (!res.ok || !data?.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId("e"),
            role: "assistant",
            content:
              data?.error ||
              "Không thể kết nối Trợ lý AI lúc này. Bạn vui lòng thử lại sau ít giây.",
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: nextId("a"),
          role: "assistant",
          content: data.reply,
          quickLinks: data.quickLinks,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("e"),
          role: "assistant",
          content: "Mất kết nối mạng khi gọi Trợ lý AI. Vui lòng thử lại.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendPrompt(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt(input);
    }
  }

  async function handleCopy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      // Clipboard API có thể bị chặn ở trình duyệt không có quyền
    }
  }

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở Trợ lý AI hướng dẫn sử dụng"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 ring-1 ring-white/20 transition-all hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-sky-200" />
          <span>Trợ lý AI</span>
        </button>
      ) : (
        <aside
          aria-label="Trợ lý AI Gờ Càfê CMS"
          className="fixed bottom-4 right-4 z-40 flex h-[min(600px,calc(100vh-5rem))] w-[min(410px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl shadow-neutral-900/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-blue-700 bg-blue-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                <Sparkles className="h-4 w-4 text-sky-100" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="truncate text-sm font-semibold">Trợ lý AI CMS</h2>
                  <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                    {workspaceName}
                  </span>
                </div>
                <p className="truncate text-[11px] text-neutral-300">
                  Hướng dẫn thao tác &amp; viết nội dung chuẩn Gờ Càfê
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  title="Bắt đầu cuộc trò chuyện mới"
                  className="rounded-lg p-1.5 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Đóng Trợ lý AI"
                className="rounded-lg p-1.5 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-neutral-50/70 px-3.5 py-3.5 space-y-3">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-neutral-200/80 bg-white p-3.5 shadow-xs">
                  <p className="text-[13px] font-medium text-neutral-900">
                    Chào bạn! Mình là Trợ lý AI của Gờ Càfê CMS.
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                    Bạn có thể hỏi cách sửa bất kỳ phần nào trên website, hoặc nhờ mình viết nhanh
                    mô tả món ăn, tiêu đề SEO và tin phản hồi khách hàng.
                  </p>
                </div>

                <div>
                  <p className="mb-2 px-0.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                    Gợi ý nhanh cho trang hiện tại
                  </p>
                  <div className="space-y-1.5">
                    {suggestions.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => void sendPrompt(item.prompt)}
                        className="group flex w-full items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-left transition-all hover:border-amber-400 hover:bg-amber-50/40"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item.kind === "write" ? (
                            <PenLine className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                          ) : (
                            <BookOpen className="h-3.5 w-3.5 shrink-0 text-neutral-500 group-hover:text-amber-600" />
                          )}
                          <span className="truncate text-xs font-medium text-neutral-800">
                            {item.label}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-md bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-500 group-hover:bg-amber-100 group-hover:text-amber-800">
                          {item.kind === "write" ? "Viết bài" : "Hướng dẫn"}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  {msg.role === "user" ? (
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-blue-600 px-3.5 py-2.5 text-[13px] leading-relaxed text-white shadow-xs">
                      {msg.content}
                    </div>
                  ) : (
                    <div
                      className={`max-w-[92%] rounded-2xl rounded-bl-sm border px-3.5 py-3 shadow-xs ${
                        msg.isError
                          ? "border-red-200 bg-red-50/80 text-red-800"
                          : "border-neutral-200 bg-white"
                      }`}
                    >
                      <RichReplyText text={msg.content} />

                      {/* Quick navigation links */}
                      {msg.quickLinks && msg.quickLinks.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-neutral-100 pt-2.5">
                          {msg.quickLinks.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900 transition-colors hover:bg-amber-100"
                            >
                              <span>{link.label}</span>
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* Copy button for assistant reply */}
                      {!msg.isError && (
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" />
                                <span className="text-emerald-700">Đã chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Sao chép</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-3.5 py-2.5 text-xs text-neutral-500 shadow-xs">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
                  <span>Trợ lý AI đang trả lời...</span>
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Composer */}
          <form onSubmit={handleSubmit} className="border-t border-neutral-200 bg-white p-3">
            <div className="flex items-end gap-2 rounded-xl border border-neutral-200 bg-neutral-50/70 px-3 py-2 focus-within:border-neutral-900 focus-within:bg-white transition-colors">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={2000}
                placeholder="Hỏi cách sửa web hoặc nhờ viết mô tả..."
                className="max-h-24 min-h-[22px] flex-1 resize-none bg-transparent text-[13px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Gửi câu hỏi"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-neutral-300 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1.5 text-center text-[10px] text-neutral-400">
              Nhấn Enter để gửi · Shift+Enter để xuống dòng
            </p>
          </form>
        </aside>
      )}
    </>
  );
}
