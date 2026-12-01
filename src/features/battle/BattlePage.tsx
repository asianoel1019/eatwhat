import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { Swords, Users, Copy, Check, EyeOff } from 'lucide-react';
import { db } from '@/shared/db';
import { useSessionStore } from '@/stores/useSessionStore';
import { formatShareDecisionText } from '@/shared/utils/pocketShare';
import { useBattleRoom } from '@/shared/sync/useBattleRoom';
import { computeBlindVoteRanking, type BlindVoteChoice } from './blindVoteEngine';
import type { Store } from '@/shared/types';

export const BattlePage: React.FC = () => {
  const navigate = useNavigate();
  const { setDecidedStore } = useSessionStore();
  const stores = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).limit(40).toArray(), []) ?? [];
  const { roomCode, createLocalOrRealtimeRoom } = useBattleRoom();

  const [mode, setMode] = useState<'pk' | 'blind'>('pk');

  // === 模式 A：8 強 1v1 PK 淘汰賽 ===
  const [roundStores, setRoundStores] = useState<Store[]>([]);
  const [nextRound, setNextRound] = useState<Store[]>([]);
  const [pairIdx, setPairIdx] = useState(0);
  const [champion, setChampion] = useState<Store | null>(null);
  const [copied, setCopied] = useState(false);

  // === 模式 B：2~5 人傳閱盲投找交集 ===
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [blindStage, setBlindStage] = useState<'setup' | 'handoff' | 'voting' | 'result'>('setup');
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [allVotes, setAllVotes] = useState<Array<Record<string, BlindVoteChoice>>>([]);
  const [currentVotes, setCurrentVotes] = useState<Record<string, BlindVoteChoice>>({});

  const initialEight = useMemo(() => [...stores].sort(() => Math.random() - 0.5).slice(0, 8), [stores]);
  const blindCandidates = useMemo(() => initialEight.slice(0, 6), [initialEight]);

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

  const startBlindVoting = () => {
    setAllVotes([]);
    setCurrentVotes({});
    setCurrentPlayerIdx(0);
    setBlindStage('handoff');
  };

  const handleSubmitPlayerVote = () => {
    const updated = [...allVotes, currentVotes];
    setAllVotes(updated);
    setCurrentVotes({});
    if (currentPlayerIdx + 1 >= playerCount) {
      setBlindStage('result');
    } else {
      setCurrentPlayerIdx(currentPlayerIdx + 1);
      setBlindStage('handoff');
    }
  };

  const blindRanking = useMemo(() => {
    if (blindStage !== 'result') return [];
    return computeBlindVoteRanking(blindCandidates, allVotes);
  }, [blindStage, blindCandidates, allVotes]);

  const handleCopyChampion = (store: Store, label: string) => {
    navigator.clipboard.writeText(formatShareDecisionText(store, label)).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

      {/* 雙模式切換 */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode('pk')}
          className="rounded-2xl py-2.5 text-xs font-extrabold"
          style={{
            backgroundColor: mode === 'pk' ? 'var(--brand-primary)' : 'var(--bg-card)',
            color: mode === 'pk' ? '#fff' : 'var(--text-sub)',
          }}
        >
          ⚔️ 8 強 1v1 PK 賽
        </button>
        <button
          type="button"
          onClick={() => setMode('blind')}
          className="rounded-2xl py-2.5 text-xs font-extrabold"
          style={{
            backgroundColor: mode === 'blind' ? 'var(--brand-primary)' : 'var(--bg-card)',
            color: mode === 'blind' ? '#fff' : 'var(--text-sub)',
          }}
        >
          🤝 2~5 人傳閱盲投
        </button>
      </div>

      {mode === 'pk' ? (
        champion ? (
          <div className="surface-card space-y-3 rounded-3xl p-6 text-center">
            <div className="text-4xl">🏆</div>
            <div className="text-xs font-bold text-amber-400">最終共決霸主</div>
            <div className="text-xl font-black">{champion.name}</div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopyChampion(champion, '8強PK共決冠軍')}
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
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-black text-white"
                      style={{ backgroundColor: i === 0 ? '#f97316' : '#ec4899' }}
                    >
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
        )
      ) : blindCandidates.length < 3 ? (
        <div className="surface-card rounded-2xl p-6 text-center text-xs" style={{ color: 'var(--text-sub)' }}>
          請先在「吃啥推薦」載入至少 3 間周邊店家即可開啟傳閱盲投！
        </div>
      ) : blindStage === 'setup' ? (
        <div className="surface-card space-y-4 rounded-3xl p-5 text-center">
          <div className="text-3xl">🤝</div>
          <h3 className="text-base font-black">傳閱手機盲投・找出大家最大公約數</h3>
          <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
            輪流對 {blindCandidates.length} 間候選店保密表態（👍想吃 / 😐還行 / ❌絕不），結束即時揭曉零爭議冠軍！
          </p>
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold">參與人數：{playerCount} 人</div>
            <div className="grid grid-cols-4 gap-2">
              {[2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPlayerCount(n)}
                  className="surface-card rounded-xl py-2 text-xs font-black"
                  style={{
                    borderColor: playerCount === n ? 'var(--brand-primary)' : 'var(--border-subtle)',
                    color: playerCount === n ? 'var(--brand-primary)' : 'var(--text-sub)',
                  }}
                >
                  {n} 人
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={startBlindVoting} className="brand-btn w-full rounded-2xl py-3 text-xs font-black">
            🚀 開始 {playerCount} 人保密盲投
          </button>
        </div>
      ) : blindStage === 'handoff' ? (
        <div className="surface-card space-y-4 rounded-3xl p-6 text-center">
          <EyeOff size={36} className="mx-auto text-amber-400" />
          <div className="text-lg font-black">請把手機交給「第 {currentPlayerIdx + 1} 位」食客</div>
          <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
            其他人請暫時不要偷看螢幕，避免影響投票結果！
          </p>
          <button
            type="button"
            onClick={() => setBlindStage('voting')}
            className="brand-btn w-full rounded-2xl py-3 text-xs font-black"
          >
            ✋ 我是第 {currentPlayerIdx + 1} 位，開始秘密投票
          </button>
        </div>
      ) : blindStage === 'voting' ? (
        <div className="space-y-3">
          <div className="text-center text-xs font-extrabold text-amber-400">
            🔒 第 {currentPlayerIdx + 1} / {playerCount} 位秘密表態中
          </div>
          {blindCandidates.map((store) => {
            const picked = currentVotes[store.id];
            return (
              <div key={store.id} className="surface-card space-y-2 rounded-2xl p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black">{store.name}</span>
                  <span className="text-xs font-bold text-amber-400">⭐ {store.rating.toFixed(1)}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'love', label: '👍 想吃', bg: '#10b981' },
                      { id: 'ok', label: '😐 還行', bg: '#3b82f6' },
                      { id: 'veto', label: '❌ 絕不', bg: '#ef4444' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCurrentVotes((prev) => ({ ...prev, [store.id]: opt.id }))}
                      className="rounded-xl py-2 text-xs font-bold transition"
                      style={{
                        backgroundColor: picked === opt.id ? opt.bg : 'var(--bg-surface)',
                        color: picked === opt.id ? '#fff' : 'var(--text-sub)',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          <button
            type="button"
            onClick={handleSubmitPlayerVote}
            className="brand-btn w-full rounded-2xl py-3 text-xs font-black"
          >
            {currentPlayerIdx + 1 >= playerCount ? '🎉 送出並揭曉大家共識！' : '✅ 鎖定投票，交給下一位'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {blindRanking[0] && (
            <div className="surface-card space-y-2.5 rounded-3xl p-5 text-center">
              <div className="text-3xl">👑</div>
              <div className="text-xs font-bold text-emerald-400">全員最大公約數冠軍</div>
              <div className="text-xl font-black">{blindRanking[0].store.name}</div>
              <div className="text-xs" style={{ color: 'var(--text-sub)' }}>
                👍 {blindRanking[0].loveCount} 想吃 · 😐 {blindRanking[0].okCount} 還行 · ❌ {blindRanking[0].vetoCount} 否決
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleCopyChampion(blindRanking[0].store, `${playerCount}人盲投共識冠軍`)}
                  className="surface-card flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? '已複製' : '複製召集令'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecidedStore(blindRanking[0].store);
                    navigate('/eat');
                  }}
                  className="brand-btn rounded-xl py-2.5 text-xs font-extrabold"
                >
                  👍 就吃這家！
                </button>
              </div>
            </div>
          )}

          <div className="surface-card space-y-2 rounded-2xl p-4">
            <div className="text-xs font-extrabold">📊 全體盲投排行榜</div>
            {blindRanking.map((r, i) => (
              <div key={r.store.id} className="flex items-center justify-between text-xs">
                <span className="truncate font-bold">
                  #{i + 1} {r.store.name}
                </span>
                <span className="shrink-0 text-[11px]" style={{ color: 'var(--text-sub)' }}>
                  👍{r.loveCount} 😐{r.okCount} ❌{r.vetoCount}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setBlindStage('setup')}
            className="surface-card w-full rounded-xl py-2.5 text-xs font-bold"
          >
            🔄 重新開啟一局盲投
          </button>
        </div>
      )}
    </div>
  );
};

export default BattlePage;
