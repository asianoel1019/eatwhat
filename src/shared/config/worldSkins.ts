import type { WorldThemeSkin } from '@/shared/types';

/**
 * 吃啥 2.0 內建三大世界觀皮膚完整註冊表
 * 完整保留每套世界觀的 5 張大圖、精準紅框按鈕座標 (hotspotCoords)、專屬命名與動態粒子效果。
 * 營運端可透過 public/config/season-theme.json 遠端排程切換或擴充春節/中秋/週年慶限定皮膚。
 */
export const BUILTIN_WORLD_SKINS: Record<string, WorldThemeSkin> = {
  theme1: {
    id: 'theme1',
    name: '比奇堡冒險大世界',
    tagline: '比奇堡慢遊',
    icon: '🧽',
    headerTitle: '吃啥？冒險大世界',
    headerSubtitle: '點擊地圖五大主題島嶼，開啟專屬行程',
    headerColor: '#fef08a',
    subtitleColor: '#93c5fd',
    ambientType: 'bubbles',
    palette: {
      primary: '#0ea5e9',
      secondary: '#facc15',
      glow: 'rgba(14, 165, 233, 0.35)',
    },
    images: {
      portal: '/images/theme1/adventure_portal_map.jpg',
      coffee: '/images/theme1/coffee_island_map.jpg',
      nightlife: '/images/theme1/nightlife_island_map.jpg',
      date: '/images/theme1/date_island_map.jpg',
      citywalk: '/images/theme1/taiwan_citywalk_map.jpg',
    },
    buttons: {
      eatwhat: { label: '吃啥', icon: '🍔' },
      nightlife: { label: '微醺夜生活', icon: '🍸' },
      cafe: { label: '咖啡跳島', icon: '☕' },
      date: { label: '約會救星', icon: '💖' },
      citywalk: { label: '文化漫遊', icon: '📸' },
    },
    modals: {
      cafe: { title: '咖啡跳島', subtitle: '點擊海綿寶寶風格咖啡島嶼，展開專屬漫遊路線', randomBtn: '☕ 隨機跳島' },
      nightlife: { title: '微醺夜生活', subtitle: '點選海底霓虹五大海溝，探索酒吧與夜行路線', guideBtn: '🚕 酒客指南', randomBtn: '隨機探吧' },
      date: { title: '約會救星', subtitle: '比奇堡五大浪漫海岸 • 灣是灣、岬是岬、角是角、島是島', guideBtn: '💖 急救箱', randomBtn: '隨機浪漫' },
      citywalk: { title: '文化漫遊', subtitle: '點選台灣地圖分區，進入專屬探索路線', fortuneBtn: '🏮 尋味抽籤', randomBtn: '隨機走讀' },
    },
    hotspotCoords: {
      eatwhat: { top: '72.1%', left: '42.6%' },
      nightlife: { top: '13.7%', left: '19.8%' },
      cafe: { top: '56.7%', left: '34%' },
      date: { top: '27.1%', left: '79%' },
      citywalk: { top: '93.3%', left: '84.9%' },
    },
  },
  theme2: {
    id: 'theme2',
    name: '吉卜力手繪水彩奇幻島',
    tagline: '吉卜力慢遊',
    icon: '🍃',
    headerTitle: '吃啥？奇幻美食島',
    headerSubtitle: '點擊地圖五大奇幻領地，開啟童話美食之旅',
    headerColor: '#fef9c3',
    subtitleColor: '#bbf7d0',
    ambientType: 'leaves',
    palette: {
      primary: '#10b981',
      secondary: '#f59e0b',
      glow: 'rgba(16, 185, 129, 0.34)',
    },
    images: {
      portal: '/images/theme2/adventure_portal_map.jpg',
      coffee: '/images/theme2/coffee_island_map.jpg',
      nightlife: '/images/theme2/nightlife_island_map.jpg',
      date: '/images/theme2/date_island_map.jpg',
      citywalk: '/images/theme2/taiwan_citywalk_map.jpg',
    },
    buttons: {
      eatwhat: { label: '吃啥主城', icon: '🍞' },
      nightlife: { label: '微醺案內所', icon: '🏮' },
      cafe: { label: '咖啡升空島', icon: '🎈' },
      date: { label: '約會照明塔', icon: '🗼' },
      citywalk: { label: '文化森林', icon: '🍃' },
    },
    modals: {
      cafe: { title: '咖啡升空島', subtitle: '飛向吉卜力高空雲島，探索梯田蒸汽咖啡焙煎所與遊牧工坊', randomBtn: '🎈 升空漫遊' },
      nightlife: { title: '微醺案內所', subtitle: '走入神隱湯屋紅燈籠運河，尋訪深夜居酒肆與幻境酒吧', guideBtn: '🏮 夜行生存帖', randomBtn: '籤筒夜探' },
      date: { title: '約會照明塔', subtitle: '向晚夕陽餘暉海灣 • 野花崖壁白燈塔與浪漫帆船港', guideBtn: '🌹 破冰花帖', randomBtn: '海風漫巡' },
      citywalk: { title: '文化森林', subtitle: '漫步神木密林石階與古樸茶閣，走讀綠意島嶼人文風土', fortuneBtn: '🍃 森林尋味籤', randomBtn: '綠意尋幽' },
    },
    hotspotCoords: {
      eatwhat: { top: '72.2%', left: '23.7%' },
      nightlife: { top: '20.6%', left: '13.8%' },
      cafe: { top: '50.9%', left: '15.6%' },
      date: { top: '25.3%', left: '88.1%' },
      citywalk: { top: '69.9%', left: '84.6%' },
    },
  },
  theme3: {
    id: 'theme3',
    name: '肥鵝美食場',
    tagline: '肥鵝開吃',
    icon: '🪿',
    headerTitle: '吃啥？肥鵝美食場',
    headerSubtitle: '跟著肥鵝爽吃美食！點擊五大主場開啟吃貨巡迴',
    headerColor: '#fef08a',
    subtitleColor: '#fed7aa',
    ambientType: 'bubbles',
    palette: {
      primary: '#ff6433',
      secondary: '#ff9f1c',
      glow: 'rgba(255, 100, 51, 0.35)',
    },
    images: {
      portal: '/images/theme3/adventure_portal_map.jpg',
      coffee: '/images/theme3/coffee_island_map.jpg',
      nightlife: '/images/theme3/nightlife_island_map.jpg',
      date: '/images/theme3/date_island_map.jpg',
      citywalk: '/images/theme3/taiwan_citywalk_map.jpg',
    },
    buttons: {
      eatwhat: { label: '吃啥', icon: '🍗' },
      nightlife: { label: '熬夜場', icon: '🍺' },
      cafe: { label: '提神場', icon: '☕' },
      date: { label: '桃花場', icon: '💖' },
      citywalk: { label: '遊樂場', icon: '🎪' },
    },
    modals: {
      cafe: { title: '肥鵝提神場', subtitle: '精神不濟呵欠連天？來杯醇香提神咖啡，肥鵝精神抖擻續命！', randomBtn: '☕ 肥鵝續命' },
      nightlife: { title: '肥鵝熬夜場', subtitle: '肥鵝不睡覺！深夜食堂、炸雞啤酒與微醺巢穴大盤點', guideBtn: '🪿 宵夜生存寶典', randomBtn: '隨機熬夜' },
      date: { title: '肥鵝桃花場', subtitle: '肥鵝也要談戀愛！從初次心動到私奔築巢的浪漫投餵路線', guideBtn: '💌 鵝系破冰箱', randomBtn: '隨機脫單' },
      citywalk: { title: '肥鵝遊樂場', subtitle: '肥鵝帶路吃遍全台！搖搖晃晃走讀老街、夜市文創與山海鐵道', fortuneBtn: '🪿 肥鵝求籤', randomBtn: '隨機放風' },
    },
    hotspotCoords: {
      eatwhat: { top: '62%', left: '51%' },
      nightlife: { top: '15.6%', left: '76%' },
      cafe: { top: '25.5%', left: '24.3%' },
      date: { top: '84.6%', left: '29.3%' },
      citywalk: { top: '73%', left: '87.5%' },
    },
  },
};

