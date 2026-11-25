extends RefCounted
## 森林生活相關的畫面（2026-11-23）：主頁的主題橫幅與訪客、委託、信箱、季節通行證、音樂盒、
## 釣魚、營火夜晚關卡、小屋分享與參觀、兌換碼。由主選單建立：ForestPages.new(menu)

const PageDeco = preload("res://scripts/ui/page_deco.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const Products = preload("res://scripts/core/products.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const Visitors = preload("res://scripts/core/visitors.gd")
const Cooking = preload("res://scripts/core/cooking.gd")
const Market = preload("res://scripts/core/market.gd")
const Seasons = preload("res://scripts/core/seasons.gd")
const SeasonPass = preload("res://scripts/core/season_pass.gd")
const Night = preload("res://scripts/core/night.gd")
const CabinCode = preload("res://scripts/core/cabin_code.gd")
const Redeem = preload("res://scripts/core/redeem.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const Session = preload("res://scripts/core/session.gd")
const Scoring = preload("res://scripts/core/scoring.gd")

var m
var _dlg: Control


func _init(menu) -> void:
	m = menu


func today() -> String:
	return SaveData.today()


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
	if bool(SaveData.store.data["settings"].get("seasons", true)):
		v.season = Seasons.season_of(SaveData.today())
		v.weather = Seasons.weather_of(SaveData.today())


# ---------- 主頁的主題橫幅：屋外景色（跟著主題與季節）＋今天的訪客站在門口 ----------

## 剛領完謝禮：主頁的訪客等信關掉後揮手走出畫面（2026-11-24 開發者：完成委託後讓動物離開）
var _visitor_leaving := false
var _leave_anim: Callable = Callable()


func home_banner() -> Control:
	var st = SaveData.store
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
	var box := Control.new()
	box.custom_minimum_size = Vector2(0, 200)
	box.clip_contents = true
	frame.add_child(box)
	var view: Control = CabinView.new()
	setup_view(view, st.data["cabin"], Products.shop(st), "out")
	view.set_anchors_preset(Control.PRESET_FULL_RECT)
	view.show_hint = false
	# 主頁門口：自己＋拜訪過的朋友（最近 5 位）在門前走動
	var fr: Array = st.data.get("friends", [])
	for i in range(maxi(0, fr.size() - 5), fr.size()):
		view.people.append(fr[i].get("look", {}))
	view.walk_from = 0.04
	view.walk_to = 0.62
	view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(view)
	# 訪客（按了打開委託）
	var t := Visitors.today(st, today())
	var vs := Visitors.state(st, today())
	var leaving := _visitor_leaving
	_visitor_leaving = false
	if bool(vs["claimed"]) and not leaving:
		return frame  # 委託完成、謝禮也領了：訪客已經回家，明天會有新的訪客
	var vb := Button.new()
	vb.flat = true
	vb.position = Vector2(0, 0)
	vb.size = Vector2(380, 200)
	vb.custom_minimum_size = Vector2(380, 200)
	vb.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	vb.pressed.connect(show_visitor)
	box.add_child(vb)
	var cv: Control = load("res://scripts/ui/critter_view.gd").new()
	cv.kind = String(t["visitor"])
	# 動物要比人物小（2026-11-23 開發者：動物比人大很怪）：人物約 80px 高，訪客約 40px
	# 2026-11-23 動物統一放大 1.5 倍：64 → 96，腳底位置不變
	cv.position = Vector2(220, 96)
	cv.size = Vector2(96, 96)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vb.add_child(cv)
	var bubble_text := tr("有委託！") if not bool(vs["done"]) else (tr("謝禮準備好了！") if not bool(vs["claimed"]) else tr("謝謝你！"))
	var bubble := Ui.label(bubble_text, 22, Ui.TEXT)
	var bsb := StyleBoxFlat.new()
	bsb.bg_color = Color("#fffaf0")
	bsb.set_corner_radius_all(16)
	bsb.border_color = Ui.ACCENT if bool(vs["done"]) and not bool(vs["claimed"]) else Ui.LINE
	bsb.set_border_width_all(3)
	bsb.content_margin_left = 12
	bsb.content_margin_right = 12
	bubble.add_theme_stylebox_override("normal", bsb)
	if pxu:
		var pb: StyleBoxTexture = PxUi.box(Color("#fff0c8") if bool(vs["done"]) and not bool(vs["claimed"]) else Color("#fffaf0"), "plain")
		pb.content_margin_left = 14
		pb.content_margin_right = 14
		pb.content_margin_top = 4
		pb.content_margin_bottom = 6
		bubble.add_theme_stylebox_override("normal", pb)
		bubble.add_theme_color_override("font_color", PxUi.INK)
		bubble.add_theme_font_size_override("font_size", 24)
	bubble.position = Vector2(200, 70)
	bubble.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vb.add_child(bubble)
	if leaving:
		bubble.text = tr("謝謝你！再見～")
		vb.disabled = true
		_leave_anim = func() -> void:
			if not is_instance_valid(cv):
				return
			cv.walk = true
			var tw := cv.create_tween()
			tw.tween_interval(0.5)
			tw.tween_property(bubble, "modulate:a", 0.0, 0.5)
			tw.parallel().tween_property(cv, "position:x", 900.0, 2.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
			tw.tween_callback(vb.queue_free)
	return frame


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
	var unread := int(st.data["visitors"]["unread"])
	var mail := Ui.button(tr("信箱") + (" (%d)" % unread if unread > 0 else ""), Vector2(150, 52), Ui.DANGER if unread > 0 else Ui.PANEL)
	mail.add_theme_font_size_override("font_size", 20)
	if pxu:
		PxUi.key(mail, Ui.DANGER if unread > 0 else PxUi.PAPER)
		mail.add_theme_font_size_override("font_size", 24)
	mail.pressed.connect(show_mailbox)
	_fit_button(mail)
	btns.add_child(mail)
	var hour := Time.get_datetime_dict_from_system()["hour"] as int
	if Night.is_night(hour) and not st.data["cleared"]["a"].is_empty():
		var key := Night.night_key(today(), hour)
		var nb := Ui.button(tr("營火之夜 ✓") if Night.done(st, key) else tr("營火之夜"), Vector2(150, 52), Color("#3b2f52"))
		nb.add_theme_font_size_override("font_size", 20)
		if pxu:
			PxUi.key(nb, Color("#3b2f52"), "plain")
			nb.add_theme_font_size_override("font_size", 24)
		nb.pressed.connect(start_night)
		_fit_button(nb)
		btns.add_child(nb)
	return right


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
			return tr("想吃一份「%s」（在背包用營火煮）") % tr(Cooking.name_of(arg))
	return ""


## 委託要的東西手上有幾個
func _task_have(t: Dictionary) -> int:
	var arg := String(t["arg"])
	return Cooking.fish_count(SaveData.store) if arg == "any_fish" else Cooking.count(SaveData.store, arg)


func show_visitor() -> void:
	var st = SaveData.store
	var t := Visitors.today(st, today())
	var vs := Visitors.state(st, today())
	var extra := VBoxContainer.new()
	extra.add_theme_constant_override("separation", 8)
	var cv: Control = load("res://scripts/ui/critter_view.gd").new()
	cv.kind = String(t["visitor"])
	cv.custom_minimum_size = Vector2(300, 170)
	extra.add_child(cv)
	var body := tr("「你知道嗎？」") + tr(Visitors.fact_text(int(t["fact"]))) + "\n\n" + tr("「可以幫我一個忙嗎？」") + "\n" + task_text(t)
	if not bool(vs["done"]):
		body += "\n" + tr("你有 %d / %d") % [mini(_task_have(t), int(t["need"])), int(t["need"])]
	body += "\n" + tr("謝禮：%d 金幣＋一封信＋通行證經驗 %d") % [Visitors.reward_gold(t), SeasonPass.XP_VISITOR]
	var btns := []
	if bool(vs["done"]) and not bool(vs["claimed"]):
		btns.append([tr("收下謝禮"), _claim_visitor, Ui.ACCENT])
	elif bool(vs["claimed"]):
		body += "\n" + tr("今天的委託完成了，明天會有新的訪客")
	elif Visitors.can_deliver(st, today()):
		btns.append([tr("交給牠"), _deliver_visitor, Ui.ACCENT])
	else:
		btns.append([tr("背包"), func(): _close(); m.adventure.show_bag()])
	btns.append([tr("信箱"), func(): _close(); show_mailbox()])
	btns.append([tr("關閉"), _close])
	_close()
	_dlg = Ui.overlay(m, tr(String(t["name"])), body, Ui.ACCENT, btns, extra)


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
	# 信關掉之後，主頁的訪客走出畫面
	_show_letter(r["letter"], true, func() -> void:
		if _leave_anim.is_valid():
			_leave_anim.call()
		_leave_anim = Callable())


func _show_letter(letter: Dictionary, fresh: bool, on_close: Callable = Callable()) -> void:
	var extra: Control = load("res://scripts/ui/critter_view.gd").new()
	extra.kind = String(letter["v"])
	extra.custom_minimum_size = Vector2(300, 150)
	var fact := ""
	if letter.has("f"):
		fact = "\n\n" + tr("附記：") + tr(Visitors.fact_text(int(letter["f"])))
	var body := tr(Visitors.letter_text(letter)) + fact + "\n\n" + tr("—— %s　%s") % [tr(Visitors.visitor_name(String(letter["v"]))), String(letter["date"])]
	if fresh:
		body += "\n" + tr("+%d 金幣") % int(letter.get("g", Visitors.REWARD_GOLD))
	_close()
	var close_cb := func() -> void:
		_close()
		if on_close.is_valid():
			on_close.call()
	_dlg = Ui.overlay(m, tr("收到一封信"), body, Ui.TEXT, [[tr("收進信箱"), close_cb, Ui.ACCENT]], extra)


func show_mailbox() -> void:
	_close()
	var st = SaveData.store
	st.data["visitors"]["unread"] = 0
	SaveData.save_data()
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("信箱"), m.show_main)
	var gb := HBoxContainer.new()
	gb.add_theme_constant_override("separation", 10)
	var gb_b := Ui.button(tr("留言板（%d）") % st.data["guestbook"].size(), Vector2(0, 64), Color("#fde7cf"))
	gb_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	gb_b.add_theme_font_size_override("font_size", 22)
	gb_b.pressed.connect(show_guestbook)
	gb.add_child(gb_b)
	m._content.add_child(gb)
	var letters: Array = st.data["visitors"]["letters"]
	var hint := tr("訪客的信都收在這裡。") + ("" if st.owns("mailbox") else tr("在小木屋屋外買「紅色信箱」，信件會插在信箱上。"))
	var hl := Ui.label(hint, 20, Ui.DIM)
	hl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	m._content.add_child(hl)
	if letters.is_empty():
		m._content.add_child(Ui.label(tr("還沒有信。完成訪客的委託就會收到信！"), 24, Ui.DIM))
		return
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 12)
	scroll.add_child(v)
	for i in range(letters.size() - 1, -1, -1):
		var l: Dictionary = letters[i]
		var b := Ui.button("", Vector2(0, 110), Color("#fff6e6"))
		b.pressed.connect(_show_letter.bind(l, false))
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
	Session.night = {"key": key, "level": lv}
	m.get_tree().change_scene_to_file("res://scenes/game_a.tscn")


# ---------- 季節通行證 ----------

func _reward_label(r: Dictionary) -> String:
	var parts := []
	var names := {"gold": "金幣", "hint": "提示", "undo": "撤銷", "slot": "暫存 +1"}
	for k in r:
		if k == "frame":
			parts.append(tr("限定相框「%s」") % tr(String(Products.find(String(r[k])).get("name", ""))))
		elif k == "furniture":  # 通行證限定傳說家具（加成寫在領取的提示和小木屋家具卡片上，卡片放不下）
			parts.append(tr("傳說家具「%s」") % tr(String(CabinItems.find(String(r[k])).get("name", ""))))
		else:
			parts.append("%s ×%s" % [tr(names.get(k, k)), Scoring.comma(int(r[k]))])
	return tr("、").join(parts)


func show_pass() -> void:
	_close()
	var st = SaveData.store
	var d := today()
	var p := SeasonPass.ensure(st, d)
	SaveData.save_data()
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("季節通行證"), m.show_main)
	var lvl := SeasonPass.level(st)
	var xp := int(p["xp"])
	var season_nm := tr(Seasons.NAMES[Seasons.season_of(d)])
	if PageDeco.PixelUi.on():
		_pass_pixel(p, lvl, xp, season_nm)
		return
	m._content.add_child(Ui.label(tr("%s通行證・兩週一期　到 %s（還剩 %d 天）") % [season_nm, SeasonPass.period_end(d), SeasonPass.days_left(d)], 24, Ui.DIM))
	m._content.add_child(Ui.label(tr("等級 %d / %d　經驗 %d") % [lvl, SeasonPass.TIERS, xp], 30, Ui.ACCENT))
	var bar := ProgressBar.new()
	bar.custom_minimum_size = Vector2(0, 26)
	bar.max_value = SeasonPass.XP_PER_TIER
	bar.value = SeasonPass.XP_PER_TIER if lvl >= SeasonPass.TIERS else xp % SeasonPass.XP_PER_TIER
	bar.show_percentage = false
	m._content.add_child(bar)
	var how := Ui.label(tr("過關每顆星 +%d、每日挑戰 +%d、營火之夜 +%d、訪客委託 +%d") % [SeasonPass.XP_STAR, SeasonPass.XP_DAILY, SeasonPass.XP_NIGHT, SeasonPass.XP_VISITOR], 18, Ui.DIM)
	how.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	m._content.add_child(how)
	if not bool(p["premium"]):
		var buy := Ui.button(tr("開通付費線　%s（第 10 級送傳說家具）") % Iap.price_label("pass"), Vector2(0, 76), Ui.ACCENT)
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
	for spec in [[tr("等級"), 90], [tr("免費"), 0], [tr("付費"), 0]]:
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
		for track in ["free", "paid"]:
			row.add_child(_pass_cell(track, k, lvl, p))
		v.add_child(row)


