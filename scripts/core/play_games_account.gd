extends "res://scripts/core/account_service.gd"
## Google Play 遊戲服務（PGS v2）帳號綁定＋雲端存檔 —— 尚未接上（2026-11-25）
##
## 接上步驟（和排行榜 play_games_leaderboard.gd 用同一個外掛、同一次登入）：
##   1. 開發者在 Play Console 建立應用程式 → 「Play 遊戲服務」→ 設定，建立 OAuth 用戶端（填 APK 簽署金鑰的 SHA-1），
##      並在「已存遊戲」打開 Saved Games
##   2. 查清楚目前維護中、支援 Godot 4.5+ 的 PGS 外掛（需要支援 sign-in 與 snapshots），安裝到 addons/，在進度紀錄寫下版本
##      ※ 下載外掛前要先問開發者（檔名、來源、大小）
##   3. 實作下面的函式：
##        is_signed_in / sign_in → 外掛的 isAuthenticated / signIn（PGS v2 開 App 時會自動嘗試登入）
##        player_name           → 外掛的 currentPlayer 的 displayName
##        save_cloud            → 開啟名為 SNAPSHOT 的快照，寫入文字，描述填「方塊森林存檔」
##        load_cloud            → 讀同一個快照；不存在回傳 ""
##   4. is_available 在外掛載入成功時回傳 true
## 在接上之前回報「不能用」，設定頁的 Google 帳號區塊會顯示「即將推出」，遊戲照常運作。

const SNAPSHOT := "blockforest_save"


func is_available() -> bool:
	return false  # TODO：外掛安裝完成後回傳 true
