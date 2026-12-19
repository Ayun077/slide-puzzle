extends RefCounted
## 森林探險的畫面（2026-12-16 改版：山路地圖）：整頁是往上爬的地圖，先點地點看內容、再按「前進」。
## 上面木牌是生命、果子、層數；下面面板在出發前選料理、路上看選中的地點；挑遺物、小販、事件從下面滑出來。
## 由 adventure_pages.gd 建立。規則都在 core/expedition.gd。

const Ui = preload("res://scripts/ui/ui.gd")
const Exp = preload("res://scripts/core/expedition.gd")
const Cooking = preload("res://scripts/core/cooking.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const Session = preload("res://scripts/core/session.gd")
const PageDeco = preload("res://scripts/ui/page_deco.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const ItemIcon = preload("res://scripts/ui/item_icon.gd")
const RelicArt = preload("res://scripts/ui/relic_art.gd")
const TrailMap = preload("res://scripts/ui/trail_map.gd")

const SHEET := Color("#f6ead6")
const CARD := Color("#fffaf0")
const CURSE := Color("#e6d8f2")
const SUB := Color("#7a5a3a")
const PICK := Color("#ffd98a")
const NODE_COLORS := {"level": Color("#9ccb78"), "boss": Color("#e58a83"), "camp": Color("#f0a868"), "shop": Color("#f0c860"), "event": Color("#c3b2e6"), "chest": Color("#e8b84a"), "game": Color("#a9c8ec")}
const FEAT_NAMES := {"questions": "問號", "rotators": "轉向", "locks": "鎖", "chameleons": "變色龍", "bombs": "炸彈", "ties": "綁定", "rainbow": "彩虹"}
const RELICS_SHOWN := 7  # 地圖左下角最多排幾個遺物，再多寫「+N」

var m  # 主選單
var dish := ""  # 出發前選好的料理（沒選 = ""）
var _page: Control
var _map  # TrailMap
var _info: Control  # 路上：面板裡會跟著選中地點換的那一塊
var _dlg: Control


func _init(menu) -> void:
	m = menu


func _today() -> String:
	return m.adventure.today()


func _run() -> Dictionary:
	return Exp.state(SaveData.store).get("run", {})


func show() -> void:
	_close()
	if is_instance_valid(_page):
		_page.queue_free()
	m._clear()
	_page = VBoxContainer.new()
	_page.set_anchors_preset(Control.PRESET_FULL_RECT)
	_page.add_theme_constant_override("separation", 0)
	_page.mouse_filter = Control.MOUSE_FILTER_STOP
	# 滿版：放在頁面內容的上面、彈窗的下面；換到別頁（_clear）時跟著這個空節點一起消失
	m.add_child(_page)
	m.move_child(_page, m._content.get_parent().get_index() + 1)
	var page_id := _page.get_instance_id()
	var anchor := Control.new()
	m._content.add_child(anchor)
	anchor.tree_exiting.connect(func() -> void:
		var page := instance_from_id(page_id) as Node
		if page:
			page.queue_free())
	var run := _run()
	var on_way := Exp.active(SaveData.store)
	var view := Control.new()
	view.size_flags_vertical = Control.SIZE_EXPAND_FILL
	view.clip_contents = true
	_page.add_child(view)
	_map = TrailMap.new()
	var look: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	if on_way:
		_map.setup(run, look, true)
	else:
		_map.setup(Exp.preview(SaveData.store, _today()) if Exp.can_start(SaveData.store, _today()) else {}, look, false)
	_map.set_anchors_preset(Control.PRESET_FULL_RECT)
	view.add_child(_map)
	_map.picked.connect(_show_info)
	view.add_child(_hud(run, on_way))
	if on_way:
		view.add_child(_relic_row(run))
		_way_sheet(run)
		if not (run.get("offer", []) as Array).is_empty():
			_start_relic_dialog(run["offer"])
	else:
		_start_sheet(run)
		_summit_sign()
	m.help_once.call_deferred("expedition")  # 第一次打開跳說明卡（2026-11-30）


# ================= 上面的木牌 =================

func _wood_button(text: String, on_press: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(96, 76)
	b.add_theme_font_size_override("font_size", 32)
	PixelUi.key(b, PixelUi.WOOD, "wood")
	b.pressed.connect(on_press)
	return b


func _hud(run: Dictionary, on_way: bool) -> Control:
	var row := HBoxContainer.new()
	row.set_anchors_preset(Control.PRESET_TOP_WIDE)
	row.offset_left = 24
	row.offset_right = -24
	row.offset_top = 40 + Ui.safe_insets(m).x
	row.add_theme_constant_override("separation", 12)
	row.add_child(_wood_button("‹", m.show_challenges))
	var board := PanelContainer.new()
	board.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var sb := PixelUi.box(PixelUi.WOOD, "wood", 1)
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 8
	sb.content_margin_bottom = 12
	board.add_theme_stylebox_override("panel", sb)
	board.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	board.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(board)
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 4)
	board.add_child(h)
	if on_way:
		for i in int(run["lives"]):
			h.add_child(PageDeco._icon("heart", 48.0 if int(run["lives"]) <= 3 else 30.0))
		h.add_child(_berry(52))
		h.add_child(_wood_text(str(int(run["berries"]))))
		h.add_child(PageDeco._icon("tower", 48.0))
		h.add_child(_wood_text("%d / %d" % [int(run["floor"]) + 1, Exp.FLOORS]))
	else:
		var t := _wood_text(tr("森林探險"), 32)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		Ui.fit_clip(t, 18)
		h.add_child(t)
		var ex: Dictionary = Exp.state(SaveData.store)
		var best := int(ex.get("best", 0)) if String(ex.get("week", "")) == Exp.week_of(_today()) else 0
		h.add_child(PageDeco._icon("trophy", 40.0))
		h.add_child(_wood_text("%d / %d" % [best, Exp.FLOORS], 26))
	row.add_child(_wood_button("？", _rules))
	return row


func _gap(w: float) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(w, 0)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


func _wood_text(s: String, fs: int = 30) -> Label:
	var l := Ui.label(s, fs, PixelUi.CREAM)
	PixelUi.style_label(l, true)
	return l


func _berry(px: float) -> Control:
	var c: Control = ItemIcon.make("wild_berry", px)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	return c


## 「？」：規則一列一件事（原本整段寫在頁面下面）
func _rules() -> void:
	var rows := []
	for e in [["level", "生命 3 條，解謎失敗扣 1 條；不想解謎可以繞開"], ["boss", "第 5、10 層有頭目，第 15 層是山神"], ["camp", "休息一下，回復生命"],
			["shop", "用果子買生命或遺物"], ["chest", "從三個遺物挑一個"], ["event", "會發生什麼事呢？"]]:
		rows.append([PageDeco.node_icon(String(e[0]), 48.0), tr(String(e[1]))])
	rows.append(["bag", tr("過關拿果子和稀有素材，素材放進背包、可以交易")])
	m.rule_sheet(tr("怎麼玩"), rows)


# ================= 遺物列 =================

func _relic_row(run: Dictionary) -> Control:
	var row := HBoxContainer.new()
	row.set_anchors_preset(Control.PRESET_BOTTOM_LEFT)
	row.grow_vertical = Control.GROW_DIRECTION_BEGIN
	row.offset_left = 24
	row.offset_bottom = -14
	row.offset_top = -14
	row.add_theme_constant_override("separation", 8)
	var ids: Array = run["relics"]
	for i in mini(ids.size(), RELICS_SHOWN):
		var b := Button.new()
		b.custom_minimum_size = Vector2(64, 64)
		PixelUi.key(b, CURSE if Exp.is_curse(String(ids[i])) else CARD)
		b.pressed.connect(_relic_list)
		var art := RelicArt.view(String(ids[i]), 56)
		art.position = Vector2(4, 1)
		art.size = Vector2(56, 56)
		b.add_child(art)
		row.add_child(b)
	if ids.size() > RELICS_SHOWN:
		var more := Button.new()
		more.text = "+%d" % (ids.size() - RELICS_SHOWN)
		more.custom_minimum_size = Vector2(64, 64)
		PixelUi.key(more, CARD)
		more.pressed.connect(_relic_list)
		row.add_child(more)
	return row


## 點地圖上的遺物：列出全部和效果
func _relic_list() -> void:
	var rows := []
	for id in _run()["relics"]:
		var r: Dictionary = Exp.RELICS[id]
		rows.append([RelicArt.view(String(id), 56), tr(String(r["name"])) + "\n" + tr(String(r["desc"]))])
	m.rule_sheet(tr("遺物"), rows)


# ================= 下面的面板 =================

func _sheet_box() -> StyleBoxTexture:
	var sb := PixelUi.box(SHEET, "paper")
	sb.expand_margin_left = 12
	sb.expand_margin_right = 12
	sb.expand_margin_bottom = 12
	sb.content_margin_left = 40
	sb.content_margin_right = 40
	sb.content_margin_top = 24
	sb.content_margin_bottom = 24 + Ui.safe_insets(m).y
	return sb


func _add_sheet() -> VBoxContainer:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _sheet_box())
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_page.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 14)
	p.add_child(v)
	return v


