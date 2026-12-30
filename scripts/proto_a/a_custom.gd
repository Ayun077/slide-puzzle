extends RefCounted
## 玩家自己畫的關卡：檢查畫作、產生關卡、分享代碼（純資料，不依賴 Node）
##
## 分享代碼只存「圖＋名稱＋難度」，關卡由生成器依固定種子重算，所以同一個代碼在任何手機上都是同一關。
## 代碼格式：PX1- + base64(JSON {v, n, d, r})；v = 像素圖生成器版本（生成器改版時舊代碼仍要能還原）

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const PGen = preload("res://scripts/proto_a/a_picture_gen.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")

const MAX_W := 8
const MAX_H := 10
const MIN_BLOCKS := 6
const MAX_BLOCKS := 54
const CODE_PREFIX := "PX1-"

## 難度 → 貪婪玩家過關率目標
const DIFFICULTY := {"easy": 0.8, "normal": 0.45, "hard": 0.15}
const DIFFICULTY_NAMES := {"easy": "簡單", "normal": "普通", "hard": "困難"}


## 靜態函式不能呼叫 tr()，改用 TranslationServer
static func _t(s: String) -> String:
	return String(TranslationServer.translate(s))


static func empty_canvas() -> Array:
	var out := []
	for y in MAX_H:
		out.append(".".repeat(MAX_W))
	return out


## 裁掉四周的空白列／欄
static func crop(rows: Array) -> Array:
	var x0 := 999
	var y0 := 999
	var x1 := -1
	var y1 := -1
	for y in rows.size():
		var r := String(rows[y])
		for x in r.length():
			if r[x] != ".":
				x0 = mini(x0, x)
				x1 = maxi(x1, x)
				y0 = mini(y0, y)
				y1 = maxi(y1, y)
	if x1 < 0:
		return []
	var out := []
	for y in range(y0, y1 + 1):
		out.append(String(rows[y]).substr(x0, x1 - x0 + 1))
	return out


## 檢查畫作能不能做成關卡：回傳 {ok, total, counts, problems:[文字]}
static func check(rows: Array) -> Dictionary:
	var counts := {}
	var total := 0
	var problems: Array[String] = []
	if rows.size() > MAX_H:
		problems.append(_t("高度超過 %d 格") % MAX_H)
	for r in rows:
		if String(r).length() > MAX_W:
			problems.append(_t("寬度超過 %d 格") % MAX_W)
			break
		for ch in String(r):
			if ch == ".":
				continue
			if not APictures.COLORS.has(ch):
				problems.append(_t("有不認得的顏色"))
				continue
			counts[ch] = int(counts.get(ch, 0)) + 1
			total += 1
	if total < MIN_BLOCKS:
		problems.append(_t("至少要畫 %d 格") % MIN_BLOCKS)
	if total > MAX_BLOCKS:
		problems.append(_t("最多 %d 格（現在 %d 格）") % [MAX_BLOCKS, total])
	for ch in counts:
		if int(counts[ch]) % 3 != 0:
			problems.append(_t("有顏色的格數不是 3 的倍數"))
			break
	return {"ok": problems.is_empty(), "total": total, "counts": counts, "problems": problems}


## 某色還差幾格才是 3 的倍數（0 = 剛好）；也可以選擇擦掉 n % 3 格
static func missing(n: int) -> int:
	return (3 - n % 3) % 3


## FNV-1a 64 位元雜湊（自己寫，跨版本穩定；不用 String.hash()）
static func fnv1a(text: String) -> int:
	var h := -3750763034362895579  # 0xcbf29ce484222325
	for b in text.to_utf8_buffer():
		h = h ^ b
		h = h * 1099511628211
	return h


## 依畫作產生關卡（一排式暫存區）。從數個候選中挑貪婪玩家過關率最接近難度目標的一個。
## 同樣的圖＋難度一定產生同一關。失敗回傳空字典。
static func make_level(rows: Array, name: String, difficulty: String) -> Dictionary:
	var cropped := crop(rows)
	if not check(cropped)["ok"]:
		return {}
	var pic := {"id": "custom", "name": name, "rows": cropped}
	var base_seed := absi(fnv1a("custom-v%d-%s-%s" % [PGen.VERSION, difficulty, "|".join(cropped)])) % 1000000007
	var target: float = DIFFICULTY.get(difficulty, 0.45)
	var best := {}
	var best_diff := 9.0
	var k := 0
	for tangle in [0.0, 1.0, 2.0, 3.0]:
		for mb in [3, 4]:
			k += 1
			var d := PGen.generate(pic, {"tangle": tangle, "max_buffer": mb, "rule": "line"}, base_seed + k)
			if d.is_empty():
				continue
			var s := ASolver.new()
			s.setup(d)
			var diff := absf(s.greedy_win_rate(120, base_seed + k) - target)
			if diff < best_diff:
				best_diff = diff
				best = d
	if best.is_empty():
		return {}
	best["solution"] = best["construct_solution"]
	best.erase("construct_solution")
	best["difficulty"] = difficulty
	return best


# ---------- 半成品 ----------

## 讀半成品：回傳 {r, n, d, w}，沒有或壞掉就回傳空字典。半成品可以不合規則（格數不是 3 的倍數也行）
static func draft(v: Variant) -> Dictionary:
	if not v is Dictionary or not _full(v.get("r")):
		return {}
	var diff := String(v["d"]) if v.get("d") is String else "normal"
	return {"r": v["r"].duplicate(), "n": String(v["n"]).left(12) if v.get("n") is String else "",
		"d": diff if DIFFICULTY.has(diff) else "normal", "w": v["w"].duplicate() if _full(v.get("w")) else []}


## 是不是一整張 8×10 的圖
static func _full(rows: Variant) -> bool:
	if not rows is Array or rows.size() != MAX_H:
		return false
	for r in rows:
		if not r is String or r.length() != MAX_W:
			return false
		for ch in r:
			if ch != "." and not APictures.COLORS.has(ch):
				return false
	return true


# ---------- 分享代碼 ----------

static func encode(rows: Array, name: String, difficulty: String) -> String:
	var d := {"v": PGen.VERSION, "n": name, "d": difficulty, "r": crop(rows)}
	return CODE_PREFIX + Marshalls.utf8_to_base64(JSON.stringify(d))


## 解析分享代碼：成功回傳 {name, difficulty, rows}，失敗回傳空字典
static func decode(code: String) -> Dictionary:
	code = code.strip_edges()
	if not code.begins_with(CODE_PREFIX):
		return {}
	var text := Marshalls.base64_to_utf8(code.substr(CODE_PREFIX.length()))
	var d = JSON.parse_string(text)
	if not d is Dictionary or not d.get("r") is Array:
		return {}
	var rows := []
	for r in d["r"]:
		rows.append(String(r))
	if not check(rows)["ok"]:
		return {}
	var diff := String(d.get("d", "normal"))
	if not DIFFICULTY.has(diff):
		diff = "normal"
	return {"name": String(d.get("n", _t("分享的關卡"))).left(12), "difficulty": diff, "rows": rows}
