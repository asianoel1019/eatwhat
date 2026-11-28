import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ColorSchemePref, SeasonThemeConfig, WorldPalette, WorldThemeSkin } from '@/shared/types';

const DEFAULT_SKIN: WorldThemeSkin = {
  id: 'goose',
  name: '肥鵝美食場',
  tagline: '歡樂大胃王巡迴',
  icon: '🦢',
  ambientType: 'sparkles',
  palette: {
    primary: '#ff6433',
    secondary: '#ff9f1c',
    glow: 'rgba(255, 100, 51, 0.34)',
  },
};

function resolveScheme(pref: ColorSchemePref): 'light' | 'dark' {
  if (pref !== 'auto') return pref;
  const hour = new Date().getHours();
  return hour >= 6 && hour < 18 ? 'light' : 'dark';
}

function applyThemeToDom(scheme: 'light' | 'dark', worldId: string, palette: WorldPalette) {
  const root = document.documentElement;
  root.dataset.scheme = scheme;
  root.dataset.world = worldId;
  root.style.setProperty('--brand-primary', palette.primary);
  root.style.setProperty('--brand-secondary', palette.secondary);
  root.style.setProperty('--brand-glow', palette.glow);

  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', scheme === 'light' ? '#faf7f2' : '#0c0d11');
  }
}

interface ThemeState {
  // 軸線 B：開放使用者控制的日夜明暗偏好
  schemePref: ColorSchemePref;
  resolvedScheme: 'light' | 'dark';

  // 軸線 A：營運端遠端排程控制的世界觀皮膚 (不開放使用者手動切換)
  activeWorldId: string;
  activeWorldSkin: WorldThemeSkin;
  activePalette: WorldPalette;
  isSeasonalEventActive: boolean;

  setSchemePref: (pref: ColorSchemePref) => void;
  syncRemoteSeasonTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      schemePref: 'auto',
      resolvedScheme: resolveScheme('auto'),
      activeWorldId: DEFAULT_SKIN.id,
      activeWorldSkin: DEFAULT_SKIN,
      activePalette: DEFAULT_SKIN.palette,
      isSeasonalEventActive: false,

      setSchemePref: (pref) => {
        const nextResolved = resolveScheme(pref);
        const { activeWorldId, activePalette } = get();

        const runUpdate = () => {
          applyThemeToDom(nextResolved, activeWorldId, activePalette);
          set({ schemePref: pref, resolvedScheme: nextResolved });
        };

        // 支援 View Transitions API 時啟用絲滑過場
        if (typeof document !== 'undefined' && 'startViewTransition' in document) {
          (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(runUpdate);
        } else {
          runUpdate();
        }
      },

      syncRemoteSeasonTheme: async () => {
        const { schemePref } = get();
        const nextResolved = resolveScheme(schemePref);
        try {
          const res = await fetch('/config/season-theme.json');
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const cfg: SeasonThemeConfig = await res.json();

          // 營運/開發者專屬隱藏預覽參數 (?previewWorld=cny-2027)
          const params = new URLSearchParams(window.location.search);
          const previewId = params.get('previewWorld');

          let selected: WorldThemeSkin | undefined;
          let isSeasonal = false;

          if (previewId) {
            selected = cfg.schedules.find(s => s.id === previewId) || cfg.worlds[previewId];
            isSeasonal = cfg.schedules.some(s => s.id === previewId);
          }

          if (!selected) {
            const nowMs = Date.now();
            const activeSchedule = cfg.schedules.find(s => {
              const start = s.startAt ? Date.parse(s.startAt) : 0;
              const end = s.endAt ? Date.parse(s.endAt) : Infinity;
              return nowMs >= start && nowMs <= end;
            });
            if (activeSchedule) {
              selected = activeSchedule;
              isSeasonal = true;
            } else {
              selected = cfg.worlds[cfg.defaultWorld] || DEFAULT_SKIN;
            }
          }

          applyThemeToDom(nextResolved, selected.id, selected.palette);
          set({
            resolvedScheme: nextResolved,
            activeWorldId: selected.id,
            activeWorldSkin: selected,
            activePalette: selected.palette,
            isSeasonalEventActive: isSeasonal,
          });
        } catch {
          const { activeWorldId, activePalette } = get();
          applyThemeToDom(nextResolved, activeWorldId, activePalette);
          set({ resolvedScheme: nextResolved });
        }
      },
    }),
    {
      name: 'eatwhat-v2-theme',
      partialize: (state) => ({
        schemePref: state.schemePref,
        activeWorldId: state.activeWorldId,
        activeWorldSkin: state.activeWorldSkin,
        activePalette: state.activePalette,
      }),
    }
  )
);
