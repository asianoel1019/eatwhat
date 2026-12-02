import { describe, it, expect } from 'vitest';
// @ts-expect-error -- pure ESM engine shared with Node room-server.mjs
import { RoomManager } from '../../../../scripts/roomEngine.mjs';
import { computeFoodiePersona } from '@/features/footprint/foodiePersona';
import { buildLineShareUrl } from '@/shared/sync/useBattleRoom';
import type { RecommendationLog, Store } from '@/shared/types';

function makeStore(id: string, name: string, cuisines: string[]): Store {
  return {
    id,
    name,
    latitude: 25.01,
    longitude: 121.46,
    address: '板橋區文化路',
    source: 'manual',
    rating: 4.5,
    mealTimes: ['lunch', 'dinner'],
    cuisineTypes: cuisines,
    menuItems: [],
    isFavorite: false,
    isBlacklisted: false,
    createdAt: 1,
    updatedAt: 1,
  };
}

describe('Live Battle RoomManager & Foodie Persona Engine', () => {
  it('runs full live room lifecycle: create -> join -> start -> secret vote -> auto-reveal on all voted', () => {
    const mgr = new RoomManager();
    const candidates = [
      makeStore('s1', '一號拉麵', ['日式拉麵']),
      makeStore('s2', '二號麻辣鍋', ['火鍋']),
      makeStore('s3', '三號居酒屋', ['居酒屋']),
    ];

    const created = mgr.createRoom({ hostId: 'host-1', hostName: 'Noel', candidates });
    expect(created.roomCode).toHaveLength(4);
    expect(created.status).toBe('waiting');
    expect(created.players).toHaveLength(1);
    expect(created.players[0].avatar).toBe('👑');

    const joined = mgr.joinRoom(created.roomCode, { playerId: 'guest-1', playerName: '阿哲' });
    expect(joined.players).toHaveLength(2);
    expect(joined.players[1].name).toBe('阿哲');

    const started = mgr.startVoting(created.roomCode, { requesterId: 'host-1' });
    expect(started.status).toBe('voting');

    // 第 1 人投票後尚未全員交卷，不得提前洩漏 ranking
    const afterHostVote = mgr.submitVote(created.roomCode, {
      playerId: 'host-1',
      votes: { s1: 'love', s2: 'love', s3: 'ok' },
    });
    expect(afterHostVote.status).toBe('voting');
    expect(afterHostVote.votedCount).toBe(1);
    expect(afterHostVote.ranking).toBeNull();

    // 第 2 人交卷後全員完成，自動進入 revealed 並算出最大公約數冠軍 (s1 被否決，s2 奪冠)
    const afterGuestVote = mgr.submitVote(created.roomCode, {
      playerId: 'guest-1',
      votes: { s1: 'veto', s2: 'love', s3: 'ok' },
    });
    expect(afterGuestVote.status).toBe('revealed');
    expect(afterGuestVote.ranking[0].store.id).toBe('s2');
    expect(afterGuestVote.ranking[0].loveCount).toBe(2);
    expect(afterGuestVote.ranking[2].store.id).toBe('s1');
  });

  it('classifies foodie persona accurately from visited stores & logs', () => {
    const stores = [
      { ...makeStore('h1', '老四川麻辣鍋', ['麻辣火鍋']), isVisited: true },
      { ...makeStore('h2', '青花驕', ['火鍋']), isVisited: true },
    ];
    const logs: RecommendationLog[] = [
      {
        id: 'l1',
        timestamp: new Date('2026-12-02T19:00:00').getTime(),
        locationId: 'loc1',
        recommendedStoreIds: [],
        chosenCuisines: ['火鍋'],
      },
    ];

    const persona = computeFoodiePersona(stores, logs);
    expect(persona.personaTitle).toContain('鍋物');
    expect(persona.topCuisines[0].cuisine).toContain('火鍋');
  });

  it('builds valid LINE group share URL containing room code', () => {
    Object.defineProperty(globalThis, 'window', {
      value: { location: { origin: 'https://eatwhat.example.com' } },
      configurable: true,
    });
    const url = buildLineShareUrl('8842', 6);
    expect(url.startsWith('https://line.me/R/share?text=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('#8842');
    expect(decodeURIComponent(url)).toContain('room=8842');
  });
});
