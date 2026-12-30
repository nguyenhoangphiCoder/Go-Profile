import { describe, expect, it } from "vitest";
import {
  compareDistrictLabels,
  extractCanonicalDistrict,
  resolveBranchFilterDistrict,
} from "@/features/branches/district-utils";

describe("branch district-utils", () => {
  it("maps HCM City 2025 new wards to familiar districts", () => {
    expect(resolveBranchFilterDistrict({ district: "Phường An Đông" })).toBe("Quận 5");
    expect(resolveBranchFilterDistrict({ district: "Phường Bảy Hiền" })).toBe("Quận Tân Bình");
    expect(resolveBranchFilterDistrict({ district: "Phường Bình Thới" })).toBe("Quận 11");
    expect(resolveBranchFilterDistrict({ district: "Phường Cầu Kiệu" })).toBe("Quận Phú Nhuận");
    expect(resolveBranchFilterDistrict({ district: "Phường Cầu Ông Lãnh" })).toBe("Quận 1");
    expect(resolveBranchFilterDistrict({ district: "Phường Diên Hồng" })).toBe("Quận 10");
    expect(resolveBranchFilterDistrict({ district: "phường Chánh Hưng" })).toBe("Quận 8");
    expect(resolveBranchFilterDistrict({ district: "Phường Tân Sơn Hoà" })).toBe("Quận Tân Bình");
    expect(resolveBranchFilterDistrict({ district: "Phường Tân Sơn Nhì" })).toBe("Quận Tân Phú");
    expect(resolveBranchFilterDistrict({ district: "Phường Bình Thạnh" })).toBe("Quận Bình Thạnh");
  });

  it("extracts explicit district names and abbreviations", () => {
    expect(extractCanonicalDistrict("Quận 10")).toBe("Quận 10");
    expect(extractCanonicalDistrict("Q.5")).toBe("Quận 5");
    expect(extractCanonicalDistrict("Q.TB")).toBe("Quận Tân Bình");
    expect(extractCanonicalDistrict("TP. Thủ Đức")).toBe("TP. Thủ Đức");
  });

  it("falls back to search_keywords or address when district is not in ward map", () => {
    expect(
      resolveBranchFilterDistrict({
        district: "Khu vực mới",
        search_keywords: "Quận 3, đường Lê Văn Sỹ",
      })
    ).toBe("Quận 3");

    expect(
      resolveBranchFilterDistrict({
        district: "",
        address: "123 Nguyễn Văn Cừ, Q.5, TP.HCM",
      })
    ).toBe("Quận 5");
  });

  it("preserves non-HCM fallback districts cleanly", () => {
    expect(resolveBranchFilterDistrict({ district: "TP. Đà Lạt" })).toBe("TP. Đà Lạt");
  });

  it("sorts numbered districts numerically before named districts", () => {
    const input = [
      "Quận Tân Bình",
      "Quận 11",
      "Quận 3",
      "Quận 1",
      "Quận Bình Thạnh",
      "Quận 10",
      "Quận 5",
    ];
    expect([...input].sort(compareDistrictLabels)).toEqual([
      "Quận 1",
      "Quận 3",
      "Quận 5",
      "Quận 10",
      "Quận 11",
      "Quận Bình Thạnh",
      "Quận Tân Bình",
    ]);
  });
});
