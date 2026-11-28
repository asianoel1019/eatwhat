import React, { useState, useMemo } from 'react';
import {
  NIGHTLIFE_ISLANDS,
  NIGHTLIFE_ROUTES,
  COCKTAIL_ROULETTE,
  SOBER_UP_SNACKS,
  NIGHTLIFE_AVOID_TRAPS,
  type NightlifeIslandId,
  type CocktailWheelItem,
} from '../data/nightlifeHoppingData';
import { openGoogleMapsNavigation } from '@/shared/services/geoService';
import { triggerHaptic } from '@/shared/native/bridge';
import { getCurrentTheme, getNightlifeZoneName, getNightlifeCoords } from '@/shared/config/worldSkins';
import {
  X, Star, ExternalLink, Dices,
  ArrowLeft, ChevronRight, ChevronDown,
  AlertCircle, Car, UtensilsCrossed, Wine
} from 'lucide-react';

interface NightlifeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterEatWhat: () => void;
}

export const NightlifeModal: React.FC<NightlifeModalProps> = ({
  isOpen,
  onClose,
  onEnterEatWhat: _onEnterEatWhat,
}) => {
  // 視圖層級：'map' (全景地圖) | 'routes' (特定島嶼路線清單) | 'toolkit' (夜生活工具箱與盲盒)
  const [viewLevel, setViewLevel] = useState<'map' | 'routes' | 'toolkit'>('map');
  const [activeIsland, setActiveIsland] = useState<NightlifeIslandId>('speakeasy');
  const [selectedRouteId, setSelectedRouteId] = useState<string>('sp_xinyi_anhe');
  const [isRoutePickerOpen, setIsRoutePickerOpen] = useState(false);

  // 調酒輪盤狀態
  const [drawnCocktail, setDrawnCocktail] = useState<CocktailWheelItem | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  // 目前島嶼的 10 條路線
  const currentIslandRoutes = useMemo(() => {
    return NIGHTLIFE_ROUTES.filter(r => r.island === activeIsland);
  }, [activeIsland]);

  // 目前選定的路線物件
  const activeRoute = useMemo(() => {
    return NIGHTLIFE_ROUTES.find(r => r.id === selectedRouteId) || currentIslandRoutes[0];
  }, [selectedRouteId, currentIslandRoutes]);

  const islandMeta = NIGHTLIFE_ISLANDS[activeIsland];

  // 切換島嶼
  const handleSelectIsland = (islandId: NightlifeIslandId) => {
    triggerHaptic('medium');
    setActiveIsland(islandId);
    const firstRoute = NIGHTLIFE_ROUTES.find(r => r.island === islandId);
    if (firstRoute) {
      setSelectedRouteId(firstRoute.id);
    }
    setViewLevel('routes');
  };

  // 全台隨機抽一條路線
  const handleRandomAnywhere = () => {
    triggerHaptic('success');
    const randomRoute = NIGHTLIFE_ROUTES[Math.floor(Math.random() * NIGHTLIFE_ROUTES.length)];
    setActiveIsland(randomRoute.island);
    setSelectedRouteId(randomRoute.id);
    setViewLevel('routes');
  };

  // 抽微醺調酒盲盒
  const handleSpinCocktail = () => {
    triggerHaptic('medium');
    setIsSpinning(true);
    let count = 0;
    const interval = setInterval(() => {
      const randomItem = COCKTAIL_ROULETTE[Math.floor(Math.random() * COCKTAIL_ROULETTE.length)];
      setDrawnCocktail(randomItem);
      count++;
      if (count > 8) {
        clearInterval(interval);
        setIsSpinning(false);
        triggerHaptic('success');
      }
    }, 80);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fullscreen-portal-modal"
      onClick={e => e.stopPropagation()}
      style={{
        background: 'linear-gradient(180deg, #090614 0%, #05030a 100%)',
        color: '#fdfbf7',
        overflow: 'hidden',
      }}
    >
      {/* ========================================================
          視圖 1: 霓虹海底夜生活全景地圖 (Level 1: Map View)
          ======================================================== */}
      {viewLevel === 'map' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div
            style={{
              padding: '14px 18px',
              borderBottom: '1px solid rgba(168, 85, 247, 0.25)',
              background: 'linear-gradient(135deg, rgba(20, 10, 35, 0.98), rgba(15, 8, 25, 0.98))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 26, filter: 'drop-shadow(0 2px 8px rgba(168,85,247,0.6))' }}>🍸</span>
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 900, color: '#f3e8ff', margin: 0 }}>
                  {getCurrentTheme().modals.nightlife.title}
                </h2>
                <p style={{ fontSize: 11, color: '#c084fc', margin: '2px 0 0 0' }}>
                  {getCurrentTheme().modals.nightlife.subtitle}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setViewLevel('toolkit')}
                style={{
                  background: 'rgba(168, 85, 247, 0.2)',
                  border: '1.5px solid rgba(168, 85, 247, 0.5)',
                  color: '#e9d5ff',
                  borderRadius: 18,
                  padding: '5px 11px',
                  fontSize: 11,
                  fontWeight: 900,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
                title={getCurrentTheme().modals.nightlife.guideBtn}
              >
                <span>{getCurrentTheme().modals.nightlife.guideBtn}</span>
              </button>

              <button
                onClick={handleRandomAnywhere}
                style={{
                  background: 'linear-gradient(135deg, #a855f7, #7e22ce)',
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
                  boxShadow: '0 2px 10px rgba(168, 85, 247, 0.4)',
                }}
                title="全台 50 條隨機抽籤"
              >
                <Dices size={14} />
                <span>{getCurrentTheme().modals.nightlife.randomBtn}</span>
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

          {/* 地圖可互動畫布 (9:16 手機直式滿版) */}
          <div
            style={{
              flex: 1,
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#04020a',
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
                src={getCurrentTheme().images.nightlife}
                alt="微醺夜生活地圖"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  userSelect: 'none',
                  filter: 'contrast(1.05) saturate(1.1)',
                  display: 'block',
                }}
              />

              {/* 5 大夜生活島嶼互動膠囊按鈕 */}
              {(Object.keys(NIGHTLIFE_ISLANDS) as NightlifeIslandId[]).map(islandId => {
                const meta = NIGHTLIFE_ISLANDS[islandId];

                const coords = getNightlifeCoords(islandId, meta.mapCoords);

                return (
                  <button
                    key={islandId}
                    onClick={() => handleSelectIsland(islandId)}
                    style={{
                      position: 'absolute',
                      top: coords.top,
                      left: coords.left,
                      transform: 'translate(-50%, -50%)',
                      background: 'rgba(12, 6, 22, 0.92)',
                      border: `2px solid ${meta.accentColor}`,
                      borderRadius: '24px',
                      padding: '5px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      color: '#ffffff',
                      cursor: 'pointer',
                      boxShadow: `0 4px 16px rgba(0,0,0,0.85), 0 0 12px ${meta.accentColor}77`,
                      backdropFilter: 'blur(8px)',
                      transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      zIndex: 20,
                    }}
                    title={meta.description}
                  >
                    <span style={{ fontSize: 15 }}>{meta.icon}</span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 900,
                        whiteSpace: 'nowrap',
                        textShadow: '0 1px 4px rgba(0,0,0,0.9)',
                      }}
                    >
                      {getNightlifeZoneName(islandId)}
                    </span>
                    <ChevronRight size={13} color={meta.accentColor} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          視圖 2: 五大夜生活島嶼 10 條續攤路線詳情 (Level 2: Island Routes)
          ======================================================== */}
      {viewLevel === 'routes' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid rgba(168, 85, 247, 0.25)',
              background: 'linear-gradient(135deg, rgba(20, 10, 35, 0.98), rgba(15, 8, 25, 0.98))',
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
                title={getCurrentTheme().id === 'theme2' ? "返回微醺案內所" : "返回五大海溝地圖"}
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 900, color: '#f3e8ff', margin: 0 }}>
                    {getNightlifeZoneName(activeIsland)}
                  </h3>
                  <span style={{ fontSize: 11, color: islandMeta.accentColor, fontWeight: 700 }}>
                    10 條續攤特調
                  </span>
                </div>
                <p style={{ fontSize: 10, color: '#a855f7', margin: '2px 0 0 0' }}>
                  {islandMeta.flavorProfile}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={() => setViewLevel('toolkit')}
                style={{
                  background: 'rgba(168, 85, 247, 0.2)',
                  border: '1px solid rgba(168, 85, 247, 0.4)',
                  color: '#e9d5ff',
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
                <span>🚕 酒客指南</span>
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
              background: 'rgba(10, 5, 18, 0.95)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
              overflowX: 'auto',
              flexShrink: 0,
            }}
          >
            {(Object.keys(NIGHTLIFE_ISLANDS) as NightlifeIslandId[]).map(id => {
              const meta = NIGHTLIFE_ISLANDS[id];
              const isActive = activeIsland === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveIsland(id);
                    setIsRoutePickerOpen(false);
                    const firstRoute = NIGHTLIFE_ROUTES.find(r => r.island === id);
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
                  <span>{getNightlifeZoneName(id)}</span>
                </button>
              );
            })}
          </div>

          {/* 路線下拉選擇觸發器 */}
          <div style={{ padding: '10px 14px', background: 'rgba(15, 8, 25, 0.8)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <button
              onClick={() => {
                triggerHaptic('light');
                setIsRoutePickerOpen(!isRoutePickerOpen);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(255, 255, 255, 0.06)',
                border: `1.5px solid ${islandMeta.accentColor}66`,
                borderRadius: 12,
                padding: '8px 12px',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left' }}>
                <span style={{ fontSize: 16 }}>{islandMeta.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 900, color: '#fef3c7' }}>
                    {activeRoute.title}
                  </div>
                  <div style={{ fontSize: 10, color: '#9ca3af' }}>
                    {activeRoute.city} {activeRoute.district} • {activeRoute.totalDistance}
                  </div>
                </div>
              </div>
              <ChevronDown
                size={16}
                style={{
                  transform: isRoutePickerOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                  color: islandMeta.accentColor,
                }}
              />
            </button>

            {/* 下拉選單：該島 10 條路線 */}
            {isRoutePickerOpen && (
              <div
                style={{
                  marginTop: 6,
                  maxHeight: '260px',
                  overflowY: 'auto',
                  background: 'rgba(12, 6, 20, 0.98)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: 12,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.8)',
                  padding: '4px',
                }}
              >
                {currentIslandRoutes.map((route, index) => {
                  const isSelected = route.id === activeRoute.id;
                  return (
                    <button
                      key={route.id}
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedRouteId(route.id);
                        setIsRoutePickerOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '8px 10px',
                        background: isSelected ? 'rgba(168, 85, 247, 0.25)' : 'transparent',
                        border: 'none',
                        borderRadius: 8,
                        color: isSelected ? '#f3e8ff' : '#d1d5db',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: 12,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ color: islandMeta.accentColor, fontWeight: 800, fontSize: 11 }}>
                          0{index + 1}
                        </span>
                        <span style={{ fontWeight: isSelected ? 800 : 500 }}>
                          {route.title}
                        </span>
                      </div>
                      <span style={{ fontSize: 10, color: '#9ca3af' }}>
                        {route.city}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 路線卡片內容區 (可垂直滾動，無底部按鈕干擾) */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
            {/* 路線氛圍短評 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 12,
                padding: '10px 14px',
                marginBottom: 14,
                borderLeft: `3px solid ${islandMeta.accentColor}`,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 800, color: islandMeta.accentColor, marginBottom: 2 }}>
                微醺氛圍指南
              </div>
              <p style={{ fontSize: 12, color: '#e5e7eb', margin: 0, lineHeight: 1.5 }}>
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
                      <h4 style={{ fontSize: 16, fontWeight: 900, color: '#ffffff', margin: '2px 0 0 0' }}>
                        {stop.name}
                      </h4>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3, background: 'rgba(245, 158, 11, 0.15)', padding: '2px 6px', borderRadius: 8 }}>
                      <Star size={12} color="#f59e0b" fill="#f59e0b" />
                      <span style={{ fontSize: 12, fontWeight: 800, color: '#f59e0b' }}>
                        {stop.rating}
                      </span>
                    </div>
                  </div>

                  <p style={{ fontSize: 12, color: '#d1d5db', margin: '6px 0 10px 0', lineHeight: 1.5 }}>
                    {stop.highlight}
                  </p>

                  {/* 招牌推薦調酒與下酒菜 */}
                  <div
                    style={{
                      background: 'rgba(0, 0, 0, 0.3)',
                      borderRadius: 10,
                      padding: '8px 10px',
                      marginBottom: 10,
                      fontSize: 11,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ color: islandMeta.accentColor, fontWeight: 800 }}>🍸 招牌推薦：</span>
                      <span style={{ color: '#fef08a', fontWeight: 700 }}>{stop.signatureDrink}</span>
                    </div>
                    {stop.signatureDish && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ color: '#fb923c', fontWeight: 800 }}>🍢 靈魂下酒：</span>
                        <span style={{ color: '#e5e7eb' }}>{stop.signatureDish}</span>
                      </div>
                    )}
                  </div>

                  {/* 特色與門檻標籤 */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                    <span style={{ background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      👔 {stop.dressCode}
                    </span>
                    <span style={{ background: 'rgba(234, 179, 8, 0.12)', color: '#eab308', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      💵 {stop.minSpend}
                    </span>
                    <span style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#c084fc', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      📅 {stop.reservation}
                    </span>
                    <span style={{ background: 'rgba(244, 63, 94, 0.12)', color: '#fb7185', fontSize: 10, padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                      ✨ {stop.vibeLevel}
                    </span>
                  </div>

                  {/* 醒酒宵夜推薦 */}
                  {stop.soberUpSnackNearby && (
                    <div
                      style={{
                        background: 'rgba(34, 197, 94, 0.08)',
                        border: '1px dashed rgba(34, 197, 94, 0.3)',
                        borderRadius: 8,
                        padding: '6px 10px',
                        marginBottom: 10,
                        fontSize: 11,
                        color: '#86efac',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span>🍜 醒酒暖胃：</span>
                      <span>{stop.soberUpSnackNearby}</span>
                    </div>
                  )}

                  {/* 底部導航按鈕與地址 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 6, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <span style={{ fontSize: 10, color: '#9ca3af' }}>
                      📍 {stop.address}
                    </span>
                    <button
                      onClick={() => openGoogleMapsNavigation({ name: stop.name, address: stop.address })}
                      style={{
                        background: 'linear-gradient(135deg, #a855f7, #7e22ce)',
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
          視圖 3: 酒客夜間生存指南 & 調酒盲盒 (Level 3: Toolkit)
          ======================================================== */}
      {viewLevel === 'toolkit' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid rgba(168, 85, 247, 0.35)',
              background: 'linear-gradient(135deg, rgba(25, 12, 40, 0.98), rgba(15, 6, 25, 0.98))',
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
                title={getCurrentTheme().id === 'theme2' ? "返回微醺案內所" : "返回五大海溝地圖"}
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 900, color: '#f3e8ff', margin: 0 }}>
                  {getCurrentTheme().id === 'theme2' ? "夜行生存帖" : "酒客夜間生存指南"}
                </h3>
                <p style={{ fontSize: 10, color: '#c084fc', margin: '2px 0 0 0' }}>
                  平安叫車 • 醒酒宵夜 • 防坑攻略 • 微醺調酒盲盒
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
            {/* 🚕 平安叫車快速通道 */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.15), rgba(168, 85, 247, 0.15))',
                border: '1.5px solid rgba(234, 179, 8, 0.4)',
                borderRadius: 14,
                padding: '14px',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Car size={18} color="#facc15" />
                <span style={{ fontSize: 14, fontWeight: 900, color: '#fef08a' }}>
                  酒後不開車 • 平安夜歸快速通道
                </span>
              </div>
              <p style={{ fontSize: 11, color: '#d1d5db', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                享受微醺好時光，回家的路交給專業司機！點擊直達叫車與代駕服務：
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a
                  href="https://m.uber.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: '#000',
                    color: '#fff',
                    border: '1px solid #333',
                    padding: '8px 14px',
                    borderRadius: 10,
                    fontSize: 12,
                    fontWeight: 800,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>呼叫 Uber</span>
                  <ExternalLink size={12} />
                </a>
                <a
                  href="tel:55688"
                  style={{
                    background: '#eab308',
                    color: '#000',
                    border: 'none',
                    padding: '8px 14px',
                    borderRadius: 10,
                    fontSize: 12,
                    fontWeight: 900,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>撥打 55688</span>
                </a>
                <a
                  href="https://twdriver.com.tw"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: 'rgba(168, 85, 247, 0.25)',
                    color: '#e9d5ff',
                    border: '1px solid rgba(168, 85, 247, 0.5)',
                    padding: '8px 14px',
                    borderRadius: 10,
                    fontSize: 12,
                    fontWeight: 800,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>台灣代駕預約</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {/* 🎲 今日微醺調酒盲盒 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1.5px solid rgba(168, 85, 247, 0.3)',
                borderRadius: 14,
                padding: '14px',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Wine size={16} color="#c084fc" />
                  <span style={{ fontSize: 14, fontWeight: 900, color: '#f3e8ff' }}>
                    今晚喝什麼？調酒盲盒
                  </span>
                </div>
                <button
                  onClick={handleSpinCocktail}
                  disabled={isSpinning}
                  style={{
                    background: 'linear-gradient(135deg, #a855f7, #7e22ce)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 14,
                    padding: '5px 12px',
                    fontSize: 11,
                    fontWeight: 900,
                    cursor: isSpinning ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isSpinning ? '抽籤中...' : '轉動盲盒 🎯'}
                </button>
              </div>

              {drawnCocktail ? (
                <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 24 }}>{drawnCocktail.icon}</span>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 900, color: '#fef08a' }}>
                        {drawnCocktail.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#c084fc', fontWeight: 700 }}>
                        {drawnCocktail.tag} • 基酒：{drawnCocktail.baseSpirit}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#e5e7eb', lineHeight: 1.45, marginTop: 4 }}>
                    {drawnCocktail.desc}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12, padding: '14px 0' }}>
                  走進酒吧不知道點什麼？點擊「轉動盲盒」，搖出今晚命定特調！
                </div>
              )}
            </div>

            {/* 🍜 深夜醒酒暖胃四大天王 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 14,
                padding: '14px',
                marginBottom: 16,
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <UtensilsCrossed size={16} color="#34d399" />
                <span style={{ fontSize: 14, fontWeight: 900, color: '#a7f3d0' }}>
                  深夜醒酒暖胃指南
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {SOBER_UP_SNACKS.map((snack, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(0, 0, 0, 0.25)',
                      borderRadius: 10,
                      padding: '10px 12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: 18 }}>{snack.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: '#fef08a' }}>
                        {snack.name}
                      </span>
                      <span style={{ fontSize: 10, background: 'rgba(52, 211, 153, 0.15)', color: '#6ee7b7', padding: '1px 6px', borderRadius: 6 }}>
                        {snack.category}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#d1d5db', lineHeight: 1.45, marginBottom: 4 }}>
                      {snack.whySober}
                    </div>
                    <div style={{ fontSize: 10, color: '#9ca3af' }}>
                      📍 經典名所：{snack.classicLocations}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ⚠️ 五大酒吧防坑防雷備忘錄 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 14,
                padding: '14px',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <AlertCircle size={16} color="#f59e0b" />
                <span style={{ fontSize: 14, fontWeight: 900, color: '#fef3c7' }}>
                  酒客夜探防坑避雷備忘錄
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {NIGHTLIFE_AVOID_TRAPS.map((trap, idx) => (
                  <div key={idx} style={{ fontSize: 11, lineHeight: 1.45 }}>
                    <div style={{ fontWeight: 800, color: '#fef08a', marginBottom: 2 }}>
                      {trap.title}
                    </div>
                    <div style={{ color: '#d1d5db', marginBottom: 2 }}>{trap.rule}</div>
                    <div style={{ color: '#38bdf8', fontWeight: 600 }}>💡 錦囊：{trap.tip}</div>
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

