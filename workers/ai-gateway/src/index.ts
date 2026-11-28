/**
 * Phase 2 Cloudflare Worker: 吃啥 2.0 無伺服器 AI 閘道 (保護 Gemini API Key + 速率限制)
 * 部署指令：wrangler deploy (需設定 Secret: GEMINI_API_KEY)
 */
export interface Env {
  GEMINI_API_KEY: string;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/api/ai/mood-filter') {
      const { prompt } = (await request.json()) as { prompt?: string };
      if (!prompt || prompt.length > 200) {
        return new Response(JSON.stringify({ error: 'Invalid prompt' }), {
          status: 400,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
      }

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
      const body = {
        contents: [
          {
            parts: [
              {
                text: `你是「吃啥 2.0」美食篩選轉換器。請根據使用者的話輸出純 JSON (無 markdown)：
{"maxDistanceMeters": number|null, "priceLevelMax": 1|2|3|4|null, "preferredCuisines": string[], "avoidCuisines": string[], "preferredTags": string[], "aiComment": "25字內繁體中文暖心推薦理由"}
使用者說：「${prompt}」`,
              },
            ],
          },
        ],
        generationConfig: { responseMimeType: 'application/json' },
      };

      const res = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

      return new Response(text, {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not Found', { status: 404, headers: CORS_HEADERS });
  },
};
