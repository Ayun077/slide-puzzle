extends RefCounted
## 主角使用家具（2026-12-29 開發者：「角色可以跟這些家具互動嗎」→ 先做坐、躺、烤火、聽音樂四種）。
## 點家具 → 走過去用 → 起身走回原本的地方；沒人點時，自己的營地裡偶爾也會自己去用。不給獎勵、不加按鈕。
## 只管主角（people[0]）；cabin_view 每幀呼叫 step，畫人物時改呼叫 draw。

## 家具 → [姿勢, 位置（家具寬高的比例，坐：腳底、躺：頭的中心）, 臉朝哪邊]
const USE := {
	"chair": ["sit", 0.5, 0.78, 1.0], "camp_chair": ["sit", 0.5, 0.76, -1.0], "logs": ["sit", 0.5, 0.8, 1.0],
	"rocking": ["sit", 0.56, 0.83, 1.0], "fest_moon_chair": ["sit", 0.45, 0.76, 1.0],
	"bed": ["lie", 0.19, 0.12, 1.0], "sleeping_bag": ["lie", 0.14, 0.3, 1.0], "hammock": ["lie", 0.3, 0.35, 1.0],
	"campfire": ["roast", 0.0, 1.0, 1.0], "smores": ["roast", 0.0, 1.0, 1.0],
	"musicbox": ["dance", 0.0, 1.0, 1.0],
}
## 坐下後要蓋在人前面的椅子零件（把手、椅背）：[圖名, [x, y, 寬, 高]…]（圖裡的格子）
const FRONT := {
	"chair": ["chair", [0, 13, 3, 12], [14, 13, 3, 12]],
	"camp_chair": ["camp_chair", [0, 7, 4, 6], [13, 7, 4, 6]],
	"rocking": ["attic_rocker", [0, 0, 4, 17]],
	"fest_moon_chair": ["moon_chair", [0, 5, 3, 5], [12, 0, 5, 11]],
}
const PS = preload("res://scripts/ui/pixel_sprites.gd")
const LAST := {"sit": 9.0, "lie": 12.0, "roast": 11.0, "dance": 8.0, "look": 2.6}  # 用多久（秒）
const WALK := 62.0     # 走過去的速度（每秒幾格 ÷ 2，見 step）
const IDLE_MIN := 16.0
const IDLE_MAX := 30.0
const HOP := 0.22      # 坐上去、跳下來的時間

static var _from := 0         # 點的時候是哪個畫面（同一個畫面不算「回來」）
static var next_use := ""  # 點了會開別頁的家具（音樂盒、營火）：回來時才走過去用

var id := ""
var phase := ""        # go 走過去、on 正在用、back 走回去
var at := Vector2.ZERO # 現在腳的位置
var home := Vector2.ZERO
var t0 := 0.0
var held := 0.0        # 用家具的總秒數（平常走路的時鐘要扣掉，回來才會從原地繼續走）
var walked := 0.0
var face := 1.0
var _idle := -1.0


static func later(v: Control, what: String) -> void:
	next_use = what
	_from = v.get_instance_id()


func busy() -> bool:
	return phase != ""


## 開始用一件家具；同一件再點一次＝起身。沒有姿勢的家具回傳 false
func start(v: Control, what: String) -> bool:
	if not USE.has(what) or v.people.is_empty() or v.item_rect(what).size.x <= 0.0:
		return false
	if phase == "":
		at = v.person_pos()
		home = at
	elif what == id and phase != "back":
		_leave(v)
		return true
	elif phase == "on":
		at = _stand(v)
	id = what
	phase = "go"
	return true


## 新買的家具：能用的就去用，其他的走到旁邊看、開心一下
func visit(v: Control, what: String) -> void:
	if start(v, what) or v.people.is_empty() or v.item_rect(what).size.x <= 0.0:
		return
	if phase == "":
		at = v.person_pos()
		home = at
	elif phase == "on":
		at = _stand(v)
	id = what
	phase = "go"


static func _how(what: String) -> Array:
	return USE.get(what, ["look", 0.0, 1.0, 1.0])


func _leave(v: Control) -> void:
	if phase == "on":
		at = _stand(v)
	phase = "back"


