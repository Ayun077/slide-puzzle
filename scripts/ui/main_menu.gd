extends Control
## 主選單：選原型 → 選關卡

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const PictureView = preload("res://scripts/ui/picture_view.gd")

const PROTOS := {
	"a": {"name": "原型 A　箭頭 × 暫存區", "desc": "每關是一張像素圖。點方塊讓它沿箭頭滑出，依序排進下方 5 格暫存區；\n連續 3 個同色才消除。把整張圖拆完、收進圖鑑！", "scene": "res://scenes/game_a.tscn"},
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
		var label := ("✓ %d" if done else "%d") % i
		var font_size := 38
		if proto == "a":
			# 星數（撞牆 0／1／2 次 → 3／2／1 星）＋同一關每天只能挑戰 3 次：顯示今天剩幾次
			var st := SaveData.stars(proto, i)
			var left := maxi(0, SaveData.attempts_left(proto, i))
			label = "%d\n%s\n%s" % [i, "★".repeat(st) + "☆".repeat(3 - st) if done else "☆☆☆", ("剩 %d 次" % left) if left > 0 else "明天再來"]
			font_size = 23
		var b := Ui.button(label, Vector2(140, 120), Ui.GOOD if done else Ui.PANEL)
		b.add_theme_font_size_override("font_size", font_size)
		b.pressed.connect(_start.bind(proto, i))
		grid.add_child(b)
	_content.add_child(Ui.label("已過關 %d / %d　（原型試玩：所有關卡皆可直接選）" % [cleared, n], 24, Ui.DIM))
	if proto == "a":
		_content.add_child(Ui.label("★ 共 %d / %d（過關時剩幾顆愛心就得幾顆星）" % [SaveData.total_stars("a"), n * 3], 22, Ui.ACCENT))
		_content.add_child(Ui.label("每關是一張像素圖，拆完就收進圖鑑", 22, Ui.DIM))
		_content.add_child(Ui.label("每關每天可挑戰 %d 次，用完可看廣告多一次" % SaveData.DAILY_ATTEMPTS, 22, Ui.DIM))
		var gal := Ui.button("圖鑑　%d / %d" % [cleared, n], Vector2(0, 96), Ui.ACCENT)
		gal.pressed.connect(show_gallery)
		_content.add_child(gal)
	else:
		_content.add_child(Ui.label("難度依機器人過關率排序，報告在 docs/reports/", 22, Ui.DIM))


func show_gallery() -> void:
	_clear()
	var top := HBoxContainer.new()
	var back := Ui.button("‹ 返回", Vector2(150, 76))
	back.pressed.connect(show_select.bind("a"))
	top.add_child(back)
	var t := Ui.label("圖鑑", 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	_content.add_child(top)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var grid := GridContainer.new()
	grid.columns = 4
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 18)
	scroll.add_child(grid)
	for i in range(1, LevelLib.count("a") + 1):
		var d := LevelLib.load_level("a", i)
		if not d.has("picture"):
			continue
		var done := SaveData.is_cleared("a", i)
		var cell := VBoxContainer.new()
		cell.custom_minimum_size = Vector2(146, 0)
		var frame := PanelContainer.new()
		var sb := StyleBoxFlat.new()
		sb.bg_color = Ui.BG2
		sb.set_corner_radius_all(14)
		sb.set_content_margin_all(8)
		frame.add_theme_stylebox_override("panel", sb)
		var cc := CenterContainer.new()
		cc.custom_minimum_size = Vector2(130, 150)
		cc.add_child(PictureView.make(d["picture"]["rows"], 14.0, not done))
		frame.add_child(cc)
		cell.add_child(frame)
		cell.add_child(Ui.label(("%d. %s" % [i, d["picture"]["name"]]) if done else ("%d. ？？？" % i), 20, Ui.TEXT if done else Ui.DIM))
		grid.add_child(cell)


func _start(proto: String, level: int) -> void:
	Session.proto = proto
	Session.level = level
	get_tree().change_scene_to_file(PROTOS[proto]["scene"])
