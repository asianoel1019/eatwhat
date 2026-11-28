import React, { useState, useMemo } from 'react';
import {
  DATE_REGIONS,
  DATE_ROUTES,
  DATE_ICE_BREAKERS,
  DATE_AVOID_TRAPS,
  DATE_DISH_ROULETTE,
  type DateRegionId,
  type DateIceBreaker,
  type DateDishRouletteItem,
} from '../data/dateHoppingData';
import { openGoogleMapsNavigation } from '@/shared/services/geoService';
import { triggerHaptic } from '@/shared/native/bridge';
import { getCurrentTheme, getDateZoneName, getDateZoneLandform, getDateCoords } from '@/shared/config/worldSkins';
import {
  X,
  Star,
  ExternalLink,
  Dices,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  Car,
  Heart,
  MessageCircle,
  UtensilsCrossed,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';

interface DateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterEatWhat: () => void;
}

const ICE_BREAKER_FILTERS = [
  { id: 'all', label: '全部 (40)', icon: '🎲' },
  { id: '心動', label: '曖昧心動', icon: '💖' },
  { id: '美食', label: '美食宵夜', icon: '🍜' },
  { id: '性格', label: '性格腦洞', icon: '🧩' },
  { id: '放鬆', label: '生活放鬆', icon: '🛋️' },
  { id: '青春', label: '青春回憶', icon: '🎵' },
  { id: '奇遇', label: '旅遊奇遇', icon: '✈️' },
];

