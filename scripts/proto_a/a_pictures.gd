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
	# 集滿系列送對應的小屋主題（2026-11-23 開發者指定：不送道具）；reward3 = 整個系列都 3 星再送第二套主題
	{"id": "food", "name": "水果甜點", "reward": {"theme": "sweets"}, "reward3": {"theme": "picnic"}},
	{"id": "animal", "name": "可愛動物", "reward": {"theme": "halloween"}, "reward3": {"theme": "farm"}},
	{"id": "life", "name": "生活小物", "reward": {"theme": "sakura"}, "reward3": {"theme": "rainy"}},
	{"id": "travel", "name": "出發旅行", "reward": {"theme": "xmas"}, "reward3": {"theme": "balloon"}},
	{"id": "forest", "name": "森林朋友", "reward": {"theme": "autumn"}, "reward3": {"theme": "mushroom"}},
	{"id": "sea", "name": "海邊假期", "reward": {"theme": "summer"}, "reward3": {"theme": "beach"}},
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
	]},
	{"id": "acorn", "series": "forest", "name": "橡實", "rows": [
		".......",
		"..NNN..",
		".NNNNN.",
		"NNNNNNN",
		".OEOOO.",
		".OEOOO.",
		".OEOOO.",
		"..OOO..",
		".......",
	]},
	{"id": "leaf", "series": "forest", "name": "樹葉", "rows": [
		".....GG",
		"...GGLG",
		"..GGLGG",
		".GGLGG.",
		".GLGG..",
		".LGG...",
		"NL.....",
		"N......",
		"N......",
	]},
	{"id": "ladybug", "series": "forest", "name": "瓢蟲", "rows": [
		"..KWK..",
		".KWKWK.",
		"RRRKRRR",
		"RKRKRKR",
		"RRRKRRR",
		"RKRKRKR",
		".RRKRR.",
		"...K...",
		".......",
	]},
	{"id": "butterfly", "series": "forest", "name": "蝴蝶", "rows": [
		".......",
		"PP...PP",
		"PVP.PVP",
		"PPPNPPP",
		".PPNPP.",
		".YVNVY.",
		"YYV.VYY",
		"YYY.YYY",
		".......",
	]},
	{"id": "tulip", "series": "forest", "name": "鬱金香", "rows": [
		".R...R.",
		".RRRRR.",
		".RRRRR.",
		"..RRR..",
		"...G...",
		"GG.G.GG",
		".GGGGG.",
		"...G...",
		".......",
	]},
	{"id": "hedgehog", "series": "forest", "name": "刺蝟", "rows": [
		"........",
		"..N.N.N.",
		".NNNNNNN",
		"NNNNNNNN",
		"NNNNNNEE",
		"NNNNNEKE",
		"NNNNEEKK",
		".NNNEEE.",
		"..E..EE.",
		"........",
	]},
	{"id": "fox", "series": "forest", "name": "狐狸", "rows": [
		"O.....O",
		"OO...OO",
		"OOOOOOO",
		"OKOOOKO",
		"OOOOOOO",
		"WWOKOWW",
		".WWWWW.",
		"..WWW..",
		".......",
	]},
	{"id": "squirrel", "series": "forest", "name": "松鼠", "rows": [
		".OOO....",
		"OOOO..O.",
		"OOOO.OKO",
		"OOOOOOOK",
		"OOO.OOEK",
		".OOOOEEO",
		"..OOOEE.",
		".OOOOOE.",
		"..N..NN.",
		"........",
	]},
	{"id": "bunny", "series": "forest", "name": "兔子", "rows": [
		".WW.WW.",
		".WP.PW.",
		".WP.PW.",
		".WWWWW.",
		"WWKWKWW",
		"WWWKWWW",
		"WPWWWPW",
		".WWWWW.",
		"..W.W..",
	]},
	{"id": "cabin", "series": "forest", "name": "小木屋", "rows": [
		"......S.",
		"......S.",
		"..RRRRS.",
		".RRRRRR.",
		"RRRRRRRR",
		".NNNNNN.",
		".NYNKYN.",
		".NYNKNN.",
		".NNNKNN.",
		".GGGGGG.",
	]},
	{"id": "crab", "series": "sea", "name": "螃蟹", "rows": [
		"........",
		"R.R..R.R",
		"RRR..RRR",
		".R.KK.R.",
		"..RRRR..",
		".RRKRRR.",
		"RRRRRRRR",
		".RRRRRR.",
		"R.R..R.R",
		"........",
	]},
	{"id": "octopus", "series": "sea", "name": "章魚", "rows": [
		"..VVV..",
		".VVPVV.",
		"VVVVVVV",
		"VVKVKVV",
		"VPVVVPV",
		"VVVKVVV",
		"V.V.V.V",
		"..V.V..",
		".......",
	]},
	{"id": "whale", "series": "sea", "name": "鯨魚", "rows": [
		"........",
		"....C...",
		"...C.C..",
		".BBBBB..",
		"BBBBBBB.",
		"BKBBBBBB",
		"BBKKBBBB",
		"WWWWWBB.",
		".WWWW...",
		"........",
	]},
	{"id": "starfish", "series": "sea", "name": "海星", "rows": [
		".......",
		"...O...",
		"..OYO..",
		"OOOYOOO",
		".OOYOO.",
		"..OOO..",
		".OO.OO.",
		"OO...OO",
		".......",
	]},
	{"id": "shell", "series": "sea", "name": "貝殼", "rows": [
		".......",
		"..PPP..",
		".PEPEP.",
		"PEPEPEP",
		"PEPEPEP",
		"PEPEPEP",
		".PPEPP.",
		".PPPPP.",
		".......",
	]},
	{"id": "palm", "series": "sea", "name": "椰子樹", "rows": [
		".GG..GG.",
		"GGGGGGGG",
		"...NN...",
		"...NN...",
		"...NN...",
		"....N...",
		"....N...",
		"....N...",
		"..EEEE..",
		"EEEEEEEE",
	]},
	{"id": "popsicle", "series": "sea", "name": "冰棒", "rows": [
		"..P.P..",
		".PPPPP.",
		".PPPPP.",
		".RRRRR.",
		".RRRRR.",
		".RRRRR.",
		"...E...",
		"...E...",
		"...E...",
	]},
	{"id": "beachball", "series": "sea", "name": "海灘球", "rows": [
		".......",
		"..WYW..",
		".RWYWB.",
		"RRWYWBB",
		"RRWYWBB",
		".RWYWB.",
		"..WYW..",
		".......",
		".......",
	]},
	{"id": "sunglasses", "series": "sea", "name": "太陽眼鏡", "rows": [
		"........",
		"........",
		"........",
		"KKKKKKKK",
		"KCBKKBBK",
		"KBCKKBCK",
		"KBBKKBBK",
		".KK..KK.",
		"........",
		"........",
	]},
	{"id": "turtle", "series": "sea", "name": "海龜", "rows": [
		"........",
		"........",
		"...GGG..",
		"..GLGLG.",
		"LGLGLGLG",
		"LGGLGLGG",
		"..GLGLG.",
		".LLGGGLL",
		"........",
		"........",
	]},
]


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
