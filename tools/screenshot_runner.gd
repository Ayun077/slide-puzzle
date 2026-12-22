extends Node
## 自動截圖：輸出到 docs/screenshots/
##   godot --path . -- --screenshots
## （需要有畫面的模式，無畫面模式不會真的繪圖）

const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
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
	_sv.size = Vector2i(1100, 1280) if "--wide" in OS.get_cmdline_user_args() else SIZE  # --wide：寬螢幕（平板、電腦視窗）
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_sv.transparent_bg = false
	add_child(_sv)
	var scene: Node = load(scene_path).instantiate()
	_sv.add_child(scene)
	await _frames(4)
	if scene.has_method("_end_observe"):
		scene._end_observe(false)  # 截圖直接開始，不等開局看盤面的 3 秒
	return scene


func _frames(n: int) -> void:
	for k in n:
		await get_tree().process_frame


func _shot(name: String, dir: String = OUT) -> void:
	await _frames(3)
	await RenderingServer.frame_post_draw
	var img := _sv.get_texture().get_image()
	img.save_png(ProjectSettings.globalize_path(dir + name + ".png"))
	print("  已存 ", name)


func _run_all() -> void:
	if "--forest" in OS.get_cmdline_user_args():
		await _run_forest()  # 只截 2026-11-23 新增的森林生活畫面
		return
	if "--critters" in OS.get_cmdline_user_args():
		await _run_critters()  # 動物一覽、沙漠主題屋外、人物時裝（2026-11-23）
		return
	if "--pixel-sample" in OS.get_cmdline_user_args():
		await _run_pixel_sample()  # 像素風樣本：前後對照（2026-11-24）
		return
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--lang="):
			await _run_lang(arg.substr(7))  # 某個語言的主要頁面一輪（2026-11-25 英文跑版檢查）
			return
	if "--itch" in OS.get_cmdline_user_args():
		await _run_itch()  # itch.io／入口站頁面用的 5 張宣傳截圖（2026-11-27）
		return
	if "--items" in OS.get_cmdline_user_args():
		await _run_items()  # 主頁、背包・市集、物品圖鑑、森林探險（2026-11-23）
		return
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
	# ---------- 主畫面 ----------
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
	for th in ["halloween", "summer", "xmas", "picnic", "farm", "rainy", "balloon", "mushroom", "beach"]:
		Products.grant(SaveData.store, th)
		Products.equip(SaveData.store, th)
		menu.show_cabin("in")
		await _frames(30)
		await _shot("s4_theme_%s_in" % th)
		menu.show_cabin("out")
		await _frames(30)
		await _shot("s4_theme_%s_out" % th)
	for sk in ["candy", "yarn", "cookie", "gem", "jelly", "ice"]:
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
	await _run_forest()


