extends Node
## 量主選單開好之後，每支介面程式檔第一次載入要多久：--tool=load_time --pixel
func _ready() -> void:
	if get_tree().root.has_meta("load_time"):
		return
	get_tree().root.set_meta("load_time", true)
	print("shot 程式開始到主選單出現 %d ms" % Time.get_ticks_msec())
	if "--start" in OS.get_cmdline_user_args():
		get_tree().quit()
		return
	SaveData.enabled = false
	Leaderboard.set_online(false)
	var t := Time.get_ticks_msec()
	var m: Node = load("res://scenes/main_menu.tscn").instantiate()
	add_child(m)
	print("shot 主選單 %d ms" % (Time.get_ticks_msec() - t))
	for k in 30:
		await get_tree().process_frame
	var out := []
	var keep := []
	for dir in ["res://scripts/ui/", "res://scripts/core/"]:
		for f in DirAccess.get_files_at(dir):
			if not f.ends_with(".gd"):
				continue
			var had := ResourceLoader.has_cached(dir + f)
			var t0 := Time.get_ticks_usec()
			keep.append(load(dir + f))
			var ms := (Time.get_ticks_usec() - t0) / 1000
			if ms >= 8:
				out.append([ms, f, had])
	out.sort_custom(func(a, b): return a[0] > b[0])
	for o in out:
		print("shot load ", o)
	get_tree().quit()
