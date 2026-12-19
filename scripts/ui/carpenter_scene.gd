extends Control
## 森林木匠的整頁場景（像素畫，1 格 = 5px）：mode "sign" = 主題全區完成的木牌、"ending" = 營火邊的結局。
## 文字資料在 scripts/core/carpenter.gd。背景只畫一次（ImageTexture），火、星星、熊每秒重畫 12 次。

signal done

const Ui = preload("res://scripts/ui/ui.gd")
const Carpenter = preload("res://scripts/core/carpenter.gd")
const PixelOutdoor = preload("res://scripts/ui/pixel_outdoor.gd")
const PixelPets = preload("res://scripts/ui/pixel_pets.gd")
const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
const Critters = preload("res://scripts/ui/critters.gd")
const CampFire = preload("res://scripts/ui/camp_fire.gd")
const PS = preload("res://scripts/ui/pixel_sprites.gd")

const U := 5
const INK := Color("#3a2414")
const WOOD := Color("#c98f55")
const WOOD_L := Color("#e0ad74")
const WOOD_D := Color("#9a6638")
const APPLE := ["...NG.", "...NGG", ".RRNR.", "RRRRRR", "RRRRRR", ".RRRR.", "..RR.."]
## 三次都刻不像的刺蝟
const HOGS := [
	["..N.N...", ".NNNNN..", "NNNNNEE.", "NNNNEKEK", "NNNNEEE.", ".E..E..."],
	[".N.N.N..", "NNNNNN..", "NNNNNNE.", "NNNNNKEE", "NNNNNEEK", "..E.E..."],
	["N.N.N.N.", "NNNNNNN.", "NNNNNEEE", "NNNNEKEK", "NNNNNEEE", ".EE..EE."],
]
## 木匠刻的最後一幅：帳篷、營火、小木屋
const CAMP := [
	"..............YY",
	"..RRRRR.......YY",
	".RRRRRRR........",
	"RRRRRRRRR...O...",
	".TTTTTTT...OOO..",
	".TYYTDDT..OOKOO.",
	".TYYTDDT.OOKKKOO",
	".TTTTDDT.OOKKKOO",
	"GGGGGGGGGGGGGGGG",
	"GGGGGFYGGGGGGGGG",
	"GGGGFYYFGGGGGGGG",
	"GGGGTTTTGGGGGGGG",
]
const COLS := {"N": "#6e4529", "G": "#5baa5a", "R": "#e5484d", "O": "#e8803a", "K": "#5a3b22", "T": "#a8763f",
	"D": "#6e4529", "Y": "#ffe27a", "F": "#f5a03a", "E": "#e9b98a"}

var mode := "sign"
var theme_id := "town"
var title := ""           # 木牌上方的小標（「木工小鎮」全區完成）
var next_text := ""       # 按鈕文字
var look := {}            # 玩家外觀
var pets: Array = []      # 木牌：這一區可以領養的頭目夥伴（種類）
var notes: Array = []     # 木牌：其他獎勵（小木屋新風景），一行一項
var page := 0
var _t := 0.0
var _frame := -1
var _bg: ImageTexture
var _gw := 144
var _gh := 256
var _ground := 0          # 角色腳踩的那一列（格）
var _stars: Array = []
var _box: VBoxContainer


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	resized.connect(_rebuild)
	_rebuild.call_deferred()


func _process(delta: float) -> void:
	_t += delta
	var f := int(_t * 12.0)
	if f != _frame:
		_frame = f
		queue_redraw()


func _gui_input(e: InputEvent) -> void:
	if mode == "ending" and page < Carpenter.ENDING.size() and e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		set_page(page + 1)


func set_page(i: int) -> void:
	page = i
	_build_text()
	queue_redraw()


# ---------- 背景 ----------

