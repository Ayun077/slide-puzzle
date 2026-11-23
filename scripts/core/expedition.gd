extends RefCounted
## 森林探險（肉鴿爬塔，純邏輯，2026-11-23）：從山腳爬到山頂共 15 層，每天可以出發 2 次（地圖用日期＋第幾趟當種子）。
## 每層選一個岔路：關卡、營地（補生命）、小販（用果子買）、事件、寶箱（遺物三選一）；第 5、10、15 層是頭目關。
## 生命 3 條，關卡失敗扣 1，歸零就結束。過關拿果子（這一趟的貨幣）和稀有素材（放進背包，可以交易）。
## 存檔 data["expedition"] = {date: 最近出發的日期, count: 那天出發幾趟, week, best: 本週最高層, run: {...}}

const FLOORS := 15
const RUNS_PER_DAY := 2
const START_LIVES := 3
const MAX_LIVES := 5

const RELICS := {
	"stick": {"name": "登山杖", "desc": "每關暫存區 +1 格"},
	"compass": {"name": "指南針", "desc": "每關一次免費提示"},
	"clover": {"name": "幸運草", "desc": "每關多 1 顆愛心"},
	"thermos": {"name": "保溫瓶", "desc": "失敗一次不扣生命（用掉就沒了）"},
	"pouch": {"name": "松鼠袋", "desc": "過關果子 +2"},
	"rope": {"name": "登山繩", "desc": "每關兩次免費撤銷"},
	"map": {"name": "舊地圖", "desc": "營地多回復 1 條生命"},
}
const NODE_NAMES := {"level": "步道", "camp": "營地", "shop": "小販", "event": "事件", "chest": "寶箱", "boss": "頭目"}
const SHOP_LIFE := 4
const SHOP_RELIC := 6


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
	if String(st.get("date", "")) != date:
		return RUNS_PER_DAY
	return maxi(0, RUNS_PER_DAY - maxi(1, int(st.get("count", 1))))


static func can_start(store, date: String) -> bool:
	return runs_left(store, date) > 0 and not active(store)


static func active(store) -> bool:
	var run: Dictionary = state(store).get("run", {})
	return not run.is_empty() and not bool(run.get("over", false))


## 出發：建立這一趟
static func start(store, date: String, week: String) -> Dictionary:
	var st := state(store)
	if String(st.get("week", "")) != week:
		st["week"] = week
		st["best"] = 0
	var n := 1 if String(st.get("date", "")) != date else maxi(1, int(st.get("count", 1))) + 1
	st["date"] = date
	st["count"] = n
	# 第一趟的地圖種子就是日期（和以前一樣），第二趟加上趟數
	st["run"] = {"seed": date if n == 1 else "%s#%d" % [date, n],"floor": 0, "lives": START_LIVES, "berries": 0, "relics": [], "choices": [], "over": false, "won": false, "got": {}}
	st["run"]["choices"] = _choices(st["run"], 1)
	return st["run"]


## 第 f 層的岔路（2～3 個），第 5、10、15 層只有頭目
static func _choices(run: Dictionary, f: int) -> Array:
	if f % 5 == 0:
		return [{"type": "boss", "level": _pick_level(run, f, 0)}]
	var r := _rng(run, "floor%d" % f)
	var n := 2 + r.randi_range(0, 1)
	var out := [{"type": "level", "level": _pick_level(run, f, 0)}]
	var pool := ["level", "level", "camp", "shop", "event", "chest"]
	for k in n - 1:
		var t: String = pool[r.randi_range(0, pool.size() - 1)]
		var node := {"type": t}
		if t == "level":
			node["level"] = _pick_level(run, f, k + 1)
		out.append(node)
	return out


## 前 7 層用簡單關卡、之後用困難關卡；頭目用困難關卡並把暫存區少 1 格
static func _pick_level(run: Dictionary, f: int, k: int) -> Dictionary:
	var r := _rng(run, "lv%d_%d" % [f, k])
	return {"mode": "a" if f <= 7 else "h", "no": r.randi_range(1, 70), "boss": f % 5 == 0}


