extends Node
## 主選單 ↔ 關卡來回：換場景要多久、過關畫面的程式還在不在記憶體：--tool=swap_time --pixel
func _swap(path: String) -> void:
	var t := Time.get_ticks_msec()
	get_tree().change_scene_to_file(path)
	for k in 3:
		await get_tree().process_frame
	var a := Time.get_ticks_msec() - t
	if "--drop" in OS.get_cmdline_user_args() and get_tree().root.has_meta("page_pack"):
		get_tree().root.remove_meta("page_pack")  # 對照：不留著會怎樣
	for k in 30:
		await get_tree().process_frame
	t = Time.get_ticks_msec()
	var had := ResourceLoader.has_cached("res://scripts/ui/win_scene.gd")
	load("res://scripts/ui/win_scene.gd")
	print("shot %s 換場景 %d 毫秒；過關畫面%s，載入 %d 毫秒" % [path.get_file(), a, "還在" if had else "已丟掉", Time.get_ticks_msec() - t])


func _ready() -> void:
	if get_tree().root.has_meta("swap_time"):
		return
	get_tree().root.set_meta("swap_time", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	SaveData.store = load("res://scripts/core/save_store.gd").new()
	SaveData.store.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
	await get_tree().process_frame
	reparent(get_tree().root)
	for k in 2:
		await _swap("res://scenes/main_menu.tscn")
		await _swap("res://scenes/game_a.tscn")
	await _swap("res://scenes/main_menu.tscn")
	get_tree().quit()
