extends Control
## 主選單：主線關卡、推動模式、自己畫關卡、圖鑑
## （原型 B「六角分類」2026-11-22 從選單移除，2026-11-25 確定不再回來，程式、關卡、測試已刪除）

const Ui = preload("res://scripts/ui/ui.gd")
const Session = preload("res://scripts/core/session.gd")
const Visitors = preload("res://scripts/core/visitors.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const PlayerName = preload("res://scripts/core/player_name.gd")
const PictureView = preload("res://scripts/ui/picture_view.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const SeasonPass = preload("res://scripts/core/season_pass.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const Wonder = preload("res://scripts/core/daily_wonder.gd")
const StarRow = preload("res://scripts/ui/star_row.gd")
const StorePage = preload("res://scripts/ui/store_page.gd")
const Products = preload("res://scripts/core/products.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const CampGrowth = preload("res://scripts/core/camp_growth.gd")
const Daily = preload("res://scripts/core/daily.gd")
const Scoring = preload("res://scripts/core/scoring.gd")
const Dates = preload("res://scripts/core/dates.gd")
const LB = preload("res://scripts/core/leaderboard_service.gd")
const Release = preload("res://scripts/core/release.gd")
const Credits = preload("res://scripts/core/credits.gd")
const OnlineConfig = preload("res://scripts/core/online_config.gd")
const ForestPages = preload("res://scripts/ui/forest_pages.gd")
const AdventurePages = preload("res://scripts/ui/adventure_pages.gd")
const FrameSkin = preload("res://scripts/ui/frame_skin.gd")
const HomeStyle = preload("res://scripts/ui/home_style.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Carpenter = preload("res://scripts/core/carpenter.gd")
const CloudSave = preload("res://scripts/core/cloud_save.gd")
const Garden = preload("res://scripts/core/garden.gd")
const Unlocks = preload("res://scripts/core/unlocks.gd")
const Onboarding = preload("res://scripts/core/onboarding.gd")
const WelcomeGift = preload("res://scripts/core/welcome_gift.gd")
const Badges = preload("res://scripts/core/badges.gd")
const StarRewards = preload("res://scripts/core/star_rewards.gd")
const Records = preload("res://scripts/core/records.gd")
const ItemIcon = preload("res://scripts/ui/item_icon.gd")
const WinStreak = preload("res://scripts/core/win_streak.gd")
const ReviewPrompt = preload("res://scripts/core/review_prompt.gd")
const LocalNotify = preload("res://scripts/core/local_notify.gd")

const PROTOS := {
	"a": {"name": "主線關卡", "desc": "每關是一張像素圖。點方塊讓它沿箭頭滑出，依序排進下方 5 格托盤；\n連續 3 個同色才消除。把整張圖拆完、收進圖鑑！", "scene": "res://scenes/game_a.tscn"},
	"h": {"name": "困難", "desc": "", "scene": "res://scenes/game_a.tscn"},
	"x": {"name": "挑戰", "desc": "", "scene": "res://scenes/game_a.tscn"},
	"p": {"name": "推動模式", "desc": "點方塊往前推，擋路的那一串會被推動，頂到邊緣的方塊被推出盤面。有步數上限。", "scene": "res://scenes/game_a.tscn"},
}

var _content: VBoxContainer
var forest  # ForestPages：訪客、信箱、通行證、音樂盒、釣魚、分享小屋
var adventure  # AdventurePages：森林探險、季節祭典、背包與市集
var _tint: ColorRect  # 主頁跟著主題換的底色
var _deco: Control    # 主頁背景的主題景物（內容後面）
var _deco_front: Control  # 主頁飄落的主題粒子（內容前面，不擋點擊）


## 2026-11-25：主選單留著不釋放；關卡畫面在背景先載入好，點關卡時就不會卡一下
func _warm_scenes() -> void:
	if scene_file_path != "" and not Session.kept_scenes.has(scene_file_path):
		Session.kept_scenes[scene_file_path] = load(scene_file_path)
	# 背景載入；還沒載完就點關卡的話，換場景時會等它載完（不會重複載入）。關卡畫面打開後自己存進 kept_scenes
	var game := "res://scenes/game_a.tscn"
	if not Session.kept_scenes.has(game) and ResourceLoader.load_threaded_get_status(game) == ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
		ResourceLoader.load_threaded_request(game)


var _back_cb: Callable = Callable()
var _last_back_ms := 0


func _ready() -> void:
	get_tree().set_quit_on_go_back(false)
	if "--screenshots" in OS.get_cmdline_user_args() and get_parent() == get_tree().root:
		# 自動截圖模式：交給截圖工具，不顯示主選單
		get_tree().root.add_child.call_deferred(load("res://tools/screenshot_runner.gd").new())
		queue_free()
		return
	if "--home-shot" in OS.get_cmdline_user_args() and get_parent() == get_tree().root:
		# 只截主頁（像素介面樣本用）
		get_tree().root.add_child.call_deferred(load("res://tools/home_shot.gd").new())
		queue_free()
		return
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--tool=") and get_parent() == get_tree().root:
			# 開發用小工具（tools/<名稱>.gd），例如 --tool=scroll_check
			get_tree().root.add_child.call_deferred(load("res://tools/%s.gd" % arg.substr(7)).new())
			queue_free()
			return
	if PixelUi.on():
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	theme = Ui.theme()
	Ui.install_text_fonts(get_tree())  # 像素模式：小字改用平滑的內文字型（2026-11-25）
	Ui.install_aspect(get_tree())  # 電腦瀏覽器等寬視窗：維持直式比例、左右留邊（2026-11-26）
	_warm_scenes()
	get_tree().node_added.connect(_touch_scroll)  # 手機上手指按在按鈕上也能拖動捲動（見 _touch_scroll）
	ABoardView.skin = String(Products.shop(SaveData.store)["skin"])  # 商店買的方塊造型
	ABoardView.tray = String(Products.shop(SaveData.store)["tray"])
	ABoardView.colorblind = bool(SaveData.store.data["settings"].get("colorblind", false))
	FrameSkin.current = String(Products.shop(SaveData.store)["frame"])
	forest = ForestPages.new(self)
	adventure = AdventurePages.new(self)
	Ui.background(self)
	_tint = ColorRect.new()
	_tint.set_anchors_preset(Control.PRESET_FULL_RECT)
	_tint.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_tint)
	_deco = load("res://scripts/ui/home_deco.gd").new()
	_deco.set_anchors_preset(Control.PRESET_FULL_RECT)
	_deco.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_deco)
	Sfx.play_music("menu")
	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	var ins := Ui.safe_insets(self)
	margin.add_theme_constant_override("margin_left", 40)
	margin.add_theme_constant_override("margin_right", 40)
	margin.add_theme_constant_override("margin_top", 60 + int(ins.x))
	margin.add_theme_constant_override("margin_bottom", 40 + int(ins.y))
	add_child(margin)
	_content = VBoxContainer.new()
	_content.add_theme_constant_override("separation", 26)
	margin.add_child(_content)
	_deco_front = load("res://scripts/ui/home_deco.gd").new()
	_deco_front.layer = "front"
	_deco_front.set_anchors_preset(Control.PRESET_FULL_RECT)
	_deco_front.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_deco_front)
	_margin = margin
	_build_tabs(int(ins.y))
	_prewarm_daily()  # 每日挑戰關卡先在背景產生，點進去才不會卡
	if Garden.trial and Session.open_select in ["", "cabin"]:  # 試玩版直接看菜圃
		Session.open_select = ""
		show_cabin("garden")
	elif Session.open_select != "":
		var p := Session.open_select
		Session.open_select = ""
		if p == "tower":
			adventure.show_expedition()
		elif p == "festival":
			adventure.show_festival()
		elif p == "custom":
			show_custom()
		elif p == "trial":
			show_trial()
		elif p == "daily":
			show_daily()
		elif p == "cabin":  # 過關畫面「回營地」（2026-12-01）
			_mark_guide_seen("cabin")
			# 有剛長出來的東西就直接開屋外（2026-12-01 過關讓營地長出東西）
			var grown := CampGrowth.unseen(SaveData.store.data["cleared"]["a"], SaveData.store.data["growth_seen"])
			show_cabin("out" if not grown.is_empty() and _area_open("out") else "")
		elif p == "leaderboard":
			show_leaderboard(LB.DAILY)
		elif p == "leaderboard_endless":
			show_leaderboard(LB.ENDLESS)
		elif p == "endless":
			adventure.show_endless()
		elif p.begins_with("rank:"):  # 過關面板「看排行榜」（2026-12-08）：rank:<模式>:<關卡>
			var rk := p.split(":")
			show_select(rk[1])
			_level_rank(rk[1], int(rk[2]))
		else:
			show_select(p)
	else:
		show_main()
	if not Session.held_stickers.is_empty():  # 前幾關過關卡先收著的貼紙，現在貼出來
		Ui.announce_stickers(self, Session.held_stickers)
		Session.held_stickers = []
	Account.changed.connect(_refresh_account_box)
	Account.sign_in_result.connect(_on_sign_in_result)
	Account.cloud_waiting.connect(_on_cloud_waiting)
	_on_cloud_waiting.call_deferred()  # 在關卡裡收到的，回主頁才處理
	if Session.menu_toast != "":
		Ui.toast(self, Session.menu_toast)
		Session.menu_toast = ""


## 手機拖動捲動（2026-11-24 開發者反映 APK 很難滑）：
## Godot 的 ScrollContainer 只收得到「沒被攔下」的觸控；按鈕、卡片預設 MOUSE_FILTER_STOP 會把觸控攔下，
## 手指按在按鈕上就拖不動，只有按在空隙才滑得動。捲動區裡的這些節點改成 PASS：點一下照樣是按鈕，
## 拖超過 scroll_deadzone（16px）才開始捲動，同時取消那次按下（拉桿、輸入框不改）。
func _touch_scroll(n: Node) -> void:
	if n is ScrollContainer:
		var sc := n as ScrollContainer
		sc.scroll_deadzone = 16
		sc.scroll_started.connect(func() -> void: _unpress(sc))
		return
	if not n is Control:
		return
	var c := n as Control
	if c.mouse_filter != Control.MOUSE_FILTER_STOP or c is Range or c is LineEdit or c is TextEdit:
		return
	var p := c.get_parent()
	while p:
		if p is ScrollContainer:
			c.mouse_filter = Control.MOUSE_FILTER_PASS
			return
		p = p.get_parent()


## 開始捲動時，把按下去微縮的按鈕彈回原大小
func _unpress(root: Node) -> void:
	for ch in root.get_children():
		if ch is Control and (ch as Control).scale != Vector2.ONE:
			(ch as Control).scale = Vector2.ONE
		_unpress(ch)


static func _comma(n: int) -> String:
	var s := str(n)
	var out := ""
	while s.length() > 3:
		out = "," + s.right(3) + out
		s = s.left(s.length() - 3)
	return s + out


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED:
		LocalNotify.sync_os(SaveData.store, SaveData.today())
	elif what == NOTIFICATION_WM_GO_BACK_REQUEST:
		if BreakTimer.is_open():
			BreakTimer.dismiss()
		elif is_instance_valid(_dialog):
			_close_dialog()
		elif forest != null and forest.has_dialog():
			forest._close()
		elif adventure != null and adventure.has_dialog():
			adventure._close()
		elif _store_page != null and is_instance_valid(_store_page._dlg):
			_store_page._close_dialog()
		elif _back_cb.is_valid():
			_back_cb.call()
		else:
			var now := Time.get_ticks_msec()
			if _last_back_ms > 0 and now - _last_back_ms <= 2000:
				get_tree().quit()
			else:
				_last_back_ms = now
				Ui.toast(self, tr("再按一次返回離開遊戲"), 2.0)


func _header(title: String, back_to: Callable) -> void:
	_back_cb = back_to
	var top := HBoxContainer.new()
	var back := Ui.button(tr("‹ 返回"), Vector2(150, 76))
	back.pressed.connect(back_to)
	top.add_child(back)
	var t := Ui.label(title, 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	_content.add_child(top)


## 頁首右上角的「？」：規則不放在頁面上，點了才看（2026-12-14 開發者：「文字量還是很多」）
func add_ask(on_press: Callable) -> void:
	var ask := Ui.button("？", Vector2(76, 76))
	ask.pressed.connect(on_press)
	_content.get_child(-1).add_child(ask)


## 「？」的內容：一列一件事。rows 每項 [圖示（字串或做好的元件）, 說明, 右邊的數字（可空）, 數字前的圖示（可空）]
func rule_sheet(title: String, rows: Array, body: String = "") -> void:
	var Deco = load("res://scripts/ui/page_deco.gd")
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	for r in rows:
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 14)
		var ic: Control = r[0] if r[0] is Control else Deco._icon(String(r[0]), 40.0)
		ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		h.add_child(ic)
		var l := Ui.label(String(r[1]), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size = Vector2(300 if r.size() > 2 else 400, 0)
		h.add_child(l)
		if r.size() > 3:
			h.add_child(Deco._icon(String(r[3]), 36.0))
		if r.size() > 2:
			h.add_child(Ui.label(String(r[2]), 28, Ui.TEXT))
		v.add_child(h)
	_close_dialog()
	_dialog = Ui.overlay(self, title, body, Ui.ACCENT, [[tr("知道了"), _close_dialog, Ui.ACCENT]], v)


## 頁面裡可以點的小圖示：點一下才執行，拖著捲動頁面不算
func on_tap(c: Control, cb: Callable) -> void:
	c.mouse_filter = Control.MOUSE_FILTER_PASS
	c.gui_input.connect(func(ev: InputEvent) -> void:
		var mb := ev as InputEventMouseButton
		if mb == null or mb.button_index != MOUSE_BUTTON_LEFT:
			return
		if mb.pressed:
			c.set_meta("tap_from", mb.global_position)
		elif c.has_meta("tap_from") and (c.get_meta("tap_from") as Vector2).distance_to(mb.global_position) < 16.0:
			cb.call())


## 左上角金幣（主畫面另外在上面顯示總星數）
func _coin_badge(with_stars: bool = false) -> Control:
	if with_stars:
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 2)
		var srow := HBoxContainer.new()
		srow.add_theme_constant_override("separation", 4)
		var si: Control = StarRow.make(1, 34.0, 1)
		if PixelUi.on():
			si = load("res://scripts/ui/icon_view.gd").new()
			si.kind = "star"
			si.custom_minimum_size = Vector2(34, 34)
		srow.add_child(si)
		srow.add_child(Ui.label(str(StarRewards.stars(SaveData.store)), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		var nx := StarRewards.next(SaveData.store)  # 下一個星星獎勵（2026-12-17）：點一下看全部
		if not nx.is_empty():
			srow.add_child(Ui.label("/ %d" % int(nx[0]), 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
		on_tap(srow, _star_rules)
		v.add_child(srow)
		v.add_child(_coin_badge())
		return v
	var box := HBoxContainer.new()
	box.custom_minimum_size = Vector2(96, 0)
	box.add_theme_constant_override("separation", 4)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = "coin"
	ic.custom_minimum_size = Vector2(36, 36)
	box.add_child(ic)
	var gl := Ui.label(Scoring.comma(SaveData.store.gold()), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	gl.set_meta("gold_badge", true)
	box.add_child(gl)
	return box


## 星星獎勵一覽：拿過的打勾，還沒到的寫金幣
func _star_rules() -> void:
	var rows := []
	for s: Array in StarRewards.STEPS:
		if not StarRewards.claimed(SaveData.store, int(s[0])):
			rows.append(["star", tr("%d 顆星") % int(s[0]), Scoring.comma(int(s[1])), "coin"])
		if rows.size() >= 5:  # 只列接下來 5 個，不用整張表攤開
			break
	rule_sheet(tr("星星獎勵"), rows, tr("全部拿完了！") if rows.is_empty() else tr("過關時自動送"))


# ---------- 小木屋 ----------

var _garden_page: RefCounted
var _cabin_area := "out"  # 2026-12-02：營地頁先看屋外（帳篷、營火）
var camp_from_home := false  # 從主頁橫幅直接點池塘／營火／信箱：用完回主頁，不要跑進營地頁（2026-12-02）
var _room: Control  # 目前小木屋畫面（拍照用）


var _cabin_scroll := 0
var _cabin_edit := false   # 家具擺放模式（2026-11-25，只有像素模式）
var _edit_item := ""


## 這個空間裡擁有的家具數
func _count_area_items(a: String) -> int:
	var n := 0
	for it in CabinItems.in_area(a):
		if SaveData.store.owns(String(it["id"])):
			n += 1
	return n + _visit_items(a).size()


## 可以搬來這個空間的收藏（閣樓、船屋）
func _visit_items(a: String) -> Array:
	return CabinItems.ITEMS.filter(func(it: Dictionary) -> bool:
		return CabinItems.can_visit(String(it["id"]), a) and SaveData.store.owns(String(it["id"])))


func _start_layout() -> void:
	_cabin_edit = true
	_edit_item = ""
	show_cabin(_cabin_area)


## 擺放模式（2026-11-25 開發者：「家具自由擺放」）：選一件家具，在上面的畫面拖動；放回原位、完成
func _layout_panel(body: VBoxContainer, room: Control) -> void:
	var st = SaveData.store
	var lay: Dictionary = room.layout
	var hl := Ui.label(tr("擺放家具：先選一件，再在上面的畫面拖動") if _edit_item == "" or not _edit_item in room.owned else tr("拖動上面的畫面，把「%s」移到想放的地方") % tr(String(CabinItems.find(_edit_item)["name"])), 22, Ui.TEXT)
	hl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.add_child(hl)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	var done := Ui.button(tr("完成"), Vector2(0, 60), Ui.ACCENT)
	done.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	done.pressed.connect(func() -> void:
		_cabin_edit = false
		_edit_item = ""
		SaveData.save_data()
		show_cabin(_cabin_area))
	var one := Ui.button(tr("放回原位"), Vector2(0, 60), Ui.PANEL)
	one.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	one.disabled = _edit_item == "" or not lay.has(_edit_item)
	one.pressed.connect(func() -> void:
		lay.erase(_edit_item)
		SaveData.save_data()
		show_cabin(_cabin_area))
	var all := Ui.button(tr("全部放回"), Vector2(0, 60), Ui.PANEL)
	all.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	all.disabled = lay.is_empty()
	all.pressed.connect(func() -> void:
		lay.clear()
		SaveData.save_data()
		show_cabin(_cabin_area))
	# 收起來／擺出來（2026-12-22 開發者：擺滿太擠）
	var hidden: bool = _edit_item != "" and not _edit_item in room.owned
	var guest: bool = CabinItems.can_visit(_edit_item, _cabin_area)  # 閣樓、船屋：從別的空間搬來的收藏
	var stow := Ui.button(tr("擺出來") if hidden else (tr("搬回去") if guest else tr("收起來")), Vector2(0, 60), Ui.PANEL)
	stow.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stow.disabled = _edit_item == ""
	stow.pressed.connect(func() -> void:
		if guest and hidden:
			if not CabinItems.move_to(st, _edit_item, _cabin_area):
				Ui.toast(self, tr("這裡放滿了"))
				return
		elif guest:
			CabinItems.move_home(st, _edit_item)
		else:
			CabinItems.move_home(st, _edit_item)
			st.data["stow"][_edit_item] = not hidden
		SaveData.save_data()
		show_cabin(_cabin_area))
	for b: Button in [done, stow, one, all]:
		b.add_theme_font_size_override("font_size", 20)
		Ui.fit_button(b)
		row.add_child(b)
	body.add_child(row)
	var grid := GridContainer.new()
	grid.columns = 3
	grid.add_theme_constant_override("h_separation", 8)
	grid.add_theme_constant_override("v_separation", 8)
	for it in CabinItems.in_area(_cabin_area) + _visit_items(_cabin_area):
		var id := String(it["id"])
		if not st.owns(id):
			continue
		var nm := tr(String(it["name"]))
		# 移動過的家具：按鈕換成淡橘色
		var b := Ui.button(nm, Vector2(0, 56), Ui.ACCENT if id == _edit_item else (Color("#f6e3c0") if lay.has(id) else Ui.PANEL))
		if not id in room.owned:
			b.modulate = Color(1, 1, 1, 0.45)  # 收起來的
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.add_theme_font_size_override("font_size", 18)
		Ui.fit_button(b)
		b.pressed.connect(func() -> void:
			if id in room.owned and not room.can_move(id):
				Ui.toast(self, tr("這件家具不能移動"))
			_edit_item = id
			show_cabin(_cabin_area))
		grid.add_child(b)
	body.add_child(grid)
	var note := Ui.label(tr("淡色的是收起來的家具。" if _visit_items(_cabin_area).is_empty() else "淡色的收藏可以搬過來。"), 18, Ui.DIM)
	note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.add_child(note)


## 營地的空間分頁（營地、小木屋、菜圃…）
func _area_tabs() -> void:
	# 空間切換：屋內、屋外、擴建（閣樓／樹屋／船屋）、章節風景（湖邊／山頂／碼頭）
	var tabs := GridContainer.new()
	tabs.columns = 4
	tabs.add_theme_constant_override("h_separation", 8)
	tabs.add_theme_constant_override("v_separation", 8)
	# 2026-12-08 開發者：「營地頁太擠」→ 還沒開的空間只露出下一個（其他等開了再出現），一排就放得下
	var shown_locked := 0
	var tab_n := 0
	for spec in _cabin_areas():
		var open := _area_open(spec[0])
		if not open:
			shown_locked += 1
			if shown_locked > 1:
				continue
		tab_n += 1
		var label: String = Ui.short(spec[1])  # 「湖邊船屋」這類長名稱分頁上用短版
		if spec[0] == "garden" and Garden.ripe_count(SaveData.store) > 0 and _cabin_area != "garden":
			label += " !"
		var tb := Ui.button(label, Vector2(0, 54), Ui.ACCENT if _cabin_area == spec[0] else (Ui.PANEL if open else Ui.BG2))
		if not open:
			tb.icon = PixelUi.icon_scaled("lock", 24)  # 鎖頭圖示（原本的鎖頭表情符號在網頁版顯示不出來）
		tb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tb.add_theme_font_size_override("font_size", 19)
		Ui.fit_button(tb, 14, true)  # 英文「Lakeside boathouse」這類長名稱不要把整頁撐寬
		tb.pressed.connect(_cabin_tab.bind(spec[0]))
		tabs.add_child(tb)
	tabs.columns = clampi(tab_n, 1, 4) if tab_n <= 4 else ceili(tab_n / 2.0)
	_content.add_child(tabs)


func show_cabin(area: String = "") -> void:
	if area == "garden" and Garden.is_open(SaveData.store):
		_cabin_edit = false
		_cabin_area = "garden"
		_garden_page = load("res://scripts/ui/garden_page.gd").new(self)
		_garden_page.show()
		return
	if area == "" and _cabin_area == "garden":
		_cabin_area = "out"
	camp_from_home = false
	help_once.call_deferred("cabin")  # 第一次打開跳說明卡（2026-11-30）
	if Badges.cabin_first_buy(SaveData.store):
		SaveData.store.data["seen_intro"].append("first_furniture_tip")
		SaveData.save_data()
		Ui.toast(self, tr("金幣夠買第一件家具囉！往下滑挑一件擺進營地吧"), 3.0)
	var keep_scroll := area != "" and area == _cabin_area
	if area != "" and area != _cabin_area:
		_cabin_edit = false  # 換空間就離開擺放模式
	if area != "":
		_cabin_area = area
	var st = SaveData.store
	var sh := Products.shop(st)
	if not _area_open(_cabin_area):
		_cabin_area = "in"
	_clear()
	if not _cabin_edit:  # 擺放家具時要拖曳，不放導覽列
		_show_tabs("cabin" if _cabin_area == "in" else "camp")
	_content.add_theme_constant_override("separation", 12)
	var top := HBoxContainer.new()
	var back := Ui.button(tr("‹ 返回"), Vector2(150, 76))
	back.pressed.connect(show_main)
	top.add_child(back)
	var t := Ui.label(tr("小木屋") if _cabin_area == "in" else tr("營地"), 34)  # 2026-12-02 開發者：「露營元素還是不夠明確」→ 這頁叫「營地」，小木屋是其中一個分頁
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	top.add_child(_coin_badge())
	_content.add_child(top)
	add_ask(_camp_rules)
	_area_tabs()
	var room: Control = CabinView.new()
	_room = room
	room.custom_minimum_size = Vector2(0, 360)
	room.clip_contents = true
	ForestPages.setup_view(room, st.data["cabin"], sh, _cabin_area)
	if _cabin_area == "out":
		var grown := CampGrowth.unseen(st.data["cleared"]["a"], st.data["growth_seen"])
		if not grown.is_empty():
			room.growth_new = grown
			st.data["growth_seen"] = (st.data["cleared"]["a"] as Array).duplicate()
			SaveData.save_data()
			Ui.toast(self, tr("營地長出了 %d 樣新東西！") % grown.size(), 2.2)
		# 採收、點池塘／營火／信箱（2026-12-01 開發者：採收、收斂入口）
		room.growth_ripe = CampGrowth.ripe(st, SaveData.today())
		room.camp_tap = true
		room.camp_tapped.connect(_on_camp_tap)
	room.tap_items = not _cabin_edit
	if not _cabin_edit:
		room.wonders = Wonder.ready(st, SaveData.today())
		room.wonder_tapped.connect(_on_wonder)
		if PixelUi.on() and not "tap_items_tip" in st.data["seen_intro"] and "help_cabin" in st.data["seen_intro"]:
			st.data["seen_intro"].append("tap_items_tip")
			SaveData.save_data()
			Ui.toast(self, tr("點點看家具，每件都有反應！"), 2.5)
	room.frame_rows = _latest_picture()
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK, 20)
	fs.set_content_margin_all(8)
	frame.add_theme_stylebox_override("panel", fs)
	frame.add_child(room)
	_content.add_child(frame)
	# 2026-11-25 開發者：下面的家具清單太擠、拖不動 → 小屋畫面固定在上面，
	# 動作列、主題、家具清單整塊放進同一個捲動區（重畫同一個空間時保留捲到的位置，例如買完家具）
	var page := ScrollContainer.new()
	page.size_flags_vertical = Control.SIZE_EXPAND_FILL
	page.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(page)
	var body := VBoxContainer.new()
	body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 12)
	page.add_child(body)
	var sv := _cabin_scroll if keep_scroll else 0
	_cabin_scroll = sv
	body.resized.connect(func() -> void: page.set_deferred("scroll_vertical", sv), CONNECT_ONE_SHOT)
	page.get_v_scroll_bar().value_changed.connect(func(v: float) -> void: _cabin_scroll = int(v))
	if _cabin_edit:
		room.edit_mode = true
		room.edit_item = _edit_item
		room.layout_edited.connect(func() -> void: SaveData.save_data())
		_layout_panel(body, room)
		return
	# 動作列：釣魚、音樂盒、拍照、相簿、擺放（2026-11-25 開發者：拜訪朋友等有伺服器再做，先拿掉「好友」）
	var acts := GridContainer.new()  # 超過 4 個按鈕時排成兩排（英文一排六個字太小，2026-11-25）
	acts.add_theme_constant_override("h_separation", 8)
	acts.add_theme_constant_override("v_separation", 8)
	# 2026-12-08 開發者：動作按鈕原本一顆一個粉彩色、沒有主次 → 只有「採收」和「委託有事」上色，其他同一個底色
	var act_specs := []
	if _cabin_area == "out":
		# 2026-12-01 收斂入口：採收、營火料理、信箱、營火之夜都在屋外營地
		var ripe_n := (room.growth_ripe as Array).size()
		if ripe_n > 0:
			act_specs.append([tr("採收 %d") % ripe_n, _harvest_all, Color("#d9f0c4")])
		# 2026-12-08 開發者：營火料理＋信箱＋訪客合成一顆「今日委託」（有新信或東西夠交時變色）
		var unread := int(st.data["visitors"]["unread"])
		var req_hot: bool = unread > 0 or Visitors.can_deliver(st, SaveData.today()) or (bool(Visitors.state(st, SaveData.today())["done"]) and not bool(Visitors.state(st, SaveData.today())["claimed"]))
		act_specs.append([Ui.short("今日委託") + (" (%d)" % unread if unread > 0 else ""), forest.show_request, Ui.DANGER if req_hot else Ui.PANEL])
		var nl: String = forest.night_label()
		if nl != "":
			act_specs.append([nl, forest.start_night, Ui.PANEL])
	if _cabin_area in ["out", "boat", "lake"] and (st.owns("pond") or _cabin_area != "out"):
		var Fishing = load("res://scripts/core/fishing.gd")
		act_specs.append([tr("釣魚 %d") % Fishing.left(st, SaveData.today()), forest.start_fishing.bind("pond" if _cabin_area == "out" else _cabin_area), Ui.PANEL])
	if st.owns("musicbox"):
		act_specs.append([tr("音樂盒"), forest.show_music, Ui.PANEL])
	act_specs.append([tr("拍照"), func(): forest.take_photo(_room), Ui.PANEL])
	if _cabin_area == "in" and st.owns("frame"):
		act_specs.append([tr("牆上掛圖"), _pick_frame_picture, Ui.PANEL])
	act_specs.append([tr("相簿"), forest.show_album, Ui.PANEL])
	if Unlocks.is_open(st, "character"):  # 2026-12-01：人物從主頁底部搬進營地
		act_specs.append([Ui.short("人物"), func() -> void:
			_mark_guide_seen("character")
			forest.show_character(), Ui.PANEL])
	if PixelUi.on() and _count_area_items(_cabin_area) > 0:  # 家具自由擺放（2026-11-25）
		act_specs.append([tr("擺放"), _start_layout, Ui.PANEL])
	var char_new: bool = Unlocks.is_open(st, "character") and not ("unlock_character" in st.data["seen_intro"])
	for spec in act_specs:
		var ab := Ui.button(spec[0], Vector2(0, 58), spec[2])
		ab.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ab.add_theme_font_size_override("font_size", 19)
		Ui.fit_button(ab, 14, true)
		ab.pressed.connect(spec[1])
		acts.add_child(ab)
		if char_new and String(spec[0]) == Ui.short("人物"):
			_add_badge(ab)  # 人物剛解鎖：紅點亮在這顆，點進去就消（主頁營地不再替它亮）
	acts.columns = act_specs.size() if act_specs.size() <= 4 else ceili(act_specs.size() / 2.0)
	body.add_child(acts)
	# 已買的小屋主題可以在這裡切換（主題在商店買）
	var owned_themes: Array = sh["themes"]
	if not owned_themes.is_empty() and _cabin_area in ["in", "out"]:
		var trow := GridContainer.new()  # 主題多了會換行，不會撐破畫面
		trow.columns = 3  # 2026-11-26：一排 5 個時「沙漠金字塔」被裁成「沙漠金字」，改一排 3 個、字太長就縮小
		trow.add_theme_constant_override("h_separation", 8)
		trow.add_theme_constant_override("v_separation", 8)
		var cur := String(sh["theme"])
		for tid in [""] + owned_themes:
			var nm := tr("原本") if tid == "" else tr(String(Products.find(tid)["name"]))
			var tb := Ui.button(nm, Vector2(0, 50), Ui.ACCENT if tid == cur else Ui.PANEL)
			tb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			tb.add_theme_font_size_override("font_size", 17)
			Ui.fit_button(tb)
			tb.pressed.connect(_set_cabin_theme.bind(tid))
			trow.add_child(tb)
		body.add_child(trow)
		# 主題家具套組：床單、地毯、椅墊、窗簾跟著主題換
		if cur != "" and Products.has_set(cur):  # 沙漠金字塔沒有家具套組（2026-11-25 開發者）
			var sid := Products.set_id(cur)
			if Products.owns(st, sid):
				body.add_child(Ui.label(tr("已套用「%s」家具套組") % tr(String(Products.find(cur)["name"])), 20, Ui.GOOD))
			else:
				var sb := Ui.button(tr("買「%s」家具套組　%s 金幣") % [tr(String(Products.find(cur)["name"])), Scoring.comma(Products.SET_PRICE)], Vector2(0, 56), Ui.PALETTE[2] if st.gold() >= Products.SET_PRICE else Ui.PANEL)
				sb.add_theme_font_size_override("font_size", 20)
				sb.pressed.connect(_buy_set.bind(sid))
				body.add_child(sb)
				# 2026-11-25：說明套組是什麼（玩家看不懂「家具套組」會換什麼）
				var sl := Ui.label(tr("床單、地毯、椅墊、窗簾換成這個花色"), 18, Ui.DIM)
				sl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
				body.add_child(sl)
	if _cabin_area in CabinItems.SCENES:
		var l := Ui.label(tr("第 %d～%d 關全部過關解鎖的風景。寵物也會來這裡散步！") % [int(CabinItems.SCENES[_cabin_area]) * 10 - 9, int(CabinItems.SCENES[_cabin_area]) * 10], 20, Ui.DIM)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		body.add_child(l)
		return
	if _cabin_area == "out":
		_camp_goal(body)
	var grid := GridContainer.new()
	grid.columns = 3
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 12)
	body.add_child(grid)
	var pic := _latest_picture()
	for it in CabinItems.in_area(_cabin_area):
		if CabinItems.source(it) in ["code", "iap"] and not SaveData.store.owns(String(it["id"])):
			continue  # 兌換碼、贊助包限定：拿到之前不出現
		grid.add_child(_shop_card(it, pic))


## 小木屋的所有空間：[id, 名稱]
func _cabin_areas() -> Array:
	var out := [["out", "營地"], ["in", "小木屋"]]
	if Garden.is_open(SaveData.store):
		out.append(["garden", "菜圃"])
	for e in Products.EXPANSIONS:
		out.append([e["area"], e["name"]])
	out.append_array([["lake", "湖邊"], ["peak", "山頂"], ["pier", "碼頭"]])
	return out


func _area_open(a: String) -> bool:
	if CabinItems.EXP_AREAS.has(a):
		return Products.owns(SaveData.store, CabinItems.EXP_AREAS[a])
	if CabinItems.SCENES.has(a):
		return _chapter_done(int(CabinItems.SCENES[a]))
	return true


## 某一章 10 關都過關了嗎
func _chapter_done(ch: int) -> bool:
	for lv in range((ch - 1) * 10 + 1, ch * 10 + 1):
		if not SaveData.is_cleared("a", lv):
			return false
	return LevelLib.count("a") >= ch * 10


## 營地的階段目標（2026-12-01）：下一個地標還差幾關；熟了幾樣可以採
func _camp_goal(body: VBoxContainer) -> void:
	var cleared: Array = SaveData.store.data["cleared"]["a"]
	var nx := CampGrowth.next_landmark(cleared)
	var txt := ""
	if nx.is_empty():
		txt = tr("所有地標都蓋好了！營地完成")
	else:
		txt = tr("地標「%s」　%d / %d 關") % [tr(String(nx["name"])), int(nx["have"]), int(nx["total"])]
	var gl := Ui.label(txt, 21, Ui.TEXT)
	gl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	body.add_child(gl)
	if not nx.is_empty():
		var bar := ProgressBar.new()
		bar.custom_minimum_size = Vector2(0, 14)
		bar.show_percentage = false
		bar.max_value = float(nx["total"])
		bar.value = float(nx["have"])
		body.add_child(bar)


## 營地右上角「？」
func _camp_rules() -> void:
	rule_sheet(tr("營地"), [
		["flower", tr("過關，營地就會長出東西")],
		["leaf", tr("冒泡泡的點一下就能採收")],
		["coin", tr("第一次過關拿金幣，用來買家具")],
		["star", tr("有星星的家具，每天有小驚喜")],
	])


## 每天一次的小驚喜：許願井、望遠鏡給一點金幣，瓶中信讀一張紙條
func _on_wonder(id: String) -> void:
	var got: Dictionary = Wonder.claim(SaveData.store, SaveData.today(), id)
	if got.is_empty():
		return
	SaveData.save_data()
	if got.has("note"):
		var dlg := [null]
		dlg[0] = Ui.overlay(self, tr("瓶中信"), tr(String(got["note"])) + "\n\n" + tr("蚯蚓魚餌") + " +1", Ui.TEXT, [[tr("收下"), func() -> void: dlg[0].queue_free(), Ui.ACCENT]])
		return
	Ui.toast(self, (tr("看到流星了！金幣 +%d") if id == "telescope" else tr("許願井送你金幣 +%d")) % int(got["gold"]))
	for l: Label in find_children("*", "Label", true, false):
		if l.has_meta("gold_badge"):
			l.text = Scoring.comma(SaveData.store.gold())


func _on_camp_tap(what: String) -> void:
	if what.begins_with("harvest:"):
		_harvest([int(what.substr(8))])
	elif what == "pond":
		forest.start_fishing()
	elif what in ["campfire", "mailbox"]:
		forest.show_request()
	elif what == "house":
		show_cabin("in")


## 信箱、營火料理、釣魚用完要回哪裡：從主頁點進來的回主頁，其他回營地
func back_from_camp(area: String = "out") -> void:
	if camp_from_home:
		camp_from_home = false
		show_main()
	else:
		show_cabin(area)


func _harvest_all() -> void:
	_harvest(CampGrowth.ripe(SaveData.store, SaveData.today()))


## 採收：收進背包（或金幣），提示採到什麼，重畫營地
func _harvest(levels: Array, back_home: bool = false) -> void:
	var got := {}
	for lv in levels:
		var y := CampGrowth.harvest(SaveData.store, int(lv), SaveData.today())
		if y.is_empty():
			continue
		got[y["id"]] = int(got.get(y["id"], 0)) + int(y["n"])
	if got.is_empty():
		return
	SaveData.save_data()
	Sfx.play("coin")
	var parts := []
	for id in got:
		if id == "gold":
			parts.append(tr("+%d 金幣") % int(got[id]))
		else:
			parts.append("%s ×%d" % [tr(load("res://scripts/core/market.gd").name_of(id)), int(got[id])])
	if back_home:  # 在主頁橫幅上直接採的：留在主頁
		show_main()
	else:
		show_cabin("out")
	Ui.toast(self, tr("採收：%s") % "、".join(parts), 2.4)


func _cabin_tab(a: String) -> void:
	if _area_open(a):
		show_cabin(a)
		return
	if CabinItems.EXP_AREAS.has(a):
		var e := Products.find(CabinItems.EXP_AREAS[a])
		Ui.toast(self, tr("「%s」要先在商店買小屋擴建（%s 金幣）") % [tr(String(e["name"])), Scoring.comma(int(e["price_gold"]))], 2.2)
	else:
		Ui.toast(self, tr("主線第 %d～%d 關全部過關後解鎖") % [int(CabinItems.SCENES[a]) * 10 - 9, int(CabinItems.SCENES[a]) * 10], 2.0)


func _buy_set(sid: String) -> void:
	if Products.buy_with_gold(SaveData.store, sid):
		SaveData.save_data()
		Sfx.play("win")
		show_cabin(_cabin_area)
		Ui.toast(self, tr("家具換上主題花色了！"))
	else:
		Ui.toast(self, tr("金幣不夠，還差 %s") % Scoring.comma(Products.SET_PRICE - SaveData.store.gold()))


func _set_cabin_theme(tid: String) -> void:
	Products.equip(SaveData.store, tid)
	SaveData.save_data()
	show_cabin(_cabin_area)


## 最近收集的像素圖（相框用）：過關編號最大的那張
## 2026-12-01 開發者：「像素畫框可以自己挑選解鎖的完美關卡顯示」→ 設定裡有挑過、而且是完美過關的關就掛那張，否則掛最新過關的
func _latest_picture() -> Array:
	var fl := int(SaveData.store.data["settings"].get("frame_level", 0))
	if fl > 0 and SaveData.store.is_perfect("a", fl):
		var fd := LevelLib.load_level("a", fl)
		var fr: Array = fd.get("picture", {}).get("rows", [])
		if not fr.is_empty():
			return fr
	var best := 0
	for lv in SaveData.store.data["cleared"]["a"]:
		best = maxi(best, int(lv))
	if best == 0:
		return []
	var d := LevelLib.load_level("a", best)
	return d.get("picture", {}).get("rows", [])


## 相框挑圖：完美過關的關卡圖（加上「最新過關」）排成格子，點一下就掛上牆
func _pick_frame_picture() -> void:
	var st = SaveData.store
	var cur := int(st.data["settings"].get("frame_level", 0))
	var grid := GridContainer.new()
	grid.columns = 4
	grid.add_theme_constant_override("h_separation", 10)
	grid.add_theme_constant_override("v_separation", 10)
	var levels := [0]
	for lv in range(1, LevelLib.count("a") + 1):
		if st.is_perfect("a", lv):
			levels.append(lv)
	for lv in levels:
		var b := Button.new()
		b.custom_minimum_size = Vector2(124, 138)
		b.focus_mode = Control.FOCUS_NONE
		var bs := Ui.card_style(Ui.ACCENT if lv == cur else Ui.PANEL, 14)
		b.add_theme_stylebox_override("normal", bs)
		b.add_theme_stylebox_override("hover", bs)
		b.add_theme_stylebox_override("pressed", bs)
		var v := VBoxContainer.new()
		v.set_anchors_preset(Control.PRESET_FULL_RECT)
		v.alignment = BoxContainer.ALIGNMENT_CENTER
		v.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(v)
		if lv == 0:
			var nl := Ui.label(tr("最新過關"), 20, Ui.TEXT)
			nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			nl.custom_minimum_size = Vector2(110, 0)
			nl.mouse_filter = Control.MOUSE_FILTER_IGNORE
			v.add_child(nl)
		else:
			var rows: Array = LevelLib.load_level("a", lv).get("picture", {}).get("rows", [])
			if not rows.is_empty():
				var pv: Control = PictureView.make(rows, floorf(96.0 / maxf(rows.size(), String(rows[0]).length())))
				pv.mouse_filter = Control.MOUSE_FILTER_IGNORE
				pv.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
				v.add_child(pv)
			var ll := Ui.label(tr("第 %d 關") % lv, 16, Ui.DIM)
			ll.mouse_filter = Control.MOUSE_FILTER_IGNORE
			v.add_child(ll)
		b.pressed.connect(func() -> void:
			st.data["settings"]["frame_level"] = lv
			SaveData.save_data()
			Sfx.play("button")
			_close_dialog()
			show_cabin(_cabin_area))
		grid.add_child(b)
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.custom_minimum_size = Vector2(560, minf(600.0, 160.0 * ceili(levels.size() / 4.0)))
	scroll.add_child(grid)
	var body := tr("選一張完美過關（托盤也清空）的圖掛在牆上。") if levels.size() > 1 else tr("還沒有完美過關的圖。過關時把托盤也清空，就能把那張圖掛上牆！")
	_dialog = Ui.overlay(self, tr("牆上掛圖"), body, Ui.ACCENT, [[tr("關閉"), _close_dialog]], scroll)


## 商店卡片：家具預覽圖＋名稱＋價格按鈕
func _shop_card(it: Dictionary, pic: Array = []) -> Control:
	var owned := SaveData.store.owns(String(it["id"]))
	var card := PanelContainer.new()
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var cs := Ui.card_style(Ui.PANEL, 18)
	cs.set_content_margin_all(8)
	card.add_theme_stylebox_override("panel", cs)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	card.add_child(v)
	var prev: Control = CabinView.new()
	prev.solo = String(it["id"])
	prev.solo_icon = true  # 像素模式：只畫家具本身（2026-11-25）
	prev.owned = [prev.solo]
	prev.frame_rows = pic if not pic.is_empty() else APictures.PICTURES[0]["rows"]
	prev.custom_minimum_size = Vector2(0, 130)
	prev.clip_contents = true
	v.add_child(prev)
	var l := Ui.label(tr(String(it["name"])), 20, Ui.TEXT)
	Ui.fit_clip(l)
	v.add_child(l)
	# 家具回饋解謎（2026-11-25）：有加成的家具寫出效果
	# 2026-12-14：每張卡重複整句太長 → 圖示＋「每關 1 次」，點一下看全文
	var Perks = load("res://scripts/core/cabin_perks.gd")
	var perk: String = Perks.desc_of(String(it["id"]))
	if perk != "":
		var pr := HBoxContainer.new()
		pr.alignment = BoxContainer.ALIGNMENT_CENTER
		pr.add_theme_constant_override("separation", 6)
		pr.add_child(load("res://scripts/ui/page_deco.gd")._icon(Perks.icon_of(String(it["id"])), 34.0))
		var pl := Ui.label(tr("每關 1 次"), 18, Ui.GOOD.darkened(0.15))
		pr.add_child(pl)
		on_tap(pr, func() -> void: Ui.toast(self, tr(perk)))
		v.add_child(pr)
	var price := int(it["price"])
	var can := SaveData.store.gold() >= price
	# 傳說家具不能用金幣買：寫出從哪裡拿（以前祭典家具會顯示「0 金幣」按了沒反應）
	var src := CabinItems.source(it)
	var fish_only := src != ""
	var how := {"fish": "釣魚才拿得到", "fest": "祭典限定", "exp": "森林探險登頂獎勵", "pass": "通行證獎勵", "code": "兌換碼限定", "iap": "贊助包限定", "story": "主線走完才拿得到"}
	var out_now: bool = SaveData.store.data["moved"].has(String(it["id"])) or String(it["id"]) in CabinItems.shown(SaveData.store.data["cabin"], SaveData.store.data["stow"])
	var btxt := tr("已擺放" if out_now else "已擁有") if owned else ((tr(String(how[src])) if fish_only else ""))
	var b := Ui.button(btxt, Vector2(0, 58), Ui.GOOD if owned else (Ui.ACCENT if can and not fish_only else Ui.PANEL))
	if not owned and not fish_only:  # 2026-12-08：價格用金幣圖示＋數字，不寫「金幣／monedas」
		b.add_child(Ui.price_tag(price, 22, Ui.ink_for(Ui.ACCENT) if can else Ui.DIM))
	b.add_theme_font_size_override("font_size", 18 if fish_only else 20)
	b.disabled = owned or not can or fish_only
	Ui.fit_button(b)  # 2026-11-25：「通行證第 10 級獎勵」太長把三欄撐寬、整頁跑版；放不下就縮字或截斷
	b.pressed.connect(_buy.bind(it))
	v.add_child(b)
	return card


func _buy(it: Dictionary) -> void:
	if SaveData.buy(String(it["id"]), int(it["price"])):
		Sfx.play("win")
		show_cabin(_cabin_area)
		if String(it["id"]) == "pond":
			# 2026-11-23 開發者問買了池塘要怎麼釣魚：直接提示
			Ui.toast(self, tr("小池塘擺好了！在「營地」按下方的「釣魚」就能釣魚（每天 5 次）"), 3.5)
		elif String(it.get("area", "in")) == "out":
			Ui.toast(self, tr("「%s」擺進營地了！") % tr(String(it["name"])))
		else:
			Ui.toast(self, tr("「%s」擺進小木屋了！") % tr(String(it["name"])))
		check_stickers()


## 檢查成就並通知新貼紙
func check_stickers() -> void:
	var got := SaveData.check_stickers()
	if not got.is_empty():
		Sfx.play("win")
		Ui.announce_stickers(self, got)


# ---------- 設定 ----------

var _settings_page := ""  # 目前在設定的哪一頁（切換開關後回同一頁）
var _account_slot: VBoxContainer  # 設定頁放 Google 帳號區塊的位置


func show_settings() -> void:
	_settings_page = ""
	_clear()
	_content.add_theme_constant_override("separation", 20)
	_header(tr("設定"), show_main)
	# 設定項目變多了，整頁可以捲動（兌換碼在最下面，以前會被擠出畫面）
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var box := VBoxContainer.new()
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	box.add_theme_constant_override("separation", 20)
	scroll.add_child(box)
	# 2026-12-15 開發者：「設定的介面優化」→ 分成幾張紙卡；六顆語言鈕收成一顆，點開再選
	var Deco = load("res://scripts/ui/page_deco.gd")
	# 音效、音樂、震動、色弱標記：和關卡中的設定視窗共用（scripts/ui/settings_panel.gd，2026-11-27）
	box.add_child(Deco.paper(load("res://scripts/ui/settings_panel.gd").new()))
	var lrow := HBoxContainer.new()
	var ll := Ui.label(tr("語言"), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	ll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	lrow.add_child(ll)
	var lb0 := Ui.button(String(I18n.NAMES.get(I18n.current, "English")) + " ›", Vector2(220, 72))
	lb0.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED  # 語言名稱永遠用原文
	lb0.pressed.connect(_pick_lang)
	lrow.add_child(lb0)
	box.add_child(Deco.paper(lrow))
	if Release.ACCOUNT:
		_account_slot = VBoxContainer.new()
		_account_slot.add_child(_account_box())
		box.add_child(Deco.paper(_account_slot))
	box.add_child(Deco.paper(forest.redeem_row()))
	# 2026-12-08：遊戲說明、更多設定、致謝收成一排次要按鈕（原本每項都是滿版大按鈕，整頁像表單）
	var links := HBoxContainer.new()
	links.add_theme_constant_override("separation", 10)
	for spec in [[tr("遊戲說明"), show_help], [tr("更多設定"), show_settings_more], [Ui.short("致謝與授權"), show_credits]]:
		var lb := Ui.button(spec[0], Vector2(0, 64), Ui.PANEL)
		lb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lb.add_theme_font_size_override("font_size", 22)
		Ui.fit_button(lb, 14, true)
		lb.pressed.connect(spec[1])
		links.add_child(lb)
	box.add_child(links)
	if _trial_on():
		var tb := Ui.button("試做關卡（開發用）", Vector2(0, 76), Ui.PANEL)
		tb.pressed.connect(show_trial)
		box.add_child(tb)


## 更多設定（2026-12-08 開發者：時間提醒與方塊音色放進二級頁）：方塊音色、季節與天氣、時間提醒
func show_settings_more() -> void:
	_settings_page = "more"
	_clear()
	_content.add_theme_constant_override("separation", 20)
	_header(tr("更多設定"), show_settings)
	var box := VBoxContainer.new()
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	box.add_theme_constant_override("separation", 20)
	_content.add_child(box)
	var st: Dictionary = SaveData.store.data["settings"]
	var sounds: VBoxContainer = load("res://scripts/ui/settings_panel.gd").new()
	sounds.mode = "sounds"
	var Deco = load("res://scripts/ui/page_deco.gd")
	box.add_child(Deco.paper(sounds))
	var rows := VBoxContainer.new()
	rows.add_theme_constant_override("separation", 16)
	box.add_child(Deco.paper(rows))
	# 季節與天氣自動變化（原本樣子的小屋才看得到）
	var srow := HBoxContainer.new()
	var sl := Ui.label(tr("季節與天氣"), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	sl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	srow.add_child(sl)
	var son := bool(st.get("seasons", true))
	var sbtn := Ui.switch_button(son)
	sbtn.pressed.connect(_toggle_setting.bind("seasons"))
	srow.add_child(sbtn)
	rows.add_child(srow)
	# 時間提醒：下班時間不提醒；休息時間每 10 分鐘提醒一次（2026-11-23）
	var prow := HBoxContainer.new()
	prow.add_theme_constant_override("separation", 12)
	var pl := Ui.label(tr("時間提醒"), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	pl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	prow.add_child(pl)
	for spec in [["offwork", "不提醒"], ["break", "每 10 分鐘"]]:
		var pb := Ui.button(tr(spec[1]), Vector2(170, 76), Ui.ACCENT if BreakTimer.mode() == spec[0] else Ui.PANEL)
		pb.add_theme_font_size_override("font_size", 24)
		pb.pressed.connect(_set_play_mode.bind(spec[0]))
		prow.add_child(pb)
	rows.add_child(prow)
	_add_privacy_rows(box)


# ---------- 隱私與線上（2026-12-09 上架前：Google Play 要求能關掉資料收集、能在遊戲內刪除線上資料、要有隱私權政策） ----------

func _add_privacy_rows(box: VBoxContainer) -> void:
	if not OnlineConfig.ready():
		return
	var orow := HBoxContainer.new()
	var ol := Ui.label(tr("線上排行與匿名統計"), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	ol.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ol.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	orow.add_child(ol)
	var on := not Leaderboard.online_off()
	var obtn := Ui.switch_button(on)
	obtn.pressed.connect(_toggle_online)
	orow.add_child(obtn)
	var card := VBoxContainer.new()
	card.add_theme_constant_override("separation", 10)
	card.add_child(orow)
	box.add_child(load("res://scripts/ui/page_deco.gd").paper(card))
	var od := Ui.label(tr("會上傳通關時間、暱稱與遊玩統計"), 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	od.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	card.add_child(od)
	var brow := HBoxContainer.new()
	brow.add_theme_constant_override("separation", 12)
	var pb := Ui.button(tr("隱私權政策"), Vector2(0, 76), Ui.PANEL)
	pb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	pb.add_theme_font_size_override("font_size", 24)
	pb.pressed.connect(func() -> void: OS.shell_open(OnlineConfig.PRIVACY_URL))
	brow.add_child(pb)
	var db := Ui.button(tr("刪除線上紀錄"), Vector2(0, 76), Ui.PANEL)
	db.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	db.add_theme_font_size_override("font_size", 24)
	db.add_theme_color_override("font_color", Ui.DANGER)
	db.pressed.connect(_confirm_delete_online)
	brow.add_child(db)
	card.add_child(brow)
	# 歐洲等地區：讓玩家重新選擇廣告同意（AdMob／Google 規定要有入口；其他地區不顯示）
	if AdManager.privacy_options_required():
		var ab := Ui.button(tr("廣告隱私選項"), Vector2(0, 76), Ui.PANEL)
		ab.add_theme_font_size_override("font_size", 24)
		ab.pressed.connect(AdManager.show_privacy_options)
		box.add_child(ab)


func _toggle_online() -> void:
	Leaderboard.set_online(Leaderboard.online_off())
	show_settings_more()


func _confirm_delete_online() -> void:
	var linked := tr("雲端存檔和 Google 綁定也會一起刪除。") + "\n\n" if Account.is_signed_in() else ""
	var body := linked + tr("伺服器上你的訪客代碼、暱稱、排行成績與遊玩統計會全部刪除，無法復原。") + "\n\n" + tr("這支手機上的關卡進度、金幣與收藏不受影響。刪除後會自動關閉上傳。")
	_close_dialog()
	_dialog = Ui.overlay(self, tr("刪除線上紀錄？"), body, Ui.DANGER, [[tr("取消"), _close_dialog], [tr("刪除"), _do_delete_online]])


func _do_delete_online() -> void:
	_close_dialog()
	Ui.toast(self, tr("刪除中……"))
	var r: Dictionary = await Leaderboard.delete_online_data()
	if not is_inside_tree():
		return
	if r["ok"]:
		Ui.toast(self, tr("線上紀錄已刪除"))
	elif String(r["reason"]) == "offline":
		Ui.toast(self, tr("連不上伺服器，請稍後再試"))
	else:
		Ui.toast(self, tr("伺服器暫時無法刪除，請稍後再試"))
	if _settings_page == "more":
		show_settings_more()


# ---------- 試做關卡（2026-11-30 開發者：「先試做重力」；只有網址帶 ?trial 或除錯版才看得到，給開發者試玩用）----------

const TRIAL_DIR := "res://levels/trial/"


func _trial_on() -> bool:
	if OS.is_debug_build():
		return true
	if OS.has_feature("web"):
		var q := String(JavaScriptBridge.eval("location.search", true))
		return q.contains("trial") or q.contains("combo")
	return false


func show_trial() -> void:
	_clear()
	_content.add_theme_constant_override("separation", 16)
	_header("試做關卡", show_settings)
	var box := _scroll_box()
	box.add_child(_wrap_label("還沒放進主線的試做關卡。玩完請告訴 Claude 感想。", 22, Ui.DIM))
	# 2026-12-13：連消改版（串滑出、連鎖、連擊）全部成為正式規則，試玩旗標開關撤掉
	var files := Array(DirAccess.get_files_at(TRIAL_DIR))
	files.sort()
	for f in files:
		if not String(f).ends_with(".json"):
			continue
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(TRIAL_DIR + String(f)))
		var name := String(d.get("picture", {}).get("name", f))
		var b := Ui.button(name, Vector2(0, 84), Ui.ACCENT)
		b.pressed.connect(func() -> void:
			Session.custom = {"level": d, "name": name, "trial": true}
			get_tree().change_scene_to_file("res://scenes/game_a.tscn"))
		box.add_child(b)
		box.add_child(_wrap_label(String(d.get("trial", "")), 20, Ui.DIM))


# ---------- 致謝與授權（2026-11-25：OFL 字型與 Godot 的授權聲明） ----------

func show_credits() -> void:
	_clear()
	_content.add_theme_constant_override("separation", 20)
	_header(tr("致謝與授權"), show_settings)
	var box := _scroll_box()
	box.add_child(_wrap_label(tr("感謝這些工具與素材，讓方塊露營得以完成。"), 22, Ui.DIM))
	for i in Credits.ENTRIES.size():
		var e: Dictionary = Credits.ENTRIES[i]
		var card := PanelContainer.new()
		card.add_theme_stylebox_override("panel", Ui.card_style(Ui.PANEL, 18))
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 6)
		card.add_child(v)
		v.add_child(_wrap_label(tr(String(e["title"])), 20, Ui.DIM))
		v.add_child(_wrap_label(String(e["name"]), 28, Ui.TEXT))
		v.add_child(_wrap_label(tr(String(e["credit"])), 20, Ui.TEXT))
		if String(e["license"]) != "":
			v.add_child(_wrap_label(String(e["license"]), 20, Ui.ACCENT))
		if String(e["license_file"]) != "":
			var b := Ui.button(tr("查看授權全文"), Vector2(0, 68), Ui.BG2)
			b.add_theme_font_size_override("font_size", 22)
			b.pressed.connect(show_license.bind(i))
			v.add_child(b)
		box.add_child(card)


func show_license(i: int) -> void:
	var e: Dictionary = Credits.ENTRIES[i]
	_clear()
	_content.add_theme_constant_override("separation", 20)
	_header(String(e["name"]), show_credits)
	var box := _scroll_box()
	box.add_theme_constant_override("separation", 14)
	var text := Credits.license_text(String(e["license_file"]))
	if text == "":
		text = tr("找不到授權全文")
	# 全文很長（Godot 的第三方授權有好幾萬字）：一段一個 Label，避免單一 Label 太大
	for para in text.split("\n\n", false):
		var l := _wrap_label(para.strip_edges(), 18, Ui.TEXT)
		l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		box.add_child(l)


func _scroll_box() -> VBoxContainer:
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var box := VBoxContainer.new()
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	box.add_theme_constant_override("separation", 16)
	scroll.add_child(box)
	return box


func _wrap_label(text: String, size: int, color: Color) -> Label:
	var l := Ui.label(text, size, color, HORIZONTAL_ALIGNMENT_LEFT)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return l


## 設定頁的 Google 帳號區塊（2026-11-25，2026-12-13 接上伺服器）：綁定後存檔自動備份，換手機登入同一個帳號就能讀回
func _account_box() -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	var desc := ""
	if not Account.is_signed_in():
		desc = tr("登入失效了，請重新綁定，雲端的存檔還在") if Account.link_lost() else tr("自動備份，換手機也能讀回")
		var b := Ui.button(tr("綁定 Google 帳號"), Vector2(0, 84), Ui.ACCENT)
		b.pressed.connect(_bind_google)
		v.add_child(b)
	else:
		desc = tr("已綁定：%s") % Account.player_name() + "\n"
		var at := Account.last_backup()
		if at == 0:
			desc += tr("還沒備份")
		else:
			desc += tr("上次備份：%s") % _local_time(at)
			if not Account.up_to_date():
				desc += "　" + tr("有新進度，連線後會自動備份")
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 12)
		for spec in [["立刻備份", _cloud_upload, Ui.ACCENT], ["從雲端讀回", _cloud_fetch, Ui.PANEL], ["登出", _confirm_sign_out, Ui.PANEL]]:
			var cb := Ui.button(tr(String(spec[0])), Vector2(0, 76), spec[2])
			cb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			cb.add_theme_font_size_override("font_size", 24)
			Ui.fit_button(cb, 14, true)
			cb.pressed.connect(spec[1])
			row.add_child(cb)
		v.add_child(row)
	if Account.is_mock():
		desc += "\n" + tr("（電腦上是模擬帳號，雲端存檔放在本機）")
	var dl := Ui.label(desc, 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
	dl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(dl)
	return v


func _local_time(unix: int) -> String:
	return Time.get_datetime_string_from_unix_time(unix + int(Time.get_time_zone_from_system()["bias"]) * 60, true).substr(0, 16)


## 帳號狀態變了：只換設定頁的那一塊，捲動位置不動
func _refresh_account_box() -> void:
	if is_instance_valid(_account_slot) and not _account_slot.is_queued_for_deletion():
		for c in _account_slot.get_children():
			c.queue_free()
		_account_slot.add_child(_account_box())


func _bind_google() -> void:
	Ui.toast(self, tr("正在打開 Google 登入頁……"))
	Account.sign_in()


func _on_sign_in_result(result: String) -> void:
	match result:
		"done":
			if Account.waiting.is_empty():  # 有兩份存檔要選時，選擇視窗已經開了
				Ui.toast(self, tr("綁定好了！存檔會自動備份到雲端"))
		"cancel":
			Ui.toast(self, tr("已取消綁定"))
		"offline":
			Ui.toast(self, tr("連不上伺服器，請稍後再試"))
		_:
			Ui.toast(self, tr("沒有綁定成功，請稍後再試"))


func _cloud_upload() -> void:
	var ok: bool = await Account.backup()
	if is_inside_tree() and Account.waiting.is_empty():
		Ui.toast(self, tr("存檔已經備份到雲端") if ok else tr("備份失敗，請稍後再試"))


func _cloud_fetch() -> void:
	var r: Dictionary = await Account.fetch()
	if not is_inside_tree():
		return
	if not r["ok"]:
		Ui.toast(self, tr("連不上伺服器，請稍後再試"))
	elif not r["found"]:
		Ui.toast(self, tr("雲端還沒有存檔"))
	else:
		_close_dialog()
		_dialog = Ui.overlay(self, tr("從雲端讀回存檔？"), _compare_text(r["cloud"]["summary"]) + "\n\n" + tr("讀回後，這支手機的進度會被雲端存檔取代。"),
			Ui.ACCENT, [[tr("讀回"), _use_cloud.bind(r["cloud"], r["rev"]), Ui.ACCENT], [tr("取消"), _close_dialog]])


## 兩邊的進度並排，讓玩家比較
func _compare_text(there: Dictionary) -> String:
	var here := CloudSave.summary(SaveData.store)
	var fmt := tr("過了 %d 關・總分 %s・金幣 %s")
	return tr("雲端存檔（%s）：") % _local_time(int(there["saved_at"])) + "\n" + fmt % [int(there["cleared"]), _comma(int(there["score"])), _comma(int(there["gold"]))] \
		+ "\n\n" + tr("這支手機：") + "\n" + fmt % [int(here["cleared"]), _comma(int(here["score"])), _comma(int(here["gold"]))]


## 雲端有別支手機的進度：這支沒有新進度就直接換過去，兩邊都有就請玩家選
func _on_cloud_waiting() -> void:
	if Account.waiting.is_empty():
		return
	var w: Dictionary = Account.waiting
	if String(w["action"]) == "adopt" and Account.still_safe_to_adopt():
		_use_cloud(w["cloud"], w["rev"])
		return
	_close_dialog()
	_dialog = Ui.overlay(self, tr("要用哪一份存檔？"), _compare_text(w["cloud"]["summary"]) + "\n\n" + tr("兩邊都有新進度，沒選的那一份會被取代。"),
		Ui.ACCENT, [[tr("用雲端存檔"), _use_cloud.bind(w["cloud"], w["rev"])], [tr("用這支手機的"), _keep_local.bind(w["rev"])]])


func _use_cloud(cloud: Dictionary, rev: int) -> void:
	_close_dialog()
	if not Account.use_cloud(cloud, rev):
		Ui.toast(self, tr("讀回失敗，存檔沒有變動"))
		return
	Session.menu_toast = tr("已經讀回雲端存檔")
	get_tree().reload_current_scene()  # 造型、主題、相框都跟著新的存檔重新套用


func _keep_local(rev: int) -> void:
	_close_dialog()
	var ok: bool = await Account.keep_local(rev)
	if is_inside_tree() and Account.waiting.is_empty():
		Ui.toast(self, tr("存檔已經備份到雲端") if ok else tr("備份失敗，請稍後再試"))


func _confirm_sign_out() -> void:
	_close_dialog()
	_dialog = Ui.overlay(self, tr("在這支手機登出？"), tr("手機上的進度和雲端存檔都會留著，只是不再自動備份。"),
		Ui.ACCENT, [[tr("登出"), _do_sign_out], [tr("取消"), _close_dialog]])


func _do_sign_out() -> void:
	_close_dialog()
	var ok: bool = await Account.sign_out()
	if is_inside_tree() and Account.waiting.is_empty():
		Ui.toast(self, tr("已登出") if ok else tr("最新進度還沒備份，請連線後再登出"))


func _set_play_mode(m: String) -> void:
	BreakTimer.set_mode(m)
	show_settings_more()
	if m == "break":
		Ui.toast(self, tr("好的，每玩 10 分鐘會提醒你休息一下"))


## 選語言：六個語言的原文名稱
func _pick_lang() -> void:
	_close_dialog()
	var langs := GridContainer.new()
	langs.columns = 2
	langs.add_theme_constant_override("h_separation", 12)
	langs.add_theme_constant_override("v_separation", 12)
	for code in I18n.LANGS:
		var b := Ui.button(I18n.NAMES[code], Vector2(246, 84), Ui.ACCENT if code == I18n.current else Ui.PANEL)
		b.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
		b.pressed.connect(_set_lang.bind(code))
		langs.add_child(b)
	_dialog = Ui.overlay(self, tr("語言"), "", Ui.TEXT, [[tr("取消"), _close_dialog]], langs)


func _set_lang(code: String) -> void:
	_close_dialog()
	I18n.set_language(code)
	show_settings()


func _toggle_setting(key: String) -> void:
	var st: Dictionary = SaveData.store.data["settings"]
	var def := false if key == "colorblind" else true
	st[key] = not bool(st.get(key, def))
	ABoardView.colorblind = bool(st.get("colorblind", false))
	SaveData.save_data()
	Sfx.refresh_music()
	if _settings_page == "more":
		show_settings_more()
	else:
		show_settings()


# ---------- 每日挑戰 ----------

## 今天的每日挑戰關卡（第一次進入時產生，之後用快取）
func _today_level() -> Dictionary:
	var today := Dates.today_utc()
	if Session.daily_cache.get("date", "") != today:
		Session.daily_cache = {"date": today, "level": Daily.make(today)}
	return Session.daily_cache["level"]


## 每日挑戰的關卡要跑生成器＋解題器，在主執行緒算會卡住畫面（2026-11-23 開發者反映點了會卡）。
## 進主選單就在背景執行緒先算好；點進去時還沒好就顯示「準備中」，算完自動顯示。
static var _daily_task := -1
static var _daily_box := {}


func _prewarm_daily() -> void:
	var today := Dates.today_utc()
	if Session.daily_cache.get("date", "") == today or _daily_task >= 0:
		return
	var box := {"date": today}
	_daily_box = box
	_daily_task = WorkerThreadPool.add_task(func(): box["level"] = Daily.make(today))


## 等背景算完（每一幀檢查一次），把結果放進快取
func _await_daily() -> void:
	_prewarm_daily()
	while _daily_task >= 0 and not WorkerThreadPool.is_task_completed(_daily_task):
		await get_tree().process_frame
	if _daily_task >= 0:
		WorkerThreadPool.wait_for_task_completion(_daily_task)
		_daily_task = -1
		if _daily_box.has("level"):
			Session.daily_cache = {"date": _daily_box["date"], "level": _daily_box["level"]}


var _on_daily_page := false


func show_daily() -> void:
	help_once.call_deferred("daily")  # 第一次打開跳說明卡（2026-11-30）
	_clear()
	(func(): Ui.wrap_long(_content, 560)).call_deferred()  # 外文長句換行，不撐寬整頁（2026-11-26）
	_content.add_theme_constant_override("separation", 18)
	_header(tr("每日挑戰"), show_main)
	# 2026-12-14 開發者：「文字量還是很多」→ 計分、獎牌、次數規則收進右上角「？」，本頁只留圖示和短字
	add_ask(_daily_rules)
	var today := Dates.today_utc()
	if Session.daily_cache.get("date", "") != today:
		# 關卡還在背景產生：先顯示準備中，好了自動換成正式畫面
		_content.add_child(Ui.label(tr("今天的關卡準備中…"), 26, Ui.DIM))
		_on_daily_page = true
		await _await_daily()
		if _on_daily_page and is_inside_tree():
			show_daily()
		return
	var rec := SaveData.store.daily_record(today)
	# 內容放進可以捲動的區塊，螢幕矮或字多時不會擠爆
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var box := VBoxContainer.new()
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	box.add_theme_constant_override("separation", 16)
	scroll.add_child(box)
	var lv := _today_level()
	if lv.is_empty():
		box.add_child(Ui.label(tr("今天的關卡產生失敗，請稍後再試"), 26, Ui.DANGER))
		return
	# 2026-11-25：今日規則（每天主打一種特殊方塊）＋獎牌目標，讓每日挑戰有自己的玩法和目標
	var rule := Daily.rule_of(today)
	var rc := PanelContainer.new()
	var rsb := Ui.card_style(Color("#fde7cf"), 22)
	rsb.set_content_margin_all(16)
	rc.add_theme_stylebox_override("panel", rsb)
	var rv := VBoxContainer.new()
	rv.add_theme_constant_override("separation", 4)
	rc.add_child(rv)
	rv.add_child(Ui.label(tr(String(rule["name"])), 36, Ui.TEXT))
	var rd := Ui.label(tr(String(rule["desc"])), 24, Ui.DIM)
	rd.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	rv.add_child(rd)
	box.add_child(rc)
	var cc := CenterContainer.new()
	var rows: Array = lv["picture"]["rows"]
	cc.add_child(PictureView.make(rows, floorf(240.0 / maxf(rows.size(), String(rows[0]).length())), rec.is_empty()))
	box.add_child(cc)
	if not rec.is_empty():
		box.add_child(Ui.label(tr("「%s」　%s 分") % [tr(String(lv["picture"]["name"])), _comma(int(rec["score"]))], 28, Ui.GOOD))
		box.add_child(Ui.label(Daily.describe(int(rec["score"])), 22, Ui.DIM))
	var left := SaveData.store.daily_tries_left(today)
	var play_txt := (tr("開始挑戰") if rec.is_empty() else tr("再玩一次（練習）")) + tr("　剩 %d 次") % left
	var play := Ui.button(play_txt if left > 0 else tr("今天的機會用完了，明天再來"), Vector2(0, 96), Ui.ACCENT if left > 0 else Ui.PANEL)
	play.disabled = left <= 0
	play.pressed.connect(_start_daily)
	box.add_child(play)
	box.add_child(_daily_gifts(not rec.is_empty()))
	box.add_child(_daily_stamps(today))
	var streak := SaveData.store.current_streak(today)
	var reward_in := SaveStore_STREAK_EVERY - streak % SaveStore_STREAK_EVERY
	box.add_child(Ui.label(tr("連續 %d 天　再 %d 天領道具") % [streak, reward_in], 24, Ui.TEXT))
	box.add_child(_calendar(today))
	var lb := Ui.button(tr("排行榜") if Release.ONLINE else tr("我的紀錄"), Vector2(0, 80))
	lb.pressed.connect(show_leaderboard.bind(LB.DAILY))
	box.add_child(lb)


const SaveStore_STREAK_EVERY := 7
const DailyBonus = preload("res://scripts/core/daily_bonus.gd")


const STAMP_ICONS := {5: "coin", 10: "bait_gold", 15: "star_sand", 20: "carved_bird"}


## 第一次完成送什麼：圖示＋短字（今日好運的探險、釣魚次數，通行證經驗）
func _daily_gifts(done: bool) -> Control:
	var Deco = load("res://scripts/ui/page_deco.gd")
	var row := HFlowContainer.new()
	row.alignment = FlowContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("h_separation", 8)
	row.add_theme_constant_override("v_separation", 8)
	var head := Ui.label(tr("已領取") if done else tr("完成送"), 24, Ui.GOOD if done else Ui.TEXT)
	head.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var gifts := [["tower", tr("探險 +%d") % DailyBonus.LUCK_EXP], ["trout", tr("釣魚 +%d") % DailyBonus.LUCK_FISH]]
	if Unlocks.is_open(SaveData.store, "pass"):
		gifts.append(["star", tr("經驗 +%d") % SeasonPass.XP_DAILY])
	for g in gifts:
		row.add_child(Deco.chip(String(g[0]), String(g[1]), Color("#e3f2d3") if done else PixelUi.PAPER, 40.0))
	if I18n.current in ["zh", "cn"]:  # 中文字短，標題和標籤同一排；外文標題放上面，標籤才不會折行落單
		row.add_child(head)
		row.move_child(head, 0)
		return row
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	v.add_child(head)
	v.add_child(row)
	return v


## 本月集章卡：20 格，5／10／15／20 格直接畫出獎勵，點一下看完整內容
func _daily_stamps(today: String) -> Control:
	var Deco = load("res://scripts/ui/page_deco.gd")
	var n := DailyBonus.stamps(SaveData.store, today)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	v.add_child(Ui.label(tr("本月集章 %d / %d") % [mini(n, 20), 20], 24, Ui.TEXT))
	var grid := GridContainer.new()
	grid.columns = 10
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 8)
	for k in range(1, 21):
		var prize: bool = STAMP_ICONS.has(k)
		var cell := PanelContainer.new()
		cell.custom_minimum_size = Vector2(54, 54)
		var face := Color("#ffedbd") if prize else Color("#fff8ec")
		var sb: StyleBox = PixelUi.box(face, "plain", 0, false, Color("#c9962a") if prize else Color("#c8b898")) if PixelUi.on() else Ui.card_style(face, 8)
		sb.set_content_margin_all(4)
		cell.add_theme_stylebox_override("panel", sb)
		cell.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		cell.mouse_filter = Control.MOUSE_FILTER_PASS  # 不擋頁面捲動
		if k <= n:
			cell.add_child(Deco._icon("stamp", 46))
		elif prize:
			cell.add_child(Deco._icon(String(STAMP_ICONS[k]), 46))
		if prize:
			on_tap(cell, _stamp_prize.bind(k))
		grid.add_child(cell)
	var cc := CenterContainer.new()
	cc.add_child(grid)
	v.add_child(cc)
	return Deco.paper(v, Color("#fdf3e0"))


func _stamp_prize(need: int) -> void:
	for s in DailyBonus.STAMPS:
		if int(s[0]) == need:
			Ui.toast(self, tr("集滿 %d 個章：%s") % [need, DailyBonus.reward_text(s[1])])


## 右上角「？」：獎牌門檻與規則
func _daily_rules() -> void:
	var Deco = load("res://scripts/ui/page_deco.gd")
	var rows := []
	for m in [[1, 3900, 300], [2, 3800, 200], [3, 3500, 100]]:
		rows.append([Deco.medal(int(m[0]), 60), tr("%d 分") % int(m[1]), str(int(m[2])), "coin"])
	rule_sheet(tr("怎麼算分"), rows, tr("愛心多、拆得快，分數就高。\n每天 3 次，不能用道具。\n只記第一次完成的成績。"))


## 本月月曆（UTC），完成的日子打勾
func _calendar(today: String) -> Control:
	var grid := GridContainer.new()
	grid.columns = 7
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	for w in [tr("日"), tr("一"), tr("二"), tr("三"), tr("四"), tr("五"), tr("六")]:
		var l := Ui.label(w, 20, Ui.DIM)
		l.custom_minimum_size = Vector2(86, 28)
		grid.add_child(l)
	var first := today.substr(0, 8) + "01"
	for k in Dates.weekday(first):
		grid.add_child(Control.new())
	var d := first
	while d.substr(0, 7) == today.substr(0, 7):
		var drec: Dictionary = SaveData.store.daily_record(d)
		var done := not drec.is_empty()
		var col := Ui.GOOD if done else (Ui.ACCENT if d == today else Ui.PANEL)
		var mark := "✓"
		if done:  # 獎牌：金、銀、銅（2026-11-25）
			var sc := int(drec.get("score", 0))
			if sc >= 3900:
				col = Color("#e0a82e")
				mark = tr("金")
			elif sc >= 3800:
				col = Color("#9aa8b4")
				mark = tr("銀")
			elif sc >= 3500:
				col = Color("#c07a45")
				mark = tr("銅")
		var p := PanelContainer.new()
		var sb := StyleBoxFlat.new()
		sb.anti_aliasing = false  # 像素風：不要平滑邊緣
		sb.bg_color = col if (done or d == today) else Ui.BG2
		sb.set_corner_radius_all(10)
		p.add_theme_stylebox_override("panel", sb)
		p.custom_minimum_size = Vector2(86, 46)
		var l := Ui.label((mark if done else str(int(d.substr(8)))), 22, Ui.BG if (done or d == today) else Ui.DIM)
		Ui.fit_clip(l)  # 英、西文的獎牌字比格子寬，會把整頁撐開
		p.add_child(l)
		grid.add_child(p)
		d = Dates.add_days(d, 1)
	var cc := CenterContainer.new()
	cc.add_child(grid)
	return cc


func _start_daily() -> void:
	# 停在每日頁面時跨過 UTC 午夜（台灣早上 8 點）：快取是昨天的，改回頁面走背景產生，不在主執行緒卡住
	if Session.daily_cache.get("date", "") != Dates.today_utc():
		show_daily()
		return
	var lv := _today_level()
	if lv.is_empty():
		return
	Session.daily = {"date": Dates.today_utc(), "level": lv}
	get_tree().change_scene_to_file("res://scenes/game_a.tscn")


# ---------- 排行榜 ----------

func show_leaderboard(board_id: String) -> void:
	if not Release.ONLINE:
		_show_records()
		return
	_clear()
	_content.add_theme_constant_override("separation", 16)
	_header(tr("排行榜"), show_main)
	# 先把本機的總星數同步上去（只會保留最佳成績）
	Leaderboard.submit(LB.TOTAL, SaveData.store.total_score())
	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 10)
	for key in LB.BOARDS:
		var b := Ui.button(LB.BOARDS[key]["name"], Vector2(0, 72), Ui.ACCENT if key == board_id else Ui.PANEL)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.add_theme_font_size_override("font_size", 26)
		b.pressed.connect(show_leaderboard.bind(key))
		tabs.add_child(b)
	_content.add_child(tabs)
	var today := Dates.today_utc()
	var week: String = load("res://scripts/core/expedition.gd").week_of(today)
	var sub := {LB.DAILY: tr("今天（%s UTC）") % today, LB.TOTAL: tr("全部時間・主線＋推動模式每關最佳分數加總"), LB.ENDLESS: tr("本週（%s 起）・無限模式最高分") % week}
	_content.add_child(Ui.label(String(sub.get(board_id, "")), 22, Ui.DIM))
	var r: Dictionary = await Leaderboard.load_board(board_id, today if board_id == LB.DAILY else (week if board_id == LB.ENDLESS else ""))
	if not is_inside_tree():
		return
	if not r["signed_in"]:
		_content.add_child(Ui.label(tr("登入 Google Play 遊戲以查看排名"), 28, Ui.TEXT))
		var si := Ui.button(tr("登入"), Vector2(0, 88), Ui.ACCENT)
		si.pressed.connect(_sign_in_and_show.bind(board_id))
		_content.add_child(si)
		return
	if not r["me"].is_empty():
		_content.add_child(Ui.label(tr("你的名次：第 %d 名（共 %d 人）") % [r["me"]["rank"], r["total"]], 26, Ui.TEXT))
	else:
		_content.add_child(Ui.label(tr("你還沒有成績") + (tr("，完成今天的每日挑戰就會上榜") if board_id == LB.DAILY else ""), 24, Ui.DIM))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 6)
	scroll.add_child(list)
	var shown_me := false
	# 2026-11-25：前三名站上頒獎台（金銀銅獎牌），之後一列一列
	var entries: Array = r["entries"]
	var PageDeco = load("res://scripts/ui/page_deco.gd")
	if entries.size() >= 3:
		list.add_child(PageDeco.podium(entries.slice(0, 3), _comma))
	for k in entries.size():
		var e: Dictionary = entries[k]
		if k >= 3 or entries.size() < 3:
			list.add_child(_lb_row(e, board_id))
		shown_me = shown_me or e["me"]
	if not shown_me and not r["me"].is_empty():
		list.add_child(Ui.label("⋯", 24, Ui.DIM))
		list.add_child(_lb_row({"rank": r["me"]["rank"], "name": tr("你"), "score": r["me"]["score"], "me": true}, board_id))
	if Leaderboard.is_mock():
		_content.add_child(Ui.label(tr("（電腦上的模擬排行榜：其他玩家是假資料）"), 20, Ui.DIM))


## 精簡版（Release.ONLINE = false）的「我的紀錄」：只有自己的成績，不顯示電腦上模擬排行榜的假玩家
func _show_records() -> void:
	if ScenePages.look["records"] != "" and PixelUi.on():
		ScenePages.new(self).show_records()
		return
	help_once.call_deferred("records")  # 第一次打開跳說明卡（2026-11-30）
	_clear()
	_content.add_theme_constant_override("separation", 16)
	_header(tr("我的紀錄"), show_main)
	var st = SaveData.store
	var today := Dates.today_utc()
	var dr: Dictionary = st.daily_record(today)
	var dd: Dictionary = st.data["daily"]
	var e: Dictionary = st.data["endless"]
	var week: String = load("res://scripts/core/expedition.gd").week_of(today)
	var wb := int(e.get("week_best", 0)) if String(e.get("week", "")) == week else 0
	var today_txt := (tr("%s 分") % _comma(int(dr.get("score", 0)))) if not dr.is_empty() else tr("還沒完成")
	var n_a := LevelLib.count("a")
	var rows := [
		[tr("主線關卡"), [tr("已過關 %d / %d　★ %d / %d") % [Unlocks.cleared_count(st), n_a, st.total_stars("a"), n_a * 3], tr("完美通關 %d 關") % st.perfect_count("a")]],
		[tr("每日挑戰"), [tr("今天：%s") % today_txt, tr("連續 %d 天・最長 %d 天") % [int(dd.get("streak", 0)), int(dd.get("best_streak", 0))]]],
		[tr("總分"), [tr("%s 分") % _comma(st.total_score()), tr("全部時間・每關最佳分數加總")]],
		[tr("無限模式"), [tr("本週最佳 %s 分") % _comma(wb), tr("歷史最佳 %s 分・玩了 %d 局") % [_comma(int(e.get("best", 0))), int(e.get("games", 0))]]],
	]
	var PageDeco = load("res://scripts/ui/page_deco.gd")
	for r in rows:
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 4)
		v.add_child(Ui.label(r[0], 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		for line in r[1]:
			var l := Ui.label(line, 22, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
			l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			v.add_child(l)
		_content.add_child(PageDeco.paper(v))
	# 2026-11-30：每關最快完美通關排行已經上線（選關卡片），原本寫「之後開放」過時了
	var note := Ui.label(tr("想和其他玩家比？在選關畫面點已過的關卡，就能看到那一關的最快完美通關排行"), 20, Ui.DIM)
	note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_content.add_child(note)


func _sign_in_and_show(board_id: String) -> void:
	Leaderboard.sign_in()
	show_leaderboard(board_id)


func _lb_row(e: Dictionary, board_id: String) -> Control:
	var p := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = Ui.ACCENT.lightened(0.55) if e["me"] else Ui.PANEL
	sb.set_corner_radius_all(12)
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 6
	sb.content_margin_bottom = 6
	p.add_theme_stylebox_override("panel", sb)
	if PixelUi.on():  # 像素介面：紙卡片，自己那一列用橘色
		p.add_theme_stylebox_override("panel", PixelUi.box(Color("#fbd9b5") if e["me"] else PixelUi.PAPER, "paper"))
		p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	p.add_child(row)
	row.add_child(load("res://scripts/ui/page_deco.gd").medal(int(e["rank"]), 44))
	var nm := Ui.label(String(e["name"]), 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	nm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(nm)
	var s := int(e["score"])
	var txt := _comma(s)
	row.add_child(Ui.label(txt, 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_RIGHT))
	return p


func _clear() -> void:
	_back_cb = Callable()
	_store_page = null
	_on_daily_page = false
	_show_tabs("")
	if _tint:
		_tint.color = Color(0, 0, 0, 0)
		_deco.set_kind("")
		_deco_front.set_kind("")
	_content.add_theme_constant_override("separation", 26)
	for c in _content.get_children():
		c.queue_free()


# ---------- 底部導覽列（2026-12-17 試玩回饋：回到主頁找不到回營地／小木屋的入口） ----------

const TAB_H := 112
var _margin: MarginContainer
var _tabs: PanelContainer


func _build_tabs(safe_bottom: int) -> void:
	_tabs = PanelContainer.new()
	var sb: StyleBox
	if PixelUi.on():
		sb = PixelUi.box(PixelUi.WOOD, "wood", 1)
		_tabs.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	else:
		sb = Ui.card_style(Ui.WOOD_DARK, 0)
	sb = sb.duplicate()
	sb.content_margin_left = 12
	sb.content_margin_right = 12
	sb.content_margin_top = 12
	sb.content_margin_bottom = 8 + safe_bottom
	_tabs.add_theme_stylebox_override("panel", sb)
	_tabs.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	_tabs.offset_top = -TAB_H - safe_bottom
	_tabs.set_meta("safe", safe_bottom)
	_tabs.hide()
	add_child(_tabs)


## 顯示底部導覽列並標出現在在哪一頁；active 空字串 = 這一頁不顯示（_clear 會先收起來）
func _show_tabs(active: String) -> void:
	if _tabs == null:
		return
	for c in _tabs.get_children():
		c.queue_free()
	var st = SaveData.store
	var camp_open := Unlocks.is_open(st, "cabin")
	var badges := Badges.home(st, SaveData.today()) if active != "" else {}
	# [代號, 名稱, 圖示, 開了沒, 新功能紅點, 有東西可拿, 去哪裡]
	var specs := [
		["home", tr("主頁"), "blocks", true, "", false, show_main],
		["camp", tr("營地"), "fire", camp_open, "", bool(badges.get("cabin", false)), show_cabin.bind("out")],
		["cabin", tr("小木屋"), "house", camp_open, "", false, show_cabin.bind("in")],
		["gallery", tr("收藏"), "book", Unlocks.is_open(st, "gallery"), "gallery", bool(badges.get("gallery", false)), show_gallery],
		["store", tr("商店"), "coin", Unlocks.is_open(st, "store"), "store", false, show_store],
	].filter(func(s: Array) -> bool: return bool(s[3]))
	var on := active != "" and specs.size() > 1
	_tabs.visible = on
	var safe := int(_tabs.get_meta("safe"))
	_margin.add_theme_constant_override("margin_bottom", (TAB_H + 14 if on else 40) + safe)
	if not on:
		return
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	for s: Array in specs:
		var here := String(s[0]) == active
		var go: Callable = s[6]
		var b := _dock_btn(s[1], s[2], (func() -> void: pass) if here else go, Color("#ffd98a") if here else Ui.PANEL, Ui.LINE)
		b.custom_minimum_size = Vector2(0, 0)
		b.size_flags_vertical = Control.SIZE_EXPAND_FILL
		var v: VBoxContainer = b.get_child(0)
		v.offset_top = 4
		v.offset_bottom = -10
		v.add_theme_constant_override("separation", 0)
		(v.get_child(0) as Control).custom_minimum_size = Vector2(44, 44)
		if not here and not (String(s[4]) != "" and _guide_dot(b, String(s[4]))) and bool(s[5]):
			_add_badge(b)
		row.add_child(b)
	_tabs.add_child(row)


## 主頁（2026-11-23 重新排版：一頁放得下不用捲；顏色、卡片、背景裝飾跟著小屋主題換）
func show_main() -> void:
	_clear()
	var th := String(Products.shop(SaveData.store)["theme"])
	_tint.color = HomeStyle.tint(th)
	_deco.set_kind(String(HomeStyle.of(th)["deco"]))
	_deco_front.set_kind(String(HomeStyle.of(th)["deco"]))
	_content.add_theme_constant_override("separation", 16)
	var head := HBoxContainer.new()
	head.custom_minimum_size = Vector2(0, 100)
	var badge := _coin_badge(true)
	badge.custom_minimum_size.x = 150
	badge.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	head.add_child(badge)
	# 2026-11-24 開發者：主頁不用顯示遊戲名稱標誌；中間改放季節天氣、信箱、營火之夜（原本擠在橫幅右邊）
	var mid: Control = forest.home_actions()
	mid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	mid.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	head.add_child(mid)
	var gear := Ui.button("" if PixelUi.on() else "⚙", Vector2(84, 84))
	gear.add_theme_font_size_override("font_size", 40)
	if PixelUi.on():
		PixelUi.key(gear, PixelUi.PAPER)
		var gi: Control = load("res://scripts/ui/icon_view.gd").new()
		gi.kind = "gear"
		gi.set_anchors_preset(Control.PRESET_FULL_RECT)
		gi.offset_left = 18
		gi.offset_right = -18
		gi.offset_top = 12
		gi.offset_bottom = -18
		gi.mouse_filter = Control.MOUSE_FILTER_IGNORE
		gear.add_child(gi)
	gear.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	gear.pressed.connect(show_settings)
	var gwrap := HBoxContainer.new()  # 和左邊金幣同寬，標題才會置中
	gwrap.custom_minimum_size.x = 150
	gwrap.alignment = BoxContainer.ALIGNMENT_END
	gwrap.add_child(gear)
	head.add_child(gwrap)
	_content.add_child(head)
	# 主頁不捲動（2026-11-23 開發者要求）：所有入口都放在同一頁
	var col := VBoxContainer.new()
	col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col.size_flags_vertical = Control.SIZE_EXPAND_FILL
	col.add_theme_constant_override("separation", 18 if PixelUi.on() else 14)
	_content.add_child(col)
	# 主題橫幅：屋外景色跟著主題與季節，今天的訪客站在門口
	# 2026-12-01 主頁改版（開發者同意「玩家每次打開最想做的只有繼續玩和看看我的營地」）：
	# 橫幅放大成營地入口（整張點下去進營地）、下面主線卡「繼續」，其他玩法縮成一排小格、底部只留 4 個圖示
	var banner: Control = forest.home_banner(380.0)
	col.add_child(banner)
	var fe: Control = adventure.festival_entry()
	if fe:
		col.add_child(fe)
	var cleared := Unlocks.cleared_count(SaveData.store)
	if fe == null and Release.IAP and cleared >= 10 and Products.can_buy(SaveData.store, "starter") and not bool(SaveData.store.data["shop"].get("no_ads", false)):
		var deal := Ui.button(tr("新手禮包 50% OFF・含移除廣告"), Vector2(0, 56), Color("#e57a44"))
		deal.add_theme_font_size_override("font_size", 22)
		deal.pressed.connect(func() -> void:
			StorePage.tab = "featured"
			show_store())
		col.add_child(deal)
	# 2026-11-26 主頁改版：原本 13 個入口一樣大、沒有主次 →
	# ① 主線關卡是最大的主角（整排大卡，按下去直接開始下一關）② 每日挑戰、小木屋並排 ③ 其他功能縮成一排小圖示，
	# 無限模式、森林探險、背包・市集、我的紀錄收進「更多玩法」④ 還沒解鎖的入口不顯示，只提示下一個
	var badges := Badges.home(SaveData.store, SaveData.today())
	if SaveData.enabled:
		_plan_unlock_guide()
	var n := LevelLib.count("a")
	var card := HomeStyle.col(th, "card")
	var edge := HomeStyle.col(th, "edge")
	if Unlocks.is_open(SaveData.store, "cabin"):
		# 營地紅點：營地剛解鎖、或有沒讀的信（人物剛解鎖的紅點亮在營地裡的「人物」按鈕；新唱片亮在上方音樂盒）
		# （2026-12-02 開發者：「左上角的紅點消不掉」— 原本新唱片、人物也算在這顆，營地裡卻找不到地方消）
		if not _guide_dot(banner, "cabin") and bool(badges["cabin"]):
			_add_badge(banner)
	col.add_child(_hero_card(n))
	# 2026-11-27 開發者：「很多按鈕都放到更多玩法去了」→ 不另開一頁；每日挑戰、無限模式、探險留在主頁，縮成一排小格
	var modes := HBoxContainer.new()
	modes.add_theme_constant_override("separation", 10)
	if Unlocks.is_open(SaveData.store, "daily"):
		var today := Dates.today_utc()
		var rec := SaveData.store.daily_record(today)
		var dc := _mode_chip(tr("每日挑戰　✓") if not rec.is_empty() else tr("每日挑戰"), tr(String(Daily.rule_of(today)["name"])), "calendar", show_daily, card, edge)
		var cal: Control = dc.get_child(0).get_child(0)  # 日曆圖示寫上今天日期
		cal.text = str(int(today.substr(8)))
		cal.sub = tr("%d 月" % int(today.substr(5, 2)))
		_guide_dot(dc, "daily")
		modes.add_child(dc)
	# 2026-12-01 精簡表：無限模式、森林探險收成一個「冒險」入口（兩個都是主線以外再多玩一點，玩家分不出差別）
	if Unlocks.is_open(SaveData.store, "endless") or Unlocks.is_open(SaveData.store, "expedition"):
		var cc := _mode_chip(tr("冒險"), tr("無限・探險"), "tower", show_challenges, card, edge)
		if not _guide_dot(cc, "endless"):
			_guide_dot(cc, "expedition")
		modes.add_child(cc)
	# 2026-12-17：底部改成固定的導覽列（主頁／營地／小木屋／收藏／商店），通行證和背包搬到這一排
	for sp: Array in [
		["pass", tr("通行證"), tr("等級 %d / %d") % [SeasonPass.level(SaveData.store), SeasonPass.TIERS], "star", forest.show_pass, bool(badges["pass"])],
		["bag", tr("背包"), tr("市集") if Unlocks.is_open(SaveData.store, "market") else "", "bag", adventure.show_bag, false],
	]:
		if not Unlocks.is_open(SaveData.store, String(sp[0])):
			continue
		var pb := _mode_chip(sp[1], sp[2], sp[3], sp[4], card, edge)
		if not _guide_dot(pb, String(sp[0])) and bool(sp[5]):
			_add_badge(pb)
		modes.add_child(pb)
	if modes.get_child_count() > 0:
		col.add_child(modes)
	# 2026-12-08 開發者：「新玩家主頁下半 55% 全空」→ 中段放一張卡：還有沒開的功能就是「下一個目標」（圖示、還差幾關、
	# 進度條、那個功能是什麼）；都開了就放今天訪客要什麼，點了進「今日委託」
	var nx := Unlocks.next_locked(SaveData.store)
	if not nx.is_empty():
		col.add_child(_home_goal_card(nx, cleared))
	elif fe == null and Unlocks.is_open(SaveData.store, "cabin") and not bool(Visitors.state(SaveData.store, SaveData.today())["claimed"]):  # 祭典期間上面多一列，放不下就不放
		col.add_child(_home_request_card())
	_show_tabs("home")
	# 季節祭典只在祭典期間出現（主頁上方獨立一行，見 adventure.festival_entry）
	# 2026-11-28 開發者：「希望在遊戲開始前就命好名了」→ 第一次開遊戲先取名字（舊玩家沒取過的也問一次）
	# 2026-12-04：取名字延到過完第 1 關回主頁再問（第一次打開就先跳輸入框，玩家還沒玩就被擋；過關後「排行榜上的名字」才有意義）
	var ask_name: bool = SaveData.enabled and cleared >= 1 and Leaderboard.level_online() and not "name_ask" in SaveData.store.data["seen_intro"] and String(SaveData.store.data.get("nickname", "")) == ""
	if SaveData.enabled and cleared == 0 and not "ftue_welcome" in SaveData.store.data["seen_intro"]:
		SaveData.store.data["seen_intro"].append("ftue_welcome")
		if not "name_ask" in SaveData.store.data["seen_intro"]:
			SaveData.store.data["seen_intro"].append("name_ask")
		SaveData.save_data()
		_quiet_home = false
		_start_ftue_level.call_deferred()
		return
	elif ask_name:
		_ask_first_name(_close_dialog)
	elif SaveData.enabled and cleared >= 1 and WelcomeGift.can_claim(SaveData.store, SaveData.today()):
		_show_welcome_gift.call_deferred()  # 前三天登入禮（這次不跳新功能說明卡，下次回主頁再跳）
	elif SaveData.enabled and Session.ask_review:
		Session.ask_review = false
		_ask_review.call_deferred()
	elif SaveData.enabled and not _quiet_home and not Records.untold(SaveData.store).is_empty():
		_show_new_record.call_deferred()
	elif SaveData.enabled and not _quiet_home:
		_show_unlock_guide.call_deferred()
	_quiet_home = false


func _ask_review() -> void:
	if is_instance_valid(_dialog) or not is_inside_tree():
		return
	ReviewPrompt.mark_asked(SaveData.store, SaveData.today())
	SaveData.save_data()
	_dialog = Ui.overlay(self, tr("喜歡方塊露營嗎？"), tr("如果這段露營解謎時光讓你開心，歡迎到商店給我們一顆星星鼓勵一下！"), Ui.ACCENT, [
		[tr("去給星星"), func() -> void:
			ReviewPrompt.mark_done(SaveData.store)
			SaveData.save_data()
			_close_dialog()
			OS.shell_open(Release.PLAY_URL), Ui.ACCENT],
		[tr("下次再說"), _close_dialog],
	])


## 新手見面禮（2026-11-28 開發者：「加前三天的登入禮」，資料在 scripts/core/welcome_gift.gd）
func _show_welcome_gift() -> void:
	var st = SaveData.store
	var next := WelcomeGift.claimed(st)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	for i in WelcomeGift.DAYS.size():
		var pc := PanelContainer.new()
		var sb := Ui.card_style(Color("#ffe9b8") if i == next else (Color("#e4dccb") if i < next else Ui.PANEL), 18)
		sb.content_margin_left = 10
		sb.content_margin_right = 10
		sb.content_margin_top = 10
		sb.content_margin_bottom = 10
		pc.add_theme_stylebox_override("panel", sb)
		pc.custom_minimum_size = Vector2(150, 150)
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", 4)
		pc.add_child(v)
		v.add_child(Ui.label(tr("第 %d 天") % (i + 1), 22, Ui.ACCENT if i == next else Ui.DIM))
		v.add_child(Ui.label(tr("已領取") if i < next else _gift_text(WelcomeGift.DAYS[i]), 20, Ui.DIM if i < next else Ui.TEXT))
		row.add_child(pc)
	_close_dialog()
	_dialog = Ui.overlay(self, tr("新手見面禮"), tr("前三個回來玩的日子，每天都有一份禮物，第三天送寵物「小兔子」！"), Ui.ACCENT,
		[[tr("領取"), _claim_welcome_gift, Ui.ACCENT]], row)


func _gift_text(r: Dictionary) -> String:
	var lines: Array[String] = []
	for k in r:
		match k:
			"gold": lines.append("%s %d" % [tr("金幣"), int(r[k])])
			"pet": lines.append(tr(String(Products.find(String(r[k])).get("name", ""))))
			"hint": lines.append("%s ×%d" % [tr("提示"), int(r[k])])
			"undo": lines.append("%s ×%d" % [tr("撤銷"), int(r[k])])
			"slot": lines.append("%s ×%d" % [tr("托盤 +1"), int(r[k])])
	return "
".join(lines)


var _quiet_home := false  # 領完見面禮重建主頁時，這次不再跳新功能說明卡（一次回主頁只跳一張）


func _claim_welcome_gift() -> void:
	var r := WelcomeGift.claim(SaveData.store, SaveData.today())
	_close_dialog()
	if r.is_empty():
		return
	SaveData.save_data()
	Sfx.play("win")
	_quiet_home = true
	show_main()
	Ui.toast(self, tr("領到了：%s") % _gift_text(r).replace("
", "、"), 2.5)


## 開場故事三頁（資料在 scripts/core/onboarding.gd）
func _story_page(i: int) -> void:
	_close_dialog()
	var extra: Control = null
	if i == 0:
		var cv: Control = CabinView.new()
		cv.area = "out"
		cv.show_hint = false
		cv.custom_minimum_size = Vector2(460, 250)
		cv.clip_contents = true
		cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		extra = cv
	elif i == 1:
		var lv := LevelLib.load_level("a", 1)
		if lv.has("picture"):
			extra = load("res://scripts/ui/picture_view.gd").make(lv["picture"]["rows"], 16.0)
	var buttons: Array
	if i < Onboarding.STORY.size() - 1:
		buttons = [[tr("下一步"), _story_page.bind(i + 1), Ui.ACCENT], [tr("略過"), _story_page.bind(Onboarding.STORY.size() - 1)]]
	else:
		buttons = [[tr("開始第 1 關"), _start_ftue_level, Ui.ACCENT], [tr("先逛逛主頁"), _close_dialog]]
	_dialog = Ui.overlay(self, tr(String(Onboarding.STORY[i][0])), tr(String(Onboarding.STORY[i][1])), Ui.ACCENT, buttons, extra)


func _start_ftue_level() -> void:
	_close_dialog()
	_start("a", 1)


## 解鎖新功能說明卡（資料在 scripts/core/onboarding.gd）：回主頁時一張一張跳，舊存檔不補跳
func _unlock_open(feature: String) -> Callable:
	match feature:
		"cabin": return show_cabin.bind("")
		"gallery": return show_gallery
		"pass": return forest.show_pass
		"character": return forest.show_character
		"store": return show_store
		"daily": return show_daily
		"endless": return adventure.show_endless
		"expedition": return adventure.show_expedition
		"market": return adventure.show_market
		_: return adventure.show_bag


## 這次回主頁的說明卡計畫（_build_home 算一次：{popup, dots}，見 Onboarding.guide_plan）
var _guide := {"popup": "", "dots": []}


func _plan_unlock_guide() -> void:
	var st = SaveData.store
	var n_seen: int = st.data["seen_intro"].size()
	var pending := Onboarding.pending_guides(st)
	if st.data["seen_intro"].size() != n_seen:
		SaveData.save_data()
	_guide = Onboarding.guide_plan(pending, Unlocks.cleared_count(st), int(st.data.get("guide_last", -1)))


## 入口亮「新功能」紅點：玩家自己點進去就算介紹過
func _guide_dot(ctrl: Control, feat: String) -> bool:
	if not feat in _guide["dots"] or ("unlock_" + feat) in SaveData.store.data["seen_intro"]:
		return false
	_add_badge(ctrl)
	var btn: Button = ctrl as Button
	if btn == null:
		var found := ctrl.find_children("*", "Button", true, false)
		btn = found[0] if not found.is_empty() else null
	if btn:
		btn.pressed.connect(_mark_guide_seen.bind(feat))
	return true


func _mark_guide_seen(feat: String) -> void:
	var seen: Array = SaveData.store.data["seen_intro"]
	if not ("unlock_" + feat) in seen:
		seen.append("unlock_" + feat)
		SaveData.save_data()


## 拿到新唱片（2026-12-01 開發者：「玩家很容易不知道唱片可以換音樂」）：回主頁跳一次，直接打開音樂盒
func _show_new_record() -> void:
	if is_instance_valid(_dialog) or not is_inside_tree():
		return
	var st = SaveData.store
	var ids := Records.untold(st)
	if ids.is_empty():
		return
	Records.mark_told(st, ids)
	SaveData.save_data()
	var names := []
	for id in ids:
		names.append(tr(String(Records.find(id).get("name", id))))
	var open_box := func() -> void:
		_close_dialog()
		load("res://scripts/ui/record_box.gd").new(self).open()
	_dialog = Ui.overlay(self, tr("拿到新唱片！"), tr("「%s」
放進音樂盒，主頁和小木屋的背景音樂就會換成這首。還沒拿到的唱片也能先試聽整首。") % "、".join(names), Ui.ACCENT,
		[[tr("打開音樂盒"), open_box, Ui.ACCENT], [tr("知道了"), _close_dialog]], ItemIcon.make(String(ids[0]), 96))


## 一次回主頁最多跳一張（2026-11-28：以前按「知道了」會接著跳下一張，前幾關會連跳好幾張）
func _show_unlock_guide() -> void:
	if is_instance_valid(_dialog) or not is_inside_tree():
		return
	var feat := String(_guide["popup"])
	if feat == "":
		return
	_guide["popup"] = ""
	var st = SaveData.store
	if ("unlock_" + feat) in st.data["seen_intro"]:
		return
	st.data["seen_intro"].append("unlock_" + feat)
	st.data["guide_last"] = Unlocks.cleared_count(st)
	var spec: Array = Onboarding.UNLOCK_GUIDE.get(feat, ["star", ""])
	var text := String(spec[1])
	if Onboarding.HELP.has(feat):
		text = String(Onboarding.HELP[feat][3])  # 解鎖卡給一句話（2026-12-14），點「去看看」就不再跳一次；完整說明在設定 →「遊戲說明」
		Onboarding.take_help(st, feat)
	SaveData.save_data()
	var go := _unlock_open(feat)
	var on_go := func() -> void:
		_close_dialog()
		go.call()
	_dialog = Ui.overlay(self, tr("新功能：%s") % tr(String(Unlocks.NAMES.get(feat, feat))), tr(text), Ui.ACCENT, [[tr("去看看"), on_go, Ui.ACCENT], [tr("知道了"), _close_dialog]], _help_icon(String(spec[0])))


## ---------- 遊戲說明（2026-11-30 開發者：「引導太少、功能說明不全」，資料在 scripts/core/onboarding.gd 的 HELP）----------

## A. 第一次打開某個功能：跳一次說明卡（已經有別的彈窗就這次先不跳，下次打開再說）
func help_once(key: String) -> void:
	if not SaveData.enabled or not is_inside_tree() or is_instance_valid(_dialog):
		return
	if not Onboarding.take_help(SaveData.store, key):
		return
	SaveData.save_data()
	_show_help_card(key, _close_dialog)


## 要換場景的功能（釣魚、營火之夜）：還沒看過說明就先跳卡，按「知道了」才開始。回傳 true = 這次先跳卡
func help_gate(key: String, then: Callable) -> bool:
	if not SaveData.enabled or is_instance_valid(_dialog) or not Onboarding.take_help(SaveData.store, key):
		return false
	SaveData.save_data()
	_show_help_card(key, func() -> void:
		_close_dialog()
		then.call())
	return true


## full = false：只給一句話＋「看更多」（第一次打開功能時跳的卡）；true：完整說明（設定 →「遊戲說明」）
## 2026-12-14 開發者：文字太多 → 跳出來的卡縮成一句
func _show_help_card(key: String, on_ok: Callable, full: bool = false) -> void:
	var spec: Array = Onboarding.HELP[key]
	_close_dialog()
	var btns: Array = [[tr("知道了"), on_ok, Ui.ACCENT]]
	if not full:
		btns.append([tr("看更多"), _show_help_card.bind(key, on_ok, true)])
	_dialog = Ui.overlay(self, tr(String(spec[1])), tr(String(spec[2 if full else 3])), Ui.ACCENT, btns, _help_icon(String(spec[0])))


func _help_icon(kind: String) -> Control:
	if not PixelUi.has_icon(kind):
		return null
	var tex := TextureRect.new()
	tex.texture = PixelUi.icon_scaled(kind, 96)
	tex.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	return tex


## C. 設定 →「遊戲說明」：所有主題列成一排按鈕，點了看說明
func show_help() -> void:
	_clear()
	_content.add_theme_constant_override("separation", 16)
	_header(tr("遊戲說明"), show_settings)
	var box := _scroll_box()
	var grid := GridContainer.new()
	grid.columns = 2
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 14)
	grid.add_theme_constant_override("v_separation", 14)
	box.add_child(grid)
	for key in Onboarding.HELP_ORDER:
		var spec: Array = Onboarding.HELP[key]
		var b := Ui.button(tr(String(spec[1])), Vector2(0, 84), Ui.PANEL)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if PixelUi.has_icon(String(spec[0])):
			b.icon = PixelUi.icon_scaled(String(spec[0]), 40)
		b.pressed.connect(_show_help_card.bind(String(key), _close_dialog, true))
		grid.add_child(b)


## 主線關卡大卡（2026-11-26）：主頁最顯眼的入口，整張按下去直接開始下一關；右邊小按鈕進地圖選關
const HERO_BG := Color("#ffd98a")


func _hero_card(n: int) -> Control:
	var next := 0
	for i in range(1, n + 1):
		if not SaveData.is_cleared("a", i):
			next = i
			break
	# 2026-12-01 開發者：「把地圖入口跟主線關卡入口合併」→ 整張卡點下去開大陸地圖，右邊「開始」直接玩下一關
	var go := func() -> void:
		_map_mode = "a"
		_map_region = -1  # 2026-12-01 開發者：點主線關卡先到大陸地圖
		show_map("a")
	var btn := _half_card(HERO_BG, Ui.ACCENT, go)
	btn.custom_minimum_size = Vector2(0, 230)
	btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var row: HBoxContainer = btn.get_child(0)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = "blocks"
	ic.custom_minimum_size = Vector2(104, 104)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(ic)
	var cleared := Unlocks.cleared_count(SaveData.store)
	var ws := WinStreak.count(SaveData.store)
	var sub_txt := "%s　%s" % [tr("%d / %d 關") % [cleared, n], tr("看地圖 ›")]
	if ws >= 2:
		sub_txt = "%s・%s　%s" % [tr("%d / %d 關") % [cleared, n], tr("連續過 %d 關") % ws, tr("看地圖 ›")]
	var region := tr(String(Themes.info(Themes.of_level(next))["name"])) if next > 0 else tr("主線關卡")
	_half_text(row, [
		[region, 24, Ui.TEXT.lerp(Ui.ACCENT, 0.5)],
		[tr("第 %d 關") % next if next > 0 else Ui.short("全部過關！"), 44, Ui.TEXT],
		[sub_txt, 20, Ui.DIM],
	])
	# 「開始」膠囊：直接玩下一關（卡片其他地方是開地圖）
	var pill := Button.new()
	pill.focus_mode = Control.FOCUS_NONE
	var ps := Ui.card_style(Ui.ACCENT, 16)
	ps.content_margin_left = 20
	ps.content_margin_right = 20
	ps.content_margin_top = 14
	ps.content_margin_bottom = 14
	for st in ["normal", "hover", "pressed"]:
		pill.add_theme_stylebox_override(st, ps)
	pill.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	pill.text = (tr("開始") if cleared == 0 else tr("繼續")) if next > 0 else Ui.short("地圖")  # 2026-12-01：主頁最主要的一顆按鈕
	pill.add_theme_font_size_override("font_size", 34)
	pill.add_theme_color_override("font_color", Color.WHITE)
	pill.add_theme_color_override("font_hover_color", Color.WHITE)
	pill.add_theme_color_override("font_pressed_color", Color.WHITE)
	pill.pressed.connect(_start.bind("a", next) if next > 0 else go)
	Ui._add_press_feel(pill)
	row.add_child(pill)
	return btn


## 小木屋卡片（半寬，2026-11-26）：左邊小屋圖示，右邊家具數
func _cabin_card(bg: Color, edge: Color) -> Button:
	var btn := _half_card(bg, edge, show_cabin.bind(""))
	var row: HBoxContainer = btn.get_child(0)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = "house"
	ic.custom_minimum_size = Vector2(84, 84)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(ic)
	_half_text(row, [
		[tr("小木屋"), 30, Ui.TEXT],
		[tr("%d / %d 件家具") % [SaveData.store.data["cabin"].size(), CabinItems.ITEMS.size()], 20, Ui.DIM],
	])
	return btn


## 森林探險卡片（半寬，2026-11-27 從「更多玩法」拿回主頁）：本週最高層
func _expedition_card(bg: Color, edge: Color) -> Button:
	var btn := _half_card(bg, edge, adventure.show_expedition)
	var row: HBoxContainer = btn.get_child(0)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = "tower"
	ic.custom_minimum_size = Vector2(84, 84)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(ic)
	var best := int((SaveData.store.data.get("expedition", {}) as Dictionary).get("best", 0))
	_half_text(row, [
		[Ui.short("森林探險"), 30, Ui.TEXT],
		[tr("爬塔"), 20, Ui.ACCENT],
		[tr("第 %d 層") % best if best > 0 else "", 20, Ui.GOOD],
	])
	return btn


## 主頁下方一排小圖示（2026-11-26）：上面圖示、下面名稱
func _dock_btn(title: String, icon: String, cb: Callable, bg: Color, edge: Color) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(0, 118)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.clip_contents = true
	if PixelUi.on():
		PixelUi.key(b, bg)
	else:
		for st in ["normal", "hover", "pressed", "disabled"]:
			var sb := Ui._key(bg, st)
			sb.border_color = edge
			b.add_theme_stylebox_override(st, sb)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.pressed.connect(cb)
	Ui._add_press_feel(b)
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.offset_left = 4
	v.offset_right = -4
	v.offset_top = 8
	v.offset_bottom = -14
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 4)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = icon
	if icon == "star":
		ic.color = Color("#f5c84c")
	ic.custom_minimum_size = Vector2(52, 52)
	ic.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(ic)
	var l := Ui.label(title, 18, Ui.TEXT)
	Ui.fit_clip(l, 12)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(l)
	b.add_child(v)
	return b


## 主頁中段「下一個目標」卡（2026-12-08）：nx = [功能, 要過幾關]
func _home_goal_card(nx: Array, cleared: int) -> Control:
	var feat := String(nx[0])
	var need := int(nx[1])
	var spec: Array = Onboarding.UNLOCK_GUIDE.get(feat, ["star", ""])
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = String(spec[0])
	if ic.kind == "star":
		ic.color = Color("#f5c84c")
	ic.custom_minimum_size = Vector2(64, 64)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	row.add_child(ic)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 6)
	var hint := Ui.label(tr("再過 %d 關解鎖「%s」") % [need - cleared, tr(String(Unlocks.NAMES.get(feat, feat)))], 24, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(hint)
	var bar := ProgressBar.new()
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0, 14)
	bar.max_value = need
	bar.value = cleared
	v.add_child(bar)
	var what := tr(String(spec[1])).split("\n")[0] if String(spec[1]) != "" else ""
	if what != "":
		var wl := Ui.label(what, 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		wl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(wl)
	row.add_child(v)
	return load("res://scripts/ui/page_deco.gd").paper(row)


## 主頁中段「今日委託」卡（2026-12-08）：功能都開了之後，這格放今天訪客要什麼
func _home_request_card() -> Control:
	var st = SaveData.store
	var t: Dictionary = Visitors.today(st, SaveData.today())
	var b := Ui.button("", Vector2(0, 84), Ui.PANEL)
	b.pressed.connect(forest.show_visitor)
	var row := HBoxContainer.new()
	row.set_anchors_preset(Control.PRESET_FULL_RECT)
	row.offset_left = 14
	row.offset_right = -14
	row.add_theme_constant_override("separation", 12)
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var cv: Control = load("res://scripts/ui/critter_view.gd").new()
	cv.kind = String(t["visitor"])
	cv.custom_minimum_size = Vector2(96, 78)
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(cv)
	var ready: bool = Visitors.can_deliver(st, SaveData.today()) or bool(Visitors.state(st, SaveData.today())["done"])
	var sl := Ui.label(tr("今日委託") + "　" + (tr("東西夠了，可以交給牠") if ready else forest.task_text(t)), 22, Ui.GOOD if ready else Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	sl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sl.clip_text = true
	sl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	sl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(sl)
	b.add_child(row)
	return b


## 主頁玩法小格（2026-12-01）：上面圖示、中間名稱、下面一行狀態（今日規則、本週玩法、最高層）
func _mode_chip(title: String, sub: String, icon: String, cb: Callable, bg: Color, edge: Color) -> Button:
	var b := _dock_btn(title, icon, cb, bg, edge)
	b.custom_minimum_size = Vector2(0, 156)
	var v: VBoxContainer = b.get_child(0)
	v.add_theme_constant_override("separation", 0)  # 一排四格時外文會折成兩行，圖示小一點才放得下
	(v.get_child(0) as Control).custom_minimum_size = Vector2(44, 44)
	(v.get_child(1) as Label).add_theme_font_size_override("font_size", 22)
	var s := Ui.label(sub, 17, Ui.DIM)
	Ui.fit_clip(s, 12)
	s.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(s)
	return b


## 更多玩法（2026-11-26）：無限模式、森林探險、背包・市集、我的紀錄收在這一頁，主頁不再全部攤開
## 「冒險」頁（2026-12-01 精簡表）：無限模式＋森林探險，主頁只留一個入口（叫「冒險」不叫「挑戰」，免得跟每日挑戰分不清）
func show_challenges() -> void:
	if ScenePages.look["modes"] != "" and PixelUi.on():
		ScenePages.new(self).show_modes()
		return
	_clear()
	_content.add_theme_constant_override("separation", 16)
	_header(tr("冒險"), show_main)
	var th := String(Products.shop(SaveData.store)["theme"])
	var card := HomeStyle.col(th, "card")
	var edge := HomeStyle.col(th, "edge")
	var ec := _lock_card(_endless_card(card, edge), "endless")
	_guide_dot(ec, "endless")
	_content.add_child(ec)
	var best := int((SaveData.store.data.get("expedition", {}) as Dictionary).get("best", 0))
	var specs := [
		["expedition", tr("森林探險"), tr("最高第 %d 層") % best if best > 0 else tr("爬塔"), "tower", adventure.show_expedition],
		["", tr("排行榜") if Release.ONLINE else tr("我的紀錄"), "", "trophy", show_leaderboard.bind(LB.ENDLESS)],
	]
	for sp: Array in specs:
		var feat := String(sp[0])
		var sub := String(sp[2]) if (feat == "" or Unlocks.is_open(SaveData.store, feat)) else (tr("第 %d 關解鎖") % Unlocks.need(feat))
		var w := _lock_card(_wide_entry(sp[1], sub, sp[3], card, sp[4], edge), feat)
		if feat != "":
			_guide_dot(w, feat)
		_content.add_child(w)


func _lock_card(ctrl: Button, feature: String) -> Button:
	if feature == "" or Unlocks.is_open(SaveData.store, feature):
		return ctrl
	for conn: Dictionary in ctrl.pressed.get_connections():
		ctrl.pressed.disconnect(conn["callable"])
	ctrl.pressed.connect(func() -> void:
		Ui.toast(self, tr("通過主線第 %d 關就會解鎖「%s」！") % [Unlocks.need(feature), tr(String(Unlocks.NAMES.get(feature, feature)))])
	)
	ctrl.modulate = Color(0.82, 0.78, 0.72, 0.74)
	return ctrl


func _add_badge(ctrl: Control) -> void:
	var dot := Control.new()
	dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dot.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	dot.offset_left = -24
	dot.offset_top = 8
	dot.offset_right = -8
	dot.offset_bottom = 24
	dot.draw.connect(func() -> void:
		var edge := Color("#8c2327")
		dot.draw_rect(Rect2(2, 0, 12, 16), edge)
		dot.draw_rect(Rect2(0, 2, 16, 12), edge)
		dot.draw_rect(Rect2(2, 2, 12, 12), Color("#e5484d"))
		dot.draw_rect(Rect2(4, 4, 3, 3), Color("#ffd6d6"))
	)
	ctrl.add_child(dot)


## 主頁下方的橫向入口（商店、通行證）
func _wide_entry(title: String, sub: String, icon: String, color: Color, cb: Callable, edge: Color = Ui.LINE) -> Control:
	var pxu := PixelUi.on()
	var b := Ui.button("", Vector2(0, 104 if pxu else 84), color)
	b.clip_contents = true
	if pxu:
		PixelUi.key(b, color.lerp(PixelUi.PAPER, 0.5))
	else:
		for st in ["normal", "hover", "pressed"]:
			var sb: StyleBoxFlat = b.get_theme_stylebox(st).duplicate()
			sb.border_color = edge
			b.add_theme_stylebox_override(st, sb)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.pressed.connect(cb)
	var h := HBoxContainer.new()
	h.set_anchors_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 10
	h.offset_right = -6
	h.offset_bottom = -6
	h.add_theme_constant_override("separation", 6)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = icon
	ic.custom_minimum_size = Vector2(48, 48) if pxu else Vector2(46, 46)
	if icon == "star":
		ic.color = Color("#f5c84c")  # 淺色卡片上白星星看不到
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(ic)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for spec in [[title, 24, Ui.TEXT], [sub, 16, Ui.DIM]]:
		if pxu and String(spec[0]) == "":
			continue
		var l := Ui.label(spec[0], spec[1], spec[2], HORIZONTAL_ALIGNMENT_LEFT)
		l.clip_text = true
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if pxu:
			PixelUi.style_label(l, false, spec[1] < 20)
		v.add_child(l)
	h.add_child(v)
	b.add_child(h)
	Ui.center_group(b, h, v)
	return b


var _store_page
const ScenePages = preload("res://scripts/ui/scene_pages.gd")


func show_store() -> void:
	help_once.call_deferred("store")  # 第一次打開跳說明卡（2026-11-30）
	_store_page = StorePage.new(self)
	_store_page.show()


## 主頁半寬大卡片（每日挑戰、無限模式並排用）：整張可以點，裡面一排「左圖、右文字」
func _half_card(bg: Color, edge: Color, cb: Callable) -> Button:
	var btn := Button.new()
	btn.custom_minimum_size = Vector2(0, 172)
	btn.clip_contents = true
	if PixelUi.on():
		PixelUi.key(btn, bg)
	else:
		for st in ["normal", "hover", "pressed", "disabled"]:
			var sb := Ui._key(bg, st)
			sb.border_color = edge
			btn.add_theme_stylebox_override(st, sb)
	btn.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	btn.pressed.connect(cb)
	Ui._add_press_feel(btn)
	var row := HBoxContainer.new()
	row.set_anchors_preset(Control.PRESET_FULL_RECT)
	row.offset_left = 14
	row.offset_right = -12
	row.offset_top = 10
	row.offset_bottom = -16
	row.add_theme_constant_override("separation", 12)
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	btn.add_child(row)
	return btn


## 半寬卡片右邊的文字：每行單行，放不下先縮字（最小 14），再不行才裁切
func _half_text(row: HBoxContainer, lines: Array) -> void:
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 6)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(v)
	for ln in lines:
		var l := Ui.label(ln[0], ln[1], ln[2], HORIZONTAL_ALIGNMENT_LEFT)
		Ui.fit_clip(l, 14)
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(l)


## 每日挑戰卡片（半寬）：左邊日曆紙＋今天剩幾次，右邊標題、今日規則、分數或連續天數
func _daily_card(bg: Color = Color("#fff3dc"), edge: Color = Ui.ACCENT) -> Control:
	var today := Dates.today_utc()
	var rec := SaveData.store.daily_record(today)
	var left := SaveData.store.daily_tries_left(today)
	var streak := SaveData.store.current_streak(today)
	var btn := _half_card(bg, edge, show_daily)
	var row: HBoxContainer = btn.get_child(0)
	var lc := VBoxContainer.new()
	lc.alignment = BoxContainer.ALIGNMENT_CENTER
	lc.add_theme_constant_override("separation", 8)
	lc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var cal: Control = load("res://scripts/ui/icon_view.gd").new()
	cal.kind = "calendar"
	cal.text = str(int(today.substr(8)))
	cal.sub = tr("%d 月" % int(today.substr(5, 2)))
	cal.custom_minimum_size = Vector2(84, 92)
	cal.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lc.add_child(cal)
	# 剩幾次：像素介面畫像素圓點，一般介面用 ●○
	var pip: Control
	if PixelUi.on():
		pip = PixelUi.pips(left, SaveData.DAILY_TRIES, Ui.ACCENT)
	else:
		pip = Ui.label("●".repeat(left) + "○".repeat(SaveData.DAILY_TRIES - left), 18, Ui.ACCENT)
	pip.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	pip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lc.add_child(pip)
	row.add_child(lc)
	var sub: Array
	if not rec.is_empty():
		sub = [tr("今天 %s 分") % _comma(int(rec["score"])), 20, Ui.GOOD]
	elif streak > 0:
		sub = [tr("連續 %d 天") % streak, 20, Ui.DIM]
	else:
		sub = [tr("連續完成 7 天送道具"), 20, Ui.DIM]
	_half_text(row, [
		[tr("每日挑戰　✓") if not rec.is_empty() else tr("每日挑戰"), 30, Ui.TEXT],
		[tr(String(Daily.rule_of(today)["name"])), 20, Ui.ACCENT],  # 2026-11-30：卡片窄，只寫規則名（外文加「今日規則：」會縮到看不清）
		sub,
	])
	return btn


## 無限模式卡片（半寬，2026-11-25 從森林探險頁拉到主頁）：本週玩法、本週最佳
func _endless_card(bg: Color = Color("#fff3dc"), edge: Color = Ui.ACCENT) -> Control:
	var btn := _half_card(bg, edge, adventure.show_endless)
	var row: HBoxContainer = btn.get_child(0)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = "blocks"
	ic.custom_minimum_size = Vector2(84, 84)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(ic)
	var best: int = adventure._endless_week_best()
	_half_text(row, [
		[tr("無限模式"), 30, Ui.TEXT],
		[tr(String(AdventurePages.EndlessBoard.twist_of(adventure.endless_week())["name"])), 20, Ui.ACCENT],  # 只寫本週玩法名
		[tr("本週最佳 %s 分") % _comma(best), 20, Ui.GOOD if best > 0 else Ui.DIM],
	])
	return btn


## 入口磚：彩色實體按鍵，左邊圖示、右邊標題與副標（2026-11-23 改橫排，文字不再超出方框）
func _tile(title: String, sub: String, color: Color, cb: Callable, icon: String) -> Control:
	var pxu := PixelUi.on()
	var b := Ui.button("", Vector2(0, 150 if pxu else 118), color)
	if pxu:
		PixelUi.key(b, PixelUi.WOOD, "wood")  # 像素介面：六塊入口都是木板，顏色交給圖示
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.pressed.connect(cb)
	var h := HBoxContainer.new()
	h.set_anchors_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 16
	h.offset_right = -12
	h.offset_top = 6
	h.offset_bottom = -14
	h.add_theme_constant_override("separation", 10)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(h)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = icon
	ic.custom_minimum_size = Vector2(84, 64)  # 固定寬度：每個方塊的文字從同一條線開始
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(ic)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(v)
	var ink := Ui.ink_for(color)
	for spec in [[title, 24 if pxu else 28], [sub, 18]]:  # 像素字型 12 的倍數最清楚
		if pxu and String(spec[0]) == "":
			continue
		var l := Ui.label(spec[0], spec[1], ink if spec[1] > 24 else Color(ink, 0.85), HORIZONTAL_ALIGNMENT_LEFT)
		l.clip_text = true
		l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		l.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if pxu:
			PixelUi.style_label(l, true, spec[1] < 24)
		v.add_child(l)
	Ui.center_group(b, h, v)
	return b


func show_select(proto: String) -> void:
	if proto in ["a", "h", "x"]:
		show_map(proto)
		return
	if proto == "p":
		_show_push_select()
		return
	_clear()
	_content.add_theme_constant_override("separation", 16)
	var info: Dictionary = PROTOS[proto]
	_header(tr(String(info["name"])), show_main)
	var n := LevelLib.count(proto)
	if n == 0:
		_content.add_child(Ui.label(tr("找不到關卡檔，請先執行 tools/build_levels.gd"), 26, Ui.DANGER))
		return
	var cleared := 0
	var score_sum := 0
	for i in range(1, n + 1):
		if SaveData.is_cleared(proto, i):
			cleared += 1
		score_sum += SaveData.store.best_score(proto, i)
	_content.add_child(Ui.label(tr("已過關 %d / %d　★ %d / %d　%s 分") % [cleared, n, SaveData.total_stars(proto), n * 3, Scoring.comma(score_sum)], 24, Ui.TEXT))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var grid := GridContainer.new()
	grid.columns = 4
	grid.add_theme_constant_override("h_separation", 14)
	grid.add_theme_constant_override("v_separation", 14)
	scroll.add_child(grid)
	for i in range(1, n + 1):
		grid.add_child(_level_card(proto, i))
	var rule := tr("每關每天可挑戰 %d 次，用完可看廣告多一次") % SaveData.DAILY_ATTEMPTS
	if proto == "p":
		rule = tr("★ 步數 ≤ 標準 3 星、≤ 1.4 倍 2 星") + "\n" + rule
	else:
		rule = tr("★ 過關時剩幾顆愛心就得幾顆星") + "\n" + rule
	var rl := Ui.label(rule, 20, Ui.DIM)
	rl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_content.add_child(rl)


# ---------- 章節地圖（主線） ----------

const NODE := 116.0
const ROW_H := 150.0
const BANNER_H := 120.0

var _map_points: Array[Vector2] = []


const MODES := [["a", "簡單"], ["h", "困難"]]  # 2026-11-23 開發者：挑戰難度先不做
var _map_mode := "a"
var _map_region := -1  # 大陸地圖：-1 = 大陸總覽，0～ = 正在看第幾個主題區的路線（2026-12-01）
var _map_series: Array = []  # 每個節點所屬的系列（畫背景用）


func show_map(mode: String = "") -> void:
	help_once.call_deferred("map")  # 第一次打開跳說明卡（2026-11-30）
	if mode != "":
		_map_mode = mode
	var total := LevelLib.count("a")
	if not SaveData.mode_unlocked(_map_mode, total) or LevelLib.count(_map_mode) == 0:
		_map_mode = "a"
	var mm := _map_mode
	_clear()
	_content.add_theme_constant_override("separation", 12)
	if _map_region >= 0:
		_header(tr(String(Themes.info(_map_region)["name"])), func() -> void:
			_map_region = -1
			show_map())
	else:
		_header(tr("大陸地圖"), show_main)
	# 難度：簡單全部過關 → 困難；困難全部過關 → 挑戰
	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 10)
	for spec in MODES:
		var open: bool = SaveData.mode_unlocked(spec[0], total) and LevelLib.count(spec[0]) > 0
		var label: String = tr(spec[1])
		var col := Ui.ACCENT if spec[0] == mm else (Ui.PANEL if open else Ui.BG2)
		if spec[0] == mm and spec[0] != "a":
			col = Color("#8e3a2a") if spec[0] == "x" else Color("#c0563f")
		var tb := Ui.button(label, Vector2(0, 60), col)
		if not open:
			tb.icon = PixelUi.icon_scaled("lock", 24)  # 鎖頭圖示（原本的鎖頭表情符號在網頁版顯示不出來）
		tb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tb.add_theme_font_size_override("font_size", 22)
		tb.pressed.connect(_map_tab.bind(spec[0]))
		tabs.add_child(tb)
	_content.add_child(tabs)
	var n := LevelLib.count(mm)
	var cleared := 0
	for i in range(1, n + 1):
		if SaveData.is_cleared(mm, i):
			cleared += 1
	_content.add_child(Ui.label(tr("已過關 %d / %d　★ %d / %d　%s 分") % [cleared, n, SaveData.total_stars(mm), n * 3, Scoring.comma(SaveData.store.total_score())], 22, Ui.TEXT))
	if _map_region < 0 or Themes.first_level(_map_region) > n:
		_map_region = -1
		var ws := ScrollContainer.new()
		ws.size_flags_vertical = Control.SIZE_EXPAND_FILL
		ws.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
		_content.add_child(ws)
		var wm: Control = load("res://scripts/ui/world_map.gd").new()
		wm.mode = mm
		wm.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		wm.region_pressed.connect(func(t: int) -> void:
			_map_region = t
			show_map())
		wm.market_pressed.connect(adventure.show_market)
		ws.add_child(wm)
		# 捲到目前在打的那一區（地圖由南往北，第 1 區在最下面）
		await get_tree().process_frame
		if is_instance_valid(ws) and is_instance_valid(wm):
			ws.scroll_vertical = int(maxf(0.0, wm.focus_y() - ws.size.y * 0.55))
			if mm == "a":
				_region_reward_popup(wm)
		return
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var map := Control.new()
	# 地圖固定 640 寬：寬螢幕（平板、電腦視窗）置中，不要貼在左邊（2026-11-25 全盤檢查）
	map.size_flags_horizontal = Control.SIZE_SHRINK_CENTER | Control.SIZE_EXPAND
	scroll.add_child(map)
	var width := 640.0
	var y := 10.0
	var focus_y := 0.0
	var first_open := -1
	_map_points = []
	_map_series = []
	var chapters := ceili(n / 10.0)
	for ch in range(_map_region * 2, mini(chapters, _map_region * 2 + 2)):  # 這一區的兩段（各 10 關）
		# 章節橫幅
		var info: Dictionary = {"name": Themes.half_name(ch * 10 + 1), "color": Themes.info(ch / 2)["color"]}
		var banner := PanelContainer.new()
		var sb := Ui.card_style(Color(String(info["color"])), 26)
		sb.border_color = Color(String(info["color"])).darkened(0.25)
		sb.border_width_bottom = 8
		banner.add_theme_stylebox_override("panel", sb)
		banner.position = Vector2(20, y)
		banner.size = Vector2(width - 40, BANNER_H - 30)
		var got := 0
		for i in range(ch * 10 + 1, mini(n, ch * 10 + 10) + 1):
			if SaveData.is_cleared(mm, i):
				got += 1
		var bl := Ui.label("%s　%d / %d" % [tr(String(info["name"])), got, mini(n, ch * 10 + 10) - ch * 10], 30, Ui.ink_for(Color(String(info["color"]))))
		banner.add_child(bl)
		map.add_child(banner)
		y += BANNER_H
		# 這一章的 10 個關卡節點，沿蜿蜒小路左右擺動
		for k in 10:
			var lv := ch * 10 + k + 1
			if lv > n:
				break
			var x := width * 0.5 + sin(float(lv) * 1.15) * width * 0.3
			var p := Vector2(x, y + ROW_H * 0.5)
			_map_points.append(p)
			# 第 1、2 章的圖混了好幾個系列：整章用同一種背景（木工房、小鎮）；第 3 章起每章就是一個系列
			if ch == 0:
				_map_series.append("workshop")
			elif ch == 1:
				_map_series.append("town")
			else:
				_map_series.append(String(APictures.PICTURES[lv - 1]["series"]) if lv <= APictures.PICTURES.size() else "")
			var node := _map_node(lv)
			node.position = p - Vector2(NODE, NODE) * 0.5
			map.add_child(node)
			if first_open < 0 and not SaveData.is_cleared(mm, lv):
				first_open = lv
				focus_y = y
			y += ROW_H
		y += 20
	map.custom_minimum_size = Vector2(width, y + 20)
	# 系列背景與小路畫在最底層。2026-11-25：每一關一小塊（原本整張地圖一個節點，幾千個繪圖指令每格都要處理，
	# 捲動時會卡）；切成小塊後畫面外的會被略過
	for k in _map_points.size():
		var row := Control.new()
		row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		row.position = Vector2(0, _map_points[k].y - ROW_H * (1.0 if k > 0 else 0.5))
		row.size = Vector2(width, ROW_H * (1.5 if k > 0 else 1.0))
		row.draw.connect(_draw_road.bind(row, k))
		map.add_child(row)
		map.move_child(row, k)
	# 捲到第一個還沒過的關卡
	await get_tree().process_frame
	if is_instance_valid(scroll):
		scroll.scroll_vertical = int(maxf(0.0, focus_y - 300.0))


## 剛全區完成的區域：看一次森林木匠的木牌（含這一區的獎勵，存檔 seen_intro "region_<id>"）；最後一區的木牌後面接結局
func _region_reward_popup(wm: Control) -> void:
	if not SaveData.enabled or is_instance_valid(_dialog):
		return
	var ids := []
	var done := []
	for t in Themes.count():
		ids.append(Themes.info(t)["id"])
		done.append(wm.region_done(t))
	var seen: Array = SaveData.store.data["seen_intro"]
	var t := Carpenter.pending(seen, ids, done)
	if t < 0:
		return
	if not ("region_" + String(ids[t])) in seen:
		seen.append("region_" + String(ids[t]))
		SaveData.save_data()
	_carpenter_sign(t, wm.rewards(t))


func _carpenter_sign(t: int, rw: Dictionary) -> void:
	Sfx.play("win")
	var last := t == Themes.count() - 1
	var sc := _carpenter_scene("sign")
	sc.theme_id = String(Themes.info(t)["id"])
	sc.title = tr("「%s」全區完成！") % tr(String(Themes.info(t)["name"]))
	sc.next_text = tr("轉過頭") if last else tr("下一站：%s") % tr(String(Themes.info(t + 1)["name"]))
	for b in rw["pets"]:
		sc.pets.append(String(b["kind"]))
	var views := []
	for area in rw["scenes"]:
		views.append(tr(load("res://scripts/ui/world_map.gd")._scene_name(String(area))))
	if not views.is_empty():
		sc.notes.append(tr("小木屋新風景：%s") % "、".join(views))
	sc.done.connect(func() -> void:
		_close_dialog()
		if last:
			_carpenter_ending()
		else:
			_map_region = t + 1
			show_map())
	add_child(sc)
	_dialog = sc


func _carpenter_ending() -> void:
	var sc := _carpenter_scene("ending")
	sc.next_text = tr("擺到營地")
	sc.done.connect(func() -> void:
		Carpenter.finish(SaveData.store)
		SaveData.save_data()
		Sfx.play("win")
		_close_dialog()
		show_cabin("out"))
	add_child(sc)
	_dialog = sc


func _carpenter_scene(kind: String) -> Control:
	var sc: Control = load("res://scripts/ui/carpenter_scene.gd").new()
	sc.mode = kind
	sc.look = forest.my_look()
	return sc


func _map_tab(mode: String) -> void:
	var total := LevelLib.count("a")
	if SaveData.mode_unlocked(mode, total) and LevelLib.count(mode) > 0:
		show_map(mode)
	elif mode == "h":
		Ui.toast(self, tr("簡單的 %d 關全部過關後解鎖困難") % total, 2.0)
	else:
		Ui.toast(self, tr("困難的 %d 關全部過關後解鎖挑戰") % total, 2.0)


## 第 k 關那一塊：這一關的系列背景（2026-11-23）＋從上一關走過來的小路。row 從上一關的中間開始
func _draw_road(row: Control, k: int) -> void:
	var MapBg = load("res://scripts/ui/map_backdrop.gd")
	var off := Vector2(0, -row.position.y)
	MapBg.draw(row, _map_series[k] if k < _map_series.size() else "", Rect2(0, _map_points[k].y - ROW_H * 0.5 + off.y, row.size.x, ROW_H), k)
	if k == 0:
		return
	var a := _map_points[k - 1]
	var b := _map_points[k]
	if b.y - a.y > ROW_H * 1.5:
		return  # 跨章節不連線
	var steps := 9
	var pxu := PixelUi.on()
	for s in steps:
		var t := (s + 0.5) / steps
		var p := a.lerp(b, t) + Vector2(sin(t * PI) * 18.0 * (1.0 if k % 2 == 0 else -1.0), 0) + off
		if pxu:  # 像素小石子：十字疊出來的圓
			var q := (p / 3.0).floor() * 3.0
			row.draw_rect(Rect2(q + Vector2(-6, -9), Vector2(12, 18)), Ui.WOOD_LIGHT)
			row.draw_rect(Rect2(q + Vector2(-9, -6), Vector2(18, 12)), Ui.WOOD_LIGHT)
			row.draw_rect(Rect2(q + Vector2(-3, -6), Vector2(6, 12)), Ui.WOOD)
			row.draw_rect(Rect2(q + Vector2(-6, -3), Vector2(12, 6)), Ui.WOOD)
			continue
		row.draw_circle(p, 9.0, Ui.WOOD_LIGHT)
		row.draw_circle(p, 6.0, Ui.WOOD)


## 地圖上的關卡節點：圓形木牌＋圖的縮圖（沒過是剪影）＋星數；新元素第一次出現的關卡標「新！」
func _map_node(lv: int) -> Control:
	var done := SaveData.is_cleared(_map_mode, lv)
	var d := LevelLib.load_level(_map_mode, lv)
	var b := Button.new()
	b.custom_minimum_size = Vector2(NODE, NODE)
	b.size = Vector2(NODE, NODE)
	var face := Color("#eaf5e2") if done else Ui.PANEL
	# 完美過關（暫存區也消光）：金色圓牌（2026-11-25）
	var perfect := done and SaveData.store.is_perfect(_map_mode, lv)
	if perfect:
		face = Color("#fff0b8")
	var pxu := PixelUi.on()
	for st in ["normal", "hover", "pressed", "disabled"]:
		if pxu:
			b.add_theme_stylebox_override(st, StyleBoxEmpty.new())  # 像素模式：圓形木牌自己畫（見下面）
			continue
		var sb := Ui._key(face, st)
		sb.set_corner_radius_all(int(NODE * 0.5))
		if done:
			sb.border_color = Color("#c9962a") if perfect else Ui.GOOD.darkened(0.1)
		b.add_theme_stylebox_override(st, sb)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	if pxu:
		# 像素圓牌：用原尺寸貼圖畫（不拉伸，像素才方正）；按下時換成沉下去的那張
		var line := Color("#a8781c") if perfect else (Ui.GOOD.darkened(0.3) if done else PixelUi.INK)
		var n := floori(NODE / PixelUi.U) - 1
		b.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		b.draw.connect(func():
			var down := b.get_draw_mode() == BaseButton.DRAW_PRESSED or b.get_draw_mode() == BaseButton.DRAW_HOVER_PRESSED
			var f := face.lightened(0.06) if b.get_draw_mode() == BaseButton.DRAW_HOVER else face
			var tex: Texture2D = PixelUi.disc_box(f, line, n, 2, down).texture
			b.draw_texture(tex, Vector2(floorf((NODE - tex.get_width()) * 0.5), 0.0)))
	# 已過關的關：先開關卡卡片（最快完美通關排行榜＋開始）；還沒過的直接開始，新手不用多點一下（2026-11-27）
	b.pressed.connect(_level_panel.bind(_map_mode, lv) if done else _start.bind(_map_mode, lv))
	Ui._add_press_feel(b)
	var cc := CenterContainer.new()
	cc.set_anchors_preset(Control.PRESET_FULL_RECT)
	cc.offset_bottom = -6
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(cc)
	if d.has("picture"):
		var rows: Array = d["picture"]["rows"]
		cc.add_child(PictureView.make(rows, floorf(64.0 / maxf(rows.size(), String(rows[0]).length())), not done))
	# 關卡編號（左下）、星數（上方）
	var num := Ui.label(str(lv), 22, Ui.TEXT)
	num.position = Vector2(-10, NODE - 34)
	num.size = Vector2(44, 30)
	var nb := StyleBoxFlat.new()
	nb.anti_aliasing = false  # 像素風：不要平滑邊緣
	nb.bg_color = Ui.PANEL
	nb.border_color = Ui.LINE
	nb.set_border_width_all(2)
	nb.set_corner_radius_all(14)
	num.add_theme_stylebox_override("normal", _px_tag(Ui.PANEL) if pxu else nb)
	num.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(num)
	var st := SaveData.stars(_map_mode, lv)
	var stars: Control = StarRow.make(st, 30.0)
	stars.position = Vector2(0, -24)
	stars.size = Vector2(NODE, 30)
	b.add_child(stars)
	var boss: Dictionary = load("res://scripts/core/chapter_boss.gd").of(_map_mode, lv)
	if not boss.is_empty():
		# 章末頭目（2026-11-25）：右上角紫紅色「頭目」牌子，左上角站著頭目
		var btag := Ui.label(tr("頭目"), 18, Color("#fffaf0"))
		var bsb := StyleBoxFlat.new()
		bsb.anti_aliasing = false  # 像素風：不要平滑邊緣
		bsb.bg_color = Color("#8e3b8f")
		bsb.set_corner_radius_all(12)
		bsb.content_margin_left = 6
		bsb.content_margin_right = 6
		btag.add_theme_stylebox_override("normal", _px_tag(Color("#8e3b8f")) if pxu else bsb)
		btag.position = Vector2(NODE - 40, -4)
		btag.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(btag)
		var bface: Control = load("res://scripts/ui/critter_view.gd").new()
		bface.kind = String(boss["kind"])
		bface.mouse_filter = Control.MOUSE_FILTER_IGNORE
		bface.position = Vector2(-40, -40)
		bface.size = Vector2(80, 80)
		b.add_child(bface)
	elif String(d.get("intro", "")) != "":
		var tag := Ui.label(tr("新！"), 18, Color("#fffaf0"))
		var tb := StyleBoxFlat.new()
		tb.anti_aliasing = false  # 像素風：不要平滑邊緣
		tb.bg_color = Ui.DANGER
		tb.set_corner_radius_all(12)
		tb.content_margin_left = 6
		tb.content_margin_right = 6
		tag.add_theme_stylebox_override("normal", _px_tag(Ui.DANGER) if pxu else tb)
		tag.position = Vector2(NODE - 34, -4)
		tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(tag)
	return b


## 像素模式的小標籤底（關卡編號、「新！」）：像素框、內距很小
func _px_tag(face: Color) -> StyleBox:
	var sb := PixelUi.box(face, "plain", 0)
	sb.content_margin_left = 6
	sb.content_margin_right = 6
	sb.content_margin_top = 0
	sb.content_margin_bottom = 0
	return sb


## 關卡卡片：圖的縮圖（沒過關是剪影）、關卡編號、星數、最佳分數、今天剩幾次
func _level_card(proto: String, i: int) -> Control:
	var done := SaveData.is_cleared(proto, i)
	var d := LevelLib.load_level(proto, i)
	var face := Color("#eaf5e2") if done else Ui.PANEL
	var b := Button.new()
	b.custom_minimum_size = Vector2(149, 232)
	for st in ["normal", "hover", "pressed", "disabled"]:
		var sb := Ui._key(face, st)
		if done:
			sb.border_color = Ui.GOOD.darkened(0.1)
		b.add_theme_stylebox_override(st, sb)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.pressed.connect(_start.bind(proto, i))
	Ui._add_press_feel(b)
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.offset_top = 10
	v.offset_bottom = -14
	v.add_theme_constant_override("separation", 2)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(v)
	var num := Ui.label(str(i), 24, Ui.TEXT)
	num.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(num)
	var cc := CenterContainer.new()
	cc.custom_minimum_size = Vector2(0, 100)
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if d.has("picture"):
		var rows: Array = d["picture"]["rows"]
		var pic := PictureView.make(rows, floorf(92.0 / maxf(rows.size(), String(rows[0]).length())), not done)
		cc.add_child(pic)
	v.add_child(cc)
	var st := SaveData.stars(proto, i)
	var stars: Control = StarRow.make(st, 28.0)
	v.add_child(stars)
	var best := SaveData.store.best_score(proto, i)
	var sc := Ui.label(Scoring.comma(best) if best > 0 else "—", 20, Ui.TEXT if best > 0 else Ui.DIM)
	sc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(sc)
	if Release.ATTEMPT_LIMIT:  # 沒有廣告就不限每天挑戰次數，也不用顯示剩幾次
		var left := maxi(0, SaveData.attempts_left(proto, i))
		var tl := Ui.label((tr("剩 %d 次") % left) if left > 0 else tr("明天再來"), 18, Ui.DIM if left > 0 else Ui.DANGER)
		tl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_child(tl)
	return b


const ITEM_NAMES := {"undo": "撤銷", "hint": "提示", "slot": "托盤 +1"}


func show_gallery() -> void:
	help_once.call_deferred("gallery")  # 第一次打開跳說明卡（2026-11-30）
	_clear()
	_show_tabs("gallery")
	(func(): Ui.wrap_long(_content, 180)).call_deferred()  # 系列獎勵、領取按鈕的外文較長：換行（2026-11-26）
	var top := HBoxContainer.new()
	var back := Ui.button(tr("‹ 返回"), Vector2(150, 76))
	back.pressed.connect(show_main)
	top.add_child(back)
	var t := Ui.label(tr("收藏"), 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	_content.add_child(top)
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 14)
	scroll.add_child(list)
	# 物品圖鑑（2026-11-23）：所有物品的收集
	var pr: Array = load("res://scripts/core/collection.gd").progress(SaveData.store)
	var ib := Ui.button(tr("物品圖鑑　已收集 %d / %d 件　›") % [int(pr[0]), int(pr[1])], Vector2(0, 84), Ui.PALETTE[2])
	ib.add_theme_font_size_override("font_size", 26)
	ib.pressed.connect(func(): load("res://scripts/ui/collection_page.gd").new(self).show())
	list.add_child(ib)
	list.add_child(_sticker_book())
	# 依主題系列分組：關卡編號 → 圖 id → 系列
	var by_series := {}
	for i in range(1, LevelLib.count("a") + 1):
		var d := LevelLib.load_level("a", i)
		if not d.has("picture"):
			continue
		var sid := _series_of(String(d["picture"]["id"]))
		if not by_series.has(sid):
			by_series[sid] = []
		by_series[sid].append([i, d])
	for se in APictures.SERIES:
		var entries: Array = by_series.get(se["id"], [])
		if entries.is_empty():
			continue
		var got := 0
		var three := 0
		for en in entries:
			if SaveData.is_cleared("a", int(en[0])):
				got += 1
			if SaveData.stars("a", int(en[0])) >= 3:
				three += 1
		list.add_child(_series_header(se, got, entries.size(), three))
		var grid := GridContainer.new()
		grid.columns = Ui.grid_cols(4)  # 2026-12-08：長語言 3 欄
		grid.add_theme_constant_override("h_separation", 12)
		grid.add_theme_constant_override("v_separation", 12)
		list.add_child(grid)
		for en in entries:
			grid.add_child(_gallery_cell(int(en[0]), en[1]))


const Achievements = preload("res://scripts/core/achievements.gd")


## 貼紙簿：已拿到的貼紙彩色、沒拿到的灰色；點一下看條件
func _sticker_book() -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	var have: Array = SaveData.store.data["stickers"]
	if PixelUi.on():
		v.add_child(load("res://scripts/ui/page_deco.gd").banner(tr("貼紙簿"), "star", "%d / %d" % [have.size(), Achievements.LIST.size()]))
	else:
		v.add_child(Ui.label(tr("貼紙簿　%d / %d") % [have.size(), Achievements.LIST.size()], 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	# 2026-11-25：貼紙簿改成一頁方格紙，每張貼紙是手點的像素畫（白色割線邊、陰影、微微歪著貼），下面寫名字
	var page := PanelContainer.new()
	var psb := Ui.card_style(Color("#fbf3e2"), 22)
	psb.set_content_margin_all(14)
	page.add_theme_stylebox_override("panel", psb)
	var grid := GridContainer.new()
	grid.columns = 4
	grid.add_theme_constant_override("h_separation", 8)
	grid.add_theme_constant_override("v_separation", 10)
	page.add_child(grid)
	var PixelStickers = load("res://scripts/ui/pixel_stickers.gd")
	for k in Achievements.LIST.size():
		var a: Dictionary = Achievements.LIST[k]
		var got: bool = a["id"] in have
		var b := Button.new()
		b.custom_minimum_size = Vector2(150, 168)
		b.flat = true
		b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
		var art := Control.new()
		art.set_anchors_preset(Control.PRESET_FULL_RECT)
		art.offset_bottom = -34
		art.mouse_filter = Control.MOUSE_FILTER_IGNORE
		art.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		var id := String(a["id"])
		var tilt := float((k * 7) % 11 - 5)
		art.draw.connect(func():
			# 方格紙底
			for gx in range(0, int(art.size.x), 16):
				art.draw_line(Vector2(gx, 0), Vector2(gx, art.size.y), Color(0.6, 0.45, 0.25, 0.08), 1.0)
			for gy in range(0, int(art.size.y), 16):
				art.draw_line(Vector2(0, gy), Vector2(art.size.x, gy), Color(0.6, 0.45, 0.25, 0.08), 1.0)
			PixelStickers.draw(art, id, Rect2(Vector2.ZERO, art.size), not got, tilt if got else 0.0))
		b.add_child(art)
		var nm := Ui.label(tr(String(a["name"])) if got else "？？？", 18, Ui.TEXT if got else Ui.DIM)
		nm.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
		nm.offset_top = -32
		Ui.fit_clip(nm)
		nm.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(nm)
		b.pressed.connect(_sticker_info.bind(a, got))
		grid.add_child(b)
	v.add_child(page)
	return v


func _sticker_info(a: Dictionary, got: bool) -> void:
	Ui.toast(self, ("%s：%s" % [tr(String(a["name"])), tr(String(a["desc"]))]) + ("" if got else "（" + tr("還沒拿到") + "）"))


static func _series_of(pic_id: String) -> String:
	for p in APictures.PICTURES:
		if p["id"] == pic_id:
			return String(p.get("series", ""))
	return ""


## 系列標題：收集進度（10 張的系列有集滿獎勵）＋全部 3 星的進度與獎勵
func _series_header(se: Dictionary, got: int, total: int, three: int = 0) -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	if PixelUi.on():  # 2026-11-25：像素介面的系列標題是木頭招牌
		v.add_child(load("res://scripts/ui/page_deco.gd").banner(tr(String(se["name"])), "book", "%d / %d" % [got, total]))
		var spacer := Control.new()
		spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(spacer)
	else:
		var name_l := Ui.label(tr("%s　%d / %d") % [tr(String(se["name"])), got, total], 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
		name_l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(name_l)
	if se.has("reward"):  # 10 張的系列才有集滿獎勵
		row.add_child(_series_reward_widget(String(se["id"]), se["reward"], got >= total, tr("集滿送 ")))
	v.add_child(row)
	var row3 := HBoxContainer.new()
	row3.add_theme_constant_override("separation", 12)
	var l3 := Ui.label(tr("★ 全部 3 星　%d / %d") % [three, total], 22, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	l3.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row3.add_child(l3)
	row3.add_child(_series_reward_widget(String(se["id"]) + "_3star", se["reward3"], three >= total, tr("全三星送 ")))
	v.add_child(row3)
	return v


func _series_reward_widget(key: String, reward: Dictionary, ready: bool, prefix: String) -> Control:
	var reward_txt := _reward_text(reward)
	if SaveData.store.series_claimed(key):
		return Ui.label(tr("已領取"), 22, Ui.GOOD)
	if ready:
		var b := Ui.button(tr("領取：") + reward_txt, Vector2(0, 60), Ui.ACCENT)
		b.add_theme_font_size_override("font_size", 22)
		b.pressed.connect(_claim_reward.bind(key, reward))
		return b
	return Ui.label(prefix + reward_txt, 20, Ui.DIM)


const REWARD_KIND := {"theme": "小屋主題", "frame": "相框", "tray": "工具盤", "pet": "寵物", "skin": "方塊造型", "sound": "方塊音色"}


func _reward_text(rw: Dictionary) -> String:
	for k in REWARD_KIND:
		if rw.has(k):
			return tr(REWARD_KIND[k]) + tr("「%s」") % tr(String(Products.find(String(rw[k])).get("name", "")))
	var parts := []
	for it in rw:
		parts.append("%s ×%d" % [tr(String(ITEM_NAMES.get(it, it))), rw[it]])
	return tr("、").join(parts)


## 領取系列獎勵（key：系列 id，或「系列 id_3star」）
func _claim_reward(key: String, reward: Dictionary) -> void:
	var th := ""
	for k in REWARD_KIND:
		if reward.has(k):
			th = String(reward[k])
	var had := th != "" and Products.owns(SaveData.store, th)
	if SaveData.claim_series(key, reward):
		if th != "" and not had:
			Products.equip(SaveData.store, th)  # 拿到就直接換上
			ABoardView.tray = String(Products.shop(SaveData.store)["tray"])
			FrameSkin.current = String(Products.shop(SaveData.store)["frame"])
			SaveData.save_data()
		show_gallery()
		check_stickers()
		Sfx.play("win")
		if had:
			Ui.toast(self, tr("已經擁有，改送 %d 金幣") % SaveData.store.SERIES_DUP_GOLD)
		else:
			Ui.toast(self, tr("獲得%s，已經換上！") % _reward_text(reward))


func _gallery_cell(i: int, d: Dictionary) -> Control:
	var done := SaveData.is_cleared("a", i)
	var cell := VBoxContainer.new()
	cell.custom_minimum_size = Vector2(Ui.grid_cell_w(146, 4), 0)
	var frame := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = Ui.BG2
	sb.set_corner_radius_all(14)
	sb.set_content_margin_all(8)
	frame.add_theme_stylebox_override("panel", sb)
	var cc := CenterContainer.new()
	cc.custom_minimum_size = Vector2(130, 150)
	if done:
		# 2026-11-25：圖鑑裡收集到的圖也套上玩家選的相框（開發者問買的相框套用到哪）
		var rws: Array = d["picture"]["rows"]
		var pv := PictureView.make(rws, floorf(84.0 / maxf(rws.size(), String(rws[0]).length())))
		pv.framed = true
		cc.add_child(pv)
	else:
		cc.add_child(PictureView.make(d["picture"]["rows"], 14.0, true))
	frame.add_child(cc)
	cell.add_child(frame)
	var nm := Ui.label(("%d. %s" % [i, tr(String(d["picture"]["name"]))]) if done else (tr("%d. ？？？") % i), 20, Ui.TEXT if done else Ui.DIM)
	Ui.fit_clip(nm)  # 2026-11-30：英日文圖名太長會把整排撐寬、頁面超出右緣；改成縮字／截斷
	cell.add_child(nm)
	return cell

# ---------- 我的關卡（自己畫） ----------

var _import_edit: LineEdit
var _dialog: Control


func show_custom() -> void:
	if ScenePages.look["custom"] != "" and PixelUi.on():
		ScenePages.new(self).show_custom()
		return
	_clear()
	var top := HBoxContainer.new()
	var back := Ui.button(tr("‹ 返回"), Vector2(150, 76))
	back.pressed.connect(show_main)
	top.add_child(back)
	var t := Ui.label(tr("我的關卡"), 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	_content.add_child(top)
	var draw := Ui.button(tr("＋ 畫新關卡"), Vector2(0, 96), Ui.ACCENT)
	draw.pressed.connect(_open_editor.bind(-1))
	_content.add_child(draw)
	var imp := HBoxContainer.new()
	imp.add_theme_constant_override("separation", 12)
	_import_edit = LineEdit.new()
	_import_edit.placeholder_text = tr("貼上朋友的分享代碼")
	_import_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_import_edit.custom_minimum_size = Vector2(0, 72)
	_import_edit.add_theme_font_size_override("font_size", 24)
	imp.add_child(_import_edit)
	var ib := Ui.button(tr("匯入"), Vector2(120, 72))
	ib.pressed.connect(_import_code)
	imp.add_child(ib)
	_content.add_child(imp)
	var list: Array = SaveData.store.data["custom"]
	if list.is_empty():
		var hint := Ui.label(tr("還沒有作品。畫一張像素圖，就會自動變成保證有解的關卡！\n每種顏色的格數要是 3 的倍數。"), 24, Ui.DIM)
		hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_content.add_child(hint)
		return
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 12)
	scroll.add_child(v)
	for i in list.size():
		v.add_child(_custom_row(i, list[i]))


func _custom_row(i: int, e: Dictionary) -> Control:
	var d := ACustom.decode(String(e["code"]))
	var panel := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = Ui.BG2
	sb.set_corner_radius_all(16)
	sb.set_content_margin_all(12)
	panel.add_theme_stylebox_override("panel", sb)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 12)
	panel.add_child(row)
	var cc := CenterContainer.new()
	cc.custom_minimum_size = Vector2(90, 100)
	if not d.is_empty():
		var rws: Array = d["rows"]
		cc.add_child(PictureView.make(rws, floorf(88.0 / maxf(rws.size(), String(rws[0]).length()))))
	row.add_child(cc)
	var info := VBoxContainer.new()
	info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	info.add_child(Ui.label(String(e["name"]), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	var diff := "" if d.is_empty() else String(ACustom.DIFFICULTY_NAMES.get(d["difficulty"], ""))
	info.add_child(Ui.label(diff, 22, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT))
	var btns := HBoxContainer.new()
	btns.add_theme_constant_override("separation", 8)
	for spec in [[tr("玩"), _play_custom, Ui.ACCENT], [tr("編輯"), _open_editor, Ui.PANEL], [tr("分享"), _share_custom, Ui.PANEL], [tr("刪除"), _ask_delete_custom, Ui.PANEL]]:
		var b := Ui.button(spec[0], Vector2(88, 60), spec[2])
		b.add_theme_font_size_override("font_size", 22)
		b.pressed.connect(spec[1].bind(i))
		btns.add_child(b)
	info.add_child(btns)
	row.add_child(info)
	return panel


func _open_editor(index: int) -> void:
	Session.edit_index = index
	get_tree().change_scene_to_file("res://scenes/editor_a.tscn")


func _play_custom(i: int) -> void:
	var e: Dictionary = SaveData.store.data["custom"][i]
	var d := ACustom.decode(String(e["code"]))
	Ui.toast(self, tr("關卡產生中…"), 1.0)
	await get_tree().process_frame
	await get_tree().process_frame
	var level := {} if d.is_empty() else ACustom.make_level(d["rows"], d["name"], d["difficulty"])
	if level.is_empty():
		Ui.toast(self, tr("這個作品的代碼壞掉了"))
		return
	Session.custom = {"name": String(e["name"]), "level": level, "index": i}
	get_tree().change_scene_to_file("res://scenes/game_a.tscn")


func _share_custom(i: int) -> void:
	var code := String(SaveData.store.data["custom"][i]["code"])
	DisplayServer.clipboard_set(code)
	var box := LineEdit.new()
	box.text = code
	box.editable = false
	box.custom_minimum_size = Vector2(480, 64)
	box.add_theme_font_size_override("font_size", 18)
	_close_dialog()
	_dialog = Ui.overlay(self, tr("分享代碼"), tr("已複製到剪貼簿。朋友在「我的關卡」貼上代碼按匯入，就能玩到同一關。"), Ui.ACCENT, [[tr("關閉"), _close_dialog]], box)


func _ask_delete_custom(i: int) -> void:
	var e: Dictionary = SaveData.store.data["custom"][i]
	_close_dialog()
	_dialog = Ui.overlay(self, tr("刪除作品？"), tr("「%s」刪除後無法復原。") % e["name"], Ui.DANGER, [
		[tr("刪除"), _delete_custom.bind(i), Ui.DANGER], [tr("取消"), _close_dialog]])


func _delete_custom(i: int) -> void:
	SaveData.store.data["custom"].remove_at(i)
	SaveData.save_data()
	_close_dialog()
	show_custom()


func _close_dialog() -> void:
	if is_instance_valid(_dialog):
		_dialog.queue_free()
	_dialog = null


func _import_code() -> void:
	var d := ACustom.decode(_import_edit.text)
	if d.is_empty():
		Ui.toast(self, tr("代碼不正確，請確認有完整貼上"))
		return
	SaveData.store.data["custom"].append({"name": d["name"], "code": ACustom.encode(d["rows"], d["name"], d["difficulty"])})
	SaveData.save_data()
	show_custom()
	Ui.toast(self, tr("已匯入「%s」") % d["name"])


## 選關卡片（2026-11-27 開發者：「每一關的選關頁面根據每一玩家的第一次完美通關耗時列排行榜」）：
## 星數、最佳分數、「最快完美通關」排行榜（只算每位玩家第一次完美過關的耗時，越快越前面）＋開始按鈕。
## 有填 Supabase 設定（OnlineConfig）就列全部玩家；沒有設定時只列自己的紀錄
## 選關卡片（2026-12-08 開發者：排行榜與改名不要擋在「開始」前面）：只留星星、最佳分數、開始；
## 最快完美通關排行與改名搬到 _level_rank（從這裡按一下、或過關面板「看排行榜」進去才讀取）
func _level_panel(proto: String, level: int) -> void:
	_close_dialog()
	var box := VBoxContainer.new()
	box.custom_minimum_size = Vector2(508, 0)
	box.add_theme_constant_override("separation", 8)
	box.add_child(StarRow.make(SaveData.stars(proto, level), 40.0))
	var best := SaveData.store.best_score(proto, level)
	box.add_child(Ui.label(tr("最佳分數 %s") % (Scoring.comma(best) if best > 0 else "—"), 24, Ui.TEXT))
	if proto in ["a", "h"] and ABoard.chain_star_level(LevelLib.load_level(proto, level), level):
		box.add_child(Ui.label(tr("三星：不撞牆＋連擊 ×%d") % ABoard.STAR_STREAK, 20, Ui.DIM))  # 2026-12-08 主線連消、2026-12-13 改看連擊
	_dialog = Ui.overlay(self, tr("第 %d 關") % level, "", Ui.ACCENT, [[tr("開始"), _start.bind(proto, level), Ui.ACCENT],
		[tr("完美通關排行"), _level_rank.bind(proto, level)], [tr("返回"), _close_dialog]], box)


func _level_rank(proto: String, level: int) -> void:
	_close_dialog()
	var box := VBoxContainer.new()
	box.custom_minimum_size = Vector2(508, 0)
	box.add_theme_constant_override("separation", 8)
	var online := Leaderboard.level_online()
	box.add_child(Ui.label(tr("完美通關排行") + ("" if online else "（" + tr("我的紀錄") + "）"), 26, Color("#b8860b")))
	# 2026-12-09 開發者：「把關卡通關時間跟連擊分合算，重新排行，只顯示前十名及自己」
	var rule := Ui.label(tr("成績＝第一次完美通關用時減掉連消加分（每 1 分算 1 秒），只列前 10 名和你"), 18, Ui.DIM)
	rule.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	box.add_child(rule)
	var rows := VBoxContainer.new()
	rows.add_theme_constant_override("separation", 4)
	box.add_child(rows)
	if online:
		box.add_child(_name_row(proto, level))
	_dialog = Ui.overlay(self, tr("第 %d 關") % level, "", Ui.ACCENT, [[tr("返回"), _level_panel.bind(proto, level)]], box)
	var mine := SaveData.store.perfect_time(proto, level)
	var my_chain := SaveData.store.perfect_chain(proto, level)
	if not online:
		_fill_level_times(rows, {"entries": [{"rank": 1, "name": tr("你"), "ms": mine, "chain": my_chain, "me": true}] if mine > 0 else []}, mine, my_chain)
		return
	rows.add_child(Ui.label(tr("讀取中…"), 22, Ui.DIM))
	var res: Dictionary = await Leaderboard.load_level_times(proto, level)
	if is_instance_valid(rows):
		_fill_level_times(rows, res, mine, my_chain)


func _fill_level_times(rows: VBoxContainer, res: Dictionary, mine: int, my_chain: int = 0) -> void:
	for c in rows.get_children():
		c.queue_free()
	var entries: Array = res.get("entries", [])
	if bool(res.get("offline", false)):
		# 錯誤代碼（登入讀取/直接讀取的 HTTP 狀態，0 = 網路不通）方便回報（2026-11-28）
		var err := String(res.get("error", ""))
		rows.add_child(Ui.label(tr("連不上排行榜，先列出自己的紀錄") + ("（%s）" % err if err != "" else ""), 20, Ui.DANGER))
	elif int(res.get("total", 0)) > 1:
		rows.add_child(Ui.label(tr("共 %d 位玩家完美通關") % int(res["total"]), 20, Ui.DIM))
	# 沒登入也讀到了排行：標不出哪筆是自己，用本機紀錄補一行「你」
	var own_line := not bool(res.get("offline", false)) and not bool(res.get("signed_in", true)) and mine > 0
	if entries.is_empty():
		if own_line:
			rows.add_child(_rank_row("…", tr("你"), mine, my_chain, true))
			return
		var hint := tr("還沒有完美通關的紀錄。\n完美通關 = 盤面清空時托盤也消光") if mine <= 0 else ""
		if hint != "":
			var hl := Ui.label(hint, 20, Ui.DIM)
			hl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			rows.add_child(hl)
		return
	for e in entries.slice(0, LB.LEVEL_TOP):
		var me := bool(e.get("me", false))
		var who := String(e["name"])
		if me and who != tr("你"):
			who += "（" + tr("你") + "）"
		rows.add_child(_rank_row(str(int(e["rank"])), who, int(e["ms"]), int(e.get("chain", 0)), me))
	var my: Dictionary = res.get("me", {})
	if not my.is_empty() and int(my["rank"]) > mini(LB.LEVEL_TOP, entries.size()):
		rows.add_child(_rank_row(str(int(my["rank"])), tr("你"), int(my["ms"]), int(my.get("chain", 0)), true))
	elif own_line:
		rows.add_child(_rank_row("…", tr("你"), mine, my_chain, true))


## 排行榜的一列（2026-12-17 固定寬欄）：名次靠左、名字、連消扣的秒數、成績靠右，每一列都對齊
func _rank_row(rank: String, who: String, ms: int, chain: int, me: bool) -> Control:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 8)
	var col := Ui.GOOD if me else Ui.TEXT
	var rl := Ui.label(rank, 24, col, HORIZONTAL_ALIGNMENT_LEFT)
	rl.custom_minimum_size.x = 48
	h.add_child(rl)
	var nl := Ui.label(who, 24, col, HORIZONTAL_ALIGNMENT_LEFT)
	nl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	nl.clip_text = true
	nl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	h.add_child(nl)
	var cl := Ui.label(tr("連消 −%d 秒") % chain if chain > 0 else "", 17, Ui.DIM, HORIZONTAL_ALIGNMENT_RIGHT)
	cl.custom_minimum_size.x = 124
	cl.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(cl)
	var tl := Ui.label(fmt_ms_tenths(LB.rank_ms(ms, chain)), 24, col, HORIZONTAL_ALIGNMENT_RIGHT)
	tl.custom_minimum_size.x = 104
	h.add_child(tl)
	return h



# ---------- 自訂排行榜名字（2026-11-28 開發者：名字「自由輸入」） ----------

var _renaming := false


## 選關卡片底下「你的名字：○○　[改名]」
func _name_row(proto: String, level: int) -> Control:
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 12)
	var nl := Ui.label(tr("你的名字：%s") % "…", 20, Ui.DIM)
	row.add_child(nl)
	var b := Ui.button(tr("改名"), Vector2(110, 52))
	b.add_theme_font_size_override("font_size", 20)
	b.pressed.connect(_ask_rename.bind(proto, level))
	row.add_child(b)
	_fill_my_name(nl)
	return row


func _fill_my_name(nl: Label) -> void:
	var n: String = await Leaderboard.my_name()
	if is_instance_valid(nl):
		nl.text = tr("你的名字：%s") % (n if n != "" else tr("玩家"))


func _ask_rename(proto: String, level: int) -> void:
	var edit := LineEdit.new()
	edit.text = String(SaveData.store.data.get("nickname", ""))
	edit.placeholder_text = tr("輸入名字")
	edit.max_length = PlayerName.NameChars.MAX_LEN
	edit.alignment = HORIZONTAL_ALIGNMENT_CENTER
	edit.custom_minimum_size = Vector2(440, 76)
	edit.add_theme_font_size_override("font_size", 28)
	edit.text_submitted.connect(func(_t: String) -> void: _do_rename(edit, proto, level))
	_close_dialog()
	_dialog = Ui.overlay(self, tr("改名"), tr("排行榜上的名字，最多 %d 個字") % PlayerName.NameChars.MAX_LEN, Ui.ACCENT, [
		[tr("好"), _do_rename.bind(edit, proto, level), Ui.ACCENT], [tr("取消"), _level_rank.bind(proto, level)]], edit)
	edit.grab_focus.call_deferred()


## 第一次開遊戲：取名字（排行榜用）→ 接著 then（開場故事）。可以選「用自動名字」跳過
func _ask_first_name(then: Callable) -> void:
	var edit := LineEdit.new()
	edit.placeholder_text = tr("輸入名字")
	edit.max_length = PlayerName.NameChars.MAX_LEN
	edit.alignment = HORIZONTAL_ALIGNMENT_CENTER
	edit.custom_minimum_size = Vector2(440, 76)
	edit.add_theme_font_size_override("font_size", 28)
	edit.text_submitted.connect(func(_t: String) -> void: _submit_first_name(edit, then))
	_close_dialog()
	_dialog = Ui.overlay(self, tr("幫自己取個名字"), tr("排行榜上會用這個名字，之後也可以在選關卡片改名"), Ui.ACCENT, [
		[tr("好"), _submit_first_name.bind(edit, then), Ui.ACCENT], [tr("用自動名字"), _finish_first_name.bind(then)]], edit)
	edit.grab_focus.call_deferred()


func _submit_first_name(edit: LineEdit, then: Callable) -> void:
	if _renaming or not is_instance_valid(edit):
		return
	var n := PlayerName.clean(edit.text)
	var why := PlayerName.check(n)
	if why != "":
		Ui.toast(self, _name_reason(why), 2.5)
		return
	_renaming = true
	var r: Dictionary = await Leaderboard.set_my_name(n)
	_renaming = false
	if not r["ok"]:
		Ui.toast(self, _name_reason(String(r["reason"])), 2.5)
		return
	_finish_first_name(then)


func _finish_first_name(then: Callable) -> void:
	if not "name_ask" in SaveData.store.data["seen_intro"]:
		SaveData.store.data["seen_intro"].append("name_ask")
		SaveData.save_data()
	then.call()


func _do_rename(edit: LineEdit, proto: String, level: int) -> void:
	if _renaming or not is_instance_valid(edit):
		return
	var n := PlayerName.clean(edit.text)
	var why := PlayerName.check(n)
	if why != "":
		Ui.toast(self, _name_reason(why), 2.5)
		return
	_renaming = true
	var r: Dictionary = await Leaderboard.set_my_name(n)
	_renaming = false
	if not r["ok"]:
		Ui.toast(self, _name_reason(String(r["reason"])), 2.5)
		return
	Ui.toast(self, tr("已改名為「%s」") % String(r["name"]))
	_level_rank(proto, level)


func _name_reason(why: String) -> String:
	var t := tr(PlayerName.reason_text(why))
	return t % PlayerName.NameChars.MAX_LEN if why == "long" else t


## 毫秒 → 「1:23.4」
static func fmt_ms_tenths(ms: int) -> String:
	return LB.time_text(ms)


func _start(proto: String, level: int) -> void:
	Session.proto = proto
	Session.level = level
	get_tree().change_scene_to_file(PROTOS[proto]["scene"])


# ---------- 推動模式選關（2026-11-23 重新設計：紫色主題、大卡片、進度條） ----------

const PUSH_COLOR := Color("#8e7cc3")


func _show_push_select() -> void:
	_clear()
	_content.add_theme_constant_override("separation", 14)
	_header(tr("推動模式"), show_main)
	var n := LevelLib.count("p")
	if n == 0:
		_content.add_child(Ui.label(tr("找不到關卡檔，請先執行 tools/build_levels.gd"), 26, Ui.DANGER))
		return
	var cleared := 0
	var score_sum := 0
	var next := 0
	for i in range(1, n + 1):
		if SaveData.is_cleared("p", i):
			cleared += 1
		elif next == 0:
			next = i
		score_sum += SaveData.store.best_score("p", i)
	_content.add_child(_push_banner(cleared, n, SaveData.total_stars("p"), score_sum))
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content.add_child(scroll)
	var grid := GridContainer.new()
	grid.columns = 2
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 16)
	grid.add_theme_constant_override("v_separation", 16)
	scroll.add_child(grid)
	for i in range(1, n + 1):
		grid.add_child(_push_card(i, i == next))


## 上方紫色說明卡：圖示＋玩法一句話＋過關／星星進度條＋總分
func _push_banner(cleared: int, n: int, stars: int, score_sum: int) -> Control:
	var card := PanelContainer.new()
	var cs := Ui.card_style(PUSH_COLOR, 24)
	cs.set_content_margin_all(18)
	card.add_theme_stylebox_override("panel", cs)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 16)
	card.add_child(h)
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = "push"
	ic.custom_minimum_size = Vector2(130, 96)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(ic)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 6)
	h.add_child(v)
	var tip := Ui.label(tr("方塊滑出去時，會把擋路的方塊一起推走。步數越少，星星越多！"), 20, Color("#fffaf0"), HORIZONTAL_ALIGNMENT_LEFT)
	tip.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(tip)
	v.add_child(_progress_row(tr("過關"), cleared, n))
	v.add_child(_progress_row("★", stars, n * 3))
	v.add_child(Ui.label(tr("總分 %s") % Scoring.comma(score_sum), 20, Color("#fff1c9"), HORIZONTAL_ALIGNMENT_LEFT))
	return card


func _progress_row(label: String, got: int, total: int) -> Control:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	var l := Ui.label(label, 18, Color("#fffaf0"), HORIZONTAL_ALIGNMENT_LEFT)
	l.custom_minimum_size = Vector2(44, 0)
	row.add_child(l)
	var bar := ProgressBar.new()
	bar.max_value = maxi(1, total)
	bar.value = got
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0, 16)
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var bg := StyleBoxFlat.new()
	bg.anti_aliasing = false  # 像素風：不要平滑邊緣
	bg.bg_color = Color(1, 1, 1, 0.25)
	bg.set_corner_radius_all(8)
	var fg := StyleBoxFlat.new()
	fg.anti_aliasing = false  # 像素風：不要平滑邊緣
	fg.bg_color = Color("#f5c84c")
	fg.set_corner_radius_all(8)
	bar.add_theme_stylebox_override("background", bg)
	bar.add_theme_stylebox_override("fill", fg)
	if PixelUi.on():
		bar.custom_minimum_size.y = 18
		bar.add_theme_stylebox_override("background", PixelUi.bar_box(Color(1, 1, 1, 0.3)))
		bar.add_theme_stylebox_override("fill", PixelUi.bar_box(Color("#f5c84c")))
		bar.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	row.add_child(bar)
	row.add_child(Ui.label("%d / %d" % [got, total], 18, Color("#fffaf0")))
	return row


## 關卡大卡片：紫色頂條（關卡編號＋名稱）、木框縮圖、星星、標準步數、今天剩餘次數（圓點）
func _push_card(i: int, is_next: bool) -> Control:
	var done := SaveData.is_cleared("p", i)
	var d := LevelLib.load_level("p", i)
	var b := Button.new()
	b.custom_minimum_size = Vector2(0, 296)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var face := Color("#f3effb") if done else Ui.PANEL
	for st in ["normal", "hover", "pressed", "disabled"]:
		var sb := Ui._key(face, st)
		sb.set_corner_radius_all(22)
		if is_next:
			sb.border_color = Color("#f5c84c")
			sb.set_border_width_all(4)
			sb.border_width_bottom = 8
		b.add_theme_stylebox_override(st, sb)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.pressed.connect(_start.bind("p", i))
	Ui._add_press_feel(b)
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.offset_left = 10
	v.offset_right = -10
	v.offset_top = 10
	v.offset_bottom = -16
	v.add_theme_constant_override("separation", 8)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(v)
	# 頂條
	var top := PanelContainer.new()
	var ts := StyleBoxFlat.new()
	ts.anti_aliasing = false  # 像素風：不要平滑邊緣
	ts.bg_color = PUSH_COLOR if done or is_next else PUSH_COLOR.lerp(Ui.PANEL, 0.45)
	ts.set_corner_radius_all(14)
	ts.content_margin_left = 12
	ts.content_margin_right = 12
	ts.content_margin_top = 4
	ts.content_margin_bottom = 4
	top.add_theme_stylebox_override("panel", ts)
	top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var th := HBoxContainer.new()
	th.mouse_filter = Control.MOUSE_FILTER_IGNORE
	top.add_child(th)
	var num := Ui.label(tr("第 %d 關") % i, 22, Color("#fffaf0"), HORIZONTAL_ALIGNMENT_LEFT)
	num.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	th.add_child(num)
	var nm := "？？？"
	if done and d.has("picture"):
		nm = tr(String(d["picture"]["name"]))
	elif is_next:
		nm = tr("挑戰中")
	th.add_child(Ui.label(nm, 20, Color("#fffaf0")))
	v.add_child(top)
	# 縮圖（木框）
	var cc := CenterContainer.new()
	cc.custom_minimum_size = Vector2(0, 130)
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if d.has("picture"):
		var rows: Array = d["picture"]["rows"]
		var pic := PictureView.make(rows, floorf(112.0 / maxf(rows.size(), String(rows[0]).length())), not done)
		pic.framed = done  # 沒過關是剪影，放在奶油色卡片上才看得清楚
		cc.add_child(pic)
	v.add_child(cc)
	# 星星
	var sc := CenterContainer.new()
	sc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	sc.add_child(StarRow.make(SaveData.stars("p", i), 34.0))
	v.add_child(sc)
	# 標準步數＋今天剩幾次（圓點）
	var info := HBoxContainer.new()
	info.alignment = BoxContainer.ALIGNMENT_CENTER
	info.add_theme_constant_override("separation", 14)
	info.mouse_filter = Control.MOUSE_FILTER_IGNORE
	info.add_child(Ui.label(tr("標準 %d 步") % int(d.get("par", 0)), 18, Ui.DIM))
	var left := maxi(0, SaveData.attempts_left("p", i))
	if not Release.ATTEMPT_LIMIT:
		pass  # 精簡版不限次數
	elif left > 0:
		info.add_child(Ui.label("●".repeat(mini(left, 3)) + "○".repeat(maxi(0, 3 - left)), 18, PUSH_COLOR))
	else:
		info.add_child(Ui.label(tr("明天再來"), 18, Ui.DANGER))
	v.add_child(info)
	return b
