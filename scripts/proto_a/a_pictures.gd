extends RefCounted
## 原型 A 像素圖庫（全部為本專案原創的通用題材）
##
## 每張圖的每一列是一個字串，一個字元 = 一格；"." 是空格。
## 字元對應 COLORS 的顏色；同一張圖裡每種顏色的格數必須是 3 的倍數（三消才能清空）。

const COLORS := {
	"R": "#e5484d",  # 紅
	"O": "#f2994a",  # 橘
	"Y": "#f5c84c",  # 黃
	"G": "#3fa34d",  # 綠
	"L": "#a6d96a",  # 淺綠
	"B": "#3b7ddd",  # 藍
	"C": "#8fd3f4",  # 天空藍
	"P": "#f48fb1",  # 粉紅
	"V": "#9b6bd6",  # 紫
	"N": "#8b5a3c",  # 咖啡
	"E": "#ecd3a4",  # 米色
	"W": "#f4f1ea",  # 白
	"K": "#59617a",  # 深灰（黑）
	"S": "#a0a8b3",  # 灰
}

## 圖鑑主題系列：集滿一個系列可以領一次獎勵（道具）
const SERIES := [
	{"id": "food", "name": "水果甜點", "reward": {"hint": 2, "undo": 2}},
	{"id": "animal", "name": "可愛動物", "reward": {"hint": 2, "slot": 1}},
	{"id": "life", "name": "生活小物", "reward": {"undo": 2, "slot": 1}},
	{"id": "travel", "name": "出發旅行", "reward": {"hint": 3, "slot": 1}},
]

