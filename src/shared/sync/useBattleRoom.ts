import { useState, useCallback } from 'react';
import type { Store } from '@/shared/types';

/**
 * Phase 3 多人即時共決房間 Hook (支援 Supabase Realtime 擴充與單機短碼預備)
 */
export function useBattleRoom() {
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [membersCount, setMembersCount] = useState<number>(1);

  const createLocalOrRealtimeRoom = useCallback((candidates: Store[]) => {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setRoomCode(code);
    setMembersCount(1);

    const shareUrl = `${window.location.origin}/#/play/battle?room=${code}`;
    const msg = `⚔️ 吃啥 2.0 多人共決擂台開房啦！\n房號：#${code}（共 ${candidates.length} 間候選）\n點擊加入一起盲投：${shareUrl}`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    return code;
  }, []);

  return {
    roomCode,
    membersCount,
    createLocalOrRealtimeRoom,
  };
}
