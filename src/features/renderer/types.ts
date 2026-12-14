import type { ThemeTokens } from "@/config/theme-tokens";
import type { BlockType } from "@/features/pages/types";
import type { PublicBranchItem } from "@/features/branches/types";

/**
 * Dữ liệu chuẩn hoá mà bộ render dùng chung (PageRenderer) nhận vào.
 * Cả trang công khai (PublicPageDTO) lẫn bản xem trước trong editor (EditorBlockItem)
 * đều được chuyển về dạng này qua `adapters.ts`, để một khối chỉ cần render một lần.
 */
export interface RenderLink {
  /** page_link_id ở trang công khai; id placement ở editor. Dùng làm key và cho /r/{id}. */
  id: string;
  label: string;
  targetUrl: string;
  mediaUrl?: string | null;
}

export interface RenderBlock {
  id: string;
  type: BlockType;
  payload: Record<string, unknown>;
  links: RenderLink[];
}

/** "public": trang thật (link có href, ảnh ưu tiên tải). "preview": khung xem trước trong editor. */
export type RenderMode = "public" | "preview";

/** Biến thể bố cục (token `layout`). */
export type LayoutVariant = ThemeTokens["layout"];

export interface RenderContext {
  mode: RenderMode;
  tokens: ThemeTokens;
  variant: LayoutVariant;
  pageTitle: string;
  currentSlug?: string;
  branches?: PublicBranchItem[];
}

export interface BlockRenderProps {
  block: RenderBlock;
  ctx: RenderContext;
}

/** Gợi ý mục con đang được click trên khung Live Preview để tự chuyển Tab / focus ô nhập. */
export interface PreviewFocusHint {
  section?: string;
  item?: string;
  field?: string;
}

export interface PreviewFocusTarget extends PreviewFocusHint {
  blockId: string;
  token: number;
}