## 像素介面的通行證（2026-11-25 改版）：季節招牌、等級徽章＋分格經驗條、一條往下的獎勵路線
## （左邊是等級節點和連線，右邊免費／付費兩張獎勵卡；能領的亮橘色、領過的蓋章、付費沒開通的上鎖）
func _pass_pixel(p: Dictionary, lvl: int, xp: int, season_nm: String) -> void:
	var d := today()
	m._content.add_child(PageDeco.banner(tr("%s通行證") % season_nm, "star", tr("兩週一期・還剩 %d 天") % SeasonPass.days_left(d)))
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
	top.add_child(tv)
	var maxed := lvl >= SeasonPass.TIERS
	var into := SeasonPass.XP_PER_TIER if maxed else xp % SeasonPass.XP_PER_TIER
	tv.add_child(Ui.label(tr("等級 %d / %d") % [lvl, SeasonPass.TIERS], 28, Ui.ACCENT, HORIZONTAL_ALIGNMENT_LEFT))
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
	var how := Ui.label(tr("過關每顆星 +%d、每日挑戰 +%d、營火之夜 +%d、訪客委託 +%d") % [SeasonPass.XP_STAR, SeasonPass.XP_DAILY, SeasonPass.XP_NIGHT, SeasonPass.XP_VISITOR], 18, Ui.DIM)
	how.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	m._content.add_child(how)
	if not bool(p["premium"]):
		var buy := Ui.button(tr("開通付費線　%s（第 10 級送傳說家具）") % Iap.price_label("pass"), Vector2(0, 76), Ui.ACCENT)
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
	for t in [[tr("免費"), Ui.GOOD], [tr("付費"), Color("#8f6ad6")]]:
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
		node.custom_minimum_size = Vector2(84, 104)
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
		for track in ["free", "paid"]:
			row.add_child(_pass_card(track, k, p))
			if first_claim < 0 and SeasonPass.can_claim(SaveData.store, d, track, k):
				first_claim = k
		v.add_child(row)
	# 打開時捲到第一個能領的獎勵（沒有就捲到目前等級）
	var target := first_claim if first_claim >= 0 else maxi(0, lvl - 1)
	scroll.ready.connect(func(): scroll.set_deferred("scroll_vertical", maxi(0, target - 1) * 104))


