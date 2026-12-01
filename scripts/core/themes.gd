class_name Themes
extends RefCounted
## 主線的主題（2026-12 改版）：一個主題 20 關，之後新增主題就往後加一筆。
## 每個主題分前後兩半（各 10 關，各有章末頭目）。大陸地圖（world_map.gd）照編號由南往北排，新增主題只要在這裡加一筆。

const SIZE := 20

const LIST := [
	{"id": "town", "name": "木工小鎮", "halves": ["木工房", "小鎮"], "color": "#e8823a"},
	{"id": "garden", "name": "森林花園", "halves": ["森林朋友", "花園"], "color": "#6aa84f"},
	{"id": "harbor", "name": "海港假期", "halves": ["海邊假期", "海邊碼頭"], "color": "#4f9fcf"},
	{"id": "lake", "name": "湖光山色", "halves": ["湖邊", "山頂"], "color": "#8a929e"},
	{"id": "castle", "name": "星空城堡", "halves": ["夜空", "城堡"], "color": "#6a4fa0"},
]


static func count() -> int:
	return LIST.size()


## 第幾關屬於哪個主題（0 起算）；超出已做的主題時回傳最後一個之後的編號
static func of_level(level: int) -> int:
	return maxi(0, level - 1) / SIZE


static func first_level(t: int) -> int:
	return t * SIZE + 1


static func last_level(t: int) -> int:
	return (t + 1) * SIZE


static func info(t: int) -> Dictionary:
	if t >= 0 and t < LIST.size():
		return LIST[t]
	return {"id": "t%d" % t, "name": "", "halves": ["", ""], "color": "#a8754a"}


## 每 10 關一段的名稱（地圖橫幅用）：「木工小鎮・木工房」
static func half_name(level: int) -> String:
	var t := of_level(level)
	var i: Dictionary = info(t)
	var h: int = (maxi(0, level - 1) % SIZE) / 10
	return "%s・%s" % [TranslationServer.translate(i["name"]), TranslationServer.translate(i["halves"][h])]


## 2026-12-01 改版前的關卡順序：新第 j 段（10 關）＝舊第 OLD_CH[j] 段。舊存檔的關卡編號用 new_of_old 換算（save_store.gd）
const OLD_CH := [0, 1, 2, 7, 3, 6, 4, 5, 8, 9]


static func new_of_old(old_level: int) -> int:
	if old_level < 1 or old_level > OLD_CH.size() * 10:
		return old_level
	var j: int = OLD_CH.find((old_level - 1) / 10)
	return j * 10 + (old_level - 1) % 10 + 1
