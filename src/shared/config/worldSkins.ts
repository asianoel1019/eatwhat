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
      cafe: { title: '咖啡跳島', subtitle: '點擊海綿寶寶風格咖啡島嶼，展開專屬漫遊路線' },
      nightlife: { title: '微醺夜生活', subtitle: '點選海底霓虹五大海溝，探索酒吧與夜行路線' },
      date: { title: '約會救星', subtitle: '比奇堡五大浪漫海岸 • 灣是灣、岬是岬、角是角、島是島' },
      citywalk: { title: '文化漫遊', subtitle: '點選台灣地圖分區，進入專屬探索路線' },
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
      cafe: { title: '咖啡升空島', subtitle: '飛向吉卜力高空雲島，探索梯田蒸汽咖啡焙煎所與遊牧工坊' },
      nightlife: { title: '微醺案內所', subtitle: '走入神隱湯屋紅燈籠運河，尋訪深夜居酒肆與幻境酒吧' },
      date: { title: '約會照明塔', subtitle: '向晚夕陽餘暉海灣 • 野花崖壁白燈塔與浪漫帆船港' },
      citywalk: { title: '文化森林', subtitle: '漫步神木密林石階與古樸茶閣，走讀綠意島嶼人文風土' },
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
      cafe: { title: '肥鵝提神場', subtitle: '精神不濟呵欠連天？來杯醇香提神咖啡，肥鵝精神抖擻續命！' },
      nightlife: { title: '肥鵝熬夜場', subtitle: '肥鵝不睡覺！深夜食堂、炸雞啤酒與微醺巢穴大盤點' },
      date: { title: '肥鵝桃花場', subtitle: '肥鵝也要談戀愛！從初次心動到私奔築巢的浪漫投餵路線' },
      citywalk: { title: '肥鵝遊樂場', subtitle: '肥鵝帶路吃遍全台！搖搖晃晃走讀老街、夜市文創與山海鐵道' },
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
