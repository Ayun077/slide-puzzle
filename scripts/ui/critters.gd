extends RefCounted
## 森林動物（全部程式繪製）：寵物在小屋走動、訪客頭像共用。
## draw(ci, kind, c, s, t, face, moving)：c = 腳底中心，s = 身高約 s*2，face = 1 朝右 / -1 朝左

const INK := Color("#5a3b22")


static func _ell(ci: CanvasItem, c: Vector2, r: Vector2, col: Color, outline: bool = true) -> void:
	var pts := PackedVector2Array()
	for k in 24:
		var a := k * TAU / 24.0
		pts.append(c + Vector2(cos(a) * r.x, sin(a) * r.y))
	ci.draw_colored_polygon(pts, col)
	if outline:
		pts.append(pts[0])
		ci.draw_polyline(pts, INK, maxf(1.5, r.x * 0.08), true)


static func _tri(ci: CanvasItem, a: Vector2, b: Vector2, c: Vector2, col: Color) -> void:
	ci.draw_colored_polygon(PackedVector2Array([a, b, c]), col)
	ci.draw_polyline(PackedVector2Array([a, b, c, a]), INK, 2.0, true)


static func _eye(ci: CanvasItem, c: Vector2, r: float, t: float, glow: bool = false) -> void:
	var blink := fmod(t, 3.7) < 0.12
	if blink:
		ci.draw_line(c - Vector2(r, 0), c + Vector2(r, 0), INK, maxf(1.5, r * 0.5))
		return
	ci.draw_circle(c, r, Color("#ffe066") if glow else INK)
	if not glow:
		ci.draw_circle(c + Vector2(-r * 0.3, -r * 0.35), r * 0.35, Color.WHITE)


static func _shadow(ci: CanvasItem, c: Vector2, rx: float) -> void:
	var pts := PackedVector2Array()
	for k in 20:
		var a := k * TAU / 20.0
		pts.append(c + Vector2(cos(a) * rx, sin(a) * rx * 0.22))
	ci.draw_colored_polygon(pts, Color(0.2, 0.12, 0.05, 0.2))


static func draw(ci: CanvasItem, kind: String, c: Vector2, s: float, t: float, face: float = 1.0, moving: bool = false, glow: bool = false) -> void:
	var hop := absf(sin(t * 7.0)) * s * 0.25 if moving else 0.0
	_shadow(ci, c, s * 0.7)
	match kind:
		"fox":
			_fox(ci, c - Vector2(0, hop * 0.4), s, t, face, moving)
		"rabbit":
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
	ci.draw_circle(tb + Vector2(-f * s * 0.78, -s * (0.52 + wag)), s * 0.12, w)
	# 身體＋腳
	var step := sin(t * 10.0) * s * 0.08 if moving else 0.0
	for k in 2:
		var lx := c.x + (k * 0.4 - 0.2) * s * f + (step if k == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.3), Vector2(lx, c.y), Color("#6e4529"), s * 0.12)
	_ell(ci, c + Vector2(0, -s * 0.5), Vector2(s * 0.55, s * 0.3), o)
	_ell(ci, c + Vector2(f * s * 0.1, -s * 0.42), Vector2(s * 0.3, s * 0.16), w, false)
	# 頭
	var h := c + Vector2(f * s * 0.55, -s * 0.9)
	_tri(ci, h + Vector2(-s * 0.3, -s * 0.1), h + Vector2(-s * 0.2, -s * 0.55), h + Vector2(0, -s * 0.18), o)
	_tri(ci, h + Vector2(s * 0.3, -s * 0.1), h + Vector2(s * 0.2, -s * 0.55), h + Vector2(0, -s * 0.18), o)
	_ell(ci, h, Vector2(s * 0.34, s * 0.28), o)
	_tri(ci, h + Vector2(-s * 0.22 * f, s * 0.05), h + Vector2(s * 0.48 * f, s * 0.1), h + Vector2(-s * 0.1 * f, s * 0.26), w)
	ci.draw_circle(h + Vector2(s * 0.46 * f, s * 0.1), s * 0.06, INK)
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
	ci.draw_circle(h + Vector2(s * 0.27 * f, s * 0.06), s * 0.04, p)
	ci.draw_circle(h + Vector2(s * 0.05 * f, s * 0.1), s * 0.06, Color(1.0, 0.6, 0.7, 0.5))


