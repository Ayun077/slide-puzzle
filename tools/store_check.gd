extends Node
## 介面多語言檢查（2026-11-26）：每種語言 × 商店每個分類截圖，找出超出畫面寬度的元件，並量各分類的每幀時間。
##   godot --path . -- --tool=store_check --pixel [--out=<資料夾>] [--langs=en,es,long]（long = 英文加長 40% 的假語言）
## 加 --pages：改成檢查主選單其他各頁（主頁、小屋、設定、圖鑑、通行證、探險…）
## 截圖預設存到 docs/screenshots/store_check/，加 --out= 可改到別的資料夾。

const StorePage = preload("res://scripts/ui/store_page.gd")
const W := 720
const Ui_PAL := [Color("#9fd0ea"), Color("#7cb668"), Color("#f5c84c")]  # 假照片的底色

var _sv: SubViewport
var _out := "res://docs/screenshots/store_check/"
var _issues := 0


func _ready() -> void:
	SaveData.enabled = false
	AdManager.instant = true
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)  # 量每幀時間不要被垂直同步鎖在 16.7 ms
	Engine.max_fps = 0
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			_out = a.substr(6).trim_suffix("/") + "/"
	DirAccess.make_dir_recursive_absolute(_out if _out.begins_with("res://") == false else ProjectSettings.globalize_path(_out))
	var langs: Array = I18n.LANGS
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--langs="):
			langs = Array(a.substr(8).split(","))
	var pages := "--pages" in OS.get_cmdline_user_args()
	# 截圖固定在白天（--night 看晚上的營地），不會因為截圖時間不同而變
	load("res://scripts/ui/cabin_view.gd").clock_hour = 21 if "--night" in OS.get_cmdline_user_args() else 12
	# --cleared=N：改用全新存檔、主線過 N 關（看解鎖節奏；不會寫回真正的存檔）
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--cleared="):
			SaveData.store = load("res://scripts/core/save_store.gd").new()
			for lv in range(1, int(a.substr(10)) + 1):
				SaveData.store.mark_cleared("a", lv, 3)
			SaveData.store.data["seen_intro"].append("ftue_welcome")
	# --iap：電腦上也顯示付費內容（跟 Android 版一樣的畫面）
	if "--iap" in OS.get_cmdline_user_args():
		load("res://scripts/core/release.gd").IAP = true
	var only := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
	for lang in langs:
		if String(lang) == "long":
			_use_long_locale()
		else:
			I18n.set_language(String(lang), false)
		if pages:
			for pg in PAGES:
				if only != "" and not String(pg) in only.split(","):
					continue
				await _check_page(String(lang), String(pg))
			continue
		for t in StorePage.TABS:
			await _check_tab(String(lang), String(t[0]))
	print("介面檢查完成：問題 %d 個" % _issues)
	get_tree().quit(0)


## 假語言（2026-12-08 開發者）：--langs=long → 英文每個字串再加長 40%，提前抓出「再長一點就破版」的地方。
## 加的是原字串裡的字母（不動 %d、%s 這些格式符號），地區代碼借用沒在用的 "eo"。
var _long: Translation


static func stretch(text: String) -> String:
	var letters := ""
	for ch in text:
		if (ch >= "a" and ch <= "z") or (ch >= "A" and ch <= "Z"):
			letters += ch
	if letters == "":
		return text
	var n := ceili(text.length() * 0.4)
	var pad := ""
	while pad.length() < n:
		pad += letters
	return text + " " + pad.left(n)


func _use_long_locale() -> void:
	if _long == null:
		_long = Translation.new()
		_long.locale = "eo"
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/en.json"))
		for k in d:
			_long.add_message(k, stretch(String(d[k])))
		TranslationServer.add_translation(_long)
	I18n.current = "long"
	TranslationServer.set_locale("eo")
	load("res://scripts/ui/ui.gd").reset_font()


