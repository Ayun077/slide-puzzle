extends RefCounted
## 存檔資料（純資料，可在無畫面測試中做讀寫往返）

const VERSION := 1
const Dates = preload("res://scripts/core/dates.gd")
const Products = preload("res://scripts/core/products.gd")
const Records = preload("res://scripts/core/records.gd")
const START_UNDO := 3  # 新玩家贈送的撤銷次數
## 新玩家贈送的道具：撤銷一步、提示、暫存區 +1 格（本次挑戰）
const START_ITEMS := {"undo": START_UNDO, "hint": 3, "slot": 1}
const DAILY_ATTEMPTS := 3
const SERIES_DUP_GOLD := 1500  # 集滿系列時對應主題已經買過，改送的金幣  # 同一關每天可挑戰次數

var data := {}


func _init() -> void:
	data = defaults()


static func defaults() -> Dictionary:
	return {
		"version": VERSION,
		"gold": 0,
		"cleared": {"a": [], "p": [], "h": [], "x": []},  # 已過關的關卡編號（p = 推動模式、h = 困難、x = 挑戰）
		"best": {"a": {}, "p": {}, "h": {}, "x": {}},               # 關卡編號(字串) -> 最佳成績（A／推動模式 = 星數）
		"items": START_ITEMS.duplicate(),  # 道具數量
		"attempts": {"date": "", "used": {}, "bonus": {}},  # 當天每關的挑戰次數（"a:5" -> 次數），換日歸零
		"scores": {"a": {}, "p": {}, "h": {}, "x": {}},                       # 每關最佳分數（關卡編號字串 -> 分數），總分排行用
		"cabin": ["campfire", "tent", "camp_chair", "camp_lantern", "tarp", "camp_table", "window", "rug"],                     # 小木屋已買的家具 id（帳篷、營火一開始就有，見 CabinItems.STARTER）
		"starter_camp": 3,                                 # 已經發過開局的帳篷和營火（舊存檔沒有這個鍵 → 補發、買過的退錢）
		"stickers": [],                                    # 已獲得的成就貼紙 id
		"unlocked": [],                                    # 已經開放的主頁功能（改門檻時舊存檔不會被鎖回去，見 unlocks.gd）
		"seen_intro": [],                                  # 看過的新元素教學卡
		"welcome_gift": [],                                # 新手見面禮已領的日期（最多 3 天，見 welcome_gift.gd）
		"nickname": "",                                    # 玩家自訂的排行榜名字（空 = 用自動暱稱，見 player_name.gd）
		"nickname_uid": "",                                # 上面這個名字已經設定到哪個訪客身分（換裝置／身分時自動補設定）
		"online_off": false,                               # 玩家關掉「線上排行與匿名統計」（2026-12-09：以前沒列在這裡，讀檔時被丟掉，重開遊戲又開始上傳）
		"iap_tokens": [],                                  # 已經發放過的付款代號（Iap.gd；同上，以前讀檔會丟掉，可能重複發放）
		"guide_last": -1,                                 # 上一次跳「新功能」說明卡時的過關數（控制節奏，見 onboarding.gd guide_plan）
		"series_claimed": [],                             # 已領過獎勵的圖鑑系列 id
		"star_claimed": [],                               # 已經發過的星星獎勵（要幾顆星，見 star_rewards.gd，2026-12-17）
		"daily": {"records": {}, "streak": 0, "best_streak": 0, "last_date": "", "tries": {}},  # 每日挑戰（日期為 UTC）
		"custom": [],                                       # 玩家自己畫的關卡 [{name, code}]；改到一半的多一個 draft（格式同下）
		"draft": {},                                        # 還沒存成作品的新圖 {r 圖, n 名稱, d 難度, w 剛清空前的圖}（2026-12-30）
		"shop": Products.default_shop(),                   # 商店：移除廣告、主題、方塊造型
		"settings": {"sound": true, "music": true, "vibration": true, "lang": "", "slide_sound": "marimba", "seasons": true, "music_track": "", "sfx_vol": 75, "music_vol": 55, "play_mode": "offwork", "colorblind": false, "frame_level": 0, "notify": true, "idle_hint": true},
		"win_streak": 0,                                                               # 主線連勝次數
		"pity": {"key": "", "n": 0},                                                   # 同關連敗軟保底
		"review": {"asked": 0, "done": false, "last": ""},                             # 商店星星鼓勵紀錄
		# 2026-11-23 新增
		"visitors": {"date": "", "progress": 0, "done": false, "claimed": false, "letters": [], "unread": 0},  # 森林訪客委託
		"fishing": {"date": "", "count": 0, "caught": {}},                            # 釣魚（每天次數、釣過的種類）
		"pass": {"season": "", "xp": 0, "premium": false, "free": [], "paid": []},    # 季節通行證
		"night": {"done": ""},                                                         # 營火夜晚關卡（已完成的夜晚）
		"redeemed": [],                                                                # 已兌換的兌換碼（雜湊）
		"avatar": {},                                                                  # 人物外觀（空 = 預設；之後做人物設計）
		"festival": {"id": "", "cleared": [], "tokens": 0},                            # 季節祭典（這一次的進度）
		"expedition": {"date": "", "count": 0, "week": "", "best": 0, "run": {}},      # 森林探險（爬塔；每天 2 趟）
		"endless": {"week": "", "week_best": 0, "best": 0, "games": 0, "run": {}},  # 無限模式（本週最佳、歷史最佳、續玩快照）
		"bag": {},                                                                     # 稀有物品背包（可交易）：id → 數量
		"market": {"date": "", "trades": 0},                                           # 交易市集（每天次數）
		"guestbook": [],                                                               # 留言板（朋友的留言碼）
		"friends": [],                                                                 # 拜訪過的朋友 [{name, look, date}]（最多 6 位）
		"ads": {"count": 0},                                                           # 插頁廣告計數（ad_rules.gd）
		"found": [],                                                                   # 物品圖鑑：拿過的背包物品與家具 id（賣掉仍算收集過）
		"stow": {},                                                                    # 收起來的家具：{家具 id: true 收著／false 一定擺出來}（2026-12-22）
		"moved": {},                                                                   # 搬到閣樓／船屋的收藏：{家具 id: [空間, 第幾格]}（2026-12-22）
		"layout": {},                                                                  # 家具自由擺放：空間 → {家具 id: [x, y] 位移（畫面寬高比例）}（2026-11-25）
		"harvest": {"date": "", "taken": []},                                         # 營地今天已經採收的關卡（camp_growth.gd，2026-12-01）
		"garden": {"plots": [], "harvests": 0},                                        # 小菜圃（garden.gd，2026-12-22）
		"wonder": {"date": "", "done": [], "letters": 0},                              # 每天一次的家具小驚喜（daily_wonder.gd，2026-12-22）
		"growth_seen": [],                                                             # 營地裡已經看過長出來的主線關卡（camp_growth.gd，2026-12-01）
		"perfect": [],                                                                 # 完美過關（盤面清空時暫存區也消光）的關卡 "a:12"（2026-11-25）
		"perfect_ms": {},                                                              # 每關第一次完美過關的耗時（毫秒）"a:12" → ms；選關排行榜用（2026-11-27）
		"perfect_chain": {},                                                           # 第一次完美過關那一次的連消加分 "a:12" → 分；排行成績 = 用時 − 連消加分（2026-12-09）
		"level_order": 2,                                                              # 主線關卡順序版本（2 = 2026-12 主題重排後；舊存檔讀進來時換算編號）
	}


