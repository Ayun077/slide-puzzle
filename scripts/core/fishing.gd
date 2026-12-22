extends RefCounted
## 釣魚（純邏輯）：在小池塘釣魚，每天 5 次。釣到什麼由「日期＋第幾竿」當種子決定（可重現）。
## 玩家要在浮標下沉時拉竿、再在時機條停在綠色區域時收線；失敗也算用掉一次。
## 稀有家具只能釣到（瓶中信、古董船錨、金魚擺飾），全部釣到後改成金幣。

const PER_DAY := 5
const Records = preload("res://scripts/core/records.gd")
const Garden = preload("res://scripts/core/garden.gd")

## zone：時機條綠色區域的寬度（2026-11-23 開發者要求：越稀有越窄）；speed：指針速度
## junk = 黃金魚餌不會釣到的雜物（2026-11-25 開發者：「釣魚種類太少」→ 加鯽魚、溪蝦、空罐子、毛蟹、鯰魚、錦鯉＋四季限定魚）
const CATCH := [
	{"id": "minnow", "name": "小魚", "gold": 20, "w": 34, "zone": 0.26, "speed": 0.85, "junk": true},
	{"id": "crucian", "name": "鯽魚", "gold": 25, "w": 26, "zone": 0.24, "speed": 0.9},
	{"id": "shrimp", "name": "溪蝦", "gold": 30, "w": 18, "zone": 0.22, "speed": 0.95},
	{"id": "boot", "name": "舊長靴", "gold": 5, "w": 10, "zone": 0.24, "speed": 0.85, "junk": true},
	{"id": "can", "name": "空罐子", "gold": 3, "w": 8, "zone": 0.24, "speed": 0.85, "junk": true},
	{"id": "trout", "name": "鱒魚", "gold": 40, "w": 22, "zone": 0.19, "speed": 1.0},
	{"id": "crab", "name": "毛蟹", "gold": 50, "w": 12, "zone": 0.17, "speed": 1.05},
	{"id": "catfish", "name": "鯰魚", "gold": 60, "w": 12, "zone": 0.15, "speed": 1.05},
	{"id": "carp", "name": "大鯉魚", "gold": 70, "w": 12, "zone": 0.14, "speed": 1.1},
	{"id": "goldfish", "name": "金魚", "gold": 150, "w": 4, "zone": 0.09, "speed": 1.25},
	{"id": "koi", "name": "錦鯉", "gold": 180, "w": 3, "zone": 0.08, "speed": 1.3},
	{"id": "rare", "name": "稀有家具", "gold": 0, "w": 8, "zone": 0.07, "speed": 1.3},
]
## 四季限定（依日期的季節出現，同一季每天都釣得到）
const SEASONAL := {
	"spring": {"id": "sakura_trout", "name": "櫻鱒", "gold": 100, "w": 10, "zone": 0.13, "speed": 1.1, "season": "spring"},
	"summer": {"id": "ayu", "name": "香魚", "gold": 100, "w": 10, "zone": 0.13, "speed": 1.1, "season": "summer"},
	"autumn": {"id": "bass", "name": "鱸魚", "gold": 100, "w": 10, "zone": 0.13, "speed": 1.1, "season": "autumn"},
	"winter": {"id": "smelt", "name": "公魚", "gold": 100, "w": 10, "zone": 0.13, "speed": 1.1, "season": "winter"},
}
## 地點（2026-12-22 開發者同意「地點和魚影」）：池塘原本的魚都還在；船屋、湖邊各多兩種只有那裡有的
const SPOT_FISH := {
	"boat": [
		{"id": "icefish", "name": "銀魚", "gold": 45, "w": 20, "zone": 0.18, "speed": 1.0},
		{"id": "pike", "name": "狗魚", "gold": 110, "w": 10, "zone": 0.12, "speed": 1.2},
	],
	"lake": [
		{"id": "sunfish", "name": "太陽魚", "gold": 45, "w": 20, "zone": 0.18, "speed": 1.0},
		{"id": "rainbow", "name": "虹鱒", "gold": 110, "w": 10, "zone": 0.12, "speed": 1.2},
	],
}
const SPOTS := ["pond", "boat", "lake"]