func _text(s: String, fs: int, col: Color = PixelUi.INK, wrap := true) -> Label:
	var l := Ui.label(s, fs, col, HORIZONTAL_ALIGNMENT_LEFT)
	if wrap:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return l


## 第一次登頂：木匠留在山頂的木牌（2026-12-19）
func _summit_sign() -> void:
	const Carpenter = preload("res://scripts/core/carpenter.gd")
	if not SaveData.enabled or not Carpenter.summit_due(SaveData.store):
		return
	SaveData.store.data["seen_intro"].append(Carpenter.SUMMIT_KEY)
	SaveData.save_data()
	_close()
	var sc: Control = load("res://scripts/ui/carpenter_scene.gd").new()
	sc.theme_id = "summit"
	sc.title = tr("登頂成功！")
	sc.next_text = tr("下山")
	sc.done.connect(_close)
	m.add_child(sc)
	_dlg = sc


# ---------------- 出發前 ----------------

func _start_sheet(run: Dictionary) -> void:
	var st = SaveData.store
	var v := _add_sheet()
	if not run.is_empty():
		_last_trip(v, run)
	if Exp.can_start(st, _today()):
		var head := HBoxContainer.new()
		var t := _text(tr("帶一道料理"), 30, PixelUi.INK, false)
		t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		Ui.fit_clip(t, 20)
		head.add_child(t)
		head.add_child(_text(tr("今天還能出發 %d 次") % Exp.runs_left(st, _today()), 20, SUB, false))
		v.add_child(head)
		_add_dishes(v)
		var go := Ui.button(tr("出發！"), Vector2(0, 108), Ui.ACCENT)
		go.add_theme_font_size_override("font_size", 38)
		go.pressed.connect(_start_run)
		v.add_child(go)
	else:
		v.add_child(_text(tr("今天的出發次數用完了，明天再來"), 26))
		if not load("res://scripts/core/daily_bonus.gd").lucky(st, _today()):
			v.add_child(_text(tr("完成今天的每日挑戰，可以多出發 1 次"), 20, SUB))
	_add_ad_run(v)


