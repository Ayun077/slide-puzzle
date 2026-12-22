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

## 帳篷和天幕、營火和椅子、池塘：小東西不長在這裡（2026-12-22，原本會從帳篷底下冒出來）
const KEEP := [Rect2(0.36, 0.0, 0.59, 0.77), Rect2(0.385, 0.76, 0.33, 0.17), Rect2(0.68, 0.77, 0.3, 0.17)]
## 空地上同時看得到幾樣小的、幾棵大的（門口小路那 12 樣另外算）；過更多關，新的換掉舊的
const SHOW_SMALL := 8
const SHOW_BIG := 4

static var _spots: Array = []


## 要畫出來的：門口小路、最近長的幾樣，加上今天熟了可以採的
static func shown(items: Array, ripe_levels: Array) -> Array:
	var keep := {}
	var lv := []
	for it: Dictionary in items:
		lv.append(int(it["level"]))
	lv.sort()
	lv.reverse()
	var small := 0
	var big := 0
	for n: int in lv:
		if path_slot(n) >= 0 or n in ripe_levels:
			keep[n] = true
		elif is_big(n):
			big += 1
			keep[n] = big <= SHOW_BIG
		else:
			small += 1
			keep[n] = small <= SHOW_SMALL
	return items.filter(func(it: Dictionary) -> bool: return keep[int(it["level"])])


static func is_big(level: int) -> bool:
	return level % 10 == 0


## 第幾關長什麼
## 剛開始的關卡排在小木屋門口和小路兩旁（2026-12-01 開發者：「集中長在門口和小路兩旁，排得整齊一點」）：
## 前 PATH_SLOTS 個「不是頭目關」的關卡各佔一格：第 0～5 格沿著小木屋前面排一排（門的左右各 3 格），
## 第 6～11 格沿著小路兩旁左右成對往下排 3 排。頭目關的大樹照樣長在空地。
const PATH_SLOTS := 12


## 第幾關排在門口／小路的第幾格；不是的回傳 -1
static func path_slot(level: int) -> int:
	if level < 1 or is_big(level):
		return -1
	var idx := level - 1 - (level - 1) / 10  # 跳過前面的頭目關
	return idx if idx < PATH_SLOTS else -1


static func kind_of(level: int) -> String:
	var t: int = Themes.of_level(level) % SMALL.size()
	if is_big(level):
		return BIG[t]
	var ps := path_slot(level)
	if ps >= 0:
		# 門口：柴火堆和嫩芽；小路兩旁每一排左右同一種，蒲公英和嫩芽輪流
		# 左右對稱：門口兩邊柴火堆，再來嫩芽、蒲公英；小路兩旁蒲公英、嫩芽、蒲公英
		return ["woodpile", "woodpile", "sprout", "sprout", "dandelion", "dandelion",
			"dandelion", "dandelion", "sprout", "sprout", "dandelion", "dandelion"][ps]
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
		for _k in 60:
			# 頭目關的大樹站在後排籬笆邊（會被帳篷擋住下半，像在遠處），小的長在空草地
			var p := Vector2(r.randf_range(0.03, 0.97), r.randf_range(Y_MIN, Y_MIN + 0.02 if is_big(n) else Y_MAX))
			if not is_big(n) and KEEP.any(func(k: Rect2) -> bool: return k.has_point(p)):
				continue
			if p.x < HOUSE_X and p.y < HOUSE_Y:
				continue
			if _on_path(p):
				continue
			var d := 9.0
			# 只跟最近的 10 個比（畫面上同時只看得到這麼多）
			for i in range(maxi(0, _spots.size() - 10), _spots.size()):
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
## 小路大約的範圍（畫面寬高比例；跟 pixel_outdoor.gd 的 _house 一樣：門在左邊約 0.24，往下左邊斜 0.35、右邊斜 0.9）
static func _on_path(p: Vector2) -> bool:
	if p.y < 0.6:
		return false
	var dy := (p.y - 0.62) * 95.0
	var l := 0.24 - (4.0 + dy * 0.35) / 165.0
	var r := 0.24 + (4.0 + dy * 0.9) / 165.0
	return p.x > l - 0.04 and p.x < r + 0.04


## 門口／小路那一格的腳底位置（畫面像素格子 gw × gh，跟 pixel_outdoor.gd 的 _house 對齊）
static func path_foot(slot: int, gw: int, gh: int) -> Vector2i:
	var x0 := maxi(3, int(gw * 0.03)) + 2
	var base := int(gh * 0.62)
	var door_x := x0 + 28
	var center := door_x + 4
	if slot < 6:  # 小木屋前面一排（踩在雪地／草地上，不貼著牆）：偶數格在小路左邊、奇數格在右邊，越後面離小路越遠
		var k := slot / 2
		var dy0 := 6
		if slot % 2 == 0:
			return Vector2i(int(center - 4 - dy0 * 0.35) - 4 - k * 8, base + dy0)
		return Vector2i(int(center + 4 + dy0 * 0.9) + 4 + k * 8, base + dy0)
	var j := slot - 6
	var row := j / 2
	var gap := clampi((gh - 3 - (base + 15)) / 2, 7, 10)
	var y := mini(base + 15 + row * gap, gh - 2)
	var dy := float(y - base)
	if j % 2 == 0:
		return Vector2i(int(center - 4 - dy * 0.35) - 5, y)
	return Vector2i(int(center + 4 + dy * 0.9) + 5, y)


static func list(cleared: Array) -> Array:
	var out := []
	for lv in cleared:
		var n := int(lv)
		if n < 1:
			continue
		var ps := path_slot(n)
		var pos := spot(n)
		if ps >= 0:  # 排序用的大約位置（實際位置畫的時候依畫面大小算）
			var f := path_foot(ps, 165, 95)
			pos = Vector2(f.x / 165.0, f.y / 95.0)
		out.append({"level": n, "kind": kind_of(n), "pos": pos, "slot": ps})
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