## 2026-11-23：訪客委託、信箱、通行證、寵物、擴建、章節風景、季節、釣魚、營火之夜、相框與工具盤
func _run_forest() -> void:
	const Products = preload("res://scripts/core/products.gd")
	const CabinItems = preload("res://scripts/core/cabin_items.gd")
	const Visitors = preload("res://scripts/core/visitors.gd")
	const SP = preload("res://scripts/core/season_pass.gd")
	var st = SaveData.store
	st.data["shop"] = Products.default_shop()
	for i in range(1, 71):
		st.mark_cleared("a", i, 3)
	st.data["gold"] = 26000
	st.data["cabin"] = []
	for it in CabinItems.ITEMS:
		st.data["cabin"].append(it["id"])
	for pt in Products.PETS + Products.EXPANSIONS:
		Products.give(st, String(pt["id"]))
	# 委託完成、收到幾封信
	var d := SaveData.today()
	Visitors.state(st, d)
	st.data["visitors"]["done"] = true
	st.data["visitors"]["letters"] = [{"v": "fox", "k": 0, "date": "2026-11-20"}, {"v": "owl", "k": 2, "date": "2026-11-21"}, {"v": "hedgehog", "k": 1, "date": "2026-11-22"}]
	st.data["visitors"]["unread"] = 1
	SP.ensure(st, d)
	SP.add_xp(st, d, 430)
	SP.claim(st, d, "free", 0)
	Session.open_select = ""
	var menu = await _new_view("res://scenes/main_menu.tscn")
	await _frames(10)
	await _shot("f1_main_visitor")
	menu.forest.show_visitor()
	await _frames(10)
	await _shot("f2_visitor_dialog")
	menu.forest._close()
	menu.forest.show_mailbox()
	await _frames(6)
	await _shot("f3_mailbox")
	menu.forest.show_pass()
	await _frames(6)
	await _shot("f4_season_pass")
	# 主題主頁
	Products.give(st, "xmas")
	Products.equip(st, "xmas")
	# 人物、地圖系列背景、日文與簡體中文主頁（2026-11-23；拜訪朋友已移除）
	Products.equip(st, "")
	menu.show_main()
	await _frames(20)
	await _shot("k1_main_people")
	menu.forest.show_character()
	await _frames(30)
	await _shot("k2_character")
	menu.forest._close()
	menu.show_map("a")
	await _frames(10)
	var msc: ScrollContainer = menu._content.get_child(menu._content.get_child_count() - 1)
	for yy in [0, 3200, 6800]:
		msc.scroll_vertical = yy
		await _frames(6)
		await _shot("k3_map_%d" % yy)
	menu.show_map("h")
	await _frames(10)
	await _shot("k4_map_hard")
	for code in ["ja", "cn", "en"]:
		I18n.set_language(code, false)
		menu = await _new_view("res://scenes/main_menu.tscn")
		await _frames(10)
		await _shot("k5_main_%s" % code)
	I18n.set_language("zh", false)
	menu = await _new_view("res://scenes/main_menu.tscn")
	Products.equip(st, "xmas")
	# 新增：寵物、沙漠主題、白鬍子、森林探險與其他新畫面
	for pid in ["pet_orangecat", "pet_calico", "pet_shiba", "pet_tiger", "pet_bluesheep", "pet_gorilla", "pet_medjed"]:
		Products.give(st, pid)
	Products.give(st, "desert")
	Products.equip(st, "desert")
	Products.give(st, "cos_beard")
	Products.equip(st, "cos_beard")
	menu.show_main()
	await _frames(20)
	await _shot("n1_main_desert")
	menu.show_cabin("out")
	await _frames(20)
	await _shot("n2_cabin_pets")
	menu.adventure.show_expedition()
	await _frames(6)
	await _shot("n3_expedition_start")
	const EX = preload("res://scripts/core/expedition.gd")
	st.data["expedition"] = {"date": "", "week": "", "best": 0, "run": {}}
	EX.start(st, "2026-11-23", EX.week_of("2026-11-23"))
	EX.win(st, 3)
	EX.win(st, 2)
	menu.adventure.show_expedition()
	await _frames(6)
	await _shot("n4_expedition_run")
	st.data["bag"] = {"resin": 3, "spruce": 1, "specimen_goldfish": 1}
	menu.adventure.show_bag()
	await _frames(6)
	await _shot("n5_bag_market")
	menu.adventure.show_festival()
	await _frames(6)
	await _shot("n6_festival")
	menu.forest.show_character()
	await _frames(20)
	await _shot("n8_character_beard")
	Products.equip(st, "")
	Products.equip(st, "cos_none")
	menu.show_main()
	await _frames(10)
	await _shot("f5_main_theme_xmas")
	for th in ["", "sweets", "halloween", "sakura", "autumn", "summer", "picnic", "farm", "rainy", "balloon", "mushroom", "beach"]:
		if th != "":
			Products.give(st, th)
		Products.equip(st, th)
		menu.show_main()
		await _frames(20)
		await _shot("h_main_%s" % (th if th != "" else "default"))
	Products.equip(st, "xmas")
	Products.give(st, "set_xmas")
	menu.show_cabin("in")
	await _frames(20)
	await _shot("f6_cabin_xmas_set_pets")
	Products.equip(st, "")
	for a in ["out", "attic", "tree", "boat", "lake", "peak", "pier"]:
		menu.show_cabin(a)
		await _frames(20)
		await _shot("f7_area_%s" % a)
	# 季節
	for se in [["2026-04-10", "spring"], ["2026-10-10", "autumn"], ["2027-01-10", "winter"]]:
		menu.show_cabin("out")
		await _frames(2)
		var room = _find_cabin(menu)
		if room:
			room.season = se[1]
			room.weather = "snow" if se[1] == "winter" else ("rain" if se[1] == "spring" else "sun")
		await _frames(20)
		await _shot("f8_season_%s" % se[1])
	# 商店新區塊
	menu.show_store()
	await _frames(4)
	var sc: ScrollContainer = menu._content.get_child(menu._content.get_child_count() - 1)
	for y in [1500, 2700, 5600, 6900, 8000]:
		sc.scroll_vertical = y
		await _frames(6)
		await _shot("f9_store_%d" % y)
	# 釣魚
	menu.show_cabin("out")
	await _frames(4)
	menu.forest._cast_with("")  # 直接拋竿（存檔有魚餌時 start_fishing 會先跳出選魚餌視窗）
	await _frames(6)
	await _shot("g1_fishing_wait")
	var fg: Node = null
	for ch in menu.get_children():
		if ch.get_script() == preload("res://scripts/ui/fishing_game.gd"):
			fg = ch
	fg.choose(0)
	fg._state = "reel"
	await _frames(10)
	await _shot("g2_fishing_reel")
	# 設定（音量滑桿、兌換碼）
	fg.queue_free()
	menu.show_settings()
	await _frames(6)
	await _shot("g3_settings_redeem")
	# 營火之夜＋相框與工具盤
	Products.give(st, "tray_lake")
	Products.equip(st, "tray_lake")
	Products.give(st, "frame_rope")
	Products.equip(st, "frame_rope")
	Session.night = {"key": "2026-11-23", "level": 12}
	var g = await _new_view("res://scenes/game_a.tscn")
	var sol: Array = g.level["solution"]
	for k in 5:
		await g._on_tap(int(sol[k]))
	await _frames(6)
	await _shot("g5_night_level")
	Session.night = {}
	Session.proto = "a"
	Session.level = 45
	st.data["attempts"] = {"date": "", "used": {}, "bonus": {}}
	g = await _new_view("res://scenes/game_a.tscn")
	await _frames(6)
	await _shot("g6_level45_lake_tray")
	sol = g.level["solution"]
	for k in sol.size():
		await g._on_tap(int(sol[k]))
	await _frames(40)
	await _shot("g7_clear_rope_frame")
	Products.equip(st, "tray_wood")
	Products.equip(st, "frame_wood")


