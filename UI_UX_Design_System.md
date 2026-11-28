# 🎨 吃啥 2.0 UI/UX 設計系統與雙軸主題切換計畫書

> **文件目的**：定義「吃啥 2.0」的視覺設計規範、單手手勢互動、卡片資訊減法原則、迷你地圖模式，以及**「世界觀皮膚 × 日夜明暗」雙軸即時主題切換系統**。

---

## 一、UI/UX 六大核心升級方向

### 1. 🎯 推薦卡片「3 秒掃視法則」（資訊減法 + 食慾視覺化）
1.0 卡片同時呈現來源、多菜系、距離、排隊預警、已吃過、星等、地址、筆記、招牌菜，資訊密度偏高。2.0 改採 **三層視覺結構**：
* **視覺主軸（Top）**：店名 + **一句話高亮推薦理由**（例如：`🔥 4.6★ · 順路 +120m · 雨天暖胃`）。
* **食慾圖卡（Visual Header）**：
  * 若使用者拍過該店的拍立得照片，直接以圓角橫幅呈現在卡片頂部。
  * 若無實拍圖，依據主菜系自動套用**柔和漸層微底紋 + 精緻料理圖騰**，告別純黑文字框的冰冷感。
* **徽章上限 ≤ 3 顆**：卡片正面僅保留最影響決策的 3 顆標籤（主菜系 / 距離或順路繞道 / 營業或排隊狀態）；資料來源（Google/OSM）、完整門牌退居詳情抽屜。
* **精簡按鈕**：移除卡片右上角 3 顆擁擠小 icon，正面只留 **`👍 就吃這家`** 與 **`📋 看菜單`**；收藏/黑名單/打卡整合進詳情抽屜與手勢操作。

### 2. 👆 單手手勢與原生抽屜體驗（Thumb-Zone Design）
* **單張卡片左右滑動（Swipeable Card）**：
  * **右滑**：`👍 就吃這家`（觸發原生輕震動 + 彩帶微動畫）。
  * **左滑**：`⏭️ 只換掉這張`（保留另外 2 間想吃的候選，僅遞補 1 間新店）。
* **可下拉關閉的 Bottom Sheet**：
  * 全面取代 1.0 的全螢幕固定彈窗（店家詳情、地點設定、篩選器）。支援「半展開看摘要 / 上拉全展開看菜單 / 下拉關閉」，配合 Capacitor/Router 返回鍵，單手大拇指即可完成所有操作。
* **懸浮換一批膠囊**：滾動瀏覽時自動收合為輕巧圓角膠囊，不遮擋底部卡片與導覽列。

### 3. 🗺️ 「列表 / 迷你地圖」一鍵切換
* 在「吃啥推薦」主舞台右上角提供 **`🗺️ 地圖`** 切換開關（採用輕量免費的 **MapLibre GL / Leaflet + OSM 深色/淺色圖資**）。
* 地圖上直接標出目前位置與 **#1、#2、#3 發光大頭針**，底部以橫向滑動卡片與地圖聯動。
* 開啟「🛵 下班順路走廊（A ➔ B）」時，地圖直接繪製 A 到 B 的發光路徑線與沿途 3 間順路店，空間感一目了然。

### 4. 📐 統一設計系統（Design System Tokens）
消除 1.0 散落於 15+ 個元件的大量 inline `style={{ ... }}`，導入 **Tailwind CSS v4 + CSS Custom Properties**：
* **統一字級階梯**：`Title (20px/800)`、`Card Name (17px/700)`、`Body (14px/500)`、`Caption/Badge (11px/700)`。
* **統一圓角規範**：`--radius-card: 18px`、`--radius-btn: 12px`、`--radius-pill: 9999px`。
* **共用原子元件（`src/shared/ui/`）**：`BottomSheet`、`PillChip`、`StoreCard`、`SkeletonCard`（雷達掃描與切換地點時顯示骨架屏）、`Toast`。

### 5. 🧭 智慧首頁記憶（縮短高頻回訪路徑）
* **首次開啟**：進入「冒險大世界地圖（Portal）」建立強烈第一印象。
* **日常回訪**：設定頁提供「**啟動時直達吃啥推薦**」開關（預設 2.0 開啟記憶上次頁面），讓中午急著吃飯的用戶打開 App **0.5 秒直接抽籤**，想逛四大主題島時點底部第 4 格 `🧭 冒險地圖` 即可返回。

---

## 二、🎨 雙軸主題系統架構：營運節慶換裝 × 使用者日夜護眼

依據產品定位，2.0 將主題明確拆分為 **兩條獨立控制權的軸線**，兼顧「節慶驚喜感」與「日常閱讀舒適度」：

* **軸線 A：世界觀皮膚 (`data-world`) — 👑 營運端控制（不開放使用者自由切換）**
  * 專為 **春節、中秋節、萬聖節、週年慶、夏季限定** 等檔期打造，讓使用者在特殊節日打開 App 時耳目一新，維持新鮮感與儀式感。
* **軸線 B：日夜明暗模式 (`data-scheme`) — 👤 使用者控制（日光 / 深夜 / 智慧自動）**
  * 單純解決「白天戶外強光看不清」與「晚上滑手機護眼」的舒適度需求，且每套節慶皮膚皆透過 CSS Variables 自動適配淺色與深色底色。

