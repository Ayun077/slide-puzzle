extends RefCounted
## 商店商品目錄與發放邏輯（純資料，可在無畫面測試中驗證）。
## 2026-11-23 開發者要求：金幣價格統一提高約 1.5 倍（主題 3,000～4,500、造型 2,300～4,500、單項道具 180～240）
## 原則（2026-11-23 與開發者討論）：只賣「方便」和「好看」，不賣會讓排行榜分數變高的東西；不做抽獎。
## - 儲值商品（price_twd）：模擬版直接成功；之後接 Google Play Billing，價格以 Play 回傳的在地價格為準
## - 大額金幣商品（price_gold）：主題、方塊造型，也可以直接用錢買（price_twd）
## 存檔欄位 data["shop"]：no_ads、bought（一次性商品）、themes、theme（使用中）、skins、skin（使用中）

## 儲值（花真錢）
const IAP := [
	{"id": "starter", "name": "新手禮包", "price_twd": 190, "once": true, "tag": "只能買一次・含移除廣告",
		"grant": {"no_ads": true, "gold": 1000, "items": {"hint": 5, "undo": 5, "slot": 5}}},
	{"id": "no_ads", "name": "移除廣告", "price_twd": 150, "once": true, "tag": "",
		"grant": {"no_ads": true}},
	{"id": "coins_s", "name": "一小袋金幣", "price_twd": 30, "tag": "", "grant": {"gold": 300}},
	{"id": "coins_m", "name": "一大袋金幣", "price_twd": 90, "tag": "", "grant": {"gold": 1000}},
	{"id": "coins_l", "name": "一箱金幣", "price_twd": 190, "tag": "最划算", "grant": {"gold": 2500}},
	{"id": "items_pack", "name": "道具包", "price_twd": 60, "tag": "", "grant": {"items": {"hint": 10, "undo": 10, "slot": 10}}},
	{"id": "pass", "name": "季節通行證", "price_twd": 150, "tag": "這一季有效", "grant": {"pass": true}},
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
	{"id": "sweets", "name": "甜點派對", "desc": "粉彩壁紙、大蛋糕、氣球與棒棒糖", "price_gold": 3000, "price_twd": 60},
	{"id": "halloween", "name": "萬聖節之夜", "desc": "滿月、南瓜田、魔藥鍋、小幽靈與蝙蝠", "price_gold": 3000, "price_twd": 60},
	{"id": "sakura", "name": "櫻花春日", "desc": "粉色壁紙、櫻花樹、飄落的花瓣", "price_gold": 3000, "price_twd": 60},
	{"id": "xmas", "name": "聖誕雪夜", "desc": "雪地、雪人、聖誕樹與禮物", "price_gold": 3800, "price_twd": 90},
	{"id": "autumn", "name": "楓葉秋日", "desc": "楓紅大樹、落葉堆、蘋果籃與蘑菇", "price_gold": 3000, "price_twd": 60},
	{"id": "summer", "name": "夏夜螢火", "desc": "銀河星空、螢火蟲、風鈴與西瓜", "price_gold": 3800, "price_twd": 90},
	# 第二套：集滿該系列且每張都 3 星才送（tier 2）
	{"id": "picnic", "name": "果園野餐", "desc": "紅白格紋、野餐籃、結滿橘子的果樹與蝴蝶", "price_gold": 4500, "price_twd": 90},
	{"id": "farm", "name": "小小牧場", "desc": "穀倉木牆、雞蛋籃、綿羊、母雞和小雞", "price_gold": 4500, "price_twd": 90},
	{"id": "rainy", "name": "雨天午後", "desc": "窗外下雨、熱茶、雨靴、水窪與彩虹", "price_gold": 4500, "price_twd": 90},
	{"id": "balloon", "name": "熱氣球之旅", "desc": "明信片、行李箱、地球儀，天上飄著熱氣球", "price_gold": 4500, "price_twd": 90},
	{"id": "mushroom", "name": "發光蘑菇森林", "desc": "苔蘚牆、垂藤、會發光的大蘑菇與藍色螢火蟲", "price_gold": 4500, "price_twd": 90, "series": "forest", "tier": 2},
	{"id": "desert", "name": "沙漠金字塔", "desc": "金色沙丘、金字塔、仙人掌與駱駝商隊", "price_gold": 0, "code": true},
	{"id": "beach", "name": "海灘假期", "desc": "藍白條紋、救生圈、沙灘、海浪、沙堡與螃蟹", "price_gold": 4500, "price_twd": 90, "series": "sea", "tier": 2},
]

