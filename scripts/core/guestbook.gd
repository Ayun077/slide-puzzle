extends RefCounted
## 2026-11-25：留言板跟著拜訪朋友一起先拿掉（留言只能在朋友的小屋寫），這裡保留給之後的伺服器版，目前沒有畫面使用。
## 小屋訪客留言板（純邏輯，2026-11-23）
## 遊戲沒有伺服器，所以用「留言碼」：參觀朋友的小屋時留言 → 產生留言碼 → 傳給朋友 → 朋友在信箱貼上，就會出現在他的留言板，
## 留言的人也會變成他的朋友（之後會到主頁門口走動）。
## 格式 NOTE1-<base64(JSON)>-<4 碼檢查碼>

const PREFIX := "NOTE1-"
const MAX_KEEP := 30
const STICKERS := ["heart", "star", "flower", "leaf", "paw", "cup"]
const MESSAGES := [
	"你的小屋好可愛！",
	"我也想要這個主題！",
	"寵物好療癒～",
	"下次一起去釣魚吧！",
	"布置得好用心！",
	"我來拜訪囉，祝你天天開心！",
]


static func _check(body: String) -> String:
	return ("note|" + body).sha256_text().substr(0, 4).to_upper()


static func encode(name: String, sticker: int, message: int, look: Dictionary, date: String) -> String:
	var d := {"n": name.strip_edges().left(10), "s": clampi(sticker, 0, STICKERS.size() - 1), "m": clampi(message, 0, MESSAGES.size() - 1), "lk": look, "d": date}
	var body := Marshalls.utf8_to_base64(JSON.stringify(d))
	return PREFIX + body + "-" + _check(body)


## 解碼失敗回傳 {}
static func decode(code: String) -> Dictionary:
	var c := code.strip_edges().replace("\n", "").replace(" ", "")
	if not c.begins_with(PREFIX):
		return {}
	c = c.substr(PREFIX.length())
	var dash := c.rfind("-")
	if dash < 0:
		return {}
	var body := c.substr(0, dash)
	if _check(body) != c.substr(dash + 1).to_upper():
		return {}
	var d = JSON.parse_string(Marshalls.base64_to_utf8(body))
	if not d is Dictionary:
		return {}
	var look := {}
	var lk = d.get("lk", {})
	if lk is Dictionary:
		for k in ["hat", "shirt", "pants", "hair", "skin", "scarf"]:
			var v := String(lk.get(k, ""))
			if v.begins_with("#") and v.length() == 7 and v.substr(1).is_valid_hex_number():
				look[k] = v
		load("res://scripts/core/products.gd").sanitize_wear(lk, look)  # 時裝：只收認得的畫法
		if String(lk.get("body", "")) == "girl":
			look["body"] = "girl"
	var date := String(d.get("d", ""))
	if date.length() != 10:
		date = ""
	return {"name": String(d.get("n", "")).left(10), "sticker": clampi(int(d.get("s", 0)), 0, STICKERS.size() - 1),
		"message": clampi(int(d.get("m", 0)), 0, MESSAGES.size() - 1), "look": look, "date": date, "code": body.sha256_text().substr(0, 12)}


## 貼上留言碼：加進留言板（同一則不重複加），回傳是不是新的
static func add(store, entry: Dictionary) -> bool:
	var list: Array = store.data["guestbook"]
	for e in list:
		if String(e.get("code", "")) == String(entry["code"]):
			return false
	list.append(entry)
	while list.size() > MAX_KEEP:
		list.remove_at(0)
	return true
