"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Car,
  Footprints,
  ChevronDown,
  ChevronUp,
  Crosshair,
  ExternalLink,
  Snowflake,
  Wind,
  Ban,
  Info,
  Loader2,
} from "lucide-react";
import type { StoreLocatorBlockPayload } from "@/features/pages/types";
import type { PublicBranchItem } from "@/features/branches/types";
import type { DirectionsResponseDTO } from "@/app/api/directions/route";
import type { GeocodeResponseDTO, GeocodeResultDTO } from "@/app/api/geocode/route";
import { matchesBranchSearch } from "@/features/branches/geo-utils";
import {
  compareDistrictLabels,
  resolveBranchFilterDistrict,
} from "@/features/branches/district-utils";
import {
  formatDistanceKm,
  rankBranchesByOrigin,
  resolveZonesForBranches,
  type NearbyRadiusOption,
  type SearchOrigin,
} from "@/features/branches/nearby-utils";
import { isSafeColor } from "@/config/theme-tokens";
import { PhoneActionButton, parsePhoneTarget, resolveZaloHref } from "../phone-action-sheet";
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

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins} phút`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h} giờ ${m} phút` : `${h} giờ`;
}

function ZaloMiniIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
      <text
        x="12"
        y="15.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="800"
        fontFamily="Arial, sans-serif"
      >
        Zalo
      </text>
    </svg>
  );
}

function renderInlinePhoneIcons(phone: string, branchName: string, isPublic: boolean) {
  const parsed = parsePhoneTarget(`tel:${phone}`);
  const zaloHref = resolveZaloHref(parsed?.zaloNumber || phone);
  if (!isPublic) return null;

  return (
    <span
      className="inline-flex items-center gap-1.5 ml-2 align-middle"
      onClick={(e) => e.stopPropagation()}
    >
      <PhoneActionButton
        targetUrl={`tel:${phone}`}
        label={branchName}
        title={`Gọi ${phone}`}
        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#b7985b] text-white hover:opacity-85 transition-opacity cursor-pointer"
      >
        <Phone className="w-3 h-3" />
      </PhoneActionButton>
      {zaloHref && (
        <a
          href={zaloHref}
          target="_blank"
          rel="noopener noreferrer"
          title={`Nhắn Zalo ${phone}`}
          aria-label={`Nhắn Zalo ${branchName}`}
          className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0068FF] text-white hover:opacity-85 transition-opacity"
        >
          <ZaloMiniIcon />
        </a>
      )}
    </span>
  );
}

