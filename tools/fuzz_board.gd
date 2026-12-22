extends SceneTree
## 主線大量亂玩（2026-12-23，只跑規則不開畫面）：找無限迴圈、玩不下去的盤面、自動收尾算錯。
##   godot --headless --path . --script res://tools/fuzz_board.gd -- [--from=1] [--to=100] [--runs=60] [--proto=a]
const LevelLib = preload("res://scripts/core/level_library.gd")
const ChapterBoss = preload("res://scripts/core/chapter_boss.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _init() -> void:
	var proto := _arg("proto", "a")
	var runs := int(_arg("runs", "60"))
	var bad := 0
	var wins := 0
	var autos := 0
	for n in range(int(_arg("from", "1")), int(_arg("to", "100")) + 1):
		print("… %s%d" % [proto, n])  # 卡死時看得出是哪一關
		var lv := LevelLib.load_level(proto, n)
		if ChapterBoss.is_boss(proto, n):
			lv = ChapterBoss.prepare(lv, n)
		var lv_auto := 0
		var lv_win := 0
		for r in runs + 1:
			var rng := RandomNumberGenerator.new()
			rng.seed = n * 1000 + r
			var b := ABoard.new()
			b.load_level(lv)
			b.train_exit = true
			var sol: Array = lv.get("solution", [])
			# r = 0 照內建解法；其餘先照解法走幾步再亂點，走得到尾盤的機會才高
			var follow: int = sol.size() if r == 0 else rng.randi_range(0, sol.size())
			var steps := 0
			while b.state == ABoard.State.PLAYING:
				steps += 1
				if steps > 400:
					bad += 1
					print("✗ %s%d 第 %d 局：超過 400 步沒結束" % [proto, n, r])
					break
				var auto: Array[int] = b.auto_finish_order()
				if not auto.is_empty():
					lv_auto += 1
					for a in auto:
						b.tap(a)
					if b.state != ABoard.State.WON:
						bad += 1
						print("✗ %s%d 第 %d 局：自動收尾 %s 點完沒過關" % [proto, n, r, auto])
					break
				var pick := -1
				while follow > 0 and pick < 0 and not sol.is_empty():
					var idx := sol.size() - follow
					follow -= 1
					if b.is_alive(int(sol[idx])):
						pick = int(sol[idx])
				if pick < 0:
					var ok: Array[int] = []
					for i in b.block_count():
						if b.tap_ok(i):
							ok.append(i)
					if ok.is_empty():
						bad += 1
						print("✗ %s%d 第 %d 局：還在進行，但一塊都點不動（剩 %d 塊）" % [proto, n, r, b.remaining()])
						break
					pick = ok[rng.randi() % ok.size()]
				var res: Dictionary = b.tap(pick)
				if r == 0 and String(res["type"]) == "bump":
					bad += 1
					print("✗ %s%d：照內建解法點會撞牆（%d）" % [proto, n, pick])
			if b.state == ABoard.State.WON:
				lv_win += 1
			elif r == 0:
				bad += 1
				print("✗ %s%d：照內建解法過不了（%s，剩 %d 塊）" % [proto, n, b.lose_reason, b.remaining()])
		wins += lv_win
		autos += lv_auto
	print("亂玩完成：過關 %d 局、自動收尾 %d 次、問題 %d 個" % [wins, autos, bad])
	quit(1 if bad > 0 else 0)
