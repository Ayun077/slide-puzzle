extends Node
## Google 帳號與雲端存檔（自動載入，2026-12-13）：Android 上走 GoogleAccount，電腦上用模擬帳號。
##
## 綁定後存檔有變就自動備份（每 20 秒看一次，切到背景時也傳）；沒綁定、沒網路時完全不影響遊戲，連上後再補傳。
## 別支手機也玩過時（版本對不上）不自己決定，把雲端那份放進 waiting，等玩家在主頁選。
## 換掉存檔一律在主頁做：關卡玩到一半換，畫面會亂掉。

const AccountService = preload("res://scripts/core/account_service.gd")
const MockAccount = preload("res://scripts/core/mock_account.gd")
const GoogleAccount = preload("res://scripts/core/google_account.gd")
const CloudSave = preload("res://scripts/core/cloud_save.gd")
const Release = preload("res://scripts/core/release.gd")
const STATE := "user://cloud_sync.json"
const EVERY_S := 20.0

## 綁定狀態、備份狀態變了（設定頁重畫）
signal changed
## 登入流程有結果：done / cancel / offline / server（主頁顯示訊息）
signal sign_in_result(result: String)
## waiting 有東西了（主頁處理）
signal cloud_waiting

var service: AccountService
var waiting := {}  # 等主頁處理的雲端存檔 {action: "adopt"/"ask", rev, cloud（CloudSave.unpack 的結果）}
var _state := {}   # 上次跟雲端對齊：{id, rev, hash, core, sent, at}（hash 全部、core 只有玩出來的進度，見 CloudSave.fingerprint）
var _busy := false


func _ready() -> void:
	if OS.has_feature("android") and Leaderboard.client:
		service = GoogleAccount.new(Leaderboard.client)
	elif OS.has_feature("android"):
		service = AccountService.new()
	else:
		service = MockAccount.new()
	if not Release.ACCOUNT:
		return
	if FileAccess.file_exists(STATE):
		var d = JSON.parse_string(FileAccess.get_file_as_string(STATE))
		if d is Dictionary:
			_state = d
	var t := Timer.new()
	t.wait_time = EVERY_S
	t.autostart = true
	t.timeout.connect(sync)
	add_child(t)
	_start.call_deferred()


## 開遊戲：先看是不是剛從 Google 登入頁回來，不是就跟雲端對一次
func _start() -> void:
	if not await _finish_sign_in():
		await reconcile()


func is_mock() -> bool:
	return service is MockAccount


func is_signed_in() -> bool:
	return Release.ACCOUNT and service.is_signed_in()


func player_name() -> String:
	return service.player_name()


## 原本綁好的登入失效了（要請玩家重新綁定）
func link_lost() -> bool:
	return service is GoogleAccount and (service as GoogleAccount).client.link_lost


# ---------- 綁定 ----------

## 開始綁定；結果走 sign_in_result（要等玩家在瀏覽器登入完）
func sign_in() -> void:
	_report(await service.sign_in())


func _finish_sign_in() -> bool:
	var r: String = await service.finish_sign_in()
	if r != "":
		_report(r)
	return r != ""


func _report(result: String) -> void:
	if result == "browser":
		return
	if result == "done":
		await reconcile()
		Leaderboard.resync()
	sign_in_result.emit(result)
	changed.emit()


## 在這支手機登出：雲端存檔和手機上的進度都留著。還沒備份的先傳；傳不上去回傳 false、不登出
func sign_out() -> bool:
	if not await backup():
		return false
	service.sign_out()
	forget()
	Leaderboard.resync()
	return true


## 清掉對齊紀錄（登出、刪除線上資料之後）
func forget() -> void:
	waiting = {}
	_state = {}
	if FileAccess.file_exists(STATE):
		DirAccess.remove_absolute(STATE)
	changed.emit()


# ---------- 備份 ----------

## 這個帳號上次對齊的紀錄；換了帳號就當作沒有
func _st() -> Dictionary:
	return _state if String(_state.get("id", "")) == service.account_id() else {}


func _set_state(d: Dictionary) -> void:
	_state = d
	_state["id"] = service.account_id()
	var f := FileAccess.open(STATE, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(_state))


## 兩邊已經一樣了：記下目前的進度
func _set_aligned(rev: int, hash: String, core: String) -> void:
	_set_state({"rev": rev, "hash": hash, "core": core, "sent": hash, "cleared": _cleared(), "at": int(Time.get_unix_time_from_system())})


func _cleared() -> int:
	return int(CloudSave.summary(SaveData.store)["cleared"])


func _local_hash() -> String:
	return CloudSave.fingerprint(SaveData.store.to_json())


func _local_core() -> String:
	return CloudSave.fingerprint(SaveData.store.to_json(), false)


