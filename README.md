# Fanbury 網頁版（獨立站原始碼）

呢份係 **Fanbury 創作者平台**嘅獨立網站程式碼 — 純前端、零後端依賴，可以直接部署到 fanbury.com。
視覺同功能藍圖 = Muse Space `fanbury` v2（2026-12-25 Chan 確認嘅版本）；規格來源：`~/workspace/creator-platform/SPEC-20261225-fanbury.md`。

> 注意：呢份係畀部署用嘅獨立檔案，**唔係** Space 本身；改呢度唔會影響 Space，改 Space 亦唔會同步過嚟。

## 檔案清單

| 檔案 | 大小 | 內容 |
|---|---|---|
| `index.html` | ~16.5 KB | 全部畫面結構：註冊嚮導（4 步）、側欄＋主區框架、發現／直播／類別／追蹤／錢包／創作者後台／我的／直播間 8 個 view |
| `styles.css` | ~20 KB | v2 視覺基準樣式（見下） |
| `app.js` | ~33 KB | 全部邏輯：種子數據、localStorage 狀態層、註冊流程、渲染、追蹤／買幣／打賞、後台、AI 助手 |
| `README.md` | — | 本文件 |

唔使用任何外部圖檔／CDN／字體檔 — 封面同頭像全部用 CSS 漸變＋色相參數生成，唔會死圖。

## 視覺基準（v2 鎖定，唔好改返 v1）

- 深藍灰左側欄（`#23242c`）：搜尋、藍色圖標導航、選中高亮、底部 F Coin 結餘＋用戶
- 近黑主區、大白粗體標題
- 類別網格：App Store 式 — 彩色小圖標＋標籤＋細分隔線，**冇卡框**
- 編輯精選式創作者列：圓角方頭像＋名＋灰副標＋膠囊追蹤掣
- 橫寬主視覺（hero）＋置中搜尋；直播係 Bilibili 式 16:9 縮圖網格；橫向優先
- ❌ 唔用 v1 已被 Chan 否決嘅：黑金劇院招牌字、跑馬燈膽、玻璃卡

## 功能對應表

| 功能 | 檔案／段落 |
|---|---|
| 註冊入口（Google／Apple 按鈕外觀＋電郵） | `index.html` `#auth-step-0`；`app.js` `initAuth()` 入面 `begin()` |
| 第一步：地區＋身份 | `index.html` `#auth-step-1`；`app.js` `pickRole()`、`#btn-step1-next` handler |
| 創作者揀領域＋**必須同意 60/40 協議**先過到 | `index.html` `#auth-step-2-creator`（協議全文喺 `.agreement-box`）；`app.js` `#btn-finish-creator` handler |
| 觀眾**最少揀 5 樣興趣**，少過唔俾過 | `index.html` `#auth-step-2-audience`；`app.js` `#btn-finish-audience` handler（`interestSel.length < 5` 擋） |
| 發現頁（hero＋類別＋編輯精選＋直播網格） | `index.html` `#view-discover`；`app.js` `renderAll()` |
| 類別頁（14 個領域） | `app.js` `CATEGORIES` 常量；`openCategory()` |
| 追蹤（數字即時 +1／-1） | `app.js` `toggleFollow()`、`followersOf()` |
| 直播間＋聊天室 | `index.html` `#view-room`；`app.js` `openRoom()`、`renderRoom()` |
| 買 F COIN（幣包 HK$8–188） | `app.js` `COIN_PACKS`、`buyPack()`；`index.html` `#view-wallet` |
| 實時打賞（扣結餘、餘額不足擋、交易紀錄） | `app.js` `sendTip()`、`renderRoomTips()`、`renderTx()` |
| 創作者後台（數據／粉絲地區／40% 收入／開播控制） | `index.html` `#view-studio`；`app.js` `renderStudio()`、`toggleMyLive()`；收入 = 打賞 F × 0.08 × 40% |
| AI 助手（規則式：數據洞察＋內容點子＋7 日計劃） | `app.js` `generateAiPlan()` — 只用平台真實數據生成，唔係扮真 AI API |
| 觀眾升級做創作者 | `index.html` `#upgrade-panel`；`app.js` `upgradeToCreator()` |
| 搜尋（側欄＋hero） | `app.js` `doSearch()` |
| 數據持久化 | `app.js` `loadState()`／`saveState()`，key = `fanbury_web_v1` |

