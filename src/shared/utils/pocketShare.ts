import type { Store } from '@/shared/types';

export interface PocketPackPayload {
  v: 2;
  packName: string;
  exportedAt: number;
  stores: Partial<Store>[];
}

const PACK_PREFIX = 'EATWHAT_PACK:';

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function fromBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * 打包私房愛店為 LINE 可直接傳送的分享口令 EATWHAT_PACK:...
 */
export function generatePocketShareCode(stores: Store[], packName = '我的私房美食懶人包'): string {
  const compactStores = stores.slice(0, 60).map((s) => ({
    id: s.id,
    name: s.name,
    latitude: s.latitude,
    longitude: s.longitude,
    address: s.address,
    rating: s.rating,
    priceLevel: s.priceLevel,
    mealTimes: s.mealTimes,
    cuisineTypes: s.cuisineTypes,
    userNote: s.userNote,
    userPersonalRating: s.userPersonalRating,
    isFavorite: true,
    menuItems: s.menuItems.slice(0, 8),
  }));

  const payload: PocketPackPayload = {
    v: 2,
    packName,
    exportedAt: Date.now(),
    stores: compactStores,
  };
  return `${PACK_PREFIX}${toBase64Utf8(JSON.stringify(payload))}`;
}

/**
 * 解析朋友傳來的 EATWHAT_PACK:... 口令或純 JSON
 */
export function parsePocketShareCode(rawInput: string): { packName: string; stores: Store[] } {
  const trimmed = rawInput.trim();
  const idx = trimmed.indexOf(PACK_PREFIX);
  let jsonStr = trimmed;

  if (idx !== -1) {
    const b64 = trimmed.slice(idx + PACK_PREFIX.length).replace(/\s+/g, '');
    jsonStr = fromBase64Utf8(b64);
  }

  const parsed = JSON.parse(jsonStr) as PocketPackPayload;
  if (!parsed || !Array.isArray(parsed.stores)) {
    throw new Error('口令格式無效，請確認完整複製 EATWHAT_PACK:... 內容');
  }

  const now = Date.now();
  const stores: Store[] = parsed.stores
    .filter((s) => s.name && typeof s.latitude === 'number' && typeof s.longitude === 'number')
    .map((s, i) => ({
      id: s.id || `pack-${now}-${i}`,
      name: s.name!,
      latitude: s.latitude!,
      longitude: s.longitude!,
      address: s.address || '',
      source: 'manual',
      rating: s.rating ?? 4.3,
      priceLevel: s.priceLevel ?? 2,
      mealTimes: s.mealTimes && s.mealTimes.length > 0 ? s.mealTimes : ['lunch', 'dinner'],
      cuisineTypes: s.cuisineTypes && s.cuisineTypes.length > 0 ? s.cuisineTypes : ['私房推薦'],
      menuItems: s.menuItems || [],
      isFavorite: true,
      isBlacklisted: false,
      userNote: s.userNote,
      userPersonalRating: s.userPersonalRating,
      userTags: ['朋友私房分享', parsed.packName || '私房包'],
      createdAt: now,
      updatedAt: now,
    }));

  return { packName: parsed.packName || '朋友的私房名單', stores };
}

/**
 * 一鍵產生 LINE 揪團召集令文案
 */
export function formatShareDecisionText(store: Store, modeLabel = '吃啥 2.0 推薦'): string {
  const dishes = store.menuItems.length > 0 ? `\n🍜 必點：${store.menuItems.slice(0, 3).map((m) => m.name).join('、')}` : '';
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name} ${store.address}`)}`;
  return `🍽️ 【${modeLabel}】今天決定吃這家！\n📍 ${store.name} (⭐${store.rating.toFixed(1)})\n🏠 ${store.address || '周邊精選'}${dishes}\n🗺️ 導航：${mapUrl}`;
}
