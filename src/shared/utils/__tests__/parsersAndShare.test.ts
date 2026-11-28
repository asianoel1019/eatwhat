import { describe, it, expect } from 'vitest';
import { parseMessyMenuText } from '../menuParser';
import { generatePocketShareCode, parsePocketShareCode } from '../pocketShare';
import { parseMoodPromptLocally } from '@/shared/services/aiService';
import type { Store } from '@/shared/types';

describe('menuParser, pocketShare & aiService', () => {
  it('parses messy menu text, categorizes dishes and infers priceLevel', () => {
    const { items, inferredPriceLevel } = parseMessyMenuText('招牌牛肉麵 $180、燙青菜 40元\n珍珠奶茶 NT$60');
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ name: '招牌牛肉麵', price: 180, category: '主食' });
    expect(items[2]).toMatchObject({ name: '珍珠奶茶', price: 60, category: '飲品與甜點' });
    expect(inferredPriceLevel).toBe(1);
  });

  it('roundtrips EATWHAT_PACK share code without losing store metadata', () => {
    const stores: Store[] = [
      {
        id: 'gm-abc123',
        name: '私房拉麵店',
        latitude: 25.01,
        longitude: 121.46,
        address: '板橋區文化路1段',
        source: 'manual',
        rating: 4.8,
        priceLevel: 2,
        mealTimes: ['dinner'],
        cuisineTypes: ['日式拉麵'],
        menuItems: [{ id: 'm1', name: '雞白湯拉麵', price: 240 }],
        isFavorite: true,
        isBlacklisted: false,
        userNote: '湯頭超濃必加溏心蛋',
        createdAt: 1,
        updatedAt: 1,
      },
    ];

    const code = generatePocketShareCode(stores, '板橋拉麵清單');
    expect(code.startsWith('EATWHAT_PACK:')).toBe(true);

    const parsed = parsePocketShareCode(code);
    expect(parsed.packName).toBe('板橋拉麵清單');
    expect(parsed.stores).toHaveLength(1);
    expect(parsed.stores[0].name).toBe('私房拉麵店');
    expect(parsed.stores[0].userNote).toBe('湯頭超濃必加溏心蛋');
  });

  it('parses natural language mood prompt locally into structured filter', () => {
    const filter = parseMoodPromptLocally('外面下雨不想走遠，便宜一點想喝熱湯，不要拉麵');
    expect(filter.maxDistanceMeters).toBe(400);
    expect(filter.priceLevelMax).toBe(1);
    expect(filter.preferredTags).toContain('熱湯');
    expect(filter.avoidCuisines).toContain('拉麵');
  });
});
