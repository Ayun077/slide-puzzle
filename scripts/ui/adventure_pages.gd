extends RefCounted
## 森林探險（爬塔）、季節祭典、背包與交易市集的畫面（2026-11-23）。由主選單建立：AdventurePages.new(menu)

const EndlessBoard = preload("res://scripts/proto_a/a_endless_board.gd")
const Unlocks = preload("res://scripts/core/unlocks.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const Release = preload("res://scripts/core/release.gd")
const Exp = preload("res://scripts/core/expedition.gd")
const Festivals = preload("res://scripts/core/festivals.gd")
const Market = preload("res://scripts/core/market.gd")
const Cooking = preload("res://scripts/core/cooking.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const Session = preload("res://scripts/core/session.gd")
const Scoring = preload("res://scripts/core/scoring.gd")
const PageDeco = preload("res://scripts/ui/page_deco.gd")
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
	m.help_once.call_deferred("expedition")  # 第一次打開跳說明卡（2026-11-30）
	_close()
	var st = SaveData.store
	var ex: Dictionary = Exp.state(st)
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("森林探險"), m.show_challenges)  # 2026-12-01：入口收進「冒險」
	var week := Exp.week_of(today())
	var best := int(ex.get("best", 0)) if String(ex.get("week", "")) == week else 0
	var run: Dictionary = ex.get("run", {})
	var idle := run.is_empty() or bool(run.get("over", false))
	if idle and PageDeco.PixelUi.on():
		_expedition_home(best, run)
		return
	var top := Ui.label(tr("從山腳爬到山頂共 %d 層・本週最高第 %d 層") % [Exp.FLOORS, best], 22, Ui.DIM)
	top.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART  # 外文較長：換行，不要把整頁撐寬
	m._content.add_child(top)
	# 2026-11-25 開發者：無限模式入口只放主頁；爬塔進行中、非像素版的這顆按鈕也拿掉
	if idle:
		if not run.is_empty():
			var msg := tr("登頂成功！") if bool(run.get("won", false)) else tr("這一趟爬到第 %d 層") % int(run["floor"])
			m._content.add_child(Ui.label(msg, 30, Ui.GOOD if bool(run.get("won", false)) else Ui.ACCENT))
			m._content.add_child(Ui.label(tr("拿到 %d 金幣・素材：%s") % [int(run.get("gold", 0)), _got_text(run.get("got", {}))], 22, Ui.TEXT))
		var rules := Ui.label(tr("每天可以出發 2 次。生命 3 條，關卡失敗扣 1 條；每層選一條岔路：步道（小盤面解謎）、營地、小販、事件、寶箱、小遊戲，不想解謎可以繞開。第 5、10 層的頭目各有一條特殊規則，第 15 層的山神兩條一起來。過關拿果子和稀有素材，素材收進背包、可以交易。"), 21, Ui.DIM)
		rules.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(rules)
		var can := Exp.can_start(st, today())
		var go := Ui.button(tr("出發！（今天還能出發 %d 次）") % Exp.runs_left(st, today()) if can else tr("今天的出發次數用完了，明天再來"), Vector2(0, 100), Ui.ACCENT if can else Ui.PANEL)
		go.disabled = not can
		go.pressed.connect(_start_run)
		if can:
			_add_dishes(m._content)
		m._content.add_child(go)
		_add_ad_run(m._content)
		return
	# 進行中：狀態列＋這一層的岔路
	if PageDeco.PixelUi.on():
		var chips := HBoxContainer.new()
		chips.alignment = BoxContainer.ALIGNMENT_CENTER
		chips.add_theme_constant_override("separation", 10)
		chips.add_child(PageDeco.chip("tower", tr("第 %d / %d 層") % [int(run["floor"]) + 1, Exp.FLOORS]))
		chips.add_child(PageDeco.chip("", "♥ %d" % int(run["lives"]), Color("#fbd9d5")))
		chips.add_child(PageDeco.chip("", tr("果子 %d") % int(run["berries"]), Color("#e6f2d2")))
		m._content.add_child(chips)
	else:
		var bar := Ui.label(tr("第 %d / %d 層　♥ %d　果子 %d") % [int(run["floor"]) + 1, Exp.FLOORS, int(run["lives"]), int(run["berries"])], 28, Ui.TEXT)
		m._content.add_child(bar)
	var mods_txt := _mods_text(run.get("mods", {}))
	if mods_txt != "":
		var ml := Ui.label(tr("下一關：%s") % mods_txt, 20, Ui.DANGER)
		ml.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(ml)
	if not run["relics"].is_empty():
		var names := []
		for id in run["relics"]:
			names.append(tr(String(Exp.RELICS[id]["name"])))
		var rl := Ui.label(tr("遺物：%s") % tr("、").join(names), 20, Ui.DIM)
		rl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(rl)
	# 2026-11-25：原本一排小圓點，改成一座像素山（之字形步道、頭目旗、山頂、自己的小人）
	if PageDeco.PixelUi.on():
		m._content.add_child(PageDeco.mountain(int(run["floor"]), Exp.FLOORS, load("res://scripts/ui/forest_pages.gd").my_look()))
	else:
		var trail := Control.new()
		trail.custom_minimum_size = Vector2(0, 120)
		trail.draw.connect(_draw_trail.bind(trail, int(run["floor"])))
		m._content.add_child(trail)
	m._content.add_child(PageDeco.banner(tr("選一條路"), "tower", tr("第 %d 層") % (int(run["floor"]) + 1)))
	for node in run["choices"]:
		m._content.add_child(_node_button(node))
	var giveup := Ui.button(tr("結束這一趟"), Vector2(0, 60))
	giveup.pressed.connect(_ask_giveup)
	m._content.add_child(giveup)
	if not (run.get("offer", []) as Array).is_empty():
		_start_relic_dialog(run["offer"])


## 森林探險首頁（像素介面，2026-11-25 改版）：山的全景、這週紀錄、出發、玩法重點
func _expedition_home(best: int, run: Dictionary) -> void:
	var st = SaveData.store
	var list := _scroll_list()
	list.add_child(PageDeco.mountain(best, Exp.FLOORS, load("res://scripts/ui/forest_pages.gd").my_look()))
	if not run.is_empty():
		var won := bool(run.get("won", false))
		var msg := tr("登頂成功！") if won else tr("上一趟爬到第 %d 層") % int(run["floor"])
		var rv := VBoxContainer.new()
		rv.add_child(Ui.label(msg, 28, Ui.GOOD if won else Ui.ACCENT, HORIZONTAL_ALIGNMENT_LEFT))
		var gl := Ui.label(tr("拿到 %d 金幣・素材：%s") % [int(run.get("gold", 0)), _got_text(run.get("got", {}))], 20, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		gl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		rv.add_child(gl)
		if String(run.get("furniture", "")) != "":
			var fl := Ui.label(tr("登頂獎勵：傳說家具「%s」擺進小木屋了！") % tr(String(CabinItems.find(String(run["furniture"]))["name"])), 20, Ui.GOOD, HORIZONTAL_ALIGNMENT_LEFT)
			fl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART  # 英文太長沒換行會把整頁撐寬（2026-11-25 全盤檢查）
			rv.add_child(fl)
		list.add_child(PageDeco.paper(rv))
	var chips := HFlowContainer.new()  # 英文兩張標籤放不下一排時換行，不要把整頁撐寬
	chips.alignment = FlowContainer.ALIGNMENT_CENTER
	chips.add_theme_constant_override("h_separation", 10)
	chips.add_theme_constant_override("v_separation", 8)
	chips.add_child(PageDeco.chip("trophy", tr("本週最高 第 %d / %d 層") % [best, Exp.FLOORS]))
	chips.add_child(PageDeco.chip("", tr("今天還能出發 %d 次") % Exp.runs_left(st, today()), Color("#e6f2d2")))
	list.add_child(chips)
	var lucky: bool = load("res://scripts/core/daily_bonus.gd").lucky(st, today())
	var ll := Ui.label(tr("今日好運生效中：多出發 1 次！") if lucky else tr("完成今天的每日挑戰，可以多出發 1 次"), 20, Ui.GOOD if lucky else Ui.DIM)
	ll.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	list.add_child(ll)
	var can := Exp.can_start(st, today())
	var go := Ui.button(tr("出發！") if can else tr("今天的出發次數用完了，明天再來"), Vector2(0, 104), Ui.ACCENT if can else Ui.PANEL)
	go.add_theme_font_size_override("font_size", 34 if can else 24)
	go.disabled = not can
	go.pressed.connect(_start_run)
	if can:
		_add_dishes(list)
	list.add_child(go)
	_add_ad_run(list)
	var tips := VBoxContainer.new()
	tips.add_theme_constant_override("separation", 4)
	for line in [tr("每層選一條路：步道、營地、小販、事件、寶箱、小遊戲"), tr("生命 3 條，解謎失敗扣 1 條；不想解謎可以繞開"), tr("第 5、10 層有頭目，第 15 層是山神"), tr("過關拿果子和稀有素材，素材放進背包、可以交易")]:
		var tl := Ui.label("・" + String(line), 20, PageDeco.PixelUi.INK, HORIZONTAL_ALIGNMENT_LEFT)
		tl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		tips.add_child(tl)
	list.add_child(PageDeco.banner(tr("怎麼玩"), "book"))
	list.add_child(PageDeco.paper(tips))
	# 2026-11-25 開發者：無限模式入口只放主頁（和每日挑戰並排），森林探險頁拿掉


## 無限模式用的週代號（UTC 日期的那一週，全世界同一週拿到同樣的方塊）
func endless_week() -> String:
	return Exp.week_of(load("res://scripts/core/dates.gd").today_utc())


func _endless_week_best() -> int:
	var e: Dictionary = SaveData.store.data["endless"]
	return int(e.get("week_best", 0)) if String(e.get("week", "")) == endless_week() else 0


## 無限模式頁：規則、本週最佳、歷史最佳、開始、排行榜
## 無限模式右上角「？」：得分一列一項
func _endless_rules() -> void:
	var fever: int = 3 if EndlessBoard.twist_of(endless_week())["id"] == "fever" else EndlessBoard.FEVER_AT
	m.rule_sheet(tr("怎麼算分"), [
		["blocks", tr("滑出一塊"), "+1"],
		["star", tr("消一組"), "+10"],
		["tower", tr("撐過 %d 排") % EndlessBoard.WAVE_ROWS, "+%d" % EndlessBoard.WAVE_BONUS],
		["trophy", tr("全部清空"), "+50"],
		["fire", tr("連擊 %d 次") % fever, "×2"],
	], tr("連續消除，分數一路加倍。\n堆滿一列或愛心用完就結束。"))


func show_endless() -> void:
	# 2026-12-14：進場時本來就有教學卡，這頁不再先跳一張一樣的
	_close()
	m._clear()
	m._content.add_theme_constant_override("separation", 16)
	m._header(tr("無限模式"), m.show_challenges)  # 2026-12-01：入口收進「冒險」
	m.add_ask(_endless_rules)
	var e: Dictionary = SaveData.store.data["endless"]
	m._content.add_child(Ui.label(tr("本週最佳 %s 分") % Scoring.comma(_endless_week_best()), 34, Ui.TEXT))
	m._content.add_child(Ui.label(tr("歷史最佳 %s 分・玩了 %d 局") % [Scoring.comma(int(e.get("best", 0))), int(e.get("games", 0))], 24, Ui.DIM))
	# 2026-11-25：本週玩法＋連擊、狂熱、波次的說明
	var tw: Dictionary = EndlessBoard.twist_of(endless_week())
	var tv := VBoxContainer.new()
	tv.add_theme_constant_override("separation", 4)
	# 置中，和整頁其他文字一致（2026-11-25 開發者：版面沒對齊）
	tv.add_child(Ui.label(tr("本週玩法：%s") % tr(String(tw["name"])), 28, Ui.TEXT))
	var td := Ui.label(tr(String(tw["desc"])), 20, Ui.TEXT)
	td.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	tv.add_child(td)
	m._content.add_child(PageDeco.paper(tv, Color("#fde7cf")))
	var art := CenterContainer.new()
	art.custom_minimum_size = Vector2(0, 240)
	art.add_child(PageDeco._icon("blocks", 176.0))
	m._content.add_child(art)
	var go := Ui.button(tr("開始！"), Vector2(0, 110), Ui.ACCENT)
	go.pressed.connect(func() -> void:
		Session.endless = {"week": endless_week()}
		m.get_tree().change_scene_to_file("res://scenes/game_a.tscn"))
	m._content.add_child(go)
	if Release.ONLINE:
		var lb := Ui.button(tr("本週排行榜"), Vector2(0, 80))
		lb.pressed.connect(func() -> void: m.show_leaderboard(load("res://scripts/core/leaderboard_service.gd").ENDLESS))
		m._content.add_child(lb)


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
	c.draw_line(Vector2(20, y), Vector2(w - 20, y), Color("#d9b886"), 6, false)
	for k in Exp.FLOORS:
		var x := 20.0 + (w - 40.0) * k / float(Exp.FLOORS - 1)
		var boss := (k + 1) % 5 == 0
		var col := Ui.GOOD if k < floor_done else (Ui.ACCENT if k == floor_done else Ui.PANEL)
		c.draw_circle(Vector2(x, y), 13 if boss else 9, Ui.TEXT, true, -1.0, false)
		c.draw_circle(Vector2(x, y), 11 if boss else 7, col, true, -1.0, false)
		if k == floor_done:
			load("res://scripts/ui/critters.gd").person(c, Vector2(x, y - 14), 9.0, 0.0, 1.0, false, false, load("res://scripts/ui/forest_pages.gd").my_look())


const FEAT_NAMES := {"questions": "問號", "rotators": "轉向", "locks": "鎖", "chameleons": "變色龍", "bombs": "炸彈", "ties": "綁定", "rainbow": "彩虹"}


## 下一關的影響（事件造成的）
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


func _node_button(node: Dictionary) -> Control:
	var t := String(node["type"])
	var desc := ""
	var run: Dictionary = SaveData.store.data["expedition"]["run"]
	match t:
		"level", "boss":
			if node["level"].has("mode"):  # 舊存檔：主線關卡
				var lv := LevelLib.load_level(String(node["level"]["mode"]), int(node["level"]["no"]))
				desc = (tr("困難") if node["level"]["mode"] == "h" else tr("簡單")) + "・" + tr(String(lv.get("picture", {}).get("name", "")))
			else:
				var f := int(node["level"]["f"])
				var spec := Exp.level_spec(run, f, t == "boss")
				if t == "boss":
					var rules := []
					for rule in Exp.boss_rules(run, f):
						rules.append(tr(String(Exp.BOSSES[rule]["desc"])))
					desc = tr(Exp.boss_name(run, f)) + "：" + tr("，").join(rules)
				else:
					desc = tr("%d 塊・%d 色") % [int(spec["count"]), int(spec["colors"])]
					var fs := []
					for k in spec["feats"]:
						fs.append(tr(String(FEAT_NAMES.get(k, k))))
					if not fs.is_empty():
						desc += "・" + tr("、").join(fs)
		"camp":
			desc = tr("休息一下，回復生命")
		"shop":
			desc = tr("用果子買生命或遺物")
		"event":
			desc = tr(String(Exp.EVENTS[node["event"]]["title"])) if node.has("event") else tr("會發生什麼事呢？")
		"chest":
			desc = tr("從三個遺物挑一個")
		"game":
			var g: Dictionary = Exp.GAMES[String(node.get("game", "fish"))]
			desc = tr(String(g["name"])) + "・" + tr(String(g["desc"]))
	var col: Color = {"level": Ui.PALETTE[2], "boss": Ui.DANGER, "camp": Ui.GOOD, "shop": Color("#e8b84a"), "event": Ui.PALETTE[3], "chest": Color("#c9a227"), "game": Ui.PALETTE[4 % Ui.PALETTE.size()]}.get(t, Ui.PANEL)
	if PageDeco.PixelUi.on():  # 2026-11-25：像素介面的岔路是卡片（圖示＋名稱＋說明）
		return PageDeco.node_card(t, tr(String(Exp.NODE_NAMES[t])), desc, col, _pick_node.bind(node))
	var b := Ui.button("%s　%s" % [tr(String(Exp.NODE_NAMES[t])), desc], Vector2(0, 90), col)
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(_pick_node.bind(node))
	return b


## 出發次數用完：看廣告多出發一次（每天一次，2026-11-26；精簡版沒有廣告就不顯示）
func _add_ad_run(parent: Control) -> void:
	if not AdManager.can_offer_rewarded() or not Exp.can_ad_bonus(SaveData.store, today()):
		return
	var b := Ui.button("▶ " + tr("看廣告，今天多出發一次"), Vector2(0, 80), Color("#cfe8f5"))
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(func() -> void:
		if AdManager.is_busy():
			return
		AdManager.show_rewarded("expedition", func() -> void:
			if load("res://scripts/core/ad_rules.gd").use_bonus(SaveData.store, today(), "expedition"):
				SaveData.save_data()
			show_expedition()))
	parent.add_child(b)


var _dish := ""  # 出發前選好的料理（沒選 = ""）


## 出發前帶一道料理（2026-12-15）：四格圖示，點一下選、再點一下取消；沒有的變淡
func _add_dishes(parent: Control) -> void:
	var st = SaveData.store
	if Cooking.count(st, _dish) <= 0:
		_dish = ""
	parent.add_child(PageDeco.banner(tr("帶一道料理"), "fire"))
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	v.add_child(row)
	var note := Ui.label("", 20, PageDeco.PixelUi.INK)
	note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(note)
	var tiles := {}
	var refresh := func() -> void:
		for id in tiles:
			var b: Button = tiles[id]
			for state in ["normal", "hover", "pressed"]:
				if id == _dish:
					b.add_theme_stylebox_override(state, Ui._key(Color("#ffd98a"), state))
				else:
					b.remove_theme_stylebox_override(state)
		note.text = tr("不帶也能出發") if _dish == "" else tr(Cooking.name_of(_dish)) + "：" + tr(String(Exp.DISHES[_dish]["desc"]))
	for id in Exp.DISHES:
		var b := _dish_tile(String(id))
		tiles[String(id)] = b
		b.pressed.connect(func() -> void:
			if Cooking.count(st, String(id)) <= 0:
				Ui.toast(m, tr("還沒有「%s」，到營地的營火煮") % tr(Cooking.name_of(String(id))))
				return
			_dish = "" if _dish == String(id) else String(id)
			refresh.call())
		row.add_child(b)
	refresh.call()
	parent.add_child(PageDeco.paper(v))


func _dish_tile(id: String) -> Button:
	var n := Cooking.count(SaveData.store, id)
	var b := Ui.button("", Vector2(0, 176))
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var v := VBoxContainer.new()
	v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	v.offset_top = 8
	v.offset_bottom = -12
	v.offset_left = 4
	v.offset_right = -4
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_theme_constant_override("separation", 2)
	var icon := _item_icon(id, 60)
	icon.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(icon)
	for e in [[tr(String(Exp.DISHES[id]["tag"])), 20], ["×%d" % n, 18]]:
		var l := Ui.label(String(e[0]), int(e[1]), Ui.TEXT)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		Ui.fit_clip(l, 14)
		v.add_child(l)
	if n <= 0:
		v.modulate.a = 0.45
	b.add_child(v)
	return b


func _start_run() -> void:
	var run := Exp.start(SaveData.store, today(), Exp.week_of(today()), _dish)
	_dish = ""
	SaveData.save_data()
	Leaderboard.track("open", "trun", 0, 0, Exp.dish_no(run))
	Sfx.play("win")
	show_expedition()
	var ate := String(run.get("dish", ""))
	if ate != "" and not run.has("offer"):
		Ui.toast(m, tr(Cooking.name_of(ate)) + "：" + tr(String(Exp.DISHES[ate]["desc"])), 2.2)


## 吃了森林大餐：出發先挑一個遺物（一定要挑，挑完才上路）
func _start_relic_dialog(offer: Array) -> void:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	for id in offer:
		var r: Dictionary = Exp.RELICS[id]
		var b := Ui.button(tr(String(r["name"])) + "：" + tr(String(r["desc"])), Vector2(480, 86))
		b.add_theme_font_size_override("font_size", 20)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.pressed.connect(func() -> void:
			if not Exp.take_start_relic(SaveData.store, String(id)):
				return
			SaveData.save_data()
			Sfx.play("win")
			_close()
			show_expedition())
		v.add_child(b)
	_close()
	_dlg = Ui.overlay(m, tr("森林大餐"), tr("選一個遺物，這一趟都有效"), Ui.ACCENT, [], v)


func _pick_node(node: Dictionary) -> void:
	var t := String(node["type"])
	var run: Dictionary = SaveData.store.data["expedition"]["run"]
	if t in ["level", "boss"]:
		if node["level"].has("mode"):  # 舊存檔：主線關卡
			Session.tower = node["level"].duplicate()
		else:
			var f := int(node["level"]["f"])
			var data := Exp.level_for(run, node)
			if data.is_empty():
				Ui.toast(m, tr("這條路走不通，換一條試試"))
				return
			Session.tower = {"data": data, "boss": t == "boss", "boss_name": Exp.boss_name(run, f) if t == "boss" else "", "floor": f, "mods": run.get("mods", {}).duplicate(true)}
		Session.tower["relics"] = run["relics"].duplicate()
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
			_event_dialog(String(res["event"]))
		"game":
			_play_game(String(res["game"]), String(res["seed"]))
		"chest":
			_relic_dialog(res["offer"], false)
		"shop":
			_relic_dialog(res["offer"], true)


## 事件：二選一（果子不夠的選項不能按）
func _event_dialog(ev: String) -> void:
	var e: Dictionary = Exp.EVENTS[ev]
	var run: Dictionary = SaveData.store.data["expedition"]["run"]
	var btns := []
	for k in e["opts"].size():
		var ok := Exp.can_choose(run, ev, k)
		# 「動作（效果）」排成兩行，按鈕才放得下
		var label := tr(String(e["opts"][k]["label"])).replace("（", "
").replace("）", "") + ("" if ok else tr("・果子不夠"))
		var cb: Callable = _choose_event.bind(ev, k) if ok else func() -> void: Ui.toast(m, tr("果子不夠"))
		btns.append([label, cb, Ui.ACCENT if k == 0 else Ui.PANEL])
	_close()
	_dlg = Ui.overlay(m, tr(String(e["title"])), tr(String(e["text"])) + "\n" + tr("果子：%d・生命：%d") % [int(run["berries"]), int(run["lives"])], Ui.PALETTE[3], btns)


func _choose_event(ev: String, k: int) -> void:
	var r := Exp.choose_event(SaveData.store, ev, k)
	SaveData.save_data()
	_close()
	Sfx.play("clear")
	show_expedition()
	if String(r["relic"]) != "":
		Ui.toast(m, tr("拿到遺物「%s」！") % tr(String(Exp.RELICS[r["relic"]]["name"])), 2.2)


## 小遊戲：玩完拿果子、往上一層
func _play_game(game: String, seed_text: String) -> void:
	var g: Control
	if game == "memory":
		g = load("res://scripts/ui/memory_game.gd").new()
		g.seed_text = seed_text
		var run: Dictionary = SaveData.store.data["expedition"]["run"]
		g.count = 3 + mini(2, floori(int(run["floor"]) / 5.0))
	else:
		g = load("res://scripts/ui/fishing_game.gd").new()
		g.expedition = true
		g.date = seed_text
	g.finished.connect(func() -> void:
		var got := int(g.reward)
		Exp.game_done(SaveData.store, got)
		SaveData.save_data()
		show_expedition()
		Ui.toast(m, tr("果子 +%d") % got if got > 0 else tr("這次什麼也沒拿到")))
	m.add_child(g)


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
		var curse := Exp.is_curse(id)
		var txt: String = (tr("【詛咒】") if curse else "") + tr(String(r["name"])) + "：" + tr(String(r["desc"]))
		if is_shop:
			txt += "　%d " % Exp.SHOP_RELIC + tr("果子")
		# 詛咒遺物用紫色、說明可以換行（好處＋代價兩句比較長）
		var b := Ui.button(txt, Vector2(480, 86), Color("#e6d8f2") if curse else Ui.PANEL)
		b.add_theme_font_size_override("font_size", 20)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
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
	Leaderboard.track("quit", "trun", int(run["floor"]), 0, Exp.dish_no(run))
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
	m.help_once.call_deferred("festival")  # 第一次打開跳說明卡（2026-11-30）
	_close()
	var f := Festivals.current(today())
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("季節祭典"), m.show_main)
	if f.is_empty():
		_festival_waiting()
		return
	var st := Festivals.state(SaveData.store, f)
	SaveData.save_data()
	m._content.add_child(Ui.label(tr(String(f["name"])), 36, Color(String(f["color"])).darkened(0.2)))
	var fest_sub := tr("到 %s 為止・祭典章 %d 枚・通行證經驗加倍") if Unlocks.is_open(SaveData.store, "pass") else tr("到 %s 為止・祭典章 %d 枚")
	m._content.add_child(Ui.label(fest_sub % [String(f["end_date"]), int(st["tokens"])], 22, Ui.DIM))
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


## 祭典期間外（2026-11-30：原本整頁只有一行字）：下一個祭典倒數、限定家具預告、全年祭典日曆
func _festival_waiting() -> void:
	var nx := Festivals.next_after(today())
	var v := _scroll_list()
	if not nx.is_empty():
		var col := Color(String(nx["color"])).darkened(0.2)
		var tl := Ui.label(tr("下一個祭典：%s") % tr(String(nx["name"])), 34, col)
		tl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART  # 西文祭典名很長
		v.add_child(tl)
		v.add_child(Ui.label(tr("還有 %d 天・%s 開始") % [int(nx["days"]), String(nx["start_date"]).substr(5).replace("-", "/")], 24, Ui.DIM))
		v.add_child(Ui.label(tr("限定家具預告"), 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		var grid := GridContainer.new()
		grid.columns = 2
		grid.add_theme_constant_override("h_separation", 12)
		for it in nx["items"]:
			grid.add_child(_fest_item_card(nx, it, true))
		v.add_child(grid)
	var cal := VBoxContainer.new()
	cal.add_theme_constant_override("separation", 6)
	for fe in Festivals.FESTIVALS:
		var is_next: bool = not nx.is_empty() and fe["id"] == nx["id"]
		var row := Ui.label("%s　%s ～ %s" % [tr(String(fe["name"])), String(fe["start"]).replace("-", "/"), String(fe["end"]).replace("-", "/")], 24, Color(String(fe["color"])).darkened(0.25) if is_next else Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		row.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		cal.add_child(row)
	v.add_child(load("res://scripts/ui/page_deco.gd").paper(cal))
	var nl := Ui.label(tr("現在沒有祭典。每年有賞花祭、夏日祭、豐收祭、雪燈祭，各一週。"), 20, Ui.DIM)
	nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(nl)


func _fest_item_card(f: Dictionary, it: Dictionary, preview: bool = false) -> Control:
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
	b.disabled = owned or preview  # 預告（祭典還沒開始）只看不能換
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
	_cook_page = false
	m.help_once.call_deferred("bag")  # 第一次打開跳說明卡（2026-11-30）
	_close()
	var st = SaveData.store
	var d := today()
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("背包"), m.show_main)
	var v := _scroll_list()
	v.add_child(PageDeco.banner(tr("我的稀有物品"), "bag"))
	var mine := []
	var baits := []
	var food := []
	for id in st.data["bag"]:
		if String(id).begins_with("bait_"):
			baits.append(String(id))
			continue
		if Cooking.is_fish(String(id)) or Cooking.is_dish(String(id)):
			food.append(String(id))
			continue
		mine.append([id, int(st.data["bag"][id])])
	if not baits.is_empty():
		var bl := Ui.label(tr("魚餌（不能交易，到池塘釣魚時使用）"), 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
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
		v.add_child(PageDeco.paper(row))
	if Unlocks.is_open(st, "market"):
		var mb := Ui.button(tr("到市集買賣"), Vector2(360, 72), Ui.ACCENT)
		mb.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		mb.pressed.connect(show_market)
		v.add_child(mb)
	_food_section(v, food, false)


## 市集（2026-12-01 開發者：「背包跟市集分開」）：賣出自己的稀有物品＋森林商人今天的攤位。入口在大陸地圖的市集小鎮
func show_market() -> void:
	m.help_once.call_deferred("market")
	_close()
	var st = SaveData.store
	var d := today()
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("市集"), m.show_main)
	var tl := Ui.label(tr("交易不限次數・成交收 %d%% 手續費") % int(Market.FEE * 100), 22, Ui.DIM)
	tl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	m._content.add_child(tl)
	var v := _scroll_list()
	v.add_child(PageDeco.banner(tr("賣出稀有物品"), "bag"))
	var mine := []
	for id in st.data["bag"]:
		if String(id).begins_with("bait_") or Cooking.is_fish(String(id)) or Cooking.is_dish(String(id)):
			continue
		mine.append([id, int(st.data["bag"][id])])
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
		sb.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		sb.pressed.connect(_sell.bind(String(e[0])))
		row.add_child(sb)
		v.add_child(PageDeco.paper(row))
	# 2026-11-25：市集加上攤位的遮雨棚＋招牌
	var stall := VBoxContainer.new()
	stall.add_theme_constant_override("separation", 0)
	stall.add_child(PageDeco.awning())
	stall.add_child(PageDeco.banner(tr("今天的市集"), "stall", tr("森林商人的攤位")))
	v.add_child(stall)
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
		bb.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		bb.pressed.connect(_buy.bind(int(it["k"])))
		row.add_child(bb)
		v.add_child(PageDeco.paper(row))


## 食材・料理（2026-11-25）：釣到的魚、煮好的料理（不能交易，交給上門的訪客）＋營火食譜
## recipes = false（背包頁）：只列手上的魚和料理，食譜清單留在營火料理頁（2026-12-06 檢查：兩頁原本是同一份清單）
func _food_section(v: VBoxContainer, food: Array, recipes: bool = true) -> void:
	var st = SaveData.store
	v.add_child(PageDeco.banner(tr("食材・料理"), "dish_skewer"))
	if not recipes:  # 背包頁才留這句（市集賣得掉別的東西，要講清楚）；今日委託頁收進「？」（2026-12-14）
		var hint := Ui.label(tr("釣到的魚會放進來當食材，在營火邊煮成料理。魚和料理不能交易，訪客上門時可以交給牠。"), 18, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(hint)
	if food.is_empty():
		v.add_child(Ui.label(tr("還沒有食材") if recipes else tr("還沒有食材。到小池塘釣魚吧！"), 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
	else:
		var frow := HFlowContainer.new()
		frow.add_theme_constant_override("h_separation", 16)
		frow.add_theme_constant_override("v_separation", 6)
		for id in food:
			var cell := HBoxContainer.new()
			cell.add_theme_constant_override("separation", 4)
			cell.add_child(_item_icon(id, 56))
			cell.add_child(Ui.label("%s ×%d" % [tr(Market.name_of(id)), int(st.data["bag"][id])], 20, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
			frow.add_child(cell)
		v.add_child(frow)
	if not recipes:
		var cb := Ui.button(tr("今日委託"), Vector2(360, 72))
		cb.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		cb.pressed.connect(func() -> void:
			m.camp_from_home = true
			m.forest.show_request())
		v.add_child(cb)
		return
	var fire: bool = Cooking.can_use(st)
	if not fire:
		var nl := Ui.label(tr("小木屋外面擺了營火，才能煮料理"), 20, Ui.ACCENT, HORIZONTAL_ALIGNMENT_LEFT)
		nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(nl)
	for r in Cooking.RECIPES:
		var id := String(r["id"])
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		row.add_child(_item_icon(id, 64))
		var nb := VBoxContainer.new()
		nb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		nb.alignment = BoxContainer.ALIGNMENT_CENTER
		nb.add_theme_constant_override("separation", 0)
		nb.add_child(Ui.label(tr(String(r["name"])), 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		nb.add_child(_need_row(r))
		row.add_child(nb)
		var ok: bool = fire and Cooking.missing(st, id) == ""
		var cb := Ui.button(tr("煮"), Vector2(120, 64), Ui.ACCENT if ok else Ui.PANEL)
		cb.add_theme_font_size_override("font_size", 22)
		cb.disabled = not ok
		cb.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		cb.pressed.connect(_cook.bind(id))
		row.add_child(cb)
		v.add_child(PageDeco.paper(row))


## 食譜要的食材：圖示＋「手上有／要幾個」，夠了綠色（2026-12-14 開發者：文字太多，原本寫「1 條魚＋松脂 ×1」）
func _need_row(r: Dictionary) -> Control:
	var st = SaveData.store
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 14)
	var needs := []
	if int(r["fish"]) > 0:
		needs.append(["crucian", Cooking.fish_count(st), int(r["fish"])])
	for mat in r["mat"]:
		needs.append([String(mat), Cooking.count(st, String(mat)), int(r["mat"][mat])])
	for nd in needs:
		var c := HBoxContainer.new()
		c.add_theme_constant_override("separation", 2)
		c.add_child(PageDeco._icon(String(nd[0]), 40.0))
		var enough: bool = int(nd[1]) >= int(nd[2])
		c.add_child(Ui.label("%d/%d" % [mini(int(nd[1]), int(nd[2])), int(nd[2])], 18, Ui.GOOD if enough else Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
		h.add_child(c)
	return h


## 營火料理（2026-12-01 收斂入口：從營地的營火進來，背包裡也還看得到）
var _cook_page := false


func show_cooking() -> void:
	m.forest.show_request()


## 「今日委託」頁下半：手上的素材、食材與食譜（2026-12-08 營火料理頁併進來）
func request_sections(v: VBoxContainer) -> void:
	_cook_page = true
	var st = SaveData.store
	# 手上的素材（營地採收、森林探險撿到的）
	var mats := []
	for id in st.data["bag"]:
		var sid := String(id)
		if not sid.begins_with("bait_") and not Cooking.is_fish(sid) and not Cooking.is_dish(sid) and Market.ITEMS.has(sid):
			mats.append(sid)
	v.add_child(PageDeco.banner(tr("素材"), "bag"))
	if mats.is_empty():
		v.add_child(Ui.label(tr("還沒有素材"), 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))  # 去哪拿在「？」裡（2026-12-14）
	else:
		var mrow := HFlowContainer.new()
		mrow.add_theme_constant_override("h_separation", 16)
		mrow.add_theme_constant_override("v_separation", 6)
		for id in mats:
			var cell := HBoxContainer.new()
			cell.add_theme_constant_override("separation", 4)
			cell.add_child(_item_icon(id, 56))
			cell.add_child(Ui.label("%s ×%d" % [tr(Market.name_of(id)), int(st.data["bag"][id])], 20, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
			mrow.add_child(cell)
		v.add_child(mrow)
	var food := []
	for id in st.data["bag"]:
		if Cooking.is_fish(String(id)) or Cooking.is_dish(String(id)):
			food.append(String(id))
	_food_section(v, food)


func _cook(id: String) -> void:
	if not Cooking.cook(SaveData.store, id):
		return
	SaveData.save_data()
	Sfx.play("win")
	if _cook_page:
		m.forest.show_request()
	else:
		show_bag()
	Ui.toast(m, tr("煮好了「%s」！") % tr(Cooking.name_of(id)))


## 名稱＋稀有度（顏色同邊框）＋附註（賣家）
func _name_box(title: String, id: String, note: String) -> Control:
	var r := Market.rarity(id)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	var tl := Ui.label(title, 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	v.add_child(tl)
	var sub := tr(String(Market.RARITY_NAMES[r]))
	if note != "":
		sub += "・" + note
	var sl := Ui.label(sub, 18, ItemIcon.RARITY_COL[r].darkened(0.15) if r > 0 else Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	v.add_child(sl)
	# 英文名稱長（Cherry blossom lantern…）：太長就截斷加「…」，不要把整列撐出畫面（2026-11-25）
	for l: Label in [tl, sl]:
		Ui.fit_clip(l, 14)
	return v


## 物品圖示（背包、市集共用）：邊框顏色＝稀有度（item_icon.gd 的 framed）
func _item_icon(id: String, px: float = 76) -> Control:
	return ItemIcon.framed(id, px, Market.rarity(id))


func _sell(id: String) -> void:
	if Market.sell(SaveData.store, today(), id):
		SaveData.save_data()
		Sfx.play("clear")
		show_market()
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
		show_market()
	else:
		Ui.toast(m, tr("金幣不夠，或今天的交易次數用完了"))
