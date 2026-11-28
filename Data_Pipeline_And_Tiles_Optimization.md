# 🛰️ 吃啥 2.0 資料工程與爬蟲瓦片優化計畫書

> **文件目的**：針對目前正式機持續以 PM2 執行的 `eatwhat-scanner` 爬蟲與實測拉回的 619 個瓦片（99.6 MB / 129,494 筆資料），規劃一套**「源頭修正 + 冪等 ETL 清洗閘門 + Geohash 瘦身發佈」**的長治久安架構，確保現在與未來持續爬回的新資料都不會再產生 ID 碰撞、體積膨脹或髒字元污染。

---

## 一、正式機現有瓦片實測體檢報告（`EatWhat/tiles`）

對 2026-11-28 拉回的正式機資料執行全量掃描後，關鍵數據如下：

| 檢測指標 | 實測數據 | 問題診斷與影響 |
| :--- | :--- | :--- |
| **總瓦片數 / 總體積** | 619 檔 / **99.6 MB**（文字 87.74 MB） | Pretty-Print 縮排佔 33%，空預設欄位佔 ~45%，體積過度膨脹 |
| **總筆數 vs 獨立分店數** | 129,494 筆 vs **70,442 間**獨立店名+地址 | 圓形商圈重疊導致 **61.4% 跨瓦片重複儲存** |
| **獨立 `id` 數量** | 僅 **49,945 個**（短少 **20,497 間**） | 🚨 **P0 嚴重碰撞**：ID 取店名前 3 字 UTF-8 Hex，連鎖店與分店全數互撞被覆蓋 |
| **地址髒字元** | 如 `"台灣餐廳 ·  · 自強路一段105號"` | 混入 Google Maps 私用區圖示碼（`\uE000-\uF8FF` 如 ``）與分類前綴 |
| **座標缺失 (`noCoords`)** | **1,670 筆**缺經緯度 | 前端只能退回商圈中心點，導致距離失真、全部疊在同一點 |
| **營業時間 / 菜單空值** | 幾乎全空（`openingHours: []`） | 「🟢 只抽營業中」與「🏮 深夜食堂」精準度受限 |
| **前端快取命中率** | `fetch('/tiles/...?t=' + Date.now())` | 🚨 **完全擊穿 PWA 30 天快取**，且鄰近瓦片為串行下載 |

---

## 二、核心架構解方：三層資料湖（Bronze ➔ Silver ➔ Gold）

**為什麼不能「只改爬蟲一次就完事」？**
因為外部網頁（Google Maps DOM）隨時會改版，未來仍可能出現新的亂碼圖示、空白欄位或異常座標。2.0 將爬蟲與線上服務**徹底解耦**，導入資料工程標準的 **三層冪等管線（Medallion Architecture）**：

```mermaid
flowchart LR
  subgraph Bronze["🥉 Bronze 原始層 (PM2 eatwhat-scanner)"]
    Scanner["eatwhat-scanner<br/>持續爬取全台商圈"] --> RawTiles["/tiles-raw/<br/>保留原始爬蟲 JSON<br/>(維持 1.0 零中斷相容)"]
  end

  subgraph Silver["🥈 Silver 清洗與品質閘門 (PM2 eatwhat-tile-compiler)"]
    RawTiles --> Sanitize["1. 字元清洗 & 欄位標準化<br/>(移除 PUA 亂碼、拆分類/地址)"]
    Sanitize --> Rehash["2. 抗碰撞 ID 重算<br/>SHA1(店名+地址+座標)前12碼"]
    Rehash --> Dedup["3. 全台跨瓦片去重合併<br/>保留最新/最完整資訊"]
    Dedup --> Gate{"4. 品質閘門<br/>Schema 驗證 &<br/>異常驟降攔截"}
    Gate -->|"異常筆數"| Quarantine["⚠️ quarantine.json<br/>隔離告警 + 待補抓清單"]
  end

  subgraph Gold["🥇 Gold 2.0 發佈層 (Geohash + Compact + CDN)"]
    Gate -->|"通過驗證 (Atomic Swap)"| Geohash["5. Geohash 6碼互不重疊切片<br/>+ Compact 剝離空預設值 + Minify"]
    Geohash --> DiffSync["6. Hash 比對增量發佈<br/>只上傳有變動的瓦片"]
    DiffSync --> CDN["Cloudflare R2 / Nginx<br/>/tiles-v2/ (自動 Brotli 壓縮)"]
  end

  CDN -->|"Promise.all 9宮格 + ?v=hash"| App2["📱 吃啥 2.0 前端<br/>hydrateStore() + 離線快取"]
```