func _rebuild() -> void:
	if size.x < U or size.y < U:
		return
	_gw = ceili(size.x / U)
	_gh = ceili(size.y / U)
	_ground = int(_gh * 0.66)
	var img := Image.create(_gw, _gh, false, Image.FORMAT_RGBA8)
	var p := PixelOutdoor.new()
	p.img = img
	p.w = _gw
	p.h = _gh
	p.hz = int(_gh * 0.52)
	p.anchors = {}
	p.lights = []
	if mode == "sign":
		_sign_bg(img, p)
	else:
		var pal := {"top": Color("#101c40"), "bottom": Color("#46609a"), "hill1": Color("#2c4468"), "hill2": Color("#233a58"), "pine": Color("#1a2c46"),
			"grass": Color("#3a6a52"), "grass2": Color("#336048"), "tuft": Color("#28503c")}
		p.o = {"pal": pal, "night": true}
		p._sky(pal["top"], pal["bottom"])
		p._stars()
		p._moon(int(_gw * 0.2), int(_gh * 0.13), 11, pal["top"])
		p._hills(pal)
		_castle(img, int(_gw * 0.74), p.hz - 6)
		p._ground(pal)
		PS.blit(img, "tent_big", int(_gw * 0.2) - (PS.size_of("tent_big").x >> 1), p.hz + 9 - PS.size_of("tent_big").y, false, INK)
		p.lights = [[Vector2i(_gw >> 1, _ground - 2), 62, Color("#ffa64d"), 0.75]]
		p._light_up(true)
		_stars = p.anchors.get("stars", [])
	_bg = ImageTexture.create_from_image(img)
	_build_text()
	queue_redraw()


## 木牌的背景：每個主題自己的風景
func _sign_bg(img: Image, p: PixelOutdoor) -> void:
	var pal := {"top": Color("#79b8ea"), "bottom": Color("#e6f4ff"), "hill1": Color("#9fd07a"), "hill2": Color("#86c266"), "pine": Color("#5f9e48"),
		"grass": Color("#95d46e"), "grass2": Color("#8acb63"), "tuft": Color("#62a348")}
	match theme_id:
		"garden":
			pal.merge({"top": Color("#8fc8ee"), "bottom": Color("#fff3dc"), "hill1": Color("#b4d98a"), "hill2": Color("#93c86e")}, true)
		"harbor":
			pal.merge({"top": Color("#5fb4ec"), "bottom": Color("#dff5ff"), "grass": Color("#f3dfac"), "grass2": Color("#e9d198"), "tuft": Color("#d9bc7e")}, true)
		"lake":
			pal.merge({"top": Color("#7fa8d8"), "bottom": Color("#eef4fa"), "hill1": Color("#8fb0a0"), "hill2": Color("#6f9a80"), "pine": Color("#47705a"),
				"grass": Color("#86b878"), "grass2": Color("#7aac6e"), "tuft": Color("#578a52")}, true)
		"summit":
			pal.merge({"top": Color("#4f93dc"), "bottom": Color("#d8eefc"), "grass": Color("#e9f0f6"), "grass2": Color("#dde7f0"), "tuft": Color("#b9c8d8")}, true)
		"castle":
			pal = {"top": Color("#161a44"), "bottom": Color("#6a5aa0"), "hill1": Color("#3a3a6c"), "hill2": Color("#2e305c"), "pine": Color("#22264a"),
				"grass": Color("#3f6658"), "grass2": Color("#385c50"), "tuft": Color("#2c4c42")}
	p.o = {"pal": pal, "season": "spring" if theme_id == "garden" else ""}
	p._sky(pal["top"], pal["bottom"])
	if theme_id == "castle":
		p._stars()
		_stars = p.anchors.get("stars", [])
		p._moon(int(_gw * 0.86), int(_gh * 0.065), 9, pal["top"])
	else:
		p._sun(int(_gw * 0.86), int(_gh * 0.065), 9)
		PS.blit(img, "cloud", int(_gw * 0.1), int(_gh * 0.07))
		PS.blit(img, "cloud", int(_gw * 0.4), int(_gh * 0.035), true)
	if theme_id == "lake":
		_peaks(img, p.hz)
	elif theme_id == "summit":
		_peaks(img, p.hz + 2, 1.7)
		_cloud_sea(img, p.hz)
	if theme_id == "harbor":
		_sea(img, p.hz)
		for bx: int in [int(_gw * 0.36), int(_gw * 0.62)]:
			_sailboat(img, bx, p.hz - 8)
	elif not theme_id in ["lake", "summit"]:
		p._hills(pal)
	match theme_id:
		"town":
			_town(img, p.hz)
		"castle":
			_castle(img, _gw >> 1, p.hz)
	p._ground(pal)
	match theme_id:
		"garden":
			for fx: float in [0.07, 0.93]:
				PS.put(img, "tree", int(_gw * fx), p.hz + 10, false, INK)
			_trail(img, p.hz)
			_flower_field(img, p.hz)
		"harbor":
			PS.put(img, "palm", int(_gw * 0.07), p.hz + 12, false, INK)
			PS.put(img, "palm", int(_gw * 0.94), p.hz + 18, true, INK)
		"lake":
			for y in range(p.hz, p.hz + 15):
				for x in _gw:
					var c := Color("#5c9cc8") if y > p.hz + 1 else Color("#a8d0e6")
					img.set_pixel(x, y, Color("#8cc0de") if (y * 7 + x) % 23 < 4 and y % 3 == 0 else c)
		"summit":
			pass
		_:
			_trail(img, p.hz)


