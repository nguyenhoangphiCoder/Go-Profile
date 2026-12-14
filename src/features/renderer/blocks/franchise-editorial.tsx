"use client";

import { resolveMediaUrl } from "../media";

export interface FranchiseEditorialPayload {
  variant?: string;
  heroBgUrl?: string;
  cupsPhotoUrl?: string;
  founderPhotoUrl?: string;
  roasteryBgUrl?: string;
  interiorLeftUrl?: string;
  interiorRightUrl?: string;
  teamMeetingBgUrl?: string;
  serviceTableImgUrl?: string;
  baristaPortraitUrl?: string;
  roasterPhotoUrl?: string;
  drinkCoffeeIconUrl?: string;
  drinkTeaIconUrl?: string;
  drinkYogurtIconUrl?: string;
  circleCoffeeUrl?: string;
}

const SERIF = 'var(--font-cormorant-garamond), Georgia, "Times New Roman", serif';
const SANS = 'var(--font-montserrat), var(--font-be-vietnam-pro), system-ui, sans-serif';

const TOC_GROUPS = [
  {
    num: "1",
    title: "Về Gờ Càfê",
    links: [
      { label: "TRIẾT LÝ", href: "#triet-ly" },
      { label: "TẦM NHÌN", href: "#tam-nhin" },
      { label: "THÀNH QUẢ", href: "#thanh-qua" },
    ],
  },
  {
    num: "2",
    title: "Gờ Càfê nhượng quyền",
    links: [
      { label: "KHÓ KHĂN CHÍNH", href: "#kho-khan-chinh" },
      { label: "GỜ HỖ TRỢ ĐƯỢC GÌ?", href: "#go-ho-tro-duoc-gi" },
      { label: "TÓM TẮT DỊCH VỤ", href: "#tom-tat-dich-vu" },
    ],
  },
  {
    num: "3",
    title: "Cách thức hợp tác",
    links: [
      { label: "YÊU CẦU VỚI ĐỐI TÁC", href: "#yeu-cau-voi-doi-tac" },
      { label: "RÀNG BUỘC", href: "#rang-buoc" },
      { label: "CÁC BƯỚC HỢP TÁC", href: "#cac-buoc-hop-tac" },
    ],
  },
  {
    num: "4",
    title: "Vận hành",
    links: [{ label: "DỊCH VỤ HỖ TRỢ", href: "#dich-vu-ho-tro" }],
  },
];

const ACHIEVEMENTS = [
  "Hàng online bán chạy nhất Việt Nam 2022, top 1/2/3 trên Shopee với 99% khách hàng hài lòng",
  "34 chi nhánh tại trung tâm HCM. 100% được sở hữu và vận hành bởi Gờ cafe",
  "10 năm kinh doanh với hàng triệu khách hàng",
  "Toàn bộ các cửa hàng đạt đánh giá trung bình 4.6/5 trên Google bởi hàng ngàn khách hàng",
];

const CHALLENGES = [
  {
    lead: "KHÔNG biết cách tìm mặt bằng.",
    detail: "80% cửa hàng cafe thất bại là do sai vị trí.",
  },
  {
    lead: "KHÔNG biết cách thi công quán phù hợp.",
    detail:
      "Thi công, trang trí, bàn ghế, menu, giá bán,… rất nhiều thứ phải ăn khớp với nhau. Sai một thứ thì mô hình không phù hợp.",
  },
  {
    lead: "KHÔNG biết cách quản lý nhân viên, quản lý tài chính, vận hành.",
    detail: "",
  },
  {
    lead: "KHÔNG biết cách pha chế, chọn nguyên vật liệu tốt.",
    detail: "",
  },
  {
    lead: "KHÔNG biết rõ các thủ tục pháp lý, thuế, giấy phép, vsattp, trật tự đô thị,...",
    detail: "",
  },
];