static func _owl(ci: CanvasItem, c: Vector2, s: float, t: float, glow: bool) -> void:
	var b := Color("#8b6a4a")
	var l := Color("#e8d4b0")
	_ell(ci, c + Vector2(0, -s * 0.6), Vector2(s * 0.48, s * 0.6), b)
	_ell(ci, c + Vector2(0, -s * 0.45), Vector2(s * 0.3, s * 0.38), l, false)
	for k in 3:
		ci.draw_arc(c + Vector2((k - 1) * s * 0.14, -s * (0.5 - (k % 2) * 0.12)), s * 0.06, 0.2, PI - 0.2, 6, b, 2)
	# 翅膀（偶爾拍一下）
	var flap := maxf(0.0, sin(t * 1.3)) * 0.0 + (0.5 if fmod(t, 6.0) < 0.5 else 0.0)
	for k in [-1, 1]:
		_ell(ci, c + Vector2(k * s * (0.45 + flap * 0.2), -s * (0.6 + flap * 0.15)), Vector2(s * 0.16, s * 0.36), b.darkened(0.12))
	_tri(ci, c + Vector2(-s * 0.4, -s * 1.0), c + Vector2(-s * 0.3, -s * 1.32), c + Vector2(-s * 0.16, -s * 1.08), b)
	_tri(ci, c + Vector2(s * 0.4, -s * 1.0), c + Vector2(s * 0.3, -s * 1.32), c + Vector2(s * 0.16, -s * 1.08), b)
	for k in [-1, 1]:
		var e := c + Vector2(k * s * 0.18, -s * 0.92)
		ci.draw_circle(e, s * 0.15, Color("#fffaf0"))
		ci.draw_arc(e, s * 0.15, 0, TAU, 16, INK, 2)
		_eye(ci, e, s * 0.07, t, glow)
	_tri(ci, c + Vector2(-s * 0.06, -s * 0.82), c + Vector2(s * 0.06, -s * 0.82), c + Vector2(0, -s * 0.7), Color("#f2994a"))
	for k in [-1, 1]:
		ci.draw_line(c + Vector2(k * s * 0.12, -s * 0.04), c + Vector2(k * s * 0.12, 0), Color("#f2994a"), 3)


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
	ci.draw_circle(h + Vector2(f * s * 0.26, s * 0.02), s * 0.06, INK)
	_eye(ci, h + Vector2(f * s * 0.06, -s * 0.06), s * 0.05, t)
	var step := sin(t * 12.0) * s * 0.06 if moving else 0.0
	for k in 2:
		ci.draw_circle(c + Vector2((k * 0.4 - 0.2) * s + (step if k == 0 else -step), -s * 0.04), s * 0.07, face.darkened(0.2))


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
	ci.draw_circle(h + Vector2(s * 0.25 * f, s * 0.06), s * 0.04, INK)
	# 抱著橡實
	var a := c + Vector2(f * s * 0.2, -s * 0.5)
	ci.draw_circle(a, s * 0.1, Color("#c98a45"))
	ci.draw_rect(Rect2(a + Vector2(-s * 0.1, -s * 0.14), Vector2(s * 0.2, s * 0.07)), Color("#6e4529"))


# ================= 人物：小木屋的主人（2026-11-23，之後會做人物設計：換髮型、帽子、衣服顏色） =================