## 字典欄位：舊存檔缺少的子欄位補上預設值
const DICT_KEYS := ["visitors", "fishing", "pass", "night", "settings", "festival", "expedition", "market", "ads", "endless", "pity", "review", "garden", "wonder"]


# ---------- 每日挑戰次數：同一關一天只能挑戰 DAILY_ATTEMPTS 次（看廣告可 +1） ----------

func _attempts_for(today: String) -> Dictionary:
	var a: Dictionary = data["attempts"]
	if String(a.get("date", "")) != today:
		a["date"] = today
		a["used"] = {}
		a["bonus"] = {}
	return a


func attempts_left(proto: String, level: int, today: String) -> int:
	var a := _attempts_for(today)
	var key := "%s:%d" % [proto, level]
	return DAILY_ATTEMPTS + int(a["bonus"].get(key, 0)) - int(a["used"].get(key, 0))


## 開始一次挑戰（進入關卡或重來）；今天次數用完回傳 false
func use_attempt(proto: String, level: int, today: String) -> bool:
	if attempts_left(proto, level, today) <= 0:
		return false
	var a := _attempts_for(today)
	var key := "%s:%d" % [proto, level]
	a["used"][key] = int(a["used"].get(key, 0)) + 1
	return true


func add_attempt(proto: String, level: int, today: String, n: int = 1) -> void:
	var a := _attempts_for(today)
	var key := "%s:%d" % [proto, level]
	a["bonus"][key] = int(a["bonus"].get(key, 0)) + n


