# ☁️ Phase 3 計畫書：Local-First 雲端同步、Geohash CDN 瓦片與即時多人共決房間

> **階段目標**：將「吃啥 2.0」從單人神級工具進化為**跨裝置、多人即時互動的美食社交平台**，同時透過「Local-First + 靜態 Geohash CDN」架構將雲端營運成本壓到最低。

---

## 一、三大雲端與社交核心架構

### 1. 🔄 Local-First 雲端同步引擎（Dexie ↔ Supabase）
使用者**不需要登入就能使用 100% 核心功能**；一旦選擇登入（Google / Apple / LINE / 匿名升級），即啟用背景增量同步：

* **資料所有權與衝突解決（Conflict Resolution）**：
  * 每筆私房店家、筆記、打卡紀錄都附帶 `updatedAt` (UTC Timestamp) 與 `syncStatus: 'synced' | 'pending' | 'deleted'`。
  * 採用 **Last-Write-Wins (LWW)** 欄位級合併策略：例如 A 手機改了備註、B 手機按了最愛，同步時兩者皆保留。
  * **軟刪除（Soft Delete）**：刪除店家或紀錄時先標記 `deletedAt`，確保多裝置同步不會「殭屍復活」。
* **拍立得照片雲端化**：
  * 1.0 將 Base64 照片直接塞進 IndexedDB，照片一多容易觸發瀏覽器配額上限。
  * 2.0 登入後，新拍的拍立得照片會壓縮為 WebP（~80–150 KB）背景上傳至 **Supabase Storage / Cloudflare R2**，IndexedDB 僅快取縮圖與雲端 URL。

### 2. 🗺️ 全台 Geohash 靜態瓦片 CDN（零查詢費擴充）
升級現有的本地爬蟲腳本（`scripts/scanner/`）：
* **離線批次管線（GitHub Actions / 定時排程）**：每週自動更新全台與海外熱門城市店家資料，依 **Geohash Precision 6（約 1.2km × 0.6km 網格）** 切片為靜態壓縮 JSON（例如 `/tiles/wsqq8u.json`），發佈至 **Cloudflare R2 + CDN**。
* **前端 9 宮格自動預載**：使用者走到任何新地點，前端計算當前座標的 Geohash 與周圍 8 格（共 9 宮格），平行拉取對應 JSON 並寫入本地 Dexie 快取，**完全不打資料庫 API、支援極速全球擴充**。

