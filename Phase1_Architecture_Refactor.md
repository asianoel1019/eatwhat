# 🏗️ Phase 1 計畫書：前端架構重構、路由化、極致瘦身與天氣感知

> **階段目標**：不引入任何後端伺服器，徹底解決 1.0 的程式碼耦合與 1.32 MB 主包肥大問題，建立可支撐 2.0 所有新功能的模組化骨架，並加入「即時天氣感知推薦」。

---

## 一、核心痛點與目標指標

| 指標項目 | 1.0 現況 | Phase 1 驗收目標 |
| :--- | :--- | :--- |
| **首屏主程式包 (`index.js`)** | 1,316 KB (Gzip 404 KB) | **≤ 350 KB (Gzip ≤ 110 KB)** |
| **入口檔案複雜度 (`App.tsx`)** | 1,450+ 行 / 25+ `useState` | **≤ 120 行**（僅負責 Router 與全域 Provider） |
| **深層連結與返回鍵** | 無 URL 路由，按返回鍵易誤關 App | 全功能 URL 路由化，支援瀏覽器與手機實體返回鍵 |
| **資料庫響應式讀取** | 每次異動手動呼叫 `getAllStores()` + `setStores()` | 全面改用 `dexie-react-hooks` 的 `useLiveQuery` |
| **環境感知決策** | 僅看時間、距離、菜系 | 整合免費即時氣象（降雨/氣溫自動調整推薦權重） |

---

## 二、新目錄架構規劃（Feature-Sliced Design）

將原本平鋪在 `src/components/` 與 `src/services/` 的 50+ 檔案，依「業務領域」重新劃分邊界：

```text
src/
├── app/
│   ├── App.tsx                 # 極簡入口 (<120行)
│   ├── router.tsx              # React Router v7 路由表 + React.lazy 懶載入
│   └── layouts/
│       └── EatWhatLayout.tsx   # 共用頂部極簡 Header + 底部 4 大導覽列
│
├── stores/                     # Zustand 輕量全域狀態 (含 persist 持久化)
│   ├── useLocationStore.ts     # 目前定位、搜尋半徑、A➔B 順路走廊設定
│   ├── useFilterStore.ts       # 時段、菜系、營業中、深夜雷達、天氣快取
│   └── useSessionStore.ts      # 今日已抽清單、決定吃這家、Plan B 狀態
│
├── features/                   # 獨立業務領域 (各自封裝 components/hooks/services/data)
│   ├── recommend/              # 核心抽籤主舞台、Plan B、排隊預警、抗疲勞引擎
│   ├── battle/                 # 雙人/多人共決擂台 (為 Phase 3 房間模式預留介面)
│   ├── wheel/                  # 命運大轉盤與神秘盲盒
│   ├── crawl/                  # 4 站美食馬拉松
│   ├── manage/                 # 口袋名單維護、私房口令分享/匯入、新增店家
│   ├── footprint/              # 美食手札：拍立得牆、味蕾 DNA、飲食週曆、成就、離線包
│   ├── store-detail/           # 店家詳情抽屜、智慧菜單拆解器、圖片燈箱
│   ├── radar/                  # 多來源雷達掃描、熱門商圈懶人包
│   └── islands/                # 冒險地圖 Portal + 四大主題島 (獨立 Chunk 懶載入)
│       ├── portal/
│       ├── citywalk/           # 動態載入 cityWalkRoutes.ts (205KB)
│       ├── cafe/               # 動態載入 coffeeHoppingData.ts (118KB)
│       ├── nightlife/          # 動態載入 nightlifeHoppingData.ts (154KB)
│       └── date/               # 動態載入 dateHoppingData.ts (103KB)
│
└── shared/
    ├── db/                     # Dexie 資料庫定義與型別
    ├── services/               # geoService、weatherService、classifierService
    ├── utils/                  # mobileHaptics、imageCompressor、dataBackup
    └── ui/                     # 共用設計系統元件 (BottomSheet, PillButton, Badge, Toast)
```

---

## 三、路由設計規劃（URL Architecture）

採用 `react-router-dom`（HashRouter 或 BrowserRouter 視部署環境決定，Capacitor 建議 HashRouter 或自訂 History 搭配 Capacitor App plugin）：