## 上一趟的結果：爬到哪、金幣和素材用圖示
func _last_trip(v: VBoxContainer, run: Dictionary) -> void:
	var won := bool(run.get("won", false))
	var row := HFlowContainer.new()
	row.add_theme_constant_override("h_separation", 8)
	row.add_theme_constant_override("v_separation", 6)
	row.add_child(_text(tr("登頂成功！") if won else tr("上一趟爬到第 %d 層") % int(run["floor"]), 24, Ui.GOOD.darkened(0.2) if won else PixelUi.INK, false))
	row.add_child(_gap(6))
	row.add_child(PageDeco._icon("coin", 32.0))
	row.add_child(_text(str(int(run.get("gold", 0))), 24, PixelUi.INK, false))
	for id in run.get("got", {}):
		var pair := HBoxContainer.new()  # 圖示和數量不要拆成兩行
		pair.add_theme_constant_override("separation", 2)
		pair.add_child(ItemIcon.make(String(id), 56.0))
		pair.add_child(_text("×%d" % int(run["got"][id]), 20, SUB, false))
		row.add_child(pair)
	v.add_child(row)
	if String(run.get("furniture", "")) != "":
		v.add_child(_text(tr("登頂獎勵：傳說家具「%s」擺進小木屋了！") % tr(String(CabinItems.find(String(run["furniture"]))["name"])), 20, Ui.GOOD.darkened(0.2)))


