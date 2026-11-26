extends SceneTree
## 產生每日挑戰的搜尋結果表（scripts/core/daily_table.gd 用）：
## godot --headless --path . --script res://tools/daily_table.gd -- --from=2026-11-01 --days=60 --out=<json 路徑>
## 多開幾個分段並行跑，最後用 tools/daily_table_merge.py 合併成 daily_table.gd

const Daily = preload("res://scripts/core/daily.gd")
const Dates = preload("res://scripts/core/dates.gd")


func _init() -> void:
	var from := "2026-11-01"
	var days := 30
	var out := "user://daily_rows.json"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--from="):
			from = a.substr(7)
		elif a.begins_with("--days="):
			days = int(a.substr(7))
		elif a.begins_with("--out="):
			out = a.substr(6)
	var rows := {}
	var d := from
	for i in days:
		var t0 := Time.get_ticks_msec()
		var f := Daily.find(d)
		rows[d] = f
		print("%s %s %d ms" % [d, str(f), Time.get_ticks_msec() - t0])
		d = Dates.add_days(d, 1)
	var fa := FileAccess.open(out, FileAccess.WRITE)
	fa.store_string(JSON.stringify(rows))
	fa.close()
	quit()
