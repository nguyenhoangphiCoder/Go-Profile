import type { PricingTableBlockPayload, RoasteryEditorialConfig } from "@/features/pages/types";
import { isSafeColor } from "@/config/theme-tokens";
import { resolveMediaUrl } from "../media";

/**
 * Render chuỗi có hỗ trợ nhấn vàng bằng cú pháp **từ khoá** (không dùng innerHTML).
 */
function renderHighlightedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[var(--re-accent)]">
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

  const pageBgColor = isSafeColor(ed.pageBgColor) ? ed.pageBgColor : "#ffffff";
  const columnBgColor = isSafeColor(ed.columnBgColor) ? ed.columnBgColor : "#0f0f0f";
  const accentColor = isSafeColor(ed.accentColor) ? ed.accentColor : "#eaa137";
  const maxWidthPx =
    typeof ed.maxWidthPx === "number" && ed.maxWidthPx >= 760 && ed.maxWidthPx <= 1440
      ? ed.maxWidthPx
      : 1140;

  const showIntro = ed.showIntro !== false;
  const showCircleStats = ed.showCircleStats !== false;
  const showPhilosophy = ed.showPhilosophy !== false;
  const showPricing = ed.showPricing !== false;
  const showPackaging = ed.showPackaging !== false;
  const showCommitments = ed.showCommitments !== false;
  const showHarvest = ed.showHarvest !== false;
  const showBenefits = ed.showBenefits !== false;
  const showDecoRings = ed.showDecoRings !== false;

  return (
    <div
      id={payload.anchorId || undefined}
      className="w-full"
      style={{
        fontFamily: "var(--gp-font-body, var(--font-montserrat), var(--font-be-vietnam-pro), sans-serif)",
        fontSize: "var(--gp-base-size, 15px)",
        backgroundColor: pageBgColor,
        ["--re-accent" as string]: accentColor,
      }}
    >
      {/* Cột nội dung nền tối căn giữa */}
      <article
        className="w-full mx-auto text-white overflow-hidden"
        style={{ maxWidth: `${maxWidthPx}px`, backgroundColor: columnBgColor }}
      >
        {/* ==================== SECTION 1: INTRO COPY (bg-1-1.jpg) ==================== */}
        {showIntro && (
        <section
          data-edit-section="intro"
          className="relative px-6 @min-[40rem]:px-14 @min-[56rem]:px-20 pt-12 @min-[48rem]:pt-16 pb-24 @min-[48rem]:pb-36 bg-cover bg-center"
          style={bg1 ? { backgroundImage: `url(${bg1})` } : undefined}
        >
          <div className="relative z-10 space-y-5 text-[1.05em] @min-[40rem]:text-[1.15em] @min-[56rem]:text-[1.28em] leading-[1.6] font-light text-white">
            {introParagraphs.map((para, idx) => (
              <p key={idx}>{renderHighlightedText(para)}</p>
            ))}
          </div>
        </section>
        )}

        {/* ==================== SECTION 2: CIRCLE SHOWCASE + 3 STATS (bg-1-2.jpg) ==================== */}
        {showCircleStats && (
        <section
          data-edit-section="intro"
          className="relative px-6 @min-[40rem]:px-14 pt-4 pb-20 @min-[48rem]:pb-24 bg-cover bg-center"
          style={bg2 ? { backgroundImage: `url(${bg2})` } : undefined}
        >
          <div className="relative z-10">
            {/* Ảnh tròn không gian quán + logo Gờ đè mép dưới */}
            {circleImg && (
              <div className="flex flex-col items-center -mt-20 @min-[48rem]:-mt-28">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={circleImg}
                  alt="Không gian Gờ Cafe"
                  className="w-[320px] @min-[40rem]:w-[480px] @min-[56rem]:w-[580px] max-w-full h-auto object-contain drop-shadow-2xl"
                />
                {badgeImg && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={badgeImg}
                    alt="Gờ Cafe"
                    className="w-[130px] @min-[40rem]:w-[165px] @min-[56rem]:w-[195px] h-auto object-contain -mt-[105px] @min-[40rem]:-mt-[140px] @min-[56rem]:-mt-[165px] relative z-10 drop-shadow-xl"
                  />
                )}
              </div>
            )}

            {/* 3 cột chỉ số nổi bật */}
            {stats.length > 0 && (
              <div className="grid grid-cols-1 @min-[40rem]:grid-cols-3 gap-8 @min-[48rem]:gap-6 pt-12 @min-[48rem]:pt-16 items-end text-center">
                {stats.map((st, idx) => {
                  const iconSrc = resolveMediaUrl(st.iconUrl);
                  return (
                    <div key={idx} className="flex flex-col items-center justify-center space-y-1.5">
                      {st.topLabel && (
                        <div className="text-[1.25em] @min-[48rem]:text-[1.5em] font-bold uppercase tracking-[0.04em] text-[var(--re-accent)] leading-none">
                          {st.topLabel}
                        </div>
                      )}
                      {iconSrc && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={iconSrc}
                          alt={st.highlight || st.subLabel || "Icon"}
                          className="h-12 @min-[48rem]:h-14 w-auto object-contain my-1.5"
                        />
                      )}
                      {st.highlight && (
                        <div
                          className={`text-[1.1em] @min-[48rem]:text-[1.3em] font-bold uppercase leading-tight ${
                            st.highlightGold === false ? "text-white" : "text-[var(--re-accent)]"
                          }`}
                        >
                          {st.highlight}
                        </div>
                      )}
                      {st.subLabel && (
                        <div
                          className={`text-[0.9em] @min-[48rem]:text-[1.05em] font-bold uppercase leading-tight ${
                            st.subLabelGold
                              ? "text-[var(--re-accent)] text-[1.15em] @min-[48rem]:text-[1.35em]"
                              : "text-white"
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
        )}

        {/* ==================== SECTION 3 & 4: PHILOSOPHY BOX + PRICING TABLE (bg-2.jpg) ==================== */}
        {(showPhilosophy || showPricing || showPackaging) && (
        <section
          className="relative bg-cover bg-center"
          style={bg3 ? { backgroundImage: `url(${bg3})` } : undefined}
        >
          {(showPhilosophy || showPricing) && (
          <div className="relative z-10 px-6 @min-[40rem]:px-12 @min-[56rem]:px-16 pt-12 pb-10 space-y-16">
            {/* Khung viền trắng "CÀ PHÊ CỦA GỜ ĐƯỢC TẠO THÀNH TỪ:" */}
            {showPhilosophy && philosophyParagraphs.length > 0 && (
              <div data-edit-section="philosophy" className="relative pt-8">
                {/* Đường viền trên chia 2 bên tiêu đề */}
                <div className="flex items-center justify-center gap-4 @min-[40rem]:gap-6 -mb-6 relative z-10">
                  <div className="hidden @min-[36rem]:block flex-1 h-[2px] bg-white/90" />
                  <div className="text-center px-3">
                    <p
                      className="text-[1.25em] @min-[48rem]:text-[1.55em] font-bold uppercase tracking-[0.06em] text-white leading-tight"
                      style={{ fontFamily: "var(--gp-font-heading, var(--font-josefin-sans), sans-serif)" }}
                    >
                      {ed.philosophyTitleLine1 || "CÀ PHÊ CỦA GỜ"}
                    </p>
                    <p
                      className="text-[1.25em] @min-[48rem]:text-[1.55em] font-bold uppercase tracking-[0.06em] text-white leading-tight mt-0.5"
                      style={{ fontFamily: "var(--gp-font-heading, var(--font-josefin-sans), sans-serif)" }}
                    >
                      {ed.philosophyTitleLine2 || "ĐƯỢC TẠO THÀNH TỪ:"}
                    </p>
                  </div>
                  <div className="hidden @min-[36rem]:block flex-1 h-[2px] bg-white/90" />
                </div>

                {/* Khung 3 cạnh trái - đáy - phải */}
                <div className="border-x-2 border-b-2 border-white/90 pt-12 pb-10 px-6 @min-[48rem]:px-12 space-y-3.5 text-[0.95em] @min-[48rem]:text-[1.1em] leading-[1.7] font-light text-white">
                  {philosophyParagraphs.map((para, idx) => (
                    <p key={idx}>{renderHighlightedText(para)}</p>
                  ))}
                </div>
              </div>
            )}

            {/* BẢNG BÁO GIÁ */}
            {showPricing && (
            <div id="bang-bao-gia" data-edit-section="pricing" className="scroll-mt-24">
              <div className="text-center mb-7">
                <h2 className="text-[1.65em] @min-[48rem]:text-[2.1em] font-bold uppercase tracking-[0.04em] text-[var(--re-accent)]">
                  {payload.title || "BẢNG BÁO GIÁ"}
                </h2>
                {payload.effectiveNote?.trim() && (
                  <div className="inline-block mt-2.5 px-7 py-1.5 rounded-full bg-white text-[#111111] text-[0.85em] @min-[48rem]:text-[1em] font-bold italic">
                    {payload.effectiveNote}
                  </div>
                )}
              </div>

              <p className="text-[0.75em] text-[var(--re-accent)] text-right mb-1.5 @min-[48rem]:hidden">
                {ed.mobileSwipeHint || "Vuốt phải xem bảng giá →"}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse min-w-[680px] text-left">
                  <thead>
                    <tr className="border-t border-b border-white/85 text-[var(--re-accent)] text-[0.92em] @min-[48rem]:text-[1.15em] font-bold uppercase">
                      <th className="py-4 px-3 @min-[48rem]:px-5 border-r border-dashed border-white/60 w-[24%]">
                        {ed.colCoffeeLabel || "LOẠI CÀ PHÊ"}
                      </th>
                      <th className="py-4 px-3 @min-[48rem]:px-5 border-r border-dashed border-white/60 w-[43%] text-center">
                        {ed.colDescLabel || "MÔ TẢ"}
                      </th>
                      {columns.map((col, idx) => (
                        <th
                          key={idx}
                          className={`py-4 px-2 @min-[48rem]:px-4 text-center whitespace-nowrap ${
                            idx < columns.length - 1 ? "border-r border-dashed border-white/60" : ""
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
                        className="border-b border-white/30 text-white hover:bg-white/5 transition-colors"
                      >
                        <td className="py-5 px-3 @min-[48rem]:px-5 align-middle border-r border-dashed border-white/60">
                          <div className="text-[0.92em] @min-[48rem]:text-[1em] font-bold uppercase leading-snug text-white">
                            {row.name}
                          </div>
                          {row.subtitle?.trim() && (
                            <div className="text-[0.75em] @min-[48rem]:text-[0.85em] font-bold uppercase leading-snug text-white/95 mt-0.5">
                              ({row.subtitle.replace(/^\(|\)$/g, "")})
                            </div>
                          )}
                        </td>
                        <td className="py-5 px-3 @min-[48rem]:px-5 align-middle border-r border-dashed border-white/60 text-[0.88em] @min-[48rem]:text-[0.96em] leading-[1.65] font-light text-white/95">
                          {row.description}
                        </td>
                        {columns.map((_, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-5 px-2 @min-[48rem]:px-4 text-center align-middle whitespace-nowrap text-[0.92em] @min-[48rem]:text-[1.05em] font-bold tabular-nums text-white ${
                              cIdx < columns.length - 1
                                ? "border-r border-dashed border-white/60"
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
            )}
          </div>
          )}

          {/* ==================== SECTION 5: 5 COFFEE BAGS STUDIO STRIP ==================== */}
          {showPackaging && packagingImg && (
            <div data-edit-section="images" className="relative z-10 w-full">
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
        )}

        {/* ==================== SECTION 6, 7 & 8: CAM KẾT + HARVEST DUO + QUYỀN LỢI (bg-3.jpg) ==================== */}
        {(showCommitments || showHarvest || showBenefits) && (
        <section
          className="relative px-6 @min-[40rem]:px-14 @min-[56rem]:px-20 pt-14 pb-20 bg-cover bg-center overflow-hidden"
          style={bg4 ? { backgroundImage: `url(${bg4})` } : undefined}
        >
          {/* Vòng cung nét đứt vàng trang trí góc trên phải & góc dưới trái */}
          {showDecoRings && (
            <>
              <div
                aria-hidden="true"
                className="hidden @min-[40rem]:block absolute -top-24 -right-24 w-72 h-72 rounded-full border-2 border-dashed pointer-events-none"
                style={{ borderColor: `color-mix(in srgb, ${accentColor} 75%, transparent)` }}
              />
              <div
                aria-hidden="true"
                className="hidden @min-[40rem]:block absolute -bottom-28 -left-24 w-80 h-80 rounded-full border-2 border-dashed pointer-events-none"
                style={{ borderColor: `color-mix(in srgb, ${accentColor} 75%, transparent)` }}
              />
            </>
          )}

          <div className="relative z-10 space-y-12">
            {/* CAM KẾT */}
            {showCommitments && (
            <div data-edit-section="commitments">
              <h2 className="text-[1.65em] @min-[48rem]:text-[2.1em] font-bold uppercase tracking-[0.04em] text-[var(--re-accent)] mb-6">
                {ed.commitmentsTitle || "CAM KẾT"}
              </h2>

              {openCommitments.length > 0 && (
                <ul className="space-y-3.5 text-[1em] @min-[40rem]:text-[1.12em] @min-[56rem]:text-[1.22em] leading-[1.6] font-light text-white">
                  {openCommitments.map((item, idx) => (
                    <li key={idx}>– {renderHighlightedText(item)}</li>
                  ))}
                </ul>
              )}

              {boxedCommitments.length > 0 && (
                <div className="mt-8 max-w-[760px] rounded-[25px] border border-white/65 bg-black/20 px-7 @min-[48rem]:px-10 py-7 space-y-3 text-[0.98em] @min-[40rem]:text-[1.08em] @min-[56rem]:text-[1.18em] leading-[1.6] font-light text-white">
                  {boxedCommitments.map((item, idx) => (
                    <p key={idx}>– {renderHighlightedText(item)}</p>
                  ))}
                </div>
              )}
            </div>
            )}

            {/* CẶP ẢNH THU HOẠCH CÀ PHÊ CHÍN */}
            {showHarvest && (harvestLeftImg || harvestRightImg) && (
              <div data-edit-section="images" className="grid grid-cols-1 @min-[36rem]:grid-cols-2 gap-6 @min-[48rem]:gap-8 pt-2">
                {harvestLeftImg && (
                  <div className="flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={harvestLeftImg}
                      alt="Thu hoạch cà phê hái chín"
                      className="w-full max-w-[500px] h-auto object-contain"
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
                      className="w-full max-w-[500px] h-auto object-contain"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>
            )}

            {/* QUYỀN LỢI KHÁCH HÀNG */}
            {showBenefits && benefitLines.length > 0 && (
              <div data-edit-section="commitments" className="pt-6 @min-[48rem]:pl-[36%] space-y-3">
                <h2 className="text-[1.4em] @min-[48rem]:text-[1.85em] font-bold uppercase tracking-[0.04em] text-[var(--re-accent)]">
                  {ed.benefitsTitle || "QUYỀN LỢI KHÁCH HÀNG"}
                </h2>
                <div className="space-y-1.5 text-[0.95em] @min-[48rem]:text-[1.1em] leading-[1.7] font-light text-white">
                  {benefitLines.map((line, idx) => (
                    <p key={idx}>{renderHighlightedText(line)}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
        )}
      </article>
    </div>
  );
}