func _peaks(img: Image, hz: int, wide := 1.0) -> void:
	# 木牌底下只露出一小段，山畫矮一點，雪頂才看得到
	for m: Array in [[0.32, 20, 17], [0.7, 22, 18], [0.08, 26, 25], [0.5, 26, 21], [0.93, 28, 27]]:
		var cx := int(_gw * float(m[0]))
		var hh := int(m[2])
		for i in hh:
			var hw := int(float(i) / hh * int(m[1]) * wide)
			var snow := i < hh * 0.4 + (i * 5 + hw) % 3
			for dx in range(-hw, hw + 1):
				var x := cx + dx
				if x >= 0 and x < _gw:
					var lit := dx < hw * 0.15
					img.set_pixel(x, hz - hh + i, (Color("#fbfdff") if lit else Color("#cddbea")) if snow else (Color("#8c9ab0") if lit else Color("#74839b")))


## 雲海：山頂往下看，只剩遠山的尖端露出來
func _cloud_sea(img: Image, hz: int) -> void:
	for row in 3:
		var base := hz + row * 4
		var col: Color = [Color("#d3e2f0"), Color("#e6eff7"), Color("#fbfdff")][row]
		for i in range(-1, _gw / 13 + 2):
			var r := 5 + (i * 7 + row * 5 + 14) % 4
			var cx := i * 13 + row * 5
			for y in range(-r, 12):
				var hw := int(sqrt(float(r * r - y * y))) + 2 if y < 0 else 9
				for x in range(maxi(0, cx - hw), mini(_gw, cx + hw + 1)):
					img.set_pixel(x, base + y, col)


## 海：一排排錯開的短浪
func _sea(img: Image, hz: int) -> void:
	var top := hz - 30
	for y in range(top, hz + 1):
		for x in _gw:
			var c := Color("#4f9fcf") if y > top else Color("#a8d8ee")
			if (y - top) % 6 == 4 and (x + (y - top) / 6 * 11) % 26 < 6:
				c = Color("#8cc8e6")
			img.set_pixel(x, y, c)


func _sailboat(img: Image, x: int, y: int) -> void:
	for i in 9:
		img.fill_rect(Rect2i(x, y - 10 + i, 1 + i, 1), Color("#fffaf0"))
	img.fill_rect(Rect2i(x - 1, y - 11, 1, 11), INK)
	img.fill_rect(Rect2i(x - 7, y, 17, 2), Color("#c8483c"))
	img.fill_rect(Rect2i(x - 5, y + 2, 13, 2), Color("#9a3430"))


