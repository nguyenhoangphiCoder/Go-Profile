"use client";

import { useMemo, useState } from "react";

export interface ProductDisclosureItem {
  title: string;
  date: string;
  url: string;
  isVisible?: boolean;
}

export interface ProductDisclosurePayload {
  variant?: string;
  title?: string;
  pageSize?: number;
  items?: ProductDisclosureItem[];
}

export function ProductDisclosureTableView({ payload }: { payload: ProductDisclosurePayload }) {
  const items = useMemo(
    () => (payload.items ?? []).filter((it) => it.isVisible !== false),
    [payload.items]
  );
  const pageSize =
    typeof payload.pageSize === "number" && payload.pageSize > 0 ? payload.pageSize : 10;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const [currentPage, setCurrentPage] = useState(1);

  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const visibleItems = items.slice(startIdx, startIdx + pageSize);

  const goToPage = (p: number) => {
    const next = Math.max(1, Math.min(totalPages, p));
    setCurrentPage(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full bg-white text-black select-text">
      <div className="w-full max-w-[1280px] mx-auto px-4 pt-10 md:pt-[64px] pb-14 md:pb-[76px]">
        <h1
          className="text-center uppercase text-black font-extrabold text-[26px] sm:text-[34px] md:text-[42px] leading-[1.3] md:leading-[54px] tracking-[4px] sm:tracking-[7px] md:tracking-[10px] mb-8 md:mb-[48px]"
          style={{ fontFamily: 'var(--font-josefin-sans), "Josefin Sans", sans-serif' }}
        >
          {payload.title || "CÔNG BỐ SẢN PHẨM"}
        </h1>

        <div className="w-full overflow-x-auto">
          <table
            id="table-cbsp"
            className="w-full border-collapse"
            style={{
              fontFamily:
                'var(--font-open-sans), "Open Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
            }}
          >
            <thead>
              <tr>
                <th className="bg-black text-white text-[15px] font-normal leading-[1.625] text-center p-[10px] border border-[#ddd] w-[68px] md:w-[82px]">
                  STT
                </th>
                <th className="bg-black text-white text-[15px] font-normal leading-[1.625] text-center p-[10px] border border-[#ddd]">
                  NỘI DUNG
                </th>
                <th className="bg-black text-white text-[15px] font-normal leading-[1.625] text-center p-[10px] border border-[#ddd] w-[140px] md:w-[275px]">
                  NGÀY THÁNG NĂM
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item, idx) => (
                <tr key={`${startIdx + idx}-${item.title}`} className="hover:bg-[#fafafa] transition-colors">
                  <td className="text-[15px] font-normal leading-[2.5] text-black text-center p-[10px] border border-[#ddd]">
                    {idx + 1}
                  </td>
                  <td className="text-[15px] font-normal leading-[2.5] text-left p-[10px] border border-[#ddd]">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-[#444444] hover:text-[#b7985b] transition-colors no-underline"
                    >
                      {item.title}
                    </a>
                  </td>
                  <td className="text-[15px] font-normal leading-[2.5] text-black text-center p-[10px] border border-[#ddd] whitespace-nowrap">
                    {item.date}
                  </td>
                </tr>
              ))}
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
                « Trang trước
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
                  className={
                    isCurrent
                      ? "inline-block text-[12px] font-bold leading-[19.5px] px-[15px] py-[10px] mx-[5px] mb-[5px] rounded-none text-black bg-[#b7985b] border-2 border-[#b7985b] cursor-default"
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
                Trang sau »
              </button>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