## 完美過關：盤面清空時暫存區也消光（2026-11-25 第二版；暫存區剩方塊也算過關，但不是完美）。選關地圖的金色圓牌、過關畫面的標記
func is_perfect(proto: String, level: int) -> bool:
	return ("%s:%d" % [proto, level]) in data["perfect"]


## 記下完美過關；第一次回傳 true
func mark_perfect(proto: String, level: int) -> bool:
	if not data["perfect"] is Array:
		data["perfect"] = []
	var key := "%s:%d" % [proto, level]
	if key in data["perfect"]:
		return false
	data["perfect"].append(key)
	return true


func perfect_count(proto: String) -> int:
	var n := 0
	for k in data["perfect"]:
		if String(k).begins_with(proto + ":"):
			n += 1
	return n


## 第一次完美過關的耗時（2026-11-27 開發者：選關頁依「第一次完美通關耗時」排行）：
## 只記第一次，之後再完美也不改（練熟了重玩不算）；回傳有沒有記下
## 2026-12-09：同一次的連消加分也記下來（排行成績 = 用時 − 連消加分，見 LeaderboardService.rank_ms）
func record_perfect_time(proto: String, level: int, ms: int, chain: int = 0) -> bool:
	if not data.get("perfect_ms") is Dictionary:
		data["perfect_ms"] = {}
	var key := "%s:%d" % [proto, level]
	if data["perfect_ms"].has(key) or ms <= 0:
		return false
	data["perfect_ms"][key] = ms
	if not data.get("perfect_chain") is Dictionary:
		data["perfect_chain"] = {}
	data["perfect_chain"][key] = chain
	return true


## 第一次完美過關那一次的連消加分（沒有紀錄回傳 0）
func perfect_chain(proto: String, level: int) -> int:
	var d = data.get("perfect_chain", {})
	return int(d.get("%s:%d" % [proto, level], 0)) if d is Dictionary else 0


## 第一次完美過關的耗時（毫秒）；沒有紀錄（還沒完美、或改版前就完美過）回傳 -1
func perfect_time(proto: String, level: int) -> int:
	var d = data.get("perfect_ms", {})
	return int(d.get("%s:%d" % [proto, level], -1)) if d is Dictionary else -1


func is_cleared(proto: String, level: int) -> bool:
	return level in data["cleared"][proto]


func mark_cleared(proto: String, level: int, result: int = 0) -> void:
	var arr: Array = data["cleared"][proto]
	if not level in arr:
		arr.append(level)
		arr.sort()
	var best: Dictionary = data["best"][proto]
	var key := str(level)
	if not best.has(key) or result > int(best[key]):
		best[key] = result


# ---------- 每日挑戰：只有每天第一次完成的成績算數；連續完成累積天數，每 7 天送道具 ----------

const DAILY_TRIES := 3  # 每日挑戰每天可以挑戰幾次（進入、重來、練習都算；不能看廣告加次數，維持排行公平）
const STREAK_REWARD_EVERY := 7
const STREAK_REWARD := {"hint": 1, "undo": 1, "slot": 1}


func daily_record(date: String) -> Dictionary:
	return data["daily"]["records"].get(date, {})


## 記錄某天的完成成績。回傳 {first, streak, reward}；不是第一次完成時 first = false、什麼都不改
func record_daily(date: String, score: int, hearts: int, ms: int) -> Dictionary:
	var dd: Dictionary = data["daily"]
	if dd["records"].has(date):
		return {"first": false, "streak": int(dd["streak"]), "reward": false}
	dd["records"][date] = {"score": score, "hearts": hearts, "ms": ms}
	if String(dd["last_date"]) == Dates.add_days(date, -1):
		dd["streak"] = int(dd["streak"]) + 1
	else:
		dd["streak"] = 1
	dd["last_date"] = date
	dd["best_streak"] = maxi(int(dd["best_streak"]), int(dd["streak"]))
	var reward := int(dd["streak"]) % STREAK_REWARD_EVERY == 0
	if reward:
		for it in STREAK_REWARD:
			add_item(it, STREAK_REWARD[it])
	return {"first": true, "streak": int(dd["streak"]), "reward": reward}