const PAGES := ["main", "cabin", "cabin_in", "settings", "settings_more", "credits", "daily", "map", "gallery", "custom", "records",
	"visitor", "mailbox", "pass", "pass_claim", "settings_lang", "feedback_1", "feedback_2", "feedback_3", "feedback_4", "feedback_sent", "feedback_kept", "feedback_mail", "code_pets", "code_pets_store", "music", "character", "album", "expedition", "expedition_dish", "expedition_feast", "exp_way", "exp_boss", "exp_top", "exp_last", "exp_chest", "exp_shop", "exp_event", "endless", "festival", "bag", "modes", "level", "character_face", "character_hand", "camp", "camp_gear", "cooking", "fish", "fish_reel", "fish_catch",
	"market", "market_poor", "map_region", "map_region_1", "map_region_2", "map_region_3", "map_region_4", "map_hard", "map_hard_region", "editor", "help", "help_album", "help_endless", "album_full", "bag_full", "character_try", "character_poor", "character_girl", "character_pets", "garden", "camp_edit", "attic", "cooking_full", "festival_wait",
	"store_featured", "store_items", "store_pets", "store_cabin", "store_looks", "store_music",
	"intro_lock", "intro_question", "intro_rotator", "intro_rainbow", "intro_tie", "intro_bomb", "intro_chameleon", "intro_gravity", "intro_goal_lantern", "intro_goal_path", "intro_side", "intro_goal_collect"]


