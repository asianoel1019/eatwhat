/**
 * 吃啥 2.0 跨手機即時共決房間核心狀態機 (純邏輯模組，供 room-server.mjs 與 Vitest 共用)
 */

const ANIMAL_AVATARS = ['🦊', '🐻', '🐼', '🐸', '🐯', '🐰', '🐨', '🦁', '🐹', '🐙', '🦄', '🐧'];
const ROOM_TTL_MS = 2 * 60 * 60 * 1000; // 2 小時自動過期清理
const MAX_PLAYERS_PER_ROOM = 15;

export class RoomManager {
  constructor() {
    /** @type {Map<string, any>} */
    this.rooms = new Map();
  }

  generateRoomCode() {
    for (let i = 0; i < 30; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      if (!this.rooms.has(code)) return code;
    }
    return String(Date.now()).slice(-4);
  }

  pickAvatar(existingCount) {
    return ANIMAL_AVATARS[existingCount % ANIMAL_AVATARS.length];
  }

  pruneExpired(now = Date.now()) {
    let pruned = 0;
    for (const [code, room] of this.rooms.entries()) {
      if (now - room.updatedAt > ROOM_TTL_MS) {
        this.rooms.delete(code);
        pruned++;
      }
    }
    return pruned;
  }

  createRoom({ hostId, hostName, candidates }) {
    this.pruneExpired();
    if (!Array.isArray(candidates) || candidates.length < 2) {
      throw new Error('候選餐廳至少需要 2 間');
    }

    const code = this.generateRoomCode();
    const cleanHostName = String(hostName || '揪團房主').trim().slice(0, 14) || '揪團房主';
    const trimmedCandidates = candidates.slice(0, 8).map((s) => ({
      id: String(s.id),
      name: String(s.name || '').slice(0, 32),
      address: String(s.address || '').slice(0, 60),
      rating: Number(s.rating || 4.2),
      priceLevel: Number(s.priceLevel || 2),
      cuisineTypes: Array.isArray(s.cuisineTypes) ? s.cuisineTypes.slice(0, 2) : ['在地美食'],
      distanceMeters: typeof s.distanceMeters === 'number' ? s.distanceMeters : undefined,
      latitude: Number(s.latitude || 25.01),
      longitude: Number(s.longitude || 121.46),
    }));

    const now = Date.now();
    const room = {
      roomCode: code,
      hostId: String(hostId),
      status: 'waiting', // 'waiting' | 'voting' | 'revealed'
      candidates: trimmedCandidates,
      players: [
        {
          id: String(hostId),
          name: cleanHostName,
          avatar: '👑',
          isHost: true,
          joinedAt: now,
        },
      ],
      /** @type {Record<string, Record<string, 'love' | 'ok' | 'veto'>>} */
      votesByPlayer: {},
      createdAt: now,
      updatedAt: now,
    };

    this.rooms.set(code, room);
    return this.serializeRoom(room);
  }

  joinRoom(code, { playerId, playerName }) {
    const room = this.rooms.get(String(code));
    if (!room) throw new Error('找不到該房間或房間已過期（超過 2 小時）');

    const pid = String(playerId);
    const cleanName = String(playerName || '神秘吃貨').trim().slice(0, 14) || '神秘吃貨';
    const existing = room.players.find((p) => p.id === pid);

    if (existing) {
      existing.name = cleanName;
    } else {
      if (room.players.length >= MAX_PLAYERS_PER_ROOM) {
        throw new Error(`房間人數已達上限 (${MAX_PLAYERS_PER_ROOM} 人)`);
      }
      room.players.push({
        id: pid,
        name: cleanName,
        avatar: this.pickAvatar(room.players.length),
        isHost: false,
        joinedAt: Date.now(),
      });
    }

    room.updatedAt = Date.now();
    return this.serializeRoom(room);
  }

  startVoting(code, { requesterId }) {
    const room = this.rooms.get(String(code));
    if (!room) throw new Error('房間不存在');
    if (room.hostId !== String(requesterId)) throw new Error('只有房主可以開始投票');

    room.status = 'voting';
    room.votesByPlayer = {};
    room.updatedAt = Date.now();
    return this.serializeRoom(room);
  }

  submitVote(code, { playerId, votes }) {
    const room = this.rooms.get(String(code));
    if (!room) throw new Error('房間不存在');
    if (room.status === 'revealed') return this.serializeRoom(room);

    const pid = String(playerId);
    if (!room.players.some((p) => p.id === pid)) {
      this.joinRoom(code, { playerId: pid, playerName: '吃貨夥伴' });
    }

    const cleanVotes = {};
    for (const c of room.candidates) {
      const v = votes?.[c.id];
      if (v === 'love' || v === 'ok' || v === 'veto') {
        cleanVotes[c.id] = v;
      }
    }

    room.votesByPlayer[pid] = cleanVotes;
    room.updatedAt = Date.now();

    // 若全員皆已交卷且人數 >= 2，自動提前開獎！
    const votedCount = Object.keys(room.votesByPlayer).length;
    if (room.players.length >= 2 && votedCount >= room.players.length) {
      room.status = 'revealed';
    }

    return this.serializeRoom(room);
  }

  revealNow(code, { requesterId }) {
    const room = this.rooms.get(String(code));
    if (!room) throw new Error('房間不存在');
    if (room.hostId !== String(requesterId)) throw new Error('只有房主可以提前結算');

    room.status = 'revealed';
    room.updatedAt = Date.now();
    return this.serializeRoom(room);
  }

  getRoom(code) {
    const room = this.rooms.get(String(code));
    if (!room) return null;
    return this.serializeRoom(room);
  }

  computeRanking(room) {
    const voteMaps = Object.values(room.votesByPlayer);
    const ranked = room.candidates.map((store) => {
      let loveCount = 0;
      let okCount = 0;
      let vetoCount = 0;
      for (const vm of voteMaps) {
        const c = vm[store.id];
        if (c === 'love') loveCount++;
        else if (c === 'ok') okCount++;
        else if (c === 'veto') vetoCount++;
      }
      const score = loveCount * 2 + okCount - vetoCount * 10;
      return { store, score, loveCount, okCount, vetoCount };
    });

    return ranked.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.loveCount !== a.loveCount) return b.loveCount - a.loveCount;
      return b.store.rating - a.store.rating;
    });
  }

  /**
   * 轉為安全公開狀態：開獎前絕不洩漏每個人投了什麼，只顯示 hasVoted: boolean！
   */
  serializeRoom(room) {
    return {
      roomCode: room.roomCode,
      hostId: room.hostId,
      status: room.status,
      candidates: room.candidates,
      players: room.players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isHost: p.isHost,
        hasVoted: Boolean(room.votesByPlayer[p.id]),
      })),
      votedCount: Object.keys(room.votesByPlayer).length,
      ranking: room.status === 'revealed' ? this.computeRanking(room) : null,
      updatedAt: room.updatedAt,
    };
  }
}
