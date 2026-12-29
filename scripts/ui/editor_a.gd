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
var _saved := []       # 剛打開時的圖、名稱、難度：跟現在不一樣＝有還沒存的改動
var _wiped: Array = [] # 剛清空前的圖：還沒再畫之前可以復原
var _ask: Control


func _ready() -> void:
	theme = Ui.theme()
	rows = ACustom.empty_canvas()
	var nm := tr("我的作品 %d") % (SaveData.store.data["custom"].size() + 1)
	if Session.edit_index >= 0 and Session.edit_index < SaveData.store.data["custom"].size():
		var e: Dictionary = SaveData.store.data["custom"][Session.edit_index]
		var d := ACustom.decode(String(e["code"]))
		if not d.is_empty():
			nm = d["name"]
			difficulty = d["difficulty"]
			_paste(d["rows"])
	_scene = load("res://scripts/ui/editor_scene.gd").new(self)
	_scene.easel(self)
	_name_edit.text = nm
	_saved = _now()
	_update()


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


## 清空，再按一次就復原
func _clear_canvas() -> void:
	if not _wiped.is_empty():
		rows = _wiped
		_wiped = []
	elif not _blank():
		_wiped = rows
		rows = ACustom.empty_canvas()
	_update()


func _blank() -> bool:
	return rows == ACustom.empty_canvas()


func _now() -> Array:
	return [rows.duplicate(), _name_edit.text, difficulty]


## 有沒有還沒存的改動。新作品的紙還是空的就不算，沒有東西會不見
func _unsaved() -> bool:
	if Session.edit_index < 0 and _blank():
		return false
	return _now() != _saved


func _canvas_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_painting = e.pressed
		if e.pressed:
			# 在已經是同色的格子上按下 → 這一筆變成擦除，方便修改
			var c := _cell_at(e.position)
			_erase_drag = c.x >= 0 and String(rows[c.y])[c.x] == brush and brush != "."
			_paint(e.position)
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
	_wiped = []
	rows[c.y] = r.substr(0, c.x) + ch + r.substr(c.x + 1)
	_update()


func _update() -> void:
	for key: String in _diff_btns:
		var on := key == difficulty
		PixelUi.key(_diff_btns[key], Ui.ACCENT if on else Ui.PANEL, "plain" if on else "paper")  # 選中＝橘色，跟其他頁一樣
	_scene.wipe_key(not _wiped.is_empty())
	_scene.refresh(brush, ACustom.check(ACustom.crop(rows)))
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
	var entry := {"name": nm, "code": code}
	var idx := Session.edit_index
	if idx >= 0 and idx < list.size():
		list[idx] = entry
	else:
		list.append(entry)
		idx = list.size() - 1
	SaveData.save_data()
	Session.edit_index = -1
	Session.custom = {"name": nm, "level": level, "index": idx}
	get_tree().change_scene_to_file("res://scenes/game_a.tscn")


func _back() -> void:
	if not _unsaved():
		_leave()
		return
	if is_instance_valid(_ask):
		return
	_name_edit.release_focus()  # 收起手機鍵盤
	load("res://scripts/ui/sign_board.gd").use("hang")
	_ask = Ui.overlay(self, tr("還沒存檔"), tr("離開後，這次畫的會不見。"), Ui.DANGER, [
		[tr("離開"), _leave, Ui.DANGER], [tr("繼續畫"), _stay, Ui.PANEL]])


func _stay() -> void:
	if is_instance_valid(_ask):
		_ask.queue_free()
	_ask = null


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:  # 手機返回鍵：先關視窗
		_stay()


func _leave() -> void:
	Session.edit_index = -1
	Session.open_select = "custom"
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")
