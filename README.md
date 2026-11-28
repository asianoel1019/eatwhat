# 🍽️ 吃啥?（EatWhat）

> **3 秒解決「今天吃什麼」的 Local-First 隨身美食決策器**  
> 結合 Geohash 空間檢索、即時天氣感知、單手滑卡決策、多人共決擂台與拍立得美食手札，打造離線也能 0.3 秒開抽的現代化行動 Web / PWA 應用。

---

## ✨ 核心功能亮點

### 🎯 智慧推薦主舞台
* **3 秒掃視單手滑卡**：針對推薦的 3 間精選店家，支援**右滑「👍 就吃這家」**、**左滑「⏭️ 只換掉這張」**（保留另外 2 間想吃的候選）。
* **即時天氣與時段感知**：串接免 API Key 的 Open-Meteo 即時氣象，雨天自動提高 350m 內近距離與熱湯鍋物權重、炎熱優先推薦冰品與清爽料理。
* **🚨 尖峰排隊預警 & 200m Plan B 秒速救援**：午晚餐尖峰針對高人氣名店提示排隊風險；走到現場發現客滿或臨時公休時，一鍵秒換隔壁走路 3 分鐘內的營業備案。
* **🧬 跨日味蕾抗疲勞記憶**：自動記錄近期用餐紀錄，幫前幾天常吃的菜系適度降權，避免天天吃重複料理。
* **🛵 A ➔ B 下班順路走廊**：任選起點與終點（如公司 ➔ 住家），自動計算沿途店家的「額外繞道公尺數」，順路買晚餐不繞遠路。
* **🗺️ 列表 / 迷你地圖一鍵切換**：懶載入 Leaflet 互動地圖，標註 `#1 / #2 / #3` 店家與順路走廊路徑線。
* **✨ 一句話 AI 情境篩選**：輸入「*下雨不想走遠、200 內想喝熱湯、不要拉麵*」即可轉換為篩選條件（支援 Cloudflare Worker Gemini API 代理，離線自動降級本地語意解析）。

### 🎮 趣味決策與社交玩法
* **⚔️ 雙人 / 多人美食共決擂台**：8 強 1v1 淘汰賽快速終結「隨便」，一鍵複製 LINE 揪團召集令，並內建連線開房短碼擴充架構。
* **🎡 命運大轉盤 & 神秘盲盒**：6 選 1 轉盤與盲盒開箱，把選擇障礙交給命運。
* **🏃‍♂️ 4 站美食馬拉松**：依開胃 ➔ 主力正餐 ➔ 甜品降溫 ➔ 散步收尾規劃順向吃喝路線。

### 📸 個人美食手札與口袋交換
* **🎞️ 拍立得美食回憶牆**：上傳餐點實拍建立復古拍立得相片牆，支援「今天再吃一次」。
* **🧬 味蕾 DNA 與飲食週曆**：視覺化呈現個人料理偏好比例與近期決策時光軸。
* **📋 智慧菜單文字拆解器**：貼上雜亂的評論或外送文字，自動拆解菜名、價格、分類並推算店家均消價位。
* **🎁 私房愛店口令交換**：將收藏與私房筆記打包為 `EATWHAT_PACK:...` 分享口令，貼給朋友即可一鍵無損合併匯入。

### 🎨 雙軸主題系統
* **👑 營運端遠端節慶皮膚（`/config/season-theme.json`）**：支援春節、中秋、週年慶等活動檔期自動排程換裝與主色注入，無須重新發版即可讓全站換上節慶新裝。
* **👤 使用者日夜護眼模式**：提供「☀️ 日光早午餐（暖米白）」、「🌙 深夜食堂（暗黑）」與「⏱️ 智慧自動」三段切換，兼顧白天戶外清晰度與夜間護眼。

---

## 🏗️ 系統架構與技術棧