export function resolveBuiltinSkin(id?: string): WorldThemeSkin {
  const key = (id || '').toLowerCase().trim();
  if (key === 'theme3' || key === '3' || key === 'goose') return BUILTIN_WORLD_SKINS.theme3;
  if (key === 'theme2' || key === '2' || key === 'ghibli') return BUILTIN_WORLD_SKINS.theme2;
  if (key === 'theme1' || key === '1' || key === 'bikini') return BUILTIN_WORLD_SKINS.theme1;
  return BUILTIN_WORLD_SKINS.theme3;
}

let currentActiveSkin: WorldThemeSkin = BUILTIN_WORLD_SKINS.theme3;

export function setActiveWorldSkinRef(skin: WorldThemeSkin) {
  currentActiveSkin = skin;
}

export function getCurrentTheme(): WorldThemeSkin {
  return currentActiveSkin;
}

export function getNightlifeZoneName(id: string): string {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.nightlife.includes('theme3')) {
    switch (id) {
      case 'speakeasy': return '墨鏡密室鵝穴';
      case 'craft_beer': return '乾杯精釀鵝池';
      case 'izakaya': return '烤串居酒鵝街';
      case 'bistro': return '領結微醺鵝館';
      case 'rooftop': return '吹風觀星鵝臺';
    }
  }
  if (theme.id === 'theme2' || theme.images.nightlife.includes('theme2')) {
    switch (id) {
      case 'speakeasy': return '機關密閣町';
      case 'craft_beer': return '金黃麥酒肆';
      case 'izakaya': return '紅燈居酒街';
      case 'bistro': return '晨霧餐酒館';
      case 'rooftop': return '星空瞭望臺';
    }
  }
  switch (id) {
    case 'speakeasy': return '秘密暗門海溝';
    case 'craft_beer': return '泡泡浪潮海溝';
    case 'izakaya': return '煙火居酒海溝';
    case 'bistro': return '珍珠餐酒海溝';
    case 'rooftop': return '海葵星光海溝';
    default: return id;
  }
}

