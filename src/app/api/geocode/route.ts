import { NextRequest, NextResponse } from "next/server";
import { createSlidingWindowRateLimiter, getTrustedClientIp } from "@/lib/rate-limit";

const geocodeRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: 30,
  windowMs: 5 * 60 * 1000, // 30 lượt / 5 phút mỗi IP
});

export interface GeocodeResultDTO {
  id: string;
  label: string;
  fullAddress: string;
  lat: number;
  lng: number;
}

export interface GeocodeResponseDTO {
  results: GeocodeResultDTO[];
  provider: "goong" | "nominatim" | "photon" | "cache" | "none";
}

interface CacheEntry {
  expiresAt: number;
  results: GeocodeResultDTO[];
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;
const geocodeCache = new Map<string, CacheEntry>();

function getCached(key: string): GeocodeResultDTO[] | null {
  const hit = geocodeCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    geocodeCache.delete(key);
    return null;
  }
  return hit.results;
}

function setCached(key: string, results: GeocodeResultDTO[]) {
  if (geocodeCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = geocodeCache.keys().next().value;
    if (oldestKey) geocodeCache.delete(oldestKey);
  }
  geocodeCache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, results });
}

interface GoongGeocodeResponse {
  results?: Array<{
    place_id?: string;
    formatted_address?: string;
    name?: string;
    geometry?: {
      location?: { lat?: number; lng?: number };
    };
  }>;
}

interface NominatimItem {
  place_id?: number | string;
  display_name?: string;
  name?: string;
  lat?: string;
  lon?: string;
  address?: {
    house_number?: string;
    road?: string;
    suburb?: string;
    quarter?: string;
    city_district?: string;
    city?: string;
    town?: string;
    state?: string;
  };
}

interface PhotonResponse {
  features?: Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: {
      osm_id?: number | string;
      name?: string;
      housenumber?: string;
      street?: string;
      district?: string;
      city?: string;
      state?: string;
      countrycode?: string;
    };
  }>;
}

function cleanShortLabel(primary: string, fallback: string): string {
  const s = (primary || "").trim();
  if (s) return s;
  const firstPart = (fallback || "").split(",")[0]?.trim();
  return firstPart || fallback || "Địa điểm đã chọn";
}

function dedupeResults(items: GeocodeResultDTO[]): GeocodeResultDTO[] {
  const seen = new Set<string>();
  const out: GeocodeResultDTO[] = [];
  for (const item of items) {
    const key = `${item.lat.toFixed(4)},${item.lng.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= 5) break;
  }
  return out;
}

async function queryGoong(query: string, apiKey: string): Promise<GeocodeResultDTO[]> {
  const url = `https://rsapi.goong.io/geocode?address=${encodeURIComponent(query)}&api_key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return [];
  const data = (await res.json()) as GoongGeocodeResponse;
  const raw = data.results || [];
  const mapped: GeocodeResultDTO[] = [];
  for (let i = 0; i < raw.length; i++) {
    const r = raw[i];
    const lat = r.geometry?.location?.lat;
    const lng = r.geometry?.location?.lng;
    if (typeof lat !== "number" || typeof lng !== "number") continue;
    const fullAddress = (r.formatted_address || r.name || "").trim();
    if (!fullAddress) continue;
    mapped.push({
      id: r.place_id || `goong-${i}`,
      label: cleanShortLabel(r.name || "", fullAddress),
      fullAddress,
      lat,
      lng,
    });
  }
  return dedupeResults(mapped);
}

async function queryNominatim(query: string): Promise<GeocodeResultDTO[]> {
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "6",
    countrycodes: "vn",
    "accept-language": "vi",
    // Ưu tiên vùng TP.HCM nhưng vẫn cho phép tìm toàn Việt Nam (bounded=0)
    viewbox: "106.35,11.16,107.03,10.35",
    bounded: "0",
  });
  const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "GoCafe-StoreLocator/1.0 (+https://go-cafe.com)",
      "Accept-Language": "vi,en;q=0.8",
    },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as NominatimItem[];
  if (!Array.isArray(data)) return [];

  const mapped: GeocodeResultDTO[] = [];
  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    const lat = Number.parseFloat(item.lat || "");
    const lng = Number.parseFloat(item.lon || "");
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const addr = item.address || {};
    const streetLine = [addr.house_number, addr.road].filter(Boolean).join(" ").trim();
    const parts = [
      item.name && item.name !== addr.road ? item.name : "",
      streetLine,
      addr.quarter || addr.suburb || "",
      addr.city_district || "",
      addr.city || addr.town || addr.state || "",
    ].filter(Boolean);

    const fullAddress = parts.length > 0 ? parts.join(", ") : item.display_name || "";
    const label = cleanShortLabel(item.name || streetLine, fullAddress);
    mapped.push({
      id: String(item.place_id || `nom-${i}`),
      label,
      fullAddress,
      lat,
      lng,
    });
  }
  return dedupeResults(mapped);
}

