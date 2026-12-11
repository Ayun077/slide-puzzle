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
