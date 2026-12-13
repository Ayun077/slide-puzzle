extends RefCounted
## Google 帳號服務介面（2026-11-25，2026-12-13 改成走 Supabase）。遊戲其他地方只透過 Account（自動載入）使用。
##   MockAccount     電腦上開發用：假的已綁定帳號，雲端存檔放在 user://mock_cloud_save.json
##   GoogleAccount   Android 上用系統瀏覽器登入 Google，存檔放在 Supabase（跟排行榜同一個專案、同一個身分）
## 非同步的函式呼叫端一律用 await（模擬版會立刻回傳，await 也沒問題）。


func is_available() -> bool:
	return false


func is_signed_in() -> bool:
	return false


## 帳號代號：雲端存檔的對齊紀錄記著是哪個帳號的，換帳號就重新比對
func account_id() -> String:
	return ""


## 綁定後顯示的名稱（Google 帳號的電子郵件）
func player_name() -> String:
	return ""


## 開始綁定。回傳 "done" = 已經綁好、"browser" = 開了瀏覽器，等玩家登入完回來、"offline"／"server" = 沒有開始
func sign_in() -> String:
	return "server"


## 玩家從瀏覽器回到遊戲時呼叫。回傳 "" = 沒有要處理的、"done"、"browser"、"cancel"、"offline"、"server"
func finish_sign_in() -> String:
	return ""


## 在這支手機登出（雲端存檔留著）
func sign_out() -> void:
	pass


## 上傳：base_rev = 上次看到的版本（0 = 雲端還沒有存檔）。回傳 {ok, conflict, rev}
func save_cloud(_text: String, _base_rev: int) -> Dictionary:
	return {"ok": false, "conflict": false, "rev": 0}


## 讀雲端存檔。回傳 {ok, found, rev, text}；ok = false 是連不上，found = false 是還沒存過
func load_cloud() -> Dictionary:
	return {"ok": false, "found": false, "rev": 0, "text": ""}
