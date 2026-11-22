extends Control
## 主選單：選原型 → 選關卡

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")

const PROTOS := {
	"a": {"name": "原型 A　箭頭 × 暫存區", "desc": "點方塊讓它沿箭頭滑出，進入下方 5 格暫存區；\n湊滿 3 個同色就消除。規劃滑出的顏色順序！", "scene": "res://scenes/game_a.tscn"},
	"b": {"name": "原型 B　六角分類 × 重力", "desc": "把疊拖到空格，同色會自動聚集，滿 10 片消除；\n每 5 手盤面會朝預告方向傾斜滑動。", "scene": "res://scenes/game_b.tscn"},
}

var _content: VBoxContainer


func _ready() -> void:
	if "--screenshots" in OS.get_cmdline_user_args() and get_parent() == get_tree().root:
		# 自動截圖模式：交給截圖工具，不顯示主選單
		get_tree().root.add_child.call_deferred(load("res://tools/screenshot_runner.gd").new())
		queue_free()
		return
	theme = Ui.theme()
	Ui.background(self)
	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	var ins := Ui.safe_insets(self)
	margin.add_theme_constant_override("margin_left", 40)
	margin.add_theme_constant_override("margin_right", 40)
	margin.add_theme_constant_override("margin_top", 60 + int(ins.x))
	margin.add_theme_constant_override("margin_bottom", 40 + int(ins.y))
	add_child(margin)
	_content = VBoxContainer.new()
	_content.add_theme_constant_override("separation", 26)
	margin.add_child(_content)
	if Session.open_select != "":
		var p := Session.open_select
		Session.open_select = ""
		show_select(p)
	else:
		show_main()


func _clear() -> void:
	for c in _content.get_children():
		c.queue_free()


func show_main() -> void:
	_clear()
	_content.add_child(Ui.label("益智原型試玩", 64, Ui.TEXT))
	_content.add_child(Ui.label("puzzle-proto · 里程碑 1", 26, Ui.DIM))
	var spacer := Control.new()
	spacer.custom_minimum_size = Vector2(0, 40)
	_content.add_child(spacer)
	for key in PROTOS:
		var info: Dictionary = PROTOS[key]
		var btn := Ui.button(info["name"], Vector2(0, 120), Ui.ACCENT if key == "a" else Ui.PALETTE[1])
		btn.add_theme_font_size_override("font_size", 36)
		btn.pressed.connect(show_select.bind(key))
		_content.add_child(btn)
		var d := Ui.label(info["desc"], 24, Ui.DIM)
		d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_content.add_child(d)
		var gap := Control.new()
		gap.custom_minimum_size = Vector2(0, 20)
		_content.add_child(gap)


func show_select(proto: String) -> void:
	_clear()
	var info: Dictionary = PROTOS[proto]
	var top := HBoxContainer.new()
	var back := Ui.button("‹ 返回", Vector2(150, 76))
	back.pressed.connect(show_main)
	top.add_child(back)
	var t := Ui.label(info["name"], 30)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	_content.add_child(top)
	var n := LevelLib.count(proto)
	if n == 0:
		_content.add_child(Ui.label("找不到關卡檔，請先執行 tools/build_levels.gd", 26, Ui.DANGER))
		return
	var grid := GridContainer.new()
	grid.columns = 4
	grid.add_theme_constant_override("h_separation", 18)
	grid.add_theme_constant_override("v_separation", 18)
	_content.add_child(grid)
	var cleared := 0
	for i in range(1, n + 1):
		var done := SaveData.is_cleared(proto, i)
		if done:
			cleared += 1
		var b := Ui.button(("✓ %d" if done else "%d") % i, Vector2(140, 120), Ui.GOOD if done else Ui.PANEL)
		b.add_theme_font_size_override("font_size", 38)
		b.pressed.connect(_start.bind(proto, i))
		grid.add_child(b)
	_content.add_child(Ui.label("已過關 %d / %d　（原型試玩：所有關卡皆可直接選）" % [cleared, n], 24, Ui.DIM))
	var rep := Ui.label("難度依 %s 排序，報告在 docs/reports/" % ("解題器＋隨機遊玩過關率" if proto == "a" else "機器人過關率"), 22, Ui.DIM)
	_content.add_child(rep)


func _start(proto: String, level: int) -> void:
	Session.proto = proto
	Session.level = level
	get_tree().change_scene_to_file(PROTOS[proto]["scene"])
