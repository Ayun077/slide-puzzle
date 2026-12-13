# 昭和遊技場 · 排位賽後驗證伺服器

## 這是什麼

線上排位以前是「雙方各自回報勝負，一致就計分」。房主的手機負責跑物理，所以只要房主改了程式，對手看到的畫面也是假的，兩邊會一起報錯，作弊就能成功。

現在改成這樣：
1. 打完一場，房主上傳整份操作紀錄（種子、盤面、雙方御守、每個操作），加入者上傳自己送出的操作。
2. 這台伺服器每 3 秒向 Supabase 領一批待驗證的對局，用跟手機**同一份 `game.js`** 重跑一次。
3. 排位積分只依重跑結果結算：
   - 房主回報的勝負跟重跑不同 → 照重跑結算，並把房主記進作弊名單。
   - 紀錄被竄改（插入加入者沒送過的操作、改力道、拿掉對方御守、帶了沒買的御守）→ 本場作廢，記下是誰。
   - 加入者交了紀錄、房主 3 分鐘都沒交 → 房主判負（避免輸的房主故意不交）。

為什麼不用 Supabase Edge Function：重跑一場要 1～2.5 秒 CPU，Edge Function 每次只給 2 秒，長一點的對局會被中斷。

## 檔案

| 檔案 | 用途 |
|---|---|
| `verifier/server.mjs` | 伺服器本體（輪詢 → 重跑 → 寫回） |
| `sim/verify-core.mjs` | 裁定規則（伺服器和測試共用） |
| `sim/headless.mjs` | 在沒有畫面的環境跑 `game.js` |
| `supabase/verify.sql` | 資料表與函式 |
| `verifier/Dockerfile`、`verifier/fly.toml` | 部署設定 |

## 第一次上線（照順序做）

### 1. Supabase 跑 SQL
後台 → SQL Editor → 貼上 `supabase/verify.sql` 全部 → Run（可重複執行）。

跑完後驗證開關是**關著的（觀察期）**：伺服器會照樣重跑每一場並記下裁定，但不影響計分，玩家感覺不到任何差別。

### 2. 拿 service_role 金鑰
後台 → Project Settings → API Keys → 複製 **service_role**（或 `sb_secret_` 開頭的 Secret key）。

**這把鑰匙可以改整個資料庫**：只能貼在伺服器的環境變數裡，不能放進 git、不能寫進遊戲、不能貼給別人。

### 3. 部署到 Fly.io（約每月 US$3～5）
1. 到 fly.io 註冊並綁信用卡，在電腦安裝 flyctl：
   ```powershell
   iwr https://fly.io/install.ps1 -useb | iex
   ```
2. 登入：
   ```powershell
   fly auth login
   ```
3. 把 `verifier/fly.toml` 的 `app = "showa-verifier"` 改成沒人用過的名字，然後建立 app（只要做一次）：
   ```powershell
   cd D:\小遊戲\prototypes\83-pinball-mint
   ```
   ```powershell
   fly apps create 你取的名字（目前用的是 showa-parlor-verifier，已建立）
   ```
4. 設定金鑰（會存在 Fly.io，不會進 git）：
   ```powershell
   fly secrets set SUPABASE_URL=https://你的專案.supabase.co SUPABASE_SERVICE_ROLE_KEY=剛才複製的金鑰 --config verifier/fly.toml
   ```
5. 部署：
   ```powershell
   fly deploy --config verifier/fly.toml --dockerfile verifier/Dockerfile
   ```
6. 看紀錄，確認有在跑（打完一場排位就會出現一行）：
   ```powershell
   fly logs --config verifier/fly.toml
   ```

想用 Render 也可以：建一個 Background Worker，Dockerfile 路徑填 `prototypes/83-pinball-mint/verifier/Dockerfile`、Docker Context 填 `prototypes/83-pinball-mint`，環境變數同上。

### 4. 觀察幾天
在 SQL Editor 看裁定分布：
```sql
select status, reason, count(*) from public.vs_verdicts group by 1, 2 order by 3 desc;
```
- 幾乎都是 `ok` → 正常。
- 出現 `invalid`、`overturned` → 先查是不是真的有人作弊，還是程式誤判（誤判的話先別開，把 `match_id` 給 Claude 查）。
- `version` → 有玩家用舊版遊戲，正常。

### 5. 正式開啟
```sql
update public.sp_config set val = true where key = 'verify_matches';
```
開啟後雙方回報一致也要等伺服器重跑才計分（通常幾秒內）。**伺服器停掉時排位會卡在「驗證中」**，要關掉就把上面的 `true` 改成 `false`。

查作弊名單：
```sql
select * from public.vs_cheaters order by times desc;
```

## 改遊戲時要注意

- 只要改到會影響對戰結果的程式（物理、對戰規則、`simRand` 的用法），就要把 `game.js` 裡的 `VS_SIM_VER` 加 1，並**重新部署這台伺服器**。版本不同的對局伺服器不會重跑，退回「雙方回報一致才計分」。
- 只改畫面、音效、單機模式不用動。

## 測試

```powershell
node sim/verify-core.test.mjs
```
資料庫部分需要 PGlite（`npm install @electric-sql/pglite@0.3` 到任一資料夾）：
```powershell
$env:PGLITE_DIR = 'PGlite 所在資料夾'; node sim/verify-sql.test.mjs
```

