extends RefCounted
## 森林動物（全部程式繪製）：寵物在小屋走動、訪客頭像共用。
## draw(ci, kind, c, s, t, face, moving)：c = 腳底中心，s = 身高約 s*2，face = 1 朝右 / -1 朝左

const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
const PixelPets = preload("res://scripts/ui/pixel_pets.gd")
const INK := Color("#5a3b22")


static func _ell(ci: CanvasItem, c: Vector2, r: Vector2, col: Color, outline: bool = true) -> void:
	var pts := PackedVector2Array()
	for k in 24:
		var a := k * TAU / 24.0
		pts.append(c + Vector2(cos(a) * r.x, sin(a) * r.y))
	_poly(ci,pts, col)
	if outline:
		pts.append(pts[0])
		ci.draw_polyline(pts, INK, maxf(1.5, r.x * 0.08), false)



## 填滿多邊形＋同色抗鋸齒邊（相容渲染器不支援 2D MSAA，2026-11-24 用這個讓邊緣平滑）
static func _poly(ci: CanvasItem, pts: PackedVector2Array, col: Color) -> void:
	if pts.size() < 3:
		return
	ci.draw_colored_polygon(pts, col)
	if col.a < 0.99:
		return  # 半透明的描邊會疊出一圈較深的顏色
	var edge := pts.duplicate()
	edge.append(pts[0])
	ci.draw_polyline(edge, col, 1.0, false)

static func _tri(ci: CanvasItem, a: Vector2, b: Vector2, c: Vector2, col: Color) -> void:
	_poly(ci,PackedVector2Array([a, b, c]), col)
	ci.draw_polyline(PackedVector2Array([a, b, c, a]), INK, 2.0, false)


static func _eye(ci: CanvasItem, c: Vector2, r: float, t: float, glow: bool = false) -> void:
	var blink := fmod(t, 3.7) < 0.12
	if blink:
		ci.draw_line(c - Vector2(r, 0), c + Vector2(r, 0), INK, maxf(1.5, r * 0.5), false)
		return
	ci.draw_circle(c, r, Color("#ffe066") if glow else INK, true, -1.0, false)
	if not glow:
		ci.draw_circle(c + Vector2(-r * 0.3, -r * 0.35), r * 0.35, Color.WHITE, true, -1.0, false)


static func _shadow(ci: CanvasItem, c: Vector2, rx: float) -> void:
	var pts := PackedVector2Array()
	for k in 20:
		var a := k * TAU / 20.0
		pts.append(c + Vector2(cos(a) * rx, sin(a) * rx * 0.22))
	_poly(ci,pts, Color(0.2, 0.12, 0.05, 0.2))


static func draw(ci: CanvasItem, kind: String, c: Vector2, s: float, t: float, face: float = 1.0, moving: bool = false, glow: bool = false) -> void:
	if PixelPerson.enabled and PixelPets.has(kind):  # 像素風（--pixel）
		PixelPets.draw(ci, kind, c, maxf(1.0, roundf(s * 0.1)), t, face, moving, glow)
		return
	var hop := absf(sin(t * 7.0)) * s * 0.25 if moving else 0.0
	_shadow(ci, c, s * 0.7)
	match kind:
		"fox", "snowfox":
			_fox(ci, c - Vector2(0, hop * 0.4), s, t, face, moving)
		"rabbit", "lop", "sakurabunny":
			_rabbit(ci, c - Vector2(0, hop), s, t, face)
		"owl":
			_owl(ci, c - Vector2(0, hop * 0.3), s, t, glow)
		"hedgehog":
			_hedgehog(ci, c, s, t, face, moving)
		"squirrel":
			_squirrel(ci, c - Vector2(0, hop * 0.6), s, t, face)


static func _fox(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var o := Color("#e8823a")
	var w := Color("#fff6e6")
	# 尾巴
	var wag := sin(t * 3.0) * 0.25
	var tb := c + Vector2(-f * s * 0.55, -s * 0.45)
	# 蓬鬆的尾巴：幾顆圓疊起來（避免自我交叉的多邊形）
	for k in 4:
		var f2 := k / 3.0
		_ell(ci, tb + Vector2(-f * s * 0.75 * f2, -s * (0.05 + (0.45 + wag) * f2)), Vector2(s * (0.2 + 0.06 * sin(f2 * PI)), s * 0.16), o, k == 3)
	ci.draw_circle(tb + Vector2(-f * s * 0.78, -s * (0.52 + wag)), s * 0.12, w, true, -1.0, false)
	# 身體＋腳
	var step := sin(t * 10.0) * s * 0.08 if moving else 0.0
	for k in 2:
		var lx := c.x + (k * 0.4 - 0.2) * s * f + (step if k == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.3), Vector2(lx, c.y), Color("#6e4529"), s * 0.12, false)
	_ell(ci, c + Vector2(0, -s * 0.5), Vector2(s * 0.55, s * 0.3), o)
	_ell(ci, c + Vector2(f * s * 0.1, -s * 0.42), Vector2(s * 0.3, s * 0.16), w, false)
	# 頭
	var h := c + Vector2(f * s * 0.55, -s * 0.9)
	_tri(ci, h + Vector2(-s * 0.3, -s * 0.1), h + Vector2(-s * 0.2, -s * 0.55), h + Vector2(0, -s * 0.18), o)
	_tri(ci, h + Vector2(s * 0.3, -s * 0.1), h + Vector2(s * 0.2, -s * 0.55), h + Vector2(0, -s * 0.18), o)
	_ell(ci, h, Vector2(s * 0.34, s * 0.28), o)
	_tri(ci, h + Vector2(-s * 0.22 * f, s * 0.05), h + Vector2(s * 0.48 * f, s * 0.1), h + Vector2(-s * 0.1 * f, s * 0.26), w)
	ci.draw_circle(h + Vector2(s * 0.46 * f, s * 0.1), s * 0.06, INK, true, -1.0, false)
	_eye(ci, h + Vector2(s * 0.12 * f, -s * 0.06), s * 0.06, t)


static func _rabbit(ci: CanvasItem, c: Vector2, s: float, t: float, f: float) -> void:
	var w := Color("#f4f1ea")
	var p := Color("#f48fb1")
	_ell(ci, c + Vector2(-f * s * 0.5, -s * 0.4), Vector2(s * 0.14, s * 0.14), w)
	_ell(ci, c + Vector2(0, -s * 0.38), Vector2(s * 0.5, s * 0.36), w)
	var h := c + Vector2(f * s * 0.35, -s * 0.85)
	var ear := sin(t * 2.0) * 0.12
	for k in 2:
		var base := h + Vector2((k * 0.18 - 0.12) * s * f, -s * 0.2)
		var tip := base + Vector2((0.1 + ear * k) * s * f, -s * 0.6)
		_ell(ci, base.lerp(tip, 0.5), Vector2(s * 0.1, s * 0.32), w)
		_ell(ci, base.lerp(tip, 0.5), Vector2(s * 0.04, s * 0.22), p, false)
	_ell(ci, h, Vector2(s * 0.3, s * 0.27), w)
	_eye(ci, h + Vector2(s * 0.12 * f, -s * 0.04), s * 0.055, t)
	ci.draw_circle(h + Vector2(s * 0.27 * f, s * 0.06), s * 0.04, p, true, -1.0, false)
	ci.draw_circle(h + Vector2(s * 0.05 * f, s * 0.1), s * 0.06, Color(1.0, 0.6, 0.7, 0.5), true, -1.0, false)


static func _owl(ci: CanvasItem, c: Vector2, s: float, t: float, glow: bool) -> void:
	var b := Color("#8b6a4a")
	var l := Color("#e8d4b0")
	_ell(ci, c + Vector2(0, -s * 0.6), Vector2(s * 0.48, s * 0.6), b)
	_ell(ci, c + Vector2(0, -s * 0.45), Vector2(s * 0.3, s * 0.38), l, false)
	for k in 3:
		ci.draw_arc(c + Vector2((k - 1) * s * 0.14, -s * (0.5 - (k % 2) * 0.12)), s * 0.06, 0.2, PI - 0.2, 6, b, 2, false)
	# 翅膀（偶爾拍一下）
	var flap := maxf(0.0, sin(t * 1.3)) * 0.0 + (0.5 if fmod(t, 6.0) < 0.5 else 0.0)
	for k in [-1, 1]:
		_ell(ci, c + Vector2(k * s * (0.45 + flap * 0.2), -s * (0.6 + flap * 0.15)), Vector2(s * 0.16, s * 0.36), b.darkened(0.12))
	_tri(ci, c + Vector2(-s * 0.4, -s * 1.0), c + Vector2(-s * 0.3, -s * 1.32), c + Vector2(-s * 0.16, -s * 1.08), b)
	_tri(ci, c + Vector2(s * 0.4, -s * 1.0), c + Vector2(s * 0.3, -s * 1.32), c + Vector2(s * 0.16, -s * 1.08), b)
	for k in [-1, 1]:
		var e := c + Vector2(k * s * 0.18, -s * 0.92)
		ci.draw_circle(e, s * 0.15, Color("#fffaf0"), true, -1.0, false)
		ci.draw_arc(e, s * 0.15, 0, TAU, 16, INK, 2, false)
		_eye(ci, e, s * 0.07, t, glow)
	_tri(ci, c + Vector2(-s * 0.06, -s * 0.82), c + Vector2(s * 0.06, -s * 0.82), c + Vector2(0, -s * 0.7), Color("#f2994a"))
	for k in [-1, 1]:
		ci.draw_line(c + Vector2(k * s * 0.12, -s * 0.04), c + Vector2(k * s * 0.12, 0), Color("#f2994a"), 3, false)


