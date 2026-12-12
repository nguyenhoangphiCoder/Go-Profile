"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  MapPin,
  Search,
  Navigation,
  Phone,
  Clock,
  List,
  Map as MapIcon,
  LocateFixed,
  X,
} from "lucide-react";
import type { StoreLocatorBlockPayload } from "@/features/pages/types";
import { normalizeViSearch } from "@/features/branches/geo-utils";
import { PhoneActionButton } from "../phone-action-sheet";
import type { BlockRenderProps } from "../types";

const StoreLocatorMap = dynamic(
  () => import("./store-locator-map").then((m) => m.StoreLocatorMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[380px] flex items-center justify-center bg-zinc-100 text-xs text-zinc-500">
        Đang tải bản đồ chi nhánh...
      </div>
    ),
  }
);

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function StoreLocatorBlock({ block, ctx }: BlockRenderProps) {
  const p = block.payload as StoreLocatorBlockPayload;
  const allBranches = useMemo(() => ctx.branches || [], [ctx.branches]);

  const cardStyle = p.cardStyle || "modern";
  const isClassic = cardStyle === "classic";
  const splitRatio = p.splitRatio || "60-40";
  const heightPx =
    typeof p.heightPx === "number" && p.heightPx >= 400 && p.heightPx <= 760 ? p.heightPx : 560;
  const showSearch = p.showSearch !== false;
  const showDistrictFilter = p.showDistrictFilter !== false;
  const showPhone = p.showPhone !== false;
  const showHours = p.showHours !== false;
  const showDirections = p.showDirections !== false;
  const showNearbyButton = Boolean(p.showNearbyButton);
  const searchPlaceholder =
    p.searchPlaceholder?.trim() || "Tìm tên đường, phường, quận (không cần dấu)...";

  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const districts = useMemo(() => {
    const set = new Set<string>();
    for (const b of allBranches) {
      if (b.district?.trim()) set.add(b.district.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [allBranches]);

  const filtered = useMemo(() => {
    const q = normalizeViSearch(search);
    const list = allBranches.filter((b) => {
      if (district !== "all" && b.district.trim() !== district) return false;
      if (!q) return true;
      const hay = normalizeViSearch(
        `${b.name} ${b.address} ${b.district} ${b.city} ${b.phone || ""}`
      );
      return hay.includes(q);
    });
    if (!userPos) return list;
    return [...list].sort((a, b) => {
      const da =
        typeof a.lat === "number" && typeof a.lng === "number"
          ? haversineKm(userPos.lat, userPos.lng, a.lat, a.lng)
          : Number.POSITIVE_INFINITY;
      const db =
        typeof b.lat === "number" && typeof b.lng === "number"
          ? haversineKm(userPos.lat, userPos.lng, b.lat, b.lng)
          : Number.POSITIVE_INFINITY;
      return da - db;
    });
  }, [allBranches, search, district, userPos]);

  const handleLocateMe = () => {
    if (ctx.mode !== "public") return;
    setLocateError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocateError("Trình duyệt không hỗ trợ định vị GPS.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(nextPos);
        setDistrict("all");
        setSearch("");
        setLocating(false);

        // Tự động chọn và bay tới chi nhánh gần nhất
        let nearestId: string | null = null;
        let minKm = Number.POSITIVE_INFINITY;
        for (const b of allBranches) {
          if (typeof b.lat === "number" && typeof b.lng === "number") {
            const d = haversineKm(nextPos.lat, nextPos.lng, b.lat, b.lng);
            if (d < minKm) {
              minKm = d;
              nearestId = b.id;
            }
          }
        }
        if (nearestId) {
          setSelectedId(nearestId);
          setTimeout(() => {
            const cardEl = cardRefs.current.get(nearestId!);
            cardEl?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }, 80);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocateError(
            "Bạn chưa cấp quyền vị trí cho trình duyệt. Vui lòng bấm biểu tượng ổ khóa trên thanh địa chỉ để cho phép."
          );
        } else if (err.code === err.TIMEOUT) {
          setLocateError("Hết thời gian lấy vị trí. Vui lòng thử bấm lại.");
        } else {
          setLocateError("Không lấy được vị trí hiện tại. Vui lòng bật dịch vụ vị trí trên thiết bị.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleSelectFromMap = (id: string) => {
    setSelectedId(id);
    const cardEl = cardRefs.current.get(id);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleSelectFromList = (id: string) => {
    setSelectedId(id);
    setMobileView("map");
  };

  const getMapsHref = (b: {
    maps_url?: string | null;
    lat?: number | null;
    lng?: number | null;
    address: string;
  }) => {
    if (b.maps_url && /^https?:\/\//i.test(b.maps_url)) return b.maps_url;
    if (typeof b.lat === "number" && typeof b.lng === "number") {
      return `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`;
  };

  const mapColClass = splitRatio === "50-50" ? "@min-[56rem]:col-span-6" : "@min-[56rem]:col-span-7";
  const listColClass =
    splitRatio === "50-50" ? "@min-[56rem]:col-span-6" : "@min-[56rem]:col-span-5";

  const renderSearchControls = () => {
    if (!showSearch && !showDistrictFilter && !showNearbyButton) return null;
    return (
      <div
        className={
          isClassic
            ? "p-3.5 border-b border-[#e8e8e8] bg-[#fafafa] space-y-2.5 shrink-0"
            : "p-3.5 border-b space-y-2.5 shrink-0"
        }
        style={
          isClassic
            ? undefined
            : { borderColor: "var(--gp-surface-border)", backgroundColor: "#F8F7F4" }
        }
      >
        {(showSearch || showNearbyButton) && (
          <div className="flex items-center gap-2">
            {showSearch && (
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className={`w-full h-9 pl-9 pr-8 text-xs border border-zinc-300 bg-white text-[#111111] focus:outline-hidden focus:border-[#000000] ${
                    isClassic ? "rounded-none" : "rounded-xl"
                  }`}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Xoá từ khoá"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            {showNearbyButton && (
              <button
                type="button"
                onClick={handleLocateMe}
                disabled={locating}
                title="Sắp xếp chi nhánh gần vị trí của bạn nhất"
                className={`shrink-0 h-9 px-3 inline-flex items-center gap-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  isClassic ? "rounded-none" : "rounded-xl"
                } ${
                  userPos
                    ? "bg-[#b7985b] text-white border-[#b7985b]"
                    : "bg-white text-[#111111] border-zinc-300 hover:border-[#111111]"
                }`}
              >
                <LocateFixed className={`w-3.5 h-3.5 ${locating ? "animate-spin" : ""}`} />
                <span className="hidden @min-[28rem]:inline">
                  {locating ? "Đang tìm..." : "Gần tôi"}
                </span>
              </button>
            )}
          </div>
        )}

        {locateError && (
          <p className="text-[11px] text-red-600 leading-snug">{locateError}</p>
        )}

        {showDistrictFilter && districts.length > 0 &&
          (isClassic ? (
            <div className="flex items-center gap-2">
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                aria-label="Lọc theo khu vực"
                className="w-full h-9 px-3 text-xs border border-zinc-300 bg-white text-[#111111] rounded-none focus:outline-hidden focus:border-[#000000] cursor-pointer"
              >
                <option value="all">Tất cả khu vực ({allBranches.length} chi nhánh)</option>
                {districts.map((d) => {
                  const count = allBranches.filter((b) => b.district.trim() === d).length;
                  return (
                    <option key={d} value={d}>
                      {d} ({count})
                    </option>
                  );
                })}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => setDistrict("all")}
                className={`shrink-0 px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer rounded-full ${
                  district === "all"
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                }`}
              >
                Tất cả ({allBranches.length})
              </button>
              {districts.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistrict(d)}
                  className={`shrink-0 px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer rounded-full ${
                    district === d
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          ))}
      </div>
    );
  };

  const renderBranchList = () => (
    <div
      className={
        isClassic
          ? "flex-1 overflow-y-auto divide-y divide-[#eeeeee]"
          : "flex-1 overflow-y-auto divide-y divide-zinc-200/70"
      }
    >
      {filtered.length === 0 ? (
        <div className="py-12 px-4 text-center text-zinc-500 space-y-1.5">
          <MapPin className="w-7 h-7 mx-auto opacity-30" />
          <p className="text-xs font-semibold text-zinc-700">
            {allBranches.length === 0
              ? "Chưa có dữ liệu chi nhánh"
              : "Không tìm thấy chi nhánh phù hợp"}
          </p>
          <p className="text-[11px]">
            {allBranches.length === 0
              ? "Thêm danh sách quán tại mục Hệ thống chi nhánh (/admin/branches)."
              : "Thử nhập tên đường khác hoặc chọn Tất cả quận."}
          </p>
        </div>
      ) : (
        filtered.map((b) => {
          const isSelected = selectedId === b.id;
          const distKm =
            userPos && typeof b.lat === "number" && typeof b.lng === "number"
              ? haversineKm(userPos.lat, userPos.lng, b.lat, b.lng)
              : null;

          if (isClassic) {
            return (
              <div
                key={b.id}
                ref={(el) => {
                  if (el) cardRefs.current.set(b.id, el);
                  else cardRefs.current.delete(b.id);
                }}
                onClick={() => handleSelectFromList(b.id)}
                className={`p-5 text-left cursor-pointer transition-colors ${
                  isSelected ? "bg-[#FBF8F1]" : "bg-white hover:bg-[#fafafa]"
                }`}
              >
                <div
                  className={`pl-3.5 border-l-2 space-y-1.5 transition-colors ${
                    isSelected ? "border-[#b7985b]" : "border-[#b7985b]/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-[15px] font-bold uppercase tracking-[0.04em] text-[#000000] leading-snug"
                      style={{ fontFamily: "var(--gp-font-heading)" }}
                    >
                      {b.name}
                    </h3>
                    {distKm !== null && (
                      <span className="shrink-0 text-[11px] font-semibold text-[#b7985b]">
                        {distKm < 1 ? `${Math.round(distKm * 1000)}m` : `${distKm.toFixed(1)} km`}
                      </span>
                    )}
                  </div>

                  <p className="text-[13px] text-[#666666] leading-[1.6]">
                    <span className="font-semibold text-[#333333]">Địa chỉ: </span>
                    {b.address}
                  </p>

                  {showPhone && b.phone && (
                    <p className="text-[13px] text-[#666666] leading-[1.5]">
                      <span className="font-semibold text-[#333333]">Số điện thoại: </span>
                      {b.phone}
                    </p>
                  )}

                  {showHours && b.hours && (
                    <p className="text-[13px] text-[#666666] leading-[1.5]">
                      <span className="font-semibold text-[#333333]">Giờ làm việc: </span>
                      {b.hours}
                    </p>
                  )}

                  {(showDirections || (showPhone && b.phone && ctx.mode === "public")) && (
                    <div
                      className="flex flex-wrap items-center gap-4 pt-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {showDirections && (
                        <a
                          href={ctx.mode === "public" ? getMapsHref(b) : undefined}
                          onClick={ctx.mode === "public" ? undefined : (e) => e.preventDefault()}
                          target={ctx.mode === "public" ? "_blank" : undefined}
                          rel="noopener noreferrer"
                          className="text-[13px] font-bold text-[#333333] hover:text-[#b7985b] underline-offset-4 hover:underline transition-colors"
                        >
                          Đến Google Map
                        </a>
                      )}
                      {showPhone && b.phone && ctx.mode === "public" && (
                        <PhoneActionButton
                          targetUrl={`tel:${b.phone}`}
                          label={b.name}
                          className="text-[12px] font-semibold text-[#b7985b] hover:underline cursor-pointer"
                        >
                          Gọi / Zalo
                        </PhoneActionButton>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div
              key={b.id}
              ref={(el) => {
                if (el) cardRefs.current.set(b.id, el);
                else cardRefs.current.delete(b.id);
              }}
              onClick={() => handleSelectFromList(b.id)}
              className={`p-4 text-left cursor-pointer transition-colors space-y-2 ${
                isSelected
                  ? "bg-[#FBF8F1] ring-2 ring-inset ring-[#B88A44]"
                  : "hover:bg-zinc-50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-[#111111] leading-snug">{b.name}</h3>
                <div className="flex items-center gap-1.5 shrink-0">
                  {distKm !== null && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      {distKm < 1 ? `${Math.round(distKm * 1000)}m` : `${distKm.toFixed(1)} km`}
                    </span>
                  )}
                  {b.district && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                      {b.district}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs text-zinc-600 leading-relaxed flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B88A44] shrink-0 mt-0.5" />
                <span>{b.address}</span>
              </p>

              {showHours && b.hours && (
                <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 opacity-70" />
                  <span>{b.hours}</span>
                </p>
              )}

              {(showDirections || (showPhone && b.phone && ctx.mode === "public")) && (
                <div
                  className="flex items-center gap-2 pt-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {showDirections && (
                    <a
                      href={ctx.mode === "public" ? getMapsHref(b) : undefined}
                      onClick={ctx.mode === "public" ? undefined : (e) => e.preventDefault()}
                      target={ctx.mode === "public" ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] text-white text-[11px] font-semibold hover:bg-zinc-800 transition-colors"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>Chỉ đường</span>
                    </a>
                  )}
                  {showPhone && b.phone && ctx.mode === "public" && (
                    <PhoneActionButton
                      targetUrl={`tel:${b.phone}`}
                      label={b.name}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-[#111111] text-[11px] font-semibold hover:bg-zinc-50 transition-colors"
                    >
                      <Phone className="w-3 h-3 text-[#B88A44]" />
                      <span>Gọi / Zalo</span>
                    </PhoneActionButton>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );

  // Classic go-cafe.com/danh-sach-chi-nhanh/ layout: Left Map | Right "CHI NHÁNH" heading + shadowed card box
  if (isClassic) {
    return (
      <section
        id={p.anchorId || undefined}
        className="py-4 @min-[48rem]:py-8 space-y-5 scroll-mt-24"
      >
        {/* Mobile tab switcher */}
        <div className="flex @min-[56rem]:hidden items-center gap-1.5 p-1 border border-zinc-200 bg-zinc-100/80">
          <button
            type="button"
            onClick={() => setMobileView("map")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === "map" ? "bg-[#111111] text-white" : "text-zinc-600"
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Bản đồ ({filtered.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === "list" ? "bg-[#111111] text-white" : "text-zinc-600"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Danh sách ({filtered.length})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 @min-[56rem]:grid-cols-12 gap-6 @min-[56rem]:gap-8 items-start">
          {/* Left Map */}
          <div
            className={`${mapColClass} relative border border-[#e3e3e3] bg-white overflow-hidden ${
              mobileView === "map" ? "block" : "hidden @min-[56rem]:block"
            }`}
            style={{ height: `${heightPx}px` }}
          >
            <StoreLocatorMap
              branches={filtered}
              selectedId={selectedId}
              defaultZoom={p.defaultZoom || 12}
              heightPx={heightPx}
              pinIconUrl={p.pinIconUrl}
              mapStyle={p.mapStyle || "standard"}
              onSelectBranch={handleSelectFromMap}
            />
          </div>

          {/* Right Title + Searchable Shadowed List */}
          <div
            className={`${listColClass} flex flex-col ${
              mobileView === "list" ? "flex" : "hidden @min-[56rem]:flex"
            }`}
            style={{ height: `${heightPx}px` }}
          >
            {(p.title?.trim() || p.subtitle?.trim()) && (
              <div className="pb-4 shrink-0 text-left space-y-1">
                {p.title?.trim() && (
                  <h1
                    className="text-[28px] @min-[48rem]:text-[34px] font-bold uppercase tracking-[0.06em] text-[#000000] leading-tight"
                    style={{ fontFamily: "var(--gp-font-heading)" }}
                  >
                    {p.title}
                  </h1>
                )}
                {p.subtitle?.trim() && (
                  <p className="text-xs text-[#666666] leading-relaxed">{p.subtitle}</p>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#eaeaea] shadow-[0_6px_28px_rgba(0,0,0,0.08)] overflow-hidden">
              {renderSearchControls()}
              {renderBranchList()}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id={p.anchorId || undefined}
      className="py-6 @min-[48rem]:py-10 space-y-5 scroll-mt-24"
    >
      {(p.title?.trim() || p.subtitle?.trim()) && (
        <div className="space-y-1.5 text-left">
          {p.title?.trim() && (
            <h2
              className="text-2xl @min-[48rem]:text-3xl font-bold tracking-tight"
              style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
            >
              {p.title}
            </h2>
          )}
          {p.subtitle?.trim() && (
            <p className="text-sm @min-[48rem]:text-base opacity-75 leading-relaxed">
              {p.subtitle}
            </p>
          )}
        </div>
      )}

      {/* Mobile tab switcher (Bản đồ / Danh sách) */}
      <div className="flex @min-[56rem]:hidden items-center gap-1.5 p-1 rounded-xl border border-zinc-200 bg-zinc-100/80">
        <button
          type="button"
          onClick={() => setMobileView("map")}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mobileView === "map" ? "bg-[#111111] text-white shadow-2xs" : "text-zinc-600"
          }`}
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>Bản đồ ({filtered.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView("list")}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mobileView === "list" ? "bg-[#111111] text-white shadow-2xs" : "text-zinc-600"
          }`}
        >
          <List className="w-3.5 h-3.5" />
          <span>Danh sách ({filtered.length})</span>
        </button>
      </div>

      {/* 2-way Interactive Map <-> List */}
      <div
        className="grid grid-cols-1 @min-[56rem]:grid-cols-12 rounded-3xl border overflow-hidden shadow-xs"
        style={{ borderColor: "var(--gp-surface-border)", backgroundColor: "#FFFFFF" }}
      >
        <div
          className={`${mapColClass} relative ${
            mobileView === "map" ? "block" : "hidden @min-[56rem]:block"
          }`}
          style={{ height: `${heightPx}px` }}
        >
          <StoreLocatorMap
            branches={filtered}
            selectedId={selectedId}
            defaultZoom={p.defaultZoom || 12}
            heightPx={heightPx}
            pinIconUrl={p.pinIconUrl}
            mapStyle={p.mapStyle || "standard"}
            onSelectBranch={handleSelectFromMap}
          />
        </div>

        <div
          className={`${listColClass} flex flex-col border-t @min-[56rem]:border-t-0 @min-[56rem]:border-l ${
            mobileView === "list" ? "flex" : "hidden @min-[56rem]:flex"
          }`}
          style={{ borderColor: "var(--gp-surface-border)", height: `${heightPx}px` }}
        >
          {renderSearchControls()}
          {renderBranchList()}
        </div>
      </div>
    </section>
  );
}