## 一張獎勵卡（像素介面的通行證）
func _pass_card(track: String, k: int, p: Dictionary) -> Control:
	var r := SeasonPass.reward(track, k, today())
	var got: bool = k in p[track]
	var can := SeasonPass.can_claim(SaveData.store, today(), track, k)
	var locked := track == "paid" and not bool(p["premium"])
	var face := Color("#f6d38a") if can else (Color("#e6f2d2") if got else (Color("#ece4f5") if track == "paid" else PageDeco.PixelUi.PAPER))
	var b := Ui.button("", Vector2(0, 96), face)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	b.disabled = not can
	b.pressed.connect(_claim_pass.bind(track, k))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 8)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 10
	h.offset_right = -8
	h.offset_bottom = -6
	b.add_child(h)
	var kind := "coin"
	if r.has("frame"):
		kind = "star"
	elif r.has("furniture"):
		kind = "house"
	elif r.has("hint") or r.has("undo") or r.has("slot"):
		kind = "bag"  # 好幾種道具一起送：道具包
		if r.size() == 1:  # 只有一種：直接畫那個道具（2026-11-25 像素圖示）
			kind = {"hint": "bulb", "undo": "undo", "slot": "slot"}[String(r.keys()[0])]
	var ic: Control = PageDeco._icon(kind, 44)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.modulate = Color(1, 1, 1, 0.45) if (locked or got) else Color.WHITE
	h.add_child(ic)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(v)
	var tl := Ui.label(_reward_label(r), 18, PageDeco.PixelUi.INK, HORIZONTAL_ALIGNMENT_LEFT)
	tl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	tl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(tl)
	var state := tr("點一下領取！") if can else (tr("✓ 已領取") if got else (tr("開通付費線才能領") if locked else tr("升到第 %d 級") % (k + 1)))
	var sl := Ui.label(state, 16, Ui.ACCENT if can else (Ui.GOOD if got else Ui.DIM), HORIZONTAL_ALIGNMENT_LEFT)
	sl.clip_text = true
	sl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(sl)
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
	elif locked:
		text = "🔒 " + text
	var b := Ui.button(text, Vector2(0, 80), col)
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
	_dlg = Ui.overlay(m, tr("確認購買"), tr("「%s」　%s\n（測試版：模擬付款，不會扣款）") % [tr("季節通行證"), Iap.price_label("pass")], Ui.TEXT,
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
	_close()
	load("res://scripts/ui/record_box.gd").new(m).open()


# ---------- 釣魚 ----------

func start_fishing() -> void:
	var Fishing = load("res://scripts/core/fishing.gd")
	var has_bait := false
	for b in Fishing.BAITS:
		has_bait = has_bait or Fishing.bait_count(SaveData.store, b) > 0
	if has_bait:
		_bait_dialog()
		return
	if Fishing.left(SaveData.store, today()) <= 0:
		Ui.toast(m, tr("今天的 %d 次釣魚用完了，明天再來（森林探險有機會撿到魚餌）") % Fishing.PER_DAY, 2.5)
		return
	_cast_with("")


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
	for b in Fishing.BAITS:
		var n: int = Fishing.bait_count(SaveData.store, b)
		if n <= 0:
			continue
		var col: Color = {"bait_common": Color("#e8d4b0"), "bait_rare": Color("#bcd9f0"), "bait_gold": Color("#f5c84c")}[b]
		var bb := Ui.button(tr("%s ×%d") % [tr(String(Fishing.BAITS[b]["name"])), n], Vector2(480, 70), col)
		bb.pressed.connect(_cast_with.bind(String(b)))
		v.add_child(bb)
	_close()
	_dlg = Ui.overlay(m, tr("要用魚餌嗎？"), tr("越稀有的魚餌，越容易釣到大魚和稀有家具"), Ui.ACCENT, [[tr("取消"), _close]], v)


func _cast_with(bait: String) -> void:
	_close()
	var g: Control = load("res://scripts/ui/fishing_game.gd").new()
	g.bait = bait
	g.date = today()
	g.finished.connect(func(): m.show_cabin())
	m.add_child(g)


# ---------- 小屋分享與參觀 ----------

var _visit_edit: LineEdit


func _do_visit() -> void:
	var d := CabinCode.decode(_visit_edit.text)
	if d.is_empty():
		Ui.toast(m, tr("代碼不正確，請確認有完整貼上"))
		return
	# 記下這位朋友：之後會到你的主頁門口走走
	var nm := String(d["name"]) if String(d["name"]) != "" else tr("朋友")
	SaveData.store.add_friend(nm, d["look"], today(), _visit_edit.text.strip_edges())
	SaveData.save_data()
	_close()
	show_visit(d, "in")


## 好友頁（2026-11-25，從小木屋的「好友」進來）：我的小屋代碼、輸入朋友代碼、拜訪過的朋友（點一下再去）
func show_friends() -> void:
	_close()
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("好友"), m.show_cabin)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 14)
	scroll.add_child(list)
	# 我的小屋代碼
	list.add_child(PageDeco.banner(tr("我的小屋代碼"), "house"))
	var mine := VBoxContainer.new()
	mine.add_theme_constant_override("separation", 10)
	var code := CabinCode.encode(SaveData.store, tr("我的小木屋"))
	var cl := Ui.label(code, 16, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	cl.clip_text = true
	cl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	mine.add_child(cl)
	var hint := Ui.label(tr("把代碼傳給朋友，朋友在好友頁貼上就能參觀你的布置，你也會到他的主頁門口走走。"), 20, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	mine.add_child(hint)
	var copy := Ui.button(tr("複製我的代碼"), Vector2(0, 68), Ui.ACCENT)
	copy.pressed.connect(func() -> void:
		DisplayServer.clipboard_set(code)
		Ui.toast(m, tr("代碼已複製，貼給朋友吧！")))
	mine.add_child(copy)
	list.add_child(PageDeco.paper(mine))
	# 拜訪朋友
	list.add_child(PageDeco.banner(tr("拜訪朋友"), "star"))
	var go := HBoxContainer.new()
	go.add_theme_constant_override("separation", 10)
	_visit_edit = LineEdit.new()
	_visit_edit.placeholder_text = tr("貼上朋友的小屋代碼")
	_visit_edit.custom_minimum_size = Vector2(0, 68)
	_visit_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_visit_edit.add_theme_font_size_override("font_size", 20)
	go.add_child(_visit_edit)
	var vb := Ui.button(tr("拜訪"), Vector2(130, 68), Ui.ACCENT)
	vb.pressed.connect(_do_visit)
	go.add_child(vb)
	list.add_child(PageDeco.paper(go))
	# 拜訪過的朋友
	var fr: Array = SaveData.store.data.get("friends", [])
	list.add_child(PageDeco.banner(tr("我的朋友"), "heart", "%d / %d" % [fr.size(), SaveData.store.FRIENDS_MAX]))
	if fr.is_empty():
		var el := Ui.label(tr("還沒有朋友。拜訪過的朋友會列在這裡，也會到你的主頁門口走走。"), 20, Ui.DIM)
		el.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		list.add_child(el)
	for i in range(fr.size() - 1, -1, -1):
		list.add_child(_friend_row(fr[i]))


func _friend_row(f: Dictionary) -> Control:
	var fcode := String(f.get("code", ""))
	var b := Ui.button("", Vector2(0, 116), Color("#fff6e6"))
	b.disabled = fcode == ""
	var h := HBoxContainer.new()
	h.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 12
	h.offset_right = -12
	h.offset_bottom = -6
	h.add_theme_constant_override("separation", 12)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(h)
	var pv: Control = load("res://scripts/ui/person_view.gd").new()
	pv.look = f.get("look", {})
	pv.custom_minimum_size = Vector2(70, 100)
	pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(pv)
	var tv := VBoxContainer.new()
	tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tv.alignment = BoxContainer.ALIGNMENT_CENTER
	tv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(tv)
	var nl := Ui.label(String(f.get("name", "")), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	nl.clip_text = true
	nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tv.add_child(nl)
	var sub := tr("上次見面 %s") % String(f.get("date", ""))
	var sl := Ui.label(sub, 18, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tv.add_child(sl)
	var act := Ui.label(tr("點一下去他的小木屋") if fcode != "" else tr("在留言板遇到的，沒有小屋代碼"), 18, Ui.ACCENT if fcode != "" else Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	act.clip_text = true
	act.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tv.add_child(act)
	b.pressed.connect(func() -> void:
		var d := CabinCode.decode(fcode)
		if d.is_empty():
			Ui.toast(m, tr("代碼不正確，請確認有完整貼上"))
			return
		SaveData.store.add_friend(String(f.get("name", "")), d["look"], today(), fcode)
		SaveData.save_data()
		show_visit(d, "in"))
	return b


func show_visit(d: Dictionary, area: String) -> void:
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("朋友的小木屋"), show_friends)
	var tabs := GridContainer.new()
	tabs.columns = 4
	tabs.add_theme_constant_override("h_separation", 8)
	tabs.add_theme_constant_override("v_separation", 8)
	var areas := [["in", "屋內"], ["out", "屋外營地"]]
	for e in Products.EXPANSIONS:
		if e["id"] in d["exps"]:
			areas.append([e["area"], e["name"]])
	for a in areas:
		var b := Ui.button(tr(a[1]), Vector2(0, 58), Ui.ACCENT if a[0] == area else Ui.PANEL)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.add_theme_font_size_override("font_size", 20)
		b.pressed.connect(show_visit.bind(d, a[0]))
		tabs.add_child(b)
	m._content.add_child(tabs)
	var room: Control = CabinView.new()
	room.custom_minimum_size = Vector2(0, 560)
	room.clip_contents = true
	setup_view(room, d["cabin"], {"theme": d["theme"], "pets": d["pets"], "sets": d["sets"], "frame": d["frame"]}, area)
	room.people = [d.get("look", {})]  # 朋友的小屋裡走動的是朋友
	room.musicbox_tap = false  # 朋友的音樂盒不能換自己的唱片
	room.frame_rows = APictures.PICTURES[0]["rows"]
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 20)
	fs.set_content_margin_all(8)
	frame.add_theme_stylebox_override("panel", fs)
	frame.add_child(room)
	m._content.add_child(frame)
	m._content.add_child(Ui.label(tr("%d 件家具・%d 隻寵物") % [d["cabin"].size(), d["pets"].size()], 22, Ui.DIM))
	var nb := Ui.button(tr("在留言板留言"), Vector2(0, 76), Ui.ACCENT)
	nb.pressed.connect(ask_note)
	m._content.add_child(nb)


# ---------- 兌換碼 ----------

var _redeem_edit: LineEdit


func redeem_row() -> Control:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	_redeem_edit = LineEdit.new()
	_redeem_edit.placeholder_text = tr("輸入兌換碼")
	_redeem_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_redeem_edit.custom_minimum_size = Vector2(0, 72)
	_redeem_edit.add_theme_font_size_override("font_size", 24)
	h.add_child(_redeem_edit)
	var b := Ui.button(tr("兌換"), Vector2(130, 72), Ui.ACCENT)
	b.pressed.connect(_do_redeem)
	h.add_child(b)
	return h


func _do_redeem() -> void:
	var r := Redeem.redeem(SaveData.store, _redeem_edit.text, today())
	if not bool(r["ok"]):
		var why := {"invalid": tr("兌換碼不正確"), "used": tr("這個兌換碼已經用過了"), "expired": tr("這個兌換碼已經過期了")}
		Ui.toast(m, why.get(String(r["reason"]), tr("兌換碼不正確")))
		return
	SaveData.save_data()
	Sfx.play("win")
	var rw: Dictionary = r["reward"]
	var parts := []
	for k in rw:
		match k:
			"gold":
				parts.append(tr("%d 金幣") % int(rw[k]))
			"items":
				parts.append(tr("道具"))
			_:
				parts.append(tr(String(Products.find(String(rw[k])).get("name", ""))))
	_redeem_edit.text = ""
	Ui.toast(m, tr("兌換成功：%s") % tr("、").join(parts), 2.5)


# ---------- 人物（2026-11-23）：上方預覽，下方分頁挑時裝；點一下就試穿，已擁有的直接換上，沒有的可以在這裡買 ----------

var _cv: Control          # 人物預覽
var _ctab := "outfit"     # 目前的分頁
var _try := {}            # 試穿中（還沒買）的時裝：slot → id
var _cgrid: GridContainer
var _cbar: VBoxContainer  # 試穿中的購買列
var _ctabs: HBoxContainer
var _cbody: HBoxContainer  # 男生／女生切換


func show_character() -> void:
	_close()
	_try = {}
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("人物"), m.show_main)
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
	_cgrid.columns = 5
	_cgrid.add_theme_constant_override("h_separation", 8)
	_cgrid.add_theme_constant_override("v_separation", 8)
	m._content.add_child(_cgrid)
	_char_refresh()
	_character_friends()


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
		var bb := Ui.button(bd[1], Vector2(0, 52), Ui.GOOD if key == cur_body else Ui.PANEL)
		bb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		bb.add_theme_font_size_override("font_size", 22)
		bb.pressed.connect(_set_body.bind(key))
		_cbody.add_child(bb)
	# 分頁
	for ch in _ctabs.get_children():
		ch.queue_free()
	for tab in [["outfit", tr("服裝")], ["head", tr("頭飾")], ["face", tr("臉飾")], ["pets", tr("寵物")]]:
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
		var enough: bool = SaveData.store.gold() >= price
		var bb := Ui.button("%s %s" % [Scoring.comma(price), tr("金幣")], Vector2(200, 56), Ui.PALETTE[2] if enough else Ui.PANEL)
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
	b.custom_minimum_size = Vector2(124, 178)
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
		if slot != "outfit":  # 頭中心在人物腳底上方 3.05 個 s
			sz = 26.0 if slot == "head" else 32.0
			foot.y = pv.size.y * (0.66 if slot == "head" else 0.52) + sz * 3.05
		load("res://scripts/ui/critters.gd").person(pv, foot, sz, 0.0, 1.0, false, false, look))
	v.add_child(pv)
	var nm := tr("原本的樣子") if id == "" else tr(String(Products.find(id)["name"]))
	var nl := Ui.label(nm, 17, Ui.TEXT)
	nl.clip_text = true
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
	sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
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
	b.custom_minimum_size = Vector2(124, 178)
	b.focus_mode = Control.FOCUS_NONE
	var st := Ui.card_style(Color("#eef6e8") if on else Color("#e9e2d6"), 16)
	if on:
		st.border_color = Ui.GOOD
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
		if kind in CabinView.EXTRA_KINDS:
			Cr.draw_extra(pv, kind, c, 30.0, 0.0, 1.0, false)
		elif kind != "":
			Cr.draw(pv, kind, c, 30.0, 0.0, 1.0, false))
	v.add_child(pv)
	var nl := Ui.label(tr(String(Products.find(id).get("name", id))), 17, Ui.TEXT)
	nl.clip_text = true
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
	_dlg = Ui.overlay(m, tr("用金幣購買"), tr("花 %s 金幣買「%s」？") % [Scoring.comma(price), tr(p["name"])], Ui.TEXT,
		[[tr("購買"), func():
			_close()
			if Products.buy_with_gold(SaveData.store, id):
				Products.equip(SaveData.store, id)
				_try.erase(String(p["slot"]))
				SaveData.save_data()
				Ui.toast(m, tr("買好了，已經換上「%s」") % tr(String(p["name"])))
			_char_refresh(), Ui.PALETTE[2]], [tr("取消"), _close]])