```mermaid
flowchart TB
  subgraph OpAxis["👑 軸線 A：世界觀皮膚 (營運端遠端排程控制，不開放用戶切換)"]
    RemoteCfg["/config/season-theme.json<br/>遠端檔期設定檔 (免重新部署)"] --> Resolver["檔期自動判定引擎"]
    Resolver -->|"春節檔期"| S_CNY["🏮 春節限定皮膚<br/>紅金主色 + 燈籠/煙火粒子"]
    Resolver -->|"中秋檔期"| S_Moon["🌕 中秋限定皮膚<br/>月光金紫 + 桂花/星光粒子"]
    Resolver -->|"週年慶檔期"| S_Anniv["🎉 週年慶限定皮膚<br/>嘉年華漸層 + 彩帶粒子"]
    Resolver -->|"非活動常駐"| S_Base["🦢 常駐世界觀<br/>(肥鵝 / 比奇堡 / 吉卜力)"]
  end

  subgraph UserAxis["👤 軸線 B：日夜明暗模式 (開放使用者設定)"]
    UserToggle["設定頁 ☀️/🌙/⏱️ 開關"] --> L["☀️ 日光早午餐 (#faf7f2)"]
    UserToggle --> D["🌙 深夜食堂 (#0c0d11)"]
    UserToggle --> A["⏱️ 自動跟隨系統 / 用餐時段"]
  end

  OpAxis --> DOM["&lt;html data-world='...' data-scheme='...'&gt;"]
  UserAxis --> DOM
```

### 1. 營運端「遠端節慶排程」機制（告別重新打包部署）
1.0 每次換皮膚都必須重新 `npm run build` 並跑 `scp-deploy.ps1 -Theme X`；2.0 改為 **Remote Config 驅動**：
* **遠端設定檔（`/config/season-theme.json`，約 500 bytes）**：
  ```json
  {
    "defaultWorld": "theme3",
    "schedules": [
      {
        "id": "cny-2027",
        "name": "金馬迎春美食節",
        "startAt": "2027-02-01T00:00:00+08:00",
        "endAt": "2027-02-20T23:59:59+08:00",
        "palette": {
          "primary": "#dc2626",
          "secondary": "#f59e0b",
          "glow": "rgba(220, 38, 38, 0.35)"
        },
        "ambientType": "lanterns",
        "assetsBaseUrl": "/themes/cny-2027/"
      },
      {
        "id": "mid-autumn-2027",
        "name": "中秋月圓烤肉夜",
        "startAt": "2027-09-10T00:00:00+08:00",
        "endAt": "2027-09-20T23:59:59+08:00",
        "palette": {
          "primary": "#f59e0b",
          "secondary": "#6366f1",
          "glow": "rgba(245, 158, 11, 0.32)"
        },
        "ambientType": "osmanthus",
        "assetsBaseUrl": "/themes/mid-autumn-2027/"
      }
    ]
  }
  ```
* **免重新發版、自動上下架**：你只要把新節慶圖檔丟上伺服器/CDN 並更新 `season-theme.json`（甚至能一次排好整年節慶），時間一到全台使用者打開 App **無須更新 App 就會自動換上節慶新裝**；檔期結束自動無縫切回常駐皮膚！
* **營運專屬預覽後門**：一般使用者介面**完全沒有**世界觀切換按鈕；僅保留開發/營運測試參數（例如網址帶 `?previewWorld=cny-2027`），方便你正式上線前在自己手機先看節慶視覺與按鈕座標是否對齊。
* **離線安全降級**：若使用者離線無法抓到 `season-theme.json`，自動沿用上次快取的當期皮膚，若無快取則無縫退回內建 `defaultWorld`，絕不開天窗。

### 2. 核心 CSS Token 規格範例（節慶主色 × 日夜底色解耦）

```css
/* === 軸線 B：使用者可控的日夜底色 === */
:root[data-scheme="dark"] {
  --bg-app: #0c0d11;
  --bg-surface: #14161d;
  --bg-card: #1c1f2a;
  --bg-glass: rgba(20, 22, 29, 0.80);
  --text-main: #f8fafc;
  --text-sub: #94a3b8;
  --border-subtle: rgba(255, 255, 255, 0.08);
}

:root[data-scheme="light"] {
  --bg-app: #f5f0e8;          /* 暖米白，戶外強光清晰且具食慾感 */
  --bg-surface: #faf7f2;
  --bg-card: #ffffff;
  --bg-glass: rgba(250, 247, 242, 0.86);
  --text-main: #1e293b;
  --text-sub: #64748b;
  --border-subtle: rgba(15, 23, 42, 0.08);
}

/* === 軸線 A：營運端遠端注入的節慶主色 (預設為食慾橘) === */
:root {
  --brand-primary: #ff6433;
  --brand-secondary: #ff9f1c;
  --brand-glow: rgba(255, 100, 51, 0.32);
}
```
> 前端讀取 `season-theme.json` 的 `palette` 後，直接透過 `document.documentElement.style.setProperty('--brand-primary', ...)` 動態套用，**連新增全新節慶色系都不用改 CSS 檔案**！

### 3. 工程細節與體驗打磨
1. **零閃爍（Anti-FOUC）**：在 `index.html` `<head>` 放 6 行同步 inline script，於 React 掛載前先套用上次快取的 `scheme` 與 `world` 並更新 `<meta name="theme-color">`，手機頂部狀態列會跟著節慶主色變色。
2. **節慶圖片「按需快取（On-Demand）」**：PWA 初始安裝包不塞入非當期節慶圖檔，僅在進入該節慶檔期時才下載並快取對應圖片，檔期結束後自動回收舊圖快取，保持輕量。
3. **絲滑日夜切換**：使用者在設定頁切換 `☀️ 日光 / 🌙 深夜` 時，支援 `document.startViewTransition` 的瀏覽器呈現 0.35 秒圓形擴散過場動畫。
