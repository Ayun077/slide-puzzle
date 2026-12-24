extends RefCounted
## 季節祭典（純邏輯，2026-11-23）：每個月一次、每次一週（2026-12-24 定案一年 12 個；清單要照日期排）。祭典期間有 5 張祭典關卡（從已有的圖挑），
## 每張第一次過關得 3 枚祭典章，章可以換這個祭典的限定家具（過了就拿不到，可以交易）。
## 和季節通行證接在一起：祭典關卡的通行證經驗是一般的兩倍（XP_FESTIVAL）。
## 存檔 data["festival"] = {id: "sakura-2027", cleared: [第幾張], tokens: 0}

const LEVELS := 5
const TOKENS_PER := 3
const XP_FESTIVAL := 40
const Records = preload("res://scripts/core/records.gd")

## start / end：月-日（含）
const FESTIVALS := [
	{"id": "onsen", "name": "溫泉祭", "start": "01-20", "end": "01-26", "series": ["mountain", "travel", "food"], "color": "#d9705a",
		"items": [{"id": "fest_onsen_tub", "cost": 6}, {"id": "fest_noren", "cost": 9}]},
	{"id": "lantern", "name": "花燈祭", "start": "02-20", "end": "02-26", "series": ["animal", "food", "life"], "color": "#d9403f",
		"items": [{"id": "fest_rabbit_lantern", "cost": 6}, {"id": "fest_tangyuan_cart", "cost": 9}]},
	{"id": "sakura", "name": "賞花祭", "start": "03-28", "end": "04-03", "series": ["life", "food", "forest"], "color": "#f2a7c3",
		"items": [{"id": "fest_sakura_lantern", "cost": 6}, {"id": "fest_sakura_bonsai", "cost": 9}]},
	{"id": "breeze", "name": "春風祭", "start": "04-24", "end": "04-30", "series": ["garden", "forest", "animal"], "color": "#5fa8d8",
		"items": [{"id": "fest_koi_flag", "cost": 6}, {"id": "fest_paper_pinwheel", "cost": 9}]},
	{"id": "firefly", "name": "螢火蟲祭", "start": "05-22", "end": "05-28", "series": ["forest", "night", "lake"], "color": "#6a9a3c",
		"items": [{"id": "fest_firefly_jar", "cost": 6}, {"id": "fest_bamboo_lantern", "cost": 9}]},
	{"id": "rain", "name": "雨傘祭", "start": "06-20", "end": "06-26", "series": ["lake", "garden", "life"], "color": "#6f86c8",
		"items": [{"id": "fest_paper_umbrella", "cost": 6}, {"id": "fest_stone_frog", "cost": 9}]},
	{"id": "summer", "name": "夏日祭", "start": "07-20", "end": "07-26", "series": ["sea", "lake", "pier"], "color": "#3f7fb8",
		"items": [{"id": "fest_goldfish_lantern", "cost": 6}, {"id": "fest_summer_fan", "cost": 9}]},
	{"id": "star", "name": "星空祭", "start": "08-16", "end": "08-22", "series": ["night", "mountain", "travel"], "color": "#4a5fb0",
		"items": [{"id": "fest_star_lamp", "cost": 6}, {"id": "fest_moon_chair", "cost": 9}]},
	{"id": "moon", "name": "賞月祭", "start": "09-12", "end": "09-18", "series": ["animal", "food", "night"], "color": "#d9a03a",
		"items": [{"id": "fest_moon_rabbit", "cost": 6}, {"id": "fest_bbq_grill", "cost": 9}]},
	{"id": "harvest", "name": "豐收祭", "start": "10-08", "end": "10-14", "series": ["food", "forest", "animal"], "color": "#e0953a",
		"items": [{"id": "fest_scarecrow", "cost": 6}, {"id": "fest_harvest_basket", "cost": 9}]},
	{"id": "bonfire", "name": "營火祭", "start": "11-14", "end": "11-20", "series": ["mountain", "forest", "food"], "color": "#d8602f",
		"items": [{"id": "fest_wood_drum", "cost": 6}, {"id": "fest_wood_torch", "cost": 9}]},
	{"id": "snow", "name": "雪燈祭", "start": "12-20", "end": "12-26", "series": ["mountain", "travel", "life"], "color": "#6f9fd0",
		"items": [{"id": "fest_snow_lantern", "cost": 6}, {"id": "fest_snowglobe", "cost": 9}]},
]


