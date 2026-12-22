extends RefCounted
## 營地小菜圃（純邏輯，2026-12-22 試玩版）：3 塊地，挑一包種子種下，每過一關長一階，熟了點一下收成。
## 用「過關」代替等時間：不會壞掉、不用澆水、沒有體力。收成放進背包，拿去煮料理、交給訪客，不能賣錢。
## 每收成 WORM_EVERY 次挖到一條蚯蚓魚餌（可以多釣一竿）。
## 存檔 data["garden"] = {plots: [{crop, grow}, ...], harvests: 收成幾次}

const PLOTS := 3
const REQ := 3          # 主線過幾關才開
const WORM_EVERY := 3
const WORM := "bait_common"
const PER_REGION := 3
const Themes = preload("res://scripts/core/themes.gd")

## need = 過幾關才熟、n = 一次收幾個、fish = 拿去當魚餌會引來哪種魚
## boss = 打倒主線第幾關的頭目才有種子（2026-12-22 開發者：「每到新的一區就解鎖三種新作物，要分別過三次小 boss」）：
## 第 2 區起，每區的第 5、10、15 關。原本的「當季才買得到」拿掉了：真實季節三個月才換一次，太慢。順序＝一區三種。
const CROPS := [
	{"id": "crop_carrot", "name": "胡蘿蔔", "need": 2, "n": 2, "fish": "crucian"},
	{"id": "crop_tomato", "name": "番茄", "need": 3, "n": 3, "fish": "shrimp"},
	{"id": "crop_potato", "name": "馬鈴薯", "need": 4, "n": 4, "fish": "trout"},
	# 森林花園
	{"id": "crop_strawberry", "name": "草莓", "need": 4, "n": 4, "boss": 25, "fish": "sakura_trout"},
	{"id": "crop_corn", "name": "玉米", "need": 5, "n": 5, "boss": 30, "fish": "ayu"},
	{"id": "crop_sunflower", "name": "向日葵", "need": 5, "n": 5, "boss": 35, "fish": "crab"},
	# 海港假期
	{"id": "crop_pepper", "name": "甜椒", "need": 4, "n": 4, "boss": 45, "fish": "catfish"},
	{"id": "crop_watermelon", "name": "西瓜", "need": 5, "n": 5, "boss": 50, "fish": "icefish"},
	{"id": "crop_pineapple", "name": "鳳梨", "need": 5, "n": 5, "boss": 55, "fish": "pike"},
	# 湖光山色
	{"id": "crop_cabbage", "name": "高麗菜", "need": 4, "n": 4, "boss": 65, "fish": "smelt"},
	{"id": "crop_pumpkin", "name": "南瓜", "need": 5, "n": 5, "boss": 70, "fish": "bass"},
	{"id": "crop_blueberry", "name": "藍莓", "need": 5, "n": 5, "boss": 75, "fish": "rainbow"},
	# 星空城堡
	{"id": "crop_eggplant", "name": "茄子", "need": 4, "n": 4, "boss": 85, "fish": "carp"},
	{"id": "crop_grape", "name": "葡萄", "need": 5, "n": 5, "boss": 90, "fish": "sunfish"},
	{"id": "crop_starfruit", "name": "楊桃", "need": 5, "n": 5, "boss": 95, "fish": "koi"},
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


static func unlocked(store, c: Dictionary) -> bool:
	return not c.is_empty() and (not c.has("boss") or store.is_cleared("a", int(c["boss"])))


## 拿得到的種子
static func seeds(store) -> Array:
	return CROPS.filter(func(c: Dictionary) -> bool: return unlocked(store, c))


## 第 t 區的三種
static func region(t: int) -> Array:
	return CROPS.slice(t * PER_REGION, (t + 1) * PER_REGION)


## 種子架翻得到第幾區：有種子的最後一區；那一區齊了就多看得到下一區（還鎖著）
static func shelves(store) -> int:
	var last := 0
	for i in CROPS.size():
		if unlocked(store, CROPS[i]):
			last = i / PER_REGION
	if region(last).all(func(c: Dictionary) -> bool: return unlocked(store, c)):
		last += 1
	return mini(last + 1, CROPS.size() / PER_REGION)


## 打倒主線第幾關的頭目會拿到哪種種子（沒有回傳 {}）
static func seed_of(level: int) -> Dictionary:
	for c in CROPS:
		if int(c.get("boss", 0)) == level:
			return c
	return {}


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


static func plant(store, i: int, id: String) -> bool:
	if i < 0 or i >= PLOTS or String(plots(store)[i].get("crop", "")) != "":
		return false
	if not unlocked(store, find(id)):
		return false
	plots(store)[i] = {"crop": id, "grow": 0}
	return true


## 過了一關（主線，或第一次完成當天的每日挑戰）：每塊地長一階。回傳 {grew: 有沒有長, ripe: [這次剛熟的作物 id]}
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


## 試玩：把主線推到下一種種子的頭目那一關
static func trial_next(store) -> void:
	for c in CROPS:
		if not unlocked(store, c):
			for lv in range(1, int(c["boss"]) + 1):
				if not store.is_cleared("a", lv):
					store.mark_cleared("a", lv, 3)
			store.data["growth_seen"] = (store.data["cleared"]["a"] as Array).duplicate()
			return


## 只影響菜圃的風景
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
	for r in Themes.LIST:
		seen.append("region_" + String(r["id"]))
	seen.append_array(["first_furniture_tip", "boss", "ftue_welcome", "ftue_l1"])
	seen.append_array(load("res://scripts/ui/game_a.gd").INTROS.keys())
	var vs: Dictionary = load("res://scripts/core/visitors.gd").state(store, date)
	vs["t"] = {"visitor": "rabbit", "name": "兔子棉花", "task": "crop", "arg": "crop_carrot", "need": 2, "fact": 11}
