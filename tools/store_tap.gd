extends Node
## 商店用滑鼠實際點一遍：--tool=store_tap --pixel [--out=]
var _sv: SubViewport
var _bad := 0

func _ok(n: String, v: bool, more = "") -> void:
	_bad += int(not v)
	print("shot ", "過 " if v else "沒過 ", n, " ", more)

func _wait(t: float) -> void:
	await get_tree().create_timer(t).timeout

func _click(at: Vector2) -> void:
	for d in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = d
		e.position = at
		e.global_position = at
		_sv.push_input(e)
		await get_tree().process_frame

func _btn(root: Node, meta: String, v: String) -> Button:
	for b: Button in root.find_children("*", "Button", true, false):
		if b.has_meta(meta) and b.get_meta(meta) == v:
			return b
	return null

func _key(m: Control, begins: String) -> void:
	for b: Button in m._store_page._dlg.find_children("*", "Button", true, false):
		if b.text.begins_with(begins):
			await _click(b.get_global_rect().get_center())
			await _wait(0.5)
			return
	_ok("找得到按鍵「%s」" % begins, false)

func _tab(m: Control, id: String) -> void:
	await _click(_btn(m._home_scene, "tab", id).get_global_rect().get_center())
	await _wait(0.4)

func _ware(m: Control, id: String) -> void:
	var b := _btn(m._home_scene, "ware", id)
	var sc: ScrollContainer = m._home_scene.find_children("*", "ScrollContainer", true, false)[0]
	sc.ensure_control_visible(b)
	await _wait(0.2)
	await _click(b.get_global_rect().get_center())
	await _wait(0.5)

func _open(m: Control) -> bool:
	return is_instance_valid(m._store_page._dlg) and not m._store_page._dlg.is_queued_for_deletion()

func _ready() -> void:
	if get_tree().root.has_meta("store_tap"):
		return
	get_tree().root.set_meta("store_tap", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	TranslationServer.set_locale("zh_TW")
	var P = load("res://scripts/core/products.gd")
	var st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for lv in range(1, 101):
		st.mark_cleared("a", lv, 3)
	st.data["seen_intro"].append_array(["ftue_welcome", "help_cabin", "help_store", "name_ask"])
	st.add_gold(10000)
	for p: Dictionary in P.PETS:  # 兌換碼夥伴也要看得到
		if p.get("code", false):
			P.shop(st)[P.OWN_KEY["pet"] if P.OWN_KEY.has("pet") else "bought"].append(p["id"])
	_sv = SubViewport.new()
	_sv.size = Vector2i(720, 1280)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	var m: Control = load("res://scenes/main_menu.tscn").instantiate()
	_sv.add_child(m)
	await _wait(0.4)
	load("res://scripts/ui/store_page.gd").tab = "items"
	m.show_store()
	await _wait(0.4)
	var n0: int = SaveData.item_count("hint")
	var g0: int = st.gold()
	await _ware(m, "g_hint")
	await _key(m, "購買")
	_ok("買提示：扣 230、多 3 個、吊牌還開著", st.gold() == g0 - 230 and SaveData.item_count("hint") == n0 + 3 and _open(m))
	var t0: int = _demo(m)._start
	await _key(m, "購買")
	_ok("連買時示範接著演", _demo(m)._start == t0)
	_ok("連買第二次", st.gold() == g0 - 460 and SaveData.item_count("hint") == n0 + 6)
	await _click(Vector2(360, 60))
	await _wait(0.3)
	_ok("點旁邊關掉", not _open(m))
	var have: Array = m._home_scene.find_children("*", "Label", true, false).filter(func(l: Node) -> bool: return l.get_meta("have", "") == "hint")
	_ok("架上寫的數量跟著變", have.size() == 1 and have[0].text == str(n0 + 6))
	for id: String in ["g_undo", "g_slot"]:
		await _ware(m, id)
		_ok("點得開 " + id, _open(m))
		m._store_page._close_dialog()
		await _wait(0.2)
	for id: String in ["pets", "cabin", "looks", "music"]:
		await _tab(m, id)
		_ok("切到 " + id, m._store_page.tab == id)
		var miss := []
		for b: Button in m._home_scene.find_children("*", "Button", true, false):
			if b.has_meta("ware"):
				b.pressed.emit()
				await get_tree().process_frame
				if not _open(m):
					miss.append(b.get_meta("ware"))
				m._store_page._close_dialog()
		await _wait(0.3)
		_ok("每樣商品都打得開", miss.is_empty(), miss)
	await _tab(m, "looks")
	var g1: int = st.gold()
	await _ware(m, "candy")
	await _key(m, "取消")
	_ok("取消不扣錢", st.gold() == g1 and not P.owns(st, "candy") and not _open(m))
	await _ware(m, "candy")
	await _key(m, "購買")
	_ok("買糖果造型並換上", st.gold() == g1 - 2300 and P.shop(st)["skin"] == "candy")
	await _ware(m, "wood")
	await _key(m, "換上")
	_ok("換回木頭積木", P.shop(st)["skin"] == "wood")
	await _tab(m, "cabin")
	await _ware(m, "halloween")
	await _key(m, "購買")
	_ok("買主題並換上", P.shop(st)["theme"] == "halloween")
	await _ware(m, "halloween")
	await _key(m, "換回原本")
	_ok("主題換回原本的樣子", String(P.shop(st)["theme"]) == "")
	var sc: ScrollContainer = m._home_scene.find_children("*", "ScrollContainer", true, false)[0]
	sc.scroll_vertical = 400
	await _wait(0.2)
	m._store_page._equip("halloween")  # 換上會重畫整頁
	await _wait(0.4)
	sc = m._home_scene.find_children("*", "ScrollContainer", true, false)[0]
	_ok("重畫後停在同一個地方", sc.scroll_vertical == 400, sc.scroll_vertical)
	var g2: int = st.gold()
	await _ware(m, "exp_boat")
	var buy: Array = m._store_page._dlg.find_children("*", "Button", true, false).filter(func(b: Button) -> bool: return b.text.begins_with("購買"))
	_ok("錢不夠沒有購買鍵", buy.is_empty() and st.gold() == g2)
	await _key(m, "關閉") if _btnx(m, "關閉") else await _key(m, "取消")
	await _tab(m, "pets")
	await _wait(0.3)
	_sv.get_texture().get_image().save_png("%s/tap_pets.png" % _arg("out", "."))
	print("shot ", "全部過" if _bad == 0 else "有 %d 項沒過" % _bad)
	get_tree().quit()

func _btnx(m: Control, t: String) -> bool:
	return m._store_page._dlg.find_children("*", "Button", true, false).any(func(b: Button) -> bool: return b.text == t)

func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return d

func _demo(m: Control) -> Control:
	return m._store_page._dlg.find_children("*", "Control", true, false).filter(func(c: Node) -> bool: return "_start" in c and "item" in c)[0]