func _open(menu: Node, pg: String) -> void:
	match pg:
		"main":  # --date=2026-12-28 換日期（看有沒有祭典列）、--theme=<代號> 換主頁主題
			for a in OS.get_cmdline_user_args():
				if a.begins_with("--date="):
					menu.adventure.date_override = a.substr(7)
				elif a.begins_with("--theme="):
					SaveData.store.data["shop"]["theme"] = a.substr(8)
			menu.show_main()
		"cabin": menu.show_cabin()
		"cabin_in":
			SaveData.store.add_gold(5000)
			for fid in ["window", "bed", "rug", "fireplace", "lamp"]:
				if not fid in SaveData.store.data["cabin"]:
					SaveData.store.data["cabin"].append(fid)
			menu.show_cabin("in")
		"camp":
			SaveData.store.data["growth_seen"] = (SaveData.store.data["cleared"]["a"] as Array).duplicate()  # 不跳「長出 N 樣」提示
			menu.show_cabin("out")  # 屋外營地：長出來的東西、採收泡泡、地標（2026-12-01）
		"camp_gear":  # 露營裝備全部擺上去的營地（2026-12-02）
			SaveData.store.data["growth_seen"] = (SaveData.store.data["cleared"]["a"] as Array).duplicate()
			for gid in ["camp_chair", "camp_lantern", "sleeping_bag", "smores", "tarp", "camp_table", "cooler", "backpack", "camp_sign", "lanterns", "logs", "mailbox", "flowers"]:
				if not gid in SaveData.store.data["cabin"]:
					SaveData.store.data["cabin"].append(gid)
			menu.show_cabin("out")
		"cooking": menu.adventure.show_cooking()
		"expedition_dish", "expedition_feast":  # 帶料理出發、森林大餐挑遺物（2026-12-15）
			SaveData.store.data["expedition"] = {"date": "", "count": 0, "week": "", "best": 0, "run": {}}
			for did in ["dish_skewer", "dish_berry_tart", "dish_feast"]:
				SaveData.store.data["bag"][did] = 2
			menu.adventure.expedition.dish = "dish_skewer" if pg == "expedition_dish" else "dish_feast"
			if pg == "expedition_feast":  # 不走 _start_run：截圖不送數據
				load("res://scripts/core/expedition.gd").start(SaveData.store, SaveData.today(), "2026-12-14", "dish_feast")
			menu.adventure.show_expedition()
		"exp_way", "exp_boss", "exp_top", "exp_last", "exp_chest", "exp_shop", "exp_event":  # 山路地圖走到一半、上一趟結果、寶箱、小販、事件（2026-12-16）
			var X = load("res://scripts/core/expedition.gd")
			SaveData.store.data["expedition"] = {"date": "", "count": 0, "week": "", "best": 0, "run": {}}
			var er: Dictionary = X.start(SaveData.store, "2026-12-16", "2026-12-14")
			for ef in {"exp_way": 6, "exp_boss": 9, "exp_top": 14}.get(pg, 6):
				X.mark(er, er["choices"][(er["choices"] as Array).size() - 1])
				X.leave(SaveData.store)
			er["relics"] = ["thermos", "pouch", "lantern"] if pg != "exp_top" else X.RELICS.keys().slice(0, 10)
			er["berries"] = 9
			er["mods"] = {"buffer": 1}
			if pg == "exp_last":
				er["got"] = {"pinecone": 3, "wild_berry": 2, "resin": 1}
				X._finish(SaveData.store, er, false)
			menu.adventure.show_expedition()
			match pg:
				"exp_chest": menu.adventure.expedition._chest_drawer(["stick", "compass", "mirror"])
				"exp_shop": menu.adventure.expedition._shop_drawer(["rope", "slingshot", "hourglass"])
				"exp_event": menu.adventure.expedition._event_dialog("squirrel")
			if is_instance_valid(menu.adventure.expedition._dlg):
				await get_tree().create_timer(0.3).timeout  # 等淡入完
		"intro_lock", "intro_question", "intro_rotator", "intro_rainbow", "intro_tie", "intro_bomb", "intro_chameleon", "intro_gravity", "intro_goal_lantern", "intro_goal_path", "intro_side", "intro_goal_collect":  # 新方塊教學卡（2026-12-14，和關卡裡同一張卡）
			var GA = load("res://scripts/ui/game_a.gd")
			var k := pg.substr(6)
			var U = load("res://scripts/ui/ui.gd")
			var pal: Array[Color] = []
			pal.assign(U.PALETTE)
			U.overlay(menu, tr(GA.INTROS[k][0]), tr(GA.INTRO_SHORT[k]), U.ACCENT, [[tr("知道了"), func(): pass, U.ACCENT], [tr("看更多"), func(): pass]], GA.intro_demo(k, pal))
		"store_featured", "store_items", "store_pets", "store_cabin", "store_looks", "store_music":  # 商店各分頁（2026-12-14）
			StorePage.tab = pg.substr(6)
			menu.show_store()
		"fish", "fish_reel", "fish_catch":  # 釣魚小遊戲三個階段（只擺畫面，不真的釣、不扣次數）
			menu.show_cabin("out")
			var g = load("res://scripts/ui/fishing_game.gd").new()
			g.date = SaveData.today()
			menu.add_child(g)
			g._params["wait"] = 999.0
			g._t = 1.3
			if pg == "fish_reel":
				g._state = "reel"
				g._btn.text = tr("收線！")
				g._msg.text = tr("指針停在綠色區域時按「收線」")
			elif pg == "fish_catch":
				g._state = "done"
				g._caught = "trout"
				g._btn.text = tr("好")
				g._msg.text = tr("釣到%s！+%d 金幣") % [tr("鱒魚"), 40]
		"character_face":  # 人物頁的臉飾分頁
			menu.forest.show_character()
			menu.forest._ctab = "face"
			menu.forest._char_refresh()
		"character_hand":  # 人物頁的配件分頁（兌換碼限定的應援棒、紅色圍巾；不會寫回真正的存檔）
			for cid in ["cos_lightstick", "cos_redscarf"]:
				load("res://scripts/core/products.gd").give(SaveData.store, cid)
			menu.forest._ctab = "hand"
			menu.forest.show_character()
		"market", "market_poor", "bag_full", "cooking_full":  # 有東西的背包、市集（錢夠／錢不夠，2026-12-28）
			var bag: Dictionary = SaveData.store.data["bag"]
			for bid in ["pinecone", "wild_berry", "resin", "bait_common", "dish_skewer", "trout"]:
				bag[bid] = 3
			SaveData.store.data["gold"] = 5 if pg == "market_poor" else 5000
			match pg:
				"bag_full": menu.adventure.show_bag()
				"cooking_full": menu.adventure.show_cooking()
				_: menu.adventure.show_market()
		"festival_wait":  # 祭典期間外的那一頁
			menu.adventure.date_override = "2026-12-05"
			menu.adventure.show_festival()
		"map_region", "map_region_1", "map_region_2", "map_region_3", "map_region_4", "map_hard", "map_hard_region":  # 選關頁、困難模式（2026-12-28）
			if pg.begins_with("map_hard"):
				for lv in range(1, 101):
					SaveData.store.mark_cleared("a", lv, 3)
			menu._map_region = -1 if pg == "map_hard" else int(pg.right(1))
			menu.show_map("h" if pg.begins_with("map_hard") else "a")
			await _frames(4)
			if pg != "map_hard":
				_find_scroll(menu).scroll_vertical = 0
		"editor":
			menu.add_child(load("res://scenes/editor_a.tscn").instantiate())
		"help": menu.show_help()
		"help_album", "help_endless":
			if pg == "help_album":
				menu.forest.show_album()
			else:
				menu.adventure.show_endless()
			menu._show_help_card(pg.substr(5), menu._close_dialog)
			await get_tree().create_timer(0.5).timeout
		"album_full":  # 放三張假照片；請配合另外的 APPDATA 跑，才不會混進自己的相簿
			for k in 8:
				var im := Image.create(620, 380, false, Image.FORMAT_RGBA8)
				im.fill(Ui_PAL[k % 3])
				load("res://scripts/core/photos.gd").save(im, "check_%d" % k)
			menu.forest.show_album()
			for k in 8:
				load("res://scripts/core/photos.gd").remove("user://photos/check_%d.png" % k)
		"character_try", "character_poor", "character_girl", "character_pets":  # 試穿中（錢夠／不夠）、女生、寵物分頁
			SaveData.store.data["gold"] = 0 if pg == "character_poor" else 9999
			SaveData.store.data["avatar"]["body"] = "girl" if pg == "character_girl" else ""
			for cid in ["pet_orangecat", "pet_shiba"]:
				load("res://scripts/core/products.gd").give(SaveData.store, cid)
			menu.forest._ctab = "pets" if pg == "character_pets" else "outfit"
			menu.forest.show_character()
			if pg in ["character_try", "character_poor"]:
				for p in load("res://scripts/core/products.gd").COSTUMES:
					if String(p["slot"]) == "outfit" and not bool(p.get("code", false)):
						menu.forest._pick_costume(String(p["id"]))
						break
		"garden": menu._cabin_tab("garden")
		"camp_edit":
			menu.show_cabin("out")
			menu._cabin_edit = true
			menu.show_cabin("out")
		"attic":
			SaveData.store.data["shop"]["expansions"] = ["attic", "pier", "boat"]
			menu.show_cabin("attic")
		"settings": menu.show_settings()
		"feedback_1", "feedback_2", "feedback_3", "feedback_4", "feedback_sent", "feedback_kept", "feedback_mail":  # 寫信給木匠（2026-12-25）：只擺畫面，不會真的寄
			var FP = load("res://scripts/ui/feedback_page.gd")
			FP._step = clampi(int(pg.right(1)) - 1, 0, 3)
			FP._picks = [2, 1, -1]
			FP.open(menu)
			if pg in ["feedback_sent", "feedback_kept"]:
				menu._content.get_child(-1)._done(pg == "feedback_sent")
			elif pg == "feedback_mail":
				menu._content.get_child(-1)._mail({"id": "x", "said": "第 12 關的箭頭", "reply": "謝謝你告訴我！第 12 關太難是真的，下週會改簡單一點。\n你想要的貓咪帳篷我很喜歡。"})
		"settings_lang":
			menu.show_settings()
			menu._pick_lang()
		"pass_claim":  # 付費線已開、滿級，一半領過（要搭配 --cleared=N，不會寫回真正的存檔）
			var SP = load("res://scripts/core/season_pass.gd")
			var sp: Dictionary = SP.ensure(SaveData.store, SaveData.today())
			sp["xp"] = SP.TIERS * SP.XP_PER_TIER
			sp["premium"] = true
			sp["free"] = range(0, 9)
			sp["paid"] = range(0, 7)
			menu.forest.show_pass()
		"code_pets_store":  # 梅傑德在商店卡片的樣子（遊戲裡實際的畫法）
			load("res://scripts/core/products.gd").give(SaveData.store, "pet_medjed")
			menu.show_store()
			menu._store_page.tab = "pets"
			menu._store_page.show()
		"code_pets":  # 兌換碼寵物在營地的樣子
			SaveData.store.data["growth_seen"] = (SaveData.store.data["cleared"]["a"] as Array).duplicate()
			for cid in ["pet_orangecat", "pet_calico", "pet_shiba", "pet_tiger", "pet_bluesheep", "pet_gorilla", "pet_medjed", "pet_lop"]:
				load("res://scripts/core/products.gd").give(SaveData.store, cid)
			menu.show_cabin("out")
		"settings_more": menu.show_settings_more()  # 更多設定：方塊音色、季節、時間提醒、隱私與線上（2026-12-09）
		"credits": menu.show_credits()
		"daily": menu.show_daily()
		"map": menu.show_map("a")
		"level":  # 選關卡片（最快完美通關排行榜）；要搭配 --cleared=N（N ≥ 3），不會寫回真正的存檔
			menu.show_map("a")
			SaveData.store.record_perfect_time("a", 3, 83450)
			menu._level_panel("a", 3)
		"gallery": menu.show_gallery()
		"custom": menu.show_custom()
		"modes": menu.show_challenges()  # 2026-12-01 精簡表：更多玩法頁改成「冒險」頁
		"records": menu.show_leaderboard("daily")
		"visitor", "mailbox", "pass", "music", "character", "album":
			menu.forest.call("show_" + pg)
		_:
			menu.adventure.call("show_" + pg)


