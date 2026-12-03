import React, { useRef, useState } from 'react';
import { Star, Utensils, ThumbsUp, SkipForward } from 'lucide-react';
import type { Store } from '@/shared/types';
import { getQueueRiskStatus, isStoreOpenNow } from '../recommendationEngine';

interface SwipeableStoreCardProps {
  store: Store;
  rank: number;
  isDecided: boolean;
  isCorridorMode: boolean;
  onDecide: (store: Store) => void;
  onSwipeSkip: () => void;
  onOpenDetail: (store: Store) => void;
}

const CUISINE_GRADIENTS: Record<string, string> = {
  日式: 'linear-gradient(135deg, rgba(239,68,68,0.16), rgba(245,158,11,0.12))',
  火鍋: 'linear-gradient(135deg, rgba(249,115,22,0.20), rgba(239,68,68,0.14))',
  咖啡: 'linear-gradient(135deg, rgba(180,83,9,0.18), rgba(217,119,6,0.12))',
  甜點: 'linear-gradient(135deg, rgba(236,72,153,0.16), rgba(168,85,247,0.12))',
};

function getHeaderGradient(cuisines: string[]): string {
  const joined = cuisines.join(' ');
  for (const [key, grad] of Object.entries(CUISINE_GRADIENTS)) {
    if (joined.includes(key)) return grad;
  }
  return 'linear-gradient(135deg, var(--brand-glow), rgba(255,159,28,0.08))';
}

/**
 * 2.0 「3 秒掃視」單手手勢卡片
 * 右滑 ➔ 👍 就吃這家 | 左滑 ➔ ⏭️ 只換掉這張
 */
export const SwipeableStoreCard: React.FC<SwipeableStoreCardProps> = ({
  store,
  rank,
  isDecided,
  isCorridorMode,
  onDecide,
  onSwipeSkip,
  onOpenDetail,
}) => {
  const startXRef = useRef<number | null>(null);
  const [offsetX, setOffsetX] = useState(0);

  const openStatus = isStoreOpenNow(store);
  const queueRisk = getQueueRiskStatus(store);
  const coverPhoto = store.photos?.[0];

  const handleTouchStart = (e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (startXRef.current === null) return;
    const dx = e.touches[0].clientX - startXRef.current;
    if (Math.abs(dx) > 10) {
      setOffsetX(Math.max(-110, Math.min(110, dx)));
    }
  };

  const handleTouchEnd = () => {
    if (offsetX > 72) {
      onDecide(store);
    } else if (offsetX < -72) {
      onSwipeSkip();
    }
    startXRef.current = null;
    setOffsetX(0);
  };

  return (
    <div
      className="card-deal-in relative overflow-hidden rounded-2xl"
      style={{ animationDelay: `${(rank - 1) * 55}ms` }}
    >
      {/* 手勢底層提示 */}
      {offsetX !== 0 && (
        <div
          className="absolute inset-0 flex items-center justify-between px-5 text-xs font-black text-white"
          style={{
            background: offsetX > 0 ? 'linear-gradient(90deg, #10b981, #059669)' : 'linear-gradient(90deg, #f59e0b, #ef4444)',
          }}
        >
          <span className="flex items-center gap-1">
            <ThumbsUp size={15} /> 就吃這家
          </span>
          <span className="flex items-center gap-1">
            換掉這張 <SkipForward size={15} />
          </span>
        </div>
      )}

      <article
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => onOpenDetail(store)}
        className="surface-card relative cursor-pointer overflow-hidden rounded-2xl transition-transform"
        style={{
          transform: `translateX(${offsetX}px)`,
          borderColor: isDecided ? 'var(--brand-primary)' : 'var(--border-subtle)',
          boxShadow: isDecided ? '0 0 0 2px var(--brand-glow)' : undefined,
        }}
      >
        {/* 頂部食慾視覺橫條 (有拍立得實拍圖時展示照片，否則展示菜系漸層微光) */}
        {coverPhoto ? (
          <div className="relative h-28 w-full overflow-hidden">
            <img src={coverPhoto} alt={store.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-2 left-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
              📸 我的拍立得打卡
            </span>
          </div>
        ) : (
          <div className="h-2 w-full" style={{ background: getHeaderGradient(store.cuisineTypes) }} />
        )}

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  #{rank}
                </span>
                <h2 className="truncate text-[17px] font-extrabold">{store.name}</h2>
              </div>
              <p className="mt-1 truncate text-xs" style={{ color: 'var(--text-sub)' }}>
                {store.userNote ? `💬 ${store.userNote}` : store.address || '周邊精選美食'}
              </p>
            </div>

            <div
              className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold"
              style={{ backgroundColor: 'var(--accent-amber-bg)', color: 'var(--accent-amber)' }}
            >
              <Star size={12} fill="currentColor" />
              <span>{store.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* 3 秒掃視法則：徽章上限 3 顆 */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{ backgroundColor: 'var(--brand-glow)', color: 'var(--brand-primary)' }}
            >
              {store.cuisineTypes[0] || '在地美食'}
            </span>
            {store.distanceMeters !== undefined && (
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-sub)' }}
              >
                {isCorridorMode ? `🛵 繞道 +${store.distanceMeters}m` : `約 ${store.distanceMeters}m`}
              </span>
            )}
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: queueRisk.isPeakRisk ? 'rgba(239, 68, 68, 0.16)' : openStatus.isOpen ? 'var(--accent-green-bg)' : 'var(--bg-surface)',
                color: queueRisk.isPeakRisk ? '#dc2626' : openStatus.isOpen ? 'var(--accent-green)' : 'var(--text-sub)',
              }}
            >
              {queueRisk.isPeakRisk ? queueRisk.label : openStatus.label}
            </span>
          </div>

          {/* 雙鍵直覺操作 */}
          <div className="mt-4 grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => onOpenDetail(store)}
              className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-main)' }}
            >
              <Utensils size={13} />
              <span>看菜單 ({store.menuItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onDecide(store)}
              className="brand-btn rounded-xl py-2.5 text-xs font-extrabold"
            >
              👍 就吃這家
            </button>
          </div>
        </div>
      </article>
    </div>
  );
};
