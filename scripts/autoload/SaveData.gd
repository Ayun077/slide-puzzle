extends Node
## 存檔（JSON）。資料與讀寫邏輯在 SaveStore（RefCounted），這裡只負責在遊戲中自動讀寫。

const SaveStore = preload("res://scripts/core/save_store.gd")
const PATH := "user://save.json"
const Garden = preload("res://scripts/core/garden.gd")
var save_path := PATH  # 菜圃試玩版用另外一份
const DAILY_ATTEMPTS := SaveStore.DAILY_ATTEMPTS
const DAILY_TRIES := SaveStore.DAILY_TRIES

var enabled := true
var store := SaveStore.new()
## 開發者試玩用（2026-11-27）：網頁版連結後面加 ?test=1、或啟動參數 --test-unlock → 不用先過完簡單就能玩困難。不寫進存檔。
var test_unlock := false


func _ready() -> void:
	_start_garden_trial()
	store.load_from(save_path)
	if Garden.trial and store.data["cleared"]["a"].is_empty():
		start_garden_trial_save()
	test_unlock = "--test-unlock" in OS.get_cmdline_user_args()
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("window.location.search", true)
		if q is String and "test=1" in q:
			test_unlock = true
		# 2026-12-13：連消改版（串滑出、連鎖、連擊）全部成為正式規則，?combo=0 只負責清掉舊存檔留下的旗標
		if q is String and "combo=0" in q:
			set_combo_flags({})
	# CrazyGames 版：存檔以 Data Module 為準（SDK 通常在遊戲載完前就好了；還沒好就等一下再同步）
	set_process(false)
	if _portal() and not _cloud_sync(false):
		set_process(true)


## 試玩版的開場存檔：貼紙、星星獎勵先發完，過關結算卡才不會一次補發一大串
func start_garden_trial_save() -> void:
	store = SaveStore.new()
	Garden.trial_setup(store, today())
	check_stickers()
	load("res://scripts/core/star_rewards.gd").grant(store)
	store.data["gold"] = 500
	save_data()


## 菜圃試玩版（2026-12-22）：網址有 ?garden=1 才開，存檔和正式的分開
func _start_garden_trial() -> void:
	Garden.trial = "--garden-trial" in OS.get_cmdline_user_args()
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("window.location.search", true)
		Garden.trial = Garden.trial or (q is String and "garden=1" in q)
	if Garden.trial:
		save_path = "user://garden_trial.json"


## 連消改版試玩旗標：串滑出、連鎖、連擊都已是正式規則，舊存檔留下的旗標一律不再讀（留著函式是為了 ?combo=0 清掉）
func combo_flags() -> Dictionary:
	return (store.data["settings"].get("combo_proto", {}) as Dictionary)


func set_combo_flags(f: Dictionary) -> void:
	store.data["settings"]["combo_proto"] = f.duplicate()
	save_data()


# ---------- CrazyGames Data Module（PortalSave） ----------
const PortalSave = preload("res://scripts/core/portal_save.gd")
const Release = preload("res://scripts/core/release.gd")
const CLOUD_POLL_S := 0.5
var _cloud_wait := 0.0


func _portal() -> bool:
	return Release.PORTAL and OS.has_feature("web")


func _sdk() -> JavaScriptObject:
	return JavaScriptBridge.get_interface("bfSdk") if _portal() else null


## SDK 還沒好回傳 false；好了就同步：雲端有存檔 → 換成雲端的（late = 遊戲已經開始，重新載入目前畫面）；沒有 → 推本機的上去
func _cloud_sync(late: bool) -> bool:
	var sdk := _sdk()
	if sdk == null or not bool(sdk.ready()):
		return false
	var cloud = sdk.loadSave()
	if PortalSave.decide(cloud) == "adopt":
		if store.from_json(String(cloud)):
			store.save_to(save_path)
			if late and get_tree().current_scene:
				get_tree().reload_current_scene.call_deferred()
			return true
	sdk.storeSave(store.to_json())
	return true


## SDK 還沒好：每 0.5 秒問一次，好了才同步（不設上限，免得 SDK 晚到時本機舊進度蓋掉雲端）
func _process(delta: float) -> void:
	_cloud_wait += delta
	if _cloud_wait < CLOUD_POLL_S:
		return
	_cloud_wait = 0.0
	if _cloud_sync(true):
		set_process(false)