func _find_cabin(n: Node) -> Node:
	for c in n.get_children():
		if c.get_script() == preload("res://scripts/ui/cabin_view.gd"):
			return c
		var f := _find_cabin(c)
		if f:
			return f
	return null


## 某個語言的主要頁面（檔名 L_<code>_*）：主頁、每日、小屋屋內外、通行證、背包市集、商店、探險、信箱、人物、圖鑑
func _run_lang(code: String) -> void:
	const Products = preload("res://scripts/core/products.gd")
	const CabinItems = preload("res://scripts/core/cabin_items.gd")
	const SP = preload("res://scripts/core/season_pass.gd")
	var st = SaveData.store
	st.data["shop"] = Products.default_shop()
	for i in range(1, 31):
		st.mark_cleared("a", i, 3)
	st.data["gold"] = 26000
	st.data["cabin"] = []
	for it in CabinItems.ITEMS:
		st.data["cabin"].append(it["id"])
	for pt in Products.PETS + Products.EXPANSIONS:
		Products.give(st, String(pt["id"]))
	for id in ["resin", "spruce", "edelweiss", "star_sand", "specimen_goldfish", "carved_bird", "bait_common", "bait_rare"]:
		st.data["bag"][id] = 2
	var d := SaveData.today()
	SP.ensure(st, d)
	SP.add_xp(st, d, 430)
	I18n.set_language(code, false)
	Session.open_select = ""
	var menu = await _new_view("res://scenes/main_menu.tscn")
	await _frames(6)
	await _shot("L_%s_main" % code)
	var pages := [
		["daily", func(): menu.show_daily()],
		["cabin_in", func(): menu.show_cabin("in")],
		["cabin_out", func(): menu.show_cabin("out")],
		["pass", func(): menu.forest.show_pass()],
		["bag", func(): menu.adventure.show_bag()],
		["store", func(): menu.show_store()],
		["expedition", func(): menu.adventure.show_expedition()],
		["mailbox", func(): menu.forest.show_mailbox()],
		["character", func(): menu.forest.show_character()],
		["map", func(): menu.show_map("a")],
		["settings", func(): menu.show_settings()],
	]
	for pg in pages:
		(pg[1] as Callable).call()
		await _frames(8)
		await _shot("L_%s_%s" % [code, pg[0]])
		_report_wide(menu._content, pg[0])
		# 長頁面再往下捲一張
		var last: Node = menu._content.get_child(menu._content.get_child_count() - 1) if menu._content.get_child_count() > 0 else null
		if last is ScrollContainer and (last as ScrollContainer).get_v_scroll_bar().max_value > 1400:
			(last as ScrollContainer).scroll_vertical = 900
			await _frames(6)
			await _shot("L_%s_%s_2" % [code, pg[0]])
	I18n.set_language("zh", false)