## 上次對齊之後，這支手機有沒有玩出新進度（剛裝好、什麼都還沒玩的不算）
func _played() -> bool:
	return _local_core() != String(_st().get("core", "")) and not CloudSave.is_new(SaveData.store)


## 上次備份的時間（Unix 秒；0 = 還沒備份過）
func last_backup() -> int:
	return int(_st().get("at", 0))


func up_to_date() -> bool:
	return last_backup() > 0 and _local_hash() == String(_st().get("hash", ""))


## 自動備份：有新進度才傳
func sync() -> void:
	if is_signed_in() and SaveData.enabled and not _busy and waiting.is_empty() and not up_to_date():
		await backup()


## 立刻備份。回傳雲端是不是已經有目前的進度（版本對不上、要玩家選時是 false）
func backup() -> bool:
	if not is_signed_in() or _busy or not waiting.is_empty():
		return false
	if up_to_date():
		return true
	if _cleared() < int(_st().get("cleared", 0)):  # 進度變少了：先跟雲端比，不直接傳
		await reconcile()
		return up_to_date()
	if await _upload(int(_st().get("rev", 0))):
		return true
	return up_to_date()


func _upload(base_rev: int) -> bool:
	_busy = true
	var r := await _put(base_rev)
	_busy = false
	if r["conflict"]:
		await reconcile()
		return false
	changed.emit()
	return r["ok"]


func _put(base_rev: int) -> Dictionary:
	var hash := _local_hash()
	var core := _local_core()
	var id := service.account_id()
	var st := _st().duplicate()
	st.merge({"rev": base_rev, "sent": hash}, true)  # 先記下送了什麼，見 CloudSave.decide 的 sent
	_set_state(st)
	var r: Dictionary = await service.save_cloud(CloudSave.pack(SaveData.store, int(Time.get_unix_time_from_system())), base_rev)
	if r["ok"] and service.account_id() == id:
		_set_aligned(int(r["rev"]), hash, core)
	return r


## 跟雲端對齊：見 CloudSave.decide。連不上回傳 false
func reconcile() -> bool:
	if not is_signed_in() or _busy or not SaveData.enabled:
		return false
	_busy = true
	var c: Dictionary = await service.load_cloud()
	if not c["ok"]:
		_busy = false
		return false
	var st := _st()
	var rev := int(c["rev"])
	var cloud := CloudSave.unpack(String(c["text"]))
	if not c["found"]:
		await _put(0)
	elif not cloud["ok"] or CloudSave.fingerprint(String(cloud["save"])) == "":
		push_warning("雲端存檔讀不懂，不動它")
	else:
		var cloud_hash := CloudSave.fingerprint(String(cloud["save"]))
		var local := _local_hash()
		var action := CloudSave.decide(local, _played(), cloud_hash, rev, st, _cleared() < int(cloud["summary"]["cleared"]))
		match action:
			"same":
				_set_aligned(rev, local, _local_core())
			"upload":
				await _put(rev)
			_:
				waiting = {"action": action, "rev": rev, "cloud": cloud}
				cloud_waiting.emit()
	_busy = false
	changed.emit()
	return true


## 手動「從雲端讀回」：回傳 {ok, found, rev, cloud}
func fetch() -> Dictionary:
	if not is_signed_in():
		return {"ok": false, "found": false, "rev": 0, "cloud": {}}
	var c: Dictionary = await service.load_cloud()
	var cloud := CloudSave.unpack(String(c["text"]))
	return {"ok": c["ok"], "found": c["found"] and cloud["ok"], "rev": int(c["rev"]), "cloud": cloud}


## waiting 標成「直接換」之後玩家又有新進度了嗎（有的話改成問玩家）
func still_safe_to_adopt() -> bool:
	return not _played()


## 用雲端的存檔取代本機的（只在主頁呼叫；呼叫前要先讓玩家確認，或確定本機沒有新進度）
func use_cloud(cloud: Dictionary, rev: int) -> bool:
	waiting = {}
	var text := JSON.stringify({"saved_at": 0, "summary": cloud["summary"], "save": cloud["save"]})
	if not cloud.get("ok", false) or not CloudSave.restore(SaveData.store, text):
		return false
	SaveData.save_data()
	_set_aligned(rev, _local_hash(), _local_core())
	Leaderboard.resync()
	Iap.restore()  # 這支手機買過、雲端那份沒有的永久商品，跟 Google Play 查回來補上
	return true


## 用這支手機的進度蓋掉雲端的
func keep_local(rev: int) -> bool:
	waiting = {}
	return await _upload(rev)


func _notification(what: int) -> void:
	if service == null or not Release.ACCOUNT:
		return
	if what == NOTIFICATION_APPLICATION_PAUSED:
		sync()
	elif what == NOTIFICATION_APPLICATION_RESUMED:
		_finish_sign_in()
