import React, { useState, useMemo } from 'react';
import { 
  COFFEE_ISLANDS, 
  COFFEE_HOPPING_ROUTES, 
  NOMAD_PRESETS,
  CAFFEINE_ROULETTE,
  DESSERT_FORTUNES,
  NOMAD_AVOID_TRAPS,
  type CoffeeIslandId,
  type CoffeeStop
} from '../data/coffeeHoppingData';
import { openGoogleMapsNavigation } from '@/shared/services/geoService';
import { triggerHaptic } from '@/shared/native/bridge';
import { getCurrentTheme, getCoffeeZoneName, getCoffeeCoords } from '@/shared/config/worldSkins';
import { 
  X, Star, ExternalLink, Dices, 
  ArrowLeft, ChevronRight, ChevronDown, 
  AlertCircle
} from 'lucide-react';

interface CafeHoppingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterEatWhat: () => void;
  onLocateNearbySockets?: () => void;
}

export const CafeHoppingModal: React.FC<CafeHoppingModalProps> = ({
  isOpen,
  onClose,
  onEnterEatWhat,
  onLocateNearbySockets,
}) => {
  // 視圖層級：'map' (六島全景地圖) | 'routes' (特定島嶼路線清單) | 'nomad' (遊牧島痛點避難所)
  const [viewLevel, setViewLevel] = useState<'map' | 'routes' | 'nomad'>('map');
  const [activeIsland, setActiveIsland] = useState<CoffeeIslandId>('cold_brew');
  const [selectedRouteId, setSelectedRouteId] = useState<string>('nb_chifeng');
  const [isRoutePickerOpen, setIsRoutePickerOpen] = useState(false);

  // 遊牧島專用狀態
  const [activeNomadFilter, setActiveNomadFilter] = useState<string>('sockets');
  const [drawnDrink, setDrawnDrink] = useState<typeof CAFFEINE_ROULETTE[0] | null>(null);
  const [drawnDessert, setDrawnDessert] = useState<typeof DESSERT_FORTUNES[0] | null>(null);

  // 目前島嶼的 10 條路線清單
  const currentIslandRoutes = useMemo(() => {
    return COFFEE_HOPPING_ROUTES.filter(r => r.island === activeIsland);
  }, [activeIsland]);

  // 目前選定的路線物件
  const activeRoute = useMemo(() => {
    return (
      COFFEE_HOPPING_ROUTES.find(r => r.id === selectedRouteId) ||
      currentIslandRoutes[0] ||
      COFFEE_HOPPING_ROUTES[0]
    );
  }, [selectedRouteId, currentIslandRoutes]);

  // 遊牧島依篩選條件篩選出的推薦店家列表
  const nomadFilteredStops = useMemo(() => {
    const allStops: { stop: CoffeeStop; routeTitle: string; city: string }[] = [];
    COFFEE_HOPPING_ROUTES.forEach(route => {
      route.stops.forEach(stop => {
        allStops.push({ stop, routeTitle: route.title, city: route.city });
      });
    });

    switch (activeNomadFilter) {
      case 'sockets':
        return allStops.filter(s => s.stop.sockets === '全座皆有' || s.stop.sockets === '多數座位');
      case 'notime':
        return allStops.filter(s => s.stop.timeLimit === '保證不限時');
      case 'quiet':
        return allStops.filter(s => s.stop.quietLevel === '極致安靜(圖書館級)');
      case 'ergo':
        return allStops.filter(s => s.stop.ergonomics === '寬敞木質長桌' || s.stop.ergonomics === '標準人體工學桌椅');
      case 'cats':
        return allStops.filter(s => s.stop.hasCatOrDog);
      case 'midnight':
        return allStops.filter(s => s.stop.isMidnight);
      default:
        return allStops.slice(0, 15);
    }
  }, [activeNomadFilter]);

  if (!isOpen) return null;

  // 點選地圖上的島嶼進入
  const handleSelectIsland = (islandId: CoffeeIslandId) => {
    triggerHaptic('medium');
    if (islandId === 'nomad') {
      setViewLevel('nomad');
      return;
    }

    setActiveIsland(islandId);
    setIsRoutePickerOpen(false);
    const firstRoute = COFFEE_HOPPING_ROUTES.find(r => r.island === islandId);
    if (firstRoute) {
      setSelectedRouteId(firstRoute.id);
    }
    setViewLevel('routes');
  };

  // 全島 50 條路線隨機抽籤
  const handleRandomAnywhere = () => {
    triggerHaptic('roll');
    const randomRoute = COFFEE_HOPPING_ROUTES[Math.floor(Math.random() * COFFEE_HOPPING_ROUTES.length)];
    if (randomRoute) {
      setActiveIsland(randomRoute.island);
      setSelectedRouteId(randomRoute.id);
      setIsRoutePickerOpen(false);
      setViewLevel('routes');
    }
  };

  // 抽一杯今日咖啡因 & 甜點籤
  const handleRollCaffeine = () => {
    triggerHaptic('roll');
    const randomDrink = CAFFEINE_ROULETTE[Math.floor(Math.random() * CAFFEINE_ROULETTE.length)];
    const randomDessert = DESSERT_FORTUNES[Math.floor(Math.random() * DESSERT_FORTUNES.length)];
    setDrawnDrink(randomDrink);
    setDrawnDessert(randomDessert);
  };

  const islandMeta = COFFEE_ISLANDS[activeIsland];

  return (
    <div 
      className="fullscreen-portal-modal" 
      onClick={e => e.stopPropagation()}
      style={{
        background: 'linear-gradient(180deg, #181310 0%, #0d0a08 100%)',
        color: '#fdfbf7',
        overflow: 'hidden',
      }}
    >
      {/* ========================================================
          視圖 1: 海綿寶寶風格六座咖啡跳島全景地圖 (Level 1: Map View)
          ======================================================== */}
      {viewLevel === 'map' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div 
            style={{
              padding: '14px 18px',
              borderBottom: '1px solid rgba(245, 158, 11, 0.25)',
              background: 'linear-gradient(135deg, rgba(30, 20, 15, 0.95), rgba(45, 28, 20, 0.95))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 26, filter: 'drop-shadow(0 2px 8px rgba(245,158,11,0.5))' }}>☕</span>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <h2 style={{ fontSize: 17, fontWeight: 900, color: '#fef3c7', margin: 0 }}>
                    {getCurrentTheme().modals.cafe.title}
                  </h2>
                </div>
                <p style={{ fontSize: 11, color: '#d97706', margin: '2px 0 0 0' }}>
                  {getCurrentTheme().modals.cafe.subtitle}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={handleRandomAnywhere}
                style={{
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 18,
                  padding: '6px 12px',
                  fontSize: 11,
                  fontWeight: 900,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  boxShadow: '0 2px 10px rgba(217, 119, 6, 0.4)',
                }}
                title="全台 50 條隨機抽籤"
              >
                <Dices size={14} />
                <span>{getCurrentTheme().modals.cafe.randomBtn}</span>
              </button>

              <button 
                className="icon-btn" 
                onClick={onClose} 
                title="關閉"
                style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* 地圖可互動畫布 */}
          <div 
            style={{
              flex: 1,
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#091522',
            }}
          >
            <div 
              style={{
                position: 'relative',
                height: '100%',
                maxHeight: '100%',
                aspectRatio: '9 / 16',
                maxWidth: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img 
                src={getCurrentTheme().images.coffee}
                alt="全台咖啡島地圖"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  userSelect: 'none',
                  filter: 'contrast(1.03) saturate(1.05)',
                  display: 'block',
                }}
              />

              {/* 6 大島嶼互動膠囊按鈕 (懸浮按鈕標籤) */}
              {(Object.keys(COFFEE_ISLANDS) as CoffeeIslandId[]).map(islandId => {
                const meta = COFFEE_ISLANDS[islandId];
                const isNomad = islandId === 'nomad';

                const coords = getCoffeeCoords(islandId, meta.mapCoords);

                return (
                  <button
                    key={islandId}
                    onClick={() => handleSelectIsland(islandId)}
                    style={{
                      position: 'absolute',
                      top: coords.top,
                      left: coords.left,
                      transform: 'translate(-50%, -50%)',
                      background: isNomad 
                        ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.95), rgba(126, 34, 206, 0.95))'
                        : 'rgba(15, 12, 10, 0.92)',
                      border: isNomad 
                        ? '2.5px solid #f3e8ff'
                        : `2px solid ${meta.accentColor}`,
                      borderRadius: '24px',
                      padding: isNomad ? '6px 14px' : '5px 11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      color: '#ffffff',
                      cursor: 'pointer',
                      boxShadow: isNomad 
                        ? '0 4px 20px rgba(168, 85, 247, 0.8), 0 0 14px rgba(255,255,255,0.6)'
                        : `0 4px 14px rgba(0,0,0,0.8), 0 0 10px ${meta.accentColor}66`,
                      backdropFilter: 'blur(8px)',
                      transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      zIndex: isNomad ? 30 : 20,
                    }}
                    title={meta.description}
                  >
                    <span style={{ fontSize: isNomad ? 17 : 14 }}>{meta.icon}</span>
                    <span style={{ fontSize: isNomad ? 12 : 11, fontWeight: 900, whiteSpace: 'nowrap', textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                      {getCoffeeZoneName(islandId)}
                    </span>
                    <ChevronRight size={13} color={isNomad ? '#e9d5ff' : meta.accentColor} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          視圖 2: 五大島嶼路線清單與詳情 (Level 2: Island Routes)
          ======================================================== */}
      {viewLevel === 'routes' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div 
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid rgba(245, 158, 11, 0.25)',
              background: 'linear-gradient(135deg, rgba(28, 18, 12, 0.98), rgba(40, 24, 16, 0.98))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button 
                onClick={() => setViewLevel('map')}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#fff',
                  borderRadius: '50%',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
                title={getCurrentTheme().id === 'theme2' ? "返回咖啡升空島" : "返回跳島地圖"}
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 900, color: '#fef3c7', margin: 0 }}>
                    {getCoffeeZoneName(activeIsland)}
                  </h3>
                  <span style={{ fontSize: 11, color: islandMeta.accentColor, fontWeight: 700 }}>
                    10 條特色跳島
                  </span>
                </div>
                <p style={{ fontSize: 10, color: '#b45309', margin: '2px 0 0 0' }}>
                  {islandMeta.regionLabel}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={() => handleSelectIsland('nomad')}
                style={{
                  background: 'rgba(168, 85, 247, 0.2)',
                  border: '1px solid rgba(168, 85, 247, 0.4)',
                  color: '#d8b4fe',
                  borderRadius: 14,
                  padding: '5px 10px',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span>💻 遊牧島</span>
              </button>

              <button 
                className="icon-btn" 
                onClick={onClose} 
                title="關閉"
                style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff' }}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* 島嶼切換 Tab 列 */}
          <div 
            style={{
              display: 'flex',
              gap: 6,
              padding: '8px 12px',
              background: 'rgba(10, 8, 6, 0.95)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
              overflowX: 'auto',
              flexShrink: 0,
            }}
          >
            {(['cold_brew', 'pour_over', 'roastery', 'sun_dried', 'green_bean'] as CoffeeIslandId[]).map(id => {
              const meta = COFFEE_ISLANDS[id];
              const isActive = activeIsland === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveIsland(id);
                    setIsRoutePickerOpen(false);
                    const firstRoute = COFFEE_HOPPING_ROUTES.find(r => r.island === id);
                    if (firstRoute) setSelectedRouteId(firstRoute.id);
                  }}
                  style={{
                    background: isActive ? meta.accentColor : 'rgba(255, 255, 255, 0.05)',
                    color: isActive ? '#000' : '#d1d5db',
                    border: 'none',
                    borderRadius: 12,
                    padding: '5px 12px',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span>{meta.icon}</span>
                  <span>{getCoffeeZoneName(id)}</span>
                </button>
              );
            })}
          </div>

          {/* 路線下拉選擇觸發器 */}
          <div style={{ padding: '10px 14px', background: 'rgba(24, 16, 12, 0.8)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <button
              onClick={() => {
                triggerHaptic('light');
                setIsRoutePickerOpen(!isRoutePickerOpen);
              }}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: 12,
                padding: '10px 14px',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div>
                <div style={{ fontSize: 10, color: islandMeta.accentColor, fontWeight: 700 }}>
                  目前選擇路線 (共 10 條)
                </div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#fef3c7', marginTop: 2 }}>
                  {activeRoute.title}
                </div>
              </div>
              <ChevronDown 
                size={18} 
                style={{ 
                  transform: isRoutePickerOpen ? 'rotate(180deg)' : 'none', 
                  transition: 'transform 0.2s',
                  color: islandMeta.accentColor
                }} 
              />
            </button>
          </div>

          {/* 展開的全卡片路線選擇清單 */}
          {isRoutePickerOpen && (
            <div 
              style={{
                maxHeight: '40vh',
                overflowY: 'auto',
                padding: '10px 14px',
                background: 'rgba(15, 11, 8, 0.98)',
                borderBottom: '2px solid rgba(245, 158, 11, 0.4)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {currentIslandRoutes.map((route, idx) => {
                const isSelected = route.id === selectedRouteId;
                return (
                  <div
                    key={route.id}
                    onClick={() => {
                      triggerHaptic('light');
                      setSelectedRouteId(route.id);
                      setIsRoutePickerOpen(false);
                    }}
                    style={{
                      background: isSelected ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                      border: isSelected ? '1.5px solid #f59e0b' : '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: 10,
                      padding: '8px 12px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: islandMeta.accentColor }}>
                          #{idx + 1}
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 800, color: isSelected ? '#fbbf24' : '#fff' }}>
                          {route.title}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>
                        {route.city} • {route.district} • {route.stops.length} 間名店
                      </div>
                    </div>
                    {isSelected && <span style={{ color: '#f59e0b', fontSize: 12 }}>✓</span>}
                  </div>
                );
              })}
            </div>
          )}

          {/* 路線主內容 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
            {/* 路線概覽卡片 */}
            <div 
              style={{
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12), rgba(30, 20, 15, 0.8))',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                borderRadius: 14,
                padding: '12px 14px',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: islandMeta.accentColor }}>
                  {activeRoute.city} • {activeRoute.district}
                </span>
                <span style={{ fontSize: 11, color: '#9ca3af' }}>
                  步行約 {activeRoute.totalDistance} • {activeRoute.estimatedTime}
                </span>
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 900, color: '#fff', margin: '4px 0' }}>
                {activeRoute.title}
              </h2>
              <p style={{ fontSize: 12, color: '#d1d5db', margin: '4px 0 0 0', lineHeight: 1.4 }}>
                {activeRoute.vibe}
              </p>
            </div>

            {/* 站點店家卡片列表 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {activeRoute.stops.map((stop) => (
                <div
                  key={stop.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: 14,
                    padding: '14px',
                  }}
                >
                  {/* 站點頂部 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontSize: 11, color: islandMeta.accentColor, fontWeight: 800 }}>
                        {stop.tag}
                      </div>
                      <h4 style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '2px 0 0 0' }}>
                        {stop.name}
                      </h4>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, background: 'rgba(245, 158, 11, 0.15)', padding: '2px 6px', borderRadius: 8 }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" />
                      <span style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24' }}>{stop.rating}</span>
                    </div>
                  </div>

                  {/* 亮點描述 */}
                  <p style={{ fontSize: 12, color: '#e5e7eb', margin: '6px 0', lineHeight: 1.45 }}>
                    {stop.highlight}
                  </p>

                  {/* 招牌手沖與甜點 */}
                  <div style={{ background: 'rgba(0, 0, 0, 0.35)', borderRadius: 10, padding: '8px 10px', margin: '8px 0', fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13 }}>☕</span>
                      <span style={{ color: '#fbbf24', fontWeight: 700 }}>推薦咖啡：</span>
                      <span style={{ color: '#fff' }}>{stop.signatureCoffee}</span>
                    </div>
                    {stop.signatureDessert && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 13 }}>🍰</span>
                        <span style={{ color: '#f472b6', fontWeight: 700 }}>靈魂甜點：</span>
                        <span style={{ color: '#fff' }}>{stop.signatureDessert}</span>
                      </div>
                    )}
                  </div>

                  {/* 數位遊牧生存指標 Badges */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '8px 0' }}>
                    <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fcd34d', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      🔌 {stop.sockets}
                    </span>
                    <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      ⏳ {stop.timeLimit}
                    </span>
                    <span style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      🤫 {stop.quietLevel}
                    </span>
                    <span style={{ background: 'rgba(236, 72, 153, 0.15)', color: '#f472b6', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      🪑 {stop.ergonomics}
                    </span>
                    {stop.hasCatOrDog && (
                      <span style={{ background: 'rgba(249, 115, 22, 0.2)', color: '#fdba74', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 800 }}>
                        🐱 親人店貓巡視
                      </span>
                    )}
                    {stop.isMidnight && (
                      <span style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#d8b4fe', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 800 }}>
                        🌙 深夜營業避難
                      </span>
                    )}
                  </div>

                  {/* 底部導航按鈕 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>
                      📍 {stop.address}
                    </span>
                    <button
                      onClick={() => openGoogleMapsNavigation({ name: stop.name, address: stop.address })}
                      style={{
                        background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 14,
                        padding: '5px 12px',
                        fontSize: 11,
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>出發導航</span>
                      <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          視圖 3: 遊牧島 • 遠端工作者痛點避難所 (Level 3: Nomad Shelter)
          ======================================================== */}
      {viewLevel === 'nomad' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div 
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid rgba(168, 85, 247, 0.35)',
              background: 'linear-gradient(135deg, rgba(35, 15, 45, 0.98), rgba(20, 10, 30, 0.98))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button 
                onClick={() => setViewLevel('map')}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#fff',
                  borderRadius: '50%',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
                title="返回跳島地圖"
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 900, color: '#f3e8ff', margin: 0 }}>
                    遊牧島 • 痛點解決方案
                  </h3>
                  <span style={{ fontSize: 10, background: '#a855f7', color: '#fff', padding: '1px 6px', borderRadius: 8, fontWeight: 900 }}>
                    防雷特區
                  </span>
                </div>
                <p style={{ fontSize: 10, color: '#c084fc', margin: '2px 0 0 0' }}>
                  插座全覆蓋 • 保證不限時 • 吸貓放空 • 深夜工作
                </p>
              </div>
            </div>

            <button 
              className="icon-btn" 
              onClick={onClose} 
              title="關閉"
              style={{ background: 'rgba(255, 255, 255, 0.1)', color: '#fff' }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
            {/* ⚡ 緊急救援：身邊找插座 GPS 按鈕 */}
            <div 
              style={{
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(168, 85, 247, 0.2))',
                border: '1.5px solid rgba(245, 158, 11, 0.4)',
                borderRadius: 16,
                padding: '14px 16px',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#fef3c7', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>⚡ 救命！電量告急找插座</span>
                  <span style={{ background: '#f59e0b', color: '#000', fontSize: 9, fontWeight: 900, padding: '1px 5px', borderRadius: 6 }}>
                    GPS 即時
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#d1d5db', marginTop: 3 }}>
                  一鍵以目前 GPS 探測周邊 1km 內有插座、營業中咖啡廳
                </div>
              </div>

              <button
                onClick={() => {
                  triggerHaptic('success');
                  if (onLocateNearbySockets) {
                    onLocateNearbySockets();
                  } else {
                    onClose();
                    onEnterEatWhat();
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 18,
                  padding: '8px 14px',
                  fontSize: 12,
                  fontWeight: 900,
                  cursor: 'pointer',
                  boxShadow: '0 3px 10px rgba(245, 158, 11, 0.4)',
                  whiteSpace: 'nowrap',
                }}
              >
                立即搜尋 ↗
              </button>
            </div>

            {/* 6 大生存濾鏡 */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#e9d5ff', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>💻 數位遊牧生存濾鏡</span>
                <span style={{ fontSize: 11, color: '#9ca3af' }}>點擊切換合格名單</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {NOMAD_PRESETS.map(preset => {
                  const isActive = activeNomadFilter === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        triggerHaptic('light');
                        setActiveNomadFilter(preset.id);
                      }}
                      style={{
                        background: isActive ? `${preset.color}25` : 'rgba(255, 255, 255, 0.03)',
                        border: isActive ? `1.5px solid ${preset.color}` : '1px solid rgba(255, 255, 255, 0.07)',
                        borderRadius: 12,
                        padding: '10px 12px',
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 16 }}>{preset.icon}</span>
                        <span style={{ fontSize: 13, fontWeight: 800, color: isActive ? preset.color : '#f3f4f6' }}>
                          {preset.name}
                        </span>
                      </div>
                      <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 4, lineHeight: 1.3 }}>
                        {preset.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 篩選結果列表 */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#f3e8ff', marginBottom: 8 }}>
                符合條件的精選名店 ({nomadFilteredStops.length} 間)
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {nomadFilteredStops.map(({ stop, routeTitle, city }) => (
                  <div
                    key={stop.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: 12,
                      padding: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: 10, color: '#a855f7', fontWeight: 700 }}>
                          {city} • {routeTitle}
                        </span>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#fff', marginTop: 2 }}>
                          {stop.name}
                        </div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 800, color: '#fbbf24' }}>★ {stop.rating}</span>
                    </div>

                    <p style={{ fontSize: 11, color: '#d1d5db', margin: '6px 0', lineHeight: 1.4 }}>
                      {stop.highlight}
                    </p>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                      <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fcd34d', fontSize: 10, padding: '1px 6px', borderRadius: 6 }}>
                        🔌 {stop.sockets}
                      </span>
                      <span style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', fontSize: 10, padding: '1px 6px', borderRadius: 6 }}>
                        ⏳ {stop.timeLimit}
                      </span>
                      <span style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', fontSize: 10, padding: '1px 6px', borderRadius: 6 }}>
                        🤫 {stop.quietLevel}
                      </span>
                      {stop.hasCatOrDog && (
                        <span style={{ background: 'rgba(249, 115, 22, 0.2)', color: '#fdba74', fontSize: 10, padding: '1px 6px', borderRadius: 6 }}>
                          🐱 親人店貓
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 6, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      <span style={{ fontSize: 10, color: '#9ca3af' }}>{stop.address}</span>
                      <button
                        onClick={() => openGoogleMapsNavigation({ name: stop.name, address: stop.address })}
                        style={{
                          background: 'rgba(168, 85, 247, 0.25)',
                          color: '#e9d5ff',
                          border: '1px solid rgba(168, 85, 247, 0.4)',
                          borderRadius: 10,
                          padding: '3px 8px',
                          fontSize: 10,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        導航 ↗
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 🎲 今日咖啡因盲盒 & 甜點籤 */}
            <div 
              style={{
                background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(124, 77, 255, 0.15))',
                border: '1px solid rgba(236, 72, 153, 0.3)',
                borderRadius: 16,
                padding: '14px',
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 20 }}>🎲</span>
                  <span style={{ fontSize: 14, fontWeight: 900, color: '#fbcfe8' }}>
                    今日喝什麼？咖啡因盲盒 & 甜點籤
                  </span>
                </div>
                <button
                  onClick={handleRollCaffeine}
                  style={{
                    background: 'linear-gradient(135deg, #ec4899, #a855f7)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 14,
                    padding: '5px 12px',
                    fontSize: 11,
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  轉動輪盤 🎯
                </button>
              </div>

              {drawnDrink ? (
                <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 22 }}>{drawnDrink.icon}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 900, color: '#fef08a' }}>
                        {drawnDrink.name} ({drawnDrink.tag})
                      </div>
                      <div style={{ fontSize: 11, color: '#d1d5db' }}>{drawnDrink.desc}</div>
                    </div>
                  </div>
                  {drawnDessert && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, paddingTop: 8, borderTop: '1px dashed rgba(255,255,255,0.15)' }}>
                      <span style={{ fontSize: 20 }}>{drawnDessert.icon}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 800, color: '#f472b6' }}>
                          推薦靈魂甜點：{drawnDessert.name}
                        </div>
                        <div style={{ fontSize: 11, color: '#9ca3af' }}>{drawnDessert.desc}</div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12, padding: '12px 0' }}>
                  點擊「轉動輪盤」，為今天不知道喝什麼的靈魂開盲盒！
                </div>
              )}
            </div>

            {/* ⚠️ 避雷踩坑小叮嚀 */}
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 14, padding: '12px 14px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#f59e0b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={15} />
                <span>遠端工作者踩雷防坑備忘錄</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {NOMAD_AVOID_TRAPS.map((trap, idx) => (
                  <div key={idx} style={{ fontSize: 11, lineHeight: 1.45 }}>
                    <span style={{ fontWeight: 800, color: '#fef3c7' }}>{trap.title}：</span>
                    <span style={{ color: '#9ca3af' }}>{trap.tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