## 跑版檢查：列出最小寬度比畫面內容區還寬的文字元件（不會換行的長字會把整頁撐寬）
func _report_wide(root: Control, page: String) -> void:
	var room: float = SIZE.x - 80.0
	var stack: Array = [root]
	while not stack.is_empty():
		var n: Node = stack.pop_back()
		for ch in n.get_children():
			stack.append(ch)
		if n is Container and (n as Control).is_visible_in_tree() and not n is ScrollContainer:
			# 最深一層「自己比內容區寬」的容器：通常是一排東西加起來太寬
			var cw := (n as Control).get_combined_minimum_size().x
			var child_wide := false
			for ch in n.get_children():
				if ch is Control and (ch as Control).get_combined_minimum_size().x > room:
					child_wide = true
			if cw > room and not child_wide:
				var names := []
				for ch in n.get_children():
					if ch is Control:
						names.append("%s(%d)" % [String(ch.get("text")) if ch.get("text") != null else ch.get_class(), int((ch as Control).get_combined_minimum_size().x)])
				print("  [整排太寬] %s：%s %d px：%s" % [page, n.get_class(), int(cw), ", ".join(names).substr(0, 200)])
		if not (n is Label or n is Button) or not (n as Control).is_visible_in_tree():
			continue
		var c: Control = n
		var w := c.get_combined_minimum_size().x
		var wraps: bool = c is Label and ((c as Label).autowrap_mode != TextServer.AUTOWRAP_OFF or (c as Label).clip_text)
		if c is Button and (c as Button).clip_text:
			wraps = true
		# 會撐寬的文字（不換行、不裁切）而且右邊超出畫面，或自己就快跟內容區一樣寬
		if not wraps and w > 40.0 and (c.get_global_rect().end.x > SIZE.x - 30 or w > room * 0.85):
			print("  [太寬] %s：%d px 右緣 %d「%s」" % [page, int(w), int(c.get_global_rect().end.x), String(c.get("text")).substr(0, 60)])


