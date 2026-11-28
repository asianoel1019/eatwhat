import type { MealTime, Store, WeatherContext } from '@/shared/types';
import { calculateDistanceMeters } from '@/shared/services/geoService';

export interface OpenStatus {
  isOpen: boolean;
  label: string;
  tone: 'open' | 'closed' | 'unknown';
}

export interface QueueRiskStatus {
  isPeakRisk: boolean;
  label: string;
  level: 'high' | 'medium' | 'none';
}

export interface AiMoodFilter {
  maxDistanceMeters?: number;
  priceLevelMax?: number;
  preferredCuisines?: string[];
  avoidCuisines?: string[];
  preferredTags?: string[];
  aiComment?: string;
}

export interface PickOptions {
  mealTime: MealTime | 'all';
  cuisine: string;
  onlyOpenNow: boolean;
  isLateNightRadar: boolean;
  maxDistanceMeters: number;
  recentPickedIds?: string[];
  recentEatenCuisines?: string[];
  weather?: WeatherContext | null;
  aiFilter?: AiMoodFilter | null;
}

export interface PickResult {
  recommendations: Store[];
  antiFatigueHint?: string;
  weatherHint?: string;
}

const LATE_NIGHT_KEYWORDS = ['居酒屋', '熱炒', '串燒', '拉麵', '宵夜', '滷味', '鹹酥雞', '永和豆漿', '燒烤', '酒吧', '火鍋'];
const WARM_SOUP_KEYWORDS = ['火鍋', '鍋物', '拉麵', '牛肉麵', '湯', '粥', '麵食', '薑母鴨', '羊肉爐', '麻辣'];
const COOL_FOOD_KEYWORDS = ['冰', '冷麵', '壽司', '沙拉', '輕食', '咖啡', '甜品', '飲料', '早午餐'];

export function isStoreOpenNow(store: Store, date = new Date()): OpenStatus {
  const hour = date.getHours();
  if (store.mealTimes.includes('late_night') && (hour >= 20 || hour < 4)) {
    return { isOpen: true, label: '🟢 營業中', tone: 'open' };
  }
  if (store.mealTimes.includes('breakfast') && hour >= 5 && hour < 11) {
    return { isOpen: true, label: '🟢 營業中', tone: 'open' };
  }
  if (store.mealTimes.includes('lunch') && hour >= 11 && hour < 15) {
    return { isOpen: true, label: '🟢 營業中', tone: 'open' };
  }
  if (store.mealTimes.includes('teatime') && hour >= 14 && hour < 18) {
    return { isOpen: true, label: '🟢 營業中', tone: 'open' };
  }
  if (store.mealTimes.includes('dinner') && hour >= 17 && hour < 22) {
    return { isOpen: true, label: '🟢 營業中', tone: 'open' };
  }
  return { isOpen: false, label: '⚪ 非主力餐期', tone: 'unknown' };
}

/**
 * 尖峰排隊預警模型：依時段 + 高評分/高評論數判別排隊風險
 */
export function getQueueRiskStatus(store: Store, date = new Date()): QueueRiskStatus {
  const h = date.getHours();
  const m = date.getMinutes();
  const timeVal = h + m / 60;
  const isLunchPeak = timeVal >= 11.75 && timeVal <= 13.25;
  const isDinnerPeak = timeVal >= 18.0 && timeVal <= 20.0;
  const isPeakWindow = isLunchPeak || isDinnerPeak;

  if (!isPeakWindow) {
    return { isPeakRisk: false, label: '', level: 'none' };
  }

  const rc = store.ratingCount || 0;
  if (rc >= 1500 || (store.rating >= 4.5 && rc >= 600)) {
    return { isPeakRisk: true, label: '🔥 尖峰排隊預警', level: 'high' };
  }
  if (rc >= 500 || store.rating >= 4.4) {
    return { isPeakRisk: true, label: '⚡ 用餐尖峰', level: 'medium' };
  }
  return { isPeakRisk: false, label: '', level: 'none' };
}

/**
 * 現場客滿/公休：200m~350m 內秒速救援 3 間隔壁備案
 */
export function pickPlanBNearbyStores(
  failedStore: Store,
  allStores: Store[],
  mealTime: MealTime | 'all'
): Store[] {
  const candidates = allStores
    .filter((s) => s.id !== failedStore.id && !s.isBlacklisted)
    .map((s) => ({
      store: s,
      distFromFailed: calculateDistanceMeters(failedStore.latitude, failedStore.longitude, s.latitude, s.longitude),
    }))
    .filter(({ distFromFailed }) => distFromFailed <= 350);

  candidates.sort((a, b) => {
    const aMeal = mealTime === 'all' || a.store.mealTimes.includes(mealTime) ? 0 : 120;
    const bMeal = mealTime === 'all' || b.store.mealTimes.includes(mealTime) ? 0 : 120;
    const aScore = a.distFromFailed + aMeal - (a.store.rating || 4) * 20;
    const bScore = b.distFromFailed + bMeal - (b.store.rating || 4) * 20;
    return aScore - bScore;
  });

  return candidates.slice(0, 3).map(({ store, distFromFailed }) => ({
    ...store,
    distanceMeters: distFromFailed,
  }));
}

