import { describe, it, expect } from "vitest";
import {
  canonicalizeViAddressSearch,
  matchesBranchSearch,
  parseBranchesCsv,
} from "@/features/branches/geo-utils";

describe("Vietnamese Branch Smart Search & Hidden Keywords", () => {
  const sampleBranch = {
    name: "GỜ CAFE - LÝ NAM ĐẾ",
    address: "41 Lý Nam Đế, Phường Minh Phụng, TP.HCM",
    district: "Phường Minh Phụng",
    city: "TP.HCM",
    phone: "0345.750.007",
    search_keywords: "Quận 11, Phường 7 cũ, gần Đầm Sen",
  };

  it("canonicalizes Vietnamese district and ward abbreviations", () => {
    expect(canonicalizeViAddressSearch("Q11")).toBe("quan_11");
    expect(canonicalizeViAddressSearch("Q.11")).toBe("quan_11");
    expect(canonicalizeViAddressSearch("Quận 11")).toBe("quan_11");
    expect(canonicalizeViAddressSearch("Q.TB")).toBe("tan binh");
    expect(canonicalizeViAddressSearch("Q.TP")).toBe("tan phu");
    expect(canonicalizeViAddressSearch("P.7")).toBe("phuong_7");
  });

  it("matches hidden search_keywords with full name or abbreviations", () => {
    expect(matchesBranchSearch(sampleBranch, "Quận 11")).toBe(true);
    expect(matchesBranchSearch(sampleBranch, "q11")).toBe(true);
    expect(matchesBranchSearch(sampleBranch, "Q.11")).toBe(true);
    expect(matchesBranchSearch(sampleBranch, "quan 11")).toBe(true);
    expect(matchesBranchSearch(sampleBranch, "p7")).toBe(true);
    expect(matchesBranchSearch(sampleBranch, "dam sen")).toBe(true);
  });

  it("matches new ward and order-independent multi-token queries", () => {
    expect(matchesBranchSearch(sampleBranch, "Phường Minh Phụng")).toBe(true);
    expect(matchesBranchSearch(sampleBranch, "q11 ly nam de")).toBe(true);
    expect(matchesBranchSearch(sampleBranch, "ly nam de quan 11")).toBe(true);
  });

  it("does NOT falsely match Q1 against Q11 or Q10", () => {
    expect(matchesBranchSearch(sampleBranch, "q1")).toBe(false);
    expect(matchesBranchSearch(sampleBranch, "Quận 1")).toBe(false);
    expect(matchesBranchSearch(sampleBranch, "Q.1")).toBe(false);
    expect(matchesBranchSearch(sampleBranch, "q10")).toBe(false);
  });

  it("matches shorthand district names like Q.TB and Q.TP", () => {
    const tanBinhBranch = {
      name: "GỜ CAFE - BẢY HIỀN",
      address: "100 Trường Chinh, Phường Bảy Hiền, TP.HCM",
      district: "Phường Bảy Hiền",
      city: "TP.HCM",
      search_keywords: "Quận Tân Bình",
    };
    expect(matchesBranchSearch(tanBinhBranch, "q.tb")).toBe(true);
    expect(matchesBranchSearch(tanBinhBranch, "tan binh")).toBe(true);
    expect(matchesBranchSearch(tanBinhBranch, "bay hien")).toBe(true);
  });

  it("parses optional search_keywords / Quận cũ column from CSV", () => {
    const csv = [
      "name,address,district,city,Quận cũ",
      "Gờ Lý Nam Đế,41 Lý Nam Đế,Phường Minh Phụng,TP.HCM,Quận 11",
    ].join("\n");
    const rows = parseBranchesCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0].searchKeywords).toBe("Quận 11");
  });
});