## 走到家具前面哪一點
func _stand(v: Control) -> Vector2:
	var r: Rect2 = v.item_rect(id)
	var px := float(v.px_unit())
	var u: Array = _how(id)
	var x := r.position.x + r.size.x * float(u[1])
	if u[0] == "look":  # 站在離自己近的那一邊；掛牆上的也只走到下面
		x = r.position.x - 11.0 * px if home.x < r.get_center().x else r.end.x + 11.0 * px
		return Vector2(clampf(x, 11.0 * px, v.size.x - 11.0 * px), home.y)
	if u[0] in ["roast", "dance"]:
		x = r.position.x - (13.0 if u[0] == "roast" else 12.0) * px
	return Vector2(clampf(x, 11.0 * px, v.size.x - 11.0 * px), home.y if v.area in ["tree", "boat"] else r.end.y + px)


## 姿勢的位置：坐、烤、跳舞是腳底，躺是頭的中心
func _spot(v: Control) -> Vector2:
	var r: Rect2 = v.item_rect(id)
	var u: Array = _how(id)
	if u[0] in ["roast", "dance", "look"]:
		return _stand(v)
	return r.position + r.size * Vector2(u[1], u[2])


func step(v: Control, dt: float) -> void:
	if next_use != "" and v.get_instance_id() != _from and v.own and v.item_rect(next_use).size.x > 0.0:
		var n := next_use
		next_use = ""
		start(v, n)
	if phase == "":
		if v.own and not v.edit_mode:
			if _idle < 0.0:
				_idle = randf_range(IDLE_MIN, IDLE_MAX)
			_idle -= dt
			if _idle <= 0.0:
				_idle = -1.0
				var can := USE.keys().filter(func(k: String) -> bool: return v.item_rect(k).size.x > 0.0)
				if not can.is_empty():
					start(v, can.pick_random())
		return
	held += dt
	if v.item_rect(id).size.x <= 0.0 and phase != "back":
		phase = "back"
	if phase == "on":
		if v.now() - t0 > float(LAST[_how(id)[0]]):
			_leave(v)
		return
	var goal := _stand(v) if phase == "go" else home
	var d := goal - at
	var stride := WALK * 0.5 * float(v.px_unit()) * dt
	if absf(d.x) > 0.5:
		face = signf(d.x)
	walked += stride
	if d.length() > stride:
		at += d.normalized() * stride
		return
	at = goal
	if phase == "go":
		phase = "on"
		t0 = v.now()
	else:
		phase = ""
		_idle = -1.0


func draw(v: Control, person: GDScript, sz: float, look: Dictionary) -> void:
	var t: float = v.now()
	var px := float(v.px_unit())
	if phase != "on":
		person.person(v, at, sz, t, face, true, false, look, walked / (sz * 2.4) * PI)
		return
	var u: Array = _how(id)
	var age := t - t0
	var p := _spot(v)
	if age < HOP:  # 跳上去
		p = _stand(v).lerp(p, age / HOP) if u[0] != "lie" else p
		p.y -= sin(age / HOP * PI) * 4.0 * px
	match String(u[0]):
		"sit":
			var rock := roundf(sin(t * 1.6) * 1.2) * px if id == "rocking" else 0.0
			person.person(v, p + Vector2(rock, 0), sz, t, float(u[3]), false, false, look, -1.0, "sit")
			if FRONT.has(id) and age >= HOP:
				_front(v, v.item_rect(id).position + Vector2(px + rock, px), px)
		"lie":
			person.person(v, p, sz, t, 1.0, false, false, look, -1.0, "lie")
			_zzz(v, p + Vector2(4, -11) * px, t, px)
			if id == "hammock":  # 另一頭露出兩隻鞋子
				var f: Vector2 = ((v.item_rect(id).position + v.item_rect(id).size * Vector2(0.74, 0.32)) / px).round() * px
				for k in 2:
					v.draw_rect(Rect2(f + Vector2(k * 4 - 1, -k - 1) * px, Vector2(5, 6) * px), Color("#3a2414"))
					v.draw_rect(Rect2(f + Vector2(k * 4, -k) * px, Vector2(3, 4) * px), Color("#6b4428"))
		"roast":
			person.person(v, p, sz, t, 1.0, false, false, look, -1.0, "sit")
			_stick(v, p, age / float(LAST["roast"]), t, px)
		"look":
			person.person(v, p, sz, t, signf(v.item_rect(id).get_center().x - p.x), false, true, look)
		"dance":
			person.person(v, p, sz, t, 1.0, false, true, look)
			_notes(v, v.item_rect(id), t, px)


