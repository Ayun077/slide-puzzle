extends RefCounted
## 玩家回饋單的資料（2026-12-25）：做一張、先存進 user://feedback_queue.json、再送出；送不出去就留著，下次開遊戲補送。
## 五款遊戲送到同一張表：彈珠台那個 Supabase 專案，prototypes/83-pinball-mint/supabase/feedback.sql 的 submit_feedback。
## 不帶帳號、裝置代碼，只有答案、語言、版本、過了幾關。題目和答案一律存繁中，後台直接看得懂。
## 回信（feedback-reply.sql）：手機記得自己寄出的編號（user://feedback_mail.json），開遊戲時拿編號去領。
## 玩家自己按「寄出」才會送，所以跟「線上排行與匿名統計」的開關無關。

const SupabaseClient = preload("res://scripts/core/supabase_client.gd")

const URL := "https://vfsjnbwqztnwpaaicodh.supabase.co"
const KEY := "sb_publishable_ZjfPUOIeNhLVgtdUpHmekQ_OCldgK5t"  # 公開金鑰：只能寫進去，讀不到別人的
const RPC := "/rest/v1/rpc/submit_feedback"
const RPC_MAIL := "/rest/v1/rpc/feedback_replies"
const PATH := "user://feedback_queue.json"
const MAIL := "user://feedback_mail.json"  # [{id, at, said, reply, seen}]，新的在後
const MAX_MAIL := 20
const MAIL_DAYS := 90
const MAX_QUEUE := 10
const MAX_TEXT := 60

## [存進表格的題目, 木匠怎麼問, 選項]
const ASK := [
	["好玩嗎", "這趟露營，好玩嗎？", ["不太好玩", "還不錯", "很好玩"]],
	["難度", "關卡難不難？", ["太簡單", "剛剛好", "太難"]],
	["先改哪裡", "最想先改哪裡？", ["規則看不懂", "字太多", "關卡都很像", "常常點錯", "不用改"]],
]
const FILL := ["我卡在", "營地裡想要有"]

static var _busy := false


## 一張回饋；answers = {題目: 答案}
static func make(lang: String, ver: String, cleared: int, answers: Dictionary, stuck: String, wish: String) -> Dictionary:
	return {"p_id": uuid(), "p_game": "camp", "p_lang": lang.left(8), "p_ver": ver.left(16), "p_progress": "過了 %d 關" % cleared,
		"p_answers": answers, "p_stuck": stuck.strip_edges().left(MAX_TEXT), "p_wish": wish.strip_edges().left(MAX_TEXT)}


static func uuid() -> String:
	var b := Crypto.new().generate_random_bytes(16)
	b[6] = (b[6] & 15) | 64
	b[8] = (b[8] & 63) | 128
	var h := b.hex_encode()
	return "-".join([h.substr(0, 8), h.substr(8, 4), h.substr(12, 4), h.substr(16, 4), h.substr(20)])


static func queue(path: String = PATH) -> Array:
	return _load(path, "p_id")


static func _load(path: String, key: String) -> Array:
	if not FileAccess.file_exists(path):
		return []
	var d = JSON.parse_string(FileAccess.get_file_as_string(path))
	return (d as Array).filter(func(e) -> bool: return e is Dictionary and e.has(key)) if d is Array else []


static func _save(q: Array, path: String, most: int = MAX_QUEUE) -> void:
	if q.is_empty():
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(path)
		return
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(q.slice(maxi(0, q.size() - most))))


static func add(row: Dictionary, path: String = PATH) -> void:
	var q := queue(path)
	q.append(row)
	_save(q, path)


static func mails(path: String = MAIL) -> Array:
	return _load(path, "id")


## 記住這張的編號，之後才領得到回信
static func remember(row: Dictionary, path: String = MAIL) -> void:
	var q := mails(path)
	q.append({"id": row["p_id"], "at": int(Time.get_unix_time_from_system()), "said": row["p_stuck"] if row["p_stuck"] != "" else row["p_wish"], "reply": "", "seen": false})
	_save(q, path, MAX_MAIL)


## 還沒看過的回信，最舊的先看；沒有就是空的
static func unread(path: String = MAIL) -> Dictionary:
	for m: Dictionary in mails(path):
		if str(m.get("reply", "")) != "" and not bool(m.get("seen", false)):
			return m
	return {}


## 最近一封回信（看過的也算）
static func last_reply(path: String = MAIL) -> Dictionary:
	var q := mails(path).filter(func(m: Dictionary) -> bool: return str(m.get("reply", "")) != "")
	return q[-1] if not q.is_empty() else {}


static func mark_seen(id: String, path: String = MAIL) -> void:
	var q := mails(path)
	for m: Dictionary in q:
		if m["id"] == id:
			m["seen"] = true
	_save(q, path, MAX_MAIL)


## 還要去問的編號：沒收到回信、90 天內寄的
static func waiting(path: String = MAIL) -> Array:
	var since := Time.get_unix_time_from_system() - MAIL_DAYS * 86400.0
	return mails(path).filter(func(m: Dictionary) -> bool: return str(m.get("reply", "")) == "" and float(m.get("at", 0)) > since).map(func(m: Dictionary) -> String: return str(m["id"]))


## 伺服器回的 {編號: 回信} 存進手機
static func take_replies(d, path: String = MAIL) -> void:
	if not d is Dictionary:
		return
	var q := mails(path)
	for m: Dictionary in q:
		if str(m.get("reply", "")) == "" and d.get(m["id"]) is String:
			m["reply"] = d[m["id"]]
	_save(q, path, MAX_MAIL)


## 開遊戲時：補寄上次沒寄出去的，再領回信。問不到就下次再問
static func sync(host: Node) -> void:
	await flush(host)
	var ids := waiting()
	if ids.is_empty():
		return
	var client := SupabaseClient.new(URL, KEY, host, "user://feedback_no_session.json")
	var r: Dictionary = await client.request(HTTPClient.METHOD_POST, RPC_MAIL, {"p_ids": ids}, false)
	if bool(r["ok"]):
		take_replies(r["data"])


static func has(id: String, path: String = PATH) -> bool:
	return queue(path).any(func(e: Dictionary) -> bool: return e["p_id"] == id)


## 伺服器的回應 → 這張要不要從手機拿掉：收到了、或內容不合規定（再送也一樣）才拿掉；其他（斷線、還沒建表、太忙）留著
static func settled(r: Dictionary) -> bool:
	return (bool(r["ok"]) and str(r["data"]) == "ok") or int(r["code"]) == 400


## 依序送出留在手機裡的。host 要活得比畫面久（給 Leaderboard 自動載入）
static func flush(host: Node, path: String = PATH) -> void:
	while _busy:
		await host.get_tree().process_frame
	var rows := queue(path)
	if rows.is_empty():
		return
	_busy = true
	var client := SupabaseClient.new(URL, KEY, host, "user://feedback_no_session.json")  # 不登入，也不碰排行榜的登入
	for row: Dictionary in rows:
		if not settled(await client.request(HTTPClient.METHOD_POST, RPC, row, false)):
			break
		_save(queue(path).filter(func(e: Dictionary) -> bool: return e["p_id"] != row["p_id"]), path)
	_busy = false
