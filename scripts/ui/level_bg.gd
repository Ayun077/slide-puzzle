extends "res://scripts/ui/map_scene.gd"
## 關卡背景提案（2026-12-29，比較用，還沒定案）：A 草地俯瞰、B 遠處風景、C 露營桌。
## 只有比較頁（網址 ?lbg=1）或參數 --lbg=A 才會開；kind 空字串＝現在的米色底，正式版不受影響。


static var kind := ""
static var trial := false
static var _tex := {}

const DUSK := {"night": ["#2b2a5c", "#5f5c9e"], "castle": ["#5d549c", "#d3a9cf"], "mountain": ["#9fcfee", "#eef6fb"]}
const CLOTH := {"workshop": "#c96f4a", "town": "#5b8fb8", "forest": "#5e8f58", "garden": "#d98aa0", "sea": "#4f9dc0", "pier": "#4a78a0", "lake": "#5f9a94", "mountain": "#8597a8", "night": "#5a5794", "castle": "#7d68a8"}


## 比較頁用：每 0.2 秒看外面選了哪一款、哪一關
static func boot(tree: SceneTree) -> void:
	if trial or not OS.has_feature("web"):
		return
	var q: Variant = JavaScriptBridge.eval("window.location.search", true)
	if not (q is String and "lbg=1" in q):
		return
	trial = true
	for k: String in load("res://scripts/ui/game_a.gd").INTROS:
		SaveData.store.data["seen_intro"].append(k)
	SaveData.store.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask", "tip_items"])
	var ti := Timer.new()
	ti.wait_time = 0.2
	ti.autostart = true
	ti.process_mode = Node.PROCESS_MODE_ALWAYS
	ti.timeout.connect(func() -> void:
		var want := String(JavaScriptBridge.eval("(window.bgPick||'')+'|'+(window.bgLevel||0)", true)).split("|")
		var lv := int(want[1])
		var go := lv > 0
		if go:
			JavaScriptBridge.eval("window.bgLevel=0", true)
			Session.proto = "a"
			Session.level = lv
		if kind != want[0] or go:
			kind = want[0]
			if go:
				tree.change_scene_to_file("res://scenes/game_a.tscn")
			elif tree.current_scene and tree.current_scene.has_method("apply_bg"):
				tree.current_scene.apply_bg())
	tree.root.add_child.call_deferred(ti)


## 這一關屬於哪個地景
static func look_of(proto: String, lv: int) -> String:
	var ch := maxi(0, lv - 1) / 10
	if not proto in ["a", "h", "x"] or ch == 0:
		return "workshop"
	if ch == 1:
		return "town"
	return String(APictures.PICTURES[ch * 10]["series"]) if ch * 10 < APictures.PICTURES.size() else "town"


static func texture(id: String, w: int, h: int, top: int, foot: int) -> ImageTexture:
	var key := "%s|%s|%d|%d|%d" % [kind, id, w, h, foot]
	if not _tex.has(key):
		_tex.clear()
		var p: RefCounted = load("res://scripts/ui/level_bg.gd").new(null)
		p.W = w
		p.H = h
		var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
		match kind:
			"A": p._paint_field(img, id, top)
			"B": p._paint_view(img, id, top)
			_: p._paint_camp_table(img, id, top)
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


## A：選關頁那塊地的近看。中間留給盤面，東西只放在兩側和角落
func _paint_field(img: Image, id: String, top: int) -> void:
	var look: Dictionary = LOOK[id]
	var soil := Color(String(look["soil"]))
	img.fill(soil)
	_tufts(img, 4, soil, W * H / 190, 5)
	var wet := int(look.get("water", 0))
	if wet != 0:
		for y in H:
			var w := 13 + roundi(sin(y * 0.045) * 5.0 + sin(y * 0.13) * 1.5)
			for q: Array in [[4, Color("#f3dfa6")], [2, Color("#d9f1f8")], [0, SEA]]:
				var ww: int = w + int(q[0])
				_r(img, 0 if wet < 0 else W - ww, y, ww, 1, q[1])
			if y % 14 == 0:
				_r(img, 2 if wet < 0 else W - 8, y, 5, 1, SEA.lightened(0.3))
	else:  # 路從下面角落斜斜穿過盤面底下
		_long_road(img, [Vector2(W * 0.16, H + 8), Vector2(W * 0.3, H * 0.72), Vector2(W * 0.72, H * 0.42), Vector2(W * 0.62, top + 10), Vector2(W * 0.5, -8)], 13.0, 10.0, Color(String(look["road"])))
	var list: Array = look["things"]
	var k := 0
	for y: int in [top + 46, top + 92, top + 138, top + 184]:
		for side: int in [-1, 1]:
			var t: String = list[k % list.size()]
			k += 1
			if side != wet and y < H:
				var hw := _thing_size(t).x / 2
				_put_thing(img, t, mini(hw - 2, 11) if side < 0 else W - mini(hw - 2, 11), y + (9 if side > 0 else 0))