| 層級 | 採用技術 | 設計重點 |
| :--- | :--- | :--- |
| **前端核心** | React 19 + TypeScript + Vite 6 | Feature-Sliced 模組化、Route-based Code Splitting（首屏 JS ~228 KB / Gzip ~72 KB） |
| **樣式與設計系統** | Tailwind CSS v4 + CSS Variables | 統一 Design Tokens、雙軸主題零閃爍（Anti-FOUC）、原生感 Bottom Sheet |
| **路由與狀態管理** | React Router v7 + Zustand | 深層連結支援、持久化地點/主題狀態 |
| **本地優先資料庫** | Dexie (IndexedDB) + `useLiveQuery` | 離線秒開、本地零延遲操作、保護使用者私房筆記與照片 |
| **空間瓦片與 ETL** | Geohash Precision 6 + Node.js ETL | 互不重疊空間網格、抗碰撞 SHA-1 ID、9 宮格平行載入與 `?v=hash` 永久快取 |
| **PWA 與地圖** | `vite-plugin-pwa` + Leaflet | 離線按需快取（Geohash 瓦片與皮膚圖檔獨立快取）、地圖模組零首屏負擔 |
| **自動化測試** | Vitest (`prebuild` 鉤子) | 每次 `npm run build` 前強制自動執行核心演算法與解析器測試 |
| **雲端擴充層（選配）** | Cloudflare Workers + Supabase | AI 情境代理閘道（保護 Gemini Key）、PostgreSQL RLS 同步與 Realtime 房間 |

---

## 📁 專案目錄結構

```text
├── public/
│   ├── config/season-theme.json    # 營運端節慶皮膚與檔期設定
│   └── tiles-v2/                   # Geohash 6 碼精簡瓦片索引與空間資料
├── scripts/
│   └── tile-compiler.mjs           # 冪等瓦片 ETL 編譯器 (清洗/去重/Geohash 切片)
├── src/
│   ├── app/                        # App 入口、路由表 (router.tsx) 與共用 Layout
│   ├── stores/                     # Zustand 全域狀態 (Location / Filter / Session / Theme)
│   ├── features/                   # 獨立業務模組 (各自懶載入)
│   │   ├── recommend/              # 推薦主舞台、滑動卡片、迷你地圖、順路走廊、演算法
│   │   ├── store-detail/           # 店家詳情 Bottom Sheet 與智慧菜單拆解
│   │   ├── manage/                 # 口袋名單與私房口令交換
│   │   ├── footprint/              # 拍立得回憶牆與味蕾 DNA
│   │   ├── wheel/                  # 命運轉盤與盲盒
│   │   ├── battle/                 # 雙人/多人共決擂台
│   │   ├── crawl/                  # 4 站美食馬拉松
│   │   └── islands/                # 冒險大世界首頁與主題島嶼
│   └── shared/                     # Dexie DB、Geohash/天氣/AI 服務、原生橋接、共用 UI
├── supabase/migrations/            # 雲端同步與多人房間 PostgreSQL + RLS Schema
└── workers/ai-gateway/             # Cloudflare Worker Gemini API 代理
```

---

## 🚀 快速開始

### 1. 安裝相依套件
```bash
npm install
```

### 2. 編譯 Geohash 空間瓦片（選用，若有原始爬蟲瓦片）
```bash
npm run tiles:compile
```

### 3. 啟動本機開發伺服器
```bash
npm run dev
```
> **營運節慶皮膚預覽**：開發或驗收時，可在網址加上 `?previewWorld=cny-2027` 或 `?previewWorld=mid-autumn-2027` 即時預覽指定節慶皮膚。

### 4. 執行測試與正式建置
```bash
# 單獨執行 Vitest 單元測試
npm run test

# 正式建置 (會透過 prebuild 自動先執行 vitest run，全數通過才進行 tsc 與 vite build)
npm run build
```

### 5. 選配環境變數（`.env.local`）
```env
# 若有部署 workers/ai-gateway，填入端點即可啟用雲端 Gemini AI 語意解析；未填則自動使用本地語意引擎
VITE_AI_GATEWAY_URL=https://your-worker.workers.dev
```

---

## 📚 系統設計與工程文件

* [UI_UX_Design_System.md](./UI_UX_Design_System.md) — UI/UX 設計規範與雙軸主題架構
* [Data_Pipeline_And_Tiles_Optimization.md](./Data_Pipeline_And_Tiles_Optimization.md) — 爬蟲防呆、三層 ETL 清洗與 Geohash 瓦片工程
* [Phase1_Architecture_Refactor.md](./Phase1_Architecture_Refactor.md) — 前端模組化、路由與效能分包規格
* [Phase2_AI_And_Native.md](./Phase2_AI_And_Native.md) — Hybrid AI 閘道與原生行動橋接規格
* [Phase3_Cloud_And_Realtime.md](./Phase3_Cloud_And_Realtime.md) — Local-First 雲端同步與多人即時房間規格