const DEFAULT_LOOK := {"hat": "#e5484d", "shirt": "#f5c84c", "pants": "#3b6aa0", "hair": "#5a3b22", "skin": "#f6d3b3", "scarf": "#4fa89b"}
const LOOK_POOL := {
	"hat": ["#e5484d", "#3b7ddd", "#8dbf5a", "#9b6bd6", "#f2994a", "#4fa89b"],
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
static func person(ci: CanvasItem, c: Vector2, s: float, t: float, face: float = 1.0, moving: bool = false, dancing: bool = false, look: Dictionary = {}, phase: float = -1.0) -> void:
	var skin := _lc(look, "skin")
	var shirt := _lc(look, "shirt")
	var pants := _lc(look, "pants")
	var hair := _lc(look, "hair")
	var hat := _lc(look, "hat")
	var scarf := _lc(look, "scarf")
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
		ci.draw_line(hip, foot, pants.darkened(0.08 * k), s * 0.34)
		ci.draw_rect(Rect2(Vector2(foot.x - s * 0.2 + face * s * 0.06, foot.y - s * 0.14), Vector2(s * 0.46, s * 0.26)), Color("#5a3b22"))
	# 身體（吊帶褲）
	var torso := Rect2(b + Vector2(-s * 0.55, -s * 2.45), Vector2(s * 1.1, s * 1.25))
	ci.draw_rect(torso, shirt)
	ci.draw_rect(Rect2(torso.position + Vector2(0, torso.size.y * 0.5), Vector2(torso.size.x, torso.size.y * 0.5)), pants)
	ci.draw_line(torso.position + Vector2(s * 0.25, 0), torso.position + Vector2(s * 0.25, torso.size.y * 0.55), pants, s * 0.14)
	ci.draw_line(torso.position + Vector2(s * 0.85, 0), torso.position + Vector2(s * 0.85, torso.size.y * 0.55), pants, s * 0.14)
	ci.draw_circle(torso.position + Vector2(s * 0.25, torso.size.y * 0.52), s * 0.07, Color("#f5c84c"))
	ci.draw_circle(torso.position + Vector2(s * 0.85, torso.size.y * 0.52), s * 0.07, Color("#f5c84c"))
	ci.draw_rect(torso, INK, false, maxf(1.5, s * 0.08))
	# 手：走路擺動；跳舞時舉起來揮
	var sh_l := torso.position + Vector2(0, s * 0.15)
	var sh_r := torso.position + Vector2(torso.size.x, s * 0.15)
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
		ci.draw_line(pair[0], pair[1], shirt.darkened(0.08), s * 0.3)
		ci.draw_circle(pair[1], s * 0.17, skin)
	# 圍巾
	ci.draw_rect(Rect2(torso.position + Vector2(-s * 0.08, -s * 0.12), Vector2(torso.size.x + s * 0.16, s * 0.3)), scarf)
	ci.draw_rect(Rect2(torso.position + Vector2(torso.size.x * (0.2 if face > 0 else 0.6), s * 0.1), Vector2(s * 0.24, s * 0.55)), scarf.darkened(0.1))
	# 頭
	var h := b + Vector2(0, -s * 3.05)
	# 頭髮在臉的後面：後腦勺露出一點，像短髮
	ci.draw_circle(h + Vector2(-face * s * 0.12, s * 0.08), s * 0.8, INK)
	ci.draw_circle(h + Vector2(-face * s * 0.12, s * 0.08), s * 0.74, hair)
	ci.draw_circle(h + Vector2(face * s * 0.06, 0), s * 0.66, skin)
	# 眼睛、腮紅、嘴
	var blink := fmod(t + c.x * 0.01, 3.9) < 0.12
	for k in [-1, 1]:
		var e := h + Vector2(face * s * 0.12 + k * s * 0.24, s * 0.02)
		if blink:
			ci.draw_line(e - Vector2(s * 0.07, 0), e + Vector2(s * 0.07, 0), INK, 2)
		else:
			ci.draw_circle(e, s * 0.08, INK)
		ci.draw_circle(e + Vector2(0, s * 0.2), s * 0.1, Color(1.0, 0.55, 0.55, 0.35))
	ci.draw_arc(h + Vector2(face * s * 0.12, s * 0.24), s * 0.13, 0.3, PI - 0.3, 8, INK, maxf(1.5, s * 0.06))
	if String(look.get("acc", "")) == "beard":
		beard(ci, h, s, face)
	# 毛線帽＋毛球
	var cap := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12.0
		cap.append(h + Vector2(cos(a) * s * 0.72, sin(a) * s * 0.78 - s * 0.12))
	ci.draw_colored_polygon(cap, hat)
	ci.draw_rect(Rect2(h + Vector2(-s * 0.74, -s * 0.28), Vector2(s * 1.48, s * 0.26)), hat.darkened(0.15))
	for k in 5:
		var x := h.x - s * 0.6 + k * s * 0.3
		ci.draw_line(Vector2(x, h.y - s * 0.26), Vector2(x, h.y - s * 0.04), hat.darkened(0.3), 1.5)
	ci.draw_circle(h + Vector2(0, -s * 0.95), s * 0.2, Color("#fffaf0"))
	# 瀏海（帽子底下露出來）
	for k in 3:
		ci.draw_circle(h + Vector2(face * s * (0.1 + k * 0.17) - s * 0.15, -s * 0.06), s * 0.13, hair)
	# 跳舞時飄出音符
	if dancing:
		for k in 2:
			var ph := fmod(t * 0.8 + k * 0.5, 1.0)
			var np := h + Vector2(s * (0.9 + ph * 0.5) * (1 if k == 0 else -1), -s * (0.6 + ph * 1.2))
			var col := Color(0.35, 0.23, 0.13, 1.0 - ph)
			ci.draw_circle(np, s * 0.13, col)
			ci.draw_line(np + Vector2(s * 0.11, 0), np + Vector2(s * 0.11, -s * 0.42), col, 2)


# ================= 兌換碼夥伴（2026-11-23） =================
## 貓、柴犬、小老虎共用的四腳動物：body 身體色、belly 肚子色、marks 花紋（stripes 虎紋、calico 三花、空字串 無）

static func _quad(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool, body: Color, belly: Color, marks: String, ear_round: bool, tail_curl: bool) -> void:
	var step := sin(t * 10.0) * s * 0.1 if moving else 0.0
	# 尾巴
	var tb := c + Vector2(-f * s * 0.62, -s * 0.55)
	var wag := sin(t * 4.0) * 0.3
	if tail_curl:
		ci.draw_arc(tb + Vector2(-f * s * 0.05, -s * 0.2), s * 0.2, 0.0, TAU * 0.8, 12, INK, s * 0.2)
		ci.draw_arc(tb + Vector2(-f * s * 0.05, -s * 0.2), s * 0.2, 0.0, TAU * 0.8, 12, body, s * 0.14)
	else:
		var pts := PackedVector2Array()
		for k in 7:
			var u := k / 6.0
			pts.append(tb + Vector2(-f * s * 0.5 * u, -s * (0.55 + wag) * u * u))
		ci.draw_polyline(pts, INK, s * 0.2, true)
		ci.draw_polyline(pts, body, s * 0.13, true)
		if marks == "stripes":
			for k in [2, 4]:
				ci.draw_circle(pts[k], s * 0.07, INK)
	# 腳
	for k in 4:
		var lx := c.x + (-0.4 + k * 0.27) * s * f + (step if k % 2 == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.4), Vector2(lx, c.y - s * 0.04), INK, s * 0.2)
		ci.draw_line(Vector2(lx, c.y - s * 0.4), Vector2(lx, c.y - s * 0.06), body, s * 0.14)
	# 身體
	_ell(ci, c + Vector2(0, -s * 0.55), Vector2(s * 0.62, s * 0.3), body)
	_ell(ci, c + Vector2(f * s * 0.08, -s * 0.45), Vector2(s * 0.36, s * 0.15), belly, false)
	match marks:
		"stripes", "soft":
			var col := INK if marks == "stripes" else body.darkened(0.25)
			for k in 3:
				var x := c.x + (-0.3 + k * 0.22) * s * f
				ci.draw_line(Vector2(x, c.y - s * 0.84), Vector2(x - f * s * 0.05, c.y - s * 0.62), col, s * 0.07)
		"calico":
			_ell(ci, c + Vector2(-f * s * 0.25, -s * 0.66), Vector2(s * 0.18, s * 0.12), Color("#e8954a"), false)
			_ell(ci, c + Vector2(f * s * 0.1, -s * 0.72), Vector2(s * 0.14, s * 0.1), Color("#3a3030"), false)
	# 頭
	var h := c + Vector2(f * s * 0.55, -s * 0.85)
	for k in [-1, 1]:
		var ex := h + Vector2(k * s * 0.2, -s * 0.18)
		if ear_round:
			ci.draw_circle(ex + Vector2(0, -s * 0.1), s * 0.12, INK)
			ci.draw_circle(ex + Vector2(0, -s * 0.1), s * 0.09, body)
		else:
			_tri(ci, ex + Vector2(-s * 0.12, 0), ex + Vector2(0, -s * 0.28), ex + Vector2(s * 0.12, 0), body)
	_ell(ci, h, Vector2(s * 0.33, s * 0.28), body)
	_ell(ci, h + Vector2(f * s * 0.08, s * 0.1), Vector2(s * 0.18, s * 0.12), belly, false)
	if marks == "calico":
		_ell(ci, h + Vector2(-f * s * 0.15, -s * 0.1), Vector2(s * 0.13, s * 0.12), Color("#e8954a"), false)
	if marks == "stripes" or marks == "soft":
		var col2 := INK if marks == "stripes" else body.darkened(0.25)
		for k in [-1, 0, 1]:
			ci.draw_line(h + Vector2(k * s * 0.1, -s * 0.27), h + Vector2(k * s * 0.08, -s * 0.16), col2, s * 0.05)
	for k in [-1, 1]:
		_eye(ci, h + Vector2(f * s * 0.08 + k * s * 0.12, -s * 0.03), s * 0.045, t)
	ci.draw_circle(h + Vector2(f * s * 0.1, s * 0.07), s * 0.035, INK)