const PICTURES := [	{"id": "apple", "series": "food", "name": "蘋果", "rows": [
		"...NG.",
		"...NGG",
		".RRNR.",
		"RRRRRR",
		"RRRRRR",
		".RRRR.",
		"..RR..",
		"......",
	]},
	{"id": "heart_balloon", "series": "life", "name": "愛心氣球", "rows": [
		"RR.RR.",
		"RWRRR.",
		"WWRRR.",
		".RRR..",
		"..R...",
		"..S...",
		"...S..",
		"..S...",
	]},
	{"id": "mushroom", "series": "life", "name": "蘑菇", "rows": [
		"......",
		"..RR..",
		".RWRR.",
		"RRRRWR",
		"RWRRRR",
		"..EE..",
		"..EE..",
		"..EE..",
	]},
	{"id": "ice_cream", "series": "food", "name": "冰淇淋", "rows": [
		"..PP..",
		".PPPP.",
		"PPPPPP",
		"WPWPPW",
		".OOOO.",
		"..OO..",
		"..OO..",
		"..O...",
	]},
	{"id": "fish", "series": "animal", "name": "小魚", "rows": [
		"......",
		"....B.",
		".....B",
		"Y..OO.",
		"YYOOBO",
		"YYWWWO",
		"Y.OOO.",
		"......",
	]},
	{"id": "watermelon", "series": "food", "name": "西瓜", "rows": [
		"......",
		"RKRRKR",
		"RRRKRR",
		"WRRRRW",
		"GWRRWG",
		".GWWG.",
		"..GG..",
		"......",
	]},
	{"id": "house", "series": "life", "name": "小房子", "rows": [
		".......",
		".......",
		"..RRR..",
		".RRRRR.",
		"RRRRRRR",
		".CCENE.",
		".CEENE.",
		".EEENE.",
		".......",
	]},
	{"id": "cat", "series": "animal", "name": "貓臉", "rows": [
		"O.....O",
		"OO...OO",
		"OPOOOPO",
		"OOOOOOO",
		"OKOOOKO",
		"OOOPOOO",
		"OWWKWWO",
		"OWWWWWO",
		"..OOO..",
	]},
	{"id": "cactus", "series": "life", "name": "仙人掌盆栽", "rows": [
		"..PPP..",
		"..GGG..",
		"G.GGG..",
		"GGGGG.G",
		"..GGGGG",
		"..GGG..",
		"OOOOOOO",
		".OOOOO.",
		"..OOO..",
	]},
	{"id": "cupcake", "series": "food", "name": "杯子蛋糕", "rows": [
		"...R...",
		".PPPPP.",
		"PPRPVPP",
		"PVPPPRP",
		"PPPVPPP",
		".ENENE.",
		".ENENE.",
		".ENENE.",
		"..EEE..",
	]},
	{"id": "hot_air_balloon", "series": "travel", "name": "熱氣球", "rows": [
		"..RYR..",
		".RBYBR.",
		"RBBYBBR",
		"RBBYBBR",
		".RBYBR.",
		"..RYR..",
		"..SSS..",
		"..NNN..",
		"..NNN..",
	]},
	{"id": "sailboat", "series": "travel", "name": "帆船", "rows": [
		"...RRR.",
		"...W...",
		"..WW.W.",
		".WWW.WW",
		"WWWW.WW",
		"NNNNNNN",
		".NNNNN.",
		"BBB.BBB",
		".......",
	]},
	{"id": "chick", "series": "animal", "name": "小雞", "rows": [
		".......",
		"..YYY..",
		".YYYYY.",
		".YNYNY.",
		".OYOYO.",
		"YYYYYYY",
		"YYYYYYY",
		"NNNNNNN",
		"GGG.GGG",
	]},
	{"id": "rocket", "series": "travel", "name": "火箭", "rows": [
		"...RR...",
		"..RRRR..",
		"..WWWW..",
		"..WCCW..",
		"..WCCW..",
		"..WCCW..",
		".RWWWWR.",
		"RRWWWWRR",
		"..OYYO..",
		"...OY...",
	]},
	{"id": "coffee", "series": "food", "name": "咖啡杯", "rows": [
		"..S.S...",
		"...S.S..",
		"..S.S...",
		".WWWWW..",
		".WNNNWWW",
		".WRWRW.W",
		".WWRWWW.",
		"..WWW...",
		".BBBBBB.",
		"........",
	]},
	{"id": "strawberry", "series": "food", "name": "草莓", "rows": [
		"...GG...",
		"..GGGG..",
		".RRRRWR.",
		"RYRRYRWR",
		"RRRYRRWR",
		"RYRRRYRR",
		".RRYRRR.",
		".RYRRYR.",
		"..RRYR..",
		"...RR...",
	]},
	{"id": "penguin", "series": "animal", "name": "企鵝", "rows": [
		"...KK...",
		".KKKKKK.",
		".KWKKWK.",
		".KKOOKK.",
		"KKWWWWKK",
		".KWWWWK.",
		".KWWWWK.",
		"..WWWW..",
		".OO..OO.",
		".CCCCCC.",
	]},
	{"id": "umbrella", "series": "life", "name": "雨傘", "rows": [
		".C....C.",
		"...RB...",
		".RRYYBB.",
		"RRRYYBBB",
		"RRRYYBBB",
		"....N...",
		"C...N..C",
		"....N...",
		"..N.N.C.",
		"C..N....",
	]},
	{"id": "lighthouse", "series": "travel", "name": "燈塔", "rows": [
		"...SS...",
		"..RRRR..",
		"Y.YYYY.Y",
		".KKKKKK.",
		"..WWWW..",
		"..RRRR..",
		"..WWWW..",
		"..RRRR..",
		"SSWWWWSS",
		".BBBBBB.",
	]},
	{"id": "owl", "series": "animal", "name": "貓頭鷹", "rows": [
		".N....N.",
		".NNNNNN.",
		"NWWNNWWN",
		"NWNNNNWN",
		"NNNOONNN",
		"NEENNEEN",
		".NEEEEN.",
		"..EEEE..",
		"GOOGGOOG",
		"G......G",
	]},]


## 回傳 {char: 格數}
static func counts(pic: Dictionary) -> Dictionary:
	var out := {}
	for row in pic["rows"]:
		for ch in row:
			if ch != ".":
				out[ch] = int(out.get(ch, 0)) + 1
	return out


static func size_of(pic: Dictionary) -> Vector2i:
	var rows: Array = pic["rows"]
	return Vector2i(String(rows[0]).length(), rows.size())


## 檢查圖是否合法：每列等寬、每色格數為 3 的倍數、總數 ≤ 60
static func problems(pic: Dictionary) -> Array[String]:
	var out: Array[String] = []
	var rows: Array = pic["rows"]
	var w := String(rows[0]).length()
	for r in rows:
		if String(r).length() != w:
			out.append("列寬不一致：%s" % r)
	var total := 0
	var cs := counts(pic)
	for ch in cs:
		total += int(cs[ch])
		if not COLORS.has(ch):
			out.append("未知顏色字元 %s" % ch)
		if int(cs[ch]) % 3 != 0:
			out.append("%s 有 %d 格（不是 3 的倍數）" % [ch, cs[ch]])
	if total > 60:
		out.append("共 %d 格，超過 60" % total)
	return out
