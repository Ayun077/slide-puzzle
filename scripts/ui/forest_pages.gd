extends RefCounted
## 森林生活相關的畫面（2026-11-23）：主頁的主題橫幅與訪客、委託、信箱、季節通行證、音樂盒、
## 釣魚、營火夜晚關卡、小屋分享與參觀、兌換碼。由主選單建立：ForestPages.new(menu)

const PageDeco = preload("res://scripts/ui/page_deco.gd")
const WardrobeScene = preload("res://scripts/ui/wardrobe_scene.gd")  # 同 adventure_pages 的 GoodsScene，不要改回開頁才 load
const AlbumScene = preload("res://scripts/ui/album_scene.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const Release = preload("res://scripts/core/release.gd")
const Products = preload("res://scripts/core/products.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const CampGrowth = preload("res://scripts/core/camp_growth.gd")
const Visitors = preload("res://scripts/core/visitors.gd")
const Cooking = preload("res://scripts/core/cooking.gd")
const Market = preload("res://scripts/core/market.gd")
const Seasons = preload("res://scripts/core/seasons.gd")
const SeasonPass = preload("res://scripts/core/season_pass.gd")
const Night = preload("res://scripts/core/night.gd")
const Redeem = preload("res://scripts/core/redeem.gd")
const Session = preload("res://scripts/core/session.gd")
const Scoring = preload("res://scripts/core/scoring.gd")

var m
var _dlg: Control


func _init(menu) -> void:
	m = menu


func today() -> String:
	return SaveData.today()


func has_dialog() -> bool:
	return is_instance_valid(_dlg)


func _close() -> void:
	if is_instance_valid(_dlg):
		_dlg.queue_free()
	_dlg = null


## 小屋畫面共用的設定（主題、寵物、季節、相框…）
static func setup_view(v: Control, cabin: Array, shop: Dictionary, area: String) -> void:
	v.area = area
	v.owned = cabin
	v.cabin_theme = String(shop.get("theme", ""))
	v.pets = Products.active_pets(shop)  # 在家休息的寵物不出來
	v.sets = shop.get("sets", [])
	v.frame_style = String(shop.get("frame", "frame_wood"))
	v.music_on = bool(SaveData.store.data["settings"].get("music", true))
	v.musicbox_tap = area == "in"  # 自己的屋內：點音樂盒選唱片（朋友的小屋另外關掉）
	v.people = [my_look()]  # 玩家自己
	# 自己的小屋：家具自由擺放的位移（同一個字典，擺放模式直接改它）
	if is_same(cabin, SaveData.store.data["cabin"]):
		var lay: Dictionary = SaveData.store.data["layout"]
		if not lay.get(area) is Dictionary:
			lay[area] = {}
		v.layout = lay[area]
		v.own = true
		v.owned = CabinItems.shown(cabin, SaveData.store.data["stow"], SaveData.store.data["moved"], area)
		for id: String in SaveData.store.data["moved"]:
			if String(SaveData.store.data["moved"][id][0]) == area:
				v.guests[id] = int(SaveData.store.data["moved"][id][1])
		if area == "out":  # 過關長出來的小東西、主題區地標（2026-12-01）
			v.growth = CampGrowth.shown(CampGrowth.list(SaveData.store.data["cleared"]["a"]), CampGrowth.ripe(SaveData.store, SaveData.today()))
			v.landmarks = CampGrowth.landmarks(SaveData.store.data["cleared"]["a"])
			v.carvings = Visitors.blocks(SaveData.store)
	if bool(SaveData.store.data["settings"].get("seasons", true)):
		v.season = Seasons.season_of(SaveData.today())
		v.weather = Seasons.weather_of(SaveData.today())


# ---------- 主頁的主題橫幅：屋外景色（跟著主題與季節）＋今天的訪客站在門口 ----------

## 剛領完謝禮：主頁的訪客等信關掉後揮手走出畫面（2026-11-24 開發者：完成委託後讓動物離開）
var _visitor_leaving := false
var _leave_anim: Callable = Callable()


## h：橫幅高度（2026-12-01 主頁改版放大成營地入口，訪客位置跟著等比放大）
func home_banner(h: float = 200.0, bare: bool = false) -> Control:
	var st = SaveData.store
	var k := h / 200.0
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 22)
	fs.set_content_margin_all(6)
	frame.add_theme_stylebox_override("panel", fs)
	var pxu: bool = load("res://scripts/ui/pixel_ui.gd").on()
	var PxUi = load("res://scripts/ui/pixel_ui.gd")
	if pxu:
		var pfs: StyleBoxTexture = PxUi.box(PxUi.WOOD_DARK, "wood")
		pfs.set_content_margin_all(12)
		frame.add_theme_stylebox_override("panel", pfs)
		frame.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var lift := 0.0
	if bare:  # 滿版場景：不要木框；訪客照寬度放大、照底邊對齊，才不會跑出畫面
		k = 2.2
		lift = h - 200.0 * k
		frame.add_theme_stylebox_override("panel", StyleBoxEmpty.new())
	var box := Control.new()
	box.custom_minimum_size = Vector2(0, h)
	box.clip_contents = true
	frame.add_child(box)
	var view: Control = CabinView.new()
	setup_view(view, st.data["cabin"], Products.shop(st), "out")
	view.set_anchors_preset(Control.PRESET_FULL_RECT)
	view.show_hint = false
	view.walk_from = 0.04
	view.walk_to = 0.62
	view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(view)
	if load("res://scripts/core/unlocks.gd").is_open(st, "cabin"):
		# 2026-12-02 開發者：「只有點擊小木屋會到屋內，外部應該要可以採集植物」
		# → 點小木屋進屋內、點熟的植物直接採收、點池塘／營火／信箱照營地的功能
		# （2026-12-02 開發者：「點擊整個營地都還是會進入小木屋」→ 空地不再打開營地頁（那頁標題是「小木屋」），點了沒反應）
		view.growth_ripe = CampGrowth.ripe(st, today())
		view.camp_tap = true
		view.mouse_filter = Control.MOUSE_FILTER_STOP
		view.camp_tapped.connect(_banner_tap)
	# 訪客（按了打開委託；小木屋還沒解鎖前先不出現）
	if not load("res://scripts/core/unlocks.gd").is_open(st, "cabin"):
		return frame
	# 2026-12-01 開發者同意：「玩家每次打開最想做的只有繼續玩和看看我的營地」→ 整張橫幅就是營地入口（訪客另外點）
	# 點到什麼由營地畫面判斷（見上面 view.camp_tapped → _banner_tap）
	# 2026-12-02 開發者：拿掉「我的營地」標籤，整張橫幅點下去就進屋外營地
	var t := Visitors.today(st, today())
	var vs := Visitors.state(st, today())
	var leaving := _visitor_leaving
	_visitor_leaving = false
	if bool(vs["claimed"]) and not leaving:
		return frame  # 委託完成、謝禮也領了：訪客已經回家，明天會有新的訪客
	# 只有訪客和對話框的範圍點了開委託；其他地方點下去進營地
	# （2026-12-01 開發者：「我的營地無法點擊」— 橫幅放大後這顆按鈕跟著 ×1.9 蓋滿整張橫幅，點哪裡都開委託）
	var vb := Button.new()
	vb.flat = true
	vb.position = Vector2(190, 62) * k + Vector2(0, lift)
	vb.size = Vector2(150, 136) * k
	vb.custom_minimum_size = vb.size
	vb.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	vb.pressed.connect(show_visitor)  # 開「今日委託」
	box.add_child(vb)
	var cv: Control = load("res://scripts/ui/critter_view.gd").new()
	cv.kind = String(t["visitor"])
	# 動物要比人物小（2026-11-23 開發者：動物比人大很怪）：人物約 80px 高，訪客約 40px
	# 2026-11-23 動物統一放大 1.5 倍：64 → 96，腳底位置不變
	var cs := 70.0 if cv.kind == Visitors.BEAR else 96.0  # 木匠縮小一點，才不會擋住整個營地
	cv.position = Vector2(268 - cs * 0.5, 192 - cs) * k + Vector2(0, lift) - vb.position
	cv.size = Vector2(cs, cs) * k
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vb.add_child(cv)
	# 2026-12-02 開發者：「有委託！」的文字框太顯眼→ 文字框換成頭上的像素泡泡（問號＝有委託、禮物＝謝禮準備好了），跟營地採收泡泡同一種
	# 「小松鼠定格在那很怪」→ 訪客會左右走幾步、停下來東張西望
	cv.bubble = "ask" if not bool(vs["done"]) else ("gift" if not bool(vs["claimed"]) else "heart")
	cv.bubble_dot = not leaving and ((bool(vs["done"]) and not bool(vs["claimed"])) or Visitors.can_deliver(st, today()))
	cv.wander = 22.0 * k if cv.kind != Visitors.BEAR else 0.0  # 木匠坐著
	if leaving:
		cv.bubble = "heart"
		cv.wander = 0.0
		vb.disabled = true
		_leave_anim = func() -> void:
			if not is_instance_valid(cv):
				return
			var tw := cv.create_tween()
			if cv.kind == Visitors.BEAR:  # 木匠是坐姿，不滑出去，慢慢淡出
				tw.tween_property(cv, "modulate:a", 0.0, 0.9).set_delay(0.8)
				tw.tween_callback(vb.queue_free)
				return
			cv.walk = true
			tw.tween_interval(0.5)
			tw.tween_property(cv, "bubble_a", 0.0, 0.5)
			tw.parallel().tween_property(cv, "position:x", 900.0, 2.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
			tw.tween_callback(vb.queue_free)
	return frame


## 主頁橫幅點到東西：小木屋 → 屋內；熟的植物 → 採收（留在主頁）；池塘／營火／信箱 → 照營地；空地 → 不動
func _banner_tap(what: String) -> void:
	m._mark_guide_seen("cabin")
	if what == "house":
		m.show_cabin("in")
	elif what.begins_with("harvest:"):
		m._harvest([int(what.substr(8))], true)
	elif what in ["pond", "campfire", "mailbox"]:
		m._on_camp_tap(what)
		m.camp_from_home = true  # 用完回主頁（開頁面時 show_cabin 不會被叫到，所以放在後面設）


## 主頁上方中間（原本放標誌的地方）：今天的季節天氣＋信箱＋營火之夜
## （2026-11-24 開發者：橫幅右邊太擠，從橫幅裡移出來）
func home_actions() -> Control:
	var st = SaveData.store
	var pxu: bool = load("res://scripts/ui/pixel_ui.gd").on()
	var PxUi = load("res://scripts/ui/pixel_ui.gd")
	var right := VBoxContainer.new()
	right.alignment = BoxContainer.ALIGNMENT_CENTER
	right.add_theme_constant_override("separation", 6)
	var btns := HBoxContainer.new()
	btns.alignment = BoxContainer.ALIGNMENT_CENTER
	btns.add_theme_constant_override("separation", 10)
	if bool(st.data["settings"].get("seasons", true)):
		var sw := Ui.label("%s・%s" % [tr(Seasons.NAMES[Seasons.season_of(today())]), tr(Seasons.WEATHER_NAMES[Seasons.weather_of(today())])], 24 if pxu else 20, Ui.DIM)
		right.add_child(sw)
	right.add_child(btns)
	# 2026-12-01 開發者同意「收斂入口」：信箱、營火之夜搬進營地（屋外營地的按鈕、點信箱），主頁上方只留季節與音樂盒
	# 2026-12-01 開發者：「玩家很容易不知道唱片可以換音樂」→ 有唱片後主頁直接有音樂盒按鈕（有新唱片時變紅）
	var RecordsLib = load("res://scripts/core/records.gd")
	if not RecordsLib.owned(st).is_empty():
		var has_new: bool = not (Products.shop(st).get("records_new", []) as Array).is_empty()
		# 小圖示鈕（文字鈕三顆並排會把主頁撐寬、整頁偏右，2026-12-01）
		var mb := Ui.button("", Vector2(56, 52), Ui.DANGER if has_new else Ui.PANEL)
		if pxu:
			PxUi.key(mb, Ui.DANGER if has_new else PxUi.PAPER)
		mb.tooltip_text = tr("音樂盒")
		var note: Control = load("res://scripts/ui/item_icon.gd").make("sound", 40)
		note.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var nc := CenterContainer.new()
		nc.set_anchors_preset(Control.PRESET_FULL_RECT)
		nc.mouse_filter = Control.MOUSE_FILTER_IGNORE
		nc.add_child(note)
		mb.add_child(nc)
		mb.pressed.connect(show_music)
		btns.add_child(mb)
	return right


## 營火之夜的按鈕文字：現在不是晚上或還沒解鎖回傳 ""（營地裡的按鈕用，2026-12-01 從主頁搬過去）
func night_label() -> String:
	var st = SaveData.store
	var hour := Time.get_datetime_dict_from_system()["hour"] as int
	if not Night.is_night(hour) or load("res://scripts/core/unlocks.gd").cleared_count(st) < load("res://scripts/core/unlocks.gd").NIGHT_REQ:
		return ""
	return Ui.short("營火之夜 ✓") if Night.done(st, Night.night_key(today(), hour)) else Ui.short("營火之夜")


## 主頁上方的小按鈕：英文、西班牙文字比較長，字太長就縮小字級、還是放不下就截斷，不要把整頁撐寬（2026-11-25 跑版）
func _fit_button(b: Button) -> void:
	Ui.fit_button(b)


# ---------- 訪客委託 ----------

## 2026-11-25 開發者：「訪客委託改成要東西」：魚、探險素材、營火料理
func task_text(t: Dictionary) -> String:
	var arg := String(t["arg"])
	var n := int(t["need"])
	match String(t["task"]):
		"fish":
			return tr("想要一條%s（到小池塘釣）") % tr(Market.name_of(arg))
		"any_fish":
			return tr("想要 %d 條魚，哪種都好（到小池塘釣）") % n
		"mat":
			return tr("想要%s ×%d（森林探險過關拿得到）") % [tr(Market.name_of(arg)), n]
		"dish":
			return tr("想吃一份「%s」（在營地的營火煮）") % tr(Cooking.name_of(arg))
		"crop":
			return tr("想要%s ×%d（菜圃種得到）") % [tr(Market.name_of(arg)), n]
	return ""


## 委託要的東西：圖示＋名稱 ×數量（一行）
func _want_row(t: Dictionary) -> Control:
	var arg := String(t["arg"])
	var n := int(t["need"])
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 8)
	var icon_id := "crucian" if String(t["task"]) == "any_fish" else arg
	h.add_child(PageDeco._icon(icon_id, 44.0))
	var txt := tr("%d 條魚") % n if String(t["task"]) == "any_fish" else "%s ×%d" % [tr(Cooking.name_of(arg) if String(t["task"]) == "dish" else Market.name_of(arg)), n]
	var l := Ui.label(txt, 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	Ui.fit_clip(l, 16)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(l)
	return h


## 圖示標籤一排：[[圖示, 字], ...]
func _tag_row(tags: Array) -> Control:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 18)
	for tg in tags:
		var c := HBoxContainer.new()
		c.add_theme_constant_override("separation", 4)
		c.add_child(PageDeco._icon(String(tg[0]), 30.0))
		c.add_child(Ui.label(String(tg[1]), 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
		h.add_child(c)
	return h


## 今日委託右上角「？」：東西去哪拿
func _request_rules() -> void:
	m.rule_sheet(tr("今日委託"), [
		["stamp", tr("每天一位訪客，想要一樣東西")],
		[PageDeco._icon("crucian", 40.0), tr("魚：到小池塘釣")],
		["leaf", tr("素材：營地採收、森林探險")],
		[PageDeco._icon("crop_carrot", 40.0), tr("作物：菜圃種的")],
		["fire", tr("料理：食材夠了就能煮")],
		["coin", tr("魚和料理不能賣")],
	])


## 委託要的東西手上有幾個
func _task_have(t: Dictionary) -> int:
	var arg := String(t["arg"])
	return Cooking.fish_count(SaveData.store) if arg == "any_fish" else Cooking.count(SaveData.store, arg)


## 主頁點訪客：直接開「今日委託」（2026-12-08 開發者：料理＋訪客＋背包合成一頁，不再先跳一張對話框）
func show_visitor() -> void:
	m.camp_from_home = true
	show_request()


## 委託還差什麼（空字串 = 東西夠了）
func request_gap(t: Dictionary) -> String:
	var st = SaveData.store
	var arg := String(t["arg"])
	var lack := int(t["need"]) - _task_have(t)
	if lack <= 0:
		return ""
	match String(t["task"]):
		"fish", "any_fish":
			return tr("還差 %d 條，到小池塘釣") % lack
		"crop":
			return tr("還差 %d 個，菜圃種得到") % lack
		"mat":
			return tr("還差 %d 個，營地採收或森林探險會撿到") % lack
		"dish":
			if not Cooking.can_use(st):
				return tr("小木屋外面擺了營火，才能煮料理")
			var miss := Cooking.missing(st, arg)
			if miss == "fish":
				return tr("煮這道還差魚，到小池塘釣")
			if miss.begins_with("crop_"):
				return tr("煮這道還差「%s」，菜圃種得到") % tr(Market.name_of(miss))
			if miss != "":
				return tr("煮這道還差「%s」，營地採收或森林探險會撿到") % tr(Market.name_of(miss))
	return ""


## 今日委託（2026-12-08）：訪客要什麼、還差什麼、食材與食譜、收到的信，全部在這一頁
func show_request() -> void:
	m.help_once.call_deferred("mailbox")
	m.help_once.call_deferred("cooking")  # 上一張還開著時這張不會跳，下次進來才看到
	_close()
	var st = SaveData.store
	var t := Visitors.today(st, today())
	var vs := Visitors.state(st, today())
	st.data["visitors"]["unread"] = 0
	SaveData.save_data()
	if load("res://scripts/ui/pixel_ui.gd").on():
		m.adventure._goods().show_request()
		return
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("今日委託"), m.back_from_camp)
	m.add_ask(_request_rules)
	var v: VBoxContainer = m.adventure._scroll_list()
	var card := VBoxContainer.new()
	card.add_theme_constant_override("separation", 8)
	var top := HBoxContainer.new()
	top.add_theme_constant_override("separation", 12)
	var cv: Control = load("res://scripts/ui/critter_view.gd").new()
	cv.kind = String(t["visitor"])
	cv.custom_minimum_size = Vector2(150, 140)
	top.add_child(cv)
	var tv := VBoxContainer.new()
	tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tv.alignment = BoxContainer.ALIGNMENT_CENTER
	tv.add_theme_constant_override("separation", 2)
	tv.add_child(Ui.label(tr(String(t["name"])), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	# 2026-12-14 開發者：文字太多 → 要什麼用「圖示＋名稱 ×數量」，去哪拿收進「？」；謝禮改圖示標籤
	tv.add_child(_want_row(t))
	var tags: Array = [["coin", str(Visitors.reward_gold(t))], ["stamp", tr("信")]]
	if load("res://scripts/core/unlocks.gd").is_open(st, "pass"):
		tags.append(["star", "+%d" % SeasonPass.XP_VISITOR])
	tv.add_child(_tag_row(tags))
	top.add_child(tv)
	card.add_child(top)
	var note := ""
	var act_text := ""
	var act_cb := Callable()
	if bool(vs["claimed"]):
		note = tr("今天的委託完成了，明天會有新的訪客")
	elif bool(vs["done"]):
		act_text = tr("收下謝禮")
		act_cb = _claim_visitor
	elif Visitors.can_deliver(st, today()):
		act_text = tr("交給牠")
		act_cb = _deliver_visitor
	else:
		note = tr("你有 %d / %d") % [mini(_task_have(t), int(t["need"])), int(t["need"])]
		var gap := request_gap(t)
		if String(t["task"]) == "dish" and gap == "" and int(t["need"]) - _task_have(t) == 1:
			act_text = tr("煮好交給牠")  # 材料夠：一顆按鈕煮完直接交
			act_cb = _cook_and_deliver
		else:
			if not Cooking.can_use(st) and String(t["task"]) == "dish":
				note += "　" + gap  # 沒有營火煮不了：這句擋路，要留著
			if st.owns("pond") and (String(t["task"]) in ["fish", "any_fish"] or (String(t["task"]) == "dish" and Cooking.can_use(st) and Cooking.missing(st, String(t["arg"])) == "fish")):
				act_text = tr("去釣魚")
				act_cb = start_fishing
			elif String(t["task"]) == "crop":
				act_text = tr("去菜圃")
				act_cb = m.show_cabin.bind("garden")
	if note != "":
		var nl := Ui.label(note, 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		card.add_child(nl)
	if act_text != "":
		var ab := Ui.button(act_text, Vector2(0, 76), Ui.ACCENT)
		ab.pressed.connect(act_cb)
		card.add_child(ab)
	v.add_child(PageDeco.paper(card))
	m.adventure.request_sections(v)
	_letter_rows(v)


func _cook_and_deliver() -> void:
	var t := Visitors.today(SaveData.store, today())
	if not Cooking.cook(SaveData.store, String(t["arg"])):
		return
	SaveData.save_data()
	if Visitors.can_deliver(SaveData.store, today()):
		_deliver_visitor()
	else:
		show_request()


func _deliver_visitor() -> void:
	if not Visitors.deliver(SaveData.store, today()):
		return
	_claim_visitor()


func _claim_visitor() -> void:
	var r := Visitors.claim(SaveData.store, today())
	SaveData.save_data()
	_close()
	if r.is_empty():
		return
	Sfx.play("win")
	_visitor_leaving = true
	m.show_main()
	# 信關掉之後，主頁的訪客走出畫面（有廣告時先問要不要看廣告讓委託金幣 ×2）
	_show_letter(r["letter"], bool(r["block"]), true, func() -> void:
		if AdManager.can_offer_rewarded() and Visitors.can_ad_double(SaveData.store, today()):
			_visitor_ad_dialog(int(r["gold"]))
		if _leave_anim.is_valid():
			_leave_anim.call()
		_leave_anim = Callable())


## 領完委託：看廣告再拿一次委託金幣（每天一次，2026-11-26）
func _visitor_ad_dialog(gold: int) -> void:
	_close()
	_dlg = Ui.overlay(m, tr("委託金幣 ×2"), tr("看一段廣告，再拿 %d 金幣？") % gold, Ui.ACCENT,
		[["▶ " + tr("看廣告"), _watch_visitor_ad], [tr("不用了"), _close]])  # 兩個選項同樣式（CrazyGames 規定）


func _watch_visitor_ad() -> void:
	_close()
	if AdManager.is_busy():
		return
	AdManager.show_rewarded("visitor", func() -> void:
		var g: int = Visitors.ad_double(SaveData.store, today())
		if g > 0:
			SaveData.save_data()
			Ui.toast(m, tr("再得 %d 金幣！") % g))


func _show_letter(letter: Dictionary, new_block: bool, fresh: bool, on_close: Callable = Callable()) -> void:
	var extra: Control = load("res://scripts/ui/critter_view.gd").new()
	extra.kind = String(letter["v"])
	extra.custom_minimum_size = Vector2(300, 150)
	if extra.kind == Visitors.BEAR:  # 木匠旁邊放這次刻的小方塊
		extra.custom_minimum_size.x = 160
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 20)
		row.add_child(extra)
		var cb: Control = load("res://scripts/ui/carved_block.gd").new()
		cb.k = int(letter["k"])
		cb.custom_minimum_size = Vector2(126, 150)
		row.add_child(cb)
		extra = row
	var fact := ""
	if letter.has("f"):
		fact = "\n\n" + tr("附記：") + tr(Visitors.fact_text(int(letter["f"])))
	var body := tr(Visitors.letter_text(letter)) + fact + "\n\n" + tr("—— %s　%s") % [tr(Visitors.visitor_name(String(letter["v"]))), String(letter["date"])]
	if new_block:
		body += "\n" + tr("木匠的小方塊 %d／6") % Visitors.blocks(SaveData.store) + "　" + tr("擺到營地了")
	if fresh:
		body += "\n" + tr("+%d 金幣") % int(letter.get("g", Visitors.REWARD_GOLD))
	_close()
	var close_cb := func() -> void:
		_close()
		if on_close.is_valid():
			on_close.call()
	load("res://scripts/ui/sign_board.gd").use("note")
	_dlg = Ui.overlay(m, tr("收到一封信"), body, Ui.TEXT, [[tr("收進信箱"), close_cb, Ui.ACCENT]], extra)


## 信箱併進「今日委託」（2026-12-08）
func show_mailbox() -> void:
	show_request()


## 收到的信（新的在上面）
func _letter_rows(v: VBoxContainer, head := true) -> void:
	var st = SaveData.store
	var letters: Array = st.data["visitors"]["letters"]
	if head:
		v.add_child(PageDeco.banner(tr("收到的信"), "stamp"))
	if letters.is_empty():
		var el := Ui.label(tr("還沒有信。完成訪客的委託就會收到信！"), 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		el.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(el)
		return
	for i in range(letters.size() - 1, -1, -1):
		var l: Dictionary = letters[i]
		var b := Ui.button("", Vector2(0, 110), Color("#fff6e6"))
		b.pressed.connect(_show_letter.bind(l, false, false))
		var h := HBoxContainer.new()
		h.set_anchors_preset(Control.PRESET_FULL_RECT)
		h.offset_left = 12
		h.offset_right = -12
		h.add_theme_constant_override("separation", 12)
		h.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var cv: Control = load("res://scripts/ui/critter_view.gd").new()
		cv.kind = String(l["v"])
		cv.custom_minimum_size = Vector2(90, 100)
		cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		h.add_child(cv)
		var tv := VBoxContainer.new()
		tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tv.alignment = BoxContainer.ALIGNMENT_CENTER
		tv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var n := Ui.label("%s　%s" % [tr(Visitors.visitor_name(String(l["v"]))), String(l["date"])], 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		n.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tv.add_child(n)
		var pv := Ui.label(tr(Visitors.letter_text(l)), 18, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		pv.clip_text = true
		pv.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tv.add_child(pv)
		h.add_child(tv)
		b.add_child(h)
		v.add_child(b)


# ---------- 營火之夜 ----------

func start_night() -> void:
	var hour := Time.get_datetime_dict_from_system()["hour"] as int
	if not Night.is_night(hour):
		Ui.toast(m, tr("營火之夜只在晚上 6 點到早上 6 點開放"))
		return
	var key := Night.night_key(today(), hour)
	var lv := Night.pick_level(key, SaveData.store.data["cleared"]["a"])
	if lv == 0:
		Ui.toast(m, tr("先過一關主線關卡，營火之夜才會開放"))
		return
	if m.help_gate("night", start_night):  # 第一次先看說明（2026-11-30）
		return
	Session.night = {"key": key, "level": lv}
	m.get_tree().change_scene_to_file("res://scenes/game_a.tscn")


# ---------- 季節通行證 ----------

func _reward_label(r: Dictionary) -> String:
	var parts := []
	var names := {"gold": "金幣", "hint": "提示", "undo": "撤銷", "slot": "托盤 +1"}
	for k in r:
		if k == "frame":
			parts.append(tr("限定相框「%s」") % tr(String(Products.find(String(r[k])).get("name", ""))))
		elif k == "furniture":  # 通行證限定傳說家具（加成寫在領取的提示和小木屋家具卡片上，卡片放不下）
			parts.append(tr("傳說家具「%s」") % tr(String(CabinItems.find(String(r[k])).get("name", ""))))
		else:
			parts.append("%s ×%s" % [tr(names.get(k, k)), Scoring.comma(int(r[k]))])
	return tr("、").join(parts)


## 通行證右上角「？」：經驗從哪裡來
func _pass_rules() -> void:
	m.rule_sheet(tr("經驗怎麼拿"), [
		["star", tr("每顆新星星"), "+%d" % SeasonPass.XP_STAR],
		["calendar_s", tr("每日挑戰"), "+%d" % SeasonPass.XP_DAILY],
		["stamp", tr("今日委託"), "+%d" % SeasonPass.XP_VISITOR],
		["tower", tr("探險每層"), "+%d" % SeasonPass.XP_TOWER],
		["fire", tr("營火之夜"), "+%d" % SeasonPass.XP_NIGHT],
		["lantern", tr("祭典關卡"), "+%d" % SeasonPass.XP_FESTIVAL],
	], tr("每 %d 經驗升一級。\n每個月換一期。") % SeasonPass.XP_PER_TIER)


func show_pass() -> void:
	m.help_once.call_deferred("pass")  # 第一次打開跳說明卡（2026-11-30）
	_close()
	var st = SaveData.store
	var d := today()
	var p := SeasonPass.ensure(st, d)
	SaveData.save_data()
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("季節通行證"), m.show_main)
	m.add_ask(_pass_rules)
	var lvl := SeasonPass.level(st)
	var xp := int(p["xp"])
	var season_nm := tr(Seasons.NAMES[Seasons.season_of(d)])
	if PageDeco.PixelUi.on():
		_pass_pixel(p, lvl, xp, season_nm)
		return
	m._content.add_child(Ui.label(tr("%s通行證・一個月一期　到 %s（還剩 %d 天）") % [season_nm, SeasonPass.period_end(d), SeasonPass.days_left(d)], 24, Ui.DIM))
	m._content.add_child(Ui.label(tr("等級 %d / %d　經驗 %d") % [lvl, SeasonPass.TIERS, xp], 30, Ui.TEXT))
	var bar := ProgressBar.new()
	bar.custom_minimum_size = Vector2(0, 26)
	bar.max_value = SeasonPass.XP_PER_TIER
	bar.value = SeasonPass.XP_PER_TIER if lvl >= SeasonPass.TIERS else xp % SeasonPass.XP_PER_TIER
	bar.show_percentage = false
	m._content.add_child(bar)
	if not bool(p["premium"]) and Release.IAP:
		var buy := Ui.button(tr("開通付費線　%s") % Iap.price_label("pass"), Vector2(0, 76), Ui.ACCENT)
		buy.add_theme_font_size_override("font_size", 22)
		Ui.fit_button(buy)
		buy.pressed.connect(_buy_pass)
		m._content.add_child(buy)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 10)
	scroll.add_child(v)
	var head := HBoxContainer.new()
	for spec in [[tr("等級"), 90], [tr("免費"), 0]] + ([[tr("付費"), 0]] if Release.IAP else []):
		var l := Ui.label(spec[0], 22, Ui.DIM)
		l.custom_minimum_size = Vector2(spec[1], 0)
		if spec[1] == 0:
			l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		head.add_child(l)
	v.add_child(head)
	for k in SeasonPass.TIERS:
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		var nl := Ui.label(str(k + 1), 30, Ui.ACCENT if k < lvl else Ui.DIM)
		nl.custom_minimum_size = Vector2(90, 0)
		row.add_child(nl)
		for track in _pass_tracks():
			row.add_child(_pass_cell(track, k, lvl, p))
		v.add_child(row)


## 像素介面的通行證（2026-11-25 改版）：季節招牌、等級徽章＋分格經驗條、一條往下的獎勵路線
## （左邊是等級節點和連線，右邊免費／付費兩張獎勵卡；能領的亮橘色、領過的蓋章、付費沒開通的上鎖）
func _pass_pixel(p: Dictionary, lvl: int, xp: int, season_nm: String) -> void:
	var d := today()
	m._content.add_child(PageDeco.banner(tr("%s通行證") % season_nm, "star", tr("還剩 %d 天") % SeasonPass.days_left(d)))
	var top := HBoxContainer.new()
	top.add_theme_constant_override("separation", 14)
	var badge := Control.new()
	badge.custom_minimum_size = Vector2(96, 96)
	badge.draw.connect(func():
		var c := badge.size * 0.5
		badge.draw_circle(c, 46, PageDeco.PixelUi.INK)
		badge.draw_circle(c, 42, Color("#f5c84c"))
		badge.draw_circle(c, 34, Color("#ffe08a"))
		var fs := 40
		badge.draw_string(Ui.font(), Vector2(0, c.y + fs * 0.36), str(lvl), HORIZONTAL_ALIGNMENT_CENTER, badge.size.x, fs, PageDeco.PixelUi.INK))
	top.add_child(badge)
	var tv := VBoxContainer.new()
	tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tv.alignment = BoxContainer.ALIGNMENT_CENTER
	tv.add_theme_constant_override("separation", 8)
	top.add_child(tv)
	var maxed := lvl >= SeasonPass.TIERS
	var into := SeasonPass.XP_PER_TIER if maxed else xp % SeasonPass.XP_PER_TIER
	var bar := Control.new()
	bar.custom_minimum_size = Vector2(0, 30)
	bar.draw.connect(func():
		var n := 10
		var gap := 4.0
		var w := (bar.size.x - gap * (n - 1)) / n
		var fill := float(into) / float(SeasonPass.XP_PER_TIER) * n
		for k in n:
			var r := Rect2(k * (w + gap), 0, w, bar.size.y)
			bar.draw_rect(r, PageDeco.PixelUi.INK)
			var inner := r.grow(-3)
			bar.draw_rect(inner, Color("#efe2c8"))
			var f := clampf(fill - k, 0.0, 1.0)
			if f > 0.0:
				bar.draw_rect(Rect2(inner.position, Vector2(inner.size.x * f, inner.size.y)), Color("#7cc26a"))
				bar.draw_rect(Rect2(inner.position, Vector2(inner.size.x * f, 4)), Color("#a6e08f")))
	tv.add_child(bar)
	tv.add_child(Ui.label(tr("已滿級！") if maxed else tr("再 %d 經驗升到 %d 級") % [SeasonPass.XP_PER_TIER - into, lvl + 1], 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
	m._content.add_child(PageDeco.paper(top))
	if not bool(p["premium"]) and Release.IAP:
		var buy := Ui.button(tr("開通付費線　%s") % Iap.price_label("pass"), Vector2(0, 76), Ui.ACCENT)
		buy.add_theme_font_size_override("font_size", 22)
		Ui.fit_button(buy)  # 英文、西文的價格說明比較長，不要把整頁撐寬
		buy.pressed.connect(_buy_pass)
		m._content.add_child(buy)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 0)
	scroll.add_child(v)
	var head := HBoxContainer.new()
	head.add_theme_constant_override("separation", 8)
	var sp := Control.new()
	sp.custom_minimum_size = Vector2(84, 0)
	head.add_child(sp)
	for t in [[tr("免費"), Ui.GOOD]] + ([[tr("付費"), Color("#8f6ad6")]] if Release.IAP else []):
		var hl := Ui.label(String(t[0]), 22, t[1])
		hl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		head.add_child(hl)
	v.add_child(head)
	var first_claim := -1
	for k in SeasonPass.TIERS:
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		var reached := k < lvl
		var node := Control.new()
		node.custom_minimum_size = Vector2(84, PASS_ROW_H)
		var last := k == SeasonPass.TIERS - 1
		node.draw.connect(func():
			var cx := node.size.x * 0.5
			var line := Color("#7cc26a") if reached else Color("#d8c8a8")
			if k > 0:
				node.draw_rect(Rect2(cx - 4, 0, 8, node.size.y * 0.5), line)
			if not last:
				node.draw_rect(Rect2(cx - 4, node.size.y * 0.5, 8, node.size.y * 0.5), Color("#7cc26a") if k + 1 < lvl else Color("#d8c8a8"))
			var c := Vector2(cx, node.size.y * 0.5)
			node.draw_rect(Rect2(c - Vector2(24, 24), Vector2(48, 48)), PageDeco.PixelUi.INK)
			node.draw_rect(Rect2(c - Vector2(20, 20), Vector2(40, 40)), Color("#7cc26a") if reached else Color("#fff4dc"))
			var fs := 24
			node.draw_string(Ui.font(), Vector2(c.x - 20, c.y + fs * 0.36), str(k + 1), HORIZONTAL_ALIGNMENT_CENTER, 40, fs, Color.WHITE if reached else PageDeco.PixelUi.INK))
		row.add_child(node)
		for track in _pass_tracks():
			row.add_child(_pass_card(track, k, p))
			if first_claim < 0 and SeasonPass.can_claim(SaveData.store, d, track, k):
				first_claim = k
		v.add_child(row)
	# 打開時捲到第一個能領的獎勵（沒有就捲到目前等級）
	var target := first_claim if first_claim >= 0 else maxi(0, lvl - 1)
	(func() -> void:  # 等排版完成才捲得動（2026-12-15 修：以前掛在 ready 上，頁面早就 ready 過，從來沒捲）
		await m.get_tree().process_frame
		if is_instance_valid(scroll):
			scroll.scroll_vertical = maxi(0, target - 1) * PASS_ROW_H).call_deferred()


## 通行證顯示哪幾條獎勵線（精簡版沒有付費線）
func _pass_tracks() -> Array:
	return ["free", "paid"] if Release.IAP else ["free"]


const PASS_ROW_H := 92  # 通行證每一列的高度


## 一張獎勵卡（像素介面的通行證）：圖示＋數量，右邊是狀態（鎖頭／紅點可領／✓）。
## 2026-12-15 開發者：「通行證跑版」→ 不再用會換行的長句，幾種道具就排幾個圖示，永遠只有一行
func _pass_card(track: String, k: int, p: Dictionary) -> Control:
	var r := SeasonPass.reward(track, k, today())
	var got: bool = k in p[track]
	var can := SeasonPass.can_claim(SaveData.store, today(), track, k)
	var locked := track == "paid" and not bool(p["premium"])
	var face := Color("#f6d38a") if can else (Color("#e6f2d2") if got else (Color("#ece4f5") if track == "paid" else PageDeco.PixelUi.PAPER))
	var b := Ui.button("", Vector2(0, PASS_ROW_H - 8), face)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	b.clip_contents = true
	b.disabled = not can
	b.pressed.connect(_claim_pass.bind(track, k))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 12
	h.offset_right = -10
	h.offset_bottom = -6
	b.add_child(h)
	var fade := Color(1, 1, 1, 0.5) if (locked or got) else Color.WHITE
	var many := r.size() > 1
	for key in r:
		var ic: Control
		var text := ""
		match String(key):
			"frame":
				ic = PageDeco._icon("star", 40)
				text = tr(String(Products.find(String(r[key])).get("name", "")))
			"furniture":
				ic = load("res://scripts/ui/item_icon.gd").make(String(r[key]), 56)
				text = tr(String(CabinItems.find(String(r[key])).get("name", "")))
			"gold":
				ic = PageDeco._icon("coin", 40)
				text = Scoring.comma(int(r[key]))
			_:
				ic = PageDeco._icon({"hint": "bulb", "undo": "undo", "slot": "slot"}[String(key)], 32 if many else 40)
				text = "×%d" % int(r[key])
		ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		ic.modulate = fade
		h.add_child(ic)
		var tl := Ui.label(text, 18, PageDeco.PixelUi.INK, HORIZONTAL_ALIGNMENT_LEFT)
		tl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tl.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		if not many:  # 名字太長（外文）：結尾用…，不撐寬卡片
			tl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			tl.clip_text = true
			tl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		h.add_child(tl)
	if many:
		var gap := Control.new()
		gap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		gap.mouse_filter = Control.MOUSE_FILTER_IGNORE
		h.add_child(gap)
	if can:  # 可以領：亮底＋紅點，不寫字，任何語言都放得下
		var dot := Control.new()
		dot.custom_minimum_size = Vector2(20, 20)
		dot.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
		dot.draw.connect(func() -> void:
			Ui._notched(dot, Rect2(0, 0, 20, 20), PageDeco.PixelUi.INK)
			Ui._notched(dot, Rect2(3, 3, 14, 14), Ui.DANGER))
		h.add_child(dot)
	elif got:
		var sl := Ui.label("✓", 18, Ui.GOOD)
		sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		sl.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		h.add_child(sl)
	elif locked:
		var lk: Control = PageDeco._icon("lock", 32)
		lk.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		h.add_child(lk)
	return b


func _pass_cell(track: String, k: int, lvl: int, p: Dictionary) -> Control:
	var r := SeasonPass.reward(track, k, today())
	var got: bool = k in p[track]
	var can := SeasonPass.can_claim(SaveData.store, today(), track, k)
	var locked := track == "paid" and not bool(p["premium"])
	var col := Ui.GOOD if got else (Ui.ACCENT if can else (Color("#efe4f7") if track == "paid" else Ui.PANEL))
	var text := _reward_label(r)
	if got:
		text = "✓ " + text
	var b := Ui.button(text, Vector2(0, 80), col)
	if locked and not got:
		b.icon = load("res://scripts/ui/pixel_ui.gd").icon_scaled("lock", 24)  # 鎖頭圖示（原本的鎖頭表情符號在網頁版顯示不出來）
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.add_theme_font_size_override("font_size", 18)
	b.clip_text = true
	b.disabled = not can
	b.pressed.connect(_claim_pass.bind(track, k))
	return b


func _claim_pass(track: String, k: int) -> void:
	var r := SeasonPass.claim(SaveData.store, today(), track, k)
	if r.is_empty():
		return
	SaveData.save_data()
	Sfx.play("clear")
	show_pass()
	if r.has("furniture"):
		var fid := String(r["furniture"])
		Ui.toast(m, tr("「%s」擺進小木屋了！%s") % [tr(String(CabinItems.find(fid).get("name", ""))), tr(load("res://scripts/core/cabin_perks.gd").desc_of(fid))], 2.4)
	else:
		Ui.toast(m, tr("領到了：%s") % _reward_label(r))


func _buy_pass() -> void:
	_close()
	load("res://scripts/ui/sign_board.gd").use("tag")
	_dlg = Ui.overlay(m, tr("確認購買"), Iap.confirm_text(tr("季節通行證"), "pass"), Ui.TEXT,
		[[tr("購買"), _do_buy_pass, Ui.ACCENT], [tr("取消"), _close]])


func _do_buy_pass() -> void:
	_close()
	Iap.purchase("pass", _after_pass)


func _after_pass(ok: bool) -> void:
	if ok:
		Sfx.play("win")
		show_pass()
		Ui.toast(m, tr("付費線開通了！"))
	else:
		Ui.toast(m, tr("購買沒有完成"))


# ---------- 音樂盒 ----------

## 2026-11-24：改成選唱片（scripts/ui/record_box.gd）；小木屋裡直接點音樂盒也會開
func show_music() -> void:
	m.help_once.call_deferred("music")  # 第一次打開跳說明卡（2026-11-30）
	_close()
	load("res://scripts/ui/record_box.gd").new(m).open()


# ---------- 釣魚 ----------

## 在哪裡釣：營地的池塘、船屋、湖邊（各有自己的魚）
var _spot := "pond"


func start_fishing(spot: String = "pond") -> void:
	_spot = spot
	if m.help_gate("fishing", start_fishing.bind(spot)):  # 第一次釣魚先看說明，按「知道了」才開始（2026-11-30）
		return
	var Fishing = load("res://scripts/core/fishing.gd")
	var has_bait := false
	for b in Fishing.BAITS:
		has_bait = has_bait or Fishing.bait_count(SaveData.store, b) > 0
	if has_bait or (Fishing.left(SaveData.store, today()) > 0 and not Fishing.lures(SaveData.store, spot).is_empty()):
		_bait_dialog()
		return
	if Fishing.left(SaveData.store, today()) <= 0:
		if AdManager.can_offer_rewarded() and Fishing.can_ad_bonus(SaveData.store, today()):
			_fish_ad_dialog()
			return
		Ui.toast(m, tr("今天的 %d 次釣魚用完了，明天再來（森林探險有機會撿到魚餌）") % Fishing.PER_DAY, 2.5)
		return
	_cast_with("")


## 釣魚次數用完：看廣告多釣 3 竿（每天一次，2026-11-26）
func _fish_ad_dialog() -> void:
	var AR = load("res://scripts/core/ad_rules.gd")
	_close()
	_dlg = Ui.overlay(m, tr("今天的釣魚次數用完了"), tr("看一段廣告，今天多釣 %d 次？（每天一次）") % int(AR.FISH_BONUS), Ui.ACCENT,
		[["▶ " + tr("看廣告"), _watch_fish_ad], [tr("明天再來"), _close]])  # 兩個選項同樣式（CrazyGames 規定）


func _watch_fish_ad() -> void:
	_close()
	if AdManager.is_busy():
		return
	AdManager.show_rewarded("fish", func() -> void:
		if load("res://scripts/core/ad_rules.gd").use_bonus(SaveData.store, today(), "fish"):
			SaveData.save_data()
			Ui.toast(m, tr("多了 %d 次釣魚機會！") % int(load("res://scripts/core/ad_rules.gd").FISH_BONUS))
			start_fishing(_spot))


## 有魚餌時先選：用免費次數，或用哪一種魚餌（越稀有越容易釣到好東西）
func _bait_dialog() -> void:
	var Fishing = load("res://scripts/core/fishing.gd")
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	var left: int = Fishing.left(SaveData.store, today())
	var fb := Ui.button(tr("不用魚餌（今天剩 %d 次）") % left, Vector2(480, 70), Ui.PANEL)
	fb.disabled = left <= 0
	fb.pressed.connect(_cast_with.bind(""))
	v.add_child(fb)
	if AdManager.can_offer_rewarded() and Fishing.can_ad_bonus(SaveData.store, today()):
		var ab := Ui.button("▶ " + tr("看廣告，多釣 %d 次") % int(load("res://scripts/core/ad_rules.gd").FISH_BONUS), Vector2(480, 70), Color("#cfe8f5"))
		ab.pressed.connect(_watch_fish_ad)
		v.add_child(ab)
	for b in Fishing.BAITS:
		var n: int = Fishing.bait_count(SaveData.store, b)
		if n <= 0:
			continue
		var col: Color = {"bait_common": Color("#e8d4b0"), "bait_rare": Color("#bcd9f0"), "bait_gold": Color("#f5c84c")}[b]
		var bb := Ui.button(tr("%s ×%d") % [tr(String(Fishing.BAITS[b]["name"])), n], Vector2(480, 70), col)
		bb.pressed.connect(_cast_with.bind(String(b)))
		v.add_child(bb)
	var body := tr("越稀有的魚餌，越容易釣到大魚和稀有家具") if v.get_child_count() > 1 else ""
	var lures: Array = Fishing.lures(SaveData.store, _spot) if left > 0 else []
	if not lures.is_empty():
		v.add_child(Ui.label(tr("用作物引來一種魚"), 20, Ui.DIM))
		var g := GridContainer.new()
		g.columns = 2
		g.add_theme_constant_override("h_separation", 10)
		g.add_theme_constant_override("v_separation", 8)
		for id in lures:
			g.add_child(_lure_button(String(id), Fishing.lure_fish(id, _spot), Fishing.bait_count(SaveData.store, id)))
		v.add_child(g)
	_close()
	_dlg = Ui.overlay(m, tr("要用魚餌嗎？"), body, Ui.ACCENT, [[tr("取消"), _close]], v)


## 一格：作物 ×幾個 → 引來的魚
func _lure_button(id: String, fish: Dictionary, n: int) -> Button:
	const PageDeco = preload("res://scripts/ui/page_deco.gd")
	var b := Ui.button("", Vector2(235, 62), Ui.PANEL)
	var h := HBoxContainer.new()
	h.set_anchors_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 10
	h.offset_right = -10
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 4)
	h.add_child(PageDeco._icon(id, 44.0))
	h.add_child(Ui.label("×%d →" % n, 18, Ui.DIM))
	h.add_child(PageDeco._icon(String(fish["id"]), 44.0))
	var l := Ui.label(tr(String(fish["name"])), 18, Ui.TEXT)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	Ui.fit_clip(l, 11)
	h.add_child(l)
	for c in h.get_children():
		c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(h)
	b.pressed.connect(_cast_with.bind(id))
	return b


func _cast_with(bait: String) -> void:
	_close()
	var g: Control = load("res://scripts/ui/fishing_game.gd").new()
	g.bait = bait
	g.spot = _spot
	g.date = today()
	g.finished.connect(func():
		m.back_from_camp("")
		_bottle_note())
	m.add_child(g)


## 瓶中信裡的紙條：釣到後讀一次（以前就釣到的，下次釣完魚補看，2026-12-19）
func _bottle_note() -> void:
	const Carpenter = preload("res://scripts/core/carpenter.gd")
	if not Carpenter.bottle_due(SaveData.store):
		return
	SaveData.store.data["seen_intro"].append(Carpenter.BOTTLE_KEY)
	SaveData.save_data()
	_close()
	var sprites = load("res://scripts/ui/pixel_sprites.gd")
	var pic := Control.new()
	pic.custom_minimum_size = Vector2(sprites.size_of("bottle") + Vector2i(2, 2)) * 10.0
	pic.draw.connect(func() -> void: sprites.draw(pic, "bottle", Vector2(10, 10), 10.0, false, {}, Color("#3a2414")))
	load("res://scripts/ui/sign_board.gd").use("note")
	_dlg = Ui.overlay(m, tr("瓶中信"), tr(Carpenter.BOTTLE) + "\n\n—— " + tr(Carpenter.NAME), Ui.TEXT, [[tr("知道了"), _close, Ui.ACCENT]], pic)


# ---------- 兌換碼 ----------

var _redeem_edit: LineEdit


var _redeem_hint: Label


## 兌換碼一列：輸入框＋「兌換」；下面一行小字說明現在的狀態（點到了沒、輸入了幾個字）
## 2026-11-25 開發者：「兌換碼輸入時不知道有沒有點擊到」——點到時框變橘色、游標會閃、下面寫「輸入中」
func redeem_row() -> Control:
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 6)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	box.add_child(h)
	_redeem_edit = LineEdit.new()
	_redeem_edit.placeholder_text = tr("輸入兌換碼")
	_redeem_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_redeem_edit.custom_minimum_size = Vector2(0, 72)
	_redeem_edit.add_theme_font_size_override("font_size", 26)
	_redeem_edit.caret_blink = true
	_redeem_edit.clear_button_enabled = true
	_redeem_edit.text_submitted.connect(func(_t: String) -> void: _do_redeem())
	h.add_child(_redeem_edit)
	var b := Ui.button(tr("兌換"), Vector2(130, 72), Ui.ACCENT)  # 130 是最小寬度，字長會自己變寬
	b.pressed.connect(_do_redeem)
	h.add_child(b)
	_redeem_hint = Ui.label("", 18, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)  # 正在輸入時才出現
	_redeem_hint.visible = false
	box.add_child(_redeem_hint)
	var refresh := func() -> void:
		if not is_instance_valid(_redeem_hint) or not is_instance_valid(_redeem_edit):
			return
		var n := _redeem_edit.text.strip_edges().length()
		if _redeem_edit.has_focus():
			_redeem_hint.text = tr("輸入中…（%d 個字）按「兌換」送出") % n if n > 0 else tr("輸入中…請打上兌換碼")
			_redeem_hint.add_theme_color_override("font_color", Ui.ACCENT)
		else:
			_redeem_hint.text = tr("已輸入 %d 個字，按「兌換」送出") % n if n > 0 else ""
			_redeem_hint.add_theme_color_override("font_color", Ui.DIM)
		_redeem_hint.visible = _redeem_hint.text != ""
	_redeem_edit.focus_entered.connect(func() -> void:
		Sfx.play("button")
		refresh.call())
	_redeem_edit.focus_exited.connect(refresh)
	_redeem_edit.text_changed.connect(func(_t: String) -> void: refresh.call())
	return box


func _do_redeem() -> void:
	if _redeem_edit.text.strip_edges() == "":
		Ui.toast(m, tr("請先在框裡輸入兌換碼"))
		_redeem_edit.grab_focus()
		return
	var r := Redeem.redeem(SaveData.store, _redeem_edit.text, today())
	if not bool(r["ok"]):
		var why := {"invalid": tr("兌換碼不正確"), "used": tr("這個兌換碼已經用過了"), "expired": tr("這個兌換碼已經過期了")}
		Ui.toast(m, why.get(String(r["reason"]), tr("兌換碼不正確")))
		return
	SaveData.save_data()
	Sfx.play("win")
	var rw: Dictionary = r["reward"]
	var parts := []
	var where := []  # 2026-12-08 開發者：兌換後要說東西放在哪（新玩家兌換完找不到）
	var Unl = load("res://scripts/core/unlocks.gd")
	var inames := {"hint": "提示", "undo": "撤銷", "slot": "托盤 +1"}
	for k in rw:
		match k:
			"gold":
				parts.append(tr("%d 金幣") % int(rw[k]))
			"items":
				for ik in rw[k]:
					parts.append("%s ×%d" % [tr(String(inames.get(ik, ik))), int(rw[k][ik])])
				where.append(tr("道具在關卡裡下方的按鈕使用"))
			"furniture":  # 2026-11-25：家具名稱在 CabinItems（以前會變成空白）
				parts.append(tr(String(CabinItems.find(String(rw[k])).get("name", ""))))
				where.append(tr("家具已經擺在營地") + _open_note(Unl, "cabin"))
			"costume":
				parts.append(tr(String(Products.find(String(rw[k])).get("name", ""))))
				where.append(tr("到營地的「人物」換上") + _open_note(Unl, "character"))
			"pet":
				parts.append(tr(String(Products.find(String(rw[k])).get("name", ""))))
				where.append(tr("寵物會出現在營地") + _open_note(Unl, "cabin"))
			"theme":
				parts.append(tr(String(Products.find(String(rw[k])).get("name", ""))))
				where.append(tr("主題在營地頁下方切換") + _open_note(Unl, "cabin"))
			"frame":
				parts.append(tr(String(Products.find(String(rw[k])).get("name", ""))))
				where.append(tr("相框在商店的「造型」分頁換上") + _open_note(Unl, "store"))
			_:
				parts.append(tr(String(Products.find(String(rw[k])).get("name", ""))))
	_redeem_edit.text = ""
	_redeem_edit.release_focus()
	_redeem_edit.text_changed.emit("")  # 程式清空不會發訊號，下面那行「已輸入幾個字」要自己更新（2026-12-08）
	if where.is_empty():
		Ui.toast(m, tr("兌換成功：%s") % tr("、").join(parts), 2.5)
	else:  # 有東西要去別的地方找：用對話框（自己按「好」才關），不用一閃就消失的小字
		_close()
		_dlg = Ui.overlay(m, tr("兌換成功"), tr("、").join(parts) + "

" + "
".join(where), Ui.GOOD, [[tr("好"), _close, Ui.ACCENT]])


## 兌換提示用：那個功能還沒開就補一句「過第 N 關開放」
func _open_note(Unl, feat: String) -> String:
	if Unl.is_open(SaveData.store, feat):
		return ""
	return tr("（過第 %d 關開放）") % int(Unl.need(feat))


# ---------- 人物（2026-11-23）：上方預覽，下方分頁挑時裝；點一下就試穿，已擁有的直接換上，沒有的可以在這裡買 ----------

var _cv: Control          # 人物預覽
var _ward                 # 更衣間（wardrobe_scene.gd，像素風一律用）
var _ctab := "outfit"     # 目前的分頁
var _try := {}            # 試穿中（還沒買）的時裝：slot → id
var _cgrid: GridContainer
var _cbar: VBoxContainer  # 試穿中的購買列
var _ctabs: HBoxContainer
var _cbody: HBoxContainer  # 男生／女生切換


func show_character() -> void:
	m.help_once.call_deferred("character")  # 第一次打開跳說明卡（2026-11-30）
	_close()
	_try = {}
	if load("res://scripts/ui/pixel_ui.gd").on():
		_ward = WardrobeScene.new(m)
		_ward.show_room()
		return
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("人物"), m.show_cabin.bind(""))  # 2026-12-01：人物從營地進來，返回營地
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 22)
	fs.set_content_margin_all(6)
	frame.add_theme_stylebox_override("panel", fs)
	_cv = CabinView.new()
	_cv.custom_minimum_size = Vector2(0, 360)
	_cv.clip_contents = true
	setup_view(_cv, SaveData.store.data["cabin"], Products.shop(SaveData.store), "out")
	_cv.show_hint = false
	_cv.walk_from = 0.4
	_cv.walk_to = 0.6
	_cv.pets = []
	_cv.person_scale = 2.2
	frame.add_child(_cv)
	m._content.add_child(frame)
	_cbar = VBoxContainer.new()
	_cbar.add_theme_constant_override("separation", 6)
	m._content.add_child(_cbar)
	_cbody = HBoxContainer.new()
	_cbody.add_theme_constant_override("separation", 8)
	m._content.add_child(_cbody)
	_ctabs = HBoxContainer.new()
	_ctabs.add_theme_constant_override("separation", 8)
	m._content.add_child(_ctabs)
	_cgrid = GridContainer.new()
	_cgrid.columns = Ui.grid_cols(5)  # 2026-12-08：長語言 4 欄
	_cgrid.add_theme_constant_override("h_separation", 8)
	_cgrid.add_theme_constant_override("v_separation", 8)
	m._content.add_child(_cgrid)
	_char_refresh()


## 預覽的外觀：身上穿的＋試穿中的
func _char_look() -> Dictionary:
	var look := my_look()
	for sl in _try:
		Products.apply_costume(look, String(_try[sl]))
	return look


## 這一欄現在看起來是哪一件（試穿中優先；"" = 原本的樣子）
func _char_shown(sl: String) -> String:
	return String(_try.get(sl, Products.wear(SaveData.store)[sl]))


func _char_refresh() -> void:
	if _ward:
		if _ward.alive():
			_ward.show_room()
		return
	if not is_instance_valid(_cv):
		return
	_cv.people = [_char_look()]
	_cv.pets = Products.active_pets(Products.shop(SaveData.store)) if _ctab == "pets" else []
	_cv.queue_redraw()
	# 男生／女生
	for ch in _cbody.get_children():
		ch.queue_free()
	var cur_body := String(SaveData.store.data["avatar"].get("body", ""))
	for bd in [["", tr("男生")], ["girl", tr("女生")]]:
		var key: String = bd[0]
		var bb := Ui.button(bd[1], Vector2(0, 52), Ui.ACCENT if key == cur_body else Ui.PANEL)
		bb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		bb.add_theme_font_size_override("font_size", 22)
		bb.pressed.connect(_set_body.bind(key))
		_cbody.add_child(bb)
	# 分頁
	for ch in _ctabs.get_children():
		ch.queue_free()
	var tabs := [["outfit", tr("服裝")], ["head", tr("頭飾")], ["face", tr("臉飾")], ["pets", tr("寵物")]]
	if Products.owns(SaveData.store, "cos_lightstick") or Products.owns(SaveData.store, "cos_redscarf"):
		tabs.insert(3, ["hand", tr("配件")])  # 配件都是兌換碼限定：拿到之後才出現（2026-11-25）
	for tab in tabs:
		var key: String = tab[0]
		var tb := Ui.button(tab[1], Vector2(0, 60), Ui.ACCENT if key == _ctab else Ui.PANEL)
		tb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tb.add_theme_font_size_override("font_size", 24)
		tb.pressed.connect(func(): _ctab = key; _char_refresh())
		_ctabs.add_child(tb)
	# 時裝格子（寵物分頁：已擁有的寵物，點一下帶出門／在家休息）
	for ch in _cgrid.get_children():
		ch.queue_free()
	if _ctab == "pets":
		for ch in _cbar.get_children():
			ch.queue_free()
		var owned_pets: Array = Products.shop(SaveData.store).get("pets", [])
		var ph := Ui.label(tr("點一下切換：帶出門的寵物會在小屋和主頁走動") if not owned_pets.is_empty() else tr("還沒有寵物，商店和兌換碼可以拿到"), 20, Ui.DIM)
		ph.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_cbar.add_child(ph)
		for id in owned_pets:
			_cgrid.add_child(_pet_card(String(id)))
		return
	var shown := _char_shown(_ctab)
	_cgrid.add_child(_cos_card("", shown == ""))
	for p in Products.COSTUMES:
		var id := String(p["id"])
		if String(p["slot"]) != _ctab:
			continue
		if bool(p.get("code", false)) and not Products.owns(SaveData.store, id):
			continue  # 兌換碼限定：兌換之前不出現
		_cgrid.add_child(_cos_card(id, shown == id))
	# 試穿中的購買列
	for ch in _cbar.get_children():
		ch.queue_free()
	if _try.is_empty():
		var hint := Ui.label(tr("點一下就能試穿；已擁有的直接換上"), 20, Ui.DIM)
		_cbar.add_child(hint)
		return
	for sl in Products.WEAR_SLOTS:
		if not _try.has(sl):
			continue
		var id := String(_try[sl])
		var p := Products.find(id)
		var price := int(p["price_gold"])
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		var nl := Ui.label(tr("試穿：%s") % tr(String(p["name"])), 22, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		nl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(nl)
		var bb := Ui.price_button(price, Vector2(200, 56))
		bb.add_theme_font_size_override("font_size", 20)
		bb.pressed.connect(_buy_costume.bind(id))
		row.add_child(bb)
		_cbar.add_child(row)
	var off := Ui.button(tr("取消試穿"), Vector2(0, 50))
	off.add_theme_font_size_override("font_size", 20)
	off.pressed.connect(func(): _try = {}; _char_refresh())
	_cbar.add_child(off)


## 一格時裝：小預覽＋名稱＋價格／已擁有（id 為 "" 是「原本的樣子」）
func _cos_card(id: String, selected: bool) -> Control:
	var owned := id == "" or Products.owns(SaveData.store, id)
	var b := Button.new()
	b.custom_minimum_size = Vector2(Ui.grid_cell_w(124, 5), 178)
	b.focus_mode = Control.FOCUS_NONE
	var st := Ui.card_style(Color("#fde7c8") if selected else (Ui.PANEL if owned else Color("#efe6d6")), 16)
	if selected:
		st.border_color = Ui.ACCENT
		st.set_border_width_all(4)
	for k in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(k, st)
	var v := VBoxContainer.new()
	v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_theme_constant_override("separation", 0)
	b.add_child(v)
	var pv := Control.new()
	pv.custom_minimum_size = Vector2(0, 112)
	pv.clip_contents = true
	pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var slot := _ctab
	pv.draw.connect(func():
		var look: Dictionary = SaveData.store.data.get("avatar", {}).duplicate()
		if id != "":
			Products.apply_costume(look, id)
		# 頭飾、臉飾放大看頭；服裝看全身
		var sz := 19.0
		var foot := Vector2(pv.size.x * 0.5, pv.size.y * 0.97)
		if slot == "hand":
			# 2026-12-08 開發者：應援棒、紅色圍巾的縮圖跟「原本的樣子」看不出差別（原本放大看臉，配件在胸前被切掉）
			# → 配件看上半身：脖子到胸口放在格子中間
			sz = 38.0
			foot.x = pv.size.x * 0.5 - sz * 0.35  # 應援棒拿在畫面右邊那隻手，人往左挪一點
			foot.y = pv.size.y * 0.58 + sz * 2.1
		elif slot != "outfit":  # 頭中心在人物腳底上方 3.05 個 s
			sz = 26.0 if slot == "head" else 32.0
			foot.y = pv.size.y * (0.66 if slot == "head" else 0.52) + sz * 3.05
		load("res://scripts/ui/critters.gd").person(pv, foot, sz, 0.0, 1.0, false, false, look))
	v.add_child(pv)
	var nm := tr("原本的樣子") if id == "" else tr(String(Products.find(id)["name"]))
	var nl := Ui.label(nm, 17, Ui.TEXT)
	Ui.fit_clip(nl, 12)
	nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(nl)
	var sub := ""
	var col := Ui.GOOD
	if id != "" and not owned:
		sub = "%s %s" % [Scoring.comma(int(Products.find(id)["price_gold"])), tr("金幣")]
		col = Ui.DIM
	elif selected and not _try.has(slot):
		sub = tr("穿著中")
	var sl := Ui.label(sub, 16, col)
	Ui.fit_clip(sl, 12)  # 2026-11-30：西文「2,600 monedas」超出格子
	sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if id != "" and not owned:  # 2026-12-08：價格改金幣圖示＋數字（各語言一樣寬）
		sl.text = " "
		var pt: Control = Ui.price_tag(int(Products.find(id)["price_gold"]), 18, Ui.DIM)
		sl.add_child(pt)
	v.add_child(sl)
	b.pressed.connect(_pick_costume.bind(id))
	return b


func _set_body(key: String) -> void:
	var av: Dictionary = SaveData.store.data["avatar"]
	if key == "":
		av.erase("body")
	else:
		av["body"] = key
	SaveData.save_data()
	_char_refresh()


## 一格寵物：小圖＋名稱＋帶出門／在家休息
func _pet_card(id: String) -> Control:
	var on := Products.pet_on(SaveData.store, id)
	var b := Button.new()
	b.custom_minimum_size = Vector2(Ui.grid_cell_w(124, 5), 178)
	b.focus_mode = Control.FOCUS_NONE
	var st := Ui.card_style(Color("#fde7c8") if on else Color("#e9e2d6"), 16)  # 選中跟時裝格子一樣是橘框
	if on:
		st.border_color = Ui.ACCENT
		st.set_border_width_all(4)
	for k in ["normal", "hover", "pressed", "focus"]:
		b.add_theme_stylebox_override(k, st)
	var v := VBoxContainer.new()
	v.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_theme_constant_override("separation", 0)
	b.add_child(v)
	var pv := Control.new()
	pv.custom_minimum_size = Vector2(0, 112)
	pv.clip_contents = true
	pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pv.modulate = Color(1, 1, 1, 1.0 if on else 0.45)
	pv.draw.connect(func():
		var Cr = load("res://scripts/ui/critters.gd")
		var kind: String = CabinView.PET_KIND.get(id, "")
		var c := Vector2(pv.size.x * 0.5, pv.size.y * 0.85)
		CabinView.PixelPets.crown = id.begins_with("pet_boss_")
		if kind in CabinView.EXTRA_KINDS:
			Cr.draw_extra(pv, kind, c, 30.0, 0.0, 1.0, false)
		elif kind != "":
			Cr.draw(pv, kind, c, 30.0, 0.0, 1.0, false)
		CabinView.PixelPets.crown = false)
	v.add_child(pv)
	var nl := Ui.label(tr(String(Products.find(id).get("name", id))), 17, Ui.TEXT)
	Ui.fit_clip(nl, 12)
	nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(nl)
	var sl := Ui.label(tr("帶出門") if on else tr("在家休息"), 16, Ui.GOOD if on else Ui.DIM)
	sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(sl)
	b.pressed.connect(func():
		Products.toggle_pet(SaveData.store, id)
		SaveData.save_data()
		_char_refresh())
	return b


func _pick_costume(id: String) -> void:
	var slot := _ctab
	if id == "" or Products.owns(SaveData.store, id):
		_try.erase(slot)
		Products.equip(SaveData.store, id if id != "" else "cos_none:" + slot)
		SaveData.save_data()
	else:
		_try[slot] = id
	_char_refresh()


func _buy_costume(id: String) -> void:
	var p := Products.find(id)
	var price := int(p["price_gold"])
	if SaveData.store.gold() < price:
		Ui.toast(m, tr("金幣不夠，還差 %s") % Scoring.comma(price - SaveData.store.gold()))
		return
	_close()
	load("res://scripts/ui/sign_board.gd").use("tag")
	_dlg = Ui.overlay(m, tr("用金幣購買"), tr("花 %s 金幣買「%s」？") % [Scoring.comma(price), tr(p["name"])], Ui.TEXT,
		[[tr("購買"), func():
			_close()
			if Products.buy_with_gold(SaveData.store, id):
				Products.equip(SaveData.store, id)
				_try.erase(String(p["slot"]))
				SaveData.save_data()
				Ui.toast(m, tr("買好了，已經換上「%s」") % tr(String(p["name"])))
			_char_refresh(), Ui.ACCENT], [tr("取消"), _close]])


## 玩家的外觀：人物設定＋換上的時裝
static func my_look() -> Dictionary:
	var look: Dictionary = SaveData.store.data.get("avatar", {}).duplicate()
	return Products.apply_wear(SaveData.store, look)


# ---------- 相簿（2026-11-23） ----------

func take_photo(view: Control) -> void:
	if not is_instance_valid(view):
		return
	var Photos = load("res://scripts/core/photos.gd")
	Sfx.play("star", 0.8)
	# 快門閃一下
	var flash := ColorRect.new()
	flash.color = Color(1, 1, 1, 0.9)
	flash.set_anchors_preset(Control.PRESET_FULL_RECT)
	flash.mouse_filter = Control.MOUSE_FILTER_IGNORE
	await m.get_tree().process_frame
	await RenderingServer.frame_post_draw
	if not is_instance_valid(view):
		return
	var img: Image = m.get_viewport().get_texture().get_image()
	var r := view.get_global_rect()
	var vis: Vector2 = m.get_viewport().get_visible_rect().size
	var scale := Vector2(img.get_width(), img.get_height()) / vis
	var rect := Rect2i(Vector2i(r.position * scale), Vector2i(r.size * scale)).intersection(Rect2i(Vector2i.ZERO, img.get_size()))
	var shot: Image = img.get_region(rect)
	var stamp := Time.get_datetime_string_from_system().replace(":", "").replace("-", "").replace("T", "_")
	Photos.save(shot, stamp)
	m.add_child(flash)
	var tw := flash.create_tween()
	tw.tween_property(flash, "color:a", 0.0, 0.35)
	tw.tween_callback(flash.queue_free)
	Ui.toast(m, tr("拍好了！照片收進相簿"), 1.5)


func show_album() -> void:
	m.help_once.call_deferred("album")  # 第一次打開跳說明卡（2026-11-30）
	_close()
	if load("res://scripts/ui/pixel_ui.gd").on():
		AlbumScene.new(m).show_book()
		return
	var Photos = load("res://scripts/core/photos.gd")
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("相簿"), m.show_cabin)
	var list: Array = Photos.list()
	if list.is_empty():
		var l := Ui.label(tr("還沒有照片。在營地或小木屋按「拍照」，人物、寵物都會入鏡！"), 22, Ui.DIM)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(l)
		return
	m._content.add_child(Ui.label(tr("%d 張照片（最多留 %d 張）") % [list.size(), Photos.MAX_KEEP], 22, Ui.DIM))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var grid := GridContainer.new()
	grid.columns = 2
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	scroll.add_child(grid)
	for path in list:
		var tex := ImageTexture.create_from_image(Image.load_from_file(String(path)))
		var b := TextureButton.new()
		b.texture_normal = tex
		b.ignore_texture_size = true
		b.stretch_mode = TextureButton.STRETCH_KEEP_ASPECT_CENTERED
		b.custom_minimum_size = Vector2(310, 190)
		b.pressed.connect(_show_photo.bind(String(path)))
		grid.add_child(b)


func _show_photo(path: String) -> void:
	var tr_ := TextureRect.new()
	tr_.texture = ImageTexture.create_from_image(Image.load_from_file(path))
	tr_.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr_.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr_.custom_minimum_size = Vector2(560, 360)
	_close()
	_dlg = Ui.overlay(m, tr("照片"), path.get_file().get_basename(), Ui.TEXT,
		[[tr("分享") if OS.has_feature("web") else tr("存到裝置"), _export_photo.bind(path), Ui.ACCENT], [tr("刪除"), _delete_photo.bind(path), Ui.DANGER], [tr("關閉"), _close]], tr_)


func _export_photo(path: String) -> void:
	var Photos = load("res://scripts/core/photos.gd")
	if OS.has_feature("web"):
		var Rel = load("res://scripts/core/release.gd")
		var how: String = Photos.share_web(path, tr("我在「方塊露營」布置的小木屋！"), Rel.share_url())
		if how == "download":
			Ui.toast(m, tr("照片已下載") if Rel.PORTAL else tr("照片已下載，遊戲連結也複製好了"), 2.5)
		elif how == "":
			Ui.toast(m, tr("這個瀏覽器不能分享照片"), 2.2)
		return
	var dest: String = Photos.export(path)
	if dest == "":
		Ui.toast(m, tr("手機版的分享功能之後推出，照片先存在遊戲裡"), 2.2)
	else:
		Ui.toast(m, tr("已存到 %s") % dest, 2.5)


func _delete_photo(path: String) -> void:
	load("res://scripts/core/photos.gd").remove(path)
	_close()
	show_album()
