extends RefCounted
## 森林探險的畫面（2026-12-16 改版：山路地圖）：整頁是往上爬的地圖，先點地點看內容、再按「前進」。
## 上面木牌是生命、果子、層數；下面的木牌（trek_sign.gd）在出發前選料理、路上看選中的地點；挑遺物和小販（relic_scene.gd）、事件（event_scene.gd）是滿版場景。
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

const CARD := Color("#fffaf0")
const CURSE := Color("#e6d8f2")
const SUB := Color("#7a5a3a")
const FEAT_NAMES := {"questions": "問號", "rotators": "轉向", "locks": "鎖", "chameleons": "變色龍", "bombs": "炸彈", "ties": "綁定", "rainbow": "彩虹"}
const RELICS_SHOWN := 7  # 地圖左下角最多排幾個遺物，再多寫「+N」

var m  # 主選單
var dish := ""  # 出發前選好的料理（沒選 = ""）
var _page: Control
var _map  # TrailMap
var _sign  # 下面的木牌（trek_sign.gd）
var _dlg: Control
var _game: Control  # 路上的小遊戲


func _init(menu) -> void:
	m = menu


func _today() -> String:
	return m.adventure.today()


func _run() -> Dictionary:
	return Exp.state(SaveData.store).get("run", {})


## 返回鍵：能收的畫面先收，再退回冒險頁。挑遺物、小販、事件、小遊戲不替玩家決定，按了不動
func _on_back() -> void:
	if is_instance_valid(_dlg):
		if _dlg.has_meta("back"):
			(_dlg.get_meta("back") as Callable).call()
	elif not is_instance_valid(_game):
		m.show_challenges()


func show() -> void:
	_close()
	if is_instance_valid(_page):
		_page.queue_free()
	m._clear()
	m._back_cb = _on_back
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
		_sign = _new_sign()
		_sign.way(_page, run, _ask_giveup)
		_show_info(int(run["floor"]) + 1, 0)
		if not (run.get("offer", []) as Array).is_empty():
			_start_relic_dialog(run["offer"])
	else:
		_start_sheet(run)
		if not run.is_empty():
			_last_trip(view, run)
		if Exp.just_over and PixelUi.on() and (int(run.get("floor", 0)) > 0 or not run.get("got", {}).is_empty()):  # 還沒爬就結束沒有東西可看
			var done := func() -> void:
				_close()
				_summit_sign()
			_dlg = load("res://scripts/ui/trek_end.gd").new(m).over(m, run, done)
			_dlg.set_meta("back", done)
		else:
			_summit_sign()
	Exp.just_over = false
	m.help_once.call_deferred("expedition")  # 第一次打開跳說明卡（2026-11-30）


# ================= 上面的木牌 =================

func _hud(run: Dictionary, on_way: bool) -> Control:
	var head: Array = PageDeco.head_row(m.show_challenges, _rules)
	var row: HBoxContainer = head[0]
	row.set_anchors_preset(Control.PRESET_TOP_WIDE)
	row.offset_left = 24
	row.offset_right = -24
	row.offset_top = 40 + Ui.safe_insets(m).x
	var h: HBoxContainer = head[1]
	h.add_theme_constant_override("separation", 4)
	if on_way:
		var lives := int(run["lives"])
		for i in (lives if lives <= 3 else 1):  # 超過 3 條排不下：一顆大愛心加數字
			h.add_child(PageDeco._icon("heart", 48.0))
		if lives > 3:
			h.add_child(_wood_text(str(lives)))
		h.add_child(_berry(52))
		h.add_child(_wood_text(str(int(run["berries"]))))
		h.add_child(_gap(10))
		h.add_child(PageDeco._icon("tower", 48.0))
		h.add_child(_wood_text("%d / %d" % [int(run["floor"]) + 1, Exp.FLOORS]))
	else:
		h.add_child(PageDeco.head_title(tr("森林探險")))
		var ex: Dictionary = Exp.state(SaveData.store)
		var best := int(ex.get("best", 0)) if String(ex.get("week", "")) == Exp.week_of(_today()) else 0
		h.add_child(PageDeco._icon("trophy", 40.0))
		h.add_child(_wood_text("%d / %d" % [best, Exp.FLOORS], 26))
	return row


func _gap(w: float) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(w, 0)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


func _wood_text(s: String, fs: int = 30) -> Label:
	return PageDeco.wood_text(s, fs)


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
	row.offset_bottom = -36  # 下面的草地會蓋上來一點
	row.offset_top = -36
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


# ================= 下面的木牌 =================

func _new_sign():
	return load("res://scripts/ui/trek_sign.gd").new(m)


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
	_dlg.set_meta("back", _close)


# ---------------- 出發前 ----------------

func _start_sheet(run: Dictionary) -> void:
	var st = SaveData.store
	var can := Exp.can_start(st, _today())
	if Cooking.count(st, dish) <= 0:
		dish = ""
	var lines := ["", ""]
	if not can:
		lines = [tr("今天的出發次數用完了，明天再來")]
		if not load("res://scripts/core/daily_bonus.gd").lucky(st, _today()):
			lines.append(tr("完成今天的每日挑戰，可以多出發 1 次"))
	# 出發次數用完：看廣告多出發一次（每天一次，2026-11-26；精簡版沒有廣告就不顯示）
	var ad := "▶ " + tr("看廣告，今天多出發一次") if AdManager.can_offer_rewarded() and Exp.can_ad_bonus(st, _today()) else ""
	_sign = _new_sign()
	_sign.start(_page, {}, can, Exp.runs_left(st, _today()), lines, ad, _ad_run, dish, _pick_dish, _start_run)


