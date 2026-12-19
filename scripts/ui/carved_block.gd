extends Control
## 木匠來訪送的小方塊（2026-12-19）：一塊 7×7 格，中間 5×5 是刻的圖。第幾塊對應 visitors.gd 木匠的第幾封信。
## 營地用 paint() 排在最前面一排；信件用這個 Control 畫大圖。

const INK := Color("#3a2414")
const FACE := Color("#f0d3a2")
const MOTIFS := [
	["..N..", ".RRG.", "RRRRR", "RRRRR", ".RRR."],  # 蘋果
	[".N.N.", "NNNN.", "NNNKE", "NNNEE", ".E.E."],  # 刺蝟
	["..W..", "..WW.", "..WWW", "TTTTT", ".TTT."],  # 冰棒棍小船
	["..O..", ".OOO.", ".OKO.", "OOKOO", "OKKKO"],  # 帳篷
	[".....", ".YYY.", ".RRR.", "YYYYY", "....."],  # 草帽
	[".GGG.", "GGGGG", "EKEKE", "EEPEE", ".EEE."],  # 你
]
const COLS := {"N": "#6e4529", "G": "#4c8f4a", "R": "#e5484d", "O": "#e8803a", "K": "#3a2414", "T": "#a8763f",
	"Y": "#e0a93a", "E": "#e9a877", "W": "#5b8fc8", "P": "#d9665a"}
const SIZE := 7

var k := 0


## 第 x、y 格的顏色
static func cell(i: int, x: int, y: int) -> Color:
	if x == 0 or y == 0 or x == SIZE - 1 or y == SIZE - 1:
		return INK
	var ch: String = MOTIFS[i][y - 1][x - 1]
	return FACE if ch == "." else Color(String(COLS[ch]))


## 營地：木匠的方塊左右各三塊，腳底在 fy
static func paint(img: Image, n: int, cx: int, fy: int) -> void:
	for i in mini(n, MOTIFS.size()):
		var x0 := cx + 8 + i * SIZE if i < 3 else cx - 8 - (i - 2) * SIZE
		for y in SIZE:
			for x in SIZE:
				var px := x0 + x
				var py := fy - SIZE + y
				if px >= 0 and py >= 0 and px < img.get_width() and py < img.get_height():
					img.set_pixel(px, py, cell(i, x, y))


func _draw() -> void:
	var c := floorf(minf(size.x, size.y) / SIZE)
	var o := ((size - Vector2.ONE * c * SIZE) * 0.5).floor()
	for y in SIZE:
		for x in SIZE:
			draw_rect(Rect2(o + Vector2(x, y) * c, Vector2.ONE * c), cell(k, x, y))
