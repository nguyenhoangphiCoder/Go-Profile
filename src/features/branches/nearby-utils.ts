import type { PublicBranchItem } from "./types";

export type NearbyRadiusOption = "top5" | 2 | 5 | 10 | "all";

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
    filtered = withDistance.filter((item) => item.distKm !== null && item.distKm <= radiusOption);
  }

  return filtered.map((item, idx) => ({
    branch: item.branch,
    distKm: item.distKm,
    rank: item.distKm !== null ? idx + 1 : null,
  }));
}
