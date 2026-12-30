extends "res://tools/goods_tap.gd"
## 關卡編輯器的點擊檢查（2026-12-29），順便截圖。用法和注意事項同 goods_tap
## --tool=editor_tap --pixel [--out=<資料夾>] [--lang=es] [--h=1600] [--w=1280]

const Session = preload("res://scripts/core/session.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")

var _ed: Control
var _w := 720


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--w="):
			_w = int(a.substr(4))
	await super()


func _market() -> void:
	await _start(-1)
	await _shot("empty")
	await _dab([Vector2i(2, 2), Vector2i(3, 2)])  # 一打開就畫，什麼都沒按
	await _start(-1, false)
	_check("新圖：一打開就畫，重開還在", _count() == 2)
	await _start(-1)
	_inside()
	for ch: String in APictures.COLORS.keys() + ["."]:
		await _tap(_ed._palette_btns[ch])
		_check("顏料 " + ch, _ed.brush == ch)
	await _tap(_ed._palette_btns["B"])
	for y in ACustom.MAX_H:  # 每一格都點得到，而且只塗到那一格
		for x in ACustom.MAX_W:
			await _dab([Vector2i(x, y)])
			if _count() != 1 or String(_ed.rows[y])[x] != "B":
				_check("塗 %d,%d" % [x, y], false)
			await _dab([Vector2i(x, y)])  # 同色再點一次＝擦掉
	_check("每一格都塗得到、再點會擦掉", _count() == 0)
	await _dab([Vector2i(0, 0), Vector2i(1, 0), Vector2i(2, 0), Vector2i(3, 0)])
	_check("拖曳連續塗", _count() == 4)
	await _shot("few")
	await _tap(_ed._palette_btns["."])
	await _dab([Vector2i(3, 0)])
	_check("橡皮擦", _count() == 3)
	for c: String in ["B", "R", "Y", "W", "K"]:
		await _tap(_ed._palette_btns[c])
		var y := ["B", "R", "Y", "W", "K"].find(c) + 2
		await _dab([Vector2i(1, y), Vector2i(2, y), Vector2i(3, y), Vector2i(4, y)])
	await _shot("missing")
	await _tap(_go())
	_check("不是 3 的倍數不能存", (SaveData.store.data["custom"] as Array).is_empty())
	await _shot("toast")
	await get_tree().create_timer(2.6).timeout  # 等提示消失再截圖
	await _tap(_find(_ed, tr("清空")))
	_check("清空", _count() == 0)
	await _shot("wiped")
	_inside()
	await _tap(_back())
	_check("復原", _count() == 23)
	await _tap(_find(_ed, tr("清空")))
	await _dab([Vector2i(0, 0)])
	_check("清空後再畫", _count() == 1)
	await _start(-1, false)
	_check("新圖：重開還在", _count() == 1)
	await _tap(_find(_ed, tr("清空")))
	await _start(-1, false)
	_check("清空後重開，還能復原", _count() == 0 and not _back().disabled)
	await _tap(_back())
	_check("復原回來", _count() == 1)
	_check("重開後只能退一步", _back().disabled)
	await _tap(_ed._palette_btns["K"])  # 重開後顏料會回到第一個
	await _dab([Vector2i(0, 0)])
	_check("擦回空白就不留草稿", SaveData.store.data["draft"] == {})
	var steps: int = _ed._past.size()
	await _tap(_find(_ed, tr("清空")))
	_check("空白時清空不算一步", _ed._past.size() == steps)
	await _start(-1)
	_check("還沒畫不能退", _back().disabled)
	await _dab([Vector2i(1, 1), Vector2i(2, 1), Vector2i(3, 1)])
	await _dab([Vector2i(1, 1), Vector2i(2, 1)])  # 同色＝擦掉兩格
	await _tap(_ed._palette_btns["B"])
	await _dab([Vector2i(3, 1), Vector2i(4, 1)])
	await _tap(_ed._palette_btns["."])
	await _dab([Vector2i(7, 7)])  # 擦空白的地方不算一步
	_check("三筆＝三步", _ed._past.size() == 3 and _count() == 2)
	await _shot("undo")
	await _tap(_back())
	_check("退一筆蓋色", _count() == 1 and String(_ed.rows[1]) == "...R....")
	await _tap(_back())
	_check("退一筆擦除", _count() == 3)
	await _start(-1, false)
	_check("重開後還能退一步", _count() == 3)
	await _tap(_back())
	_check("退到空白，草稿也清掉", _count() == 0 and _back().disabled and SaveData.store.data["draft"] == {})
	await _tap(_ed._palette_btns["B"])
	for i in 60:
		await _dab([Vector2i(i % 8, i / 8)])
	for i in 60:
		await _tap(_back())
	_check("最多記 50 步", _count() == 10)
	for key: String in ["hard", "easy", "normal"]:
		await _tap(_ed._diff_btns[key])
		_check("難度 " + key, _ed.difficulty == key)


