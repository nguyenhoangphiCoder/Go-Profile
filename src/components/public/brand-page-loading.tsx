/**
 * Loading Page công khai thương hiệu Gờ Café — hiện tức thì (<50ms) khi người dùng
 * truy cập hoặc chuyển trang trong lúc Next.js stream nội dung động từ server.
 */
export function BrandPageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Đang tải trang..."
      className="min-h-screen w-full bg-[#12100e] text-[#f5efe6] flex flex-col"
    >
      {/* Thanh tiến trình chạy mượt phía trên */}
      <div className="fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden bg-white/5">
        <div className="h-full w-1/3 animate-pulse bg-gradient-to-r from-transparent via-[#eaa137] to-transparent mx-auto" />
      </div>

      {/* Skeleton Header */}
      <header className="w-full border-b border-white/10 bg-[#12100e]/80 px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white/10 animate-pulse" />
            <div className="h-4 w-24 rounded bg-white/10 animate-pulse" />
          </div>
          <div className="hidden md:flex items-center gap-6">
            <div className="h-3.5 w-20 rounded bg-white/10 animate-pulse" />
            <div className="h-3.5 w-24 rounded bg-white/10 animate-pulse" />
            <div className="h-3.5 w-16 rounded bg-white/10 animate-pulse" />
            <div className="h-3.5 w-20 rounded bg-white/10 animate-pulse" />
          </div>
        </div>
      </header>

      {/* Trung tâm: Spinner thương hiệu tinh tế */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <div className="relative flex items-center justify-center">
          <div className="h-14 w-14 rounded-full border-2 border-[#eaa137]/20 border-t-[#eaa137] animate-spin" />
          <div className="absolute h-2.5 w-2.5 rounded-full bg-[#eaa137] animate-pulse" />
        </div>
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.28em] text-[#eaa137]/90">
          Đang tải nội dung...
        </p>

        {/* Skeleton nội dung mờ nhẹ phía dưới giúp bố cục ổn định */}
        <div className="mt-10 w-full max-w-3xl space-y-4 opacity-40">
          <div className="mx-auto h-7 w-2/3 rounded-lg bg-white/10 animate-pulse" />
          <div className="mx-auto h-4 w-1/2 rounded bg-white/10 animate-pulse" />
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            <div className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
            <div className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
            <div className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
          </div>
        </div>
      </main>
    </div>
  );
}
