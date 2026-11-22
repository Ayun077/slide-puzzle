extends SceneTree
## 預先生成未來 365 天的每日挑戰，全部驗證有解，輸出難度統計報告 docs/reports/daily_365.md
##   godot --headless --path . --script res://tools/build_daily_report.gd -- [起始日期 YYYY-MM-DD]
## 沒給日期就從今天（UTC）開始。每天都產生兩次比對盤面雜湊，確認可重現。

const Daily = preload("res://scripts/core/daily.gd")
const Dates = preload("res://scripts/core/dates.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")

const DAYS := 365


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var start := Dates.today_utc() if args.is_empty() else String(args[0])
	var t0 := Time.get_ticks_msec()
	var rows := []
	var bad := 0
	var rates := []
	var blocks := []
	var retries := 0
	var pics := {}
	var hashes := {}
	for k in DAYS:
		var date := Dates.add_days(start, k)
		var lv := Daily.make(date)
		if lv.is_empty():
			bad += 1
			rows.append("| %s | — | 產生失敗 | | | |" % date)
			continue
		var again := Daily.make(date)
		var same := Daily.level_hash(lv) == Daily.level_hash(again)
		var s := ASolver.new()
		s.setup(lv)
		var solvable: bool = s.solve(2000000)["solvable"]
		var b := ABoard.new()
		b.load_level(lv)
		for i in lv["solution"]:
			b.tap(int(i))
		var replay := b.state == ABoard.State.WON
		if not (same and solvable and replay):
			bad += 1
		var h := Daily.level_hash(lv)
		hashes[h] = int(hashes.get(h, 0)) + 1
		var rate := float(lv["greedy_win_rate"])
		rates.append(rate)
		blocks.append(lv["blocks"].size())
		retries += int(lv["retry"])
		var pn := String(lv["picture"]["name"])
		pics[pn] = int(pics.get(pn, 0)) + 1
		rows.append("| %s | %s | %d | %.0f%% | %s | %s |" % [date, pn, lv["blocks"].size(), rate * 100.0, "✓" if solvable and replay else "✗", "✓" if same else "✗"])
		if k % 30 == 0:
			print("  %s　已完成 %d / %d" % [date, k + 1, DAYS])
	rates.sort()
	var avg := 0.0
	for r in rates:
		avg += r
	avg /= maxf(1.0, rates.size())
	var md := "# 每日挑戰 365 天預先生成報告\n\n"
	md += "由 `tools/build_daily_report.gd` 產生：%s 起 %d 天（UTC），每日挑戰演算法版本 %d。\n\n" % [start, DAYS, Daily.VERSION]
	md += "- 驗證：每天都經解題器確認有解、預定解實際重播過關，並連續產生兩次比對盤面雜湊\n"
	md += "- 不合格天數：**%d**\n" % bad
	md += "- 重複的盤面：%d 組（同一張圖會重複出現，但箭頭不同）\n" % (DAYS - hashes.size())
	md += "- 需要把種子 +1 重試的次數合計：%d\n" % retries
	md += "- 難度（貪婪玩家過關率，目標 %.0f%%）：平均 %.1f%%、最低 %.1f%%、中位數 %.1f%%、最高 %.1f%%\n" % [
		Daily.TARGET_GREEDY * 100.0, avg * 100.0, rates[0] * 100.0, rates[rates.size() / 2] * 100.0, rates[rates.size() - 1] * 100.0]
	blocks.sort()
	md += "- 方塊數：%d～%d\n" % [blocks[0], blocks[blocks.size() - 1]]
	var pl := []
	for p in pics:
		pl.append("%s %d" % [p, pics[p]])
	md += "- 各圖出現天數：" + "、".join(pl) + "\n\n"
	md += "| 日期 | 圖 | 方塊數 | 貪婪過關率 | 有解 | 可重現 |\n|---|---|---|---|---|---|\n"
	md += "\n".join(rows) + "\n"
	var f := FileAccess.open("res://docs/reports/daily_365.md", FileAccess.WRITE)
	f.store_string(md)
	f.close()
	print("完成：不合格 %d 天（%.1f 秒）" % [bad, (Time.get_ticks_msec() - t0) / 1000.0])
	quit(1 if bad > 0 else 0)
