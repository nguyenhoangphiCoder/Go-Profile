/**
 * Loading Page công khai thương hiệu Gờ Café — nền trắng tối giản, logo Gờ Café lớn
 * ở trung tâm với hiệu ứng nhịp thở, gợn sóng lan tỏa và ánh lướt tinh tế.
 */
export function BrandPageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Đang tải Gờ Café..."
      className="min-h-screen w-full bg-white text-neutral-900 flex flex-col items-center justify-center px-6 select-none"
    >
      {/* Thanh tiến trình mảnh phía trên */}
      <div className="fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden bg-neutral-100">
        <div className="mx-auto h-full w-1/3 animate-pulse bg-gradient-to-r from-transparent via-[#eaa137] to-transparent" />
      </div>

      {/* Logo Gờ Café lớn với hiệu ứng nhịp thở + gợn sóng + ánh lướt */}
      <div className="relative flex items-center justify-center">
        {/* Gợn sóng lan tỏa tinh tế trên nền trắng */}
        <span
          aria-hidden="true"
          className="gp-logo-ripple absolute h-36 w-36 sm:h-40 sm:w-40 rounded-full bg-neutral-900/15"
        />

        {/* Logo tròn Gờ Café phóng to */}
        <div className="gp-logo-breath relative flex h-32 w-32 sm:h-40 sm:w-40 items-center justify-center overflow-hidden rounded-full bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-gocafe.png"
            alt="Gờ Café"
            width={160}
            height={160}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
          {/* Tia ánh sáng lướt chéo nhẹ trên mặt logo */}
          <span
            aria-hidden="true"
            className="gp-logo-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
        </div>
      </div>

      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.38em] text-neutral-500">
        Gờ Café
      </p>
    </div>
  );
}