---

## 三、未來持續爬蟲的「三道防呆防線」

只要建立以下三道防線，以後 `eatwhat-scanner` 每天 24 小時在正式機繼續爬，就算再遇到類似髒資料也會**自動自癒、不污染線上**：

### 🛡️ 第一道防線：爬蟲源頭修復（修改 `EatWhat/scripts/scanner/`）
直接優化正式機正在跑的爬蟲元件，從源頭提升資料品質：
1. **修復 ID 生成器（`utils/cleaner.js`）**：
   * **舊規則**：取店名前 3 字 Hex（導致 `五燈獎豬腳飯` 與 `五燈獎` 撞成 `gmap-e4ba94e78788e78d`）。
   * **新規則**：
     ```js
     // 正規化店名 + 門牌地址 + 粗略座標(約100m精度) 計算 SHA-1 前 12 碼
     const key = `${normName}|${normStreet}|${lat.toFixed(3)},${lng.toFixed(3)}`;
     const id = `gm-${sha1(key).slice(0, 12)}`;
     ```
2. **清除 Google Maps 髒字元與拆分地址（`utils/cleaner.js`）**：
   * 正則剔除所有 Unicode Private Use Area 圖示（`/[\uE000-\uF8FF]/g`）與多餘符號（`·` 連續空白）。
   * 若地址含 `分類 · 門牌地址`（如 `台灣餐廳 · 自強路一段105號`），自動切開：左半部歸入 `cuisineTypes` 輔助分類，右半部存為乾淨的 `address`。
3. **擴充抓取「營業時段文字」（`engines/stealthWebEngine.js`）**：
   * 優先補抓 Google Maps 列表/詳情的營業狀態或時段字串（如 `11:00–21:00`），讓 2.0 的「🟢 只抽營業中」與「🏮 深夜食堂」具備真實營業時間依據。
4. **缺座標自動回填佇列**：
   * 爬蟲結束後，將 `noCoords`（目前 1,670 筆）自動寫入 `pending-geocode.json`，由低頻背景排程批次補查座標，避免店家疊在商圈中心點。

### 🛡️ 第二道防線：獨立冪等 ETL 編譯器（`eatwhat-tile-compiler`）
在正式機新增一支極輕量的 PM2 Cron 腳本（例如每 1 小時執行一次，跑完全台 7 萬店僅需 **3–5 秒**）：
1. **重複執行完全冪等（Idempotent）**：每次都從 `Bronze` 原始層重新清洗合併產出 `Gold` 2.0 瓦片，**哪怕昨天爬蟲誤寫了髒資料，只要清洗規則一更新，下一個小時就會自動把全台 7 萬店全部洗乾淨**。
2. **智慧去重合併策略（Field-Level Merge）**：
   * 當同一間店出現在 3 個重疊商圈瓦片時，合併為 1 筆：
     * `ratingCount` / `rating`：取 `updatedAt` 最新者。
     * `openingHours` / `menuItems` / `phone`：優先保留**非空且較完整**的版本（絕不用空陣列覆蓋已有菜單）。
     * `userTags`：聯集合併所屬生活圈名稱。
3. **資料品質閘門（Quality Gate）與防呆保護**：
   * **單筆攔截**：無店名、座標飄出合法地理圍欄（台灣本島/離島與已開通海外城市外）、星等超出 `0–5` 範圍者，自動踢入 `quarantine.json` 並記錄原因。
   * **瓦片防崩潰鎖（Circuit Breaker）**：若某個瓦片的新筆數相較上一版**驟降超過 50%**（代表 Google Maps 改版或爬蟲被擋封鎖），拒絕覆蓋線上瓦片，保留舊版並發送告警通知（Discord / Telegram / LINE Notify Webhook）。
