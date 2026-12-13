extends RefCounted
## Supabase 最小用戶端（2026-11-27）：訪客登入、自動換新存取權杖、發 HTTP 請求。
## HTTPRequest 是 Node，所以要給一個 host 節點（排行榜自動載入）掛請求；網頁版、手機版都能用。
## 純資料的部分（暱稱、權杖到期判斷）寫成 static，測試不用連網路。

const ADJ := ["快樂的", "安靜的", "勇敢的", "愛睡的", "閃亮的", "迷糊的", "認真的", "慢吞吞的", "好奇的", "害羞的"]
const NOUN := ["小貓", "雲朵", "企鵝", "蘑菇", "火箭", "海豚", "燈塔", "草莓", "兔子", "松果", "小雞", "熱氣球"]

const PlayerName = preload("res://scripts/core/player_name.gd")

signal session_done(ok: bool)

var url := ""
var key := ""
var host: Node
var session_path := "user://supabase_session.json"
var session := {}  # access_token, refresh_token, expires_at（unix 秒）, user_id, google（綁過 Google）, email
var link_lost := false  # 綁過 Google 的登入被伺服器拒絕（帳號刪了、權杖撤銷）：已經換成新的訪客，要請玩家重新綁定
var _signing := false


func _init(base_url: String, api_key: String, host_node: Node, path: String = "") -> void:
	url = base_url.trim_suffix("/")
	key = api_key
	host = host_node
	if path != "":
		session_path = path
	if FileAccess.file_exists(session_path):
		var d = JSON.parse_string(FileAccess.get_file_as_string(session_path))
		if d is Dictionary:
			session = d


## 發一個請求：回傳 {ok, code, data}（data 是解析後的 JSON，沒有內容時為 null）
func request(method: int, path: String, body = null, auth: bool = true, extra: Array = []) -> Dictionary:
	if host == null or not is_instance_valid(host):
		return {"ok": false, "code": 0, "data": null}
	var http := HTTPRequest.new()
	http.timeout = 15.0  # 手機網路可能比較慢
	# 2026-11-28 手機網頁版「連不上（200/200）」：網頁上瀏覽器已經自動解壓縮，但回應標頭仍寫 gzip，
	# Godot 預設 accept_gzip 會再解壓一次而失敗（RESULT_BODY_DECOMPRESS_FAILED）。關掉交給瀏覽器／不壓縮。
	http.accept_gzip = false
	host.add_child(http)
	var headers := PackedStringArray(["apikey: " + key, "Content-Type: application/json"])
	if auth and session.has("access_token"):
		headers.append("Authorization: Bearer " + String(session["access_token"]))
	for h in extra:
		headers.append(String(h))
	var err := http.request(url + path, headers, method, "" if body == null else JSON.stringify(body))
	if err != OK:
		http.queue_free()
		return {"ok": false, "code": 0, "data": null}
	var res: Array = await http.request_completed
	http.queue_free()
	var code: int = res[1]
	var text := (res[3] as PackedByteArray).get_string_from_utf8()
	var data = JSON.parse_string(text) if text != "" else null
	return {"ok": int(res[0]) == HTTPRequest.RESULT_SUCCESS and code >= 200 and code < 300, "code": code, "result": int(res[0]), "data": data}


## 確保有可用的登入（同時有好幾個請求在等時，只登入一次）
func ensure_session() -> bool:
	if session_valid(session, Time.get_unix_time_from_system()):
		return true
	if _signing:
		return await session_done
	_signing = true
	var ok := false
	var renew := true  # 要不要拿新的訪客身分
	if has_account():
		var r := await request(HTTPClient.METHOD_POST, "/auth/v1/token?grant_type=refresh_token", {"refresh_token": session["refresh_token"]}, false)
		ok = r["ok"] and _store(r["data"])
		# 只有伺服器明確拒絕才換新身分；斷線、太久沒回應、伺服器忙都保留原本的，不然會失去綁好的 Google 帳號（2026-12-13）
		renew = not ok and refresh_refused(int(r["code"]))
		if renew:
			link_lost = link_lost or linked()
			session = {}
	if renew:
		var r2 := await request(HTTPClient.METHOD_POST, "/auth/v1/signup", {}, false)  # 訪客登入（後台要開 Allow anonymous sign-ins）
		ok = r2["ok"] and _store(r2["data"])
	_signing = false
	session_done.emit(ok)
	return ok


func _store(d) -> bool:
	var s := parse_session(d, Time.get_unix_time_from_system())
	if s.is_empty():
		return false
	if String(s["user_id"]) == "":  # 換新權杖的回應沒帶使用者時沿用
		for k in ["user_id", "google", "email"]:
			s[k] = session.get(k, s[k])
	session = s
	var f := FileAccess.open(session_path, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(session))
	return true


## 伺服器說存取權杖不能用（401，例如手機時鐘不準、權杖被撤銷）：丟掉存取權杖，
## 留著換新用的 refresh_token（同一個訪客身分）；換新也失敗時 ensure_session 會重新拿訪客身分
func drop_access_token() -> void:
	session = session.duplicate()
	session.erase("access_token")


