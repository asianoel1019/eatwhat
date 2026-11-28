const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

/**
 * Haversine 球面距離計算 (公尺)
 */
export function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/**
 * A ➔ B 下班順路走廊：計算店家 P 偏離 A-B 連線的額外繞道距離 (公尺)
 */
export function calculateCorridorDetourMeters(
  latA: number,
  lonA: number,
  latB: number,
  lonB: number,
  latP: number,
  lonP: number
): { detourMeters: number; progressPct: number } {
  const avgLatRad = (((latA + latB) / 2) * Math.PI) / 180;
  const mPerDegLat = 111132;
  const mPerDegLon = 111320 * Math.cos(avgLatRad);

  const ax = 0, ay = 0;
  const bx = (lonB - lonA) * mPerDegLon;
  const by = (latB - latA) * mPerDegLat;
  const px = (lonP - lonA) * mPerDegLon;
  const py = (latP - latA) * mPerDegLat;

  const abLenSq = bx * bx + by * by;
  if (abLenSq < 1) {
    return { detourMeters: Math.round(Math.hypot(px - ax, py - ay)), progressPct: 0 };
  }

  const t = Math.max(0, Math.min(1, (px * bx + py * by) / abLenSq));
  const projX = t * bx;
  const projY = t * by;
  const detourMeters = Math.round(Math.hypot(px - projX, py - projY));
  return { detourMeters, progressPct: Math.round(t * 100) };
}

/**
 * Geohash Precision 6 編碼 (約 1.2km x 0.6km)
 */
export function encodeGeohash(lat: number, lon: number, precision = 6): string {
  let idx = 0;
  let bit = 0;
  let evenBit = true;
  let geohash = '';
  let latMin = -90, latMax = 90;
  let lonMin = -180, lonMax = 180;

  while (geohash.length < precision) {
    if (evenBit) {
      const lonMid = (lonMin + lonMax) / 2;
      if (lon >= lonMid) {
        idx = idx * 2 + 1;
        lonMin = lonMid;
      } else {
        idx = idx * 2;
        lonMax = lonMid;
      }
    } else {
      const latMid = (latMin + latMax) / 2;
      if (lat >= latMid) {
        idx = idx * 2 + 1;
        latMin = latMid;
      } else {
        idx = idx * 2;
        latMax = latMid;
      }
    }
    evenBit = !evenBit;
    if (++bit === 5) {
      geohash += BASE32.charAt(idx);
      bit = 0;
      idx = 0;
    }
  }
  return geohash;
}

/**
 * 計算座標周圍 9 宮格 (中心 + 8 方位) 的 Geohash Precision 6 清單
 * 精準覆蓋周邊約 1.8km ~ 3.0km 範圍，完全不漏單！
 */
export function getGeohashNineGrid(lat: number, lon: number): string[] {
  // Precision 6 單格約 0.0055° lat x 0.011° lon
  const dLat = 0.0055;
  const dLon = 0.011;
  const set = new Set<string>();
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      set.add(encodeGeohash(lat + i * dLat, lon + j * dLon, 6));
    }
  }
  return Array.from(set);
}

export function openGoogleMapsNavigation(store: { name: string; latitude?: number; longitude?: number; address?: string }) {
  const query = encodeURIComponent(`${store.name} ${store.address || ''}`.trim());
  const center =
    typeof store.latitude === 'number' && typeof store.longitude === 'number'
      ? `&center=${store.latitude},${store.longitude}`
      : '';
  const url = `https://www.google.com/maps/search/?api=1&query=${query}${center}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