func _bag() -> void:
	await _start(-1)
	var full := []
	for y in ACustom.MAX_H:
		full.append("ROYGLBCP" if y % 2 else "VNEWKSRO")
	_ed.rows = full
	_ed._update()
	await _shot("over")
	var code := ACustom.encode(APictures.PICTURES[12]["rows"], "我的小雞最喜歡吃玉米粒啊", "hard")
	SaveData.store.data["custom"] = [{"name": "我的小雞最喜歡吃玉米粒啊", "code": code}]
	await _start(0)
	_check("編輯舊作品：名稱、難度、圖", _ed._name_edit.text == "我的小雞最喜歡吃玉米粒啊" and _ed.difficulty == "hard" and _count() > 0)
	await _shot("edit")
	var work: Dictionary = SaveData.store.data["custom"][0]
	var n := _count()
	_ed._keep()
	_check("舊作品沒改不留草稿", not work.has("draft"))
	await _dab([Vector2i(7, 9)])
	await _start(0, false)
	_check("舊作品：一打開就畫，重開還在", _count() == n + 1)
	await _dab([Vector2i(7, 9)])
	_check("擦回原樣就不留", not work.has("draft"))
	_ed._name_edit.text = "改名"
	_ed._name_edit.text_changed.emit("改名")
	await get_tree().create_timer(0.7).timeout
	await _tap(_ed._diff_btns["easy"])
	await _start(0, false)
	_check("名稱、難度重開還在", _ed._name_edit.text == "改名" and _ed.difficulty == "easy" and _find(_ed, tr("清空")) != null)
	await _tap(_ed._palette_btns["B"])
	await _dab([Vector2i(0, 0)])
	await _start(0, false)
	_check("舊作品：圖重開還在", _count() == n + 1 and work["code"] == code)
	await _shot("resume")
	await _tap(_find(_ed, tr("原圖")))
	_check("原圖", _count() == n)
	await _tap(_back())
	_check("原圖也能復原", _count() == n + 1)
	await _start(0, false)
	await _tap(_find(_ed, tr("原圖")))
	_ed._name_edit.text = _ed._saved[1]
	await _tap(_ed._diff_btns["hard"])
	await _tap(_ed._palette_btns["B"])
	await _dab([Vector2i(0, 0)])
	await _dab([Vector2i(0, 0)])
	_check("改回跟存好的一樣就不留草稿", not work.has("draft"))
	_inside()