func _flower_field(img: Image, hz: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 26
	for k in 70:
		var x := rng.randi_range(2, _gw - 4)
		var y := rng.randi_range(hz + 8, _gh - 6)
		var c := Color(String(["#f27a9e", "#ffffff", "#f5c84c", "#b48be0"][k % 4]))
		for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			img.set_pixel(x + d.x, y + d.y, c)
		img.set_pixel(x, y, Color("#f5c84c") if k % 4 != 2 else Color("#e8803a"))
		img.set_pixel(x, y + 2, Color("#4e8c38"))


## 遠方的小鎮：幾間小房子站在山腳
func _town(img: Image, hz: int) -> void:
	var roofs := ["#e5484d", "#4fa89b", "#e8823a", "#6b8fd0", "#e5484d"]
	for i in roofs.size():
		var x := int(_gw * (0.04 + 0.2 * i))
		var hh := 8 + (i * 5) % 4
		img.fill_rect(Rect2i(x - 1, hz - hh - 1, 14, hh + 2), INK)
		img.fill_rect(Rect2i(x, hz - hh, 12, hh + 1), Color("#fbe7c4"))
		img.fill_rect(Rect2i(x + 2, hz - hh + 3, 3, 3), Color("#8cc4ec"))
		img.fill_rect(Rect2i(x + 7, hz - 5, 3, 6), Color("#8b5a34"))
		for k in 6:
			img.fill_rect(Rect2i(x - 2 + k, hz - hh - k, 16 - k * 2, 1), Color(String(roofs[i])))
			img.set_pixel(x - 3 + k, hz - hh - k, INK)
			img.set_pixel(x + 14 - k, hz - hh - k, INK)
		img.fill_rect(Rect2i(x + 3, hz - hh - 6, 6, 1), INK)


## 往下越來越寬的小路
func _trail(img: Image, hz: int) -> void:
	for y in range(hz + 1, _gh):
		var f := float(y - hz) / float(_gh - hz)
		var cx := _gw * (0.62 - 0.12 * f) + sin(f * 5.0) * 7.0
		var hw := 4.0 + f * 30.0
		for x in range(maxi(0, int(cx - hw)), mini(_gw, int(cx + hw))):
			img.set_pixel(x, y, Color("#dcc08c") if x < int(cx - hw) + 2 else Color("#ecd5a4"))


## 星空城堡的剪影，窗戶亮著
func _castle(img: Image, cx: int, base: int) -> void:
	var c := Color("#4a4478")
	var d := Color("#3a3562")
	for s: Array in [[-17, 9, 24], [-8, 17, 18], [9, 9, 28]]:
		var x := cx + int(s[0])
		img.fill_rect(Rect2i(x, base - int(s[2]), int(s[1]), int(s[2])), c)
		img.fill_rect(Rect2i(x + int(s[1]) - 2, base - int(s[2]), 2, int(s[2])), d)
		if int(s[1]) == 9:
			for k in 8:
				img.fill_rect(Rect2i(x - 1 + (k + 1) / 2, base - int(s[2]) - k, maxi(1, 11 - k - 1), 1), Color("#7a4a78"))
			img.fill_rect(Rect2i(x + 3, base - int(s[2]) + 6, 2, 4), Color("#ffe27a"))
		else:
			for k in 5:
				img.fill_rect(Rect2i(x + k * 4, base - int(s[2]) - 2, 2, 2), c)
			img.fill_rect(Rect2i(x + 6, base - 8, 5, 8), Color("#ffc46b"))


# ---------- 會動的部分 ----------

func _rc(x: float, y: float, w: float, h: float, c: Color) -> void:
	draw_rect(Rect2(x * U, y * U, w * U, h * U), c)


func _draw() -> void:
	if _bg == null:
		return
	draw_texture_rect(_bg, Rect2(0, 0, _gw * U, _gh * U), false)
	if mode == "sign":
		_twinkle()
		_draw_sign()
	else:
		_draw_ending()


## 木牌：兩根柱子、三片木板、四角釘子，右下角蓋一個熊掌印
func _board_rect() -> Rect2i:
	var bw := mini(_gw - 16, 124)
	return Rect2i((_gw - bw) >> 1, int(_gh * 0.19), bw, 62)


func _draw_sign() -> void:
	var b := _board_rect()
	for x: int in [b.position.x + 16, b.end.x - 22]:
		_rc(x - 1, b.position.y - 6, 8, _ground + 7 - b.position.y, INK)
		_rc(x, b.position.y - 5, 6, _ground + 5 - b.position.y, WOOD_D)
		_rc(x, b.position.y - 5, 2, _ground + 5 - b.position.y, WOOD)
	for i in 3:
		var y := b.position.y + i * 21
		var dx: int = [0, 2, -1][i]
		_rc(b.position.x + dx - 1, y - 1, b.size.x + 2, 22, INK)
		_rc(b.position.x + dx, y, b.size.x, 20, WOOD_L)
		_rc(b.position.x + dx, y + 17, b.size.x, 3, WOOD)
		for k in 5:  # 木紋
			_rc(b.position.x + dx + 5 + (k * 29 + i * 13) % (b.size.x - 20), y + 3 + (k * 5) % 13, 8 + k % 3 * 3, 1, Color("#d49c62"))
		for nx: int in [b.position.x + dx + 3, b.end.x + dx - 5]:
			_rc(nx, y + 8, 2, 2, Color("#6b6f78"))
	_paw(b.end.x - 17, b.end.y - 14, Color("#8b5a34"))  # 木匠的簽名
	_draw_prop(b.position.x + (b.size.x >> 1))


## 木牌前面的東西，對應牌子上的話
func _draw_prop(sx: int) -> void:
	match theme_id:
		"town":  # 刻歪的蘋果
			_stump(sx, 32)
			_wood_block(sx - 12, _ground - 25, 24, 22)
			_pic(APPLE, sx - 8, _ground - 22, 2, 2)
		"garden":  # 刻了三次的刺蝟
			_stump(sx, 76)
			for i in 3:
				_wood_block(sx - 35 + i * 24, _ground - 21, 22, 18)
				_pic(HOGS[i], sx - 32 + i * 24, _ground - 18, 2)
		"harbor":  # 三支吃完的冰棒
			_stump(sx, 44)
			for i in 3:
				var x := sx - 14 + i * 12
				_rc(x - 1, _ground - 18, 6, 17, INK)
				_rc(x, _ground - 17, 4, 15, Color("#f0d3a2"))
				_rc(x + 3, _ground - 17, 1, 15, Color("#d4ad74"))
				_rc(x, _ground - 17, 4, 3, Color(String(["#f48fb1", "#8fd3f4", "#f5c84c"][i])))
		"lake":  # 留給你的營火和木柴
			var fs := PS.size_of("firepit")
			PS.draw(self, "firepit", Vector2((sx - (fs.x >> 1)) * U, (_ground + 6 - fs.y) * U), U, false, {}, INK)
			CampFire.draw_flame(self, Vector2i(sx, _ground + 2), U, _t, 5, 12)
			for w: Vector2i in [Vector2i(17, 0), Vector2i(25, 0), Vector2i(21, -6)]:
				_rc(sx + w.x, _ground - 1 + w.y, 8, 7, INK)
				_rc(sx + w.x + 1, _ground + w.y, 6, 5, Color("#b87c48"))
				_rc(sx + w.x + 2, _ground + 1 + w.y, 4, 3, Color("#ecc48e"))
		"summit":  # 給你坐的木頭，草帽用石頭壓著
			_log(sx - 24, _ground - 3, 48)
			_rc(sx - 9, _ground - 5, 20, 4, INK)
			_rc(sx - 8, _ground - 4, 18, 2, Color("#f5d67a"))
			_rc(sx - 5, _ground - 10, 12, 6, INK)
			_rc(sx - 4, _ground - 9, 10, 3, Color("#f5d67a"))
			_rc(sx - 4, _ground - 6, 10, 2, Color("#c8483c"))
			_rc(sx - 2, _ground - 15, 6, 6, INK)
			_rc(sx - 1, _ground - 14, 4, 4, Color("#9aa7b5"))
		"castle":  # 熊腳印一路走到你背後
			for k in 5:
				var y := _ground - 26 + k * 12
				_paw(sx + (-7 if k % 2 == 0 else 3) + k, y, Color("#a98a5c"))


func _stump(sx: int, w: int) -> void:
	var x := sx - (w >> 1)
	_rc(x, _ground - 4, w, 14, INK)
	_rc(x + 1, _ground - 3, w - 2, 12, Color("#8b5a34"))
	_rc(x + 1, _ground - 3, w - 2, 4, Color("#ecc48e"))
	_rc(x + 7, _ground - 2, w - 14, 1, Color("#c99a5c"))
	for k in range(4, w - 3, 7):
		_rc(x + k, _ground + 3, 1, 5, Color("#6e4529"))


## 刻在方塊上的圖：c = 一顆圖案幾格、skew = 每幾列往右歪一格（0 = 不歪）
func _pic(rows: Array, x0: int, y0: int, c: int, skew := 0) -> void:
	for y in rows.size():
		for x in String(rows[y]).length():
			var ch: String = rows[y][x]
			if ch != ".":
				_rc(x0 + x * c + (y / skew if skew > 0 else 0), y0 + y * c, c, c, Color(String(COLS[ch])))


func _paw(x: int, y: int, c: Color) -> void:
	_rc(x + 1, y + 5, 8, 4, c)
	_rc(x + 2, y + 4, 6, 6, c)
	for k in 4:
		_rc(x + k * 3 - 1, y + (2 if k in [0, 3] else 0), 2, 3, c)


func _twinkle() -> void:
	for i in _stars.size():  # 大顆的星星輪流閃
		if int(_t * 1.6 + i * 1.7) % 3 == 0:
			var s: Vector2i = _stars[i]
			_rc(s.x - 1, s.y, 3, 1, Color("#fff6c8"))
			_rc(s.x, s.y - 1, 1, 3, Color("#fff6c8"))


func _wood_block(x: int, y: int, w: int, h: int) -> void:
	_rc(x, y + 1, w, h - 2, INK)
	_rc(x + 1, y, w - 2, h, INK)
	_rc(x + 1, y + 1, w - 2, h - 2, Color("#f0d3a2"))
	_rc(x + 1, y + h - 3, w - 2, 2, WOOD)
	_rc(x + w - 2, y + 1, 1, h - 2, WOOD)


func _draw_ending() -> void:
	_twinkle()
	var mx := _gw >> 1
	_log(mx - 58, _ground - 7, 36)
	_log(mx + 25, _ground - 4, 34)
	_draw_bear(mx - 40)
	var fp := PixelPerson.force_px
	PixelPerson.force_px = U
	Critters.person(self, Vector2((mx + 42) * U, (_ground + 4) * U), 40.0, _t, -1.0, false, false, look)
	PixelPerson.force_px = fp
	# 營火＋吊著的水壺
	var fs := PS.size_of("firepit")
	_rc(mx - 14, _ground - 25, 2, 30, INK)
	_rc(mx + 12, _ground - 25, 2, 30, INK)
	_rc(mx - 15, _ground - 26, 30, 2, Color("#8b5a34"))
	PS.draw(self, "firepit", Vector2((mx - (fs.x >> 1)) * U, (_ground + 6 - fs.y) * U), U, false, {}, INK)
	CampFire.draw_flame(self, Vector2i(mx, _ground + 2), U, _t, 5, 10)
	_rc(mx, _ground - 24, 1, 5, INK)
	_rc(mx - 5, _ground - 20, 11, 9, INK)
	_rc(mx - 4, _ground - 19, 9, 7, Color("#8fa3b5"))
	_rc(mx - 4, _ground - 19, 3, 6, Color("#c4d2de"))
	_rc(mx + 5, _ground - 18, 3, 2, INK)
	for k in 3:  # 水快開了
		var ph := fmod(_t * 0.45 + k * 0.33, 1.0)
		_rc(mx + 6 + roundi(sin(ph * 6.0 + k) * 1.5), _ground - 20 - int(ph * 16.0), 2, 2, Color(1, 1, 1, 0.5 * (1.0 - ph)))
	for k in 5:  # 火星
		var ph := fmod(_t * (0.5 + k * 0.06) + k * 0.31, 1.0)
		_rc(mx + roundi(sin(k * 2.4 + ph * 4.0) * (4.0 + ph * 8.0)), _ground - 8 - int(ph * 40.0), 1, 1, Color(1.0, 0.75, 0.3, 1.0 - ph))
	if page >= Carpenter.ENDING.size():
		_draw_gift()


func _log(x: int, y: int, w: int) -> void:
	_rc(x, y, w, 10, INK)
	_rc(x + 1, y + 1, w - 2, 8, Color("#8b5a34"))
	_rc(x + 1, y + 1, w - 2, 2, Color("#b87c48"))
	_rc(x + 1, y + 1, 5, 8, Color("#ecc48e"))
	_rc(x + 3, y + 3, 1, 4, Color("#c99a5c"))


## 坐著刻方塊：右手的小刀來回動，木屑往下掉
func _draw_bear(x: int) -> void:
	var foot := _ground + 5
	PixelPets.draw(self, "bear", Vector2(x * U, foot * U), U, _t, 1.0)
	if page >= Carpenter.ENDING.size():
		return
	var cut := 1 if fmod(_t, 2.4) < 1.5 and int(_t * 4.0) % 2 == 0 else 0
	_wood_block(x - 5, foot - 12, 10, 9)
	_rc(x - 3, foot - 9, 6, 4, Color("#5baa5a"))
	_rc(x - 1, foot - 10, 2, 1, Color("#e8803a"))
	_rc(x - 2, foot - 9, 4, 2, Color("#e8803a"))
	for s: Array in [[-9, 0], [5, cut]]:  # 兩隻手掌
		_rc(x + int(s[0]) - 1, foot - 10 - int(s[1]), 6, 5, INK)
		_rc(x + int(s[0]), foot - 9 - int(s[1]), 4, 3, Color("#a86c3e"))
	_rc(x + 3, foot - 13 - cut, 2, 4, Color("#e8eef4"))
	_rc(x + 5, foot - 12 - cut, 2, 3, Color("#5a3b22"))
	for k in 3:
		var ph := fmod(_t * 0.8 + k * 0.33, 1.0)
		_rc(x + 1 + k * 2, foot - 5 + int(ph * 5.0), 1, 1, Color(0.94, 0.83, 0.64, 1.0 - ph * 0.6))


## 最後一頁：木匠刻好的方塊（大圖）
func _draw_gift() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), Color(0.06, 0.07, 0.16, 0.86))
	var c := 5  # 一顆圖案像素 = 5 格
	var w := 16 * c + 10
	var h := CAMP.size() * c + 12
	var x := (_gw - w) >> 1
	var y := int(_gh * 0.25)
	for k in 10:  # 背後慢慢轉的光點
		var a := k * TAU / 10.0 + _t * 0.15
		_rc(roundf(_gw * 0.5 + cos(a) * 60.0), roundf(y + h * 0.5 + sin(a) * 50.0), 2, 2, Color("#ffe27a", 0.45 + 0.4 * sin(_t * 2.0 + k)))
	_wood_block(x, y, w, h)
	_rc(x + 4, y + 4, 16 * c + 2, CAMP.size() * c + 2, WOOD_D)
	_rc(x + 5, y + 5, 16 * c, CAMP.size() * c, Color("#3d5a8a"))
	for yy in CAMP.size():
		for xx in 16:
			var ch: String = CAMP[yy][xx]
			if ch != ".":
				_rc(x + 5 + xx * c, y + 5 + yy * c, c, c, Color(String(COLS[ch])))


