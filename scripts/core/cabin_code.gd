extends RefCounted
## 2026-11-25：拜訪朋友先拿掉（開發者：等確定要伺服器再做），這裡的編碼／解碼保留給之後的伺服器版，目前沒有畫面使用。
## 小屋分享代碼（純邏輯）：把家具、主題、寵物、擴建、季節外觀打包成一串文字，朋友貼上就能參觀。
## 格式 CABIN1-<base64(JSON)>-<4 碼檢查碼>；讀回時只保留目錄裡存在的 id，避免亂改代碼。

const CabinItems = preload("res://scripts/core/cabin_items.gd")
const Products = preload("res://scripts/core/products.gd")
const PREFIX := "CABIN1-"


static func _check(body: String) -> String:
	return body.sha256_text().substr(0, 4).to_upper()


static func encode(store, name: String) -> String:
	var sh := Products.shop(store)
	var d := {"n": name.left(16), "f": store.data["cabin"], "t": sh["theme"], "p": Products.active_pets(sh), "e": sh["exps"],
		"s": sh.get("sets", []), "fr": sh["frame"], "lk": _look(store)}
	var body := Marshalls.utf8_to_base64(JSON.stringify(d))
	return PREFIX + body + "-" + _check(body)


## 解碼失敗回傳 {}；成功回傳 {name, cabin, theme, pets, exps, sets, frame}
static func decode(code: String) -> Dictionary:
	var c := code.strip_edges().replace("\n", "").replace(" ", "")
	if not c.begins_with(PREFIX):
		return {}
	c = c.substr(PREFIX.length())
	var dash := c.rfind("-")
	if dash < 0:
		return {}
	var body := c.substr(0, dash)
	if _check(body) != c.substr(dash + 1).to_upper():
		return {}
	var d = JSON.parse_string(Marshalls.base64_to_utf8(body))
	if not d is Dictionary:
		return {}
	var out := {"name": String(d.get("n", "")).left(16), "cabin": [], "theme": "", "pets": [], "exps": [], "sets": [], "frame": "frame_wood", "look": {}}
	# 人物外觀：只收顏色字串
	var lk = d.get("lk", {})
	if lk is Dictionary:
		for k in ["hat", "shirt", "pants", "hair", "skin", "scarf"]:
			var v := String(lk.get(k, ""))
			if v.begins_with("#") and v.length() == 7 and v.substr(1).is_valid_hex_number():
				out["look"][k] = v
		Products.sanitize_wear(lk, out["look"])  # 時裝：只收認得的畫法
		if String(lk.get("body", "")) == "girl":
			out["look"]["body"] = "girl"
	if out["look"].is_empty():
		out["look"] = load("res://scripts/ui/critters.gd").look_from(body)
	for id in d.get("f", []):
		if not CabinItems.find(String(id)).is_empty() and not String(id) in out["cabin"]:
			out["cabin"].append(String(id))
	var th := String(d.get("t", ""))
	if th == "" or Products.kind_of(th) == "theme":
		out["theme"] = th
	for pair in [["p", "pets", "pet"], ["e", "exps", "expansion"], ["s", "sets", "set"]]:
		for id in d.get(pair[0], []):
			if Products.kind_of(String(id)) == pair[2] and not Products.find(String(id)).is_empty():
				out[pair[1]].append(String(id))
	var fr := String(d.get("fr", "frame_wood"))
	if Products.kind_of(fr) == "frame" and not Products.find(fr).is_empty():
		out["frame"] = fr
	return out


static func _look(store) -> Dictionary:
	var look: Dictionary = store.data.get("avatar", {}).duplicate()
	return Products.apply_wear(store, look)
