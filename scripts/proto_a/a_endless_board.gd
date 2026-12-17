extends "res://scripts/proto_a/a_board.gd"
## 無限模式（2026-11-24）：方塊一直從上面掉下來。
##
## - 盤面 6×9、有重力、暫存區 group 規則（同色自動排在一起）、暫存區 6 格（重力下能點的方塊少，比主線多 1 格）、
##   愛心 3 顆，不能用道具
## - 不會卡死：沒有任何方塊能滑出時，最高那一列頂端的方塊自動轉成朝上（頂端往上一定走得出去）
## - 每滑出 interval() 次就從上面掉下一排新方塊（落在每一列的最上面）；某一列已經滿了還要往下掉 → 盤面滿了，失敗
## - 盤面清空不算過關：馬上再掉一排（獎勵分數）
## - 掉下來的方塊只由「這一週」和「第幾排」決定（和玩家怎麼玩無關），同一週所有人遇到的方塊完全相同，排行榜才公平
## - 顏色用「袋子」抽：每袋每色 3 個，所以總數一直是 3 的倍數，不會有永遠湊不齊的顏色
## - 越後面顏色越多、掉得越快，並開始出現炸彈、變色龍（偶爾有彩虹救命）
## - 方塊編號只能到 60（位元集合），所以每次掉新方塊時把盤面重新編號（變色龍、炸彈、轉向的狀態換算成新的起始值）
## 計分：每滑出一塊 1 分、每消一組 10 分、盤面清空 50 分。
##
## 2026-11-25 加趣味（開發者：無限模式還不夠有趣）：
## - 連擊：照 ABoard 的 streak 算（2026-12-13 第四版，主線、無限同一套規則），這一組的分數 × 連擊數（最多 × 5）
## - 狂熱：連擊到 fever_at() → 接下來 FEVER_LEN 次滑出不掉新排、分數加倍（喘口氣、衝分數）
## - 波次：每掉 WAVE_ROWS 排進入下一波，撐過一波 +WAVE_BONUS 分，畫面會宣告
## - 本週玩法：每週輪一種變化（彩虹週、順風週、爆竹週、狂熱週），同一週所有人一樣，排行榜照樣公平
##
## 2026-11-25 第二版（開發者：只是把能出去的按掉，再賭掉下來的顏色能不能湊齊，體感不佳）——讓玩家能規劃：
## - 下一排預告（next_row）：下一排會掉哪些顏色、方向、落在哪幾列，事先就看得到（內容仍只由週代號和排數決定）
## - 提早掉落（pull_row）：覺得下一排的顏色剛好用得上，可以馬上叫它下來，剩幾步沒走就加幾 × PULL_BONUS 分
## - 暫存區爆滿不直接結束：丟掉剛放進去的那一塊、扣一顆愛心（overflow）；愛心只剩 1 顆時才真的結束
##
## 2026-11-25 第三版（開發者：後面只要一直無腦按能出去的方塊就行，運氣成分偏多）——讓選擇有差：
## 模擬比較「亂按能出去的」和「會挑顏色、多看兩步」的玩法，原本只差 1.6 倍排數（17 vs 11 排），
## 而且三分之一的回合只有一種顏色可選、高手多半死在埋在下面又朝錯方向的炸彈。調整後：
## - 朝下的方塊 11% → 4%：能滑出的方塊變多、顏色選擇變多，挑得好壞差更多
## - 炸彈一律朝上、引信 6～9 → 8～11：要不要先挖炸彈是玩家的判斷，不再看箭頭運氣
## 結果：亂按仍約 11 排（新手不會變難），會規劃的約 24 排，分數差 3 倍（原本 2.3 倍）

const W := 6
const H := 9
const START_ROWS := 3
const CAPACITY := 6
const COMBO_MAX := 5
const FEVER_AT := 4
const FEVER_LEN := 8
const WAVE_ROWS := 10
const WAVE_BONUS := 100
const DEFUSE_BONUS := 30  # 爆竹週：炸彈平安滑出加分
const PULL_BONUS := 5     # 提早掉落：每少等一步加的分數
const P_SIDE := 0.17      # 新方塊朝左、朝右的機率（各）
const P_DOWN := 0.04      # 朝下的機率（朝下的方塊只有落到最底才出得去，太多會讓能選的方塊變少）
const BOMB_FUSE := 8      # 炸彈引信：8～11 步
## 本週玩法（依週代號輪）：name、desc 給畫面用
const TWISTS := [
	{"id": "rainbow", "name": "彩虹週", "desc": "彩虹方塊比較常出現，可以救命"},
	{"id": "wind", "name": "順風週", "desc": "掉下來的方塊大多朝上，比較好滑出去"},
	{"id": "bomb", "name": "爆竹週", "desc": "炸彈很早就出現，但每顆平安滑出加 30 分"},
	{"id": "fever", "name": "狂熱週", "desc": "連擊 3 次就進入狂熱時間"},
]