# ---------- 文字 ----------

func _build_text() -> void:
	if is_instance_valid(_box):
		_box.queue_free()
	_box = VBoxContainer.new()
	_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_box.alignment = BoxContainer.ALIGNMENT_CENTER
	_box.add_theme_constant_override("separation", 16)
	add_child(_box)
	if mode == "sign":
		var b := _board_rect()
		# 一句寫在一片木板上，字才不會壓到接縫；第三片留給熊掌印
		var lines := tr(String(Carpenter.SIGNS[theme_id])).split("\n")
		_box.position = Vector2(b.position) * U + Vector2(50, 0)
		_box.size = Vector2(b.size.x * U - 100, lines.size() * 21 * U)
		_box.add_theme_constant_override("separation", 0)
		for line in lines:
			_text(line, _fit_fs(line, _box.size.x), INK)
			var l: Label = _box.get_child(_box.get_child_count() - 1)
			l.custom_minimum_size.y = 21 * U
			l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		_corner(title, next_text)
		_reward_card()
		return
	if page >= Carpenter.ENDING.size():
		_box.position = Vector2(60, size.y * 0.57)
		_box.size = Vector2(size.x - 120, 150)
		_text(tr(Carpenter.ENDING_GIFT), 48, Color("#ffe27a"))
		_text(tr(Carpenter.ENDING_GIFT_DESC), 30, Color("#fff6e6"))
		_corner("", next_text)
		return
	var card := PanelContainer.new()
	card.add_theme_stylebox_override("panel", Ui.card_style())
	card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	card.custom_minimum_size = Vector2(0, 250)
	_box.position = Vector2(40, size.y - 330)
	_box.size = Vector2(size.x - 80, 250)
	_box.add_child(card)
	var v := VBoxContainer.new()
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 14)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	card.add_child(v)
	v.add_child(Ui.label(tr(Carpenter.NAME), 26, Ui.ACCENT))
	var say := Ui.label(tr(String(Carpenter.ENDING[page])), 36)
	say.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(say)


