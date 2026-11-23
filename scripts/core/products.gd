extends RefCounted
## 商店商品目錄與發放邏輯（純資料，可在無畫面測試中驗證）。
## 2026-11-23 開發者要求：金幣價格統一提高約 1.5 倍（主題 3,000～4,500、造型 2,300～4,500、單項道具 180～240）
## 原則（2026-11-23 與開發者討論）：只賣「方便」和「好看」，不賣會讓排行榜分數變高的東西；不做抽獎。
## - 儲值商品（price_twd）：模擬版直接成功；之後接 Google Play Billing，價格以 Play 回傳的在地價格為準
## - 大額金幣商品（price_gold）：主題、方塊造型，也可以直接用錢買（price_twd）
## 存檔欄位 data["shop"]：no_ads、bought（一次性商品）、themes、theme（使用中）、skins、skin（使用中）

## 儲值（花真錢）
const IAP := [
	{"id": "starter", "name": "新手禮包", "price_twd": 90, "once": true, "tag": "只能買一次・省 60%",
		"grant": {"no_ads": true, "gold": 500, "items": {"hint": 5, "undo": 5, "slot": 5}}},
	{"id": "no_ads", "name": "移除廣告", "price_twd": 150, "once": true, "tag": "",
		"grant": {"no_ads": true}},
	{"id": "coins_s", "name": "一小袋金幣", "price_twd": 30, "tag": "", "grant": {"gold": 300}},
	{"id": "coins_m", "name": "一大袋金幣", "price_twd": 90, "tag": "", "grant": {"gold": 1000}},
	{"id": "coins_l", "name": "一箱金幣", "price_twd": 190, "tag": "最划算", "grant": {"gold": 2500}},
	{"id": "items_pack", "name": "道具包", "price_twd": 60, "tag": "", "grant": {"items": {"hint": 10, "undo": 10, "slot": 10}}},
]

## 用金幣買單項道具（消耗型，可以一直買）
const GOLD_ITEMS := [
	{"id": "g_hint", "name": "提示 ×3", "item": "hint", "count": 3, "price_gold": 230},
	{"id": "g_undo", "name": "撤銷 ×3", "item": "undo", "count": 3, "price_gold": 180},
	{"id": "g_slot", "name": "暫存 +1 ×2", "item": "slot", "count": 2, "price_gold": 240},
]

## 小屋主題：換掉屋內牆面與屋外景色，加上應景裝飾（家具照舊擺著）
const THEMES := [
	# series：集滿這個圖鑑系列就免費送
	{"id": "sweets", "name": "甜點派對", "desc": "粉彩壁紙、大蛋糕、氣球與棒棒糖", "price_gold": 3000, "price_twd": 60, "series": "food"},
	{"id": "halloween", "name": "萬聖節之夜", "desc": "滿月、南瓜田、魔藥鍋、小幽靈與蝙蝠", "price_gold": 3000, "price_twd": 60, "series": "animal"},
	{"id": "sakura", "name": "櫻花春日", "desc": "粉色壁紙、櫻花樹、飄落的花瓣", "price_gold": 3000, "price_twd": 60, "series": "life"},
	{"id": "xmas", "name": "聖誕雪夜", "desc": "雪地、雪人、聖誕樹與禮物", "price_gold": 3800, "price_twd": 90, "series": "travel"},
	{"id": "autumn", "name": "楓葉秋日", "desc": "楓紅大樹、落葉堆、蘋果籃與蘑菇", "price_gold": 3000, "price_twd": 60, "series": "forest"},
	{"id": "summer", "name": "夏夜螢火", "desc": "銀河星空、螢火蟲、風鈴與西瓜", "price_gold": 3800, "price_twd": 90, "series": "sea"},
	# 第二套：集滿該系列且每張都 3 星才送（tier 2）
	{"id": "picnic", "name": "果園野餐", "desc": "紅白格紋、野餐籃、結滿橘子的果樹與蝴蝶", "price_gold": 4500, "price_twd": 90, "series": "food", "tier": 2},
	{"id": "farm", "name": "小小牧場", "desc": "穀倉木牆、雞蛋籃、綿羊、母雞和小雞", "price_gold": 4500, "price_twd": 90, "series": "animal", "tier": 2},
	{"id": "rainy", "name": "雨天午後", "desc": "窗外下雨、熱茶、雨靴、水窪與彩虹", "price_gold": 4500, "price_twd": 90, "series": "life", "tier": 2},
	{"id": "balloon", "name": "熱氣球之旅", "desc": "明信片、行李箱、地球儀，天上飄著熱氣球", "price_gold": 4500, "price_twd": 90, "series": "travel", "tier": 2},
	{"id": "mushroom", "name": "發光蘑菇森林", "desc": "苔蘚牆、垂藤、會發光的大蘑菇與藍色螢火蟲", "price_gold": 4500, "price_twd": 90, "series": "forest", "tier": 2},
	{"id": "beach", "name": "海灘假期", "desc": "藍白條紋、救生圈、沙灘、海浪、沙堡與螃蟹", "price_gold": 4500, "price_twd": 90, "series": "sea", "tier": 2},
]