4. **極致瘦身（Compact Schema + Geohash 6 碼切片）**：
   * **切片**：全台 70,442 間獨立店家改依 **Geohash 6 碼（約 1.2km × 0.6km）** 分檔，跨瓦片重複率從 **61.4% 降至 0%**。
   * **精簡格式**：移除空陣列（`openingHours: []`、`menuItems: []`、`menuImages: []`）與固定預設值（`isBlacklisted: false`、`isFavorite: false`、`verificationStatus: "verified"`），輸出 Minified JSON。
   * **預估成效**：總磁碟空間從 **99.6 MB ➔ ~15 MB**；透過 CDN Brotli/Gzip 傳輸，單一網格僅 **8–25 KB**（比原本 300 KB 商圈瓦片快 **10 倍以上**）。

### 🛡️ 第三道防線：前端 2.0 讀取與快取防禦（`dataTilesService v2`）
1. **版本化快取（修復快取擊穿）**：
   * `manifest.min.json` 為每個 Geohash 網格記錄內容指紋 `h`（前 8 碼 SHA-256）。
   * 前端抓取瓦片改用 `/tiles-v2/gh/${gh6}.json?v=${tile.h}`（**徹底移除 `?t=Date.now()`**），沒變動的網格永遠 0ms 秒讀 PWA Service Worker 快取。
2. **9 宮格平行下載**：
   * 依使用者 GPS 計算中心 Geohash 與周圍 8 格，改用 `Promise.allSettled` 平行抓取，載入速度提升 3–5 倍。
3. **前端 `hydrateStore()` + 最後清洗防線**：
   * 讀取 Compact JSON 時自動補回預設空陣列，並內建極輕量字元防禦（剔除 `[\uE000-\uF8FF]`），確保畫面永遠不會顯示破圖亂碼。

---

## 四、正式機 1.0 與 2.0 零停機共存架構

為了不影響目前線上 1.0 的穩定運作，正式機 PM2 只需增加一個低耗能編譯排程：

```text
正式機目錄結構：
├── /tiles/                # 1.0 既有路徑 (eatwhat-scanner 繼續寫入，1.0 零影響)
├── /tiles-v2/             # 2.0 專屬輸出 (eatwhat-tile-compiler 每小時自動編譯產出)
│   ├── manifest.min.json  # 全台 Geohash 網格索引 + 內容 Hash (~30 KB)
│   ├── gh/                # 互不重疊的 Geohash 6 碼精簡 JSON (總計 ~15 MB)
│   └── quarantine.json    # 異常攔截報告 (供檢視爬蟲健康度)
```

* **PM2 進程清單**：
  1. `eatwhat-scanner`（既有）：持續爬取最新店家資料。
  2. `eatwhat-tile-compiler`（新增，Cron `0 * * * *`）：每小時自動執行清洗 ➔ 去重 ➔ 品質閘門 ➔ Geohash 切片 ➔（選配）增量同步至 Cloudflare R2 CDN。

---

## 五、預期量化效益總覽

| 優化項目 | 1.0 現況 | 2.0 資料管線實施後 |
| :--- | :--- | :--- |
| **獨立分店完整度** | 49,945 間（流失 20,497 分店） | **70,442 間（100% 保留零碰撞）** |
| **跨瓦片重複率** | 61.4% | **0%（Geohash 互不重疊）** |
| **全台瓦片總體積** | 99.6 MB | **~15 MB（壓縮傳輸 ~4–5 MB）** |
| **單次周邊載入流量** | 250–900 KB（串行且無快取） | **15–40 KB（平行 + >95% 快取命中）** |
| **未來爬蟲髒資料防護** | 無（直接寫入線上） | **源頭清洗 + ETL 閘門隔離 + 驟降熔斷告警** |
