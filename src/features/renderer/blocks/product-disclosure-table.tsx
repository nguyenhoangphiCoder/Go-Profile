"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { isSafeColor } from "@/config/theme-tokens";

export interface ProductDisclosureItem {
  title: string;
  date: string;
  url: string;
  isVisible?: boolean;
}

export interface ProductDisclosurePayload {
  variant?: string;
  title?: string;
  subtitle?: string;
  pageSize?: number;
  colIndexLabel?: string;
  colTitleLabel?: string;
  colDateLabel?: string;
  prevPageLabel?: string;
  nextPageLabel?: string;
  emptyMessage?: string;
  showSearch?: boolean;
  searchPlaceholder?: string;
  headerBgColor?: string;
  headerTextColor?: string;
  accentColor?: string;
  maxWidthPx?: number;
  items?: ProductDisclosureItem[];
}

function normalizeVi(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function ProductDisclosureTableView({ payload }: { payload: ProductDisclosurePayload }) {
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const visibleAll = useMemo(
    () => (payload.items ?? []).filter((it) => it.isVisible !== false),
    [payload.items]
  );

  const items = useMemo(() => {
    const q = normalizeVi(query);
    if (!q) return visibleAll;
    return visibleAll.filter(
      (it) => normalizeVi(it.title).includes(q) || normalizeVi(it.date).includes(q)
    );
  }, [visibleAll, query]);

  const pageSize =
    typeof payload.pageSize === "number" && payload.pageSize > 0 ? payload.pageSize : 10;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const visibleItems = items.slice(startIdx, startIdx + pageSize);

  const headerBg = isSafeColor(payload.headerBgColor) ? payload.headerBgColor : "#000000";
  const headerText = isSafeColor(payload.headerTextColor) ? payload.headerTextColor : "#ffffff";
  const accentColor = isSafeColor(payload.accentColor) ? payload.accentColor : "#b7985b";
  const maxWidthPx =
    typeof payload.maxWidthPx === "number" &&
    payload.maxWidthPx >= 760 &&
    payload.maxWidthPx <= 1600
      ? payload.maxWidthPx
      : 1280;

  const goToPage = (p: number) => {
    const next = Math.max(1, Math.min(totalPages, p));
    setCurrentPage(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full bg-white text-black select-text">
      <div
        className="w-full mx-auto px-4 pt-10 md:pt-[64px] pb-14 md:pb-[76px]"
        style={{ maxWidth: `${maxWidthPx}px` }}
      >
        <div data-edit-section="settings" className="text-center mb-8 md:mb-[48px] space-y-3">
          <h1
            className="uppercase text-black font-extrabold text-[26px] sm:text-[34px] md:text-[42px] leading-[1.3] md:leading-[54px] tracking-[4px] sm:tracking-[7px] md:tracking-[10px]"
            style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
          >
            {payload.title || "CÔNG BỐ SẢN PHẨM"}
          </h1>
          {payload.subtitle?.trim() && (
            <p
              className="max-w-[720px] mx-auto text-[14.5px] leading-[1.7] text-[#555555]"
              style={{
                fontFamily:
                  'var(--font-open-sans), "Open Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
              }}
            >
              {payload.subtitle}
            </p>
          )}
        </div>

        {payload.showSearch && (
          <div className="max-w-[520px] mx-auto mb-6 relative">
            <Search className="w-4 h-4 text-[#777] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={
                payload.searchPlaceholder || "Tìm theo tên văn bản hoặc ngày công bố..."
              }
              className="w-full pl-10 pr-9 py-2.5 text-[14px] border border-[#d5d5d5] rounded-none bg-white text-black placeholder:text-[#888] outline-none focus:border-black transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCurrentPage(1);
                }}
                aria-label="Xóa tìm kiếm"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777] hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className="w-full overflow-x-auto">
          <table
            id="table-cbsp"
            className="w-full border-collapse"
            style={{
              fontFamily:
                'var(--font-open-sans), "Open Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
            }}
          >
            <thead data-edit-section="settings">
              <tr>
                <th
                  className="text-[15px] font-normal leading-[1.625] text-center p-[10px] border border-[#ddd] w-[68px] md:w-[82px]"
                  style={{ backgroundColor: headerBg, color: headerText }}
                >
                  {payload.colIndexLabel || "STT"}
                </th>
                <th
                  className="text-[15px] font-normal leading-[1.625] text-center p-[10px] border border-[#ddd]"
                  style={{ backgroundColor: headerBg, color: headerText }}
                >
                  {payload.colTitleLabel || "NỘI DUNG"}
                </th>
                <th
                  className="text-[15px] font-normal leading-[1.625] text-center p-[10px] border border-[#ddd] w-[140px] md:w-[275px]"
                  style={{ backgroundColor: headerBg, color: headerText }}
                >
                  {payload.colDateLabel || "NGÀY THÁNG NĂM"}
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="text-[14px] text-[#666666] text-center py-10 px-4 border border-[#ddd]"
                  >
                    {payload.emptyMessage || "Không tìm thấy văn bản công bố phù hợp."}
                  </td>
                </tr>
              ) : (
                visibleItems.map((item, idx) => (
                  <tr
                    key={`${startIdx + idx}-${item.title}`}
                    data-edit-section="docs"
                    data-edit-item={String(startIdx + idx)}
                    className="hover:bg-[#fafafa] transition-colors"
                  >
                    <td className="text-[15px] font-normal leading-[2.5] text-black text-center p-[10px] border border-[#ddd]">
                      {startIdx + idx + 1}
                    </td>
                    <td className="text-[15px] font-normal leading-[2.5] text-left p-[10px] border border-[#ddd]">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[#444444] hover:opacity-75 transition-opacity no-underline"
                      >
                        {item.title}
                      </a>
                    </td>
                    <td className="text-[15px] font-normal leading-[2.5] text-black text-center p-[10px] border border-[#ddd] whitespace-nowrap">
                      {item.date}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <nav
            id="pag-cbsp"
            aria-label="Phân trang công bố sản phẩm"
            className="mt-8 flex flex-wrap items-center justify-center"
            style={{
              fontFamily:
                'var(--font-open-sans), "Open Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
            }}
          >
            {safePage > 1 && (
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                className="inline-block text-[12px] font-bold leading-[19.5px] px-[15px] py-[10px] mx-[5px] mb-[5px] rounded-none text-black bg-transparent border-2 border-black/50 hover:border-black transition-colors cursor-pointer"
              >
                {payload.prevPageLabel || "« Trang trước"}
              </button>
            )}

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
              const isCurrent = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => goToPage(pageNum)}
                  aria-current={isCurrent ? "page" : undefined}
                  style={
                    isCurrent
                      ? { backgroundColor: accentColor, borderColor: accentColor }
                      : undefined
                  }
                  className={
                    isCurrent
                      ? "inline-block text-[12px] font-bold leading-[19.5px] px-[15px] py-[10px] mx-[5px] mb-[5px] rounded-none text-black border-2 cursor-default"
                      : "inline-block text-[12px] font-bold leading-[19.5px] px-[15px] py-[10px] mx-[5px] mb-[5px] rounded-none text-black bg-transparent border-2 border-black/50 hover:border-black transition-colors cursor-pointer"
                  }
                >
                  {pageNum}
                </button>
              );
            })}

            {safePage < totalPages && (
              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                className="inline-block text-[12px] font-bold leading-[19.5px] px-[15px] py-[10px] mx-[5px] mb-[5px] rounded-none text-black bg-transparent border-2 border-black/50 hover:border-black transition-colors cursor-pointer"
              >
                {payload.nextPageLabel || "Trang sau »"}
              </button>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