## 出發次數用完：看廣告多出發一次（每天一次，2026-11-26；精簡版沒有廣告就不顯示）
func _add_ad_run(parent: Control) -> void:
	if not AdManager.can_offer_rewarded() or not Exp.can_ad_bonus(SaveData.store, _today()):
		return
	var b := Ui.button("▶ " + tr("看廣告，今天多出發一次"), Vector2(0, 76), Color("#cfe8f5"))
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(func() -> void:
		if AdManager.is_busy():
			return
		AdManager.show_rewarded("expedition", func() -> void:
			if load("res://scripts/core/ad_rules.gd").use_bonus(SaveData.store, _today(), "expedition"):
				SaveData.save_data()
			show()))
	parent.add_child(b)


## 出發前帶一道料理（2026-12-15）：四格圖示，點一下選、再點一下取消；沒有的變淡
func _add_dishes(parent: Control) -> void:
	var st = SaveData.store
	if Cooking.count(st, dish) <= 0:
		dish = ""
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	parent.add_child(row)
	var note := Ui.label("", 20, SUB)
	note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	parent.add_child(note)
	var tiles := {}
	var refresh := func() -> void:
		for id in tiles:
			PixelUi.key(tiles[id], PICK if id == dish else CARD, "paper")
		note.text = tr("不帶也能出發") if dish == "" else tr(Cooking.name_of(dish)) + "：" + tr(String(Exp.DISHES[dish]["desc"]))
	for id in Exp.DISHES:
		var b := _dish_tile(String(id))
		tiles[String(id)] = b
		b.pressed.connect(func() -> void:
			if Cooking.count(st, String(id)) <= 0:
				Ui.toast(m, tr("還沒有「%s」，到營地的營火煮") % tr(Cooking.name_of(String(id))))
				return
			dish = "" if dish == String(id) else String(id)
			refresh.call())
		row.add_child(b)
	refresh.call()


func _dish_tile(id: String) -> Button:
	var n := Cooking.count(SaveData.store, id)
	var b := Ui.button("", Vector2(0, 172))
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var v := _inner(b, 4, 8, 12)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	var icon: Control = ItemIcon.make(id, 84)
	icon.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(icon)
	for e in [[tr(String(Exp.DISHES[id]["tag"])), 20], ["×%d" % n, 18]]:
		var l := Ui.label(String(e[0]), int(e[1]), PixelUi.INK)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		Ui.fit_clip(l, 14)
		v.add_child(l)
	if n <= 0:
		v.modulate.a = 0.45
	return b


## 按鈕裡面的直排內容（不攔點擊）
func _inner(b: Button, side: float, top: float, bottom: float) -> VBoxContainer:
	var v := VBoxContainer.new()
	v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	v.offset_left = side
	v.offset_right = -side
	v.offset_top = top
	v.offset_bottom = -bottom
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(v)
	return v


func _start_run() -> void:
	var run := Exp.start(SaveData.store, _today(), Exp.week_of(_today()), dish)
	dish = ""
	SaveData.save_data()
	Leaderboard.track("open", "trun", 0, 0, Exp.dish_no(run))
	Sfx.play("win")
	show()
	var ate := String(run.get("dish", ""))
	if ate != "" and not run.has("offer"):
		Ui.toast(m, tr(Cooking.name_of(ate)) + "：" + tr(String(Exp.DISHES[ate]["desc"])), 2.2)


# ---------------- 路上 ----------------