## 方塊造型：只換外觀，顏色與玩法不變
const SKINS := [
	{"id": "wood", "name": "木頭積木", "desc": "預設造型", "price_gold": 0, "price_twd": 0},
	{"id": "candy", "name": "糖果", "desc": "圓潤亮晶晶，帶斜條紋", "price_gold": 2300, "price_twd": 60},
	{"id": "yarn", "name": "毛線", "desc": "針織紋路，毛茸茸", "price_gold": 2300, "price_twd": 60},
	{"id": "cookie", "name": "糖霜餅乾", "desc": "烤餅乾加上彩色糖霜與糖珠", "price_gold": 3000, "price_twd": 60, "series": "food", "tier": 2},
	{"id": "gem", "name": "寶石", "desc": "切面寶石，會閃光", "price_gold": 4500, "price_twd": 90},
	{"id": "jelly", "name": "果凍", "desc": "半透明 QQ 果凍，有小氣泡", "price_gold": 3000, "price_twd": 60},
	{"id": "pixel", "name": "像素", "desc": "8 位元復古像素風", "price_gold": 2300, "price_twd": 60},
	{"id": "ice", "name": "冰塊", "desc": "冰凍的方塊，帶霜花和裂紋", "price_gold": 3800, "price_twd": 90},
]


## ---------- 2026-11-23 新增：寵物、小屋擴建、相框／工具盤造型、方塊音色組、主題家具套組、季節通行證 ----------

## 寵物：會在屋內外走動（大額金幣）
const PETS := [
	{"id": "pet_rabbit", "name": "小兔子", "desc": "在草地上蹦蹦跳跳，耳朵會動", "price_gold": 5000},
	{"id": "pet_hedgehog", "name": "小刺蝟", "desc": "慢慢散步，累了就縮成一顆球", "price_gold": 5500, "series": "animal", "tier": 2},
	{"id": "pet_fox", "name": "小狐狸", "desc": "尾巴蓬鬆，喜歡在營火邊打盹", "price_gold": 6000},
	{"id": "pet_owl", "name": "貓頭鷹", "desc": "眨眼睛、偶爾飛一圈，晚上眼睛會發亮", "price_gold": 6500},
	# 2026-11-23：兌換碼限定（code = true：商店不賣、也不顯示，兌換後才出現）
	{"id": "pet_orangecat", "name": "小橘貓", "desc": "原本的橘貓室友，現在會到處散步了", "price_gold": 0, "code": true},
	{"id": "pet_calico", "name": "三花貓", "desc": "白底配橘色和黑色的花紋", "price_gold": 0, "code": true},
	{"id": "pet_shiba", "name": "柴犬", "desc": "原本的柴犬鄰居，搬來一起住了", "price_gold": 0, "code": true},
	{"id": "pet_tiger", "name": "小老虎", "desc": "還很小的老虎，圓耳朵、條紋尾巴", "price_gold": 0, "code": true},
	{"id": "pet_bluesheep", "name": "淺藍綿羊", "desc": "毛是淺藍色的綿羊，眼睛會發亮", "price_gold": 0, "code": true},
	{"id": "pet_gorilla", "name": "跳舞猩猩", "desc": "在主頁門口原地轉圈跳舞", "price_gold": 0, "code": true},
	{"id": "pet_medjed", "name": "Q 版梅傑德", "desc": "古埃及神話裡罩著白布的神，飄來飄去", "price_gold": 0, "code": true},
]

## 人物時裝（兌換碼限定；之後人物設計會有更多）
const COSTUMES := [
	{"id": "cos_beard", "name": "小白鬍子", "desc": "蓬蓬的白鬍子", "price_gold": 0, "code": true, "acc": "beard"},
]

## 功能解鎖（兌換碼限定）
const UNLOCKS := [
	{"id": "unl_salmon", "name": "池塘鮭魚", "desc": "池塘多了鮭魚可以釣", "price_gold": 0, "code": true},
]