## 物品圖示與物品圖鑑（2026-11-23）
func _run_items() -> void:
	var st = SaveData.store
	for id in ["resin", "spruce", "edelweiss", "star_sand", "specimen_goldfish", "carved_bird", "bait_common", "bait_rare", "bait_gold"]:
		st.data["bag"][id] = 2
	st.data["cabin"].append_array(["rug", "lamp", "fest_snow_lantern", "bottle"])
	st.data["fishing"]["caught"] = {"minnow": 3, "trout": 1, "goldfish": 1}
	var menu = await _new_view("res://scenes/main_menu.tscn")
	await _shot("i1_home")
	menu.adventure.show_bag()
	await _frames(4)
	await _shot("i2_bag_market")
	load("res://scripts/ui/collection_page.gd").new(menu).show()
	await _frames(4)
	await _shot("i3_item_book")
	var sc: ScrollContainer = menu._content.get_child(menu._content.get_child_count() - 1)
	sc.scroll_vertical = 1500
	await _frames(4)
	await _shot("i4_item_book_more")
	menu.adventure.show_expedition()
	await _frames(4)
	await _shot("i5_expedition")
	menu.show_settings()
	await _frames(4)
	var ss: ScrollContainer = menu._content.get_child(menu._content.get_child_count() - 1)
	ss.scroll_vertical = 5000
	await _frames(4)
	await _shot("i6_settings_redeem")
	# 主頁在祭典期間：祭典入口獨立一行，整頁仍不捲動
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.adventure.date_override = "2026-12-22"
	menu.show_main()
	await _frames(4)
	await _shot("i7_home_festival")


## 動物一覽（和人物比大小）、沙漠主題屋外、人物時裝
func _run_critters() -> void:
	const CabinView = preload("res://scripts/ui/cabin_view.gd")
	# 主頁（跳舞猩猩在左邊）與人物頁（時裝預覽、試穿）
	var st = SaveData.store
	st.data["gold"] = 3000
	if not "pet_gorilla" in st.data["shop"]["pets"]:
		st.data["shop"]["pets"].append("pet_gorilla")
	st.data["shop"]["costumes"].append_array(["cos_hoodie", "cos_crown"])
	load("res://scripts/core/products.gd").equip(st, "cos_hoodie")
	var menu = await _new_view("res://scenes/main_menu.tscn")
	await _frames(4)
	await _shot("c0_home_gorilla")
	menu.forest.show_character()
	await _frames(4)
	await _shot("c6_character_outfit")
	menu.forest._ctab = "head"
	menu.forest._pick_costume("cos_witch")
	await _frames(4)
	await _shot("c7_character_try_head")
	menu.forest._set_body("girl")
	menu.forest._try = {}
	menu.forest._ctab = "outfit"
	menu.forest._char_refresh()
	await _frames(4)
	await _shot("c8_character_girl")
	st.data["shop"]["pets"].append_array(["pet_fox", "pet_rabbit", "pet_owl"])
	load("res://scripts/core/products.gd").toggle_pet(st, "pet_owl")
	menu.forest._ctab = "pets"
	menu.forest._char_refresh()
	await _frames(4)
	await _shot("c9_character_pets")
	menu.forest._set_body("")
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu._clear()
	var board := Control.new()
	board.custom_minimum_size = Vector2(640, 1100)
	board.draw.connect(func():
		var Cr = load("res://scripts/ui/critters.gd")
		board.draw_rect(Rect2(Vector2.ZERO, board.size), Color("#cfe8b0"))
		var kinds := ["fox", "rabbit", "owl", "hedgehog", "cat_orange", "calico", "shiba", "tiger", "bluesheep", "gorilla", "medjed"]
		var s := 1280.0 * 0.07  # 屋外寵物的大小（h * 0.07，h 約 1280 的小屋頁）
		for k in kinds.size():
			var c := Vector2(110 + (k % 3) * 210, 200 + (k / 3) * 250)
			Cr.person(board, c + Vector2(-60, 0), s * 0.7, 0.0, 1.0, false, false, {})
			if kinds[k] in ["fox", "rabbit", "owl", "hedgehog"]:
				Cr.draw(board, kinds[k], c + Vector2(40, 0), s * 0.75, 0.0, 1.0, false)
			else:
				Cr.draw_extra(board, kinds[k], c + Vector2(50, 0), s * 0.75, 0.0, 1.0, false)
			board.draw_string(ThemeDB.fallback_font, c + Vector2(-80, 40), kinds[k], HORIZONTAL_ALIGNMENT_LEFT, -1, 20, Color.BLACK))
	menu._content.add_child(board)
	await _frames(4)
	await _shot("c1_critters")
	menu._clear()
	var cv: Control = CabinView.new()
	cv.area = "out"
	cv.cabin_theme = "desert"
	cv.owned = ["tent", "campfire", "fence", "tree", "mailbox"]
	cv.pets = ["pet_shiba", "pet_tiger", "pet_fox"]
	cv.custom_minimum_size = Vector2(640, 420)
	menu._content.add_child(cv)
	var cv2: Control = CabinView.new()
	cv2.area = "out"
	cv2.cabin_theme = "desert"
	cv2.custom_minimum_size = Vector2(640, 210)
	menu._content.add_child(cv2)
	for t in [40.0, 70.0]:
		cv._t = t
		cv2._t = t
		cv.queue_redraw()
		cv2.queue_redraw()
		await _frames(2)
		await _shot("c2_desert_%d" % int(t))
	# 人物時裝一覽（每欄一排）
	menu._clear()
	var gal := Control.new()
	gal.custom_minimum_size = Vector2(640, 1150)
	gal.draw.connect(func():
		var Cr = load("res://scripts/ui/critters.gd")
		var Pr = load("res://scripts/core/products.gd")
		gal.draw_rect(Rect2(Vector2.ZERO, gal.size), Color("#cfe8b0"))
		var n := 0
		for p in Pr.COSTUMES:
			var look := {}
			Pr.apply_costume(look, String(p["id"]))
			var c := Vector2(70 + (n % 5) * 125, 190 + (n / 5) * 190)
			Cr.person(gal, c, 34.0, 0.0, 1.0 if n % 2 == 0 else -1.0, false, false, look)
			gal.draw_string(ThemeDB.fallback_font, c + Vector2(-55, 30), String(p["style"]), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color.BLACK)
			n += 1)
	menu._content.add_child(gal)
	await _frames(4)
	await _shot("c3_costumes")
	# 頭髮放大對照：男生／女生 × 毛線帽、不戴帽子、皇冠、草帽、棒球帽
	menu._clear()
	var hb := Control.new()
	hb.custom_minimum_size = Vector2(640, 1100)
	hb.draw.connect(func():
		var Cr = load("res://scripts/ui/critters.gd")
		hb.draw_rect(Rect2(Vector2.ZERO, hb.size), Color("#cfe8b0"))
		var heads := ["", "bare", "crown", "straw", "cap"]
		for row in 2:
			for k in heads.size():
				var look := {"head": heads[k]}
				if row == 1:
					look["body"] = "girl"
				var c := Vector2(70 + k * 125, 330 + row * 500)
				Cr.person(hb, c, 42.0, 0.5, 1.0 if k % 2 == 0 else -1.0, false, false, look))
	menu._content.add_child(hb)
	await _frames(4)
	await _shot("c3b_hair")


