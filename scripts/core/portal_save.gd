extends RefCounted
## CrazyGames 版存檔（2026-11-28）：平台規定有存進度的遊戲要用 CrazyGames SDK 的 Data Module（會跨裝置同步）。
## SaveData 啟動時先讀本機檔，SDK 好了以後：雲端有存檔就以雲端為準，沒有就把本機的推上去；之後每次存檔兩邊都寫。
## 這裡只放判斷（純資料，測試用得到）；實際呼叫在 SaveData.gd，JS 端在 export_presets.cfg「Web CrazyGames」的 window.bfSdk。

const KEY := "bf_save"


## cloud：Data Module 讀到的內容（沒有時是 null）→ "adopt"（用雲端的）或 "push"（把本機的推上去）
static func decide(cloud) -> String:
	if cloud is String and cloud != "" and JSON.parse_string(cloud) is Dictionary:
		return "adopt"
	return "push"