static func _hedgehog(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var curl := not moving and fmod(t, 9.0) > 6.5  # 停下來偶爾縮成一顆球
	var sp := Color("#7a5a3c")
	var face := Color("#e8c9a0")
	if curl:
		var cc := c + Vector2(0, -s * 0.42)
		for k in 14:
			var a := k * TAU / 14.0
			_tri(ci, cc + Vector2(cos(a - 0.25), sin(a - 0.25)) * s * 0.36, cc + Vector2(cos(a), sin(a)) * s * 0.56, cc + Vector2(cos(a + 0.25), sin(a + 0.25)) * s * 0.36, sp)
		_ell(ci, cc, Vector2(s * 0.4, s * 0.4), sp.lightened(0.1))
		return
	var body := c + Vector2(-f * s * 0.05, -s * 0.36)
	for k in 9:
		var a := PI + k * PI / 8.0
		var d := Vector2(cos(a), sin(a) * 0.9)
		_tri(ci, body + d.rotated(-0.18) * s * 0.36, body + d * s * 0.62, body + d.rotated(0.18) * s * 0.36, sp)
	_ell(ci, body, Vector2(s * 0.52, s * 0.36), sp.lightened(0.08))
	var h := c + Vector2(f * s * 0.45, -s * 0.3)
	_ell(ci, h, Vector2(s * 0.26, s * 0.2), face)
	ci.draw_circle(h + Vector2(f * s * 0.26, s * 0.02), s * 0.06, INK, true, -1.0, false)
	_eye(ci, h + Vector2(f * s * 0.06, -s * 0.06), s * 0.05, t)
	var step := sin(t * 12.0) * s * 0.06 if moving else 0.0
	for k in 2:
		ci.draw_circle(c + Vector2((k * 0.4 - 0.2) * s + (step if k == 0 else -step), -s * 0.04), s * 0.07, face.darkened(0.2), true, -1.0, false)


static func _squirrel(ci: CanvasItem, c: Vector2, s: float, t: float, f: float) -> void:
	var o := Color("#b0764a")
	var l := Color("#f0d9b5")
	var wag := sin(t * 4.0) * 0.12
	var tb := c + Vector2(-f * s * 0.35, -s * 0.35)
	_ell(ci, tb + Vector2(-f * s * 0.3, -s * (0.55 + wag)), Vector2(s * 0.3, s * 0.55), o)
	_ell(ci, c + Vector2(0, -s * 0.45), Vector2(s * 0.36, s * 0.42), o)
	_ell(ci, c + Vector2(f * s * 0.08, -s * 0.4), Vector2(s * 0.18, s * 0.28), l, false)
	var h := c + Vector2(f * s * 0.18, -s * 0.98)
	_tri(ci, h + Vector2(-s * 0.18, -s * 0.12), h + Vector2(-s * 0.1, -s * 0.42), h + Vector2(0, -s * 0.16), o)
	_tri(ci, h + Vector2(s * 0.18, -s * 0.12), h + Vector2(s * 0.1, -s * 0.42), h + Vector2(0, -s * 0.16), o)
	_ell(ci, h, Vector2(s * 0.28, s * 0.25), o)
	_eye(ci, h + Vector2(s * 0.1 * f, -s * 0.04), s * 0.055, t)
	ci.draw_circle(h + Vector2(s * 0.25 * f, s * 0.06), s * 0.04, INK, true, -1.0, false)
	# 抱著橡實
	var a := c + Vector2(f * s * 0.2, -s * 0.5)
	ci.draw_circle(a, s * 0.1, Color("#c98a45"), true, -1.0, false)
	ci.draw_rect(Rect2(a + Vector2(-s * 0.1, -s * 0.14), Vector2(s * 0.2, s * 0.07)), Color("#6e4529"))


# ================= 人物：小木屋的主人（2026-11-23，之後會做人物設計：換髮型、帽子、衣服顏色） =================

const DEFAULT_LOOK := {"hat": "#7f9a52", "shirt": "#f5c84c", "pants": "#3b6aa0", "hair": "#5a3b22", "skin": "#f6d3b3", "scarf": "#4fa89b"}
const LOOK_POOL := {
	"hat": ["#7f9a52", "#e5484d", "#3b7ddd", "#8dbf5a", "#9b6bd6", "#f2994a", "#4fa89b"],
	"shirt": ["#f5c84c", "#f4f1ea", "#f48fb1", "#8fd3f4", "#a6d96a", "#ecd3a4"],
	"pants": ["#3b6aa0", "#6e4529", "#59617a", "#3f7a54", "#8e5a3a"],
	"hair": ["#5a3b22", "#2a2a2a", "#a8754a", "#e8c070", "#8b3a2a"],
	"skin": ["#f6d3b3", "#e8b894", "#c98f68", "#f9e0c8", "#a8704e"],
	"scarf": ["#4fa89b", "#e8735a", "#f5c84c", "#6baed6", "#e89ab8"],
}


## 用一個字串（朋友的名字、代碼）決定外觀：同一個朋友每次都長一樣
static func look_from(key: String) -> Dictionary:
	var r := RandomNumberGenerator.new()
	r.seed = hash(key + "|look")
	var out := {}
	for k in LOOK_POOL:
		var arr: Array = LOOK_POOL[k]
		out[k] = arr[r.randi_range(0, arr.size() - 1)]
	return out


static func _lc(look: Dictionary, key: String) -> Color:
	return Color(String(look.get(key, DEFAULT_LOOK[key])))


## c = 腳底中心，s = 大約頭的半徑（全身高約 s × 4.2）
## dancing：跟著音樂跳舞（上下彈、左右搖、雙手揮）
## phase：走路相位（弧度，跟著走過的距離）；沒給就用時間
static func person(ci: CanvasItem, c: Vector2, s: float, t: float, face: float = 1.0, moving: bool = false, dancing: bool = false, look: Dictionary = {}, phase: float = -1.0, pose: String = "", act: Dictionary = {}) -> void:  # act：指定動作 {arms, frame, hop}（過關歡呼）
	var skin := _lc(look, "skin")
	var shirt := _lc(look, "shirt")
	var pants := _lc(look, "pants")
	var hair := _lc(look, "hair")
	var hat := _lc(look, "hat")
	var scarf := _lc(look, "scarf")
	var outfit := String(look.get("outfit", ""))
	var head_style := String(look.get("head", ""))
	var acc := String(look.get("acc", ""))
	var hand := String(look.get("hand", ""))  # 配件（2026-11-25）：lightstick 應援棒、redscarf 紅色圍巾
	if hand == "redscarf":
		scarf = Color("#d9343e")
	var girl := String(look.get("body", "")) == "girl"
	if girl:  # 女生版沒自訂顏色時：粉紅毛線帽、紅色吊帶裙
		if not look.has("hat"):
			hat = Color("#f48fb1")
		if not look.has("pants"):
			pants = Color("#d9534f")
	var legs := pants
	if OUTFIT_COLORS.has(outfit):
		var oc: Array = OUTFIT_COLORS[outfit]
		shirt = Color(String(oc[0]))
		pants = skin if String(oc[1]) == "skin" else Color(String(oc[1]))
		legs = pants
	elif girl:
		legs = Color("#fffaf0")  # 吊帶裙配白色褲襪
	if PixelPerson.enabled:  # 像素風（--pixel）：改畫手點的像素人物
		# 2026-11-25 開發者：「人物走動、跳舞方式很奇怪」——
		# 走路：一步分四格（站、抬左腳、站、抬右腳），臉朝前進方向；跳舞：左右手輪流舉高、第四拍兩手一起，腳跟著踏
		var wp0 := phase if phase >= 0.0 else t * 8.0
		var frame := 0
		var arms := 0
		var hop := 0
		if moving:
			# 2026-11-25 開發者：「人物走路還是很詭異」——原本照小屋的步幅約 0.7 秒才換一次腳，像定格滑行；
			# 像素版改成步伐快 5 倍（一般速度約 0.14 秒換一格），抬腳那一格身體往上彈一格
			var f4 := posmod(int(floorf(wp0 * 5.0 / (PI * 0.5))), 4)
			frame = [0, 1, 0, 2][f4]
			hop = f4 % 2
		elif dancing:
			var beat := int(floorf(t * 5.2 / PI))
			arms = 3 if posmod(beat, 4) == 3 else (1 if posmod(beat, 2) == 0 else 2)
			frame = 0 if arms == 3 else (2 if arms == 1 else 1)
			hop = 1 if absf(sin(t * 5.2)) > 0.6 else 0
		elif not act.is_empty():
			arms = act["arms"]
			frame = act["frame"]
			hop = act["hop"]
		PixelPerson.draw(ci, c, maxf(1.0, roundf(s * 0.14)), face, frame, hop, girl, outfit, head_style, acc,
			{"skin": skin, "hair": hair, "hat": hat, "shirt": shirt, "pants": pants, "scarf": scarf}, pose != "lie", moving, arms, hand, pose)
		return
	_shadow(ci, c, s * 0.9)
	var wp := phase if phase >= 0.0 else t * 8.0
	var bob := 0.0
	var sway := 0.0
	if dancing:
		# 跳舞：兩拍一次的上下彈＋左右搖（約 100 BPM）
		bob = absf(sin(t * 5.2)) * s * 0.3
		sway = sin(t * 2.6) * s * 0.22
	elif moving:
		bob = absf(cos(wp)) * s * 0.1  # 每一步身體上下一次
	var b := c + Vector2(sway, -bob)
	# 腳：前後擺、往前的那隻腳抬起來；站著時併攏
	for k in 2:
		var sgn := 1.0 if k == 0 else -1.0
		var swing := sin(wp) * sgn if moving else (sin(t * 5.2) * sgn * 0.5 if dancing else 0.0)
		var hip := Vector2(b.x + (k * 0.44 - 0.22) * s, b.y - s * 1.3)
		var foot := Vector2(hip.x + face * swing * s * 0.4, c.y - s * 0.12 - maxf(0.0, swing) * s * 0.22)
		var lc := legs.darkened(0.08 * k)
		ci.draw_line(hip, foot, INK, s * 0.42, false)
		ci.draw_line(hip, foot, lc, s * 0.3, false)
		ci.draw_circle(foot, s * 0.15, lc, true, -1.0, false)
		var shoe := foot + Vector2(face * s * 0.08, s * 0.02)
		_ell(ci, shoe, Vector2(s * 0.27, s * 0.15), Color("#6b4428") if k == 0 else Color("#5a3820"))
		ci.draw_line(shoe + Vector2(-s * 0.14, -s * 0.06), shoe + Vector2(s * 0.12, -s * 0.06), Color(1, 1, 1, 0.25), maxf(1.0, s * 0.04), false)
	# 女生版：長頭髮垂在背後（畫在身體前面＝在身體後面）
	if girl:
		_long_hair(ci, b + Vector2(0, -s * 3.05), s, face, hair, t)
	# 身體（吊帶褲／女生是吊帶裙；換上服裝時改畫服裝）
	var torso := Rect2(b + Vector2(-s * 0.55, -s * 2.45), Vector2(s * 1.1, s * 1.25))
	if outfit != "":
		_outfit_body(ci, outfit, torso, s, face, shirt, pants)
	elif girl:
		_pinafore(ci, torso, s, shirt, pants)
	else:
		_overalls(ci, torso, s, shirt, pants)
	_arms(ci, torso, s, t, face, moving, dancing, wp, shirt, skin)
	if hand == "lightstick":  # 應援棒：立在身體前面那一側
		var sx := torso.get_center().x + face * torso.size.x * 0.62
		var sb := Vector2(sx, torso.end.y - s * 0.1)
		ci.draw_line(sb, sb + Vector2(0, -s * 0.35), Color("#2a2a30"), s * 0.2, false)
		ci.draw_circle(sb + Vector2(0, -s * 0.85), s * 0.5, Color(1.0, 0.45, 0.72, 0.25), true, -1.0, false)
		ci.draw_line(sb + Vector2(0, -s * 0.35), sb + Vector2(0, -s * 1.3), Color("#ff6fae"), s * 0.26, false)
		ci.draw_line(sb + Vector2(0, -s * 0.4), sb + Vector2(0, -s * 1.25), Color("#fff6c8"), s * 0.1, false)
	if outfit == "" or hand == "redscarf":
		# 圍巾（原本的樣子才有）
		var tail := Rect2(torso.position + Vector2(torso.size.x * (0.22 if face > 0 else 0.56), s * 0.08), Vector2(s * 0.24, s * 0.55))
		ci.draw_rect(tail, scarf.darkened(0.1))
		ci.draw_rect(tail, INK, false, maxf(1.0, s * 0.05))
		for k in 2:
			ci.draw_line(Vector2(tail.position.x + s * 0.05 + k * s * 0.12, tail.end.y), Vector2(tail.position.x + s * 0.05 + k * s * 0.12, tail.end.y + s * 0.1), scarf.darkened(0.1), maxf(1.5, s * 0.06), false)
		_ell(ci, torso.position + Vector2(torso.size.x * 0.5, s * 0.02), Vector2(torso.size.x * 0.5 + s * 0.06, s * 0.17), scarf)
	# 頭
	var h := b + Vector2(0, -s * 3.05)
	if girl:
		_front_locks(ci, h, s, face, hair, t)
	if outfit == "hoodie":  # 帽 T 的帽子攤在肩膀上（不畫外框，避免脖子出現一圈）
		_ell(ci, h + Vector2(-face * s * 0.18, s * 0.66), Vector2(s * 0.62, s * 0.22), shirt.darkened(0.12), false)
	_head(ci, h, s, t, c, face, skin, hair, hat, head_style, acc, girl)
	# 跳舞時飄出音符
	if dancing:
		for k in 2:
			var ph := fmod(t * 0.8 + k * 0.5, 1.0)
			var np := h + Vector2(s * (0.9 + ph * 0.5) * (1 if k == 0 else -1), -s * (0.6 + ph * 1.2))
			var col := Color(0.35, 0.23, 0.13, 1.0 - ph)
			ci.draw_circle(np, s * 0.13, col, true, -1.0, false)
			ci.draw_line(np + Vector2(s * 0.11, 0), np + Vector2(s * 0.11, -s * 0.42), col, 2, false)


## 女生版的長髮：從頭後面垂到肩膀下面，髮尾微捲
## 女生版長髮（2026-11-24 第三版）：順著頭形往下垂、肩膀處微微散開，髮尾是幾束長短不一的尖髮；
## 前面另有兩束垂在肩膀上（_front_locks），走路時髮尾輕輕晃
static func _long_hair(ci: CanvasItem, h: Vector2, s: float, face: float, hair: Color, t: float = 0.0) -> void:
	var lw := maxf(1.5, s * 0.06)
	var cx := h.x - face * s * 0.04
	var sway := sin(t * 3.0) * s * 0.04
	# 右半邊的輪廓（x 用 ±鏡像），從頭頂側邊一路到髮尾中間
	var side := [Vector2(0.72, -0.2), Vector2(0.82, 0.15), Vector2(0.88, 0.55), Vector2(0.92, 0.95), Vector2(0.9, 1.25)]
	var tips := [Vector2(0.9, 1.25), Vector2(0.8, 1.5), Vector2(0.66, 1.3), Vector2(0.5, 1.56), Vector2(0.34, 1.34), Vector2(0.16, 1.5), Vector2(0.0, 1.36)]
	var pts := PackedVector2Array()
	for v in side:  # 右邊往下
		pts.append(Vector2(cx + s * v.x, h.y + s * v.y))
	for i in range(1, tips.size()):  # 髮尾右 → 中
		var v: Vector2 = tips[i]
		pts.append(Vector2(cx + s * v.x + sway * v.y, h.y + s * v.y))
	for i in range(tips.size() - 2, 0, -1):  # 髮尾中 → 左（鏡像，長短錯開一點）
		var v: Vector2 = tips[i]
		pts.append(Vector2(cx - s * v.x + sway * v.y, h.y + s * (v.y + (0.06 if i % 2 == 0 else -0.04))))
	for i in range(side.size() - 1, -1, -1):  # 左邊往上
		var v: Vector2 = side[i]
		pts.append(Vector2(cx - s * v.x, h.y + s * v.y))
	_poly(ci,pts, hair)
	pts.append(pts[0])
	ci.draw_polyline(pts, INK, lw, false)
	# 髮絲線條
	for k in [-1, 1]:
		for j in 2:
			var x0: float = cx + k * s * (0.62 + j * 0.16)
			ci.draw_line(Vector2(x0, h.y + s * 0.5), Vector2(x0 + k * s * 0.04 + sway, h.y + s * (1.2 + j * 0.1)), hair.darkened(0.22), maxf(1.0, s * 0.04), false)


## 垂在肩膀前面的兩束頭髮（畫在身體、手臂之後，頭之前）
static func _front_locks(ci: CanvasItem, h: Vector2, s: float, face: float, hair: Color, t: float = 0.0) -> void:
	var lw := maxf(1.5, s * 0.055)
	var cx := h.x + face * s * 0.06
	var sway := sin(t * 3.0 + 1.0) * s * 0.03
	for k in [-1, 1]:
		var lock := [Vector2(0.5, 0.0), Vector2(0.74, 0.1), Vector2(0.8, 0.55), Vector2(0.78, 0.95), Vector2(0.66, 1.3),
			Vector2(0.62, 1.0), Vector2(0.58, 0.6), Vector2(0.52, 0.3)]
		var pts := PackedVector2Array()
		for v in lock:
			pts.append(Vector2(cx + k * s * v.x + sway * v.y, h.y + s * v.y))
		_poly(ci,pts, hair)
		pts.append(pts[0])
		ci.draw_polyline(pts, INK, lw, false)
		ci.draw_line(Vector2(cx + k * s * 0.68, h.y + s * 0.4), Vector2(cx + k * s * 0.68 + sway, h.y + s * 1.0), hair.darkened(0.22), maxf(1.0, s * 0.035), false)


## 女生的小髮夾：別在分線那一側的瀏海上
static func _ribbons(ci: CanvasItem, h: Vector2, s: float, face: float) -> void:
	var c := h + Vector2(-face * s * 0.36, -s * 0.36)
	var d := Vector2(s * 0.16, -s * 0.07)
	var n := Vector2(s * 0.035, s * 0.08)
	var clip := PackedVector2Array([c - d - n, c + d - n, c + d + n, c - d + n])
	_poly(ci,clip, Color("#e5484d"))
	clip.append(clip[0])
	ci.draw_polyline(clip, INK, maxf(1.0, s * 0.04), false)
	ci.draw_circle(c + d * 0.5, s * 0.04, Color("#fffaf0"), true, -1.0, false)


## 女生版的吊帶裙：上衣＋吊帶＋A 字裙
static func _pinafore(ci: CanvasItem, torso: Rect2, s: float, shirt: Color, skirt: Color) -> void:
	var x0 := torso.position.x
	var y0 := torso.position.y
	var w := torso.size.x
	var hh := torso.size.y
	var lw := maxf(1.5, s * 0.08)
	_body_fill(ci, torso, s, shirt)
	_body_line(ci, torso, s)
	var sk := PackedVector2Array([Vector2(x0 + w * 0.05, y0 + hh * 0.45), Vector2(x0 + w * 0.95, y0 + hh * 0.45),
		Vector2(x0 + w + s * 0.28, y0 + hh + s * 0.35), Vector2(x0 - s * 0.28, y0 + hh + s * 0.35)])
	_poly(ci,sk, skirt)
	sk.append(sk[0])
	ci.draw_polyline(sk, INK, lw, false)
	for k in [0.25, 0.75]:
		ci.draw_line(Vector2(x0 + w * k, y0), Vector2(x0 + w * k, y0 + hh * 0.48), skirt, s * 0.14, false)
		ci.draw_circle(Vector2(x0 + w * k, y0 + hh * 0.46), s * 0.07, Color("#fffaf0"), true, -1.0, false)
	# 裙擺白色滾邊
	ci.draw_line(Vector2(x0 - s * 0.24, y0 + hh + s * 0.28), Vector2(x0 + w + s * 0.24, y0 + hh + s * 0.28), Color("#fffaf0"), maxf(1.5, s * 0.08), false)


static func _overalls(ci: CanvasItem, torso: Rect2, s: float, shirt: Color, pants: Color) -> void:
	_body_fill(ci, torso, s, shirt)
	# 下半身（褲子）：跟著身體輪廓往下收
	var x0 := torso.position.x
	var x1 := torso.end.x
	var ym := torso.position.y + torso.size.y * 0.5
	_poly(ci,PackedVector2Array([Vector2(x0 + s * 0.02, ym), Vector2(x1 - s * 0.02, ym),
		Vector2(x1 - s * 0.05, torso.end.y), Vector2(x0 + s * 0.05, torso.end.y)]), pants)
	ci.draw_rect(Rect2(Vector2(x0 + torso.size.x * 0.3, ym - s * 0.22), Vector2(torso.size.x * 0.4, s * 0.26)), pants)  # 胸前口袋布
	ci.draw_rect(Rect2(Vector2(x0 + torso.size.x * 0.38, ym - s * 0.14), Vector2(torso.size.x * 0.24, s * 0.14)), pants.darkened(0.12))
	ci.draw_line(torso.position + Vector2(s * 0.25, 0), torso.position + Vector2(s * 0.25, torso.size.y * 0.55), pants, s * 0.14, false)
	ci.draw_line(torso.position + Vector2(s * 0.85, 0), torso.position + Vector2(s * 0.85, torso.size.y * 0.55), pants, s * 0.14, false)
	ci.draw_circle(torso.position + Vector2(s * 0.25, torso.size.y * 0.52), s * 0.07, Color("#f5c84c"), true, -1.0, false)
	ci.draw_circle(torso.position + Vector2(s * 0.85, torso.size.y * 0.52), s * 0.07, Color("#f5c84c"), true, -1.0, false)
	_body_line(ci, torso, s)


## 身體輪廓：圓肩、腰部稍微收（2026-11-24 取代原本的方塊）
static func _body_poly(torso: Rect2, s: float) -> PackedVector2Array:
	var r := s * 0.3
	var x0 := torso.position.x
	var x1 := torso.end.x
	var y0 := torso.position.y
	var y1 := torso.end.y
	var pts := PackedVector2Array()
	for k in 7:  # 左肩
		var a := PI + k * (PI * 0.5) / 6.0
		pts.append(Vector2(x0 + r, y0 + r) + Vector2(cos(a), sin(a)) * r)
	for k in 7:  # 右肩
		var a := PI * 1.5 + k * (PI * 0.5) / 6.0
		pts.append(Vector2(x1 - r, y0 + r) + Vector2(cos(a), sin(a)) * r)
	pts.append(Vector2(x1 - s * 0.05, y1))
	pts.append(Vector2(x0 + s * 0.05, y1))
	return pts


static func _body_fill(ci: CanvasItem, torso: Rect2, s: float, col: Color) -> void:
	_poly(ci,_body_poly(torso, s), col)
	# 背光那一側淡淡的陰影
	ci.draw_rect(Rect2(torso.end.x - s * 0.2, torso.position.y + s * 0.3, s * 0.15, torso.size.y - s * 0.3), Color(0, 0, 0, 0.06))


static func _body_line(ci: CanvasItem, torso: Rect2, s: float) -> void:
	var pts := _body_poly(torso, s)
	pts.append(pts[0])
	ci.draw_polyline(pts, INK, maxf(1.5, s * 0.08), false)


## 手：走路擺動；跳舞時舉起來揮（袖子顏色＝上衣）
static func _arms(ci: CanvasItem, torso: Rect2, s: float, t: float, face: float, moving: bool, dancing: bool, wp: float, shirt: Color, skin: Color) -> void:
	var sh_l := torso.position + Vector2(s * 0.08, s * 0.26)
	var sh_r := torso.position + Vector2(torso.size.x - s * 0.08, s * 0.26)
	var hand_l: Vector2
	var hand_r: Vector2
	if dancing:
		var wave := sin(t * 5.2)
		hand_l = sh_l + Vector2(-s * 0.6, -s * (0.7 + 0.4 * wave))
		hand_r = sh_r + Vector2(s * 0.6, -s * (0.7 - 0.4 * wave))
	else:
		# 手和腳反向擺（左腳往前時右手往前）
		var sw := sin(wp) * face * s * 0.32 if moving else 0.0
		hand_l = sh_l + Vector2(-s * 0.12 - sw, s * 0.85)
		hand_r = sh_r + Vector2(s * 0.12 + sw, s * 0.85)
	for pair in [[sh_l, hand_l], [sh_r, hand_r]]:
		var a: Vector2 = pair[0]
		var hnd: Vector2 = pair[1]
		var cuff := a.lerp(hnd, 0.82)
		ci.draw_line(a, cuff, INK, s * 0.38, false)
		ci.draw_circle(a, s * 0.19, INK, true, -1.0, false)
		ci.draw_line(a, cuff, shirt.darkened(0.06), s * 0.28, false)
		ci.draw_circle(a, s * 0.14, shirt.darkened(0.06), true, -1.0, false)
		ci.draw_circle(hnd, s * 0.17, INK, true, -1.0, false)
		ci.draw_circle(hnd, s * 0.13, skin, true, -1.0, false)


## 頭：頭髮、臉、表情、頭飾、臉飾
static func _head(ci: CanvasItem, h: Vector2, s: float, t: float, c: Vector2, face: float, skin: Color, hair: Color, hat: Color, head_style: String, acc: String, girl: bool = false) -> void:
	if head_style == "bunny":  # 兔耳畫在頭後面
		for k in [-1, 1]:
			var ec := h + Vector2(k * s * 0.3, -s * 1.15)
			_ell(ci, ec, Vector2(s * 0.17, s * 0.5), Color("#fffaf0"))
			_ell(ci, ec + Vector2(0, s * 0.05), Vector2(s * 0.08, s * 0.36), Color("#f7b6cc"), false)
	if head_style == "witch":  # 巫師帽的帽簷在頭後面也看得到
		_ell(ci, h + Vector2(0, -s * 0.42), Vector2(s * 1.05, s * 0.2), Color("#5b3f8c"))
	# 頭髮在臉的後面：後腦勺露出一點，像短髮（只到耳朵高度，不會在下巴、脖子露出一圈棕色）
	var hc := h + Vector2(-face * s * 0.06, s * 0.02) if girl else h + Vector2(-face * s * 0.1, -s * 0.04)
	var back := PackedVector2Array()
	var span := 1.2 if girl else 1.08
	for k in 17:
		var a := PI * (1.5 - span * 0.5) + k * (PI * span) / 16.0
		back.append(hc + Vector2(cos(a) * s * (0.76 if girl else 0.72), sin(a) * s * (0.78 if girl else 0.76)))
	_poly(ci,back, hair)
	ci.draw_polyline(back, INK, maxf(1.5, s * 0.06), false)
	var fc := h + Vector2(face * s * 0.06, 0)
	for k in [-1, 1]:  # 耳朵
		ci.draw_circle(fc + Vector2(k * s * 0.64, s * 0.08), s * 0.16, INK, true, -1.0, false)
		ci.draw_circle(fc + Vector2(k * s * 0.64, s * 0.08), s * 0.11, skin.darkened(0.05), true, -1.0, false)
	ci.draw_circle(fc, s * 0.7, INK, true, -1.0, false)
	ci.draw_circle(fc, s * 0.65, skin, true, -1.0, false)
	# 眼睛、腮紅、嘴
	var blink := fmod(t + c.x * 0.01, 3.9) < 0.12
	for k in [-1, 1]:
		var e := h + Vector2(face * s * 0.12 + k * s * 0.24, s * 0.02)
		if blink:
			ci.draw_line(e - Vector2(s * 0.07, 0), e + Vector2(s * 0.07, 0), INK, 2, false)
		else:
			ci.draw_circle(e, s * 0.09, INK, true, -1.0, false)
			ci.draw_circle(e + Vector2(s * 0.03, -s * 0.03), s * 0.03, Color("#fffaf0"), true, -1.0, false)  # 眼睛亮點
			if girl:  # 睫毛：眼睛外側往上翹一筆
				var out := e + Vector2(k * s * 0.07, -s * 0.03)
				ci.draw_line(out, out + Vector2(k * s * 0.08, -s * 0.07), INK, maxf(1.0, s * 0.04), false)
		if not girl:  # 男生：粗一點的眉毛
			ci.draw_line(e + Vector2(-s * 0.09, -s * 0.16 - k * face * s * 0.01), e + Vector2(s * 0.09, -s * 0.17 + k * face * s * 0.01), INK, maxf(2.0, s * 0.07), false)
		ci.draw_circle(e + Vector2(0, s * 0.2), s * 0.1, Color(1.0, 0.55, 0.55, 0.18 if not girl else 0.5), true, -1.0, false)
	ci.draw_circle(h + Vector2(face * s * 0.16, s * 0.13), s * 0.04, skin.darkened(0.18), true, -1.0, false)  # 小鼻子
	ci.draw_arc(h + Vector2(face * s * 0.12, s * 0.24), s * 0.13, 0.3, PI - 0.3, 8, INK, maxf(1.5, s * 0.06), false)
	if head_style != "" and head_style != "beanie":
		_headwear(ci, h, s, t, face, hair, head_style, girl)
		if girl and head_style in ["bare", "cat", "bunny"]:
			_ribbons(ci, h, s, face)
		_face_acc(ci, h, s, face, acc)  # 臉飾畫在瀏海、帽簷之上
		return
	# 毛線帽＋毛球（原本的頭飾）
	# 瀏海先畫，帽子蓋在上面，只露出帽緣下的髮尾（2026-11-23 改：原本瀏海是幾顆圓蓋住眼睛）
	_hair_front(ci, h, s, face, hair, girl, false)
	var cap := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12.0
		cap.append(h + Vector2(cos(a) * s * 0.72, sin(a) * s * 0.7 - s * 0.36))
	_poly(ci,cap, hat)
	cap.append(cap[0])
	ci.draw_polyline(cap, INK, maxf(1.5, s * 0.05), false)
	var band := Rect2(h + Vector2(-s * 0.76, -s * 0.46), Vector2(s * 1.52, s * 0.24))
	ci.draw_rect(band, hat.darkened(0.15))
	for k in 6:
		var x := band.position.x + s * 0.13 + k * s * 0.25
		ci.draw_line(Vector2(x, band.position.y + 2), Vector2(x, band.end.y - 2), hat.darkened(0.3), 1.5, false)
	ci.draw_rect(band, INK, false, maxf(1.5, s * 0.05))
	ci.draw_circle(h + Vector2(0, -s * 1.08), s * 0.2, Color("#fffaf0"), true, -1.0, false)
	_face_acc(ci, h, s, face, acc)


# ================= 人物時裝（2026-11-23）：服裝、頭飾、臉飾 =================
## 服裝的上衣色、褲子色（"skin" = 露出腿，例如洋裝）
const OUTFIT_COLORS := {
	"hoodie": ["#8fc1ea", "#59617a"], "dress": ["#f48fb1", "skin"], "sailor": ["#fbfaf2", "#2f4a7a"],
	"raincoat": ["#f5c84c", "#3b6aa0"], "yukata": ["#6baed6", "#6baed6"], "suit": ["#34466e", "#2a3858"],
	"chef": ["#fbfaf2", "#59617a"], "knight": ["#c3cad3", "#8f99a6"],
	# 2026-11-25 新增
	"pajama": ["#a8d0f0", "#a8d0f0"], "sport": ["#e5484d", "#2f4a7a"], "explorer": ["#c9a86a", "#6b5a3a"],
	"coat": ["#a0683c", "#4a3a30"], "robe": ["#6a4aa0", "#6a4aa0"],
}


static func _outfit_body(ci: CanvasItem, style: String, tr_: Rect2, s: float, face: float, shirt: Color, pants: Color) -> void:
	var x0 := tr_.position.x
	var y0 := tr_.position.y
	var w := tr_.size.x
	var hh := tr_.size.y
	var lw := maxf(1.5, s * 0.08)
	var white := Color("#fffaf0")
	match style:
		"hoodie":
			_body_fill(ci, tr_, s, shirt)
			ci.draw_rect(Rect2(x0 + w * 0.18, y0 + hh * 0.58, w * 0.64, hh * 0.26), shirt.darkened(0.1))
			for k in [0.38, 0.62]:
				ci.draw_line(Vector2(x0 + w * k, y0), Vector2(x0 + w * k, y0 + hh * 0.32), white, maxf(1.0, s * 0.05), false)
			_body_line(ci, tr_, s)
		"dress":
			var skirt := PackedVector2Array([Vector2(x0, y0 + hh * 0.5), Vector2(x0 + w, y0 + hh * 0.5),
				Vector2(x0 + w + s * 0.35, y0 + hh + s * 0.45), Vector2(x0 - s * 0.35, y0 + hh + s * 0.45)])
			_poly(ci,skirt, shirt.darkened(0.06))
			skirt.append(skirt[0])
			ci.draw_polyline(skirt, INK, lw, false)
			ci.draw_rect(Rect2(x0, y0, w, hh * 0.55), shirt)
			ci.draw_rect(Rect2(x0, y0, w, hh * 0.55), INK, false, lw)
			ci.draw_line(Vector2(x0, y0 + hh * 0.52), Vector2(x0 + w, y0 + hh * 0.52), white, maxf(1.5, s * 0.08), false)
			for k in [-1, 1]:
				ci.draw_circle(Vector2(x0 + w * 0.5 + k * s * 0.14, y0 + s * 0.05), s * 0.14, white, true, -1.0, false)
		"sailor":
			_body_fill(ci, tr_, s, shirt)
			ci.draw_rect(Rect2(x0, y0 + hh * 0.75, w, hh * 0.25), pants)
			_poly(ci,PackedVector2Array([Vector2(x0, y0), Vector2(x0 + w, y0), Vector2(x0 + w, y0 + hh * 0.22),
				Vector2(x0 + w * 0.5, y0 + hh * 0.5), Vector2(x0, y0 + hh * 0.22)]), Color("#2f4a7a"))
			_poly(ci,PackedVector2Array([Vector2(x0 + w * 0.3, y0), Vector2(x0 + w * 0.7, y0), Vector2(x0 + w * 0.5, y0 + hh * 0.32)]), white)
			_tri(ci, Vector2(x0 + w * 0.36, y0 + hh * 0.42), Vector2(x0 + w * 0.64, y0 + hh * 0.42), Vector2(x0 + w * 0.5, y0 + hh * 0.66), Color("#e5484d"))
			_body_line(ci, tr_, s)
		"raincoat":
			var coat := Rect2(x0 - s * 0.08, y0, w + s * 0.16, hh + s * 0.5)
			ci.draw_rect(coat, shirt)
			ci.draw_line(Vector2(x0 + w * 0.5, y0), Vector2(x0 + w * 0.5, coat.end.y), shirt.darkened(0.2), maxf(1.0, s * 0.05), false)
			for k in 3:
				ci.draw_circle(Vector2(x0 + w * 0.5 + face * s * 0.12, y0 + hh * (0.25 + k * 0.3)), s * 0.06, Color("#3b6aa0"), true, -1.0, false)
			ci.draw_rect(coat, INK, false, lw)
		"yukata":
			var robe := Rect2(x0, y0, w, hh + s * 0.95)
			ci.draw_rect(robe, shirt)
			for k in 6:
				ci.draw_circle(Vector2(x0 + w * (0.2 + 0.3 * (k % 3)), y0 + hh * 0.2 + (k / 3) * s * 1.1 + (k % 2) * s * 0.2), s * 0.06, white, true, -1.0, false)
			ci.draw_line(Vector2(x0 + w * 0.15, y0), Vector2(x0 + w * 0.6, y0 + hh * 0.48), white, maxf(1.5, s * 0.08), false)
			ci.draw_line(Vector2(x0 + w * 0.85, y0), Vector2(x0 + w * 0.45, y0 + hh * 0.4), white, maxf(1.5, s * 0.08), false)
			ci.draw_rect(Rect2(x0, y0 + hh * 0.5, w, hh * 0.24), Color("#e8735a"))
			ci.draw_rect(Rect2(x0 - face * s * 0.1 + (w * 0.1 if face < 0 else w * 0.7), y0 + hh * 0.46, s * 0.3, hh * 0.32), Color("#f5c84c"))
			ci.draw_rect(robe, INK, false, lw)
		"suit":
			_body_fill(ci, tr_, s, shirt)
			_poly(ci,PackedVector2Array([Vector2(x0 + w * 0.28, y0), Vector2(x0 + w * 0.72, y0), Vector2(x0 + w * 0.5, y0 + hh * 0.55)]), white)
			_poly(ci,PackedVector2Array([Vector2(x0 + w * 0.44, y0 + hh * 0.06), Vector2(x0 + w * 0.56, y0 + hh * 0.06),
				Vector2(x0 + w * 0.58, y0 + hh * 0.42), Vector2(x0 + w * 0.5, y0 + hh * 0.52), Vector2(x0 + w * 0.42, y0 + hh * 0.42)]), Color("#d9443f"))
			for k in 2:
				ci.draw_circle(Vector2(x0 + w * 0.5, y0 + hh * (0.66 + k * 0.16)), s * 0.05, Color("#c9a227"), true, -1.0, false)
			_body_line(ci, tr_, s)
		"chef":
			_body_fill(ci, tr_, s, shirt)
			ci.draw_rect(Rect2(x0 + w * 0.2, y0 - s * 0.04, w * 0.6, s * 0.18), shirt.darkened(0.06))
			for row in 3:
				for col in 2:
					ci.draw_circle(Vector2(x0 + w * (0.35 + col * 0.3), y0 + hh * (0.3 + row * 0.22)), s * 0.05, Color("#8a8f99"), true, -1.0, false)
			_body_line(ci, tr_, s)
		"knight":
			_body_fill(ci, tr_, s, shirt)
			for k in 3:
				ci.draw_line(Vector2(x0, y0 + hh * (0.3 + k * 0.22)), Vector2(x0 + w, y0 + hh * (0.3 + k * 0.22)), shirt.darkened(0.18), maxf(1.0, s * 0.05), false)
			var em := Vector2(x0 + w * 0.5, y0 + hh * 0.38)
			_poly(ci,PackedVector2Array([em + Vector2(-s * 0.2, -s * 0.18), em + Vector2(s * 0.2, -s * 0.18), em + Vector2(s * 0.2, s * 0.05), em + Vector2(0, s * 0.25), em + Vector2(-s * 0.2, s * 0.05)]), Color("#e8b84a"))
			_body_line(ci, tr_, s)
			for k in [0.0, 1.0]:
				_ell(ci, Vector2(x0 + w * k, y0 + s * 0.12), Vector2(s * 0.24, s * 0.18), shirt.lightened(0.15))
		_:
			_body_fill(ci, tr_, s, shirt)
			_body_line(ci, tr_, s)


## 頭髮頂（沒戴帽子或頭飾不蓋住頭頂時）＋瀏海
## 前面的頭髮（2026-11-23 重畫）：top = true 畫整個頭頂（沒戴帽子）；false 只畫帽緣下露出的瀏海
## 瀏海是一排往下尖的髮束，往臉的方向斜梳、旁分；髮尖停在眉毛上面，不蓋住眼睛
static func _hair_front(ci: CanvasItem, h: Vector2, s: float, face: float, hair: Color, girl: bool, top: bool) -> void:
	# 2026-11-24 重畫：男生短髮貼頭、頭頂幾撮翹髮、斜瀏海、鬢角短露出耳朵；女生圓弧齊瀏海、兩側長髮包住臉
	var lw := maxf(1.5, s * 0.055)
	var cx := h.x + face * s * 0.05
	var pts := PackedVector2Array()
	var side_y := h.y + (s * 0.02 if girl else -s * 0.2)  # 鬢角下緣：男生在耳朵上面
	if top:
		var n := 24
		for k in n + 1:
			var a := PI + k * PI / n  # 左 → 頭頂 → 右
			var r := Vector2(s * 0.73, s * 0.8)
			pts.append(Vector2(cx, h.y - s * 0.08) + Vector2(cos(a) * r.x, sin(a) * r.y))
		if not girl:
			# 男生頭頂偏後的三撮翹髮（各自一個小三角，先畫，頭髮主體蓋住底部）
			for j in 3:
				var a := PI * (1.36 + j * 0.1) if face > 0 else PI * (1.64 - j * 0.1)
				var base := Vector2(cx, h.y - s * 0.08) + Vector2(cos(a) * s * 0.66, sin(a) * s * 0.72)
				var tip := base + Vector2(cos(a) * s * 0.26, sin(a) * s * 0.26) + Vector2(-face * s * 0.1, 0)
				var side := Vector2(-sin(a), cos(a)) * s * 0.11
				var tri := PackedVector2Array([base - side, tip, base + side])
				_poly(ci,tri, hair)
				ci.draw_polyline(tri, INK, lw, false)
	else:
		pts.append(Vector2(cx - s * 0.74, h.y - s * 0.52))
		pts.append(Vector2(cx + s * 0.74, h.y - s * 0.52))
	pts.append(Vector2(cx + s * 0.72, side_y))
	if girl:
		# 旁分瀏海：分線在後側，兩片圓弧往臉的方向蓋過來，停在眉毛上
		var m := 24
		for k in m + 1:
			var u := 1.0 - float(k) / m  # 1 → 0（右到左）
			var x := cx + lerpf(-s * 0.6, s * 0.6, u)
			var toward := u if face > 0 else 1.0 - u  # 0 = 分線那側、1 = 臉的方向
			var y: float
			if toward < 0.3:
				y = lerpf(-0.36, -0.34, toward / 0.3)  # 分線旁邊：短短一小片
			else:
				var q := (toward - 0.3) / 0.7
				y = -0.36 + sin(q * PI) * 0.16 + q * 0.12  # 大片圓弧斜蓋到臉側
			pts.append(Vector2(x, h.y + s * y))
	else:
		# 斜瀏海：從額頭一側斜梳到另一側，靠臉的方向比較長；兩三個小缺口
		var m := 14
		for k in m + 1:
			var u := 1.0 - float(k) / m  # 1 → 0（右到左）
			var x := cx + lerpf(-s * 0.6, s * 0.6, u)
			var toward := u if face > 0 else 1.0 - u  # 0 = 後面、1 = 臉的方向
			var y := h.y - s * lerpf(0.36, 0.2, toward)
			if k in [4, 9]:
				y -= s * 0.08  # 缺口
			pts.append(Vector2(x, y))
	pts.append(Vector2(cx - s * 0.72, side_y))
	_poly(ci,pts, hair)
	pts.append(pts[0])
	ci.draw_polyline(pts, INK, lw, false)
	if top:  # 頭頂的光澤
		ci.draw_arc(Vector2(cx - face * s * 0.15, h.y - s * 0.52), s * 0.22, PI * 1.15, PI * 1.55, 6, hair.lightened(0.28), maxf(1.5, s * 0.06), false)


static func _headwear(ci: CanvasItem, h: Vector2, s: float, t: float, face: float, hair: Color, style: String, girl: bool = false) -> void:
	_hair_front(ci, h, s, face, hair, girl, style in ["bare", "bunny", "cat", "flower", "bow", "crown", "headphones", "halo"])
	match style:
		# 2026-11-25 新增（像素模式另外畫在 pixel_person.gd）
		"beret":
			_ell(ci, h + Vector2(-face * s * 0.08, -s * 0.5), Vector2(s * 0.78, s * 0.3), Color("#c8402e"))
			ci.draw_circle(h + Vector2(0, -s * 0.84), s * 0.07, Color("#8f2c22"), true, -1.0, false)
		"santa":
			_tri(ci, h + Vector2(-s * 0.62, -s * 0.42), h + Vector2(face * s * 0.75, -s * 1.5), h + Vector2(s * 0.62, -s * 0.42), Color("#e5484d"))
			ci.draw_rect(Rect2(h + Vector2(-s * 0.68, -s * 0.58), Vector2(s * 1.36, s * 0.22)), Color("#fffaf0"))
			ci.draw_circle(h + Vector2(face * s * 0.75, -s * 1.5), s * 0.14, Color("#fffaf0"), true, -1.0, false)
		"frog":
			var fdome := PackedVector2Array()
			for k in 13:
				var a := PI + k * PI / 12.0
				fdome.append(h + Vector2(cos(a) * s * 0.74, sin(a) * s * 0.72 - s * 0.12))
			_poly(ci, fdome, Color("#5fae58"))
			for k in [-1, 1]:
				var ec := h + Vector2(k * s * 0.38, -s * 0.85)
				ci.draw_circle(ec, s * 0.2, Color("#5fae58"), true, -1.0, false)
				ci.draw_circle(ec, s * 0.12, Color("#fffaf0"), true, -1.0, false)
				ci.draw_circle(ec, s * 0.06, INK, true, -1.0, false)
		"headphones":
			ci.draw_arc(h + Vector2(0, -s * 0.1), s * 0.78, PI + 0.2, TAU - 0.2, 16, Color("#2a2a30"), s * 0.12, false)
			for k in [-1, 1]:
				_ell(ci, h + Vector2(k * s * 0.74, 0.0), Vector2(s * 0.14, s * 0.24), Color("#e5484d"))
		"halo":
			ci.draw_arc(h + Vector2(0, -s * 1.1), s * 0.42, 0, TAU, 20, Color("#f2c037"), s * 0.1, false)
		"bunny":
			ci.draw_arc(h, s * 0.7, PI + 0.35, TAU - 0.35, 14, Color("#f7b6cc"), s * 0.13, false)
		"cat":
			for k in [-1, 1]:
				var ec := h + Vector2(k * s * 0.42, -s * 0.55)
				_tri(ci, ec + Vector2(-s * 0.2, s * 0.12), ec + Vector2(k * s * 0.08, -s * 0.32), ec + Vector2(s * 0.2, s * 0.12), Color("#3a3030"))
				_poly(ci,PackedVector2Array([ec + Vector2(-s * 0.1, s * 0.08), ec + Vector2(k * s * 0.05, -s * 0.18), ec + Vector2(s * 0.1, s * 0.08)]), Color("#f7b6cc"))
		"flower":
			var cols := [Color("#f48fb1"), Color("#fbfaf2"), Color("#f5c84c"), Color("#9b6bd6"), Color("#6baed6")]
			for k in 5:
				var a := PI + 0.45 + k * (PI - 0.9) / 4.0
				var fc := h + Vector2(cos(a) * s * 0.7, sin(a) * s * 0.7)
				for j in 5:
					var pa := j * TAU / 5.0 + t * 0.2
					ci.draw_circle(fc + Vector2(cos(pa), sin(pa)) * s * 0.1, s * 0.09, cols[k], true, -1.0, false)
				ci.draw_circle(fc, s * 0.06, Color("#f2b13a"), true, -1.0, false)
		"bow":
			var bc := h + Vector2(face * s * 0.38, -s * 0.62)
			_tri(ci, bc, bc + Vector2(-s * 0.4, -s * 0.25), bc + Vector2(-s * 0.4, s * 0.25), Color("#e5484d"))
			_tri(ci, bc, bc + Vector2(s * 0.4, -s * 0.25), bc + Vector2(s * 0.4, s * 0.25), Color("#e5484d"))
			for p in [Vector2(-0.28, -0.05), Vector2(0.26, 0.08), Vector2(0.3, -0.1)]:
				ci.draw_circle(bc + p * s, s * 0.04, Color("#fffaf0"), true, -1.0, false)
			_ell(ci, bc, Vector2(s * 0.1, s * 0.12), Color("#c93b3f"))
		"crown":
			var base := h.y - s * 0.55
			var pts := PackedVector2Array([Vector2(h.x - s * 0.45, base), Vector2(h.x - s * 0.45, base - s * 0.4), Vector2(h.x - s * 0.22, base - s * 0.18),
				Vector2(h.x, base - s * 0.5), Vector2(h.x + s * 0.22, base - s * 0.18), Vector2(h.x + s * 0.45, base - s * 0.4), Vector2(h.x + s * 0.45, base)])
			_poly(ci,pts, Color("#f2c037"))
			pts.append(pts[0])
			ci.draw_polyline(pts, INK, maxf(1.5, s * 0.06), false)
			ci.draw_circle(Vector2(h.x, base - s * 0.12), s * 0.07, Color("#e5484d"), true, -1.0, false)
			for k in [-1, 1]:
				ci.draw_circle(Vector2(h.x + k * s * 0.27, base - s * 0.08), s * 0.05, Color("#4f8fd6"), true, -1.0, false)
		"straw":
			_ell(ci, h + Vector2(0, -s * 0.3), Vector2(s * 1.15, s * 0.22), Color("#e8c97a"))
			var dome := PackedVector2Array()
			for k in 13:
				var a := PI + k * PI / 12.0
				dome.append(h + Vector2(cos(a) * s * 0.6, sin(a) * s * 0.5 - s * 0.32))
			_poly(ci,dome, Color("#f0d690"))
			dome.append(dome[0])
			ci.draw_polyline(dome, INK, maxf(1.5, s * 0.06), false)
			ci.draw_rect(Rect2(h + Vector2(-s * 0.6, -s * 0.48), Vector2(s * 1.2, s * 0.14)), Color("#e5484d"))
		"cap":
			var dome := PackedVector2Array()
			for k in 13:
				var a := PI + k * PI / 12.0
				dome.append(h + Vector2(cos(a) * s * 0.74, sin(a) * s * 0.72 - s * 0.12))
			_poly(ci,dome, Color("#5f9e48"))
			dome.append(dome[0])
			ci.draw_polyline(dome, INK, maxf(1.5, s * 0.06), false)
			_ell(ci, h + Vector2(face * s * 0.62, -s * 0.14), Vector2(s * 0.42, s * 0.1), Color("#4a8038"))
			ci.draw_circle(h + Vector2(0, -s * 0.84), s * 0.08, Color("#4a8038"), true, -1.0, false)
		"chef_hat":
			for p in [Vector2(-0.34, -0.88), Vector2(0.34, -0.88), Vector2(0, -1.02)]:
				ci.draw_circle(h + p * s, s * 0.43, INK, true, -1.0, false)
			for p in [Vector2(-0.34, -0.88), Vector2(0.34, -0.88), Vector2(0, -1.02)]:
				ci.draw_circle(h + p * s, s * 0.38, Color("#fffaf0"), true, -1.0, false)
			ci.draw_rect(Rect2(h + Vector2(-s * 0.62, -s * 0.62), Vector2(s * 1.24, s * 0.36)), Color("#fffaf0"))
			ci.draw_rect(Rect2(h + Vector2(-s * 0.62, -s * 0.62), Vector2(s * 1.24, s * 0.36)), INK, false, maxf(1.5, s * 0.06))
		"witch":
			_ell(ci, h + Vector2(0, -s * 0.42), Vector2(s * 1.05, s * 0.2), Color("#5b3f8c"))
			var tip := h + Vector2(face * s * 0.4, -s * 1.85)
			_tri(ci, h + Vector2(-s * 0.55, -s * 0.45), tip, h + Vector2(s * 0.55, -s * 0.45), Color("#6a4aa0"))
			ci.draw_rect(Rect2(h + Vector2(-s * 0.5, -s * 0.66), Vector2(s * 1.0, s * 0.16)), Color("#f2c037"))
			var sc := h + Vector2(face * s * 0.12, -s * 1.05)
			_poly(ci,PackedVector2Array([sc + Vector2(0, -s * 0.14), sc + Vector2(s * 0.05, -s * 0.04), sc + Vector2(s * 0.14, 0), sc + Vector2(s * 0.05, s * 0.04),
				sc + Vector2(0, s * 0.14), sc + Vector2(-s * 0.05, s * 0.04), sc + Vector2(-s * 0.14, 0), sc + Vector2(-s * 0.05, -s * 0.04)]), Color("#f5d76e"))


static func _face_acc(ci: CanvasItem, h: Vector2, s: float, face: float, acc: String) -> void:
	var eyes := [h + Vector2(face * s * 0.12 - s * 0.24, s * 0.02), h + Vector2(face * s * 0.12 + s * 0.24, s * 0.02)]
	var mouth := h + Vector2(face * s * 0.12, s * 0.24)
	match acc:
		"beard":
			beard(ci, h, s, face)
		"glasses":
			for e in eyes:
				ci.draw_arc(e, s * 0.16, 0, TAU, 16, INK, maxf(1.5, s * 0.05), false)
			ci.draw_line(eyes[0] + Vector2(s * 0.16, 0), eyes[1] - Vector2(s * 0.16, 0), INK, maxf(1.5, s * 0.05), false)
		"sunglasses":
			for e in eyes:
				_ell(ci, e, Vector2(s * 0.19, s * 0.13), Color("#2a2a33"))
				ci.draw_line(e + Vector2(-s * 0.1, -s * 0.04), e + Vector2(-s * 0.03, -s * 0.08), Color(1, 1, 1, 0.6), maxf(1.0, s * 0.03), false)
			ci.draw_line(eyes[0] + Vector2(s * 0.18, -s * 0.03), eyes[1] - Vector2(s * 0.18, s * 0.03), INK, maxf(1.5, s * 0.05), false)
		"freckles":
			for e in eyes:
				for p in [Vector2(-0.08, 0.2), Vector2(0.04, 0.24), Vector2(0.1, 0.18)]:
					ci.draw_circle(e + p * s, s * 0.025, Color("#b07a50"), true, -1.0, false)
		"mustache":
			for k in [-1, 1]:
				var mc := mouth + Vector2(k * s * 0.15, -s * 0.09)
				_ell(ci, mc, Vector2(s * 0.17, s * 0.08), Color("#3a2414"), false)
				ci.draw_circle(mc + Vector2(k * s * 0.16, -s * 0.05), s * 0.055, Color("#3a2414"), true, -1.0, false)
		"star":
			var sc: Vector2 = eyes[1 if face > 0 else 0] + Vector2(face * s * 0.05, s * 0.24)
			var pts := PackedVector2Array()
			for k in 10:
				var a := -PI / 2 + k * PI / 5.0
				pts.append(sc + Vector2(cos(a), sin(a)) * s * (0.13 if k % 2 == 0 else 0.055))
			_poly(ci,pts, Color("#f5c84c"))
		"bandage":
			var bc: Vector2 = eyes[0 if face > 0 else 1] + Vector2(0, s * 0.24)
			var d := Vector2(s * 0.22, -s * 0.09)
			var n := Vector2(s * 0.045, s * 0.1)
			_poly(ci,PackedVector2Array([bc - d - n, bc + d - n, bc + d + n, bc - d + n]), Color("#e8b07a"))
			ci.draw_polyline(PackedVector2Array([bc - d - n, bc + d - n, bc + d + n, bc - d + n, bc - d - n]), INK, maxf(1.0, s * 0.03))
			ci.draw_circle(bc, s * 0.04, Color("#c08a5a"), true, -1.0, false)
		"blush":
			for e in eyes:
				_ell(ci, e + Vector2(0, s * 0.22), Vector2(s * 0.12, s * 0.06), Color("#f48fb1"), false)
		"eyepatch":
			ci.draw_line(h + Vector2(-s * 0.66, -s * 0.2), h + Vector2(s * 0.66, -s * 0.14), INK, maxf(1.5, s * 0.05), false)
			_ell(ci, eyes[0 if face > 0 else 1], Vector2(s * 0.16, s * 0.14), Color("#2a2a30"))
		"heartglasses":
			for e in eyes:
				for k in [-1, 1]:
					ci.draw_circle(e + Vector2(k * s * 0.07, -s * 0.04), s * 0.09, Color("#e5484d"), true, -1.0, false)
				_tri(ci, e + Vector2(-s * 0.16, -s * 0.01), e + Vector2(s * 0.16, -s * 0.01), e + Vector2(0, s * 0.16), Color("#e5484d"))
		"mask":
			var r := Rect2(mouth + Vector2(-s * 0.3, -s * 0.13), Vector2(s * 0.6, s * 0.3))
			ci.draw_line(r.position + Vector2(0, s * 0.05), h + Vector2(-s * 0.62, -s * 0.02), Color("#e6e6e6"), maxf(1.0, s * 0.03), false)
			ci.draw_line(r.position + Vector2(r.size.x, s * 0.05), h + Vector2(s * 0.68, -s * 0.02), Color("#e6e6e6"), maxf(1.0, s * 0.03), false)
			ci.draw_rect(r, Color("#fbfbf8"))
			ci.draw_rect(r, Color(0.35, 0.23, 0.13, 0.5), false, maxf(1.0, s * 0.03))
			for k in 2:
				ci.draw_line(r.position + Vector2(s * 0.06, r.size.y * (0.35 + k * 0.3)), r.position + Vector2(r.size.x - s * 0.06, r.size.y * (0.35 + k * 0.3)), Color(0.35, 0.23, 0.13, 0.25), 1.0, false)


# ================= 兌換碼夥伴（2026-11-23） =================
## 貓、柴犬、小老虎共用的四腳動物：body 身體色、belly 肚子色、marks 花紋（stripes 虎紋、calico 三花、空字串 無）

static func _quad(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool, body: Color, belly: Color, marks: String, ear_round: bool, tail_curl: bool) -> void:
	var step := sin(t * 10.0) * s * 0.1 if moving else 0.0
	# 尾巴
	var tb := c + Vector2(-f * s * 0.62, -s * 0.55)
	var wag := sin(t * 4.0) * 0.3
	if tail_curl:
		ci.draw_arc(tb + Vector2(-f * s * 0.05, -s * 0.2), s * 0.2, 0.0, TAU * 0.8, 12, INK, s * 0.2, false)
		ci.draw_arc(tb + Vector2(-f * s * 0.05, -s * 0.2), s * 0.2, 0.0, TAU * 0.8, 12, body, s * 0.14, false)
	else:
		var pts := PackedVector2Array()
		for k in 7:
			var u := k / 6.0
			pts.append(tb + Vector2(-f * s * 0.5 * u, -s * (0.55 + wag) * u * u))
		ci.draw_polyline(pts, INK, s * 0.2, false)
		ci.draw_polyline(pts, body, s * 0.13, false)
		if marks == "stripes":
			for k in [2, 4]:
				ci.draw_circle(pts[k], s * 0.07, INK, true, -1.0, false)
	# 腳
	for k in 4:
		var lx := c.x + (-0.4 + k * 0.27) * s * f + (step if k % 2 == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.4), Vector2(lx, c.y - s * 0.04), INK, s * 0.2, false)
		ci.draw_line(Vector2(lx, c.y - s * 0.4), Vector2(lx, c.y - s * 0.06), body, s * 0.14, false)
	# 身體
	_ell(ci, c + Vector2(0, -s * 0.55), Vector2(s * 0.62, s * 0.3), body)
	_ell(ci, c + Vector2(f * s * 0.08, -s * 0.45), Vector2(s * 0.36, s * 0.15), belly, false)
	match marks:
		"stripes", "soft":
			var col := INK if marks == "stripes" else body.darkened(0.25)
			for k in 3:
				var x := c.x + (-0.3 + k * 0.22) * s * f
				ci.draw_line(Vector2(x, c.y - s * 0.84), Vector2(x - f * s * 0.05, c.y - s * 0.62), col, s * 0.07, false)
		"calico":
			_ell(ci, c + Vector2(-f * s * 0.25, -s * 0.66), Vector2(s * 0.18, s * 0.12), Color("#e8954a"), false)
			_ell(ci, c + Vector2(f * s * 0.1, -s * 0.72), Vector2(s * 0.14, s * 0.1), Color("#3a3030"), false)
	# 頭
	var h := c + Vector2(f * s * 0.55, -s * 0.85)
	for k in [-1, 1]:
		var ex := h + Vector2(k * s * 0.2, -s * 0.18)
		if ear_round:
			ci.draw_circle(ex + Vector2(0, -s * 0.1), s * 0.12, INK, true, -1.0, false)
			ci.draw_circle(ex + Vector2(0, -s * 0.1), s * 0.09, body, true, -1.0, false)
		else:
			_tri(ci, ex + Vector2(-s * 0.12, 0), ex + Vector2(0, -s * 0.28), ex + Vector2(s * 0.12, 0), body)
	_ell(ci, h, Vector2(s * 0.33, s * 0.28), body)
	_ell(ci, h + Vector2(f * s * 0.08, s * 0.1), Vector2(s * 0.18, s * 0.12), belly, false)
	if marks == "calico":
		_ell(ci, h + Vector2(-f * s * 0.15, -s * 0.1), Vector2(s * 0.13, s * 0.12), Color("#e8954a"), false)
	if marks == "stripes" or marks == "soft":
		var col2 := INK if marks == "stripes" else body.darkened(0.25)
		for k in [-1, 0, 1]:
			ci.draw_line(h + Vector2(k * s * 0.1, -s * 0.27), h + Vector2(k * s * 0.08, -s * 0.16), col2, s * 0.05, false)
	for k in [-1, 1]:
		_eye(ci, h + Vector2(f * s * 0.08 + k * s * 0.12, -s * 0.03), s * 0.045, t)
	ci.draw_circle(h + Vector2(f * s * 0.1, s * 0.07), s * 0.035, INK, true, -1.0, false)


