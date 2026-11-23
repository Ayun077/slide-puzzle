extends RefCounted
## 森林生活相關的畫面（2026-11-23）：主頁的主題橫幅與訪客、委託、信箱、季節通行證、音樂盒、
## 釣魚、營火夜晚關卡、小屋分享與參觀、兌換碼。由主選單建立：ForestPages.new(menu)

const Ui = preload("res://scripts/ui/ui.gd")
const Products = preload("res://scripts/core/products.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const Visitors = preload("res://scripts/core/visitors.gd")
const Seasons = preload("res://scripts/core/seasons.gd")
const SeasonPass = preload("res://scripts/core/season_pass.gd")
const Night = preload("res://scripts/core/night.gd")
const CabinCode = preload("res://scripts/core/cabin_code.gd")
const Redeem = preload("res://scripts/core/redeem.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const Session = preload("res://scripts/core/session.gd")
const Scoring = preload("res://scripts/core/scoring.gd")

## 主頁依主題換的底色（淡淡一層）
const THEME_TINT := {
	"sweets": "#f7c6d9", "halloween": "#6b4fa0", "sakura": "#f7c6d9", "xmas": "#c94a3a", "autumn": "#e0953a", "summer": "#2c4a8a",
	"picnic": "#e5484d", "farm": "#c9a227", "rainy": "#6f8fb0", "balloon": "#f2994a", "mushroom": "#2f7a6a", "beach": "#4fa8d8",
}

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
	v.pets = shop.get("pets", [])
	v.sets = shop.get("sets", [])
	v.frame_style = String(shop.get("frame", "frame_wood"))
	v.music_on = bool(SaveData.store.data["settings"].get("music", true))
	v.people = [SaveData.store.data.get("avatar", {})]  # 玩家自己
	if bool(SaveData.store.data["settings"].get("seasons", true)):
		v.season = Seasons.season_of(SaveData.today())
		v.weather = Seasons.weather_of(SaveData.today())


# ---------- 主頁的主題橫幅：屋外景色（跟著主題與季節）＋今天的訪客站在門口 ----------

func home_banner() -> Control:
	var st = SaveData.store
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 22)
	fs.set_content_margin_all(6)
	frame.add_theme_stylebox_override("panel", fs)
	var box := Control.new()
	box.custom_minimum_size = Vector2(0, 200)
	box.clip_contents = true
	frame.add_child(box)
	var view: Control = CabinView.new()
	setup_view(view, st.data["cabin"], Products.shop(st), "out")
	view.set_anchors_preset(Control.PRESET_FULL_RECT)
	view.show_hint = false
	# 主頁門口：自己＋拜訪過的朋友（最近 2 位）在門前走動
	var fr: Array = st.data.get("friends", [])
	for i in range(maxi(0, fr.size() - 2), fr.size()):
		view.people.append(fr[i].get("look", {}))
	view.walk_from = 0.04
	view.walk_to = 0.5
	view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(view)
	# 訪客（按了打開委託）
	var t := Visitors.today(st, today())
	var vs := Visitors.state(st, today())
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
	cv.position = Vector2(200, 70)
	cv.size = Vector2(110, 120)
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
	bubble.position = Vector2(220, 14)
	bubble.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vb.add_child(bubble)
	# 右邊：今天的季節天氣＋信箱＋營火之夜
	var right := VBoxContainer.new()
	right.anchor_left = 1.0
	right.anchor_right = 1.0
	right.offset_left = -230
	right.offset_right = -10
	right.offset_top = 10
	right.add_theme_constant_override("separation", 8)
	box.add_child(right)
	if bool(st.data["settings"].get("seasons", true)):
		var sw := Ui.label("%s・%s" % [tr(Seasons.NAMES[Seasons.season_of(today())]), tr(Seasons.WEATHER_NAMES[Seasons.weather_of(today())])], 20, Color("#fffaf0"))
		var ssb := StyleBoxFlat.new()
		ssb.bg_color = Color(0.2, 0.14, 0.08, 0.45)
		ssb.set_corner_radius_all(12)
		sw.add_theme_stylebox_override("normal", ssb)
		right.add_child(sw)
	var unread := int(st.data["visitors"]["unread"])
	var mail := Ui.button(tr("信箱") + (" (%d)" % unread if unread > 0 else ""), Vector2(0, 52), Ui.DANGER if unread > 0 else Ui.PANEL)
	mail.add_theme_font_size_override("font_size", 20)
	mail.pressed.connect(show_mailbox)
	right.add_child(mail)
	var hour := Time.get_datetime_dict_from_system()["hour"] as int
	if Night.is_night(hour) and not st.data["cleared"]["a"].is_empty():
		var key := Night.night_key(today(), hour)
		var nb := Ui.button(tr("營火之夜 ✓") if Night.done(st, key) else tr("營火之夜"), Vector2(0, 52), Color("#3b2f52"))
		nb.add_theme_font_size_override("font_size", 20)
		nb.pressed.connect(start_night)
		right.add_child(nb)
	return frame


## 主頁背景跟著主題換淡淡的顏色
static func tint_for(theme_id: String) -> Color:
	if not THEME_TINT.has(theme_id):
		return Color(0, 0, 0, 0)
	var c := Color(String(THEME_TINT[theme_id]))
	c.a = 0.16
	return c


# ---------- 訪客委託 ----------

func task_text(t: Dictionary) -> String:
	match String(t["task"]):
		"series":
			var nm := ""
			for se in APictures.SERIES:
				if se["id"] == t["arg"]:
					nm = tr(String(se["name"]))
			return tr("拆一張「%s」系列的圖（主線關卡）") % nm
		"three_star":
			return tr("拿到一次 3 星過關")
		"no_items":
			return tr("不用任何道具過一關")
		"levels":
			return tr("過 3 關（主線、推動模式、營火之夜都算）")
		"push":
			return tr("過一關推動模式")
		"daily":
			return tr("完成今天的每日挑戰")
	return ""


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
	body += "\n" + tr("進度 %d / %d") % [mini(int(vs["progress"]), int(t["need"])), int(t["need"])]
	body += "\n" + tr("謝禮：%d 金幣＋一封信＋通行證經驗 %d") % [Visitors.REWARD_GOLD, SeasonPass.XP_VISITOR]
	var btns := []
	if bool(vs["done"]) and not bool(vs["claimed"]):
		btns.append([tr("收下謝禮"), _claim_visitor, Ui.ACCENT])
	elif bool(vs["claimed"]):
		body += "\n" + tr("今天的委託完成了，明天會有新的訪客")
	btns.append([tr("信箱"), func(): _close(); show_mailbox()])
	btns.append([tr("關閉"), _close])
	_close()
	_dlg = Ui.overlay(m, tr(String(t["name"])), body, Ui.ACCENT, btns, extra)


func _claim_visitor() -> void:
	var r := Visitors.claim(SaveData.store, today())
	SaveData.save_data()
	_close()
	if r.is_empty():
		return
	Sfx.play("win")
	_show_letter(r["letter"], true)
	m.show_main()


func _show_letter(letter: Dictionary, fresh: bool) -> void:
	var extra: Control = load("res://scripts/ui/critter_view.gd").new()
	extra.kind = String(letter["v"])
	extra.custom_minimum_size = Vector2(300, 150)
	var fact := ""
	if letter.has("f"):
		fact = "\n\n" + tr("附記：") + tr(Visitors.fact_text(int(letter["f"])))
	var body := tr(Visitors.letter_text(letter)) + fact + "\n\n" + tr("—— %s　%s") % [tr(Visitors.visitor_name(String(letter["v"]))), String(letter["date"])]
	if fresh:
		body += "\n" + tr("+%d 金幣") % Visitors.REWARD_GOLD
	_close()
	_dlg = Ui.overlay(m, tr("收到一封信"), body, Ui.TEXT, [[tr("收進信箱"), _close, Ui.ACCENT]], extra)


func show_mailbox() -> void:
	_close()
	var st = SaveData.store
	st.data["visitors"]["unread"] = 0
	SaveData.save_data()
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("信箱"), m.show_main)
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
	m._content.add_child(Ui.label(tr("%s通行證　到 %s 為止") % [season_nm, Seasons.season_end(d)], 24, Ui.DIM))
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
		var buy := Ui.button(tr("開通付費線　%s（這一季的限定相框）") % Iap.price_label("pass"), Vector2(0, 76), Ui.ACCENT)
		buy.add_theme_font_size_override("font_size", 22)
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