func _check_page(lang: String, pg: String) -> void:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	_sv = SubViewport.new()
	_sv.size = Vector2i(W, 1280)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
	_sv.add_child(menu)
	await _frames(4)
	await _open(menu, pg)
	await _frames(15)
	if pg == "code_pets_store":  # 捲到梅傑德那一張
		_find_scroll(menu).scroll_vertical = 100000
		await _frames(15)
	if pg in ["expedition_feast", "visitor", "settings_lang", "code_pets"] or pg.begins_with("intro_"):  # 對話框會淡入，等它完全出現再截圖
		await get_tree().create_timer(0.8).timeout
	var where := "%s/%s" % [lang, pg]
	var offenders: Array = []
	_find_over(menu, offenders)
	if not offenders.is_empty():
		var cands: Array = []
		_collect(menu, cands)
		cands.sort_custom(func(a, b): return a[0] > b[0])
		var top := []
		for k in mini(3, cands.size()):
			top.append("%s %d「%s」" % [cands[k][1], int(cands[k][0]), String(cands[k][2]).left(30)])
		_issues += 1
		print("  ✗ [%s] %d 個元件超出右緣（最多 %d px）；最寬的文字：%s" % [where, offenders.size(), int(offenders.max()), " | ".join(top)])
	_scan_buttons(menu, where)
	await RenderingServer.frame_post_draw
	_sv.get_texture().get_image().save_png(_path("%s_%s.png" % [lang, pg]))


