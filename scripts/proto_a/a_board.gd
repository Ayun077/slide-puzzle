extends RefCounted
## 原型 A「箭頭 × 暫存區」的盤面規則（純資料，不依賴 Node）
##
## - 點一下方塊：路徑淨空 → 滑出盤面進入暫存區；被擋住 → 彈回並扣 1 顆愛心
## - 暫存區消除規則（關卡的 buffer_rule）：
##     "line"  依進入順序排成一排，最右邊連續 3 個同色才消除（主線第 1～20 關）
##     "side"  從哪邊滑出就從哪邊進：往左滑出的放到最左邊、其他方向放到最右邊；
##             只有剛放入那一端連續 3 個同色才消除（第 21 關起）
##     "group" 同色自動排在一起，湊到 3 個就消除（里程碑 1 的舊規則，預設值）
## - 勝利：盤面清空；失敗：暫存區滿 5 格、或愛心用完
##
## 特殊方塊（關卡 blocks 的第 5、6 欄：kind, param）：
##   KEY      鑰匙：一般方塊，滑出後打開同一組（param）的鎖
##   LOCK     鎖：同組的鑰匙全部滑出前點了不會動（不扣愛心）
##   QUESTION 問號：四周（上下左右）沒有空格時看不到顏色；規則上顏色照常
##   ROTATOR  轉向箭頭：每有一個方塊滑出，就順時針轉 90°。
##            目前方向 = (起始方向 + 已滑出的方塊數) mod 4，所以只由「哪些方塊還在」決定
##   RAINBOW  彩虹：滑出後直接消失，不進暫存區（救命用）
## 2026-11-24 新增（森林探險頭目、無限模式）：
##   TIED      綁定：同一組（param）的兩塊綁在一起，點任一塊兩塊一起滑出（兩塊的路都要通，彼此不算擋路）；
##             點的那塊先進暫存區、另一塊接著進
##   BOMB      炸彈：param = 引信。已滑出的方塊數到達引信時它還在盤面上 → 爆炸失敗（畫面顯示「剩幾步」）
##   CHAMELEON 變色龍：每有一個方塊滑出就換下一個顏色，目前顏色 = (起始顏色 + 已滑出數) mod 顏色數
## 關卡旗標 gravity（重力）：每次滑出後，同一列上方的方塊往下掉，盤面始終往下堆緊。
##   位置只由「哪些方塊還在」決定（每列依原本的上下順序往下疊），所以解題器的狀態不用變

