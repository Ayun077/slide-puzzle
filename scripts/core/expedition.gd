extends RefCounted
## 森林探險（肉鴿爬塔，純邏輯，2026-11-23）：從山腳爬到山頂共 15 層，每天可以出發 2 次（地圖用日期＋第幾趟當種子）。
## 每層選一個岔路：步道（關卡）、營地（補生命）、小販（用果子買）、事件、寶箱（遺物三選一）、小遊戲；第 5、10、15 層是頭目關。
## 生命 3 條，關卡失敗扣 1，歸零就結束。過關拿果子（這一趟的貨幣）和稀有素材（放進背包，可以交易）。
## 存檔 data["expedition"] = {date: 最近出發的日期, count: 那天出發幾趟, week, best: 本週最高層, run: {...}}
##
## 2026-11-24 改版（開發者：內容太少、拼圖關太多）：
## 1. 每層只有一條步道，其他岔路都不是解謎（營地、小販、事件、寶箱、小遊戲），不想解謎可以繞開
## 2. 步道不再借用主線關卡，改用 a_quick_gen.gd 依地圖種子生成的小盤面（約 30 秒一關），越高層越大、特殊方塊越多
## 3. 事件改成二選一的取捨（EVENTS），有的會影響下一關（run["mods"]）
## 4. 小遊戲岔路：溪邊釣魚、採蘑菇，表現好拿果子
## 5. 新遺物會改變關卡規則（稜鏡、沙漏、望遠鏡、蜂蜜罐、彈弓）
## 6. 頭目各有一條特殊規則（BOSSES）：綁定、炸彈、重力、變色龍；山頂的山神同時用剩下的兩條
## 舊存檔進行中的一趟（岔路裡是主線關卡 {mode, no}）照舊能玩完。

const QuickGen = preload("res://scripts/proto_a/a_quick_gen.gd")

const FLOORS := 15
const RUNS_PER_DAY := 2
const START_LIVES := 3
const MAX_LIVES := 5

const RELICS := {
	"stick": {"name": "登山杖", "desc": "每關托盤 +1 格"},
	"compass": {"name": "指南針", "desc": "每關一次免費提示"},
	"clover": {"name": "幸運草", "desc": "每關多 1 顆愛心"},
	"thermos": {"name": "保溫瓶", "desc": "失敗一次不扣生命（用掉就沒了）"},
	"pouch": {"name": "松鼠袋", "desc": "過關果子 +2"},
	"rope": {"name": "登山繩", "desc": "每關兩次免費撤銷"},
	"map": {"name": "舊地圖", "desc": "營地多回復 1 條生命"},
	"prism": {"name": "稜鏡", "desc": "每關多一組彩虹方塊"},
	"hourglass": {"name": "沙漏", "desc": "炸彈的引信多 3 步"},
	"scope": {"name": "望遠鏡", "desc": "問號方塊一開始就翻開"},
	"jar": {"name": "蜂蜜罐", "desc": "每消一組回 1 顆愛心"},
	"slingshot": {"name": "彈弓", "desc": "每關第一次撞牆不扣愛心"},
	# 詛咒遺物（2026-11-25）：好處很大、但有代價，這一趟都甩不掉。只會出現在寶箱的第三個選項（可以不拿）
	"lantern": {"name": "鬼火燈籠", "desc": "每關托盤 +2 格，但愛心少 1 顆", "curse": true},
	"mask": {"name": "狐狸面具", "desc": "過關果子 ×2、素材 +1，但托盤少 1 格", "curse": true},
	"mirror": {"name": "碎鏡子", "desc": "每關兩次免費提示，但失敗扣 2 條生命", "curse": true},
}
const NODE_NAMES := {"level": "步道", "camp": "營地", "shop": "小販", "event": "事件", "chest": "寶箱", "boss": "頭目", "game": "小遊戲"}
const SHOP_LIFE := 4
const SHOP_RELIC := 6

## 頭目：每趟從四個裡排出第 5、10 層的頭目，剩下兩條規則給第 15 層的山神
const BOSSES := {
	"tie": {"name": "綁繩松鼠", "desc": "把方塊兩兩綁在一起"},
	"bomb": {"name": "爆竹狸貓", "desc": "在方塊上點了引信"},
	"gravity": {"name": "滾石山豬", "desc": "方塊會往下掉"},
	"chameleon": {"name": "變色蜥蜴", "desc": "方塊會一直變色"},
}
const FINAL_BOSS := "山神"

