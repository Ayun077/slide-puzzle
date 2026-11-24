extends RefCounted
## 雲端存檔（純邏輯，2026-11-25：開發者要求「到時要能綁定 Google 帳號」）。
## 綁定 Google 帳號後，存檔整份打包上傳到 Google Play 遊戲服務的「已存遊戲」（Saved Games）；
## 換手機、重灌時登入同一個帳號就能讀回來。這裡只負責打包、拆包、比較進度，上傳下載在 account_service 的實作。
## 格式：{"v": 1, "saved_at": Unix 秒, "summary": {...}, "save": "<SaveStore.to_json()>"}

const VERSION := 1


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


## 把雲端的存檔讀進 store（失敗不動原本的資料）
static func restore(store, text: String) -> bool:
	var u := unpack(text)
	if not u["ok"]:
		return false
	var backup: String = store.to_json()
	if store.from_json(String(u["save"])):
		return true
	store.from_json(backup)
	return false
