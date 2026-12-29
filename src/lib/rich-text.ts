import { FONT_IDS, FONT_STACKS, isSafeColor, type FontId } from "@/config/theme-tokens";

const ALLOWED_TAGS = new Set([
  "h2",
  "h3",
  "h4",
  "p",
  "div",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "span",
  "ul",
  "ol",
  "li",
  "a",
]);

const VOID_TAGS = new Set(["br"]);

const SAFE_ALIGN = new Set(["left", "center", "right", "justify"]);
const SAFE_FONT_WEIGHT = new Set([
  "normal",
  "bold",
  "bolder",
  "lighter",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
]);
const SAFE_FONT_STYLE = new Set(["normal", "italic", "oblique"]);
const SAFE_TEXT_DECORATION_TOKENS = new Set(["none", "underline", "line-through"]);

/** Kiểm tra chuỗi có chứa thẻ HTML định dạng hay chỉ là văn bản thuần cũ. */
export function isRichTextHtml(input: string | null | undefined): boolean {
  if (!input) return false;
  return /<\/?(?:h2|h3|h4|p|div|br|strong|b|em|i|u|s|strike|span|ul|ol|li|a)\b[^>]*>/i.test(input);
}

/** Escape HTML cơ bản khi chuyển văn bản thuần sang HTML ban đầu cho editor. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Chuyển nội dung cũ (plain text có \n) sang HTML sạch để hiển thị trong RichTextEditor. */
export function toEditorHtml(value: string | null | undefined): string {
  if (!value) return "";
  if (isRichTextHtml(value)) return sanitizeRichTextHtml(value);
  return value
    .split("\n")
    .map((line) => (line.trim() === "" ? "<p><br></p>" : `<p>${escapeHtml(line)}</p>`))
    .join("");
}

/** Chỉ giữ lại các thuộc tính CSS inline an toàn (color, font-size, font-family, text-align). */
function sanitizeStyleAttr(rawStyle: string): string {
  const safeParts: string[] = [];
  const declarations = rawStyle.split(";");

  for (const decl of declarations) {
    const colonIdx = decl.indexOf(":");
    if (colonIdx === -1) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    if (!val || /url\s*\(|expression\s*\(|javascript:/i.test(val)) continue;

    if (prop === "color" && isSafeColor(val)) {
      safeParts.push(`color: ${val}`);
    } else if (prop === "text-align" && SAFE_ALIGN.has(val.toLowerCase())) {
      safeParts.push(`text-align: ${val.toLowerCase()}`);
    } else if (prop === "font-weight" && SAFE_FONT_WEIGHT.has(val.toLowerCase())) {
      safeParts.push(`font-weight: ${val.toLowerCase()}`);
    } else if (prop === "font-style" && SAFE_FONT_STYLE.has(val.toLowerCase())) {
      safeParts.push(`font-style: ${val.toLowerCase()}`);
    } else if (prop === "text-decoration" || prop === "text-decoration-line") {
      const tokens = val
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => SAFE_TEXT_DECORATION_TOKENS.has(t));
      if (tokens.length > 0) {
        safeParts.push(`${prop}: ${tokens.join(" ")}`);
      }
    } else if (prop === "font-size") {
      const m = val.match(/^(\d{1,2}(?:\.\d+)?)\s*px$/i);
      if (m) {
        const num = Math.min(40, Math.max(10, parseFloat(m[1])));
        safeParts.push(`font-size: ${num}px`);
      }
    } else if (prop === "font-family") {
      // Cho phép var(--font-...) thuộc danh sách FONT_IDS hoặc tên font an toàn (chữ cái, số, khoảng trắng, dấu phẩy, gạch nối)
      const matchedFontId = (FONT_IDS as readonly string[]).find(
        (id) => val.includes(`--font-${id}`) || val.toLowerCase().includes(id.replace(/-/g, " "))
      ) as FontId | undefined;
      if (matchedFontId) {
        safeParts.push(`font-family: ${FONT_STACKS[matchedFontId]}`);
      } else if (/^[a-zA-Z0-9\s,'-]+$/.test(val) && val.length <= 120) {
        safeParts.push(`font-family: ${val}`);
      }
    }
  }

  return safeParts.join("; ");
}

function safeFromCodePoint(cp: number): string {
  if (!Number.isInteger(cp) || cp < 0 || cp > 0x10ffff) return "";
  return String.fromCodePoint(cp);
}

function sanitizeHref(rawHref: string): string | null {
  const decoded = rawHref
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) =>
      safeFromCodePoint(Number.parseInt(hex, 16) || 0)
    )
    .replace(/&#([0-9]+);?/g, (_, dec: string) => safeFromCodePoint(Number.parseInt(dec, 10) || 0))
    .replace(/[\u0000-\u001f\u007f]+/g, "")
    .trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(decoded)) {
    return decoded.replace(/"/g, "%22");
  }
  return null;
}

const FORBIDDEN_CONTENT_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "template",
  "noscript",
]);

