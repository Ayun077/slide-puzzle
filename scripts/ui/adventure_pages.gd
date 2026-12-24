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
var expedition  # 森林探險頁
var _dlg: Control


func _init(menu) -> void:
	m = menu
	expedition = load("res://scripts/ui/expedition_page.gd").new(menu)


var date_override := ""  # 截圖工具用：假裝是這一天（例如祭典期間）


func today() -> String:
	return date_override if date_override != "" else SaveData.today()


func has_dialog() -> bool:
	return is_instance_valid(_dlg)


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

## 畫面在 expedition_page.gd（2026-12-16 改成山路地圖）
func show_expedition() -> void:
	_close()
	expedition.show()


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
	var wk := endless_week()
	var run_snap: Dictionary = e.get("run", {}) if e.get("run") is Dictionary else {}
	var has_run := not run_snap.is_empty() and String(run_snap.get("week", "")) == wk and not (run_snap.get("blocks", []) as Array).is_empty()
	if has_run:
		var rscore := int(run_snap.get("score", 0))
		var rwave := 1 + floori(int(run_snap.get("rows", 0)) / float(EndlessBoard.WAVE_ROWS))
		var res_btn := Ui.button(tr("繼續上一局（%s 分・第 %d 波）") % [Scoring.comma(rscore), rwave], Vector2(0, 100), Ui.ACCENT)
		res_btn.pressed.connect(func() -> void:
			Session.endless = {"week": wk, "resume": true}
			m.get_tree().change_scene_to_file("res://scenes/game_a.tscn"))
		m._content.add_child(res_btn)
		var new_btn := Ui.button(tr("開新的一局"), Vector2(0, 74))
		new_btn.pressed.connect(func() -> void:
			SaveData.store.data["endless"]["run"] = {}
			SaveData.save_data()
			Session.endless = {"week": wk}
			m.get_tree().change_scene_to_file("res://scenes/game_a.tscn"))
		m._content.add_child(new_btn)
	else:
		var go := Ui.button(tr("開始！"), Vector2(0, 110), Ui.ACCENT)
		go.pressed.connect(func() -> void:
			Session.endless = {"week": wk}
			m.get_tree().change_scene_to_file("res://scenes/game_a.tscn"))
		m._content.add_child(go)
	if Release.ONLINE:
		var lb := Ui.button(tr("本週排行榜"), Vector2(0, 80))
		lb.pressed.connect(func() -> void: m.show_leaderboard(load("res://scripts/core/leaderboard_service.gd").ENDLESS))
		m._content.add_child(lb)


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
	if m.ScenePages.look["festival"] != "" and not Festivals.current(today()).is_empty() and load("res://scripts/ui/pixel_ui.gd").on():
		_close()
		m.ScenePages.new(m).show_festival()
		return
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
		if Cooking.is_fish(String(id)) or Cooking.is_dish(String(id)) or String(id).begins_with("crop_"):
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
