extends RefCounted
## Google 帳號服務介面（2026-11-25）。遊戲其他地方只透過 Account（自動載入）使用，換實作不用改別處。
##   MockAccount        電腦上開發用：假的已綁定帳號，雲端存檔放在 user://mock_cloud_save.json
##   PlayGamesAccount   Android 上用 Google Play 遊戲服務（PGS v2）登入＋已存遊戲（Saved Games）
## 非同步的函式呼叫端一律用 await（模擬版會立刻回傳，await 也沒問題）。
## 註：PGS v2 沒有「登出」，玩家要解除綁定是到 Google Play 遊戲 App 裡處理，所以這裡不提供 sign_out。


func is_available() -> bool:
	return false


func is_signed_in() -> bool:
	return false


## 綁定後顯示的玩家名稱（Google Play 遊戲的暱稱）
func player_name() -> String:
	return ""


## 綁定（登入）Google 帳號；成功回傳 true
func sign_in() -> bool:
	return false


## 上傳雲端存檔（cloud_save.gd 打包好的文字）；成功回傳 true
func save_cloud(_text: String) -> bool:
	return false


## 讀雲端存檔；沒有存過或失敗回傳 ""
func load_cloud() -> String:
	return ""