func daily_tries_left(date: String) -> int:
	return DAILY_TRIES - int(data["daily"]["tries"].get(date, 0))


## 開始一次每日挑戰；今天的次數用完回傳 false。只保留當天的計數
func use_daily_try(date: String) -> bool:
	if daily_tries_left(date) <= 0:
		return false
	var used := int(data["daily"]["tries"].get(date, 0)) + 1
	data["daily"]["tries"] = {date: used}
	return true


## 今天看到的連續天數：昨天或今天有完成才算連續，否則已中斷 = 0
func current_streak(today: String) -> int:
	var dd: Dictionary = data["daily"]
	var last := String(dd["last_date"])
	if last == today or last == Dates.add_days(today, -1):
		return int(dd["streak"])
	return 0


# ---------- 金幣與小木屋 ----------

func gold() -> int:
	return int(data.get("gold", 0))


func add_gold(n: int) -> void:
	data["gold"] = gold() + n


func owns(item_id: String) -> bool:
	return item_id in data["cabin"]


## 買家具：金幣夠而且還沒買過才會成功
func buy(item_id: String, price: int) -> bool:
	if owns(item_id) or gold() < price or price <= 0:
		return false
	data["gold"] = gold() - price
	data["cabin"].append(item_id)
	return true


func series_claimed(id: String) -> bool:
	return id in data["series_claimed"]


## 領取圖鑑系列獎勵（每個系列只能領一次）
func claim_series(id: String, reward: Dictionary) -> bool:
	if series_claimed(id):
		return false
	data["series_claimed"].append(id)
	for it in reward:
		if it in ["theme", "frame", "tray", "pet", "skin", "sound"]:
			# 送商品（主題、相框、工具盤、寵物…）；已經有的話改送金幣補償
			if not Products.give(self, String(reward[it])):
				add_gold(SERIES_DUP_GOLD)
		elif it == "gold":
			add_gold(int(reward[it]))
		else:
			add_item(it, int(reward[it]))
	return true


func best_score(proto: String, level: int) -> int:
	return int(data["scores"].get(proto, {}).get(str(level), 0))


## 記錄一關的分數；比之前高才更新，回傳是否刷新紀錄
func record_score(proto: String, level: int, score: int) -> bool:
	if not data["scores"].has(proto):
		data["scores"][proto] = {}
	if score <= best_score(proto, level):
		return false
	data["scores"][proto][str(level)] = score
	return true


## 總分 = 主線＋推動模式每關最佳分數加總
func total_score() -> int:
	var s := 0
	for p in ["a", "p", "h", "x"]:
		for k in data["scores"].get(p, {}):
			s += int(data["scores"][p][k])
	return s


## 原型 A 的最佳星數（0 = 沒過關）
func stars(proto: String, level: int) -> int:
	return int(data["best"][proto].get(str(level), 0)) if is_cleared(proto, level) else 0


func total_stars(proto: String) -> int:
	var s := 0
	for lv in data["cleared"][proto]:
		s += stars(proto, int(lv))
	return s


func item_count(item: String) -> int:
	return int(data["items"].get(item, 0))


func add_item(item: String, n: int = 1) -> void:
	data["items"][item] = item_count(item) + n


## 用掉一個道具；沒有就回傳 false
func use_item(item: String) -> bool:
	if item_count(item) <= 0:
		return false
	data["items"][item] = item_count(item) - 1
	return true


func to_json() -> String:
	return JSON.stringify(data)


## 家具預設位置重排前後差多少（舊位置 − 新位置，畫面寬高比例）
const MOVED_BASE := {
	"fest_summer_fan": [0.105, -0.07], "fish_trophy": [-0.395, -0.29], "chair": [-0.04, 0.05], "bottle": [0.48, 0.56],
	"exp_star_hourglass": [0.265, 0.58], "fest_snowglobe": [0.795, 0.5], "fest_harvest_basket": [-0.24, 0.31],
	"plant": [-0.025, -0.02], "musicbox": [-0.07, 0.0], "exp_mushroom_lamp": [0.17, 0.0], "fest_sakura_bonsai": [0.14, -0.01],
	"tree": [-0.05, 0.0], "fest_scarecrow": [-0.135, 0.07], "exp_owl_totem": [0.33, 0.02], "fest_goldfish_lantern": [0.06, -0.03],
	"camp_lantern": [-0.51, -0.035], "logs": [-0.095, 0.005], "cooler": [-0.12, 0.0], "code_motorbike": [0.215, 0.02],
	"pass_windmill": [0.01, -0.07], "pass_fox_statue": [0.375, -0.13], "fest_sakura_lantern": [-0.305, -0.26],
	"pass_wishing_well": [0.59, -0.025], "anchor": [-0.6, -0.015], "code_stone_grandpa": [0.07, -0.235],
	"fest_snow_lantern": [-0.06, -0.005], "carpenter_block": [0.075, -0.02],
}


