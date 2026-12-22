extends RefCounted
## 每天一次的家具小驚喜（2026-12-22 開發者：「許願井那些每天小驚喜也做」）：許願井、瓶中信、望遠鏡。
## 獎勵刻意很小：漏掉一天不可惜，不做紅點提醒（家具上面一顆小星星就好）
## 存檔 data["wonder"] = {date, done: [家具 id], letters: 讀過幾張紙條}
const WELL_GOLD := [20, 50]
const STAR_GOLD := 30
const IDS := ["pass_wishing_well", "bottle", "telescope"]
## 瓶中信：同一個划船旅行的人寄的，一天漂來一張，讀完從頭再來
const NOTES := [
	"我划船出門旅行，第二天就把地圖弄濕了。",
	"有隻海鷗偷吃我的麵包。我追了半小時，牠又飛回來吃第二塊。",
	"今天下了一整天的雨。我拿鍋子接水，煮了一碗很淡的湯。",
	"晚上看到岸邊有營火，不知道是不是你的。看起來好暖。",
	"船底破了一個洞，我拿襪子塞住了。現在只剩一隻襪子。",
	"我釣到一條好大的魚。我們對看了很久，最後我放牠走了。",
	"地圖乾了，原來我一直划錯方向，難怪越划越遠。",
	"我到家了。那隻海鷗也跟來了，現在住在我家屋頂。",
]


static func _state(store, date: String) -> Dictionary:
	var w: Dictionary = store.data["wonder"]
	if String(w.get("date", "")) != date:
		w["date"] = date
		w["done"] = []
	return w


static func ready(store, date: String) -> Array:
	var done: Array = _state(store, date)["done"]
	return IDS.filter(func(id: String) -> bool: return store.owns(id) and not id in done)


## 領今天的驚喜：{gold} 或 {note, bait}；今天領過了、沒有這件家具回傳 {}
static func claim(store, date: String, id: String) -> Dictionary:
	if not id in ready(store, date):
		return {}
	var w := _state(store, date)
	w["done"].append(id)
	if id == "bottle":
		var n := int(w.get("letters", 0))
		w["letters"] = n + 1
		store.data["bag"]["bait_common"] = int(store.data["bag"].get("bait_common", 0)) + 1
		return {"note": NOTES[n % NOTES.size()], "bait": 1}
	var g := STAR_GOLD
	if id == "pass_wishing_well":
		var r := RandomNumberGenerator.new()
		r.seed = hash(date + "|well")
		g = r.randi_range(WELL_GOLD[0], WELL_GOLD[1])
	store.data["gold"] = int(store.data["gold"]) + g
	return {"gold": g}