var week := ""
var rows := 0          # 已經掉了幾排（決定難度和亂數）
var since := 0         # 上次掉落後滑出了幾次
var score := 0
var triples := 0
var exits := 0
var _bag: Array[int] = []
var _bag_colors := 0
var combo := 0         # 目前連擊數
var best_combo := 0
var fever := 0         # 狂熱時間還剩幾次滑出（0 = 沒有）
var wave_up := false   # 剛剛進入下一波（畫面宣告後清掉）
var twist := {}
var next_row: Array = []  # 下一排：[[列, 顏色, 方向, 種類, 參數], ...]（預告用）
var pulls := 0


## 這一週的玩法變化
static func twist_of(week_id: String) -> Dictionary:
	return TWISTS[absi(hash("twist|" + week_id)) % TWISTS.size()]


## 第幾波（從 1 開始）
func wave() -> int:
	return 1 + floori(rows / float(WAVE_ROWS))


## 連擊到幾次進入狂熱
func fever_at() -> int:
	return 3 if twist.get("id", "") == "fever" else FEVER_AT


## 開新的一局
func start_game(week_id: String) -> void:
	week = week_id
	rows = 0
	since = 0
	score = 0
	triples = 0
	exits = 0
	_bag = []
	_bag_colors = 0
	combo = 0
	best_combo = 0
	fever = 0
	wave_up = false
	twist = twist_of(week_id)
	next_row = []
	pulls = 0
	load_level({"width": W, "height": H, "colors": 3, "blocks": [], "gravity": true, "buffer_rule": "group"})
	capacity = CAPACITY
	for k in START_ROWS:
		spawn_row()
	wave_up = false


## 這一排之後要再滑出幾次才掉下一排
func interval() -> int:
	return maxi(2, 5 - floori(rows / 8.0))


## 第 n 排時的顏色數
static func colors_at(n: int) -> int:
	return 3 if n < 10 else (4 if n < 24 else 5)


