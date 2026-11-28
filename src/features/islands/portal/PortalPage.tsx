import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeStore } from '@/stores/useThemeStore';

export const PortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeWorldSkin, isSeasonalEventActive } = useThemeStore();

  return (
    <div className="eatwhat-shell justify-between p-6">
      <div className="space-y-2 pt-6 text-center">
        <div className="text-5xl">{activeWorldSkin.icon}</div>
        {isSeasonalEventActive && (
          <span
            className="inline-block rounded-full px-3 py-1 text-xs font-extrabold text-white"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            🎉 期間限定活動皮膚
          </span>
        )}
        <h1 className="text-2xl font-black tracking-tight">{activeWorldSkin.name}</h1>
        <p className="text-sm" style={{ color: 'var(--text-sub)' }}>
          {activeWorldSkin.tagline} · 吃啥 2.0 冒險大世界
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 my-8">
        {[
          { icon: '🍽️', title: '吃啥推薦', sub: 'Geohash 極速抽籤', path: '/eat' },
          { icon: '☕', title: '六座咖啡島', sub: 'Step 3 懶載入遷移', path: '/eat' },
          { icon: '🍸', title: '微醺夜生活', sub: 'Step 3 懶載入遷移', path: '/eat' },
          { icon: '💘', title: '約會救星', sub: '40 張破冰話題卡', path: '/eat' },
        ].map((island) => (
          <button
            key={island.title}
            type="button"
            onClick={() => navigate(island.path)}
            className="surface-card flex flex-col items-start gap-1 rounded-2xl p-4 text-left transition active:scale-95"
          >
            <span className="text-2xl">{island.icon}</span>
            <span className="text-sm font-extrabold">{island.title}</span>
            <span className="text-[11px]" style={{ color: 'var(--text-sub)' }}>
              {island.sub}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => navigate('/eat')}
        className="brand-btn w-full rounded-2xl py-3.5 text-sm font-black"
      >
        🚀 立刻進入「吃啥 2.0」
      </button>
    </div>
  );
};

export default PortalPage;
