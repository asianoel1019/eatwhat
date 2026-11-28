import type { MealTime, MenuItem, Store } from '@/shared/types';
import { calculateDistanceMeters, getGeohashNineGrid } from './geoService';

/**
 * 吃啥 2.0 精簡瓦片結構 (由 scripts/tile-compiler.mjs 產出)
 */
interface CompactStore {
  id: string;
  n: string;
  lat: number;
  lng: number;
  a?: string;
  r?: number;
  rc?: number;
  p?: number;
  m?: MealTime[];
  c?: string[];
  u?: number;
  ph?: string;
  oh?: string[];
  mi?: MenuItem[];
  t?: string[];
}

export interface DistrictCatalogItem {
  id: string;
  n: string;
  city: string;
  d: string;
  lat: number;
  lng: number;
  r: number;
}

export interface ManifestV2 {
  v: string;
  at: string;
  totalStores: number;
  totalCells: number;
  /** gh6 -> [storeCount, hash8] */
  cells: Record<string, [number, string]>;
  districts: DistrictCatalogItem[];
}

const PUA_CLEAN_RE = /[\uE000-\uF8FF\u200B-\u200D\uFEFF]/g;

let cachedManifest: ManifestV2 | null = null;
const memoryCellCache = new Map<string, Store[]>();

/**
 * 前端最後一道防線：還原 CompactStore 並清理任何漏網私用區字元
 */
export function hydrateStore(raw: CompactStore, userLat?: number, userLng?: number): Store {
  const cleanName = (raw.n || '').replace(PUA_CLEAN_RE, '').trim();
  const cleanAddr = (raw.a || '').replace(PUA_CLEAN_RE, '').trim();
  const now = raw.u || Date.now();

  return {
    id: raw.id,
    name: cleanName,
    latitude: raw.lat,
    longitude: raw.lng,
    address: cleanAddr,
    phone: raw.ph,
    source: 'google',
    rating: raw.r ?? 4.0,
    ratingCount: raw.rc ?? 0,
    priceLevel: raw.p ?? 2,
    mealTimes: raw.m && raw.m.length > 0 ? raw.m : ['lunch', 'dinner'],
    cuisineTypes: raw.c && raw.c.length > 0 ? raw.c : ['在地美食'],
    openingHours: raw.oh ?? [],
    menuItems: raw.mi ?? [],
    menuImages: [],
    photos: [],
    isFavorite: false,
    isBlacklisted: false,
    isVisited: false,
    userTags: raw.t ?? [],
    verificationStatus: 'verified',
    distanceMeters:
      userLat !== undefined && userLng !== undefined
        ? calculateDistanceMeters(userLat, userLng, raw.lat, raw.lng)
        : undefined,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * 取得 2.0 瓦片索引 (由 Service Worker StaleWhileRevalidate 快取)
 */
export async function fetchManifestV2(): Promise<ManifestV2 | null> {
  if (cachedManifest) return cachedManifest;
  try {
    const res = await fetch('/tiles-v2/manifest.min.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data: ManifestV2 = await res.json();
    cachedManifest = data;
    return data;
  } catch (err) {
    console.warn('⚠️ 無法讀取 /tiles-v2/manifest.min.json:', err);
    return null;
  }
}

/**
 * 2.0 平行 9 宮格 Geohash 載入器
 * 使用 ?v=<hash8> 取代 ?t=Date.now()，確保 PWA 快取命中率 >95%
 */
export async function loadNearbyGeohashStores(
  latitude: number,
  longitude: number,
  maxRadiusMeters = 1500
): Promise<{ stores: Store[]; cellsLoaded: number; totalCatalogStores: number }> {
  const manifest = await fetchManifestV2();
  if (!manifest) {
    return { stores: [], cellsLoaded: 0, totalCatalogStores: 0 };
  }

  const nineGrid = getGeohashNineGrid(latitude, longitude);
  const validCells = nineGrid.filter((gh) => Boolean(manifest.cells[gh]));

  const results = await Promise.allSettled(
    validCells.map(async (gh) => {
      const [, hash8] = manifest.cells[gh];
      const cacheKey = `${gh}:${hash8}`;
      if (memoryCellCache.has(cacheKey)) {
        return memoryCellCache.get(cacheKey)!;
      }

      const res = await fetch(`/tiles-v2/gh/${gh}.json?v=${hash8}`);
      if (!res.ok) return [];
      const compactList: CompactStore[] = await res.json();
      const hydrated = compactList.map((c) => hydrateStore(c));
      memoryCellCache.set(cacheKey, hydrated);
      return hydrated;
    })
  );

  const nearby: Store[] = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    for (const s of r.value) {
      const dist = calculateDistanceMeters(latitude, longitude, s.latitude, s.longitude);
      if (dist <= maxRadiusMeters) {
        nearby.push({ ...s, distanceMeters: dist });
      }
    }
  }

  nearby.sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
  return {
    stores: nearby,
    cellsLoaded: validCells.length,
    totalCatalogStores: manifest.totalStores,
  };
}