## 方塊造型：只換外觀，顏色與玩法不變
const SKINS := [
	{"id": "wood", "name": "木頭積木", "desc": "預設造型", "price_gold": 0, "price_twd": 0},
	{"id": "candy", "name": "糖果", "desc": "圓潤亮晶晶，帶斜條紋", "price_gold": 2300, "price_twd": 60},
	{"id": "yarn", "name": "毛線", "desc": "針織紋路，毛茸茸", "price_gold": 2300, "price_twd": 60},
	{"id": "cookie", "name": "糖霜餅乾", "desc": "烤餅乾加上彩色糖霜與糖珠", "price_gold": 3000, "price_twd": 60},
	{"id": "gem", "name": "寶石", "desc": "切面寶石，會閃光", "price_gold": 4500, "price_twd": 90},
	{"id": "jelly", "name": "果凍", "desc": "半透明 QQ 果凍，有小氣泡", "price_gold": 3000, "price_twd": 60},
	{"id": "pixel", "name": "像素", "desc": "8 位元復古像素風", "price_gold": 2300, "price_twd": 60},
	{"id": "ice", "name": "冰塊", "desc": "冰凍的方塊，帶霜花和裂紋", "price_gold": 3800, "price_twd": 90},
]


static func default_shop() -> Dictionary:
	return {"no_ads": false, "bought": [], "themes": [], "theme": "", "skins": ["wood"], "skin": "wood"}


static func find(id: String) -> Dictionary:
	for list in [IAP, GOLD_ITEMS, THEMES, SKINS]:
		for p in list:
			if p["id"] == id:
				return p
	return {}


static func kind_of(id: String) -> String:
	for p in GOLD_ITEMS:
		if p["id"] == id:
			return "gold_item"
	for p in THEMES:
		if p["id"] == id:
			return "theme"
	for p in SKINS:
		if p["id"] == id:
			return "skin"
	return "iap"


static func shop(store) -> Dictionary:
	if not store.data.get("shop") is Dictionary:
		store.data["shop"] = default_shop()
	return store.data["shop"]


static func owns(store, id: String) -> bool:
	var sh := shop(store)
	match kind_of(id):
		"theme":
			return id in sh["themes"]
		"skin":
			return id in sh["skins"]
	return id in sh["bought"]


## 這個商品現在還能買嗎（一次性商品買過就不行；移除廣告已生效時新手禮包仍可買）
static func can_buy(store, id: String) -> bool:
	var p := find(id)
	if p.is_empty():
		return false
	if kind_of(id) == "gold_item":
		return true
	if kind_of(id) != "iap":
		return not owns(store, id)
	if bool(p.get("once", false)) and owns(store, id):
		return false
	if id == "no_ads" and bool(shop(store)["no_ads"]):
		return false
	return true


## 付款成功後發放（儲值或用錢買主題／造型都走這裡）
static func grant(store, id: String) -> bool:
	if not can_buy(store, id):
		return false
	var sh := shop(store)
	match kind_of(id):
		"theme":
			sh["themes"].append(id)
			return true
		"skin":
			sh["skins"].append(id)
			return true
	var p := find(id)
	var g: Dictionary = p["grant"]
	if bool(g.get("no_ads", false)):
		sh["no_ads"] = true
	if g.has("gold"):
		store.add_gold(int(g["gold"]))
	var items: Dictionary = g.get("items", {})
	for it in items:
		store.add_item(it, int(items[it]))
	if bool(p.get("once", false)):
		sh["bought"].append(id)
	return true


## 用金幣買主題／造型
static func buy_with_gold(store, id: String) -> bool:
	var p := find(id)
	if p.is_empty() or kind_of(id) == "iap" or owns(store, id):
		return false
	var price := int(p["price_gold"])
	if store.gold() < price:
		return false
	store.data["gold"] = store.gold() - price
	if kind_of(id) == "gold_item":
		store.add_item(String(p["item"]), int(p["count"]))
		return true
	return grant(store, id)


## 換上主題／造型（必須已擁有；主題傳 "" 代表原本的樣子）
static func equip(store, id: String) -> bool:
	var sh := shop(store)
	if id == "":
		sh["theme"] = ""
		return true
	if not owns(store, id):
		return false
	match kind_of(id):
		"theme":
			sh["theme"] = id
		"skin":
			sh["skin"] = id
		_:
			return false
	return true


## 恢復購買：模擬版沒有伺服器，回傳已擁有的永久商品數
static func restore(store) -> int:
	var sh := shop(store)
	return sh["bought"].size() + sh["themes"].size() + sh["skins"].size() - 1
