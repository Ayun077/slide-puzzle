extends RefCounted
## 稀有物品與交易市集（純邏輯，2026-11-23；模擬版）
## 只能交易「稀有物品」，只用金幣。正式版要接伺服器（物品歸屬、扣款、防作弊都在伺服器做）；
## 模擬版的掛賣由「森林商人」（日期當種子）產生，賣出就是賣給收購商。
## 稀有物品來源：森林探險素材、釣魚標本、季節祭典限定家具、訪客連續委託的手作禮物。

const FEE := 0.1             # 成交手續費（金幣回收，避免通膨）
## 2026-11-25 開發者：交易不限次數（trades 只留著計數）
const LISTINGS := 6

## 背包裡的稀有物品（素材、標本、禮物）：id → [名稱, 參考價]
const ITEMS := {
	"resin": ["松脂", 40], "spruce": ["雲杉木", 80], "edelweiss": ["雪絨花", 150], "star_sand": ["星砂", 400],
	"specimen_goldfish": ["金魚標本", 120], "specimen_salmon": ["鮭魚標本", 90],
	"carved_bird": ["木雕小鳥", 300],
	# 2026-11-25 開發者：「物品還是太少」→ 森林探險多撿到的東西（expedition.gd 的 FINDS）
	"pinecone": ["松果", 30], "wild_berry": ["野莓", 50], "wild_mushroom": ["森林蘑菇", 70],
	"feather": ["藍色羽毛", 120], "honey": ["野蜂蜜", 200], "amber": ["琥珀", 350],
}
## 季節祭典限定家具也能交易（在小木屋家具裡）
const FURNITURE_PRICE := 600
const SELLERS := ["山腳的松鼠", "旅行的狐狸", "河邊的河狸", "雪山的兔子", "碼頭的海鷗", "森林的刺蝟"]


static func is_furniture(id: String) -> bool:
	return id.begins_with("fest_")


static func name_of(id: String) -> String:
	if ITEMS.has(id):
		return String(ITEMS[id][0])
	var fishing = load("res://scripts/core/fishing.gd")
	if id.begins_with("bait_"):
		return String(fishing.BAITS.get(id, {}).get("name", id))
	if id.begins_with("dish_"):
		return load("res://scripts/core/cooking.gd").name_of(id)
	if id.begins_with("crop_"):
		return String(load("res://scripts/core/garden.gd").find(id).get("name", id))
	# 2026-11-25：釣到的魚（金魚、鮭魚…）放在背包時也要顯示中文名字，不是 goldfish
	var fd: Dictionary = fishing.find(id)
	if not fd.is_empty():
		return String(fd["name"])
	return String(load("res://scripts/core/cabin_items.gd").find(id).get("name", id))


## 稀有度（2026-11-23）：0 一般、1 稀有、2 珍貴、3 傳說。背包／市集的圖示依稀有度換邊框顏色
const RARITY_NAMES := ["一般", "稀有", "珍貴", "傳說"]  # 「普通」已經是難度的翻譯（Normal），稀有度用「一般」（Common）
const BAIT_RARITY := {"bait_common": 0, "bait_rare": 1, "bait_gold": 3}


static func rarity(id: String) -> int:
	if BAIT_RARITY.has(id):
		return int(BAIT_RARITY[id])
	var p := base_price(id)  # 祭典家具 600 → 傳說
	if p >= 500:
		return 3
	if p >= 300:
		return 2
	if p >= 100:
		return 1
	return 0


static func base_price(id: String) -> int:
	if id.begins_with("dish_"):  # 料理不能交易，價格只用來決定稀有度
		return int(load("res://scripts/core/cooking.gd").find(id).get("price", 50))
	return FURNITURE_PRICE if is_furniture(id) else int(ITEMS.get(id, ["", 50])[1])


static func state(store, date: String) -> Dictionary:
	var m: Dictionary = store.data["market"]
	if String(m.get("date", "")) != date:
		m["date"] = date
		m["trades"] = 0
		m["sold_out"] = []
	if not m.get("sold_out") is Array:
		m["sold_out"] = []
	return m




## 今天市集上的掛賣（同一天大家一樣）
static func listings(date: String) -> Array:
	var r := RandomNumberGenerator.new()
	r.seed = hash(date + "|market")
	var ids := ITEMS.keys()
	ids.append_array(["fest_koi_flag", "fest_firefly_jar", "fest_paper_umbrella", "fest_star_lamp", "fest_moon_rabbit", "fest_wood_drum",
		"fest_onsen_tub", "fest_rabbit_lantern", "fest_sakura_lantern", "fest_goldfish_lantern", "fest_scarecrow", "fest_snow_lantern"])
	var out := []
	for k in LISTINGS:
		var id: String = ids[r.randi_range(0, ids.size() - 1)]
		var price := int(round(base_price(id) * r.randf_range(0.85, 1.35) / 5.0)) * 5
		out.append({"id": id, "price": price, "seller": SELLERS[r.randi_range(0, SELLERS.size() - 1)], "k": k})
	return out


## 買下第 k 筆掛賣
static func buy(store, date: String, k: int) -> bool:
	var st := state(store, date)
	var list := listings(date)
	if k < 0 or k >= list.size() or k in st["sold_out"]:
		return false
	var it: Dictionary = list[k]
	if store.gold() < int(it["price"]):
		return false
	var id := String(it["id"])
	if is_furniture(id):
		if store.owns(id):
			return false
		store.data["cabin"].append(id)
	else:
		store.data["bag"][id] = int(store.data["bag"].get(id, 0)) + 1
	store.data["gold"] = store.gold() - int(it["price"])
	st["sold_out"].append(k)
	st["trades"] = int(st["trades"]) + 1
	return true


## 賣給收購商：參考價扣手續費
static func sell_price(id: String) -> int:
	return int(base_price(id) * (1.0 - FEE))


static func sell(store, date: String, id: String) -> bool:
	var st := state(store, date)
	if is_furniture(id):
		if not store.owns(id):
			return false
		store.data["cabin"].erase(id)
	else:
		if not ITEMS.has(id) or int(store.data["bag"].get(id, 0)) <= 0:
			return false  # 魚餌等不是稀有物品的東西不能賣
		store.data["bag"][id] = int(store.data["bag"][id]) - 1
		if int(store.data["bag"][id]) <= 0:
			store.data["bag"].erase(id)
	store.add_gold(sell_price(id))
	st["trades"] = int(st["trades"]) + 1
	return true