## 外文比較長：一片木板寫不下就縮字（像素字型用 11 的倍數才清楚），再不夠就換行
func _fit_fs(line: String, w: float) -> int:
	for fs: int in [44, 33]:
		if Ui.font().get_string_size(line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x <= w:
			return fs
	return 28


## 這一區的獎勵：能領養的頭目夥伴（畫出來）、小木屋新風景
func _reward_card() -> void:
	if pets.is_empty() and notes.is_empty():
		return
	var card := PanelContainer.new()
	card.add_theme_stylebox_override("panel", Ui.card_style())
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 4)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	card.add_child(v)
	if not pets.is_empty():
		var row := HBoxContainer.new()
		row.alignment = BoxContainer.ALIGNMENT_CENTER
		row.add_theme_constant_override("separation", 24)
		for k in pets:
			var cv: Control = load("res://scripts/ui/critter_view.gd").new()
			cv.kind = String(k)
			cv.custom_minimum_size = Vector2(84, 70)
			row.add_child(cv)
		v.add_child(row)
		v.add_child(Ui.label(tr("商店可以領養新夥伴"), 22))
	for n in notes:
		v.add_child(Ui.label(String(n), 22))
	card.position = Vector2(90, size.y - 395)
	card.size = Vector2(size.x - 180, 170)
	add_child(card)
	_extra.append(card)


func _text(s: String, fs: int, col: Color) -> void:
	var l := Ui.label(s, fs, col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_box.add_child(l)


var _extra: Array = []


## 上方小標＋下方按鈕
func _corner(head: String, btn: String) -> void:
	for n in _extra:
		if is_instance_valid(n):
			n.queue_free()
	_extra = []
	if head != "":
		var l := Ui.label(head, 33, Color("#fff6e6") if theme_id == "castle" else INK)
		if theme_id == "castle":  # 星空太花，字外面描一圈深色
			l.add_theme_color_override("font_outline_color", Color("#161a44"))
			l.add_theme_constant_override("outline_size", 14)
		l.position = Vector2(0, size.y * 0.122)
		l.size = Vector2(size.x, 50)
		add_child(l)
		_extra.append(l)
	var b := Ui.button(btn, Vector2(440, 100), Ui.ACCENT)
	b.pressed.connect(func() -> void: done.emit())
	var cc := CenterContainer.new()  # 外文按鈕比較寬，照樣置中
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cc.position = Vector2(0, size.y - 200)
	cc.size = Vector2(size.x, 100)
	cc.add_child(b)
	add_child(cc)
	_extra.append(cc)
