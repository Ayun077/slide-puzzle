extends Node
## Google 帳號（自動載入，2026-11-25）：電腦上用模擬帳號，Android 上用 Google Play 遊戲服務。
## 綁定後：App 切到背景或關閉時自動把存檔上傳到雲端；設定頁可以手動上傳、從雲端讀回。

const AccountService = preload("res://scripts/core/account_service.gd")
const MockAccount = preload("res://scripts/core/mock_account.gd")
const PlayGamesAccount = preload("res://scripts/core/play_games_account.gd")
const CloudSave = preload("res://scripts/core/cloud_save.gd")

var service: AccountService
var _uploading := false


func _ready() -> void:
	if OS.has_feature("android"):
		service = PlayGamesAccount.new()
	else:
		service = MockAccount.new()


func is_mock() -> bool:
	return service is MockAccount


func is_available() -> bool:
	return service.is_available()


func is_signed_in() -> bool:
	return service.is_available() and service.is_signed_in()


func player_name() -> String:
	return service.player_name()


func sign_in() -> bool:
	return await service.sign_in()


## 把目前的存檔上傳；回傳是否成功
func upload() -> bool:
	if not is_signed_in() or _uploading:
		return false
	_uploading = true
	var ok: bool = await service.save_cloud(CloudSave.pack(SaveData.store, int(Time.get_unix_time_from_system())))
	_uploading = false
	return ok


## 讀雲端存檔：{ok, summary, save}（沒有存過 ok = false）
func fetch() -> Dictionary:
	if not is_signed_in():
		return CloudSave.unpack("")
	var text: String = await service.load_cloud()
	return CloudSave.unpack(text)


## 用雲端的存檔取代本機的（呼叫前要先讓玩家確認）
func restore(cloud: Dictionary) -> bool:
	if not cloud.get("ok", false):
		return false
	var text := JSON.stringify({"v": CloudSave.VERSION, "saved_at": int(cloud["summary"]["saved_at"]), "summary": cloud["summary"], "save": cloud["save"]})
	if not CloudSave.restore(SaveData.store, text):
		return false
	SaveData.save_data()
	return true


func _notification(what: int) -> void:
	# 切到背景、關閉 App 時自動備份到雲端
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_WM_CLOSE_REQUEST:
		if is_signed_in() and SaveData.enabled:
			upload()