export function getCoffeeZoneName(id: string): string {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.coffee.includes('theme3')) {
    switch (id) {
      case 'cold_brew': return '醒腦冷萃池';
      case 'pour_over': return '書香手沖窩';
      case 'roastery': return '濃香烘豆爐';
      case 'sun_dried': return '陽光曬豆坪';
      case 'green_bean': return '鮮豆初醒莊';
      case 'nomad': return '摸魚充電站';
    }
  }
  if (theme.id === 'theme2' || theme.images.coffee.includes('theme2')) {
    switch (id) {
      case 'cold_brew': return '北嵐冷萃雲島';
      case 'pour_over': return '中土手沖之丘';
      case 'roastery': return '西風焙煎飛空站';
      case 'sun_dried': return '日曬果香梯田';
      case 'green_bean': return '東嶺晨曦生豆林';
      case 'nomad': return '天際遊牧工坊';
    }
  }
  switch (id) {
    case 'cold_brew': return '北邶冷萃島';
    case 'pour_over': return '中盅手沖島';
    case 'roastery': return '西嘻烘焙島';
    case 'sun_dried': return '南楠生晒果島';
    case 'green_bean': return '東咚生豆島';
    case 'nomad': return '遊牧島';
    default: return id;
  }
}

export function getDateZoneName(id: string): string {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.date.includes('theme3')) {
    switch (id) {
      case 'first_date': return '初次心動草地';
      case 'sunset_cape': return '日落比翼步道';
      case 'confession_point': return '告白摩天花臺';
      case 'anniversary_bay': return '燭光天鵝船港';
      case 'island_secret': return '私奔築巢小窩';
    }
  }
  if (theme.id === 'theme2' || theme.images.date.includes('theme2')) {
    switch (id) {
      case 'first_date': return '初見花谷';
      case 'sunset_cape': return '夕陽燈塔岬';
      case 'confession_point': return '星光告白臺';
      case 'anniversary_bay': return '燭光帆船港';
      case 'island_secret': return '神隱私奔島';
    }
  }
  switch (id) {
    case 'first_date': return '初見心動灣';
    case 'sunset_cape': return '夕陽海景岬';
    case 'confession_point': return '微醺告白角';
    case 'anniversary_bay': return '儀式紀念灣';
    case 'island_secret': return '隱密私奔島';
    default: return id;
  }
}

