extends RefCounted
## 屋頂的樣子（2026-12-26 開發者：「小木屋是不是不該有磚瓦」）：小木屋、主頁木牌、見面禮、訊息視窗共用。
## 木片是窄長形、寬窄不一、每片深淺不同、下緣長短不齊，不要整齊的格線（扁的加深框線又會像磚）。
const Road = preload("res://scripts/ui/pixel_road.gd")
## 0 紅瓦（舊）、1 偏紅木片、2 原木色木片。比較用，定案後只留一種
static var kind := 0
## 每種：深、三種木片色、亮邊
const WOOD := [[], ["#5f2a22", "#94432f", "#a8523a", "#853a2b", "#c46f50"], ["#54391f", "#8a6238", "#9c7245", "#785330", "#b98d5b"]]


## x、y 從屋頂左上角算；rows 一排木片幾格高
static func shingle(x: int, y: int, rows: int) -> Color:
	var p: Array = WOOD[kind]
	var row := y / rows
	var sub := y % rows
	var u := x + row * 2 + 40
	var k := u / 4
	if u < _edge(k, row):
		k -= 1
	elif u >= _edge(k + 1, row):
		k += 1
	var a := u - _edge(k, row)
	var r := Road._h(k * 3 + 1, row * 7 + 2)
	if sub == rows - 1 and r > 0.55:  # 這片比較短，露出底下的影子
		return Color(String(p[0]))
	var c := Color(String(p[1 + int(Road._h(k + 9, row * 5 + 3) * 2.99)]))
	if a == 0:  # 直的縫淡一點，木片才會連成一整片
		return c.lerp(Color(String(p[0])), 0.6)
	if sub == 0:
		return c.darkened(0.22)  # 被上面那排壓住的影子
	if sub == rows - (2 if r > 0.55 else 1) and a > 1:
		return c.lerp(Color(String(p[4])), 0.55)
	return c


static func _edge(k: int, row: int) -> int:
	return k * 4 + int(Road._h(k, row + 11) * 1.99)