static func draw_extra(ci: CanvasItem, kind: String, c: Vector2, s: float, t: float, face: float = 1.0, moving: bool = false, lift: int = 0) -> void:  # lift：跳起來幾格，影子留在地上
	if PixelPerson.enabled and PixelPets.has(kind):  # 像素風（--pixel）
		PixelPets.draw(ci, kind, c, maxf(1.0, roundf(s * 0.1)), t, face, moving, false, lift)
		return
	_shadow(ci, c, s * 0.7)
	var hop := absf(sin(t * 7.0)) * s * 0.1 if moving else 0.0
	var b := c - Vector2(0, hop)
	match kind:
		"cat_orange":
			_quad(ci, b, s, t, face, moving, Color("#f2a35a"), Color("#fff3e0"), "soft", false, false)
		"frog", "pig", "bat", "deer", "penguin", "dragon":  # 新動物只有像素圖，非像素模式先用簡單的四腳動物
			var col: Color = {"frog": Color("#6cbf4a"), "pig": Color("#f7b8c4"), "bat": Color("#6a5a8a"), "deer": Color("#c08a56"), "penguin": Color("#3f4660"), "dragon": Color("#4fb06a")}[kind]
			_quad(ci, b, s, t, face, moving, col, col.lightened(0.5), "soft", false, false)
		"calico":
			_quad(ci, b, s, t, face, moving, Color("#fbf6ee"), Color("#ffffff"), "calico", false, false)
		"shiba":
			_shiba(ci, b, s * 1.05, t, face, moving)
		"tiger":
			_tiger(ci, b, s, t, face, moving)
		"bluesheep":
			_sheep(ci, b, s, t, face, moving)
		"gorilla":
			_gorilla(ci, c, s, t)
		"medjed":
			_medjed(ci, c, s, t, face)