func from_json(text: String) -> bool:
	var d = JSON.parse_string(text)
	if not d is Dictionary:
		return false
	var base := defaults()
	# 某一欄壞掉（型別不對）只把那一欄換回預設值，其他進度留著（2026-12-25）
	for k in base:
		if d.has(k):
			if not _same_type(d[k], base[k]):
				d[k] = base[k]
			base[k] = d[k]
	for part in ["cleared", "best", "scores"]:
		for p in base[part].keys():
			var want: Variant = [] if part == "cleared" else {}
			if not _same_type(base[part][p], want):
				base[part][p] = want
	var recs: Variant = base["daily"].get("records")
	if recs is Dictionary:
		for date in recs.keys():
			if not recs[date] is Dictionary:
				recs.erase(date)
	# JSON 讀回來的數字都是 float，整數值轉回 int
	base = _intify(base)
	for p in ["a", "p", "h", "x"]:
		if not base["cleared"].has(p):
			base["cleared"][p] = []
		if not base["best"].has(p):
			base["best"][p] = {}
	if not base["items"] is Dictionary:
		base["items"] = START_ITEMS.duplicate()
	for it in START_ITEMS:  # 舊存檔沒有的新道具，補上贈送數量
		if not base["items"].has(it):
			base["items"][it] = START_ITEMS[it]
	var dly = base["daily"]
	if not dly is Dictionary or not dly.get("records") is Dictionary:
		base["daily"] = {"records": {}, "streak": 0, "best_streak": 0, "last_date": "", "tries": {}}
	elif not base["daily"].get("tries") is Dictionary:
		base["daily"]["tries"] = {}
	# 舊版每日挑戰分數（愛心 × 100,000 + 時間分 / 100 毫秒）換成新版（愛心 × 1000 + 999 − 秒數）
	for date in base["daily"]["records"]:
		var r: Dictionary = base["daily"]["records"][date]
		var s := int(r.get("score", 0))
		if s >= 100000:
			r["score"] = int(r.get("hearts", s / 100000)) * 1000 + maxi(0, 999 - int(r.get("ms", 0)) / 1000)
	if not base["scores"] is Dictionary:
		base["scores"] = {"a": {}, "p": {}}
	var dd := defaults()
	for key in DICT_KEYS:
		if not base[key] is Dictionary:
			base[key] = dd[key]
		else:
			for k in dd[key]:
				if not base[key].has(k) or typeof(base[key][k]) != typeof(dd[key][k]):
					base[key][k] = dd[key][k]
	if not base["avatar"] is Dictionary:
		base["avatar"] = {}
	if not base["bag"] is Dictionary:
		base["bag"] = {}
	if not base.get("moved") is Dictionary:
		base["moved"] = {}
	if not base.get("stow") is Dictionary:
		base["stow"] = {}
	if not base.get("layout") is Dictionary:
		base["layout"] = {}
	if not d.has("stow"):  # 2026-12-22 家具預設位置重排：玩家搬過的補回位移差，留在原本擺的地方
		for a in base["layout"]:
			var lay: Variant = base["layout"][a]
			if not lay is Dictionary:
				continue
			for id in lay:
				if MOVED_BASE.has(id) and lay[id] is Array and lay[id].size() >= 2:
					lay[id] = [snappedf(float(lay[id][0]) + float(MOVED_BASE[id][0]), 0.0001), snappedf(float(lay[id][1]) + float(MOVED_BASE[id][1]), 0.0001)]
	# 買過橘貓室友、柴犬鄰居的舊存檔：換成會走動的寵物（2026-11-23）
	var CI = load("res://scripts/core/cabin_items.gd")
	for old_id in CI.MOVED_TO_PETS:
		if old_id in base["cabin"]:
			base["cabin"].erase(old_id)
			if base["shop"] is Dictionary and base["shop"].get("pets") is Array and not CI.MOVED_TO_PETS[old_id] in base["shop"]["pets"]:
				base["shop"]["pets"].append(CI.MOVED_TO_PETS[old_id])
	# 2026-11-26 解鎖門檻拉長：舊存檔照舊門檻保留已經開過的功能
	if not d.has("unlocked") and base["cleared"]["a"] is Array:
		base["unlocked"] = load("res://scripts/core/unlocks.gd").legacy_open((base["cleared"]["a"] as Array).size())
	for key in ["unlocked", "series_claimed", "star_claimed", "custom", "seen_intro", "cabin", "stickers", "redeemed", "friends", "guestbook", "found"]:
		if not base[key] is Array:
			base[key] = []
	# 2026-12-02 帳篷和營火改成一開始就有：舊存檔補上；之前花金幣買過的照原價退回
	# 2026-12-13 露營椅、營燈、天幕、折疊桌也是（starter_camp 1 → 2）
	var camp_v := int(d.get("starter_camp", 0))
	if camp_v < 3:  # 2026-12-26 窗戶、地毯（2 → 3）
		for sid in (CI.STARTER if camp_v < 1 else []) + (CI.STARTER_2 if camp_v < 2 else []) + CI.STARTER_3:
			if sid in base["cabin"]:
				base["gold"] = int(base["gold"]) + int(CI.find(sid).get("price", 0))
			else:
				base["cabin"].append(sid)
		base["starter_camp"] = 3
	var shop = base["shop"]
	if not shop is Dictionary:
		base["shop"] = Products.default_shop()
	else:
		var ds := Products.default_shop()
		for k in ds:
			if not shop.has(k) or typeof(shop[k]) != typeof(ds[k]):
				shop[k] = ds[k]
		for pair in [["skins", "wood"], ["frames", "frame_wood"], ["trays", "tray_wood"], ["records", "rec_lullaby"]]:
			if not pair[1] in shop[pair[0]]:
				shop[pair[0]].append(pair[1])
		# 2026-11-25：「像素」方塊造型下架，買過的退金幣、換回木頭積木
		if "pixel" in shop["skins"]:
			shop["skins"].erase("pixel")
			base["gold"] = int(base.get("gold", 0)) + Products.PIXEL_SKIN_REFUND
		if String(shop.get("skin", "")) == "pixel":
			shop["skin"] = "wood"
		# 2026-11-25：沙漠金字塔不再有家具套組，買過的退金幣
		for t in Products.NO_SET:
			if Products.set_id(t) in shop.get("sets", []):
				shop["sets"].erase(Products.set_id(t))
				base["gold"] = int(base.get("gold", 0)) + Products.SET_PRICE
	var att = base["attempts"]
	if not att is Dictionary or not att.get("used") is Dictionary or not att.get("bonus") is Dictionary:
		base["attempts"] = {"date": "", "used": {}, "bonus": {}}
	if int(d.get("level_order", 1)) < 2:
		_renumber_levels(base)
	base["level_order"] = 2
	if not d.has("growth_seen"):  # 舊存檔：已經過的關直接算看過，不要整片一起閃
		base["growth_seen"] = (base["cleared"]["a"] as Array).duplicate()
	data = base
	Records.migrate(self)  # 舊版音樂盒的選曲換成唱片（2026-11-24）
	return true