const SUPPORT_BENEFITS = [
  { num: "1", text: "Mở đúng quán, đúng địa điểm" },
  { num: "2", text: "Setup quán đúng mô hình" },
  { num: "3", text: "Đào tạo vận hành bài bản, chuyên nghiệp" },
  { num: "4", text: "Cafe chất lượng hàng đầu" },
  { num: "5", text: "Thương hiệu được kiểm chứng và ưa thích" },
  { num: "6", text: "Hỗ trợ, đào tạo vận hành mạnh mẽ" },
  { num: "7", text: "Tạo ưu thế lâu dài, bền vững" },
];

const SERVICE_SUMMARY_ROWS = [
  {
    label: "MỞ QUÁN VỚI THƯƠNG HIỆU GỜ",
    go: "Thẩm định mặt bằng; Tư vấn giám sát, quản lý thi công",
    partner: "Trả tiền phí franchise và vốn để xây dựng quán",
  },
  {
    label: "VẬN HÀNH QUÁN",
    go: "Đào tạo, hướng dẫn, hỗ trợ; Giám sát vận hành",
    partner: "Trực tiếp vận hành và quản lý",
  },
  {
    label: "LÃI/LỖ HÀNG THÁNG",
    go: "Báo cáo tài chính",
    partner: "Hưởng toàn bộ lãi/lỗ",
  },
];

const COOPERATION_STEPS = [
  { num: "1", title: "Tìm hiểu cơ hội hợp tác & Thẩm định năng lực nhà đầu tư", sub: "" },
  { num: "2", title: "Thẩm định mặt bằng & Đặt cọc nhượng quyền", sub: "" },
  { num: "3", title: "Chốt mặt bằng và ký hợp đồng chính thức", sub: "" },
  { num: "4", title: "Setup quán", sub: "Gờ càfê tư vấn và giám sát" },
  {
    num: "5",
    title: "Đào tạo và chuyển giao",
    sub: "Đào tạo nhân sự, pha chế, vận hành cửa hàng",
  },
  { num: "6", title: "Hỗ trợ vận hành", sub: "" },
];

const SUPPORT_SERVICES = [
  {
    title: "Nhân sự",
    items: ["Đào tạo ban đầu", "Đào tạo hàng tháng", "Đào tạo kinh doanh cửa hàng"],
  },
  {
    title: "Thanh tra",
    items: ["Thanh tra cửa hàng"],
  },
  {
    title: "Các biểu mẫu báo cáo",
    items: ["Báo cáo lãi lỗ hàng tháng", "Báo cáo nguyên vật liệu"],
  },
  {
    title: "Công thức, nguyên vật liệu",
    items: ["Hướng dẫn pha chế", "Cung cấp nguyên vật liệu chất lượng, giá rẻ"],
  },
];

