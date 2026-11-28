import type { AiMoodFilter } from '@/features/recommend/recommendationEngine';

/**
 * 2.0 Hybrid AI 情境解析服務：
 * - 若設定了 VITE_AI_GATEWAY_URL，優先呼叫 Cloudflare Worker 代理 Gemini API (保護 Key)
 * - 離線或未設定 Gateway 時，毫秒級自動降級至本地語意規則解析器，零失敗！
 */
export function parseMoodPromptLocally(prompt: string): AiMoodFilter {
  const text = prompt.trim();
  const filter: AiMoodFilter = {
    preferredCuisines: [],
    avoidCuisines: [],
    preferredTags: [],
  };

  if (/(近|不想走|下雨|雨天|懶得走|旁邊)/.test(text)) {
    filter.maxDistanceMeters = 400;
  }
  if (/(省錢|月底|便宜|平價|100|150|200)/.test(text)) {
    filter.priceLevelMax = 1;
  } else if (/(250|300)/.test(text)) {
    filter.priceLevelMax = 2;
  }

  if (/(熱湯|喝湯|鍋|火鍋|拉麵|牛肉麵|暖胃|冷)/.test(text)) {
    filter.preferredCuisines!.push('火鍋', '拉麵', '麵食', '牛肉麵');
    filter.preferredTags!.push('熱湯');
  }
  if (/(清爽|減脂|健康|沙拉|輕食|不油)/.test(text)) {
    filter.preferredCuisines!.push('輕食', '早午餐', '壽司', '越式');
  }
  if (/(小酌|微醺|串燒|熱炒|居酒屋|下酒)/.test(text)) {
    filter.preferredCuisines!.push('居酒屋', '熱炒', '燒烤');
  }

  // 解析「不要 XXX」
  const avoidMatch = text.match(/(?:不要|不想吃|避開|別吃)\s*([^\s,，、。]+)/);
  if (avoidMatch?.[1]) {
    filter.avoidCuisines!.push(avoidMatch[1]);
  }

  const reasons: string[] = [];
  if (filter.maxDistanceMeters) reasons.push(`${filter.maxDistanceMeters}m 內近距離`);
  if (filter.priceLevelMax === 1) reasons.push('平價省荷包');
  if (filter.preferredCuisines!.length > 0) reasons.push(`優先 ${filter.preferredCuisines!.slice(0, 2).join('/')}`);
  if (filter.avoidCuisines!.length > 0) reasons.push(`避開 ${filter.avoidCuisines!.join('/')}`);

  filter.aiComment =
    reasons.length > 0
      ? `已套用條件：${reasons.join(' · ')}`
      : `已依「${text.slice(0, 14)}」為你精選周邊高分餐廳！`;

  return filter;
}

export async function parseMoodPromptLocalOrAi(prompt: string): Promise<AiMoodFilter> {
  const gatewayUrl = import.meta.env.VITE_AI_GATEWAY_URL as string | undefined;
  if (gatewayUrl && navigator.onLine) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`${gatewayUrl.replace(/\/$/, '')}/api/ai/mood-filter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        return (await res.json()) as AiMoodFilter;
      }
    } catch {
      // 網路或逾時自動降級至本地語意引擎
    }
  }
  return parseMoodPromptLocally(prompt);
}
