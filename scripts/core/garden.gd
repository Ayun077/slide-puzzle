extends RefCounted
## 營地小菜圃（純邏輯，2026-12-22 試玩版）：3 塊地，挑一包種子種下，每過一關長一階，熟了點一下收成。
## 用「過關」代替等時間：不會壞掉、不用澆水、沒有體力。收成放進背包，拿去煮料理、交給訪客，不能賣錢。
## 每收成 WORM_EVERY 次挖到一條蚯蚓魚餌（可以多釣一竿）。
## 存檔 data["garden"] = {plots: [{crop, grow}, ...], harvests: 收成幾次}

const PLOTS := 3
const REQ := 3          # 主線過幾關才開
const WORM_EVERY := 3
const WORM := "bait_common"

## need = 過幾關才熟、n = 一次收幾個、season = 只有那一季買得到種子（種下去之後換季照樣長）
const CROPS := [
	{"id": "crop_carrot", "name": "胡蘿蔔", "need": 2, "n": 2},
	{"id": "crop_tomato", "name": "番茄", "need": 3, "n": 3},
	{"id": "crop_potato", "name": "馬鈴薯", "need": 4, "n": 4},
	{"id": "crop_strawberry", "name": "草莓", "need": 5, "n": 5, "season": "spring"},
	{"id": "crop_corn", "name": "玉米", "need": 5, "n": 5, "season": "summer"},
	{"id": "crop_pumpkin", "name": "南瓜", "need": 5, "n": 5, "season": "autumn"},
	{"id": "crop_cabbage", "name": "高麗菜", "need": 5, "n": 5, "season": "winter"},
]


static func is_open(store) -> bool:
	return (store.data["cleared"]["a"] as Array).size() >= REQ


## 種過（或打開過菜圃）了嗎
static func used(store) -> bool:
	return is_open(store) and store.data.get("garden") is Dictionary and not (store.data["garden"].get("plots", []) as Array).is_empty()


static func is_crop(id: String) -> bool:
	return id.begins_with("crop_")


static func find(id: String) -> Dictionary:
	for c in CROPS:
		if String(c["id"]) == id:
			return c
	return {}


static func state(store) -> Dictionary:
	if not store.data.get("garden") is Dictionary:
		store.data["garden"] = {}
	var g: Dictionary = store.data["garden"]
	if not g.get("plots") is Array:
		g["plots"] = []
	if (g["plots"] as Array).is_empty():  # 第一次打開：第一塊已經有熟的胡蘿蔔，點一下就懂怎麼玩
		g["plots"].append({"crop": "crop_carrot", "grow": 2})
	while (g["plots"] as Array).size() < PLOTS:
		g["plots"].append({"crop": "", "grow": 0})
	return g


static func plots(store) -> Array:
	return state(store)["plots"]


## 這一季的種子：三種整年都有，加一種當季限定
static func seeds(season: String) -> Array:
	return CROPS.filter(func(c: Dictionary) -> bool: return not c.has("season") or String(c["season"]) == season)


static func is_ripe(plot: Dictionary) -> bool:
	var c := find(String(plot.get("crop", "")))
	return not c.is_empty() and int(plot.get("grow", 0)) >= int(c["need"])


## 畫面用的長大階段：0 剛種、1 發芽、2 半大、3 成熟
static func look(plot: Dictionary) -> int:
	if is_ripe(plot):
		return 3
	var g := int(plot.get("grow", 0))
	if g <= 0:
		return 0
	return 2 if g >= int(find(String(plot["crop"]))["need"]) - 1 else 1


static func ripe_count(store) -> int:
	return plots(store).filter(is_ripe).size()


static func first_empty(store) -> int:
	var ps := plots(store)
	for i in ps.size():
		if String(ps[i].get("crop", "")) == "":
			return i
	return -1