### 3. ⚔️ 多人即時共決房間（Realtime Battle Room）
將 1.0 的 [`FoodBattleModal.tsx`](file:///c:/Users/noel/Documents/gemini/EatWhat/src/components/FoodBattleModal.tsx) 升級為真正的**多人連線同步共決**：

```mermaid
sequenceDiagram
  actor Host as 房主手機
  participant RT as Supabase Realtime Channel<br/>(room:8842)
  actor Guest1 as 朋友 A (免裝 App)
  actor Guest2 as 朋友 B (免裝 App)

  Host->>RT: 建立房間 (上傳 8 間候選店家快照 + 設定模式)
  Host-->>Guest1: 分享連結 / QR Code (/play/battle/8842)
  Host-->>Guest2: 分享連結 / QR Code (/play/battle/8842)
  Guest1->>RT: 加入房間 (Presence: 顯示暱稱與頭像)
  Guest2->>RT: 加入房間 (Presence: 顯示暱稱與頭像)
  Host->>RT: 廣播「開始 60 秒盲投！」
  par 各自手機同步投票
    Host->>RT: 提交偏好 (👍/❌)
    Guest1->>RT: 提交偏好 (👍/❌)
    Guest2->>RT: 提交偏好 (👍/❌)
  end
  RT-->>Host: 即時揭曉最高交集冠軍店 + 票數雷達
  RT-->>Guest1: 同步揭曉冠軍 + 一鍵開啟導航
  RT-->>Guest2: 同步揭曉冠軍 + 一鍵開啟導航
```

* **零門檻加入**：朋友點開 LINE 連結即可在瀏覽器直接進房投票，**完全不需要註冊或下載 App**。
* **兩種連線玩法**：
  1. **🤝 限時同步盲投**：每個人在自己手機上對 6–10 間候選店點選 `👍 想吃` / `😐 還行` / `❌ 絕對不要`（一票否決權可由房主開關），倒數結束或全員交卷即時揭曉最大公約數。
  2. **🏆 即時 8 強票選擂台**：每一輪 1v1 對決全房同時投票，即時看到雙方票數拉鋸條，平手時觸發 3 秒「命運輪盤加賽」。
* **極省資源**：房間狀態優先使用 **Supabase Realtime Broadcast + Presence**（記憶體內廣播），僅將房間建立快照暫存 24 小時（TTL 自動清理），不堆積垃圾資料。

---

## 二、雲端資料庫 Schema 規劃（PostgreSQL / Supabase）

```sql
-- 1. 使用者私房店家與覆寫資料 (對應本地 Store)
create table user_stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  store_key text not null,              -- 對應本地 store.id
  payload jsonb not null,               -- 店名、座標、菜單、筆記、星等、最愛、黑名單
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, store_key)
);

-- 2. 使用者飲食決策與踩點日誌 (對應 RecommendationLog)
create table user_decision_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  log_key text not null,
  store_key text not null,
  store_name text not null,
  cuisines text[] default '{}',
  decided_at timestamptz not null default now(),
  unique (user_id, log_key)
);

-- 3. 拍立得照片索引
create table user_food_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  store_key text not null,
  storage_path text not null,
  caption text,
  rating smallint,
  created_at timestamptz not null default now()
);

-- 4. 多人即時共決房間 (24小時自動過期清理)
create table battle_rooms (
  room_code text primary key,           -- 4 位英數短碼 (如 "8842")
  host_name text not null,
  mode text not null,                   -- 'blind_vote' | 'tournament'
  candidates jsonb not null,            -- 候選店家精簡快照
  status text not null default 'waiting',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);
```

* **資安防護（RLS, Row Level Security）**：
  * `user_stores`、`user_decision_logs`、`user_food_photos` 嚴格啟用 `auth.uid() = user_id` RLS 政策，確保私房名單與照片只有本人可讀寫。
  * `battle_rooms` 僅允許透過精確 `room_code` 讀取，並限制單一房間最多 12 人加入。

---

## 三、私房口袋清單「社交升級」

延伸 1.0 的 `EATWHAT_PACK:...` 靜態文字口令，2.0 支援 **「動態訂閱美食地圖」**：
* 使用者可將自己的「台北拉麵精選（15 店）」發布為一條短網址（`/pack/ramen-taipei-noel`）。
* 朋友點開後可直接預覽地圖與評價，一鍵「匯入到我的口袋名單」，未來作者新增私房愛店時也能一鍵同步更新。

---

## 四、免費額度與維運成本預估

| 服務項目 | 選用方案 | 免費額度 | 預估可承載規模 |
| :--- | :--- | :--- | :--- |
| **前端託管 + Edge AI 代理** | Cloudflare Pages + Workers | 每日 100,000 次請求 / 無限靜態流量 | ~5,000+ 日活躍用戶 |
| **Geohash 商家瓦片 CDN** | Cloudflare R2 | 10 GB 儲存 / 零出口流量費 | 全台 + 日韓港澳完整圖資 |
| **認證 + DB + 即時房間** | Supabase Free Tier | 500 MB DB / 200 同時連線 / 2M Realtime 訊息 | ~1,000–3,000 月活躍用戶 |

---

## 五、執行任務拆解（Sprint Tasks）

1. **Task 3.1**：建立 Supabase 專案、執行 SQL Migration 與 RLS 安全政策。
2. **Task 3.2**：撰寫 `shared/sync/syncEngine.ts`，實作 Dexie ↔ Supabase 背景增量同步與照片上傳（WebP 壓縮）。
3. **Task 3.3**：改造 `scripts/scanner/` 輸出 Geohash Precision 6 靜態 JSON，並串接 Cloudflare R2 託管與前端 9 宮格載入器。
4. **Task 3.4**：升級 `features/battle/`，新增「連線開房」模式（房號/QR Code 產生、Presence 成員列表、Realtime Broadcast 即時盲投與淘汰賽）。
5. **Task 3.5**：實作私房口袋清單短網址預覽與一鍵匯入頁（`/pack/:packId`）。
6. **Task 3.6**：進行斷網重連同步測試、多人併發投票壓測與 RLS 權限驗證。