## 像素風樣本（2026-11-24）：人物頁場景前後對照；像素人物的時裝一覽、頭飾放大對照、主頁
func _run_pixel_sample() -> void:
	const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
	const CabinView = preload("res://scripts/ui/cabin_view.gd")
	const Products = preload("res://scripts/core/products.gd")
	var st = SaveData.store
	PixelPerson.enabled = true
	Products.equip(st, "")
	SaveData.store.data["cabin"] = ["rug", "plant", "chair", "table", "lamp", "clock", "window", "frame", "bookshelf", "bed", "fireplace", "cat"]
	var menu = await _new_view("res://scenes/main_menu.tscn")
	await _frames(10)
	await _shot("px7_home")
	menu.forest.show_character()
	await _frames(20)
	await _shot("px2_character_after")
	menu.forest._set_body("girl")
	menu.forest._char_refresh()
	await _frames(20)
	await _shot("px8_character_girl")
	menu.forest._set_body("")
	# 屋外：空地、全部家具＋寵物
	menu.show_cabin("out")
	await _frames(20)
	await _shot("px9_out_empty")
	SaveData.store.data["cabin"] += ["flowers", "fence", "mailbox", "logs", "tree", "lanterns", "campfire", "pond", "tent", "dog"]
	for pet in ["pet_fox", "pet_rabbit", "pet_owl", "pet_shiba", "pet_gorilla"]:
		Products.give(st, pet)
	menu.show_cabin("out")
	await _frames(20)
	await _shot("px10_out_full")
	# 季節／天氣
	Products.equip(st, "")
	for se in [["spring", "rain"], ["autumn", "sun"], ["winter", "snow"]]:
		menu.show_cabin("out")
		await _frames(2)
		var room = _find_cabin(menu)
		if room:
			room.season = se[0]
			room.weather = se[1]
		await _frames(20)
		await _shot("px11_out_%s" % se[0])
	# 主題：屋內＋屋外（主頁只截幾個）
	for th in ["", "desert", "beach", "halloween", "sakura", "xmas", "autumn", "sweets", "summer", "picnic", "farm", "rainy", "balloon", "mushroom"]:
		if th != "":
			Products.give(st, th)
		Products.equip(st, th)
		menu.show_cabin("in")
		await _frames(20)
		await _shot("px15_in_%s" % (th if th != "" else "default"))
		if th != "":
			menu.show_cabin("out")
			await _frames(20)
			await _shot("px12_out_%s" % th)
		if th in ["desert", "halloween", "xmas"]:
			menu.show_main()
			await _frames(10)
			await _shot("px13_home_%s" % th)
	Products.equip(st, "")
	# 寵物一覽（放大）
	menu._clear()
	var pb := Control.new()
	pb.custom_minimum_size = Vector2(640, 1150)
	pb.draw.connect(func():
		var Pp = load("res://scripts/ui/pixel_pets.gd")
		pb.draw_rect(Rect2(Vector2.ZERO, pb.size), Color("#cfe8b0"))
		var kinds := ["fox", "rabbit", "owl", "hedgehog", "squirrel", "cat_orange", "calico", "shiba", "dog", "tiger", "bluesheep", "gorilla", "medjed"]
		for i in kinds.size():
			var c := Vector2(110 + (i % 3) * 210, 200 + (i / 3) * 210)
			Pp.draw(pb, String(kinds[i]), c, 6.0, 0.3, 1.0, false)
			pb.draw_string(ThemeDB.fallback_font, c + Vector2(-50, 36), String(kinds[i]), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color.BLACK))
	menu._content.add_child(pb)
	await _frames(4)
	await _shot("px14_pets")
	# 擴建空間與章節風景（全部家具）；萬聖節主題看夜晚
	SaveData.store.data["cabin"] += ["telescope", "trunk", "rocking", "hammock", "birdhouse", "flag", "rowboat", "rodrack", "boatlamp"]
	for th in ["", "halloween"]:
		Products.equip(st, th)
		for ar in ["attic", "tree", "boat", "lake", "peak", "pier"]:
			if th != "" and not ar in ["tree", "boat", "pier"]:
				continue
			menu.show_cabin("in")
			await _frames(2)
			var room = _find_cabin(menu)
			if room:
				room.area = ar
				room.owned = Array(SaveData.store.data["cabin"])
				room.queue_redraw()
			await _frames(20)
			await _shot("px16_area_%s%s" % [ar, "_night" if th != "" else ""])
	Products.equip(st, "")
	# 相框造型一覽（像素版）＋牆上相框的小圖
	var APic = load("res://scripts/proto_a/a_pictures.gd")
	var PV = load("res://scripts/ui/picture_view.gd")
	menu._clear()
	var fg := GridContainer.new()
	fg.columns = 3
	fg.add_theme_constant_override("h_separation", 40)
	fg.add_theme_constant_override("v_separation", 44)
	for fid in ["frame_wood", "frame_gold", "frame_flower", "frame_reed", "frame_stone", "frame_rope", "frame_spring", "frame_summer", "frame_autumn", "frame_winter"]:
		var cc := CenterContainer.new()
		cc.custom_minimum_size = Vector2(190, 170)
		var pv: Control = PV.make(APic.PICTURES[26]["rows"], 8.0)
		pv.framed = true
		pv.frame_style = fid
		cc.add_child(pv)
		fg.add_child(cc)
	for fid in ["frame_flower", "frame_stone"]:
		var fcv: Control = CabinView.new()
		fcv.solo = "frame"
		fcv.owned = ["frame"]
		fcv.frame_style = fid
		fcv.frame_rows = APic.PICTURES[26]["rows"]
		fcv.custom_minimum_size = Vector2(190, 130)
		fcv.clip_contents = true
		fg.add_child(fcv)
	menu._content.add_child(fg)
	await _frames(6)
	await _shot("px17_frames")
	# 商店／背包的家具小圖（全部家具＋幾隻寵物）
	var CItems = load("res://scripts/core/cabin_items.gd")
	var sids: Array = []
	for it in CItems.ITEMS:
		sids.append(String(it["id"]))
	sids += ["pet_fox", "pet_owl", "pet_shiba", "pet_medjed"]
	var page := 0
	while page * 24 < sids.size():
		menu._clear()
		var sg := GridContainer.new()
		sg.columns = 3
		sg.add_theme_constant_override("h_separation", 12)
		sg.add_theme_constant_override("v_separation", 6)
		for i in range(page * 24, mini(sids.size(), page * 24 + 24)):
			var vb := VBoxContainer.new()
			var scv: Control = CabinView.new()
			scv.solo = sids[i]
			scv.owned = [sids[i]]
			scv.frame_rows = APic.PICTURES[0]["rows"]
			scv.custom_minimum_size = Vector2(205, 118)
			scv.clip_contents = true
			vb.add_child(scv)
			var lb := Label.new()
			lb.text = String(sids[i])
			lb.add_theme_font_size_override("font_size", 14)
			lb.add_theme_color_override("font_color", Color.BLACK)
			vb.add_child(lb)
			sg.add_child(vb)
		menu._content.add_child(sg)
		await _frames(6)
		await _shot("px17_solo_%d" % page)
		page += 1
	PixelPerson.enabled = false