function scoreStore(store: Store, options: PickOptions): number {
  let score = (store.rating || 4.0) * 18 + Math.log10((store.ratingCount || 10) + 10) * 8;

  // 距離加分
  const dist = store.distanceMeters ?? 500;
  score += Math.max(0, 30 - dist / 40);

  // 收藏加分 / 近期已抽過降權
  if (store.isFavorite) score += 14;
  if (options.recentPickedIds?.includes(store.id)) score -= 28;

  // 跨日味蕾抗疲勞記憶：前幾天吃過的菜系適度降權，鼓勵換口味
  if (options.recentEatenCuisines && options.recentEatenCuisines.length > 0) {
    const overlap = store.cuisineTypes.some((c) => options.recentEatenCuisines!.includes(c));
    if (overlap) score -= 22;
  }

  // 深夜食堂雷達
  const textBlob = `${store.name} ${store.cuisineTypes.join(' ')} ${(store.userTags || []).join(' ')}`;
  if (options.isLateNightRadar) {
    if (store.mealTimes.includes('late_night') || LATE_NIGHT_KEYWORDS.some((k) => textBlob.includes(k))) {
      score += 32;
    }
  }

  // 天氣感知權重 (Open-Meteo)
  if (options.weather) {
    if (options.weather.isRainy) {
      if (dist <= 350) score += 22;
      if (WARM_SOUP_KEYWORDS.some((k) => textBlob.includes(k))) score += 16;
      if (textBlob.includes('夜市') || textBlob.includes('攤')) score -= 18;
    } else if (options.weather.isHot) {
      if (COOL_FOOD_KEYWORDS.some((k) => textBlob.includes(k))) score += 16;
    } else if (options.weather.isCold) {
      if (WARM_SOUP_KEYWORDS.some((k) => textBlob.includes(k))) score += 20;
    }
  }

  // AI 情境篩選加權
  if (options.aiFilter) {
    const af = options.aiFilter;
    if (af.priceLevelMax && (store.priceLevel || 2) <= af.priceLevelMax) score += 15;
    if (af.preferredCuisines?.some((c) => textBlob.includes(c))) score += 25;
    if (af.preferredTags?.some((t) => textBlob.includes(t))) score += 18;
    if (af.avoidCuisines?.some((c) => textBlob.includes(c))) score -= 45;
  }

  // 加入隨機抖動讓每次「換一批」有新鮮感
  score += Math.random() * 26;
  return score;
}

export function pickThreeStores(stores: Store[], options: PickOptions): PickResult {
  const effectiveMaxDist = options.aiFilter?.maxDistanceMeters
    ? Math.min(options.maxDistanceMeters, options.aiFilter.maxDistanceMeters)
    : options.maxDistanceMeters;

  let pool = stores.filter((s) => !s.isBlacklisted);

  const withinDist = pool.filter((s) => s.distanceMeters === undefined || s.distanceMeters <= effectiveMaxDist);
  if (withinDist.length >= 3) pool = withinDist;

  if (options.cuisine !== 'all') {
    const byCuisine = pool.filter((s) => s.cuisineTypes.includes(options.cuisine));
    if (byCuisine.length > 0) pool = byCuisine;
  }

  if (options.mealTime !== 'all') {
    const byMeal = pool.filter((s) => s.mealTimes.includes(options.mealTime as MealTime));
    if (byMeal.length >= 3) pool = byMeal;
  }

  if (options.onlyOpenNow) {
    const byOpen = pool.filter((s) => isStoreOpenNow(s).isOpen);
    if (byOpen.length > 0) pool = byOpen;
  }

  const scored = pool
    .map((store) => ({ store, score: scoreStore(store, options) }))
    .sort((a, b) => b.score - a.score);

  const selected: Store[] = [];
  const usedCuisines = new Set<string>();

  // 優先挑選不同主菜系，讓 3 間推薦更有變化
  for (const item of scored) {
    if (selected.length >= 3) break;
    const primary = item.store.cuisineTypes[0] || '';
    if (!usedCuisines.has(primary) || scored.length <= 6) {
      selected.push(item.store);
      if (primary) usedCuisines.add(primary);
    }
  }
  for (const item of scored) {
    if (selected.length >= 3) break;
    if (!selected.some((s) => s.id === item.store.id)) {
      selected.push(item.store);
    }
  }

  const antiFatigueHint =
    options.recentEatenCuisines && options.recentEatenCuisines.length > 0
      ? `已自動避開近期常吃：${options.recentEatenCuisines.slice(0, 2).join('、')}`
      : undefined;

  const weatherHint = options.weather?.isRainy
    ? '雨天模式：優先推薦近距離暖胃美食'
    : options.weather?.isHot
      ? '高溫模式：優先推薦冰品與清爽內用'
      : options.weather?.isCold
        ? '天冷模式：優先推薦熱湯鍋物'
        : undefined;

  return { recommendations: selected, antiFatigueHint, weatherHint };
}

/**
 * 單張卡片左滑換掉：只替換指定 index 的 1 間店，保留另外 2 間
 */
export function pickSingleReplacement(
  currentList: Store[],
  replaceIndex: number,
  allStores: Store[],
  options: PickOptions
): Store[] {
  const excludeIds = new Set([...currentList.map((s) => s.id), ...(options.recentPickedIds || [])]);
  const res = pickThreeStores(
    allStores.filter((s) => !excludeIds.has(s.id)),
    options
  );
  const replacement = res.recommendations[0];
  if (!replacement) return currentList;
  return currentList.map((s, idx) => (idx === replaceIndex ? replacement : s));
}