## 2026-12 主題重排：主線與困難的第 21～100 關換了順序 → 舊存檔裡用關卡編號記的資料（過關、星數、分數、完美）換到新編號，
## 玩家拆過的圖還是算拆過（圖鑑本來就照圖記）
static func _renumber_levels(base: Dictionary) -> void:
	var TH = load("res://scripts/core/themes.gd")
	for p in ["a", "h"]:
		if base["cleared"].get(p) is Array:
			var out := []
			for lv in base["cleared"][p]:
				out.append(TH.new_of_old(int(lv)))
			base["cleared"][p] = out
		for key in ["best", "scores"]:
			if base[key] is Dictionary and base[key].get(p) is Dictionary:
				var nd := {}
				for k in base[key][p]:
					nd[str(TH.new_of_old(int(k)))] = base[key][p][k]
				base[key][p] = nd
	var _ren := func(k: String) -> String:
		var parts := k.split(":")
		if parts.size() == 2 and parts[0] in ["a", "h"]:
			return "%s:%d" % [parts[0], TH.new_of_old(int(parts[1]))]
		return k
	if base.get("perfect") is Array:
		var pl := []
		for k in base["perfect"]:
			pl.append(_ren.call(String(k)))
		base["perfect"] = pl
	if base.get("perfect_ms") is Dictionary:
		var pm := {}
		for k in base["perfect_ms"]:
			pm[_ren.call(String(k))] = base["perfect_ms"][k]
		base["perfect_ms"] = pm


