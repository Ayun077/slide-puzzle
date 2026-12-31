extends "res://scripts/ui/map_scene.gd"
## 關卡背景（2026-12-29 開發者從三款裡選了「遠景」）：上面是天空和遠處的風景，地平線在盤面上緣，下面是乾淨的地面。
## 主線跟著關卡的地景換（十種），祭典用那個祭典的天色。盤面下面和兩側不要放東西，會跟方塊搶眼睛。

static var _tex := {}

const DUSK := {"night": ["#2b2a5c", "#5f5c9e"], "castle": ["#5d549c", "#d3a9cf"], "mountain": ["#9fcfee", "#eef6fb"]}
const DAY_LOOKS := ["town", "forest", "garden", "sea", "pier", "lake", "mountain"]  # 每日挑戰：一天換一種


## 這一局用哪種地景。g = game_a.gd；祭典回傳 "fest:<祭典>"
static func look_of(g: Node) -> String:
	const S = preload("res://scripts/core/session.gd")
	if g.is_night:
		return "night"
	if g.is_fest:
		for id: String in FEST:
			if id in String(S.festival["key"]):
				return "fest:" + id
		return "garden"
	if g.is_tower:
		return "mountain" if int(S.tower.get("floor", 1)) >= 11 else "forest"  # 跟音樂同一個分界
	if g.is_daily:
		return DAY_LOOKS[absi(hash(String(S.daily.get("date", "")))) % DAY_LOOKS.size()]
	if g.is_endless:
		return "forest"
	if g.is_custom or not g.proto in ["a", "h", "x"]:
		return "workshop"
	return look_no(int(g.level_no))


## 主線第 n 關在哪一區
static func look_no(n: int) -> String:
	var ch := maxi(0, n - 1) / 10
	if ch < 2:
		return ["workshop", "town"][ch]
	return String(APictures.PICTURES[ch * 10]["series"]) if ch * 10 < APictures.PICTURES.size() else "town"


## top = 標題列上緣（格）
static func texture(id: String, w: int, h: int, top: int) -> ImageTexture:
	var key := "%s|%d|%d|%d|%s" % [id, w, h, top, Look.season()]
	if not _tex.has(key):
		_tex.clear()
		var p: RefCounted = load("res://scripts/ui/level_bg.gd").new(null)
		p.W = w
		p.H = h
		var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
		p._paint_view(img, id, top)
		_tex[key] = ImageTexture.create_from_image(img)
	return _tex[key]