func _way_sheet(run: Dictionary) -> void:
	var v := _add_sheet()
	_info = HBoxContainer.new()
	_info.add_theme_constant_override("separation", 18)
	_info.custom_minimum_size = Vector2(0, 132)  # 換地點時面板高度不要跳
	v.add_child(_info)
	var mods_txt := _mods_text(run.get("mods", {}))
	if mods_txt != "":
		v.add_child(_text(tr("下一關：%s") % mods_txt, 20, Ui.DANGER))
	var quit := Button.new()
	quit.text = tr("結束這一趟")
	quit.custom_minimum_size = Vector2(0, 56)
	for s in ["normal", "hover", "pressed", "focus"]:
		quit.add_theme_stylebox_override(s, StyleBoxEmpty.new())
	for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		quit.add_theme_color_override(c, SUB)
	quit.add_theme_font_size_override("font_size", 22)
	quit.pressed.connect(_ask_giveup)
	v.add_child(quit)
	_show_info(int(run["floor"]) + 1, 0)


## 面板換成這個地點：眼前這一層有「前進」，更上面的只能看
func _show_info(f: int, k: int) -> void:
	if not is_instance_valid(_info):
		return
	for c in _info.get_children():
		_info.remove_child(c)
		c.queue_free()
	var run := _run()
	var node: Dictionary = Exp.layer(run, f)[k]
	var t := String(node["type"])
	var tile := PanelContainer.new()
	var sb := PixelUi.box(NODE_COLORS[t], "plain")
	for side in [SIDE_LEFT, SIDE_RIGHT, SIDE_TOP, SIDE_BOTTOM]:
		sb.set_content_margin(side, 14)
	tile.add_theme_stylebox_override("panel", sb)
	tile.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	tile.add_child(PageDeco.node_icon(t, 84))
	_info.add_child(tile)
	var tv := VBoxContainer.new()
	tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tv.alignment = BoxContainer.ALIGNMENT_CENTER
	tv.add_theme_constant_override("separation", 4)
	var name_l := _text(_node_title(run, f, node), 32, PixelUi.INK, false)
	Ui.fit_clip(name_l, 20)
	tv.add_child(name_l)
	tv.add_child(_text(_node_desc(run, f, node), 21, SUB))
	_info.add_child(tv)
	if f == int(run["floor"]) + 1:
		var go := Ui.button(tr("前進"), Vector2(188, 108), Ui.ACCENT)
		go.add_theme_font_size_override("font_size", 34)
		go.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		Ui.fit_button(go, 18)
		go.pressed.connect(func() -> void:
			if _map.walking:
				return
			Sfx.play("slot")
			_map.walk(k, _pick_node.bind(node)))
		_info.add_child(go)
	else:
		var l := _text(tr("第 %d 層") % f, 24, SUB, false)
		l.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		_info.add_child(l)


func _node_title(run: Dictionary, f: int, node: Dictionary) -> String:
	var t := String(node["type"])
	if t == "boss":
		return tr(Exp.boss_name(run, f))
	if t == "event" and node.has("event"):
		return tr(String(Exp.EVENTS[node["event"]]["title"]))
	if t == "game":
		return tr(String(Exp.GAMES[String(node.get("game", "fish"))]["name"]))
	return tr(String(Exp.NODE_NAMES[t]))


func _node_desc(run: Dictionary, f: int, node: Dictionary) -> String:
	match String(node["type"]):
		"level":
			if node["level"].has("mode"):  # 舊存檔：主線關卡
				var lv := LevelLib.load_level(String(node["level"]["mode"]), int(node["level"]["no"]))
				return (tr("困難") if node["level"]["mode"] == "h" else tr("簡單")) + "・" + tr(String(lv.get("picture", {}).get("name", "")))
			var spec := Exp.level_spec(run, f, false)
			var fs := []
			for k in spec["feats"]:
				fs.append(tr(String(FEAT_NAMES.get(k, k))))
			return tr("%d 塊・%d 色") % [int(spec["count"]), int(spec["colors"])] + ("" if fs.is_empty() else "・" + tr("、").join(fs))
		"boss":
			var rules := []
			for rule in Exp.boss_rules(run, f):
				rules.append(tr(String(Exp.BOSSES[rule]["desc"])))
			return tr("，").join(rules)
		"camp":
			return tr("休息一下，回復生命")
		"shop":
			return tr("用果子買生命或遺物")
		"event":
			return tr("會發生什麼事呢？")
		"chest":
			return tr("從三個遺物挑一個")
		"game":
			return tr(String(Exp.GAMES[String(node.get("game", "fish"))]["desc"]))
	return ""


