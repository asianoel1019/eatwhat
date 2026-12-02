import { useState, useCallback, useEffect, useRef } from 'react';
import type { Store } from '@/shared/types';
import type { BlindVoteChoice, BlindVoteRanking } from '@/features/battle/blindVoteEngine';

export interface RoomPlayer {
  id: string;
  name: string;
  avatar: string;
  isHost: boolean;
  hasVoted: boolean;
}

export interface LiveRoomSnapshot {
  roomCode: string;
  hostId: string;
  status: 'waiting' | 'voting' | 'revealed';
  candidates: Store[];
  players: RoomPlayer[];
  votedCount: number;
  ranking: BlindVoteRanking[] | null;
  updatedAt: number;
}

const PLAYER_ID_KEY = 'eatwhat-v2-player-id';
const PLAYER_NAME_KEY = 'eatwhat-v2-player-name';

export function getOrCreatePlayerId(): string {
  try {
    const saved = localStorage.getItem(PLAYER_ID_KEY);
    if (saved) return saved;
    const next = `p-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
    localStorage.setItem(PLAYER_ID_KEY, next);
    return next;
  } catch {
    return `p-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getSavedPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name: string) {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name.trim());
  } catch {
    // ignore
  }
}

export function getRoomShareUrl(roomCode: string): string {
  return `${window.location.origin}/#/play/battle?room=${encodeURIComponent(roomCode)}`;
}

export function buildLineShareUrl(roomCode: string, candidateCount: number): string {
  const roomUrl = getRoomShareUrl(roomCode);
  const text = `🍽️ 今天吃啥？別再說隨便了！\n我挑了周邊 ${candidateCount} 間高分店，大家點進來 30 秒秘密盲投決定 👇\n👉 房號 #${roomCode}\n${roomUrl}`;
  return `https://line.me/R/share?text=${encodeURIComponent(text)}`;
}

function getApiBase(): string {
  const custom = import.meta.env.VITE_ROOM_API_URL as string | undefined;
  return custom ? custom.replace(/\/$/, '') : '';
}

export function useBattleRoom() {
  const [playerId] = useState<string>(() => getOrCreatePlayerId());
  const [playerName, setPlayerNameState] = useState<string>(() => getSavedPlayerName());
  const [room, setRoom] = useState<LiveRoomSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const esRef = useRef<EventSource | null>(null);

  const setPlayerName = useCallback((name: string) => {
    setPlayerNameState(name);
    savePlayerName(name);
  }, []);

  const connectSse = useCallback((code: string) => {
    esRef.current?.close();
    const es = new EventSource(`${getApiBase()}/api/rooms/${encodeURIComponent(code)}/events`);
    es.onmessage = (ev) => {
      try {
        const snap = JSON.parse(ev.data) as LiveRoomSnapshot;
        setRoom(snap);
      } catch {
        // ignore malformed frame
      }
    };
    esRef.current = es;
  }, []);

  const refreshRoom = useCallback(async (code: string) => {
    try {
      const res = await fetch(`${getApiBase()}/api/rooms/${encodeURIComponent(code)}`);
      if (!res.ok) return;
      const snap = (await res.json()) as LiveRoomSnapshot;
      setRoom(snap);
    } catch {
      // ignore offline
    }
  }, []);

  // 手機切去 LINE 再切回來時，自動拉取最新房間狀態防斷線
  useEffect(() => {
    if (!room?.roomCode) return;
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        refreshRoom(room.roomCode);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [room?.roomCode, refreshRoom]);

  useEffect(() => {
    return () => {
      esRef.current?.close();
    };
  }, []);

  const createRoom = useCallback(
    async (candidates: Store[], hostDisplayName?: string): Promise<LiveRoomSnapshot | null> => {
      setLoading(true);
      setError(null);
      const nameToUse = (hostDisplayName || playerName || '揪團房主').trim();
      setPlayerName(nameToUse);
      try {
        const res = await fetch(`${getApiBase()}/api/rooms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            hostId: playerId,
            hostName: nameToUse,
            candidates,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || '建立房間失敗，請確認房間服務已啟動');
        setRoom(data as LiveRoomSnapshot);
        connectSse(data.roomCode);
        return data as LiveRoomSnapshot;
      } catch (err) {
        setError(err instanceof Error ? err.message : '連線房間伺服器失敗');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [playerId, playerName, setPlayerName, connectSse]
  );

  const joinRoom = useCallback(
    async (code: string, displayName: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      const cleanCode = code.trim();
      const cleanName = displayName.trim() || '吃貨夥伴';
      setPlayerName(cleanName);
      try {
        const res = await fetch(`${getApiBase()}/api/rooms/${encodeURIComponent(cleanCode)}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ playerId, playerName: cleanName }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || '找不到該房間');
        setRoom(data as LiveRoomSnapshot);
        connectSse(cleanCode);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : '加入房間失敗');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [playerId, setPlayerName, connectSse]
  );

  const startRoomVoting = useCallback(async () => {
    if (!room) return;
    const res = await fetch(`${getApiBase()}/api/rooms/${room.roomCode}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requesterId: playerId }),
    });
    if (res.ok) setRoom((await res.json()) as LiveRoomSnapshot);
  }, [room, playerId]);

  const submitRoomVote = useCallback(
    async (votes: Record<string, BlindVoteChoice>) => {
      if (!room) return;
      const res = await fetch(`${getApiBase()}/api/rooms/${room.roomCode}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, votes }),
      });
      if (res.ok) setRoom((await res.json()) as LiveRoomSnapshot);
    },
    [room, playerId]
  );

  const revealRoomNow = useCallback(async () => {
    if (!room) return;
    const res = await fetch(`${getApiBase()}/api/rooms/${room.roomCode}/reveal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requesterId: playerId }),
    });
    if (res.ok) setRoom((await res.json()) as LiveRoomSnapshot);
  }, [room, playerId]);

  const leaveRoom = useCallback(() => {
    esRef.current?.close();
    esRef.current = null;
    setRoom(null);
    setError(null);
  }, []);

  return {
    playerId,
    playerName,
    setPlayerName,
    room,
    error,
    loading,
    isHost: Boolean(room && room.hostId === playerId),
    createRoom,
    joinRoom,
    startRoomVoting,
    submitRoomVote,
    revealRoomNow,
    leaveRoom,
  };
}
