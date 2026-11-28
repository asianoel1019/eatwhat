import React, { useState, useMemo } from 'react';
import { MapPin, Navigation, Route } from 'lucide-react';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { useLocationStore } from '@/stores/useLocationStore';
import type { LocationPreset } from '@/shared/types';
import type { DistrictCatalogItem } from '@/shared/services/dataTilesService';

interface LocationCorridorSheetProps {
  isOpen: boolean;
  onClose: () => void;
  locations: LocationPreset[];
  districts: DistrictCatalogItem[];
  onSelectPreset: (loc: LocationPreset) => void;
  onAddPreset: (loc: LocationPreset) => void;
}

export const LocationCorridorSheet: React.FC<LocationCorridorSheetProps> = ({
  isOpen,
  onClose,
  locations,
  districts,
  onSelectPreset,
  onAddPreset,
}) => {
  const { currentLocationId, searchRadius, setSearchRadius, corridorConfig, setCorridorConfig } = useLocationStore();
  const [keyword, setKeyword] = useState('');
  const [locating, setLocating] = useState(false);

  const matchedDistricts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return districts.slice(0, 8);
    return districts.filter((d) => d.n.toLowerCase().includes(q) || d.city.includes(q) || d.d.includes(q)).slice(0, 10);
  }, [districts, keyword]);

  const handleGps = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const preset: LocationPreset = {
          id: `gps-${Date.now()}`,
          name: '📍 目前 GPS 位置',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
          radiusMeters: searchRadius,
        };
        onAddPreset(preset);
        setLocating(false);
        onClose();
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="📍 定位、商圈與 A ➔ B 順路走廊">
      <div className="space-y-4">
        <button
          type="button"
          onClick={handleGps}
          disabled={locating}
          className="brand-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-extrabold"
        >
          <Navigation size={15} />
          <span>{locating ? '正在取得 GPS 座標...' : '📍 使用目前 GPS 定位'}</span>
        </button>

        {/* 搜尋半徑 */}
        <div className="space-y-1.5">
          <div className="text-xs font-extrabold">📏 搜尋半徑：{searchRadius}m</div>
          <div className="grid grid-cols-4 gap-2">
            {[400, 800, 1200, 2000].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSearchRadius(r)}
                className="surface-card rounded-xl py-2 text-xs font-bold"
                style={{
                  borderColor: searchRadius === r ? 'var(--brand-primary)' : 'var(--border-subtle)',
                  color: searchRadius === r ? 'var(--brand-primary)' : 'var(--text-sub)',
                }}
              >
                {r}m
              </button>
            ))}
          </div>
        </div>

        {/* 🛵 A ➔ B 下班順路買回家走廊 */}
        {locations.length >= 2 && (
          <div className="surface-card space-y-2.5 rounded-2xl p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-400">
                <Route size={15} />
                <span>🛵 下班順路走廊 (A ➔ B)</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCorridorConfig({
                    enabled: !corridorConfig.enabled,
                    fromLocId: corridorConfig.fromLocId || locations[0].id,
                    toLocId: corridorConfig.toLocId || locations[1].id,
                  })
                }
                className="rounded-full px-3 py-1 text-[11px] font-extrabold text-white"
                style={{ backgroundColor: corridorConfig.enabled ? '#0ea5e9' : '#475569' }}
              >
                {corridorConfig.enabled ? '已開啟' : '關閉中'}
              </button>
            </div>
            {corridorConfig.enabled && (
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={corridorConfig.fromLocId}
                  onChange={(e) => setCorridorConfig({ ...corridorConfig, fromLocId: e.target.value })}
                  className="surface-card rounded-xl px-2.5 py-2 text-xs"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      起點：{l.name}
                    </option>
                  ))}
                </select>
                <select
                  value={corridorConfig.toLocId}
                  onChange={(e) => setCorridorConfig({ ...corridorConfig, toLocId: e.target.value })}
                  className="surface-card rounded-xl px-2.5 py-2 text-xs"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      終點：{l.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* 全台 619 商圈快搜 */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold">🗺️ 快搜全台 619 熱門商圈</div>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="輸入地標，例：板橋、逢甲、信義、台南..."
            className="surface-card w-full rounded-xl px-3 py-2.5 text-xs outline-none"
          />
          <div className="max-h-48 space-y-1.5 overflow-y-auto">
            {matchedDistricts.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  const preset: LocationPreset = {
                    id: `dist-${d.id}`,
                    name: d.n.slice(0, 12),
                    latitude: d.lat,
                    longitude: d.lng,
                    address: `${d.city}${d.d}`,
                    radiusMeters: d.r || 800,
                  };
                  onAddPreset(preset);
                  onClose();
                }}
                className="surface-card flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs"
              >
                <span className="truncate font-bold">{d.n}</span>
                <span className="shrink-0 text-[10px]" style={{ color: 'var(--text-sub)' }}>
                  {d.city}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 已儲存地點 */}
        {locations.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold">⭐ 我的常用地點</div>
            <div className="flex flex-wrap gap-1.5">
              {locations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    onSelectPreset(loc);
                    onClose();
                  }}
                  className="surface-card flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold"
                  style={{
                    borderColor: loc.id === currentLocationId ? 'var(--brand-primary)' : 'var(--border-subtle)',
                  }}
                >
                  <MapPin size={11} />
                  <span>{loc.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