func _find_over(n: Node, out: Array) -> void:
	if n is Control and (n as Control).is_visible_in_tree():
		var c := n as Control
		var xf := c.get_global_transform_with_canvas()
		var r := xf * Rect2(Vector2.ZERO, c.size)
		var clipped := false
		var par := c.get_parent()
		while par is Control:
			if (par as Control).clip_contents or par is ScrollContainer:
				clipped = (par as Control).get_global_rect().end.x <= W + 1.0
				if clipped:
					break
			par = par.get_parent()
		if r.end.x > W + 1.0 and r.size.x > 0.0 and not clipped and (c is Label or c is Button):
			out.append(r.end.x - W)
	for ch in n.get_children():
		_find_over(ch, out)


func _check_tab(lang: String, tab: String) -> void:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	_sv = SubViewport.new()
	_sv.size = Vector2i(W, 1280)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
	_sv.add_child(menu)
	await _frames(4)
	StorePage.tab = tab
	menu.show_store()
	await _frames(12)
	# 量每幀時間（不含第一次建立畫面）
	# 一邊慢慢往下捲一邊量（手機上卡頓是捲動時感覺到的）
	var sc0 := _find_scroll(menu)
	var worst := 0.0
	var t0 := Time.get_ticks_usec()
	for k in 60:
		if sc0:
			sc0.scroll_vertical += 20
		var f0 := Time.get_ticks_usec()
		await get_tree().process_frame
		var dt := float(Time.get_ticks_usec() - f0) / 1000.0
		worst = maxf(worst, dt)
	var ms := float(Time.get_ticks_usec() - t0) / 60000.0
	if sc0:
		sc0.scroll_vertical = 0
		await _frames(3)
	print("[%s/%s] 平均每幀 %.2f ms（最慢 %.1f ms）" % [lang, tab, ms, worst])
	_summary(menu, "%s/%s" % [lang, tab])
	await RenderingServer.frame_post_draw
	_sv.get_texture().get_image().save_png(_path("%s_%s.png" % [lang, tab]))
	# 捲到底再拍一張
	var sc := _find_scroll(menu)
	if sc and sc.get_v_scroll_bar().max_value > sc.size.y + 10:
		sc.scroll_vertical = int(sc.get_v_scroll_bar().max_value)
		await _frames(4)
		await RenderingServer.frame_post_draw
		_sv.get_texture().get_image().save_png(_path("%s_%s_end.png" % [lang, tab]))


func _path(name: String) -> String:
	return ProjectSettings.globalize_path(_out + name) if _out.begins_with("res://") else _out + name


