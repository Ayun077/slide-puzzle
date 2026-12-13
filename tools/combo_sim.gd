extends SceneTree
## 連消改版模擬（2026-12-09；2026-12-13 第四版改成比較連擊規則的寬鬆程度）：亂按和會規劃的玩家差多少。
##   godot --headless --path . --script res://tools/combo_sim.gd -- [--runs=4] [--weeks=30] [--only=main|endless] [--out=<md>]
## 主線：levels/a 全部關卡，每關亂按 runs 次、會規劃 runs/2 次（至少 1 次）
## 無限：weeks 個不同的週代號，每週兩種玩家各一局（最多 200 排）
## 會規劃的玩家：每個能滑出的方塊都在複製的盤面上試點一次，看消除、托盤有幾對、托盤多滿、下一步能不能消來打分。
## 全部只用帶種子的亂數，同樣參數結果固定。

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const EB = preload("res://scripts/proto_a/a_endless_board.gd")

## 2026-12-13 第四版：串滑出、連鎖都已上線（主線 react 0、無限 react 2），這裡只比連擊規則的寬鬆程度。
## gap = 幾步沒消除還不算斷、pair = 托盤多一對也不算斷
const CONFIGS := [
	{"name": "上線中（連擊要連續消除）", "gap": 0, "pair": false},
	{"name": "寬限 1 步（定案）", "gap": 1, "pair": false},
	{"name": "寬限 2 步", "gap": 2, "pair": false},
	{"name": "多一對不算斷", "gap": 0, "pair": true},
	{"name": "多一對＋寬限 1 步", "gap": 1, "pair": true},
	{"name": "多一對＋寬限 2 步", "gap": 2, "pair": true},
	{"name": "多一對＋寬限 3 步", "gap": 3, "pair": true},
]


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _flags(b, cfg: Dictionary, endless: bool) -> void:
	b.train_exit = true          # 已上線
	b.chain_react = 2 if endless else 0  # 連鎖（補對）只有無限模式
	b.streak_gap = int(cfg["gap"])
	b.streak_pair = bool(cfg["pair"])


## 把目前盤面複製成一個新的 ABoard（只留還在的方塊，顏色、方向、引信換算成現在的值）。回傳 [複本, 原編號 → 複本編號]
func _copy(b) -> Array:
	var blocks := []
	var map := {}
	for i in b.block_count():
		if not b.is_alive(i):
			continue
		var pr: int = b.param[i]
		if b.kind[i] == ABoard.Kind.BOMB:
			pr = b.fuse_left(i)
		map[i] = blocks.size()
		blocks.append([b.pos[i].x, b.pos[i].y, b.current_color(i), b.current_dir(i), b.kind[i], pr])
	var c = ABoard.new()
	c.load_level({"width": b.width, "height": b.height, "colors": b.num_colors, "blocks": blocks, "gravity": b.gravity, "buffer_rule": b.buffer_rule})
	c.buffer = b.buffer.duplicate()
	c.capacity = b.capacity
	c.hearts = b.hearts
	c.train_exit = b.train_exit
	c.chain_react = b.chain_react
	c.streak_gap = b.streak_gap
	c.streak_pair = b.streak_pair
	return [c, map]


func _legal(b) -> Array[int]:
	var out: Array[int] = []
	for i in b.block_count():
		if b.tap_ok(i):
			out.append(i)
	return out


## 會規劃的玩家挑哪一塊
func _plan(b, rng: RandomNumberGenerator, endless: bool) -> int:
	var legal := _legal(b)
	if legal.is_empty():
		return -1
	var cp: Array = _copy(b)
	var best := -INF
	var picks: Array[int] = []
	for i in legal:
		var c = _copy(b)[0]  # 每試一塊都用新的複本（編號對照表都一樣）
		var ci: int = cp[1][i]
		var r: Dictionary = c.tap(ci)
		var v := 0.0
		if c.state == ABoard.State.LOST:
			v = -10000.0
		elif c.alive == 0:
			v = 5000.0 if c.buffer.is_empty() else (2000.0 if not endless else 300.0)
		else:
			v += 100.0 * int(r.get("clears", 0))
			v += 25.0 * ABoard.pair_count(c.buffer, c.buffer_rule)
			v -= 12.0 * c.buffer.size()
			var cols := {}
			for x in c.buffer:
				cols[x] = true
			v -= 15.0 * cols.size()
			if c.buffer.size() >= c.capacity - 1:
				v -= 80.0
			var nxt := _legal(c)
			v += 3.0 * nxt.size()
			for j in nxt:
				var tmp: Array[int] = c.buffer.duplicate()
				var col: int = c.current_color(j)
				var left: bool = c.buffer_rule == "side" and c.current_dir(j) == 3
				ABoard.buffer_push(tmp, col, c.buffer_rule, left)
				if not ABoard.clear_slots(tmp, col, c.buffer_rule, left).is_empty():
					v += 30.0
					break
			# 快爆的炸彈要先挖
			for k in c.block_count():
				if c.kind[k] == ABoard.Kind.BOMB and c.is_alive(k) and c.fuse_left(k) <= 2:
					v -= 60.0
		if v > best + 0.001:
			best = v
			picks = [i]
		elif v > best - 0.001:
			picks.append(i)
	return picks[rng.randi_range(0, picks.size() - 1)]


func _random(b, rng: RandomNumberGenerator) -> int:
	var legal := _legal(b)
	return -1 if legal.is_empty() else legal[rng.randi_range(0, legal.size() - 1)]


