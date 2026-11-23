extends RefCounted
## 兌換碼（純邏輯，2026-11-23 開發者要求）。
## 程式裡只存「slidebit|兌換碼」的 SHA-256，不存原文；大小寫、空白、連字號都不影響。
## 每個碼每個存檔只能用一次，可設定截止日（含當天）。
## 新增兌換碼：python -c "import hashlib;print(hashlib.sha256(b'slidebit|新碼大寫').hexdigest())"
## 目前的碼（原文記錄在 docs/KICKOFF.md）：SLIDEBIT2026、CABINLIFE、FORESTFRIENDS
## 正式上線後建議改由伺服器驗證（可以隨時新增、限量、停用）。

const Products = preload("res://scripts/core/products.gd")

const CODES := {
	"c7ad123525ecdb6a2444aea92dfa43539b0a6537498cb949a4f2908e74233857": {"reward": {"gold": 500}, "until": "2027-12-31"},
	"f613b26691e707733b7d0c9c62f534a378c9d3853b7a3483d155a8807f5f8183": {"reward": {"items": {"hint": 3, "undo": 3, "slot": 3}}, "until": ""},
	"81bb6637a63bc11b3af609b03fe6731a8ff3916bdffffc53f37b71c41cfaac99": {"reward": {"frame": "frame_flower", "gold": 200}, "until": ""},
}


static func normalize(code: String) -> String:
	return code.strip_edges().to_upper().replace(" ", "").replace("-", "")


static func key_of(code: String) -> String:
	return ("slidebit|" + normalize(code)).sha256_text()


## 回傳 {ok, reason, reward}；reason = invalid / used / expired
static func redeem(store, code: String, today: String) -> Dictionary:
	var k := key_of(code)
	if normalize(code) == "" or not CODES.has(k):
		return {"ok": false, "reason": "invalid"}
	if k in store.data["redeemed"]:
		return {"ok": false, "reason": "used"}
	var c: Dictionary = CODES[k]
	if String(c.get("until", "")) != "" and today > String(c["until"]):
		return {"ok": false, "reason": "expired"}
	store.data["redeemed"].append(k)
	var r: Dictionary = c["reward"]
	for key in r:
		match key:
			"gold":
				store.add_gold(int(r[key]))
			"items":
				for it in r[key]:
					store.add_item(it, int(r[key][it]))
			_:
				if not Products.give(store, String(r[key])):
					store.add_gold(500)
	return {"ok": true, "reason": "", "reward": r}
