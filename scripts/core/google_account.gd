extends "res://scripts/core/account_service.gd"
## 綁定 Google 帳號（2026-12-13，Android 版）。伺服器端見 docs/supabase/cloud_save.sql，後台設定見 docs/supabase/README.md。
##
## 流程：系統瀏覽器開 Google 登入頁 → 登入完由 CALLBACK 網址回到遊戲 → 用網址裡的一次性代碼換登入權杖。
## - 遊戲原本就有一個訪客身分（排行成績記在它底下），所以先「接上」Google，身分不變、成績不會斷。
## - 這個 Google 已經綁在別的身分（換手機、重灌）→ 伺服器回 identity_already_exists → 改用 Google 登入，換回原本的身分。
## - 用 PKCE：代碼要配上只存在這支手機的 verifier 才能用，別的 App 攔到網址也登不進來。

const SupabaseClient = preload("res://scripts/core/supabase_client.gd")
const CALLBACK := "com.blockforest.game://auth-callback"  # addons/google_login_link 匯出時也讀這個值
const FLOW_PATH := "user://google_flow.json"

var client: SupabaseClient
var flow_path := FLOW_PATH


func _init(shared_client: SupabaseClient, path: String = FLOW_PATH) -> void:
	client = shared_client
	flow_path = path


func is_available() -> bool:
	return true


func is_signed_in() -> bool:
	return client.linked()


func account_id() -> String:
	return client.user_id()


func player_name() -> String:
	return client.email()


func sign_in() -> String:
	if not await client.ensure_session():
		return "offline"
	var verifier := make_verifier()
	var r: Dictionary = await client.signed_request(HTTPClient.METHOD_GET, link_path(verifier))
	var url := String(r["data"].get("url", "")) if r["data"] is Dictionary else ""
	if not r["ok"] or not url.begins_with("https://"):
		return "offline" if int(r["code"]) == 0 else "server"
	_save_flow({"verifier": verifier})
	return _open(url)


func _sign_in_existing() -> String:
	var verifier := make_verifier()
	_save_flow({"verifier": verifier})
	return _open(client.url + login_path(verifier))


func _open(url: String) -> String:
	return "browser" if OS.shell_open(url) == OK else "server"


func finish_sign_in() -> String:
	var flow := _load_flow()
	if flow.is_empty():
		return ""
	var cb := parse_callback(_launch_url())
	if cb.is_empty():
		return ""
	# 先清掉再處理：同一個網址只處理一次（App 從背景回來時還會讀到同一個）
	_save_flow({})
	if String(cb["code"]) != "":
		var r: Dictionary = await client.exchange_code(String(cb["code"]), String(flow["verifier"]))
		if r["ok"]:
			return "done" if client.linked() else "server"
		return "offline" if int(r["code"]) == 0 else "server"
	match String(cb["error"]):
		"identity_already_exists":
			return _sign_in_existing()
		"access_denied":
			return "cancel"
	return "server"


func sign_out() -> void:
	client.forget_session()


func save_cloud(text: String, base_rev: int) -> Dictionary:
	var r: Dictionary = await client.signed_request(HTTPClient.METHOD_POST, "/rest/v1/rpc/bf_save_put", {"p_data": text, "p_base_rev": base_rev})
	var d: Dictionary = r["data"] if r["ok"] and r["data"] is Dictionary else {}
	return {"ok": d.get("ok") == true, "conflict": d.get("conflict") == true, "rev": int(d.get("rev", 0))}


func load_cloud() -> Dictionary:
	var r: Dictionary = await client.signed_request(HTTPClient.METHOD_POST, "/rest/v1/rpc/bf_save_get", {})
	var d: Dictionary = r["data"] if r["ok"] and r["data"] is Dictionary else {}
	return {"ok": d.has("found"), "found": d.get("found") == true, "rev": int(d.get("rev", 0)), "text": String(d.get("data", ""))}


# ---------- 網址（測試用得到） ----------

## 隨機驗證碼（43～128 個網址安全字元）
static func make_verifier() -> String:
	return Crypto.new().generate_random_bytes(48).hex_encode()


static func challenge(verifier: String) -> String:
	return Marshalls.raw_to_base64(verifier.sha256_buffer()).replace("+", "-").replace("/", "_").trim_suffix("=")


static func _query(verifier: String) -> String:
	return "?provider=google&redirect_to=%s&code_challenge=%s&code_challenge_method=s256" % [CALLBACK.uri_encode(), challenge(verifier)]


## 把 Google 接到目前的訪客身分：伺服器回登入頁網址
static func link_path(verifier: String) -> String:
	return "/auth/v1/user/identities/authorize" + _query(verifier) + "&skip_http_redirect=true"


## 用 Google 登入已經綁過的身分
static func login_path(verifier: String) -> String:
	return "/auth/v1/authorize" + _query(verifier)


## 導回來的網址 → {code, error}；不是我們的網址、或裡面什麼都沒有回傳 {}
## 錯誤可能在 ? 後面，也可能在 # 後面
static func parse_callback(url: String) -> Dictionary:
	if not url.begins_with(CALLBACK):
		return {}
	var q := {}
	for pair in url.substr(CALLBACK.length()).replace("#", "&").replace("?", "&").split("&", false):
		var kv := pair.split("=", true, 1)
		if kv.size() == 2:
			q[kv[0]] = kv[1].uri_decode()
	if String(q.get("code", "")) != "":
		return {"code": String(q["code"]), "error": ""}
	if not q.has("error") and not q.has("error_code"):
		return {}
	var code := String(q.get("error_code", ""))
	# 玩家在 Google 頁面按取消：error = access_denied。已經綁過也可能帶同一個 error，要先看 error_code
	return {"code": "", "error": code if code == "identity_already_exists" else String(q.get("error", code))}


# ---------- 手機這一端 ----------

## 把遊戲叫起來的網址（Android 的 Intent）；一般開遊戲時是空的
func _launch_url() -> String:
	if not Engine.has_singleton("AndroidRuntime"):
		return ""
	var activity = Engine.get_singleton("AndroidRuntime").getActivity()
	var intent = activity.getIntent() if activity else null
	var data = intent.getDataString() if intent else null
	return data if data is String else ""


## 驗證碼要存檔：玩家在瀏覽器登入時，系統可能把遊戲關掉
func _save_flow(d: Dictionary) -> void:
	if d.is_empty():
		if FileAccess.file_exists(flow_path):
			DirAccess.remove_absolute(flow_path)
		return
	var f := FileAccess.open(flow_path, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(d))


func _load_flow() -> Dictionary:
	if not FileAccess.file_exists(flow_path):
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(flow_path))
	return d if d is Dictionary and String(d.get("verifier", "")) != "" else {}
