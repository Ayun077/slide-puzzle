extends RefCounted
## 場景頁跟著季節換色（2026-12-31：營地在下雪，冒險、每日、關卡背景卻還是夏天草地）。
## 各頁照夏天的顏色畫，共用的畫法（天空、山、地面）和樹葉經過 c() 換成當季的顏色；不在表裡的顏色不變。
## 大陸地圖、祭典、海邊和高山不換。設定關掉「季節與天氣」就維持夏天的樣子。

const Seasons = preload("res://scripts/core/seasons.gd")

const SWAP := {
	"spring": {
		"7fc4ec": "8fd0ef", "e6f5fa": "fdeaf1", "9fc98a": "b9d69a", "b4d6a6": "cfe3b8", "86b862": "9cc96c", "5f9446": "6fa04e",
		"4e8f4a": "d97fa4", "6fae5a": "f3a9c4", "8fc874": "fcd3e1", "2f6a3a": "9c5070",
	},
	"autumn": {
		"7fc4ec": "8fc4e0", "e6f5fa": "fbe9c8", "9fc98a": "d9a35c", "b4d6a6": "e3bf88", "86b862": "c9a85a", "5f9446": "a3803c",
		"4e8f4a": "b8602a", "6fae5a": "e08a3c", "8fc874": "f3b45a", "2f6a3a": "7a3c1c", "7fae55": "c08a3c", "6c9a4c": "a88a44",
		"95b179": "c2ad6a", "7cb05a": "c29e50", "72a552": "b89448", "6da04b": "b8924a", "6fa05c": "c08f4a", "55864a": "a5743a",
		"86c8ec": "8fc4e0", "dcf1f7": "fbe9c8", "bccb80": "d0b878", "a7cc72": "cfb062", "7fb463": "c09a50", "a4d27c": "d2b568", "a3c6a0": "c4b48c",
	},
	"winter": {
		"7fc4ec": "8fb6dc", "e6f5fa": "eef5fa", "9fc98a": "c9d8e6", "b4d6a6": "d8e3ee", "86b862": "e9f1f6", "5f9446": "b9c8d4",
		"4e8f4a": "3f7a4a", "6fae5a": "7fa58c", "8fc874": "f4f9fc", "2f6a3a": "2f5f3a", "6c9a4c": "c5d3df",
		"a07a6a": "a08aa0", "8f7a5a": "b3a5b8", "7f9a5a": "cfcbdc", "64803f": "aaa8c0",
		"a5b39a": "c5d0d5", "95b179": "dae5ec", "7cb05a": "e4edf3", "72a552": "dfe9f0", "6da04b": "d3dfe8", "6fa05c": "e4edf4", "55864a": "bccbd8", "8f9c88": "b9c5cb",
		"86c8ec": "8fb6dc", "dcf1f7": "eef5fa", "bccb80": "dfe8ea", "a7cc72": "e2ebf0", "7fb463": "dbe6ec", "a4d27c": "e6eef3", "a3c6a0": "dce7ec",
	},
}
const TREES := {"autumn": {"green": "maple"}, "winter": {"green": "snow", "pine": "snow", "sakura": "snow"}}

## 晚上的天空和風景暗度，跟營地一樣（cabin_view.gd _out_opts、pixel_outdoor.gd _night_lights）
const NIGHT_SKY := [Color("#1f2a5c"), Color("#46508f")]
const TINT := Color(0.46, 0.5, 0.74)

static var force := ""  # 拍圖、測試用
static var night := false  # 正在畫夜景：scene_pages.gd _open 畫背景時才打開，關卡和過關畫面不會變暗


static func season() -> String:
	if force != "":
		return force
	if not bool(SaveData.store.data["settings"].get("seasons", true)):
		return "summer"
	return Seasons.season_of(SaveData.today())


## 換成當季的顏色；正在畫夜景時再調暗
static func c(col: Color) -> Color:
	return n(day(col))


static func day(col: Color) -> Color:
	var s := season()
	if not SWAP.has(s):
		return col
	return Color(String(SWAP[s].get(col.to_html(false), col.to_html())))


## 夜裡風景的顏色，跟營地同一個暗度。木牌、紙和按鍵不調，字才看得清楚
static func n(col: Color) -> Color:
	return Color(col.r * TINT.r, col.g * TINT.g, col.b * TINT.b, col.a) if night else col


## 現在是不是晚上（跟營地同一個時鐘）
static func late() -> bool:
	return load("res://scripts/ui/cabin_view.gd").late_night()


static func tree(kind: String) -> String:
	return String((TREES.get(season(), {}) as Dictionary).get(kind, kind))


static func snowy() -> bool:
	return season() == "winter"
