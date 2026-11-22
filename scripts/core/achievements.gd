extends RefCounted
## 成就與貼紙（純資料）：條件都從存檔推算，不需要額外計數。
## 達成後把 id 加進 store.data["stickers"]，貼紙顯示在圖鑑的貼紙簿。

const LIST := [
	{"id": "first_clear", "name": "第一張圖", "desc": "主線過 1 關", "glyph": "1", "color": "#e8735a"},
	{"id": "clear_10", "name": "小小收藏家", "desc": "主線過 10 關", "glyph": "10", "color": "#e8823a"},
	{"id": "clear_20", "name": "收藏家", "desc": "主線過 20 關", "glyph": "20", "color": "#e8b84a"},
	{"id": "clear_all", "name": "全部拆完", "desc": "主線全部過關", "glyph": "✓", "color": "#5baa5a"},
	{"id": "stars_10", "name": "三星達人", "desc": "10 關拿到 3 星", "glyph": "★", "color": "#c9a227"},
	{"id": "daily_1", "name": "每日新鮮", "desc": "完成第一次每日挑戰", "glyph": "☀", "color": "#f2994a"},
	{"id": "streak_7", "name": "一週不缺席", "desc": "連續 7 天完成每日挑戰", "glyph": "7", "color": "#d9534f"},
	{"id": "series_1", "name": "系列完成", "desc": "集滿任一圖鑑系列並領取獎勵", "glyph": "♥", "color": "#e89ab8"},
	{"id": "artist", "name": "小畫家", "desc": "畫出第一個自己的關卡", "glyph": "畫", "color": "#4fa89b"},
	{"id": "push_5", "name": "推推樂", "desc": "推動模式過 5 關", "glyph": "→", "color": "#8e7cc3"},
	{"id": "cabin_5", "name": "布置達人", "desc": "小木屋擺 5 件家具", "glyph": "家", "color": "#a8754a"},
	{"id": "score_100k", "name": "高分玩家", "desc": "總分達到 100,000", "glyph": "K", "color": "#6baed6"},
]


## 檢查並記錄新達成的成就，回傳新達成的 id。main_total = 主線關數
static func check(store, main_total: int) -> Array:
	var have: Array = store.data["stickers"]
	var cleared_a: int = store.data["cleared"]["a"].size()
	var three := 0
	for lv in store.data["cleared"]["a"]:
		if store.stars("a", int(lv)) >= 3:
			three += 1
	var dd: Dictionary = store.data["daily"]
	var cond := {
		"first_clear": cleared_a >= 1,
		"clear_10": cleared_a >= 10,
		"clear_20": cleared_a >= 20,
		"clear_all": main_total > 0 and cleared_a >= main_total,
		"stars_10": three >= 10,
		"daily_1": dd["records"].size() >= 1,
		"streak_7": int(dd["best_streak"]) >= 7,
		"series_1": store.data["series_claimed"].size() >= 1,
		"artist": store.data["custom"].size() >= 1,
		"push_5": store.data["cleared"]["p"].size() >= 5,
		"cabin_5": store.data["cabin"].size() >= 5,
		"score_100k": store.total_score() >= 100000,
	}
	var got := []
	for a in LIST:
		if bool(cond.get(a["id"], false)) and not a["id"] in have:
			have.append(a["id"])
			got.append(a["id"])
	return got


static func find(id: String) -> Dictionary:
	for a in LIST:
		if a["id"] == id:
			return a
	return {}
