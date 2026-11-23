extends Node
## 自動截圖：輸出到 docs/screenshots/
##   godot --path . -- --screenshots
## （需要有畫面的模式，無畫面模式不會真的繪圖）

const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const BBot = preload("res://scripts/proto_b/b_bot.gd")
const Dates = preload("res://scripts/core/dates.gd")
const OUT := "res://docs/screenshots/"
const SIZE := Vector2i(720, 1280)

var _sv: SubViewport


func _ready() -> void:
	SaveData.enabled = false
	I18n.set_language("zh", false)  # 截圖預設繁中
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
	# ---------- 主畫面（原型 B 已從選單移除，docs/screenshots/b*.png 保留為里程碑 1 紀錄） ----------
	Session.open_select = ""
	await _new_view("res://scenes/main_menu.tscn")
	await _shot("m0_main_menu")

	# ---------- 每日挑戰與排行榜（用 2026-11-22 固定日期，截圖可重現） ----------
	const Daily = preload("res://scripts/core/daily.gd")
	SaveData.store.data["daily"] = {"records": {"2026-11-20": {"score": 380000, "hearts": 3, "ms": 1000}, "2026-11-21": {"score": 290000, "hearts": 2, "ms": 1000}}, "streak": 2, "best_streak": 5, "last_date": "2026-11-21", "tries": {}}
	var today := "2026-11-22"
	DirAccess.remove_absolute(ProjectSettings.globalize_path("user://screenshot_mock_lb.json"))
	Leaderboard.service = load("res://scripts/core/mock_leaderboard.gd").new("user://screenshot_mock_lb.json")
	Session.daily_cache = {"date": Dates.today_utc(), "level": Daily.make(Dates.today_utc())}
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_daily()
	await _frames(4)
	await _shot("d1_daily_page")
	Session.daily = {"date": today, "level": Daily.make(today)}
	g = await _new_view("res://scenes/game_a.tscn")
	sol = g.level["solution"]
	for k in 10:
		await g._on_tap(int(sol[k]))
	await _shot("d2_daily_playing")
	g._start_ms -= 95000  # 自動點太快，模擬正常玩家的用時
	for k in range(10, sol.size()):
		await g._on_tap(int(sol[k]))
	await _frames(30)
	await _shot("d3_daily_result")
	Session.daily = {}
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_leaderboard("daily")
	await _frames(6)
	await _shot("d4_leaderboard")
	# ---------- 章節地圖、新方塊、教學卡、小木屋、貼紙簿 ----------
	Session.daily = {}
	Session.custom = {}
	Session.open_select = ""
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_map()
	await _frames(6)
	await _shot("c1_chapter_map")
	SaveData.store.data["seen_intro"] = []
	Session.proto = "a"
	Session.level = 5
	g = await _new_view("res://scenes/game_a.tscn")
	await _frames(10)
	await _shot("c2_intro_lock")
	SaveData.store.data["seen_intro"] = ["side", "lock", "question", "rotator", "rainbow"]
	Session.level = 40
	g = await _new_view("res://scenes/game_a.tscn")
	sol = g.level["solution"]
	for k in 6:
		await g._on_tap(int(sol[k]))
	await _shot("c3_level40_special_blocks")
	SaveData.store.data["cabin"] = ["rug", "plant", "chair", "table", "lamp", "clock", "window", "frame", "bookshelf", "bed", "fireplace", "cat"]
	SaveData.store.data["gold"] = 260
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_cabin()
	await _frames(6)
	await _shot("c4_cabin")
	SaveData.store.data["cabin"] += ["flowers", "fence", "mailbox", "logs", "tree", "lanterns", "campfire", "pond", "tent", "dog"]
	menu.show_cabin("out")
	await _frames(6)
	await _shot("c4b_campsite")
	menu.show_cabin("in")
	# 商店與主題、方塊造型
	const Products = preload("res://scripts/core/products.gd")
	SaveData.store.data["shop"] = Products.default_shop()
	SaveData.store.data["gold"] = 2600
	menu.show_store()
	await _frames(6)
	await _shot("s1_store_top")
	Products.grant(SaveData.store, "xmas")
	Products.grant(SaveData.store, "candy")
	Products.equip(SaveData.store, "candy")
	menu.show_store()
	await _frames(4)
	var sc: ScrollContainer = menu._content.get_child(menu._content.get_child_count() - 1)
	sc.scroll_vertical = 1250
	await _frames(6)
	await _shot("s2_store_goods")
	sc.scroll_vertical = 2400
	await _frames(6)
	await _shot("s3_store_skins")
	for th in ["xmas", "sakura", "halloween"]:
		Products.grant(SaveData.store, th)
		Products.equip(SaveData.store, th)
		menu.show_cabin("in")
		await _frames(30)
		await _shot("s4_theme_%s_in" % th)
		menu.show_cabin("out")
		await _frames(30)
		await _shot("s4_theme_%s_out" % th)
	for sk in ["candy", "yarn", "cookie", "gem"]:
		Products.grant(SaveData.store, sk)
		Products.equip(SaveData.store, sk)
		Session.proto = "a"
		Session.level = 12
		SaveData.store.data["attempts"] = {"date": "", "used": {}, "bonus": {}}
		var gs = await _new_view("res://scenes/game_a.tscn")
		await _frames(6)
		await _shot("s5_skin_%s" % sk)
	SaveData.store.data["shop"] = Products.default_shop()
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_cabin("in")
	SaveData.store.data["stickers"] = ["first_clear", "clear_10", "stars_10", "daily_1", "artist", "cabin_5"]
	menu.show_gallery()
	await _frames(6)
	await _shot("c5_gallery_stickers")
	menu.show_main()
	await _frames(6)
	await _shot("c6_main_menu")
	# ---------- 多語言 ----------
	for code in ["en", "ja", "es"]:
		I18n.set_language(code, false)
		Session.open_select = ""
		await _new_view("res://scenes/main_menu.tscn")
		await _shot("i18n_%s_main" % code)
	I18n.set_language("en", false)
	Session.daily = {}
	Session.custom = {}
	Session.proto = "a"
	Session.level = 3
	g = await _new_view("res://scenes/game_a.tscn")
	sol = g.level["solution"]
	for k in sol.size():
		await g._on_tap(int(sol[k]))
	await _frames(40)
	await _shot("i18n_en_clear")
	I18n.set_language("zh", false)


func _bot_moves(g, rng: RandomNumberGenerator, n: int) -> void:
	for k in n:
		if g.board.state != 0:
			return
		var mv := BBot.choose(g.board, rng, 1.0)
		if mv.x < 0:
			return
		await g._on_drop(mv.x, mv.y)
