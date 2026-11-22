extends Control
## 主選單：主線關卡、推動模式、自己畫關卡、圖鑑
## （原型 B 已在 2026-11-22 從選單移除；程式與測試保留在 scripts/proto_b，需要時可再接回）

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const PictureView = preload("res://scripts/ui/picture_view.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")

const PROTOS := {
	"a": {"name": "主線關卡", "desc": "每關是一張像素圖。點方塊讓它沿箭頭滑出，依序排進下方 5 格暫存區；\n連續 3 個同色才消除。把整張圖拆完、收進圖鑑！", "scene": "res://scenes/game_a.tscn"},
	"p": {"name": "推動模式", "desc": "點方塊往前推，擋路的那一串會被推動，頂到邊緣的方塊被推出盤面。有步數上限。", "scene": "res://scenes/game_a.tscn"},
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
		if p == "custom":
			show_custom()
		else:
			show_select(p)
	else:
		show_main()


func _clear() -> void:
	for c in _content.get_children():
		c.queue_free()


func show_main() -> void:
	_clear()
	_content.add_child(Ui.label("puzzle-proto", 64, Ui.TEXT))
	_content.add_child(Ui.label("（正式名稱待定）· 里程碑 2", 24, Ui.DIM))
	var how := Ui.label("點方塊讓它沿箭頭滑出，依序排進下方暫存區，\n連續 3 個同色才消除。把整張像素圖拆完！", 24, Ui.DIM)
	how.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_content.add_child(how)
	var spacer := Control.new()
	spacer.custom_minimum_size = Vector2(0, 20)
	_content.add_child(spacer)
	var n := LevelLib.count("a")
	var cleared := 0
	for i in range(1, n + 1):
		if SaveData.is_cleared("a", i):
			cleared += 1
	var entries := [
		["主線關卡", "已過關 %d / %d　★ %d" % [cleared, n, SaveData.total_stars("a")], show_select.bind("a"), Ui.ACCENT],
		["推動模式", "★ %d / %d" % [SaveData.total_stars("p"), LevelLib.count("p") * 3], show_select.bind("p"), Ui.PALETTE[3]],
		["自己畫關卡", "畫一張像素圖，變成保證有解的關卡", show_custom, Ui.PALETTE[1]],
		["圖鑑", "集滿主題系列可以領道具", show_gallery, Ui.PALETTE[2]],
	]
	for en in entries:
		var btn := Ui.button(en[0], Vector2(0, 112), en[3])
		btn.add_theme_font_size_override("font_size", 36)
		btn.pressed.connect(en[2])
		_content.add_child(btn)
		_content.add_child(Ui.label(en[1], 22, Ui.DIM))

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
		if proto == "a" or proto == "p":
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
		var more := HBoxContainer.new()
		more.add_theme_constant_override("separation", 16)
		_content.add_child(more)
		var gal := Ui.button("圖鑑 %d/%d" % [cleared, n], Vector2(0, 96), Ui.ACCENT)
		gal.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		gal.pressed.connect(show_gallery)
		more.add_child(gal)
		var mine := Ui.button("自己畫關卡", Vector2(0, 96), Ui.PALETTE[1])
		mine.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		mine.pressed.connect(show_custom)
		more.add_child(mine)
		var push := Ui.button("推動模式", Vector2(0, 96), Ui.PALETTE[3])
		push.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		push.pressed.connect(show_select.bind("p"))
		more.add_child(push)
	elif proto == "p":
		_content.add_child(Ui.label("★ 共 %d / %d（步數 ≤ 標準 3 星、≤ 1.4 倍 2 星）" % [SaveData.total_stars("p"), n * 3], 22, Ui.ACCENT))
		var d := Ui.label(PROTOS["p"]["desc"] + "\n每關每天可挑戰 %d 次。" % SaveData.DAILY_ATTEMPTS, 22, Ui.DIM)
		d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_content.add_child(d)
	else:
		_content.add_child(Ui.label("難度依機器人過關率排序，報告在 docs/reports/", 22, Ui.DIM))


const ITEM_NAMES := {"undo": "撤銷", "hint": "提示", "slot": "暫存 +1"}


func show_gallery() -> void:
	_clear()
	var top := HBoxContainer.new()
	var back := Ui.button("‹ 返回", Vector2(150, 76))
	back.pressed.connect(show_main)
	top.add_child(back)
	var t := Ui.label("圖鑑", 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	_content.add_child(top)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 14)
	scroll.add_child(list)
	# 依主題系列分組：關卡編號 → 圖 id → 系列
	var by_series := {}
	for i in range(1, LevelLib.count("a") + 1):
		var d := LevelLib.load_level("a", i)
		if not d.has("picture"):
			continue
		var sid := _series_of(String(d["picture"]["id"]))
		if not by_series.has(sid):
			by_series[sid] = []
		by_series[sid].append([i, d])
	for se in APictures.SERIES:
		var entries: Array = by_series.get(se["id"], [])
		if entries.is_empty():
			continue
		var got := 0
		for en in entries:
			if SaveData.is_cleared("a", int(en[0])):
				got += 1
		list.add_child(_series_header(se, got, entries.size()))
		var grid := GridContainer.new()
		grid.columns = 4
		grid.add_theme_constant_override("h_separation", 12)
		grid.add_theme_constant_override("v_separation", 12)
		list.add_child(grid)
		for en in entries:
			grid.add_child(_gallery_cell(int(en[0]), en[1]))


static func _series_of(pic_id: String) -> String:
	for p in APictures.PICTURES:
		if p["id"] == pic_id:
			return String(p.get("series", ""))
	return ""


func _series_header(se: Dictionary, got: int, total: int) -> Control:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	var name_l := Ui.label("%s　%d / %d" % [se["name"], got, total], 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	name_l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(name_l)
	var parts := []
	for it in se["reward"]:
		parts.append("%s ×%d" % [ITEM_NAMES.get(it, it), se["reward"][it]])
	var reward_txt := "、".join(parts)
	if SaveData.store.series_claimed(se["id"]):
		row.add_child(Ui.label("已領取", 22, Ui.GOOD))
	elif got >= total:
		var b := Ui.button("領取：" + reward_txt, Vector2(0, 60), Ui.ACCENT)
		b.add_theme_font_size_override("font_size", 22)
		b.pressed.connect(_claim_series.bind(se))
		row.add_child(b)
	else:
		row.add_child(Ui.label("集滿送 " + reward_txt, 20, Ui.DIM))
	return row


func _claim_series(se: Dictionary) -> void:
	if SaveData.claim_series(se["id"], se["reward"]):
		show_gallery()
		Ui.toast(self, "「%s」系列集滿！道具已加入" % se["name"])


func _gallery_cell(i: int, d: Dictionary) -> Control:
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
	return cell

# ---------- 我的關卡（自己畫） ----------

var _import_edit: LineEdit
var _dialog: Control


func show_custom() -> void:
	_clear()
	var top := HBoxContainer.new()
	var back := Ui.button("‹ 返回", Vector2(150, 76))
	back.pressed.connect(show_main)
	top.add_child(back)
	var t := Ui.label("我的關卡", 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	_content.add_child(top)
	var draw := Ui.button("＋ 畫新關卡", Vector2(0, 96), Ui.ACCENT)
	draw.pressed.connect(_open_editor.bind(-1))
	_content.add_child(draw)
	var imp := HBoxContainer.new()
	imp.add_theme_constant_override("separation", 12)
	_import_edit = LineEdit.new()
	_import_edit.placeholder_text = "貼上朋友的分享代碼"
	_import_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_import_edit.custom_minimum_size = Vector2(0, 72)
	_import_edit.add_theme_font_size_override("font_size", 24)
	imp.add_child(_import_edit)
	var ib := Ui.button("匯入", Vector2(120, 72))
	ib.pressed.connect(_import_code)
	imp.add_child(ib)
	_content.add_child(imp)
	var list: Array = SaveData.store.data["custom"]
	if list.is_empty():
		var hint := Ui.label("還沒有作品。畫一張像素圖，就會自動變成保證有解的關卡！\n每種顏色的格數要是 3 的倍數。", 24, Ui.DIM)
		hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_content.add_child(hint)
		return
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 12)
	scroll.add_child(v)
	for i in list.size():
		v.add_child(_custom_row(i, list[i]))


func _custom_row(i: int, e: Dictionary) -> Control:
	var d := ACustom.decode(String(e["code"]))
	var panel := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = Ui.BG2
	sb.set_corner_radius_all(16)
	sb.set_content_margin_all(12)
	panel.add_theme_stylebox_override("panel", sb)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	panel.add_child(row)
	var cc := CenterContainer.new()
	cc.custom_minimum_size = Vector2(90, 100)
	if not d.is_empty():
		var rws: Array = d["rows"]
		cc.add_child(PictureView.make(rws, floorf(88.0 / maxf(rws.size(), String(rws[0]).length()))))
	row.add_child(cc)
	var info := VBoxContainer.new()
	info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	info.add_child(Ui.label(String(e["name"]), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	var diff := "" if d.is_empty() else String(ACustom.DIFFICULTY_NAMES.get(d["difficulty"], ""))
	info.add_child(Ui.label(diff, 22, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
	var btns := HBoxContainer.new()
	btns.add_theme_constant_override("separation", 8)
	for spec in [["玩", _play_custom, Ui.ACCENT], ["編輯", _open_editor, Ui.PANEL], ["分享", _share_custom, Ui.PANEL], ["刪除", _ask_delete_custom, Ui.PANEL]]:
		var b := Ui.button(spec[0], Vector2(88, 60), spec[2])
		b.add_theme_font_size_override("font_size", 22)
		b.pressed.connect(spec[1].bind(i))
		btns.add_child(b)
	info.add_child(btns)
	row.add_child(info)
	return panel


func _open_editor(index: int) -> void:
	Session.edit_index = index
	get_tree().change_scene_to_file("res://scenes/editor_a.tscn")


func _play_custom(i: int) -> void:
	var e: Dictionary = SaveData.store.data["custom"][i]
	var d := ACustom.decode(String(e["code"]))
	Ui.toast(self, "關卡產生中…", 1.0)
	await get_tree().process_frame
	await get_tree().process_frame
	var level := {} if d.is_empty() else ACustom.make_level(d["rows"], d["name"], d["difficulty"])
	if level.is_empty():
		Ui.toast(self, "這個作品的代碼壞掉了")
		return
	Session.custom = {"name": String(e["name"]), "level": level, "index": i}
	get_tree().change_scene_to_file("res://scenes/game_a.tscn")


func _share_custom(i: int) -> void:
	var code := String(SaveData.store.data["custom"][i]["code"])
	DisplayServer.clipboard_set(code)
	var box := LineEdit.new()
	box.text = code
	box.editable = false
	box.custom_minimum_size = Vector2(480, 64)
	box.add_theme_font_size_override("font_size", 18)
	_close_dialog()
	_dialog = Ui.overlay(self, "分享代碼", "已複製到剪貼簿。朋友在「我的關卡」貼上代碼按匯入，就能玩到同一關。", Ui.ACCENT, [["關閉", _close_dialog]], box)


func _ask_delete_custom(i: int) -> void:
	var e: Dictionary = SaveData.store.data["custom"][i]
	_close_dialog()
	_dialog = Ui.overlay(self, "刪除作品？", "「%s」刪除後無法復原。" % e["name"], Ui.DANGER, [
		["刪除", _delete_custom.bind(i), Ui.DANGER], ["取消", _close_dialog]])


func _delete_custom(i: int) -> void:
	SaveData.store.data["custom"].remove_at(i)
	SaveData.save_data()
	_close_dialog()
	show_custom()


func _close_dialog() -> void:
	if is_instance_valid(_dialog):
		_dialog.queue_free()
	_dialog = null


func _import_code() -> void:
	var d := ACustom.decode(_import_edit.text)
	if d.is_empty():
		Ui.toast(self, "代碼不正確，請確認有完整貼上")
		return
	SaveData.store.data["custom"].append({"name": d["name"], "code": ACustom.encode(d["rows"], d["name"], d["difficulty"])})
	SaveData.save_data()
	show_custom()
	Ui.toast(self, "已匯入「%s」" % d["name"])


func _start(proto: String, level: int) -> void:
	Session.proto = proto
	Session.level = level
	get_tree().change_scene_to_file(PROTOS[proto]["scene"])
