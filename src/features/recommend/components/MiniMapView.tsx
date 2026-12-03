import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Store } from '@/shared/types';

interface MiniMapViewProps {
  center: { lat: number; lng: number };
  stores: Store[];
  corridorPoints?: [{ lat: number; lng: number }, { lat: number; lng: number }] | null;
  onSelectStore: (store: Store) => void;
}

/**
 * 2.0 懶載入迷你互動地圖 (支援 #1/#2/#3 發光標記與 A ➔ B 順路走廊連線)
 */
export const MiniMapView: React.FC<MiniMapViewProps> = ({ center, stores, corridorPoints, onSelectStore }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, { zoomControl: false }).setView([center.lat, center.lng], 15);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(mapRef.current);
    }

    const map = mapRef.current;
    map.setView([center.lat, center.lng], 15);

    const layerGroup = L.layerGroup().addTo(map);

    // 目前中心點
    L.circleMarker([center.lat, center.lng], {
      radius: 7,
      fillColor: '#38bdf8',
      color: '#ffffff',
      weight: 2,
      fillOpacity: 1,
    })
      .bindPopup('📍 目前位置')
      .addTo(layerGroup);

    // 若啟用順路走廊，畫出 A ➔ B 路徑線
    if (corridorPoints) {
      L.polyline(
        [
          [corridorPoints[0].lat, corridorPoints[0].lng],
          [corridorPoints[1].lat, corridorPoints[1].lng],
        ],
        { color: '#38bdf8', weight: 4, dashArray: '8 6', opacity: 0.85 }
      ).addTo(layerGroup);
    }

    // 標註推薦店家 #1, #2, #3
    stores.forEach((store, idx) => {
      const icon = L.divIcon({
        className: 'eatwhat-map-pin',
        html: `<div style="background:#ff6433;color:#fff;width:28px;height:28px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.4);">#${idx + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([store.latitude, store.longitude], { icon })
        .on('click', () => onSelectStore(store))
        .addTo(layerGroup);
    });

    return () => {
      layerGroup.remove();
    };
  }, [center.lat, center.lng, stores, corridorPoints, onSelectStore]);

  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className="surface-card overflow-hidden rounded-2xl">
      <div ref={containerRef} className="h-72 w-full" />
      <div className="no-scrollbar flex gap-2 overflow-x-auto p-3">
        {stores.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelectStore(s)}
            className="surface-card shrink-0 rounded-xl px-3 py-2 text-left text-xs"
          >
            <div className="font-extrabold">
              #{idx + 1} {s.name}
            </div>
            <div className="text-[10px]" style={{ color: 'var(--text-sub)' }}>
              ⭐ {s.rating.toFixed(1)} · 約 {s.distanceMeters ?? 0}m
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default MiniMapView;