## 下一關的影響（事件、料理造成的）
func _mods_text(mods: Dictionary) -> String:
	var parts := []
	if int(mods.get("buffer", 0)) != 0:
		parts.append(tr("托盤 %+d 格") % int(mods["buffer"]))
	if int(mods.get("hearts", 0)) != 0:
		parts.append(tr("愛心 %+d") % int(mods["hearts"]))
	if int(mods.get("hint", 0)) > 0:
		parts.append(tr("免費提示 %d 次") % int(mods["hint"]))
	for k in mods.get("feats", {}):
		parts.append(tr("多 %d 個%s") % [int(mods["feats"][k]), tr(String(FEAT_NAMES.get(k, k)))])
	if bool(mods.get("double", false)):
		parts.append(tr("獎勵加倍"))
	return tr("、").join(parts)


func _pick_node(node: Dictionary) -> void:
	var t := String(node["type"])
	var run := _run()
	Exp.mark(run, node)
	if t in ["level", "boss"]:
		if node["level"].has("mode"):  # 舊存檔：主線關卡
			Session.tower = node["level"].duplicate()
		else:
			var f := int(node["level"]["f"])
			var data := Exp.level_for(run, node)
			if data.is_empty():
				show()
				Ui.toast(m, tr("這條路走不通，換一條試試"))
				return
			Session.tower = {"data": data, "boss": t == "boss", "boss_name": Exp.boss_name(run, f) if t == "boss" else "", "floor": f, "mods": run.get("mods", {}).duplicate(true)}
		Session.tower["relics"] = run["relics"].duplicate()
		SaveData.save_data()
		m.get_tree().change_scene_to_file("res://scenes/game_a.tscn")
		return
	var res := Exp.visit(SaveData.store, node)
	SaveData.save_data()
	match t:
		"camp":
			Sfx.play("clear")
			show()
			Ui.toast(m, tr("在營火邊休息，回復 %d 條生命") % int(res["heal"]))
		"event":
			_event_dialog(String(res["event"]))
		"game":
			_play_game(String(res["game"]), String(res["seed"]))
		"chest":
			_chest_drawer(res["offer"])
		"shop":
			_shop_drawer(res["offer"])


# ================= 從下面滑出來的面板：寶箱、小販、事件 =================

func _close() -> void:
	if is_instance_valid(_dlg):
		_dlg.queue_free()
	_dlg = null


## 底部面板：上緣壓著地點圖示，回傳放內容的直排容器
func _drawer(kind: String, title: String, body: String = "", fade := true) -> VBoxContainer:
	_close()
	var root := ColorRect.new()
	root.color = Color(0.16, 0.1, 0.04, 0.5)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	m.add_child(root)
	_dlg = root
	var p := PanelContainer.new()
	p.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	p.grow_vertical = Control.GROW_DIRECTION_BEGIN
	var sb := _sheet_box()
	sb.content_margin_top = 84
	p.add_theme_stylebox_override("panel", sb)
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	root.add_child(p)
	# 地點圖示壓在面板上緣中間
	var badge := PanelContainer.new()
	var bs := PixelUi.box(NODE_COLORS.get(kind, PICK), "paper")
	for side in [SIDE_LEFT, SIDE_RIGHT, SIDE_TOP, SIDE_BOTTOM]:
		bs.set_content_margin(side, 20)
	badge.add_theme_stylebox_override("panel", bs)
	badge.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	badge.add_child(ItemIcon.make("dish_feast", 96) if kind == "feast" else PageDeco.node_icon(kind, 96))
	root.add_child(badge)
	var place := func() -> void: badge.position = Vector2((root.size.x - badge.size.x) * 0.5, p.position.y - 68.0)
	p.item_rect_changed.connect(place)
	badge.resized.connect(place)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	p.add_child(v)
	var tl := Ui.label(title, 36, PixelUi.INK)
	tl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(tl)
	if body != "":
		var b := Ui.label(body, 24, SUB)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(b)
	if fade:
		root.modulate.a = 0.0
		root.create_tween().tween_property(root, "modulate:a", 1.0, 0.16)
	return v


