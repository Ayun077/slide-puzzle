extends Node
## 各種視窗的截圖：--tool=window_shot --pixel --out=<資料夾> --lang=zh_TW --only=buy,places…
const CampRooms = preload("res://scripts/ui/camp_rooms.gd")
const Items = preload("res://scripts/core/cabin_items.gd")

func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return d

func _ready() -> void:
	if get_tree().root.has_meta("window_shot"):
		return
	get_tree().root.set_meta("window_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	load("res://scripts/ui/cabin_view.gd").clock_hour = 12
	TranslationServer.set_locale(_arg("lang", "zh_TW"))
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for lv in range(1, 81):
		st.mark_cleared("a", lv, 3)
	st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
	st.data["seen_intro"].append_array(["ftue_welcome", "help_cabin", "tap_items_tip", "name_ask", "first_furniture_tip", "unlock_character"])
	var P = load("res://scripts/core/products.gd")
	st.add_gold(90000)
	for id in ["exp_attic", "exp_tree", String(P.THEMES[0]["id"]), String(P.THEMES[1]["id"])]:
		P.buy_with_gold(st, id)
	P.equip(st, "")
	st.data["gold"] = 150
	var sv := SubViewport.new()
	sv.size = Vector2i(720, int(_arg("h", "1280")))
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	var m: Control = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(m)
	await get_tree().create_timer(0.5).timeout
	for c: String in _arg("only", "buy,short,fish,places,rules,theme,letter,store,music").split(","):
		for o: Node in m.get_children():
			if o is ColorRect:
				o.free()
		m.show_cabin("in" if c in ["buy", "short", "theme", "music"] else "out")
		await get_tree().create_timer(0.3).timeout
		var R: RefCounted = m._home_scene.get_meta("page")
		match c:
			"buy":
				R._ask_buy(Items.find("chair"))
			"short":
				R._ask_buy(Items.find("fireplace"))
			"fish":
				R._ask_buy(Items.in_area("out").filter(func(i: Dictionary) -> bool: return Items.source(i) == "fish")[0])
			"places":
				R._places()
			"rules":
				m._camp_rules()
			"theme":
				R._themes()
			"letter":
				load("res://scripts/ui/sign_board.gd").use("note")
				load("res://scripts/ui/ui.gd").overlay(m, tr("收到一封信"), tr("謝謝你的蘋果！"), Color("#3a2414"), [[tr("收進信箱"), func() -> void: pass, Color("#e8833a")]])
			"store":
				st.data["gold"] = 90000
				var sp: RefCounted = load("res://scripts/ui/store_page.gd").new(m)
				m.set_meta("sp", sp)
				sp._confirm_gold(String(P.THEMES[2]["id"]))
			"music":
				load("res://scripts/ui/record_box.gd").new(m).open()
		await get_tree().create_timer(0.9).timeout
		sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_arg("out", "."), _arg("lang", "zh_TW"), c])
	print("shot 完成")
	get_tree().quit()
