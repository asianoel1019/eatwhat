# 🤖 Phase 2 計畫書：Hybrid AI 情境決策引擎與 Capacitor 原生體驗升級

> **階段目標**：在 Phase 1 乾淨的模組骨架上，為「吃啥 2.0」注入 **多模態 AI 助理**（一句話情境推薦 + 拍菜單/食物自動建檔），並完整打通 **Capacitor 8 原生行動體驗**，讓手機版質感媲美原生 App。

---

## 一、Hybrid AI 架構設計原則

2.0 **不把所有推薦都丟給 LLM**（避免太慢、花錢、離線失效），而是採用 **Hybrid（混合式）雙引擎架構**：

```mermaid
flowchart LR
  User["使用者輸入<br/>「下雨不想走太遠，250內想喝熱湯，不要昨天吃過的」"] --> Edge["Cloudflare Worker<br/>(速率限制 + API Key 保護)"]
  Edge --> Gemini["Gemini 2.5 Flash<br/>(Structured JSON Output)"]
  Gemini --> Filter["結構化條件 JSON<br/>maxDist: 300, maxPrice: 2,<br/>boostTags: ['湯','鍋物'], exclude: ['拉麵']"]
  Filter --> LocalEngine["本地推薦引擎<br/>(毫秒級過濾 + 評分)"]
  LocalEngine --> UI["3 間精準推薦 + AI 暖心一句話理由"]
```

* **速度快、成本極低**：LLM 只負責「理解人類自然語言 ➔ 輸出結構化篩選條件與 1 句推薦理由」，不需要把幾百間餐廳全塞進 Prompt，單次 Token 消耗極低（< 500 tokens）。
* **離線自動降級**：無網路時自動隱藏 AI 入口，回歸本地規則引擎，體驗零中斷。

---

## 二、三大 AI 核心功能規格

### 1. 💬 一句話情境推薦（AI Mood-to-Meal）
* **入口位置**：在推薦主舞台上方提供可展開的「✨ 告訴 AI 你現在的心情或條件」膠囊輸入框，附帶 4 個快捷情境晶片：
  * `🌧️ 下雨懶得走`、`💸 月底省錢吃飽`、`🥗 減脂清爽無負擔`、`🍺 下班想小酌紓壓`
* **輸出規格（Gemini Structured Output）**：
  ```json
  {
    "maxDistanceMeters": 400,
    "priceLevelMax": 2,
    "preferredCuisines": ["台式", "麵食", "鍋物"],
    "avoidCuisines": ["日式拉麵"],
    "preferredTags": ["熱湯", "內用舒適"],
    "aiComment": "雨天不想走太遠，幫你挑了 400m 內 250 元以下的暖胃熱湯，避開昨天吃過的拉麵！"
  }
  ```

### 2. 📸 拍菜單 / 拍發票智慧建檔（Multimodal Menu OCR）
* **升級對象**：升級 1.0 的 `StoreDetailDrawer`「智慧菜單文字拆解器」。
* **流程**：
  1. 使用者在店裡拍一張實體菜單或外送截圖（透過 Capacitor Camera 或 `<input type="file">` 壓縮至寬度 1024px）。
  2. 送至 Edge Function 呼叫 Gemini Vision，回傳標準 `MenuItem[]` JSON（菜名、價格、分類、是否推薦招牌）。
  3. 前端呈現預覽勾選清單，使用者一鍵確認即匯入該店家菜單，並自動計算店家平均消費 `priceLevel`。

### 3. 🎞️ 拍立得美食回憶牆 AI 小編
* 使用者上傳食物打卡照時，可選點「✨ AI 幫寫美食短評」：根據照片內容與使用者選的星等（1–5 星），自動生成 1 句自然有趣的拍立得手寫風短評（例如：*「油亮滷汁配半熟蛋太犯規，下週三再來二刷！」*），節省手機打字時間。

---

## 三、無伺服器 AI 閘道設計（Edge Function）

為避免前端暴露 API Key，建立一個極輕量的 **Cloudflare Worker**（免費版每日 10 萬次請求）：
* **端點設計**：
  * `POST /api/ai/mood-filter`：情境語意轉篩選 JSON
  * `POST /api/ai/parse-menu`：圖片轉菜單 JSON
  * `POST /api/ai/photo-caption`：食物照片生成短評
* **安全與成本防護**：
  * 實作 **IP / Device ID 速率限制**（例如每人每日免費 15 次 AI 呼叫）。
  * 支援 **BYOK（Bring Your Own Key）模式**：在設定頁允許進階用戶填入自己的 Gemini API Key 直接呼叫，解除次數上限。

---

## 四、Capacitor 8 原生行動體驗滿血化

專案已內建 `@capacitor/core`，Phase 2 將補齊關鍵原生外掛，讓打包出的 Android / iOS App 具備真正原生質感：

| 原生外掛 | 取代 / 升級項目 | 使用者體感提升 |
| :--- | :--- | :--- |
| `@capacitor/geolocation` | 取代 Web `navigator.geolocation` | 精準度更高、原生權限引導流暢、避免 WebView 定位失敗 |
| `@capacitor/haptics` | 升級 [`mobileHaptics.ts`](file:///c:/Users/noel/Documents/gemini/EatWhat/src/utils/mobileHaptics.ts) | 轉盤每一格經過指針、PK 勝出、打卡成功具備 iOS Taptic Engine 細膩震動 |
| `@capacitor/camera` | 拍立得拍照 & 拍菜單 OCR | 一鍵呼叫原生相機與相簿，自動處理圖片方向與壓縮 |
| `@capacitor/share` | 升級「複製召集令」與「私房口令」 | 一鍵喚起手機系統原生分享面板，直接發送到 LINE / IG 限動 / Threads |
| `@capacitor/app` | 監聽 Android 硬體返回鍵 | 依序關閉燈箱 ➔ 關閉抽屜 ➔ 返回上一頁 ➔ 雙擊返回才退出 App |
| **原生 Widget（選配進階）** | iOS WidgetKit / Android Glance | 桌面小工具直接顯示「當下餐期推薦 1 家店 + 距離」，點擊直接開導航 |

---

## 五、執行任務拆解（Sprint Tasks）

1. **Task 2.1**：建立 `workers/ai-gateway/` Cloudflare Worker 專案，實作 3 個 Gemini API 代理端點與速率限制。
2. **Task 2.2**：在 `features/recommend/` 加入「AI 一句話情境推薦」膠囊列與 JSON 條件套用器。
3. **Task 2.3**：在 `features/store-detail/` 整合「拍菜單圖片 OCR」與預覽確認匯入流程。
4. **Task 2.4**：在 `features/footprint/` 拍立得打卡加入「AI 自動生成短評」。
5. **Task 2.5**：安裝並封裝 Capacitor 5 大原生外掛（撰寫 `shared/native/bridge.ts`，Web 環境自動優雅降級，App 環境啟用原生能力）。
6. **Task 2.6**：實機測試 PWA 與 Android Capacitor 打包（`npm run build:mobile`）。

---

## 六、風險與防範
* **AI 幻覺防範**：AI 絕不憑空捏造不存在的餐廳名稱，所有推薦結果**必定從使用者本地真實資料庫**中篩選產出，AI 只負責翻譯條件與撰寫理由。
* **圖片流量與隱私**：菜單/美食照一律先在前端壓縮至 < 300 KB，Edge Function 採無狀態轉發（Stateless），不落盤儲存任何使用者照片。