## 柴犬（2026-11-23 重畫）：圓滾滾的身體、立耳（內側奶油色）、白色臉頰與嘴邊（裏白）、
## 捲在背上的尾巴（下面是白的）、短短的鼻子往前凸
static func _shiba(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var fur := Color("#d9893f")
	var cream := Color("#fff3df")
	var step := sin(t * 10.0) * s * 0.09 if moving else 0.0
	# 後腳、前腳（短短的，腳尖白色）
	for k in 4:
		var lx := c.x + (-0.36 + k * 0.24) * s * f + (step if k % 2 == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.36), Vector2(lx, c.y - s * 0.05), INK, s * 0.2, false)
		ci.draw_line(Vector2(lx, c.y - s * 0.36), Vector2(lx, c.y - s * 0.07), fur, s * 0.14, false)
		ci.draw_circle(Vector2(lx, c.y - s * 0.07), s * 0.07, cream, true, -1.0, false)
	# 身體＋白肚子
	_ell(ci, c + Vector2(0, -s * 0.52), Vector2(s * 0.56, s * 0.3), fur)
	_ell(ci, c + Vector2(f * s * 0.12, -s * 0.38), Vector2(s * 0.32, s * 0.13), cream, false)
	# 捲尾巴：在背上捲一圈，內側白色
	var tc := c + Vector2(-f * s * 0.38, -s * 0.92)
	var wag := sin(t * 5.0) * 0.15
	ci.draw_arc(tc, s * 0.17, wag, wag + TAU * 0.85, 14, INK, s * 0.2, false)
	ci.draw_arc(tc, s * 0.17, wag, wag + TAU * 0.85, 14, fur, s * 0.14, false)
	ci.draw_arc(tc, s * 0.12, wag + 0.6, wag + TAU * 0.55, 10, cream, s * 0.05, false)
	# 頭：圓臉、尖立耳
	var h := c + Vector2(f * s * 0.5, -s * 0.88)
	for k in [-1, 1]:
		var ex := h + Vector2(k * s * 0.17, -s * 0.2)
		_tri(ci, ex + Vector2(-s * 0.12, s * 0.02), ex + Vector2(k * s * 0.03, -s * 0.26), ex + Vector2(s * 0.12, s * 0.02), fur)
		_poly(ci,PackedVector2Array([ex + Vector2(-s * 0.06, 0), ex + Vector2(k * s * 0.02, -s * 0.16), ex + Vector2(s * 0.06, 0)]), Color("#f7c9a0"))
	_ell(ci, h, Vector2(s * 0.32, s * 0.27), fur)
	# 裏白：臉頰和嘴邊的白毛＋眉毛上的白點
	_ell(ci, h + Vector2(f * s * 0.04, s * 0.1), Vector2(s * 0.25, s * 0.15), cream, false)
	_ell(ci, h + Vector2(f * s * 0.2, s * 0.06), Vector2(s * 0.16, s * 0.11), cream, false)
	for k in [-1, 1]:
		ci.draw_circle(h + Vector2(f * s * 0.06 + k * s * 0.12, -s * 0.13), s * 0.035, cream, true, -1.0, false)
		_eye(ci, h + Vector2(f * s * 0.06 + k * s * 0.12, -s * 0.03), s * 0.045, t)
	ci.draw_circle(h + Vector2(f * s * 0.3, s * 0.04), s * 0.045, INK, true, -1.0, false)  # 鼻子
	ci.draw_arc(h + Vector2(f * s * 0.22, s * 0.1), s * 0.06, 0.2, PI - 0.2, 8, INK, maxf(1.5, s * 0.03), false)
	ci.draw_circle(h + Vector2(-f * s * 0.1, s * 0.1), s * 0.04, Color(1.0, 0.55, 0.5, 0.45), true, -1.0, false)  # 腮紅


