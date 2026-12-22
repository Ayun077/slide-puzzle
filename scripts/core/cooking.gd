extends RefCounted
## 營火料理（純邏輯，2026-11-25）：釣到的魚放進背包當食材，在營火邊和探險素材一起煮成料理。
## 料理和魚都不能交易（避免刷金幣），主要用來交給上門的訪客（訪客委託改成「要東西」）。
## 「fish」= 任何一種食材魚，從最便宜的開始用。

const Fishing = preload("res://scripts/core/fishing.gd")

## 可以當食材的魚（小魚、雜物、金魚、錦鯉、鮭魚不算：金魚和鮭魚做成標本，錦鯉太漂亮捨不得吃）
const FISH := ["crucian", "shrimp", "trout", "crab", "catfish", "carp", "sakura_trout", "ayu", "bass", "smelt", "icefish", "sunfish", "pike", "rainbow"]

## price 只用來決定稀有度（料理不能交易）
const RECIPES := [
	{"id": "dish_skewer", "name": "烤魚串", "fish": 2, "mat": {}, "price": 60},
	{"id": "dish_smoked", "name": "松脂燻魚", "fish": 1, "mat": {"resin": 1}, "price": 80},
	# 2026-12-22 小菜圃的料理
	{"id": "dish_veg_soup", "name": "蔬菜濃湯", "fish": 0, "mat": {"crop_carrot": 1, "crop_potato": 2}, "price": 90},
	{"id": "dish_tomato_fish", "name": "番茄燉魚", "fish": 1, "mat": {"crop_tomato": 2}, "price": 110},
	{"id": "dish_berry_pancake", "name": "草莓鬆餅", "fish": 0, "mat": {"crop_strawberry": 3}, "price": 130},
	{"id": "dish_corn_soup", "name": "玉米濃湯", "fish": 0, "mat": {"crop_corn": 2, "crop_potato": 1}, "price": 140},
	{"id": "dish_cabbage_roll", "name": "高麗菜魚捲", "fish": 1, "mat": {"crop_cabbage": 2}, "price": 160},
	{"id": "dish_pumpkin_pie", "name": "南瓜派", "fish": 0, "mat": {"crop_pumpkin": 3}, "price": 170},
	{"id": "dish_sunflower_fish", "name": "葵花籽烤魚", "fish": 1, "mat": {"crop_sunflower": 2}, "price": 180},
	{"id": "dish_pepper_roast", "name": "甜椒烤蔬菜", "fish": 0, "mat": {"crop_pepper": 2, "crop_potato": 1}, "price": 150},
	{"id": "dish_melon_ice", "name": "西瓜冰沙", "fish": 0, "mat": {"crop_watermelon": 3}, "price": 160},
	{"id": "dish_pineapple_cake", "name": "鳳梨酥", "fish": 0, "mat": {"crop_pineapple": 3}, "price": 190},
	{"id": "dish_berry_jam", "name": "藍莓果醬", "fish": 0, "mat": {"crop_blueberry": 3}, "price": 170},
	{"id": "dish_eggplant_stew", "name": "番茄燉茄子", "fish": 0, "mat": {"crop_eggplant": 2, "crop_tomato": 2}, "price": 180},
	{"id": "dish_grape_juice", "name": "葡萄汁", "fish": 0, "mat": {"crop_grape": 3}, "price": 170},
	{"id": "dish_star_platter", "name": "星星水果盤", "fish": 0, "mat": {"crop_starfruit": 2, "crop_grape": 1, "crop_watermelon": 1}, "price": 260},
	{"id": "dish_berry_tart", "name": "野莓松果塔", "fish": 0, "mat": {"wild_berry": 2, "pinecone": 1}, "price": 90},
	{"id": "dish_mushroom_soup", "name": "蘑菇魚湯", "fish": 1, "mat": {"wild_mushroom": 1}, "price": 120},
	{"id": "dish_pie", "name": "柴烤魚派", "fish": 3, "mat": {"spruce": 1}, "price": 150},
	{"id": "dish_honey_fish", "name": "蜂蜜烤魚", "fish": 2, "mat": {"honey": 1}, "price": 250},
	{"id": "dish_soup", "name": "雪絨花魚湯", "fish": 2, "mat": {"edelweiss": 1}, "price": 300},
	{"id": "dish_feast", "name": "森林大餐", "fish": 3, "mat": {"wild_mushroom": 1, "wild_berry": 1, "honey": 1}, "price": 500},
]


static func is_fish(id: String) -> bool:
	return id in FISH


static func is_dish(id: String) -> bool:
	return id.begins_with("dish_")


static func find(id: String) -> Dictionary:
	for r in RECIPES:
		if String(r["id"]) == id:
			return r
	return {}


static func name_of(id: String) -> String:
	return String(find(id).get("name", id))


## 在營火邊才能煮（小木屋外面有營火）
static func can_use(store) -> bool:
	return store.owns("campfire")


static func count(store, id: String) -> int:
	return int(store.data["bag"].get(id, 0))


static func fish_count(store) -> int:
	var n := 0
	for f in FISH:
		n += count(store, f)
	return n


## 釣到食材魚：放進背包
static func add_fish(store, id: String) -> bool:
	if not is_fish(id):
		return false
	store.data["bag"][id] = count(store, id) + 1
	return true


static func _take(store, id: String, n: int) -> void:
	store.data["bag"][id] = count(store, id) - n
	if count(store, id) <= 0:
		store.data["bag"].erase(id)


## 用掉 n 條食材魚：先用最便宜的
static func take_fish(store, n: int) -> bool:
	if fish_count(store) < n:
		return false
	var order := FISH.duplicate()
	order.sort_custom(func(a, b): return int(Fishing.find(a).get("gold", 0)) < int(Fishing.find(b).get("gold", 0)))
	for f in order:
		while n > 0 and count(store, f) > 0:
			_take(store, f, 1)
			n -= 1
	return true


## 少了什麼（空字串 = 材料都夠）
static func missing(store, id: String) -> String:
	var r := find(id)
	if r.is_empty():
		return "?"
	if fish_count(store) < int(r["fish"]):
		return "fish"
	for m in r["mat"]:
		if count(store, m) < int(r["mat"][m]):
			return String(m)
	return ""


static func cook(store, id: String) -> bool:
	if not can_use(store) or missing(store, id) != "":
		return false
	var r := find(id)
	take_fish(store, int(r["fish"]))
	for m in r["mat"]:
		_take(store, m, int(r["mat"][m]))
	store.data["bag"][id] = count(store, id) + 1
	return true


## 交出東西：any_fish = 任何食材魚
static func give(store, id: String, n: int) -> bool:
	if id == "any_fish":
		return take_fish(store, n)
	if count(store, id) < n:
		return false
	_take(store, id, n)
	return true


static func has(store, id: String, n: int) -> bool:
	if id == "any_fish":
		return fish_count(store) >= n
	return count(store, id) >= n
