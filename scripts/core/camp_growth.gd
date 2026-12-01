extends RefCounted
## 營地長出東西（2026-12-01 開發者：過關讓營地長出東西）
## 主線每過一關，屋外營地的草地上就長出一樣小東西；長什麼看那一關屬於哪個主題，
## 每 10 關的頭目關長比較大的一棵。位置只跟關卡編號有關（帶種子的亂數），所以每次打開都長在同一個地方。

const Themes = preload("res://scripts/core/themes.gd")

## 每個主題會長的小東西（依 Themes.LIST 的順序；之後加主題就往後加一組）
const SMALL := [
	["sprout", "stump", "dandelion", "woodpile"],       # 木工小鎮
	["daisy", "mushroom", "tulip", "clover"],           # 森林花園
	["shell", "pebbles", "reed", "starfish"],           # 海港假期
	["fern", "rock", "bluebell", "pinelet"],            # 湖光山色
	["glowshroom", "starflower", "crystal", "moonflower"],  # 星空城堡
]
## 頭目關（每 10 關）長的大東西
const BIG := ["birch", "rosebush", "driftwood", "spruce", "crystal_big"]

const NAMES := {
	"sprout": "小嫩芽", "stump": "小樹墩", "dandelion": "蒲公英", "woodpile": "柴火堆",
	"daisy": "小雛菊", "mushroom": "紅蘑菇", "tulip": "鬱金香", "clover": "幸運草",
	"shell": "貝殼", "pebbles": "鵝卵石", "reed": "蘆葦", "starfish": "海星",
	"fern": "蕨類", "rock": "苔石", "bluebell": "風鈴草", "pinelet": "小松苗",
	"glowshroom": "發光菇", "starflower": "星星花", "crystal": "小水晶", "moonflower": "月光花",
	"birch": "白樺樹", "rosebush": "玫瑰叢", "driftwood": "漂流木", "spruce": "雲杉", "crystal_big": "大水晶",
}

## 長東西的範圍（畫面寬高比例）：地平線 0.52 以下的草地，避開左上角的小木屋
const Y_MIN := 0.57
const Y_MAX := 0.97
const HOUSE_X := 0.42
const HOUSE_Y := 0.70

static var _spots: Array = []


static func is_big(level: int) -> bool:
	return level % 10 == 0


## 第幾關長什麼
static func kind_of(level: int) -> String:
	var t: int = Themes.of_level(level) % SMALL.size()
	if is_big(level):
		return BIG[t]
	var r := RandomNumberGenerator.new()
	r.seed = level * 7919 + 101
	var set_: Array = SMALL[t]
	return set_[r.randi_range(0, set_.size() - 1)]


static func name_of(kind: String) -> String:
	return String(NAMES.get(kind, kind))


## 第幾關長在哪裡（畫面寬高比例）。依關卡順序，每次從幾個候選裡挑離前面最遠的，才不會擠成一團
static func spot(level: int) -> Vector2:
	if level < 1:
		return Vector2(0.5, 0.8)
	while _spots.size() < level:
		var n := _spots.size() + 1
		var r := RandomNumberGenerator.new()
		r.seed = n * 104729 + 7
		var best := Vector2.ZERO
		var best_d := -1.0
		for _k in 10:
			var p := Vector2(r.randf_range(0.03, 0.97), r.randf_range(Y_MIN, Y_MAX))
			if p.x < HOUSE_X and p.y < HOUSE_Y:
				continue
			var d := 9.0
			# 只跟最近的 30 個比，後面的關卡才能慢慢填滿空隙
			for i in range(maxi(0, _spots.size() - 30), _spots.size()):
				var q: Vector2 = _spots[i]
				d = minf(d, Vector2((p.x - q.x) * 1.6, p.y - q.y).length())
			if d > best_d:
				best_d = d
				best = p
		if best_d < 0.0:
			best = Vector2(0.5 + 0.4 * r.randf(), r.randf_range(HOUSE_Y, Y_MAX))
		_spots.append(best)
	return _spots[level - 1]


## 已過關的主線關卡 → 要畫的東西 [{level, kind, pos}]，照 y 由上往下排（前面的被後面的蓋住）
static func list(cleared: Array) -> Array:
	var out := []
	for lv in cleared:
		var n := int(lv)
		if n < 1:
			continue
		out.append({"level": n, "kind": kind_of(n), "pos": spot(n)})
	out.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return (a["pos"] as Vector2).y < (b["pos"] as Vector2).y)
	return out


## 還沒在營地看過的（過關後第一次打開屋外時閃一下）
static func unseen(cleared: Array, seen: Array) -> Array:
	var out := []
	for lv in cleared:
		if not (lv in seen):
			out.append(int(lv))
	return out


# ---------------- 採收（2026-12-01 開發者：讓長出來的東西可以採收） ----------------
## 每天有幾樣長出來的東西「熟了」，在營地點一下收進背包：當料理食材、交給訪客。
## 熟的是哪幾樣用日期當種子（同一天固定）；過的關越多，一天熟的越多（最多 MAX_RIPE）。
## 存檔 data["harvest"] = {date, taken: [關卡編號]}；換日重來。

