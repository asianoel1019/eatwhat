import { describe, it, expect } from 'vitest';
import {
  pickThreeStores,
  pickPlanBNearbyStores,
  pickSingleReplacement,
  getQueueRiskStatus,
} from '../recommendationEngine';
import type { Store } from '@/shared/types';

function makeStore(overrides: Partial<Store> & { id: string; name: string }): Store {
  return {
    latitude: 25.0085,
    longitude: 121.4595,
    address: '測試路1號',
    source: 'google',
    rating: 4.5,
    ratingCount: 300,
    priceLevel: 2,
    mealTimes: ['lunch', 'dinner'],
    cuisineTypes: ['台式小吃'],
    menuItems: [],
    isFavorite: false,
    isBlacklisted: false,
    distanceMeters: 200,
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

describe('recommendationEngine', () => {
  const samplePool: Store[] = [
    makeStore({ id: 's1', name: '一號拉麵', cuisineTypes: ['日式拉麵'], distanceMeters: 120 }),
    makeStore({ id: 's2', name: '二號火鍋', cuisineTypes: ['火鍋'], distanceMeters: 200 }),
    makeStore({ id: 's3', name: '三號便當', cuisineTypes: ['台式便當'], distanceMeters: 250 }),
    makeStore({ id: 's4', name: '四號咖啡', cuisineTypes: ['咖啡甜點'], distanceMeters: 300 }),
    makeStore({ id: 's5', name: '黑名單雷店', isBlacklisted: true, distanceMeters: 50 }),
  ];

  it('picks 3 non-blacklisted stores and returns anti-fatigue hint', () => {
    const res = pickThreeStores(samplePool, {
      mealTime: 'lunch',
      cuisine: 'all',
      onlyOpenNow: false,
      isLateNightRadar: false,
      maxDistanceMeters: 800,
      recentEatenCuisines: ['日式拉麵'],
    });
    expect(res.recommendations).toHaveLength(3);
    expect(res.recommendations.some((s) => s.isBlacklisted)).toBe(false);
    expect(res.antiFatigueHint).toContain('日式拉麵');
  });

  it('replaces only the swiped card index while keeping other 2', () => {
    const current = samplePool.slice(0, 3);
    const updated = pickSingleReplacement(current, 1, samplePool, {
      mealTime: 'all',
      cuisine: 'all',
      onlyOpenNow: false,
      isLateNightRadar: false,
      maxDistanceMeters: 1000,
    });
    expect(updated[0].id).toBe('s1');
    expect(updated[2].id).toBe('s3');
    expect(updated[1].id).toBe('s4');
  });

  it('finds nearby Plan B stores within 350m excluding failed store', () => {
    const failed = samplePool[0];
    const rescues = pickPlanBNearbyStores(failed, samplePool, 'lunch');
    expect(rescues.length).toBeGreaterThan(0);
    expect(rescues.some((s) => s.id === failed.id)).toBe(false);
    expect(rescues.some((s) => s.isBlacklisted)).toBe(false);
  });

  it('flags high queue risk during lunch peak for high-review stores', () => {
    const hotStore = makeStore({ id: 'hot', name: '排隊名店', rating: 4.6, ratingCount: 2500 });
    const lunchPeak = new Date('2026-11-28T12:15:00');
    const risk = getQueueRiskStatus(hotStore, lunchPeak);
    expect(risk.isPeakRisk).toBe(true);
    expect(risk.level).toBe('high');
  });
});
