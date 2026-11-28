import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ColorSchemePref, SeasonThemeConfig, WorldPalette, WorldThemeSkin } from '@/shared/types';
import { BUILTIN_WORLD_SKINS, resolveBuiltinSkin, setActiveWorldSkinRef } from '@/shared/config/worldSkins';

const ENV_DEFAULT_SKIN = resolveBuiltinSkin(import.meta.env.VITE_APP_THEME as string | undefined);
setActiveWorldSkinRef(ENV_DEFAULT_SKIN);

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

function mergeSeasonalSkin(
  override: Partial<WorldThemeSkin> & { id: string; baseWorld?: string }
): WorldThemeSkin {
  const base = resolveBuiltinSkin(override.baseWorld || override.id);
  return {
    ...base,
    ...override,
    palette: { ...base.palette, ...(override.palette || {}) },
    images: { ...base.images, ...(override.images || {}) },
    buttons: { ...base.buttons, ...(override.buttons || {}) },
    modals: { ...base.modals, ...(override.modals || {}) },
    hotspotCoords: { ...base.hotspotCoords, ...(override.hotspotCoords || {}) },
  };
}

interface ThemeState {
  // 軸線 B：開放使用者控制的日夜明暗偏好
  schemePref: ColorSchemePref;
  resolvedScheme: 'light' | 'dark';

  // 軸線 A：營運端遠端排程控制的世界觀皮膚 (含 5 張大圖與精準按鈕座標，不開放用戶切換)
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
      activeWorldId: ENV_DEFAULT_SKIN.id,
      activeWorldSkin: ENV_DEFAULT_SKIN,
      activePalette: ENV_DEFAULT_SKIN.palette,
      isSeasonalEventActive: false,

      setSchemePref: (pref) => {
        const nextResolved = resolveScheme(pref);
        const { activeWorldId, activePalette } = get();

        const runUpdate = () => {
          applyThemeToDom(nextResolved, activeWorldId, activePalette);
          set({ schemePref: pref, resolvedScheme: nextResolved });
        };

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

          // 營運/開發者專屬預覽參數 (?previewWorld=theme1 | theme2 | theme3 | cny-2027)
          const params = new URLSearchParams(window.location.search);
          const previewId = params.get('previewWorld');

          let selected: WorldThemeSkin | undefined;
          let isSeasonal = false;

          if (previewId) {
            const sched = cfg.schedules.find((s) => s.id === previewId);
            if (sched) {
              selected = mergeSeasonalSkin(sched);
              isSeasonal = true;
            } else if (BUILTIN_WORLD_SKINS[previewId] || ['1', '2', '3', 'bikini', 'ghibli', 'goose'].includes(previewId)) {
              selected = resolveBuiltinSkin(previewId);
            }
          }

          if (!selected) {
            const nowMs = Date.now();
            const activeSchedule = cfg.schedules.find((s) => {
              const start = Date.parse(s.startAt);
              const end = Date.parse(s.endAt);
              return nowMs >= start && nowMs <= end;
            });
            if (activeSchedule) {
              selected = mergeSeasonalSkin(activeSchedule);
              isSeasonal = true;
            } else {
              const envOverride = import.meta.env.VITE_APP_THEME as string | undefined;
              selected = resolveBuiltinSkin(envOverride || cfg.defaultWorld);
            }
          }

          setActiveWorldSkinRef(selected);
          applyThemeToDom(nextResolved, selected.id, selected.palette);
          set({
            resolvedScheme: nextResolved,
            activeWorldId: selected.id,
            activeWorldSkin: selected,
            activePalette: selected.palette,
            isSeasonalEventActive: isSeasonal,
          });
        } catch {
          const fallback = resolveBuiltinSkin(get().activeWorldId);
          setActiveWorldSkinRef(fallback);
          applyThemeToDom(nextResolved, fallback.id, fallback.palette);
          set({
            resolvedScheme: nextResolved,
            activeWorldSkin: fallback,
            activePalette: fallback.palette,
          });
        }
      },
    }),
    {
      name: 'eatwhat-v2-theme',
      partialize: (state) => ({
        schemePref: state.schemePref,
        activeWorldId: state.activeWorldId,
        activePalette: state.activePalette,
      }),
    }
  )
);
