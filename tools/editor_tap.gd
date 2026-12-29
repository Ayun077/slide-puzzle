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
	await _tap(_find(_ed, tr("復原")))
	_check("復原", _count() == 23)
	await _tap(_find(_ed, tr("清空")))
	await _dab([Vector2i(0, 0)])
	_check("清空後再畫，就變回清空", _count() == 1 and _find(_ed, tr("復原")) == null)
	await _tap(_find(_ed, "‹"))
	await _shot("ask")
	_check("沒存會問", is_instance_valid(_ed._ask))
	_ed.notification(NOTIFICATION_WM_GO_BACK_REQUEST)
	await _wait()
	_check("返回鍵關掉視窗，圖還在", not is_instance_valid(_ed._ask) and _count() == 1)
	await _tap(_find(_ed, "‹"))
	await _tap(_find(_ed, tr("繼續畫")))
	_check("繼續畫，圖還在", not is_instance_valid(_ed._ask) and _count() == 1)
	await _dab([Vector2i(0, 0)])
	_check("擦回空白不算改過", not _ed._unsaved())
	await _tap(_find(_ed, tr("清空")))
	_check("空白時清空沒反應", _find(_ed, tr("復原")) == null)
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
	_check("舊作品沒改不會問", not _ed._unsaved())
	_ed._name_edit.text = "改名"
	_check("改名會問", _ed._unsaved())
	_ed._name_edit.text = _ed._saved[1]
	await _tap(_ed._diff_btns["easy"])
	_check("改難度會問", _ed._unsaved())
	await _tap(_ed._diff_btns["hard"])
	await _tap(_find(_ed, tr("清空")))
	_check("舊作品清空會問", _ed._unsaved())
	await _tap(_find(_ed, tr("復原")))
	_check("復原後不會問", not _ed._unsaved())
	_inside()


func _request() -> void:
	pass


func _dress() -> void:
	pass


func _album() -> void:
	pass


func _start(index: int) -> void:
	if index < 0:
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
