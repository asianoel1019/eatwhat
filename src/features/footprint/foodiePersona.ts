import type { RecommendationLog, Store } from '@/shared/types';

export interface FoodiePersona {
  badgeEmoji: string;
  personaTitle: string;
  tagline: string;
  topCuisines: Array<{ cuisine: string; pct: number }>;
  visitedCount: number;
  lateNightRatioPct: number;
}

const PERSONA_RULES: Array<{
  match: RegExp;
  emoji: string;
  title: string;
  tagline: string;
}> = [
  { match: /(火鍋|鍋物|麻辣|涮涮)/, emoji: '🍲', title: '無湯不歡鍋物狂魔', tagline: '人生沒有什麼是一頓熱騰騰火鍋解決不了的！' },
  { match: /(拉麵|日式|壽司|丼)/, emoji: '🍜', title: '靈魂日本胃鑑賞家', tagline: '對濃郁湯頭與職人料理有著絕對的執著' },
  { match: /(咖啡|甜點|下午茶|早午餐)/, emoji: '☕', title: '城市游牧咖啡詩人', tagline: '血液裡流淌著冰美式與手作甜點的浪漫' },
  { match: /(居酒屋|燒烤|串燒|熱炒|酒)/, emoji: '🍻', title: '微醺人間煙火獵人', tagline: '越夜越美麗，最懂巷弄裡的炭火與乾杯聲' },
  { match: /(台式|小吃|便當|麵食|魯肉|牛肉麵)/, emoji: '🥢', title: '巷弄台灣胃美食雷達', tagline: '專挑在地老饕才知道的銅板神級美味' },
];

export function computeFoodiePersona(stores: Store[], logs: RecommendationLog[]): FoodiePersona {
  const visitedStores = stores.filter((s) => s.isVisited || (s.photos && s.photos.length > 0));
  const counts = new Map<string, number>();

  logs.forEach((l) => l.chosenCuisines?.forEach((c) => counts.set(c, (counts.get(c) || 0) + 1)));
  visitedStores.forEach((s) => s.cuisineTypes.forEach((c) => counts.set(c, (counts.get(c) || 0) + 2)));

  const total = Array.from(counts.values()).reduce((a, b) => a + b, 0) || 1;
  const topCuisines = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([cuisine, count]) => ({
      cuisine,
      pct: Math.max(5, Math.round((count / total) * 100)),
    }));

  const lateCount = logs.filter((l) => {
    const h = new Date(l.timestamp).getHours();
    return h >= 21 || h < 4;
  }).length;
  const lateNightRatioPct = logs.length > 0 ? Math.round((lateCount / logs.length) * 100) : 0;

  if (lateNightRatioPct >= 45 && logs.length >= 2) {
    return {
      badgeEmoji: '🏮',
      personaTitle: '深夜食堂守夜人',
      tagline: '城市睡著之後，你的美食雷達才正要甦醒！',
      topCuisines,
      visitedCount: visitedStores.length,
      lateNightRatioPct,
    };
  }

  const topName = topCuisines.map((t) => t.cuisine).join(' ');
  for (const rule of PERSONA_RULES) {
    if (rule.match.test(topName)) {
      return {
        badgeEmoji: rule.emoji,
        personaTitle: rule.title,
        tagline: rule.tagline,
        topCuisines,
        visitedCount: visitedStores.length,
        lateNightRatioPct,
      };
    }
  }

  return {
    badgeEmoji: '🍽️',
    personaTitle: '全能百味探險家',
    tagline: '不設限的好奇味蕾，走到哪吃到哪的行動美食庫！',
    topCuisines: topCuisines.length > 0 ? topCuisines : [{ cuisine: '在地精選美食', pct: 100 }],
    visitedCount: visitedStores.length,
    lateNightRatioPct,
  };
}