## 小老虎（2026-11-23 重畫）：大頭小身體的幼虎、圓耳朵（背面白點）、額頭「王」字紋、
## 白色嘴邊和鬍鬚點、身上粗黑條紋、尾巴一圈圈條紋、尾巴尖是黑的
static func _tiger(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var fur := Color("#f28a2e")
	var white := Color("#fffaf0")
	var stripe := Color("#3b2a20")
	var step := sin(t * 10.0) * s * 0.09 if moving else 0.0
	# 尾巴：往上翹、有條紋、黑尾尖
	var tb := c + Vector2(-f * s * 0.5, -s * 0.6)
	var wag := sin(t * 3.5) * 0.25
	var pts := PackedVector2Array()
	for k in 9:
		var u := k / 8.0
		pts.append(tb + Vector2(-f * s * 0.42 * u, -s * (0.5 + wag) * u * u))
	ci.draw_polyline(pts, INK, s * 0.2, false)
	ci.draw_polyline(pts, fur, s * 0.13, false)
	for k in [3, 5]:
		ci.draw_circle(pts[k], s * 0.075, stripe, true, -1.0, false)
	ci.draw_circle(pts[8], s * 0.09, stripe, true, -1.0, false)
	# 粗短的腳（大腳掌）
	for k in 4:
		var lx := c.x + (-0.36 + k * 0.24) * s * f + (step if k % 2 == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.36), Vector2(lx, c.y - s * 0.06), INK, s * 0.22, false)
		ci.draw_line(Vector2(lx, c.y - s * 0.36), Vector2(lx, c.y - s * 0.08), fur, s * 0.16, false)
		_ell(ci, Vector2(lx + f * s * 0.02, c.y - s * 0.06), Vector2(s * 0.1, s * 0.06), white)
	# 身體＋白肚子＋粗條紋
	_ell(ci, c + Vector2(0, -s * 0.52), Vector2(s * 0.56, s * 0.29), fur)
	_ell(ci, c + Vector2(f * s * 0.05, -s * 0.37), Vector2(s * 0.34, s * 0.12), white, false)
	for k in 3:
		var x := c.x + (-0.34 + k * 0.2) * s * f
		_poly(ci,PackedVector2Array([Vector2(x - s * 0.05, c.y - s * 0.8), Vector2(x + s * 0.05, c.y - s * 0.8), Vector2(x + f * s * 0.02, c.y - s * 0.56)]), stripe)
	# 頭：大大的圓頭
	var h := c + Vector2(f * s * 0.48, -s * 0.9)
	for k in [-1, 1]:
		var ex := h + Vector2(k * s * 0.25, -s * 0.24)
		ci.draw_circle(ex, s * 0.12, INK, true, -1.0, false)
		ci.draw_circle(ex, s * 0.095, fur, true, -1.0, false)
		ci.draw_circle(ex, s * 0.05, stripe, true, -1.0, false)
		ci.draw_circle(ex + Vector2(0, s * 0.01), s * 0.025, white, true, -1.0, false)
	_ell(ci, h, Vector2(s * 0.37, s * 0.32), fur)
	# 臉頰兩側的條紋
	for k in [-1, 1]:
		for j in 2:
			var y: float = h.y + s * (0.0 + j * 0.1)
			var x0: float = h.x + k * s * 0.37
			ci.draw_line(Vector2(x0, y), Vector2(x0 - k * s * 0.12, y + s * 0.02), stripe, s * 0.045, false)
	# 額頭「王」字紋
	var fh := h + Vector2(f * s * 0.04, -s * 0.2)
	for j in 3:
		ci.draw_line(fh + Vector2(-s * 0.07, j * s * 0.05), fh + Vector2(s * 0.07, j * s * 0.05), stripe, s * 0.03, false)
	ci.draw_line(fh, fh + Vector2(0, s * 0.1), stripe, s * 0.03, false)
	# 白色嘴邊、鬍鬚點、鼻子
	_ell(ci, h + Vector2(f * s * 0.06, s * 0.13), Vector2(s * 0.22, s * 0.13), white, false)
	for k in [-1, 1]:
		_eye(ci, h + Vector2(f * s * 0.06 + k * s * 0.14, -s * 0.03), s * 0.05, t)
		for j in 2:
			ci.draw_circle(h + Vector2(f * s * 0.06 + k * s * 0.1, s * (0.12 + j * 0.05)), s * 0.015, stripe, true, -1.0, false)
	_tri(ci, h + Vector2(f * s * 0.06 - s * 0.05, s * 0.06), h + Vector2(f * s * 0.06 + s * 0.05, s * 0.06), h + Vector2(f * s * 0.06, s * 0.11), Color("#e87a8a"))


