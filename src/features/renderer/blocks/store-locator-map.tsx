"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { PublicBranchItem } from "@/features/branches/types";

interface StoreLocatorMapProps {
  branches: PublicBranchItem[];
  selectedId: string | null;
  defaultZoom?: number;
  heightPx?: number;
  pinIconUrl?: string;
  mapStyle?: "standard" | "satellite" | "hybrid";
  userPos?: { lat: number; lng: number } | null;
  originLabel?: string | null;
  radiusKm?: number | null;
  fitToNearbySeq?: number;
  routeCoords?: [number, number][] | null;
  routeIsFallback?: boolean;
  pickOriginMode?: boolean;
  enableInMapRouting?: boolean;
  onSelectBranch: (id: string) => void;
  onRequestRoute?: (id: string) => void;
  onPickOrigin?: (pos: { lat: number; lng: number }) => void;
}

const DEFAULT_CENTER: [number, number] = [10.7769, 106.7009]; // TP.HCM

const MAP_LYRS: Record<"standard" | "satellite" | "hybrid", string> = {
  standard: "m",
  satellite: "s",
  hybrid: "y",
};

function sanitizePinUrl(raw?: string): string {
  const s = (raw || "").trim();
  if (/^https?:\/\/[^\s"'<>]+$/i.test(s) || /^\/[^\s"'<>]*$/.test(s)) return s;
  return "/logo-gocafe.png";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createBranchPinIcon(selected: boolean, pinIconUrl?: string) {
  const size = selected ? 44 : 34;
  const border = selected ? "3px solid #B88A44" : "2px solid #FFFFFF";
  const shadow = selected ? "0 6px 18px rgba(184,138,68,0.6)" : "0 3px 10px rgba(0,0,0,0.35)";
  const safeSrc = escapeHtml(sanitizePinUrl(pinIconUrl));
  return L.divIcon({
    className: "gocafe-map-pin",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:#000000;border:${border};box-shadow:${shadow};overflow:hidden;display:flex;align-items:center;justify-content:center;transition:all 150ms ease;"><img src="${safeSrc}" alt="Chi nhánh" style="width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;" /></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function createUserOriginIcon() {
  return L.divIcon({
    className: "gocafe-user-origin-pin",
    html: `<div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;"><span style="position:absolute;inset:-4px;border-radius:9999px;background:rgba(26,115,232,0.25);"></span><span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#1a73e8;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></span></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function buildGoogleMapsUrl(b: PublicBranchItem): string {
  if (b.maps_url && /^https?:\/\//i.test(b.maps_url)) return b.maps_url;
  if (typeof b.lat === "number" && typeof b.lng === "number") {
    return `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`;
}

export function StoreLocatorMap({
  branches,
  selectedId,
  defaultZoom = 12,
  heightPx = 560,
  pinIconUrl,
  mapStyle = "standard",
  userPos,
  originLabel,
  radiusKm = null,
  fitToNearbySeq = 0,
  routeCoords,
  routeIsFallback = false,
  pickOriginMode = false,
  enableInMapRouting = true,
  onSelectBranch,
  onRequestRoute,
  onPickOrigin,
}: StoreLocatorMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  const onSelectRef = useRef(onSelectBranch);
  const onRequestRouteRef = useRef(onRequestRoute);
  const onPickOriginRef = useRef(onPickOrigin);
  const pickOriginModeRef = useRef(pickOriginMode);
  const selectedIdRef = useRef(selectedId);
  const hasRouteRef = useRef(Boolean(routeCoords && routeCoords.length >= 2));

  useEffect(() => {
    onSelectRef.current = onSelectBranch;
  }, [onSelectBranch]);

  useEffect(() => {
    onRequestRouteRef.current = onRequestRoute;
  }, [onRequestRoute]);

  useEffect(() => {
    onPickOriginRef.current = onPickOrigin;
  }, [onPickOrigin]);

  useEffect(() => {
    pickOriginModeRef.current = pickOriginMode;
  }, [pickOriginMode]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    hasRouteRef.current = Boolean(routeCoords && routeCoords.length >= 2);
  }, [routeCoords]);

  // Khởi tạo bản đồ Leaflet
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: defaultZoom,
      scrollWheelZoom: false,
    });

    const lyrs = MAP_LYRS[mapStyle] || "m";
    L.tileLayer(`https://mt{s}.google.com/vt/lyrs=${lyrs}&hl=vi&x={x}&y={y}&z={z}`, {
      subdomains: ["0", "1", "2", "3"],
      attribution: "&copy; Google Maps",
      maxZoom: 20,
    }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      if (pickOriginModeRef.current && onPickOriginRef.current) {
        onPickOriginRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    });

    mapRef.current = map;
    const markers = markersRef.current;

    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
      userMarkerRef.current = null;
      radiusCircleRef.current = null;
      routeLayerRef.current = null;
    };
  }, [defaultZoom, mapStyle]);

  // Đồng bộ danh sách marker khi branches hoặc pinIconUrl thay đổi
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    const validCoords: [number, number][] = [];
    const currentSelected = selectedIdRef.current;

    for (const b of branches) {
      if (typeof b.lat !== "number" || typeof b.lng !== "number") continue;
      validCoords.push([b.lat, b.lng]);

      const marker = L.marker([b.lat, b.lng], {
        icon: createBranchPinIcon(b.id === currentSelected, pinIconUrl),
        zIndexOffset: b.id === currentSelected ? 1000 : 0,
      }).addTo(map);

      const mapsHref = escapeHtml(buildGoogleMapsUrl(b));
      const popupEl = document.createElement("div");
      popupEl.style.cssText =
        "min-width:215px;max-width:265px;font-family:var(--font-open-sans),var(--font-lexend-deca),sans-serif;";
      const amenityBadges = [
        b.has_ac === true
          ? `<span style="display:inline-block;padding:2px 6px;font-size:10px;font-weight:600;background:#f0f9ff;color:#0369a1;border:1px solid #bae6fd;">❄ Có máy lạnh</span>`
          : b.has_ac === false
            ? `<span style="display:inline-block;padding:2px 6px;font-size:10px;font-weight:600;background:#f4f4f5;color:#52525b;border:1px solid #e4e4e7;">Không máy lạnh</span>`
            : "",
        b.has_car_parking === true
          ? `<span style="display:inline-block;padding:2px 6px;font-size:10px;font-weight:600;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;">🚗 Đậu xe hơi</span>`
          : b.has_car_parking === false
            ? `<span style="display:inline-block;padding:2px 6px;font-size:10px;font-weight:600;background:#f4f4f5;color:#52525b;border:1px solid #e4e4e7;">Không đậu xe hơi</span>`
            : "",
        b.note?.trim()
          ? `<span style="display:inline-block;padding:2px 6px;font-size:10px;font-weight:600;background:#fffbeb;color:#92400e;border:1px solid #fde68a;">${escapeHtml(b.note.trim())}</span>`
          : "",
      ]
        .filter(Boolean)
        .join("");

      popupEl.innerHTML = `
        <div style="font-weight:700;font-size:13px;color:#000000;text-transform:uppercase;margin-bottom:5px;line-height:1.35;">${escapeHtml(b.name)}</div>
        <div style="font-size:12px;color:#444444;line-height:1.45;margin-bottom:3px;"><strong>Địa chỉ:</strong> ${escapeHtml(b.address)}</div>
        ${b.phone ? `<div style="font-size:12px;color:#444444;margin-bottom:2px;"><strong>SĐT:</strong> ${escapeHtml(b.phone)}</div>` : ""}
        ${b.hours ? `<div style="font-size:12px;color:#444444;margin-bottom:6px;"><strong>Giờ mở cửa:</strong> ${escapeHtml(b.hours)}</div>` : ""}
        ${amenityBadges ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">${amenityBadges}</div>` : ""}
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:4px;">
          ${enableInMapRouting ? `<button type="button" data-route-btn="1" style="background:#111111;color:#ffffff;border:none;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">Tìm đường ngay</button>` : ""}
          <a href="${mapsHref}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:#b7985b;text-decoration:underline;">Google Map →</a>
        </div>
      `;

      const routeBtn = popupEl.querySelector<HTMLButtonElement>("[data-route-btn='1']");
      if (routeBtn) {
        routeBtn.addEventListener("click", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          onRequestRouteRef.current?.(b.id);
        });
      }

      marker.bindPopup(popupEl);
      marker.on("click", () => {
        if (pickOriginModeRef.current) return;
        onSelectRef.current(b.id);
      });

      markersRef.current.set(b.id, marker);
    }

    if (!hasRouteRef.current) {
      if (validCoords.length === 1) {
        map.setView(validCoords[0], 15, { animate: true });
      } else if (validCoords.length > 1) {
        map.fitBounds(L.latLngBounds(validCoords), { padding: [40, 40], maxZoom: 15 });
      }
    }
  }, [branches, pinIconUrl, enableInMapRouting]);

  // Khi chọn chi nhánh -> nổi bật ghim, flyTo mượt và mở popup (chỉ flyTo khi chưa vẽ tuyến)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m, id) => {
      m.setIcon(createBranchPinIcon(id === selectedId, pinIconUrl));
      m.setZIndexOffset(id === selectedId ? 1000 : 0);
    });

    if (!selectedId || hasRouteRef.current) return;
    const target = markersRef.current.get(selectedId);
    if (target) {
      const ll = target.getLatLng();
      map.flyTo(ll, Math.max(map.getZoom(), 16), { duration: 0.65 });
      target.openPopup();
    }
  }, [selectedId, pinIconUrl]);

  // Chấm xanh điểm mốc (vị trí của bạn hoặc địa chỉ A) + vòng tròn bán kính
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }
    if (radiusCircleRef.current) {
      radiusCircleRef.current.remove();
      radiusCircleRef.current = null;
    }
    if (!userPos) return;

    const tooltipText = originLabel?.trim() || "Điểm xuất phát của bạn";
    const m = L.marker([userPos.lat, userPos.lng], {
      icon: createUserOriginIcon(),
      zIndexOffset: 900,
    })
      .bindTooltip(tooltipText, { direction: "top", offset: [0, -10] })
      .addTo(map);
    userMarkerRef.current = m;

    if (typeof radiusKm === "number" && radiusKm > 0) {
      radiusCircleRef.current = L.circle([userPos.lat, userPos.lng], {
        radius: radiusKm * 1000,
        color: "#1a73e8",
        fillColor: "#1a73e8",
        fillOpacity: 0.08,
        weight: 1.5,
        dashArray: "6 6",
        interactive: false,
      }).addTo(map);
    }
  }, [userPos, originLabel, radiusKm]);

  // Tự căn khung bản đồ bao trọn điểm A + cụm các chi nhánh gần nhất
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitToNearbySeq || !userPos || hasRouteRef.current) return;

    const pts: [number, number][] = [[userPos.lat, userPos.lng]];
    for (const b of branches) {
      if (typeof b.lat === "number" && typeof b.lng === "number") {
        pts.push([b.lat, b.lng]);
      }
    }

    if (pts.length === 1) {
      map.flyTo(pts[0], 14, { duration: 0.6 });
    } else {
      map.fitBounds(L.latLngBounds(pts), {
        padding: [48, 48],
        maxZoom: 15,
        animate: true,
      });
    }
  }, [fitToNearbySeq, userPos, branches]);

  // Vẽ tuyến đường đi trên bản đồ
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }

    if (!routeCoords || routeCoords.length < 2) return;

    const group = L.layerGroup().addTo(map);
    // Viền trắng bên ngoài giúp đường đi nổi rõ trên mọi loại nền bản đồ
    L.polyline(routeCoords, {
      color: "#ffffff",
      weight: 9,
      opacity: 0.9,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(group);

    L.polyline(routeCoords, {
      color: "#1a73e8",
      weight: 5,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round",
      dashArray: routeIsFallback ? "8 10" : undefined,
    }).addTo(group);

    routeLayerRef.current = group;

    const bounds = L.latLngBounds(routeCoords);
    map.fitBounds(bounds, {
      paddingTopLeft: [48, 48],
      paddingBottomRight: [48, 150],
      maxZoom: 16,
      animate: true,
    });
  }, [routeCoords, routeIsFallback]);

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: `${Math.max(380, heightPx)}px`,
        cursor: pickOriginMode ? "crosshair" : undefined,
      }}
      className="w-full h-full z-0"
      aria-label="Bản đồ hệ thống chi nhánh"
    />
  );
}
