import { describe, expect, it } from "vitest";
import {
  formatDistanceKm,
  haversineKm,
  rankBranchesByOrigin,
  resolveZonesForBranches,
} from "@/features/branches/nearby-utils";
import type { PublicBranchItem } from "@/features/branches/types";

function makeBranch(
  id: string,
  name: string,
  lat: number | null,
  lng: number | null
): PublicBranchItem {
  return {
    id,
    name,
    address: `Địa chỉ ${name}`,
    district: "Quận 1",
    city: "TP.HCM",
    phone: null,
    hours: null,
    lat,
    lng,
    maps_url: null,
    has_ac: true,
    has_car_parking: false,
    note: null,
    position: 0,
  };
}

// Mốc A: Chợ Bến Thành (10.7725, 106.6980)
const BEN_THANH = { lat: 10.7725, lng: 106.698 };

const SAMPLE_BRANCHES: PublicBranchItem[] = [
  makeBranch("b1", "Gần 1 (~0.5km)", 10.7765, 106.7005),
  makeBranch("b2", "Gần 2 (~1.4km)", 10.7845, 106.696),
  makeBranch("b3", "Gần 3 (~2.8km)", 10.7945, 106.7105),
  makeBranch("b4", "Gần 4 (~4.2km)", 10.7995, 106.6695),
  makeBranch("b5", "Gần 5 (~6.1km)", 10.8225, 106.675),
  makeBranch("b6", "Xa 6 (~12km)", 10.875, 106.74),
  makeBranch("b7", "Thiếu toạ độ", null, null),
];

describe("Nearby Branches Ranking & Radius Filter", () => {
  it("không lọc hay gán thứ hạng khi chưa có điểm mốc A", () => {
    const ranked = rankBranchesByOrigin(SAMPLE_BRANCHES, null, "top5");
    expect(ranked).toHaveLength(SAMPLE_BRANCHES.length);
    expect(ranked[0].rank).toBeNull();
    expect(ranked[0].distKm).toBeNull();
  });

  it("chế độ Top 5 gần nhất trả về đúng 5 chi nhánh gần nhất theo thứ tự tăng dần", () => {
    const ranked = rankBranchesByOrigin(SAMPLE_BRANCHES, BEN_THANH, "top5");
    expect(ranked).toHaveLength(5);
    expect(ranked.map((r) => r.branch.id)).toEqual(["b1", "b2", "b3", "b4", "b5"]);
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5]);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i].distKm!).toBeGreaterThanOrEqual(ranked[i - 1].distKm!);
    }
  });

  it("chế độ lọc theo bán kính 2km / 5km chỉ trả về chi nhánh trong phạm vi", () => {
    const within2km = rankBranchesByOrigin(SAMPLE_BRANCHES, BEN_THANH, 2);
    expect(within2km.map((r) => r.branch.id)).toEqual(["b1", "b2"]);
    expect(within2km.every((r) => (r.distKm ?? 99) <= 2)).toBe(true);

    const within5km = rankBranchesByOrigin(SAMPLE_BRANCHES, BEN_THANH, 5);
    expect(within5km.map((r) => r.branch.id)).toEqual(["b1", "b2", "b3", "b4"]);
    expect(within5km.every((r) => (r.distKm ?? 99) <= 5)).toBe(true);
  });

  it("chế độ Tất cả giữ toàn bộ chi nhánh nhưng đẩy quán thiếu toạ độ xuống cuối", () => {
    const all = rankBranchesByOrigin(SAMPLE_BRANCHES, BEN_THANH, "all");
    expect(all).toHaveLength(SAMPLE_BRANCHES.length);
    expect(all[0].branch.id).toBe("b1");
    expect(all[all.length - 1].branch.id).toBe("b7");
    expect(all[all.length - 1].rank).toBeNull();
  });

  it("định dạng khoảng cách chuẩn m (< 1km) và km (>= 1km)", () => {
    expect(formatDistanceKm(0.453)).toBe("450m");
    expect(formatDistanceKm(0.002)).toBe("10m");
    expect(formatDistanceKm(1.26)).toBe("1.3 km");
    expect(haversineKm(10.7725, 106.698, 10.7725, 106.698)).toBe(0);
  });

  it("resolveZonesForBranches tự gom theo Phường/Quận khi chưa cấu hình cụm khu riêng", () => {
    const branches: PublicBranchItem[] = [
      { ...makeBranch("a", "Quán A", 10.77, 106.7), district: "Phường Tân Sơn Nhì" },
      { ...makeBranch("b", "Quán B", 10.78, 106.71), district: "phường tân sơn nhì" },
      { ...makeBranch("c", "Quán C", 10.79, 106.72), district: "Phường Chánh Hưng" },
    ];
    const zones = resolveZonesForBranches(branches, []);
    expect(zones).toHaveLength(2);
    const tsn = zones.find((z) => z.name === "Phường Tân Sơn Nhì");
    expect(tsn?.branches).toHaveLength(2);
  });

  it("resolveZonesForBranches gom đúng theo Cụm khu vực Tuyển dụng (khớp không dấu)", () => {
    const branches: PublicBranchItem[] = [
      {
        ...makeBranch("1", "Gờ Âu Cơ", 10.79, 106.64),
        district: "Tân Phú",
        address: "123 Âu Cơ, Tân Phú",
      },
      {
        ...makeBranch("2", "Gờ Cộng Hoà", 10.8, 106.65),
        district: "Tân Bình",
        address: "45 Cộng Hoà, Tân Bình",
      },
      {
        ...makeBranch("3", "Gờ Lý Nam Đế", 10.76, 106.66),
        district: "Quận 11",
        address: "41 Lý Nam Đế, Q11",
      },
    ];
    const zones = resolveZonesForBranches(branches, [
      { id: "z1", name: "Khu Tân Bình – Tân Phú", districts: ["tan binh", "tan phu"] },
      { id: "z2", name: "Khu Trung tâm", districts: ["Quận 11"] },
    ]);
    expect(zones).toHaveLength(2);
    expect(zones[0].branches.map((b) => b.id)).toEqual(["1", "2"]);
    expect(zones[1].branches.map((b) => b.id)).toEqual(["3"]);
  });
});
