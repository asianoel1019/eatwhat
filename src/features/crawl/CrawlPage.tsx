import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { Navigation, RefreshCw, CheckCircle2, Circle } from 'lucide-react';
import { db } from '@/shared/db';
import { calculateDistanceMeters, openGoogleMapsNavigation } from '@/shared/services/geoService';
import { triggerNativeHaptic } from '@/shared/native/bridge';
import type { Store } from '@/shared/types';

const STAGES = [
  { emoji: '🥟', title: '第一站：開胃熱身' },
  { emoji: '🍜', title: '第二站：主力正餐' },
  { emoji: '🍧', title: '第三站：甜品降溫' },
  { emoji: '🍢', title: '第四站：散步收尾' },
];

export interface CrawlStopItem {
  store: Store;
  distFromPrevMeters: number;
}

/**
 * 最近鄰不回頭順向馬拉松路線排序演算法
 */
export function buildNearestCrawlRoute(stores: Store[], seed = 0, count = 4): CrawlStopItem[] {
  if (stores.length === 0) return [];
  const startIdx = seed % stores.length;
  const remaining = [...stores];
  const first = remaining.splice(startIdx, 1)[0];
  const route: CrawlStopItem[] = [{ store: first, distFromPrevMeters: 0 }];

  while (route.length < count && remaining.length > 0) {
    const prev = route[route.length - 1].store;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = calculateDistanceMeters(prev.latitude, prev.longitude, remaining[i].latitude, remaining[i].longitude);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const nextStore = remaining.splice(bestIdx, 1)[0];
    route.push({ store: nextStore, distFromPrevMeters: bestDist });
  }

  return route;
}

export const CrawlPage: React.FC = () => {
  const navigate = useNavigate();
  const stores = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).limit(60).toArray(), []) ?? [];
  const [seed, setSeed] = useState(0);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});

  const stops = useMemo(() => buildNearestCrawlRoute(stores, seed, 4), [stores, seed]);
  const completedCount = stops.filter((s) => completedIds[s.store.id]).length;
  const totalWalkMeters = stops.reduce((sum, s) => sum + s.distFromPrevMeters, 0);

  const toggleComplete = (id: string) => {
    triggerNativeHaptic('success');
    setCompletedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (stops.length === 0) {
    return (
      <div className="surface-card space-y-3 rounded-3xl p-6 text-center">
        <div className="text-3xl">🏃‍♂️</div>
        <div className="text-sm font-black">尚未載入周邊餐廳</div>
        <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
          請先回到「吃啥推薦」載入周邊美食，系統將自動為你串起不回頭 4 站順向馬拉松！
        </p>
        <button type="button" onClick={() => navigate('/eat')} className="brand-btn rounded-xl px-4 py-2.5 text-xs font-extrabold">
          前往吃啥推薦
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="surface-card space-y-2.5 rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-black">🏃‍♂️ 4 站順向美食馬拉松</div>
            <div className="text-[11px]" style={{ color: 'var(--text-sub)' }}>
              串聯總步行約 {totalWalkMeters}m · 已完賽 {completedCount}/{stops.length} 站
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerNativeHaptic('light');
              setSeed((s) => s + 3);
              setCompletedIds({});
            }}
            className="surface-card flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            <RefreshCw size={12} />
            <span>換一條路線</span>
          </button>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-500/20">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.round((completedCount / Math.max(1, stops.length)) * 100)}%`,
              backgroundColor: '#10b981',
            }}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        {stops.map(({ store, distFromPrevMeters }, idx) => {
          const done = Boolean(completedIds[store.id]);
          return (
            <div
              key={store.id}
              className="surface-card flex items-center justify-between gap-3 rounded-2xl p-4 transition"
              style={{
                opacity: done ? 0.72 : 1,
                borderColor: done ? '#10b981' : 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => toggleComplete(store.id)}
                className="shrink-0"
                style={{ color: done ? '#10b981' : 'var(--text-muted)' }}
                aria-label="標記本站完賽"
              >
                {done ? <CheckCircle2 size={22} /> : <Circle size={22} />}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold" style={{ color: 'var(--brand-primary)' }}>
                  <span>
                    {STAGES[idx].emoji} {STAGES[idx].title}
                  </span>
                  {idx > 0 && (
                    <span className="rounded-full bg-slate-500/15 px-1.5 py-0.5 text-[10px]" style={{ color: 'var(--text-sub)' }}>
                      距前站 {distFromPrevMeters}m
                    </span>
                  )}
                </div>
                <div className={`truncate text-base font-black ${done ? 'line-through' : ''}`}>{store.name}</div>
                <div className="truncate text-xs" style={{ color: 'var(--text-sub)' }}>
                  ⭐ {store.rating.toFixed(1)} · {store.address}
                </div>
              </div>

              <button
                type="button"
                onClick={() => openGoogleMapsNavigation(store)}
                className="brand-btn flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
              >
                <Navigation size={13} />
                <span>導航</span>
              </button>
            </div>
          );
        })}
      </div>

      {completedCount === stops.length && stops.length > 0 && (
        <div className="rounded-2xl bg-emerald-500/20 p-4 text-center text-sm font-black text-emerald-400">
          🎉 恭喜全線制霸！你完成了 4 站美食馬拉松挑戰！
        </div>
      )}
    </div>
  );
};

export default CrawlPage;
