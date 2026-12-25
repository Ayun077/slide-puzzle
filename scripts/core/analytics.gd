extends RefCounted
## 最基本的數據紀錄（2026-11-28 開發者：「加最基本的數據紀錄」）：事件（不含個人資料）送到 Supabase events 表
## （docs/supabase/events.sql）。只記玩家在哪一關過關／失敗／中途離開、每次開遊戲，用來找出大家卡在哪、隔天還回不回來。
## 不記任何個人資料：只有訪客 id（排行榜同一個）、事件種類、關卡、秒數。
## 連不上時先存在 user://events_queue.json，下次再送；最多留 MAX_QUEUE 筆（太舊的丟掉）。

const MAX_QUEUE := 300
const BATCH := 50
const KINDS := ["open", "win", "lose", "quit", "step", "err"]
## 2026-12-25 才加的種類：要分開送。伺服器還沒重跑 events.sql 時只有這兩種被退，不會連累過關紀錄整批被丟掉
const NEW_KINDS := ["step", "err"]
const MSG_MAX := 260

var client  # SupabaseClient
var path := "user://events_queue.json"
var queue: Array = []
var platform := ""
var ver := ""
var _sending := false


func _init(supabase_client, platform_name: String, version: String, queue_path: String = "") -> void:
	client = supabase_client
	platform = platform_name
	ver = version
	if queue_path != "":
		path = queue_path
	if FileAccess.file_exists(path):
		var d = JSON.parse_string(FileAccess.get_file_as_string(path))
		if d is Array:
			# JSON 讀回來的數字都是小數，再送出去會寫成「0.0」，伺服器的整數欄位不收（400）、整批被丟掉（2026-12-09 查到）
			for e in d:
				if e is Dictionary:
					for k in ["level", "value", "extra"]:
						e[k] = int(e.get(k, 0))
					queue.append(e)


## 一筆事件（送出的欄位和 events 表一樣）
static func make(kind: String, mode: String, level: int, value: int, extra: int, platform_name: String, version: String, unix: float) -> Dictionary:
	return {"kind": kind, "mode": mode.left(8), "level": clampi(level, 0, 9999), "value": clampi(value, 0, 86400000),
		"extra": clampi(extra, -1000, 100000), "platform": platform_name.left(16), "ver": version.left(16),
		"client_at": Time.get_datetime_string_from_unix_time(int(unix), false) + "Z"}


## 記一筆並試著送出
func track(kind: String, mode: String = "", level: int = 0, value: int = 0, extra: int = 0) -> void:
	if not kind in KINDS:
		return
	queue.append(make(kind, mode, level, value, extra, platform, ver, Time.get_unix_time_from_system()))
	if queue.size() > MAX_QUEUE:
		queue = queue.slice(queue.size() - MAX_QUEUE)
	_save()
	flush()


## 程式錯誤：訊息和第幾行（怎麼收來的見 error_watch.gd）；mode、level 是當時在玩哪一關
func track_error(msg: String, mode: String = "", level: int = 0) -> void:
	var e := make("err", mode, level, 0, 0, platform, ver, Time.get_unix_time_from_system())
	e["msg"] = msg.left(MSG_MAX)
	queue.append(e)
	_save()
	flush()


## 排在最前面、可以同一批送的有幾筆（同一批的欄位要一樣，伺服器才收）
static func batch_size(q: Array) -> int:
	var group := func(e: Dictionary) -> String: return String(e["kind"]) if e["kind"] in NEW_KINDS else ""
	var n := 1
	while n < mini(BATCH, q.size()) and group.call(q[n]) == group.call(q[0]):
		n += 1
	return n


## 把排隊中的事件分次送出（每次最多 BATCH 筆）；送不出去就留著
func flush() -> void:
	if _sending or queue.is_empty() or client == null:
		return
	_sending = true
	if await client.ensure_session():
		while not queue.is_empty():
			var n := batch_size(queue)
			var r: Dictionary = await client.request(HTTPClient.METHOD_POST, "/rest/v1/events", queue.slice(0, n), true, ["Prefer: return=minimal"])
			var code := int(r.get("code", 0))
			if r.get("ok", false) or (code >= 400 and code < 500 and not code in [401, 404]):
				queue = queue.slice(n)  # 送成功，或伺服器說格式不收（再送也一樣）→ 丟掉；404 = 還沒建表，留著
				_save()
			else:
				if code == 401:
					client.drop_access_token()
				break
	_sending = false


func _save() -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(queue))
