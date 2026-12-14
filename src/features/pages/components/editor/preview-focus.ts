/**
 * Tiện ích đồng bộ focus 2 chiều giữa Live Preview ↔ Form cấu hình Admin.
 */

/** Cuộn khung Live Preview đến đúng section tương ứng khi Admin đổi Tab/Accordion ở cột trái. */
export function scrollPreviewToSection(section: string) {
  if (typeof document === "undefined" || !section) return;
  const el = document.querySelector<HTMLElement>(
    `[data-preview-root] [data-edit-section="${CSS.escape(section)}"]`
  );
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/** Cuộn tới ô nhập/vùng tương ứng trong cột cấu hình Admin và nháy viền focus nổi bật. */
export function focusEditorField(blockId: string, field?: string) {
  if (typeof document === "undefined") return;
  const root = document.getElementById(`block-editor-${blockId}`);
  if (!root) return;

  const target = field
    ? root.querySelector<HTMLElement>(`[data-editor-field="${CSS.escape(field)}"]`)
    : null;

  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.remove("gp-editor-focus-flash");
    void target.offsetWidth;
    target.classList.add("gp-editor-focus-flash");

    const focusable = target.matches("input, textarea, select")
      ? target
      : target.querySelector<HTMLElement>("input:not([type=hidden]), textarea, select");
    if (focusable) {
      focusable.focus({ preventScroll: true });
    }
    return;
  }

  root.scrollIntoView({ behavior: "smooth", block: "start" });
}
