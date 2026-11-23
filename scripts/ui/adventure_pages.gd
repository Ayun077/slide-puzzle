extends RefCounted
## 森林探險（爬塔）、季節祭典、背包與交易市集的畫面（2026-11-23）。由主選單建立：AdventurePages.new(menu)

const Ui = preload("res://scripts/ui/ui.gd")
const Exp = preload("res://scripts/core/expedition.gd")
const Festivals = preload("res://scripts/core/festivals.gd")
const Market = preload("res://scripts/core/market.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const Session = preload("res://scripts/core/session.gd")
const Scoring = preload("res://scripts/core/scoring.gd")
const ItemIcon = preload("res://scripts/ui/item_icon.gd")

var m
var _dlg: Control


func _init(menu) -> void:
	m = menu


var date_override := ""  # 截圖工具用：假裝是這一天（例如祭典期間）


func today() -> String:
	return date_override if date_override != "" else SaveData.today()


func _close() -> void:
	if is_instance_valid(_dlg):
		_dlg.queue_free()
	_dlg = null


func _scroll_list() -> VBoxContainer:
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 12)
	scroll.add_child(v)
	return v


# ================= 森林探險 =================

func show_expedition() -> void:
	_close()
	var st = SaveData.store
	var ex: Dictionary = Exp.state(st)
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("森林探險"), m.show_main)
	var week := Exp.week_of(today())
	var best := int(ex.get("best", 0)) if String(ex.get("week", "")) == week else 0
	m._content.add_child(Ui.label(tr("從山腳爬到山頂共 %d 層・本週最高第 %d 層") % [Exp.FLOORS, best], 22, Ui.DIM))
	var run: Dictionary = ex.get("run", {})
	if run.is_empty() or bool(run.get("over", false)):
		if not run.is_empty():
			var msg := tr("登頂成功！") if bool(run.get("won", false)) else tr("這一趟爬到第 %d 層") % int(run["floor"])
			m._content.add_child(Ui.label(msg, 30, Ui.GOOD if bool(run.get("won", false)) else Ui.ACCENT))
			m._content.add_child(Ui.label(tr("拿到 %d 金幣・素材：%s") % [int(run.get("gold", 0)), _got_text(run.get("got", {}))], 22, Ui.TEXT))
		var rules := Ui.label(tr("每天可以出發 2 次。生命 3 條，關卡失敗扣 1 條；每層選一條岔路：步道、營地、小販、事件、寶箱。第 5、10、15 層是頭目（暫存區少 1 格）。過關拿果子和稀有素材，素材收進背包、可以交易。"), 21, Ui.DIM)
		rules.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(rules)
		var can := Exp.can_start(st, today())
		var go := Ui.button(tr("出發！（今天還能出發 %d 次）") % Exp.runs_left(st, today()) if can else tr("今天的 2 次都出發過了，明天再來"), Vector2(0, 100), Ui.ACCENT if can else Ui.PANEL)
		go.disabled = not can
		go.pressed.connect(_start_run)
		m._content.add_child(go)
		return
	# 進行中：狀態列＋這一層的岔路
	var bar := Ui.label(tr("第 %d / %d 層　❤ %d　果子 %d") % [int(run["floor"]) + 1, Exp.FLOORS, int(run["lives"]), int(run["berries"])], 28, Ui.TEXT)
	m._content.add_child(bar)
	if not run["relics"].is_empty():
		var names := []
		for id in run["relics"]:
			names.append(tr(String(Exp.RELICS[id]["name"])))
		var rl := Ui.label(tr("遺物：%s") % tr("、").join(names), 20, Ui.ACCENT)
		rl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(rl)
	var trail := Control.new()
	trail.custom_minimum_size = Vector2(0, 120)
	trail.draw.connect(_draw_trail.bind(trail, int(run["floor"])))
	m._content.add_child(trail)
	m._content.add_child(Ui.label(tr("選一條路："), 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	for node in run["choices"]:
		m._content.add_child(_node_button(node))
	var giveup := Ui.button(tr("結束這一趟"), Vector2(0, 60))
	giveup.pressed.connect(_ask_giveup)
	m._content.add_child(giveup)


func _got_text(got: Dictionary) -> String:
	if got.is_empty():
		return tr("沒有")
	var parts := []
	for k in got:
		parts.append("%s ×%d" % [tr(Market.name_of(k)), int(got[k])])
	return tr("、").join(parts)


## 登山步道小地圖：15 個點，走過的打勾、目前位置有小人
func _draw_trail(c: Control, floor_done: int) -> void:
	var w := c.size.x
	var y := c.size.y * 0.55
	c.draw_line(Vector2(20, y), Vector2(w - 20, y), Color("#d9b886"), 6, true)
	for k in Exp.FLOORS:
		var x := 20.0 + (w - 40.0) * k / float(Exp.FLOORS - 1)
		var boss := (k + 1) % 5 == 0
		var col := Ui.GOOD if k < floor_done else (Ui.ACCENT if k == floor_done else Ui.PANEL)
		c.draw_circle(Vector2(x, y), 13 if boss else 9, Ui.TEXT, true, -1.0, true)
		c.draw_circle(Vector2(x, y), 11 if boss else 7, col, true, -1.0, true)
		if k == floor_done:
			load("res://scripts/ui/critters.gd").person(c, Vector2(x, y - 14), 9.0, 0.0, 1.0, false, false, load("res://scripts/ui/forest_pages.gd").my_look())


func _node_button(node: Dictionary) -> Control:
	var t := String(node["type"])
	var desc := ""
	match t:
		"level", "boss":
			var lv := LevelLib.load_level(String(node["level"]["mode"]), int(node["level"]["no"]))
			var pic := tr(String(lv.get("picture", {}).get("name", "")))
			desc = (tr("困難") if node["level"]["mode"] == "h" else tr("簡單")) + "・" + pic
			if t == "boss":
				desc += tr("・暫存區少 1 格")
		"camp":
			desc = tr("休息一下，回復生命")
		"shop":
			desc = tr("用果子買生命或遺物")
		"event":
			desc = tr("會發生什麼事呢？")
		"chest":
			desc = tr("從三個遺物挑一個")
	var col: Color = {"level": Ui.PALETTE[2], "boss": Ui.DANGER, "camp": Ui.GOOD, "shop": Color("#e8b84a"), "event": Ui.PALETTE[3], "chest": Color("#c9a227")}.get(t, Ui.PANEL)
	var b := Ui.button("%s　%s" % [tr(String(Exp.NODE_NAMES[t])), desc], Vector2(0, 90), col)
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(_pick_node.bind(node))
	return b


func _start_run() -> void:
	Exp.start(SaveData.store, today(), Exp.week_of(today()))
	SaveData.save_data()
	Sfx.play("win")
	show_expedition()


func _pick_node(node: Dictionary) -> void:
	var t := String(node["type"])
	if t in ["level", "boss"]:
		Session.tower = node["level"].duplicate()
		Session.tower["relics"] = SaveData.store.data["expedition"]["run"]["relics"].duplicate()
		m.get_tree().change_scene_to_file("res://scenes/game_a.tscn")
		return
	var res := Exp.visit(SaveData.store, node)
	SaveData.save_data()
	match t:
		"camp":
			Sfx.play("clear")
			show_expedition()
			Ui.toast(m, tr("在營火邊休息，回復 %d 條生命") % int(res["heal"]))
		"event":
			show_expedition()
			var txt: Dictionary = {"spring": tr("找到一口山泉，喝了精神百倍：生命 +1"), "squirrel": tr("幫松鼠找到橡實，牠送你 3 顆果子"),
				"mushroom": tr("吃了路邊的蘑菇……") + (tr("好好吃！生命 +1") if bool(res.get("good", false)) else tr("肚子痛！生命 -1"))}
			Ui.toast(m, String(txt.get(res["event"], "")), 2.5)
		"chest":
			_relic_dialog(res["offer"], false)
		"shop":
			_relic_dialog(res["offer"], true)


func _relic_dialog(offer: Array, is_shop: bool) -> void:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	var run: Dictionary = SaveData.store.data["expedition"]["run"]
	if is_shop:
		var lb := Ui.button(tr("生命 +1　%d 果子") % Exp.SHOP_LIFE, Vector2(480, 70), Ui.GOOD)
		lb.pressed.connect(_shop.bind("life", offer))
		v.add_child(lb)
	for id in offer:
		if id in run["relics"]:
			continue  # 小販：已經買下的遺物不再列出
		var r: Dictionary = Exp.RELICS[id]
		var txt: String = tr(String(r["name"])) + "：" + tr(String(r["desc"]))
		if is_shop:
			txt += "　%d " % Exp.SHOP_RELIC + tr("果子")
		var b := Ui.button(txt, Vector2(480, 76), Ui.PANEL)
		b.add_theme_font_size_override("font_size", 20)
		b.pressed.connect(_shop.bind(id, offer) if is_shop else _take.bind(id))
		v.add_child(b)
	var title := tr("小販") if is_shop else tr("寶箱")
	var body := tr("果子：%d") % int(run["berries"]) if is_shop else tr("選一個遺物，這一趟都有效")
	_close()
	_dlg = Ui.overlay(m, title, body, Ui.ACCENT, [[tr("離開") if is_shop else tr("不拿"), _leave]], v)


func _take(id: String) -> void:
	Exp.take_relic(SaveData.store, id)
	SaveData.save_data()
	Sfx.play("win")
	_close()
	show_expedition()


func _shop(what: String, offer: Array) -> void:
	if Exp.shop_buy(SaveData.store, what):
		SaveData.save_data()
		Sfx.play("clear")
		_relic_dialog(offer, true)  # 重畫：更新剩下的果子、拿掉買過的遺物
		Ui.toast(m, tr("買到了！"))
	else:
		Ui.toast(m, tr("果子不夠"))


func _leave() -> void:
	Exp.leave(SaveData.store)
	SaveData.save_data()
	_close()
	show_expedition()


func _ask_giveup() -> void:
	_close()
	_dlg = Ui.overlay(m, tr("結束這一趟？"), tr("會依目前的層數結算金幣，這一趟就結束了。"), Ui.DANGER,
		[[tr("結束"), _giveup, Ui.DANGER], [tr("取消"), _close]])


func _giveup() -> void:
	var run: Dictionary = SaveData.store.data["expedition"]["run"]
	Exp._finish(SaveData.store, run, false)
	SaveData.save_data()
	_close()
	show_expedition()


# ================= 季節祭典 =================

func festival_entry() -> Control:
	var f := Festivals.current(today())
	if f.is_empty():
		return null
	var st := Festivals.state(SaveData.store, f)
	var b := Ui.button(tr("%s 進行中・到 %s　章 %d") % [tr(String(f["name"])), String(f["end_date"]).substr(5).replace("-", "/"), int(st["tokens"])], Vector2(0, 64), Color(String(f["color"])))
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(show_festival)
	return b


func show_festival() -> void:
	_close()
	var f := Festivals.current(today())
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("季節祭典"), m.show_main)
	if f.is_empty():
		m._content.add_child(Ui.label(tr("現在沒有祭典。每年有賞花祭、夏日祭、豐收祭、雪燈祭，各一週。"), 22, Ui.DIM))
		return
	var st := Festivals.state(SaveData.store, f)
	SaveData.save_data()
	m._content.add_child(Ui.label(tr(String(f["name"])), 36, Color(String(f["color"])).darkened(0.2)))
	m._content.add_child(Ui.label(tr("到 %s 為止・祭典章 %d 枚・通行證經驗加倍") % [String(f["end_date"]), int(st["tokens"])], 22, Ui.DIM))
	var v := _scroll_list()
	var lvs := Festivals.levels(f, APictures.PICTURES, LevelLib.count("a"))
	for k in lvs.size():
		var lv := LevelLib.load_level("a", int(lvs[k]))
		var done: bool = k in st["cleared"]
		var b := Ui.button(tr("祭典關卡 %d　%s　%s") % [k + 1, tr(String(lv.get("picture", {}).get("name", ""))), tr("✓ 已完成") if done else tr("+%d 枚章") % Festivals.TOKENS_PER], Vector2(0, 80), Ui.GOOD if done else Ui.PANEL)
		b.add_theme_font_size_override("font_size", 22)
		b.pressed.connect(_play_festival.bind(f["key"], k, int(lvs[k])))
		v.add_child(b)
	v.add_child(Ui.label(tr("限定家具（只有這次祭典換得到）"), 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	for it in f["items"]:
		grid.add_child(_fest_item_card(f, it))
	v.add_child(grid)


func _fest_item_card(f: Dictionary, it: Dictionary) -> Control:
	var id := String(it["id"])
	var c := PanelContainer.new()
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var cs := Ui.card_style(Ui.PANEL, 18)
	cs.set_content_margin_all(8)
	c.add_theme_stylebox_override("panel", cs)
	var v := VBoxContainer.new()
	c.add_child(v)
	var prev: Control = CabinView.new()
	prev.solo = id
	prev.owned = [id]
	prev.custom_minimum_size = Vector2(0, 150)
	prev.clip_contents = true
	v.add_child(prev)
	v.add_child(Ui.label(tr(String(CabinItems.find(id)["name"])), 22, Ui.TEXT))
	var owned: bool = SaveData.store.owns(id)
	var b := Ui.button(tr("已擁有") if owned else tr("%d 枚章") % int(it["cost"]), Vector2(0, 60), Ui.GOOD if owned else Ui.ACCENT)
	b.disabled = owned
	b.pressed.connect(func():
		if Festivals.redeem_item(SaveData.store, f, id):
			SaveData.save_data()
			Sfx.play("win")
			show_festival()
		else:
			Ui.toast(m, tr("祭典章不夠")))
	v.add_child(b)
	return c


func _play_festival(key: String, k: int, level_no: int) -> void:
	Session.festival = {"key": key, "idx": k, "level": level_no}
	m.get_tree().change_scene_to_file("res://scenes/game_a.tscn")


# ================= 背包與交易市集 =================

func show_bag() -> void:
	_close()
	var st = SaveData.store
	var d := today()
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("背包・市集"), m.show_main)
	m._content.add_child(Ui.label(tr("今天還能交易 %d 次・成交收 %d%% 手續費") % [Market.trades_left(st, d), int(Market.FEE * 100)], 22, Ui.DIM))
	var v := _scroll_list()
	v.add_child(Ui.label(tr("我的稀有物品"), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	var mine := []
	var baits := []
	for id in st.data["bag"]:
		if String(id).begins_with("bait_"):
			baits.append(String(id))
			continue
		mine.append([id, int(st.data["bag"][id])])
	if not baits.is_empty():
		var bl := Ui.label(tr("魚餌（不能交易，到池塘釣魚時使用）"), 20, Ui.ACCENT, HORIZONTAL_ALIGNMENT_LEFT)
		bl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(bl)
		var brow := HFlowContainer.new()
		brow.add_theme_constant_override("h_separation", 16)
		for id in baits:
			var cell := HBoxContainer.new()
			cell.add_theme_constant_override("separation", 4)
			cell.add_child(_item_icon(id, 56))
			cell.add_child(Ui.label("%s ×%d" % [tr(Market.name_of(id)), int(st.data["bag"][id])], 20, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
			brow.add_child(cell)
		v.add_child(brow)
	for id in st.data["cabin"]:
		if Market.is_furniture(String(id)):
			mine.append([String(id), 1])
	if mine.is_empty():
		var l := Ui.label(tr("還沒有稀有物品。森林探險的素材、釣到的金魚和鮭魚標本、祭典限定家具、訪客的手作禮物都可以交易。"), 20, Ui.DIM)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(l)
	for e in mine:
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		row.add_child(_item_icon(String(e[0])))
		row.add_child(_name_box("%s ×%d" % [tr(Market.name_of(e[0])), e[1]], String(e[0]), ""))
		var sb := Ui.button(tr("賣出 %d") % Market.sell_price(e[0]), Vector2(190, 64), Ui.PALETTE[2])
		sb.add_theme_font_size_override("font_size", 20)
		sb.pressed.connect(_sell.bind(String(e[0])))
		row.add_child(sb)
		v.add_child(row)
	v.add_child(Ui.label(tr("今天的市集"), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	var sold: Array = Market.state(st, d)["sold_out"]
	for it in Market.listings(d):
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		row.add_child(_item_icon(String(it["id"])))
		row.add_child(_name_box(tr(Market.name_of(it["id"])), String(it["id"]), tr(String(it["seller"]))))
		var gone: bool = int(it["k"]) in sold
		var bb := Ui.button(tr("已售出") if gone else tr("買 %s") % Scoring.comma(int(it["price"])), Vector2(190, 64), Ui.PANEL if gone else Ui.ACCENT)
		bb.add_theme_font_size_override("font_size", 20)
		bb.disabled = gone
		bb.pressed.connect(_buy.bind(int(it["k"])))
		row.add_child(bb)
		v.add_child(row)
	var note := Ui.label(tr("測試版：市集的掛賣是模擬的森林商人。正式版會和其他玩家交易（需要伺服器）。"), 18, Ui.DIM)
	note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(note)


## 名稱＋稀有度（顏色同邊框）＋附註（賣家）
func _name_box(title: String, id: String, note: String) -> Control:
	var r := Market.rarity(id)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	v.add_child(Ui.label(title, 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	var sub := tr(String(Market.RARITY_NAMES[r]))
	if note != "":
		sub += "・" + note
	v.add_child(Ui.label(sub, 18, ItemIcon.RARITY_COL[r].darkened(0.15) if r > 0 else Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
	return v


## 物品圖示（背包、市集共用）：邊框顏色＝稀有度（item_icon.gd 的 framed）
func _item_icon(id: String, px: float = 76) -> Control:
	return ItemIcon.framed(id, px, Market.rarity(id))


func _sell(id: String) -> void:
	if Market.sell(SaveData.store, today(), id):
		SaveData.save_data()
		Sfx.play("clear")
		show_bag()
	else:
		Ui.toast(m, tr("今天的交易次數用完了"))


func _buy(k: int) -> void:
	var it: Dictionary = Market.listings(today())[k]
	if Market.is_furniture(String(it["id"])) and SaveData.store.owns(String(it["id"])):
		Ui.toast(m, tr("已經有這件家具了"))
		return
	if Market.buy(SaveData.store, today(), k):
		SaveData.save_data()
		Sfx.play("win")
		show_bag()
	else:
		Ui.toast(m, tr("金幣不夠，或今天的交易次數用完了"))
