extends RefCounted
## 森林訪客與委託（純邏輯）：每天有一位動物上門，帶來一個小委託（想要一樣東西）。交給牠之後領金幣、通行證經驗和一封信。
## 信收進紅色信箱。訪客、委託內容用日期當種子決定（同一天大家一樣、可重現）。
## 存檔 data["visitors"] = {date, progress, done, claimed, letters: [{v, k, date}], unread}

const Cooking = preload("res://scripts/core/cooking.gd")
const CampGrowth = preload("res://scripts/core/camp_growth.gd")
const Garden = preload("res://scripts/core/garden.gd")
const Unlocks = preload("res://scripts/core/unlocks.gd")
const Carpenter = preload("res://scripts/core/carpenter.gd")

const VISITORS := [
	{"id": "fox", "name": "狐狸小橘"},
	{"id": "squirrel", "name": "松鼠栗子"},
	{"id": "owl", "name": "貓頭鷹老師"},
	{"id": "rabbit", "name": "兔子棉花"},
	{"id": "hedgehog", "name": "刺蝟毬毬"},
]

## 委託（2026-11-25 開發者：「訪客委託改成要東西」，不再是「再拆一盤方塊」）：
## fish = 指定的魚、any_fish = 幾條任何食材魚、mat = 森林探險的素材、dish = 營火料理
## 只會要玩家拿得到的東西：有小池塘才會要魚、有營火＋小池塘才會要料理、素材看探險走到第幾層
const TASKS := ["fish", "any_fish", "mat", "dish", "crop"]
const FISH_ASK := ["crucian", "shrimp", "trout", "crab", "catfish", "carp"]
const REWARD_GOLD := 150
const REWARD := {"fish": 150, "any_fish": 120, "mat": 150, "dish": 250, "crop": 150}

## 看完結局後，森林木匠隔幾天會來一次（2026-12-19）；每完成一次委託多一塊小方塊，排在營地前面
const BEAR := "bear"
const BEAR_EVERY := 5

## 每位訪客五封信（後兩封提到木匠），照 ORDER 的順序給；都收過了再從頭輪
const ORDER := [0, 3, 1, 4, 2]
const LETTERS := {
	"bear": [
		"上次一起喝的那杯茶，真好喝。這顆蘋果是新刻的，沒有歪。",
		"第四次刻刺蝟。牠看了很久，說：有一點像了。",
		"海邊那三支冰棒棍，我拿來做成小船了。",
		"昨晚風好大，夢到帳篷飛起來。醒來趕快刻下來。",
		"草帽洗了，還沒乾。先刻一頂，假裝戴著。",
		"想了很久，最想刻的還是你。鼻子有點大，別笑。",
	],
	"fox": [
		"謝謝你！我把那張畫掛在洞口，路過的鹿都停下來看。下次我帶森林裡最甜的莓果來。",
		"昨晚我在你的營火邊睡著了，好溫暖。尾巴好像沾到一點煙味，不過我很喜歡。",
		"我在河邊撿到一顆圓圓的石頭，像你拆出來的方塊。送你，放在窗台上吧！",
		"有隻戴草帽的熊說要刻我的尾巴。刻了一下午，刻成一條圍巾。",
		"路上有一排木屑，我跟著走過去，看到木匠在睡午覺，草帽蓋在臉上。",
	],
	"squirrel": [
		"橡實藏好了！可是我忘記藏在哪裡……沒關係，春天會長出小樹。謝謝你幫忙！",
		"你的小屋屋頂很適合曬松果，我可以借用一下下嗎？我會付金幣當租金的。",
		"我數了數，冬天要存 300 顆橡實。現在 287 顆，差一點點！一起加油喔。",
		"木匠拿一塊方塊，跟我換三顆橡實。我算了好幾次，好像是我賺到。",
		"樹洞裡多了一顆好大的橡實！咬下去才發現，是木匠刻的。",
	],
	"owl": [
		"夜裡我看見你的窗戶還亮著，在拆很難的那張圖吧？記得早點睡，明天還有新的委託。",
		"我在書上讀到，很久以前的人也用小方塊拼成圖。你做的事，其實很古老也很美。",
		"星星今晚特別多。我替你數了：三顆最亮的，就像你拿到的三顆星。",
		"半夜聽到敲敲打打的聲音，原來是木匠。牠說月亮太亮，捨不得睡。",
		"木匠問我方塊要刻多大。我說，能放進口袋就好。牠沒有口袋，想了很久。",
	],
	"rabbit": [
		"跳跳跳！你拆圖的速度好快，我的耳朵都跟不上。謝謝你，胡蘿蔔放在門口囉。",
		"下雨天我躲在你的屋簷下，聽雨滴打在木頭上，像在彈琴。",
		"我學會用三片葉子編花圈了，就像三個同色會消掉一樣！送你一個。",
		"木匠送我一根胡蘿蔔！我聞了三次，才確定是木頭。",
		"我幫木匠試方塊！排一塊沒事，排兩塊沒事，排到第三塊……全部不見了！",
	],
	"hedgehog": [
		"我慢慢走過來，路上滾成球好幾次，總算到了！委託完成，真是太感謝你。",
		"秋天的落葉好軟，我在你的院子裡睡了一個午覺，希望你不介意。",
		"我的刺不會扎人喔，只是看起來凶。就像難的關卡，靜下心來就拆得開。",
		"有隻熊盯著我刻了一下午，刻出來像顆栗子。",
		"木匠又刻了我一次。這次像松果。牠說有進步。",
	],
}

