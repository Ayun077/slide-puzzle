extends RefCounted
## 新手見面禮（2026-11-28 開發者：「加前三天的登入禮」）：
## 每日挑戰第 7 關才開，新玩家前幾天沒有「明天再回來」的理由 → 前三個「不同的日子」回主頁各領一份，第三天是寵物。
## 不必連續：哪天回來就領下一份。舊存檔也能領（只會領一次三份）。
## 存檔 data["welcome_gift"] = [已領的日期, ...]（最多 3 個）

const Products = preload("res://scripts/core/products.gd")

const DAYS := [
	{"gold": 300, "hint": 2},
	{"gold": 500, "undo": 3, "slot": 1},
	{"pet": "pet_rabbit", "gold": 300},
]
const PET_DUP_GOLD := 2000  # 第三天的寵物已經有了：改送金幣


static func _list(store) -> Array:
	if not store.data.get("welcome_gift") is Array:
		store.data["welcome_gift"] = []
	return store.data["welcome_gift"]


## 已經領了幾天
static func claimed(store) -> int:
	return _list(store).size()


## 今天能不能領（還沒領滿三天、今天還沒領過）
static func can_claim(store, today: String) -> bool:
	var l := _list(store)
	return l.size() < DAYS.size() and not today in l


## 領今天的那一份，回傳實際給的東西（領不了回傳 {}）
static func claim(store, today: String) -> Dictionary:
	if not can_claim(store, today):
		return {}
	var l := _list(store)
	var r: Dictionary = DAYS[l.size()].duplicate()
	l.append(today)
	if r.has("pet") and not Products.give(store, String(r["pet"])):
		r.erase("pet")
		r["gold"] = int(r.get("gold", 0)) + PET_DUP_GOLD
	for k in r:
		if k == "gold":
			store.add_gold(int(r[k]))
		elif k != "pet":
			store.add_item(k, int(r[k]))
	return r
