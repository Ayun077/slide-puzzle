extends RefCounted
## 營火夜晚關卡（純邏輯）：晚上 18:00～隔天 06:00 開放。每晚從已過關的主線關卡挑一張（日期當種子），
## 用「夜晚模式」重玩：盤面變暗，只看得到營火和提燈照亮的範圍。每晚第一次完成有獎勵。

const COINS := 60
const START_HOUR := 18
const END_HOUR := 6
const LIGHT := 2.3   # 提燈照亮半徑（格）
const FIRE := 2.6    # 營火（盤面最下方中間）照亮半徑（格）


static func is_night(hour: int) -> bool:
	return hour >= START_HOUR or hour < END_HOUR


## 這一晚的代號：凌晨算前一天晚上
static func night_key(date: String, hour: int) -> String:
	if hour < END_HOUR:
		return load("res://scripts/core/dates.gd").add_days(date, -1)
	return date


static func pick_level(key: String, cleared: Array) -> int:
	if cleared.is_empty():
		return 0
	var c := cleared.duplicate()
	c.sort()
	var r := RandomNumberGenerator.new()
	r.seed = hash(key + "|night")
	return int(c[r.randi_range(0, c.size() - 1)])


static func done(store, key: String) -> bool:
	return String(store.data["night"].get("done", "")) == key


## 完成這一晚：第一次回傳 true（給獎勵）
static func finish(store, key: String) -> bool:
	if done(store, key):
		return false
	store.data["night"]["done"] = key
	store.add_gold(COINS)
	return true