static func _same_type(a: Variant, b: Variant) -> bool:
	return typeof(a) == typeof(b) or ((a is int or a is float) and (b is int or b is float))


static func _intify(v: Variant) -> Variant:
	if v is float and is_equal_approx(v, roundf(v)) and absf(v) < 9.0e15:
		return int(v)
	if v is Dictionary:
		var out := {}
		for k in v:
			out[k] = _intify(v[k])
		return out
	if v is Array:
		var out := []
		for x in v:
			out.append(_intify(x))
		return out
	return v


## 物品圖鑑：把目前背包和小木屋裡的東西記成「收集過」（存檔前呼叫，賣掉之後仍保留紀錄）
func note_found() -> void:
	var found: Array = data["found"]
	for id in data["bag"]:
		if not String(id) in found:
			found.append(String(id))
	for id in data["cabin"]:
		if not String(id) in found:
			found.append(String(id))


static func _abs_path(path: String) -> String:
	return ProjectSettings.globalize_path(path) if path.begins_with("user://") or path.begins_with("res://") else path


func save_to(path: String) -> bool:
	Records.sync(self)  # 達成條件就送的唱片（森林探險層數）
	note_found()
	var payload := to_json()
	var tmp := path + ".tmp"
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(payload)
	f.close()
	if FileAccess.get_file_as_string(tmp) != payload:  # 空間滿了只寫進一半：原本的存檔不要動（2026-12-25）
		DirAccess.remove_absolute(_abs_path(tmp))
		return false
	var p_abs := _abs_path(path)
	var tmp_abs := _abs_path(tmp)
	var bak_abs := _abs_path(path + ".bak")
	if FileAccess.file_exists(path):
		if FileAccess.file_exists(path + ".bak"):
			DirAccess.remove_absolute(bak_abs)
		DirAccess.rename_absolute(p_abs, bak_abs)
	if DirAccess.rename_absolute(tmp_abs, p_abs) != OK:
		var fb := FileAccess.open(path, FileAccess.WRITE)
		if fb == null:
			return false
		fb.store_string(payload)
		fb.close()
	return true


func load_from(path: String) -> bool:
	if FileAccess.file_exists(path):
		if from_json(FileAccess.get_file_as_string(path)):
			return true
		# 壞檔移到旁邊留著：下次存檔時才不會把它換成備份、蓋掉好的那份（2026-12-25）
		if FileAccess.file_exists(path + ".bad"):
			DirAccess.remove_absolute(_abs_path(path + ".bad"))
		DirAccess.rename_absolute(_abs_path(path), _abs_path(path + ".bad"))
	var bak := path + ".bak"
	if FileAccess.file_exists(bak) and from_json(FileAccess.get_file_as_string(bak)):
		save_to(path)
		return true
	return false


## 拜訪了朋友的小屋：記下來（同一位朋友更新日期），最多留 60 位（2026-11-25 開發者），之後他們會在主頁門口走動
const FRIENDS_MAX := 60


## code：朋友的小屋代碼（好友頁可以再去拜訪；留言板來的人沒有代碼，傳 ""，舊紀錄也沒有）
func add_friend(name: String, look: Dictionary, date: String, code: String = "") -> void:
	var list: Array = data["friends"]
	for i in range(list.size() - 1, -1, -1):
		if list[i].get("look", {}) == look:  # 同一位朋友（外觀一樣）只留最新一次
			if code == "":
				code = String(list[i].get("code", ""))  # 留言板又遇到同一位：保留之前的代碼
			list.remove_at(i)
	list.append({"name": name, "look": look, "date": date, "code": code})
	while list.size() > FRIENDS_MAX:
		list.remove_at(0)


## 難度解鎖（2026-11-23）：簡單 70 關全部過關 → 困難；困難全部過關 → 挑戰
## 2026-11-29 主線加到 100 關，開發者：「困難模式改 100 關，目前沒什麼玩家」→ 一樣要簡單全部過關才開
func mode_unlocked(mode: String, total: int) -> bool:
	match mode:
		"h":
			return total > 0 and data["cleared"]["a"].size() >= total
		"x":
			return total > 0 and data["cleared"]["h"].size() >= total
	return true