static func plant(store, i: int, id: String, season: String) -> bool:
	if i < 0 or i >= PLOTS or String(plots(store)[i].get("crop", "")) != "":
		return false
	if not seeds(season).any(func(c: Dictionary) -> bool: return String(c["id"]) == id):
		return false
	plots(store)[i] = {"crop": id, "grow": 0}
	return true


## 過了一關：每塊地長一階。回傳 {grew: 有沒有長, ripe: [這次剛熟的作物 id]}
static func on_clear(store) -> Dictionary:
	var out := {"grew": false, "ripe": []}
	if not is_open(store):
		return out
	for p: Dictionary in plots(store):
		if String(p.get("crop", "")) == "" or is_ripe(p):
			continue
		p["grow"] = int(p["grow"]) + 1
		out["grew"] = true
		if is_ripe(p):
			out["ripe"].append(String(p["crop"]))
	return out


## 收成一塊地：放進背包。回傳 {id, n, worm: 有沒有挖到蚯蚓}；沒熟回傳 {}
static func harvest(store, i: int) -> Dictionary:
	if i < 0 or i >= PLOTS or not is_ripe(plots(store)[i]):
		return {}
	var c := find(String(plots(store)[i]["crop"]))
	var id := String(c["id"])
	store.data["bag"][id] = int(store.data["bag"].get(id, 0)) + int(c["n"])
	plots(store)[i] = {"crop": "", "grow": 0}
	var g := state(store)
	g["harvests"] = int(g.get("harvests", 0)) + 1
	var worm: bool = int(g["harvests"]) % WORM_EVERY == 0
	if worm:
		store.data["bag"][WORM] = int(store.data["bag"].get(WORM, 0)) + 1
	return {"id": id, "n": int(c["n"]), "worm": worm}


## 試玩版（網址加 ?garden=1、啟動參數 --garden-trial）：另外的存檔，畫面多一排試玩按鈕；season 可以換
static var trial := false
static var trial_season := ""


static func season(date: String) -> String:
	return trial_season if trial_season != "" else load("res://scripts/core/seasons.gd").season_of(date)


## 還沒播過長高動畫的地（播完記起來，存檔由呼叫的人負責）
static func take_grown(store) -> Array:
	var out := []
	for i in PLOTS:
		var p: Dictionary = plots(store)[i]
		if String(p.get("crop", "")) != "" and int(p.get("shown", 0)) < int(p["grow"]):
			out.append(i)
		p["shown"] = int(p["grow"])
	return out


## 試玩版的開場：過了 10 關、一塊胡蘿蔔剛好熟，今天的訪客就想要胡蘿蔔
static func trial_setup(store, date: String) -> void:
	for lv in range(1, 11):
		store.mark_cleared("a", lv, 3)
	store.data["growth_seen"] = (store.data["cleared"]["a"] as Array).duplicate()
	store.data["gold"] = 500
	for k in ["pond", "mailbox"]:
		if not store.owns(k):
			store.data["cabin"].append(k)
	store.data["garden"] = {"plots": [], "harvests": 0}
	state(store)
	store.data["bag"]["crucian"] = 3
	# 功能說明卡、解鎖卡、木牌都當作看過，不要擋住試玩
	var seen: Array = store.data["seen_intro"]
	for k in load("res://scripts/core/onboarding.gd").HELP:
		if String(k) != "garden":
			seen.append("help_" + String(k))
	for k in load("res://scripts/core/unlocks.gd").REQ:
		seen.append("unlock_" + String(k))
	seen.append_array(["region_town", "first_furniture_tip", "boss", "ftue_welcome", "ftue_l1"])
	seen.append_array(load("res://scripts/ui/game_a.gd").INTROS.keys())
	var vs: Dictionary = load("res://scripts/core/visitors.gd").state(store, date)
	vs["t"] = {"visitor": "rabbit", "name": "兔子棉花", "task": "crop", "arg": "crop_carrot", "need": 2, "fact": 11}