## 出發前帶一道料理（2026-12-15）：出發時吃掉，一趟一道，不帶也能出發。只有這四道有效果，其他料理照舊交給訪客。
## 強度對齊小販的價格（生命 4 果子、遺物 6 果子）。eff：berries、lives、mod（影響第一場解謎）、relic（出發先三選一）
const DISHES := {
	"dish_skewer": {"tag": "托盤 +1", "desc": "第一場解謎托盤 +1 格", "eff": {"mod": {"buffer": 1}}},
	"dish_berry_tart": {"tag": "果子 +3", "desc": "出發就有 3 顆果子", "eff": {"berries": 3}},
	"dish_soup": {"tag": "生命 +1", "desc": "出發多 1 條生命", "eff": {"lives": 1}},
	"dish_feast": {"tag": "遺物", "desc": "出發先挑一個遺物", "eff": {"relic": true}},
}

## 小遊戲岔路
const GAMES := {"fish": {"name": "溪邊釣魚", "desc": "釣到的東西換果子"}, "memory": {"name": "採蘑菇", "desc": "記住蘑菇的位置"}}

## 事件：二選一。eff：lives、berries（負數 = 要花，不夠就不能選）、relic（隨機拿一個遺物）、mod（影響下一關）
## mod：buffer（暫存區格數 ±）、hearts（愛心 ±）、hint（免費提示次數）、double（獎勵加倍）、feats（多加特殊方塊）
const EVENTS := {
	"spring": {"title": "山泉", "text": "路邊有一口清涼的山泉。", "opts": [
		{"label": "喝個痛快（生命 +1）", "eff": {"lives": 1}},
		{"label": "裝滿水壺賣錢（果子 +3）", "eff": {"berries": 3}}]},
	"mushroom": {"title": "毒菇林", "text": "前面是一片紫色的蘑菇林，聽說深處藏著寶物。", "opts": [
		{"label": "穿過去（生命 −1，拿一個遺物）", "eff": {"lives": -1, "relic": 1}},
		{"label": "繞路", "eff": {}}]},
	"squirrel": {"title": "松鼠搬家", "text": "一群松鼠正忙著搬家，累得滿頭大汗。", "opts": [
		{"label": "幫忙搬（果子 +5，下一關托盤少 1 格）", "eff": {"berries": 5, "mod": {"buffer": -1}}},
		{"label": "分一點橡實給牠們（果子 +1）", "eff": {"berries": 1}}]},
	"fox": {"title": "迷路的狐狸", "text": "一隻小狐狸找不到回家的路。", "opts": [
		{"label": "買張地圖給牠（果子 −3，拿一個遺物）", "eff": {"berries": -3, "relic": 1}},
		{"label": "指個方向就走", "eff": {}}]},
	"rockfall": {"title": "落石", "text": "山壁上滾下一堆石頭，擋住了路。", "opts": [
		{"label": "硬闖（下一關少 1 顆愛心）", "eff": {"mod": {"hearts": -1}}},
		{"label": "繞遠路（果子 −2）", "eff": {"berries": -2}}]},
	"owl": {"title": "貓頭鷹老師", "text": "樹上的貓頭鷹說可以指點你。", "opts": [
		{"label": "請教（果子 −2，下一關免費提示 2 次）", "eff": {"berries": -2, "mod": {"hint": 2}}},
		{"label": "謝謝，不用了", "eff": {}}]},
	"altar": {"title": "古老石碑", "text": "石碑上刻著：「勇者的路更難，獎賞也更多。」", "opts": [
		{"label": "摸摸石碑（下一關加一顆炸彈，獎勵加倍）", "eff": {"mod": {"feats": {"bombs": 1}, "double": true}}},
		{"label": "離開", "eff": {}}]},
	"bush": {"title": "果子樹叢", "text": "一大片長滿果子的樹叢，可是有刺。", "opts": [
		{"label": "伸手去摘（生命 −1，果子 +6）", "eff": {"lives": -1, "berries": 6}},
		{"label": "撿地上的就好（果子 +2）", "eff": {"berries": 2}}]},
}


static func material_for(floor_no: int) -> String:
	if floor_no <= 5:
		return "resin"
	if floor_no <= 10:
		return "spruce"
	return "edelweiss"