## 小屋擴建：每個多一個可以布置的空間（裡面的家具另外買）
const EXPANSIONS := [
	{"id": "exp_attic", "name": "閣樓", "desc": "屋頂下的小房間，有天窗可以看星星", "price_gold": 6000, "area": "attic"},
	{"id": "exp_tree", "name": "樹屋", "desc": "大樹上的秘密基地，有繩梯和吊床", "price_gold": 8000, "area": "tree"},
	{"id": "exp_boat", "name": "湖邊船屋", "desc": "蓋在湖面上的木屋，可以划船、掛釣竿", "price_gold": 10000, "area": "boat"},
]

## 相框造型：過關展示的像素圖、小屋牆上的相框
## series：圖鑑該系列免費送（tier 2 = 全部 3 星才送）；pass：季節通行證付費線限定（不能用金幣買）
const FRAMES := [
	{"id": "frame_wood", "name": "原木框", "desc": "預設造型", "price_gold": 0},
	{"id": "frame_gold", "name": "金色畫框", "desc": "華麗的雕花金框", "price_gold": 2300, "series": "travel", "tier": 2},
	{"id": "frame_flower", "name": "花環框", "desc": "四周開滿小花", "price_gold": 2300},
	{"id": "frame_reed", "name": "湖畔蘆葦框", "desc": "蘆葦、香蒲和小水滴", "price_gold": 3000},
	{"id": "frame_stone", "name": "山岳石框", "desc": "石塊堆成，角落有積雪", "price_gold": 3000},
	{"id": "frame_rope", "name": "碼頭繩框", "desc": "粗麻繩繞一圈，掛著小船錨", "price_gold": 3000},
	{"id": "frame_spring", "name": "櫻花框", "desc": "春季通行證限定", "price_gold": 0, "pass": "spring"},
	{"id": "frame_summer", "name": "貝殼框", "desc": "夏季通行證限定", "price_gold": 0, "pass": "summer"},
	{"id": "frame_autumn", "name": "楓葉框", "desc": "秋季通行證限定", "price_gold": 0, "pass": "autumn"},
	{"id": "frame_winter", "name": "雪花框", "desc": "冬季通行證限定", "price_gold": 0, "pass": "winter"},
]

## 工具盤造型：關卡的木盤與下方暫存區
const TRAYS := [
	{"id": "tray_wood", "name": "原木盤", "desc": "預設造型", "price_gold": 0},
	{"id": "tray_felt", "name": "綠絨布盤", "desc": "像桌遊的綠色絨布", "price_gold": 2300},
	{"id": "tray_candy", "name": "粉彩盤", "desc": "粉紅與薄荷色的甜點盤", "price_gold": 2300, "series": "life", "tier": 2},
	{"id": "tray_marble", "name": "大理石盤", "desc": "白色大理石帶灰色紋路", "price_gold": 3000},
	{"id": "tray_lake", "name": "湖水盤", "desc": "藍色湖水與小漣漪", "price_gold": 3800, "series": "lake", "tier": 2},
	{"id": "tray_snow", "name": "雪山盤", "desc": "白雪覆蓋的石盤", "price_gold": 3800, "series": "mountain", "tier": 2},
	{"id": "tray_deck", "name": "船板盤", "desc": "碼頭的木甲板與銅釘", "price_gold": 3800, "series": "pier", "tier": 2},
]

## 方塊音色組（設定裡原本的 4 種免費）
const SOUNDS := [
	{"id": "snd_musicbox", "name": "音樂盒音色", "desc": "清脆的八音盒", "price_gold": 1500, "style": "musicbox"},
	{"id": "snd_bell", "name": "手搖鈴音色", "desc": "圓潤的鐘聲", "price_gold": 1500, "style": "bell"},
]

## 主題家具套組：已擁有的主題才能買；套用後床、地毯、椅子、窗簾跟著主題換花色
const SET_PRICE := 1500


static func set_id(theme_id: String) -> String:
	return "set_" + theme_id


static func theme_sets() -> Array:
	var out := []
	for t in THEMES:
		out.append({"id": set_id(String(t["id"])), "name": "家具套組", "desc": "床單、地毯、椅墊、窗簾跟著主題換", "price_gold": SET_PRICE, "theme": t["id"]})
	return out


