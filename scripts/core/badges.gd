extends RefCounted
## 克制的通知紅點（純資料，不依賴 Node）：只在真的有東西可領／可做、且功能已解鎖時回傳 true。

const Unlocks = preload("res://scripts/core/unlocks.gd")
const SeasonPass = preload("res://scripts/core/season_pass.gd")
const Products = preload("res://scripts/core/products.gd")
const Visitors = preload("res://scripts/core/visitors.gd")
const Release = preload("res://scripts/core/release.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")


static func pass_claimable(store, date: String) -> bool:
	for k in SeasonPass.TIERS:
		if SeasonPass.can_claim(store, date, "free", k):
			return true
		if Release.IAP and SeasonPass.can_claim(store, date, "paid", k):
			return true
	return false


## 第一次存夠金幣買家具（80+）：亮一次溫柔提示完成「拆圖賺錢 → 買家具」閉環
static func cabin_first_buy(store) -> bool:
	if not Unlocks.is_open(store, "cabin") or Unlocks.cleared_count(store) < 1:
		return false
	if "first_furniture_tip" in (store.data.get("seen_intro", []) as Array):
		return false
	if store.gold() < 80:
		return false
	var CI = load("res://scripts/core/cabin_items.gd")
	var starter: Array = store.defaults()["cabin"]
	for it: Dictionary in CI.ITEMS:
		if int(it.get("price", 0)) > 0 and not (it["id"] in starter) and store.owns(String(it["id"])):
			return false
	return true


## 小木屋：信箱未讀或第一次存夠金幣買家具時亮紅點
static func cabin_ready(store, _date: String) -> bool:
	return int(store.data.get("visitors", {}).get("unread", 0)) > 0 or cabin_first_buy(store)


static func gallery_claimable(store) -> bool:
	var n := LevelLib.count("a")
	if n <= 0:
		return false
	var pic_series := {}
	for p in APictures.PICTURES:
		pic_series[String(p["id"])] = String(p.get("series", ""))
	var stats := {}
	var best_a: Dictionary = store.data.get("best", {}).get("a", {})
	for i in range(1, n + 1):
		var d := LevelLib.load_level("a", i)
		if not d.has("picture"):
			continue
		var sid := String(pic_series.get(String(d["picture"]["id"]), ""))
		if sid == "":
			continue
		if not stats.has(sid):
			stats[sid] = [0, 0, 0]  # [total, got, three]
		var st: Array = stats[sid]
		st[0] = int(st[0]) + 1
		if store.is_cleared("a", i):
			st[1] = int(st[1]) + 1
		if int(best_a.get(str(i), 0)) >= 3:
			st[2] = int(st[2]) + 1
	for se in APictures.SERIES:
		var sid := String(se["id"])
		if not stats.has(sid):
			continue
		var st: Array = stats[sid]
		var total := int(st[0])
		if se.has("reward") and int(st[1]) >= total and not store.series_claimed(sid):
			return true
		if se.has("reward3") and int(st[2]) >= total and not store.series_claimed(sid + "_3star"):
			return true
	return false


## 菜圃有熟的（打開過菜圃才算）
static func garden_ripe(store) -> bool:
	var G = load("res://scripts/core/garden.gd")
	return G.used(store) and G.ripe_count(store) > 0


static func home(store, date: String) -> Dictionary:
	var vs := Visitors.state(store, date)
	var v_ready := Unlocks.is_open(store, "cabin") and not bool(vs["claimed"]) and (bool(vs["done"]) or Visitors.can_deliver(store, date))
	return {
		"pass": Unlocks.is_open(store, "pass") and pass_claimable(store, date),
		"cabin": Unlocks.is_open(store, "cabin") and (cabin_ready(store, date) or garden_ripe(store)),
		"gallery": Unlocks.is_open(store, "gallery") and gallery_claimable(store),
		"visitor": v_ready,
	}
