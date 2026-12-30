extends RefCounted
## 擺放家具時的畫面提示（2026-12-30）：選中的四角框、示範拖動的手。畫在 cabin_view.gd 的場景上。

const INK := Color("#3a2414")
const HAND := [
	"...##......",
	"..#oo#.....",
	"..#oo#.....",
	"..#oo###...",
	"..#oo#o##..",
	"###oo#o#o#.",
	"#o#oooooo#.",
	"#oooooooo#.",
	".#ooooooo#.",
	".#oooooos#.",
	"..#ooooss#.",
	"...#ssss#..",
	"...######..",
]
const LOOP := 2.8


## 四個角的框：白色、深色邊，輕輕縮放一格
static func corners(ci: CanvasItem, r: Rect2, px: int, t: float) -> void:
	var g := r.grow((2 + int(sin(t * 5.0) > 0.0)) * px)
	for sx: int in [0, 1]:
		for sy: int in [0, 1]:
			var c := (Vector2(g.position.x if sx == 0 else g.end.x, g.position.y if sy == 0 else g.end.y) / px).round() * px
			var dx := 1 if sx == 0 else -1
			var dy := 1 if sy == 0 else -1
			for pass_no in 2:
				for k in 5:
					for q: Vector2 in [Vector2(k * dx, 0), Vector2(0, k * dy)]:
						var cell := Rect2(c + q * px, Vector2(px, px))
						ci.draw_rect(cell.grow(px) if pass_no == 0 else cell, INK if pass_no == 0 else Color("#fff6e0"))


## 示範：手按住家具、拉到旁邊、放開。回傳這一刻家具跟著移多遠（格）
static func shift(t: float, far: int) -> int:
	var k := fmod(t, LOOP)
	return roundi(far * smoothstep(0.7, 1.7, k))


static func hand(ci: CanvasItem, tip: Vector2, px: int, t: float) -> void:
	var k := fmod(t, LOOP)
	var up := 0 if k > 0.45 and k < 2.1 else 3  # 按下去、放開
	var a := minf(clampf(k / 0.2, 0.0, 1.0), clampf((LOOP - k) / 0.3, 0.0, 1.0))
	var at := (tip / px).round() * px + Vector2(-4, up) * px
	for y in HAND.size():
		for x in String(HAND[y]).length():
			var ch: String = HAND[y][x]
			if ch != ".":
				ci.draw_rect(Rect2(at + Vector2(x, y) * px, Vector2(px, px)), Color({"#": INK, "o": Color("#fffaf0"), "s": Color("#e2d2b8")}[ch], a))