func _character_friends() -> void:
	var fr: Array = SaveData.store.data.get("friends", [])
	if fr.is_empty():
		var h := Ui.label(tr("在小木屋的「好友」頁貼上朋友的代碼，朋友就會到你的主頁門口走走。"), 20, Ui.DIM)
		h.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(h)
	else:
		var names := []
		for f in fr:
			names.append(String(f.get("name", "")))
		var h := Ui.label(tr("拜訪過的朋友：%s") % tr("、").join(names), 20, Ui.DIM)
		h.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(h)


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
	_close()
	var Photos = load("res://scripts/core/photos.gd")
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("相簿"), m.show_cabin)
	var list: Array = Photos.list()
	if list.is_empty():
		var l := Ui.label(tr("還沒有照片。在小木屋任何地方按「拍照」，人物、寵物、朋友都會入鏡！"), 22, Ui.DIM)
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
		[[tr("存到裝置"), _export_photo.bind(path), Ui.ACCENT], [tr("刪除"), _delete_photo.bind(path), Ui.DANGER], [tr("關閉"), _close]], tr_)


func _export_photo(path: String) -> void:
	var dest: String = load("res://scripts/core/photos.gd").export(path)
	if dest == "":
		Ui.toast(m, tr("手機版的分享功能之後推出，照片先存在遊戲裡"), 2.2)
	else:
		Ui.toast(m, tr("已存到 %s") % dest, 2.5)