## 這一天有沒有祭典：回傳祭典資料（多一個 key = "sakura-2027"、end_date），沒有回傳 {}
static func current(date: String) -> Dictionary:
	var md := date.substr(5)
	for f in FESTIVALS:
		if md >= String(f["start"]) and md <= String(f["end"]):
			var out: Dictionary = f.duplicate(true)
			out["key"] = "%s-%s" % [f["id"], date.substr(0, 4)]
			out["end_date"] = "%s-%s" % [date.substr(0, 4), f["end"]]
			return out
	return {}


## 下一個祭典（祭典期間外用，2026-11-30 祭典空頁顯示倒數）：多 start_date、days（還有幾天開始）
static func next_after(date: String) -> Dictionary:
	var year := int(date.substr(0, 4))
	var t0 := Time.get_unix_time_from_datetime_string(date + "T00:00:00")
	for y in [year, year + 1]:
		for f in FESTIVALS:
			var sd := "%04d-%s" % [y, f["start"]]
			var t := Time.get_unix_time_from_datetime_string(sd + "T00:00:00")
			if t > t0:
				var out: Dictionary = f.duplicate(true)
				out["start_date"] = sd
				out["days"] = int((t - t0) / 86400)
				return out
	return {}


static func find(id: String) -> Dictionary:
	for f in FESTIVALS:
		if f["id"] == id:
			return f
	return {}


## 祭典的 5 張關卡（主線簡單難度的關卡編號），依祭典代號當種子挑，優先挑祭典系列的圖
static func levels(fest: Dictionary, pictures: Array, max_level: int) -> Array:
	var pool := []
	for i in mini(pictures.size(), max_level):
		if String(pictures[i]["series"]) in fest["series"]:
			pool.append(i + 1)
	if pool.size() < LEVELS:
		pool = range(1, max_level + 1)
	var r := RandomNumberGenerator.new()
	r.seed = hash(String(fest["key"]) + "|festival")
	var out := []
	while out.size() < LEVELS and not pool.is_empty():
		out.append(pool.pop_at(r.randi_range(0, pool.size() - 1)))
	return out


static func state(store, fest: Dictionary) -> Dictionary:
	var st: Dictionary = store.data["festival"]
	if String(st.get("id", "")) != String(fest["key"]):
		st["id"] = fest["key"]
		st["cleared"] = []
		st["tokens"] = 0
	return st


## 過了第 k 張祭典關卡：第一次給祭典章，回傳拿到幾枚。全部關卡都過了送傳說唱片「祭典之夜」（2026-11-24，已經有就不送）
static func clear(store, fest: Dictionary, k: int) -> int:
	var st := state(store, fest)
	if k in st["cleared"]:
		return 0
	st["cleared"].append(k)
	st["tokens"] = int(st["tokens"]) + TOKENS_PER
	if st["cleared"].size() >= LEVELS:
		Records.give(store, Records.FESTIVAL_RECORD)
	return TOKENS_PER


## 用祭典章換限定家具
static func redeem_item(store, fest: Dictionary, item_id: String) -> bool:
	var st := state(store, fest)
	for it in fest["items"]:
		if it["id"] == item_id:
			if store.owns(item_id) or int(st["tokens"]) < int(it["cost"]):
				return false
			st["tokens"] = int(st["tokens"]) - int(it["cost"])
			store.data["cabin"].append(item_id)
			return true
	return false