export const DateModal: React.FC<DateModalProps> = ({
  isOpen,
  onClose,
  onEnterEatWhat: _onEnterEatWhat,
}) => {
  // 視圖層級：'map' (全景地圖) | 'routes' (特定海岸地形路線詳情) | 'toolkit' (約會急救箱與破冰錦囊)
  const [viewLevel, setViewLevel] = useState<'map' | 'routes' | 'toolkit'>('map');
  const [activeRegion, setActiveRegion] = useState<DateRegionId>('first_date');
  const [selectedRouteId, setSelectedRouteId] = useState<string>('fd_chifeng_taipei');
  const [isRoutePickerOpen, setIsRoutePickerOpen] = useState(false);

  // 急救箱工具狀態
  const [drawnIceBreaker, setDrawnIceBreaker] = useState<DateIceBreaker | null>(null);
  const [iceBreakerCategory, setIceBreakerCategory] = useState<string>('all');
  const [copiedIceBreaker, setCopiedIceBreaker] = useState(false);
  const [drawnDish, setDrawnDish] = useState<DateDishRouletteItem | null>(null);
  const [isSpinningDish, setIsSpinningDish] = useState(false);

  // 目前海岸地形的路線清單
  const currentRegionRoutes = useMemo(() => {
    return DATE_ROUTES.filter(r => r.region === activeRegion);
  }, [activeRegion]);

  // 目前選定的路線物件
  const activeRoute = useMemo(() => {
    return DATE_ROUTES.find(r => r.id === selectedRouteId) || currentRegionRoutes[0];
  }, [selectedRouteId, currentRegionRoutes]);

  const regionMeta = DATE_REGIONS[activeRegion];

  // 切換海岸地形
  const handleSelectRegion = (regionId: DateRegionId) => {
    triggerHaptic('medium');
    setActiveRegion(regionId);
    const firstRoute = DATE_ROUTES.find(r => r.region === regionId);
    if (firstRoute) {
      setSelectedRouteId(firstRoute.id);
    }
    setViewLevel('routes');
  };

  // 隨機抽一條浪漫約會路線
  const handleRandomRoute = () => {
    triggerHaptic('success');
    const randomRoute = DATE_ROUTES[Math.floor(Math.random() * DATE_ROUTES.length)];
    setActiveRegion(randomRoute.region);
    setSelectedRouteId(randomRoute.id);
    setViewLevel('routes');
  };

  // 取得話題分類池
  const getCategoryPool = (cat: string) => {
    if (cat === '心動') {
      return DATE_ICE_BREAKERS.filter(item => ['first_impression', 'heart_flutter', 'compliment_preference', 'gift_giving', 'night_talk'].includes(item.id));
    }
    if (cat === '美食') {
      return DATE_ICE_BREAKERS.filter(item => ['food_dealbreaker', 'boba_preference', 'comfort_food', 'midnight_snack', 'coffee_or_tea', 'spicy_tolerance', 'cooking_master', 'sweet_tooth'].includes(item.id));
    }
    if (cat === '性格') {
      return DATE_ICE_BREAKERS.filter(item => ['mbti_personality', 'superpower', 'soul_dilemma', 'hidden_talent', 'hogwarts_house', 'random_curiosity', 'unexpected_hobby'].includes(item.id));
    }
    if (cat === '放鬆') {
      return DATE_ICE_BREAKERS.filter(item => ['weekend_sloth', 'embarrassing_moment', 'pocket_secret', 'sleep_quirk', 'app_screen_time', 'shopping_habit', 'room_atmosphere', 'comfort_clothing'].includes(item.id));
    }
    if (cat === '青春') {
      return DATE_ICE_BREAKERS.filter(item => ['song_memory', 'binge_show', 'childhood_nostalgia', 'ktv_anthem', 'time_machine', 'book_movie_impact'].includes(item.id));
    }
    if (cat === '奇遇') {
      return DATE_ICE_BREAKERS.filter(item => ['travel_story', 'bucket_list', 'pet_story', 'ideal_vacation', 'drive_singalong', 'ghost_thrill'].includes(item.id));
    }
    return DATE_ICE_BREAKERS;
  };

  // 抽破冰話題卡
  const handleDrawIceBreaker = (targetCategory?: string) => {
    triggerHaptic('medium');
    const cat = targetCategory ?? iceBreakerCategory;
    const pool = getCategoryPool(cat);
    const filtered = pool.filter(item => item.id !== drawnIceBreaker?.id);
    const chosen = filtered.length > 0
      ? filtered[Math.floor(Math.random() * filtered.length)]
      : pool[0] || DATE_ICE_BREAKERS[0];
    setDrawnIceBreaker(chosen);
    setCopiedIceBreaker(false);
    triggerHaptic('success');
  };

  // 複製話題文字
  const handleCopyQuestion = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
      triggerHaptic('light');
      setCopiedIceBreaker(true);
      setTimeout(() => setCopiedIceBreaker(false), 2000);
    } catch (e) {
      console.error(e);
    }
  };

  // 抽心動料理盲盒
  const handleSpinDish = () => {
    triggerHaptic('medium');
    setIsSpinningDish(true);
    let count = 0;
    const interval = setInterval(() => {
      const randomItem = DATE_DISH_ROULETTE[Math.floor(Math.random() * DATE_DISH_ROULETTE.length)];
      setDrawnDish(randomItem);
      count++;
      if (count > 7) {
        clearInterval(interval);
        setIsSpinningDish(false);
        triggerHaptic('success');
      }
    }, 90);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fullscreen-portal-modal"
      onClick={e => e.stopPropagation()}
      style={{
        background: 'linear-gradient(180deg, #180914 0%, #0d040b 100%)',
        color: '#fdfbf7',
        overflow: 'hidden',
      }}
    >
      {/* ========================================================
          視圖 1: 比奇堡五大浪漫約會海岸地圖 (Level 1: Map View)
          嚴格按照：海灣是灣、岬是岬、角是角、島是島
          ======================================================== */}
      {viewLevel === 'map' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div
            style={{
              padding: '14px 18px',
              borderBottom: '1px solid rgba(244, 114, 182, 0.25)',
              background: 'linear-gradient(135deg, rgba(35, 12, 28, 0.98), rgba(20, 8, 16, 0.98))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 26, filter: 'drop-shadow(0 2px 8px rgba(244, 114, 182, 0.6))' }}>💖</span>
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 900, color: '#fce7f3', margin: 0 }}>
                  {getCurrentTheme().modals.date.title}
                </h2>
                <p style={{ fontSize: 11, color: '#f472b6', margin: '2px 0 0 0' }}>
                  {getCurrentTheme().modals.date.subtitle}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setViewLevel('toolkit')}
                style={{
                  background: 'rgba(244, 114, 182, 0.2)',
                  border: '1.5px solid rgba(244, 114, 182, 0.5)',
                  color: '#fbcfe8',
                  borderRadius: 18,
                  padding: '5px 11px',
                  fontSize: 11,
                  fontWeight: 900,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
                title={getCurrentTheme().modals.date.guideBtn}
              >
                <span>{getCurrentTheme().modals.date.guideBtn}</span>
              </button>

              <button
                onClick={handleRandomRoute}
                style={{
                  background: 'linear-gradient(135deg, #ec4899, #db2777)',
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
                  boxShadow: '0 2px 10px rgba(236, 72, 153, 0.4)',
                }}
                title="隨機抽一條約會路線"
              >
                <Dices size={14} />
                <span>{getCurrentTheme().modals.date.randomBtn}</span>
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
              background: '#0a0308',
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
                src={getCurrentTheme().images.date}
                alt="浪漫約會海灣地圖"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  userSelect: 'none',
                  filter: 'contrast(1.04) saturate(1.1)',
                  display: 'block',
                }}
              />

              {/* 5 大浪漫海岸地形互動膠囊按鈕 (灣是灣、岬是岬、角是角、島是島) */}
              {(Object.keys(DATE_REGIONS) as DateRegionId[]).map(regionId => {
                const meta = DATE_REGIONS[regionId];

                const coords = getDateCoords(regionId, meta.mapCoords);

                return (
                  <button
                    key={regionId}
                    onClick={() => handleSelectRegion(regionId)}
                    style={{
                      position: 'absolute',
                      top: coords.top,
                      left: coords.left,
                      transform: 'translate(-50%, -50%)',
                      background: 'rgba(22, 8, 18, 0.92)',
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
                    <span style={{ fontSize: 14 }}>{meta.icon}</span>
                    <span
                      style={{
                        background: meta.accentColor,
                        color: '#1e0514',
                        padding: '1px 5px',
                        borderRadius: 4,
                        fontSize: 9,
                        fontWeight: 900,
                        letterSpacing: 0.5,
                      }}
                    >
                      {getDateZoneLandform(regionId, meta.landform)}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 900,
                        whiteSpace: 'nowrap',
                        textShadow: '0 1px 4px rgba(0,0,0,0.9)',
                      }}
                    >
                      {getDateZoneName(regionId)}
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
          視圖 2: 五大約會海岸地形 路線清單與三段式安排 (Level 2: Region Routes)
          ======================================================== */}
      {viewLevel === 'routes' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid rgba(244, 114, 182, 0.25)',
              background: 'linear-gradient(135deg, rgba(35, 12, 28, 0.98), rgba(20, 8, 16, 0.98))',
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
                title={getCurrentTheme().id === 'theme2' ? "返回約會照明塔" : "返回浪漫海灣地圖"}
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 900, color: '#fce7f3', margin: 0 }}>
                    {getDateZoneName(activeRegion)}
                  </h3>
                  <span
                    style={{
                      background: regionMeta.accentColor,
                      color: '#1a0512',
                      padding: '1px 6px',
                      borderRadius: 4,
                      fontSize: 10,
                      fontWeight: 900,
                    }}
                  >
                    {getDateZoneLandform(activeRegion, regionMeta.landform)}
                  </span>
                </div>
                <p style={{ fontSize: 10, color: '#f472b6', margin: '2px 0 0 0' }}>
                  {regionMeta.flavorProfile}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => setViewLevel('toolkit')}
                style={{
                  background: 'rgba(244, 114, 182, 0.2)',
                  border: '1px solid rgba(244, 114, 182, 0.4)',
                  color: '#fbcfe8',
                  borderRadius: 16,
                  padding: '4px 9px',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                💬 破冰盒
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

          {/* 5 大浪漫海岸地形切換標籤 Bar (灣是灣、岬是岬、角是角、島是島) */}
          <div
            style={{
              display: 'flex',
              gap: 8,
              padding: '10px 14px',
              overflowX: 'auto',
              background: 'rgba(15, 6, 12, 0.95)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              flexShrink: 0,
            }}
          >
            {(Object.keys(DATE_REGIONS) as DateRegionId[]).map(rId => {
              const meta = DATE_REGIONS[rId];
              const isSelected = rId === activeRegion;
              return (
                <button
                  key={rId}
                  onClick={() => handleSelectRegion(rId)}
                  style={{
                    background: isSelected ? meta.bgGradient : 'rgba(255, 255, 255, 0.05)',
                    border: isSelected
                      ? `1.5px solid ${meta.accentColor}`
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    color: isSelected ? '#ffffff' : '#fbcfe8',
                    padding: '6px 12px',
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: isSelected ? 900 : 600,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    boxShadow: isSelected ? `0 2px 8px ${meta.accentColor}55` : 'none',
                  }}
                >
                  <span>{meta.icon}</span>
                  <span>{getDateZoneName(rId)}</span>
                  <span
                    style={{
                      fontSize: 9,
                      opacity: 0.85,
                      borderLeft: '1px solid rgba(255,255,255,0.3)',
                      paddingLeft: 4,
                    }}
                  >
                    {getDateZoneLandform(rId, meta.landform).split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 內容區：地形介紹 + 路線下拉選單 + 三段式完整停靠站 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px' }}>
            {/* 地形特色小卡 */}
            <div
              style={{
                background: regionMeta.bgGradient,
                border: `1.5px solid ${regionMeta.accentColor}55`,
                borderRadius: 14,
                padding: '12px 14px',
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span style={{ fontSize: 18 }}>{regionMeta.icon}</span>
                <span style={{ fontSize: 14, fontWeight: 900, color: '#fff' }}>
                  {regionMeta.title}
                </span>
              </div>
              <p style={{ fontSize: 11, color: '#fdf2f8', margin: '4px 0', lineHeight: 1.5 }}>
                {regionMeta.description}
              </p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                <span
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    color: regionMeta.accentColor,
                    padding: '2px 8px',
                    borderRadius: 10,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  地形定位：{getDateZoneLandform(activeRegion, regionMeta.landform)}
                </span>
                <span
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    color: '#fbcfe8',
                    padding: '2px 8px',
                    borderRadius: 10,
                    fontSize: 10,
                  }}
                >
                  {regionMeta.regionLabel}
                </span>
              </div>
            </div>

            {/* 路線下拉選擇器 */}
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: '#f472b6',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Heart size={12} color="#f472b6" />
                <span>精選約會路線（共 {currentRegionRoutes.length} 條）</span>
              </div>

              <button
                onClick={() => setIsRoutePickerOpen(!isRoutePickerOpen)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1.5px solid rgba(244, 114, 182, 0.35)',
                  borderRadius: 12,
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#fff',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      background: 'linear-gradient(135deg, #ec4899, #db2777)',
                      color: '#fff',
                      padding: '2px 7px',
                      borderRadius: 6,
                      fontSize: 10,
                      fontWeight: 900,
                    }}
                  >
                    {activeRoute.city} • {activeRoute.district}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 900, color: '#fce7f3' }}>
                    {activeRoute.title}
                  </span>
                </div>
                <ChevronDown size={16} color="#f472b6" />
              </button>

              {/* 下拉浮層清單 */}
              {isRoutePickerOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: 6,
                    background: '#1c0a17',
                    border: '1.5px solid rgba(244, 114, 182, 0.5)',
                    borderRadius: 12,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.85)',
                    zIndex: 50,
                    maxHeight: 280,
                    overflowY: 'auto',
                  }}
                >
                  {currentRegionRoutes.map((r, idx) => (
                    <div
                      key={r.id}
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedRouteId(r.id);
                        setIsRoutePickerOpen(false);
                      }}
                      style={{
                        padding: '10px 14px',
                        borderBottom:
                          idx === currentRegionRoutes.length - 1
                            ? 'none'
                            : '1px solid rgba(255, 255, 255, 0.06)',
                        background:
                          r.id === activeRoute.id
                            ? 'rgba(236, 72, 153, 0.25)'
                            : 'transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span
                            style={{
                              fontSize: 10,
                              color: '#f472b6',
                              fontWeight: 800,
                            }}
                          >
                            [{r.city} {r.district}]
                          </span>
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 900,
                              color: r.id === activeRoute.id ? '#fbcfe8' : '#e5e7eb',
                            }}
                          >
                            {r.title}
                          </span>
                        </div>
                        <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>
                          {r.vibe.slice(0, 32)}...
                        </div>
                      </div>
                      <ChevronRight size={14} color="#f472b6" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 當前路線概覽卡片 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 14,
                padding: '12px 14px',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 6,
                }}
              >
                <div style={{ fontSize: 11, color: '#f472b6', fontWeight: 800 }}>
                  🚶 散步距離：{activeRoute.totalDistance} • 預估停留：{activeRoute.estimatedTime}
                </div>
                <span
                  style={{
                    background: 'rgba(236, 72, 153, 0.2)',
                    color: '#f472b6',
                    padding: '2px 8px',
                    borderRadius: 10,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  打卡景點：{activeRoute.scenicSpot}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#fce7f3', lineHeight: 1.5 }}>
                {activeRoute.vibe}
              </div>
            </div>

            {/* 路線三段式停靠站 (首站 • 第二站 • 尾站) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {activeRoute.stops.map((stop, idx) => (
                <div
                  key={stop.id}
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1.5px solid rgba(244, 114, 182, 0.25)',
                    borderRadius: 14,
                    padding: '14px',
                    position: 'relative',
                  }}
                >
                  {/* 站點序號與類別 */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span
                        style={{
                          background: 'linear-gradient(135deg, #ec4899, #db2777)',
                          color: '#fff',
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                          fontWeight: 900,
                        }}
                      >
                        {idx + 1}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: '#f472b6',
                        }}
                      >
                        {stop.tag}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Star size={13} color="#f59e0b" fill="#f59e0b" />
                      <span style={{ fontSize: 12, fontWeight: 900, color: '#fef08a' }}>
                        {stop.rating}
                      </span>
                    </div>
                  </div>

                  {/* 店名 */}
                  <h4 style={{ fontSize: 16, fontWeight: 900, color: '#fff', margin: '0 0 6px 0' }}>
                    {stop.name}
                  </h4>

                  {/* 亮點描述 */}
                  <p style={{ fontSize: 12, color: '#e5e7eb', margin: '0 0 10px 0', lineHeight: 1.5 }}>
                    {stop.highlight}
                  </p>

                  {/* 特色標籤 */}
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
                    {stop.featureTags.map(tag => (
                      <span
                        key={tag}
                        style={{
                          background: 'rgba(244, 114, 182, 0.15)',
                          color: '#fbcfe8',
                          padding: '2px 8px',
                          borderRadius: 6,
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                    <span
                      style={{
                        background: 'rgba(255, 255, 255, 0.08)',
                        color: '#d1d5db',
                        padding: '2px 8px',
                        borderRadius: 6,
                        fontSize: 10,
                      }}
                    >
                      {stop.ambience}
                    </span>
                  </div>

                  {/* 心動餐點與甜點推薦 */}
                  <div
                    style={{
                      background: 'rgba(0, 0, 0, 0.3)',
                      borderRadius: 10,
                      padding: '8px 10px',
                      marginBottom: 10,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      fontSize: 11,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fce7f3' }}>
                      <UtensilsCrossed size={12} color="#f472b6" />
                      <span style={{ fontWeight: 800 }}>招牌料理：</span>
                      <span>{stop.signatureDish}</span>
                    </div>
                    {stop.signatureDessert && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fbcfe8' }}>
                        <Sparkles size={12} color="#f472b6" />
                        <span style={{ fontWeight: 800 }}>必點甜品：</span>
                        <span>{stop.signatureDessert}</span>
                      </div>
                    )}
                  </div>

                  {/* 約會小細節（步行消食、停車位、訂位提醒、穿搭建議） */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 6,
                      fontSize: 10,
                      color: '#9ca3af',
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Car size={11} color="#f472b6" />
                      <span>{stop.parkingInfo}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <AlertCircle size={11} color="#fbbf24" />
                      <span>{stop.reservation}</span>
                    </div>
                    <div style={{ gridColumn: 'span 2', color: '#fbcfe8', opacity: 0.85 }}>
                      🚶 漫步消食：{stop.walkDistanceToScenic} • 穿搭：{stop.dressCode}
                    </div>
                  </div>

                  {/* 地圖導航按鈕 */}
                  <button
                    onClick={() => {
                      triggerHaptic('medium');
                      openGoogleMapsNavigation({
                        latitude: stop.lat,
                        longitude: stop.lng,
                        name: stop.name,
                        address: stop.address,
                      });
                    }}
                    style={{
                      width: '100%',
                      background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.25), rgba(219, 39, 119, 0.35))',
                      border: '1.5px solid rgba(244, 114, 182, 0.5)',
                      borderRadius: 10,
                      padding: '8px 12px',
                      color: '#fce7f3',
                      fontSize: 11,
                      fontWeight: 900,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <span>開啟 Google Maps 導航 ({stop.name})</span>
                    <ExternalLink size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          視圖 3: 約會救星急救箱與破冰錦囊 (Level 3: Toolkit View)
          ======================================================== */}
      {viewLevel === 'toolkit' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Header */}
          <div
            style={{
              padding: '12px 16px',
              borderBottom: '1px solid rgba(244, 114, 182, 0.25)',
              background: 'linear-gradient(135deg, rgba(35, 12, 28, 0.98), rgba(20, 8, 16, 0.98))',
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
                title="返回浪漫海灣地圖"
              >
                <ArrowLeft size={16} />
              </button>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 900, color: '#fce7f3', margin: 0 }}>
                  情侶約會避坑與破冰錦囊
                </h3>
                <p style={{ fontSize: 10, color: '#f472b6', margin: '2px 0 0 0' }}>
                  聊天話題急救 • 約會防踩雷禁忌 • 心動料理盲盒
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

          {/* 內容區 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
            {/* 💬 破冰話題輪盤 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1.5px solid rgba(244, 114, 182, 0.35)',
                borderRadius: 14,
                padding: '14px',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MessageCircle size={16} color="#f472b6" />
                  <span style={{ fontSize: 14, fontWeight: 900, color: '#fce7f3' }}>
                    約會突然沉默？破冰話題卡
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 10,
                      background: 'rgba(244, 114, 182, 0.2)',
                      color: '#f472b6',
                      border: '1px solid rgba(244, 114, 182, 0.4)',
                    }}
                  >
                    40 款錦囊
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDrawIceBreaker()}
                  style={{
                    background: 'linear-gradient(135deg, #ec4899, #db2777)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 14,
                    padding: '5px 12px',
                    fontSize: 11,
                    fontWeight: 900,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    boxShadow: '0 2px 8px rgba(236, 72, 153, 0.35)',
                  }}
                >
                  <Dices size={13} />
                  <span>抽一張話題 🎯</span>
                </button>
              </div>

              {/* 分類篩選藥丸列 */}
              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  overflowX: 'auto',
                  paddingBottom: 8,
                  marginBottom: 10,
                  scrollbarWidth: 'none',
                }}
              >
                {ICE_BREAKER_FILTERS.map(f => {
                  const isActive = iceBreakerCategory === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setIceBreakerCategory(f.id);
                        handleDrawIceBreaker(f.id);
                      }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 14,
                        fontSize: 11,
                        fontWeight: isActive ? 900 : 700,
                        border: isActive
                          ? '1.5px solid #f472b6'
                          : '1px solid rgba(255, 255, 255, 0.12)',
                        background: isActive
                          ? 'rgba(244, 114, 182, 0.25)'
                          : 'rgba(255, 255, 255, 0.05)',
                        color: isActive ? '#fdf2f8' : '#cbd5e1',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <span>{f.icon}</span>
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>

              {drawnIceBreaker ? (
                <div 
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(20, 10, 24, 0.65) 0%, rgba(35, 12, 30, 0.65) 100%)', 
                    borderRadius: 12, 
                    padding: '14px',
                    border: '1px solid rgba(244, 114, 182, 0.2)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 22 }}>{drawnIceBreaker.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: '#fef08a' }}>
                        {drawnIceBreaker.category}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => handleCopyQuestion(drawnIceBreaker.question)}
                        style={{
                          background: copiedIceBreaker ? '#10b981' : 'rgba(255, 255, 255, 0.1)',
                          color: '#fff',
                          border: 'none',
                          borderRadius: 12,
                          padding: '3px 8px',
                          fontSize: 10,
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 3,
                          transition: 'background 0.2s',
                        }}
                        title="複製這句話題"
                      >
                        {copiedIceBreaker ? <Check size={11} /> : <Copy size={11} />}
                        <span>{copiedIceBreaker ? '已複製' : '複製'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDrawIceBreaker()}
                        style={{
                          background: 'rgba(244, 114, 182, 0.2)',
                          color: '#fbcfe8',
                          border: '1px solid rgba(244, 114, 182, 0.4)',
                          borderRadius: 12,
                          padding: '3px 8px',
                          fontSize: 10,
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 3,
                        }}
                        title="換下一張話題"
                      >
                        <Dices size={11} />
                        <span>換一張</span>
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: '#ffffff',
                      lineHeight: 1.5,
                      marginBottom: 8,
                      background: 'rgba(255, 255, 255, 0.05)',
                      padding: '8px 10px',
                      borderRadius: 8,
                      borderLeft: '3px solid #ec4899',
                    }}
                  >
                    {drawnIceBreaker.question}
                  </div>

                  <div style={{ fontSize: 11, color: '#fbcfe8', lineHeight: 1.45, marginBottom: 5 }}>
                    💡 <strong>為什麼好聊：</strong>{drawnIceBreaker.whyFun}
                  </div>
                  <div style={{ fontSize: 11, color: '#93c5fd', lineHeight: 1.45 }}>
                    ✨ <strong>接話延伸：</strong>{drawnIceBreaker.followUp}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12, padding: '16px 8px' }}>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>💬 🎲 💌</div>
                  <p style={{ margin: '0 0 10px 0', color: '#e2e8f0', fontWeight: 600 }}>
                    40 款精選約會破冰話題庫已就緒！突然安靜不知聊什麼？
                  </p>
                  <p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>
                    點擊上方分類或「抽一張話題」，秒速獲得最自然、零尷尬的心動話題！
                  </p>
                </div>
              )}
            </div>

            {/* 🍽️ 心動料理盲盒 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1.5px solid rgba(244, 114, 182, 0.35)',
                borderRadius: 14,
                padding: '14px',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <UtensilsCrossed size={16} color="#f472b6" />
                  <span style={{ fontSize: 14, fontWeight: 900, color: '#fce7f3' }}>
                    吃什麼都不決定？料理盲盒
                  </span>
                </div>
                <button
                  onClick={handleSpinDish}
                  disabled={isSpinningDish}
                  style={{
                    background: 'linear-gradient(135deg, #ec4899, #db2777)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 14,
                    padding: '5px 12px',
                    fontSize: 11,
                    fontWeight: 900,
                    cursor: isSpinningDish ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isSpinningDish ? '挑選中...' : '搖動盲盒 🎲'}
                </button>
              </div>

              {drawnDish ? (
                <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 12, padding: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 24 }}>{drawnDish.icon}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 900, color: '#fef08a' }}>
                        {drawnDish.name}
                      </div>
                      <div style={{ fontSize: 11, color: '#f472b6', fontWeight: 700 }}>
                        {drawnDish.vibe}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#e5e7eb', lineHeight: 1.45, marginBottom: 4 }}>
                    {drawnDish.desc}
                  </div>
                  <div style={{ fontSize: 10, color: '#fbcfe8', fontWeight: 700 }}>
                    🍷 推薦搭配：{drawnDish.recommendPairing}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: 12, padding: '14px 0' }}>
                  對方說「隨便都好」？點擊「搖動盲盒」，立刻決定今晚浪漫晚餐主旋律！
                </div>
              )}
            </div>

            {/* ⚠️ 約會防踩雷五大不可不知禁忌 */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 14,
                padding: '14px',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 900,
                  color: '#f87171',
                  marginBottom: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <AlertCircle size={16} />
                <span>約會五大避坑守則（千萬不要踩！）</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {DATE_AVOID_TRAPS.map(trap => (
                  <div
                    key={trap.title}
                    style={{
                      background: 'rgba(0,0,0,0.25)',
                      borderLeft: '3px solid #f87171',
                      borderRadius: '0 8px 8px 0',
                      padding: '8px 12px',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 900, color: '#fecaca', marginBottom: 2 }}>
                      {trap.title}
                    </div>
                    <div style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.4, marginBottom: 4 }}>
                      💣 地雷：{trap.trap}
                    </div>
                    <div style={{ fontSize: 11, color: '#86efac', lineHeight: 1.4, fontWeight: 700 }}>
                      🛡️ 解方：{trap.saviorTip}
                    </div>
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

