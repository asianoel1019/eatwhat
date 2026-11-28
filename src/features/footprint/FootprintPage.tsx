import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { db } from '@/shared/db';
import { useSessionStore } from '@/stores/useSessionStore';

export const FootprintPage: React.FC = () => {
  const navigate = useNavigate();
  const { setDecidedStore } = useSessionStore();
  const [subTab, setSubTab] = useState<'polaroid' | 'dna'>('polaroid');

  const stores = useLiveQuery(() => db.stores.toArray(), []) ?? [];
  const logs = useLiveQuery(() => db.logs.orderBy('timestamp').reverse().limit(15).toArray(), []) ?? [];

  const visitedStores = useMemo(
    () => stores.filter((s) => s.isVisited || (s.photos && s.photos.length > 0)).sort((a, b) => (b.visitedAt || 0) - (a.visitedAt || 0)),
    [stores]
  );

  // 計算味蕾 DNA 偏好比例
  const tasteDna = useMemo(() => {
    const counts = new Map<string, number>();
    logs.forEach((l) => l.chosenCuisines?.forEach((c) => counts.set(c, (counts.get(c) || 0) + 1)));
    visitedStores.forEach((s) => s.cuisineTypes.forEach((c) => counts.set(c, (counts.get(c) || 0) + 1)));
    const total = Array.from(counts.values()).reduce((a, b) => a + b, 0) || 1;
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([cuisine, count]) => ({ cuisine, count, pct: Math.round((count / total) * 100) }));
  }, [logs, visitedStores]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setSubTab('polaroid')}
          className="rounded-2xl py-2.5 text-xs font-extrabold"
          style={{
            backgroundColor: subTab === 'polaroid' ? 'var(--brand-primary)' : 'var(--bg-card)',
            color: subTab === 'polaroid' ? '#fff' : 'var(--text-sub)',
          }}
        >
          🎞️ 拍立得美食回憶牆 ({visitedStores.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('dna')}
          className="rounded-2xl py-2.5 text-xs font-extrabold"
          style={{
            backgroundColor: subTab === 'dna' ? 'var(--brand-primary)' : 'var(--bg-card)',
            color: subTab === 'dna' ? '#fff' : 'var(--text-sub)',
          }}
        >
          🧬 味蕾 DNA 與週曆 ({logs.length})
        </button>
      </div>

      {subTab === 'polaroid' ? (
        visitedStores.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center text-xs" style={{ color: 'var(--text-sub)' }}>
            尚未有拍立得打卡紀錄！點擊任一推薦店家 ➔「拍立得」或「打卡」即可建立你的專屬美食牆。
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {visitedStores.map((s) => (
              <div key={s.id} className="rounded-2xl bg-stone-100 p-2.5 text-slate-800 shadow-lg">
                <div className="aspect-square overflow-hidden rounded-xl bg-slate-200">
                  {s.photos?.[0] ? (
                    <img src={s.photos[0]} alt={s.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-3xl">🍽️</div>
                  )}
                </div>
                <div className="mt-2 truncate text-xs font-black">{s.name}</div>
                <div className="truncate text-[10px] text-slate-500">{s.userNote || `⭐ ${s.rating.toFixed(1)} 美味打卡`}</div>
                <button
                  type="button"
                  onClick={() => {
                    setDecidedStore(s);
                    navigate('/eat');
                  }}
                  className="mt-2 w-full rounded-lg bg-slate-900 py-1.5 text-[10px] font-bold text-white"
                >
                  🍽️ 今天再吃一次
                </button>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <div className="surface-card space-y-2.5 rounded-2xl p-4">
            <h3 className="text-sm font-black">🧬 你的專屬味蕾 DNA 圖譜</h3>
            {tasteDna.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
                開始使用「👍 就吃這家」累積幾次決策，系統就會自動描繪你的料理偏好！
              </p>
            ) : (
              tasteDna.map((item) => (
                <div key={item.cuisine} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{item.cuisine}</span>
                    <span>{item.pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-500/20">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${item.pct}%`, backgroundColor: 'var(--brand-primary)' }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="surface-card space-y-2 rounded-2xl p-4">
            <h3 className="text-sm font-black">📅 近期飲食決策時光軸</h3>
            {logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between border-b py-2 text-xs last:border-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <div>
                  <div className="font-bold">{log.chosenStoreName || '美味打卡'}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-sub)' }}>
                    {(log.chosenCuisines || []).join(' · ')}
                  </div>
                </div>
                <span className="text-[10px]" style={{ color: 'var(--text-sub)' }}>
                  {new Date(log.timestamp).toLocaleDateString('zh-TW')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FootprintPage;
