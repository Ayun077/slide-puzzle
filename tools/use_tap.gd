extends "res://tools/rooms_tap.gd"
## 主角使用家具（坐、躺、烤火、聽音樂）：真的用滑鼠點，並拍每種姿勢（--tool=use_tap --pixel --out=<資料夾>）
const Use = preload("res://scripts/ui/furniture_use.gd")
const P = preload("res://scripts/core/products.gd")

func _room() -> Control:
	return m._room

func _open(a: String) -> void:
	m._cabin_edit = false
	m._edit_item = ""
	m.show_cabin(a)
	await _wait(0.8)
	_room()._use._idle = 9999.0

func _tap(id: String) -> void:
	var v := _room()
	await _click(v.get_global_transform_with_canvas() * (v.item_rect(id).get_center()))

func _until(want: String, most: float) -> bool:
	var n := 0.0
	while _room()._use.phase != want and n < most:
		await _wait(0.1)
		n += 0.1
	return _room()._use.phase == want

func _ready() -> void:
	get_window().position = Vector2i(-6000, 0)
	get_window().mode = Window.MODE_WINDOWED
	get_window().position = Vector2i(-6000, 0)
	SaveData.enabled = false
	st = SaveData.store
	st.reset() if st.has_method("reset") else null
	for i: String in ["chair", "table", "bed", "rug", "musicbox", "fireplace", "campfire", "tent", "logs", "camp_chair", "sleeping_bag", "smores", "pond", "rocking", "hammock", "fest_moon_chair"]:
		if not i in st.data["cabin"]:
			st.data["cabin"].append(i)
	st.data["seen_intro"].append_array(["help_cabin", "tap_items_tip"])
	st.add_gold(90000)
	for id: String in ["exp_attic", "exp_tree"]:
		P.buy_with_gold(st, id)
	sv = SubViewport.new()
	sv.size = Vector2i(720, 1280)
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--h="):
			sv.size.y = int(a.substr(4))
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	m = load("res://scenes/main_menu.tscn").instantiate()
	sv.add_child(m)
	await _wait(0.5)
	for e: Array in [["in", "chair"], ["in", "bed"], ["in", "fest_moon_chair"], ["out", "camp_chair"], ["out", "logs"], ["out", "sleeping_bag"], ["out", "smores"], ["attic", "rocking"], ["tree", "hammock"]]:
		if _room() == null or _room().area != e[0]:
			await _open(e[0])
		var u: RefCounted = _room()._use
		await _tap(e[1])
		_ok("點 %s：主角走過去" % e[1], u.phase == "go" and u.id == e[1])
		_ok("%s：走到並開始用" % e[1], await _until("on", 14.0))
		await _wait(0.6)
		_shot("use_" + e[1])
		await _tap(e[1])
		_ok("%s：再點一次就起身" % e[1], u.phase in ["back", ""])
		_ok("%s：走回原地" % e[1], await _until("", 14.0))
		u._idle = 9999.0
	# 用到一半換一件、時間到自己起身
	await _open("in")
	var w: RefCounted = _room()._use
	await _tap("chair")
	await _until("on", 14.0)
	await _tap("bed")
	_ok("用到一半點別件：改去新的那件", w.phase == "go" and w.id == "bed")
	await _until("on", 14.0)
	w.t0 -= 11.5
	_ok("時間到自己起身", await _until("back", 3.0))
	# 沒人點也會自己去用
	await _until("", 14.0)
	w._idle = 0.05
	await _wait(0.3)
	_ok("沒人點也會自己去用", w.phase == "go")
	# 音樂盒：開唱片牆，回來時在旁邊跳舞
	await _open("in")
	await _tap("musicbox")
	await _wait(0.6)
	_ok("點音樂盒照樣開唱片牆", Use.next_use == "musicbox")
	await _open("in")
	_ok("回到屋裡走去音樂盒", _room()._use.id == "musicbox")
	await _until("on", 14.0)
	await _wait(0.8)
	_shot("use_musicbox")
	# 營火：開料理頁，回來時坐在火邊烤
	await _open("out")
	await _tap("campfire")
	await _wait(0.6)
	_ok("點營火照樣開料理頁", Use.next_use == "campfire")
	await _open("out")
	_ok("回到營地去火邊", _room()._use.id == "campfire")
	await _until("on", 14.0)
	await _wait(6.0)
	_shot("use_campfire")
	# 狂點：連點不同家具三十下，最後還是走得回來
	await _open("in")
	for k in 30:
		await _tap(["chair", "bed", "fest_moon_chair"][k % 3])
	_room()._use._leave(_room())
	_ok("連點三十下後走得回來", await _until("", 20.0))
	# 露營椅右半邊疊到池塘的點擊範圍：點椅子要坐下，點水面才是釣魚
	await _open("out")
	var cr: Rect2 = _room().item_rect("camp_chair")
	await _click(_room().get_global_transform_with_canvas() * Vector2(cr.end.x - 12, cr.position.y + 16))
	_ok("點露營椅右邊是坐下、不是釣魚", _room() != null and _room()._use.id == "camp_chair")
	# 搬走的家具也跟得上
	await _open("in")
	_room().layout["chair"] = [0.4, 0.05]
	await _wait(1.5)
	await _tap("chair")
	await _until("on", 14.0)
	await _wait(0.5)
	_shot("use_moved")
	_ok("家具搬走後坐在新位置", _room()._use.at.x > 720 * 0.45)
	# 擺放模式不會自己走去用
	m._start_layout()
	await _wait(0.6)
	_room()._use._idle = 0.01
	await _wait(0.4)
	_ok("擺放模式不會自己去用", _room()._use.phase == "")
	print("shot 使用家具檢查完成：問題 %d" % bad)
	get_tree().quit(1 if bad > 0 else 0)
