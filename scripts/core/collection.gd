extends RefCounted
## 物品圖鑑（純邏輯，2026-11-23）：遊戲裡所有能拿到的東西，分組列出，記錄有沒有收集過。
## 背包物品（素材、標本、禮物、魚餌）和家具賣掉或用掉之後仍算收集過：存檔 data["found"] 記錄拿過的 id（SaveStore.note_found 補上）。
## 兌換碼限定的東西（code = true）還沒拿到時不顯示名稱。

const Products = preload("res://scripts/core/products.gd")
const Market = preload("res://scripts/core/market.gd")
const Fishing = preload("res://scripts/core/fishing.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")

## kind：畫面用來挑預覽畫法；bag = 背包物品、fish = 釣到的魚、furniture = 家具，其餘是商店商品的種類
static func groups() -> Array:
	var fish := []
	for c in Fishing.catalog():
		fish.append(String(c["id"]))
	var dishes := []
	for r in load("res://scripts/core/cooking.gd").RECIPES:
		dishes.append(String(r["id"]))
	var furniture := []
	for it in CabinItems.ITEMS:
		furniture.append(String(it["id"]))
	var out := [
		{"title": "稀有素材與禮物", "kind": "bag", "ids": Market.ITEMS.keys()},
		{"title": "魚餌", "kind": "bag", "ids": Fishing.BAITS.keys()},
		{"title": "釣到的魚", "kind": "fish", "ids": fish},
		{"title": "菜圃作物", "kind": "bag", "ids": load("res://scripts/core/garden.gd").CROPS.map(func(c: Dictionary) -> String: return String(c["id"]))},
		{"title": "營火料理", "kind": "bag", "ids": dishes},
		{"title": "小木屋家具", "kind": "furniture", "ids": furniture},
	]
	for spec in [["寵物", "pet", Products.PETS], ["小屋主題", "theme", Products.THEMES], ["小屋擴建", "expansion", Products.EXPANSIONS],
			["方塊造型", "skin", Products.SKINS], ["相框", "frame", Products.FRAMES], ["工具盤", "tray", Products.TRAYS],
			["方塊音色", "sound", Products.SOUNDS], ["人物時裝", "costume", Products.COSTUMES], ["唱片", "record", Products.RECORDS]]:
		var ids := []
		for p in spec[2]:
			ids.append(String(p["id"]))
		out.append({"title": spec[0], "kind": spec[1], "ids": ids})
	return out


static func has(store, kind: String, id: String) -> bool:
	match kind:
		"bag":
			return id in store.data["found"] or int(store.data["bag"].get(id, 0)) > 0
		"fish":
			return int(store.data["fishing"]["caught"].get(id, 0)) > 0
		"furniture":
			return store.owns(id) or id in store.data["found"]
	return Products.owns(store, id)


## 兌換碼限定、還沒拿到 → 名稱顯示成「？？？」
static func secret(store, kind: String, id: String) -> bool:
	if kind == "furniture":
		return bool(CabinItems.find(id).get("code", false)) and not has(store, kind, id)
	if kind in ["bag", "fish"]:
		return false
	return bool(Products.find(id).get("code", false)) and not has(store, kind, id)


static func name_of(kind: String, id: String) -> String:
	match kind:
		"bag":
			return Market.name_of(id)
		"fish":
			return String(Fishing.find(id).get("name", id))
		"furniture":
			return String(CabinItems.find(id).get("name", id))
	return String(Products.find(id).get("name", id))


## 稀有度 0 一般、1 稀有、2 珍貴、3 傳說（名稱見 Market.RARITY_NAMES）。背包物品用 Market.rarity（依參考價）。
static func rarity(kind: String, id: String) -> int:
	match kind:
		"bag":
			return Market.rarity(id)
		"fish":  # 依金幣：小魚／舊長靴 普通、鱒魚／大鯉魚 稀有、鮭魚／四季限定 珍貴、金魚／錦鯉 傳說
			var g := int(Fishing.find(id).get("gold", 0))
			return 3 if g >= 150 else (2 if g >= 100 else (1 if g >= 40 else 0))
		"furniture":  # 釣到的、祭典限定、森林探險登頂 = 傳說；其他依價格
			var it := CabinItems.find(id)
			if CabinItems.source(it) != "":
				return 3
			var p := int(it.get("price", 0))
			return 2 if p >= 400 else (1 if p >= 180 else 0)
	var pr := Products.find(id)
	if pr.has("rarity"):  # 唱片：目錄裡寫好的稀有度
		return int(pr["rarity"])
	if bool(pr.get("code", false)) or pr.has("pass") or pr.has("iap"):
		return 3  # 兌換碼、通行證、限定套組
	var pg := int(pr.get("price_gold", 0))
	return 2 if pg >= 5000 else (1 if pg >= 3000 else 0)


## 只有 id 時猜種類（取得物品的畫面用）
static func kind_of(id: String) -> String:
	if Market.ITEMS.has(id) or Fishing.BAITS.has(id) or id.begins_with("dish_") or id.begins_with("crop_"):
		return "bag"
	if not Fishing.find(id).is_empty():
		return "fish"
	if not CabinItems.find(id).is_empty():
		return "furniture"
	return Products.kind_of(id)


## 收集進度 [拿到, 全部]
static func progress(store) -> Array:
	var got := 0
	var total := 0
	for g in groups():
		for id in g["ids"]:
			total += 1
			if has(store, String(g["kind"]), String(id)):
				got += 1
	return [got, total]