## 存檔欄位對應（kind → data["shop"] 裡的陣列）
const OWN_KEY := {"theme": "themes", "skin": "skins", "pet": "pets", "expansion": "exps", "frame": "frames", "tray": "trays", "sound": "sounds", "set": "sets", "costume": "costumes", "unlock": "unlocks"}
## 可以「換上」的種類 → 使用中欄位
const EQUIP_KEY := {"theme": "theme", "skin": "skin", "frame": "frame", "tray": "tray", "costume": "costume"}


static func default_shop() -> Dictionary:
	return {"no_ads": false, "bought": [], "themes": [], "theme": "", "skins": ["wood"], "skin": "wood",
		"pets": [], "exps": [], "frames": ["frame_wood"], "frame": "frame_wood", "trays": ["tray_wood"], "tray": "tray_wood",
		"sounds": [], "sets": [], "costumes": [], "costume": "", "unlocks": []}


static func find(id: String) -> Dictionary:
	for list in [IAP, GOLD_ITEMS, THEMES, SKINS, PETS, EXPANSIONS, FRAMES, TRAYS, SOUNDS, COSTUMES, UNLOCKS]:
		for p in list:
			if p["id"] == id:
				return p
	if id.begins_with("set_"):
		for p in theme_sets():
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
	for pre in [["pet_", "pet"], ["exp_", "expansion"], ["frame_", "frame"], ["tray_", "tray"], ["snd_", "sound"], ["set_", "set"], ["cos_", "costume"], ["unl_", "unlock"]]:
		if id.begins_with(pre[0]):
			return pre[1]
	return "iap"


static func shop(store) -> Dictionary:
	if not store.data.get("shop") is Dictionary:
		store.data["shop"] = default_shop()
	return store.data["shop"]


static func owns(store, id: String) -> bool:
	var sh := shop(store)
	var k := kind_of(id)
	if OWN_KEY.has(k):
		return id in sh.get(OWN_KEY[k], [])
	return id in sh["bought"]


## 這個商品只能用其他方式拿到（通行證限定），不能用金幣或錢買
static func reward_only(id: String) -> bool:
	var p := find(id)
	return p.has("pass") or bool(p.get("code", false))


## 這個商品現在還能買嗎（一次性商品買過就不行；移除廣告已生效時新手禮包仍可買）
static func can_buy(store, id: String) -> bool:
	var p := find(id)
	if p.is_empty():
		return false
	if kind_of(id) == "gold_item":
		return true
	if kind_of(id) == "set":
		return not owns(store, id) and owns(store, String(p["theme"]))  # 套組要先有主題
	if kind_of(id) != "iap":
		return not owns(store, id) and not reward_only(id)
	if id == "pass":
		return not bool(store.data.get("pass", {}).get("premium", false))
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
	var k := kind_of(id)
	if OWN_KEY.has(k):
		sh[OWN_KEY[k]].append(id)
		return true
	var p := find(id)
	var g: Dictionary = p["grant"]
	if bool(g.get("pass", false)):
		store.data["pass"]["premium"] = true  # 季節通行證付費線（只對這一季有效）
		return true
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
	if p.is_empty() or kind_of(id) == "iap" or not can_buy(store, id):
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
	if id == "cos_none":
		sh["costume"] = ""
		return true
	if not owns(store, id):
		return false
	var k := kind_of(id)
	if k == "sound":
		store.data["settings"]["slide_sound"] = String(find(id)["style"])
		return true
	if not EQUIP_KEY.has(k):
		return false
	sh[EQUIP_KEY[k]] = id
	return true


## 直接送（系列獎勵、通行證、釣魚）：已經有就回傳 false
static func give(store, id: String) -> bool:
	var k := kind_of(id)
	if not OWN_KEY.has(k) or owns(store, id):
		return false
	shop(store)[OWN_KEY[k]].append(id)
	return true


## 恢復購買：模擬版沒有伺服器，回傳已擁有的永久商品數
static func restore(store) -> int:
	var sh := shop(store)
	var n: int = sh["bought"].size() - 3  # 預設的方塊、相框、工具盤不算
	for k in OWN_KEY.values():
		n += sh.get(k, []).size()
	return n
