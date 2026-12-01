import type { RecommendationLog, Store } from '@/shared/types';

export interface AchievementBadge {
  id: string;
  icon: string;
  title: string;
  desc: string;
  progress: number;
  max: number;
  unlocked: boolean;
}

export interface ExplorerProfile {
  level: number;
  title: string;
  exp: number;
  nextLevelExp: number;
  progressPct: number;
  badges: AchievementBadge[];
}

const LEVEL_TITLES = [
  '巷口覓食新手',
  '在地嘗鮮客',
  '商圈探險家',
  '味蕾鑑賞師',
  '口袋名單王',
  '宵夜守夜人',
  '米其林雷達',
  '食神接班人',
  '全台美食宗師',
  '傳說級大胃王',
];

export function computeExplorerProfile(stores: Store[], logs: RecommendationLog[]): ExplorerProfile {
  const visitedCount = stores.filter((s) => s.isVisited).length;
  const favCount = stores.filter((s) => s.isFavorite).length;
  const photoCount = stores.reduce((sum, s) => sum + (s.photos?.length || 0), 0);
  const noteCount = stores.filter((s) => Boolean(s.userNote && s.userNote.trim())).length;
  const lateNightCount = logs.filter((l) => {
    const h = new Date(l.timestamp).getHours();
    return h >= 21 || h < 4;
  }).length;
  const cuisineSet = new Set<string>();
  stores.filter((s) => s.isVisited).forEach((s) => s.cuisineTypes.forEach((c) => cuisineSet.add(c)));

  const exp = visitedCount * 30 + favCount * 10 + photoCount * 25 + noteCount * 15 + logs.length * 12;
  const level = Math.min(10, Math.floor(exp / 100) + 1);
  const nextLevelExp = level * 100;
  const progressPct = Math.min(100, Math.round(((exp % 100) / 100) * 100));
  const title = LEVEL_TITLES[level - 1] || LEVEL_TITLES[0];

  const badges: AchievementBadge[] = [
    {
      id: 'first_bite',
      icon: '🍽️',
      title: '美食初探',
      desc: '完成 3 次踩點打卡',
      progress: Math.min(visitedCount, 3),
      max: 3,
      unlocked: visitedCount >= 3,
    },
    {
      id: 'collector',
      icon: '❤️',
      title: '私房收藏家',
      desc: '收藏 10 間口袋愛店',
      progress: Math.min(favCount, 10),
      max: 10,
      unlocked: favCount >= 10,
    },
    {
      id: 'polaroid',
      icon: '📸',
      title: '拍立得攝影師',
      desc: '上傳 5 張美食打卡照片',
      progress: Math.min(photoCount, 5),
      max: 5,
      unlocked: photoCount >= 5,
    },
    {
      id: 'critic',
      icon: '✍️',
      title: '點餐秘笈家',
      desc: '撰寫 5 則私房必點筆記',
      progress: Math.min(noteCount, 5),
      max: 5,
      unlocked: noteCount >= 5,
    },
    {
      id: 'night_owl',
      icon: '🏮',
      title: '深夜食堂常客',
      desc: '21:00 後完成 3 次決策',
      progress: Math.min(lateNightCount, 3),
      max: 3,
      unlocked: lateNightCount >= 3,
    },
    {
      id: 'globe_trotter',
      icon: '🌈',
      title: '百味探索者',
      desc: '打卡 5 種不同料理菜系',
      progress: Math.min(cuisineSet.size, 5),
      max: 5,
      unlocked: cuisineSet.size >= 5,
    },
  ];

  return { level, title, exp, nextLevelExp, progressPct, badges };
}
