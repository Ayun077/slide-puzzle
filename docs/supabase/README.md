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
- 還擋不住「自己寫程式送假成績」的人；之後玩家多了可以加 Edge Function 檢查（例如比對關卡最少步數換算的最短時間）。
