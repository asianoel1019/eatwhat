import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { db } from '@/shared/db';
import { useSessionStore } from '@/stores/useSessionStore';
import { triggerNativeHaptic } from '@/shared/native/bridge';

const COLORS = ['#ff6433', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899'];

/**
 * 精準計算輪盤下一次停止角度（修正第 2 次以上旋轉指針偏移問題）：
 * 先將目前累積角度對齊至下一個 360° 整數倍，再加上 4 圈 (1440°) 與目標扇區中心角。
 */
export function computeNextWheelRotation(currentRotation: number, chosenIdx: number, count: number): number {
  const segAngle = 360 / count;
  const alignedBase = Math.ceil(currentRotation / 360) * 360;
  return alignedBase + 1440 + (360 - chosenIdx * segAngle - segAngle / 2);
}

export const WheelPage: React.FC = () => {
  const navigate = useNavigate();
  const { setDecidedStore } = useSessionStore();
  const stores = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).limit(60).toArray(), []) ?? [];

  const [mode, setMode] = useState<'wheel' | 'box'>('wheel');
  const [seed, setSeed] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const wheelStores = useMemo(() => {
    if (stores.length <= 6) return stores;
    const copy = [...stores];
    // 依 seed 輕量洗牌，讓「換一組 6 間」立即抽換新候選
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(((Math.sin(i + seed * 97 + 1) + 1) / 2) * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 6);
  }, [stores, seed]);

  const handleShuffle = () => {
    if (isSpinning) return;
    triggerNativeHaptic('light');
    setSeed((s) => s + 1);
    setWinnerIdx(null);
  };

  const handleSpin = () => {
    if (wheelStores.length === 0 || isSpinning) return;
    triggerNativeHaptic('medium');
    setIsSpinning(true);
    setWinnerIdx(null);
    const chosen = Math.floor(Math.random() * wheelStores.length);
    const target = computeNextWheelRotation(rotation, chosen, wheelStores.length);
    setRotation(target);
    setTimeout(() => {
      setWinnerIdx(chosen);
      setIsSpinning(false);
      triggerNativeHaptic('success');
    }, 2600);
  };

  const winner = winnerIdx !== null ? wheelStores[winnerIdx] : null;

  if (wheelStores.length === 0) {
    return (
      <div className="surface-card space-y-3 rounded-3xl p-6 text-center">
        <div className="text-3xl">🎡</div>
        <div className="text-sm font-black">尚未載入周邊餐廳</div>
        <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
          請先回到「吃啥推薦」載入周邊美食，即可啟動 6 選 1 命運輪盤與盲盒！
        </p>
        <button type="button" onClick={() => navigate('/eat')} className="brand-btn rounded-xl px-4 py-2.5 text-xs font-extrabold">
          前往吃啥推薦
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setMode('wheel')}
            className="rounded-xl py-2.5 text-xs font-extrabold"
            style={{
              backgroundColor: mode === 'wheel' ? 'var(--brand-primary)' : 'var(--bg-card)',
              color: mode === 'wheel' ? '#fff' : 'var(--text-sub)',
            }}
          >
            🎡 6 選 1 輪盤
          </button>
          <button
            type="button"
            onClick={() => setMode('box')}
            className="rounded-xl py-2.5 text-xs font-extrabold"
            style={{
              backgroundColor: mode === 'box' ? 'var(--brand-primary)' : 'var(--bg-card)',
              color: mode === 'box' ? '#fff' : 'var(--text-sub)',
            }}
          >
            🎁 神秘盲盒
          </button>
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          disabled={isSpinning}
          className="surface-card flex shrink-0 items-center gap-1 rounded-xl px-3 py-2.5 text-xs font-bold disabled:opacity-50"
          title="換一組 6 間候選店"
        >
          <RefreshCw size={13} />
          <span>換 6 間</span>
        </button>
      </div>

      {mode === 'wheel' ? (
        <div className="surface-card flex flex-col items-center gap-5 rounded-3xl p-6">
          <div className="relative h-64 w-64">
            <div className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 text-2xl">🔻</div>
            <svg
              viewBox="0 0 200 200"
              className="h-full w-full transition-transform duration-[2600ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {wheelStores.map((s, i) => {
                const n = wheelStores.length;
                const a1 = (i * 2 * Math.PI) / n - Math.PI / 2;
                const a2 = ((i + 1) * 2 * Math.PI) / n - Math.PI / 2;
                const x1 = 100 + 95 * Math.cos(a1);
                const y1 = 100 + 95 * Math.sin(a1);
                const x2 = 100 + 95 * Math.cos(a2);
                const y2 = 100 + 95 * Math.sin(a2);
                const mid = (a1 + a2) / 2;
                const tx = 100 + 58 * Math.cos(mid);
                const ty = 100 + 58 * Math.sin(mid);
                return (
                  <g key={s.id}>
                    <path d={`M100,100 L${x1},${y1} A95,95 0 0,1 ${x2},${y2} Z`} fill={COLORS[i % COLORS.length]} />
                    <text x={tx} y={ty} fill="#fff" fontSize="9" fontWeight="800" textAnchor="middle" dominantBaseline="middle">
                      {s.name.slice(0, 6)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <button type="button" onClick={handleSpin} disabled={isSpinning} className="brand-btn w-full rounded-2xl py-3 text-sm font-black">
            {isSpinning ? '🎡 命運旋轉中...' : '🎯 轉動命運大輪盤！'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {wheelStores.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                triggerNativeHaptic('success');
                setWinnerIdx(idx);
              }}
              className="surface-card flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl p-2 text-center transition active:scale-95"
              style={{
                borderColor: winnerIdx === idx ? 'var(--brand-primary)' : 'var(--border-subtle)',
              }}
            >
              <span className="text-3xl">{winnerIdx === idx ? '🍽️' : '🎁'}</span>
              <span className="text-[11px] font-extrabold">{winnerIdx === idx ? s.name.slice(0, 8) : `盲盒 #${idx + 1}`}</span>
            </button>
          ))}
        </div>
      )}

      {winner && (
        <div className="surface-card space-y-2 rounded-2xl p-4 text-center">
          <div className="text-xs font-bold text-amber-400">🎉 命運天選店家</div>
          <div className="text-lg font-black">{winner.name}</div>
          <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
            ⭐ {winner.rating.toFixed(1)} · {winner.address || '周邊精選'}
          </p>
          <button
            type="button"
            onClick={() => {
              setDecidedStore(winner);
              navigate('/eat');
            }}
            className="brand-btn w-full rounded-xl py-2.5 text-xs font-extrabold"
          >
            👍 就吃這家！
          </button>
        </div>
      )}
    </div>
  );
};

export default WheelPage;
