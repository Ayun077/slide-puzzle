extends RefCounted
## 釣魚（純邏輯）：在小池塘釣魚，每天 5 次。釣到什麼由「日期＋第幾竿」當種子決定（可重現）。
## 玩家要在浮標下沉時拉竿、再在時機條停在綠色區域時收線；失敗也算用掉一次。
## 稀有家具只能釣到（瓶中信、古董船錨、金魚擺飾），全部釣到後改成金幣。

const PER_DAY := 5

## zone：時機條綠色區域的寬度（2026-11-23 開發者要求：越稀有越窄）；speed：指針速度
const CATCH := [
	{"id": "minnow", "name": "小魚", "gold": 20, "w": 40, "zone": 0.26, "speed": 0.85},
	{"id": "boot", "name": "舊長靴", "gold": 5, "w": 12, "zone": 0.24, "speed": 0.85},
	{"id": "trout", "name": "鱒魚", "gold": 40, "w": 24, "zone": 0.19, "speed": 1.0},
	{"id": "carp", "name": "大鯉魚", "gold": 70, "w": 12, "zone": 0.14, "speed": 1.1},
	{"id": "goldfish", "name": "金魚", "gold": 150, "w": 4, "zone": 0.09, "speed": 1.25},
	{"id": "rare", "name": "稀有家具", "gold": 0, "w": 8, "zone": 0.07, "speed": 1.3},
]
const RARE := ["bottle", "anchor", "fish_trophy"]
const RARE_DUP_GOLD := 200


static func state(store, date: String) -> Dictionary:
	var f: Dictionary = store.data["fishing"]
	if String(f.get("date", "")) != date:
		f["date"] = date
		f["count"] = 0
	return f


static func left(store, date: String) -> int:
	return PER_DAY - int(state(store, date)["count"])


static func rng(date: String, n: int) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash("%s|fish|%d" % [date, n])
	return r


## 第 n 竿會上鉤的是什麼（日期＋竿數當種子，拋竿前就決定）
static func pick(date: String, n: int) -> Dictionary:
	var r := rng(date, n)
	var total := 0
	for c in CATCH:
		total += int(c["w"])
	var roll := r.randi_range(0, total - 1)
	for c in CATCH:
		roll -= int(c["w"])
		if roll < 0:
			return c
	return CATCH[0]


## 這一竿的參數：等多久咬鉤、綠色區域在哪、多寬、指針速度（越稀有越窄越快）
static func cast_params(date: String, n: int) -> Dictionary:
	var r := rng(date, n * 7 + 3)
	var c := pick(date, n)
	var width := float(c["zone"])
	return {"wait": r.randf_range(1.2, 3.2), "zone": r.randf_range(0.05, 0.95 - width), "width": width, "speed": float(c["speed"]) * r.randf_range(0.95, 1.05), "big": int(c["w"]) <= 12 and c["id"] != "boot"}


## 拋一竿：用掉一次；success = 玩家有沒有收線成功。回傳 {id, name, gold, item}；沒次數回傳 {}
static func cast(store, date: String, success: bool) -> Dictionary:
	var f := state(store, date)
	var n := int(f["count"])
	if n >= PER_DAY:
		return {}
	f["count"] = n + 1
	if not success:
		return {"id": "miss", "name": "", "gold": 0, "item": ""}
	var c := pick(date, n)
	var r := rng(date, n * 13 + 5)
	var out := {"id": c["id"], "name": c["name"], "gold": int(c["gold"]), "item": ""}
	if c["id"] == "rare":
		var missing := []
		for id in RARE:
			if not store.owns(id):
				missing.append(id)
		if missing.is_empty():
			out["gold"] = RARE_DUP_GOLD
			out["id"] = "goldfish"
		else:
			out["item"] = missing[r.randi_range(0, missing.size() - 1)]
			store.data["cabin"].append(out["item"])
	f["caught"][out["id"]] = int(f["caught"].get(out["id"], 0)) + 1
	if int(out["gold"]) > 0:
		store.add_gold(int(out["gold"]))
	return out
