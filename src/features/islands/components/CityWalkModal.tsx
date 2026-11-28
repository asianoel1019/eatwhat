import React, { useState, useMemo } from 'react';
import { CITY_WALK_ROUTES, CITY_WALK_REGIONS } from '../data/cityWalkRoutes';
import type { CityWalkStop } from '../data/cityWalkRoutes';
import { 
  X, Star, ExternalLink, Navigation, 
  Dices, Compass, BookOpen, Footprints, Flame, Eye, ArrowLeft, ChevronRight, ChevronDown
} from 'lucide-react';
import { triggerHaptic } from '@/shared/native/bridge';
import { getCurrentTheme, getCityWalkZoneName, getCityWalkCoords } from '@/shared/config/worldSkins';

const STAMP_STORAGE_KEY = 'eatwhat_citywalk_stamps';

// 取得使用者已收集的景點印章
const getInitialStamps = (): Record<string, string> => {
  try {
    const raw = localStorage.getItem(STAMP_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

interface CityWalkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterEatWhat: () => void;
}

type RegionType = 'north' | 'hsinchu' | 'central' | 'south' | 'east';

export const CityWalkModal: React.FC<CityWalkModalProps> = ({
  isOpen,
  onClose,
  onEnterEatWhat: _onEnterEatWhat,
}) => {
  // 視圖層級：'map' (台灣地圖分區選擇) 或 'routes' (特定區域路線清單與詳情)
  const [viewLevel, setViewLevel] = useState<'map' | 'routes'>('map');
  const [activeRegion, setActiveRegion] = useState<RegionType>('north');
  const [selectedRouteId, setSelectedRouteId] = useState<string>('cw_dadaocheng');
  const [isRoutePickerOpen, setIsRoutePickerOpen] = useState(false);
  const [expandedTriviaIds, setExpandedTriviaIds] = useState<Record<string, boolean>>({});
  const [drawnFortune, setDrawnFortune] = useState<string | null>(null);

  // 集章護照狀態 (stopId -> 蓋印時間戳記)
  const [stamps, setStamps] = useState<Record<string, string>>(getInitialStamps);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationRouteTitle, setCelebrationRouteTitle] = useState('');

  // 取得目前區域的路線清單
  const currentRegionRoutes = useMemo(() => {
    return CITY_WALK_ROUTES.filter(r => r.region === activeRegion);
  }, [activeRegion]);

  // 目前選定的路線物件
  const activeRoute = useMemo(() => {
    return (
      CITY_WALK_ROUTES.find(r => r.id === selectedRouteId) ||
      currentRegionRoutes[0] ||
      CITY_WALK_ROUTES[0]
    );
  }, [selectedRouteId, currentRegionRoutes]);

  // 全台 200 個景點集章總數
  const totalStampsCount = useMemo(() => Object.keys(stamps).length, [stamps]);

  // 全台 50 條路線完整達成數
  const completedRoutesCount = useMemo(() => {
    return CITY_WALK_ROUTES.filter(r => r.stops.every(s => !!stamps[s.id])).length;
  }, [stamps]);

  // 當前路線 4 個點的集章資訊
  const activeRouteStamps = useMemo(() => {
    return activeRoute.stops.map(s => ({
      stop: s,
      isStamped: !!stamps[s.id],
      timestamp: stamps[s.id],
    }));
  }, [activeRoute, stamps]);

  const activeRouteStampedCount = activeRouteStamps.filter(s => s.isStamped).length;
  const isRouteFullyCompleted = activeRouteStampedCount === activeRoute.stops.length;

  // 切換站點蓋印打卡
  const toggleStamp = (stopId: string) => {
    const isCurrentlyStamped = !!stamps[stopId];
    const newStamps = { ...stamps };
    if (isCurrentlyStamped) {
      triggerHaptic('light');
      delete newStamps[stopId];
    } else {
      triggerHaptic('success');
      newStamps[stopId] = new Date().toISOString();
    }
    setStamps(newStamps);
    try {
      localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify(newStamps));
    } catch (e) {
      console.error('Failed to save stamps', e);
    }

    // 檢查若此條路線剛好集滿 4 個景點
    if (!isCurrentlyStamped) {
      const routeStopIds = activeRoute.stops.map(s => s.id);
      const isNowComplete = routeStopIds.every(id => id === stopId || !!newStamps[id]);
      if (isNowComplete) {
        setCelebrationRouteTitle(activeRoute.title);
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 4500);
      }
    }
  };

  if (!isOpen) return null;

  // 點擊地圖區域進入
  const handleSelectRegionFromMap = (region: RegionType) => {
    triggerHaptic('medium');
    setActiveRegion(region);
    setIsRoutePickerOpen(false);
    const firstRoute = CITY_WALK_ROUTES.find(r => r.region === region);
    if (firstRoute) {
      setSelectedRouteId(firstRoute.id);
    }
    setViewLevel('routes');
  };

  // 全台 50 條隨機抽籤
  const handleRandomAnywhere = () => {
    triggerHaptic('roll');
    setIsRoutePickerOpen(false);
    const randomIndex = Math.floor(Math.random() * CITY_WALK_ROUTES.length);
    const picked = CITY_WALK_ROUTES[randomIndex];
    setActiveRegion(picked.region);
    setSelectedRouteId(picked.id);
    setViewLevel('routes');
  };

  // 切換冷知識卡展開/收合
  const toggleTrivia = (stopId: string) => {
    triggerHaptic('light');
    setExpandedTriviaIds(prev => ({
      ...prev,
      [stopId]: !(prev[stopId] ?? true),
    }));
  };

  // 抽取老街文化尋味籤
  const handleDrawFortune = () => {
    triggerHaptic('roll');
    const culturalFortunes = [
      '🏮【建築尋寶】：抬頭尋找老洋樓山牆上的「泥塑花草」或「家族姓氏堂號」！',
      '🍵【老味品茗】：在老街巷弄內點一杯青草茶、冬瓜茶或杏仁茶，細細品嚐百年配方！',
      '⛩️【廟口祈福】：走進老廟向主神鞠躬三拜，細看屋樑上不用釘子的木構卡榫！',
      '📸【底片快門】：以老街紅磚拱圈或老車站為背景，幫朋友或自己拍一張文青復古照！',
      '💬【在地漫談】：買小吃時主動跟老闆說一句：「老闆，這攤開幾年了呀？」，聽一段老店歷史！',
      '🧧【緣分眷顧】：在老街求一個平安符、買一顆現烤熱綠豆糕，隨身攜帶沾滿滿好運！',
    ];
    const pick = culturalFortunes[Math.floor(Math.random() * culturalFortunes.length)];
    setDrawnFortune(pick);
  };

  return (
    <div 
      className="fullscreen-portal-modal" 
      onClick={e => e.stopPropagation()}
      style={{
        background: 'linear-gradient(180deg, #fdfbf7 0%, #f4eee3 100%)',
        overflow: 'hidden',
      }}
    >
      {/* 🎉 4 站全線集滿榮譽 Toast 彈窗 */}
      {showCelebration && (
        <div 
          style={{
            position: 'absolute',
            top: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 99999,
            background: 'linear-gradient(135deg, #991b1b 0%, #78350f 100%)',
            color: '#ffffff',
            padding: '12px 22px',
            borderRadius: 30,
            boxShadow: '0 12px 36px rgba(0,0,0,0.45), 0 0 20px #f59e0b',
            border: '2px solid #fde68a',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            pointerEvents: 'none',
            maxWidth: '90%',
          }}
        >
          <span style={{ fontSize: 28, flexShrink: 0 }}>🎉💮</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 900, color: '#fef08a' }}>
              【4 站全線漫步大圓滿！】
            </div>
            <div style={{ fontSize: 11, color: '#fef3c7', marginTop: 2 }}>
              恭喜踏遍【{celebrationRouteTitle}】所有景點！解鎖榮譽文化紀念印記！
            </div>
          </div>
        </div>
      )}

        {/* ========================================================
            視圖 1: 海綿寶寶風格台灣冒險大分區地圖 (Level 1: Map View)
            ======================================================== */}
        {viewLevel === 'map' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Header */}
            <div 
              style={{
                padding: '14px 18px',
                borderBottom: '1px solid rgba(217, 119, 6, 0.2)',
                background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24, filter: 'drop-shadow(0 2px 6px rgba(217,119,6,0.3))' }}>🗺️</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <h2 style={{ fontSize: 17, fontWeight: 900, color: '#78350f', margin: 0 }}>
                      {getCurrentTheme().modals.citywalk.title}
                    </h2>
                  </div>
                  <p style={{ fontSize: 11, color: '#92400e', margin: '2px 0 0 0' }}>
                    {getCurrentTheme().modals.citywalk.subtitle}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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
                    boxShadow: '0 2px 8px rgba(217, 119, 6, 0.35)',
                  }}
                  title="全台 50 條隨機抽籤"
                >
                  <Dices size={14} />
                  <span>{getCurrentTheme().modals.citywalk.randomBtn}</span>
                </button>

                <button 
                  className="icon-btn" 
                  onClick={onClose} 
                  title="關閉"
                  style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#78350f' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* 🏮 全台走讀護照進度條 (Map View) */}
            <div 
              style={{
                padding: '8px 18px',
                background: 'linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%)',
                borderBottom: '1px solid rgba(217, 119, 6, 0.18)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 11,
                color: '#78350f',
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 14 }}>🏮</span>
                <span>全台文化漫步集章護照</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>已蓋章 <strong style={{ color: '#b91c1c', fontSize: 12 }}>{totalStampsCount}</strong> / 200 景點</span>
                <span style={{ color: '#d97706' }}>•</span>
                <span>完成 <strong style={{ color: '#b45309', fontSize: 12 }}>{completedRoutesCount}</strong> / 50 條路線</span>
              </span>
            </div>

            {/* 台灣地圖容器 (可滑動，直式比例) */}
            <div 
              style={{
                flex: 1,
                overflowY: 'auto',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                padding: '12px 14px 20px 14px',
              }}
            >
              <div 
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: 440,
                  aspectRatio: '9 / 16',
                  borderRadius: 22,
                  overflow: 'hidden',
                  boxShadow: '0 12px 36px rgba(0,0,0,0.7), 0 0 20px rgba(251, 191, 36, 0.15)',
                  border: '2px solid rgba(251, 191, 36, 0.25)',
                  flexShrink: 0,
                }}
              >
                <img 
                  src={getCurrentTheme().images.citywalk} 
                  alt="文化慢遊地圖"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />

                {/* === 熱區 1: 北部走讀 / 北部老街吃透透 === */}
                <button
                  onClick={() => handleSelectRegionFromMap('north')}
                  className="portal-hotspot"
                  style={getCityWalkCoords('north', { top: '14%', left: '38%', width: '48%', height: '14%' })}
                  title="進入北部走讀 (10條路線)"
                >
                  <div className="hotspot-pulse pulse-orange" />
                  <div className="hotspot-badge" style={{ background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.95), rgba(220, 38, 38, 0.95))', border: '1.5px solid #fdba74' }}>
                    <span className="badge-icon">🏙️</span>
                    <span className="badge-title">{getCityWalkZoneName('north')} (10)</span>
                    <ChevronRight size={13} className="badge-arrow" />
                  </div>
                </button>

                {/* === 熱區 2: 桃竹苗客莊 / 竹苗客莊採茶趣 === */}
                <button
                  onClick={() => handleSelectRegionFromMap('hsinchu')}
                  className="portal-hotspot"
                  style={getCityWalkCoords('hsinchu', { top: '27%', left: '8%', width: '46%', height: '14%' })}
                  title="進入桃竹苗客莊 (10條路線)"
                >
                  <div className="hotspot-pulse pulse-cyan" />
                  <div className="hotspot-badge" style={{ background: 'linear-gradient(135deg, rgba(14, 116, 144, 0.95), rgba(13, 148, 136, 0.95))', border: '1.5px solid #bae6fd' }}>
                    <span className="badge-icon">🌾</span>
                    <span className="badge-title">{getCityWalkZoneName('hsinchu')} (10)</span>
                    <ChevronRight size={13} className="badge-arrow" />
                  </div>
                </button>

                {/* === 熱區 3: 中彰投名城 / 中部文創市集攤 === */}
                <button
                  onClick={() => handleSelectRegionFromMap('central')}
                  className="portal-hotspot"
                  style={getCityWalkCoords('central', { top: '44%', left: '16%', width: '46%', height: '14%' })}
                  title="進入中彰投名城 (10條路線)"
                >
                  <div className="hotspot-pulse pulse-purple" />
                  <div className="hotspot-badge" style={{ background: 'linear-gradient(135deg, rgba(126, 34, 206, 0.95), rgba(79, 70, 229, 0.95))', border: '1.5px solid #e9d5ff' }}>
                    <span className="badge-icon">🏛️</span>
                    <span className="badge-title">{getCityWalkZoneName('central')} (10)</span>
                    <ChevronRight size={13} className="badge-arrow" />
                  </div>
                </button>

                {/* === 熱區 4: 雲嘉南高屏 / 南部古蹟美食胃 === */}
                <button
                  onClick={() => handleSelectRegionFromMap('south')}
                  className="portal-hotspot"
                  style={getCityWalkCoords('south', { top: '65%', left: '10%', width: '50%', height: '15%' })}
                  title="進入雲嘉南高屏 (10條路線)"
                >
                  <div className="hotspot-pulse pulse-amber" />
                  <div className="hotspot-badge" style={{ background: 'linear-gradient(135deg, rgba(180, 83, 9, 0.95), rgba(217, 119, 6, 0.95))', border: '1.5px solid #fef08a' }}>
                    <span className="badge-icon">🏯</span>
                    <span className="badge-title">{getCityWalkZoneName('south')} (10)</span>
                    <ChevronRight size={13} className="badge-arrow" />
                  </div>
                </button>

                {/* === 熱區 5: 宜花東慢活 / 東部山海鐵道遊 === */}
                <button
                  onClick={() => handleSelectRegionFromMap('east')}
                  className="portal-hotspot"
                  style={getCityWalkCoords('east', { top: '48%', left: '52%', width: '44%', height: '14%' })}
                  title="進入宜花東慢活 (10條路線)"
                >
                  <div className="hotspot-pulse pulse-cyan" />
                  <div className="hotspot-badge" style={{ background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.95), rgba(16, 185, 129, 0.95))', border: '1.5px solid #7dd3fc' }}>
                    <span className="badge-icon">🌊</span>
                    <span className="badge-title">{getCityWalkZoneName('east')} (10)</span>
                    <ChevronRight size={13} className="badge-arrow" />
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            視圖 2: 區域路線清單與詳情 (Level 2: Region Explorer)
            ======================================================== */}
        {viewLevel === 'routes' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Header: 含返回地圖按鈕與區域標題 */}
            <div 
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid rgba(217, 119, 6, 0.2)',
                background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    setViewLevel('map');
                  }}
                  style={{
                    background: '#fef3c7',
                    color: '#78350f',
                    border: '1px solid #fcd34d',
                    borderRadius: 18,
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                  title={getCurrentTheme().id === 'theme2' ? "返回文化森林" : "返回台灣地圖"}
                >
                  <ArrowLeft size={13} />
                  <span>{getCurrentTheme().id === 'theme2' ? "文化森林" : "台灣地圖"}</span>
                </button>

                <h3 style={{ fontSize: 15, fontWeight: 900, color: '#78350f', margin: 0 }}>
                  {getCityWalkZoneName(activeRegion)}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button 
                  className="icon-btn" 
                  onClick={onClose} 
                  title="關閉"
                  style={{ background: 'rgba(180, 83, 9, 0.1)', color: '#78350f' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* 🏮 全台走讀護照進度條 (Routes View) */}
            <div 
              style={{
                padding: '6px 16px',
                background: 'linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%)',
                borderBottom: '1px solid rgba(217, 119, 6, 0.15)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 11,
                color: '#78350f',
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 13 }}>🏮</span>
                <span>全台文化漫步集章護照</span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>已蓋印 <strong style={{ color: '#b91c1c', fontSize: 12 }}>{totalStampsCount}</strong> / 200 點</span>
                <span style={{ color: '#d97706' }}>•</span>
                <span>完成 <strong style={{ color: '#b45309', fontSize: 12 }}>{completedRoutesCount}</strong> / 50 條</span>
              </span>
            </div>

            {/* 區域切換快捷藥丸列 (乾淨非巢狀) */}
            <div 
              style={{
                padding: '8px 14px',
                background: 'rgba(255, 255, 255, 0.85)',
                borderBottom: '1px solid rgba(217, 119, 6, 0.15)',
                display: 'flex',
                gap: 6,
                overflowX: 'auto',
                scrollbarWidth: 'none',
                flexShrink: 0,
              }}
            >
              {(['north', 'hsinchu', 'central', 'south', 'east'] as const).map(regKey => {
                const isCurrent = activeRegion === regKey;
                const regInfo = CITY_WALK_REGIONS.find(r => r.id === regKey);
                return (
                  <button
                    key={regKey}
                    onClick={() => {
                      triggerHaptic('light');
                      setActiveRegion(regKey);
                      setIsRoutePickerOpen(false);
                      const first = CITY_WALK_ROUTES.find(r => r.region === regKey);
                      if (first) setSelectedRouteId(first.id);
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 14,
                      fontSize: 11,
                      fontWeight: 700,
                      border: isCurrent ? '1px solid #b45309' : '1px solid rgba(217, 119, 6, 0.25)',
                      background: isCurrent ? 'linear-gradient(135deg, #d97706, #b45309)' : '#ffffff',
                      color: isCurrent ? '#ffffff' : '#78350f',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      boxShadow: isCurrent ? '0 2px 8px rgba(217, 119, 6, 0.25)' : 'none',
                    }}
                  >
                    {regInfo?.emoji} {getCityWalkZoneName(regKey)} ({regInfo?.count})
                  </button>
                );
              })}
            </div>

            {/* 主內容區：單一垂直捲動流，絕無巢狀水平捲軸！ */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px' }}>
              {/* 路線下拉切換器 (下拉時全卡片展開供選擇) */}
              <div style={{ marginBottom: 14 }}>
                <div 
                  onClick={() => {
                    triggerHaptic('light');
                    setIsRoutePickerOpen(!isRoutePickerOpen);
                  }}
                  style={{
                    background: '#ffffff',
                    border: isRoutePickerOpen ? '1.5px solid #d97706' : '1px solid rgba(217, 119, 6, 0.3)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '12px 14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    boxShadow: isRoutePickerOpen 
                      ? '0 0 16px rgba(217, 119, 6, 0.2)' 
                      : '0 4px 12px rgba(180, 83, 9, 0.08)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                    <div 
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 12,
                        background: '#fef3c7',
                        border: '1px solid #fcd34d',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 20,
                        flexShrink: 0,
                      }}
                    >
                      {activeRoute.coverEmoji}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <span style={{ fontSize: 10, color: '#b45309', fontWeight: 800 }}>
                          探索中路線 (點此切換)
                        </span>
                        <span 
                          style={{
                            fontSize: 10,
                            color: '#92400e',
                            background: '#fef3c7',
                            padding: '1px 6px',
                            borderRadius: 8,
                            fontWeight: 700,
                          }}
                        >
                          該區共 {currentRegionRoutes.length} 條
                        </span>
                      </div>
                      <div 
                        style={{ 
                          fontSize: 13, 
                          fontWeight: 900, 
                          color: '#292524', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          whiteSpace: 'nowrap' 
                        }}
                      >
                        {activeRoute.title}
                      </div>
                      <div style={{ fontSize: 11, color: '#78716c', marginTop: 2 }}>
                        📍 {activeRoute.city} {activeRoute.district} • {activeRoute.totalDistance} • {activeRoute.stops.length} 站點
                      </div>
                    </div>
                  </div>

                  <div 
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      background: isRoutePickerOpen ? '#d97706' : '#fef3c7',
                      color: isRoutePickerOpen ? '#ffffff' : '#78350f',
                      padding: '6px 10px',
                      borderRadius: 18,
                      fontSize: 11,
                      fontWeight: 900,
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                      border: '1px solid #fcd34d',
                    }}
                  >
                    <span>{isRoutePickerOpen ? '收合' : '展開全路線'}</span>
                    <ChevronDown 
                      size={14} 
                      style={{ 
                        transform: isRoutePickerOpen ? 'rotate(180deg)' : 'rotate(0deg)', 
                        transition: 'transform 0.2s ease' 
                      }} 
                    />
                  </div>
                </div>

                {/* 下拉全卡片展開區 (全卡片展開供選擇) */}
                {isRoutePickerOpen && (
                  <div 
                    style={{
                      marginTop: 8,
                      padding: '10px',
                      borderRadius: 'var(--radius-lg)',
                      background: '#faf6f0',
                      border: '1.5px solid #d97706',
                      boxShadow: '0 8px 24px rgba(180, 83, 9, 0.12)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      maxHeight: 420,
                      overflowY: 'auto',
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#78350f', padding: '2px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>📋 該區全 10 條路線卡片 (點選即載入)：</span>
                      <span style={{ fontSize: 10, color: '#92400e' }}>點擊收合</span>
                    </div>

                    {currentRegionRoutes.map((route, idx) => {
                      const isSelected = route.id === activeRoute.id;
                      const routeDoneCount = route.stops.filter(s => !!stamps[s.id]).length;
                      const isRouteDone = routeDoneCount === route.stops.length;
                      return (
                        <div
                          key={route.id}
                          onClick={() => {
                            triggerHaptic('light');
                            setSelectedRouteId(route.id);
                            setIsRoutePickerOpen(false);
                          }}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 'var(--radius-md)',
                            background: isSelected 
                              ? 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)' 
                              : '#ffffff',
                            border: isSelected ? '1.5px solid #d97706' : '1px solid rgba(217, 119, 6, 0.18)',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                              <span 
                                style={{
                                  fontSize: 10,
                                  fontWeight: 900,
                                  color: isSelected ? '#b45309' : '#a8a29e',
                                  width: 20,
                                  textAlign: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                #{idx + 1}
                              </span>
                              <span style={{ fontSize: 20, flexShrink: 0 }}>{route.coverEmoji}</span>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: 13, fontWeight: 900, color: isSelected ? '#78350f' : '#1c1917', lineHeight: 1.3 }}>
                                  {route.title}
                                </div>
                                <div style={{ fontSize: 11, color: '#b45309', marginTop: 2 }}>
                                  📍 {route.city} {route.district} • {route.totalDistance} • 約 {route.stepsEstimated.toLocaleString()} 步 • 4 景點
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                              {isRouteDone ? (
                                <span 
                                  style={{ 
                                    fontSize: 10, 
                                    fontWeight: 900, 
                                    color: '#15803d', 
                                    background: '#dcfce7', 
                                    padding: '2px 7px', 
                                    borderRadius: 10,
                                    border: '1px solid #86efac',
                                  }}
                                >
                                  💮 4/4 圓滿
                                </span>
                              ) : routeDoneCount > 0 ? (
                                <span 
                                  style={{ 
                                    fontSize: 10, 
                                    fontWeight: 800, 
                                    color: '#b45309', 
                                    background: '#fef3c7', 
                                    padding: '2px 6px', 
                                    borderRadius: 10,
                                  }}
                                >
                                  集章 {routeDoneCount}/4
                                </span>
                              ) : null}

                              {isSelected && (
                                <span 
                                  style={{ 
                                    fontSize: 10, 
                                    fontWeight: 900, 
                                    color: '#ffffff', 
                                    background: '#d97706', 
                                    padding: '2px 8px', 
                                    borderRadius: 10,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  探索中
                                </span>
                              )}
                            </div>
                          </div>

                          <div style={{ fontSize: 11, color: '#78716c', marginTop: 4, paddingLeft: 28, lineHeight: 1.3 }}>
                            {route.themeVibe}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 選中路線之詳細內容看板 */}
              <div 
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-lg)',
                  background: '#ffffff',
                  border: '1.5px solid rgba(217, 119, 6, 0.25)',
                  boxShadow: '0 4px 16px rgba(180, 83, 9, 0.06)',
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <span 
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: '#92400e',
                        background: '#fef3c7',
                        padding: '2px 8px',
                        borderRadius: 10,
                      }}
                    >
                      📍 {activeRoute.city} {activeRoute.district}
                    </span>
                    <h4 style={{ fontSize: 16, fontWeight: 900, color: '#1c1917', margin: '6px 0 2px 0' }}>
                      {activeRoute.title}
                    </h4>
                    <p style={{ fontSize: 12, color: '#78350f', margin: 0, lineHeight: 1.4 }}>
                      {activeRoute.themeVibe}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const fullQuery = activeRoute.stops.map(s => s.name).join(' to ');
                      window.open(`https://www.google.com/maps/dir/${encodeURIComponent(fullQuery)}`, '_blank');
                    }}
                    style={{
                      flexShrink: 0,
                      background: 'linear-gradient(135deg, #d97706, #b45309)',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: 11,
                      padding: '7px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      boxShadow: '0 2px 8px rgba(217, 119, 6, 0.3)',
                    }}
                  >
                    <Navigation size={12} />
                    <span>全線導航</span>
                  </button>
                </div>

                {/* 散步健康與步數數據條 */}
                <div 
                  style={{
                    marginTop: 10,
                    paddingTop: 8,
                    borderTop: '1px dashed rgba(217, 119, 6, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-around',
                    fontSize: 11,
                    color: '#57534e',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Footprints size={13} color="#0284c7" />
                    <span>約 <strong>{activeRoute.stepsEstimated.toLocaleString()}</strong> 步</span>
                  </div>
                  <div style={{ color: 'rgba(217, 119, 6, 0.25)' }}>|</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Compass size={13} color="#d97706" />
                    <span>{activeRoute.totalDistance}</span>
                  </div>
                  <div style={{ color: 'rgba(217, 119, 6, 0.25)' }}>|</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Flame size={13} color="#e11d48" />
                    <span>消食 <strong>{activeRoute.caloriesBurned}</strong> kcal</span>
                  </div>
                </div>
              </div>

              {/* 🏮 今日老街文化尋味籤 (互動彩蛋工具) */}
              <div 
                style={{
                  marginBottom: 16,
                  padding: '12px 14px',
                  background: '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(217, 119, 6, 0.2)',
                  boxShadow: '0 2px 8px rgba(180, 83, 9, 0.04)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#78350f', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>🏮 今日老街文化尋味籤</span>
                    <span className="card-badge" style={{ background: '#fef3c7', color: '#b45309', fontSize: 9 }}>
                      漫遊彩蛋
                    </span>
                  </span>
                  <button
                    onClick={handleDrawFortune}
                    style={{
                      background: '#fef3c7',
                      color: '#78350f',
                      border: '1px solid #fcd34d',
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: 14,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <span>🎋 抽籤試試</span>
                  </button>
                </div>

                {drawnFortune ? (
                  <div 
                    style={{
                      padding: '8px 12px',
                      background: '#fffbeb',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#78350f',
                      borderLeft: '3px solid #d97706',
                    }}
                  >
                    {drawnFortune}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: '#78716c' }}>
                    出發散步前抽一張文化籤，尋找老街巷弄內隱藏的建築泥塑、百年老味與人情對話！
                  </div>
                )}
              </div>

              {/* 💮 文化漫步集章手帳 (4 站點收集進度條與護照卡) */}
              <div 
                style={{
                  marginBottom: 16,
                  padding: '14px 16px',
                  background: isRouteFullyCompleted
                    ? 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 50%, #fde68a 100%)'
                    : '#ffffff',
                  borderRadius: 'var(--radius-lg)',
                  border: isRouteFullyCompleted 
                    ? '2px solid #d97706' 
                    : '1.5px solid rgba(217, 119, 6, 0.22)',
                  boxShadow: isRouteFullyCompleted
                    ? '0 6px 20px rgba(217, 119, 6, 0.22)'
                    : '0 2px 10px rgba(180, 83, 9, 0.05)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 18 }}>💮</span>
                    <span style={{ fontSize: 14, fontWeight: 900, color: '#78350f' }}>
                      漫步集章手帳
                    </span>
                    <span 
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '2px 8px',
                        borderRadius: 12,
                        background: isRouteFullyCompleted ? '#b45309' : '#fef3c7',
                        color: isRouteFullyCompleted ? '#ffffff' : '#92400e',
                      }}
                    >
                      {isRouteFullyCompleted ? '🎉 4/4 全線圓滿收集！' : `已打卡 ${activeRouteStampedCount} / 4 景點`}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#b45309', fontWeight: 900 }}>
                    {Math.round((activeRouteStampedCount / 4) * 100)}% 完成
                  </div>
                </div>

                {/* 收集進度條 */}
                <div 
                  style={{
                    height: 6,
                    width: '100%',
                    background: '#f5f5f4',
                    borderRadius: 4,
                    overflow: 'hidden',
                    marginBottom: 12,
                    border: '1px solid rgba(217, 119, 6, 0.15)',
                  }}
                >
                  <div 
                    style={{
                      height: '100%',
                      width: `${(activeRouteStampedCount / 4) * 100}%`,
                      background: isRouteFullyCompleted 
                        ? 'linear-gradient(90deg, #f59e0b, #dc2626)' 
                        : 'linear-gradient(90deg, #f59e0b, #d97706)',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>

                {/* 4 個景點的專屬蓋章戳印槽 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {activeRouteStamps.map((item, idx) => (
                    <div 
                      key={item.stop.id}
                      onClick={() => toggleStamp(item.stop.id)}
                      style={{
                        cursor: 'pointer',
                        padding: '8px 4px',
                        borderRadius: 'var(--radius-md)',
                        textAlign: 'center',
                        background: item.isStamped ? 'rgba(220, 38, 38, 0.05)' : '#fafaf9',
                        border: item.isStamped ? '1.5px solid #dc2626' : '1.5px dashed #d6d3d1',
                        position: 'relative',
                        transition: 'all 0.2s ease',
                      }}
                      title={item.isStamped ? '已蓋印，點擊可取消' : '點擊蓋章代表去過了'}
                    >
                      <div style={{ fontSize: 9, fontWeight: 800, color: item.isStamped ? '#b91c1c' : '#a8a29e' }}>
                        景點 {idx + 1}
                      </div>
                      <div 
                        style={{
                          width: 34,
                          height: 34,
                          margin: '4px auto',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                          background: item.isStamped ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : '#f5f5f4',
                          color: item.isStamped ? '#ffffff' : '#a8a29e',
                          boxShadow: item.isStamped ? '0 2px 8px rgba(220, 38, 38, 0.35)' : 'none',
                          border: item.isStamped ? '1px solid #991b1b' : '1px dashed #d6d3d1',
                          transform: item.isStamped ? 'rotate(-6deg)' : 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {item.isStamped ? '💮' : `${idx + 1}`}
                      </div>
                      <div 
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: item.isStamped ? '#991b1b' : '#78716c',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          padding: '0 2px',
                        }}
                      >
                        {item.isStamped ? '已走訪 💮' : item.stop.name.slice(0, 4)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 全線完成專屬榮譽 */}
                {isRouteFullyCompleted && (
                  <div 
                    style={{
                      marginTop: 12,
                      padding: '9px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: 'linear-gradient(135deg, #d97706, #b45309)',
                      color: '#ffffff',
                      fontSize: 11,
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      boxShadow: '0 2px 8px rgba(217, 119, 6, 0.3)',
                    }}
                  >
                    <span style={{ fontSize: 20 }}>🏅</span>
                    <div>
                      <div style={{ fontWeight: 900, fontSize: 12 }}>全線收集圓滿！</div>
                      <div style={{ opacity: 0.95, fontSize: 10 }}>您已踏遍本路線 4 大文化名勝，解鎖「{activeRoute.city} • 深度漫遊者」專屬印記！</div>
                    </div>
                  </div>
                )}
              </div>

              {/* 站點詳細時間軸卡片 (單純向下排列，無任何擠壓) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {activeRoute.stops.map((stop: CityWalkStop, index: number) => {
                  const isTriviaOpen = expandedTriviaIds[stop.id] ?? true;
                  const isStopStamped = !!stamps[stop.id];
                  return (
                    <div 
                      key={stop.id}
                      style={{
                        padding: 14,
                        background: '#ffffff',
                        borderRadius: 'var(--radius-lg)',
                        border: isStopStamped 
                          ? '1.5px solid rgba(220, 38, 38, 0.4)' 
                          : '1px solid rgba(217, 119, 6, 0.18)',
                        boxShadow: isStopStamped 
                          ? '0 3px 12px rgba(220, 38, 38, 0.08)' 
                          : '0 2px 10px rgba(180, 83, 9, 0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        position: 'relative',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {/* 標題與評分列 */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span 
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: '50%',
                              background: isStopStamped 
                                ? 'linear-gradient(135deg, #ef4444, #b91c1c)' 
                                : 'linear-gradient(135deg, #f59e0b, #d97706)',
                              color: '#ffffff',
                              fontWeight: 900,
                              fontSize: isStopStamped ? 14 : 12,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: isStopStamped 
                                ? '0 2px 8px rgba(220, 38, 38, 0.4)' 
                                : '0 2px 6px rgba(217, 119, 6, 0.3)',
                              flexShrink: 0,
                              transform: isStopStamped ? 'rotate(-8deg)' : 'none',
                              transition: 'all 0.2s ease',
                            }}
                          >
                            {isStopStamped ? '💮' : index + 1}
                          </span>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 900, color: '#1c1917' }}>
                              {stop.name}
                            </div>
                            <div style={{ fontSize: 11, color: '#b45309', fontWeight: 700, marginTop: 1 }}>
                              {stop.tag}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: '#d97706', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                          <Star size={13} fill="#d97706" color="#d97706" />
                          <span>{stop.rating}</span>
                          <span style={{ fontSize: 11, color: '#78716c', marginLeft: 4 }}>{stop.price}</span>
                        </div>
                      </div>

                      {/* 亮點描述 */}
                      <div style={{ fontSize: 12, color: '#292524', lineHeight: 1.45 }}>
                        {stop.highlight}
                      </div>

                      {/* 標籤 */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {stop.featureTags.map(tag => (
                          <span 
                            key={tag}
                            style={{
                              fontSize: 10,
                              padding: '2px 6px',
                              borderRadius: 4,
                              background: '#fef3c7',
                              color: '#92400e',
                              border: '1px solid #fde68a',
                            }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* 💡 老街冷知識故事小卡 */}
                      <div 
                        style={{
                          marginTop: 4,
                          padding: '10px 12px',
                          background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                          borderRadius: 'var(--radius-md)',
                          borderLeft: '3px solid #d97706',
                        }}
                      >
                        <div 
                          onClick={() => toggleTrivia(stop.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 800,
                            color: '#78350f',
                            marginBottom: isTriviaOpen ? 6 : 0,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <BookOpen size={13} color="#d97706" />
                            <span>老街冷知識故事</span>
                          </div>
                          <span style={{ fontSize: 10, color: '#92400e' }}>
                            {isTriviaOpen ? '收合 ▲' : '展開觀看 ▼'}
                          </span>
                        </div>

                        {isTriviaOpen && (
                          <div style={{ fontSize: 12, color: '#78350f', lineHeight: 1.5 }}>
                            {stop.storyTrivia}
                          </div>
                        )}
                      </div>

                      {/* 秘境小提示 (若有) */}
                      {stop.secretSpot && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#047857' }}>
                          <Eye size={12} color="#059669" />
                          <span>{stop.secretSpot}</span>
                        </div>
                      )}

                      {/* 底部功能按鈕列：蓋章打卡 + Google Maps 導航 */}
                      <div 
                        style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          marginTop: 6, 
                          paddingTop: 8, 
                          borderTop: '1px dashed rgba(217, 119, 6, 0.18)' 
                        }}
                      >
                        {/* 💮 蓋章打卡按鈕 */}
                        <button
                          onClick={() => toggleStamp(stop.id)}
                          style={{
                            background: isStopStamped 
                              ? 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)' 
                              : 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                            border: isStopStamped ? '1.5px solid #dc2626' : '1.5px solid #d97706',
                            borderRadius: 18,
                            padding: '5px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            transition: 'all 0.15s ease',
                            boxShadow: isStopStamped ? '0 2px 6px rgba(220, 38, 38, 0.18)' : '0 2px 6px rgba(217, 119, 6, 0.12)',
                          }}
                        >
                          <span style={{ fontSize: 13 }}>{isStopStamped ? '💮' : '🏮'}</span>
                          <span 
                            style={{
                              fontSize: 11,
                              fontWeight: 900,
                              color: isStopStamped ? '#991b1b' : '#78350f',
                            }}
                          >
                            {isStopStamped ? '已蓋印 • 去過了' : '蓋個章代表去過了'}
                          </span>
                        </button>

                        {/* 導航至此站點 */}
                        <button
                          onClick={() => {
                            const query = encodeURIComponent(`${stop.name} ${stop.address}`);
                            window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#b45309',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: 0,
                          }}
                        >
                          <span>導航至此站點</span>
                          <ExternalLink size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
  );
};

