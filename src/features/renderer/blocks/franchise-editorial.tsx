"use client";

import { isSafeColor } from "@/config/theme-tokens";
import { resolveMediaUrl } from "../media";

export interface FranchiseTocLink {
  label: string;
  href: string;
}

export interface FranchiseTocGroup {
  num: string;
  title: string;
  links: FranchiseTocLink[];
}

export interface FranchiseChallengeItem {
  lead: string;
  rest: string;
  detail: string;
}

export interface FranchiseStepItem {
  num: string;
  title: string;
  sub: string;
}

export interface FranchiseServiceGroup {
  title: string;
  items: string[];
}

export interface FranchiseSectionVisibility {
  hero?: boolean;
  toc?: boolean;
  philosophy?: boolean;
  vision?: boolean;
  achievements?: boolean;
  interior?: boolean;
  challenges?: boolean;
  support?: boolean;
  serviceTable?: boolean;
  partner?: boolean;
  steps?: boolean;
  fees?: boolean;
  services?: boolean;
}

export interface FranchiseAchievementCircle {
  before?: string;
  highlight: string;
  after?: string;
}

export interface FranchiseFeeCircle {
  label: string;
  value: string;
}

export interface FranchiseEditorialContent {
  accentColor?: string;
  visibility?: FranchiseSectionVisibility;
  heroEyebrow?: string;
  heroTitleLine1?: string;
  heroTitleLine2?: string;
  heroSubtitle?: string;
  tocTitle?: string;
  tocGroups?: FranchiseTocGroup[];
  philosophyHeadingLine1?: string;
  philosophyHeadingLine2?: string;
  philosophyCol1Title?: string;
  philosophyCol1Body?: string[];
  labelPrice?: string;
  philosophyPrice?: string;
  labelSpace?: string;
  philosophySpaces?: string[];
  labelArea?: string;
  philosophyArea?: string;
  philosophyCol2Title?: string;
  philosophyCol2Body?: string[];
  labelDrinks?: string;
  drinkCoffeeLabel?: string;
  drinkTeaLabel?: string;
  drinkYogurtLabel?: string;
  labelCustomers?: string;
  philosophyCustomers?: string;
  labelLocation?: string;
  philosophyLocation?: string;
  visionQuote?: string;
  visionBadge?: string;
  achievementsTitle?: string;
  achievementsUseImage?: boolean;
  achievementCircles?: FranchiseAchievementCircle[];
  challengesHeading1?: string;
  challengesHeading2?: string;
  challenges?: FranchiseChallengeItem[];
  supportHeading?: string;
  supportBenefits?: string[];
  partnerReqTitle?: string;
  partnerReqs?: string[];
  constraintsTitle?: string;
  constraints?: string[];
  stepsHeadingLine1?: string;
  stepsHeadingLine2?: string;
  steps?: FranchiseStepItem[];
  feesTitle?: string;
  feesUseImage?: boolean;
  feeCircles?: FranchiseFeeCircle[];
  servicesTitle?: string;
  supportServices?: FranchiseServiceGroup[];
}

