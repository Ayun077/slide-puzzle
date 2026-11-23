extends RefCounted
## 森林訪客與委託（純邏輯）：每天有一位動物上門，帶來一個小委託。完成後領金幣、通行證經驗和一封信。
## 信收進紅色信箱。訪客、委託內容用日期當種子決定（同一天大家一樣、可重現）。
## 存檔 data["visitors"] = {date, progress, done, claimed, letters: [{v, k, date}], unread}

const APictures = preload("res://scripts/proto_a/a_pictures.gd")

const VISITORS := [
	{"id": "fox", "name": "狐狸小橘"},
	{"id": "squirrel", "name": "松鼠栗子"},
	{"id": "owl", "name": "貓頭鷹老師"},
	{"id": "rabbit", "name": "兔子棉花"},
	{"id": "hedgehog", "name": "刺蝟毬毬"},
]

## 委託種類：series = 拆一張某系列的圖；three_star = 3 星過關；no_items = 不用道具過關；
## levels = 過 3 關；push = 過一關推動模式；daily = 完成每日挑戰
const TASKS := ["series", "three_star", "no_items", "levels", "push", "daily"]
const NEED := {"levels": 3}
const REWARD_GOLD := 150

## 每位訪客三封信，依收到的順序輪流
const LETTERS := {
	"fox": [
		"謝謝你！我把那張畫掛在洞口，路過的鹿都停下來看。下次我帶森林裡最甜的莓果來。",
		"昨晚我在你的營火邊睡著了，好溫暖。尾巴好像沾到一點煙味，不過我很喜歡。",
		"我在河邊撿到一顆圓圓的石頭，像你拆出來的方塊。送你，放在窗台上吧！",
	],
	"squirrel": [
		"橡實藏好了！可是我忘記藏在哪裡……沒關係，春天會長出小樹。謝謝你幫忙！",
		"你的小屋屋頂很適合曬松果，我可以借用一下下嗎？我會付金幣當租金的。",
		"我數了數，冬天要存 300 顆橡實。現在 287 顆，差一點點！一起加油喔。",
	],
	"owl": [
		"夜裡我看見你的窗戶還亮著，在拆很難的那張圖吧？記得早點睡，明天還有新的委託。",
		"我在書上讀到，很久以前的人也用小方塊拼成圖。你做的事，其實很古老也很美。",
		"星星今晚特別多。我替你數了：三顆最亮的，就像你拿到的三顆星。",
	],
	"rabbit": [
		"跳跳跳！你拆圖的速度好快，我的耳朵都跟不上。謝謝你，胡蘿蔔放在門口囉。",
		"下雨天我躲在你的屋簷下，聽雨滴打在木頭上，像在彈琴。",
		"我學會用三片葉子編花圈了，就像三個同色會消掉一樣！送你一個。",
	],
	"hedgehog": [
		"我慢慢走過來，路上滾成球好幾次，總算到了！委託完成，真是太感謝你。",
		"秋天的落葉好軟，我在你的院子裡睡了一個午覺，希望你不介意。",
		"我的刺不會扎人喔，只是看起來凶。就像難的關卡，靜下心來就拆得開。",
	],
}


static func _rng(date: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash(date + "|visitor")
	return r


## 目前玩得到的系列：已解鎖的主線關卡（過關數 + 1）對應的圖
static func open_series(store) -> Array:
	var reach := 1
	for lv in store.data["cleared"]["a"]:
		reach = maxi(reach, int(lv) + 1)
	var out := []
	for i in mini(reach, APictures.PICTURES.size()):
		var s := String(APictures.PICTURES[i]["series"])
		if not s in out:
			out.append(s)
	return out


## 今天的訪客與委託：{visitor, task, arg, need}
static func today(store, date: String) -> Dictionary:
	var r := _rng(date)
	var v: Dictionary = VISITORS[r.randi_range(0, VISITORS.size() - 1)]
	var task: String = TASKS[r.randi_range(0, TASKS.size() - 1)]
	var arg := ""
	if task == "series":
		var ser := open_series(store)
		arg = String(ser[r.randi_range(0, ser.size() - 1)])
	if task == "push" and store.data["cleared"]["a"].size() < 3:
		task = "levels"  # 新玩家還沒什麼關可選，改成一般委託
	return {"visitor": v["id"], "name": v["name"], "task": task, "arg": arg, "need": int(NEED.get(task, 1))}


static func state(store, date: String) -> Dictionary:
	var st: Dictionary = store.data["visitors"]
	if String(st.get("date", "")) != date:
		st["date"] = date
		st["progress"] = 0
		st["done"] = false
		st["claimed"] = false
	return st


## 回報一次過關。ev = {proto: "a"/"p"/"daily"/"night", stars, items_used, series}
## 回傳 true = 這次剛好完成委託
static func report(store, date: String, ev: Dictionary) -> bool:
	var st := state(store, date)
	if bool(st["done"]):
		return false
	var t := today(store, date)
	var hit := false
	var proto := String(ev.get("proto", "a"))
	match String(t["task"]):
		"series":
			hit = String(ev.get("series", "")) == String(t["arg"])
		"three_star":
			hit = proto in ["a", "p"] and int(ev.get("stars", 0)) >= 3
		"no_items":
			hit = int(ev.get("items_used", 0)) == 0
		"levels":
			hit = proto in ["a", "p", "night"]
		"push":
			hit = proto == "p"
		"daily":
			hit = proto == "daily"
	if not hit:
		return false
	st["progress"] = int(st["progress"]) + 1
	if int(st["progress"]) >= int(t["need"]):
		st["done"] = true
		return true
	return false


## 領取：金幣＋一封信（未讀 +1）。回傳 {gold, letter}；不能領回傳 {}
static func claim(store, date: String) -> Dictionary:
	var st := state(store, date)
	if not bool(st["done"]) or bool(st["claimed"]):
		return {}
	st["claimed"] = true
	var v := String(today(store, date)["visitor"])
	var k := 0
	for l in st["letters"]:
		if String(l["v"]) == v:
			k += 1
	var letter := {"v": v, "k": k % 3, "date": date}
	st["letters"].append(letter)
	st["unread"] = int(st["unread"]) + 1
	store.add_gold(REWARD_GOLD)
	return {"gold": REWARD_GOLD, "letter": letter}


static func letter_text(letter: Dictionary) -> String:
	return String(LETTERS[String(letter["v"])][int(letter["k"])])


static func visitor_name(id: String) -> String:
	for v in VISITORS:
		if v["id"] == id:
			return String(v["name"])
	return ""
