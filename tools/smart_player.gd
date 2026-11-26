extends SceneTree
## 聰明自動玩家跑主線 70 關（含頭目關加裝技能後的版本），和舊的貪婪玩家比較過關率。
## godot --headless --path . --script res://tools/smart_player.gd -- [--runs=200] [--out=<md 路徑>]
## 看有沒有「萬能攻略」：聰明玩家過關率很高的關卡太好破，可以考慮重做。

const LevelLib = preload("res://scripts/core/level_library.gd")
const ChapterBoss = preload("res://scripts/core/chapter_boss.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const SmartPlay = preload("res://scripts/core/smart_play.gd")


func _init() -> void:
	var runs := 200
	var out := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--runs="):
			runs = int(a.substr(7))
		elif a.begins_with("--out="):
			out = a.substr(6)
	var total := LevelLib.count("a")
	var rows: Array[String] = []
	var ch_sum := {}
	var easy: Array[String] = []
	var t0 := Time.get_ticks_msec()
	for n in range(1, total + 1):
		var lv := LevelLib.load_level("a", n)
		if ChapterBoss.is_boss("a", n):
			lv = ChapterBoss.prepare(lv, n)
		var sv := ASolver.new()
		sv.setup(lv)
		var greedy := sv.greedy_win_rate(runs, 11)
		var sp := SmartPlay.new()
		sp.setup(lv)
		var smart: Dictionary = sp.win_rate(runs, 11, true)
		var ch := (n - 1) / 10 + 1
		if not ch_sum.has(ch):
			ch_sum[ch] = [0.0, 0.0, 0]
		ch_sum[ch][0] += greedy
		ch_sum[ch][1] += float(smart["win"])
		ch_sum[ch][2] += 1
		var tag := "頭目" if ChapterBoss.is_boss("a", n) else ""
		rows.append("| %d | %s | %d | %.0f%% | %.0f%% | %.0f%% |" % [n, tag, sv.n, greedy * 100.0, float(smart["win"]) * 100.0, float(smart["clear"]) * 100.0])
		if float(smart["win"]) >= 0.8:
			easy.append(str(n))
		print("%2d %-2s 方塊 %2d  貪婪 %5.1f%%  聰明 %5.1f%%（盤面清空 %5.1f%%）" % [n, tag, sv.n, greedy * 100.0, float(smart["win"]) * 100.0, float(smart["clear"]) * 100.0])
	var md := "# 聰明自動玩家 vs 貪婪玩家（每關 %d 次）\n\n" % runs
	md += "由 `tools/smart_player.gd` 產生。聰明玩家規則見 `scripts/core/smart_play.gd`；頭目關用加裝頭目技能後的版本。\n"
	md += "過關 = 盤面清空且暫存區消光（解題器標準）；「盤面清空」= 遊戲裡算過關但可能沒完美。\n\n"
	md += "## 各章平均\n\n| 章 | 貪婪 | 聰明 |\n|---|---|---|\n"
	var chs := ch_sum.keys()
	chs.sort()
	for ch in chs:
		var v: Array = ch_sum[ch]
		md += "| %d | %.0f%% | %.0f%% |\n" % [ch, v[0] / v[2] * 100.0, v[1] / v[2] * 100.0]
	md += "\n聰明玩家過關率 ≥ 80%% 的關卡：%s\n\n" % ("、".join(easy) if not easy.is_empty() else "無")
	md += "## 每關\n\n| 關 | | 方塊 | 貪婪 | 聰明 | 聰明（盤面清空） |\n|---|---|---|---|---|---|\n"
	md += "\n".join(rows) + "\n"
	print(md.substr(0, md.find("## 每關")))
	print("用時 %.1f 秒" % ((Time.get_ticks_msec() - t0) / 1000.0))
	if out != "":
		var f := FileAccess.open(out, FileAccess.WRITE)
		f.store_string(md)
		f.close()
	quit()