func _delete_photo(path: String) -> void:
	load("res://scripts/core/photos.gd").remove(path)
	_close()
	show_album()


# ---------- 留言板（2026-11-23） ----------

var _note_name: LineEdit
var _note_sticker := 0
var _note_msg := 0


func ask_note() -> void:
	var Guestbook = load("res://scripts/core/guestbook.gd")
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	_note_name = LineEdit.new()
	_note_name.placeholder_text = tr("你的名字（最多 10 個字）")
	_note_name.max_length = 10
	_note_name.custom_minimum_size = Vector2(480, 64)
	_note_name.add_theme_font_size_override("font_size", 22)
	v.add_child(_note_name)
	var srow := HBoxContainer.new()
	srow.add_theme_constant_override("separation", 8)
	for k in Guestbook.STICKERS.size():
		var b := Button.new()
		b.toggle_mode = true
		b.button_pressed = k == _note_sticker
		b.custom_minimum_size = Vector2(72, 72)
		var sv: Control = load("res://scripts/ui/sticker_view.gd").new()
		sv.kind = Guestbook.STICKERS[k]
		sv.set_anchors_preset(Control.PRESET_FULL_RECT)
		sv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(sv)
		b.pressed.connect(func(): _note_sticker = k; _refresh_toggles(srow, k))
		srow.add_child(b)
	v.add_child(srow)
	var mg := GridContainer.new()
	mg.columns = 2
	mg.add_theme_constant_override("h_separation", 8)
	mg.add_theme_constant_override("v_separation", 8)
	for k in Guestbook.MESSAGES.size():
		var b := Ui.button(tr(Guestbook.MESSAGES[k]), Vector2(240, 60), Ui.ACCENT if k == _note_msg else Ui.PANEL)
		b.add_theme_font_size_override("font_size", 18)
		b.clip_text = true
		b.pressed.connect(func(): _note_msg = k; _recolor(mg, k))
		mg.add_child(b)
	v.add_child(mg)
	_close()
	_dlg = Ui.overlay(m, tr("在留言板留言"), tr("選一張貼紙和一句話，會產生留言碼，傳給朋友貼到他的信箱。"), Ui.ACCENT,
		[[tr("產生留言碼"), _make_note, Ui.ACCENT], [tr("取消"), _close]], v)


