import React, { useEffect, useState, useCallback, useMemo, useRef, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Dices, Navigation, Sparkles, Map as MapIcon, List, Copy, Check, Wand2, Share2, LocateFixed } from 'lucide-react';
import { buildLineShareUrl, getOrCreatePlayerId, getSavedPlayerName } from '@/shared/sync/useBattleRoom';
import { fetchManifestV2, loadNearbyGeohashStores, type DistrictCatalogItem } from '@/shared/services/dataTilesService';
import { fetchLocalWeather } from '@/shared/services/weatherService';
import { calculateCorridorDetourMeters, openGoogleMapsNavigation } from '@/shared/services/geoService';
import { db, dbService } from '@/shared/db';
import { useLocationStore } from '@/stores/useLocationStore';
import { useFilterStore } from '@/stores/useFilterStore';
import { useSessionStore } from '@/stores/useSessionStore';
import { SkeletonCard } from '@/shared/ui/SkeletonCard';
import { SwipeableStoreCard } from './components/SwipeableStoreCard';
import { LocationCorridorSheet } from './components/LocationCorridorSheet';
import { StoreDetailSheet } from '@/features/store-detail/StoreDetailSheet';
import {
  pickPlanBNearbyStores,
  pickSingleReplacement,
  pickThreeStores,
  type AiMoodFilter,
} from './recommendationEngine';
import { formatShareDecisionText } from '@/shared/utils/pocketShare';
import { parseMoodPromptLocalOrAi } from '@/shared/services/aiService';
import { triggerNativeHaptic } from '@/shared/native/bridge';
import type { LocationPreset, MealTime, Store } from '@/shared/types';

const MiniMapView = lazy(() => import('./components/MiniMapView'));

const DEFAULT_LOCATION: LocationPreset = {
  id: 'default-banqiao',
  name: '板橋新板生活圈',
  latitude: 25.0085,
  longitude: 121.4595,
  address: '新北市板橋區',
  radiusMeters: 800,
};