export function getDateZoneLandform(id: string, defaultLandform?: string): string {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.date.includes('theme3')) {
    switch (id) {
      case 'first_date': return '草坪';
      case 'sunset_cape': return '步道';
      case 'confession_point': return '高臺';
      case 'anniversary_bay': return '水灣';
      case 'island_secret': return '暖窩';
    }
  }
  if (theme.id === 'theme2' || theme.images.date.includes('theme2')) {
    switch (id) {
      case 'first_date': return '花谷';
      case 'sunset_cape': return '海岬';
      case 'confession_point': return '高臺';
      case 'anniversary_bay': return '港灣';
      case 'island_secret': return '孤島';
    }
  }
  return (defaultLandform || '').split(' ')[0] || '灣';
}

export function getCityWalkZoneName(id: string): string {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.citywalk.includes('theme3')) {
    switch (id) {
      case 'north': return '北部老街巡迴';
      case 'hsinchu': return '竹苗茶莊尋味';
      case 'central': return '中部文創市集';
      case 'south': return '南部古蹟美味';
      case 'east': return '東部山海鐵道';
      default: return id;
    }
  }
  if (theme.id === 'theme2' || theme.images.citywalk.includes('theme2')) {
    switch (id) {
      case 'north': return '北境古道巡禮';
      case 'hsinchu': return '客莊梯田古徑';
      case 'central': return '林間名城漫尋';
      case 'south': return '神木老街尋古';
      case 'east': return '山海森林慢行';
      default: return id;
    }
  }
  switch (id) {
    case 'north': return '北部走讀';
    case 'hsinchu': return '桃竹苗客莊';
    case 'central': return '中彰投名城';
    case 'south': return '雲嘉南高屏';
    case 'east': return '宜花東慢活';
    default: return id;
  }
}

export function getNightlifeCoords(id: string, defaultCoords: { top: string; left: string }): { top: string; left: string } {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.nightlife.includes('theme3')) {
    switch (id) {
      case 'rooftop': return { top: '8%', left: '50%' };
      case 'speakeasy': return { top: '35%', left: '36%' };
      case 'craft_beer': return { top: '43%', left: '26%' };
      case 'izakaya': return { top: '34%', left: '76%' };
      case 'bistro': return { top: '74%', left: '76%' };
    }
  }
  return defaultCoords;
}

export function getCoffeeCoords(id: string, defaultCoords: { top: string; left: string }): { top: string; left: string } {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.coffee.includes('theme3')) {
    switch (id) {
      case 'cold_brew': return { top: '34%', left: '34%' };
      case 'pour_over': return { top: '33%', left: '68%' };
      case 'roastery': return { top: '64%', left: '26%' };
      case 'sun_dried': return { top: '44%', left: '72%' };
      case 'green_bean': return { top: '72%', left: '26%' };
      case 'nomad': return { top: '74%', left: '72%' };
    }
  }
  return defaultCoords;
}

export function getDateCoords(id: string, defaultCoords: { top: string; left: string }): { top: string; left: string } {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.date.includes('theme3')) {
    switch (id) {
      case 'first_date': return { top: '26%', left: '66%' };
      case 'sunset_cape': return { top: '44%', left: '74%' };
      case 'confession_point': return { top: '66%', left: '28%' };
      case 'anniversary_bay': return { top: '56%', left: '68%' };
      case 'island_secret': return { top: '84%', left: '36%' };
    }
  }
  return defaultCoords;
}

export function getCityWalkCoords(
  id: string,
  defaultStyle: { top: string; left: string; width?: string; height?: string; transform?: string }
): { top: string; left: string; width?: string; height?: string; transform?: string } {
  const theme = getCurrentTheme();
  if (theme.id === 'theme3' || theme.images.citywalk.includes('theme3')) {
    switch (id) {
      case 'north': return { top: '10%', left: '50%', transform: 'translate(-50%, -50%)', width: 'auto', height: 'auto' };
      case 'hsinchu': return { top: '34%', left: '48%', transform: 'translate(-50%, -50%)', width: 'auto', height: 'auto' };
      case 'central': return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 'auto', height: 'auto' };
      case 'south': return { top: '70%', left: '24%', transform: 'translate(-50%, -50%)', width: 'auto', height: 'auto' };
      case 'east': return { top: '68%', left: '74%', transform: 'translate(-50%, -50%)', width: 'auto', height: 'auto' };
    }
  }
  return defaultStyle;
}
