extends Control
## 畫自己的關卡：在 8×10 的紙上塗色 → 選難度 → 產生關卡並試玩／儲存
## 規則提示：每種顏色的格數要是 3 的倍數（三消才能清空），總共 6～54 格。

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")

const PixelUi = preload("res://scripts/ui/pixel_ui.gd")

var _scene  # editor_scene.gd：畫面都在那裡
var rows: Array = []
var brush := "R"
var difficulty := "normal"
var _canvas: Control
var _name_edit: LineEdit
var _palette_btns := {}
var _diff_btns := {}
var _painting := false
var _erase_drag := false
var _index := -1       # 正在改第幾個作品（-1＝新作品）
var _saved := []       # 存好的圖、名稱、難度：跟現在不一樣＝要留半成品
var _past: Array = []  # 每一步之前的圖，最後一個最新；重開後只留最近一步
var _stroke: Array = [] # 這一筆開始前的圖；整筆算一步
var _swapped := false  # 上一步是清空或換回原圖：就算跟存好的一樣也要留著，才復原得回來
var _resumed := false  # 打開的是改到一半的舊作品：可以換回原圖
var _done := false     # 要離開了，不再寫半成品
var _typing: Timer


func _ready() -> void:
	theme = Ui.theme()
	rows = ACustom.empty_canvas()
	var list: Array = SaveData.store.data["custom"]
	var nm := tr("我的作品 %d") % (list.size() + 1)
	if Session.edit_index >= 0 and Session.edit_index < list.size():
		_index = Session.edit_index
		var d := ACustom.decode(String(list[_index]["code"]))
		if not d.is_empty():
			nm = d["name"]
			difficulty = d["difficulty"]
			_paste(d["rows"])
	_saved = [rows.duplicate(), nm, difficulty]  # 要複製一份，不然畫的時候會一起變
	var dr := ACustom.draft(_kept())
	if not dr.is_empty():  # 接著上次的畫
		rows = dr["r"]
		nm = dr["n"]
		difficulty = dr["d"]
		if not dr["w"].is_empty():
			_past = [dr["w"]]
		_swapped = rows == _saved[0]
		_resumed = _index >= 0 and not _swapped
	_scene = load("res://scripts/ui/editor_scene.gd").new(self)
	_scene.easel(self)
	_name_edit.text = nm
	_typing = Timer.new()
	_typing.one_shot = true
	_typing.wait_time = 0.5
	_typing.timeout.connect(_keep)
	add_child(_typing)
	_name_edit.text_changed.connect(func(_t: String) -> void: _typing.start())
	_update()


## 存檔裡這張圖的半成品：新作品放在 draft，舊作品跟著那個作品走（刪掉作品就一起不見）
func _kept() -> Variant:
	return SaveData.store.data["draft"] if _index < 0 else SaveData.store.data["custom"][_index].get("draft", {})


## 自動留著畫到一半的圖：畫完一筆、清空、改名稱或難度、切到背景、離開時都會叫；跟存好的一樣就不留
func _keep() -> void:
	if _done:
		return
	var same: bool = rows == _saved[0] if _index < 0 else [rows, _name_edit.text, difficulty] == _saved
	var d := {}
	if not same or (_swapped and not _past.is_empty()):
		d = {"r": rows.duplicate(), "n": _name_edit.text, "d": difficulty, "w": [] if _past.is_empty() else _past.back().duplicate()}
	if d == _kept():
		return
	if _index < 0:
		SaveData.store.data["draft"] = d
	elif d.is_empty():
		SaveData.store.data["custom"][_index].erase("draft")
	else:
		SaveData.store.data["custom"][_index]["draft"] = d
	SaveData.save_data()


## 把裁切過的圖放回 8×10 畫布正中央
func _paste(src: Array) -> void:
	var h := src.size()
	var w := String(src[0]).length()
	var ox := (ACustom.MAX_W - w) / 2
	var oy := (ACustom.MAX_H - h) / 2
	for y in h:
		var row := String(rows[oy + y])
		var s := String(src[y])
		rows[oy + y] = row.substr(0, ox) + s + row.substr(ox + w)