func show_music() -> void:
	_close()
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 10)
	var cur := String(SaveData.store.data["settings"].get("music_track", ""))
	for tid in Sfx.TRACKS:
		var b := Ui.button(tr(Sfx.TRACK_NAMES[tid]), Vector2(250, 70), Ui.ACCENT if tid == cur else Ui.PANEL)
		b.add_theme_font_size_override("font_size", 20)
		b.pressed.connect(func(): Sfx.set_track(tid); show_music())
		grid.add_child(b)
	_dlg = Ui.overlay(m, tr("音樂盒"), tr("選一首當背景音樂（每個畫面都播這首）"), Ui.ACCENT, [[tr("關閉"), _close]], grid)


# ---------- 釣魚 ----------

func start_fishing() -> void:
	var Fishing = load("res://scripts/core/fishing.gd")
	if Fishing.left(SaveData.store, today()) <= 0:
		Ui.toast(m, tr("今天的 %d 次釣魚用完了，明天再來") % Fishing.PER_DAY)
		return
	var g: Control = load("res://scripts/ui/fishing_game.gd").new()
	g.date = today()
	g.finished.connect(func(): m.show_cabin())
	m.add_child(g)


# ---------- 小屋分享與參觀 ----------

func share_cabin() -> void:
	var code := CabinCode.encode(SaveData.store, tr("我的小木屋"))
	DisplayServer.clipboard_set(code)
	var box := LineEdit.new()
	box.text = code
	box.editable = false
	box.custom_minimum_size = Vector2(480, 64)
	box.add_theme_font_size_override("font_size", 16)
	_close()
	_dlg = Ui.overlay(m, tr("分享小木屋"), tr("代碼已複製。朋友在小木屋按「拜訪朋友」貼上，就能參觀你的布置。"), Ui.ACCENT, [[tr("關閉"), _close]], box)


