# 富元旅行社專屬行程 PWA 樣板（Fuyuan Travel · Since 1998）

> **範例展示行程**：2026 日本冬季 17 天深度之旅（名古屋・富士山・東北・北海道｜2026/12/7–12/23｜行程編號 `FY-2026-JPW17`）

專為 **富元旅行社（富元旅遊 · Since 1998）** 打造的可重複使用行動優先離線 PWA 旅遊手冊樣板。結合現代精品旅遊視覺設計、互動地圖、每日行程、住宿與預算試算、出發手冊、QR Code 分享，以及 **Google Maps 儲存清單即時同步**，讓旅客免下載 App 商店即可直接安裝到手機主畫面。

---

## 主要特色
- **富元品牌專屬識別**：承襲 1998 年經典天藍與香檳金印記，內建現代化 `FY` 徽章、專屬封面卡、旅遊規劃師聯絡卡與精緻列印樣式。
- **離線可用（PWA）**：支援安裝到 iPhone / Android 主畫面，自動快取行程、景點照片與插圖，在機上、新幹線或訊號弱的山區雪地仍可順暢查閱。
- **互動地圖 + Google Maps 整合**：內建免 API Key 的 Leaflet 互動地圖、分類篩選、路線檢視與 GPS 定位；點擊任意地標即可一鍵開啟 Google Maps 地點頁面或開始導航。
- **Google Maps 清單自動同步**：直接連動公開 Google Maps 儲存清單（本範例：[`12/7–23 日本旅行｜名古屋・富士山・北海道`](https://www.google.com/maps/placelists/list/ZUUgQ5KNEnp5emVGWnfCRw)），規劃師或旅客在手機 Google Maps 新增景點或修改備註後，手冊即自動更新並標示新加入地點。
- **分享與 QR Code**：內建系統分享、單日連結複製與離線 SVG QR Code，行前說明會或集合現場掃碼即看。

---

## 富元同仁快速套用樣板（3 步驟製作新客人行程）

每次為新團或客製化旅客建立專屬手機行程手冊，只需複製本專案並依序完成以下 3 步驟：

### 步驟 1：設定品牌與專案基本資料（`js/brand-config.js`）
開啟 `js/brand-config.js`，更新此趟行程的專屬識別與規劃師資訊：
- `tripCode`：填入本次行程編號（例如 `FY-2026-JPW17` → `FY-2027-KYT05`）。
- `templateBadge` / `tagline`：可客製客戶專屬歡迎詞（例如「王氏家族 2027 關西賞櫻專屬行程」）。
- `consultant`：填入負責本團的**富元專屬旅遊規劃師**姓名、聯絡電話、官方 LINE、Email 與旅途支援時段。
- 如需調整網站名稱，同步更新 `manifest.webmanifest` 的 `name` 與 `index.html` 的 `<title>`。

### 步驟 2：更換行程內容與景點照片（`js/data-curated.js` 與 `assets/place-photos/`）
- 更新 `js/data-curated.js` 內的 `TRIP_META`（行程標題、日期）、`DAYS`（每日行程與交通）、`PLACES`（精選景點／餐廳／住宿座標與說明）、`HOTEL_GROUPS`（可切換住宿選項）、`BUDGET_BASE`（預算試算）與 `GUIDE_DATA`（航班、行李策略與出發檢查清單）。
- 將新行程的景點照片放進 `assets/place-photos/`（建議 `.webp` 格式），並於 `sw.js` 更新快取版本號與預快取清單，確保旅客離線時也能看到所有圖片。
- **快速建檔小技巧**：若新行程的點位已先整理在 Google Maps 儲存清單中，只需先完成步驟 3 執行 `python scripts/sync_gmaps_list.py`，系統就會自動把所有地點的經緯度、名稱、備註與 Google Maps 連結同步進 `data/gmaps-list.json`，大幅節省手動建檔時間。

### 步驟 3：綁定該團的 Google Maps 清單 ID 並部署至 GitHub Pages
1. 在 Google Maps 建立該團的**公開儲存清單**，取得網址中的清單 ID（例如 `.../placelists/list/<LIST_ID>`）。
2. 將新的清單 ID 填入以下位置：
   - `scripts/sync_gmaps_list.py`（`DEFAULT_LIST_ID`，或於 GitHub Actions 設定環境變數 `GMAPS_LIST_ID`）
   - `js/sync-engine.js`（`DEFAULT_LIST_ID`）
   - `worker/gmaps-proxy.js`（若使用 Cloudflare Worker 即時代理）
3. 執行一次 `python scripts/sync_gmaps_list.py` 產生最新的 `data/gmaps-list.json`。
4. 推送至該行程專屬的 GitHub Repository（啟用 GitHub Pages），即可取得專屬網址與內建 **QR Code**，直接傳給旅客安裝到手機主畫面！

---

## 旅客安裝到手機主畫面

### iPhone（Safari）
1. 用 Safari 開啟專屬行程網址。
2. 點擊底部工具列的 **分享**（方框向上箭頭）。
3. 往下滑選擇 **「加入主畫面」** → 點擊右上角 **「新增」**，桌面即出現 **富元旅遊** 圖示。

### Android（Chrome）
1. 用 Chrome 開啟專屬行程網址。
2. 點擊網頁內的 **「安裝 App」** 按鈕，或點擊右上角選單 **⋮ →「安裝應用程式」**。

---

## 部署到 GitHub Pages 與啟用自動同步

1. 將專案推送至 GitHub Repository（預設分支 `main`）。
2. 到 Repository 的 **Settings → Pages**：
   - **Source** 選擇 **GitHub Actions**。
3. 到 **Settings → Actions → General → Workflow permissions**：
   - 選擇 **Read and write permissions**（讓自動同步能提交更新後的 `data/gmaps-list.json`）。
4. 推送後 `.github/workflows/sync-and-deploy.yml` 會自動執行：
   - **每 30 分鐘**自動抓取綁定的 Google Maps 儲存清單，僅在清單內容有變動時才會提交更新並重新部署。
   - 規劃師隨時可在 GitHub App / 網頁的 **Actions → Sync Google Maps List & Deploy PWA → Run workflow** 一鍵觸發立即同步。

### 本機預覽與手動同步
只需 Python 3.11（無需安裝 Node.js 或任何第三方套件）：

```bash
# 手動同步 Google Maps 儲存清單到 data/gmaps-list.json
python scripts/sync_gmaps_list.py

# 本機預覽 PWA
python -m http.server 8080
```

開啟 `http://localhost:8080` 即可預覽。

---

## 選用：Cloudflare Worker 秒級即時同步

若希望規劃師或旅客在手機 Google Maps 改完清單後 **1 秒內**在 PWA 點擊「立即同步」就能看到最新變更（不必等待 GitHub Pages 部署）：

1. 登入 [Cloudflare Workers](https://workers.cloudflare.com/)（免費方案每日 100,000 次請求）。
2. 建立一個新的 Worker，將 [`worker/gmaps-proxy.js`](worker/gmaps-proxy.js) 貼上並部署。
3. 複製 Worker 網址（例如 `https://gmaps-sync.yourname.workers.dev`）。
4. 在 PWA 點擊右上角 **「同步」→ 貼上即時同步代理網址 → 儲存並立即同步**，之後即可隨時一鍵秒速同步。

---

## Google Maps 備註格式建議

在 Google Maps 儲存清單編輯地點備註時，使用以下格式會自動套用日期與分類標籤：

```text
🍴 餐廳｜12/10 午餐｜肉天吉田烏龍麵，11:00–14:00。
📍 景點｜12/12 備選｜銀山溫泉街，先確認一日遊與交通。
```

- 備註內含日期（如 `12/10` 或範圍 `12/8–9`）時，新加入的地點會自動歸類到對應日期。
- 備註內含 `備選` 時，會自動標示「備選」徽章。