## 睡覺：小小的 Z 一個接一個往上飄
func _zzz(v: Control, p: Vector2, t: float, px: float) -> void:
	for k in 2:
		var a := fmod(t * 0.35 + k * 0.5, 1.0)
		var n := 4 if a < 0.4 else 5  # 越飄越大
		var o := ((p + Vector2(a * 8.0, -a * 18.0) * px) / px).floor() * px
		var c := Color("#fffaf0", 1.0 - maxf(0.0, a - 0.7) / 0.3)
		var ink := Color("#3a2414", c.a)
		var cells := []
		for i in n:
			cells.append(Vector2(i, 0))
			cells.append(Vector2(i, n - 1))
			cells.append(Vector2(n - 1 - i, i))
		for q: Vector2 in cells:
			v.draw_rect(Rect2(o + (q - Vector2.ONE) * px, Vector2(3, 3) * px), ink)
		for q: Vector2 in cells:
			v.draw_rect(Rect2(o + q * px, Vector2(px, px)), c)


## 椅子的把手、椅背蓋回人前面（空的那側補一格外框）
func _front(v: Control, o: Vector2, px: float) -> void:
	var f: Array = FRONT[id]
	var rows: Array = PS.rows(f[0])
	for part: Array in f.slice(1):
		for y in range(int(part[1]), int(part[1]) + int(part[3])):
			for x in range(int(part[0]), int(part[0]) + int(part[2])):
				var ch: String = rows[y][x]
				if ch == ".":
					continue
				for d: Vector2 in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
					var q := Vector2(x, y) + d
					if q.x < 0 or q.y < 0 or q.y >= rows.size() or q.x >= rows[0].length() or rows[int(q.y)][int(q.x)] == ".":
						v.draw_rect(Rect2(o + q * px, Vector2(px, px)), Color("#3a2414"))
				v.draw_rect(Rect2(o + Vector2(x, y) * px, Vector2(px, px)), PS.color_of(f[0], ch))


## 烤棉花糖：棍子伸向火邊，白的慢慢變金黃，最後一段收回來吃掉
func _stick(v: Control, p: Vector2, u: float, t: float, px: float) -> void:
	if u > 0.93:
		return
	var o := ((p + Vector2(7, -7) * px) / px).round() * px
	var eat := u > 0.8
	var dy := -1.0 if eat else (roundf(sin(t * 2.0)) * 0.5 - 0.5)
	for k in (4 if eat else 11):
		var q := o + Vector2(k, floorf(-k * (0.9 if eat else 0.3) + dy)) * px
		v.draw_rect(Rect2(q, Vector2(px, px * 2)), Color("#5a3820"))
		v.draw_rect(Rect2(q, Vector2(px, px)), Color("#b9783f"))
	var tip := o + (Vector2(3, -8) if eat else Vector2(10, floorf(-5.0 + dy))) * px
	var c := Color("#fffaf0").lerp(Color("#d98f3e"), clampf((u - 0.15) / 0.55, 0.0, 1.0))
	v.draw_rect(Rect2(tip - Vector2(px, px), Vector2(6, 6) * px), Color("#3a2414"))
	v.draw_rect(Rect2(tip, Vector2(4, 4) * px), c)
	v.draw_rect(Rect2(tip, Vector2(2, 1) * px), c.lightened(0.45))
	if not eat and u > 0.35:  # 一縷煙
		var a := fmod(t * 0.7, 1.0)
		v.draw_rect(Rect2(((tip + Vector2(1.0 + sin(a * 6.0), -2.0 - a * 8.0) * px) / px).floor() * px, Vector2(px, px)), Color(1, 1, 1, 0.8 * (1.0 - a)))


## 音樂盒飄出來的音符
func _notes(v: Control, r: Rect2, t: float, px: float) -> void:
	for k in 3:
		var a := fmod(t * 0.5 + k / 3.0, 1.0)
		var o := ((Vector2(r.get_center().x, r.position.y) + Vector2(sin(a * 6.0 + k * 2.0) * 5.0, -2.0 - a * 16.0) * px) / px).floor() * px
		var c := Color(["#e8735a", "#4f9fd8", "#e0a526"][k], 1.0 - maxf(0.0, a - 0.7) / 0.3)
		v.draw_rect(Rect2(o + Vector2(2, -4) * px, Vector2(1, 5) * px), c)
		v.draw_rect(Rect2(o + Vector2(3, -4) * px, Vector2(1, 2) * px), c)
		v.draw_rect(Rect2(o, Vector2(3, 2) * px), c)