---

# Google Play 帳單（2026-12-13 加）

## 為什麼要經過這台伺服器

手機自己說「我買了」是不能信的。所以流程切成兩半：

1. 玩家在 Google Play 付完款，手機拿到一張 `purchaseToken`。
2. 手機呼叫 `sp_purchase_claim` 把這張收據記成**待查證**——這一步一毛錢都不會加。
3. 這台伺服器拿 Google Play Developer API 核對：這張收據是真的嗎、是這個商品嗎、真的付了錢嗎、有沒有退款？
4. 確認無誤才呼叫 `sp_purchase_done` 入帳。

`purchaseToken` 是 `sp_purchases` 的主鍵，所以同一張收據重送、或被別人撿去用，都拿不到第二份東西。
改存檔、改 `game.js`、攔封包改金額都沒有用，因為手機從頭到尾沒有加錢的權限
（`sp_purchase_next`、`sp_purchase_done` 只有 service_role 叫得動）。

Google 暫時答不出來（5xx、沒權限）或付款還沒完成（超商代碼那種）時，這一筆會**留著下次再問**，
不會誤判成假收據。查 20 次還沒有結論才放棄。

## 商品目錄

商品定義在兩個地方，**改了兩邊都要改**：

| 檔案 | 內容 |
|---|---|
| `game.js` 的 `IAP_PRODUCTS` | 商品 ID 與備援價格（沒接到 Google Play 時顯示的新台幣） |
| `supabase/wallet.sql` 的 `sp_products` | 商品 ID 對應到給什麼（御用金、天數、附贈物、累計儲值金額） |

`sim/wallet-sql.test.mjs` 會比對兩邊的商品 ID，少一個或多一個都會紅。

目前 11 個商品：

| 商品 ID | 類型 | 內容 | 定價 |
|---|---|---|---|
| `gold_150` … `gold_17500` | 消耗品 | 御用金 150／825／1,750／3,750／8,250／17,500 | NT$30 ～ 2,390 |
| `starter_pack` | 非消耗品（限購一次） | 御用金 1,500＋寬口拉桿御守＋限定落款 `seal:hatsu` | NT$150 |
| `monthly_card` | 消耗品 | 立刻 500，之後 30 天每天登入領 50（共 2,000） | NT$150 |
| `dojo_pass` | 消耗品 | 師範難度＋覆盤＋無限練習，30 天 | NT$150 |
| `piggy_open` | 消耗品 | 打開儲錢罐，裡面的御用金全部帶走 | NT$90 |
| `pass_paid` | 消耗品 | 當月賽季通行證付費線 | NT$150 |

月卡與道場會員**不是自動續訂的訂閱**，是 30 天的消耗品，到期前再買會往後接。
這樣就不用處理續訂、退訂、寬限期那一整套，Play Console 也只要建一般商品。

## 第一次上線（照順序做）

### 1. Play Console 建商品

Play Console →（選昭和遊技場）→ 營利 → 產品 → 應用程式內產品 → 建立產品。
**產品 ID 必須跟上表一字不差**，建完要按「啟用」。價格照上表填（或你自己決定，程式不管金額，
但 `sp_products.nt` 要跟著改，因為累計儲值回饋是用它算的）。

### 2. 開 Google Play Developer API 權限

1. Play Console → 設定 → API 存取權 → 連結一個 Google Cloud 專案。
2. 在那個 Cloud 專案建一個**服務帳戶**，下載 JSON 金鑰。
3. 回 Play Console → 使用者和權限 → 邀請這個服務帳戶的信箱，給「查看財務資料」與「管理訂單和訂閱」權限。
4. 權限大約要等幾分鐘到一天才會生效；還沒生效時查證會回 401／403，程式會當成「等下次」不會誤殺。

### 3. 把金鑰交給伺服器

JSON 有換行，直接貼容易斷，建議轉成 base64：

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes('service-account.json')) | Set-Clipboard
```

```powershell
fly secrets set PLAY_SERVICE_ACCOUNT_B64=貼上剛剛複製的內容 PLAY_PACKAGE=com.shiba077.showaparlor
```

**這把金鑰查得到你所有交易**：只能放環境變數，不能進 git、不能寫進遊戲、不能貼給別人。
沒有設定時伺服器照常跑排位驗證，只是不查收據（啟動時會印「沒有 PLAY_SERVICE_ACCOUNT」）。

### 4. 重新打包 App

```powershell
cd prototypes/showa-parlor-android
npm install
npm run cap:sync
```

`cordova-plugin-purchase` 是這次新加的相依套件，沒有 `cap:sync` 的話 App 裡不會有帳單功能，
`shopBillingReady()` 會是 false，商店照舊顯示「上架後開放」。

### 5. 測試購買

用 Play Console → 設定 → 授權測試 裡的測試帳號，在封閉測試軌道安裝。
測試帳號購買不會真的扣錢，但會產生真的收據，整條路徑（付款 → 記帳 → 查證 → 入帳）都會跑到。

健康檢查網址（有設 `PORT` 時）會回報 `billing`（on／off）、`purchases`（入帳幾筆）、`billingErrors`。

## 測試

```powershell
node sim/billing.test.mjs
```
資料庫部分（含帳單的那一段）：
```powershell
$env:PGLITE_DIR = 'PGlite 所在資料夾'; node sim/wallet-sql.test.mjs
```