const MAX_RIPE := 4
## 採到什麼：背包素材（scripts/core/market.gd 的 ITEMS）；"gold" = 金幣
const YIELD := {
	"sprout": "pinecone", "pinelet": "pinecone", "spruce": "pinecone", "birch": "pinecone", "fern": "pinecone",
	"daisy": "wild_berry", "tulip": "wild_berry", "dandelion": "wild_berry", "clover": "wild_berry", "rosebush": "wild_berry",
	"mushroom": "wild_mushroom", "glowshroom": "wild_mushroom",
	"stump": "resin", "woodpile": "resin", "driftwood": "resin",
	"reed": "feather", "bluebell": "feather",
	"starflower": "honey", "moonflower": "honey",
	"shell": "gold", "pebbles": "gold", "starfish": "gold", "rock": "gold", "crystal": "gold", "crystal_big": "gold",
}
const GOLD_SMALL := 10
const GOLD_BIG := 30


## 這一關長的東西採到什麼：{id, n}（id = "gold" 時 n 是金幣）
static func yield_of(level: int) -> Dictionary:
	var kind := kind_of(level)
	var id := String(YIELD.get(kind, "gold"))
	if id == "gold":
		return {"id": "gold", "n": GOLD_BIG if is_big(level) else GOLD_SMALL}
	return {"id": id, "n": 2 if is_big(level) else 1}


static func ripe_count(cleared_n: int) -> int:
	return clampi(1 + cleared_n / 20, 1, MAX_RIPE) if cleared_n > 0 else 0


## 今天熟的關卡編號（還沒採的）
static func ripe(store, date: String) -> Array:
	var cleared: Array = (store.data["cleared"]["a"] as Array).duplicate()
	cleared.sort()
	var pool := []
	for lv in cleared:
		pool.append(int(lv))
	var r := RandomNumberGenerator.new()
	r.seed = hash(date + "|harvest")
	var picked := []
	for _k in ripe_count(pool.size()):
		if pool.is_empty():
			break
		picked.append(pool.pop_at(r.randi_range(0, pool.size() - 1)))
	var h := _state(store, date)
	var out := []
	for lv in picked:
		if not (lv in h["taken"]):
			out.append(lv)
	return out


static func _state(store, date: String) -> Dictionary:
	if not store.data.get("harvest") is Dictionary:
		store.data["harvest"] = {"date": "", "taken": []}
	var h: Dictionary = store.data["harvest"]
	if String(h.get("date", "")) != date:
		h["date"] = date
		h["taken"] = []
	return h


## 採收一樣：成功回傳 {id, n}，不是今天熟的回傳 {}
static func harvest(store, level: int, date: String) -> Dictionary:
	if not (level in ripe(store, date)):
		return {}
	var y := yield_of(level)
	if String(y["id"]) == "gold":
		store.data["gold"] = int(store.data["gold"]) + int(y["n"])
	else:
		store.data["bag"][y["id"]] = int(store.data["bag"].get(y["id"], 0)) + int(y["n"])
	(_state(store, date)["taken"] as Array).append(level)
	return y


## 營地採得到的素材（訪客委託會跟著要這些）
static func harvestable_mats(cleared: Array) -> Array:
	var out := []
	for lv in cleared:
		var id := String(yield_of(int(lv))["id"])
		if id != "gold" and not (id in out):
			out.append(id)
	return out


# ---------------- 營地地標（2026-12-01 開發者：營地的階段目標） ----------------
## 一個主題區（20 關）全部過關，營地遠方就蓋起那一區的地標，呼應「拆完一區往下一個營地出發」。

const LANDMARKS := [
	{"id": "lm_workbench", "name": "木工作業台", "x": 0.45},
	{"id": "lm_flower_arch", "name": "花園拱門", "x": 0.66},
	{"id": "lm_lighthouse", "name": "小燈塔", "x": 0.95},
	{"id": "lm_hot_spring", "name": "山中溫泉", "x": 0.78},
	{"id": "lm_star_tower", "name": "星空瞭望台", "x": 0.55},
]


static func theme_done(cleared: Array, t: int) -> bool:
	for lv in range(Themes.first_level(t), Themes.last_level(t) + 1):
		if not (lv in cleared):
			return false
	return true


## 已經蓋好的地標（主題編號）
static func landmarks(cleared: Array) -> Array:
	var out := []
	for t in mini(LANDMARKS.size(), Themes.count()):
		if theme_done(cleared, t):
			out.append(t)
	return out


## 下一個還沒蓋的地標：{t, name, theme, have, total}；全部蓋好回傳 {}
static func next_landmark(cleared: Array) -> Dictionary:
	for t in mini(LANDMARKS.size(), Themes.count()):
		if theme_done(cleared, t):
			continue
		var have := 0
		for lv in range(Themes.first_level(t), Themes.last_level(t) + 1):
			if lv in cleared:
				have += 1
		return {"t": t, "name": LANDMARKS[t]["name"], "theme": Themes.info(t)["name"], "have": have, "total": Themes.SIZE}
	return {}


## 這次過關剛好蓋好哪個地標（過關前的清單＋這一關）；沒有回傳 -1
static func landmark_from_clear(cleared_before: Array, level: int) -> int:
	if level in cleared_before:
		return -1
	var t: int = Themes.of_level(level)
	if t >= LANDMARKS.size() or t >= Themes.count():
		return -1
	var after := cleared_before.duplicate()
	after.append(level)
	return t if theme_done(after, t) else -1
