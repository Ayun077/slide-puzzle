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
	# 2026-11-25 開發者：貼紙擴增到 30 個
	{"id": "clear_50", "name": "大收藏家", "desc": "主線過 50 關", "glyph": "50", "color": "#5baa5a"},
	{"id": "stars_30", "name": "星星收集者", "desc": "30 關拿到 3 星", "glyph": "★", "color": "#f5c84c"},
	{"id": "perfect_1", "name": "完美主義", "desc": "第一次完美過關（托盤也消光）", "glyph": "完", "color": "#f2c037"},
	{"id": "perfect_10", "name": "一塊不剩", "desc": "10 關完美過關", "glyph": "10", "color": "#f2c037"},
	{"id": "boss_1", "name": "打倒頭目", "desc": "打倒第一個章末頭目", "glyph": "劍", "color": "#c3cad3"},
	{"id": "boss_5", "name": "頭目剋星", "desc": "打倒 5 個章末頭目", "glyph": "盾", "color": "#3b7ddd"},
	{"id": "hard_10", "name": "困難挑戰者", "desc": "困難模式過 10 關", "glyph": "10", "color": "#c8483c"},
	{"id": "push_20", "name": "推推高手", "desc": "推動模式過 20 關", "glyph": "20", "color": "#8e7cc3"},
	{"id": "daily_30", "name": "每日常客", "desc": "完成 30 次每日挑戰", "glyph": "30", "color": "#f2994a"},
	{"id": "streak_30", "name": "一個月不缺席", "desc": "連續 30 天完成每日挑戰", "glyph": "30", "color": "#d9534f"},
	{"id": "fish_10", "name": "釣魚高手", "desc": "釣到 10 種不同的魚", "glyph": "魚", "color": "#4f95c4"},
	{"id": "cabin_20", "name": "室內設計師", "desc": "小木屋擺 20 件家具", "glyph": "20", "color": "#a8754a"},
	{"id": "legend_1", "name": "傳說收藏", "desc": "拿到第一件金色傳說家具", "glyph": "寶", "color": "#f5c84c"},
	{"id": "summit", "name": "登上山頂", "desc": "森林探險登頂", "glyph": "山", "color": "#7aa0b8"},
	{"id": "pet_1", "name": "新夥伴", "desc": "擁有第一隻寵物", "glyph": "爪", "color": "#a8754a"},
	{"id": "dress_3", "name": "時尚達人", "desc": "擁有 3 件時裝", "glyph": "衣", "color": "#e8628a"},
	{"id": "letters_10", "name": "熱心鄰居", "desc": "完成 10 次訪客委託", "glyph": "信", "color": "#e5484d"},  # 取代「交朋友」（拜訪朋友先拿掉，2026-11-25）
	{"id": "series_3", "name": "圖鑑通", "desc": "領取 3 個圖鑑系列的獎勵", "glyph": "書", "color": "#3b7ddd"},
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
	var bosses := 0
	for lv in store.data["cleared"]["a"]:
		if load("res://scripts/core/chapter_boss.gd").is_boss("a", int(lv)):
			bosses += 1
	var legend := false
	var CI = load("res://scripts/core/cabin_items.gd")
	var bought := 0  # 2026-12-13 後來加送的露營裝備不算自己擺的，免得一開局就拿到「布置達人」
	for id in store.data["cabin"]:
		bought += 0 if String(id) in CI.STARTER_2 + CI.STARTER_3 else 1
		legend = legend or CI.is_legend(String(id))
	var shop: Dictionary = store.data["shop"]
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
		"cabin_5": bought >= 5,
		"score_100k": store.total_score() >= 100000,
		"clear_50": cleared_a >= 50,
		"stars_30": three >= 30,
		"perfect_1": store.data["perfect"].size() >= 1,
		"perfect_10": store.data["perfect"].size() >= 10,
		"boss_1": bosses >= 1,
		"boss_5": bosses >= 5,
		"hard_10": store.data["cleared"]["h"].size() >= 10,
		"push_20": store.data["cleared"]["p"].size() >= 20,
		"daily_30": dd["records"].size() >= 30,
		"streak_30": int(dd["best_streak"]) >= 30,
		"fish_10": store.data["fishing"]["caught"].size() >= 10,
		"cabin_20": bought >= 20,
		"legend_1": legend,
		"summit": int(store.data["expedition"].get("best", 0)) >= load("res://scripts/core/expedition.gd").FLOORS,
		"pet_1": shop.get("pets", []).size() >= 1,
		"dress_3": shop.get("costumes", []).size() >= 3,
		"letters_10": store.data["visitors"]["letters"].size() >= 10,
		"series_3": store.data["series_claimed"].size() >= 3,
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