## 每個分類只回報：頁面是否被撐寬＋最寬的「不能折行」元件（撐寬的元兇），以及按鈕字比按鈕寬的情況
func _summary(menu: Node, where: String) -> void:
	var sc := _find_scroll(menu)
	var over := 0
	if sc:
		over = int(sc.get_global_rect().end.x - W)
	var cands: Array = []
	_collect(menu, cands)
	cands.sort_custom(func(a, b): return a[0] > b[0])
	if over > 1:
		_issues += 1
		var top := []
		for k in mini(4, cands.size()):
			top.append("%s %d「%s」" % [cands[k][1], int(cands[k][0]), String(cands[k][2]).left(30)])
		print("  ✗ [%s] 頁面被撐寬 %d px；最寬的元件：%s" % [where, over, " | ".join(top)])
	_scan_buttons(menu, where)


func _collect(n: Node, out: Array) -> void:
	if n is Control and (n as Control).is_visible_in_tree():
		var c := n as Control
		var txt := ""
		var wrap := false
		if c is Label:
			txt = (c as Label).text
			wrap = (c as Label).autowrap_mode != TextServer.AUTOWRAP_OFF
		elif c is Button:
			txt = (c as Button).text
		if txt != "" and not wrap:
			out.append([c.get_combined_minimum_size().x, c.get_class(), txt.replace("\n", "⏎")])
	for ch in n.get_children():
		_collect(ch, out)


func _scan_buttons(n: Node, where: String) -> void:
	if n is Button and (n as Control).is_visible_in_tree() and (n as Button).text != "" and not (n as Button).clip_text and (n as Button).autowrap_mode == TextServer.AUTOWRAP_OFF:
		var b := n as Button
		var tw := b.get_theme_font("font").get_string_size(b.text, HORIZONTAL_ALIGNMENT_LEFT, -1, b.get_theme_font_size("font_size")).x
		if tw > b.size.x - 4.0 and not "\n" in b.text:
			_report(where, b, "按鈕文字比按鈕寬（字 %d / 鈕 %d）" % [int(tw), int(b.size.x)])
	for ch in n.get_children():
		_scan_buttons(ch, where)


## 找出超出畫面右緣、或文字被擠到放不下的元件
func _scan(n: Node, where: String) -> void:
	if n is Control and (n as Control).is_visible_in_tree():
		var c := n as Control
		var r := c.get_global_rect()
		if r.end.x > W + 1.0 and r.size.x > 0.0:
			_report(where, c, "超出右緣 %d px（寬 %d）" % [int(r.end.x - W), int(r.size.x)])
		if c is Button and (c as Button).text != "" and (c as Button).clip_text == false:
			var b := c as Button
			var f := b.get_theme_font("font")
			var fs := b.get_theme_font_size("font_size")
			var tw := f.get_string_size(b.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
			if tw > b.size.x - 4.0 and not "\n" in b.text:
				_report(where, c, "按鈕文字比按鈕寬（字 %d / 鈕 %d）" % [int(tw), int(b.size.x)])
		if c is Label and (c as Label).autowrap_mode == TextServer.AUTOWRAP_OFF and (c as Label).text != "" and not (c as Label).clip_text:
			var l := c as Label
			var f2 := l.get_theme_font("font")
			var fs2 := l.get_theme_font_size("font_size")
			var lines := l.text.split("\n")
			var tw2 := 0.0
			for ln in lines:
				tw2 = maxf(tw2, f2.get_string_size(ln, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x)
			if tw2 > l.size.x + 2.0 and l.size.x > 0.0:
				_report(where, c, "文字放不下（字 %d / 框 %d）" % [int(tw2), int(l.size.x)])
	for ch in n.get_children():
		_scan(ch, where)


func _report(where: String, c: Control, msg: String) -> void:
	_issues += 1
	var txt := ""
	if c is Button:
		txt = (c as Button).text
	elif c is Label:
		txt = (c as Label).text
	print("  ✗ [%s] %s %s「%s」" % [where, c.get_class(), msg, txt.replace("\n", "⏎").left(40)])


func _find_scroll(n: Node) -> ScrollContainer:
	if n is ScrollContainer:
		return n
	for ch in n.get_children():
		var s := _find_scroll(ch)
		if s:
			return s
	return null


func _frames(n: int) -> void:
	for k in n:
		await get_tree().process_frame