static func _sheep(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var wool := Color("#bfe0f5")
	var step := sin(t * 10.0) * s * 0.08 if moving else 0.0
	for k in 4:
		var lx := c.x + (-0.35 + k * 0.23) * s * f + (step if k % 2 == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.4), Vector2(lx, c.y - s * 0.02), Color("#4a4a5a"), s * 0.11, false)
	for k in 7:
		var a := k * TAU / 7.0
		ci.draw_circle(c + Vector2(cos(a) * s * 0.45, -s * 0.6 + sin(a) * s * 0.22), s * 0.22, INK, true, -1.0, false)
	for k in 7:
		var a := k * TAU / 7.0
		ci.draw_circle(c + Vector2(cos(a) * s * 0.45, -s * 0.6 + sin(a) * s * 0.22), s * 0.19, wool, true, -1.0, false)
	_ell(ci, c + Vector2(0, -s * 0.6), Vector2(s * 0.48, s * 0.28), wool, false)
	var h := c + Vector2(f * s * 0.55, -s * 0.72)
	_ell(ci, h, Vector2(s * 0.2, s * 0.24), Color("#4a4a5a"))
	ci.draw_circle(h + Vector2(0, -s * 0.22), s * 0.13, wool, true, -1.0, false)
	_ell(ci, h + Vector2(-f * s * 0.18, -s * 0.05), Vector2(s * 0.1, s * 0.05), Color("#4a4a5a"))
	_eye(ci, h + Vector2(f * s * 0.07, -s * 0.03), s * 0.04, t, true)


