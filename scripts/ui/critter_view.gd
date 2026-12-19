extends Control
## 動物頭像（訪客卡片、信件）：會眨眼、晃尾巴
## 主頁橫幅的訪客（2026-12-02 開發者：「有委託！」的文字框太顯眼「小松鼠定格在那很怪」）：
## wander > 0 時會左右走幾步、停下來東張西望；bubble 不是空字串時頭上冒一顆像素泡泡（跟營地採收泡泡同一種畫法）

const Critters = preload("res://scripts/ui/critters.gd")

var kind := "fox"
var walk := false
var wander := 0.0        # 來回走動的距離（像素）；0 = 站著不動
var bubble := ""         # 頭上的泡泡："ask" 有委託（問號）、"gift" 謝禮準備好了（禮物）、"heart" 謝謝（愛心）
var bubble_dot := false  # 泡泡右上角的紅點（可以交東西、可以領謝禮）
var bubble_a := 1.0      # 泡泡透明度（訪客離開時淡出）
var _t := 0.0

## 泡泡：深色外框、白底、底下一個尖角指著訪客
const BUBBLE := [
	"..KKKKKKK..",
	".KWWWWWWWK.",
	"KWWWWWWWWWK",
	"KWWWWWWWWWK",
	"KWWWWWWWWWK",
	"KWWWWWWWWWK",
	"KWWWWWWWWWK",
	"KWWWWWWWWWK",
	".KWWWWWWWK.",
	"..KKKWKKK..",
	"....KWK....",
	".....K.....",
]
const ICONS := {
	"ask": [".YYY.", "Y...Y", "...Y.", "..Y..", ".....", "..Y.."],
	"gift": [".R.R.", "..Y..", "RRYRR", "RRYRR", "RRYRR", "RRYRR"],
	"heart": [".R.R.", "RRRRR", "RRRRR", ".RRR.", "..R..", "....."],
}
const COLS := {"K": Color("#3a2414"), "W": Color("#fffaf0"), "Y": Color("#e8823a"), "R": Color("#e5484d")}


func _process(delta: float) -> void:
	_t += delta
	queue_redraw()


## 走動的位置和朝向：7 秒一輪（站 → 往右走 → 站著轉頭 → 走回來 → 站）→ [位移, 朝向, 在走路]
func _wander_state() -> Array:
	if wander <= 0.0 or walk:
		return [0.0, 1.0, false]
	var p := fmod(_t, 7.0)
	if p < 2.4:
		return [0.0, 1.0, false]
	if p < 3.4:
		return [wander * (p - 2.4), 1.0, true]
	if p < 4.9:
		return [wander, -1.0 if p > 4.1 else 1.0, false]
	if p < 5.9:
		return [wander * (1.0 - (p - 4.9)), -1.0, true]
	return [0.0, -1.0 if p < 6.4 else 1.0, false]


func _draw() -> void:
	var s := minf(size.x, size.y) * (0.28 if kind == "bear" else 0.36)  # 木匠的圖比其他動物大一半，縮小才不會頂到框
	var ws := _wander_state()
	var foot := Vector2(size.x * 0.5 + roundf(float(ws[0])), size.y * 0.94)
	Critters.draw(self, kind, foot, s, _t, float(ws[1]), walk or bool(ws[2]))
	if bubble == "" or bubble_a <= 0.0:
		return
	var px := maxf(1.0, roundf(s * 0.1))
	var bp := maxf(1.0, roundf(px * 0.6))  # 泡泡的像素小一點（跟營地場景的像素差不多大）
	var body_h := 11
	if Critters.PixelPets.KINDS.has(kind):
		body_h = (Critters.PixelPets.KINDS[kind]["rows"] as Array).size()
	var bw := String(BUBBLE[0]).length()
	var bh := BUBBLE.size()
	var bob := roundf(sin(_t * 3.0))
	var x0 := roundf(foot.x - bw * 0.5 * bp)
	var y0 := roundf(foot.y - body_h * px - (bh + 1) * bp + bob * bp)
	_rows(BUBBLE, x0, y0, bp)
	var ic: Array = ICONS.get(bubble, [])
	if not ic.is_empty():
		_rows(ic, x0 + 3.0 * bp, y0 + 2.0 * bp, bp)
	if bubble_dot:  # 紅點：跟主頁其他紅點同樣子
		var dx := x0 + (bw - 3) * bp
		var dy := y0 - bp
		draw_rect(Rect2(dx, dy + bp, 4 * bp, 2 * bp), Color("#8c2327", bubble_a))
		draw_rect(Rect2(dx + bp, dy, 2 * bp, 4 * bp), Color("#8c2327", bubble_a))
		draw_rect(Rect2(dx + bp, dy + bp, 2 * bp, 2 * bp), Color("#e5484d", bubble_a))


func _rows(rows: Array, x0: float, y0: float, px: float) -> void:
	for y in rows.size():
		var row: String = rows[y]
		for x in row.length():
			var ch := row[x]
			if ch == ".":
				continue
			draw_rect(Rect2(x0 + x * px, y0 + y * px, px, px), Color(COLS[ch], bubble_a))