func _tufts(img: Image, y0: int, soil: Color, n: int, s: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = s
	for i in n:
		var x := rng.randi_range(2, W - 5)
		var y := rng.randi_range(y0, H - 4)
		var c := soil.lightened(0.18) if i % 3 == 0 else soil.darkened(0.09)
		_px(img, x, y, c)
		_px(img, x + 1, y - 1, c)
		_px(img, x + 2, y, c)


## 上面天空和遠景，地平線在盤面上緣後面，下面是地面
## side：中間擺著大木板時，左右各空出幾格（0＝照關卡裡的排法）
func _paint_view(img: Image, id: String, top: int, side := 0) -> void:
	var fest: Dictionary = FEST.get(id.trim_prefix("fest:"), {}) if id.begins_with("fest:") else {}
	var soil := Color(String(fest["ground"])) if not fest.is_empty() else Look.c(Color(String(LOOK[id]["soil"])))
	var hz := top + 47
	var sky: Array = fest["sky"] if not fest.is_empty() else DUSK.get(id, ["#86c8ec", "#dcf1f7"])
	_sky(img, 0, hz, Color(String(sky[0])), Color(String(sky[1])))
	if Color(String(sky[0])).get_luminance() < 0.35:
		_stars(img, hz - 20, 9)
	else:
		_cloud(img, 40, top + 26)
		_cloud(img, W - 26, top + 30)
	var far := Color(String(fest["hill"])) if not fest.is_empty() else soil.lerp(Color(String(sky[1])), 0.45)
	if id in ["sea", "pier"]:
		_r(img, 0, hz - 12, W, 14, Look.n(SEA))
		_r(img, 0, hz - 12, W, 1, Look.n(SEA.lightened(0.4)))
		for i in 12:
			_r(img, (i * 37) % W, hz - 9 + i % 4 * 2, 7, 1, Look.n(SEA.lightened(0.3)))
	elif id in ["lake", "mountain"]:
		for q: Array in [[20, 36, 34], [70, 26, 26], [120, 40, 38], [168, 30, 30]]:
			_mountain(img, int(q[0]), hz - int(q[1]), hz + 2, int(q[2]))
	else:
		_hills(img, hz - 12, 8.0, 0.045, 1.0, hz + 4, far)
		_hills(img, hz - 5, 5.0, 0.07, 3.0, hz + 4, far.lerp(soil, 0.5))
	for x in W:
		var y := hz + roundi(sin(x * 0.05) * 1.5)
		_r(img, x, y, 1, H - y, soil)
		_r(img, x, y, 1, 1, soil.lightened(0.25))
	if id == "lake":
		_r(img, 0, hz, W, 9, Look.n(Color("#5fa9d2")))
		_r(img, 0, hz + 9, W, 2, Look.n(Color("#e0cb9c")))
	_tufts(img, hz + 12, soil, W * (H - hz) / 230, 8)
	# 看得到的空位只有縮圖和愛心之間、愛心和營火之間，高的東西放那兩處
	if side > 0:
		var tree := String(fest["tree"]) if not fest.is_empty() else String(SIDES[id][2])
		for k in 2:
			_beside(img, "" if not fest.is_empty() else String(SIDES[id][k]), tree, not fest.is_empty(), k == 1, side, hz)
		return
	if not fest.is_empty():
		var t := String(fest["tree"])
		for q: Array in [[12, 3], [44, 1], [128, 1], [146, 2], [172, 3]]:
			_tree(img, t, int(q[0]) * W / 180, hz + int(q[1]))
		return
	match id:
		"workshop": _place(img, [["pine", 12, 3], ["shop", 46, 2], ["green", 126, 0], ["green", 144, 2], ["pine", 172, 3]], hz)
		"town": _place(img, [["red", 12, 3], ["blue", 46, 1], ["red", 132, 1], ["blue", 168, 3]], hz)
		"forest": _place(img, [["pine", 8, 2], ["pine", 34, 0], ["green", 50, 2], ["pine", 122, 0], ["green", 138, 2], ["pine", 154, 0], ["pine", 174, 2]], hz)
		"garden": _place(img, [["sakura", 10, 3], ["windmill", 46, 1], ["sakura", 124, 1], ["beds", 148, 3], ["sakura", 172, 3]], hz)
		"sea": _place(img, [["palm", 10, 4], ["fishing_boat", 48, -4], ["umbrella", 128, 3], ["palm", 146, 2], ["palm", 172, 4]], hz)
		"pier": _place(img, [["fishing_boat", 46, -4], ["light", 134, 2], ["palm", 172, 4]], hz)
		"lake": _place(img, [["pine", 10, 6], ["rowboat", 46, 6], ["pine", 146, 3], ["pine", 170, 6]], hz)
		"mountain": _place(img, [["snow", 10, 4], ["snow", 42, 1], ["snowman", 130, 2], ["snow", 146, 1], ["snow", 172, 4]], hz)
		"night": _place(img, [["pine", 10, 4], ["pine", 36, 1], ["pine", 50, 3], ["telescope", 130, 2], ["pine", 148, 1], ["pine", 170, 4]], hz)
		"castle": _place(img, [["castle", 46, 1], ["tower", 128, 1], ["pine", 146, 2], ["pine", 170, 4]], hz)


## 過關畫面木板兩旁：[左邊的代表物, 右邊的, 樹]。整個放得下才放，不讓木板或畫面邊切掉一半（2026-12-31）
const SIDES := {
	"workshop": ["shop", "green", "pine"], "town": ["red", "blue", "green"], "forest": ["green", "pine", "pine"],
	"garden": ["windmill", "beds", "sakura"], "sea": ["palm", "umbrella", "palm"], "pier": ["palm", "light", "palm"],
	"lake": ["pine", "rowboat", "pine"], "mountain": ["snow", "snowman", "snow"], "night": ["pine", "telescope", "pine"],
	"castle": ["castle", "tower", "pine"],
}


func _beside(img: Image, thing: String, tree: String, fest: bool, right: bool, side: int, hz: int) -> void:
	var left := side
	var edge := 1  # 從畫面邊往木板排
	var used := false
	for q: Array in [[thing, 2], ["small_" + thing, 2], [tree, 0]]:  # 房子放不下就換小一號
		if String(q[0]) == "" or (String(q[0]).begins_with("small_") and (used or not thing in ["shop", "red", "blue"])):
			continue
		var t := Image.create(100, 100, false, Image.FORMAT_RGBA8)  # 先畫在空白上量多寬
		_beside_put(t, String(q[0]), 50, 90, fest)
		var r := t.get_used_rect()
		if r.size.x + 2 > left:
			continue
		var gap := (left - r.size.x) / 2 if left < r.size.x * 2 or String(q[0]) == tree else 1
		var x := edge + gap - r.position.x + 50
		if right:
			x = W - edge - gap - r.end.x + 50
		_beside_put(img, String(q[0]), x, hz + int(q[1]), fest)
		used = true
		edge += gap + r.size.x
		left -= gap + r.size.x


func _beside_put(img: Image, id: String, x: int, foot: int, fest: bool) -> void:
	if fest:
		_tree(img, id, x, foot)
		return
	match id:
		"small_shop": _cabin(img, x, foot, 18)
		"small_red": _cottage(img, x, foot, 16, Color("#d1583f"), Color("#f4e6c8"))
		"small_blue": _cottage(img, x, foot, 16, Color("#5b8fc0"), Color("#efe3cf"))
		_: _put_thing(img, id, x, foot)


func _place(img: Image, list: Array, hz: int) -> void:
	for q: Array in list:
		_put_thing(img, q[0], int(q[1]) * W / 180, hz + int(q[2]))
