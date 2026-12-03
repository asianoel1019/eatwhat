import { describe, it, expect } from 'vitest';
import { computeNextWheelRotation } from '@/features/wheel/WheelPage';
import { buildNearestCrawlRoute } from '@/features/crawl/CrawlPage';
import type { Store } from '@/shared/types';

function makeStore(id: string, lat: number, lng: number): Store {
  return {
    id,
    name: `Store ${id}`,
    latitude: lat,
    longitude: lng,
    address: '測試路',
    source: 'manual',
    rating: 4.5,
    mealTimes: ['lunch', 'dinner'],
    cuisineTypes: ['台式'],
    menuItems: [],
    isFavorite: false,
    isBlacklisted: false,
    createdAt: 1,
    updatedAt: 1,
  };
}

describe('Wheel angle accuracy & Crawl nearest-neighbor ordering', () => {
  it('aligns wheel pointer dead-center on chosen slice across consecutive spins', () => {
    const count = 6;
    const segAngle = 360 / count;
    let rot = 0;

    for (const chosen of [0, 3, 5, 2, 1]) {
      rot = computeNextWheelRotation(rot, chosen, count);
      const normalized = ((rot % 360) + 360) % 360;
      const expected = (360 - chosen * segAngle - segAngle / 2 + 360) % 360;
      expect(Math.abs(normalized - expected)).toBeLessThan(0.01);
    }
  });

  it('orders 4 crawl stops by nearest-neighbor walking chain without backtracking', () => {
    const stores = [
      makeStore('a', 25.000, 121.450),
      makeStore('far', 25.020, 121.450),
      makeStore('near1', 25.001, 121.450),
      makeStore('near2', 25.002, 121.450),
    ];
    const route = buildNearestCrawlRoute(stores, 0, 4);
    expect(route.map((r) => r.store.id)).toEqual(['a', 'near1', 'near2', 'far']);
    expect(route[0].distFromPrevMeters).toBe(0);
    expect(route[1].distFromPrevMeters).toBeLessThan(200);
  });
});