## 猩猩：原地轉圈跳舞（用水平縮放模擬轉身）
static func _gorilla(ci: CanvasItem, c: Vector2, s: float, t: float) -> void:
	var spin := cos(t * 3.5)
	var sx := spin if absf(spin) > 0.15 else (0.15 if spin >= 0.0 else -0.15)
	var bob := absf(sin(t * 7.0)) * s * 0.15
	ci.draw_set_transform(c - Vector2(0, bob), 0.0, Vector2(sx, 1.0))
	var fur := Color("#4a4048")
	var skin := Color("#9a8a90")
	for k in [-1, 1]:
		ci.draw_line(Vector2(k * s * 0.25, -s * 0.5), Vector2(k * s * 0.3, -s * 0.05), fur, s * 0.3, false)
	_ell(ci, Vector2(0, -s * 0.95), Vector2(s * 0.55, s * 0.55), fur)
	_ell(ci, Vector2(0, -s * 0.85), Vector2(s * 0.3, s * 0.32), skin, false)
	var wave := sin(t * 7.0)
	for k in [-1, 1]:
		var hand := Vector2(k * s * 0.85, -s * (1.6 + 0.25 * wave * k))
		ci.draw_line(Vector2(k * s * 0.45, -s * 1.2), hand, fur, s * 0.24, false)
		ci.draw_circle(hand, s * 0.14, skin, true, -1.0, false)
	ci.draw_circle(Vector2(0, -s * 1.65), s * 0.42, fur, true, -1.0, false)
	_ell(ci, Vector2(0, -s * 1.58), Vector2(s * 0.28, s * 0.24), skin, false)
	if spin > 0.0:  # 轉到正面才看得到臉
		for k in [-1, 1]:
			_eye(ci, Vector2(k * s * 0.12, -s * 1.7), s * 0.05, t)
		ci.draw_arc(Vector2(0, -s * 1.5), s * 0.1, 0.3, PI - 0.3, 8, INK, 2, false)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## 梅傑德（古埃及《亡者之書》裡的神；本作的 Q 版是原創造型）：罩著白布、只露出眼睛和腳，輕輕飄著