async function queryPhoton(query: string): Promise<GeocodeResultDTO[]> {
  const params = new URLSearchParams({
    q: query,
    lat: "10.7769",
    lon: "106.7009",
    limit: "8",
  });
  const url = `https://photon.komoot.io/api/?${params.toString()}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "GoCafe-StoreLocator/1.0" },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as PhotonResponse;
  const features = data.features || [];
  const mapped: GeocodeResultDTO[] = [];

  for (let i = 0; i < features.length; i++) {
    const f = features[i];
    const coords = f.geometry?.coordinates;
    const p = f.properties || {};
    if (!coords || coords.length < 2) continue;
    if (p.countrycode && p.countrycode.toUpperCase() !== "VN") continue;
    const [lng, lat] = coords;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const streetLine = [p.housenumber, p.street].filter(Boolean).join(" ").trim();
    const parts = [
      p.name && p.name !== p.street ? p.name : "",
      streetLine,
      p.district || "",
      p.city || p.state || "",
    ].filter(Boolean);
    const fullAddress = parts.join(", ");
    if (!fullAddress) continue;

    mapped.push({
      id: String(p.osm_id || `ph-${i}`),
      label: cleanShortLabel(p.name || streetLine, fullAddress),
      fullAddress,
      lat,
      lng,
    });
  }
  return dedupeResults(mapped);
}

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") || "";
  const query = rawQuery.trim().replace(/\s+/g, " ");

  if (query.length < 2 || query.length > 160) {
    return NextResponse.json<GeocodeResponseDTO>(
      { results: [], provider: "none" },
      { status: 200 }
    );
  }

  const cacheKey = query.toLowerCase();
  const cached = getCached(cacheKey);
  if (cached) {
    return NextResponse.json<GeocodeResponseDTO>(
      { results: cached, provider: "cache" },
      { headers: { "Cache-Control": "public, max-age=300" } }
    );
  }

  // Giới hạn tần suất theo IP cho các truy vấn cache-miss nhằm bảo vệ quota Goong / Nominatim
  const rate = geocodeRateLimiter.check(getTrustedClientIp(request));
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Bạn đang tìm kiếm địa chỉ quá nhanh. Vui lòng thử lại sau ít phút." },
      {
        status: 429,
        headers: rate.retryAfterSeconds
          ? { "Retry-After": String(rate.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const goongKey = process.env.GOONG_API_KEY?.trim();

  // 1. Ưu tiên Goong Maps API nếu có key (độ chính xác cao nhất cho địa chỉ Việt Nam)
  if (goongKey) {
    try {
      const results = await queryGoong(query, goongKey);
      if (results.length > 0) {
        setCached(cacheKey, results);
        return NextResponse.json<GeocodeResponseDTO>(
          { results, provider: "goong" },
          { headers: { "Cache-Control": "public, max-age=300" } }
        );
      }
    } catch {
      // Fall through to free providers
    }
  }

  // 2. Fallback miễn phí: Nominatim (OpenStreetMap) giới hạn Việt Nam, ưu tiên TP.HCM
  try {
    const results = await queryNominatim(query);
    if (results.length > 0) {
      setCached(cacheKey, results);
      return NextResponse.json<GeocodeResponseDTO>(
        { results, provider: "nominatim" },
        { headers: { "Cache-Control": "public, max-age=300" } }
      );
    }
  } catch {
    // Fall through to Photon
  }

  // 3. Fallback miễn phí thứ 2: Photon (Komoot)
  try {
    const results = await queryPhoton(query);
    if (results.length > 0) {
      setCached(cacheKey, results);
      return NextResponse.json<GeocodeResponseDTO>(
        { results, provider: "photon" },
        { headers: { "Cache-Control": "public, max-age=300" } }
      );
    }
  } catch {
    // Return empty safely
  }

  return NextResponse.json<GeocodeResponseDTO>({ results: [], provider: "none" });
}