## 2026-11-23：每位訪客都會帶來一則森林、露營或登山的小知識（依日期決定）
const FACTS := [
	"松鼠埋起來的橡實常常忘了挖回來，有些就長成了新的橡樹。",
	"數樹幹的年輪可以知道樹的年紀，一圈大約代表一年。",
	"苔蘚喜歡潮濕、曬不到太陽的地方，所以「苔蘚長在北邊」不是可靠的認方向方法。",
	"生營火前要先清出一圈沒有落葉的空地；離開前用水澆熄、摸起來不燙才算真的熄了。",
	"貓頭鷹的眼睛幾乎不能轉動，所以牠的脖子可以轉大約 270 度。",
	"刺蝟遇到危險會縮成一顆球，用背上的刺保護自己。",
	"爬山時，海拔每升高約 100 公尺，氣溫大約下降 0.6 度。",
	"「無痕山林」：帶上山的垃圾，全部都要帶下山。",
	"帳篷要搭在稍微高一點的平地上，下雨時才不會積水。",
	"螢火蟲的光幾乎不會發熱，所以被叫作「冷光」。",
	"狐狸冬天睡覺時，會把蓬鬆的尾巴捲起來蓋住鼻子保暖。",
	"兔子的門牙一輩子都在長，所以要一直啃東西磨牙。",
	"在山上迷路時，留在原地等待救援，通常比到處亂走更安全。",
	"秋天葉子變黃，是因為綠色的葉綠素分解了，原本被蓋住的黃色素就露出來了。",
	"打雷時不要躲在孤立的大樹下，高的東西比較容易被雷打到。",
	"竹子其實是禾本科的植物，跟稻子、小麥是親戚，不是樹。",
	"登山時多穿幾層薄衣服（洋蔥式穿法），熱了脫、冷了穿，比一件厚外套好調整。",
	"蜜蜂會跳「搖擺舞」，告訴同伴花在哪個方向、有多遠。",
	"露營時食物要收好密封，不然夜裡容易引來小動物。",
	"河狸會用樹枝和泥巴蓋水壩，把小溪擋成一個池塘。",
	"北半球白天可以用指針手錶找方向：時針對準太陽，時針和 12 點中間大約就是南方。",
	"一棵大樹的根在地底下伸展的範圍，常常比頭上的樹冠還要寬。",
	"雲從山谷往山頂爬升時，常常代表天氣要變了，登山客要注意。",
	"啄木鳥的舌頭很長，平常會繞在頭骨裡面收起來。",
]