func _set_brush(ch: String) -> void:
	brush = ch
	_update()


func _set_difficulty(key: String) -> void:
	difficulty = key
	_update()
	_keep()


## 右上角那顆：清空；打開改到一半的舊作品時是「原圖」
func _clear_canvas() -> void:
	var to: Array = _saved[0].duplicate() if _resumed else ACustom.empty_canvas()
	_resumed = false
	if rows != to:
		_remember(rows)
		_swapped = true
		rows = to
	_update()
	_keep()


func _remember(before: Array) -> void:
	_past.append(before.duplicate())
	if _past.size() > 50:
		_past.pop_front()


## 退一步：一筆、清空、換回原圖都算一步
func _undo() -> void:
	if _past.is_empty():
		return
	rows = _past.pop_back()
	_swapped = false
	_resumed = false
	_update()
	_keep()


func _canvas_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_painting = e.pressed
		if e.pressed:
			# 在已經是同色的格子上按下 → 這一筆變成擦除，方便修改
			var c := _cell_at(e.position)
			_erase_drag = c.x >= 0 and String(rows[c.y])[c.x] == brush and brush != "."
			_stroke = rows.duplicate()
			_paint(e.position)
		else:
			_keep()
	elif e is InputEventMouseMotion and _painting:
		_paint(e.position)


func _cell_at(p: Vector2) -> Vector2i:
	var c := Vector2i(floori(p.x / _scene.cell), floori(p.y / _scene.cell))
	if c.x < 0 or c.y < 0 or c.x >= ACustom.MAX_W or c.y >= ACustom.MAX_H:
		return Vector2i(-1, -1)
	return c


func _paint(p: Vector2) -> void:
	var c := _cell_at(p)
	if c.x < 0:
		return
	var ch := "." if _erase_drag else brush
	var r := String(rows[c.y])
	if r[c.x] == ch:
		return
	if not _stroke.is_empty():  # 這一筆第一次改到圖
		_remember(_stroke)
		_stroke = []
	_swapped = false
	_resumed = false
	rows[c.y] = r.substr(0, c.x) + ch + r.substr(c.x + 1)
	_update()


func _update() -> void:
	for key: String in _diff_btns:
		var on := key == difficulty
		PixelUi.key(_diff_btns[key], Ui.ACCENT if on else Ui.PANEL, "plain" if on else "paper")  # 選中＝橘色，跟其他頁一樣
	_scene.wipe_key("原圖" if _resumed else "清空")
	_scene.refresh(brush, ACustom.check(ACustom.crop(rows)), not _past.is_empty())
	_canvas.queue_redraw()


func _save_and_play() -> void:
	var chk := ACustom.check(ACustom.crop(rows))
	if not chk["ok"]:
		Ui.toast(self, tr("；").join(chk["problems"]))
		return
	var nm := _name_edit.text.strip_edges()
	if nm == "":
		nm = tr("我的作品")
	Ui.toast(self, tr("關卡產生中…"), 1.0)
	await get_tree().process_frame
	await get_tree().process_frame
	var level := ACustom.make_level(rows, nm, difficulty)
	if level.is_empty():
		Ui.toast(self, tr("這張圖做不出有解的關卡，換個畫法試試"))
		return
	var code := ACustom.encode(rows, nm, difficulty)
	var list: Array = SaveData.store.data["custom"]
	var entry := {"name": nm, "code": code}  # 沒有 draft：存成作品，半成品就不用了
	var idx := _index
	if idx >= 0:
		list[idx] = entry
	else:
		list.append(entry)
		idx = list.size() - 1
		SaveData.store.data["draft"] = {}
	_done = true
	SaveData.save_data()
	Session.edit_index = -1
	Session.custom = {"name": nm, "level": level, "index": idx}
	get_tree().change_scene_to_file("res://scenes/game_a.tscn")


## 不用問要不要存：半成品都留著
func _back() -> void:
	_keep()
	_done = true
	Session.edit_index = -1
	Session.open_select = "custom"
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")


func _notification(what: int) -> void:
	if what in [NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT] and _scene != null:
		_keep()
