/**
 * Loading Page công khai thương hiệu Gờ Café — hiển thị logo Gờ Café ở trung tâm
 * với vòng xoay vàng đồng tinh tế trong lúc Next.js tải nội dung trang.
 */
export function BrandPageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Đang tải Gờ Café..."
      className="min-h-screen w-full bg-[#12100e] text-[#f5efe6] flex flex-col items-center justify-center px-6 select-none"
    >
      {/* Thanh tiến trình mảnh phía trên */}
      <div className="fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden bg-white/5">
        <div className="mx-auto h-full w-1/3 animate-pulse bg-gradient-to-r from-transparent via-[#eaa137] to-transparent" />
      </div>

      {/* Logo Gờ Café + vòng sáng xoay vàng đồng */}
      <div className="relative flex items-center justify-center">
        {/* Hào quang ấm nhẹ phía sau logo */}
        <div
          aria-hidden="true"
          className="absolute h-28 w-28 rounded-full bg-[#eaa137]/15 blur-xl animate-pulse"
        />

        {/* Vòng xoay viền vàng đồng bao quanh logo */}
        <div
          aria-hidden="true"
          className="h-24 w-24 rounded-full border-2 border-[#eaa137]/20 border-t-[#eaa137] animate-spin"
        />

        {/* Logo tròn Gờ Café ở giữa */}
        <div className="absolute flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-black shadow-lg ring-1 ring-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-gocafe.png"
            alt="Gờ Café"
            width={76}
            height={76}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.35em] text-[#eaa137]/85">
        Gờ Café
      </p>
    </div>
  );
}