## 魚影（拋竿前看得到，選一個拋）：大小看魚；不會動的影子是雜物或寶物
const SHADOWS := 3
const SMALL := ["minnow", "shrimp", "smelt", "icefish", "goldfish"]
const LARGE := ["catfish", "carp", "koi", "salmon", "sakura_trout", "bass", "pike", "rainbow"]
const STILL := ["boot", "can", "rare"]

## 魚餌（2026-11-23）：森林探險過關有機率掉落，放在背包。每天免費 5 次用完後也能用魚餌多釣一竿；
## 越稀有的魚餌，越容易釣到稀有的東西（rare_mul 乘在大鯉魚、金魚、鮭魚、稀有家具的機率上；no_junk = 不會釣到小魚、舊長靴）
const BAITS := {
	"bait_common": {"name": "蚯蚓魚餌", "rare_mul": 1.0, "no_junk": false},
	"bait_rare": {"name": "高級魚餌", "rare_mul": 2.5, "no_junk": false},
	"bait_gold": {"name": "黃金魚餌", "rare_mul": 5.0, "no_junk": true},
}
const RARE_IDS := ["carp", "goldfish", "salmon", "rare", "koi", "sakura_trout", "ayu", "bass", "smelt", "pike", "rainbow"]

## 兌換碼 Sake 解鎖：池塘多了鮭魚
const SALMON := {"id": "salmon", "name": "鮭魚", "gold": 100, "w": 10, "zone": 0.12, "speed": 1.15}
const RARE := ["bottle", "anchor", "fish_trophy"]
const RARE_DUP_GOLD := 200


static func state(store, date: String) -> Dictionary:
	var f: Dictionary = store.data["fishing"]
	if String(f.get("date", "")) != date:
		f["date"] = date
		f["count"] = 0
		f["bait_used"] = 0
	return f


static func left(store, date: String) -> int:
	var DB = load("res://scripts/core/daily_bonus.gd")
	var per: int = PER_DAY + (int(DB.LUCK_FISH) if DB.lucky(store, date) else 0)  # 完成每日挑戰：今日好運多 2 竿（2026-11-25）
	var AR = load("res://scripts/core/ad_rules.gd")
	if AR.bonus_used(store, date, "fish"):
		per += int(AR.FISH_BONUS)  # 看廣告多釣 3 竿（2026-11-26）
	return per - int(state(store, date)["count"])


## 可以看廣告多釣幾竿嗎：次數用完、今天還沒看過（畫面另外看 Release.ADS）
static func can_ad_bonus(store, date: String) -> bool:
	return left(store, date) <= 0 and not load("res://scripts/core/ad_rules.gd").bonus_used(store, date, "fish")


static func rng(date: String, n: int) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash("%s|fish|%d" % [date, n])
	return r


## 圖鑑用：所有釣得到的東西（不含「稀有家具」這個抽獎格）
static func catalog() -> Array:
	var out := []
	for c in CATCH:
		if String(c["id"]) != "rare":
			out.append(c)
	for s in ["spring", "summer", "autumn", "winter"]:
		out.append(SEASONAL[s])
	for s in SPOT_FISH:
		out.append_array(SPOT_FISH[s])
	out.append(SALMON)
	return out


static func find(id: String) -> Dictionary:
	for c in catalog():
		if String(c["id"]) == id:
			return c
	return {}


## 這一天的季節限定魚（date 不是日期時沒有）
static func seasonal_for(date: String) -> Dictionary:
	var m := int(date.substr(5, 2)) if date.length() >= 7 and date[4] == "-" else 0
	if m < 1 or m > 12:
		return {}
	return SEASONAL[load("res://scripts/core/seasons.gd").season_of(date)]


## 第 n 竿會上鉤的是什麼（日期＋竿數當種子，拋竿前就決定）
static func pick(date: String, n: int, salmon: bool = false, bait: String = "", spot: String = "pond") -> Dictionary:
	return _draw(rng(_key(date, spot), n), _pool(date, salmon, spot), bait)


