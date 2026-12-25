extends RefCounted
## 雲端存檔（純邏輯，2026-11-25：開發者要求「到時要能綁定 Google 帳號」）。
## 綁定 Google 帳號後，存檔整份打包上傳到伺服器；換手機、重灌時登入同一個帳號就能讀回來。
## 這裡只負責打包、拆包、判斷兩邊誰新，上傳下載在 account_service 的實作。
## 格式：{"v": 1, "saved_at": Unix 秒, "summary": {...}, "save": "<SaveStore.to_json()>"}

const VERSION := 1
const SaveStore = preload("res://scripts/core/save_store.gd")
## 屬於這支手機的設定：讀回雲端存檔時留著本機的
## 光是打開遊戲、換日就會變的小標記：會備份，但不算玩家的新進度（不然兩支手機輪流玩，每次都會被問要留哪一份）
const MARKS := ["unlocked", "seen_intro", "guide_last", "growth_seen", "stickers", "found", "starter_camp", "ads", "visitors", "harvest", "market", "festival"]
const DEVICE_SETTINGS := ["lang", "sound", "music", "vibration", "sfx_vol", "music_vol", "play_mode", "colorblind"]


## 一份存檔的摘要（讀回前讓玩家比較兩邊：過幾關、總分、金幣、什麼時候存的）
static func summary(store, saved_at: int = 0) -> Dictionary:
	var cleared := 0
	for p in store.data["cleared"]:
		cleared += (store.data["cleared"][p] as Array).size()
	return {"cleared": cleared, "score": int(store.total_score()), "gold": int(store.gold()), "saved_at": saved_at}


## 打包成要上傳的文字
static func pack(store, now: int) -> String:
	return JSON.stringify({"v": VERSION, "saved_at": now, "summary": summary(store, now), "save": store.to_json()})


## 拆包：{ok, summary, save}；格式不對 ok = false
static func unpack(text: String) -> Dictionary:
	var d = JSON.parse_string(text) if text != "" else null
	if not d is Dictionary or not d.has("save") or not d.get("summary") is Dictionary:
		return {"ok": false, "summary": {}, "save": ""}
	var s: Dictionary = d["summary"]
	var sm := {"cleared": int(s.get("cleared", 0)), "score": int(s.get("score", 0)), "gold": int(s.get("gold", 0)), "saved_at": int(d.get("saved_at", 0))}
	return {"ok": true, "summary": sm, "save": String(d["save"])}


## 哪一邊的進度比較多：過的關多的優先，一樣再比總分 → "cloud" / "local" / "same"
static func ahead(local: Dictionary, cloud: Dictionary) -> String:
	for k in ["cleared", "score"]:
		if int(cloud[k]) != int(local[k]):
			return "cloud" if int(cloud[k]) > int(local[k]) else "local"
	return "same"


## 進度的指紋：用來判斷「上次備份之後有沒有變」。設定、暱稱設定到哪個身分這類不算進度。
## 先存讀一輪再算，數字的寫法（1 和 1.0）和舊版欄位才會一致；讀不懂回傳 ""
## marks = false：連 MARKS 也不看，只看玩家真的玩出來的進度
static func fingerprint(save_json: String, marks: bool = true) -> String:
	var s := SaveStore.new()
	if not s.from_json(save_json):
		return ""
	for k in ["settings", "online_off", "nickname_uid"] + ([] if marks else MARKS):
		s.data.erase(k)
	return s.to_json().md5_text()


## 這支手機還沒玩過（剛裝好）：沒過關、也沒有買過東西，換成雲端的不會少什麼
static func is_new(store) -> bool:
	return int(summary(store)["cleared"]) == 0 and (store.data["iap_tokens"] as Array).is_empty()


## 雲端跟這支手機該怎麼對齊：
##   "same" 一樣　"upload" 只有手機有新進度　"adopt" 只有雲端有新進度（直接換成雲端的不會少東西）　"ask" 兩邊都有，要問玩家
## played = 上次對齊之後，這支手機有沒有玩出新進度。st = 上次對齊的紀錄 {rev, hash, sent}：sent 是最後一次送出去的指紋——送到了但回應沒收到（切到背景、斷線）時，
## 雲端那份其實是自己傳的，不該當成別支手機的進度來問
## behind = 這支手機過的關比雲端少：正常玩不會變少，多半是存檔壞掉歸零，不能自動蓋掉雲端（2026-12-25）
static func decide(local_hash: String, played: bool, cloud_hash: String, cloud_rev: int, st: Dictionary, behind: bool = false) -> String:
	if cloud_hash == local_hash:
		return "same"
	if behind:
		return "ask" if played else "adopt"
	if cloud_rev == int(st.get("rev", 0)) or cloud_hash == String(st.get("sent", "")):
		return "upload"
	return "ask" if played else "adopt"


## 把雲端的存檔讀進 store，這支手機的設定留著（失敗不動原本的資料）
static func restore(store, text: String) -> bool:
	var u := unpack(text)
	if not u["ok"]:
		return false
	var backup: String = store.to_json()
	var settings: Dictionary = store.data["settings"].duplicate()
	var online_off := bool(store.data["online_off"])
	if store.from_json(String(u["save"])):
		for k in DEVICE_SETTINGS:
			if settings.has(k):
				store.data["settings"][k] = settings[k]
		store.data["online_off"] = online_off
		return true
	store.from_json(backup)
	return false
