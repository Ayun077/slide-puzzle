extends RefCounted
## 玩家回饋單的資料（2026-12-25）：做一張、先存進 user://feedback_queue.json、再送出；送不出去就留著，下次開遊戲補送。
## 五款遊戲送到同一張表：彈珠台那個 Supabase 專案，prototypes/83-pinball-mint/supabase/feedback.sql 的 submit_feedback。
## 不帶帳號、裝置代碼，只有答案、語言、版本、過了幾關。題目和答案一律存繁中，後台直接看得懂。
## 玩家自己按「寄出」才會送，所以跟「線上排行與匿名統計」的開關無關。

const SupabaseClient = preload("res://scripts/core/supabase_client.gd")

const URL := "https://vfsjnbwqztnwpaaicodh.supabase.co"
const KEY := "sb_publishable_ZjfPUOIeNhLVgtdUpHmekQ_OCldgK5t"  # 公開金鑰：只能寫進去，讀不到別人的
const RPC := "/rest/v1/rpc/submit_feedback"
const PATH := "user://feedback_queue.json"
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
	if not FileAccess.file_exists(path):
		return []
	var d = JSON.parse_string(FileAccess.get_file_as_string(path))
	return (d as Array).filter(func(e) -> bool: return e is Dictionary and e.has("p_id")) if d is Array else []


static func _save(q: Array, path: String) -> void:
	if q.is_empty():
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(path)
		return
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(q.slice(maxi(0, q.size() - MAX_QUEUE))))


static func add(row: Dictionary, path: String = PATH) -> void:
	var q := queue(path)
	q.append(row)
	_save(q, path)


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