## B：上面天空和遠景，地平線在盤面上緣後面，下面是地面
func _paint_view(img: Image, id: String, top: int) -> void:
	var soil := Color(String(LOOK[id]["soil"]))
	var hz := top + 47
	var sky: Array = DUSK.get(id, ["#86c8ec", "#dcf1f7"])
	_sky(img, 0, hz, Color(String(sky[0])), Color(String(sky[1])))
	if id in ["night", "castle"]:
		_stars(img, hz - 20, 9)
	else:
		_cloud(img, 40, top + 26)
		_cloud(img, W - 26, top + 30)
	var far := soil.lerp(Color(String(sky[1])), 0.45)
	if id in ["sea", "pier"]:
		_r(img, 0, hz - 12, W, 14, SEA)
		_r(img, 0, hz - 12, W, 1, SEA.lightened(0.4))
		for i in 12:
			_r(img, (i * 37) % W, hz - 9 + i % 4 * 2, 7, 1, SEA.lightened(0.3))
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
		_r(img, 0, hz, W, 9, Color("#5fa9d2"))
		_r(img, 0, hz + 9, W, 2, Color("#e0cb9c"))
	_tufts(img, hz + 12, soil, W * (H - hz) / 230, 8)
	# 看得到的空位只有縮圖和愛心之間、愛心和營火之間，高的東西放那兩處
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


func _place(img: Image, list: Array, hz: int) -> void:
	for q: Array in list:
		_put_thing(img, q[0], int(q[1]) * W / 180, hz + int(q[2]))


## C：露營桌的近看。桌面淡淡的木紋，中間鋪一塊地區色的布，布邊有縫線和流蘇
func _paint_camp_table(img: Image, id: String, top: int) -> void:
	var wood := Color("#dcb98d")
	for y in H:
		var b := y / 26
		var c := wood.darkened(0.03 * (b % 3))
		_r(img, 0, y, W, 1, c.darkened(0.22) if y % 26 == 0 else c.lightened(0.12) if y % 26 == 1 else c)
	var rng := RandomNumberGenerator.new()
	rng.seed = 3
	for i in H * W / 420:
		var y := rng.randi_range(0, H - 1)
		if y % 26 > 2:
			_r(img, rng.randi_range(0, W - 12), y, rng.randi_range(5, 14), 1, wood.darkened(0.09))
	var cloth := Color(String(CLOTH[id])).lerp(Color("#f3e4c8"), 0.35)
	var y0 := top + 47
	for x in range(4, W - 4):
		if x % 4 < 2:
			_r(img, x, y0 - 4, 1, 4, cloth.lightened(0.3))
	_r(img, 3, y0 - 1, W - 6, H, cloth.darkened(0.35))
	_r(img, 4, y0, W - 8, H, cloth)
	for y in range(y0, H, 12):  # 淡淡的格子布
		_r(img, 4, y, W - 8, 6, cloth.lightened(0.07))
	for x in range(4, W - 4, 12):
		for y in range(y0, H):
			for k in 6:
				if x + k < W - 4:
					_px(img, x + k, y, img.get_pixel(x + k, y).lightened(0.07))
	for x in range(8, W - 8, 5):
		_r(img, x, y0 + 3, 3, 1, cloth.lightened(0.45))
	for y in range(y0 + 3, H, 5):
		_r(img, 7, y, 1, 3, cloth.lightened(0.45))
		_r(img, W - 8, y, 1, 3, cloth.lightened(0.45))