## 池塘用原本的種子，其他地點另外抽
static func _key(date: String, spot: String) -> String:
	return date if spot == "pond" else "%s@%s" % [date, spot]


static func _pool(date: String, salmon: bool, spot: String) -> Array:
	var pool := CATCH.duplicate()
	var sea := seasonal_for(date)
	if not sea.is_empty():
		pool.insert(pool.size() - 1, sea)
	if salmon:
		pool.append(SALMON)
	pool.append_array(SPOT_FISH.get(spot, []))
	return pool


static func _draw(r: RandomNumberGenerator, pool: Array, bait: String) -> Dictionary:
	var b: Dictionary = BAITS.get(bait, {})
	var weights := []
	var total := 0
	for c in pool:
		var w := int(c["w"])
		if not b.is_empty():
			if bool(b["no_junk"]) and bool(c.get("junk", false)):
				w = 0
			elif c["id"] in RARE_IDS:
				w = int(round(w * float(b["rare_mul"])))
		weights.append(w)
		total += w
	var roll := r.randi_range(0, total - 1)
	for k in pool.size():
		roll -= int(weights[k])
		if roll < 0:
			return pool[k]
	return pool[0]


## 這一竿看得到的三個魚影。一個照原本的機率抽（稀有的機率不變），另外兩個是普通的，三個不重複
static func shadows(date: String, n: int, salmon: bool = false, bait: String = "", spot: String = "pond") -> Array:
	var out := [pick(date, n, salmon, bait, spot)]
	var lured := lure_fish(bait, spot)
	if not lured.is_empty() and lured["id"] != out[0]["id"]:
		out.append(lured)
	var r := rng(_key(date, spot) + "|shadow", n)
	while out.size() < SHADOWS:
		var rest := _pool(date, salmon, spot).filter(func(c: Dictionary) -> bool: return not c["id"] in RARE_IDS and not c in out)
		out.append(_draw(r, rest, bait))
	out.push_back(out.pop_at(0))
	var at := r.randi_range(0, SHADOWS - 1)
	var keep: Dictionary = out[at]
	out[at] = out[SHADOWS - 1]
	out[SHADOWS - 1] = keep
	return out


## 作物當魚餌（2026-12-22 開發者同意）：三個魚影裡一定有一條是牠引來的魚。
## 用掉一個作物＋今天的一次免費竿數（不另外送竿數，免得過關就能一直刷金幣）。四季限定魚不是當季也引得來。
static func is_lure(bait: String) -> bool:
	return Garden.is_crop(bait)


## 這個作物在這裡引得來哪種魚；那種魚不住這裡回傳 {}
static func lure_fish(bait: String, spot: String) -> Dictionary:
	if not is_lure(bait):
		return {}
	var id := String(Garden.find(bait).get("fish", ""))
	for s in SPOT_FISH:
		if s != spot and SPOT_FISH[s].any(func(c: Dictionary) -> bool: return c["id"] == id):
			return {}
	return find(id)


## 背包裡、這裡用得上的作物
static func lures(store, spot: String) -> Array:
	return Garden.CROPS.map(func(c: Dictionary) -> String: return String(c["id"])).filter(
		func(id: String) -> bool: return bait_count(store, id) > 0 and not lure_fish(id, spot).is_empty())


## 影子的大小：0 小、1 中、2 大
static func shadow_size(id: String) -> int:
	if id in SMALL:
		return 0
	return 2 if id in LARGE or id == "rare" else 1


## slot = 選了第幾個魚影（-1 = 沒有魚影，照原本的抽法）
static func hooked(date: String, n: int, salmon: bool, bait: String, spot: String, slot: int) -> Dictionary:
	if slot < 0:
		if not lure_fish(bait, spot).is_empty():
			return lure_fish(bait, spot)
		return pick(date, n, salmon, bait, spot)
	return shadows(date, n, salmon, bait, spot)[clampi(slot, 0, SHADOWS - 1)]


