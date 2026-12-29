import { NextRequest, NextResponse } from "next/server";
import { createSlidingWindowRateLimiter, getTrustedClientIp } from "@/lib/rate-limit";

const directionsRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: 30,
  windowMs: 5 * 60 * 1000, // 30 lượt / 5 phút mỗi IP
});

export interface RouteStepDTO {
  instruction: string;
  distanceMeters: number;
}

export interface DirectionsResponseDTO {
  coordinates: [number, number][];
  distanceMeters: number;
  durationSeconds: number;
  steps: RouteStepDTO[];
  profile: "driving" | "walking";
  isFallback?: boolean;
}

interface OsrmStep {
  distance?: number;
  name?: string;
  maneuver?: {
    type?: string;
    modifier?: string;
    exit?: number;
  };
}

interface OsrmResponse {
  code?: string;
  routes?: Array<{
    distance?: number;
    duration?: number;
    geometry?: {
      type?: string;
      coordinates?: [number, number][];
    };
    legs?: Array<{
      steps?: OsrmStep[];
    }>;
  }>;
}

function parseCoord(raw: string | null, min: number, max: number): number | null {
  if (!raw) return null;
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  return n;
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function formatVietnameseStep(step: OsrmStep): string {
  const type = step.maneuver?.type || "";
  const mod = step.maneuver?.modifier || "";
  const road = step.name?.trim();
  const onto = road ? ` vào ${road}` : "";

  if (type === "depart") {
    return road ? `Xuất phát theo đường ${road}` : "Xuất phát theo tuyến đường";
  }
  if (type === "arrive") {
    return "Đến chi nhánh Gờ Cafe";
  }
  if (type === "roundabout" || type === "rotary") {
    const exit = step.maneuver?.exit ? ` lối ra thứ ${step.maneuver.exit}` : "";
    return `Đi qua vòng xoay, chọn${exit}${onto}`;
  }
  if (type === "uturn" || mod === "uturn") {
    return `Quay đầu${onto}`;
  }

  const dirMap: Record<string, string> = {
    left: "Rẽ trái",
    "slight left": "Chếch sang trái",
    "sharp left": "Rẽ ngoặt trái",
    right: "Rẽ phải",
    "slight right": "Chếch sang phải",
    "sharp right": "Rẽ ngoặt phải",
    straight: "Đi thẳng",
  };
  const action = dirMap[mod] || "Tiếp tục đi thẳng";
  return `${action}${onto}`;
}

const VN_LAT_MIN = 8.0;
const VN_LAT_MAX = 24.0;
const VN_LNG_MIN = 102.0;
const VN_LNG_MAX = 110.5;
const MAX_ROUTE_DISTANCE_METERS = 150_000; // 150 km

function roundCoord(n: number): number {
  return Math.round(n * 10000) / 10000;
}

export async function GET(req: NextRequest) {
  const rate = directionsRateLimiter.check(getTrustedClientIp(req));
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Bạn đang tra cứu chỉ đường quá nhanh. Vui lòng thử lại sau ít phút." },
      {
        status: 429,
        headers: rate.retryAfterSeconds
          ? { "Retry-After": String(rate.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  const { searchParams } = new URL(req.url);
  const rawFromLat = parseCoord(searchParams.get("fromLat"), VN_LAT_MIN, VN_LAT_MAX);
  const rawFromLng = parseCoord(searchParams.get("fromLng"), VN_LNG_MIN, VN_LNG_MAX);
  const rawToLat = parseCoord(searchParams.get("toLat"), VN_LAT_MIN, VN_LAT_MAX);
  const rawToLng = parseCoord(searchParams.get("toLng"), VN_LNG_MIN, VN_LNG_MAX);
  const profileParam = searchParams.get("profile") === "walking" ? "walking" : "driving";

  if (rawFromLat === null || rawFromLng === null || rawToLat === null || rawToLng === null) {
    return NextResponse.json(
      { error: "Toạ độ điểm đi hoặc điểm đến nằm ngoài phạm vi hỗ trợ tại Việt Nam." },
      { status: 400 }
    );
  }

  // SEC-05: Làm tròn 4 chữ số thập phân (~11m) để tăng tỷ lệ cache hit & chặn lạm dụng khoảng cách quá lớn
  const fromLat = roundCoord(rawFromLat);
  const fromLng = roundCoord(rawFromLng);
  const toLat = roundCoord(rawToLat);
  const toLng = roundCoord(rawToLng);

  if (haversineMeters(fromLat, fromLng, toLat, toLng) > MAX_ROUTE_DISTANCE_METERS) {
    return NextResponse.json(
      { error: "Khoảng cách tìm đường vượt quá giới hạn 150 km." },
      { status: 400 }
    );
  }

  const osrmProfile = profileParam === "walking" ? "foot" : "driving";
  const osrmUrl =
    `https://router.project-osrm.org/route/v1/${osrmProfile}/` +
    `${fromLng},${fromLat};${toLng},${toLat}` +
    `?overview=full&geometries=geojson&steps=true`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(osrmUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as OsrmResponse;
      const route = data.routes?.[0];
      const rawCoords = route?.geometry?.coordinates;
      if (route && Array.isArray(rawCoords) && rawCoords.length >= 2) {
        const coordinates: [number, number][] = rawCoords.map(([lng, lat]) => [lat, lng]);
        const rawSteps = route.legs?.[0]?.steps || [];
        const steps: RouteStepDTO[] = rawSteps
          .filter((s) => (s.distance || 0) > 0 || s.maneuver?.type === "arrive")
          .slice(0, 30)
          .map((s) => ({
            instruction: formatVietnameseStep(s),
            distanceMeters: Math.round(s.distance || 0),
          }));

        // OSRM public server ước tính tốc độ xe nội đô khá nhanh; điều chỉnh nhẹ sát thực tế TP.HCM (~24 km/h xe máy/ô tô, ~4.5 km/h đi bộ)
        const distanceMeters = Math.round(route.distance || 0);
        const speedMps = profileParam === "walking" ? 1.25 : 6.7;
        const realisticDuration = Math.max(
          Math.round(route.duration || 0),
          Math.round(distanceMeters / speedMps)
        );

        const payload: DirectionsResponseDTO = {
          coordinates,
          distanceMeters,
          durationSeconds: realisticDuration,
          steps,
          profile: profileParam,
        };

        return NextResponse.json(payload, {
          headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" },
        });
      }
    }
  } catch {
    // Fallback an toàn bên dưới nếu OSRM công cộng tạm chậm
  }

  const straightMeters = Math.round(haversineMeters(fromLat, fromLng, toLat, toLng));
  const estRoadMeters = Math.round(straightMeters * 1.25);
  const speedMps = profileParam === "walking" ? 1.25 : 6.7;

  const fallbackPayload: DirectionsResponseDTO = {
    coordinates: [
      [fromLat, fromLng],
      [toLat, toLng],
    ],
    distanceMeters: estRoadMeters,
    durationSeconds: Math.max(60, Math.round(estRoadMeters / speedMps)),
    steps: [
      {
        instruction:
          "Đang hiển thị đường nối ước tính. Bấm 'Mở Google Maps' để dẫn đường chi tiết.",
        distanceMeters: estRoadMeters,
      },
    ],
    profile: profileParam,
    isFallback: true,
  };

  return NextResponse.json(fallbackPayload);
}