export interface FranchiseEditorialPayload {
  variant?: string;
  content?: FranchiseEditorialContent;
  // Section 1 & 2
  heroBgUrl?: string;
  heroCupsUrl?: string;
  heroGoldOrbUrl?: string;
  tocBgUrl?: string;
  // Section 3
  trietLyBgUrl?: string;
  icedCupsUrl?: string;
  drinkCoffeeIconUrl?: string;
  drinkTeaIconUrl?: string;
  drinkYogurtIconUrl?: string;
  // Section 4
  roasteryOperatorBgUrl?: string;
  quoteMarksUrl?: string;
  founderPhotoUrl?: string;
  achievementsGraphicUrl?: string;
  // Section 5
  interiorLeftUrl?: string;
  interiorRightUrl?: string;
  pensivePortraitUrl?: string;
  // Section 6
  goLogoWordmarkUrl?: string;
  // Section 7
  teamMeetingBgUrl?: string;
  serviceTableGraphicUrl?: string;
  // Section 8
  baristaPortraitUrl?: string;
  rangBuocHeaderUrl?: string;
  coffeeScoopCircleUrl?: string;
  // Section 9
  darkTextureBgUrl?: string;
  feesVennGraphicUrl?: string;
  roasterRedApronUrl?: string;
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

const CHALLENGES = [
  {
    lead: "KHÔNG",
    rest: " biết cách tìm mặt bằng.",
    detail: "80% cửa hàng cafe thất bại là do sai vị trí.",
  },
  {
    lead: "KHÔNG",
    rest: " biết cách thi công quán phù hợp.",
    detail:
      "Thi công, trang trí, bàn ghế, menu, giá bán,… rất nhiều thứ phải ăn khớp với nhau. Sai một thứ thì mô hình không phù hợp",
  },
  {
    lead: "KHÔNG",
    rest: " biết cách quản lý nhân viên, quản lý tài chính, vận hành.",
    detail: "",
  },
  {
    lead: "KHÔNG",
    rest: " biết cách pha chế, chọn nguyên vật liệu tốt.",
    detail: "",
  },
  {
    lead: "KHÔNG",
    rest: " biết rõ các thủ tục pháp lý, thuế, giấy phép, vsattp, trật tự đô thị,...",
    detail: "",
  },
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

export const DEFAULT_FRANCHISE_CONTENT: Required<FranchiseEditorialContent> = {
  accentColor: "#C19646",
  visibility: {
    hero: true,
    toc: true,
    philosophy: true,
    vision: true,
    achievements: true,
    interior: true,
    challenges: true,
    support: true,
    serviceTable: true,
    partner: true,
    steps: true,
    fees: true,
    services: true,
  },
  heroEyebrow: "CẨM NANG",
  heroTitleLine1: "NHƯỢNG QUYỀN",
  heroTitleLine2: "THƯƠNG HIỆU",
  heroSubtitle: "Gờ càfê bắt đầu nhượng quyền từ 2023",
  tocTitle: "MỤC LỤC",
  tocGroups: TOC_GROUPS,
  philosophyHeadingLine1: "TRIẾT LÝ",
  philosophyHeadingLine2: "KINH DOANH",
  philosophyCol1Title: "Cafe không phải là mặt hàng xa xỉ",
  philosophyCol1Body: [
    "Cafe nên là thức uống ai cũng có thể uống được hàng ngày. Nó là năng lượng, là chất xúc tác cho các mối quan hệ mỗi ngày.",
    "Do vậy, tại Gờ chúng tôi luôn cố gắng cung cấp những trải nghiệm đi cafe với mức giá mà đa số mọi người có thể thưởng thức hàng ngày.",
  ],
  labelPrice: "Mức giá",
  philosophyPrice: "Trung cấp",
  labelSpace: "Không gian quán",
  philosophySpaces: ["Không gian mở", "Thân thuộc", "Không theo trend", "Không đẹp lộng lẫy"],
  labelArea: "Diện tích",
  philosophyArea: "Trung bình (60-150m2)",
  philosophyCol2Title: "Người Việt xứng đáng uống cafe tốt hơn",
  philosophyCol2Body: [
    "Là cường quốc xuất khẩu cafe, người Việt xứng đáng được uống những loại cafe chất lượng tốt hơn và hợp vệ sinh hơn.",
    "Cafe tỉ lệ chín cao, sơ chế đúng chuẩn sẽ mang lại hương vị tuyệt vời là kim chỉ nam của Gờ.",
  ],
  labelDrinks: "Thức uống chủ đạo",
  drinkCoffeeLabel: "Cà phê",
  drinkTeaLabel: "Trà",
  drinkYogurtLabel: "Yogurt",
  labelCustomers: "Đối tượng khách hàng",
  philosophyCustomers: "Trưởng thành, đã đi làm",
  labelLocation: "Địa điểm mở",
  philosophyLocation: "Gần khu văn phòng, hoặc khu dân cư sinh sống",
  visionQuote: "Cafe sạch, chất lượng cao là xu hướng tất yếu khi đời sống được cải thiện.",
  visionBadge:
    "Nhượng quyền, chuyển giao kiến thức để cùng tạo nên một cộng đồng kinh doanh cafe bền vững.",
  achievementsTitle: "THÀNH QUẢ",
  achievementsUseImage: false,
  achievementCircles: [
    {
      before: "Hãng online bán chạy\nnhất Việt Nam 2022,",
      highlight: "top 1/2/3",
      after: "trên Shopee với 99%\nkhách hàng hài lòng",
    },
    {
      before: "",
      highlight: "34",
      after: "chi nhánh tại\ntrung tâm HCM,\n100% được sở hữu và\nvận hành bởi Gờ cafe",
    },
    {
      before: "",
      highlight: "10",
      after: "năm kinh doanh\nvới hàng triệu\nkhách hàng",
    },
    {
      before: "Toàn bộ các cửa hàng\nđạt đánh giá trung bình",
      highlight: "4.6/5",
      after: "trên Google\nbởi hàng ngàn\nkhách hàng",
    },
  ],
  challengesHeading1: "NHỮNG KHÓ KHĂN",
  challengesHeading2: "KHI KHỞI NGHIỆP CAFE",
  challenges: CHALLENGES,
  supportHeading: "hỗ trợ được gì?",
  supportBenefits: [
    "Mở đúng quán, đúng địa điểm",
    "Setup quán đúng mô hình",
    "Đào tạo vận hành bài bản, chuyên nghiệp",
    "Cafe chất lượng hàng đầu",
    "Thương hiệu được kiểm chứng và ưa thích",
    "Hỗ trợ, đào tạo vận hành mạnh mẽ",
    "Tạo ưu thế lâu dài, bền vững",
  ],
  partnerReqTitle: "YÊU CẦU VỚI ĐỐI TÁC",
  partnerReqs: [
    "Có cùng triết lý kinh doanh cafe sạch.",
    "Có hiểu biết cơ bản về kinh doanh và vận hành cửa hàng một cách bền vững.",
    "Đủ tài chính để xây dựng một cửa hàng chỉn chu, bền vững.",
  ],
  constraintsTitle: "RÀNG BUỘC",
  constraints: [
    "Xây dựng theo concept chung",
    "Tác phong nhân sự (đồng phục, đào tạo)",
    "Hệ thống phần mềm (camera, pos)",
    "Nguyên vật liệu, công thức chuẩn",
    "Menu, giá bán cho những món chính",
  ],
  stepsHeadingLine1: "CÁC BƯỚC",
  stepsHeadingLine2: "HỢP TÁC",
  steps: [
    { num: "1", title: "Tìm hiểu cơ hội hợp tác & Thẩm định năng lực nhà đầu tư", sub: "" },
    { num: "2", title: "Thẩm định mặt bằng & Đặt cọc nhượng quyền", sub: "" },
    { num: "3", title: "Chốt mặt bằng và ký hợp đồng chính thức", sub: "" },
    { num: "4", title: "Setup quán", sub: "Gờ càfê tư vấn và giám sát" },
    { num: "5", title: "Đào tạo và chuyển giao", sub: "Đào tạo nhân sự, pha chế, vận hành cửa hàng" },
    { num: "6", title: "Hỗ trợ vận hành", sub: "" },
  ],
  feesTitle: "CÁC MỨC PHÍ",
  feesUseImage: false,
  feeCircles: [
    { label: "Đầu tư ban đầu", value: "400-600 triệu" },
    { label: "Lợi nhuận mỗi tháng", value: "20-70 triệu" },
    { label: "Kỳ vọng lãi", value: "2,5 đến 9 lần" },
  ],
  servicesTitle: "DỊCH VỤ HỖ TRỢ",
  supportServices: SUPPORT_SERVICES,
};

export function FranchiseEditorialView({ payload }: { payload: FranchiseEditorialPayload }) {
  const c: Required<FranchiseEditorialContent> = {
    ...DEFAULT_FRANCHISE_CONTENT,
    ...(payload.content || {}),
    visibility: {
      ...DEFAULT_FRANCHISE_CONTENT.visibility,
      ...(payload.content?.visibility || {}),
    },
  };
  const vis = c.visibility;
  const accent = isSafeColor(c.accentColor) ? c.accentColor : "#C19646";
  const tocGroups = c.tocGroups?.length ? c.tocGroups : DEFAULT_FRANCHISE_CONTENT.tocGroups;
  const challenges = c.challenges?.length ? c.challenges : DEFAULT_FRANCHISE_CONTENT.challenges;
  const achievementCircles = c.achievementCircles?.length
    ? c.achievementCircles
    : DEFAULT_FRANCHISE_CONTENT.achievementCircles;
  const feeCircles = c.feeCircles?.length ? c.feeCircles : DEFAULT_FRANCHISE_CONTENT.feeCircles;
  const benefits = c.supportBenefits?.length
    ? c.supportBenefits
    : DEFAULT_FRANCHISE_CONTENT.supportBenefits;
  const steps = c.steps?.length ? c.steps : DEFAULT_FRANCHISE_CONTENT.steps;
  const topSteps = steps.slice(0, Math.ceil(steps.length / 2));
  const bottomSteps = steps.slice(Math.ceil(steps.length / 2)).reverse();
  const supportServices = c.supportServices?.length
    ? c.supportServices
    : DEFAULT_FRANCHISE_CONTENT.supportServices;
  const heroBg = resolveMediaUrl(payload.heroBgUrl);
  const heroCups = resolveMediaUrl(payload.heroCupsUrl);
  const heroGoldOrb = resolveMediaUrl(payload.heroGoldOrbUrl);
  const tocBg = resolveMediaUrl(payload.tocBgUrl);

  const trietLyBg = resolveMediaUrl(payload.trietLyBgUrl);
  const icedCups = resolveMediaUrl(payload.icedCupsUrl);
  const drinkCoffeeIcon = resolveMediaUrl(payload.drinkCoffeeIconUrl);
  const drinkTeaIcon = resolveMediaUrl(payload.drinkTeaIconUrl);
  const drinkYogurtIcon = resolveMediaUrl(payload.drinkYogurtIconUrl);

  const roasteryOperatorBg = resolveMediaUrl(payload.roasteryOperatorBgUrl);
  const quoteMarks = resolveMediaUrl(payload.quoteMarksUrl);
  const founderPhoto = resolveMediaUrl(payload.founderPhotoUrl);
  const achievementsGraphic = resolveMediaUrl(payload.achievementsGraphicUrl);

  const interiorLeft = resolveMediaUrl(payload.interiorLeftUrl);
  const interiorRight = resolveMediaUrl(payload.interiorRightUrl);
  const pensivePortrait = resolveMediaUrl(payload.pensivePortraitUrl);

  const goLogoWordmark = resolveMediaUrl(payload.goLogoWordmarkUrl);

  const teamMeetingBg = resolveMediaUrl(payload.teamMeetingBgUrl);
  const serviceTableGraphic = resolveMediaUrl(payload.serviceTableGraphicUrl);

  const baristaPortrait = resolveMediaUrl(payload.baristaPortraitUrl);
  const rangBuocHeader = resolveMediaUrl(payload.rangBuocHeaderUrl);
  const coffeeScoopCircle = resolveMediaUrl(payload.coffeeScoopCircleUrl);

  const darkTextureBg = resolveMediaUrl(payload.darkTextureBgUrl);
  const feesVennGraphic = resolveMediaUrl(payload.feesVennGraphicUrl);
  const roasterRedApron = resolveMediaUrl(payload.roasterRedApronUrl);

  return (
    <div
      className="w-full select-text overflow-x-clip"
      style={{ fontFamily: SANS, ["--fe-accent" as string]: accent }}
    >
      {/* SECTION 1: HERO BANNER */}
      {vis.hero !== false && (
      <section
        data-edit-section="hero"
        className="relative w-full bg-black text-white pt-20 pb-20 md:pt-[100px] md:pb-[85px] overflow-hidden"
      >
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
          {/* Left circular framed 2-glass coffee photo + overlapping gold orb */}
          <div className="md:col-span-5 flex justify-center md:justify-start">
            <div className="relative w-[270px] h-[270px] sm:w-[320px] sm:h-[320px] md:w-[360px] md:h-[360px]">
              <div className="relative z-10 w-full h-full rounded-full border border-white/85 p-4 md:p-5">
                {heroCups && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={heroCups}
                    alt="Gờ Càfê Nhượng Quyền"
                    className="w-full h-full object-cover rounded-full"
                  />
                )}
              </div>
              {heroGoldOrb ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={heroGoldOrb}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -bottom-16 z-20 w-[190px] md:w-[230px] h-auto opacity-85"
                />
              ) : (
                <div
                  className="pointer-events-none absolute -right-10 -bottom-14 z-20 w-[200px] h-[200px] rounded-full bg-[#C19646]/50"
                  aria-hidden="true"
                />
              )}
            </div>
          </div>

          {/* Right-aligned editorial display headings */}
          <div className="md:col-span-7 text-center md:text-right space-y-2">
            <p
              className="text-[28px] sm:text-[34px] md:text-[40px] leading-[1.2] uppercase text-white font-normal tracking-wide"
              style={{ fontFamily: SERIF }}
            >
              {c.heroEyebrow}
            </p>
            <h1
              className="text-[38px] sm:text-[48px] md:text-[60px] leading-[1.15] uppercase text-[var(--fe-accent)] font-normal tracking-wide md:-mt-2"
              style={{ fontFamily: SERIF }}
            >
              {c.heroTitleLine1}
              <br />
              {c.heroTitleLine2}
            </h1>
            <p className="text-[18px] sm:text-[21px] md:text-[24px] leading-[1.3] text-white/95 font-light pt-2">
              {c.heroSubtitle}
            </p>
          </div>
        </div>
      </section>
      )}

      {/* SECTION 2: MỤC LỤC */}
      {vis.toc !== false && (
      <section
        data-edit-section="hero"
        className="relative w-full bg-black text-white pt-12 pb-20 md:pt-[52px] md:pb-[96px] overflow-hidden"
      >
        {tocBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={tocBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-top opacity-90"
          />
        )}

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5">
          <h2
            className="text-[32px] md:text-[40px] leading-[1.2] uppercase text-center text-white font-normal tracking-[0.06em] mb-12 md:mb-14"
            style={{ fontFamily: SERIF }}
          >
            {c.tocTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-5">
            {tocGroups.map((group, gIdx) => (
              <div key={`${group.num}-${gIdx}`} className="flex items-start gap-3">
                <span
                  className="text-[52px] leading-[0.82] italic text-white/90 font-light shrink-0 select-none"
                  style={{ fontFamily: SERIF }}
                >
                  {group.num}
                </span>
                <div className="space-y-3 pt-1 min-w-0">
                  <h3 className="text-[17px] xl:text-[18px] font-semibold tracking-[0.4px] text-white leading-snug lg:whitespace-nowrap">
                    {group.title}
                  </h3>
                  <ul className="space-y-2">
                    {group.links.map((lk, lIdx) => (
                      <li key={`${lk.href}-${lIdx}`} className="flex items-center gap-2">
                        <span className="w-3.5 h-[1px] bg-white/55 shrink-0" aria-hidden="true" />
                        <a
                          href={lk.href}
                          className="text-[12.5px] uppercase tracking-[0.04em] text-white/85 hover:text-[var(--fe-accent)] transition-colors"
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
      )}

      {/* SECTION 3: TRIẾT LÝ KINH DOANH */}
      {vis.philosophy !== false && (
      <section
        id="triet-ly"
        data-edit-section="philosophy"
        className="relative w-full bg-white text-black py-16 md:py-[104px] scroll-mt-20 overflow-hidden"
      >
        {trietLyBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={trietLyBg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 w-[680px] max-w-full h-auto opacity-80"
          />
        )}

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5 space-y-14">
          {/* Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <h2
                className="text-[44px] sm:text-[52px] md:text-[58px] leading-[1.15] tracking-[2px] uppercase text-black font-normal"
                style={{ fontFamily: SERIF }}
              >
                <span className="block whitespace-nowrap">{c.philosophyHeadingLine1}</span>
                <span className="block whitespace-nowrap">{c.philosophyHeadingLine2}</span>
              </h2>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <h3
                className="text-[26px] md:text-[29px] leading-[1.2] italic font-semibold text-[var(--fe-accent)]"
                style={{ fontFamily: SERIF }}
              >
                {c.philosophyCol1Title}
              </h3>
              {c.philosophyCol1Body.map((para, i) => (
                <p key={i} className="text-[15.5px] md:text-[16px] leading-[1.55] text-black/90">
                  {para}
                </p>
              ))}
            </div>

            <div className="lg:col-span-3 bg-[#F5F5F5] p-5 space-y-4 text-[13.5px] leading-[1.55]">
              <div>
                <div className="font-semibold text-[var(--fe-accent)]">{c.labelPrice}</div>
                <div className="text-black/80 mt-0.5">{c.philosophyPrice}</div>
              </div>
              <div>
                <div className="font-semibold text-[var(--fe-accent)]">{c.labelSpace}</div>
                <ul className="text-black/80 mt-1 space-y-0.5">
                  {c.philosophySpaces.map((sp, i) => (
                    <li key={i}>{sp}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-[var(--fe-accent)]">{c.labelArea}</div>
                <div className="text-black/80 mt-0.5">{c.philosophyArea}</div>
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-4">
              <h3
                className="text-[26px] md:text-[29px] leading-[1.2] italic font-semibold text-[var(--fe-accent)]"
                style={{ fontFamily: SERIF }}
              >
                {c.philosophyCol2Title}
              </h3>
              {c.philosophyCol2Body.map((para, i) => (
                <p key={i} className="text-[15.5px] md:text-[16px] leading-[1.55] text-black/90">
                  {para}
                </p>
              ))}
            </div>

            <div className="lg:col-span-4 bg-[#F5F5F5] p-5 space-y-4 text-[13.5px] leading-[1.55]">
              <div>
                <div className="font-semibold text-[var(--fe-accent)] mb-2.5">{c.labelDrinks}</div>
                <div className="flex items-end gap-6">
                  <div className="flex flex-col items-center gap-1">
                    {drinkCoffeeIcon && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={drinkCoffeeIcon} alt={c.drinkCoffeeLabel} className="h-10 w-auto object-contain" />
                    )}
                    <span className="text-xs text-black/80">{c.drinkCoffeeLabel}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    {drinkTeaIcon && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={drinkTeaIcon} alt={c.drinkTeaLabel} className="h-10 w-auto object-contain" />
                    )}
                    <span className="text-xs text-black/80">{c.drinkTeaLabel}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    {drinkYogurtIcon && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={drinkYogurtIcon} alt={c.drinkYogurtLabel} className="h-10 w-auto object-contain" />
                    )}
                    <span className="text-xs text-black/80">{c.drinkYogurtLabel}</span>
                  </div>
                </div>
              </div>
              <div>
                <div className="font-semibold text-[var(--fe-accent)]">{c.labelCustomers}</div>
                <div className="text-black/80 mt-0.5">{c.philosophyCustomers}</div>
              </div>
              <div>
                <div className="font-semibold text-[var(--fe-accent)]">{c.labelLocation}</div>
                <div className="text-black/80 mt-0.5">{c.philosophyLocation}</div>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              {icedCups && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={icedCups}
                  alt="Ly cà phê đá Gờ"
                  className="w-60 h-60 md:w-[270px] md:h-[270px] rounded-full object-cover shadow-md"
                />
              )}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* SECTION 4: TẦM NHÌN & THÀNH QUẢ */}
      {(vis.vision !== false || vis.achievements !== false) && (
      <section
        data-edit-section="vision"
        className="relative w-full bg-[#0b0b0b] text-white py-20 md:py-[100px] overflow-hidden"
      >
        {roasteryOperatorBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={roasteryOperatorBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/75" />

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5 space-y-16">
          {/* Top Half: TẦM NHÌN */}
          {vis.vision !== false && (
          <div
            id="tam-nhin"
            className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center scroll-mt-24"
          >
            <div className="md:col-span-7 space-y-6">
              <div className="relative">
                <blockquote
                  className="text-[26px] md:text-[34px] italic leading-[1.3] text-white font-normal max-w-[460px]"
                  style={{ fontFamily: SERIF }}
                >
                  {c.visionQuote}
                </blockquote>
                {quoteMarks && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={quoteMarks}
                    alt=""
                    aria-hidden="true"
                    className="w-16 md:w-20 h-auto mt-2 ml-36 opacity-80"
                  />
                )}
              </div>

              <div
                className="w-[210px] h-[210px] rounded-full border border-[#e3c27a]/60 flex items-center justify-center p-6 text-center md:ml-14 shadow-lg"
                style={{ backgroundColor: `color-mix(in srgb, ${accent} 78%, transparent)` }}
              >
                <p className="text-[13px] leading-[1.55] text-white font-medium">
                  {c.visionBadge}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 flex justify-center">
              {founderPhoto && (
                <div className="w-[280px] h-[280px] md:w-[360px] md:h-[360px] rounded-full overflow-hidden border border-white/30 shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={founderPhoto}
                    alt="Người sáng lập Gờ Càfê"
                    className="w-full h-full object-cover rounded-full"
                  />}
                </div>
              )}
            </div>
          </div>
          )}

          {/* Bottom Half: THÀNH QUẢ */}
          {vis.achievements !== false && (
          <div id="thanh-qua" className="space-y-8 scroll-mt-24 pt-4">
            <h2
              className="text-[52px] sm:text-[90px] md:text-[148px] leading-[1.0] uppercase text-center font-normal tracking-wider select-none"
              style={{ fontFamily: SERIF, color: "rgba(255, 255, 255, 0.33)" }}
            >
              {c.achievementsTitle}
            </h2>

            {c.achievementsUseImage && achievementsGraphic ? (
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={achievementsGraphic}
                  alt={c.achievementsTitle}
                  className="w-full max-w-[660px] h-auto object-contain"
                />
              </div>
            ) : (
              <div className="flex justify-center pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 place-items-center max-w-[660px] w-full">
                  {achievementCircles.map((item, idx) => (
                    <div
                      key={idx}
                      data-edit-item={`achievement-${idx}`}
                      className="w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-full flex flex-col items-center justify-center text-center px-8 py-6 -my-3 sm:-m-4 transition-transform hover:scale-[1.02]"
                      style={{
                        border: `1px solid color-mix(in srgb, ${accent} 58%, transparent)`,
                      }}
                    >
                      {item.before?.trim() && (
                        <p className="text-[13px] sm:text-[14px] leading-[1.55] text-white/90 whitespace-pre-line">
                          {item.before}
                        </p>
                      )}
                      {item.highlight?.trim() && (
                        <p
                          className="text-[32px] sm:text-[40px] italic font-normal leading-[1.15] my-1.5"
                          style={{ fontFamily: SERIF, color: accent }}
                        >
                          {item.highlight}
                        </p>
                      )}
                      {item.after?.trim() && (
                        <p className="text-[13px] sm:text-[14px] leading-[1.55] text-white/90 whitespace-pre-line">
                          {item.after}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          )}
        </div>
      </section>
      )}

      {/* SECTION 5: INTERIOR PHOTO PAIR (3:4 PORTRAIT) + PENSIVE PORTRAIT & KHÓ KHĂN */}
      {(vis.interior !== false || vis.challenges !== false) && (
      <section
        id="kho-khan-chinh"
        data-edit-section="vision"
        className="w-full bg-black text-white pt-16 pb-0 md:pt-[88px] scroll-mt-20"
      >
        {/* Top: 2 tall portrait interior photos */}
        {vis.interior !== false && (
        <div className="w-full max-w-[1000px] mx-auto px-5 pb-16 md:pb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {interiorLeft && (
              <div className="border p-2" style={{ borderColor: `color-mix(in srgb, ${accent} 70%, transparent)` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={interiorLeft}
                  alt="Không gian quán Gờ Càfê"
                  className="w-full aspect-[3/4] object-cover"
                />
              </div>
            )}
            {interiorRight && (
              <div className="border p-2" style={{ borderColor: `color-mix(in srgb, ${accent} 70%, transparent)` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={interiorRight}
                  alt="Không gian khách ngồi Gờ Càfê"
                  className="w-full aspect-[3/4] object-cover"
                />
              </div>
            )}
          </div>
        </div>
        )}

        {/* Bottom: Left monochrome pensive portrait, Right heading + KHÔNG items */}
        {vis.challenges !== false && (
        <div className="w-full max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 flex justify-center lg:justify-start">
            {pensivePortrait && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={pensivePortrait}
                alt="Những khó khăn khi khởi nghiệp cafe"
                className="w-full max-w-[560px] h-auto object-contain"
              />
            )}
          </div>

          <div className="lg:col-span-6 px-6 md:px-10 py-12 lg:py-16 space-y-6">
            <h2
              className="text-[28px] md:text-[37px] leading-[1.2] uppercase font-semibold text-white"
              style={{ fontFamily: SERIF }}
            >
              {c.challengesHeading1}
              <br />
              {c.challengesHeading2}
            </h2>

            <div className="space-y-4">
              {challenges.map((item, idx) => (
                <div key={idx} className="space-y-0.5 text-[15px] leading-[1.55]">
                  <p className="text-white/95">
                    <strong className="font-bold text-white">{item.lead}</strong>
                    {item.rest}
                  </p>
                  {item.detail && <p className="text-white/80">{item.detail}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
        )}
      </section>
      )}

      {/* SECTION 6: GỜ CÀFÊ HỖ TRỢ ĐƯỢC GÌ? */}
      {vis.support !== false && (
      <section
        id="go-ho-tro-duoc-gi"
        data-edit-section="support"
        className="w-full bg-white text-black py-16 md:py-[92px] scroll-mt-20"
      >
        <div className="w-full max-w-[1060px] mx-auto px-5 space-y-12">
          {/* Inline Gờ logo + gold serif heading */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 md:gap-6">
            {goLogoWordmark && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={goLogoWordmark}
                alt="Gờ càfê"
                className="h-14 md:h-[78px] w-auto object-contain"
              />
            )}
            <h2
              className="text-[38px] sm:text-[52px] md:text-[66px] leading-[1.1] text-[var(--fe-accent)] font-normal"
              style={{ fontFamily: SERIF }}
            >
              {c.supportHeading}
            </h2>
          </div>

          {/* Staggered 2-column benefits + optional centered last odd item */}
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-7">
              {(benefits.length % 2 === 1 ? benefits.slice(0, -1) : benefits).map((text, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <span
                    className="text-[44px] md:text-[54px] leading-none text-[var(--fe-accent)] font-normal w-9 shrink-0 text-center"
                    style={{ fontFamily: SERIF }}
                  >
                    {idx + 1}
                  </span>
                  <div className="w-10 h-[1px] bg-[var(--fe-accent)] shrink-0" aria-hidden="true" />
                  <p className="text-[16px] md:text-[17px] font-medium text-black leading-snug">
                    {text}
                  </p>
                </div>
              ))}
            </div>

            {benefits.length % 2 === 1 && (
              <div className="flex items-center justify-center gap-4 pt-2">
                <span
                  className="text-[44px] md:text-[54px] leading-none text-[var(--fe-accent)] font-normal w-9 shrink-0 text-center"
                  style={{ fontFamily: SERIF }}
                >
                  {benefits.length}
                </span>
                <div className="w-10 h-[1px] bg-[var(--fe-accent)] shrink-0" aria-hidden="true" />
                <p className="text-[16px] md:text-[17px] font-medium text-black leading-snug">
                  {benefits[benefits.length - 1]}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* SECTION 7: TÓM TẮT DỊCH VỤ (Full-bleed bright team meeting photo + white card) */}
      {vis.serviceTable !== false && (
      <section
        id="tom-tat-dich-vu"
        data-edit-section="media"
        className="relative w-full min-h-[540px] md:min-h-[640px] flex items-start py-12 md:py-16 bg-[#f0f0f0] scroll-mt-20 overflow-hidden"
      >
        {teamMeetingBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={teamMeetingBg}
            alt="Đội ngũ vận hành Gờ Càfê"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5">
          {serviceTableGraphic && (
            <div className="w-full max-w-[660px] bg-white/95 shadow-xl p-3 md:p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={serviceTableGraphic}
                alt="Tóm tắt dịch vụ: Mở quán với thương hiệu Gờ, Vận hành quán, Lãi/lỗ hàng tháng"
                className="w-full h-auto object-contain"
              />
            </div>
          )}
        </div>
      </section>
      )}

      {/* SECTION 8: YÊU CẦU VỚI ĐỐI TÁC, RÀNG BUỘC & CÁC BƯỚC HỢP TÁC */}
      {(vis.partner !== false || vis.steps !== false) && (
      <section className="w-full bg-white text-black py-16 md:py-[96px]">
        <div className="w-full max-w-[1140px] mx-auto px-5 space-y-20">
          {/* Top 3 columns */}
          {vis.partner !== false && (
          <div data-edit-section="support" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div id="yeu-cau-voi-doi-tac" className="lg:col-span-5 space-y-5 scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-[var(--fe-accent)] shrink-0" />
                <h2 className="text-[22px] xl:text-[26px] font-bold uppercase text-black leading-tight whitespace-nowrap">
                  {c.partnerReqTitle}
                </h2>
              </div>
              <ul className="space-y-3.5 text-[15px] leading-[1.6] text-black/90 pl-2">
                {c.partnerReqs.map((req, idx) => (
                  <li key={idx}>— {req}</li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 flex justify-center">
              {baristaPortrait && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={baristaPortrait}
                  alt="Pha chế Gờ Càfê"
                  className="w-full max-w-[230px] h-auto object-cover"
                />
              )}
            </div>

            <div id="rang-buoc" className="lg:col-span-4 space-y-5 scroll-mt-24">
              {rangBuocHeader ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={rangBuocHeader}
                  alt={c.constraintsTitle}
                  className="w-full max-w-[300px] h-auto object-contain"
                />
              ) : (
                <h2 className="text-[26px] font-bold uppercase text-black">{c.constraintsTitle}</h2>
              )}
              <ul className="space-y-2.5 text-[15px] leading-[1.6] text-black/90">
                {c.constraints.map((item, idx) => (
                  <li key={idx}>— {item}</li>
                ))}
              </ul>
            </div>
          </div>
          )}

          {/* Bottom: CÁC BƯỚC HỢP TÁC (S-curve U-turn gold timeline + bottom-left coffee scoop circle) */}
          {vis.steps !== false && (
          <div id="cac-buoc-hop-tac" data-edit-section="steps" className="scroll-mt-24 pt-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left column: Title + bottom-left circular coffee scoop photo */}
              <div className="lg:col-span-3 flex flex-col items-start gap-8">
                <div className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-[var(--fe-accent)] shrink-0 mt-1" />
                  <h2 className="text-[24px] md:text-[28px] font-bold uppercase text-black leading-tight">
                    {c.stepsHeadingLine1}
                    <br />
                    {c.stepsHeadingLine2}
                  </h2>
                </div>
                {coffeeScoopCircle && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={coffeeScoopCircle}
                    alt="Hạt cà phê rang Gờ"
                    className="w-36 h-36 md:w-44 md:h-44 rounded-full object-cover shadow-sm"
                  />
                )}
              </div>

              {/* Right column: U-turn S-curve timeline */}
              <div className="lg:col-span-9">
                <div
                  className="relative md:border-r-2 md:border-t-2 md:border-b-2 md:rounded-r-[110px] md:pr-12 md:py-8 space-y-10 md:space-y-14"
                  style={{ borderColor: `color-mix(in srgb, ${accent} 70%, transparent)` }}
                >
                  {/* Top row */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {topSteps.map((s, idx) => (
                      <div key={`${s.num}-${idx}`} className="space-y-2.5">
                        <span className="inline-flex w-9 h-9 rounded-full bg-black text-white font-bold text-sm items-center justify-center">
                          {s.num}
                        </span>
                        <p className="text-[14px] leading-[1.55] text-black/90 font-medium">
                          {s.title}
                        </p>
                        {s.sub && (
                          <p className="text-[13px] leading-[1.5] text-black/75">{s.sub}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Bottom row (right-to-left U-turn flow on desktop) */}
                  {bottomSteps.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {bottomSteps.map((s, idx) => (
                        <div key={`${s.num}-${idx}`} className="space-y-2">
                          <span className="inline-flex w-9 h-9 rounded-full bg-black text-white font-bold text-sm items-center justify-center">
                            {s.num}
                          </span>
                          <p className="text-[14px] leading-[1.5] text-black font-semibold">
                            {s.title}
                          </p>
                          {s.sub && (
                            <p className="text-[13px] leading-[1.5] text-black/75">{s.sub}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>
      )}

      {/* SECTION 9: CÁC MỨC PHÍ & DỊCH VỤ HỖ TRỢ */}
      {(vis.fees !== false || vis.services !== false) && (
      <section
        data-edit-section="steps"
        className="relative w-full bg-[#1A1A1A] text-white py-20 md:py-[100px] overflow-hidden"
      >
        {darkTextureBg && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={darkTextureBg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
          />
        )}

        <div className="relative z-10 w-full max-w-[1140px] mx-auto px-5 space-y-20">
          {/* Top Half: CÁC MỨC PHÍ */}
          {vis.fees !== false && (
          <div className="space-y-8 text-center">
            <h2
              className="text-[42px] sm:text-[56px] md:text-[70px] leading-[1.15] uppercase font-normal tracking-wider"
              style={{ fontFamily: SERIF, color: "rgba(255, 255, 255, 0.33)" }}
            >
              {c.feesTitle}
            </h2>

            {c.feesUseImage && feesVennGraphic ? (
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={feesVennGraphic}
                  alt={c.feesTitle}
                  className="w-full max-w-[540px] h-auto object-contain"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center pt-2">
                {feeCircles[0] && (
                  <div
                    data-edit-item="fee-0"
                    className="w-[240px] h-[240px] sm:w-[276px] sm:h-[276px] rounded-full flex flex-col items-center justify-center text-center px-6 transition-transform hover:scale-[1.02]"
                    style={{
                      border: `1px solid color-mix(in srgb, ${accent} 58%, transparent)`,
                    }}
                  >
                    <p className="text-[13px] sm:text-[14px] text-white/90 mb-1.5">
                      {feeCircles[0].label}
                    </p>
                    <p
                      className="text-[24px] sm:text-[28px] italic font-normal leading-tight"
                      style={{ fontFamily: SERIF, color: accent }}
                    >
                      {feeCircles[0].value}
                    </p>
                  </div>
                )}
                {feeCircles.length > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-center -mt-6 sm:-mt-16">
                    {feeCircles.slice(1).map((fc, idx) => (
                      <div
                        key={idx}
                        data-edit-item={`fee-${idx + 1}`}
                        className="w-[240px] h-[240px] sm:w-[276px] sm:h-[276px] rounded-full flex flex-col items-center justify-center text-center px-6 -my-3 sm:my-0 sm:-mx-4 transition-transform hover:scale-[1.02]"
                        style={{
                          border: `1px solid color-mix(in srgb, ${accent} 58%, transparent)`,
                        }}
                      >
                        <p className="text-[13px] sm:text-[14px] text-white/90 mb-1.5">
                          {fc.label}
                        </p>
                        <p
                          className="text-[24px] sm:text-[28px] italic font-normal leading-tight"
                          style={{ fontFamily: SERIF, color: accent }}
                        >
                          {fc.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          )}

          {/* Bottom Half: DỊCH VỤ HỖ TRỢ + Red-apron Roaster Photo */}
          {vis.services !== false && (
          <div
            id="dich-vu-ho-tro"
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pt-8 scroll-mt-24"
          >
            <div className="lg:col-span-6 space-y-7">
              <h2
                className="text-[34px] md:text-[45px] leading-[1.2] uppercase font-normal text-white"
                style={{ fontFamily: SERIF }}
              >
                {c.servicesTitle}
              </h2>

              <div className="space-y-6">
                {supportServices.map((grp, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <h3 className="text-[24px] md:text-[32px] font-semibold text-[var(--fe-accent)] leading-tight">
                      {grp.title}
                    </h3>
                    <ul className="space-y-1 text-[15.5px] text-white/90">
                      {grp.items.map((it, itIdx) => (
                        <li key={`${it}-${itIdx}`}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              {roasterRedApron && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={roasterRedApron}
                  alt={c.servicesTitle}
                  className="w-full max-w-[560px] h-auto object-cover shadow-xl"
                />
              )}
            </div>
          </div>
          )}
        </div>
      </section>
      )}
    </div>
  );
}