func _refresh_toggles(row: Control, k: int) -> void:
	for i in row.get_child_count():
		(row.get_child(i) as Button).button_pressed = i == k


func _recolor(grid: Control, k: int) -> void:
	for i in grid.get_child_count():
		var b := grid.get_child(i) as Button
		for st in ["normal", "hover"]:
			var sb := Ui._key(Ui.ACCENT if i == k else Ui.PANEL, st)
			b.add_theme_stylebox_override(st, sb)


func _make_note() -> void:
	var Guestbook = load("res://scripts/core/guestbook.gd")
	var nm := _note_name.text.strip_edges() if is_instance_valid(_note_name) else ""
	if nm == "":
		nm = tr("朋友")
	var code: String = Guestbook.encode(nm, _note_sticker, _note_msg, my_look(), today())
	DisplayServer.clipboard_set(code)
	var box := LineEdit.new()
	box.text = code
	box.editable = false
	box.custom_minimum_size = Vector2(480, 64)
	box.add_theme_font_size_override("font_size", 16)
	_close()
	_dlg = Ui.overlay(m, tr("留言碼"), tr("已複製。傳給朋友，請他在「信箱 → 留言板」貼上。"), Ui.ACCENT, [[tr("關閉"), _close]], box)


var _gb_edit: LineEdit


