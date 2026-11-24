extends "res://scripts/core/account_service.gd"
## 電腦上的模擬 Google 帳號（2026-11-25）：按「綁定」就算成功，帳號狀態與雲端存檔都放在 user:// 的檔案，
## 讓綁定、上傳、讀回、比較進度的畫面在電腦上就能試。

const STATE := "user://mock_account.cfg"
const CLOUD := "user://mock_cloud_save.json"

var state_path := STATE
var cloud_path := CLOUD
var _signed := false


func _init(state: String = STATE, cloud: String = CLOUD) -> void:
	state_path = state
	cloud_path = cloud
	var cfg := ConfigFile.new()
	if cfg.load(state_path) == OK:
		_signed = bool(cfg.get_value("account", "signed_in", false))


func is_available() -> bool:
	return true


func is_signed_in() -> bool:
	return _signed


func player_name() -> String:
	return "測試玩家" if _signed else ""


func sign_in() -> bool:
	_signed = true
	var cfg := ConfigFile.new()
	cfg.set_value("account", "signed_in", true)
	cfg.save(state_path)
	return true


func save_cloud(text: String) -> bool:
	if not _signed:
		return false
	var f := FileAccess.open(cloud_path, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(text)
	return true


func load_cloud() -> String:
	if not _signed or not FileAccess.file_exists(cloud_path):
		return ""
	return FileAccess.get_file_as_string(cloud_path)