## 上一趟的結果：上面木牌底下的一張紙條，爬到哪、金幣和素材用圖示
func _last_trip(view: Control, run: Dictionary) -> void:
	var won := bool(run.get("won", false))
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", PixelUi.box(CARD, "paper", 1))
	p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.set_anchors_preset(Control.PRESET_TOP_WIDE)
	p.offset_left = 48
	p.offset_right = -48
	p.offset_top = 124 + Ui.safe_insets(m).x
	view.add_child(p)
	var v := VBoxContainer.new()
	p.add_child(v)
	var row := HFlowContainer.new()
	row.add_theme_constant_override("h_separation", 8)
	row.add_theme_constant_override("v_separation", 6)
	row.alignment = FlowContainer.ALIGNMENT_CENTER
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


func _ad_run() -> void:
	if AdManager.is_busy():
		return
	AdManager.show_rewarded("expedition", func() -> void:
		if load("res://scripts/core/ad_rules.gd").use_bonus(SaveData.store, _today(), "expedition"):
			SaveData.save_data()
		show())


## 出發前帶一道料理（2026-12-15）：點一下選、再點一下取消；沒有的變淡
func _pick_dish(id: String) -> void:
	if Cooking.count(SaveData.store, id) <= 0:
		Ui.toast(m, tr("還沒有「%s」，到營地的營火煮") % tr(Cooking.name_of(id)))
		return
	dish = "" if dish == id else id
	Sfx.play("slot")
	_sign._pick_dish(dish)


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

## 木牌換成這個地點：眼前這一層有「前進」，更上面的只能看
func _show_info(f: int, k: int) -> void:
	if _sign == null or not is_instance_valid(_sign._spot):
		return
	var run := _run()
	var node: Dictionary = Exp.layer(run, f)[k]
	var now := f == int(run["floor"]) + 1
	_sign.spot("memory" if String(node.get("game", "")) == "memory" else String(node["type"]), _node_title(run, f, node), _node_desc(run, f, node), _mods_text(run.get("mods", {})),
		"" if now else tr("第 %d 層") % f, func() -> void:
			if _map.walking:
				return
			Sfx.play("slot")
			_map.walk(k, _pick_node.bind(node)))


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


# ================= 寶箱、小販、事件 =================

func _close() -> void:
	if is_instance_valid(_dlg):
		_dlg.queue_free()
	_dlg = null


## 挑遺物的滿版場景（relic_scene.gd）
func _relic_scene(kind: String, stock: Array, title: String, ok_text: String, on_ok: Callable, no: Array, fade := true) -> void:
	_close()
	_dlg = load("res://scripts/ui/relic_scene.gd").new(m).show_relics(kind, _run(), stock, title, ok_text, on_ok, no, fade)


func _chest_drawer(offer: Array) -> void:
	_relic_scene("chest", offer.map(func(id) -> Array: return [id, 0]), tr("挑一個遺物"), tr("就這個"), _take, [tr("不拿"), _leave])


## 愛心和遺物擺在同一個櫃檯上；買走的位置空著
func _shop_drawer(offer: Array, fade := true) -> void:
	var run := _run()
	var stock := [["life" if int(run["lives"]) < Exp.MAX_LIVES else "", Exp.SHOP_LIFE]]
	for id in offer:
		stock.append(["" if id in run["relics"] else id, Exp.SHOP_RELIC])
	_relic_scene("shop", stock, tr("小販"), tr("買下"), _shop.bind(offer), [tr("離開"), _leave], fade)


## 吃了森林大餐：出發先挑一個遺物（一定要挑，挑完才上路）
func _start_relic_dialog(offer: Array) -> void:
	_relic_scene("feast", offer.map(func(id) -> Array: return [id, 0]), tr("挑一個遺物"), tr("就這個"), func(id: String) -> void:
		if not Exp.take_start_relic(SaveData.store, id):
			return
		SaveData.save_data()
		Sfx.play("win")
		show(), [])


## 事件：二選一，每個事件一個場景（event_scene.gd）
func _event_dialog(ev: String) -> void:
	_close()
	var next := []
	for o: Dictionary in Exp.EVENTS[ev]["opts"]:
		next.append(_mods_text(o["eff"].get("mod", {})))
	_dlg = load("res://scripts/ui/event_scene.gd").new(m).show_event(ev, _run(), next, _choose_event.bind(ev))


func _choose_event(k: int, ev: String) -> void:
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
	_game = g
	g.finished.connect(func() -> void:
		var got := int(g.reward)
		_game = null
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
	if PixelUi.on():
		_dlg = load("res://scripts/ui/trek_end.gd").new(m).ask(m, _run(), _giveup, _close)
		_dlg.set_meta("back", _close)
		return
	_dlg = Ui.overlay(m, tr("結束這一趟？"), tr("會依目前的層數結算金幣，這一趟就結束了。"), Ui.DANGER,
		[[tr("結束"), _giveup, Ui.DANGER], [tr("取消"), _close]])


func _giveup() -> void:
	var run := _run()
	Exp._finish(SaveData.store, run, false)
	SaveData.save_data()
	Leaderboard.track("quit", "trun", int(run["floor"]), 0, Exp.dish_no(run))
	show()