static func _medjed(ci: CanvasItem, c: Vector2, s: float, t: float, f: float) -> void:
	var fl := sin(t * 2.5) * s * 0.08
	var b := c + Vector2(0, -s * 0.15 + fl)
	var cloth := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12.0
		cloth.append(b + Vector2(cos(a) * s * 0.5, -s * 1.0 + sin(a) * s * 0.55))
	cloth.append(b + Vector2(s * 0.55, 0))
	for k in range(1, 4):
		cloth.append(b + Vector2(s * 0.55 - k * s * 0.275, s * (-0.06 if k % 2 == 1 else 0.05)))
	cloth.append(b + Vector2(-s * 0.55, 0))
	_poly(ci,cloth, Color("#fbf8f0"))
	var outline := cloth.duplicate()
	outline.append(cloth[0])
	ci.draw_polyline(outline, INK, maxf(1.5, s * 0.06), true)  # 保留最原始的畫法：外框是平滑線
	for k in [-1, 1]:
		var e := b + Vector2(f * s * 0.05 + k * s * 0.2, -s * 1.05)
		_ell(ci, e, Vector2(s * 0.13, s * 0.08), Color("#ffffff"))
		ci.draw_circle(e + Vector2(f * s * 0.03, 0), s * 0.05, INK, true, -1.0, false)
		ci.draw_line(e + Vector2(-s * 0.15, -s * 0.06), e + Vector2(s * 0.17, -s * 0.07), INK, s * 0.04, false)
		ci.draw_line(e + Vector2(s * 0.12, s * 0.02), e + Vector2(s * 0.2, s * 0.1), INK, s * 0.03, false)
	var step := sin(t * 6.0) * s * 0.06
	for k in [-1, 1]:
		var fp := b + Vector2(k * s * 0.18 + (step if k < 0 else -step), s * 0.12)
		ci.draw_line(fp + Vector2(0, -s * 0.1), fp + Vector2(0, s * 0.12), Color("#c9a27a"), s * 0.09, false)
		ci.draw_line(fp + Vector2(0, s * 0.12), fp + Vector2(f * s * 0.1, s * 0.12), Color("#c9a27a"), s * 0.07, false)


## 白鬍子（兌換碼 Andy 的時裝）：畫在人物臉上
static func beard(ci: CanvasItem, h: Vector2, s: float, face: float) -> void:
	var w := Color("#f6f3ee")
	for pass_k in 2:
		for k in 5:
			var x := (k - 2) * s * 0.17 + face * s * 0.08
			var p := h + Vector2(x, s * 0.4 - absf(k - 2) * s * 0.05)
			ci.draw_circle(p, s * (0.2 if pass_k == 0 else 0.17), INK if pass_k == 0 else w, true, -1.0, false)
	ci.draw_circle(h + Vector2(face * s * 0.08, s * 0.62), s * 0.16, w, true, -1.0, false)
	_ell(ci, h + Vector2(face * s * 0.1, s * 0.2), Vector2(s * 0.26, s * 0.08), w, false)