## 選了一個非關卡的岔路（營地、小販、事件、寶箱）：回傳要顯示的結果；關卡由遊戲畫面處理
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
			var ev: String = ["spring", "mushroom", "squirrel"][r.randi_range(0, 2)]
			res["event"] = ev
			match ev:
				"spring":
					run["lives"] = mini(MAX_LIVES, int(run["lives"]) + 1)
				"mushroom":
					if r.randf() < 0.5:
						run["lives"] = mini(MAX_LIVES, int(run["lives"]) + 1)
						res["good"] = true
					else:
						run["lives"] = maxi(1, int(run["lives"]) - 1)
						res["good"] = false
				"squirrel":
					run["berries"] = int(run["berries"]) + 3
			_advance(store, run)
		"chest", "shop":
			res["offer"] = relic_offer(run, r)
	return res


## 寶箱／小販提供的遺物（沒有的裡面挑三個）
static func relic_offer(run: Dictionary, r: RandomNumberGenerator) -> Array:
	var pool := []
	for id in RELICS:
		if not id in run["relics"]:
			pool.append(id)
	var out := []
	while out.size() < 3 and not pool.is_empty():
		out.append(pool.pop_at(r.randi_range(0, pool.size() - 1)))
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


## 關卡過關：果子、素材（進背包）、往上一層。回傳 {berries, material}
static func win(store, stars: int) -> Dictionary:
	var run: Dictionary = state(store)["run"]
	var f := int(run["floor"]) + 1
	var b := 1 + clampi(stars, 0, 3) + (2 if "pouch" in run["relics"] else 0)
	run["berries"] = int(run["berries"]) + b
	var mat := "star_sand" if f == FLOORS else material_for(f)
	var n := 2 if f % 5 == 0 else 1
	store.data["bag"][mat] = int(store.data["bag"].get(mat, 0)) + n
	run["got"][mat] = int(run["got"].get(mat, 0)) + n
	if f % 5 == 0:
		var r := _rng(run, "bossrelic%d" % f)
		var off := relic_offer(run, r)
		if not off.is_empty():
			run["relics"].append(off[0])  # 頭目掉一個遺物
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
	_advance(store, run)
	return {"berries": b, "material": mat, "count": n, "bait": bait}


## 關卡失敗：扣生命（保溫瓶擋一次）。回傳 {lost, over}
static func lose(store) -> Dictionary:
	var run: Dictionary = state(store)["run"]
	if "thermos" in run["relics"]:
		run["relics"].erase("thermos")
		return {"lost": 0, "over": false, "saved": true}
	run["lives"] = int(run["lives"]) - 1
	if int(run["lives"]) <= 0:
		_finish(store, run, false)
		return {"lost": 1, "over": true}
	return {"lost": 1, "over": false}


static func _advance(store, run: Dictionary) -> void:
	run["floor"] = int(run["floor"]) + 1
	var st := state(store)
	st["best"] = maxi(int(st.get("best", 0)), int(run["floor"]))
	if int(run["floor"]) >= FLOORS:
		_finish(store, run, true)
		return
	run["choices"] = _choices(run, int(run["floor"]) + 1)


## 結束：依爬到的層數給金幣
static func _finish(store, run: Dictionary, won: bool) -> void:
	run["over"] = true
	run["won"] = won
	run["gold"] = int(run["floor"]) * 15 + (300 if won else 0)
	store.add_gold(int(run["gold"]))


## 週代號（排行與本週最佳用）：該週星期一的日期
static func week_of(date: String) -> String:
	var t := Time.get_unix_time_from_datetime_string(date + "T00:00:00")
	var wd := int(Time.get_datetime_dict_from_unix_time(t)["weekday"])  # 0 = 星期日
	var back := (wd + 6) % 7
	return Time.get_date_string_from_unix_time(t - back * 86400)