| 路由路徑 | 對應畫面 | 載入策略 |
| :--- | :--- | :--- |
| `/` | 冒險地圖首頁 (`AdventurePortalView`) | Eager（或預設直接進 `/eat` 可由設定切換） |
| `/eat` | 吃啥推薦主舞台（3 店卡片 + 4 宮格玩法膠囊） | **首屏核心 Chunk** |
| `/eat/store/:storeId` | 店家詳情與菜單（可分享、按返回鍵自動收合） | Lazy |
| `/manage` | 口袋名單與私房愛店口令交換 | Lazy |
| `/footprint` | 美食手札（支援 `?tab=polaroid\|dna\|badges\|offline`） | Lazy |
| `/play/wheel` | 命運大轉盤與盲盒 | Lazy |
| `/play/battle` | 雙人 / 多人共決擂台（預留 `/play/battle/:roomId`） | Lazy |
| `/play/crawl` | 4 站美食馬拉松 | Lazy |
| `/islands/citywalk` | CityWalk 文化慢遊 | Lazy（獨立 Chunk） |
| `/islands/cafe` | 六座咖啡島 | Lazy（獨立 Chunk） |
| `/islands/nightlife` | 微醺夜生活 | Lazy（獨立 Chunk） |
| `/islands/date` | 約會救星與破冰話題卡 | Lazy（獨立 Chunk） |

---

## 四、效能瘦身策略（1.32 MB ➔ < 350 KB）

1. **路由級程式碼拆分**：所有 `/islands/*`、`/play/*`、`/footprint`、`/manage` 全面使用 `React.lazy()` + `<Suspense>` 骨架屏。
2. **大型靜態資料抽離**：
   * 將 `cityWalkRoutes.ts`、`nightlifeHoppingData.ts`、`coffeeHoppingData.ts`、`dateHoppingData.ts`、`foodHubs.ts` 改為 `public/data/*.json` 或 dynamic `import()`，只有使用者真正點進該主題島時才抓取並由 PWA Service Worker 快取。
3. **Rollup / Rolldown Manual Chunks (`vite.config.ts`)**：
   * 拆出 `vendor-react`、`vendor-dexie`、`vendor-icons` 三個獨立快取包，未來更新業務程式碼時，使用者不必重新下載底層函式庫。

---

## 五、新功能亮點：即時天氣感知推薦（免 API Key）

* **資料來源**：串接完全免費、免註冊且高穩定度的 **Open-Meteo API**（依使用者目前經緯度取得即時 `temperature_2m`、`precipitation`、`weather_code`，並快取 30 分鐘）。
* **權重聯動邏輯（整合進 `recommendationEngine.ts`）**：
  * 🌧️ **下雨天（降雨量 > 0.5mm）**：自動提高「距離 ≤ 350m」、「熱湯/火鍋/拉麵/牛肉麵」權重，降低露天攤販/夜市小吃權重，並在主畫面顯示 `🌧️ 雨天模式：優先推薦近距離暖胃美食`。
  * 🥵 **高溫炎熱（≥ 31°C）**：提高「冰品/冷麵/壽司/咖啡廳/有冷氣內用」權重。
  * 🥶 **寒流低溫（≤ 16°C）**：提高「鍋物/薑母鴨/羊肉爐/熱炒/拉麵」權重。

---

## 六、執行任務拆解（Sprint Tasks）

1. **Task 1.1**：安裝 `react-router-dom`、`zustand`；建立 `src/app/`、`src/stores/`、`src/features/`、`src/shared/` 目錄骨架。
2. **Task 1.2**：建立 3 個 Zustand Store（`useLocationStore`、`useFilterStore`、`useSessionStore`），並將 `stores` 讀取改為 `useLiveQuery`。
3. **Task 1.3**：拆分 `App.tsx`，建立 `EatWhatLayout.tsx` 與 `router.tsx`，所有非首屏頁面改用 `React.lazy`。
4. **Task 1.4**：將四大島嶼與 `foodHubs` 靜態資料改為動態載入，調整 `vite.config.ts` 的 `manualChunks`。
5. **Task 1.5**：實作 `weatherService.ts`（Open-Meteo）並串入 `recommendationEngine.ts` 權重與 UI 狀態膠囊。
6. **Task 1.6**：執行 `npm run build` 驗證主包體積 < 350 KB、零 TypeScript 錯誤、PWA 離線快取正常。

---

## 七、風險與防範
* **IndexedDB 相容性**：Dexie 資料庫名稱（`EatWhatDB`）與版本號必須與 1.0 完全相容，確保舊用戶升級 2.0 後原有的私房愛店、拍立得照片與打卡紀錄 100% 保留不遺失。
* **離線氣象容錯**：若使用者離線或 Open-Meteo 逾時（>2 秒），靜默降級回一般權重，絕不阻塞抽籤速度。
