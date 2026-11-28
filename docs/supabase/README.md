# Supabase 設定（關卡最快完美通關排行榜）

遊戲端程式已經寫好；在 `scripts/core/online_config.gd` 填上網址和公開金鑰就會連線，空的時候遊戲照舊只顯示自己的紀錄。

## 開發者要做的事

1. **建立專案**：到 https://supabase.com 註冊 → New project。名稱隨意（例如 blockforest），Region 選 **Northeast Asia (Tokyo)**，資料庫密碼自己記好（遊戲用不到，不要給別人）。
2. **開啟匿名登入**：左側 Authentication → Sign In / Providers（或 Settings）→ 打開 **Allow anonymous sign-ins** → Save。
   玩家不用註冊，遊戲第一次讀排行榜時自動拿到一個匿名身分，存在玩家的瀏覽器／手機裡。
3. **建立資料表**：左側 SQL Editor → New query → 把 `docs/supabase/schema.sql` 整份貼上 → Run，看到 Success 就好。
4. **把這兩個值給 Claude**：Project Settings → API Keys（或 Data API）
   - **Project URL**（像 `https://abcdefgh.supabase.co`）
   - **anon public key**，或新版的 **publishable key**（`sb_publishable_` 開頭）
   - ⚠️ **service_role key／secret key 不要給、不要放進遊戲**：那把金鑰可以繞過所有權限。

## 免費方案要注意

- 專案**連續 1 週沒有任何請求會被暫停**，要到後台按 Restore 才會恢復；只要每天有人玩、有人看排行榜就不會暫停。
- 匿名登入每個 IP 每小時有次數上限（預設 30 次），一般玩家不會碰到。

## 防作弊（目前做到的）

- 每位玩家每關只有一筆、送出後不能修改或刪除。
- 耗時一定要在 3 秒～1 小時之間；暱稱只能是遊戲產生的代號。
- **每關最快下限**（2026-11-28，`docs/supabase/level_limits.sql`，由 `python tools/supabase_limits.py` 產生）：
  完美通關每塊方塊都要滑出，每塊的動畫至少約 0.26 秒，所以下限 = 方塊數 × 0.25 秒（至少 3 秒）。
  比下限快、或關卡代號不存在的成績伺服器直接不收（遊戲端收到 42501 就不再重傳）。
  **關卡改了（方塊數變了）要重跑產生器，再把 SQL 貼到 SQL Editor 執行**；測試會檢查表是否最新。
- 還擋不住「用程式送一個合理但假的時間」：要完全防只能讓伺服器重播玩家的操作紀錄，等玩家多了再考慮。
