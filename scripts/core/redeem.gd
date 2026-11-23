extends RefCounted
## 兌換碼（純邏輯，2026-11-23 開發者要求）。
## 程式裡只存「slidebit|兌換碼」的 SHA-256，不存原文；大小寫、空白、連字號都不影響。
## 每個碼每個存檔只能用一次，可設定截止日（含當天）。
## 新增兌換碼：python -c "import hashlib;print(hashlib.sha256(b'slidebit|新碼大寫').hexdigest())"
## 目前的碼（原文記錄在 docs/KICKOFF.md）：SLIDEBIT2026、CABINLIFE、FORESTFRIENDS、
## 2026-11-23 開發者新增：Medjed、Andy、Tora、Sake、Bliznetsy、Autumn、Moon、NaiNai、Shiba
## 正式上線後建議改由伺服器驗證（可以隨時新增、限量、停用）。

const Products = preload("res://scripts/core/products.gd")

const CODES := {
	"9b88419e7ae860b1d515b68012d9c56c2d227bab554655db82e86dbe43eb8d90": {"reward": {"theme": "desert", "pet": "pet_medjed"}, "until": ""},  # 沙漠金字塔主題＋Q 版梅傑德
	"95238cde5a3b607de3aca218df6e1350fea4cf774a4b5a729d135d6e9f5b0220": {"reward": {"costume": "cos_beard"}, "until": ""},  # 小白鬍子時裝
	"9882e7b282808056944c8cbab31d73501139783699d9a2700fe3b93dcfaa7db3": {"reward": {"pet": "pet_tiger"}, "until": ""},  # 小老虎
	"156091464f16f9fe559a2b5298b8847de34ec378a3359085c07d669d42f36e8c": {"reward": {"unlock": "unl_salmon"}, "until": ""},  # 池塘多了鮭魚
	"064032b566e6b0db683f4481bf97c6aa8ff70193bdaee17914c9f5f0fcd072ea": {"reward": {"pet": "pet_bluesheep"}, "until": ""},  # 淺藍色綿羊
	"809efaae9507588eff5e1efead015eb5f067cfac4589fa228cb8b42000e4de80": {"reward": {"pet": "pet_orangecat"}, "until": ""},  # 小橘貓
	"081bc771b73038e06a6f63eb5591c43aa2b087bb70101883cc4be878dced4c7f": {"reward": {"pet": "pet_calico"}, "until": ""},  # 三花貓
	"52e625d9f9405c835ca1a0d6c8a6ac7880147466031a12942908ab2b2406889b": {"reward": {"pet": "pet_gorilla"}, "until": ""},  # 主頁轉圈跳舞的猩猩
	"d649f2782c12c390c0ae5d6a00f83b66737a1900293b60314fb8f5625bed0879": {"reward": {"pet": "pet_shiba"}, "until": ""},  # 柴犬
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
