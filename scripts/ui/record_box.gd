extends RefCounted
## 音樂盒的選唱片視窗（2026-11-24）：在小木屋點音樂盒、或小木屋動作列的「音樂盒」按鈕都開這個。
## 列出全部唱片：擁有的可以播放（選擇存檔，主頁與小木屋的背景音樂跟著換），還沒拿到的灰色、寫取得方式、可以試聽。
## 用法：RecordBox.new(parent).open()（parent = 蓋住全畫面的節點，例如主選單）

const Ui = preload("res://scripts/ui/ui.gd")
const ItemIcon = preload("res://scripts/ui/item_icon.gd")
const Records = preload("res://scripts/core/records.gd")
const Market = preload("res://scripts/core/market.gd")

var _parent: Control
var _root: Control


func _init(parent: Control) -> void:
	_parent = parent


func open() -> Control:
	var st = SaveData.store
	if not Records.sync(st).is_empty():  # 森林探險達成條件送的唱片
		SaveData.save_data()
	var cur := Records.current(st)
	var list := VBoxContainer.new()
	list.add_theme_constant_override("separation", 8)
	list.add_child(_in_game_toggle_row())
	var playing_card: Control = _row("", cur == "")
	list.add_child(playing_card)
	for r in Records.all():
		var card := _row(String(r["id"]), cur == String(r["id"]))
		if cur == String(r["id"]):
			playing_card = card
		list.add_child(card)
	# 唱片一多整個視窗會比螢幕高、「關閉」被擠到畫面外（2026-11-25）：清單改成可以捲動的固定高度
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	var vh := _parent.get_viewport_rect().size.y
	scroll.custom_minimum_size = Vector2(580, maxf(360.0, vh - 560.0))
	scroll.add_child(list)
	var got: Array = Records.owned(st)
	var sub_msg := tr("已收集 %d / %d 張唱片。選一張，主頁和小木屋就會播這首；關卡預設依章節與頭目自動配樂") % [got.size(), Records.all().size()]
	_root = Ui.overlay(_parent, tr("音樂盒"), sub_msg,
		Ui.ACCENT, [[tr("關閉"), close]], scroll)
	_root.set_meta("record_box", self)  # 視窗還在時留住這個物件（按鈕連到這裡的方法）
	# 點視窗外面（暗色背景）也能關
	var center := _root.get_child(0) as Control
	center.mouse_filter = Control.MOUSE_FILTER_PASS
	(center.get_child(0) as Control).mouse_filter = Control.MOUSE_FILTER_STOP  # 卡片本身擋住，點卡片上的空白不會關
	_root.gui_input.connect(_on_backdrop_input)
	# 捲到正在播的那張（等排版好）
	_root.get_tree().create_timer(0.05).timeout.connect(func():
		if is_instance_valid(scroll) and is_instance_valid(playing_card):
			scroll.ensure_control_visible(playing_card))
	Records.clear_new(st)
	return _root


func _on_backdrop_input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		close()
	elif ev is InputEventScreenTouch and ev.pressed:
		close()


func close() -> void:
	if is_instance_valid(_root):
		_root.queue_free()
	_root = null


func _pick(id: String) -> void:
	if Sfx.set_record(id):
		Sfx.play("button")
		close()
		_reopen()


## 換了唱片之後重開一次視窗（「播放中」換到新的那張）
func _reopen() -> void:
	var again = load("res://scripts/ui/record_box.gd").new(_parent)
	again.open()


func _toggle_in_game() -> void:
	Sfx.set_record_in_game(not Sfx.record_in_game())
	Sfx.play("button")
	close()
	_reopen()


func _in_game_toggle_row() -> Control:
	var on := Sfx.record_in_game()
	var card := PanelContainer.new()
	var cs := Ui.card_style(Color("#eef6e8") if on else Ui.BG2, 16)
	cs.set_content_margin_all(10)
	card.add_theme_stylebox_override("panel", cs)
	card.custom_minimum_size = Vector2(560, 0)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	card.add_child(h)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 2)
	h.add_child(v)
	v.add_child(Ui.label(tr("關卡中也播所選唱片"), 22, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	var sl := Ui.label(tr("開啟後關卡改播目前選的唱片；關閉時依章節與頭目自動配樂"), 16, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	sl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(sl)
	var b := Ui.button(tr("開") if on else tr("關"), Vector2(110, 56), Ui.GOOD if on else Ui.PANEL)
	b.add_theme_font_size_override("font_size", 20)
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	b.pressed.connect(_toggle_in_game)
	h.add_child(b)
	return card


## 一張唱片一列：圖示（稀有度邊框）＋名稱、稀有度、說明＋按鈕。id = "" 是原本的音樂
func _row(id: String, playing: bool) -> Control:
	var st = SaveData.store
	var have := id == "" or Records.has(st, id)
	var card := PanelContainer.new()
	var cs := Ui.card_style(Color("#eef6e8") if playing else (Ui.PANEL if have else Ui.BG2), 16)
	cs.set_content_margin_all(8)
	card.add_theme_stylebox_override("panel", cs)
	card.custom_minimum_size = Vector2(560, 0)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	card.add_child(h)
	var r := 0 if id == "" else Records.rarity(id)
	var icon: Control
	if id == "":
		icon = ItemIcon.make("sound", 64)
	else:
		icon = ItemIcon.make(id, 64, not have)
	var frame := PanelContainer.new()
	frame.add_theme_stylebox_override("panel", ItemIcon.rarity_style(r, not have))
	frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	frame.add_child(icon)
	h.add_child(frame)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 2)
	h.add_child(v)
	var title := tr("原本的音樂") if id == "" else tr(String(Records.find(id)["name"]))
	if id != "" and Records.is_new(st, id):
		title += "　" + tr("新！")
	v.add_child(Ui.label(title, 24, Ui.TEXT if have else Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
	var sub: String
	if id == "":
		sub = tr("主頁與小木屋原本的背景音樂")
	else:
		sub = "%s・%s" % [tr(String(Market.RARITY_NAMES[r])), tr(String(Records.find(id)["desc"])) if have else tr(Records.source_of(id))]
	var sl := Ui.label(sub, 17, ItemIcon.RARITY_COL[r].darkened(0.2) if (r > 0 and have) else Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	sl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(sl)
	var b: Button
	if playing:
		b = Ui.button(tr("播放中"), Vector2(130, 60), Ui.GOOD)
		b.disabled = true
	elif have:
		b = Ui.button(tr("播放"), Vector2(130, 60), Ui.ACCENT)
		b.pressed.connect(_pick.bind(id))
	else:
		b = Ui.button(tr("試聽"), Vector2(130, 60), Ui.PANEL)
		b.pressed.connect(func(): Sfx.preview_record(id))
	b.add_theme_font_size_override("font_size", 20)
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(b)
	return card
