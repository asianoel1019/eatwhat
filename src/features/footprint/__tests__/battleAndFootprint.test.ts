import { describe, it, expect } from 'vitest';
import { computeBlindVoteRanking } from '@/features/battle/blindVoteEngine';
import { computeExplorerProfile } from '@/features/footprint/footprintEngine';
import type { RecommendationLog, Store } from '@/shared/types';

function makeStore(id: string, name: string, extra?: Partial<Store>): Store {
  return {
    id,
    name,
    latitude: 25.01,
    longitude: 121.46,
    address: '板橋區測試路',
    source: 'manual',
    rating: 4.5,
    mealTimes: ['lunch', 'dinner'],
    cuisineTypes: ['台式小吃'],
    menuItems: [],
    isFavorite: false,
    isBlacklisted: false,
    createdAt: 1,
    updatedAt: 1,
    ...extra,
  };
}

describe('blindVoteEngine & footprintEngine', () => {
  it('ranks consensus winner highest and penalizes vetoed stores', () => {
    const stores = [makeStore('a', '拉麵'), makeStore('b', '火鍋'), makeStore('c', '壽司')];
    const ranking = computeBlindVoteRanking(stores, [
      { a: 'love', b: 'love', c: 'ok' },
      { a: 'veto', b: 'ok', c: 'love' },
      { a: 'love', b: 'love', c: 'ok' },
    ]);
    // b has 2 love + 1 ok = 5, c has 1 love + 2 ok = 4, a has 2 love + 1 veto = -6
    expect(ranking[0].store.id).toBe('b');
    expect(ranking[2].store.id).toBe('a');
    expect(ranking[2].vetoCount).toBe(1);
  });

  it('computes explorer level, EXP, and unlocks achievement badges', () => {
    const stores = [
      makeStore('s1', '店1', { isVisited: true, isFavorite: true, photos: ['p1', 'p2'], userNote: '好吃', cuisineTypes: ['台式'] }),
      makeStore('s2', '店2', { isVisited: true, isFavorite: true, photos: ['p3', 'p4'], userNote: '推', cuisineTypes: ['日式'] }),
      makeStore('s3', '店3', { isVisited: true, isFavorite: true, photos: ['p5'], userNote: '讚', cuisineTypes: ['泰式'] }),
    ];
    const logs: RecommendationLog[] = [
      { id: 'l1', timestamp: new Date('2026-12-01T22:30:00').getTime(), locationId: 'loc1', recommendedStoreIds: [] },
      { id: 'l2', timestamp: new Date('2026-12-01T23:10:00').getTime(), locationId: 'loc1', recommendedStoreIds: [] },
      { id: 'l3', timestamp: new Date('2026-12-02T00:15:00').getTime(), locationId: 'loc1', recommendedStoreIds: [] },
    ];
    const profile = computeExplorerProfile(stores, logs);
    expect(profile.level).toBeGreaterThanOrEqual(2);
    expect(profile.badges.find((b) => b.id === 'first_bite')?.unlocked).toBe(true);
    expect(profile.badges.find((b) => b.id === 'polaroid')?.unlocked).toBe(true);
    expect(profile.badges.find((b) => b.id === 'night_owl')?.unlocked).toBe(true);
  });
});
