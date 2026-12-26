extends RefCounted
## 菜圃頁（2026-12-22 試玩版）：上面是三塊地，下面是種子架：一區三包，左右翻；還沒拿到的只看得到影子和第幾關。

const Ui = preload("res://scripts/ui/ui.gd")
const Garden = preload("res://scripts/core/garden.gd")
const GardenView = preload("res://scripts/ui/garden_view.gd")
const SeedPacket = preload("res://scripts/ui/seed_packet.gd")
const Themes = preload("res://scripts/core/themes.gd")
const PageDeco = preload("res://scripts/ui/page_deco.gd")
const ForestPages = preload("res://scripts/ui/forest_pages.gd")

const LevelLib = preload("res://scripts/core/level_library.gd")

var m: Node
var view: Control
var _seeds: HBoxContainer
var _shelf := -1  # 翻到第幾區


func _init(menu: Node) -> void:
	m = menu


func show() -> void:
	m.camp_from_home = false
	m._clear()
	m._show_tabs("camp")
	m._content.add_theme_constant_override("separation", 14)
	var top := HBoxContainer.new()
	var back := Ui.button(m.tr("‹ 返回"), Vector2(150, 76))
	back.pressed.connect(m.show_main)
	top.add_child(back)
	var t := Ui.label(m.tr("菜圃"), 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	var CampRooms = load("res://scripts/ui/camp_rooms.gd")
	var full: bool = CampRooms.on()  # 滿版場景（2026-12-26 定案）
	if full:
		top.free()
	else:
		m._content.add_child(top)
		m.add_ask(_rules)
		m._area_tabs()
	var st = SaveData.store
	view = GardenView.new()
	view.custom_minimum_size = Vector2(0, 432)
	view.season = Garden.season(SaveData.today())
	view.look = ForestPages.my_look()
	view.plots = Garden.plots(st)
	view.plot_tapped.connect(_tap)
	if full:
		_seeds = HBoxContainer.new()
		_seeds.add_theme_constant_override("separation", 8)
		for i in Garden.CROPS.size():
			if Garden.unlocked(st, Garden.CROPS[i]):
				_shelf = i / Garden.PER_REGION
		CampRooms.new(m).open_garden(view, _seeds, [["board", Ui.short("今日委託"), m.forest.show_request, false], ["go", m.tr("去過關"), _next_level, false]])
		_play_grown()
		refresh()
		m.help_once.call_deferred("garden")
		return
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 20)
	fs.set_content_margin_all(8)
	frame.add_theme_stylebox_override("panel", fs)
	frame.add_child(view)
	m._content.add_child(frame)
	_seeds = HBoxContainer.new()
	_seeds.add_theme_constant_override("separation", 12)
	m._content.add_child(_seeds)
	for i in Garden.CROPS.size():  # 先翻到最新拿到種子的那一區
		if Garden.unlocked(st, Garden.CROPS[i]):
			_shelf = i / Garden.PER_REGION
	var acts := HBoxContainer.new()
	acts.add_theme_constant_override("separation", 12)
	for spec in [[m.tr("今日委託"), m.forest.show_request, Ui.PANEL], [m.tr("去過關"), _next_level, Ui.ACCENT]]:
		var b := Ui.button(spec[0], Vector2(0, 84), spec[2])
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.pressed.connect(spec[1])
		acts.add_child(b)
	m._content.add_child(acts)
	if Garden.trial:
		_trial_bar()
	_play_grown()
	refresh()
	m.help_once.call_deferred("garden")


func _rules() -> void:
	m.rule_sheet(m.tr("菜圃"), [
		["leaf", m.tr("種下去，每過一關長一階")],
		[PageDeco._icon("crop_carrot", 40.0), m.tr("木牌全亮就能收成，放著不會壞")],
		["pot", m.tr("拿去煮料理、交給訪客、當魚餌")],
		[PageDeco._icon("crop_strawberry", 40.0), m.tr("第二區起，打倒頭目拿新種子")],
		[PageDeco._icon("bait_common", 40.0), m.tr("每收成 3 次挖到一條蚯蚓")],
	])


func refresh() -> void:
	var st = SaveData.store
	var free := Garden.first_empty(st)
	if view.selected < 0 or String(Garden.plots(st)[view.selected]["crop"]) != "":
		view.selected = free
	view.plots = Garden.plots(st)
	for c in _seeds.get_children():
		c.queue_free()
	_seeds.add_child(_turn("‹", -1))
	for c in Garden.region(_shelf):
		var p: Control = SeedPacket.new()
		p.crop = c
		p.locked = not Garden.unlocked(st, c)
		p.title = m.tr("第 %d 關") % int(c["boss"]) if p.locked else m.tr(String(c["name"]))
		p.band = Color(String(Themes.info(_shelf)["color"]))
		p.have = int(st.data["bag"].get(c["id"], 0))
		p.disabled = free < 0 or p.locked
		p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		p.pressed.connect(_plant.bind(String(c["id"])))
		_seeds.add_child(p)
	_seeds.add_child(_turn("›", 1))


## 翻到前一區、後一區的種子
func _turn(text: String, d: int) -> Button:
	var b := Ui.button(text, Vector2(52, 100))
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	b.disabled = _shelf + d < 0 or _shelf + d >= Garden.shelves(SaveData.store)
	b.pressed.connect(func() -> void:
		_shelf += d
		Sfx.play("tap")
		refresh())
	return b


func _tap(i: int) -> void:
	var p: Dictionary = Garden.plots(SaveData.store)[i]
	if String(p["crop"]) == "":
		view.selected = i
		return
	if not Garden.is_ripe(p):
		Ui.toast(m, m.tr("再過 %d 關就能收成") % (int(Garden.find(String(p["crop"]))["need"]) - int(p["grow"])), 1.4)
		return
	var r := Garden.harvest(SaveData.store, i)
	SaveData.save_data()
	Sfx.play("win")
	view.play_harvest(i, String(r["id"]))
	view.selected = i
	refresh()
	if bool(r["worm"]):
		Ui.toast(m, m.tr("挖到一條蚯蚓！"), 1.8)


func _plant(id: String) -> void:
	var i: int = view.selected
	if not Garden.plant(SaveData.store, i, id):
		return
	SaveData.save_data()
	Sfx.play("tap")
	view.play_sow(i)
	refresh()


func _play_grown() -> void:
	var g := Garden.take_grown(SaveData.store)
	if not g.is_empty():
		view.play_grow(g)
		SaveData.save_data()


## 主線下一個還沒過的關；全過了就重玩最後一關
func _next_level() -> void:
	var n: int = LevelLib.count("a")
	for lv in range(1, n + 1):
		if not SaveData.is_cleared("a", lv):
			m._start("a", lv)
			return
	m._start("a", n)


# ---------- 試玩專用 ----------

func _trial_bar() -> void:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 8)
	h.add_child(Ui.label(m.tr("試玩"), 20, Ui.DIM))
	for spec in [[m.tr("當作過一關"), _fake_clear], [m.tr("下一種種子"), _next_seed], [m.tr("重來"), _reset]]:
		var b := Ui.button(spec[0], Vector2(0, 56))
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.add_theme_font_size_override("font_size", 20)
		b.pressed.connect(spec[1])
		h.add_child(b)
	m._content.add_child(h)


func _fake_clear() -> void:
	Garden.on_clear(SaveData.store)
	SaveData.save_data()
	_play_grown()
	refresh()


func _next_seed() -> void:
	Garden.trial_next(SaveData.store)
	SaveData.save_data()
	show()


func _reset() -> void:
	Garden.trial_season = ""
	SaveData.start_garden_trial_save()
	show()
