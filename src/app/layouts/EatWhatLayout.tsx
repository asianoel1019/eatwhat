import React, { useState, useMemo } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Camera, Layers, Compass, MapPin, Sun, Moon, Clock3, ArrowLeft, ChevronDown } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/shared/db';
import { useThemeStore } from '@/stores/useThemeStore';
import { useLocationStore } from '@/stores/useLocationStore';
import { useFilterStore } from '@/stores/useFilterStore';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import type { ColorSchemePref } from '@/shared/types';

export const EatWhatLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);

  const { activeWorldSkin, isSeasonalEventActive, schemePref, resolvedScheme, setSchemePref } = useThemeStore();
  const { currentLocationId, searchRadius, corridorConfig, setLocationSheetOpen } = useLocationStore();
  const { weather } = useFilterStore();

  const savedLocations = useLiveQuery(() => db.locations.toArray(), []) ?? [];
  const visitedCount = useLiveQuery(() => db.stores.filter((s) => Boolean(s.isVisited)).count(), []) ?? 0;
  const activeStoreCount = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).count(), []) ?? 0;

  const activeLocationName = useMemo(() => {
    if (corridorConfig.enabled) {
      const fromName = savedLocations.find((l) => l.id === corridorConfig.fromLocId)?.name || '起點';
      const toName = savedLocations.find((l) => l.id === corridorConfig.toLocId)?.name || '終點';
      return `🛵 ${fromName} ➔ ${toName}`;
    }
    const found = savedLocations.find((l) => l.id === currentLocationId) || savedLocations[0];
    return found ? `${found.name} · ${searchRadius}m` : `預設：板橋新板 · ${searchRadius}m`;
  }, [savedLocations, currentLocationId, searchRadius, corridorConfig]);

  const isPlaySubPage = location.pathname.startsWith('/play/');
  const subPageTitle = location.pathname.includes('wheel')
    ? '🎡 命運大轉盤 & 盲盒'
    : location.pathname.includes('battle')
      ? '⚔️ 多人美食共決擂台'
      : location.pathname.includes('crawl')
        ? '🏃‍♂️ 4 站美食馬拉松'
        : '';

  const handleHeaderLocationClick = () => {
    if (location.pathname !== '/eat') {
      navigate('/eat');
    }
    setLocationSheetOpen(true);
  };

  return (
    <div className="eatwhat-shell">
      {/* 2.0 減法極簡頂部 Header（點擊直接切換真實定位與順路走廊） */}
      <header className="glass-bar sticky top-0 z-30 border-b px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleHeaderLocationClick}
            className="flex min-w-0 items-center gap-2.5 text-left transition active:opacity-80"
            title="點擊切換定位、商圈或順路走廊"
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl"
              style={{
                background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))',
                boxShadow: '0 6px 16px -4px var(--brand-glow)',
              }}
            >
              {activeWorldSkin.icon}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black tracking-tight">吃啥 2.0</h1>
                {isSeasonalEventActive && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    {activeWorldSkin.tagline}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--text-sub)' }}>
                <MapPin size={12} style={{ color: 'var(--brand-primary)' }} className="shrink-0" />
                <span className="truncate">{activeLocationName}</span>
                <ChevronDown size={12} className="shrink-0 opacity-70" />
                {weather && (
                  <span className="shrink-0 rounded-full bg-slate-500/15 px-1.5 py-0.5 text-[10px]">
                    {weather.label}
                  </span>
                )}
              </div>
            </div>
          </button>

          {/* 右側日夜護眼切換鍵 */}
          <button
            type="button"
            onClick={() => setIsAppearanceOpen(true)}
            className="surface-card flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            title="日夜明暗護眼設定"
            aria-label="日夜明暗護眼設定"
          >
            {resolvedScheme === 'light' ? <Sun size={16} className="text-amber-500" /> : <Moon size={16} className="text-indigo-400" />}
          </button>
        </div>

        {/* 子玩法頁返回列 (解決進入轉盤/擂台/馬拉松失去位置感) */}
        {isPlaySubPage && (
          <div className="mt-2.5 flex items-center justify-between border-t pt-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => navigate('/eat')}
              className="flex items-center gap-1 text-xs font-extrabold"
              style={{ color: 'var(--brand-primary)' }}
            >
              <ArrowLeft size={14} />
              <span>返回吃啥推薦</span>
            </button>
            <span className="text-xs font-bold" style={{ color: 'var(--text-sub)' }}>
              {subPageTitle}
            </span>
          </div>
        )}
      </header>

      {/* 主路由內容區 */}
      <main className="flex-1 px-4 py-3.5">
        <Outlet />
      </main>

      {/* 底部 4 大清晰中心導覽列 */}
      <nav
        aria-label="主要導覽"
        className="eatwhat-bottom-nav glass-bar fixed bottom-0 left-1/2 z-40 grid w-full max-w-[480px] -translate-x-1/2 grid-cols-4 border-t px-2 pt-2 pb-[max(10px,env(safe-area-inset-bottom))]"
      >
        <NavLink
          to="/eat"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-bold transition ${
              isActive || isPlaySubPage ? '' : 'opacity-65'
            }`
          }
          style={({ isActive }) => ({
            color: isActive || isPlaySubPage ? 'var(--brand-primary)' : 'var(--text-sub)',
          })}
        >
          <Sparkles size={19} />
          <span>吃啥推薦</span>
        </NavLink>

        <NavLink
          to="/footprint"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-bold transition ${
              isActive ? '' : 'opacity-65'
            }`
          }
          style={({ isActive }) => ({ color: isActive ? 'var(--brand-primary)' : 'var(--text-sub)' })}
        >
          <Camera size={19} />
          <span>美食手札 ({visitedCount})</span>
        </NavLink>

        <NavLink
          to="/manage"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-bold transition ${
              isActive ? '' : 'opacity-65'
            }`
          }
          style={({ isActive }) => ({ color: isActive ? 'var(--brand-primary)' : 'var(--text-sub)' })}
        >
          <Layers size={19} />
          <span>口袋名單 ({activeStoreCount})</span>
        </NavLink>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-bold opacity-90 hover:opacity-100"
          style={{ color: 'var(--accent-sky)' }}
        >
          <Compass size={19} />
          <span>冒險地圖</span>
        </button>
      </nav>

      {/* 使用者日夜明暗護眼設定 Bottom Sheet */}
      <BottomSheet isOpen={isAppearanceOpen} onClose={() => setIsAppearanceOpen(false)} title="☀️ 日夜明暗護眼模式">
        <p className="mb-4 text-xs" style={{ color: 'var(--text-sub)' }}>
          白天戶外強光推薦使用「日光暖米白」，晚上滑手機自動切換「深夜暗黑」更護眼。當期主題世界觀由活動檔期自動更新。
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              { id: 'auto', label: '智慧自動', sub: '依時段切換', icon: Clock3 },
              { id: 'light', label: '日光早午餐', sub: '戶外清晰', icon: Sun },
              { id: 'dark', label: '深夜食堂', sub: '夜間護眼', icon: Moon },
            ] as { id: ColorSchemePref; label: string; sub: string; icon: typeof Sun }[]
          ).map((opt) => {
            const Icon = opt.icon;
            const active = schemePref === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSchemePref(opt.id)}
                className="surface-card flex flex-col items-center gap-1.5 rounded-2xl p-3 text-center transition"
                style={{
                  borderColor: active ? 'var(--brand-primary)' : 'var(--border-subtle)',
                  boxShadow: active ? '0 0 0 2px var(--brand-glow)' : undefined,
                }}
              >
                <Icon size={20} style={{ color: active ? 'var(--brand-primary)' : 'var(--text-sub)' }} />
                <span className="text-xs font-extrabold">{opt.label}</span>
                <span className="text-[10px]" style={{ color: 'var(--text-sub)' }}>
                  {opt.sub}
                </span>
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </div>
  );
};