## 一排遺物卡：先點選、再按下面的確定鍵（誤觸不會直接拿走）。price > 0 時標果子價格。no = [文字, 動作]，空的就沒有
func _relic_picker(v: VBoxContainer, offer: Array, price: int, ok_text: String, on_ok: Callable, no: Array) -> void:
	var sel := [""]
	var cards := {}
	var ok := Ui.button(ok_text, Vector2(0, 100), Ui.ACCENT)
	if not offer.is_empty():
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 12)
		v.add_child(row)
		for id in offer:
			var b := _relic_card(String(id), price)
			cards[String(id)] = b
			b.pressed.connect(func() -> void:
				Sfx.play("slot")
				sel[0] = String(id)
				ok.disabled = false
				for c in cards:
					PixelUi.key(cards[c], _card_face(c, c == sel[0])))
			row.add_child(b)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 14)
	v.add_child(h)
	if not no.is_empty():
		var nb := Ui.button(String(no[0]), Vector2(200, 100))
		nb.size_flags_horizontal = Control.SIZE_EXPAND_FILL if offer.is_empty() else Control.SIZE_FILL
		nb.add_theme_font_size_override("font_size", 30)
		Ui.fit_button(nb, 16, true)
		nb.pressed.connect(no[1])
		h.add_child(nb)
	if offer.is_empty():
		ok.free()
		return
	ok.add_theme_font_size_override("font_size", 34)
	ok.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	Ui.fit_button(ok, 18)
	ok.disabled = true
	ok.pressed.connect(func() -> void: on_ok.call(String(sel[0])))
	h.add_child(ok)


func _card_face(id: String, picked: bool) -> Color:
	return PICK if picked else (CURSE if Exp.is_curse(id) else CARD)


func _relic_card(id: String, price: int) -> Button:
	var r: Dictionary = Exp.RELICS[id]
	var b := Button.new()
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	PixelUi.key(b, _card_face(id, false))
	var v := _inner(b, 10, 14, 18)
	v.add_theme_constant_override("separation", 6)
	v.add_child(RelicArt.view(id, 112))
	var n := Ui.label(tr(String(r["name"])), 26, PixelUi.INK)
	n.mouse_filter = Control.MOUSE_FILTER_IGNORE
	Ui.fit_clip(n, 16)
	v.add_child(n)
	if Exp.is_curse(id):
		var cl := Ui.label(tr("【詛咒】").strip_edges(), 20, Color("#7a3fa0"))
		cl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		Ui.fit_clip(cl, 14)
		v.add_child(cl)
	var d := Ui.label(tr(String(r["desc"])), 20, SUB)
	d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	d.size_flags_vertical = Control.SIZE_EXPAND_FILL
	d.vertical_alignment = VERTICAL_ALIGNMENT_TOP
	d.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(d)
	if price > 0:
		v.add_child(_price(price))
	# 說明換行後比較高（外文、詛咒的兩句話）：卡片跟著長高，同一排一樣高
	var grow := func() -> void: b.custom_minimum_size.y = maxf(300.0, v.get_combined_minimum_size().y + 36.0)
	v.minimum_size_changed.connect(grow)
	grow.call()
	return b


func _price(n: int) -> Control:
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_theme_constant_override("separation", 4)
	h.add_child(_berry(56))
	var l := Ui.label(str(n), 24, PixelUi.INK)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(l)
	return h


func _chest_drawer(offer: Array) -> void:
	_relic_picker(_drawer("chest", tr("挑一個遺物")), offer, 0, tr("就這個"), _take, [tr("不拿"), _leave])


func _shop_drawer(offer: Array, fade := true) -> void:
	var run := _run()
	var v := _drawer("shop", tr("小販"), "", fade)
	v.add_child(_price(int(run["berries"])))
	if int(run["lives"]) < Exp.MAX_LIVES:
		var life := Ui.button("", Vector2(0, 88), Color("#fbd9d5"))
		var lv := _inner(life, 10, 6, 14)
		lv.alignment = BoxContainer.ALIGNMENT_CENTER
		var h := HBoxContainer.new()
		h.alignment = BoxContainer.ALIGNMENT_CENTER
		h.mouse_filter = Control.MOUSE_FILTER_IGNORE
		h.add_theme_constant_override("separation", 12)
		h.add_child(PageDeco._icon("heart", 48.0))
		h.add_child(Ui.label(tr("生命 +1"), 26, PixelUi.INK))
		h.add_child(_price(Exp.SHOP_LIFE))
		for c in h.get_children():
			c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		lv.add_child(h)
		life.pressed.connect(_shop.bind("life", offer))
		v.add_child(life)
	var left := offer.filter(func(id) -> bool: return not id in run["relics"])  # 已經買下的不再列出
	_relic_picker(v, left, Exp.SHOP_RELIC, tr("買下"), _shop.bind(offer), [tr("離開"), _leave])


