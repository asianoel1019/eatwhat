# 🍽️ 吃啥 2.0（EatWhat 2.0）總體架構規劃書

> **文件目的**：本系列計畫書為「吃啥（EatWhat）」由 1.0 純前端單機版升級至 2.0 現代化架構之完整藍圖。全案採**分階段、低風險、可獨立驗收**的方式推進，確保每個 Phase 都能交付可用且有感升級的產品。

---

## 一、1.0 現況診斷與 2.0 升級動機

| 面向 | 吃啥 1.0 現況 | 吃啥 2.0 升級目標 |
| :--- | :--- | :--- |
| **前端結構** | `App.tsx` 達 64.6 KB（25+ `useState`、13 個 Modal 集中管理） | **Feature-Sliced 模組化** + Zustand 全域狀態 + 獨立頁面元件 |
| **首屏效能** | 單一主包 `index.js` 達 **1,316 KB**（700+ KB 靜態路線資料一次載入） | **Route-based Code Splitting + 動態資料載入**，首屏 JS 壓縮至 **< 350 KB** |
| **導覽與分享** | 純狀態切換，無 URL 路由，無法分享單店/房間連結，手機返回鍵體驗不佳 | **React Router v7** 深層連結 + Android/PWA 返回鍵攔截關閉抽屜 |
| **決策智慧** | 規則權重引擎（時間/距離/菜系/跨日抗疲勞/Plan B） | **Hybrid AI + 天氣感知**（即時降雨/氣溫權重 + 一句話 AI 情境篩選 + 拍菜單識別） |
| **資料與同步** | 純本地 Dexie (IndexedDB)，換裝置會遺失拍立得與私房筆記 | **Local-First 本地優先 + 選配雲端同步**（離線依舊秒開，登入自動跨裝置同步） |
| **多人共決** | 單機傳手機盲投 / 8 強 PK | **即時多人房間（Realtime Room）**：掃 QR Code / 連結各自手機同步投票 |
| **原生體驗** | 已裝 `@capacitor/core` 但主要使用 Web API | 完整整合 **Capacitor 原生外掛**（相機、高精度定位、原生震動、原生分享） |

---

## 二、吃啥 2.0 目標系統架構圖

```mermaid
flowchart TB
  subgraph Client["📱 前端應用層 (React 19 + Vite + Capacitor 8)"]
    Router["React Router v7 (深層連結與返回鍵管理)"]
    Features["Feature 模組 (Lazy Loaded)<br/>recommend / battle / wheel / crawl / footprint / islands"]
    State["Zustand (UI/篩選狀態) + Dexie useLiveQuery (本地 DB)"]
    Native["Capacitor 原生橋接<br/>Camera / Geolocation / Haptics / Share"]
    Router --> Features --> State
    Features --> Native
  end

  subgraph Edge["⚡ 無伺服器邊緣層 (Edge Functions / Cloudflare Workers)"]
    AIProxy["Gemini AI 代理<br/>情境語意解析 / 菜單 OCR"]
    WeatherProxy["氣象快取代理<br/>Open-Meteo / 中央氣象署"]
    TileCDN["Geohash 美食瓦片 CDN<br/>Cloudflare R2 靜態 JSON"]
  end

  subgraph Cloud["☁️ 輕量雲端 BaaS (Supabase - 選配啟用)"]
    Auth["匿名 / OAuth 帳號"]
    PG["PostgreSQL (私房名單/打卡同步)"]
    Storage["Object Storage (拍立得照片)"]
    Realtime["Realtime Broadcast (多人共決房間)"]
  end

  State <-->|"Geohash 9宮格拉取"| TileCDN
  Features <-->|"一句話推薦 / 拍菜單"| AIProxy
  Features <-->|"即時天氣權重"| WeatherProxy
  State <-->|"背景增量同步 (Local-First)"| PG
  State <-->|"照片壓縮上傳"| Storage
  Features <-->|"WebSocket 即時盲投/PK"| Realtime
  Client <--> Auth
```

---

## 三、技術選型原則

1. **維持零負擔維運**：Phase 1 完全不需要伺服器；Phase 2 與 Phase 3 全面採用 **Serverless + 免費額度友善的 BaaS**（Cloudflare Workers / R2 + Supabase Free Tier），月活躍千人內幾乎零固定成本。
2. **堅守 Local-First（本地優先）**：任何雲端功能都不能破壞 1.0「沒網路也能 0.3 秒開抽」的核心體驗。
3. **漸進式遷移**：不推倒重寫所有業務邏輯，保留 1.0 已驗證的高品質資料集（商圈、四大冒險島路線、精準瓦片）與核心演算法，逐步搬遷至 2.0 新架構。

---

## 四、分階段計畫書索引

請點擊各階段文件詳細檢閱架構設計、資料表規格、實作任務清單與驗收標準：

| 階段 | 計畫書連結 | 核心主題 | 預估工作量 | 依賴基礎設施 |
| :--- | :--- | :--- | :--- | :--- |
| **UI / Theme** | [UI_UX_Design_System.md](./UI_UX_Design_System.md) | 卡片 3 秒減法、單手手勢、迷你地圖模式、營運端遠端節慶皮膚排程 × 使用者日夜護眼模式 | 整合於 Phase 1 | 無（純前端） |
| **Data Pipeline** | [Data_Pipeline_And_Tiles_Optimization.md](./Data_Pipeline_And_Tiles_Optimization.md) | 正式機 PM2 爬蟲源頭修復、三層防呆 ETL 清洗閘門與 Geohash 瘦身發佈（99.6MB ➔ ~15MB） | 3–5 天 | 既有正式機 PM2（選配 Cloudflare R2） |
| **Phase 1** | [Phase1_Architecture_Refactor.md](./Phase1_Architecture_Refactor.md) | 前端架構重構、路由化、Bundle 瘦身（1.3MB ➔ <350KB）與即時天氣感知 | 1–2 週 | 無（純前端） |
| **Phase 2** | [Phase2_AI_And_Native.md](./Phase2_AI_And_Native.md) | Hybrid AI 情境一句話推薦、多模態拍菜單 OCR 與 Capacitor 原生能力滿血化 | 1–2 週 | Edge Function + Gemini API |
| **Phase 3** | [Phase3_Cloud_And_Realtime.md](./Phase3_Cloud_And_Realtime.md) | Local-First 雲端同步、Geohash CDN 瓦片管線與多人即時掃碼共決房間 | 2–3 週 | Supabase + Cloudflare R2 |

---

## 五、檢閱檢查點（Review Checklist）

在決定啟動實作前，建議確認以下關鍵決策：
- [ ] **專案建置方式**：是在新的 `EatWhat2.0/` 資料夾初始化全新專案再逐步搬移資料，還是直接在 `EatWhat/` 原專案開 `v2` 分支漸進重構？
- [ ] **Phase 2 AI 方案**：是否接受透過 Cloudflare Worker 代理 Gemini API（保護 API Key），或是先以「使用者自填 Key / BYOK」作為 MVP？
- [ ] **Phase 3 雲端服務**：偏好 **Supabase**（PostgreSQL + Realtime + Storage 一條龍）還是 **Firebase**？
