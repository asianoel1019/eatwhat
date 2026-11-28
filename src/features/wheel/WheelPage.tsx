import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { db } from '@/shared/db';
import { useSessionStore } from '@/stores/useSessionStore';

const COLORS = ['#ff6433', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899'];

export const WheelPage: React.FC = () => {
  const navigate = useNavigate();
  const { setDecidedStore } = useSessionStore();
  const stores = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).limit(30).toArray(), []) ?? [];

  const [mode, setMode] = useState<'wheel' | 'box'>('wheel');
  const [rotation, setRotation] = useState(0);
  const [winnerIdx, setWinnerIdx] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const wheelStores = useMemo(() => stores.slice(0, 6), [stores]);

  const handleSpin = () => {
    if (wheelStores.length === 0 || isSpinning) return;
    setIsSpinning(true);
    const chosen = Math.floor(Math.random() * wheelStores.length);
    const segAngle = 360 / wheelStores.length;
    const target = rotation + 1440 + (360 - chosen * segAngle - segAngle / 2);
    setRotation(target);
    setTimeout(() => {
      setWinnerIdx(chosen);
      setIsSpinning(false);
    }, 2600);
  };

  const winner = winnerIdx !== null ? wheelStores[winnerIdx] : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMode('wheel')}
          className="rounded-2xl py-2.5 text-xs font-extrabold"
          style={{
            backgroundColor: mode === 'wheel' ? 'var(--brand-primary)' : 'var(--bg-card)',
            color: mode === 'wheel' ? '#fff' : 'var(--text-sub)',
          }}
        >
          🎡 6 選 1 命運輪盤
        </button>
        <button
          type="button"
          onClick={() => setMode('box')}
          className="rounded-2xl py-2.5 text-xs font-extrabold"
          style={{
            backgroundColor: mode === 'box' ? 'var(--brand-primary)' : 'var(--bg-card)',
            color: mode === 'box' ? '#fff' : 'var(--text-sub)',
          }}
        >
          🎁 神秘美食盲盒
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
              onClick={() => setWinnerIdx(idx)}
              className="surface-card flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl p-2 text-center transition active:scale-95"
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