function escapeAttrValue(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function parseAttributes(rawAttrs: string): Map<string, string> {
  const attrs = new Map<string, string>();
  let i = 0;
  const len = rawAttrs.length;

  while (i < len) {
    while (i < len && /\s/.test(rawAttrs[i])) i++;
    if (i >= len) break;

    const nameStart = i;
    while (i < len && !/[\s=/>]/.test(rawAttrs[i])) i++;
    const name = rawAttrs.slice(nameStart, i).toLowerCase();
    if (!name) {
      i++;
      continue;
    }

    while (i < len && /\s/.test(rawAttrs[i])) i++;
    let value = "";
    if (i < len && rawAttrs[i] === "=") {
      i++;
      while (i < len && /\s/.test(rawAttrs[i])) i++;
      if (i < len && (rawAttrs[i] === '"' || rawAttrs[i] === "'")) {
        const quote = rawAttrs[i++];
        const valStart = i;
        while (i < len && rawAttrs[i] !== quote) i++;
        value = rawAttrs.slice(valStart, i);
        if (i < len && rawAttrs[i] === quote) i++;
      } else {
        const valStart = i;
        while (i < len && !/[\s>]/.test(rawAttrs[i])) i++;
        value = rawAttrs.slice(valStart, i);
      }
    }

    if (!attrs.has(name)) {
      attrs.set(name, value);
    }
  }

  return attrs;
}

/**
 * Làm sạch HTML rich text bằng bộ phân tích từ vựng trạng thái (state-machine tokenizer)
 * theo whitelist chặt (dùng được cả phía client và server SSR).
 * Xử lý an toàn dấu `>` nằm trong giá trị thuộc tính, thẻ nguy hiểm không đóng, lồng thẻ bất thường,
 * sự kiện on*, URL javascript:, và CSS nguy hiểm.
 */
export function sanitizeRichTextHtml(html: string): string {
  if (!html) return "";

  const out: string[] = [];
  const openStack: string[] = [];
  let skipUntilTag: string | null = null;
  let i = 0;
  const len = html.length;

  while (i < len) {
    const lt = html.indexOf("<", i);
    if (lt === -1) {
      if (!skipUntilTag) {
        out.push(html.slice(i).replace(/>/g, "&gt;"));
      }
      break;
    }

    if (lt > i && !skipUntilTag) {
      out.push(html.slice(i, lt).replace(/>/g, "&gt;"));
    }

    // Bỏ qua HTML comment <!-- ... -->
    if (html.startsWith("<!--", lt)) {
      const endComment = html.indexOf("-->", lt + 4);
      i = endComment === -1 ? len : endComment + 3;
      continue;
    }

    // Tìm dấu `>` kết thúc thẻ, tôn trọng dấu nháy đơn / nháy kép trong thuộc tính
    let j = lt + 1;
    let quote: string | null = null;
    while (j < len) {
      const ch = html[j];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        break;
      }
      j++;
    }

    if (j >= len) {
      // Thẻ mở không có dấu `>` đóng -> bỏ qua phần còn lại nếu đang ở thẻ nguy hiểm, ngược lại escape
      if (!skipUntilTag) {
        out.push(escapeHtml(html.slice(lt)));
      }
      break;
    }

    const token = html.slice(lt + 1, j).trim();
    i = j + 1;

    if (!token) continue;

    const isClosing = token.startsWith("/");
    const tagMatch = token.match(/^\/?\s*([a-zA-Z][a-zA-Z0-9]*)\b([\s\S]*)$/);
    if (!tagMatch) continue;

    const tag = tagMatch[1].toLowerCase();
    const rawAttrs = tagMatch[2] || "";

    if (skipUntilTag) {
      if (isClosing && tag === skipUntilTag) {
        skipUntilTag = null;
      }
      continue;
    }

    if (FORBIDDEN_CONTENT_TAGS.has(tag)) {
      if (!isClosing && !rawAttrs.trim().endsWith("/")) {
        skipUntilTag = tag;
      }
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) continue;

    if (isClosing) {
      if (VOID_TAGS.has(tag)) continue;
      const idx = openStack.lastIndexOf(tag);
      if (idx !== -1) {
        while (openStack.length > idx) {
          out.push(`</${openStack.pop()}>`);
        }
      }
      continue;
    }

    if (VOID_TAGS.has(tag)) {
      out.push(`<${tag}>`);
      continue;
    }

    const attrs = parseAttributes(rawAttrs);
    const keptAttrs: string[] = [];

    if (tag === "a") {
      const rawHref = attrs.get("href") ?? "";
      const safeHref = sanitizeHref(rawHref);
      if (safeHref) {
        keptAttrs.push(`href="${escapeAttrValue(safeHref)}"`);
        if (/^https?:\/\//i.test(safeHref)) {
          keptAttrs.push('target="_blank"');
          keptAttrs.push('rel="noopener noreferrer"');
        }
      }
    }

    const rawStyle = attrs.get("style") ?? "";
    const rawAlign = (attrs.get("align") ?? "").trim().toLowerCase();
    let combinedStyle = rawStyle;
    if (rawAlign && SAFE_ALIGN.has(rawAlign) && !/text-align\s*:/i.test(combinedStyle)) {
      combinedStyle = combinedStyle
        ? `${combinedStyle}; text-align: ${rawAlign}`
        : `text-align: ${rawAlign}`;
    }
    if (combinedStyle) {
      const safeStyle = sanitizeStyleAttr(combinedStyle);
      if (safeStyle) {
        keptAttrs.push(`style="${escapeAttrValue(safeStyle)}"`);
      }
    }

    out.push(keptAttrs.length > 0 ? `<${tag} ${keptAttrs.join(" ")}>` : `<${tag}>`);
    openStack.push(tag);
  }

  // Đóng sạch mọi thẻ còn mở để tránh vỡ layout hoặc mutation XSS
  while (openStack.length > 0) {
    out.push(`</${openStack.pop()}>`);
  }

  return out.join("");
}

/** Tính số từ & số ký tự hiển thị thực tế (không tính thẻ HTML). */
export function countRichTextStats(value: string | null | undefined): {
  words: number;
  chars: number;
} {
  if (!value) return { words: 0, chars: 0 };
  const plain = value
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(?:p|div|li)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();

  if (!plain) return { words: 0, chars: 0 };
  return {
    words: plain.split(/\s+/).filter(Boolean).length,
    chars: plain.length,
  };
}
