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
	var r: Dictionary = await client.request(HTTPClient.METHOD_POST, "/rest/v1/level_times",
		{"level_key": level_key, "ms": ms, "name": client.my_name()}, true,
		["Prefer: resolution=ignore-duplicates,return=minimal"])
	if r["ok"] or int(r["code"]) == 409 or rejected(r):  # 409 = 已經有這關的成績（只算第一次）
		uploaded[level_key] = true
		var f := FileAccess.open(uploaded_path, FileAccess.WRITE)
		if f:
			f.store_string(JSON.stringify(uploaded))


func load_level_times(level_key: String) -> Dictionary:
	var local := super.load_level_times(level_key)
	local["offline"] = true
	if not await client.ensure_session():
		return local
	var r: Dictionary = await client.request(HTTPClient.METHOD_POST, "/rest/v1/rpc/level_board", {"p_key": level_key, "p_limit": 50})
	if not r["ok"]:
		return local
	return parse_board(r["data"])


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
				"ms": int(e.get("ms", 0)), "me": bool(e.get("me", false))})
	if d.get("me") is Dictionary:
		out["me"] = {"rank": int(d["me"].get("rank", 0)), "ms": int(d["me"].get("ms", 0))}
	out["total"] = int(d.get("total", out["entries"].size()))
	return out