## 主線玩一局：回傳 {win, perfect, streak, chain, clears}
func _play_level(d: Dictionary, cfg: Dictionary, smart: bool, rng: RandomNumberGenerator) -> Dictionary:
	var b = ABoard.new()
	b.load_level(d)
	_flags(b, cfg, false)
	var guard := 0
	while b.state == ABoard.State.PLAYING and guard < 500:
		guard += 1
		var i := _plan(b, rng, false) if smart else _random(b, rng)
		if i < 0:
			break
		b.tap(i)
	return {"win": b.state == ABoard.State.WON, "perfect": b.perfect(), "streak": b.best_streak, "chain": b.best_chain, "clears": b.max_clears}


func _play_endless(week: String, cfg: Dictionary, smart: bool, rng: RandomNumberGenerator) -> Dictionary:
	var eb = EB.new()
	_flags(eb, cfg, true)
	eb.start_game(week)
	var guard := 0
	var fevers := 0
	while eb.state == ABoard.State.PLAYING and eb.rows < 200 and guard < 5000:
		guard += 1
		if eb.spawn_due():
			eb.spawn_row()
			continue
		var i := _plan(eb, rng, true) if smart else _random(eb, rng)
		if i < 0:
			break
		if bool(eb.tap(i).get("fever", false)):
			fevers += 1
	return {"rows": eb.rows, "score": eb.score, "streak": eb.best_streak, "combo": eb.best_combo, "clears": eb.max_clears, "taps": guard, "fevers": fevers}


func _avg(a: Array, key: String) -> float:
	var s := 0.0
	for e: Dictionary in a:
		s += float(e[key])
	return s / maxf(1.0, a.size())


func _share(a: Array, key: String, at_least: int) -> float:
	var n := 0
	for e: Dictionary in a:
		if int(e[key]) >= at_least:
			n += 1
	return 100.0 * n / maxf(1.0, a.size())


func _init() -> void:
	var runs := int(_arg("runs", "4"))
	var weeks := int(_arg("weeks", "30"))
	var only := _arg("only", "")
	var out_path := _arg("out", "")
	var lines: Array[String] = []
	var t0 := Time.get_ticks_msec()
	if only != "endless":
		var levels := []
		for n in range(1, 1000):
			var path := "res://levels/a/level_%03d.json" % n
			if not FileAccess.file_exists(path):
				break
			levels.append(JSON.parse_string(FileAccess.get_file_as_string(path)))
		lines.append("## 主線 %d 關（亂按每關 %d 次、會規劃每關 %d 次）" % [levels.size(), runs, maxi(1, runs / 2)])
		lines.append("")
		lines.append("| 規則 | 玩家 | 過關 | 完美 | 平均最大連擊 | 連擊≥3 的局 | 平均最長連續消除點擊 | 單下最多消幾組 |")
		lines.append("|---|---|---|---|---|---|---|---|")
		for cfg: Dictionary in CONFIGS:
			for smart in [false, true]:
				var rng := RandomNumberGenerator.new()
				rng.seed = 20261209 + (1 if smart else 0)
				var res := []
				for d: Dictionary in levels:
					for k in (maxi(1, runs / 2) if smart else runs):
						res.append(_play_level(d, cfg, smart, rng))
				lines.append("| %s | %s | %.0f%% | %.0f%% | %.2f | %.0f%% | %.2f | %.2f |" % [cfg["name"], "會規劃" if smart else "亂按",
					_share(res, "win", 1), _share(res, "perfect", 1), _avg(res, "streak"), _share(res, "streak", 3), _avg(res, "chain"), _avg(res, "clears")])
				print(lines.back())
		lines.append("")
	if only != "main":
		lines.append("## 無限模式（%d 個週代號，每週兩種玩家各一局，最多 200 排）" % weeks)
		lines.append("")
		lines.append("| 規則 | 亂按排數 | 會規劃排數 | 排數倍數 | 亂按分數 | 會規劃分數 | 分數倍數 | 最大連擊（亂按／規劃） | 單下最多消幾組（規劃） | 一局狂熱幾次（亂按／規劃） |")
		lines.append("|---|---|---|---|---|---|---|---|---|---|")
		for cfg: Dictionary in CONFIGS:
			var by := {false: [], true: []}
			for smart in [false, true]:
				var rng := RandomNumberGenerator.new()
				rng.seed = 7700 + (1 if smart else 0)
				for w in weeks:
					by[smart].append(_play_endless("sim-%d" % w, cfg, smart, rng))
			var rr := _avg(by[false], "rows")
			var sr := _avg(by[true], "rows")
			var rs := _avg(by[false], "score")
			var ss := _avg(by[true], "score")
			lines.append("| %s | %.1f | %.1f | %.2f | %.0f | %.0f | %.2f | %.1f／%.1f | %.2f | %.1f／%.1f |" % [cfg["name"], rr, sr, sr / maxf(rr, 0.1), rs, ss, ss / maxf(rs, 0.1),
				_avg(by[false], "streak"), _avg(by[true], "streak"), _avg(by[true], "clears"),
				_avg(by[false], "fevers"), _avg(by[true], "fevers")])
			print(lines.back())
		lines.append("")
	lines.append("（%.0f 秒）" % ((Time.get_ticks_msec() - t0) / 1000.0))
	if out_path != "":
		var f := FileAccess.open(out_path, FileAccess.WRITE)
		f.store_string("\n".join(lines) + "\n")
	print("\n".join(lines))
	quit(0)