function renderAmenityBadges(b: PublicBranchItem, isClassic: boolean) {
  const hasAny =
    b.has_ac !== null && b.has_ac !== undefined
      ? true
      : b.has_car_parking !== null && b.has_car_parking !== undefined
        ? true
        : Boolean(b.note?.trim());
  if (!hasAny) return null;

  const pill = isClassic ? "rounded-none" : "rounded-full";
  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      {b.has_ac === true && (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border bg-sky-50 text-sky-700 border-sky-200 ${pill}`}
        >
          <Snowflake className="w-3 h-3 shrink-0" />
          <span>Có máy lạnh</span>
        </span>
      )}
      {b.has_ac === false && (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border bg-zinc-100 text-zinc-600 border-zinc-200 ${pill}`}
        >
          <Wind className="w-3 h-3 shrink-0" />
          <span>Không máy lạnh</span>
        </span>
      )}
      {b.has_car_parking === true && (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border bg-emerald-50 text-emerald-700 border-emerald-200 ${pill}`}
        >
          <Car className="w-3 h-3 shrink-0" />
          <span>Có đậu xe hơi</span>
        </span>
      )}
      {b.has_car_parking === false && (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border bg-zinc-100 text-zinc-600 border-zinc-200 ${pill}`}
        >
          <Ban className="w-3 h-3 shrink-0" />
          <span>Không đậu xe hơi</span>
        </span>
      )}
      {b.note?.trim() && (
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border bg-amber-50 text-amber-800 border-amber-200 ${pill}`}
        >
          <Info className="w-3 h-3 shrink-0" />
          <span>{b.note.trim()}</span>
        </span>
      )}
    </div>
  );
}

export function StoreLocatorBlock({ block, ctx }: BlockRenderProps) {
  const p = block.payload as StoreLocatorBlockPayload;
  const allBranches = useMemo(() => ctx.branches || [], [ctx.branches]);

  const variant = p.variant || "default";
  const isZonePicker = variant === "zone-picker";
  const cardStyle = p.cardStyle || "modern";
  const isClassic = cardStyle === "classic";
  const splitRatio = p.splitRatio || "60-40";
  const mapRight = isZonePicker ? p.mapPosition !== "left" : p.mapPosition === "right";
  const accentColor = isSafeColor(p.accentColor) ? p.accentColor : "#b7985b";
  const heightPx =
    typeof p.heightPx === "number" && p.heightPx >= 400 && p.heightPx <= 760 ? p.heightPx : 560;
  const showSearch = p.showSearch !== false;
  const showDistrictFilter = p.showDistrictFilter !== false;
  const showPhone = p.showPhone !== false;
  const showHours = p.showHours !== false;
  const showDirections = p.showDirections !== false;
  const enableInMapRouting = showDirections && p.enableInMapRouting !== false;
  const showNearbyButton = Boolean(p.showNearbyButton);
  const searchPlaceholder =
    p.searchPlaceholder?.trim() || "Nhập địa chỉ bất kỳ hoặc tên đường, quận...";
  const nearbyButtonLabel = p.nearbyButtonLabel?.trim() || "Gần tôi";
  const allDistrictsLabel = p.allDistrictsLabel?.trim() || "Tất cả khu vực";
  const addressLabel = p.addressLabel?.trim() || "Địa chỉ:";
  const phoneLabel = p.phoneLabel?.trim() || "Số điện thoại:";
  const hoursLabel = p.hoursLabel?.trim() || "Giờ làm việc:";
  const routeButtonLabel = p.routeButtonLabel?.trim() || "Tìm đường";
  const routingButtonLabel = p.routingButtonLabel?.trim() || "Đang chỉ đường";
  const googleMapsLabel =
    p.googleMapsLabel?.trim() || (isClassic ? "Đến Google Map" : "Google Maps");
  const mobileMapTabLabel = p.mobileMapTabLabel?.trim() || "Bản đồ";
  const mobileListTabLabel = p.mobileListTabLabel?.trim() || "Danh sách";
  const emptyResultTitle = p.emptyResultTitle?.trim() || "Không tìm thấy chi nhánh phù hợp";
  const emptyResultHint =
    p.emptyResultHint?.trim() || "Thử nhập tên đường khác hoặc chọn Tất cả quận.";

  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("all");
  const [selectedZoneId, setSelectedZoneId] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [onlyAc, setOnlyAc] = useState(false);
  const [onlyCarParking, setOnlyCarParking] = useState(false);
  const [districtMenuOpen, setDistrictMenuOpen] = useState(false);
  const districtDropdownRef = useRef<HTMLDivElement>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [stickyTabTop, setStickyTabTop] = useState(0);

  // Tự đo chiều cao Header nếu đang ở chế độ sticky để thanh tab Mobile dính khít ngay bên dưới
  useEffect(() => {
    if (typeof window === "undefined") return;
    const measureHeader = () => {
      const header = document.querySelector("header");
      if (!header) {
        setStickyTabTop(0);
        return;
      }
      const style = window.getComputedStyle(header);
      const isStickyHeader = style.position === "sticky" || style.position === "fixed";
      setStickyTabTop(isStickyHeader ? Math.round(header.getBoundingClientRect().height) : 0);
    };
    measureHeader();
    window.addEventListener("resize", measureHeader);
    return () => window.removeEventListener("resize", measureHeader);
  }, []);

  // Đóng dropdown chọn khu vực khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    if (!districtMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (districtDropdownRef.current && !districtDropdownRef.current.contains(e.target as Node)) {
        setDistrictMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDistrictMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [districtMenuOpen]);
  const [origin, setOrigin] = useState<SearchOrigin | null>(null);
  const userPos = useMemo(() => (origin ? { lat: origin.lat, lng: origin.lng } : null), [origin]);
  const [radiusOption, setRadiusOption] = useState<NearbyRadiusOption>("top5");
  const [fitToNearbySeq, setFitToNearbySeq] = useState(0);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

  // Autocomplete địa điểm A (Geocoding)
  const [geoResults, setGeoResults] = useState<GeocodeResultDTO[]>([]);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoOpen, setGeoOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!geoOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setGeoOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGeoOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [geoOpen]);

  useEffect(() => {
    if (ctx.mode !== "public") return;
    const q = search.trim();
    if (q.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setGeoLoading(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Geocode failed");
        const data = (await res.json()) as GeocodeResponseDTO;
        setGeoResults(Array.isArray(data.results) ? data.results : []);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setGeoResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setGeoLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [ctx.mode, search]);

  // In-map routing state
  const [routeTargetId, setRouteTargetId] = useState<string | null>(null);
  const [routeProfile, setRouteProfile] = useState<"driving" | "walking">("driving");
  const [routeData, setRouteData] = useState<DirectionsResponseDTO | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [pickOriginMode, setPickOriginMode] = useState(false);

  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Gom nhóm chi nhánh theo Quận (tự động quy đổi Phường mới TP.HCM -> Quận quen thuộc)
  const districts = useMemo(() => {
    const map = new Map<string, { key: string; label: string; count: number }>();
    for (const b of allBranches) {
      const label = resolveBranchFilterDistrict(b);
      if (!label) continue;
      const key = label.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { key, label, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) => compareDistrictLabels(a.label, b.label));
  }, [allBranches]);

  const selectedDistrictLabel = useMemo(() => {
    if (district === "all") return `${allDistrictsLabel} (${allBranches.length} chi nhánh)`;
    const found = districts.find((d) => d.key === district);
    return found ? `${found.label} (${found.count})` : district;
  }, [allBranches.length, allDistrictsLabel, district, districts]);

  const baseFiltered = useMemo(() => {
    return allBranches.filter((b) => {
      if (district !== "all" && resolveBranchFilterDistrict(b).toLowerCase() !== district) {
        return false;
      }
      return matchesBranchSearch(b, search);
    });
  }, [allBranches, district, search]);

  const acCount = useMemo(
    () => baseFiltered.filter((b) => b.has_ac === true).length,
    [baseFiltered]
  );
  const carParkingCount = useMemo(
    () => baseFiltered.filter((b) => b.has_car_parking === true).length,
    [baseFiltered]
  );

  const rankedBranches = useMemo(() => {
    const list = baseFiltered.filter((b) => {
      if (onlyAc && b.has_ac !== true) return false;
      if (onlyCarParking && b.has_car_parking !== true) return false;
      return true;
    });
    return rankBranchesByOrigin(list, userPos, radiusOption);
  }, [baseFiltered, onlyAc, onlyCarParking, userPos, radiusOption]);

  const filtered = useMemo(() => rankedBranches.map((item) => item.branch), [rankedBranches]);

  const routeTargetBranch = useMemo(
    () => (routeTargetId ? allBranches.find((b) => b.id === routeTargetId) || null : null),
    [allBranches, routeTargetId]
  );

  const fetchRoute = useCallback(
    async (
      origin: { lat: number; lng: number },
      branchId: string,
      profile: "driving" | "walking"
    ) => {
      const target = allBranches.find((b) => b.id === branchId);
      if (!target || typeof target.lat !== "number" || typeof target.lng !== "number") {
        setLocateError("Chi nhánh này chưa có toạ độ trên bản đồ.");
        return;
      }

      setRouteTargetId(branchId);
      setSelectedId(branchId);
      setRouteProfile(profile);
      setRouteLoading(true);
      setLocateError(null);
      setMobileView("map");

      try {
        const qs = new URLSearchParams({
          fromLat: String(origin.lat),
          fromLng: String(origin.lng),
          toLat: String(target.lat),
          toLng: String(target.lng),
          profile,
        });
        const res = await fetch(`/api/directions?${qs.toString()}`);
        if (!res.ok) throw new Error("Route request failed");
        const data = (await res.json()) as DirectionsResponseDTO;
        setRouteData(data);
      } catch {
        setLocateError("Không tính được lộ trình lúc này. Bạn có thể bấm 'Mở Google Maps'.");
      } finally {
        setRouteLoading(false);
      }
    },
    [allBranches]
  );

  const handleRequestRoute = useCallback(
    (branchId: string) => {
      if (ctx.mode !== "public") return;
      setLocateError(null);
      setPickOriginMode(false);
      setRouteTargetId(branchId);
      setSelectedId(branchId);
      setMobileView("map");

      if (userPos) {
        void fetchRoute(userPos, branchId, routeProfile);
        return;
      }

      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setPickOriginMode(true);
        setLocateError(
          "Trình duyệt không có GPS. Hãy bấm vào vị trí bất kỳ trên bản đồ để chọn điểm xuất phát."
        );
        return;
      }

      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextOrigin: SearchOrigin = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            label: "Vị trí của bạn",
            source: "gps",
          };
          setOrigin(nextOrigin);
          setLocating(false);
          void fetchRoute(nextOrigin, branchId, routeProfile);
        },
        (err) => {
          setLocating(false);
          setPickOriginMode(true);
          if (err.code === err.PERMISSION_DENIED) {
            setLocateError(
              "Chưa có quyền GPS — bạn hãy bấm thẳng lên bản đồ để chọn điểm xuất phát."
            );
          } else {
            setLocateError(
              "Không lấy được GPS — hãy bấm 1 điểm trên bản đồ làm điểm xuất phát để vẽ đường."
            );
          }
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
      );
    },
    [ctx.mode, userPos, fetchRoute, routeProfile]
  );

  const handlePickOrigin = useCallback(
    (pos: { lat: number; lng: number }) => {
      const nextOrigin: SearchOrigin = {
        lat: pos.lat,
        lng: pos.lng,
        label: "Điểm đã chọn trên bản đồ",
        source: "map",
      };
      setOrigin(nextOrigin);
      setPickOriginMode(false);
      setLocateError(null);
      const targetId = routeTargetId || selectedId;
      if (targetId) {
        void fetchRoute(pos, targetId, routeProfile);
      } else {
        setRadiusOption("top5");
        setFitToNearbySeq((s) => s + 1);
      }
    },
    [routeTargetId, selectedId, fetchRoute, routeProfile]
  );

  const clearRoute = () => {
    setRouteData(null);
    setRouteTargetId(null);
    setShowSteps(false);
    setPickOriginMode(false);
  };

  const clearOrigin = () => {
    setOrigin(null);
    setRadiusOption("top5");
    setSelectedId(null);
    clearRoute();
  };

  const handleSelectGeocodeResult = (item: GeocodeResultDTO) => {
    clearRoute();
    setOrigin({
      lat: item.lat,
      lng: item.lng,
      label: item.label,
      source: "address",
    });
    setRadiusOption("top5");
    setDistrict("all");
    setSearch("");
    setGeoOpen(false);
    setGeoResults([]);
    setLocateError(null);
    setSelectedId(null);
    setFitToNearbySeq((s) => s + 1);
  };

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
        clearRoute();
        setOrigin({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: "Vị trí của bạn",
          source: "gps",
        });
        setRadiusOption("top5");
        setDistrict("all");
        setSearch("");
        setGeoOpen(false);
        setLocating(false);
        setSelectedId(null);
        setFitToNearbySeq((s) => s + 1);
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
          setLocateError(
            "Không lấy được vị trí hiện tại. Vui lòng bật dịch vụ vị trí trên thiết bị."
          );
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
    if (routeData && userPos) {
      void fetchRoute(userPos, id, routeProfile);
    }
  };

  const getMapsHref = (b: {
    maps_url?: string | null;
    lat?: number | null;
    lng?: number | null;
    address: string;
  }) => {
    if (userPos && typeof b.lat === "number" && typeof b.lng === "number") {
      const mode = routeProfile === "walking" ? "walking" : "driving";
      return `https://www.google.com/maps/dir/?api=1&origin=${userPos.lat},${userPos.lng}&destination=${b.lat},${b.lng}&travelmode=${mode}`;
    }
    if (b.maps_url && /^https?:\/\//i.test(b.maps_url)) return b.maps_url;
    if (typeof b.lat === "number" && typeof b.lng === "number") {
      return `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`;
  };

  const mapColClass =
    splitRatio === "50-50" ? "@min-[56rem]:col-span-6" : "@min-[56rem]:col-span-7";
  const listColClass =
    splitRatio === "50-50" ? "@min-[56rem]:col-span-6" : "@min-[56rem]:col-span-5";

  const renderMapOverlays = () => (
    <>
      {pickOriginMode && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[450] bg-[#111111] text-white px-3.5 py-2 text-xs font-semibold shadow-lg flex items-center gap-2.5 max-w-[92%]">
          <Crosshair className="w-4 h-4 text-[#b7985b] shrink-0" />
          <span>Bấm vào 1 điểm bất kỳ trên bản đồ để chọn điểm xuất phát</span>
          <button
            type="button"
            onClick={() => setPickOriginMode(false)}
            aria-label="Huỷ chọn điểm đi"
            className="p-0.5 hover:opacity-75 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {routeLoading && (
        <div className="absolute top-3 right-3 z-[450] bg-white/95 text-[#111111] border border-zinc-200 px-3 py-1.5 text-xs font-semibold shadow-md">
          Đang tính đường đi...
        </div>
      )}

      {routeData && routeTargetBranch && (
        <div className="absolute left-3 right-3 bottom-3 z-[450] bg-white/98 border border-zinc-200 shadow-xl text-left">
          <div className="p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#b7985b]">
                  Lộ trình tới chi nhánh
                </p>
                <p className="text-xs font-bold text-[#000000] truncate">
                  {routeTargetBranch.name}
                </p>
              </div>
              <button
                type="button"
                onClick={clearRoute}
                aria-label="Đóng lộ trình"
                className="p-1 text-zinc-500 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-base font-bold text-[#1a73e8]">
                  {formatDuration(routeData.durationSeconds)}
                </span>
                <span className="text-xs font-semibold text-zinc-600">
                  ({formatDistance(routeData.distanceMeters)})
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    userPos && void fetchRoute(userPos, routeTargetBranch.id, "driving")
                  }
                  className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border cursor-pointer ${
                    routeProfile === "driving"
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-zinc-700 border-zinc-300"
                  }`}
                >
                  <Car className="w-3 h-3" />
                  <span>Xe máy / Ô tô</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    userPos && void fetchRoute(userPos, routeTargetBranch.id, "walking")
                  }
                  className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border cursor-pointer ${
                    routeProfile === "walking"
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-zinc-700 border-zinc-300"
                  }`}
                >
                  <Footprints className="w-3 h-3" />
                  <span>Đi bộ</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-100">
              {routeData.steps.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSteps((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#111111] hover:text-[#b7985b] cursor-pointer"
                >
                  {showSteps ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {showSteps ? "Ẩn hướng dẫn" : `Hướng dẫn (${routeData.steps.length} bước)`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPickOriginMode(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-600 hover:text-black cursor-pointer"
              >
                <Crosshair className="w-3 h-3" />
                <span>Đổi điểm đi</span>
              </button>

              <a
                href={getMapsHref(routeTargetBranch)}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 bg-[#1a73e8] text-white text-[11px] font-semibold hover:opacity-90"
              >
                <span>Mở Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {showSteps && routeData.steps.length > 0 && (
            <div className="max-h-[150px] overflow-y-auto border-t border-zinc-200 bg-zinc-50 px-3 py-2 space-y-1.5">
              {routeData.steps.map((st, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-2 text-[11px] text-zinc-700"
                >
                  <span>
                    <strong className="text-zinc-900">{idx + 1}.</strong> {st.instruction}
                  </span>
                  {st.distanceMeters > 0 && (
                    <span className="shrink-0 text-zinc-500 tabular-nums">
                      {formatDistance(st.distanceMeters)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );

  const renderSearchControls = () => {
    if (!showSearch && !showDistrictFilter && !showNearbyButton) return null;
    return (
      <div
        data-edit-field="search"
        className={
          isClassic
            ? "p-2 @min-[48rem]:p-2.5 border-b border-[#e8e8e8] bg-[#fafafa] space-y-1.5 shrink-0"
            : "p-2 @min-[48rem]:p-2.5 border-b space-y-1.5 shrink-0"
        }
        style={
          isClassic
            ? undefined
            : { borderColor: "var(--gp-surface-border)", backgroundColor: "#F8F7F4" }
        }
      >
        {(showSearch || showNearbyButton) && (
          <div className="flex items-center gap-1.5">
            {showSearch && (
              <div ref={searchContainerRef} className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onFocus={() => {
                    if (search.trim().length >= 2) setGeoOpen(true);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearch(val);
                    const hasQuery = val.trim().length >= 2;
                    setGeoOpen(hasQuery);
                    if (!hasQuery) {
                      setGeoResults([]);
                      setGeoLoading(false);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && geoResults.length > 0) {
                      e.preventDefault();
                      handleSelectGeocodeResult(geoResults[0]);
                    }
                  }}
                  placeholder={searchPlaceholder}
                  className={`w-full h-8 @min-[48rem]:h-9 pl-8 @min-[48rem]:pl-9 pr-8 text-[11px] @min-[48rem]:text-xs border border-zinc-300 bg-white text-[#111111] focus:outline-hidden focus:border-[#000000] ${
                    isClassic ? "rounded-none" : "rounded-xl"
                  }`}
                />
                {geoLoading ? (
                  <Loader2 className="w-3.5 h-3.5 text-zinc-400 animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
                ) : search ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setGeoResults([]);
                      setGeoOpen(false);
                    }}
                    aria-label="Xoá từ khoá"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : null}

                {/* Dropdown gợi ý địa điểm A để tìm chi nhánh xung quanh */}
                {geoOpen &&
                  ctx.mode === "public" &&
                  search.trim().length >= 2 &&
                  (geoLoading || geoResults.length > 0) && (
                    <div
                      role="listbox"
                      aria-label="Gợi ý địa điểm"
                      className={`absolute left-0 right-0 top-full mt-1 z-50 bg-white border border-zinc-300 shadow-xl overflow-hidden ${
                        isClassic ? "rounded-none" : "rounded-xl"
                      }`}
                    >
                      <div className="px-3 py-1.5 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        <span>Tìm chi nhánh gần địa điểm</span>
                        {geoLoading && <span className="font-normal normal-case">Đang tìm...</span>}
                      </div>
                      {geoResults.length > 0 && (
                        <div className="max-h-56 overflow-y-auto divide-y divide-zinc-100">
                          {geoResults.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectGeocodeResult(item)}
                              className="w-full px-3 py-2 text-left hover:bg-[#FBF8F1] transition-colors flex items-start gap-2 cursor-pointer"
                            >
                              <MapPin className="w-3.5 h-3.5 text-[#1a73e8] shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#111111] truncate">
                                  {item.label}
                                </p>
                                <p className="text-[11px] text-zinc-500 line-clamp-1">
                                  {item.fullAddress}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
              </div>
            )}
            {showNearbyButton && (
              <button
                type="button"
                onClick={handleLocateMe}
                disabled={locating}
                title="Tìm các chi nhánh gần vị trí hiện tại của bạn"
                className={`shrink-0 h-8 @min-[48rem]:h-9 px-2.5 @min-[48rem]:px-3 inline-flex items-center gap-1.5 text-[11px] @min-[48rem]:text-xs font-semibold border transition-colors cursor-pointer ${
                  isClassic ? "rounded-none" : "rounded-xl"
                } ${
                  origin?.source === "gps"
                    ? "bg-[#b7985b] text-white border-[#b7985b]"
                    : "bg-white text-[#111111] border-zinc-300 hover:border-[#111111]"
                }`}
              >
                <LocateFixed className={`w-3.5 h-3.5 ${locating ? "animate-spin" : ""}`} />
                <span className="hidden @min-[28rem]:inline">
                  {locating ? "Đang tìm..." : nearbyButtonLabel}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Thanh điểm mốc A & Bộ lọc bán kính / Top chi nhánh gần nhất */}
        {origin && (
          <div
            className={`p-2 border border-blue-200 bg-blue-50/80 space-y-1.5 ${
              isClassic ? "rounded-none" : "rounded-xl"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0 text-[11px] text-blue-950">
                <MapPin className="w-3.5 h-3.5 text-[#1a73e8] shrink-0" />
                <span className="truncate">
                  Quanh: <strong className="font-bold">{origin.label}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={clearOrigin}
                className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-700 hover:text-blue-950 cursor-pointer"
                title="Xoá mốc tìm kiếm để xem tất cả chi nhánh"
              >
                <X className="w-3 h-3" />
                <span>Đổi</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: "top5", label: "Top 5 gần nhất" },
                  { id: 2, label: "2 km" },
                  { id: 5, label: "5 km" },
                  { id: 10, label: "10 km" },
                  { id: "all", label: "Tất cả" },
                ] as const
              ).map((opt) => {
                const active = radiusOption === opt.id;
                return (
                  <button
                    key={String(opt.id)}
                    type="button"
                    onClick={() => {
                      setRadiusOption(opt.id);
                      setSelectedId(null);
                      setFitToNearbySeq((s) => s + 1);
                    }}
                    className={`px-2 py-0.5 text-[10.5px] font-semibold border transition-colors cursor-pointer ${
                      isClassic ? "rounded-none" : "rounded-full"
                    } ${
                      active
                        ? "bg-[#1a73e8] text-white border-[#1a73e8]"
                        : "bg-white text-blue-900 border-blue-200 hover:border-blue-400"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {locateError && (
          <div className="flex items-center justify-between gap-2 text-[11px] text-red-600 leading-snug">
            <span>{locateError}</span>
            {enableInMapRouting && !pickOriginMode && (
              <button
                type="button"
                onClick={() => setPickOriginMode(true)}
                className="shrink-0 underline font-semibold text-[#111111] cursor-pointer"
              >
                Chọn trên bản đồ
              </button>
            )}
          </div>
        )}

        {isClassic ? (
          /* Classic: Gom Dropdown Quận + Tiện ích (Máy lạnh / Xe hơi) trên cùng 1 hàng gọn tối ưu diện tích */
          <div className="flex flex-wrap items-center gap-1.5">
            {showDistrictFilter && districts.length > 0 && (
              <div ref={districtDropdownRef} className="relative flex-1 min-w-[155px]">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={districtMenuOpen}
                  aria-label="Lọc theo khu vực"
                  onClick={() => setDistrictMenuOpen((o) => !o)}
                  className="w-full h-8 @min-[48rem]:h-9 px-2.5 text-[11px] @min-[48rem]:text-xs border border-zinc-300 bg-white text-[#111111] rounded-none flex items-center justify-between gap-1.5 hover:border-[#000000] focus:outline-hidden focus:border-[#000000] cursor-pointer"
                >
                  <span className="truncate font-medium">{selectedDistrictLabel}</span>
                  {districtMenuOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                  )}
                </button>
                {districtMenuOpen && (
                  <div
                    role="listbox"
                    className="absolute left-0 right-0 top-full mt-1 z-40 max-h-60 overflow-y-auto bg-white border border-zinc-300 shadow-lg divide-y divide-zinc-100"
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={district === "all"}
                      onClick={() => {
                        setDistrict("all");
                        setDistrictMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer ${
                        district === "all"
                          ? "bg-[#111111] text-white font-semibold"
                          : "text-zinc-800 hover:bg-zinc-100"
                      }`}
                    >
                      {allDistrictsLabel} ({allBranches.length} chi nhánh)
                    </button>
                    {districts.map((d) => (
                      <button
                        key={d.key}
                        type="button"
                        role="option"
                        aria-selected={district === d.key}
                        onClick={() => {
                          setDistrict(d.key);
                          setDistrictMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer ${
                          district === d.key
                            ? "bg-[#111111] text-white font-semibold"
                            : "text-zinc-800 hover:bg-zinc-100"
                        }`}
                      >
                        {d.label} ({d.count})
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setOnlyAc((v) => !v)}
              aria-pressed={onlyAc}
              title="Chỉ hiện chi nhánh có máy lạnh"
              className={`shrink-0 h-8 @min-[48rem]:h-9 inline-flex items-center gap-1 px-2.5 text-[11px] font-semibold border rounded-none transition-colors cursor-pointer ${
                onlyAc
                  ? "bg-sky-700 text-white border-sky-700"
                  : "bg-white text-zinc-700 border-zinc-300 hover:border-sky-600 hover:text-sky-700"
              }`}
            >
              <Snowflake className="w-3.5 h-3.5 shrink-0" />
              <span>Máy lạnh ({acCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyCarParking((v) => !v)}
              aria-pressed={onlyCarParking}
              title="Chỉ hiện chi nhánh có chỗ đậu xe hơi"
              className={`shrink-0 h-8 @min-[48rem]:h-9 inline-flex items-center gap-1 px-2.5 text-[11px] font-semibold border rounded-none transition-colors cursor-pointer ${
                onlyCarParking
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-zinc-700 border-zinc-300 hover:border-emerald-600 hover:text-emerald-700"
              }`}
            >
              <Car className="w-3.5 h-3.5 shrink-0" />
              <span>Xe hơi ({carParkingCount})</span>
            </button>

            {(onlyAc || onlyCarParking) && (
              <button
                type="button"
                onClick={() => {
                  setOnlyAc(false);
                  setOnlyCarParking(false);
                }}
                title="Xoá bộ lọc tiện ích"
                aria-label="Xoá bộ lọc tiện ích"
                className="shrink-0 h-8 @min-[48rem]:h-9 w-8 @min-[48rem]:w-9 inline-flex items-center justify-center border border-zinc-300 bg-white text-zinc-500 hover:text-zinc-900 hover:border-zinc-500 rounded-none transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <>
            {showDistrictFilter && districts.length > 0 && (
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
                    key={d.key}
                    type="button"
                    onClick={() => setDistrict(d.key)}
                    className={`shrink-0 px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer rounded-full ${
                      district === d.key
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            )}

            {/* Bộ lọc tiện ích quán: Có máy lạnh / Có đậu xe hơi */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOnlyAc((v) => !v)}
                aria-pressed={onlyAc}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border rounded-full transition-colors cursor-pointer ${
                  onlyAc
                    ? "bg-sky-700 text-white border-sky-700 shadow-2xs"
                    : "bg-white text-zinc-700 border-zinc-300 hover:border-sky-600 hover:text-sky-700"
                }`}
              >
                <Snowflake className="w-3.5 h-3.5 shrink-0" />
                <span>Máy lạnh ({acCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setOnlyCarParking((v) => !v)}
                aria-pressed={onlyCarParking}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border rounded-full transition-colors cursor-pointer ${
                  onlyCarParking
                    ? "bg-emerald-700 text-white border-emerald-700 shadow-2xs"
                    : "bg-white text-zinc-700 border-zinc-300 hover:border-emerald-600 hover:text-emerald-700"
                }`}
              >
                <Car className="w-3.5 h-3.5 shrink-0" />
                <span>Xe hơi ({carParkingCount})</span>
              </button>
              {(onlyAc || onlyCarParking) && (
                <button
                  type="button"
                  onClick={() => {
                    setOnlyAc(false);
                    setOnlyCarParking(false);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 underline underline-offset-2 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  Xoá lọc
                </button>
              )}
            </div>
          </>
        )}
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
            {allBranches.length === 0 ? "Chưa có dữ liệu chi nhánh" : emptyResultTitle}
          </p>
          <p className="text-[11px]">
            {allBranches.length === 0
              ? "Thêm danh sách quán tại mục Hệ thống chi nhánh (/admin/branches)."
              : emptyResultHint}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {origin && typeof radiusOption === "number" && (
              <button
                type="button"
                onClick={() => {
                  setRadiusOption("top5");
                  setFitToNearbySeq((s) => s + 1);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold bg-[#1a73e8] text-white hover:opacity-90 cursor-pointer"
              >
                Xem Top 5 chi nhánh gần nhất
              </button>
            )}
            {(onlyAc || onlyCarParking) && (
              <button
                type="button"
                onClick={() => {
                  setOnlyAc(false);
                  setOnlyCarParking(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-semibold bg-[#111111] text-white hover:opacity-90 cursor-pointer"
              >
                Bỏ bộ lọc tiện ích
              </button>
            )}
          </div>
        </div>
      ) : (
        rankedBranches.map(({ branch: b, distKm, rank }) => {
          const isSelected = selectedId === b.id;
          const isRoutingHere = routeTargetId === b.id && Boolean(routeData);

          if (isClassic) {
            return (
              <div
                key={b.id}
                ref={(el) => {
                  if (el) cardRefs.current.set(b.id, el);
                  else cardRefs.current.delete(b.id);
                }}
                onClick={() => handleSelectFromList(b.id)}
                className={`p-3 @min-[48rem]:p-5 text-left cursor-pointer transition-colors ${
                  isSelected ? "bg-[#FBF8F1]" : "bg-white hover:bg-[#fafafa]"
                }`}
              >
                <div
                  className="pl-2.5 @min-[48rem]:pl-3.5 border-l-2 space-y-1 @min-[48rem]:space-y-1.5 transition-colors"
                  style={{
                    borderColor: isSelected
                      ? accentColor
                      : `color-mix(in srgb, ${accentColor} 60%, transparent)`,
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className="text-[13px] @min-[48rem]:text-[15px] font-bold uppercase tracking-[0.03em] @min-[48rem]:tracking-[0.04em] text-[#000000] leading-snug"
                      style={{ fontFamily: "var(--gp-font-heading)" }}
                    >
                      {b.name}
                    </h3>
                    {distKm !== null && (
                      <span
                        className={`shrink-0 px-1.5 py-0.5 text-[10.5px] @min-[48rem]:text-[11px] font-bold tabular-nums ${
                          rank === 1 ? "bg-[#b7985b] text-white" : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {rank === 1 ? `#1 Gần nhất · ` : rank ? `#${rank} · ` : ""}
                        {formatDistanceKm(distKm)}
                      </span>
                    )}
                  </div>

                  <p className="text-[11.5px] @min-[48rem]:text-[13px] text-[#666666] leading-[1.45] @min-[48rem]:leading-[1.6]">
                    <span className="font-semibold text-[#333333]">{addressLabel} </span>
                    {b.address}
                  </p>

                  {showPhone && b.phone && (
                    <p className="text-[11.5px] @min-[48rem]:text-[13px] text-[#666666] leading-[1.45] @min-[48rem]:leading-[1.6] flex items-center flex-wrap">
                      <span>
                        <span className="font-semibold text-[#333333]">{phoneLabel} </span>
                        {b.phone}
                      </span>
                      {renderInlinePhoneIcons(b.phone, b.name, ctx.mode === "public")}
                    </p>
                  )}

                  {showHours && b.hours && (
                    <p className="text-[11.5px] @min-[48rem]:text-[13px] text-[#666666] leading-[1.4] @min-[48rem]:leading-[1.5]">
                      <span className="font-semibold text-[#333333]">{hoursLabel} </span>
                      {b.hours}
                    </p>
                  )}

                  {renderAmenityBadges(b, true)}

                  {showDirections && (
                    <div
                      className="flex flex-wrap items-center gap-2.5 @min-[48rem]:gap-3 pt-1 @min-[48rem]:pt-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {enableInMapRouting && ctx.mode === "public" && (
                        <button
                          type="button"
                          onClick={() => handleRequestRoute(b.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 @min-[48rem]:px-3 py-1 text-[11px] @min-[48rem]:text-[12px] font-bold transition-colors cursor-pointer ${
                            isRoutingHere
                              ? "bg-[#1a73e8] text-white"
                              : "bg-[#111111] text-white hover:bg-[#333333]"
                          }`}
                        >
                          <Navigation className="w-3 h-3" />
                          <span>{isRoutingHere ? routingButtonLabel : routeButtonLabel}</span>
                        </button>
                      )}
                      <a
                        href={ctx.mode === "public" ? getMapsHref(b) : undefined}
                        onClick={ctx.mode === "public" ? undefined : (e) => e.preventDefault()}
                        target={ctx.mode === "public" ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="text-[12px] font-bold text-[#333333] underline-offset-4 hover:underline transition-colors"
                      >
                        {googleMapsLabel}
                      </a>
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
                isSelected ? "bg-[#FBF8F1] ring-2 ring-inset ring-[#B88A44]" : "hover:bg-zinc-50"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-[#111111] leading-snug">{b.name}</h3>
                <div className="flex items-center gap-1.5 shrink-0">
                  {distKm !== null && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                        rank === 1 ? "bg-[#b7985b] text-white" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {rank === 1 ? `#1 Gần nhất · ` : rank ? `#${rank} · ` : ""}
                      {formatDistanceKm(distKm)}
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

              {showPhone && b.phone && (
                <p className="text-[11px] text-zinc-600 flex items-center flex-wrap gap-1">
                  <Phone className="w-3.5 h-3.5 opacity-70" />
                  <span>{b.phone}</span>
                  {renderInlinePhoneIcons(b.phone, b.name, ctx.mode === "public")}
                </p>
              )}

              {showHours && b.hours && (
                <p className="text-[11px] text-zinc-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 opacity-70" />
                  <span>{b.hours}</span>
                </p>
              )}

              {renderAmenityBadges(b, false)}

              {showDirections && (
                <div
                  className="flex flex-wrap items-center gap-2 pt-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {enableInMapRouting && ctx.mode === "public" && (
                    <button
                      type="button"
                      onClick={() => handleRequestRoute(b.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        isRoutingHere
                          ? "bg-[#1a73e8] text-white"
                          : "bg-[#111111] text-white hover:bg-zinc-800"
                      }`}
                    >
                      <Navigation className="w-3 h-3" />
                      <span>{isRoutingHere ? routingButtonLabel : routeButtonLabel}</span>
                    </button>
                  )}
                  <a
                    href={ctx.mode === "public" ? getMapsHref(b) : undefined}
                    onClick={ctx.mode === "public" ? undefined : (e) => e.preventDefault()}
                    target={ctx.mode === "public" ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-[#111111] text-[11px] font-semibold hover:bg-zinc-50 transition-colors"
                  >
                    <span>{googleMapsLabel}</span>
                  </a>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );

  const resolvedZones = useMemo(
    () => (isZonePicker ? resolveZonesForBranches(allBranches, p.zones) : []),
    [isZonePicker, allBranches, p.zones]
  );

  const zonePickerBranches = useMemo(() => {
    if (!isZonePicker) return filtered;
    const zoneBase =
      selectedZoneId === "all"
        ? allBranches
        : resolvedZones.find((z) => z.id === selectedZoneId)?.branches || [];
    if (origin) {
      return rankBranchesByOrigin(zoneBase, userPos, radiusOption).map((r) => r.branch);
    }
    return zoneBase;
  }, [
    isZonePicker,
    filtered,
    selectedZoneId,
    allBranches,
    resolvedZones,
    origin,
    userPos,
    radiusOption,
  ]);

  const mapBranches = isZonePicker ? zonePickerBranches : filtered;

  const mapNode = (
    <>
      <StoreLocatorMap
        branches={mapBranches}
        selectedId={selectedId}
        defaultZoom={p.defaultZoom || 12}
        heightPx={heightPx}
        pinIconUrl={p.pinIconUrl}
        mapStyle={p.mapStyle || "standard"}
        userPos={userPos}
        originLabel={origin?.label || null}
        radiusKm={typeof radiusOption === "number" ? radiusOption : null}
        fitToNearbySeq={fitToNearbySeq}
        routeCoords={routeData?.coordinates || null}
        routeIsFallback={Boolean(routeData?.isFallback)}
        pickOriginMode={pickOriginMode}
        enableInMapRouting={enableInMapRouting}
        onSelectBranch={handleSelectFromMap}
        onRequestRoute={handleRequestRoute}
        onPickOrigin={handlePickOrigin}
      />
      {renderMapOverlays()}
    </>
  );

  if (isZonePicker) {
    const activeZone =
      selectedZoneId === "all" ? null : resolvedZones.find((z) => z.id === selectedZoneId) || null;
    const applyHref = p.applyHref?.trim() || "";
    const applyLabel = p.applyButtonLabel?.trim() || "Ứng tuyển khu vực này";

    return (
      <section
        id={p.anchorId || undefined}
        className="py-5 @min-[48rem]:py-10 space-y-4 @min-[48rem]:space-y-6 scroll-mt-24"
      >
        {(p.title?.trim() || p.subtitle?.trim()) && (
          <div data-edit-field="title" className="space-y-1.5 text-left">
            {p.title?.trim() && (
              <h2
                className="text-2xl @min-[48rem]:text-3xl font-bold tracking-tight"
                style={{ fontFamily: "var(--gp-font-heading)", color: "var(--gp-heading-color)" }}
              >
                {p.title}
              </h2>
            )}
            {p.subtitle?.trim() && (
              <p className="text-xs @min-[48rem]:text-sm opacity-75 leading-relaxed">
                {p.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Mobile Tab Switcher */}
        <div
          className="sticky z-30 @min-[56rem]:hidden bg-white/95 backdrop-blur-sm py-1.5 -mx-1 px-1"
          style={{ top: `${stickyTabTop}px` }}
        >
          <div className="flex items-center gap-1 p-1 rounded-xl border border-zinc-200 bg-zinc-100/90 shadow-xs">
            <button
              type="button"
              onClick={() => setMobileView("list")}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mobileView === "list" ? "bg-[#111111] text-white shadow-2xs" : "text-zinc-600"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Chọn khu vực ({resolvedZones.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView("map")}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mobileView === "map" ? "bg-[#111111] text-white shadow-2xs" : "text-zinc-600"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>
                {mobileMapTabLabel} ({mapBranches.length})
              </span>
            </button>
          </div>
        </div>

        {/* 2 CỘT: TRÁI CHỌN KHU VỰC — PHẢI BẢN ĐỒ */}
        <div
          className="grid grid-cols-1 @min-[56rem]:grid-cols-12 rounded-2xl border overflow-hidden shadow-xs"
          style={{ borderColor: "var(--gp-surface-border)", backgroundColor: "#FFFFFF" }}
        >
          {/* Cột chọn khu vực (mặc định bên trái) */}
          <div
            className={`${listColClass} ${
              mapRight
                ? "@min-[56rem]:order-1 @min-[56rem]:border-r"
                : "@min-[56rem]:order-2 @min-[56rem]:border-l"
            } flex flex-col bg-[#FAF9F6] ${
              mobileView === "list" ? "flex" : "hidden @min-[56rem]:flex"
            }`}
            style={{ borderColor: "var(--gp-surface-border)", height: `${heightPx}px` }}
          >
            {/* Thanh tiêu đề + nút Tất cả khu vực */}
            <div className="p-3.5 border-b border-zinc-200/80 bg-white flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                  Chọn khu vực làm việc
                </p>
                <p className="text-[11px] text-zinc-500">
                  Bấm vào từng khu để xem vị trí quán trên bản đồ
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedZoneId("all");
                  setSelectedId(null);
                  clearOrigin();
                }}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  selectedZoneId === "all" && !origin
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-zinc-700 border-zinc-300 hover:border-zinc-500"
                }`}
              >
                Tất cả ({allBranches.length})
              </button>
            </div>

            {/* Danh sách các thẻ Khu vực */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {resolvedZones.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500">
                  Chưa có dữ liệu chi nhánh hoặc khu vực.
                </div>
              ) : (
                resolvedZones.map((zone) => {
                  const isActive = selectedZoneId === zone.id;
                  return (
                    <div
                      key={zone.id}
                      className={`rounded-xl border transition-all overflow-hidden ${
                        isActive
                          ? "bg-white shadow-sm ring-1"
                          : "bg-white/80 border-zinc-200/90 hover:border-zinc-400"
                      }`}
                      style={
                        isActive
                          ? { borderColor: accentColor, boxShadow: `0 0 0 1px ${accentColor}` }
                          : undefined
                      }
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedZoneId(isActive ? "all" : zone.id);
                          setSelectedId(null);
                          clearRoute();
                        }}
                        className="w-full px-3.5 py-3 flex items-center justify-between gap-2.5 text-left cursor-pointer"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className="mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: isActive ? accentColor : "#F4F4F5",
                              color: isActive ? "#FFFFFF" : "#52525B",
                            }}
                          >
                            <MapPin className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-bold text-[#111111] leading-snug">
                              {zone.name}
                            </p>
                            {zone.subtitle && (
                              <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
                                {zone.subtitle}
                              </p>
                            )}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                            isActive ? "bg-[#111111] text-white" : "bg-zinc-100 text-zinc-700"
                          }`}
                        >
                          {zone.branches.length} quán
                        </span>
                      </button>

                      {/* Khi chọn khu vực -> mở danh sách quán trong khu + nút xem trên bản đồ */}
                      {isActive && (
                        <div className="px-3.5 pb-3 pt-2 border-t border-zinc-100 space-y-2 bg-[#FAF8F3]/60">
                          {zone.branches.length === 0 ? (
                            <p className="text-[11px] text-zinc-500">
                              Chưa có chi nhánh nào khớp khu vực này.
                            </p>
                          ) : (
                            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                              {zone.branches.map((b) => {
                                const bSelected = selectedId === b.id;
                                return (
                                  <button
                                    key={b.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedId(b.id);
                                      setMobileView("map");
                                    }}
                                    className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                                      bSelected
                                        ? "bg-white border-[#b7985b] shadow-2xs"
                                        : "bg-white/80 border-zinc-200/70 hover:bg-white hover:border-zinc-300"
                                    }`}
                                  >
                                    <p className="text-xs font-bold text-[#111111] leading-snug">
                                      {b.name}
                                    </p>
                                    <p className="text-[11px] text-zinc-500 leading-snug mt-0.5">
                                      {b.address}
                                    </p>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setMobileView("map")}
                              className="@min-[56rem]:hidden flex-1 h-8 px-3 rounded-lg border border-zinc-300 bg-white text-[11px] font-semibold text-[#111111] inline-flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <MapIcon className="w-3.5 h-3.5" />
                              <span>Xem trên bản đồ</span>
                            </button>
                            {applyHref && (
                              <a
                                href={ctx.mode === "public" ? applyHref : undefined}
                                onClick={
                                  ctx.mode === "public" ? undefined : (e) => e.preventDefault()
                                }
                                target={
                                  ctx.mode === "public" && /^https?:\/\//i.test(applyHref)
                                    ? "_blank"
                                    : undefined
                                }
                                rel={
                                  ctx.mode === "public" && /^https?:\/\//i.test(applyHref)
                                    ? "noopener noreferrer"
                                    : undefined
                                }
                                style={{ backgroundColor: accentColor }}
                                className="flex-1 h-8 px-3 rounded-lg text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:opacity-90 transition-opacity"
                              >
                                <span>{applyLabel}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {activeZone && (
              <div className="px-3.5 py-2 border-t border-zinc-200/80 bg-white text-[11px] text-zinc-600 flex items-center justify-between shrink-0">
                <span>
                  Đang xem: <strong className="text-[#111111]">{activeZone.name}</strong>
                </span>
                <span className="font-semibold text-[#111111]">
                  {activeZone.branches.length} chi nhánh
                </span>
              </div>
            )}
          </div>

          {/* Cột bản đồ (mặc định bên phải) */}
          <div
            className={`${mapColClass} ${
              mapRight ? "@min-[56rem]:order-2" : "@min-[56rem]:order-1"
            } relative isolate z-0 ${mobileView === "map" ? "block" : "hidden @min-[56rem]:block"}`}
            style={{ height: `${heightPx}px` }}
          >
            {mapNode}
          </div>
        </div>
      </section>
    );
  }

  if (isClassic) {
    return (
      <section
        id={p.anchorId || undefined}
        className="py-1.5 @min-[48rem]:py-8 space-y-2 @min-[48rem]:space-y-5 scroll-mt-24"
      >
        <div
          className="sticky z-30 @min-[56rem]:hidden bg-white/95 backdrop-blur-sm py-1.5 -mx-1 px-1"
          style={{ top: `${stickyTabTop}px` }}
        >
          <div className="flex items-center gap-1 p-0.5 border border-zinc-200 bg-zinc-100/90 shadow-xs">
            <button
              type="button"
              onClick={() => setMobileView("map")}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                mobileView === "map" ? "bg-[#111111] text-white" : "text-zinc-600"
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>
                {mobileMapTabLabel} ({filtered.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView("list")}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                mobileView === "list" ? "bg-[#111111] text-white" : "text-zinc-600"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>
                {mobileListTabLabel} ({filtered.length})
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 @min-[56rem]:grid-cols-12 gap-6 @min-[56rem]:gap-8 items-start">
          <div
            className={`${mapColClass} ${mapRight ? "@min-[56rem]:order-2" : "@min-[56rem]:order-1"} relative isolate z-0 border border-[#e3e3e3] bg-white overflow-hidden ${
              mobileView === "map" ? "block" : "hidden @min-[56rem]:block"
            }`}
            style={{ height: `${heightPx}px` }}
          >
            {mapNode}
          </div>

          <div
            className={`${listColClass} ${mapRight ? "@min-[56rem]:order-1" : "@min-[56rem]:order-2"} flex flex-col ${
              mobileView === "list" ? "flex" : "hidden @min-[56rem]:flex"
            }`}
            style={{ height: `${heightPx}px` }}
          >
            {(p.title?.trim() || p.subtitle?.trim()) && (
              <div
                data-edit-field="title"
                className="hidden @min-[56rem]:block pb-4 shrink-0 text-left space-y-1"
              >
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

      <div
        className="sticky z-30 @min-[56rem]:hidden bg-white/95 backdrop-blur-sm py-2 -mx-1 px-1"
        style={{ top: `${stickyTabTop}px` }}
      >
        <div className="flex items-center gap-1.5 p-1 rounded-xl border border-zinc-200 bg-zinc-100/90 shadow-xs">
          <button
            type="button"
            onClick={() => setMobileView("map")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === "map" ? "bg-[#111111] text-white shadow-2xs" : "text-zinc-600"
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>
              {mobileMapTabLabel} ({filtered.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mobileView === "list" ? "bg-[#111111] text-white shadow-2xs" : "text-zinc-600"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>
              {mobileListTabLabel} ({filtered.length})
            </span>
          </button>
        </div>
      </div>

      <div
        className="grid grid-cols-1 @min-[56rem]:grid-cols-12 rounded-3xl border overflow-hidden shadow-xs"
        style={{ borderColor: "var(--gp-surface-border)", backgroundColor: "#FFFFFF" }}
      >
        <div
          className={`${mapColClass} ${mapRight ? "@min-[56rem]:order-2" : "@min-[56rem]:order-1"} relative isolate z-0 ${
            mobileView === "map" ? "block" : "hidden @min-[56rem]:block"
          }`}
          style={{ height: `${heightPx}px` }}
        >
          {mapNode}
        </div>

        <div
          className={`${listColClass} ${mapRight ? "@min-[56rem]:order-1 @min-[56rem]:border-r" : "@min-[56rem]:order-2 @min-[56rem]:border-l"} flex flex-col border-t @min-[56rem]:border-t-0 ${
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