static func draw_extra(ci: CanvasItem, kind: String, c: Vector2, s: float, t: float, face: float = 1.0, moving: bool = false) -> void:
	_shadow(ci, c, s * 0.7)
	var hop := absf(sin(t * 7.0)) * s * 0.1 if moving else 0.0
	var b := c - Vector2(0, hop)
	match kind:
		"cat_orange":
			_quad(ci, b, s, t, face, moving, Color("#f2a35a"), Color("#fff3e0"), "soft", false, false)
		"calico":
			_quad(ci, b, s, t, face, moving, Color("#fbf6ee"), Color("#ffffff"), "calico", false, false)
		"shiba":
			_quad(ci, b, s * 1.05, t, face, moving, Color("#e0a060"), Color("#fff6e6"), "", false, true)
		"tiger":
			_quad(ci, b, s * 0.95, t, face, moving, Color("#f2994a"), Color("#fffaf0"), "stripes", true, false)
		"bluesheep":
			_sheep(ci, b, s, t, face, moving)
		"gorilla":
			_gorilla(ci, c, s, t)
		"medjed":
			_medjed(ci, c, s, t, face)


static func _sheep(ci: CanvasItem, c: Vector2, s: float, t: float, f: float, moving: bool) -> void:
	var wool := Color("#bfe0f5")
	var step := sin(t * 10.0) * s * 0.08 if moving else 0.0
	for k in 4:
		var lx := c.x + (-0.35 + k * 0.23) * s * f + (step if k % 2 == 0 else -step)
		ci.draw_line(Vector2(lx, c.y - s * 0.4), Vector2(lx, c.y - s * 0.02), Color("#4a4a5a"), s * 0.11)
	for k in 7:
		var a := k * TAU / 7.0
		ci.draw_circle(c + Vector2(cos(a) * s * 0.45, -s * 0.6 + sin(a) * s * 0.22), s * 0.22, INK)
	for k in 7:
		var a := k * TAU / 7.0
		ci.draw_circle(c + Vector2(cos(a) * s * 0.45, -s * 0.6 + sin(a) * s * 0.22), s * 0.19, wool)
	_ell(ci, c + Vector2(0, -s * 0.6), Vector2(s * 0.48, s * 0.28), wool, false)
	var h := c + Vector2(f * s * 0.55, -s * 0.72)
	_ell(ci, h, Vector2(s * 0.2, s * 0.24), Color("#4a4a5a"))
	ci.draw_circle(h + Vector2(0, -s * 0.22), s * 0.13, wool)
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
		ci.draw_line(Vector2(k * s * 0.25, -s * 0.5), Vector2(k * s * 0.3, -s * 0.05), fur, s * 0.3)
	_ell(ci, Vector2(0, -s * 0.95), Vector2(s * 0.55, s * 0.55), fur)
	_ell(ci, Vector2(0, -s * 0.85), Vector2(s * 0.3, s * 0.32), skin, false)
	var wave := sin(t * 7.0)
	for k in [-1, 1]:
		var hand := Vector2(k * s * 0.85, -s * (1.6 + 0.25 * wave * k))
		ci.draw_line(Vector2(k * s * 0.45, -s * 1.2), hand, fur, s * 0.24)
		ci.draw_circle(hand, s * 0.14, skin)
	ci.draw_circle(Vector2(0, -s * 1.65), s * 0.42, fur)
	_ell(ci, Vector2(0, -s * 1.58), Vector2(s * 0.28, s * 0.24), skin, false)
	if spin > 0.0:  # 轉到正面才看得到臉
		for k in [-1, 1]:
			_eye(ci, Vector2(k * s * 0.12, -s * 1.7), s * 0.05, t)
		ci.draw_arc(Vector2(0, -s * 1.5), s * 0.1, 0.3, PI - 0.3, 8, INK, 2)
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
	ci.draw_colored_polygon(cloth, Color("#fbf8f0"))
	var outline := cloth.duplicate()
	outline.append(cloth[0])
	ci.draw_polyline(outline, INK, maxf(1.5, s * 0.06), true)
	for k in [-1, 1]:
		var e := b + Vector2(f * s * 0.05 + k * s * 0.2, -s * 1.05)
		_ell(ci, e, Vector2(s * 0.13, s * 0.08), Color("#ffffff"))
		ci.draw_circle(e + Vector2(f * s * 0.03, 0), s * 0.05, INK)
		ci.draw_line(e + Vector2(-s * 0.15, -s * 0.06), e + Vector2(s * 0.17, -s * 0.07), INK, s * 0.04)
		ci.draw_line(e + Vector2(s * 0.12, s * 0.02), e + Vector2(s * 0.2, s * 0.1), INK, s * 0.03)
	var step := sin(t * 6.0) * s * 0.06
	for k in [-1, 1]:
		var fp := b + Vector2(k * s * 0.18 + (step if k < 0 else -step), s * 0.12)
		ci.draw_line(fp + Vector2(0, -s * 0.1), fp + Vector2(0, s * 0.12), Color("#c9a27a"), s * 0.09)
		ci.draw_line(fp + Vector2(0, s * 0.12), fp + Vector2(f * s * 0.1, s * 0.12), Color("#c9a27a"), s * 0.07)


## 白鬍子（兌換碼 Andy 的時裝）：畫在人物臉上
static func beard(ci: CanvasItem, h: Vector2, s: float, face: float) -> void:
	var w := Color("#f6f3ee")
	for pass_k in 2:
		for k in 5:
			var x := (k - 2) * s * 0.17 + face * s * 0.08
			var p := h + Vector2(x, s * 0.4 - absf(k - 2) * s * 0.05)
			ci.draw_circle(p, s * (0.2 if pass_k == 0 else 0.17), INK if pass_k == 0 else w)
	ci.draw_circle(h + Vector2(face * s * 0.08, s * 0.62), s * 0.16, w)
	_ell(ci, h + Vector2(face * s * 0.1, s * 0.2), Vector2(s * 0.26, s * 0.08), w, false)