static func _rng(date: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash(date + "|visitor")
	return r


## 今天的訪客與委託：{visitor, name, task, arg（要的東西 id）, need（幾個）, fact}
## 當天第一次算出來就記在存檔裡：白天買了小池塘也不會把已經接下的委託換掉
static func today(store, date: String) -> Dictionary:
	var st := state(store, date)
	if st.get("t") is Dictionary and String(st["t"].get("task", "")) in TASKS:
		return st["t"]
	var r := _rng(date)
	var v: Dictionary = VISITORS[r.randi_range(0, VISITORS.size() - 1)]
	if bear_comes(store, date):
		v = {"id": BEAR, "name": Carpenter.NAME}
	var opts := ["mat"]
	if store.owns("pond"):
		opts.append_array(["fish", "any_fish"])
		if store.owns("campfire"):
			opts.append("dish")
	if Garden.used(store):  # 種過菜的人才會被要作物（2026-12-22）
		opts.append("crop")
	var task: String = opts[r.randi_range(0, opts.size() - 1)]
	var best := int(store.data["expedition"].get("best", 0))
	var arg := ""
	var need := 1
	match task:
		"fish":
			arg = FISH_ASK[r.randi_range(0, FISH_ASK.size() - 1)]
		"any_fish":
			arg = "any_fish"
			need = r.randi_range(2, 3)
		"mat":
			var mats := []
			if Unlocks.is_open(store, "expedition") or best >= 1:
				mats.append(["resin", 2])
				if best >= 1:
					mats.append_array([["pinecone", 2], ["wild_berry", 2]])
				if best >= 3:
					mats.append(["wild_mushroom", 1])
				if best >= 6:
					mats.append_array([["spruce", 1], ["feather", 1]])
				if best >= 8:
					mats.append(["honey", 1])
				if best >= 11:
					mats.append_array([["edelweiss", 1], ["amber", 1]])
			# 2026-12-01：營地採收得到的素材也會被要（沒去森林探險也有東西可以交）
			for hm in CampGrowth.harvestable_mats(store.data["cleared"]["a"]):
				if not mats.any(func(e: Array) -> bool: return e[0] == hm):
					mats.append([hm, 1])
			if mats.is_empty():
				mats.append(["resin", 2])
			var m: Array = mats[r.randi_range(0, mats.size() - 1)]
			arg = String(m[0])
			need = int(m[1])
		"crop":
			# 長得快的三種，加上手上已經有的：不會叫玩家當天從頭種一種很慢的
			var crops: Array = Garden.CROPS.filter(func(c: Dictionary) -> bool: return not c.has("boss") or Cooking.count(store, String(c["id"])) >= 2)
			arg = String(crops[r.randi_range(0, crops.size() - 1)]["id"])
			need = 2
		"dish":
			var dishes := ["dish_skewer", "dish_smoked"]
			if best >= 1:
				dishes.append("dish_berry_tart")
			if best >= 3:
				dishes.append("dish_mushroom_soup")
			if best >= 6:
				dishes.append("dish_pie")
			if best >= 8:
				dishes.append("dish_honey_fish")
			if best >= 11:
				dishes.append_array(["dish_soup", "dish_feast"])
			if Garden.used(store):
				for rec in Cooking.RECIPES:
					var mats: Array = rec["mat"].keys()
					if not mats.is_empty() and mats.all(func(k: String) -> bool: return Garden.unlocked(store, Garden.find(k))):
						dishes.append(String(rec["id"]))
			arg = dishes[r.randi_range(0, dishes.size() - 1)]
	var fr := RandomNumberGenerator.new()
	fr.seed = hash(date + "|fact")  # 另外的種子：加了小知識不會改變原本的訪客與委託
	var fact := fr.randi_range(0, FACTS.size() - 1)
	var t := {"visitor": v["id"], "name": v["name"], "task": task, "arg": arg, "need": need, "fact": fact}
	st["t"] = t
	return t


static func state(store, date: String) -> Dictionary:
	var st: Dictionary = store.data["visitors"]
	if String(st.get("date", "")) != date:
		st["date"] = date
		st["progress"] = 0
		st["done"] = false
		st["claimed"] = false
		st.erase("t")
	return st


static func reward_gold(t: Dictionary) -> int:
	return int(REWARD.get(String(t["task"]), REWARD_GOLD))


## 東西夠不夠交
static func can_deliver(store, date: String) -> bool:
	var st := state(store, date)
	var t := today(store, date)
	return not bool(st["done"]) and Cooking.has(store, String(t["arg"]), int(t["need"]))


## 把東西交給訪客：從背包扣掉、委託完成、加通行證經驗。回傳 true = 交成功
static func deliver(store, date: String) -> bool:
	if not can_deliver(store, date):
		return false
	var st := state(store, date)
	var t := today(store, date)
	Cooking.give(store, String(t["arg"]), int(t["need"]))
	st["progress"] = int(t["need"])
	st["done"] = true
	var SP = load("res://scripts/core/season_pass.gd")
	SP.add_xp(store, date, int(SP.XP_VISITOR))
	return true


## 領取：金幣＋一封信（未讀 +1）。回傳 {gold, letter}；不能領回傳 {}
static func claim(store, date: String) -> Dictionary:
	var st := state(store, date)
	if not bool(st["done"]) or bool(st["claimed"]):
		return {}
	st["claimed"] = true
	var t := today(store, date)
	var v := String(t["visitor"])
	var had := blocks(store)
	var gold := reward_gold(t)
	var letter := {"v": v, "k": next_letter(store, v), "date": date, "g": gold}
	if v != BEAR:
		letter["f"] = int(t["fact"])
	st["letters"].append(letter)
	st["unread"] = int(st["unread"]) + 1
	store.add_gold(gold)
	# 每完成 7 次委託，訪客送一件手作禮物（稀有物品，可交易）
	var gift := ""
	if st["letters"].size() % 7 == 0:
		gift = "carved_bird"
		store.data["bag"][gift] = int(store.data["bag"].get(gift, 0)) + 1
	return {"gold": gold, "letter": letter, "gift": gift, "block": blocks(store) > had}


## 這位訪客下一封信：收過最少次的那封
static func next_letter(store, v: String) -> int:
	var n: int = LETTERS[v].size()
	var got := []
	got.resize(n)
	got.fill(0)
	for l in store.data["visitors"]["letters"]:
		if String(l["v"]) == v and int(l["k"]) < n:
			got[int(l["k"])] += 1
	var best := 0 if v == BEAR else int(ORDER[0])
	for i in n:
		var k := i if v == BEAR else int(ORDER[i])
		if got[k] < got[best]:
			best = k
	return best


## 今天換木匠來嗎：看過結局，而且離牠上次的委託至少 BEAR_EVERY 天（沒完成委託，牠隔天還會來）
static func bear_comes(store, date: String) -> bool:
	if not Carpenter.END_KEY in store.data["seen_intro"]:
		return false
	var day := Time.get_unix_time_from_datetime_string(date + "T00:00:00") / 86400
	for l in store.data["visitors"]["letters"]:
		if String(l["v"]) == BEAR and absi(day - Time.get_unix_time_from_datetime_string(String(l["date"]) + "T00:00:00") / 86400) < BEAR_EVERY:
			return false
	return true


## 木匠送了幾塊小方塊（0～6；第幾塊就是第幾封信）
static func blocks(store) -> int:
	var got := {}
	for l in store.data["visitors"]["letters"]:
		if String(l["v"]) == BEAR:
			got[int(l["k"])] = true
	return got.size()


static func letter_text(letter: Dictionary) -> String:
	return String(LETTERS[String(letter["v"])][int(letter["k"])])


static func visitor_name(id: String) -> String:
	if id == BEAR:
		return Carpenter.NAME
	for v in VISITORS:
		if v["id"] == id:
			return String(v["name"])
	return ""


static func fact_text(i: int) -> String:
	return String(FACTS[clampi(i, 0, FACTS.size() - 1)])


## ---------- 看廣告委託金幣 ×2（2026-11-26）----------

## 領完委託後還能看廣告再拿一次金幣嗎
static func can_ad_double(store, date: String) -> bool:
	return bool(state(store, date)["claimed"]) and not load("res://scripts/core/ad_rules.gd").bonus_used(store, date, "visitor")


## 看完廣告：再給一次委託金幣。回傳多拿的金幣（不能領回傳 0）
static func ad_double(store, date: String) -> int:
	if not can_ad_double(store, date):
		return 0
	load("res://scripts/core/ad_rules.gd").use_bonus(store, date, "visitor")
	var g := reward_gold(today(store, date))
	store.add_gold(g)
	return g
