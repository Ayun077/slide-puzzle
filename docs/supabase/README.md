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

## 玩家自訂名字（2026-11-28）

1. SQL Editor 貼上 `player_names.sql` 整份按 Run（名字表、改名函式 `set_name`、排行榜改用自訂名字）。
2. 名字規則：1～10 字、只收字型裡有的字（`scripts/core/name_chars.gd`）、不能包含 `banned_words.txt` 的字詞。
3. 想多擋一些字詞：改 `banned_words.txt` → `python tools/supabase_names.py` → 執行 `banned_words.sql`。
4. 有人取了不當名字：`delete from public.player_names where name = '那個名字';`（他會變回自動暱稱）。
5. 字型重建（字變多）後也要重跑 `tools/supabase_names.py` 並重新執行 `player_names.sql`，測試會檢查兩邊一致。

## 排行成績＝用時 − 連消加分（2026-12-09）

1. SQL Editor 貼上 `chain_rank.sql` 整份按 Run：`level_times` 加 `chain` 欄位（0～100，舊成績當 0）、`level_board` 改依「用時 − 連消加分 × 1 秒」排名，預設只回前 10 名＋自己。
2. 這段也併進了 `player_names.sql`（`tools/supabase_names.py` 產生），之後重跑 player_names.sql 不會改回舊排法。
3. 還沒跑之前：連消加分 0 的成績照常上傳；有連消加分的會留在手機上，跑完 SQL 後下次開遊戲自動補傳。
4. 連消加分是玩家端算的，伺服器只擋 0～100 的範圍。

## 綁定 Google 帳號與雲端存檔（2026-12-13，只有 Android 版）

1. **SQL Editor** 貼上 `cloud_save.sql` 整份按 Run。
2. **Google Cloud Console → 憑證**：可以沿用昭和遊技場那個「網頁應用程式」OAuth 用戶端。在「已授權的重新導向 URI」加一行
   `https://gziupwujmjdbysjgcuza.supabase.co/auth/v1/callback`。
3. **Authentication → Sign In / Providers → Google**：打開，貼上同一組 Client ID 和 Client Secret（密鑰只貼在後台，不要給 Claude、不要放進遊戲）。
4. **Authentication → Sign In / Providers**：打開 **Allow manual linking**（訪客身分才能接上 Google，排行成績不會斷）。
5. **Authentication → URL Configuration → Redirect URLs** 加 `com.blockforest.game://auth-callback`。
6. 隱私權政策重新部署（`docs/play/privacy.html`），Play Console 的資料安全表單補「電子郵件地址、使用者 ID、遊戲進度」。

設定完用 `python tools/check_google_login.py` 檢查（不會用到任何人的 Google 帳號；Redirect URL 要自己在後台看）。

登入用系統瀏覽器開 Google 頁面，完成後由 `com.blockforest.game://auth-callback` 回到遊戲；
`addons/google_login_link` 會在匯出 Android 版時把這個網址寫進 AndroidManifest。
