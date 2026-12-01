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
