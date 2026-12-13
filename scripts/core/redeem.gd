extends RefCounted
## 兌換碼（純邏輯，2026-11-23 開發者要求）。
## 程式裡只存「slidebit|兌換碼」的 SHA-256，不存原文；大小寫、空白、連字號都不影響。
## 每個碼每個存檔只能用一次，可設定截止日（含當天）。
## 新增兌換碼：python -c "import hashlib;print(hashlib.sha256(b'slidebit|新碼大寫').hexdigest())"
## 目前的碼（原文記錄在 docs/KICKOFF.md）：SLIDEBIT2026、CABINLIFE、FORESTFRIENDS、
## 2026-11-23 開發者新增：Medjed、Andy、Tora、Sake、Bliznetsy、Nico（原 Autumn，2026-12-13 改）、Moon、NaiNai、Shiba
## 2026-11-25 開發者新增：ZanZan、ChenShan、Legend、Hana、Eren、Ohaiyo、4
## 2026-11-26 開發者新增：Abnernn
## 正式上線後建議改由伺服器驗證（可以隨時新增、限量、停用）。

const Products = preload("res://scripts/core/products.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")

const CODES := {
	"9b88419e7ae860b1d515b68012d9c56c2d227bab554655db82e86dbe43eb8d90": {"reward": {"theme": "desert", "pet": "pet_medjed"}, "until": ""},  # 沙漠金字塔主題＋Q 版梅傑德
	"95238cde5a3b607de3aca218df6e1350fea4cf774a4b5a729d135d6e9f5b0220": {"reward": {"costume": "cos_beard"}, "until": ""},  # 小白鬍子時裝
	"9882e7b282808056944c8cbab31d73501139783699d9a2700fe3b93dcfaa7db3": {"reward": {"pet": "pet_tiger"}, "until": ""},  # 小老虎
	"156091464f16f9fe559a2b5298b8847de34ec378a3359085c07d669d42f36e8c": {"reward": {"unlock": "unl_salmon"}, "until": ""},  # 池塘多了鮭魚
	"064032b566e6b0db683f4481bf97c6aa8ff70193bdaee17914c9f5f0fcd072ea": {"reward": {"pet": "pet_bluesheep"}, "until": ""},  # 淺藍色綿羊
	"53a2bdf2961d9a6c1cbfb12094d1357eaad3e07d75ad3722c3da1eab046578eb": {"reward": {"pet": "pet_orangecat"}, "until": ""},  # 小橘貓（2026-12-13 開發者：Autumn 改成 Nico）
	"081bc771b73038e06a6f63eb5591c43aa2b087bb70101883cc4be878dced4c7f": {"reward": {"pet": "pet_calico"}, "until": ""},  # 三花貓
	"52e625d9f9405c835ca1a0d6c8a6ac7880147466031a12942908ab2b2406889b": {"reward": {"pet": "pet_gorilla"}, "until": ""},  # 主頁轉圈跳舞的猩猩
	"d649f2782c12c390c0ae5d6a00f83b66737a1900293b60314fb8f5625bed0879": {"reward": {"pet": "pet_shiba"}, "until": ""},  # 柴犬
	"c7ad123525ecdb6a2444aea92dfa43539b0a6537498cb949a4f2908e74233857": {"reward": {"gold": 500}, "until": "2027-12-31"},
	"f613b26691e707733b7d0c9c62f534a378c9d3853b7a3483d155a8807f5f8183": {"reward": {"items": {"hint": 3, "undo": 3, "slot": 3}}, "until": ""},
	"81bb6637a63bc11b3af609b03fe6731a8ff3916bdffffc53f37b71c41cfaac99": {"reward": {"frame": "frame_flower", "gold": 200}, "until": ""},
	"122d8c36143109530fc04ae1ea08dbc6a6bb4b173ae985efefe905a7e9fe71e3": {"reward": {"furniture": "code_motorbike"}, "until": ""},  # 打檔機車（屋外營地）
	"50bc0e7a82932f9ee830699e72ba0a7bc392e78e73e7d52706b1c5de9cb1e8b9": {"reward": {"costume": "cos_lightstick"}, "until": ""},  # 應援棒（人物配件）
	"d9a02fa8a654ee8b4cd5c53a4550036eda3ad12c1429950fa0acdc30dc821cde": {"reward": {"gold": 1000}, "until": ""},  # 1000 金幣（2026-12-08 開發者：10000 改 1000）
	"d7b13c16713e9ff312532e89c5b0693d4847d9d4b400a35313fcdb215480addc": {"reward": {"pet": "pet_lop"}, "until": ""},  # 長耳兔
	"62a2599a6f0450300ced2c6fedf71041a75a972a802a3ffaeb0392240ffaff38": {"reward": {"costume": "cos_redscarf"}, "until": ""},  # 紅色圍巾（人物配件）
	"42c52b17a7ba59474cb96f646507e5c8af2839d1a77cf96eef8e25cde6a64f37": {"reward": {"furniture": "code_stone_grandpa"}, "until": ""},  # 石頭爺爺庭院裝飾
	"30415c95b9b4fd3b738cd749e2d24b7481346a757f70dee5c15d97729399a0ce": {"reward": {"gold": 4}, "until": ""},  # 4 金幣
	"da4f8f333566d0af93e1723a846e58d53b61f498de12e681f0b07533e3ccc632": {"reward": {"gold": 369}, "until": ""},  # 369 金幣（2026-11-26）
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
			"furniture":  # 兌換碼限定的家具：直接擺進小木屋
				var fid := String(r[key])
				if CabinItems.find(fid).is_empty() or store.owns(fid):
					store.add_gold(500)
				else:
					store.data["cabin"].append(fid)
			_:
				if not Products.give(store, String(r[key])):
					store.add_gold(500)
	return {"ok": true, "reason": "", "reward": r}
