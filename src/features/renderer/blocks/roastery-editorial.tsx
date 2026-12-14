import type { PricingTableBlockPayload, RoasteryEditorialConfig } from "@/features/pages/types";
import { resolveMediaUrl } from "../media";

/**
 * Render chuỗi có hỗ trợ nhấn vàng `#eaa137` bằng cú pháp **từ khoá** (không dùng innerHTML).
 */
function renderHighlightedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#eaa137]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function RoasteryEditorialView({ payload }: { payload: PricingTableBlockPayload }) {
  const ed: RoasteryEditorialConfig = payload.editorial || {};
  const columns = (payload.columns || ["20KG", "10KG", "5KG"]).filter((c) => c.trim());
  const rows = (payload.rows || []).filter((r) => r.name?.trim());

  const bg1 = resolveMediaUrl(ed.bg1Url);
  const bg2 = resolveMediaUrl(ed.bg1bUrl);
  const bg3 = resolveMediaUrl(ed.bg2Url);
  const bg4 = resolveMediaUrl(ed.bg3Url);

  const circleImg = resolveMediaUrl(ed.circlePhotoUrl);
  const badgeImg = resolveMediaUrl(ed.logoBadgeUrl);
  const packagingImg = resolveMediaUrl(ed.packagingImageUrl);
  const harvestLeftImg = resolveMediaUrl(ed.harvestLeftUrl);
  const harvestRightImg = resolveMediaUrl(ed.harvestRightUrl);

  const introParagraphs = ed.introParagraphs || [];
  const stats = ed.stats || [];
  const philosophyParagraphs = ed.philosophyParagraphs || [];
  const openCommitments = ed.openCommitments || [];
  const boxedCommitments = ed.boxedCommitments || [];
  const benefitLines = ed.benefitLines || [];

  return (
    <div
      id={payload.anchorId || undefined}
      className="w-full bg-white"
      style={{ fontFamily: "var(--font-montserrat), var(--font-be-vietnam-pro), sans-serif" }}
    >
      {/* Cột nội dung nền tối căn giữa giống go-cafe.com/xuong-rang-ca-phe/ */}
      <article className="w-full max-w-[980px] mx-auto bg-[#0f0f0f] text-white overflow-hidden">
        {/* ==================== SECTION 1: INTRO COPY (bg-1-1.jpg) ==================== */}
        <section
          className="relative px-6 @min-[40rem]:px-12 @min-[56rem]:px-16 pt-10 @min-[48rem]:pt-14 pb-20 @min-[48rem]:pb-28 bg-cover bg-center"
          style={bg1 ? { backgroundImage: `url(${bg1})` } : undefined}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-black/85 pointer-events-none" />
          <div className="relative z-10 space-y-5 text-[16px] @min-[40rem]:text-[19px] @min-[56rem]:text-[22px] leading-[1.6] font-light text-white/95">
            {introParagraphs.map((para, idx) => (
              <p key={idx}>{renderHighlightedText(para)}</p>
            ))}
          </div>
        </section>

        {/* ==================== SECTION 2: CIRCLE SHOWCASE + 3 STATS (bg-1-2.jpg) ==================== */}
        <section
          className="relative px-6 @min-[40rem]:px-12 pt-4 pb-16 @min-[48rem]:pb-20 bg-cover bg-center"
          style={bg2 ? { backgroundImage: `url(${bg2})` } : undefined}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/70 to-black/85 pointer-events-none" />
          <div className="relative z-10">
            {/* Ảnh tròn không gian quán + logo Gờ đè mép dưới */}
            {circleImg && (
              <div className="flex flex-col items-center -mt-14 @min-[48rem]:-mt-20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={circleImg}
                  alt="Không gian Gờ Cafe"
                  className="w-[290px] @min-[40rem]:w-[420px] @min-[56rem]:w-[500px] max-w-full h-auto object-contain drop-shadow-2xl"
                />
                {badgeImg && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={badgeImg}
                    alt="Gờ Cafe"
                    className="w-[115px] @min-[40rem]:w-[145px] @min-[56rem]:w-[165px] h-auto object-contain -mt-[90px] @min-[40rem]:-mt-[120px] @min-[56rem]:-mt-[140px] relative z-10 drop-shadow-xl"
                  />
                )}
              </div>
            )}

            {/* 3 cột chỉ số nổi bật */}
            {stats.length > 0 && (
              <div className="grid grid-cols-1 @min-[40rem]:grid-cols-3 gap-8 @min-[48rem]:gap-6 pt-10 @min-[48rem]:pt-12 items-end text-center">
                {stats.map((st, idx) => {
                  const iconSrc = resolveMediaUrl(st.iconUrl);
                  return (
                    <div key={idx} className="flex flex-col items-center justify-center space-y-1.5">
                      {st.topLabel && (
                        <div className="text-[20px] @min-[48rem]:text-[24px] font-bold uppercase tracking-[0.04em] text-[#eaa137] leading-none">
                          {st.topLabel}
                        </div>
                      )}
                      {iconSrc && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={iconSrc}
                          alt={st.highlight || st.subLabel || "Icon"}
                          className="h-10 @min-[48rem]:h-12 w-auto object-contain my-1"
                        />
                      )}
                      {st.highlight && (
                        <div
                          className={`text-[17px] @min-[48rem]:text-[20px] font-bold uppercase leading-tight ${
                            st.highlightGold === false ? "text-white" : "text-[#eaa137]"
                          }`}
                        >
                          {st.highlight}
                        </div>
                      )}
                      {st.subLabel && (
                        <div
                          className={`text-[13px] @min-[48rem]:text-[15px] font-bold uppercase leading-tight ${
                            st.subLabelGold ? "text-[#eaa137] text-[18px] @min-[48rem]:text-[21px]" : "text-white"
                          }`}
                        >
                          {st.subLabel}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ==================== SECTION 3 & 4: PHILOSOPHY BOX + PRICING TABLE (bg-2.jpg) ==================== */}
        <section
          className="relative bg-cover bg-center"
          style={bg3 ? { backgroundImage: `url(${bg3})` } : undefined}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/72 to-black/85 pointer-events-none" />
          <div className="relative z-10 px-5 @min-[40rem]:px-10 @min-[56rem]:px-12 pt-10 pb-8 space-y-14">
            {/* Khung viền trắng "CÀ PHÊ CỦA GỜ ĐƯỢC TẠO THÀNH TỪ:" */}
            {philosophyParagraphs.length > 0 && (
              <div className="relative pt-8">
                {/* Đường viền trên chia 2 bên tiêu đề */}
                <div className="flex items-center justify-center gap-4 @min-[40rem]:gap-6 -mb-5 relative z-10">
                  <div className="hidden @min-[36rem]:block flex-1 h-[2px] bg-white/85" />
                  <div className="text-center px-2">
                    <p
                      className="text-[19px] @min-[48rem]:text-[24px] font-bold uppercase tracking-[0.06em] text-white leading-tight"
                      style={{ fontFamily: "var(--font-josefin-sans), sans-serif" }}
                    >
                      {ed.philosophyTitleLine1 || "CÀ PHÊ CỦA GỜ"}
                    </p>
                    <p
                      className="text-[19px] @min-[48rem]:text-[24px] font-bold uppercase tracking-[0.06em] text-white leading-tight mt-0.5"
                      style={{ fontFamily: "var(--font-josefin-sans), sans-serif" }}
                    >
                      {ed.philosophyTitleLine2 || "ĐƯỢC TẠO THÀNH TỪ:"}
                    </p>
                  </div>
                  <div className="hidden @min-[36rem]:block flex-1 h-[2px] bg-white/85" />
                </div>

                {/* Khung 3 cạnh trái - đáy - phải (đúng border-width: 0 2px 2px 2px) */}
                <div className="border-x-2 border-b-2 border-white/85 pt-10 pb-8 px-6 @min-[48rem]:px-10 space-y-3 text-[14px] @min-[48rem]:text-[16px] leading-[1.7] font-light text-white/95">
                  {philosophyParagraphs.map((para, idx) => (
                    <p key={idx}>{renderHighlightedText(para)}</p>
                  ))}
                </div>
              </div>
            )}

            {/* BẢNG BÁO GIÁ */}
            <div id="bang-bao-gia" className="scroll-mt-24">
              <div className="text-center mb-6">
                <h2 className="text-[26px] @min-[48rem]:text-[34px] font-bold uppercase tracking-[0.04em] text-[#eaa137]">
                  {payload.title || "BẢNG BÁO GIÁ"}
                </h2>
                {payload.effectiveNote?.trim() && (
                  <div className="inline-block mt-2 px-6 py-1 rounded-full bg-white text-[#111111] text-[12px] @min-[48rem]:text-[14px] font-bold italic">
                    {payload.effectiveNote}
                  </div>
                )}
              </div>

              <p className="text-[11px] text-[#eaa137] text-right mb-1.5 @min-[48rem]:hidden">
                Vuốt phải xem bảng giá →
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse min-w-[640px] text-left">
                  <thead>
                    <tr className="border-t border-b border-white/80 text-[#eaa137] text-[14px] @min-[48rem]:text-[17px] font-bold uppercase">
                      <th className="py-3.5 px-3 @min-[48rem]:px-4 border-r border-dashed border-white/55 w-[24%]">
                        LOẠI CÀ PHÊ
                      </th>
                      <th className="py-3.5 px-3 @min-[48rem]:px-4 border-r border-dashed border-white/55 w-[43%] text-center">
                        MÔ TẢ
                      </th>
                      {columns.map((col, idx) => (
                        <th
                          key={idx}
                          className={`py-3.5 px-2 @min-[48rem]:px-3 text-center whitespace-nowrap ${
                            idx < columns.length - 1 ? "border-r border-dashed border-white/55" : ""
                          }`}
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b border-white/25 text-white hover:bg-white/5 transition-colors"
                      >
                        <td className="py-4 px-3 @min-[48rem]:px-4 align-middle border-r border-dashed border-white/55">
                          <div className="text-[13px] @min-[48rem]:text-[15px] font-bold uppercase leading-snug text-white">
                            {row.name}
                          </div>
                          {row.subtitle?.trim() && (
                            <div className="text-[11px] @min-[48rem]:text-[12px] font-bold uppercase leading-snug text-white/90 mt-0.5">
                              ({row.subtitle.replace(/^\(|\)$/g, "")})
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-3 @min-[48rem]:px-4 align-middle border-r border-dashed border-white/55 text-[12px] @min-[48rem]:text-[13.5px] leading-[1.6] font-light text-white/90">
                          {row.description}
                        </td>
                        {columns.map((_, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-4 px-2 @min-[48rem]:px-3 text-center align-middle whitespace-nowrap text-[13px] @min-[48rem]:text-[15px] font-bold tabular-nums text-white ${
                              cIdx < columns.length - 1
                                ? "border-r border-dashed border-white/55"
                                : ""
                            }`}
                          >
                            {(row.prices?.[cIdx] || "—").replace(/đ$/i, "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ==================== SECTION 5: 5 COFFEE BAGS STUDIO STRIP ==================== */}
          {packagingImg && (
            <div className="relative z-10 w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={packagingImg}
                alt="5 dòng cà phê bột Gờ Cafe"
                className="w-full h-auto block"
                loading="lazy"
              />
            </div>
          )}
        </section>

        {/* ==================== SECTION 6, 7 & 8: CAM KẾT + HARVEST DUO + QUYỀN LỢI (bg-3.jpg) ==================== */}
        <section
          className="relative px-6 @min-[40rem]:px-12 @min-[56rem]:px-14 pt-12 pb-16 bg-cover bg-center overflow-hidden"
          style={bg4 ? { backgroundImage: `url(${bg4})` } : undefined}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/82 via-black/72 to-black/88 pointer-events-none" />

          {/* Vòng cung nét đứt vàng trang trí góc trên phải & góc dưới trái */}
          <div
            aria-hidden="true"
            className="hidden @min-[40rem]:block absolute -top-24 -right-24 w-64 h-64 rounded-full border-2 border-dashed border-[#eaa137]/70 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hidden @min-[40rem]:block absolute -bottom-28 -left-24 w-72 h-72 rounded-full border-2 border-dashed border-[#eaa137]/70 pointer-events-none"
          />

          <div className="relative z-10 space-y-10">
            {/* CAM KẾT */}
            <div>
              <h2 className="text-[26px] @min-[48rem]:text-[34px] font-bold uppercase tracking-[0.04em] text-[#eaa137] mb-5">
                {ed.commitmentsTitle || "CAM KẾT"}
              </h2>

              {openCommitments.length > 0 && (
                <ul className="space-y-3 text-[15px] @min-[40rem]:text-[18px] @min-[56rem]:text-[20px] leading-[1.6] font-light text-white/95">
                  {openCommitments.map((item, idx) => (
                    <li key={idx}>– {renderHighlightedText(item)}</li>
                  ))}
                </ul>
              )}

              {boxedCommitments.length > 0 && (
                <div className="mt-7 max-w-[660px] rounded-[25px] border border-white/55 bg-black/25 px-6 @min-[48rem]:px-8 py-6 space-y-2.5 text-[15px] @min-[40rem]:text-[17px] @min-[56rem]:text-[19px] leading-[1.6] font-light text-white/95">
                  {boxedCommitments.map((item, idx) => (
                    <p key={idx}>– {renderHighlightedText(item)}</p>
                  ))}
                </div>
              )}
            </div>

            {/* CẶP ẢNH THU HOẠCH CÀ PHÊ CHÍN */}
            {(harvestLeftImg || harvestRightImg) && (
              <div className="grid grid-cols-1 @min-[36rem]:grid-cols-2 gap-5 @min-[48rem]:gap-7 pt-2">
                {harvestLeftImg && (
                  <div className="flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={harvestLeftImg}
                      alt="Thu hoạch cà phê hái chín"
                      className="w-full max-w-[440px] h-auto object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
                {harvestRightImg && (
                  <div className="flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={harvestRightImg}
                      alt="Chọn lọc hạt cà phê chín mọng"
                      className="w-full max-w-[440px] h-auto object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            )}

            {/* QUYỀN LỢI KHÁCH HÀNG */}
            {benefitLines.length > 0 && (
              <div className="pt-4 @min-[48rem]:pl-[36%] space-y-2.5">
                <h2 className="text-[22px] @min-[48rem]:text-[30px] font-bold uppercase tracking-[0.04em] text-[#eaa137]">
                  {ed.benefitsTitle || "QUYỀN LỢI KHÁCH HÀNG"}
                </h2>
                <div className="space-y-1 text-[14px] @min-[48rem]:text-[16px] leading-[1.7] font-light text-white/95">
                  {benefitLines.map((line, idx) => (
                    <p key={idx}>{renderHighlightedText(line)}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </article>
    </div>
  );
}