static func _rng(run: Dictionary, salt: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash(String(run["seed"]) + "|" + salt)
	return r


static func state(store) -> Dictionary:
	return store.data["expedition"]


## 今天還能出發幾次（2026-11-23 改成每天 2 次）
static func runs_left(store, date: String) -> int:
	var st := state(store)
	var DB = load("res://scripts/core/daily_bonus.gd")
	var per: int = RUNS_PER_DAY + (int(DB.LUCK_EXP) if DB.lucky(store, date) else 0)  # 完成每日挑戰：今日好運多 1 次（2026-11-25）
	if load("res://scripts/core/ad_rules.gd").bonus_used(store, date, "expedition"):
		per += 1  # 看廣告多出發一次（2026-11-26）
	if String(st.get("date", "")) != date:
		return per
	return maxi(0, per - maxi(1, int(st.get("count", 1))))


## 可以看廣告多出發一次嗎：今天的次數用完、沒有進行中的一趟、今天還沒看過（畫面另外看 Release.ADS）
static func can_ad_bonus(store, date: String) -> bool:
	return runs_left(store, date) <= 0 and not active(store) and not load("res://scripts/core/ad_rules.gd").bonus_used(store, date, "expedition")


static func can_start(store, date: String) -> bool:
	return runs_left(store, date) > 0 and not active(store)


static func active(store) -> bool:
	var run: Dictionary = state(store).get("run", {})
	return not run.is_empty() and not bool(run.get("over", false))


## 今天的下一趟是第幾趟
static func _next_no(st: Dictionary, date: String) -> int:
	return 1 if String(st.get("date", "")) != date else maxi(1, int(st.get("count", 1))) + 1


## 第一趟的地圖種子就是日期（和以前一樣），第二趟加上趟數
static func _seed_of(date: String, n: int) -> String:
	return date if n == 1 else "%s#%d" % [date, n]


## 出發前就看得到的山路（2026-12-16 山路地圖）：和等一下真的出發時同一張，不寫進存檔
static func preview(store, date: String) -> Dictionary:
	var run := {"seed": _seed_of(date, _next_no(state(store), date)), "floor": 0, "relics": []}
	run["bosses"] = boss_order(run)
	return run


## 第 f 層有哪些岔路（每層只由這一趟的種子決定，所以可以先看）。眼前這一層用存檔裡的
static func layer(run: Dictionary, f: int) -> Array:
	var now: Array = run.get("choices", [])
	return now if f == int(run["floor"]) + 1 and not now.is_empty() else _choices(run, f)


## 地圖看得到第幾層：到下一個頭目為止，再上去是雲
static func seen_to(run: Dictionary) -> int:
	return mini(FLOORS, (floori(int(run["floor"]) / 5.0) + 1) * 5)


## 第 f 層走的是第幾條岔路（舊存檔沒有紀錄 → -1）
static func picked(run: Dictionary, f: int) -> int:
	var trail: Array = run.get("trail", [])
	return int(trail[f - 1]) if f >= 1 and f <= trail.size() else -1


## 記下正要走哪一條，上到那一層時寫進 trail（解謎失敗留在原地就不算）
static func mark(run: Dictionary, node: Dictionary) -> void:
	run["pick"] = (run["choices"] as Array).find(node)


## 出發：建立這一趟。dish = 帶去吃掉的料理（沒有這道或不是探險料理就當作沒帶）
static func start(store, date: String, week: String, dish: String = "") -> Dictionary:
	var st := state(store)
	if String(st.get("week", "")) != week:
		st["week"] = week
		st["best"] = 0
	var n := _next_no(st, date)
	st["date"] = date
	st["count"] = n
	st["run"] = {"seed": _seed_of(date, n), "floor": 0, "lives": START_LIVES, "berries": 0, "relics": [], "choices": [], "over": false, "won": false, "got": {}, "mods": {}}
	st["run"]["bosses"] = boss_order(st["run"])
	st["run"]["choices"] = _choices(st["run"], 1)
	if DISHES.has(dish) and load("res://scripts/core/cooking.gd").give(store, dish, 1):
		_eat(st["run"], dish)
	return st["run"]


static func _eat(run: Dictionary, dish: String) -> void:
	var eff: Dictionary = DISHES[dish]["eff"]
	run["dish"] = dish
	run["berries"] = int(run["berries"]) + int(eff.get("berries", 0))
	run["lives"] = mini(MAX_LIVES, int(run["lives"]) + int(eff.get("lives", 0)))
	run["mods"] = (eff.get("mod", {}) as Dictionary).duplicate(true)
	if bool(eff.get("relic", false)):
		run["offer"] = relic_offer(run, _rng(run, "dish"))  # 存進這一趟：還沒挑就關掉遊戲，下次打開接著挑


## 森林大餐：從出發時的三個遺物挑一個（不往上走）
static func take_start_relic(store, id: String) -> bool:
	var run: Dictionary = state(store)["run"]
	if not id in (run.get("offer", []) as Array):
		return false
	run["relics"].append(id)
	run.erase("offer")
	return true


## 數據紀錄用：這一趟帶了哪道料理（0 = 沒帶，1～4 = DISHES 的順序）
static func dish_no(run: Dictionary) -> int:
	return DISHES.keys().find(String(run.get("dish", ""))) + 1


## 這一趟的頭目順序：[第 5 層, 第 10 層, [第 15 層的兩條規則]]。重力和綁定不同時出現在山神身上
static func boss_order(run: Dictionary) -> Array:
	var r := _rng(run, "bosses")
	var rules := BOSSES.keys()
	for k in range(rules.size() - 1, 0, -1):
		var j := r.randi_range(0, k)
		var tmp = rules[k]
		rules[k] = rules[j]
		rules[j] = tmp
	if "gravity" in rules.slice(2) and "tie" in rules.slice(2):
		var tmp = rules[1]
		rules[1] = rules[2]
		rules[2] = tmp
	return [rules[0], rules[1], [rules[2], rules[3]]]


## 第 f 層頭目的規則（陣列）
static func boss_rules(run: Dictionary, f: int) -> Array:
	var order: Array = run.get("bosses", [])
	if order.is_empty():
		order = boss_order(run)
	if f == 5:
		return [order[0]]
	if f == 10:
		return [order[1]]
	return order[2]


static func boss_name(run: Dictionary, f: int) -> String:
	var rules := boss_rules(run, f)
	return FINAL_BOSS if rules.size() > 1 else String(BOSSES[rules[0]]["name"])


## 第 f 層的岔路（2～3 個，其中只有一條步道），第 5、10、15 層只有頭目
static func _choices(run: Dictionary, f: int) -> Array:
	if f % 5 == 0:
		return [{"type": "boss", "level": {"f": f, "k": 0}}]
	var r := _rng(run, "floor%d" % f)
	var n := 2 + r.randi_range(0, 1)
	var out := [{"type": "level", "level": {"f": f, "k": 0}}]
	var pool := ["camp", "shop", "event", "event", "chest", "game"]
	if f == 1:
		pool.erase("camp")  # 剛出發不用休息
	while out.size() < n and not pool.is_empty():
		var t: String = pool[r.randi_range(0, pool.size() - 1)]
		while t in pool:
			pool.erase(t)
		var node := {"type": t}
		if t == "event":
			var ids := EVENTS.keys()
			node["event"] = ids[r.randi_range(0, ids.size() - 1)]
		elif t == "game":
			node["game"] = "fish" if r.randf() < 0.5 else "memory"
		out.append(node)
	return out


## 步道／頭目關的生成參數（越高層盤面越大、顏色越多、特殊方塊越多）
static func level_spec(run: Dictionary, f: int, boss: bool) -> Dictionary:
	var r := _rng(run, "spec%d" % f)
	var spec := {"w": 4, "h": 5, "colors": 3, "count": 9, "max_buffer": 3, "tangle": 1.0}
	var feats := {}
	if f >= 3:
		spec.merge({"w": 5, "h": 5, "count": 12}, true)
	if f >= 6:
		spec.merge({"w": 5, "h": 6, "count": 12 + 3 * r.randi_range(0, 1), "tangle": 1.5}, true)
		feats[["questions", "rotators", "locks"][r.randi_range(0, 2)]] = 1
	if f >= 11:
		spec.merge({"w": 6, "h": 6, "colors": 4, "count": 15 + 3 * r.randi_range(0, 1), "tangle": 2.0}, true)
		feats[["questions", "rotators", "locks"][r.randi_range(0, 2)]] = 1
		feats[["chameleons", "bombs"][r.randi_range(0, 1)]] = 1
	if boss:
		spec.merge({"w": 5, "h": 6, "count": 15, "tangle": 1.5} if f <= 5 else {"w": 6, "h": 7, "colors": 4 if f >= 15 else 3, "count": 18 if f <= 10 else 21, "tangle": 1.5}, true)
		feats = {}
		for rule in boss_rules(run, f):
			match String(rule):
				"tie":
					feats["ties"] = 3
				"bomb":
					feats["bombs"] = 2
				"chameleon":
					feats["chameleons"] = 3
				"gravity":
					spec["gravity"] = true
	if "prism" in run["relics"]:
		feats["rainbow"] = true
	var mods: Dictionary = run.get("mods", {})
	for key in mods.get("feats", {}):
		feats[key] = int(feats.get(key, 0)) + int(mods["feats"][key])
	spec["feats"] = feats
	return spec


## 產生這個岔路的關卡（同一趟同一層一定相同）。舊存檔的主線關卡岔路回傳 {}
static func level_for(run: Dictionary, node: Dictionary) -> Dictionary:
	var lv: Dictionary = node.get("level", {})
	if lv.has("mode"):
		return {}
	var f := int(lv.get("f", int(run["floor"]) + 1))
	var boss := String(node["type"]) == "boss"
	var spec := level_spec(run, f, boss)
	var d := QuickGen.make(spec, hash("%s|lv%d_%d" % [run["seed"], f, int(lv.get("k", 0))]))
	if not d.is_empty():
		var rules := boss_rules(run, f) if boss else []
		d["intro"] = _intro_of(rules[0]) if rules.size() == 1 else ""
		if "hourglass" in run["relics"]:
			for b in d["blocks"]:
				if b.size() > 5 and int(b[4]) == 7:  # ABoard.Kind.BOMB
					b[5] = int(b[5]) + 3
	return d


static func _intro_of(rule: String) -> String:
	return {"tie": "tie", "bomb": "bomb", "gravity": "gravity", "chameleon": "chameleon"}.get(rule, "")


## 選了一個非關卡的岔路（營地、小販、事件、寶箱、小遊戲）：回傳要顯示的結果；關卡由遊戲畫面處理。
## 事件和小遊戲要等玩家選完／玩完才往上走（choose_event、game_done）
static func visit(store, node: Dictionary) -> Dictionary:
	var run: Dictionary = state(store)["run"]
	var f := int(run["floor"]) + 1
	var r := _rng(run, "visit%d" % f)
	var res := {"type": node["type"]}
	match String(node["type"]):
		"camp":
			var heal := 2 if "map" in run["relics"] else 1
			run["lives"] = mini(MAX_LIVES, int(run["lives"]) + heal)
			res["heal"] = heal
			_advance(store, run)
		"event":
			res["event"] = String(node.get("event", "spring"))
		"game":
			res["game"] = String(node.get("game", "fish"))
			res["seed"] = "%s|game%d" % [run["seed"], f]
		"chest", "shop":
			res["offer"] = relic_offer(run, r, String(node["type"]) == "chest")
	return res


## 事件的選項能不能選（果子夠不夠）
static func can_choose(run: Dictionary, ev: String, opt: int) -> bool:
	var eff: Dictionary = EVENTS[ev]["opts"][opt]["eff"]
	return int(run["berries"]) + int(eff.get("berries", 0)) >= 0


## 事件選了第 opt 個選項：套用效果並往上走。回傳 {relic: 拿到的遺物 id（沒有為 ""）}
static func choose_event(store, ev: String, opt: int) -> Dictionary:
	var run: Dictionary = state(store)["run"]
	var out := {"relic": ""}
	if not EVENTS.has(ev) or opt < 0 or opt >= EVENTS[ev]["opts"].size() or not can_choose(run, ev, opt):
		return out
	var eff: Dictionary = EVENTS[ev]["opts"][opt]["eff"]
	run["lives"] = clampi(int(run["lives"]) + int(eff.get("lives", 0)), 1, MAX_LIVES)  # 事件不會讓這一趟直接結束
	run["berries"] = int(run["berries"]) + int(eff.get("berries", 0))
	if int(eff.get("relic", 0)) > 0:
		var off := relic_offer(run, _rng(run, "evrelic%d" % (int(run["floor"]) + 1)))
		if not off.is_empty():
			run["relics"].append(off[0])
			out["relic"] = off[0]
	if eff.has("mod"):
		var mods: Dictionary = run.get("mods", {})
		for key in eff["mod"]:
			if key == "feats":
				var fe: Dictionary = mods.get("feats", {})
				for fk in eff["mod"]["feats"]:
					fe[fk] = int(fe.get(fk, 0)) + int(eff["mod"]["feats"][fk])
				mods["feats"] = fe
			elif key == "double":
				mods["double"] = true
			else:
				mods[key] = int(mods.get(key, 0)) + int(eff["mod"][key])
		run["mods"] = mods
	_advance(store, run)
	return out


## 小遊戲結束：拿到果子並往上走
static func game_done(store, berries: int) -> void:
	var run: Dictionary = state(store)["run"]
	run["berries"] = int(run["berries"]) + maxi(0, berries)
	_advance(store, run)


## 採蘑菇：哪幾格有蘑菇（格子編號 0～cells−1，同一個種子文字一定相同）
static func memory_spots(text: String, n: int, cells: int) -> Array[int]:
	var r := RandomNumberGenerator.new()
	r.seed = hash(text + "|memory")
	var all: Array[int] = []
	for k in cells:
		all.append(k)
	for k in range(all.size() - 1, 0, -1):
		var j := r.randi_range(0, k)
		var tmp := all[k]
		all[k] = all[j]
		all[j] = tmp
	return all.slice(0, mini(n, all.size()))


## 採蘑菇：採到幾朵 → 幾顆果子（全部採到多 2 顆）
static func memory_berries(found: int, n: int) -> int:
	return found + (2 if found >= n else 0)


static func is_curse(id: String) -> bool:
	return bool(RELICS.get(id, {}).get("curse", false))


## 寶箱／小販提供的遺物（沒有的裡面挑三個）。with_curse：寶箱的第三個選項換成詛咒遺物（還有沒拿過的才換）
static func relic_offer(run: Dictionary, r: RandomNumberGenerator, with_curse: bool = false) -> Array:
	var pool := []
	var curses := []
	for id in RELICS:
		if id in run["relics"]:
			continue
		if is_curse(id):
			curses.append(id)
		else:
			pool.append(id)
	var out := []
	var want := 2 if with_curse and not curses.is_empty() else 3
	while out.size() < want and not pool.is_empty():
		out.append(pool.pop_at(r.randi_range(0, pool.size() - 1)))
	if want == 2:
		out.append(curses[r.randi_range(0, curses.size() - 1)])
	return out


## 寶箱選遺物（免費）
static func take_relic(store, id: String) -> void:
	var run: Dictionary = state(store)["run"]
	if RELICS.has(id) and not id in run["relics"]:
		run["relics"].append(id)
	_advance(store, run)


## 小販：買生命或遺物（用果子），買完離開
static func shop_buy(store, what: String) -> bool:
	var run: Dictionary = state(store)["run"]
	if what == "life":
		if int(run["berries"]) < SHOP_LIFE or int(run["lives"]) >= MAX_LIVES:
			return false
		run["berries"] = int(run["berries"]) - SHOP_LIFE
		run["lives"] = int(run["lives"]) + 1
		return true
	if RELICS.has(what) and not what in run["relics"] and int(run["berries"]) >= SHOP_RELIC:
		run["berries"] = int(run["berries"]) - SHOP_RELIC
		run["relics"].append(what)
		return true
	return false


static func leave(store) -> void:
	_advance(store, state(store)["run"])


## 森林裡撿到的東西（2026-11-25 開發者：「物品還是太少」）：每層 60% 機率多撿到一樣，越高層越稀有
## [id, 從第幾層, 到第幾層]
const FINDS := [["pinecone", 1, 6], ["wild_berry", 1, 8], ["wild_mushroom", 3, 10], ["feather", 6, 15], ["honey", 8, 15], ["amber", 11, 15]]


static func find_pool(floor_no: int) -> Array:
	var out := []
	for e in FINDS:
		if floor_no >= int(e[1]) and floor_no <= int(e[2]):
			out.append(String(e[0]))
	return out


## 關卡過關：果子、素材（進背包）、往上一層。回傳 {berries, material, count, bait, relic}
static func win(store, stars: int) -> Dictionary:
	var run: Dictionary = state(store)["run"]
	var f := int(run["floor"]) + 1
	var mul := 2 if bool(run.get("mods", {}).get("double", false)) else 1
	run["mods"] = {}
	var b := (1 + clampi(stars, 0, 3) + (2 if "pouch" in run["relics"] else 0)) * mul * (2 if "mask" in run["relics"] else 1)
	run["berries"] = int(run["berries"]) + b
	var mat := "star_sand" if f == FLOORS else material_for(f)
	var n := (2 if f % 5 == 0 else 1) * mul + (1 if "mask" in run["relics"] else 0)
	store.data["bag"][mat] = int(store.data["bag"].get(mat, 0)) + n
	run["got"][mat] = int(run["got"].get(mat, 0)) + n
	var relic := ""
	if f % 5 == 0:
		var r := _rng(run, "bossrelic%d" % f)
		var off := relic_offer(run, r)
		if not off.is_empty():
			relic = off[0]
			run["relics"].append(relic)  # 頭目掉一個遺物
	# 魚餌掉落（2026-11-23）：黃金 4%、高級 12%、蚯蚓 35%（頭目關機率加倍）
	var r2 := _rng(run, "bait%d" % f)
	var roll := r2.randf() / (2.0 if f % 5 == 0 else 1.0)
	var bait := ""
	if roll < 0.04:
		bait = "bait_gold"
	elif roll < 0.16:
		bait = "bait_rare"
	elif roll < 0.51:
		bait = "bait_common"
	if bait != "":
		store.data["bag"][bait] = int(store.data["bag"].get(bait, 0)) + 1
		run["got"][bait] = int(run["got"].get(bait, 0)) + 1
	var r3 := _rng(run, "find%d" % f)
	var pool := find_pool(f)
	var find := ""
	if not pool.is_empty() and r3.randf() < 0.6:
		find = String(pool[r3.randi_range(0, pool.size() - 1)])
		store.data["bag"][find] = int(store.data["bag"].get(find, 0)) + 1
		run["got"][find] = int(run["got"].get(find, 0)) + 1
	_advance(store, run)
	return {"berries": b, "material": mat, "count": n, "bait": bait, "find": find, "relic": relic, "furniture": String(run.get("furniture", ""))}


## 關卡失敗：扣生命（保溫瓶擋一次）。回傳 {lost, over}
static func lose(store) -> Dictionary:
	var run: Dictionary = state(store)["run"]
	run["mods"] = {}
	if "thermos" in run["relics"]:
		run["relics"].erase("thermos")
		return {"lost": 0, "over": false, "saved": true}
	var lost := 2 if "mirror" in run["relics"] else 1  # 詛咒遺物「碎鏡子」：失敗扣 2 條
	run["lives"] = int(run["lives"]) - lost
	if int(run["lives"]) <= 0:
		_finish(store, run, false)
		return {"lost": lost, "over": true}
	return {"lost": lost, "over": false}


static func _advance(store, run: Dictionary) -> void:
	var trail: Array = run.get("trail", [])
	while trail.size() < int(run["floor"]):  # 舊存檔走到一半：前面沒有紀錄
		trail.append(-1)
	trail.append(int(run.get("pick", -1)))
	run["trail"] = trail
	run.erase("pick")
	run["floor"] = int(run["floor"]) + 1
	var st := state(store)
	st["best"] = maxi(int(st.get("best", 0)), int(run["floor"]))
	if int(run["floor"]) >= FLOORS:
		_finish(store, run, true)
		return
	run["choices"] = _choices(run, int(run["floor"]) + 1)


## 剛結束一趟，回到地圖先放收尾的畫面（不存檔）
static var just_over := false


## 結束：依爬到的層數給金幣
static func _finish(store, run: Dictionary, won: bool) -> void:
	run["over"] = true
	just_over = true
	run["won"] = won
	run["gold"] = int(run["floor"]) * 15 + (300 if won else 0)
	store.add_gold(int(run["gold"]))
	# 登頂：給下一件還沒有的傳說家具（2026-11-25 開發者：探險也要能拿到有解謎加成的傳說家具）
	if won:
		for id in load("res://scripts/core/cabin_items.gd").EXP_REWARDS:
			if not store.owns(String(id)):
				store.data["cabin"].append(String(id))
				run["furniture"] = String(id)
				break


## 週代號（排行與本週最佳用）：該週星期一的日期
static func week_of(date: String) -> String:
	var t := Time.get_unix_time_from_datetime_string(date + "T00:00:00")
	var wd := int(Time.get_datetime_dict_from_unix_time(t)["weekday"])  # 0 = 星期日
	var back := (wd + 6) % 7
	return Time.get_date_string_from_unix_time(t - back * 86400)