## 鐵規（已落實喺程式）

- 台上所有創作者／直播都標示「真人創作者 ✓」；AI 只出現喺後台助手，並寫明「AI 唔會上台」。
- **唔捏造觀看人數**：縮圖同直播間疊加嘅數字只有追蹤數同打賞數，全部嚟自平台數據（種子數據集＋用戶真實操作累積）。

## 數據層／日後接後端

- 而家：`state` 物件存 localStorage（註冊用戶、追蹤清單、F COIN 結餘、交易紀錄、打賞累積、開播狀態）。
- 接真後端時：將 `loadState/saveState` 同 `buyPack/sendTip/toggleFollow/finishSignup` 換成 API call 即可；所有渲染函數只讀 `state`，唔直接掂 localStorage，唔使改畫面層。
- 種子數據（`CREATORS`／`CATEGORIES`／`COIN_PACKS`）集中喺 `app.js` 頂部，日後換成 API 回傳嘅 JSON 就得。

## 本地預覽

```bash
cd ~/workspace/fanbury-web
python3 -m http.server 8080
# 開 http://localhost:8080
```

## 驗證結果（2026-12-25，交付前實測）

- `node --check app.js` ✅ 語法正確
- JS 引用嘅 87 個 DOM id 全部喺 `index.html` 搵到 ✅；8 個 view 齊 ✅
- Python HTTP server 載入：`index.html`／`styles.css`／`app.js` 全部 HTTP 200 ✅
- jsdom 全流程自動測試 **25 項斷言全過** ✅，包括：
  - 創作者註冊：未揀地區／身份被擋、未同意協議被擋、同意後入到主程式
  - 追蹤入 state；買 HK$38 幣包後結餘 500 F＋交易紀錄
  - 入直播間打賞 50 F → 結餘 450 F、創作者入帳＋交易紀錄；打賞超過結餘被擋
  - 後台 40% 收入計算同公式一致；AI 助手生成數據洞察＋7 日計劃
  - 觀眾註冊：揀 4 樣興趣被擋、揀夠 5 樣先入到；觀眾可升級做創作者

## 部署方法（fanbury.com @ Spaceship）

fanbury.com 已喺 Spaceship 註冊（帳號 whalestockinvest，到期 2027-12-25）。部署有兩個做法：

### 方法 A：Spaceship 主機（cPanel，要另外買 Hosting — 俾錢前問 Chan）
1. Spaceship 後台 → Hosting → 揀一個 shared hosting 計劃，綁 fanbury.com。
2. 入 cPanel → File Manager → `public_html`，上載 `index.html`、`styles.css`、`app.js` 三個檔案（唔使上載 README）。
3. 確認域名 DNS 指去該主機（Spaceship 買主機時通常自動設定）。
4. 開 https://fanbury.com 驗證；喺 cPanel → SSL/TLS 開免費 SSL（AutoSSL／Let's Encrypt）。

### 方法 B：免費靜態托管（唔使買主機，快）
- **Cloudflare Pages**：將 `fanbury-web/` 推上 GitHub repo → Cloudflare Pages 連接 → 自訂域名 fanbury.com（DNS 要轉去 Cloudflare）。
- **Netlify／Vercel**：直接拖成個資料夾上去部署，再喺 Spaceship DNS 加 CNAME 指向托管商。
- 靜態托管足夠應付而家純前端版本；日後接後端先再考慮主機／VPS。

### 部署後檢查清單
- [ ] https 開到、SSL 正常
- [ ] 行一次：註冊（創作者，要同意協議）→ 追蹤 → 買幣 → 入直播間打賞 → 後台睇收入
- [ ] 重新整理頁面後登入狀態同結餘仲喺（localStorage）
- [ ] 手機橫向睇一次版面

## 已知限制（示範版本）

- Google／Apple 按鈕係入口外觀＋流程，未接真 OAuth（接後端時先做）。
- 買 F COIN 未接真付款（Stripe 等），而家係即時入帳示範。
- 直播間係「真人直播中」嘅呈現層，未接真串流（WebRTC／RTMP 留待 P2）。
- 創作者真人驗證（證件＋活體）係正式上線前嘅後端工序，註冊頁已寫明。
