import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Utensils } from 'lucide-react';
import { useThemeStore } from '@/stores/useThemeStore';

type IslandKey = 'cafe' | 'nightlife' | 'date' | 'citywalk';

export const IslandMapPage: React.FC = () => {
  const { islandId } = useParams<{ islandId: string }>();
  const navigate = useNavigate();
  const { activeWorldSkin } = useThemeStore();

  const key: IslandKey =
    islandId === 'cafe' || islandId === 'nightlife' || islandId === 'date' || islandId === 'citywalk'
      ? islandId
      : 'cafe';

  const imageMap: Record<IslandKey, string> = {
    cafe: activeWorldSkin.images.coffee,
    nightlife: activeWorldSkin.images.nightlife,
    date: activeWorldSkin.images.date,
    citywalk: activeWorldSkin.images.citywalk,
  };

  const modalInfo = activeWorldSkin.modals[key];
  const btnInfo = activeWorldSkin.buttons[key];

  return (
    <div className="eatwhat-shell !pb-0 overflow-hidden bg-[#070b14]">
      <header
        className="sticky top-0 z-20 flex items-center justify-between gap-2 px-4 py-3 backdrop-blur-md"
        style={{
          background: 'rgba(7, 11, 20, 0.88)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white"
          aria-label="返回冒險大世界"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-black text-white">
            {btnInfo.icon} {modalInfo.title}
          </h1>
          <p className="truncate text-[11px] text-slate-300">{modalInfo.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/eat')}
          className="brand-btn flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold"
        >
          <Utensils size={13} />
          <span>吃啥</span>
        </button>
      </header>

      <div className="relative flex-1 overflow-y-auto">
        <img
          src={imageMap[key]}
          alt={modalInfo.title}
          className="block h-auto w-full object-cover"
          loading="eager"
        />
        <div className="p-4">
          <div className="surface-card space-y-2 rounded-2xl p-4">
            <div className="text-sm font-black">{modalInfo.title}</div>
            <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
              {modalInfo.subtitle}
            </p>
            <button
              type="button"
              onClick={() => navigate('/eat')}
              className="brand-btn mt-2 w-full rounded-xl py-2.5 text-xs font-extrabold"
            >
              🍽️ 直接切換至「吃啥 2.0」周邊推薦
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IslandMapPage;
