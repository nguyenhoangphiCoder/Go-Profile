export interface BranchItem {
  id: string;
  code: string | null;
  name: string;
  address: string;
  district: string;
  city: string;
  phone: string | null;
  hours: string | null;
  lat: number | null;
  lng: number | null;
  mapsUrl: string | null;
  hasAc?: boolean | null;
  hasCarParking?: boolean | null;
  note?: string | null;
  searchKeywords?: string | null;
  position: number;
  isActive: boolean;
  updatedAt: string;
}

export interface PublicBranchItem {
  id: string;
  code?: string | null;
  name: string;
  address: string;
  district: string;
  city: string;
  phone?: string | null;
  hours?: string | null;
  lat?: number | null;
  lng?: number | null;
  maps_url?: string | null;
  has_ac?: boolean | null;
  has_car_parking?: boolean | null;
  note?: string | null;
  search_keywords?: string | null;
  position: number;
}

export interface ParsedBranchCsvRow {
  lineNumber: number;
  name: string;
  address: string;
  district: string;
  city: string;
  phone: string;
  hours: string;
  mapsUrl: string;
  lat: number | null;
  lng: number | null;
  code: string;
  searchKeywords?: string;
  error?: string;
}
