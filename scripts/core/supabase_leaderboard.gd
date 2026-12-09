extends "res://scripts/core/mock_leaderboard.gd"
## Supabase 版排行榜（2026-11-27）：關卡最快完美通關走 Supabase（資料表見 docs/supabase/schema.sql）；
## 每日挑戰、總分等其他排行榜照舊用本機模擬（精簡版畫面不顯示那些）。
## 連不上時：成績先存在本機，下次啟動（sync_pending）再補上傳；讀取失敗就退回只顯示自己的紀錄（offline = true）。

const SupabaseClient = preload("res://scripts/core/supabase_client.gd")

var client: SupabaseClient
var uploaded_path := "user://supabase_uploaded.json"
var uploaded := {}  # 已經上傳成功的 "a:12" → true


func _init(base_url: String, api_key: String, host: Node) -> void:
	super("user://supabase_local.json")
	client = SupabaseClient.new(base_url, api_key, host)
	if FileAccess.file_exists(uploaded_path):
		var d = JSON.parse_string(FileAccess.get_file_as_string(uploaded_path))
		if d is Dictionary:
			uploaded = d


func submit_level_time(level_key: String, ms: int) -> void:
	super.submit_level_time(level_key, ms)  # 本機也留一份（離線時顯示）
	_upload(level_key, ms)


## 把存檔裡還沒上傳的第一次完美耗時補上傳（times = SaveStore.data["perfect_ms"]）
func sync_pending(times: Dictionary) -> void:
	for k in times:
		if not uploaded.has(String(k)) and int(times[k]) > 0:
			await _upload(String(k), int(times[k]))


func _upload(level_key: String, ms: int) -> void:
	if uploaded.has(level_key) or ms < 3000:  # 3 秒以下伺服器也不收
		return
	if not await client.ensure_session():
		return
	var r: Dictionary = await _insert(level_key, ms)
	if int(r["code"]) == 401:  # 權杖被打回：換新再傳一次
		client.drop_access_token()
		if not await client.ensure_session():
			return
		r = await _insert(level_key, ms)
	if r["ok"] or int(r["code"]) == 409 or rejected(r):  # 409 = 已經有這關的成績（只算第一次）
		uploaded[level_key] = true
		var f := FileAccess.open(uploaded_path, FileAccess.WRITE)
		if f:
			f.store_string(JSON.stringify(uploaded))


func _insert(level_key: String, ms: int) -> Dictionary:
	return await client.request(HTTPClient.METHOD_POST, "/rest/v1/level_times",
		{"level_key": level_key, "ms": ms, "name": client.my_name()}, true,
		["Prefer: resolution=ignore-duplicates,return=minimal"])


## 改名（伺服器 set_name，見 docs/supabase/player_names.sql）：回傳 {ok, reason, name}
## reason：empty / long / chars / banned / wait = 伺服器不收；offline = 連不上
func set_name(name: String) -> Dictionary:
	if not await client.ensure_session():
		return {"ok": false, "reason": "offline", "name": name}
	var r: Dictionary = await client.request(HTTPClient.METHOD_POST, "/rest/v1/rpc/set_name", {"p_name": name})
	if int(r["code"]) == 401:
		client.drop_access_token()
		if not await client.ensure_session():
			return {"ok": false, "reason": "offline", "name": name}
		r = await client.request(HTTPClient.METHOD_POST, "/rest/v1/rpc/set_name", {"p_name": name})
	return parse_set_name(r, name)


## 刪除線上紀錄（伺服器 bf_delete_account，見 docs/supabase/delete.sql）：回傳 {ok, reason}
## reason：offline = 連不上；server = 伺服器還沒裝刪除函式或拒絕。成功後忘掉訪客身分。
## 已上傳清單 uploaded 刻意保留：之後重新開啟上傳時，不會把舊成績用新身分再傳一次。
func delete_account() -> Dictionary:
	if not client.has_account():
		client.forget_session()
		return {"ok": true, "reason": ""}  # 從沒連線過：伺服器上本來就沒有資料
	if not await client.ensure_session():
		return {"ok": false, "reason": "offline"}
	var r: Dictionary = await client.request(HTTPClient.METHOD_POST, "/rest/v1/rpc/bf_delete_account", {})
	if int(r["code"]) == 401:
		client.drop_access_token()
		if not await client.ensure_session():
			return {"ok": false, "reason": "offline"}
		r = await client.request(HTTPClient.METHOD_POST, "/rest/v1/rpc/bf_delete_account", {})
	var res := parse_delete(r)
	if res["ok"]:
		client.forget_session()
	return res


