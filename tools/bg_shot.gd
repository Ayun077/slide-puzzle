extends "res://tools/result_shot.gd"
## 關卡背景截圖（2026-12-29）：十種地景、頭目、第 1 關開場，加每日、無限、夜晚、探險、祭典、自製。
## --tool=bg_shot --pixel --out=<資料夾> [--lang=es] [--h=1600] [--modes 只拍各模式]

const LevelLib = preload("res://scripts/core/level_library.gd")

var _h := 1280
var _lang := "zh"


func _ready() -> void:
	SaveData.enabled = false
	AdManager.instant = true
	var args := OS.get_cmdline_user_args()
	for a in args:
		if a.begins_with("--out="):
			_out = a.substr(6).trim_suffix("/") + "/"
		elif a.begins_with("--lang="):
			_lang = a.substr(7)
		elif a.begins_with("--h="):
			_h = int(a.substr(4))
	DirAccess.make_dir_recursive_absolute(_out)
	get_window().mode = Window.MODE_WINDOWED
	get_window().position = Vector2i(-6000, 0)
	I18n.set_language(_lang, false)
	SaveData.store = load("res://scripts/core/save_store.gd").new()
	for k: String in load("res://scripts/ui/game_a.gd").INTROS:
		SaveData.store.data["seen_intro"].append(k)
	SaveData.store.data["seen_intro"].append_array(["ftue_welcome", "name_ask"])
	if not "--modes" in args:
		await _one("l1", 1)  # 第 1 關開場
		SaveData.store.data["seen_intro"].append_array(["opening_l1", "ftue_l1"])
		for lv: int in [8, 18, 28, 38, 48, 58, 68, 78, 88, 98, 20]:
			await _one("l%d" % lv, lv)
	SaveData.store.data["seen_intro"].append_array(["opening_l1", "ftue_l1"])
	var pic: Dictionary = LevelLib.load_level("a", 33)
	Session.daily = {"date": "2026-12-29", "level": pic}
	await _one("daily", 1)
	Session.daily = {}
	Session.endless = {"week": "2026-12-28"}
	await _one("endless", 1)
	Session.endless = {}
	Session.night = {"key": "k", "level": 24}
	await _one("night", 24)
	Session.night = {}
	for fl: int in [3, 14]:
		Session.tower = {"data": pic, "boss": false, "boss_name": "", "floor": fl, "mods": {}}
		await _one("tower%d" % fl, 1)
	Session.tower = {}
	for id: String in ["sakura", "summer", "snow"]:
		Session.festival = {"key": id + "-2026", "idx": 0, "level": 14}
		await _one("fest_" + id, 14)
	Session.festival = {}
	Session.custom = {"name": "ABC", "level": pic, "index": 0}
	await _one("custom", 1)
	Session.custom = {}
	print("完成")
	get_tree().quit()


func _one(name: String, lv: int) -> void:
	var t0 := Time.get_ticks_msec()
	var g: Node = await _open("res://scenes/game_a.tscn", lv)
	_sv.size = Vector2i(720, _h)
	if _h != 1280:  # 畫面大小要在建立關卡之前就定好
		g.queue_free()
		g = load("res://scenes/game_a.tscn").instantiate()
		_sv.add_child(g)
		await _wait(0.9)
	print("%s 開關卡 %d ms" % [name, Time.get_ticks_msec() - t0])
	if g._overlay:
		g._close_overlay()
	if name == "l1":
		await _shot(_lang + "_l1_open")
		await _wait(3.0)
	for b in (g.level.get("solution", []) as Array).slice(0, 3):
		g.view.tapped.emit(int(b))
		await _wait(0.5)
	await _wait(0.6)
	await _shot("%s_%s" % [_lang, name])