## 忘掉這個訪客身分（伺服器上的帳號已刪除）：清掉記憶體與存檔裡的權杖，下次連線會是全新的訪客
func forget_session() -> void:
	session = {}
	if FileAccess.file_exists(session_path):
		DirAccess.remove_absolute(session_path)


## 有沒有登入過（有換新權杖）：沒有就代表伺服器上沒有這個人的任何資料
func has_account() -> bool:
	return String(session.get("refresh_token", "")) != ""


## 這個身分有沒有綁 Google
func linked() -> bool:
	return has_account() and bool(session.get("google", false))


func email() -> String:
	return String(session.get("email", ""))


## 用 Google 登入完拿到的一次性代碼換成登入權杖（PKCE）。回傳 {ok, code}；失敗時原本的身分不變
func exchange_code(auth_code: String, verifier: String) -> Dictionary:
	while _signing:  # 正在換新舊權杖：等它做完，免得舊身分的回應晚到蓋掉新的
		await session_done
	_signing = true
	var r := await request(HTTPClient.METHOD_POST, "/auth/v1/token?grant_type=pkce", {"auth_code": auth_code, "code_verifier": verifier}, false)
	var ok: bool = r["ok"] and _store(r["data"])
	if ok:
		link_lost = false
	_signing = false
	session_done.emit(ok)
	return {"ok": ok, "code": int(r["code"])}


## 用登入身分發請求；權杖被打回（401）就換新再試一次
func signed_request(method: int, path: String, body = null) -> Dictionary:
	var off := {"ok": false, "code": 0, "data": null}
	if not await ensure_session():
		return off
	var r := await request(method, path, body)
	if int(r["code"]) == 401:
		drop_access_token()
		if not await ensure_session():
			return off
		r = await request(method, path, body)
	return r


func user_id() -> String:
	return String(session.get("user_id", ""))


## 自己的暱稱代號（同一個訪客身分永遠一樣）
func my_name() -> String:
	return name_code(user_id())


# ---------- 純資料（測試用得到） ----------

## 登入回應 → 要存的 session；格式不對回傳 {}
static func parse_session(d, now: float) -> Dictionary:
	if not d is Dictionary or String(d.get("access_token", "")) == "":
		return {}
	var uid := ""
	var google := false
	var mail := ""
	if d.get("user") is Dictionary:
		var u: Dictionary = d["user"]
		uid = String(u.get("id", ""))
		var meta = u.get("app_metadata")
		google = meta is Dictionary and meta.get("providers") is Array and "google" in meta["providers"]
		for i in (u["identities"] if u.get("identities") is Array else []):
			google = google or (i is Dictionary and String(i.get("provider", "")) == "google")
		mail = String(u["email"]) if u.get("email") is String else ""
	return {"google": google, "email": mail, "access_token": String(d["access_token"]), "refresh_token": String(d.get("refresh_token", "")),
		"expires_at": now + float(d.get("expires_in", 3600)), "user_id": uid}


## 換新權杖被伺服器明確拒絕（帳號刪了、權杖撤銷）；0 = 斷線、429 = 太頻繁、5xx = 伺服器忙，都不算
static func refresh_refused(code: int) -> bool:
	return code in [400, 401, 403, 404, 422]


## 權杖還能用嗎（提早 60 秒換新）
static func session_valid(s: Dictionary, now: float) -> bool:
	return String(s.get("access_token", "")) != "" and float(s.get("expires_at", 0.0)) > now + 60.0


## 由訪客 user_id 產生暱稱代號 "n:形容詞:名詞:數字"（帶種子的亂數，同一個 id 永遠一樣）
static func name_code(uid: String) -> String:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(uid)
	return "n:%d:%d:%d" % [rng.randi_range(0, ADJ.size() - 1), rng.randi_range(0, NOUN.size() - 1), rng.randi_range(1, 99)]


## 暱稱代號 → 依目前語言顯示的名字；看不懂的代號顯示「玩家」
## 2026-11-28 起也可能是玩家自訂的名字（不是 n: 開頭）：符合名字規則就原樣顯示
static func display_name(code: String) -> String:
	if not code.begins_with("n:"):
		if PlayerName.check(code) == "":
			return code
		return String(TranslationServer.translate("玩家"))
	var p := code.split(":")
	if p.size() != 4 or p[0] != "n" or not p[1].is_valid_int() or not p[2].is_valid_int():
		return String(TranslationServer.translate("玩家"))
	var a := int(p[1])
	var n := int(p[2])
	if a < 0 or a >= ADJ.size() or n < 0 or n >= NOUN.size():
		return String(TranslationServer.translate("玩家"))
	var loc := TranslationServer.get_locale()
	var spaced := not (loc.begins_with("zh") or loc.begins_with("ja"))
	return String(TranslationServer.translate(ADJ[a])) + (" " if spaced else "") + String(TranslationServer.translate(NOUN[n])) + " " + p[3]