func mode_unlocked(mode: String, total: int) -> bool:
	return test_unlock or store.mode_unlocked(mode, total)


## 存不進去時講一聲，開一次遊戲只講一次（2026-12-25）
var _warned := false


func _warn_not_saved() -> void:
	var scene := get_tree().current_scene
	if _warned or not scene is Control:
		return
	_warned = true
	load("res://scripts/ui/ui.gd").toast(scene, tr("手機空間不足，進度沒有存到"), 4.0)


func save_data() -> void:
	if enabled:
		if not store.save_to(save_path):
			_warn_not_saved()
		if _portal() and not is_processing():  # 還在等 SDK 時先不推，免得蓋掉雲端的進度
			var sdk := _sdk()
			if sdk:
				sdk.storeSave(store.to_json())


func is_cleared(proto: String, level: int) -> bool:
	return store.is_cleared(proto, level)


func mark_cleared(proto: String, level: int, result: int = 0) -> void:
	store.mark_cleared(proto, level, result)
	save_data()


func record_score(proto: String, level: int, score: int) -> bool:
	var ok := store.record_score(proto, level, score)
	if ok:
		save_data()
	return ok


func use_daily_try(date: String) -> bool:
	var ok := store.use_daily_try(date)
	if ok:
		save_data()
	return ok


func record_daily(date: String, score: int, hearts: int, ms: int) -> Dictionary:
	var r := store.record_daily(date, score, hearts, ms)
	if r["first"]:
		save_data()
	return r


## 檢查成就，回傳新拿到的貼紙 id（有新的就存檔）
func check_stickers() -> Array:
	var got: Array = load("res://scripts/core/achievements.gd").check(store, load("res://scripts/core/level_library.gd").count("a"))
	if not got.is_empty():
		save_data()
	return got


func add_gold(n: int) -> void:
	store.add_gold(n)
	save_data()


func buy(item_id: String, price: int) -> bool:
	var ok := store.buy(item_id, price)
	if ok:
		save_data()
	return ok


func claim_series(id: String, reward: Dictionary) -> bool:
	var ok := store.claim_series(id, reward)
	if ok:
		save_data()
	return ok


func stars(proto: String, level: int) -> int:
	return store.stars(proto, level)


func total_stars(proto: String) -> int:
	return store.total_stars(proto)


func item_count(item: String) -> int:
	return store.item_count(item)


func add_item(item: String, n: int = 1) -> void:
	store.add_item(item, n)
	save_data()


func use_item(item: String) -> bool:
	var ok := store.use_item(item)
	if ok:
		save_data()
	return ok


## 每日挑戰次數以玩家本地日期換日
static func today() -> String:
	return Time.get_date_string_from_system()


func attempts_left(proto: String, level: int) -> int:
	return store.attempts_left(proto, level, today())


func use_attempt(proto: String, level: int) -> bool:
	var ok := store.use_attempt(proto, level, today())
	if ok:
		save_data()
	return ok


func add_attempt(proto: String, level: int) -> void:
	store.add_attempt(proto, level, today())
	save_data()


## 過關後加季節通行證經驗。ev = {proto: a/p/daily/night, stars, items_used, series}
## 回傳 {xp: 通行證經驗}（訪客委託 2026-11-25 改成「要東西」，不再看過關）
## 2026-11-27 開發者：「通行證不可以靠重玩關卡刷經驗」→ 主線／推動／困難只算「這次新拿到的星星」
## （ev.prev_stars = 過關前這關最好幾顆星；重玩同樣星數 0 經驗，從 1 星打到 3 星給 2 顆的經驗）
func report_clear(ev: Dictionary) -> Dictionary:
	var SP = load("res://scripts/core/season_pass.gd")
	var d := today()
	var xp := 0
	match String(ev.get("proto", "a")):
		"daily":
			xp = SP.XP_DAILY
		"night":
			xp = SP.XP_NIGHT
		"festival":
			xp = SP.XP_FESTIVAL
		"tower":
			xp = SP.XP_TOWER
		_:
			xp = SP.star_xp(int(ev.get("prev_stars", 0)), int(ev.get("stars", 0)))
	SP.add_xp(store, d, xp)
	save_data()
	return {"xp": xp}


func vibration_on() -> bool:
	return bool(store.data["settings"].get("vibration", true))
