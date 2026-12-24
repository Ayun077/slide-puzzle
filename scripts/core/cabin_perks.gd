extends RefCounted
## 家具回饋解謎（2026-11-25 開發者選的玩法調整，輕量版）：小木屋擺了某些家具，主線關卡就有一點小幫助。
## 2026-11-25 開發者：只限「傳說家具」＝稀有度金色（Collection.rarity == 3）：只能釣到的、季節祭典限定（祭典過了只能在市集交易）、
## 森林探險登頂、通行證付費線第 15 級才拿得到的。每一件金色傳說家具都有一種加成（測試會檢查兩邊一致）。
## 每種效果每關最多一次（擁有好幾件同效果的家具不會疊加），避免經營太強把解謎變簡單。
## 每日挑戰（排行公平）、無限模式、森林探險（有自己的遺物）不套用。

const PERKS := {
	"bottle": {"free": "hint", "desc": "每關第一次提示免費"},
	"fest_snowglobe": {"free": "hint", "desc": "每關第一次提示免費"},
	"fish_trophy": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"fest_harvest_basket": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"anchor": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"fest_scarecrow": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"fest_sakura_lantern": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"fest_sakura_bonsai": {"free": "hint", "desc": "每關第一次提示免費"},
	"fest_goldfish_lantern": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"fest_summer_fan": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"fest_snow_lantern": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"fest_onsen_tub": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"fest_noren": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"fest_rabbit_lantern": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"fest_tangyuan_cart": {"free": "hint", "desc": "每關第一次提示免費"},
	"fest_koi_flag": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"fest_paper_pinwheel": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"fest_firefly_jar": {"free": "hint", "desc": "每關第一次提示免費"},
	"fest_bamboo_lantern": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"fest_paper_umbrella": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"fest_stone_frog": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"fest_star_lamp": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"fest_moon_chair": {"free": "hint", "desc": "每關第一次提示免費"},
	"fest_moon_rabbit": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"fest_bbq_grill": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"fest_wood_drum": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"fest_wood_torch": {"free": "hint", "desc": "每關第一次提示免費"},
	"exp_mushroom_lamp": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"exp_star_hourglass": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"exp_owl_totem": {"free": "hint", "desc": "每關第一次提示免費"},
	"pass_aurora_jar": {"free": "hint", "desc": "每關第一次提示免費"},
	"pass_wishing_well": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},
	"pass_moon_chime": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"pass_fox_statue": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"pass_windmill": {"free": "undo", "desc": "每關第一次撤銷免費"},
	"code_motorbike": {"free": "slot", "desc": "每關第一次托盤 +1 免費"},  # 兌換碼限定（2026-11-25）
	"code_stone_grandpa": {"guard": true, "desc": "每關第一次撞牆不扣愛心"},
	"carpenter_block": {"free": "hint", "desc": "每關第一次提示免費"},  # 主線走完，木匠送的（2026-12-19）
	"dev_statue": {"free": "hint", "desc": "每關第一次提示免費"},  # 開發者贊助包（2026-11-26）
}


## 這個存檔目前有的加成：{hint: 1, undo: 1, slot: 1, guard: true, names: [家具名]}
static func active(store) -> Dictionary:
	var out := {"hint": 0, "undo": 0, "slot": 0, "guard": false, "names": []}
	var items = load("res://scripts/core/cabin_items.gd")
	for id in PERKS:
		if not store.owns(id):
			continue
		var p: Dictionary = PERKS[id]
		if p.has("free"):
			out[String(p["free"])] = 1  # 同效果不疊加
		if bool(p.get("guard", false)):
			out["guard"] = true
		out["names"].append(String(items.find(id).get("name", id)))
	return out


static func desc_of(id: String) -> String:
	return String(PERKS.get(id, {}).get("desc", ""))


## 加成的圖示：免費的那個道具，或擋撞牆的愛心
static func icon_of(id: String) -> String:
	var p: Dictionary = PERKS.get(id, {})
	return {"hint": "bulb", "undo": "undo", "slot": "slot"}.get(String(p.get("free", "")), "heart")
