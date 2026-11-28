import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { Swords, Users, Copy, Check } from 'lucide-react';
import { db } from '@/shared/db';
import { useSessionStore } from '@/stores/useSessionStore';
import { formatShareDecisionText } from '@/shared/utils/pocketShare';
import { useBattleRoom } from '@/shared/sync/useBattleRoom';
import type { Store } from '@/shared/types';

export const BattlePage: React.FC = () => {
  const navigate = useNavigate();
  const { setDecidedStore } = useSessionStore();
  const stores = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).limit(40).toArray(), []) ?? [];
  const { roomCode, createLocalOrRealtimeRoom } = useBattleRoom();

  const [roundStores, setRoundStores] = useState<Store[]>([]);
  const [nextRound, setNextRound] = useState<Store[]>([]);
  const [pairIdx, setPairIdx] = useState(0);
  const [champion, setChampion] = useState<Store | null>(null);
  const [copied, setCopied] = useState(false);

  const initialEight = useMemo(() => [...stores].sort(() => Math.random() - 0.5).slice(0, 8), [stores]);

  const startTournament = () => {
    setRoundStores(initialEight);
    setNextRound([]);
    setPairIdx(0);
    setChampion(null);
  };

  const activePool = roundStores.length > 0 ? roundStores : initialEight;
  const left = activePool[pairIdx * 2];
  const right = activePool[pairIdx * 2 + 1];

  const handlePick = (winner: Store) => {
    const updatedNext = [...nextRound, winner];
    if ((pairIdx + 1) * 2 >= activePool.length) {
      if (updatedNext.length === 1) {
        setChampion(updatedNext[0]);
      } else {
        setRoundStores(updatedNext);
        setNextRound([]);
        setPairIdx(0);
      }
    } else {
      setNextRound(updatedNext);
      setPairIdx(pairIdx + 1);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-base font-black">
          <Swords size={18} style={{ color: 'var(--brand-primary)' }} />
          <span>雙人 / 多人共決擂台</span>
        </div>
        <button
          type="button"
          onClick={() => createLocalOrRealtimeRoom(activePool)}
          className="surface-card flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-sky-400"
        >
          <Users size={13} />
          <span>{roomCode ? `房號 #${roomCode}` : '開連線房'}</span>
        </button>
      </div>

      {champion ? (
        <div className="surface-card space-y-3 rounded-3xl p-6 text-center">
          <div className="text-4xl">🏆</div>
          <div className="text-xs font-bold text-amber-400">最終共決霸主</div>
          <div className="text-xl font-black">{champion.name}</div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(formatShareDecisionText(champion, '美食共決擂台冠軍')).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="surface-card flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? '已複製' : '複製召集令'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDecidedStore(champion);
                navigate('/eat');
              }}
              className="brand-btn rounded-xl py-2.5 text-xs font-extrabold"
            >
              👍 就吃冠軍！
            </button>
          </div>
          <button type="button" onClick={startTournament} className="text-xs underline" style={{ color: 'var(--text-sub)' }}>
            再來一局 8 強賽
          </button>
        </div>
      ) : left && right ? (
        <div className="space-y-3">
          <div className="text-center text-xs font-bold" style={{ color: 'var(--text-sub)' }}>
            {activePool.length} 強賽 · 第 {pairIdx + 1} / {Math.floor(activePool.length / 2)} 場（二選一！）
          </div>
          <div className="grid grid-cols-1 gap-3">
            {[left, right].map((candidate, i) => (
              <button
                key={candidate.id}
                type="button"
                onClick={() => handlePick(candidate)}
                className="surface-card space-y-1.5 rounded-2xl p-5 text-left transition active:scale-[0.98]"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full px-2.5 py-0.5 text-[10px] font-black text-white" style={{ backgroundColor: i === 0 ? '#f97316' : '#ec4899' }}>
                    {i === 0 ? '紅方選手' : '藍方選手'}
                  </span>
                  <span className="text-xs font-bold text-amber-400">⭐ {candidate.rating.toFixed(1)}</span>
                </div>
                <div className="text-lg font-black">{candidate.name}</div>
                <div className="text-xs" style={{ color: 'var(--text-sub)' }}>
                  {candidate.cuisineTypes.join(' · ')} · {candidate.address}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="surface-card rounded-2xl p-6 text-center text-xs" style={{ color: 'var(--text-sub)' }}>
          請先在「吃啥推薦」載入周邊店家即可開啟 8 強共決擂台！
        </div>
      )}
    </div>
  );
};

export default BattlePage;
