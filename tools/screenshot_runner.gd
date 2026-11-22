extends Node
## 自動截圖：每個原型 5 張，輸出到 docs/screenshots/
##   godot --path . -- --screenshots
## （需要有畫面的模式，無畫面模式不會真的繪圖）

const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const BBot = preload("res://scripts/proto_b/b_bot.gd")
const OUT := "res://docs/screenshots/"
const SIZE := Vector2i(720, 1280)

var _sv: SubViewport


func _ready() -> void:
	SaveData.enabled = false
	SaveData.store.data["attempts"] = {"date": "", "used": {}, "bonus": {}}  # 截圖不受每日次數影響
	AdManager.instant = true
	Engine.time_scale = 3.0
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT))
	await _run_all()
	Engine.time_scale = 1.0
	print("截圖完成")
	get_tree().quit(0)


func _new_view(scene_path: String) -> Node:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	_sv = SubViewport.new()
	_sv.size = SIZE
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_sv.transparent_bg = false
	add_child(_sv)
	var scene: Node = load(scene_path).instantiate()
	_sv.add_child(scene)
	await _frames(4)
	return scene


func _frames(n: int) -> void:
	for k in n:
		await get_tree().process_frame


func _shot(name: String) -> void:
	await _frames(3)
	await RenderingServer.frame_post_draw
	var img := _sv.get_texture().get_image()
	img.save_png(ProjectSettings.globalize_path(OUT + name + ".png"))
	print("  已存 ", name)


func _run_all() -> void:
	# ---------- 原型 A ----------
	Session.open_select = "a"
	await _new_view("res://scenes/main_menu.tscn")
	await _shot("a1_level_select")

	Session.proto = "a"
	Session.level = 1
	var g = await _new_view("res://scenes/game_a.tscn")
	await _shot("a2_level01_start")
	var sol: Array = g.level["solution"]
	for k in mini(4, sol.size()):
		await g._on_tap(int(sol[k]))
	# 按住（尚未放開）時的浮起＋路線預覽
	g.view.pressed_block = int(sol[4])
	g.view.queue_redraw()
	await _shot("a3_level01_press_preview")
	g.view.pressed_block = -1

	Session.level = 17
	g = await _new_view("res://scenes/game_a.tscn")
	sol = g.level["solution"]
	for k in 12:
		await g._on_tap(int(sol[k]))
	await _shot("a4_level17_midgame")

	Session.level = 8
	g = await _new_view("res://scenes/game_a.tscn")
	sol = g.level["solution"]
	for k in sol.size():
		await g._on_tap(int(sol[k]))
	await _frames(60)
	await _shot("a5_level08_clear")

	for i in [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 17]:
		SaveData.store.mark_cleared("a", i)
	var menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_gallery()
	await _frames(4)
	await _shot("a6_gallery")

	const APictures = preload("res://scripts/proto_a/a_pictures.gd")
	const ACustom = preload("res://scripts/proto_a/a_custom.gd")
	Session.edit_index = -1
	var ed = await _new_view("res://scenes/editor_a.tscn")
	ed._paste(APictures.PICTURES[12]["rows"])
	ed._update()
	await _shot("a7_editor")
	SaveData.store.data["custom"] = [
		{"name": "我的小雞", "code": ACustom.encode(APictures.PICTURES[12]["rows"], "我的小雞", "normal")},
		{"name": "紅蘋果", "code": ACustom.encode(APictures.PICTURES[0]["rows"], "紅蘋果", "easy")},
	]
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_custom()
	await _frames(4)
	await _shot("a8_my_levels")

	# ---------- 推動模式 ----------
	Session.open_select = "p"
	await _new_view("res://scenes/main_menu.tscn")
	await _shot("p1_level_select")
	Session.proto = "p"
	Session.level = 3
	g = await _new_view("res://scenes/game_a.tscn")
	sol = g.level["solution"]
	for k in 8:
		await g._on_tap(int(sol[k]))
	await _shot("p2_level03_midgame")
	Session.proto = "a"
	# ---------- 原型 B ----------
	Session.open_select = "b"
	await _new_view("res://scenes/main_menu.tscn")
	await _shot("b1_level_select")

	Session.proto = "b"
	Session.level = 1
	g = await _new_view("res://scenes/game_b.tscn")
	await _shot("b2_level01_start")
	var rng := RandomNumberGenerator.new()
	rng.seed = 3
	await _bot_moves(g, rng, 4)
	await _shot("b3_level01_before_tilt")

	Session.level = 16
	g = await _new_view("res://scenes/game_b.tscn")
	await _bot_moves(g, rng, 13)
	await _shot("b4_level16_midgame")

	Session.level = 2
	g = await _new_view("res://scenes/game_b.tscn")
	await _bot_moves(g, rng, 200)
	await _frames(20)
	await _shot("b5_level02_result")


func _bot_moves(g, rng: RandomNumberGenerator, n: int) -> void:
	for k in n:
		if g.board.state != 0:
			return
		var mv := BBot.choose(g.board, rng, 1.0)
		if mv.x < 0:
			return
		await g._on_drop(mv.x, mv.y)