export function FranchiseEditorialView({ payload }: { payload: FranchiseEditorialPayload }) {
  const heroBg = resolveMediaUrl(payload.heroBgUrl);
  const cupsPhoto = resolveMediaUrl(payload.cupsPhotoUrl);
  const founderPhoto = resolveMediaUrl(payload.founderPhotoUrl);
  const roasteryBg = resolveMediaUrl(payload.roasteryBgUrl);
  const interiorLeft = resolveMediaUrl(payload.interiorLeftUrl);
  const interiorRight = resolveMediaUrl(payload.interiorRightUrl);
  const teamMeetingBg = resolveMediaUrl(payload.teamMeetingBgUrl);
  const serviceTableImg = resolveMediaUrl(payload.serviceTableImgUrl);
  const baristaPortrait = resolveMediaUrl(payload.baristaPortraitUrl);
  const roasterPhoto = resolveMediaUrl(payload.roasterPhotoUrl);
  const drinkCoffeeIcon = resolveMediaUrl(payload.drinkCoffeeIconUrl);
  const drinkTeaIcon = resolveMediaUrl(payload.drinkTeaIconUrl);
  const drinkYogurtIcon = resolveMediaUrl(payload.drinkYogurtIconUrl);
  const circleCoffee = resolveMediaUrl(payload.circleCoffeeUrl) || cupsPhoto;

  return (
    <div className="w-full select-text overflow-x-clip" style={{ fontFamily: SANS }}>
      {/* SECTION 1: HERO BANNER */}
      <section className="relative w-full bg-black text-white py-20 md:py-[100px] overflow-hidden">
        {heroBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={heroBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-black/70" />

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          {/* Left circular framed photo */}
          <div className="md:col-span-5 flex justify-center">
            <div className="relative w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] md:w-[350px] md:h-[350px]">
              <div
                className="absolute -left-5 -bottom-4 w-36 h-36 rounded-full border border-[#C19646]/55 bg-[#C19646]/15 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative w-full h-full rounded-full border border-white/85 p-4 md:p-5">
                {cupsPhoto && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={cupsPhoto}
                    alt="Gờ Càfê Nhượng Quyền"
                    className="w-full h-full object-cover rounded-full"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Right-aligned editorial display headings */}
          <div className="md:col-span-7 text-center md:text-right space-y-2">
            <p
              className="text-[28px] sm:text-[34px] md:text-[40px] leading-[1.2] uppercase text-white font-normal tracking-wide"
              style={{ fontFamily: SERIF }}
            >
              CẨM NANG
            </p>
            <h1
              className="text-[38px] sm:text-[48px] md:text-[60px] leading-[1.15] uppercase text-[#C19646] font-normal tracking-wide"
              style={{ fontFamily: SERIF }}
            >
              NHƯỢNG QUYỀN THƯƠNG HIỆU
            </h1>
            <p className="text-[18px] sm:text-[21px] md:text-[24px] leading-[1.3] text-white/95 font-light pt-2">
              Gờ càfê bắt đầu nhượng quyền từ 2023
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: MỤC LỤC */}
      <section className="relative w-full bg-black text-white pt-12 pb-20 md:pt-[56px] md:pb-[96px] border-t border-white/10">
        <div className="w-full max-w-[1140px] mx-auto px-5">
          <h2
            className="text-[32px] md:text-[40px] leading-[1.2] uppercase text-center text-white font-normal tracking-[0.06em] mb-12 md:mb-14"
            style={{ fontFamily: SERIF }}
          >
            MỤC LỤC
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-6">
            {TOC_GROUPS.map((group) => (
              <div key={group.num} className="flex items-start gap-4">
                <span
                  className="text-[54px] leading-[0.85] italic text-[#C19646] font-light shrink-0 select-none"
                  style={{ fontFamily: SERIF }}
                >
                  {group.num}
                </span>
                <div className="space-y-3 pt-1">
                  <h3 className="text-[20px] font-semibold tracking-[0.5px] text-white leading-snug">
                    {group.title}
                  </h3>
                  <ul className="space-y-2">
                    {group.links.map((lk) => (
                      <li key={lk.href}>
                        <a
                          href={lk.href}
                          className="text-[13.5px] uppercase tracking-[0.04em] text-white/85 hover:text-[#C19646] transition-colors inline-block"
                        >
                          {lk.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: TRIẾT LÝ KINH DOANH */}
      <section
        id="triet-ly"
        className="w-full bg-white text-black py-16 md:py-[96px] scroll-mt-20"
      >
        <div className="w-full max-w-[1140px] mx-auto px-5 space-y-14">
          {/* Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <h2
                className="text-[42px] md:text-[56px] leading-[1.15] tracking-[2px] uppercase text-black font-normal"
                style={{ fontFamily: SERIF }}
              >
                TRIẾT LÝ
                <br />
                KINH DOANH
              </h2>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h3
                className="text-[26px] md:text-[29px] leading-[1.2] italic font-semibold text-[#C19646]"
                style={{ fontFamily: SERIF }}
              >
                Cafe không phải
                <br />
                là mặt hàng xa xỉ
              </h3>
              <p className="text-[16px] md:text-[17px] leading-[1.55] text-black/90">
                Cafe nên là thức uống ai cũng có thể uống được hàng ngày. Nó là năng lượng, là chất
                xúc tác cho các mối quan hệ mỗi ngày.
              </p>
              <p className="text-[16px] md:text-[17px] leading-[1.55] text-black/90">
                Do vậy, tại Gờ chúng tôi luôn cố gắng cung cấp những trải nghiệm đi cafe với mức giá
                mà đa số mọi người có thể thưởng thức hàng ngày.
              </p>
            </div>

            <div className="lg:col-span-3 bg-[#F5F5F5] p-6 space-y-5 text-[14.5px] leading-[1.55]">
              <div>
                <div className="font-bold text-black">Mức giá</div>
                <div className="text-black/75 mt-0.5">Trung cấp</div>
              </div>
              <div>
                <div className="font-bold text-black">Không gian quán</div>
                <ul className="text-black/75 mt-1 space-y-0.5">
                  <li>Không gian mở</li>
                  <li>Thân thuộc</li>
                  <li>Không theo trend</li>
                  <li>Không đẹp lộng lẫy</li>
                </ul>
              </div>
              <div>
                <div className="font-bold text-black">Diện tích</div>
                <div className="text-black/75 mt-0.5">Trung bình (60-150m2)</div>
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h3
                className="text-[26px] md:text-[29px] leading-[1.2] italic font-semibold text-[#C19646]"
                style={{ fontFamily: SERIF }}
              >
                Người Việt xứng đáng
                <br />
                uống cafe tốt hơn
              </h3>
              <p className="text-[16px] md:text-[17px] leading-[1.55] text-black/90">
                Là cường quốc xuất khẩu cafe, người Việt xứng đáng được uống những loại cafe chất
                lượng tốt hơn và hợp vệ sinh hơn.
              </p>
              <p className="text-[16px] md:text-[17px] leading-[1.55] text-black/90">
                Cafe tỉ lệ chín cao, sơ chế đúng chuẩn sẽ mang lại hương vị tuyệt vời là kim chỉ nam
                của Gờ.
              </p>
            </div>

            <div className="lg:col-span-4 bg-[#F5F5F5] p-6 space-y-5 text-[14.5px] leading-[1.55]">
              <div>
                <div className="font-bold text-black mb-3">Thức uống chủ đạo</div>
                <div className="flex items-end gap-6">
                  <div className="flex flex-col items-center gap-1.5">
                    {drinkCoffeeIcon && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={drinkCoffeeIcon} alt="Cà phê" className="h-10 w-auto object-contain" />
                    )}
                    <span className="text-xs text-black/80">Cà phê</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    {drinkTeaIcon && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={drinkTeaIcon} alt="Trà" className="h-10 w-auto object-contain" />
                    )}
                    <span className="text-xs text-black/80">Trà</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    {drinkYogurtIcon && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={drinkYogurtIcon} alt="Yogurt" className="h-10 w-auto object-contain" />
                    )}
                    <span className="text-xs text-black/80">Yogurt</span>
                  </div>
                </div>
              </div>
              <div>
                <div className="font-bold text-black">Đối tượng khách hàng</div>
                <div className="text-black/75 mt-0.5">Trưởng thành, đã đi làm</div>
              </div>
              <div>
                <div className="font-bold text-black">Địa điểm mở</div>
                <div className="text-black/75 mt-0.5">
                  Gần khu văn phòng, hoặc khu dân cư sinh sống
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 flex justify-center">
              {cupsPhoto && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={cupsPhoto}
                  alt="Cà phê Gờ"
                  className="w-56 h-56 md:w-64 md:h-64 rounded-full object-cover shadow-md"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: TẦM NHÌN & THÀNH QUẢ */}
      <section className="relative w-full bg-[#121212] text-white py-20 md:py-[100px] overflow-hidden">
        {roasteryBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={roasteryBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/65 to-black/85" />

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5 space-y-20">
          {/* Top Half: TẦM NHÌN */}
          <div
            id="tam-nhin"
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center scroll-mt-24"
          >
            <div className="md:col-span-7 space-y-8">
              <div className="relative pl-6 border-l-2 border-[#C19646]">
                <p className="text-xs uppercase tracking-[0.2em] text-[#C19646] font-semibold mb-2">
                  TẦM NHÌN
                </p>
                <blockquote
                  className="text-[24px] md:text-[32px] italic leading-[1.35] text-white font-normal"
                  style={{ fontFamily: SERIF }}
                >
                  &ldquo;Cafe sạch, chất lượng cao là xu hướng tất yếu khi đời sống được cải
                  thiện.&rdquo;
                </blockquote>
              </div>

              <div className="w-full max-w-[340px] rounded-full border border-[#C19646]/70 bg-[#C19646]/15 px-7 py-6 text-center md:ml-10">
                <p className="text-[15px] leading-[1.6] text-white/95">
                  Nhượng quyền, chuyển giao kiến thức để cùng tạo nên một cộng đồng kinh doanh cafe
                  bền vững.
                </p>
              </div>
            </div>

            <div className="md:col-span-5 flex justify-center">
              {founderPhoto && (
                <div className="w-[260px] h-[260px] md:w-[320px] md:h-[320px] rounded-full overflow-hidden border border-[#C19646]/60 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={founderPhoto}
                    alt="Tầm nhìn Gờ Càfê"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Bottom Half: THÀNH QUẢ */}
          <div id="thanh-qua" className="space-y-10 scroll-mt-24">
            <h2
              className="text-[52px] sm:text-[88px] md:text-[136px] leading-[1.05] uppercase text-center font-normal tracking-wider select-none"
              style={{ fontFamily: SERIF, color: "rgba(255, 255, 255, 0.33)" }}
            >
              THÀNH QUẢ
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {ACHIEVEMENTS.map((text, idx) => (
                <div
                  key={idx}
                  className="aspect-square max-w-[260px] mx-auto w-full rounded-full border border-[#C19646]/75 bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-7 text-center"
                >
                  <p className="text-[14.5px] leading-[1.6] text-white/95">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: INTERIOR PHOTO PAIR + NHỮNG KHÓ KHĂN KHI KHỞI NGHIỆP CAFE */}
      <section
        id="kho-khan-chinh"
        className="w-full bg-black text-white py-16 md:py-[92px] scroll-mt-20"
      >
        <div className="w-full max-w-[1140px] mx-auto px-5 space-y-16">
          {(interiorLeft || interiorRight) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {interiorLeft && (
                <div className="border border-[#C19646]/75 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={interiorLeft}
                    alt="Không gian quán Gờ Càfê"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
              )}
              {interiorRight && (
                <div className="border border-[#C19646]/75 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={interiorRight}
                    alt="Không gian Gờ Càfê"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <h2
                className="text-[30px] md:text-[38px] leading-[1.2] uppercase font-semibold text-white"
                style={{ fontFamily: SERIF }}
              >
                NHỮNG KHÓ KHĂN
                <br />
                <span className="text-[#C19646]">KHI KHỞI NGHIỆP CAFE</span>
              </h2>
              <div className="w-20 h-[2px] bg-[#C19646] mt-5" />
            </div>

            <div className="lg:col-span-7 space-y-5">
              {CHALLENGES.map((item, idx) => (
                <div
                  key={idx}
                  className="border-l-2 border-[#C19646]/70 pl-4 py-0.5 space-y-1"
                >
                  <p className="text-[16px] font-bold text-white leading-snug">{item.lead}</p>
                  {item.detail && (
                    <p className="text-[14.5px] text-white/80 leading-relaxed">{item.detail}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: GỜ CÀFÊ HỖ TRỢ ĐƯỢC GÌ? */}
      <section
        id="go-ho-tro-duoc-gi"
        className="w-full bg-white text-black py-16 md:py-[96px] scroll-mt-20"
      >
        <div className="w-full max-w-[1140px] mx-auto px-5 space-y-12">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-black/60 font-semibold mb-1">
              GỜ CÀFÊ
            </p>
            <h2
              className="text-[42px] sm:text-[54px] md:text-[68px] leading-[1.12] text-[#C19646] font-normal"
              style={{ fontFamily: SERIF }}
            >
              hỗ trợ được gì?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {SUPPORT_BENEFITS.map((item) => (
              <div key={item.num} className="flex items-center gap-5">
                <span
                  className="text-[46px] md:text-[56px] leading-none text-[#C19646] font-normal w-10 shrink-0 text-center"
                  style={{ fontFamily: SERIF }}
                >
                  {item.num}
                </span>
                <div className="w-10 h-[1px] bg-[#C19646] shrink-0" aria-hidden="true" />
                <p className="text-[17px] md:text-[18px] font-medium text-black leading-snug">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: TÓM TẮT DỊCH VỤ */}
      <section
        id="tom-tat-dich-vu"
        className="relative w-full py-16 md:py-[92px] bg-[#1c1c1c] scroll-mt-20 overflow-hidden"
      >
        {teamMeetingBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={teamMeetingBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-black/45" />

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5">
          <div className="w-full max-w-[740px] bg-white/95 backdrop-blur-sm p-6 md:p-9 shadow-2xl">
            <h2
              className="text-[28px] md:text-[36px] uppercase text-black font-semibold tracking-wide mb-6"
              style={{ fontFamily: SERIF }}
            >
              TÓM TẮT DỊCH VỤ
            </h2>

            {serviceTableImg ? (
              <div className="space-y-4">
                {/* Structured accessible table matching thong-tin-G.png */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[14.5px]">
                    <thead>
                      <tr className="border-b-2 border-[#C19646]">
                        <th className="py-3 pr-4 font-bold text-black w-[30%]">Hạng mục</th>
                        <th className="py-3 px-4 font-bold text-[#C19646] w-[35%]">Gờ</th>
                        <th className="py-3 pl-4 font-bold text-black w-[35%]">Đối tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SERVICE_SUMMARY_ROWS.map((row) => (
                        <tr key={row.label} className="border-b border-black/10">
                          <td className="py-4 pr-4 font-bold text-black text-xs uppercase tracking-wide align-top">
                            {row.label}
                          </td>
                          <td className="py-4 px-4 text-black/85 leading-relaxed align-top">
                            {row.go}
                          </td>
                          <td className="py-4 pl-4 text-black/85 leading-relaxed align-top">
                            {row.partner}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* SECTION 8: YÊU CẦU VỚI ĐỐI TÁC, RÀNG BUỘC & CÁC BƯỚC HỢP TÁC */}
      <section className="w-full bg-white text-black py-16 md:py-[96px]">
        <div className="w-full max-w-[1140px] mx-auto px-5 space-y-20">
          {/* Top 3 columns */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div id="yeu-cau-voi-doi-tac" className="lg:col-span-4 space-y-5 scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-[#C19646] shrink-0" />
                <h2 className="text-[24px] md:text-[28px] font-bold uppercase text-black leading-tight">
                  YÊU CẦU VỚI ĐỐI TÁC
                </h2>
              </div>
              <ul className="space-y-4 text-[15.5px] leading-[1.6] text-black/90">
                <li>
                  • Có cùng triết lý kinh doanh{" "}
                  <strong className="text-[#C19646] font-semibold">cafe sạch</strong>.
                </li>
                <li>
                  • Có hiểu biết cơ bản về kinh doanh và vận hành cửa hàng một cách bền vững.
                </li>
                <li>• Đủ tài chính để xây dựng một cửa hàng chỉn chu, bền vững.</li>
              </ul>
            </div>

            <div className="lg:col-span-4 flex justify-center">
              {baristaPortrait && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={baristaPortrait}
                  alt="Pha chế Gờ Càfê"
                  className="w-full max-w-[280px] aspect-[3/4] object-cover shadow-md"
                />
              )}
            </div>

            <div id="rang-buoc" className="lg:col-span-4 space-y-5 scroll-mt-24">
              <div className="relative">
                <span
                  className="block text-[40px] italic text-[#C19646]/20 leading-none select-none"
                  style={{ fontFamily: SERIF }}
                  aria-hidden="true"
                >
                  Ràng buộc
                </span>
                <h2 className="-mt-6 text-[24px] md:text-[28px] font-bold uppercase text-black leading-tight">
                  RÀNG BUỘC
                </h2>
              </div>
              <ul className="space-y-3 text-[15.5px] leading-[1.6] text-black/90">
                <li>• Xây dựng theo concept chung</li>
                <li>• Tác phong nhân sự (đồng phục, đào tạo)</li>
                <li>• Hệ thống phần mềm (camera, pos)</li>
                <li>• Nguyên vật liệu, công thức chuẩn</li>
                <li>• Menu, giá bán cho những món chính</li>
              </ul>
            </div>
          </div>

          {/* Bottom Process Flow: CÁC BƯỚC HỢP TÁC */}
          <div id="cac-buoc-hop-tac" className="space-y-10 scroll-mt-24 pt-6 border-t border-black/10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-[#C19646] shrink-0" />
                <h2 className="text-[24px] md:text-[30px] font-bold uppercase text-black">
                  CÁC BƯỚC HỢP TÁC
                </h2>
              </div>
              {circleCoffee && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={circleCoffee}
                  alt=""
                  aria-hidden="true"
                  className="hidden md:block w-16 h-16 rounded-full object-cover border border-[#C19646]"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {COOPERATION_STEPS.map((step) => (
                <div
                  key={step.num}
                  className="relative border border-[#C19646]/45 p-6 bg-[#FAFAFA] space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-black text-white font-bold text-base flex items-center justify-center shrink-0">
                      {step.num}
                    </span>
                    <div className="h-[1px] flex-1 bg-[#C19646]/60" />
                  </div>
                  <h3 className="text-[16px] font-bold text-black leading-snug">{step.title}</h3>
                  {step.sub && (
                    <p className="text-[14px] text-black/75 leading-relaxed">{step.sub}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: CÁC MỨC PHÍ & DỊCH VỤ HỖ TRỢ */}
      <section className="w-full bg-[#1A1A1A] text-white py-20 md:py-[100px]">
        <div className="w-full max-w-[1140px] mx-auto px-5 space-y-20">
          {/* Top Half: CÁC MỨC PHÍ */}
          <div className="space-y-10 text-center">
            <h2
              className="text-[42px] sm:text-[56px] md:text-[70px] leading-[1.15] uppercase font-normal tracking-wider"
              style={{ fontFamily: SERIF, color: "rgba(255, 255, 255, 0.33)" }}
            >
              CÁC MỨC PHÍ
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[860px] mx-auto">
              {[
                { label: "Đầu tư ban đầu", value: "400-600 triệu" },
                { label: "Lợi nhuận mỗi tháng", value: "20-70 triệu" },
                { label: "Kỳ vọng lãi", value: "2,5 đến 9 lần" },
              ].map((fee) => (
                <div
                  key={fee.label}
                  className="aspect-square max-w-[250px] mx-auto w-full rounded-full border border-[#C19646]/80 bg-black/30 flex flex-col items-center justify-center p-6 text-center space-y-2"
                >
                  <span className="text-sm uppercase tracking-wider text-white/80">
                    {fee.label}
                  </span>
                  <span
                    className="text-[26px] md:text-[30px] font-semibold text-[#C19646] leading-tight"
                    style={{ fontFamily: SERIF }}
                  >
                    {fee.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Half: DỊCH VỤ HỖ TRỢ */}
          <div
            id="dich-vu-ho-tro"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-10 border-t border-white/10 scroll-mt-24"
          >
            <div className="lg:col-span-6 space-y-8">
              <h2
                className="text-[34px] md:text-[45px] leading-[1.2] uppercase font-normal text-white"
                style={{ fontFamily: SERIF }}
              >
                DỊCH VỤ HỖ TRỢ
              </h2>

              <div className="space-y-6">
                {SUPPORT_SERVICES.map((grp) => (
                  <div key={grp.title} className="space-y-2">
                    <h3 className="text-[24px] md:text-[28px] font-semibold text-[#C19646] leading-tight">
                      {grp.title}
                    </h3>
                    <ul className="space-y-1 text-[15.5px] text-white/90">
                      {grp.items.map((it) => (
                        <li key={it}>• {it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              {roasterPhoto && (
                <div className="border border-[#C19646]/50 p-2 w-full max-w-[500px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={roasterPhoto}
                    alt="Dịch vụ hỗ trợ vận hành Gờ Càfê"
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