## 吃了森林大餐：出發先挑一個遺物（一定要挑，挑完才上路）
func _start_relic_dialog(offer: Array) -> void:
	_relic_picker(_drawer("feast", tr("挑一個遺物")), offer, 0, tr("就這個"), func(id: String) -> void:
		if not Exp.take_start_relic(SaveData.store, id):
			return
		SaveData.save_data()
		Sfx.play("win")
		show(), [])


## 事件：二選一（果子不夠的選項不能按）
func _event_dialog(ev: String) -> void:
	var e: Dictionary = Exp.EVENTS[ev]
	var v := _drawer("event", tr(String(e["title"])), tr(String(e["text"])))
	for k in e["opts"].size():
		var ok := Exp.can_choose(_run(), ev, k)
		# 「動作（效果）」排成兩行，按鈕才放得下
		var label := tr(String(e["opts"][k]["label"])).replace("（", "\n").replace("）", "") + ("" if ok else tr("・果子不夠"))
		var b := Ui.button(label, Vector2(0, 108), PICK if ok else Color("#e3d8c0"))
		b.add_theme_font_size_override("font_size", 24)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.pressed.connect(_choose_event.bind(ev, k) if ok else func() -> void: Ui.toast(m, tr("果子不夠")))
		v.add_child(b)


func _choose_event(ev: String, k: int) -> void:
	var r := Exp.choose_event(SaveData.store, ev, k)
	SaveData.save_data()
	Sfx.play("clear")
	show()
	if String(r["relic"]) != "":
		Ui.toast(m, tr("拿到遺物「%s」！") % tr(String(Exp.RELICS[r["relic"]]["name"])), 2.2)


## 小遊戲：玩完拿果子、往上一層
func _play_game(game: String, seed_text: String) -> void:
	var g: Control
	if game == "memory":
		g = load("res://scripts/ui/memory_game.gd").new()
		g.seed_text = seed_text
		g.count = 3 + mini(2, floori(int(_run()["floor"]) / 5.0))
	else:
		g = load("res://scripts/ui/fishing_game.gd").new()
		g.expedition = true
		g.date = seed_text
	g.finished.connect(func() -> void:
		var got := int(g.reward)
		Exp.game_done(SaveData.store, got)
		SaveData.save_data()
		show()
		Ui.toast(m, tr("果子 +%d") % got if got > 0 else tr("這次什麼也沒拿到")))
	m.add_child(g)


func _take(id: String) -> void:
	Exp.take_relic(SaveData.store, id)
	SaveData.save_data()
	Sfx.play("win")
	show()


func _shop(what: String, offer: Array) -> void:
	if Exp.shop_buy(SaveData.store, what):
		SaveData.save_data()
		Sfx.play("clear")
		_shop_drawer(offer, false)  # 重畫：更新剩下的果子、拿掉買過的遺物
		Ui.toast(m, tr("買到了！"))
	else:
		Ui.toast(m, tr("果子不夠"))


func _leave() -> void:
	Exp.leave(SaveData.store)
	SaveData.save_data()
	show()


func _ask_giveup() -> void:
	_close()
	_dlg = Ui.overlay(m, tr("結束這一趟？"), tr("會依目前的層數結算金幣，這一趟就結束了。"), Ui.DANGER,
		[[tr("結束"), _giveup, Ui.DANGER], [tr("取消"), _close]])


func _giveup() -> void:
	var run := _run()
	Exp._finish(SaveData.store, run, false)
	SaveData.save_data()
	Leaderboard.track("quit", "trun", int(run["floor"]), 0, Exp.dish_no(run))
	show()
