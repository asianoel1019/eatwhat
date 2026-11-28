import type { MenuItem } from '@/shared/types';

function inferCategory(name: string): string {
  if (/(湯|羹|味噌|蛤蜊|貢丸|酸辣|雞湯)/.test(name)) return '湯品';
  if (/(茶|咖啡|拿鐵|鮮奶|豆漿|果汁|冰|豆花|布丁|蛋糕|甜點|奶茶)/.test(name)) return '飲品與甜點';
  if (/(麵|飯|丼|便當|鍋|粥|拉麵|咖哩|河粉|冬粉|水餃|鍋貼|漢堡|三明治|蛋餅|吐司)/.test(name)) return '主食';
  return '招牌小菜與單點';
}

/**
 * 智慧菜單文字拆解器：
 * 將雜亂的 Google 評論 / 外送菜單文字拆解為結構化 MenuItem[]，並自動推算店家均消 priceLevel (1~4)
 */
export function parseMessyMenuText(rawText: string): { items: MenuItem[]; inferredPriceLevel?: number } {
  if (!rawText || !rawText.trim()) return { items: [] };

  const tokens = rawText
    .split(/[\n,，、；;]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const items: MenuItem[] = [];
  const seen = new Set<string>();
  const prices: number[] = [];

  for (const token of tokens) {
    // 支援格式：「招牌魯肉飯 $45」、「牛肉麵 180元」、「排骨便當 NT$120」、「燙青菜 40」
    const priceMatch = token.match(/(?:NT\$|\$|＄)?\s*(\d{2,4})\s*(?:元|塊|NTD)?$/i);
    const price = priceMatch ? Number(priceMatch[1]) : undefined;
    const name = (priceMatch ? token.slice(0, priceMatch.index) : token)
      .replace(/^[-•*·\d.)\s]+/, '')
      .replace(/[：:\s]+$/, '')
      .trim();

    if (!name || name.length > 26 || seen.has(name)) continue;
    seen.add(name);
    if (price && price >= 10 && price <= 5000) prices.push(price);

    items.push({
      id: `menu-${Date.now()}-${items.length}`,
      name,
      price,
      category: inferCategory(name),
      isSignature: items.length < 3,
    });
  }

  let inferredPriceLevel: number | undefined;
  if (prices.length > 0) {
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    inferredPriceLevel = avg <= 120 ? 1 : avg <= 280 ? 2 : avg <= 600 ? 3 : 4;
  }

  return { items, inferredPriceLevel };
}