## itch.io 頁面截圖（2026-11-27 開發者：docs/screenshots 都是舊檔）：輸出到 docs/itch/screenshots/
##   godot --path . -- --screenshots --itch --pixel
func _run_itch() -> void:
	const DIR := "res://docs/itch/screenshots/"
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(DIR))
	var st = SaveData.store
	for k in ["ftue_welcome", "ftue_l1", "boss"] + load("res://scripts/ui/game_a.gd").INTROS.keys():
		if not k in st.data["seen_intro"]:
			st.data["seen_intro"].append(k)
	for i in range(1, 32):
		st.mark_cleared("a", i, 3)
	st.data["gold"] = 1860
	st.data["cabin"].append_array(["rug", "lamp", "bottle"])
	# 1. 主頁
	var menu = await _new_view("res://scenes/main_menu.tscn")
	await _frames(10)
	await _shot("1_home", DIR)
	# 2. 關卡進行中（第 33 關：從哪邊滑出就從哪邊進、特殊方塊）
	Session.proto = "a"
	Session.level = 33
	var g = await _new_view("res://scenes/game_a.tscn")
	if g._overlay:
		g._close_overlay()
	var sol: Array = g.level["solution"]
	for k in mini(8, sol.size()):
		await g._on_tap(int(sol[k]))
	await _frames(20)
	await _shot("2_playing", DIR)
	# 3. 章末頭目戰（第 40 關）
	Session.level = 40
	g = await _new_view("res://scenes/game_a.tscn")
	if g._overlay:
		g._close_overlay()
	sol = g.level["solution"]
	for k in mini(7, sol.size()):
		await g._on_tap(int(sol[k]))
	await _frames(20)
	await _shot("3_boss", DIR)
	# 4. 過關：拼出像素圖
	Session.level = 32
	g = await _new_view("res://scenes/game_a.tscn")
	if g._overlay:
		g._close_overlay()
	sol = g.level["solution"]
	for k in sol.size():
		await g._on_tap(int(sol[k]))
	await _frames(90)
	await _shot("4_clear", DIR)
	# 5. 小木屋
	menu = await _new_view("res://scenes/main_menu.tscn")
	menu.show_cabin()
	await _frames(10)
	await _shot("5_cabin", DIR)