func show_guestbook() -> void:
	_close()
	var Guestbook = load("res://scripts/core/guestbook.gd")
	var st = SaveData.store
	m._clear()
	m._content.add_theme_constant_override("separation", 12)
	m._header(tr("留言板"), show_mailbox)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	_gb_edit = LineEdit.new()
	_gb_edit.placeholder_text = tr("貼上朋友的留言碼")
	_gb_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_gb_edit.custom_minimum_size = Vector2(0, 70)
	_gb_edit.add_theme_font_size_override("font_size", 22)
	h.add_child(_gb_edit)
	var ib := Ui.button(tr("貼上"), Vector2(120, 70), Ui.ACCENT)
	ib.pressed.connect(_import_note)
	h.add_child(ib)
	m._content.add_child(h)
	var list: Array = st.data["guestbook"]
	if list.is_empty():
		var l := Ui.label(tr("還沒有留言。朋友參觀你的小屋後按「在留言板留言」，把留言碼傳給你，貼在這裡就會出現。"), 20, Ui.DIM)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(l)
		return
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	m._content.add_child(scroll)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 10)
	scroll.add_child(v)
	for i in range(list.size() - 1, -1, -1):
		var e: Dictionary = list[i]
		var card := PanelContainer.new()
		var cs := Ui.card_style(Color("#fffaf0"), 18)
		cs.set_content_margin_all(10)
		card.add_theme_stylebox_override("panel", cs)
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 12)
		card.add_child(row)
		var pv: Control = load("res://scripts/ui/person_view.gd").new()
		pv.look = e.get("look", {})
		pv.custom_minimum_size = Vector2(70, 100)
		row.add_child(pv)
		var tv := VBoxContainer.new()
		tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tv.alignment = BoxContainer.ALIGNMENT_CENTER
		tv.add_child(Ui.label("%s　%s" % [String(e.get("name", "")), String(e.get("date", ""))], 22, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		var ml := Ui.label(tr(Guestbook.MESSAGES[int(e.get("message", 0))]), 22, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		ml.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		tv.add_child(ml)
		row.add_child(tv)
		var sv: Control = load("res://scripts/ui/sticker_view.gd").new()
		sv.kind = Guestbook.STICKERS[int(e.get("sticker", 0))]
		sv.custom_minimum_size = Vector2(80, 80)
		row.add_child(sv)
		v.add_child(card)


func _import_note() -> void:
	var Guestbook = load("res://scripts/core/guestbook.gd")
	var e: Dictionary = Guestbook.decode(_gb_edit.text)
	if e.is_empty():
		Ui.toast(m, tr("留言碼不正確，請確認有完整貼上"))
		return
	if e["date"] == "":
		e["date"] = today()
	if not Guestbook.add(SaveData.store, e):
		Ui.toast(m, tr("這則留言已經貼過了"))
		return
	SaveData.store.add_friend(String(e["name"]), e["look"], today())  # 留言的人也會到主頁門口走走
	SaveData.save_data()
	Sfx.play("win")
	show_guestbook()
	Ui.toast(m, tr("收到 %s 的留言！") % String(e["name"]))
