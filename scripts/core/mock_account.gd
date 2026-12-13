extends "res://scripts/core/account_service.gd"
## 電腦上的模擬 Google 帳號（2026-11-25）：按「綁定」就算成功，帳號狀態與雲端存檔都放在 user:// 的檔案，
## 讓綁定、上傳、讀回、比較進度的畫面在電腦上就能試。

const STATE := "user://mock_account.cfg"
const CLOUD := "user://mock_cloud_save.json"

var state_path := STATE
var cloud_path := CLOUD
var _signed := false
var _rev := 0  # 存檔版本（每次上傳 +1，跟伺服器一樣）


func _init(state: String = STATE, cloud: String = CLOUD) -> void:
	state_path = state
	cloud_path = cloud
	var cfg := ConfigFile.new()
	if cfg.load(state_path) == OK:
		_signed = bool(cfg.get_value("account", "signed_in", false))
		_rev = int(cfg.get_value("account", "rev", 0))


func is_available() -> bool:
	return true


func is_signed_in() -> bool:
	return _signed


func player_name() -> String:
	return "測試玩家" if _signed else ""


func account_id() -> String:
	return "mock" if _signed else ""


func _save_state() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("account", "signed_in", _signed)
	cfg.set_value("account", "rev", _rev)
	cfg.save(state_path)


func sign_in() -> String:
	_signed = true
	_save_state()
	return "done"


func sign_out() -> void:
	_signed = false
	_save_state()


func save_cloud(text: String, base_rev: int) -> Dictionary:
	var bad := {"ok": false, "conflict": false, "rev": 0}
	if not _signed:
		return bad
	if base_rev != _rev:
		return {"ok": false, "conflict": true, "rev": 0}
	var f := FileAccess.open(cloud_path, FileAccess.WRITE)
	if f == null:
		return bad
	f.store_string(text)
	_rev += 1
	_save_state()
	return {"ok": true, "conflict": false, "rev": _rev}


func load_cloud() -> Dictionary:
	if not _signed:
		return {"ok": false, "found": false, "rev": 0, "text": ""}
	if _rev == 0 or not FileAccess.file_exists(cloud_path):
		return {"ok": true, "found": false, "rev": 0, "text": ""}
	return {"ok": true, "found": true, "rev": _rev, "text": FileAccess.get_file_as_string(cloud_path)}
