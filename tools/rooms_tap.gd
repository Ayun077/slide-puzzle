extends Node
## 滿版營地各空間：真的用滑鼠點每樣道具、買、擺放、換主題、採收、營火之夜（--tool=rooms_tap --pixel --out=<資料夾>）
class NightPages extends "res://scripts/ui/forest_pages.gd":
	var started := 0
	func night_label() -> String:
		return "營火之夜"
	func start_night() -> void:
		started += 1

const Items = preload("res://scripts/core/cabin_items.gd")
var sv: SubViewport
var m: Control
var st
var bad := 0

func _mouse(at: Vector2, down: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = down
	e.button_mask = MOUSE_BUTTON_MASK_LEFT if down else 0
	e.position = at
	e.global_position = at
	sv.push_input(e)
	await get_tree().process_frame

func _click(at: Vector2) -> void:
	await _mouse(at, true)
	await _mouse(at, false)

func _wait(s: float) -> void:
	await get_tree().create_timer(s).timeout

func _ok(what: String, good: bool) -> void:
	bad += int(not good)
	print("shot ", "過 " if good else "沒過 ", what)

func _shot(n: String) -> void:
	var out := "."
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
	sv.get_texture().get_image().save_png("%s/%s.png" % [out, n])

func _btn(text: String) -> Button:
	for b: Button in m.find_children("*", "Button", true, false):
		if b.is_visible_in_tree() and not b.is_queued_for_deletion() and b.text.begins_with(text):
			return b
	return null

func _press(text: String) -> bool:
	var b := _btn(text)
	if b == null:
		return false
	await _click(b.get_global_rect().get_center())
	await _wait(0.4)
	return true

## 點木架上的一張主題風景畫
func _card(id: String) -> void:
	for b: Button in m.find_children("*", "Button", true, false):
		if not b.is_queued_for_deletion() and b.get_meta("theme", "-") == id:
			await _click(b.get_global_rect().get_center())
			await _wait(0.4)
			return

func _all_nodes() -> int:
	return sv.find_children("*", "", true, false).size()

func _ware(id: String) -> Button:
	for b: Button in m.find_children("*", "Button", true, false):
		if not b.is_queued_for_deletion() and b.get_meta("ware", "") == id:
			return b
	return null

func _ready() -> void:
	if get_tree().root.has_meta("rooms_tap"):
		return
	get_tree().root.set_meta("rooms_tap", true)
	SaveData.enabled = false
	AdManager.instant = true
	Leaderboard.set_online(false)
	load("res://scripts/ui/cabin_view.gd").clock_hour = 12
	st = load("res://scripts/core/save_store.gd").new()
	st.data["online_off"] = true
	SaveData.store = st
	for lv in range(1, 101):
		st.mark_cleared("a", lv, 3)
	st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
	st.data["seen_intro"].append_array(["ftue_welcome", "help_cabin", "help_garden", "help_fishing", "tap_items_tip", "name_ask", "first_furniture_tip"])
	st.data["cabin"].append("pond")
	st.add_gold(90000)
	var P = load("res://scripts/core/products.gd")
	for id in ["exp_attic", "exp_tree", "exp_boat", String(P.THEMES[0]["id"])]:
		P.buy_with_gold(st, id)
	P.equip(st, "")
	sv = SubViewport.new()
	var tall := 1280  # --h=1600：長螢幕只點道具，後面的買賣流程用 1280 跑
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--h="):
			tall = int(a.substr(4))
	sv.size = Vector2i(720, tall)
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	m = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(m)
	await _wait(0.6)
	for area: String in ["out", "in", "garden", "attic", "tree", "boat", "lake", "peak", "pier"]:
		m.show_cabin(area)
		await _wait(0.3)
		var n := 0
		var miss := []
		for b: Button in m._home_scene.find_children("*", "Button", true, false):
			if not b.is_visible_in_tree() or b.disabled:
				continue
			var hit := [false]
			var olds := b.pressed.get_connections().map(func(c: Dictionary) -> Callable: return c["callable"])
			for c: Callable in olds:
				b.pressed.disconnect(c)
			var f := func() -> void: hit[0] = true
			b.pressed.connect(f)
			var r := b.get_global_rect()
			if r.get_center().x < 690:
				await _click(r.get_center())
				n += 1
				if not hit[0]:
					miss.append(r)
			b.pressed.disconnect(f)
			for c: Callable in olds:
				b.pressed.connect(c)
		_ok("%s 點了 %d 個 %s" % [area, n, miss], miss.is_empty())
	if tall != 1280:
		print("shot 沒過 %d 項" % bad if bad else "shot 全部過")
		get_tree().quit()
		return
	# 去別處 → 小木屋 → 買
	m.show_cabin("out")
	await _wait(0.3)
	await _click(Vector2(72, 820))
	await _wait(0.4)
	await _press("小木屋")
	_ok("指路牌走到小木屋", m._cabin_area == "in")
	var g0: int = st.gold()
	await _click(_ware("plant").get_global_rect().get_center())
	await _wait(0.4)
	_ok("買之前先擺給你看", "plant" in m._room.owned and not st.owns("plant"))
	await _press("取消")
	_ok("不買就收回去", not "plant" in m._room.owned and st.gold() == g0)
	await _click(_ware("plant").get_global_rect().get_center())
	await _wait(0.4)
	await _press("購買")
	_ok("買盆栽扣 %d" % (g0 - st.gold()), st.owns("plant") and _ware("plant") == null)
	# 擺放：拖、放回、收起來、擺出來、完成
	m._start_layout()
	await _wait(0.3)
	await _click(_ware("plant").get_global_rect().get_center())
	await _wait(0.4)
	await _mouse(Vector2(300, 300), true)
	for k in 6:
		var mm := InputEventMouseMotion.new()
		mm.button_mask = MOUSE_BUTTON_MASK_LEFT
		mm.position = Vector2(300 - k * 25, 300 + k * 8)
		mm.global_position = mm.position
		sv.push_input(mm)
		await get_tree().process_frame
	await _mouse(Vector2(175, 340), false)
	_ok("拖動盆栽 %s" % str(m._room.layout.get("plant")), m._room.layout.has("plant"))
	m.show_cabin("in")
	await _wait(0.4)
	_shot("edit_moved")
	_ok("放回原位", await _press("放回原位") and not m._room.layout.has("plant"))
	_ok("收起來", await _press("收起來") and not "plant" in m._room.owned)
	_ok("擺出來", await _press("擺出來") and "plant" in m._room.owned)
	# 換主題＋套組
	await _press("換主題")
	_shot("theme_pick")
	await _card(String(P.THEMES[0]["id"]))
	_ok("點風景畫只是先看，還沒換", String(m._room.cabin_theme) == String(P.THEMES[0]["id"]) and String(P.shop(st)["theme"]) == "")
	_ok("取消就變回來", await _press("取消") and String(m._room.cabin_theme) == "" and m._cabin_edit)
	await _press("換主題")
	await _card(String(P.THEMES[0]["id"]))
	await _press("換上")
	_ok("換主題", String(P.shop(st)["theme"]) == String(P.THEMES[0]["id"]))
	if P.has_set(String(P.THEMES[0]["id"])):
		await _press("換主題")
		_shot("theme_set")
		await _press("家具套組")
		_ok("買家具套組", P.owns(st, P.set_id(String(P.THEMES[0]["id"]))))
	_ok("完成擺放", await _press("完成") and not m._cabin_edit)
	# 採收：點一個泡泡收全部
	m.show_cabin("out")
	await _wait(0.4)
	var ripe: Array = m._room.growth_ripe
	var hit_at := Vector2(-1, -1)
	for y in range(200, 700, 12):
		for x in range(10, 710, 12):
			if hit_at.x >= 0:
				break
			if String(m._room.camp_hit(Vector2(x, y))).begins_with("harvest:") and m._room._hit_pet(Vector2(x, y)) == "":
				hit_at = Vector2(x, y)
	if hit_at.x > 0:
		await _click(hit_at)
		await _wait(0.4)
	_ok("一次採收 %d → %d" % [ripe.size(), m._room.growth_ripe.size()], ripe.size() > 1 and m._room.growth_ripe.is_empty())
	# 營火之夜
	var np := NightPages.new(m)
	m.forest = np
	m.show_cabin("out")
	await _wait(0.4)
	_shot("night_sign")
	await _press("營火之夜")
	_ok("營火之夜木牌", np.started == 1)
	await _click(m._room.fire_at())
	_ok("點營火開始", np.started == 2)
	# 音樂盒
	st.data["cabin"].append("musicbox")
	m.show_cabin("in")
	await _wait(0.4)
	var cabin: Control = m._room
	await _click(cabin.musicbox_rect().get_center())
	await _wait(0.4)
	_shot("music")
	_ok("點音樂盒開唱片", not is_instance_valid(cabin))  # 換成整頁的唱片牆
	await _press("關閉")
	# 錢不夠
	st.data["gold"] = 10
	m.show_cabin("in")
	await _wait(0.4)
	g0 = st.data["cabin"].size()
	await _click(_ware("bed").get_global_rect().get_center())
	await _wait(0.3)
	_ok("錢不夠不會買", st.data["cabin"].size() == g0 and _btn("購買") == null)
	await _click(Vector2(200, 300))
	m.show_cabin("boat")
	await _wait(0.3)
	await _press("？")
	_shot("help")
	print("shot 沒過 %d 項" % bad if bad else "shot 全部過")
	get_tree().quit()