static func _use(store, id: String) -> void:
	store.data["bag"][id] = bait_count(store, id) - 1
	if int(store.data["bag"][id]) <= 0:
		store.data["bag"].erase(id)


static func bait_count(store, bait: String) -> int:
	return int(store.data["bag"].get(bait, 0))


## 用魚餌釣的那一竿用另一組種子（免費 5 次之外）
static func bait_index(store, date: String) -> int:
	return 100 + int(state(store, date).get("bait_used", 0))


static func has_salmon(store) -> bool:
	return "unl_salmon" in store.data["shop"].get("unlocks", [])


## 這一竿的參數：等多久咬鉤、綠色區域在哪、多寬、指針速度（越稀有越窄越快）
static func cast_params(date: String, n: int, salmon: bool = false, bait: String = "", spot: String = "pond", slot: int = -1) -> Dictionary:
	var r := rng(date, n * 7 + 3)
	var c := hooked(date, n, salmon, bait, spot, slot)
	var width := float(c["zone"])
	return {"wait": r.randf_range(1.2, 3.2), "zone": r.randf_range(0.05, 0.95 - width), "width": width, "speed": float(c["speed"]) * r.randf_range(0.95, 1.05), "big": int(c["w"]) <= 12 and c["id"] != "boot"}


## 拋一竿：用掉一次；success = 玩家有沒有收線成功。回傳 {id, name, gold, item}（釣到唱片時多一個 record）；沒次數回傳 {}
## bait = "" 用今天的免費次數；給魚餌 id 就消耗一個魚餌
static func cast(store, date: String, success: bool, bait: String = "", spot: String = "pond", slot: int = -1) -> Dictionary:
	var f := state(store, date)
	var n := int(f["count"])
	if is_lure(bait):
		if bait_count(store, bait) <= 0 or left(store, date) <= 0 or lure_fish(bait, spot).is_empty():
			return {}
		_use(store, bait)
		f["count"] = n + 1
	elif bait != "":
		if not BAITS.has(bait) or bait_count(store, bait) <= 0:
			return {}
		n = bait_index(store, date)
		f["bait_used"] = int(f.get("bait_used", 0)) + 1
		_use(store, bait)
	else:
		if left(store, date) <= 0:  # 今日好運、看廣告多的竿數也算（2026-12-22 修：原本第 6 竿起什麼都釣不到、次數也不扣）
			return {}
		f["count"] = n + 1
	if not success:
		return {"id": "miss", "name": "", "gold": 0, "item": ""}
	var c := hooked(date, n, has_salmon(store), bait, spot, slot)
	var r := rng(date, n * 13 + 5)
	var out := {"id": c["id"], "name": c["name"], "gold": int(c["gold"]), "item": ""}
	if c["id"] == "rare":
		var missing := []
		for id in RARE:
			if not store.owns(id):
				missing.append(id)
		var recs: Array = Records.fish_pool(store)  # 只能釣到的唱片（2026-11-24）也在稀有獎勵裡
		missing.append_array(recs)
		if missing.is_empty():
			out["gold"] = RARE_DUP_GOLD
			out["id"] = "goldfish"
		else:
			var got := String(missing[r.randi_range(0, missing.size() - 1)])
			if got in recs:
				Records.give(store, got)
				out["record"] = got
			else:
				out["item"] = got
				store.data["cabin"].append(got)
	f["caught"][out["id"]] = int(f["caught"].get(out["id"], 0)) + 1
	# 金魚、鮭魚做成標本放進背包（可交易）
	if out["id"] in ["goldfish", "salmon"] and String(out.get("item", "")) == "":
		var sid := "specimen_" + String(out["id"])
		store.data["bag"][sid] = int(store.data["bag"].get(sid, 0)) + 1
		out["specimen"] = sid
	# 2026-11-25：鯽魚、溪蝦、鱒魚……放進背包當食材（營火料理、訪客委託要的東西），金幣照拿
	if load("res://scripts/core/cooking.gd").add_fish(store, String(out["id"])):
		out["food"] = true
	if int(out["gold"]) > 0:
		store.add_gold(int(out["gold"]))
	return out