func _rng(salt: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash("endless|%s|%d|%s" % [week, rows, salt])
	return r


func _draw_color(r: RandomNumberGenerator, k: int) -> int:
	if _bag.is_empty() or _bag_colors != k:
		_bag = []
		_bag_colors = k
		for c in k:
			for t in 3:
				_bag.append(c)
		for i in range(_bag.size() - 1, 0, -1):
			var j := r.randi_range(0, i)
			var tmp := _bag[i]
			_bag[i] = _bag[j]
			_bag[j] = tmp
	return _bag.pop_back()


func tap(i: int) -> Dictionary:
	var res := super.tap(i)
	if res["type"] != "exit":
		return res
	# 暫存區爆滿：丟掉剛放進去的那一塊、扣一顆愛心，還有愛心就繼續（2026-11-25 第二版）
	if state == State.LOST and lose_reason == "buffer" and hearts > 1:
		var last: Dictionary = res.get("pair", {}) if not res.get("pair", {}).is_empty() else res
		if res.has("more"):
			last = (res["more"] as Array).back()
		var sl := int(last.get("slot", -1))
		if sl >= 0 and sl < buffer.size():
			res["overflow"] = buffer[sl]
			buffer.remove_at(sl)
		else:
			res["overflow"] = buffer.pop_back()
		hearts -= 1
		state = State.PLAYING
		lose_reason = ""
	var mul := 2 if fever > 0 else 1  # 狂熱時間分數加倍
	if fever > 0:
		fever -= 1  # 狂熱時間不掉新排
		if fever == 0:
			res["fever_end"] = true
	else:
		since += 1
	var nth := 0  # 這一下的第幾組消除（新連擊規則用）
	for e: Dictionary in [res, res.get("pair", {})] + (res.get("more", []) as Array):
		if e.is_empty():
			continue
		exits += 1
		score += mul
		if twist.get("id", "") == "bomb" and kind[int(e["block"])] == Kind.BOMB:
			score += DEFUSE_BONUS * mul
			res["defused"] = true
		if bool(e["cleared"]):
			triples += 1
			# 2026-12-13 第四版：連擊一律照 ABoard.streak（有消除、托盤多一對、或還在寬限步數內都不算斷）
			nth += 1
			combo = int(res["streak_before"]) + nth
			best_combo = maxi(best_combo, combo)
			# 連鎖自動滑出的第 k 次再乘 (k + 1)
			score += 10 * mini(combo, COMBO_MAX) * mul * (1 + int(e.get("react", 0)))
			res["combo"] = combo
			if combo >= fever_at() and fever == 0:
				fever = FEVER_LEN
				res["fever"] = true
	combo = streak
	if state == State.WON and buffer.is_empty():
		state = State.PLAYING  # 清空不算結束：獎勵分數，馬上再掉一排
		score += 50 * mul
		res["board_clear"] = true
		since = interval()
	elif state == State.WON or (state == State.LOST and lose_reason == "leftover"):
		state = State.PLAYING  # 盤面空了但暫存區還有方塊：不加分，馬上再掉一排接著玩
		lose_reason = ""
		res["refill"] = true  # 盤面空了一定要補，狂熱時間也一樣
		since = interval()
	history.clear()  # 不能撤銷，不用留
	if not spawn_due():
		res["unstuck"] = ensure_move()
	return res


## 沒有任何方塊能滑出時，把最高那一列頂端的方塊轉成朝上。回傳被轉的方塊（沒轉 = -1）
func ensure_move() -> int:
	if state != State.PLAYING or alive == 0:
		return -1
	var top := -1
	for i in pos.size():
		if not is_alive(i):
			continue
		if can_exit(i):
			return -1
		if top < 0 or pos[i].y < pos[top].y or (pos[i].y == pos[top].y and pos[i].x < pos[top].x):
			top = i
	dir[top] = 0
	if kind[top] == Kind.ROTATOR:
		kind[top] = Kind.NORMAL
	return top


## 該掉新的一排了嗎
func spawn_due() -> bool:
	return state == State.PLAYING and since >= interval()


## 產生下一排（第 rows 排）的內容：只由週代號和排數決定，先算好給畫面預告
func _gen_next() -> void:
	next_row = []
	var r := _rng("row")
	var k := colors_at(rows)
	var n := mini(W, 4 + floori(rows / 6.0))
	var cols: Array[int] = []
	for x in W:
		cols.append(x)
	for i in range(cols.size() - 1, 0, -1):
		var j := r.randi_range(0, i)
		var tmp := cols[i]
		cols[i] = cols[j]
		cols[j] = tmp
	cols = cols.slice(0, n)
	cols.sort()
	for x in cols:
		var d := 0  # 朝上 62%、左右各 17%、朝下 4%（順風週：朝上 77%）
		var roll := r.randf()
		var sh := 0.6 if twist.get("id", "") == "wind" else 1.0
		if roll < P_SIDE * sh:
			d = 1
		elif roll < 2 * P_SIDE * sh:
			d = 3
		elif roll < (2 * P_SIDE + P_DOWN) * sh:
			d = 2
		var kd := Kind.NORMAL
		var pr := 0
		var sp := r.randf()
		var tw := String(twist.get("id", ""))
		if rows >= (3 if tw == "bomb" else 6) and sp < (0.12 if tw == "bomb" else 0.08):
			kd = Kind.BOMB
			pr = BOMB_FUSE + r.randi_range(0, 3)
			d = 0  # 炸彈一律朝上：拆不拆得掉看玩家有沒有先挖到它，不是看箭頭運氣
		elif rows >= 12 and sp < 0.2:
			kd = Kind.CHAMELEON
		elif sp > (0.93 if tw == "rainbow" else 0.97):
			kd = Kind.RAINBOW
		next_row.append([x, _draw_color(r, k), d, kd, pr])


## 現在叫下一排提早掉下來可以加幾分（狂熱時間不能叫）
func pull_bonus() -> int:
	return PULL_BONUS * maxi(0, interval() - since)


func can_pull() -> bool:
	return state == State.PLAYING and fever == 0


## 提早掉落：加分後馬上掉下一排
func pull_row() -> Array[int]:
	if not can_pull():
		return []
	score += pull_bonus()
	pulls += 1
	return spawn_row()


## 掉下一排會重新編號（活著的照順序往前補）：方塊 i 之後的新編號，已經滑出的回傳 -1。要在 spawn_row 之前問
func id_after_spawn(i: int) -> int:
	if i < 0 or i >= pos.size() or not is_alive(i):
		return -1
	var n := 0
	for k in i:
		if is_alive(k):
			n += 1
	return n


## 掉下一排：回傳新方塊的編號（重新編號後）；盤面滿了就失敗（lose_reason = "full"）
func spawn_row() -> Array[int]:
	var out: Array[int] = []
	if next_row.is_empty():
		_gen_next()
	var k := colors_at(rows)
	# 目前的方塊（換算成新的起始值：變色龍的顏色、炸彈剩下的引信、轉向的方向）
	var blocks := []
	var height_of := PackedInt32Array()
	height_of.resize(W)
	for i in pos.size():
		if not is_alive(i):
			continue
		var kd := kind[i]
		var pr := param[i]
		if kd == Kind.BOMB:
			pr = fuse_left(i)
		blocks.append([pos[i].x, pos[i].y, current_color(i), current_dir(i), kd, pr])
		height_of[pos[i].x] += 1
	var first_new := blocks.size()
	var full := false
	for e: Array in next_row:
		var x: int = e[0]
		if height_of[x] >= H:
			full = true
			continue
		blocks.append([x, H - 1 - height_of[x], e[1], e[2], e[3], e[4]])
		height_of[x] += 1
	rows += 1
	since = 0
	_gen_next()  # 先算好再下一排（預告）
	if rows % WAVE_ROWS == 0:
		wave_up = true  # 撐過一波
		score += WAVE_BONUS
	var keep_buf := buffer.duplicate()
	var keep := [hearts, bumps, moves, capacity, streak, best_streak, max_clears]
	load_level({"width": W, "height": H, "colors": maxi(k, num_colors), "blocks": blocks, "gravity": true, "buffer_rule": "group"})
	buffer = keep_buf
	hearts = keep[0]
	bumps = keep[1]
	moves = keep[2]
	capacity = keep[3]
	streak = keep[4]
	best_streak = keep[5]
	max_clears = keep[6]
	for i in range(first_new, pos.size()):
		out.append(i)
	if full:
		state = State.LOST
		lose_reason = "full"
	else:
		ensure_move()
	return out


## 無限模式不能撤銷
func can_undo() -> bool:
	return false


## 最高的一列有幾塊（快滿時畫面提醒）
func tallest() -> int:
	var h := PackedInt32Array()
	h.resize(W)
	var m := 0
	for i in pos.size():
		if is_alive(i):
			h[pos[i].x] += 1
			m = maxi(m, h[pos[i].x])
	return m


## 序列化進行中的一局（中斷續玩用）
func to_dict() -> Dictionary:
	var blocks := []
	for i in pos.size():
		if not is_alive(i):
			continue
		var kd := kind[i]
		var pr := fuse_left(i) if kd == Kind.BOMB else param[i]
		blocks.append([pos[i].x, pos[i].y, current_color(i), current_dir(i), kd, pr])
	return {
		"week": week,
		"rows": rows,
		"since": since,
		"score": score,
		"triples": triples,
		"exits": exits,
		"bag": _bag.duplicate(),
		"bag_colors": _bag_colors,
		"combo": combo,
		"best_combo": best_combo,
		"fever": fever,
		"pulls": pulls,
		"hearts": hearts,
		"bumps": bumps,
		"moves": moves,
		"streak": streak,
		"best_streak": best_streak,
		"streak_idle": _streak_idle,
		"max_clears": max_clears,
		"buffer": buffer.duplicate(),
		"next_row": next_row.duplicate(true),
		"blocks": blocks,
	}


## 從快照還原進行中的一局；資料不完整時回傳 false
func from_dict(d: Dictionary) -> bool:
	var wk := String(d.get("week", ""))
	var blks = d.get("blocks", [])
	if wk == "" or not (blks is Array) or (blks as Array).is_empty():
		return false
	week = wk
	twist = twist_of(wk)
	rows = int(d.get("rows", 0))
	since = int(d.get("since", 0))
	score = int(d.get("score", 0))
	triples = int(d.get("triples", 0))
	exits = int(d.get("exits", 0))
	_bag_colors = int(d.get("bag_colors", 0))
	_bag.clear()
	for x in (d.get("bag", []) as Array):
		_bag.append(int(x))
	combo = int(d.get("combo", 0))
	best_combo = int(d.get("best_combo", 0))
	fever = int(d.get("fever", 0))
	pulls = int(d.get("pulls", 0))
	wave_up = false
	var k := colors_at(rows)
	load_level({"width": W, "height": H, "colors": k, "blocks": blks, "gravity": true, "buffer_rule": "group"})
	capacity = CAPACITY
	hearts = clampi(int(d.get("hearts", MAX_HEARTS)), 1, MAX_HEARTS)
	bumps = int(d.get("bumps", 0))
	moves = int(d.get("moves", 0))
	streak = int(d.get("streak", 0))
	best_streak = int(d.get("best_streak", 0))
	_streak_idle = int(d.get("streak_idle", 0))
	max_clears = int(d.get("max_clears", 0))
	buffer.clear()
	for c in (d.get("buffer", []) as Array):
		buffer.append(int(c))
	next_row = (d.get("next_row", []) as Array).duplicate(true)
	if next_row.is_empty():
		_gen_next()
	return true
