import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Navigation } from 'lucide-react';
import { db } from '@/shared/db';
import { openGoogleMapsNavigation } from '@/shared/services/geoService';

const STAGES = [
  { emoji: '🥟', title: '第一站：開胃熱身' },
  { emoji: '🍜', title: '第二站：主力正餐' },
  { emoji: '🍧', title: '第三站：甜品降溫' },
  { emoji: '🍢', title: '第四站：散步收尾' },
];

export const CrawlPage: React.FC = () => {
  const stores = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).limit(30).toArray(), []) ?? [];
  const stops = useMemo(() => stores.slice(0, 4), [stores]);

  return (
    <div className="space-y-3.5">
      <h2 className="text-lg font-black">🏃‍♂️ 4 站美食馬拉松（現地順向挑戰）</h2>
      <div className="space-y-3">
        {stops.map((store, idx) => (
          <div key={store.id} className="surface-card flex items-center justify-between gap-3 rounded-2xl p-4">
            <div className="min-w-0">
              <div className="text-[11px] font-extrabold" style={{ color: 'var(--brand-primary)' }}>
                {STAGES[idx].emoji} {STAGES[idx].title}
              </div>
              <div className="truncate text-base font-black">{store.name}</div>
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
        ))}
      </div>
    </div>
  );
};

export default CrawlPage;