var _visit_edit: LineEdit


func ask_visit() -> void:
	_visit_edit = LineEdit.new()
	_visit_edit.placeholder_text = tr("貼上朋友的小屋代碼")
	_visit_edit.custom_minimum_size = Vector2(480, 72)
	_visit_edit.add_theme_font_size_override("font_size", 22)
	_close()
	_dlg = Ui.overlay(m, tr("拜訪朋友的小木屋"), "", Ui.ACCENT, [[tr("拜訪"), _do_visit, Ui.ACCENT], [tr("取消"), _close]], _visit_edit)


func _do_visit() -> void:
	var d := CabinCode.decode(_visit_edit.text)
	if d.is_empty():
		Ui.toast(m, tr("代碼不正確，請確認有完整貼上"))
		return
	# 記下這位朋友：之後會到你的主頁門口走走
	var nm := String(d["name"]) if String(d["name"]) != "" else tr("朋友")
	SaveData.store.add_friend(nm, d["look"], today())
	SaveData.save_data()
	_close()
	show_visit(d, "in")


func show_visit(d: Dictionary, area: String) -> void:
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("朋友的小木屋"), m.show_cabin)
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
	room.frame_rows = APictures.PICTURES[0]["rows"]
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 20)
	fs.set_content_margin_all(8)
	frame.add_theme_stylebox_override("panel", fs)
	frame.add_child(room)
	m._content.add_child(frame)
	m._content.add_child(Ui.label(tr("%d 件家具・%d 隻寵物") % [d["cabin"].size(), d["pets"].size()], 22, Ui.DIM))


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


# ---------- 人物（2026-11-23：先讓開發者看看人物的樣子，人物設計之後再做） ----------

func show_character() -> void:
	_close()
	m._clear()
	m._content.add_theme_constant_override("separation", 14)
	m._header(tr("人物"), m.show_main)
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 22)
	fs.set_content_margin_all(6)
	frame.add_theme_stylebox_override("panel", fs)
	var view: Control = CabinView.new()
	view.custom_minimum_size = Vector2(0, 520)
	view.clip_contents = true
	setup_view(view, SaveData.store.data["cabin"], Products.shop(SaveData.store), "out")
	view.show_hint = false
	view.walk_from = 0.3
	view.walk_to = 0.7
	view.pets = []
	view.person_scale = 2.0
	frame.add_child(view)
	m._content.add_child(frame)
	var t := Ui.label(tr("小木屋的主人。會在主頁門口和小木屋各處走動，音樂開著時不時跟著跳舞。"), 22, Ui.TEXT)
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	m._content.add_child(t)
	m._content.add_child(Ui.label(tr("人物設計（髮型、帽子、衣服顏色）之後推出"), 22, Ui.DIM))
	var fr: Array = SaveData.store.data.get("friends", [])
	if fr.is_empty():
		var h := Ui.label(tr("在小木屋按「拜訪朋友」貼上朋友的代碼，朋友就會到你的主頁門口走走。"), 20, Ui.DIM)
		h.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(h)
	else:
		var names := []
		for f in fr:
			names.append(String(f.get("name", "")))
		var h := Ui.label(tr("拜訪過的朋友：%s") % tr("、").join(names), 20, Ui.DIM)
		h.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		m._content.add_child(h)
