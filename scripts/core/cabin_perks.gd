extends RefCounted
## 家具回饋解謎（2026-11-25 開發者選的玩法調整，輕量版）：小木屋擺了某些家具，主線關卡就有一點小幫助。
## 只有三件、每關各一次、效果小，避免經營太強把解謎變簡單。每日挑戰（排行公平）、無限模式、森林探險（有自己的遺物）不套用。
## 用到加成仍算「用了幫助」：免費提示／撤銷算用了道具，掛鐘擋下的撞牆也算撞牆，所以不會因此拿到完美過關。

const PERKS := {
	"bookshelf": {"free": "hint", "desc": "每關第一次提示免費"},
	"fireplace": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"clock": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
}


## 這個存檔目前有的加成：{hint: 1, undo: 1, guard: true, names: [家具名]}
static func active(store) -> Dictionary:
	var out := {"hint": 0, "undo": 0, "guard": false, "names": []}
	var items = load("res://scripts/core/cabin_items.gd")
	for id in PERKS:
		if not store.owns(id):
			continue
		var p: Dictionary = PERKS[id]
		if p.has("free"):
			out[String(p["free"])] = int(out[String(p["free"])]) + 1
		if bool(p.get("guard", false)):
			out["guard"] = true
		out["names"].append(String(items.find(id).get("name", id)))
	return out


static func desc_of(id: String) -> String:
	return String(PERKS.get(id, {}).get("desc", ""))
