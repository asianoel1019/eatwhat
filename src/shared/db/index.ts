import Dexie, { type Table } from 'dexie';
import type { Store, LocationPreset, RecommendationLog } from '@/shared/types';

/**
 * 吃啥 2.0 本地資料庫 (Local-First)
 * 刻意沿用資料庫名稱 EatWhatDB 與相容表結構，確保 1.0 舊用戶無痛升級、不遺失私房名單與拍立得照片。
 */
export class EatWhatDatabase extends Dexie {
  stores!: Table<Store, string>;
  locations!: Table<LocationPreset, string>;
  logs!: Table<RecommendationLog, string>;

  constructor() {
    super('EatWhatDB');
    this.version(1).stores({
      stores: 'id, name, source, isFavorite, isBlacklisted, isVisited, updatedAt',
      locations: 'id, name',
      logs: 'id, timestamp, locationId, selectedStoreId',
    });
  }
}

export const db = new EatWhatDatabase();

export const dbService = {
  async upsertStoresFromTiles(incomingStores: Store[]): Promise<number> {
    if (incomingStores.length === 0) return 0;
    const existingMap = new Map<string, Store>();
    const existingList = await db.stores.bulkGet(incomingStores.map(s => s.id));
    existingList.forEach(item => {
      if (item) existingMap.set(item.id, item);
    });

    const toPut: Store[] = incomingStores.map(inc => {
      const prev = existingMap.get(inc.id);
      if (!prev) return inc;
      // 永遠保護使用者的私房標記 (最愛/黑名單/踩點/筆記/照片/自建菜單)
      return {
        ...inc,
        isFavorite: prev.isFavorite,
        isBlacklisted: prev.isBlacklisted,
        isVisited: prev.isVisited,
        visitedAt: prev.visitedAt,
        userPersonalRating: prev.userPersonalRating,
        userNote: prev.userNote,
        photos: prev.photos,
        menuItems: prev.menuItems.length > 0 ? prev.menuItems : inc.menuItems,
        userTags: Array.from(new Set([...(prev.userTags || []), ...(inc.userTags || [])])),
      };
    });

    await db.stores.bulkPut(toPut);
    return toPut.length;
  },

  async toggleFavorite(id: string, current: boolean) {
    await db.stores.update(id, { isFavorite: !current, updatedAt: Date.now() });
  },

  async toggleBlacklist(id: string, current: boolean) {
    await db.stores.update(id, { isBlacklisted: !current, updatedAt: Date.now() });
  },

  async toggleVisited(id: string, current: boolean, rating?: number, note?: string) {
    await db.stores.update(id, {
      isVisited: !current,
      visitedAt: !current ? Date.now() : undefined,
      ...(rating !== undefined ? { userPersonalRating: rating } : {}),
      ...(note !== undefined ? { userNote: note } : {}),
      updatedAt: Date.now(),
    });
  },

  async saveLocation(loc: LocationPreset) {
    await db.locations.put(loc);
  },

  async deleteLocation(id: string) {
    await db.locations.delete(id);
  },

  async recordDecisionLog(store: Store, locationId: string, candidateIds: string[]) {
    const log: RecommendationLog = {
      id: `log-${Date.now()}`,
      timestamp: Date.now(),
      locationId,
      recommendedStoreIds: candidateIds,
      selectedStoreId: store.id,
      chosenStoreName: store.name,
      chosenCuisines: store.cuisineTypes,
    };
    await db.logs.put(log);
  },

  async getRecentLogs(limit = 10): Promise<RecommendationLog[]> {
    return db.logs.orderBy('timestamp').reverse().limit(limit).toArray();
  },
};