const DIRS: Array[Vector2i] = [Vector2i(0, -1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(-1, 0)]  # 上右下左
const BUFFER_SIZE := 5
const MATCH := 3
const MAX_HEARTS := 3
const MAX_BLOCKS := 60  # 位元集合用 64 位元整數，保留餘裕

enum State { PLAYING, WON, LOST }
enum Kind { NORMAL, KEY, LOCK, QUESTION, ROTATOR, RAINBOW, TIED, BOMB, CHAMELEON }

var width := 6
var height := 8
var num_colors := 3
var buffer_rule := "group"
var pos: Array[Vector2i] = []
var color := PackedInt32Array()
var dir := PackedInt32Array()          # 起始方向（轉向箭頭會隨滑出數改變，見 current_dir）
var kind := PackedInt32Array()
var param := PackedInt32Array()
var path_mask := PackedInt64Array()    # path_mask[i]：位於方塊 i（起始方向）滑出路徑上的方塊位元
var path4 := PackedInt64Array()        # path4[i*4+d]：方塊 i 朝方向 d 的路徑位元（轉向箭頭用）
var lock_need := PackedInt64Array()    # lock_need[i]：鎖 i 需要先滑出的鑰匙位元
var partner := PackedInt32Array()      # partner[i]：綁定方塊的另一塊（沒有綁定 = -1）
var gravity := false
var home: Array[Vector2i] = []         # 關卡資料裡的原始位置（重力關用來決定每列的上下順序）
var alive := 0
var buffer: Array[int] = []
var capacity := BUFFER_SIZE       # 暫存區格數（道具「暫存區 +1 格」可以在本次挑戰加 1）
var slot_expanded := false        # 本關是否已用過「托盤 +1 格」（避免與探險遺物 ±格數衝突）
var hearts := MAX_HEARTS
var bumps := 0
## 撤銷退回來的愛心數（2026-12-06 檢查：撤銷會退愛心，而星數 = 剩幾顆愛心 → 有撤銷道具就能買到三星）。
## 愛心照退（撤銷仍能救命），但星數要扣掉這些；撞牆次數也不會因撤銷而變少
var refunded := 0
## 溫和撞擊（2026-12-05 試玩檢查）：新手第 1～3 關點到被擋住的方塊只會撞回來、不扣愛心，
## 讓玩家可以「點點看」學規則，不會幾秒內就失敗
var gentle_bumps := false
var moves := 0
## 主線連消（2026-12-08 開發者）：連續幾次點擊都造成消除；撞牆或沒消除就歸零
const CHAIN_STEP := 10   # 連消第 2 下 +10、第 3 下 +20…
const CHAIN_CAP := 100   # 一關的連消加分上限
const CHAIN_FROM := 6    # 主線第幾關起，第 3 顆星才看連消（前幾關還在學怎麼玩）
const STAR_STREAK := 3   # 第 3 顆星要的連擊數（2026-12-13：連擊規則放寬後，2 連擊幾乎自動達成，改要 3）
var chain := 0
var best_chain := 0
var chain_bonus := 0
var chain_star := false  # true = 第 3 顆星還要「至少連消一次」（只有驗證過做得到的關卡才開，見 chain_feasible）
## 連消改版原型（2026-12-09，開發者：「最多只能連消一次，而且要隔幾塊才能再連消」）。旗標預設全關，關了跟以前完全一樣
##   train_exit  串滑出：點的方塊和它前方同色同方向的方塊整串一起滑出（最前面那塊的路要通；中間有空格也算，2026-12-18）
##   chain_react 連鎖：這一下有消除時，盤面上「現在路是通的」方塊自動滑出一塊，又消除就再來，最多 REACT_MAX 次
##               1 = 同色（剛消掉的顏色，字面版）；2 = 補對（滑進去會直接湊滿 3 個的方塊，同色優先）
var train_exit := false
var chain_react := 0
const REACT_MAX := 3
const TRAIN_KINDS: Array[int] = [Kind.NORMAL, Kind.KEY, Kind.QUESTION, Kind.BOMB]  # 能串在一起的方塊（顏色方向不會變、不綁定）
## 連擊第四版（2026-12-13，開發者：「連擊還是不夠好，太難觸發」）：
## 舊規則主線要「連續兩下都消除」、無限另有一套隔 3 步的 COMBO_GAP，兩邊不一致而且主線幾乎連不起來
## （量測：會規劃的玩家平均最大連擊 1.74、只有 11% 的局連到 3）。現在兩邊共用一套：
##   - 有消除 → streak 加上這一下消掉的組數
##   - 沒消除 → 這一下讓托盤多出一對（streak_pair）也算有進展，連擊續著、寬限步數重算
##   - 都沒有 → 還在 streak_gap 步寬限內就續著，超過才歸零；撞牆一律歸零
## streak_gap = 0 且 streak_pair = false 就是舊的主線規則（模擬工具用來比較）
## 2026-12-13 模擬（tools/combo_sim.gd，主線 100 關）：會規劃的玩家平均最大連擊 1.74 →
## 寬限 1 步 3.76（連擊 ≥3 的局 11% → 69%）、再加「多一對」8.11（93%，等於整關不會斷，太寬）
## → 採用寬限 1 步、不看托盤配對（規則最好懂：消除後下一下沒消到還留著，再下一下消到就接上）
const STREAK_GAP := 1
var streak_gap := STREAK_GAP
var streak_pair := false  # 另一個試過的規則：沒消除但托盤多一對也不算斷（3.48／60%，和寬限 1 步接近）
var streak := 0       # 目前連擊（累計消掉幾組）
var best_streak := 0
var _streak_idle := 0  # 上次有進展之後，連續幾下沒消除
var max_clears := 0   # 單次點擊最多消幾組
var state: int = State.PLAYING
var lose_reason := ""
var history: Array = []  # 每一步之前的狀態快照（撤銷用）
## 過關目標（2026-11-25，見 core/goals.gd）：{} = 清空盤面；lantern / path / collect 達成也算過關
var goal := {}
var collected := 0  # collect：已經消除幾組目標顏色
var _grid := PackedInt32Array()
var _has_rotator := false


func load_level(d: Dictionary) -> void:
	width = int(d["width"])
	height = int(d["height"])
	num_colors = int(d["colors"])
	buffer_rule = String(d.get("buffer_rule", "group"))
	pos.clear()
	color = PackedInt32Array()
	dir = PackedInt32Array()
	kind = PackedInt32Array()
	param = PackedInt32Array()
	for b in d["blocks"]:
		pos.append(Vector2i(int(b[0]), int(b[1])))
		color.append(int(b[2]))
		dir.append(int(b[3]))
		kind.append(int(b[4]) if b.size() > 4 else Kind.NORMAL)
		param.append(int(b[5]) if b.size() > 5 else 0)
	assert(pos.size() <= MAX_BLOCKS)
	gravity = bool(d.get("gravity", false))
	goal = (d.get("goal", {}) as Dictionary).duplicate(true)
	home = pos.duplicate()
	_grid = PackedInt32Array()
	_grid.resize(width * height)
	_grid.fill(-1)
	for i in pos.size():
		_grid[pos[i].y * width + pos[i].x] = i
	path_mask = compute_path_masks(width, height, pos, dir)
	path4 = PackedInt64Array()
	path4.resize(pos.size() * 4)
	for k in 4:
		var dk := PackedInt32Array()
		dk.resize(pos.size())
		dk.fill(k)
		var pm := compute_path_masks(width, height, pos, dk)
		for i in pos.size():
			path4[i * 4 + k] = pm[i]
	lock_need = PackedInt64Array()
	lock_need.resize(pos.size())
	partner = PackedInt32Array()
	partner.resize(pos.size())
	partner.fill(-1)
	_has_rotator = false
	for i in pos.size():
		if kind[i] == Kind.TIED:
			for j in pos.size():
				if j != i and kind[j] == Kind.TIED and param[j] == param[i]:
					partner[i] = j
		if kind[i] == Kind.ROTATOR:
			_has_rotator = true
		if kind[i] == Kind.LOCK:
			for j in pos.size():
				if kind[j] == Kind.KEY and param[j] == param[i]:
					lock_need[i] |= 1 << j
	reset()


func reset() -> void:
	alive = (1 << pos.size()) - 1
	if gravity:
		settle()
	buffer.clear()
	capacity = BUFFER_SIZE
	slot_expanded = false
	hearts = MAX_HEARTS
	bumps = 0
	refunded = 0
	moves = 0
	chain = 0
	best_chain = 0
	chain_bonus = 0
	streak = 0
	best_streak = 0
	_streak_idle = 0
	max_clears = 0
	collected = 0
	state = State.PLAYING
	lose_reason = ""
	history.clear()


static func compute_path_masks(w: int, h: int, p: Array[Vector2i], d: PackedInt32Array) -> PackedInt64Array:
	var grid := {}
	for i in p.size():
		grid[p[i]] = i
	var out := PackedInt64Array()
	out.resize(p.size())
	for i in p.size():
		var m := 0
		var step: Vector2i = DIRS[d[i]]
		var c: Vector2i = p[i] + step
		while c.x >= 0 and c.y >= 0 and c.x < w and c.y < h:
			if grid.has(c):
				m |= 1 << int(grid[c])
			c += step
		out[i] = m
	return out


static func popcount(m: int) -> int:
	var c := 0
	while m != 0:
		m &= m - 1
		c += 1
	return c


func block_count() -> int:
	return pos.size()


func remaining() -> int:
	return popcount(alive)


func has_rotator() -> bool:
	return _has_rotator


## 已經滑出幾塊
func removed() -> int:
	return pos.size() - popcount(alive)


## 重力：依 alive 重新排出每個方塊的位置（每列依原本的上下順序，從最底下往上疊）
func settle() -> void:
	var cols := gravity_columns(width, home)
	_grid.fill(-1)
	for x in width:
		var y := height - 1
		for i: int in cols[x]:
			if is_alive(i):
				pos[i] = Vector2i(x, y)
				_grid[y * width + x] = i
				y -= 1


## 每一列的方塊，由下往上排（重力關用；解題器也用同一個順序）
static func gravity_columns(w: int, p: Array[Vector2i]) -> Array:
	var cols := []
	for x in w:
		cols.append([])
	for i in p.size():
		cols[p[i].x].append(i)
	for x in w:
		cols[x].sort_custom(func(a: int, b: int) -> bool: return p[a].y > p[b].y or (p[a].y == p[b].y and a < b))
	return cols


## 某個盤面狀態下方塊 i 的顏色（變色龍會隨滑出數變色）
func color_at(i: int, mask: int) -> int:
	if kind[i] == Kind.CHAMELEON:
		return (color[i] + pos.size() - popcount(mask)) % num_colors
	return color[i]


func current_color(i: int) -> int:
	return color_at(i, alive)


## 炸彈還剩幾步（再滑出這麼多塊它還在就爆炸）
func fuse_left(i: int) -> int:
	return param[i] - removed()


## 引信已經到了、還在盤面上的炸彈；沒有回傳 -1
func exploded() -> int:
	for k in pos.size():
		if kind[k] == Kind.BOMB and is_alive(k) and fuse_left(k) <= 0:
			return k
	return -1


func is_alive(i: int) -> bool:
	return i >= 0 and i < pos.size() and (alive & (1 << i)) != 0


func block_at(cell: Vector2i) -> int:
	if cell.x < 0 or cell.y < 0 or cell.x >= width or cell.y >= height:
		return -1
	var i := _grid[cell.y * width + cell.x]
	return i if is_alive(i) else -1


## 某個盤面狀態（alive 位元）下方塊 i 的方向
func dir_at(i: int, mask: int) -> int:
	if kind[i] == Kind.ROTATOR:
		return (dir[i] + pos.size() - popcount(mask)) % 4
	return dir[i]


func current_dir(i: int) -> int:
	return dir_at(i, alive)


func is_locked(i: int) -> bool:
	return kind[i] == Kind.LOCK and (alive & lock_need[i]) != 0


## 問號方塊：四周（盤面內）都還有方塊時看不到顏色
func is_hidden(i: int) -> bool:
	if kind[i] != Kind.QUESTION or not is_alive(i):
		return false
	for d in DIRS:
		var c := pos[i] + d
		if c.x < 0 or c.y < 0 or c.x >= width or c.y >= height:
			continue
		if block_at(c) < 0:
			return false
	return true


func can_exit(i: int) -> bool:
	if not is_alive(i) or is_locked(i):
		return false
	if gravity or partner[i] >= 0:
		return blocker_of(i) < 0 and (partner[i] < 0 or blocker_of(partner[i]) < 0)
	return (alive & path4[i * 4 + current_dir(i)]) == 0


## 沿目前箭頭方向第一個擋住的方塊；沒有則回傳 -1（綁定的另一塊不算擋路）
func blocker_of(i: int) -> int:
	var step: Vector2i = DIRS[current_dir(i)]
	var c: Vector2i = pos[i] + step
	while c.x >= 0 and c.y >= 0 and c.x < width and c.y < height:
		var j := block_at(c)
		if j >= 0 and j != partner[i]:
			return j
		c += step
	return -1


func tap(i: int) -> Dictionary:
	if state != State.PLAYING or not is_alive(i):
		return {"type": "none"}
	if is_locked(i):
		return {"type": "locked", "block": i}
	history.append(_snapshot())
	var who := i
	var train: Array = train_of(i) if train_exit else [i]
	var b := blocker_of(int(train.back()))
	if train.size() > 1:
		who = int(train.back())
	if b < 0 and partner[i] >= 0:
		who = partner[i]
		b = blocker_of(who)
	if b >= 0:
		bumps += 1
		chain = 0
		streak = 0
		_streak_idle = 0
		if gentle_bumps:
			history.pop_back()  # 盤面沒變，不留撤銷紀錄
			return {"type": "bump", "block": who, "blocker": b, "dir": current_dir(who), "free": true}
		hearts -= 1
		if hearts <= 0:
			state = State.LOST
			lose_reason = "hearts"
		return {"type": "bump", "block": who, "blocker": b, "dir": current_dir(who)}
	# 綁定的兩塊同時滑出：方向、顏色都用滑出前的狀態
	var j := partner[i]
	var dj := current_dir(j) if j >= 0 else 0
	var cj := current_color(j) if j >= 0 else 0
	var old_pos := pos.duplicate()
	var pairs0 := pair_count(buffer, buffer_rule)
	var streak0 := streak
	# 串滑出：最前面那塊先出去，後面的跟著（顏色方向都不會變，先記下來）
	var res := _exit_one(int(train.back()), current_dir(int(train.back())), current_color(int(train.back())))
	var more: Array = []
	for k in range(train.size() - 2, -1, -1):
		if buffer.size() >= capacity:
			break  # 托盤滿了，後面的留在盤面上
		more.append(_exit_one(int(train[k]), current_dir(int(train[k])), current_color(int(train[k]))))
	if j >= 0:
		if buffer.size() >= capacity:
			alive &= ~(1 << j)  # 第一塊就把暫存區塞滿了，第二塊進不去
			state = State.LOST
			lose_reason = "buffer"
			return res
		res["pair"] = _exit_one(j, dj, cj)
	var clears := 0
	var last_color := -1
	for e: Dictionary in [res, res.get("pair", {})] + more:
		if not e.is_empty() and bool(e["cleared"]):
			clears += 1
			last_color = int(e["color"])
	# 連鎖：有消除就自動滑出一塊（重力關先讓方塊落好再挑）
	if chain_react > 0 and clears > 0:
		for step in REACT_MAX:
			if alive == 0 or buffer.size() >= capacity:
				break
			if gravity:
				settle()
			var t := react_target(last_color)
			if t < 0:
				break
			var e := _exit_one(t, current_dir(t), current_color(t))
			e["react"] = step + 1
			more.append(e)
			if not bool(e["cleared"]):
				break
			clears += 1
			last_color = int(e["color"])
	if not more.is_empty():
		res["more"] = more
	res["clears"] = clears
	res["streak_before"] = streak0
	max_clears = maxi(max_clears, clears)
	if clears > 0:
		streak += clears
		_streak_idle = 0
	elif streak_pair and pair_count(buffer, buffer_rule) > pairs0:
		_streak_idle = 0  # 沒消除，但托盤多一對：算有進展，連擊續著
	else:
		_streak_idle += 1
		if _streak_idle > streak_gap:
			streak = 0
	best_streak = maxi(best_streak, streak)
	res["streak"] = streak
	if clears > 0:
		chain += 1
		best_chain = maxi(best_chain, chain)
		# 2026-12-13：連消加分改看連擊（streak），不再要求「連續兩下都消除」
		if streak >= 2:
			chain_bonus = mini(CHAIN_CAP, chain_bonus + CHAIN_STEP * (streak - 1))
	else:
		chain = 0
	res["chain"] = chain
	if gravity:
		settle()
		var falls := []
		for k in pos.size():
			if is_alive(k) and pos[k] != old_pos[k]:
				falls.append([k, old_pos[k], pos[k]])
		res["falls"] = falls
	if alive == 0 or goal_met():
		# 2026-11-25（過關目標）：燈籠都出來了、山路清出來了、目標顏色收集夠了也算過關
		# 2026-11-25（第二版，開發者：有變色方塊時很難把暫存區消完）：盤面清空就過關；
		# 暫存區也消光 = 完美過關（perfect()）。解題器、關卡生成仍以「消光」為目標，提示會帶向完美過關
		state = State.WON
		return res
	var bomb := exploded()
	if bomb >= 0:
		state = State.LOST
		lose_reason = "bomb"
		res["bomb"] = bomb
	elif buffer.size() >= capacity:
		state = State.LOST
		lose_reason = "buffer"
	return res


## 串滑出：方塊 i 和它前方同色同方向的方塊（由後往前排，i 在第一個）。不能串的方塊只回傳 [i]
## 2026-12-18 開發者：「隔一格以上，同向也連不起來」→ 中間的空格跳過，只有別的方塊擋在中間才斷開
func train_of(i: int) -> Array:
	var out := [i]
	if partner[i] >= 0 or not (kind[i] in TRAIN_KINDS):
		return out
	var d := current_dir(i)
	var c := current_color(i)
	var cur := i
	while true:
		var nx := blocker_of(cur)
		if nx < 0 or partner[nx] >= 0 or not (kind[nx] in TRAIN_KINDS) or current_dir(nx) != d or current_color(nx) != c:
			break
		out.append(nx)
		cur = nx
	return out


## 點方塊 i 會撞到誰（串滑出時看最前面那塊）；路是通的回傳 -1
func tap_blocker(i: int) -> int:
	return blocker_of(int(train_of(i).back()) if train_exit else i)


## 這一下點方塊 i 會不會滑出（串滑出時看最前面那塊；鎖住、撞牆都算不會）
func tap_ok(i: int) -> bool:
	if not is_alive(i) or is_locked(i):
		return false
	if train_exit and partner[i] < 0:
		return blocker_of(int(train_of(i).back())) < 0
	return can_exit(i)


## 連鎖要自動滑出哪一塊：路是通的、不綁定、不是彩虹（彩虹不進托盤）；
## 同色模式只挑剛消掉的顏色、而且托盤至少留 1 格；補對模式只挑滑進去會直接消除的（同色優先）。
## 同條件挑最上面、再來最左邊，玩家看得出是哪一塊。沒有回傳 -1
func react_target(last_color: int) -> int:
	var best := -1
	var best_key := 0
	for t in pos.size():
		if not is_alive(t) or partner[t] >= 0 or kind[t] == Kind.RAINBOW or not can_exit(t):
			continue
		var c := current_color(t)
		var pref := 0
		if chain_react == 1:
			if c != last_color or buffer.size() >= capacity - 1:
				continue
		else:
			var tmp := buffer.duplicate()
			var left := buffer_rule == "side" and current_dir(t) == 3
			buffer_push(tmp, c, buffer_rule, left)
			if clear_slots(tmp, c, buffer_rule, left).is_empty():
				continue
			pref = 0 if c == last_color else 1
		var key := pref * 1000000 + pos[t].y * 1000 + pos[t].x
		if best < 0 or key < best_key:
			best = t
			best_key = key
	return best


## 托盤裡有幾「對」（再一個就能消）：group 看每色是否有 2 個；line／side 看相鄰兩格同色的數量
static func pair_count(buf: Array[int], rule: String) -> int:
	var n := 0
	if rule == "group":
		var cnt := {}
		for c in buf:
			cnt[c] = int(cnt.get(c, 0)) + 1
		for c in cnt:
			if int(cnt[c]) >= 2:
				n += 1
		return n
	for k in range(buf.size() - 1):
		if buf[k] == buf[k + 1]:
			n += 1
	return n


## 托盤策略提示（2026-12-17）：{} 或
##   {kind: "pair", slots: [兩格], next: 第三個會放到哪一格, color}  再一個同色就消
##   {kind: "split", slots: [左格, 右格]}  一排式規則：剛放進去的不同色，把前面湊好的一對隔開了
static func tray_note(buf: Array, rule: String) -> Dictionary:
	var n := buf.size()
	if rule == "group":
		for k in range(n - 1, 0, -1):
			if buf[k] == buf[k - 1]:
				return {"kind": "pair", "slots": [k - 1, k], "next": k + 1, "color": buf[k]}
		return {}
	if n >= 2 and buf[n - 1] == buf[n - 2]:
		return {"kind": "pair", "slots": [n - 2, n - 1], "next": n, "color": buf[n - 1]}
	if rule == "side" and n >= 2 and buf[0] == buf[1]:
		return {"kind": "pair", "slots": [0, 1], "next": -1, "color": buf[0]}
	if rule == "line" and n >= 3 and buf[n - 2] == buf[n - 3]:
		return {"kind": "split", "slots": [n - 2, n - 1]}
	return {}


## 過關目標達成了沒（沒有目標 = 要清空盤面，由 alive == 0 判斷）
func goal_met() -> bool:
	match String(goal.get("type", "")):
		"lantern":
			for i in goal["blocks"]:
				if is_alive(int(i)):
					return false
			return true
		"path":
			var x := int(goal["x"])
			for i in pos.size():
				if is_alive(i) and pos[i].x == x:
					return false
			return true
		"collect":
			return collected >= int(goal["n"])
	return false


## 目標進度 [已完成, 需要]（沒有目標回傳 []）
func goal_progress() -> Array:
	match String(goal.get("type", "")):
		"lantern":
			var done := 0
			for i in goal["blocks"]:
				if not is_alive(int(i)):
					done += 1
			return [done, goal["blocks"].size()]
		"path":
			var x := int(goal["x"])
			var total := 0
			var left := 0
			for i in pos.size():
				if pos[i].x == x:
					total += 1
					if is_alive(i):
						left += 1
			return [total - left, total]
		"collect":
			return [mini(collected, int(goal["n"])), int(goal["n"])]
	return []


func is_goal_block(i: int) -> bool:
	return String(goal.get("type", "")) == "lantern" and i in goal["blocks"]


## 完美過關：盤面清空時暫存區也消光了
func perfect() -> bool:
	return state == State.WON and buffer.is_empty()


## 一塊滑出：移出盤面、放進暫存區、檢查消除（buffer_before = 放進去之後、消除之前）
func _exit_one(i: int, exit_dir: int, c: int) -> Dictionary:
	alive &= ~(1 << i)
	moves += 1
	var res := {"type": "exit", "block": i, "color": c, "dir": exit_dir, "slot": -1, "buffer_before": buffer.duplicate(),
		"cleared": false, "cleared_slots": [], "rainbow": kind[i] == Kind.RAINBOW, "rotated": _has_rotator}
	if kind[i] != Kind.RAINBOW:
		var left := buffer_rule == "side" and exit_dir == 3
		res["slot"] = buffer_push(buffer, c, buffer_rule, left)
		res["buffer_before"] = buffer.duplicate()
		var cleared_slots: Array[int] = clear_slots(buffer, c, buffer_rule, left)
		res["cleared_slots"] = cleared_slots
		res["cleared"] = not cleared_slots.is_empty()
		if res["cleared"] and String(goal.get("type", "")) == "collect" and c == int(goal["color"]):
			collected += 1
		for k in range(cleared_slots.size() - 1, -1, -1):
			buffer.remove_at(cleared_slots[k])
	res["buffer_after"] = buffer.duplicate()
	return res


## 道具「暫存區 +1 格」：每次挑戰限用一次。若剛好因暫存區滿而失敗，會回到遊戲中
func expand_buffer() -> bool:
	if slot_expanded:
		return false
	slot_expanded = true
	capacity += 1
	if state == State.LOST and lose_reason == "buffer" and buffer.size() < capacity:
		state = State.PLAYING
		lose_reason = ""
	return true


## 星數：過關時剩幾顆愛心（撞牆 0／1／2 次 → 3／2／1 星），撤銷退回來的愛心不算；過關至少 1 星
## 2026-12-08：開了 chain_star 的關卡，第 3 顆星還要至少連消一次
## 2026-12-13：連消條件改看連擊（best_streak ≥ STAR_STREAK），和新的連擊規則一致（原本看 best_chain 太難達成）
func stars() -> int:
	if state != State.WON:
		return 0
	var n := maxi(1, hearts - refunded)
	return 2 if chain_star and n >= 3 and best_streak < STAR_STREAK else n


## 主線第 n 關的第 3 顆星要不要看連消：第 6 關起，而且這關確定有「不撞牆又連消」的走法
## （內建解本身就有，或 tools/chain_check.gd 找到後在關卡檔標了 "chain": true）
static func chain_star_level(d: Dictionary, n: int) -> bool:
	return n >= CHAIN_FROM and (bool(d.get("chain", false)) or chain_feasible(d))


## 這關照內建解走一次會不會出現連消（會 = 一定做得到，第 3 顆星才加連消條件）
static func chain_feasible(d: Dictionary) -> bool:
	var sol: Array = d.get("solution", [])
	if sol.is_empty():
		return false
	var b = load("res://scripts/proto_a/a_board.gd").new()
	b.load_level(d)
	b.train_exit = true  # 2026-12-13：照正式規則模擬
	for i in sol:
		if b.state != State.PLAYING or String(b.tap(int(i)).get("type", "")) != "exit":
			return false
	return b.state == State.WON and b.best_streak >= STAR_STREAK


func can_undo() -> bool:
	return not history.is_empty()


## 撤銷上一步（包含撞牆扣掉的愛心、以及導致失敗的那一步）。退回的愛心記在 refunded，星數會扣掉；撞牆次數不退
func undo() -> bool:
	if history.is_empty():
		return false
	var s: Dictionary = history.pop_back()
	alive = s["alive"]
	buffer = s["buffer"]
	refunded += maxi(0, int(s["hearts"]) - hearts)
	hearts = s["hearts"]
	moves = s["moves"]
	chain = int(s.get("chain", 0))
	best_chain = int(s.get("best_chain", 0))
	chain_bonus = int(s.get("chain_bonus", 0))
	streak = int(s.get("streak", 0))
	best_streak = int(s.get("best_streak", 0))
	_streak_idle = int(s.get("streak_idle", 0))
	max_clears = int(s.get("max_clears", 0))
	collected = int(s.get("collected", 0))
	state = s["state"]
	lose_reason = s["lose_reason"]
	if gravity:
		settle()
	return true


func _snapshot() -> Dictionary:
	return {"alive": alive, "buffer": buffer.duplicate(), "hearts": hearts, "bumps": bumps, "moves": moves, "chain": chain, "best_chain": best_chain, "chain_bonus": chain_bonus, "streak": streak, "best_streak": best_streak, "streak_idle": _streak_idle, "max_clears": max_clears, "collected": collected, "state": state, "lose_reason": lose_reason}


## 托盤多燙：0 還好、1 開始升溫（剩 2 格）、2 危險（剩最後 1 格或滿了）
static func tray_heat(filled: int, cap: int) -> int:
	if filled >= cap - 1:
		return 2
	return 1 if filled >= cap - 2 else 0


## 把顏色 c 放進暫存區，回傳放入的位置。
## line／side 放最右邊（side 且 left = true 時放最左邊）；group：排在同色旁邊
static func buffer_push(buf: Array[int], c: int, rule: String, left: bool = false) -> int:
	if rule == "side" and left:
		buf.insert(0, c)
		return 0
	var at := buf.size()
	if rule == "group":
		for k in range(buf.size() - 1, -1, -1):
			if buf[k] == c:
				at = k + 1
				break
	buf.insert(at, c)
	return at


## 剛放入顏色 c 之後，哪些格子會被消除（由小到大）；不消除回傳空陣列。
## line／side：只有剛放入那一端連續 3 個同色；group：任何 3 個同色（同色本來就排在一起）
static func clear_slots(buf: Array[int], c: int, rule: String, left: bool = false) -> Array[int]:
	var out: Array[int] = []
	var n := buf.size()
	if rule == "side" and left:
		if n >= MATCH and buf[0] == c and buf[1] == c and buf[2] == c:
			out = [0, 1, 2]
		return out
	if rule == "line" or rule == "side":
		if n >= MATCH and buf[n - 1] == c and buf[n - 2] == c and buf[n - 3] == c:
			out = [n - 3, n - 2, n - 1]
		return out
	for k in n:
		if buf[k] == c:
			out.append(k)
	if out.size() < MATCH:
		out.clear()
	else:
		out = out.slice(0, MATCH)
	return out


## 暫存區某一端連續同色 c 的數量（0～2），模擬玩家用來判斷「再一個就消」
static func run_of(buf: Array[int], c: int, rule: String, left: bool = false) -> int:
	if rule == "group":
		return buf.count(c)
	var r := 0
	if rule == "side" and left:
		for k in buf.size():
			if buf[k] != c:
				break
			r += 1
		return r
	for k in range(buf.size() - 1, -1, -1):
		if buf[k] != c:
			break
		r += 1
	return r


## 尾盤自動連飛收尾：剩下 <= 6 塊、無特殊機制且必定可清盤時，回傳依序點擊的方塊編號；否則回傳 []
func auto_finish_order() -> Array[int]:
	var out: Array[int] = []
	var rem := remaining()
	if state != State.PLAYING or rem <= 0 or rem > 6 or gravity or not goal.is_empty():
		return out
	for i in pos.size():
		if is_alive(i) and not (kind[i] in [Kind.NORMAL, Kind.RAINBOW]):
			return out
	var sim = get_script().new()
	sim.width = width
	sim.height = height
	sim.num_colors = num_colors
	sim.buffer_rule = buffer_rule
	sim.pos = pos.duplicate()
	sim._grid = _grid.duplicate()  # 2026-12-23：漏了這行，試算時找不到擋路的方塊，串滑出會無限迴圈、遊戲卡死（第 2 關就會）
	sim.color = color.duplicate()
	sim.dir = dir.duplicate()
	sim.kind = kind.duplicate()
	sim.param = param.duplicate()
	sim.path_mask = path_mask.duplicate()
	sim.path4 = path4.duplicate()
	sim.lock_need = lock_need.duplicate()
	sim.partner = partner.duplicate()
	sim.home = home.duplicate()
	sim.alive = alive
	sim.buffer = buffer.duplicate()
	sim.capacity = capacity
	sim.hearts = hearts
	sim.state = State.PLAYING
	sim.train_exit = train_exit
	for _step in 6:
		if sim.state != State.PLAYING:
			break
		var pick := -1
		for i in sim.pos.size():
			if not sim.can_exit(i):
				continue
			if sim.kind[i] == Kind.RAINBOW or sim.current_color(i) in sim.buffer:
				pick = i
				break
			if pick < 0:
				pick = i
		if pick < 0:
			return []
		var res: Dictionary = sim.tap(pick)
		if String(res.get("type", "")) != "exit":
			return []
		out.append(pick)
	return out if sim.state == State.WON else ([] as Array[int])
