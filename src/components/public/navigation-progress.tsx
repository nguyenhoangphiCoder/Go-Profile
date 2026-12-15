"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Thanh tiến trình siêu nhẹ ở mép trên trình duyệt khi điều hướng giữa các trang.
 * Tự kích hoạt khi người dùng click vào bất kỳ thẻ <a> nội bộ nào cùng origin,
 * chạy mượt tới 85% trong lúc server stream, rồi hoàn tất 100% và ẩn đi ngay khi trang mới sẵn sàng.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentKey = `${pathname}?${searchParams?.toString() ?? ""}`;
  const lastKeyRef = useRef(currentKey);

  // Khi URL thực sự thay đổi xong -> kéo lên 100% và ẩn đi mượt mà
  useEffect(() => {
    if (lastKeyRef.current === currentKey) return;
    lastKeyRef.current = currentKey;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current);
    }

    const doneTimer = setTimeout(() => {
      setProgress(100);
      hideRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
    }, 0);

    return () => clearTimeout(doneTimer);
  }, [currentKey]);

  // Lắng nghe click link nội bộ để bật thanh progress ngay lập tức (<16ms)
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      let dest: URL;
      try {
        dest = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
        return;
      }

      if (timerRef.current) clearInterval(timerRef.current);
      if (hideRef.current) clearTimeout(hideRef.current);

      setVisible(true);
      setProgress(18);

      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 86) return prev;
          const step = prev < 50 ? 11 : prev < 75 ? 5 : 2;
          return Math.min(86, prev + step);
        });
      }, 180);
    }

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (timerRef.current) clearInterval(timerRef.current);
      if (hideRef.current) clearTimeout(hideRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#d48b28] via-[#eaa137] to-[#f7c873] shadow-[0_0_10px_rgba(234,161,55,0.7)] transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