## 作品列表：畫到一半的新圖貼在畫架上，改到一半的作品按鍵是「繼續畫」
func _request() -> void:
	var menu := await _open("settings", 100)
	_sv.size = Vector2i(_w, _h)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	menu.show_custom()
	await _wait()
	_check("沒有半成品：畫新關卡", _word(menu, tr("畫新關卡")))
	var half := ACustom.empty_canvas()
	for y in 7:
		half[y + 1] = (String(APictures.PICTURES[12]["rows"][y]) + "........").left(8)
	var d := {"r": half, "n": "", "d": "normal", "w": []}
	var code := ACustom.encode(APictures.PICTURES[5]["rows"], "西瓜", "normal")
	SaveData.store.data["draft"] = d
	SaveData.store.data["custom"] = [{"name": "西瓜", "code": code, "draft": d}, {"name": "西瓜 2", "code": code}]
	menu.show_custom()
	await _wait()
	_check("有半成品：繼續畫", _word(menu, tr("繼續畫")) and not _word(menu, tr("畫新關卡")))
	await _shot("list")
	for i in 2:
		load("res://scripts/ui/scene_pages.gd").new(menu)._work_dialog(i)
		await _wait()
		_check("作品 %d 的按鍵" % i, _find(menu._dialog, tr("繼續畫" if i == 0 else "編輯")) != null)
		if i == 0:
			await _shot("list_work")
		menu._close_dialog()
	for x: Array in [[10, "RRRRRRRR"], [1, "R......."]]:  # 整張塗滿也不會壓到字
		var full := ACustom.empty_canvas()
		for y in x[0]:
			full[y] = x[1]
		SaveData.store.data["draft"]["r"] = full
		menu.show_custom()
		await _wait()
		await _shot("list_%d" % x[0])


func _word(n: Node, text: String) -> bool:
	return n.find_children("*", "Label", true, false).any(func(l: Label) -> bool: return l.text == text and l.is_visible_in_tree() and not l.is_queued_for_deletion())


func _dress() -> void:
	pass


func _album() -> void:
	pass


func _start(index: int, fresh := true) -> void:
	if index < 0 and fresh:
		await _open("settings", 100)
	_sv.size = Vector2i(_w, _h)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	for c in _sv.get_children():
		_sv.remove_child(c)
		c.queue_free()
	Session.edit_index = index
	_ed = load("res://scenes/editor_a.tscn").instantiate()
	_sv.add_child(_ed)
	await _wait()


func _back() -> Button:
	for b: Button in _ed.find_children("*", "Button", true, false):
		if b.has_meta("undo"):
			return b
	return null


func _go() -> Button:
	for b: Button in _ed.find_children("*", "Button", true, false):
		if b.has_meta("go"):
			return b
	return null


func _count() -> int:
	return int(ACustom.check(ACustom.crop(_ed.rows))["total"])


## 每顆按鍵都整顆在畫面裡、互相不疊
func _inside() -> void:
	var all: Array = _ed.find_children("*", "Button", true, false)
	all.append(_ed._name_edit)
	all.append(_ed._canvas)
	for i in all.size():
		var r: Rect2 = all[i].get_global_rect()
		if not Rect2(0, 0, _w, _h).encloses(r):
			_check("超出畫面：%s %s" % [all[i], r], false)
		for k in i:
			if all[k].get_global_rect().intersects(r):
				_check("疊到：%s %s" % [all[i], all[k]], false)
	_check("按鍵都在畫面裡、不重疊", true)


func _dab(cells: Array) -> void:
	for i in cells.size():
		var at: Vector2 = _ed._canvas.global_position + (Vector2(cells[i]) + Vector2(0.5, 0.5)) * _ed._scene.cell
		if i == 0:
			_press(at, true)
		var mv := InputEventMouseMotion.new()
		mv.position = at
		mv.global_position = at
		mv.button_mask = MOUSE_BUTTON_MASK_LEFT
		_sv.push_input(mv, true)
	_press(_ed._canvas.global_position + Vector2(5, 5), false)
	await get_tree().process_frame


func _press(at: Vector2, down: bool) -> void:
	var ev := InputEventMouseButton.new()
	ev.button_index = MOUSE_BUTTON_LEFT
	ev.pressed = down
	ev.position = at
	ev.global_position = at
	_sv.push_input(ev, true)
