extends Node
## 存檔（JSON）。資料與讀寫邏輯在 SaveStore（RefCounted），這裡只負責在遊戲中自動讀寫。

const SaveStore = preload("res://scripts/core/save_store.gd")
const PATH := "user://save.json"
const DAILY_ATTEMPTS := SaveStore.DAILY_ATTEMPTS
const DAILY_TRIES := SaveStore.DAILY_TRIES

var enabled := true
var store := SaveStore.new()


func _ready() -> void:
	store.load_from(PATH)


func save_data() -> void:
	if enabled:
		store.save_to(PATH)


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


## 過關後通知訪客委託與季節通行證。ev = {proto: a/p/daily/night, stars, items_used, series}
## 回傳 {visitor_done: 這次剛好完成委託, xp: 通行證經驗}
func report_clear(ev: Dictionary) -> Dictionary:
	var Visitors = load("res://scripts/core/visitors.gd")
	var SP = load("res://scripts/core/season_pass.gd")
	var d := today()
	var vdone: bool = Visitors.report(store, d, ev)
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
			xp = SP.XP_STAR * int(ev.get("stars", 0))
	if vdone:
		xp += SP.XP_VISITOR
	SP.add_xp(store, d, xp)
	save_data()
	return {"visitor_done": vdone, "xp": xp}


func vibration_on() -> bool:
	return bool(store.data["settings"].get("vibration", true))
