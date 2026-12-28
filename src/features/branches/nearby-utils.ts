import type { PublicBranchItem } from "./types";
import { normalizeViSearch } from "./geo-utils";

export type NearbyRadiusOption = "top5" | 2 | 5 | 10 | "all";

export interface StoreZoneInput {
  id: string;
  name: string;
  subtitle?: string;
  districts?: string[];
}

export interface ResolvedStoreZone {
  id: string;
  name: string;
  subtitle?: string;
  branches: PublicBranchItem[];
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface SearchOrigin extends GeoPoint {
  label: string;
  source: "gps" | "address" | "map";
}

export interface RankedBranchItem {
  branch: PublicBranchItem;
  distKm: number | null;
  rank: number | null;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function formatDistanceKm(distKm: number): string {
  if (distKm < 1) {
    return `${Math.max(10, Math.round((distKm * 1000) / 10) * 10)}m`;
  }
  return `${distKm.toFixed(1)} km`;
}

/**
 * Sắp xếp và lọc danh sách chi nhánh theo khoảng cách từ điểm mốc `origin`.
 * - `"top5"`: lấy tối đa 5 chi nhánh gần nhất có toạ độ hợp lệ.
 * - `2 | 5 | 10`: lọc các chi nhánh nằm trong bán kính (km) tương ứng.
 * - `"all"`: giữ toàn bộ danh sách nhưng sắp xếp gần → xa.
 */
export function rankBranchesByOrigin(
  branches: PublicBranchItem[],
  origin: GeoPoint | null,
  radiusOption: NearbyRadiusOption
): RankedBranchItem[] {
  if (!origin) {
    return branches.map((branch) => ({ branch, distKm: null, rank: null }));
  }

  const withDistance = branches
    .map((branch) => {
      const distKm =
        typeof branch.lat === "number" && typeof branch.lng === "number"
          ? haversineKm(origin.lat, origin.lng, branch.lat, branch.lng)
          : null;
      return { branch, distKm };
    })
    .sort((a, b) => {
      const da = a.distKm ?? Number.POSITIVE_INFINITY;
      const db = b.distKm ?? Number.POSITIVE_INFINITY;
      return da - db;
    });

  let filtered = withDistance;
  if (radiusOption === "top5") {
    filtered = withDistance.filter((item) => item.distKm !== null).slice(0, 5);
  } else if (typeof radiusOption === "number") {
    filtered = withDistance.filter(
      (item) => item.distKm !== null && item.distKm <= radiusOption
    );
  }

  return filtered.map((item, idx) => ({
    branch: item.branch,
    distKm: item.distKm,
    rank: item.distKm !== null ? idx + 1 : null,
  }));
}

/**
 * Gom danh sách chi nhánh thành các Khu vực (dùng cho chế độ Chọn khu vực Tuyển dụng).
 * - Nếu HR đã cấu hình `customZones`: lọc chi nhánh khớp theo danh sách quận/phường/từ khoá (không dấu).
 * - Nếu chưa cấu hình `customZones`: tự động gom theo `branch.district` sẵn có.
 */
export function resolveZonesForBranches(
  branches: PublicBranchItem[],
  customZones?: StoreZoneInput[] | null
): ResolvedStoreZone[] {
  const validCustom = (customZones || []).filter((z) => z.name?.trim());
  if (validCustom.length > 0) {
    return validCustom.map((zone) => {
      const keywords = (zone.districts || [])
        .map((d) => normalizeViSearch(d))
        .filter((d) => d.length > 0);

      const matched =
        keywords.length === 0
          ? []
          : branches.filter((b) => {
              const hay = normalizeViSearch(
                `${b.district || ""} ${b.address || ""} ${b.name || ""} ${b.search_keywords || ""}`
              );
              return keywords.some((kw) => hay.includes(kw));
            });

      return {
        id: zone.id,
        name: zone.name.trim(),
        subtitle: zone.subtitle?.trim() || undefined,
        branches: matched,
      };
    });
  }

  const map = new Map<string, { id: string; name: string; branches: PublicBranchItem[] }>();
  for (const b of branches) {
    const raw = b.district?.trim() || "Khu vực khác";
    const key = raw.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.branches.push(b);
      if (raw[0] === raw[0]?.toUpperCase() && existing.name[0] !== existing.name[0]?.toUpperCase()) {
        existing.name = raw;
      }
    } else {
      map.set(key, { id: key, name: raw, branches: [b] });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "vi"));
}
