import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useThemeStore } from '@/stores/useThemeStore';
import { triggerNativeHaptic } from '@/shared/native/bridge';

type PortalZoneId = 'eatwhat' | 'nightlife' | 'cafe' | 'date' | 'citywalk';

export const PortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { activeWorldSkin, isSeasonalEventActive } = useThemeStore();
  const [activeHoverId, setActiveHoverId] = useState<PortalZoneId | null>(null);

  const handleZoneClick = (zone: PortalZoneId) => {
    triggerNativeHaptic('medium');
    if (zone === 'eatwhat') {
      navigate('/eat');
    } else {
      navigate(`/islands/${zone}`);
    }
  };

  const zones: Array<{
    id: PortalZoneId;
    pulseColor: string;
    badgeBg: string;
    showArrow?: boolean;
  }> = [
    { id: 'eatwhat', pulseColor: 'rgba(255, 100, 51, 0.55)', badgeBg: 'linear-gradient(135deg, #ff6433, #f59e0b)', showArrow: true },
    { id: 'nightlife', pulseColor: 'rgba(168, 85, 247, 0.5)', badgeBg: 'linear-gradient(135deg, #7c3aed, #ec4899)' },
    { id: 'cafe', pulseColor: 'rgba(14, 165, 233, 0.5)', badgeBg: 'linear-gradient(135deg, #0284c7, #06b6d4)' },
    { id: 'date', pulseColor: 'rgba(244, 63, 94, 0.5)', badgeBg: 'linear-gradient(135deg, #e11d48, #f472b6)' },
    { id: 'citywalk', pulseColor: 'rgba(245, 158, 11, 0.5)', badgeBg: 'linear-gradient(135deg, #d97706, #10b981)' },
  ];

  // 防止窄螢幕靠左右邊緣 (left > 80% 或 < 20%) 的膠囊按鈕被裁切
  const getSafeTranslateX = (leftStr: string): string => {
    const val = parseFloat(leftStr);
    if (Number.isNaN(val)) return '-50%';
    if (val >= 82) return '-76%';
    if (val <= 18) return '-24%';
    return '-50%';
  };

  return (
    <div className="eatwhat-shell !pb-0 overflow-hidden bg-[#070b14]">
      {/* 頂部世界觀歡迎 Bar */}
      <header
        className="sticky top-0 z-20 px-4 py-3 backdrop-blur-md"
        style={{
          background: 'linear-gradient(180deg, rgba(7, 11, 20, 0.92), rgba(7, 11, 20, 0.72))',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-2xl drop-shadow">{activeWorldSkin.icon}</span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1
                className="truncate text-lg font-black"
                style={{ color: activeWorldSkin.headerColor, textShadow: '0 2px 6px rgba(0,0,0,0.65)' }}
              >
                {activeWorldSkin.headerTitle}
              </h1>
              <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-extrabold text-white">
                {isSeasonalEventActive ? `🎉 ${activeWorldSkin.tagline}` : activeWorldSkin.tagline}
              </span>
            </div>
            <p className="truncate text-[11px]" style={{ color: activeWorldSkin.subtitleColor }}>
              {activeWorldSkin.headerSubtitle}
            </p>
          </div>
        </div>
      </header>

      {/* 全幅互動世界觀插畫地圖舞台 (鎖定 9:16 避免圖片載入時熱區跳動) */}
      <div className="no-scrollbar relative flex-1 overflow-y-auto bg-[#070b14]">
        <div className="relative aspect-[9/16] w-full select-none bg-[#0b1220]">
          <img
            src={activeWorldSkin.images.portal}
            alt={activeWorldSkin.headerTitle}
            className="block h-full w-full object-cover"
            loading="eager"
          />

          {/* 世界觀動態氛圍微粒子 */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="portal-ambient-dot dot-1" />
            <div className="portal-ambient-dot dot-2" />
            <div className="portal-ambient-dot dot-3" />
            <div className="portal-ambient-dot dot-4" />
          </div>

          {/* 5 大精準紅框校驗互動熱區按鈕 (窄螢幕自動防裁切偏移) */}
          {zones.map((z) => {
            const coord = activeWorldSkin.hotspotCoords[z.id];
            const btn = activeWorldSkin.buttons[z.id];
            const isHover = activeHoverId === z.id;
            const tx = getSafeTranslateX(coord.left);
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => handleZoneClick(z.id)}
                onMouseEnter={() => setActiveHoverId(z.id)}
                onMouseLeave={() => setActiveHoverId(null)}
                aria-label={`進入${btn.label}`}
                className="absolute z-10 flex items-center justify-center transition-transform duration-200"
                style={{
                  top: coord.top,
                  left: coord.left,
                  transform: isHover ? `translate(${tx}, -50%) scale(1.08)` : `translate(${tx}, -50%)`,
                }}
              >
                <span
                  className="portal-pulse-ring pointer-events-none absolute inset-0 rounded-full"
                  style={{ backgroundColor: z.pulseColor }}
                />
                <span
                  className="relative flex items-center gap-1 whitespace-nowrap rounded-full border border-white/40 px-2.5 py-1.5 text-[11px] font-black text-white shadow-lg"
                  style={{ background: z.badgeBg }}
                >
                  <span>{btn.icon}</span>
                  <span>{btn.label}</span>
                  {z.showArrow && <ChevronRight size={13} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PortalPage;