export const RecommendPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    currentLocationId,
    setCurrentLocationId,
    searchRadius,
    corridorConfig,
    isLocationSheetOpen,
    setLocationSheetOpen,
  } = useLocationStore();
  const {
    selectedMealTime,
    setSelectedMealTime,
    selectedCuisine,
    setSelectedCuisine,
    onlyOpenNow,
    toggleOnlyOpenNow,
    isLateNightRadar,
    toggleLateNightRadar,
    weather,
    setWeather,
  } = useFilterStore();
  const {
    recommendations,
    setRecommendations,
    decidedStore,
    setDecidedStore,
    planBOriginName,
    setPlanBOriginName,
    antiFatigueHint,
    setAntiFatigueHint,
  } = useSessionStore();

  const savedLocations = useLiveQuery(() => db.locations.toArray(), []) ?? [];
  const allDbStores = useLiveQuery(() => db.stores.toArray(), []) ?? [];

  const [pool, setPool] = useState<Store[]>([]);
  const [districts, setDistricts] = useState<DistrictCatalogItem[]>([]);
  const [recentEatenCuisines, setRecentEatenCuisines] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [detailStore, setDetailStore] = useState<Store | null>(null);
  const [copiedDecision, setCopiedDecision] = useState(false);
  const [gpsPromptDismissed, setGpsPromptDismissed] = useState(false);
  const [isQuickLocating, setIsQuickLocating] = useState(false);

  // Phase 2 AI 一句話情境輸入 (預設精簡單行，聚焦時展開快捷晶片，把推薦卡片拉回首屏！)
  const [moodPrompt, setMoodPrompt] = useState('');
  const [isAiExpanded, setIsAiExpanded] = useState(false);
  const [aiFilter, setAiFilter] = useState<AiMoodFilter | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const activeLocation = useMemo(() => {
    return savedLocations.find((l) => l.id === currentLocationId) || savedLocations[0] || DEFAULT_LOCATION;
  }, [savedLocations, currentLocationId]);

  const hydratedPool = useMemo(() => {
    const dbMap = new Map(allDbStores.map((s) => [s.id, s]));
    const fromLoc = corridorConfig.enabled ? savedLocations.find((l) => l.id === corridorConfig.fromLocId) : undefined;
    const toLoc = corridorConfig.enabled ? savedLocations.find((l) => l.id === corridorConfig.toLocId) : undefined;

    return pool.map((s) => {
      const merged = dbMap.get(s.id) ? { ...s, ...dbMap.get(s.id)!, distanceMeters: s.distanceMeters } : s;
      if (fromLoc && toLoc) {
        const { detourMeters } = calculateCorridorDetourMeters(
          fromLoc.latitude,
          fromLoc.longitude,
          toLoc.latitude,
          toLoc.longitude,
          merged.latitude,
          merged.longitude
        );
        return { ...merged, distanceMeters: detourMeters };
      }
      return merged;
    });
  }, [pool, allDbStores, corridorConfig, savedLocations]);

  const availableCuisines = useMemo(() => {
    const set = new Set<string>();
    hydratedPool.forEach((s) => s.cuisineTypes.forEach((c) => set.add(c)));
    return ['all', ...Array.from(set).slice(0, 12)];
  }, [hydratedPool]);

  const runRecommend = useCallback(
    (sourceList: Store[], overrideAi?: AiMoodFilter | null) => {
      if (sourceList.length === 0) return;
      setPlanBOriginName(null);
      const res = pickThreeStores(sourceList, {
        mealTime: selectedMealTime,
        cuisine: selectedCuisine,
        onlyOpenNow,
        isLateNightRadar,
        maxDistanceMeters: searchRadius,
        recentPickedIds: recommendations.map((r) => r.id),
        recentEatenCuisines,
        weather,
        aiFilter: overrideAi !== undefined ? overrideAi : aiFilter,
      });
      setRecommendations(res.recommendations);
      setAntiFatigueHint(res.antiFatigueHint || res.weatherHint || null);
    },
    [
      selectedMealTime,
      selectedCuisine,
      onlyOpenNow,
      isLateNightRadar,
      searchRadius,
      recommendations,
      recentEatenCuisines,
      weather,
      aiFilter,
      setPlanBOriginName,
      setRecommendations,
      setAntiFatigueHint,
    ]
  );

  // 初始化載入 Geohash 9 宮格 + Open-Meteo 天氣 + 近 3 天味蕾記憶
  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const [manifest, tileRes, weatherRes, logs] = await Promise.all([
        fetchManifestV2(),
        loadNearbyGeohashStores(activeLocation.latitude, activeLocation.longitude, Math.max(searchRadius * 1.5, 1500)),
        fetchLocalWeather(activeLocation.latitude, activeLocation.longitude),
        dbService.getRecentLogs(6),
      ]);
      if (!alive) return;

      if (manifest?.districts) setDistricts(manifest.districts);
      if (weatherRes) setWeather(weatherRes);
      const eaten = Array.from(new Set(logs.flatMap((l) => l.chosenCuisines || [])));
      setRecentEatenCuisines(eaten);

      setPool(tileRes.stores);
      if (tileRes.stores.length > 0) {
        await dbService.upsertStoresFromTiles(tileRes.stores.slice(0, 120));
        const res = pickThreeStores(tileRes.stores, {
          mealTime: selectedMealTime,
          cuisine: selectedCuisine,
          onlyOpenNow,
          isLateNightRadar,
          maxDistanceMeters: searchRadius,
          recentEatenCuisines: eaten,
          weather: weatherRes,
          aiFilter,
        });
        setRecommendations(res.recommendations);
        setAntiFatigueHint(res.antiFatigueHint || res.weatherHint || null);
      }
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLocation.latitude, activeLocation.longitude, searchRadius]);

  // 修復 UX Bug #3：切換營業中、餐期、深夜食堂或菜系時，立即自動重新抽籤！
  const isFirstFilterMount = useRef(true);
  useEffect(() => {
    if (isFirstFilterMount.current) {
      isFirstFilterMount.current = false;
      return;
    }
    if (!loading && hydratedPool.length > 0) {
      runRecommend(hydratedPool);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMealTime, onlyOpenNow, isLateNightRadar, selectedCuisine]);

  const handleQuickGpsBanner = () => {
    if (!navigator.geolocation) {
      setLocationSheetOpen(true);
      return;
    }
    setIsQuickLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const preset: LocationPreset = {
          id: `gps-${Date.now()}`,
          name: '📍 目前 GPS 位置',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
          radiusMeters: searchRadius,
        };
        await dbService.saveLocation(preset);
        setCurrentLocationId(preset.id);
        setIsQuickLocating(false);
      },
      () => {
        setIsQuickLocating(false);
        setLocationSheetOpen(true);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleDecide = async (store: Store) => {
    triggerNativeHaptic('success');
    setDecidedStore(store);
    await dbService.recordDecisionLog(
      store,
      activeLocation.id,
      recommendations.map((r) => r.id)
    );
  };

  const handlePlanBRescue = (failedStore: Store) => {
    triggerNativeHaptic('medium');
    const rescues = pickPlanBNearbyStores(failedStore, hydratedPool, selectedMealTime);
    if (rescues.length > 0) {
      setRecommendations(rescues);
      setPlanBOriginName(failedStore.name);
      setDecidedStore(null);
    } else {
      setDecidedStore(null);
      runRecommend(hydratedPool);
    }
  };

  const handleSwipeSkip = (idx: number) => {
    triggerNativeHaptic('light');
    const next = pickSingleReplacement(recommendations, idx, hydratedPool, {
      mealTime: selectedMealTime,
      cuisine: selectedCuisine,
      onlyOpenNow,
      isLateNightRadar,
      maxDistanceMeters: searchRadius,
      recentEatenCuisines,
      weather,
      aiFilter,
    });
    setRecommendations(next);
  };

  const handleAiMoodSubmit = async (customText?: string) => {
    const query = (customText ?? moodPrompt).trim();
    if (!query) return;
    setIsAiThinking(true);
    const parsed = await parseMoodPromptLocalOrAi(query);
    setAiFilter(parsed);
    setIsAiThinking(false);
    setIsAiExpanded(false);
    runRecommend(hydratedPool, parsed);
  };

  const handleQuickLineGroupBattle = async () => {
    const candidates = hydratedPool.slice(0, 6);
    if (candidates.length < 2) {
      navigate('/play/battle');
      return;
    }
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostId: getOrCreatePlayerId(),
          hostName: getSavedPlayerName() || '揪團房主',
          candidates,
        }),
      });
      if (res.ok) {
        const room = (await res.json()) as { roomCode: string; candidates: Store[] };
        window.open(buildLineShareUrl(room.roomCode, room.candidates.length), '_blank', 'noopener,noreferrer');
        navigate(`/play/battle?room=${room.roomCode}`);
        return;
      }
    } catch {
      // 若未啟動 room-server，平滑導向共決頁
    }
    navigate('/play/battle');
  };

  const corridorPoints = useMemo(() => {
    if (!corridorConfig.enabled) return null;
    const fromLoc = savedLocations.find((l) => l.id === corridorConfig.fromLocId);
    const toLoc = savedLocations.find((l) => l.id === corridorConfig.toLocId);
    if (!fromLoc || !toLoc) return null;
    return [
      { lat: fromLoc.latitude, lng: fromLoc.longitude },
      { lat: toLoc.latitude, lng: toLoc.longitude },
    ] as [{ lat: number; lng: number }, { lat: number; lng: number }];
  }, [corridorConfig, savedLocations]);

  return (
    <div className="space-y-3">
      {/* 首次無定位提示條 (讓非板橋用戶 1 秒知道可切換定位) */}
      {savedLocations.length === 0 && !gpsPromptDismissed && (
        <div
          className="surface-card flex items-center justify-between gap-2 rounded-2xl px-3 py-2 text-xs"
          style={{ borderColor: 'var(--brand-primary)' }}
        >
          <button
            type="button"
            onClick={handleQuickGpsBanner}
            disabled={isQuickLocating}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left font-bold"
          >
            <LocateFixed size={14} style={{ color: 'var(--brand-primary)' }} className="shrink-0" />
            <span className="truncate">
              {isQuickLocating ? '正在定位中...' : '目前為預設板橋商圈 · 點我 1 秒切換至你的目前位置'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setGpsPromptDismissed(true)}
            className="shrink-0 text-[10px] opacity-60"
          >
            ✕
          </button>
        </div>
      )}

      {/* 四宮格玩法快切膠囊列 */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => navigate('/play/wheel')}
          className="surface-card flex flex-col items-center gap-0.5 rounded-2xl py-2 transition active:scale-95"
        >
          <span className="text-base">🎡</span>
          <span className="text-[11px] font-extrabold">轉盤盲盒</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/play/battle')}
          className="surface-card flex flex-col items-center gap-0.5 rounded-2xl py-2 transition active:scale-95"
        >
          <span className="text-base">⚔️</span>
          <span className="text-[11px] font-extrabold">多人共決</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/play/crawl')}
          className="surface-card flex flex-col items-center gap-0.5 rounded-2xl py-2 transition active:scale-95"
        >
          <span className="text-base">🏃‍♂️</span>
          <span className="text-[11px] font-extrabold">4站馬拉松</span>
        </button>
        <button
          type="button"
          onClick={toggleLateNightRadar}
          className="surface-card flex flex-col items-center gap-0.5 rounded-2xl py-2 transition active:scale-95"
          style={{
            borderColor: isLateNightRadar ? '#ec4899' : 'var(--border-subtle)',
            color: isLateNightRadar ? '#f472b6' : 'var(--text-main)',
          }}
        >
          <span className="text-base">🏮</span>
          <span className="text-[11px] font-extrabold">{isLateNightRadar ? '深夜開啟' : '深夜食堂'}</span>
        </button>
      </div>

      {/* 精簡單行 AI 情境膠囊（聚焦時才展開 4 顆快捷晶片，釋放首屏空間給推薦卡片） */}
      <div className="surface-card space-y-2 rounded-2xl px-3 py-2">
        <div className="flex items-center gap-2">
          <Wand2 size={14} style={{ color: 'var(--brand-primary)' }} className="shrink-0" />
          <input
            type="text"
            value={moodPrompt}
            onFocus={() => setIsAiExpanded(true)}
            onChange={(e) => setMoodPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAiMoodSubmit()}
            placeholder="告訴 AI 心情條件（例：下雨近一點、200內喝熱湯）"
            className="flex-1 bg-transparent text-xs outline-none"
          />
          <button
            type="button"
            onClick={() => handleAiMoodSubmit()}
            disabled={isAiThinking}
            className="brand-btn rounded-xl px-2.5 py-1 text-[11px] font-extrabold"
          >
            {isAiThinking ? '...' : '問 AI'}
          </button>
        </div>

        {isAiExpanded && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pt-0.5">
            {['🌧️ 下雨近一點', '💸 便宜吃飽', '🍲 想喝熱湯', '🥗 清爽無負擔'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setMoodPrompt(chip);
                  handleAiMoodSubmit(chip);
                }}
                className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-sub)' }}
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {aiFilter?.aiComment && (
          <div
            className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-1 text-[11px] font-bold"
            style={{ backgroundColor: 'var(--accent-amber-bg)', color: 'var(--accent-amber)' }}
          >
            <span>✨ {aiFilter.aiComment}</span>
            <button
              type="button"
              onClick={() => {
                setAiFilter(null);
                setMoodPrompt('');
                runRecommend(hydratedPool, null);
              }}
              className="shrink-0 underline"
            >
              清除
            </button>
          </div>
        )}
      </div>

      {/* 橫向菜系快篩 */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
        {availableCuisines.map((c) => {
          const active = selectedCuisine === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCuisine(c)}
              className="shrink-0 rounded-full px-3 py-1 text-xs font-bold transition"
              style={{
                backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-card)',
                color: active ? '#fff' : 'var(--text-sub)',
              }}
            >
              {c === 'all' ? '✨ 全部菜系' : c}
            </button>
          );
        })}
      </div>

      {/* 決定吃這家橫幅 + Plan B 200m 秒速救援 */}
      {decidedStore && (
        <div
          className="space-y-2.5 rounded-2xl p-3.5 text-white"
          style={{ background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-black">👍 今天決定吃「{decidedStore.name}」</div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(formatShareDecisionText(decidedStore)).catch(() => {});
                  setCopiedDecision(true);
                  setTimeout(() => setCopiedDecision(false), 2000);
                }}
                className="flex items-center gap-1 rounded-xl bg-black/25 px-2.5 py-1.5 text-[11px] font-bold"
              >
                {copiedDecision ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedDecision ? '已複製' : '召集令'}</span>
              </button>
              <button
                type="button"
                onClick={() => openGoogleMapsNavigation(decidedStore)}
                className="flex items-center gap-1 rounded-xl bg-white/25 px-2.5 py-1.5 text-[11px] font-bold"
              >
                <Navigation size={12} />
                <span>導航</span>
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/20 pt-2 text-[11px]">
            <span>🚨 客滿或臨時公休？</span>
            <button
              type="button"
              onClick={() => handlePlanBRescue(decidedStore)}
              className="rounded-full bg-black/35 px-3 py-1 font-extrabold text-amber-200"
            >
              😱 秒換 200m 內 Plan B
            </button>
          </div>
        </div>
      )}

      {planBOriginName && (
        <div
          className="rounded-2xl border px-3.5 py-2.5 text-xs font-bold"
          style={{
            backgroundColor: 'var(--accent-amber-bg)',
            borderColor: 'var(--accent-amber)',
            color: 'var(--accent-amber)',
          }}
        >
          🚑 已啟動 200m 緊急救援！為您推薦「{planBOriginName}」隔壁走路 3 分鐘內的營業備案：
        </div>
      )}

      {/* 舞台標題 + 營業中/餐期/地圖精簡整合列 */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-sm font-extrabold">
            <Sparkles size={15} style={{ color: 'var(--brand-primary)' }} />
            <span>{planBOriginName ? '隔壁救援備案' : '精選 3 間推薦'}</span>
          </div>
          {antiFatigueHint && (
            <p className="truncate text-[10px]" style={{ color: 'var(--text-sub)' }}>
              🧬 {antiFatigueHint}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleOnlyOpenNow}
            className="surface-card rounded-full px-2 py-1 text-[10px] font-bold"
            style={{
              borderColor: onlyOpenNow ? '#10b981' : 'var(--border-subtle)',
              color: onlyOpenNow ? '#10b981' : 'var(--text-sub)',
            }}
          >
            {onlyOpenNow ? '🟢 營業中' : '⚪ 含休息'}
          </button>
          <select
            value={selectedMealTime}
            onChange={(e) => setSelectedMealTime(e.target.value as MealTime | 'all')}
            className="surface-card rounded-full px-2 py-1 text-[10px] font-bold outline-none"
          >
            <option value="all">不限</option>
            <option value="breakfast">🍳早</option>
            <option value="lunch">🍱午</option>
            <option value="teatime">☕茶</option>
            <option value="dinner">🍲晚</option>
            <option value="late_night">🍢宵</option>
          </select>
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === 'list' ? 'map' : 'list'))}
            className="surface-card flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold"
          >
            {viewMode === 'list' ? <MapIcon size={12} /> : <List size={12} />}
            <span>{viewMode === 'list' ? '地圖' : '列表'}</span>
          </button>
        </div>
      </div>

      {/* 主視覺：列表滑動卡片 OR 懶載入迷你地圖 */}
      {loading ? (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : viewMode === 'map' ? (
        <Suspense fallback={<SkeletonCard />}>
          <MiniMapView
            center={{ lat: activeLocation.latitude, lng: activeLocation.longitude }}
            stores={recommendations}
            corridorPoints={corridorPoints}
            onSelectStore={(s) => setDetailStore(s)}
          />
        </Suspense>
      ) : (
        <div className="space-y-3">
          {recommendations.map((store, idx) => (
            <SwipeableStoreCard
              key={store.id}
              store={store}
              rank={idx + 1}
              isDecided={decidedStore?.id === store.id}
              isCorridorMode={corridorConfig.enabled}
              onDecide={handleDecide}
              onSwipeSkip={() => handleSwipeSkip(idx)}
              onOpenDetail={(s) => setDetailStore(s)}
            />
          ))}
          <p className="text-center text-[10px]" style={{ color: 'var(--text-muted)' }}>
            💡 提示：手機上右滑卡片「就吃這家」、左滑「單獨換掉這張」
          </p>
        </div>
      )}

      {/* 換一批 + 一鍵丟 LINE 群組揪投票 */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleQuickLineGroupBattle}
          disabled={loading || hydratedPool.length < 2}
          className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#06C755] py-3.5 text-xs font-black text-white shadow-lg transition active:scale-[0.98] disabled:opacity-50"
        >
          <Share2 size={15} />
          <span>LINE 揪投票</span>
        </button>
        <button
          type="button"
          onClick={() => {
            triggerNativeHaptic('medium');
            setDecidedStore(null);
            runRecommend(hydratedPool);
          }}
          disabled={loading || hydratedPool.length === 0}
          className="brand-btn col-span-2 flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black transition active:scale-[0.98] disabled:opacity-50"
        >
          <Dices size={18} />
          <span>🎲 都不想吃？換一批！</span>
        </button>
      </div>

      {/* Bottom Sheets */}
      <StoreDetailSheet store={detailStore} onClose={() => setDetailStore(null)} onDecide={handleDecide} />

      <LocationCorridorSheet
        isOpen={isLocationSheetOpen}
        onClose={() => setLocationSheetOpen(false)}
        locations={savedLocations}
        districts={districts}
        onSelectPreset={(loc) => setCurrentLocationId(loc.id)}
        onAddPreset={async (loc) => {
          await dbService.saveLocation(loc);
          setCurrentLocationId(loc.id);
        }}
      />
    </div>
  );
};

export default RecommendPage;