## bf_delete_account 的回應 → {ok, reason}
static func parse_delete(r: Dictionary) -> Dictionary:
	var d = r.get("data")
	if r.get("ok", false) and d is Dictionary and d.get("ok") == true:
		return {"ok": true, "reason": ""}
	if int(r.get("code", 0)) == 0:
		return {"ok": false, "reason": "offline"}
	return {"ok": false, "reason": "server"}


## set_name 的回應 → {ok, reason, name}
static func parse_set_name(r: Dictionary, name: String) -> Dictionary:
	var d = r.get("data")
	if not r.get("ok", false) or not d is Dictionary:
		return {"ok": false, "reason": "offline", "name": name}
	return {"ok": d.get("ok") == true, "reason": String(d.get("reason", "")), "name": String(d.get("name", name))}


func load_level_times(level_key: String) -> Dictionary:
	var local := super.load_level_times(level_key)
	local["offline"] = true
	var body := {"p_key": level_key, "p_limit": 50}
	var path := "/rest/v1/rpc/level_board"
	var r := {"ok": false, "code": 0, "data": null}
	# 2026-11-28 開發者手機上「連不上排行榜」：登入的路一步不通就換下一條，至少讓排行看得到
	# 1) 用訪客身分讀（才知道哪一筆是自己）；2) 權杖被打回 401 → 換新權杖再讀一次；3) 還是不行 → 不登入直接讀（看得到排行，只是標不出自己）
	if await client.ensure_session():
		r = await client.request(HTTPClient.METHOD_POST, path, body)
		if not r["ok"] and int(r["code"]) == 401:
			client.drop_access_token()
			if await client.ensure_session():
				r = await client.request(HTTPClient.METHOD_POST, path, body)
	if not r["ok"]:
		var signed_r := r
		r = await client.request(HTTPClient.METHOD_POST, path, body, false)
		if r["ok"]:
			var out := parse_board(r["data"])
			out["signed_in"] = false  # 畫面會用本機紀錄補一行「你」
			return out
		local["error"] = error_code(signed_r, r)
		return local
	return parse_board(r["data"])


## 錯誤代碼（顯示在「連不上」後面，方便回報）：「登入讀取/直接讀取」各一段，
## 數字是伺服器回的 HTTP 狀態碼（0 = 網路連不上）；Godot 這端出錯時後面加「.結果碼」（HTTPRequest.Result）
static func error_code(signed: Dictionary, anon: Dictionary) -> String:
	return _code_str(signed) + "/" + _code_str(anon)


static func _code_str(r: Dictionary) -> String:
	var res := int(r.get("result", 0))
	return str(int(r.get("code", 0))) + ("" if res == 0 else ".%d" % res)


## 伺服器規則不收（42501：不存在的關卡、或比 level_limits 的下限還快，見 docs/supabase/level_limits.sql）
## → 再傳也不會過，當作處理完，免得每次啟動都重傳
static func rejected(r: Dictionary) -> bool:
	return int(r.get("code", 0)) in [401, 403] and r.get("data") is Dictionary and String(r["data"].get("code", "")) == "42501"


## level_board 的回應 → {signed_in, entries: [{rank, name, ms, me}], me: {rank, ms}, total}（name 已換成目前語言）
static func parse_board(d) -> Dictionary:
	var out := {"signed_in": true, "entries": [], "me": {}, "total": 0}
	if not d is Dictionary:
		out["offline"] = true
		return out
	var raw: Array = d["entries"] if d.get("entries") is Array else []
	for e in raw:
		if e is Dictionary:
			out["entries"].append({"rank": int(e.get("rank", 0)), "name": SupabaseClient.display_name(String(e.get("name", ""))),
				"ms": int(e.get("ms", 0)), "me": e.get("me") == true})  # 沒登入讀時 me 是 null
	if d.get("me") is Dictionary:
		out["me"] = {"rank": int(d["me"].get("rank", 0)), "ms": int(d["me"].get("ms", 0))}
	out["total"] = int(d.get("total", out["entries"].size()))
	return out
