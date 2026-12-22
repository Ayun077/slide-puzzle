extends SceneTree
## 量「提示」每按一次要算多久（跟遊戲用同一個 hint_from；--known=0 不給內建解法，量最壞情況）
##   godot --headless --path . --script res://tools/hint_time.gd -- --from=1 --to=100 [--proto=a]
func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.split("=")[1]
	return d
func _init() -> void:
	var B = load("res://scripts/proto_a/a_board.gd")
	var S = load("res://scripts/proto_a/a_solver.gd")
	var L = load("res://scripts/core/level_library.gd")
	var C = load("res://scripts/core/chapter_boss.gd")
	var p := _arg("proto", "a")
	for n in range(int(_arg("from", "1")), int(_arg("to", "100")) + 1):
		var d: Dictionary = L.load_level(p, n)
		if C.is_boss(p, n):
			d = C.prepare(d, n)
		var worst := 0
		var ab := 0
		var good := 0
		var tot := 0
		for r in 3:
			var b = B.new()
			b.load_level(d)
			b.train_exit = true
			var rng := RandomNumberGenerator.new()
			rng.seed = n * 100 + r
			for k in 4:
				var ok := []
				for i in b.block_count():
					if b.tap_ok(i):
						ok.append(i)
				if ok.is_empty() or b.state != 0:
					break
				b.tap(ok[rng.randi() % ok.size()])
				if b.state != 0:
					break
				var t := Time.get_ticks_msec()
				var res: Dictionary = S.new().hint_from(b, [d.get("solution", [])] if _arg("known", "1") == "1" else [])
				t = Time.get_ticks_msec() - t
				worst = maxi(worst, t)
				tot += 1
				if res["aborted"]:
					ab += 1
					if _arg("verify", "") != "":  # 不限時再搜一次：是真的無解，還是漏掉了
						var full: Dictionary = S.new().solve_from(b, 300000)
						print("    核對 %s%d：%s" % [p, n, "漏掉，其實有解" if full["solvable"] else ("30 萬步還是沒有" if full["aborted"] else "真的無解")])
				elif res["solvable"]:
					good += 1
		print("%s%d 最久 %d ms，有解 %d、確定無解 %d、算不出來 %d" % [p, n, worst, good, tot - good - ab, ab])
	quit()
