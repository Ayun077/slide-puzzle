extends Control
## 原型 A 遊玩畫面：只負責顯示、動畫與轉送輸入，規則在 ABoard
##
## 三種來源：主線關卡（proto "a"）、推動模式（proto "p"，盤面換成 PushBoard），
## 玩家自己畫的關卡（Session.custom，不受每日次數限制），或每日挑戰（Session.daily：不能用道具、計時、第一次完成上傳排行榜）

const WinCard = preload("res://scripts/ui/win_card.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const Release = preload("res://scripts/core/release.gd")
const Session = preload("res://scripts/core/session.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const FlagSolver = preload("res://scripts/proto_a/a_flag_solver.gd")
const PushBoard = preload("res://scripts/proto_a/a_push_board.gd")
const EndlessBoard = preload("res://scripts/proto_a/a_endless_board.gd")
const PSolver = preload("res://scripts/proto_a/a_push_solver.gd")
const Daily = preload("res://scripts/core/daily.gd")
const Scoring = preload("res://scripts/core/scoring.gd")
const DailyBonus = preload("res://scripts/core/daily_bonus.gd")
const LB = preload("res://scripts/core/leaderboard_service.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const StarRow = preload("res://scripts/ui/star_row.gd")
const PictureView =preload("res://scripts/ui/picture_view.gd")
const FxLayer = preload("res://scripts/ui/fx_layer.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const AdRules = preload("res://scripts/core/ad_rules.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const PixelBoard = preload("res://scripts/ui/pixel_board.gd")
const ChapterBoss = preload("res://scripts/core/chapter_boss.gd")
const CabinPerks = preload("res://scripts/core/cabin_perks.gd")
const Goals = preload("res://scripts/core/goals.gd")
const Garden = preload("res://scripts/core/garden.gd")
const Unlocks = preload("res://scripts/core/unlocks.gd")
const StarRewards = preload("res://scripts/core/star_rewards.gd")
const CampGrowth = preload("res://scripts/core/camp_growth.gd")
const WinStreak = preload("res://scripts/core/win_streak.gd")
const ReviewPrompt = preload("res://scripts/core/review_prompt.gd")
const LocalNotify = preload("res://scripts/core/local_notify.gd")

const SLOT_MAX := 112.0
const SLOT_GAP := 14.0
const TOOLS_H := 84.0
const BUF_W := SLOT_MAX * ABoard.BUFFER_SIZE + SLOT_GAP * (ABoard.BUFFER_SIZE - 1)

var board: ABoard = ABoard.new()
var proto := "a"
var is_push := false
var pboard: PushBoard  # 推動模式時與 board 是同一個物件（用來存取推動模式專屬欄位）
var level := {}
var level_no := 1
var is_custom := false
var is_daily := false
var _start_ms := 0
var _end_ms := 0
var _no_items: Label
var _pull_btn: Button    # 無限模式：提早掉落（2026-11-25 第二版）
var _next_ctrl: Control  # 無限模式：下一排預告
const NEXT_H := 84.0
var view: ABoardView
var busy := false
var palette: Array[Color] = []

var _title: Label
var _hearts: Label
var _info: Label
var _fire: Control     # 連擊營火（camp_fire.gd）
var _combo_lbl: Label  # 連擊跳字（同時只留最新一個）
var _thumb: Control
var _undo_btn: Button
var _hint_btn: Button
var _slot_btn: Button
var _buffer_ctrl: Control
var _fly_ctrl: Control
var _shown_buffer: Array = []
var _flash_slots: Array = []
var _flies: Array = []  # 飛行中的方塊 [{rect, color, dir}, ...]（串滑出時好幾塊一起飛）
var _overlay: Control
var fx: FxLayer
var _coins := 0  # 這次過關拿到的金幣（雙倍廣告用）
var _repeat_clear := false  # 這關之前過過（不再給金幣）
var _items_used := 0  # 這次挑戰用了幾個道具（訪客委託「不用道具過關」）
var is_night := false  # 營火夜晚關卡（Session.night）
var is_tower := false  # 森林探險（Session.tower）
var is_fest := false   # 季節祭典（Session.festival）
var is_endless := false  # 無限模式（Session.endless，2026-11-24）
var eboard: EndlessBoard
var _slingshot := false  # 森林探險遺物「彈弓」：這一關第一次撞牆不扣愛心（還沒用掉）
var _clock_guard := false  # 這一關的「第一次撞牆不扣愛心」來自小木屋的稀有家具（不是探險彈弓）
var _boss := {}          # 章末頭目（chapter_boss.gd；2026-11-25）
var _boss_box: Control
var _boss_hp := -1
var _boss_hit := 0.0
var _boss_full := 0.0     # 頭目攻擊倒數幾秒（chapter_boss.gd attack_seconds；2026-11-27）
var _boss_left := 0.0     # 還剩幾秒，歸零時頭目攻擊
var _boss_go := false     # 第一次點方塊後才開始倒數
var _boss_card_pending := false
var _jar := false        # 森林探險遺物「蜂蜜罐」：每消一組回 1 顆愛心
var _max_hearts := ABoard.MAX_HEARTS
var _ad_due := false   # 這次過關離開時要播插頁廣告（ad_rules.gd）
const GENTLE_LEVELS := 3  # 主線前幾關撞到不扣愛心（ABoard.gentle_bumps）
var _free := {}        # 森林探險遺物給的免費道具（這一關）
var _vp := Vector2(720, 1280)
var _top := 0.0
var _slot := SLOT_MAX
var _goal_ctrl: Control  # 過關目標小卡（右上角，愛心那一排）
var _warn_t := 0.0       # 托盤升溫的脈動計時（剩 2 格開始）
var _ftue_step := -1     # 第 1 關新手引導步驟（-1 = 未啟用）
var _ftue_order: Array = []  # 引導提示的順序：前三下先湊同色消除（scripts/core/ftue_plan.gd，2026-11-27）
var _tracked_end := false  # 這一局的過關／失敗已經記進數據紀錄（Leaderboard.track）
var _ending := false     # 防止完圖定格期間重複觸發結算
## 開局看盤面時間（2026-12-04 開發者：進關卡前給三秒看盤面，因為有計時）
## 倒數期間用時不走；點方塊會提早結束倒數，那一下照樣讓方塊滑出（2026-12-17）。教學卡、設定開著時倒數暫停。
const OBSERVE_SEC := 3.0
var _observe := 0.0      # 還剩幾秒看盤面（0 = 已經開始計時）
var _observe_box: PanelContainer
var _observe_lbl: Label
var _wait_tap := false
var _chain_on := false  # 主線才算連消加分   # 不倒數的關（2026-12-08）：點第一塊方塊才開始計時
var _bg_pause_at := 0    # 切後台／失焦／休息提醒時的暫停時刻
var _confirm_open := false
var _idle_t := 0.0       # 思考微提示計時
var _won_streak := 0     # 本局過關後的連勝數


func _ready() -> void:
	get_tree().set_quit_on_go_back(false)
	theme = Ui.theme()
	if scene_file_path != "" and not Session.kept_scenes.has(scene_file_path):
		Session.kept_scenes[scene_file_path] = load(scene_file_path)  # 留著，下次進關卡不用重新載入（2026-11-25）
	is_custom = not Session.custom.is_empty()
	is_daily = not Session.daily.is_empty()
	is_night = not Session.night.is_empty()
	is_tower = not Session.tower.is_empty()
	is_fest = not Session.festival.is_empty()
	is_endless = not Session.endless.is_empty()
	if is_tower:
		if Session.tower.has("data"):  # 2026-11-24 起：探險專用的生成小盤面
			level = Session.tower["data"]
		else:
			level_no = int(Session.tower["no"])
			level = LevelLib.load_level(String(Session.tower["mode"]), level_no)
	elif is_endless:
		proto = "endless"
		level = {"endless": true}
		eboard = EndlessBoard.new()
		board = eboard
	elif is_fest:
		level_no = int(Session.festival["level"])
		level = LevelLib.load_level("a", level_no)
	elif is_night:
		level_no = int(Session.night["level"])
		level = LevelLib.load_level("a", level_no)
	elif is_daily:
		level = Session.daily["level"]
		proto = "daily"
	elif is_custom:
		level = Session.custom["level"]
	else:
		proto = Session.proto if Session.proto in ["p", "h", "x"] else "a"  # h = 困難、x = 挑戰
		level_no = Session.level
		level = LevelLib.load_level(proto, level_no)
		if ChapterBoss.is_boss(proto, level_no):
			level = ChapterBoss.prepare(level, level_no)  # 頭目技能：加裝這個頭目的特殊方塊（2026-11-27）
	is_push = String(level.get("mode", "")) == "push"
	if is_push:
		pboard = PushBoard.new()
		board = pboard
	# 2026-11-25 開發者：「各系統換不同的過關目標」（core/goals.gd）：營火之夜點亮燈籠、森林探險開山路、季節祭典收集顏色
	if not is_push and not is_endless and not level.is_empty():
		var gm := "night" if is_night else ("festival" if is_fest else ("tower" if is_tower and not bool(Session.tower.get("boss", false)) else ""))
		if gm != "":
			level = level.duplicate()
			level["goal"] = Goals.make(gm, level)
	_vp = get_viewport_rect().size
	palette = _palette_of(level)
	Sfx.play_music(_stage_music())
	_build()
	request_start()


func _stage_music() -> String:
	if ChapterBoss.is_boss(proto, level_no) or (is_tower and bool(Session.tower.get("boss", false))):
		return "boss"
	if is_daily:
		return "daily"
	if is_fest:
		return "rec_festival"
	if is_night:
		return "rec_campfire"
	if is_tower:
		return "rec_peak" if int(Session.tower.get("floor", 1)) >= 11 else "rec_summit"
	if proto == "a" and level_no > 0:
		var ch := (level_no - 1) / 10
		const CHAPTER_TRACKS := ["game", "rec_dawn", "rec_brook", "rec_teatime", "rec_firefly", "rec_snow", "rec_aurora"]
		return String(CHAPTER_TRACKS[ch % CHAPTER_TRACKS.size()])
	return "game"


static func _palette_of(d: Dictionary) -> Array[Color]:
	var out: Array[Color] = []
	if d.has("palette"):
		for h in d["palette"]:
			out.append(Color(String(h)))
	else:
		out.assign(Ui.PALETTE)
	return out


var _scenic := false  # 後面是風景（像素風）：直接寫在風景上的字要描奶油色邊


## 後面的風景（level_bg.gd）、縮圖的紙卡
func _build_scenery() -> void:
	const U := 4.0
	_scenic = true
	var LevelBg = load("res://scripts/ui/level_bg.gd")
	var bg := TextureRect.new()
	bg.texture = LevelBg.texture(LevelBg.look_of(self), ceili(_vp.x / U), ceili(_vp.y / U), int(_top / U))
	bg.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(ceilf(_vp.x / U), ceilf(_vp.y / U)) * U
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(bg)
	if level.has("picture"):
		var rows: Array = level["picture"]["rows"]
		var px := floorf(84.0 / maxf(rows.size(), String(rows[0]).length()))
		var card := Panel.new()
		card.add_theme_stylebox_override("panel", PixelUi.box(Ui.PANEL, "plain", 0))
		card.position = Vector2(20, _top + 90)
		card.size = Vector2(String(rows[0]).length(), rows.size()) * px + Vector2(20, 20)
		card.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(card)


func _edge(l: Label) -> void:
	if _scenic:
		l.add_theme_color_override("font_color", PixelUi.INK)
		l.add_theme_color_override("font_outline_color", PixelUi.CREAM)
		l.add_theme_constant_override("outline_size", 8)


## 寫在風景上的字：先描一圈奶油色邊
func _edge_text(ci: Control, f: Font, at: Vector2, s: String, al: HorizontalAlignment, w: float, fs: int, c: Color) -> void:
	if _scenic:
		ci.draw_string_outline(f, at, s, al, w, fs, 8, PixelUi.CREAM)
	ci.draw_string(f, at, s, al, w, fs, PixelUi.INK if _scenic and c == Ui.DIM else c)


func _build() -> void:
	var ins := Ui.safe_insets(self)
	_top = 24.0 + ins.x
	if PixelUi.on():
		_build_scenery()
	else:
		Ui.background(self)
	var bar := HBoxContainer.new()
	bar.position = Vector2(24, _top)
	bar.size = Vector2(_vp.x - 48, 84)
	bar.add_theme_constant_override("separation", 16)
	add_child(bar)
	var back := Ui.button(tr("‹ 返回") if (is_custom or is_daily or is_endless) else tr("‹ 選關"), Vector2(150, 80))
	back.pressed.connect(_on_back_btn)
	_px_key(back)
	bar.add_child(back)
	_title = Ui.label("", 34)
	_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	Ui.fit_clip(_title, 20)  # 2026-11-27 上方列多了齒輪：關卡名稱長的時候縮小字，不要被切掉
	if _scenic:
		PixelUi.style_label(_title, true)
		var wood := PixelUi.box(PixelUi.WOOD, "wood", 1)  # 標題自己就是木板：外文按鈕變寬時會跟著縮
		wood.content_margin_left = 8
		wood.content_margin_right = 8
		wood.content_margin_top = 4
		wood.content_margin_bottom = 8
		_title.add_theme_stylebox_override("normal", wood)
		_title.size_flags_vertical = Control.SIZE_FILL
	bar.add_child(_title)
	# 關卡中也能調設定（2026-11-27 開發者）：音效、音樂、震動、方塊音色、色弱標記；開著時計時暫停
	var gear := Ui.button("" if PixelUi.on() else "⚙", Vector2(80, 80))
	gear.add_theme_font_size_override("font_size", 36)
	gear.pressed.connect(_open_settings)
	_px_key(gear)
	var gi: Control = load("res://scripts/ui/icon_view.gd").new()
	gi.kind = "gear"
	gi.set_anchors_preset(Control.PRESET_FULL_RECT)
	gi.offset_left = 16
	gi.offset_right = -16
	gi.offset_top = 12
	gi.offset_bottom = -20
	gi.mouse_filter = Control.MOUSE_FILTER_IGNORE
	gi.visible = PixelUi.on()
	gear.add_child(gi)
	bar.add_child(gear)
	var retry := Ui.button(tr("重來"), Vector2(120, 80))
	retry.pressed.connect(_on_retry_btn)
	_px_key(retry)
	bar.add_child(retry)

	_hearts = Ui.label("", 40, Ui.DANGER)
	_hearts.position = Vector2(0, _top + 96)
	_hearts.size = Vector2(_vp.x, 56)
	add_child(_hearts)
	if not is_custom and not is_daily and not is_endless and not is_night and not is_tower and not is_fest and not is_push:
		_boss = ChapterBoss.of(proto, level_no)
	if not _boss.is_empty():
		_build_boss_box()
	if PixelUi.on():  # 像素模式：愛心和每日次數用像素圖示畫（字型的 ♥ 是平滑的）
		_heart_px = Control.new()
		_heart_px.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_heart_px.position = _hearts.position
		_heart_px.size = _hearts.size
		_heart_px.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_heart_px.draw.connect(_draw_px_hearts)
		add_child(_heart_px)
	if not (level.get("goal", {}) as Dictionary).is_empty():
		_goal_ctrl = Control.new()
		_goal_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_goal_ctrl.position = Vector2(_vp.x - 260, _top + 100)
		_goal_ctrl.size = Vector2(236, 48)
		_goal_ctrl.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_goal_ctrl.draw.connect(_draw_goal)
		add_child(_goal_ctrl)
	# 2026-12-13 開發者：「露營元素偏少」→ 愛心右邊生一堆營火，連擊越高火越大；有關卡目標、無限模式時那一格有別的東西就不放
	if not is_endless and not is_push and _goal_ctrl == null:
		_fire = load("res://scripts/ui/camp_fire.gd").new()
		_fire.position = Vector2(_vp.x - 108, _top + 88)
		_fire.size = Vector2(80, 84)
		add_child(_fire)
	_info = Ui.label("", 18, Ui.DIM)
	_info.position = Vector2(118, _top + 148)
	_info.size = Vector2(_vp.x - (236 if _fire != null else 130), 36)
	_info.clip_text = true
	_edge(_info)
	add_child(_info)
	_star_row = Control.new()
	_star_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_star_row.size = _info.size
	_star_row.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_star_row.draw.connect(_draw_star_row)
	_info.add_child(_star_row)  # 跟著資訊列一起讓位給連擊跳字

	# 左上角縮圖：提示正在拆哪張圖
	if level.has("picture"):
		var rows: Array = level["picture"]["rows"]
		var px := floorf(84.0 / maxf(rows.size(), String(rows[0]).length()))
		_thumb = PictureView.make(rows, px)
		_thumb.position = Vector2(30, _top + 100)
		# 邊拆邊亮：一開始是剪影，拆掉的方塊在圖上亮起來（方塊的原始位置 = 圖上的格子）
		_thumb.progressive = not is_endless
		add_child(_thumb)

	view = ABoardView.new()
	add_child(view)
	view.tapped.connect(_on_tap)

	# 道具列：撤銷一步、提示、暫存區 +1 格（沒有道具時看廣告換一個）
	var bw := (BUF_W - SLOT_GAP * 2) / 3.0
	_undo_btn = _tool_button(bw, _on_undo_pressed, "undo")
	_hint_btn = _tool_button(bw, _on_hint_pressed, "bulb")
	_slot_btn = _tool_button(bw, _on_slot_pressed, "slot")
	if is_daily or is_endless:
		for b in [_undo_btn, _hint_btn, _slot_btn]:
			b.visible = false
	if is_daily:
		_no_items = Ui.label(tr("每日挑戰不能使用道具・每天 %d 次機會") % SaveData.DAILY_TRIES, 24, Ui.DIM)
		_edge(_no_items)
		add_child(_no_items)
	if is_endless:
		# 2026-11-25 第二版：道具列換成「提早掉落」；盤面上方預告下一排
		_pull_btn = Ui.button("", Vector2(BUF_W, 72), Ui.ACCENT)
		_pull_btn.add_theme_font_size_override("font_size", 24)
		_pull_btn.pressed.connect(_on_pull_pressed)
		_px_key(_pull_btn)
		add_child(_pull_btn)
		_next_ctrl = Control.new()
		_next_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_next_ctrl.draw.connect(_draw_next)
		add_child(_next_ctrl)
		_score_ctrl = Control.new()
		_score_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_score_ctrl.position = Vector2(0, _top + 144)
		_score_ctrl.size = Vector2(_vp.x, 48)
		_score_ctrl.draw.connect(_draw_score)
		add_child(_score_ctrl)

	_buffer_ctrl = Control.new()
	_buffer_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_buffer_ctrl.draw.connect(_draw_buffer)
	add_child(_buffer_ctrl)
	_fly_ctrl = Control.new()
	_fly_ctrl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_fly_ctrl.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fly_ctrl.draw.connect(_draw_fly)
	add_child(_fly_ctrl)
	fx = FxLayer.new()
	add_child(fx)


## 道具按鈕：左邊圖示＋右邊數量（×3／廣告），文字放在 meta "lbl" 的 Label 裡
func _tool_button(w: float, cb: Callable, icon: String = "") -> Button:
	var b := Ui.button("", Vector2(w, 72))
	b.add_theme_font_size_override("font_size", 25)
	b.pressed.connect(cb)
	_px_key(b)
	var h := HBoxContainer.new()
	h.set_anchors_preset(Control.PRESET_FULL_RECT)
	h.offset_bottom = -6
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 6)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = icon
	ic.custom_minimum_size = Vector2(50, 50)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(ic)
	var l := Ui.label("", 26, Ui.TEXT)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(l)
	b.add_child(h)
	b.set_meta("lbl", l)
	b.set_meta("box", h)
	add_child(b)
	return b


## 像素模式：按鈕換成像素實體按鍵（和主頁同一套）
func _px_key(b: Button) -> void:
	if PixelUi.on():
		PixelUi.key(b, PixelUi.CREAM)


var _heart_px: Control


## 像素愛心：剩下的紅心、失去的灰心；每日挑戰後面接剩餘次數的小圓點
func _draw_px_hearts() -> void:
	if is_push or board == null:
		return
	var s := 48.0
	var gap := 10.0
	var dots := SaveData.DAILY_TRIES if is_daily else 0
	var w := _max_hearts * (s + gap) - gap + (dots * 26.0 + 24.0 if dots > 0 else 0.0)
	var x := floorf((_heart_px.size.x - w) * 0.5)
	var y := floorf((_heart_px.size.y - s) * 0.5)
	var tex := PixelUi.icon("heart")
	for k in _max_hearts:
		var lost := k >= board.hearts
		_heart_px.draw_texture_rect(tex, Rect2(x, y, s, s), false, Color(0.35, 0.3, 0.28, 0.35) if lost else Color.WHITE)
		x += s + gap
	if dots > 0:
		x += 24.0 - gap
		var left := _daily_left()
		for k in dots:
			var c := Ui.ACCENT if k < left else Color(Ui.ACCENT, 0.3)
			var o := Vector2(x + k * 26.0, floorf(_heart_px.size.y * 0.5) - 9.0)
			_heart_px.draw_rect(Rect2(o + Vector2(3, 0), Vector2(12, 18)), c)
			_heart_px.draw_rect(Rect2(o + Vector2(0, 3), Vector2(18, 12)), c)


## 更新道具按鈕：有道具顯示 ×N，沒有顯示「廣告」；停用時整排變淡
func _set_tool(b: Button, text: String, disabled: bool) -> void:
	(b.get_meta("lbl") as Label).text = text
	b.disabled = disabled
	(b.get_meta("box") as Control).modulate.a = 0.4 if disabled else 1.0


## 開始一次挑戰：主線關卡同一關每天只能挑戰 3 次（進入關卡或重來都算一次），用完可以看廣告多一次
func request_start() -> void:
	if board != null and board.state == ABoard.State.LOST and not (is_custom or is_daily or is_night or is_tower or is_fest or is_endless or is_push):
		WinStreak.on_fail(SaveData.store, proto, level_no)
		SaveData.save_data()
	_ad_due = false  # 過關後按「重來」：這次不播插頁廣告，也不會留到關卡中途離開時才播
	if is_daily:
		if SaveData.use_daily_try(String(Session.daily["date"])):
			start()
		else:
			_close_overlay()
			_overlay = Ui.overlay(self, tr("今天的 %d 次機會用完了") % SaveData.DAILY_TRIES, tr("每日挑戰每天可以挑戰 %d 次，明天（UTC）會換新的一關。") % SaveData.DAILY_TRIES, Ui.ACCENT, [[tr("返回"), _to_menu, Ui.ACCENT]])
		return
	if level.is_empty() or is_custom or is_night or is_tower or is_fest or is_endless:
		start()
		return
	if not Release.ATTEMPT_LIMIT or SaveData.use_attempt(proto, level_no):  # 沒有廣告可以換次數（或入口站版本）：不限次數
		start()
	else:
		_show_no_attempts()


func _show_no_attempts() -> void:
	if _overlay:
		_overlay.queue_free()
	_overlay = Ui.overlay(self, tr("今天的挑戰次數用完了"),
		tr("每一關每天可以挑戰 %d 次，明天會恢復。\n也可以看廣告，多挑戰一次。") % SaveData.DAILY_ATTEMPTS,
		Ui.ACCENT, [["▶ " + tr("看廣告，再挑戰一次"), _on_attempt_ad, Ui.ACCENT], [tr("選關"), _to_menu]])


func _on_attempt_ad() -> void:
	if AdManager.is_busy():
		return
	AdManager.show_rewarded("attempt", _on_attempt_reward)


func _on_attempt_reward() -> void:
	SaveData.add_attempt(proto, level_no)
	request_start()


func start() -> void:
	Sfx.reset_climb()
	_items_used = 0
	_warn_t = 0.0
	_ftue_step = -1
	_ftue_hide()
	view.hint_pulse = false
	_ending = false
	_bg_pause_at = 0
	_confirm_open = false
	_idle_t = 0.0
	_won_streak = 0
	ABoardView.skin = String(SaveData.store.data["shop"].get("skin", "wood"))
	ABoardView.tray = String(SaveData.store.data["shop"].get("tray", "tray_wood"))
	ABoardView.colorblind = bool(SaveData.store.data["settings"].get("colorblind", false))
	load("res://scripts/ui/frame_skin.gd").current = String(SaveData.store.data["shop"].get("frame", "frame_wood"))
	if _overlay:
		_overlay.queue_free()
		_overlay = null
	_set_busy(false)
	_moving = false
	_queue.clear()
	_run += 1
	_lesson = ""
	_bumped = false
	_misses = 0
	_tray_known = false
	_flights = 0
	_land_seq = 0
	_land_done = 0
	_flies = []
	_tip_base = ""
	_tip_hide()
	if level.is_empty():
		_title.text = tr("找不到關卡")
		return
	if not is_push:
		# 2026-12-09 開發者定案：主線、無限都上串滑出，無限再加連鎖（補對）
		# 2026-12-13：連擊第四版（寬限步數＋托盤多一對不算斷）成為正式規則，不再是試做旗標
		board.train_exit = true
		board.chain_react = 2 if is_endless else 0
	view.keep = {}
	if is_endless:
		var wk := String(Session.endless["week"])
		var run_snap: Dictionary = SaveData.store.data["endless"].get("run", {})
		var resumed := bool(Session.endless.get("resume", false)) and String(run_snap.get("week", "")) == wk and eboard.from_dict(run_snap)
		Session.endless.erase("resume")
		if not resumed:
			eboard.start_game(wk)
			_clear_endless_snapshot()
	else:
		board.load_level(level)
	_max_hearts = ABoard.MAX_HEARTS
	if not _boss.is_empty():
		_boss_full = ChapterBoss.attack_seconds(level_no)
		_boss_left = _boss_full
		_boss_go = false
	var ins := Ui.safe_insets(self)
	var board_top := _top + 200 + (BOSS_ROW_H if _boss_box else 0.0) + (NEXT_H if is_endless else 0.0)
	var buf_h := SLOT_MAX + 102  # 說明字＋托盤格＋最下面的提示欄（_tip）
	var avail := Vector2(_vp.x - 60, _vp.y - board_top - buf_h - TOOLS_H - 40 - ins.y)
	view.setup(board, avail, palette)
	view.hidden_block = -1
	view.hint_block = -1
	view.nudge_block = -1
	_idle_t = 0.0
	view.night = is_night
	view.lights = []
	view.position = Vector2((_vp.x - view.size.x) * 0.5, board_top + (avail.y - view.size.y) * 0.5)
	_buffer_ctrl.position = Vector2((_vp.x - BUF_W) * 0.5, _vp.y - buf_h - 20 - ins.y)
	_buffer_ctrl.size = Vector2(BUF_W, buf_h)
	var x := _buffer_ctrl.position.x
	for b in [_undo_btn, _hint_btn, _slot_btn]:
		b.position = Vector2(x, _buffer_ctrl.position.y - TOOLS_H + 4)
		x += b.custom_minimum_size.x + SLOT_GAP
	if _no_items:
		_no_items.position = Vector2(0, _buffer_ctrl.position.y - TOOLS_H + 4)
		_no_items.size = Vector2(_vp.x, 72)
	if _pull_btn:
		_pull_btn.position = Vector2(_buffer_ctrl.position.x, _buffer_ctrl.position.y - TOOLS_H + 4)
		_next_ctrl.position = Vector2(view.position.x, view.position.y - NEXT_H)
		_next_ctrl.size = Vector2(view.size.x, NEXT_H)
	_update_slot_size()
	Leaderboard.set_place(_track_mode(), level_no)
	_start_ms = Time.get_ticks_msec()
	_end_ms = 0
	_tracked_end = false
	_shown_buffer = eboard.buffer.duplicate() if is_endless else []
	_flash_slots = []
	_end_observe(false)
	_wait_tap = false
	_show_intro()
	_clock_guard = false
	if not is_tower and not is_daily and not is_endless and not is_custom:
		_apply_cabin_perks()
	if not is_custom and not is_daily and not is_tower and not is_night and not is_fest and not is_endless and not is_push:
		var wsp := WinStreak.perks(SaveData.store)
		_free["undo"] = int(_free.get("undo", 0)) + int(wsp["undo"])
		_free["hint"] = int(_free.get("hint", 0)) + int(wsp["hint"])
		if bool(wsp["guard"]) and not _slingshot:
			_slingshot = true
			_clock_guard = false
		if WinStreak.pity_hint(SaveData.store, proto, level_no):
			_free["hint"] = int(_free.get("hint", 0)) + 1
			if not _boss.is_empty() and _boss_full > 0.0:
				_boss_full += 2.0
				_boss_left = _boss_full
				_tip(tr("這關有點難，送你免費提示一次，頭目倒數也多 2 秒！"), 2.8)
			else:
				_tip(tr("這關有點難，送你這局免費提示一次！"), 2.8)
	if is_endless:
		_title.text = tr("無限模式") + "・" + tr(String(eboard.twist.get("name", "")))
	elif is_tower:
		_apply_relics()
		if Session.tower.has("data"):
			_title.text = (tr("頭目　") + tr(String(Session.tower.get("boss_name", "")))) if bool(Session.tower.get("boss", false)) else tr("森林探險　第 %d 層") % int(Session.tower.get("floor", 1))
		else:
			_title.text = (tr("頭目　") if bool(Session.tower.get("boss", false)) else tr("森林探險　")) + tr(String(level.get("picture", {}).get("name", "")))
	elif is_fest:
		_title.text = tr("祭典關卡 %d") % (int(Session.festival["idx"]) + 1)
	elif is_night:
		_title.text = tr("營火之夜　%s") % tr(String(level.get("picture", {}).get("name", "")))
	elif is_daily:
		_title.text = tr("每日挑戰　%s") % String(Session.daily["date"]).substr(5).replace("-", "/")
	elif is_custom:
		_title.text = ("試做　%s" if Session.custom.has("trial") else tr("我的關卡　%s")) % String(Session.custom.get("name", ""))
	else:
		var pic_name := ""
		if level.has("picture"):
			pic_name = "　" + tr(String(level["picture"]["name"]))
		_title.text = (tr("推動 %d%s") if is_push else tr("第 %d 關%s")) % [level_no, pic_name]
		if not _boss.is_empty():
			_title.text = (tr("小頭目　%s") if bool(_boss.get("mini", false)) else tr("頭目　%s")) % tr(String(_boss["name"]))
		if proto in ["h", "x"]:
			_title.text = (tr("困難") if proto == "h" else tr("挑戰")) + "　" + _title.text
	Ui.fit_label.call_deferred(_title, 20)
	_boss_hp = -1
	# 2026-12-05 試玩檢查：新手前 3 關撞到不扣愛心（試著點點看不該被扣愛心）
	# 2026-12-08 開發者：主線連消——連續兩次點擊都消除就加分，第 3 顆星要至少連消一次（只在確定做得到的關卡）
	_chain_on = proto in ["a", "h"] and not is_custom and not is_daily and not is_tower and not is_night and not is_fest and not is_endless and not is_push
	board.chain_star = _chain_on and ABoard.chain_star_level(level, level_no)
	board.gentle_bumps = proto == "a" and level_no <= GENTLE_LEVELS and not is_custom and not is_daily and not is_tower and not is_night and not is_fest and not is_endless and not is_push
	if proto == "a" and level_no == 1 and not is_custom and not is_daily and not is_tower and not is_night and not is_fest and not is_endless and not "ftue_l1" in SaveData.store.data["seen_intro"] and level.has("solution") and (level["solution"] as Array).size() >= 3:
		_ftue_step = 0
		_track_step(1)
		_ftue_order = load("res://scripts/core/ftue_plan.gd").teach_order(level)
		view.hint_block = int(_ftue_order[0])
		view.hint_pulse = true
		_big_first_clear = true
		if not "opening_l1" in SaveData.store.data["seen_intro"] and level.has("picture"):
			SaveData.store.data["seen_intro"].append("opening_l1")
			SaveData.save_data()
			_play_opening(tr("試著點發光的方塊，讓它沿箭頭滑出！"))
		else:
			_track_step(2)
			_ftue_say(tr("試著點發光的方塊，讓它沿箭頭滑出！"))
	if _ftue_step < 0 and not is_endless:
		if _observe_wanted():
			_begin_observe()
		else:
			_wait_tap = true  # 一般關不倒數：點第一塊方塊才開始計時，排行榜的用時算法不變
	_refresh()
	_teach_item()
	if not board.goal.is_empty() and _overlay == null:
		_tip(_goal_text(), 2.4)
	if not _boss.is_empty() and _boss_key(level_no) in SaveData.store.data["seen_intro"] and _met != level_no:  # 第一次遇到有滿版登場
		var sk := String(_boss.get("skill", ""))
		_tip(tr("頭目登場！%s：「%s」") % [tr(String(_boss["name"])), tr(String(_boss["line"]))] + ("
" + tr("頭目技能：%s") % tr(sk) if sk != "" else ""), 3.0)


## 道具一次只教一個，用得上時才講，該按的那顆會閃（2026-12-23；原本第 2 關一句話塞三種道具）：
## 第 2 關起，卡住時教提示（停 10 秒，或連撞兩次）；第一次撞到扣愛心時教撤銷；第 4 關起、托盤第一次快滿時教托盤 +1
func _teach_item(force := "") -> void:
	var key := force
	if key == "":
		if _overlay != null or not _can_teach():
			return
		if _bumped and board.can_undo():
			key = "undo"
		elif (_misses >= 2 or _idle_t >= IDLE) and _hint_due():
			key = "hint"
		elif level_no >= 4 and not board.slot_expanded and board.buffer.size() >= board.capacity - 2:
			key = "slot"
		if key == "" or _flights > 0 or _moving or busy or SaveData.item_count(key) <= 0 or not _tip_once("tip_item_" + key):
			return
		_track_step({"hint": 11, "undo": 12, "slot": 13}[key])
	# 示範動畫加一句話（2026-12-26 開發者：「把示範動畫放進關卡裡」）；看的時候不算時間，關掉後該按的那顆閃
	_lesson = key
	_bumped = false
	_misses = 0
	_pause_at = Time.get_ticks_msec()
	var demo: Control = load("res://scripts/ui/item_demo.gd").new()
	demo.item = "bump" if key == "undo" else key
	load("res://scripts/ui/sign_board.gd").use("note")
	_overlay = Ui.overlay(self, tr({"hint": "提示", "undo": "撤銷", "slot": "托盤 +1"}[key]), tr(ITEM_LESSON[key]), Ui.ACCENT, [[tr("知道了"), _close_settings, Ui.ACCENT]], demo)


var _lesson := ""  # 正在看哪一樣道具的示範
var _bumped := false  # 剛撞到、扣了愛心，還沒教過撤銷
var _tray_known := false  # 這一局已經消除過一次（無限模式的托盤規則寫到這時為止）
var _misses := 0      # 連續撞到幾次（中間沒有滑出任何一塊）
const IDLE := 10.0    # 停幾秒算卡住


func _can_teach() -> bool:
	if proto != "a" or is_custom or is_daily or is_tower or is_night or is_fest or is_endless or is_push or not _boss.is_empty():
		return false
	return board.state == ABoard.State.PLAYING and not "tip_items" in SaveData.store.data["seen_intro"]  # tip_items：看過舊版那句的玩家不用再教


## 撤銷等玩家第一次點錯才教（2026-12-26 開發者要求；第 1～3 關撞到不扣愛心，那時撤銷沒有用）
func _undo_due() -> bool:
	return _untaught("undo")


## 提示等玩家卡住才教（2026-12-26 開發者同意）：原本第 2 關一開場就教，還沒卡住，看完就忘
func _hint_due() -> bool:
	if level_no < 2 or not _untaught("hint"):
		return false
	for i in board.block_count():
		if board.tap_ok(i):
			return true
	return false  # 沒有一塊動得了：提示沒有用，由 _tell_dead_end 說


func _untaught(item: String) -> bool:
	return SaveData.enabled and _can_teach() and SaveData.item_count(item) > 0 and not "tip_item_" + item in SaveData.store.data["seen_intro"]


func _blink(b: Button) -> void:
	b.pivot_offset = b.size * 0.5
	var tw := b.create_tween().set_loops(5)
	tw.tween_property(b, "scale", Vector2(1.08, 1.08), 0.4).set_trans(Tween.TRANS_SINE)
	tw.parallel().tween_property(b, "modulate", Color(1.0, 0.86, 0.45), 0.4)
	tw.tween_property(b, "scale", Vector2.ONE, 0.45).set_trans(Tween.TRANS_SINE)
	tw.parallel().tween_property(b, "modulate", Color.WHITE, 0.45)


## 一塊都滑不出去了（重力關最後兩塊面對面就會這樣）：直接說要撤銷，不讓玩家一直撞牆扣愛心（2026-12-23）
var _dead_told := -1

func _tell_dead_end() -> void:
	if is_endless or is_push or is_daily or _overlay or _flights > 0 or board.remaining() == 0 or _dead_told == board.remaining():
		return
	for i in board.block_count():
		if board.tap_ok(i):
			_dead_told = -1
			return
	_dead_told = board.remaining()
	_tip(tr("沒有方塊動得了，撤銷幾步吧。"), 5.0)
	_blink(_undo_btn)


const ITEM_LESSON := {
	"hint": "卡住了？按燈泡，會亮出下一步。",
	"undo": "少了一顆愛心？按左邊的箭頭拿回來。",
	"slot": "托盤快滿了？按加號，多一格。",
}


func _update_slot_size() -> void:
	var cap := board.capacity
	_slot = minf(SLOT_MAX, (BUF_W - SLOT_GAP * (cap - 1)) / cap)


func _slot_rect(k: int) -> Rect2:
	return Rect2(Vector2(k * (_slot + SLOT_GAP), 30 + (SLOT_MAX - _slot) * 0.5), Vector2(_slot, _slot))


## 新元素第一次出現：開局顯示一張教學卡（每種只顯示一次）
const INTROS := {
	"side": ["新規則：從哪邊滑出就從哪邊進", "往左滑出的方塊會排到托盤最左邊，其他方向排到最右邊。\n只有剛放進去那一端連續 3 個同色才會消除。"],
	"lock": ["新方塊：鎖與鑰匙", "帶鎖的方塊點了不會動。\n先讓有鑰匙圖示的同組方塊滑出，鎖就會打開。"],
	"question": ["新方塊：問號", "四周都被擋住的問號方塊看不到顏色和方向。\n旁邊空出來就會翻開，也可以冒險先點！"],
	"rotator": ["新方塊：轉向箭頭", "每有一個方塊滑出，帶旋轉標記的方塊就會順時針轉 90°。\n抓準時機再點它！"],
	"rainbow": ["新方塊：彩虹", "彩虹方塊滑出後直接消失，不佔托盤。\n是解開僵局的好幫手！"],
	"goal_lantern": ["營火之夜：點亮燈籠", "盤面上有幾盞燈籠方塊，在黑暗裡也會發光。\n把燈籠方塊全部滑出去就過關，不用清空盤面！"],
	"goal_path": ["森林探險：開出山路", "盤面上標記的那一行是山路。\n把那一行的方塊都清掉就過關，不用清空盤面！"],
	"goal_collect": ["季節祭典：收集顏色", "右上角是這一關要收集的顏色。\n在托盤消除夠多組這個顏色就過關，不用清空盤面！"],
	"tie": ["新方塊：綁定", "用繩子綁在一起的兩塊會一起滑出。\n兩塊的路都要通才走得了，點的那塊先進托盤。"],
	"bomb": ["新方塊：炸彈", "炸彈上的數字是還剩幾步。\n數字歸零時它還在盤面上，就會爆炸失敗！"],
	"chameleon": ["新方塊：變色龍", "每有一個方塊滑出，變色龍就換成下一個顏色。\n右上角的小水滴是它下一個顏色。"],
	"boss": ["頭目戰", "點第一塊方塊後，頭目開始「攻擊倒數」。\n倒數歸零前沒有點下一塊方塊，頭目就會攻擊、扣 1 顆愛心。\n每動一塊方塊倒數就重來，越後面的頭目越急！"],
	"gravity": ["新規則：重力", "方塊滑出後，同一列上面的方塊會往下掉。\n往下的箭頭只有在最底下才走得了。"],
	"endless": ["無限模式", "方塊會一直從上面掉下來，盤面上方會預告下一排。\n看到用得上的顏色，可以按「提早掉落」叫它馬上下來（加分）。\n托盤爆滿會丟掉一塊、扣一顆愛心；某一列堆滿或愛心用完就結束。"],
}


## 2026-12-14 開發者：文字太多 → 教學卡只給一句話＋迷你盤面示範，「看更多」才看 INTROS 的完整說明
const INTRO_SHORT := {
	"side": "往左滑的排左邊，其他排右邊。",
	"lock": "先滑出鑰匙，鎖才會打開。",
	"question": "旁邊空出來，問號就會翻開。",
	"rotator": "每滑出一塊，它就轉 90°。",
	"rainbow": "彩虹滑出後直接消失，不佔托盤。",
	"goal_lantern": "燈籠方塊全部滑出就過關。",
	"goal_path": "清掉標記的那一行就過關。",
	"goal_collect": "消除夠多組右上角的顏色就過關。",
	"tie": "綁在一起的兩塊會一起滑出。",
	"bomb": "數字歸零前要讓炸彈滑出去。",
	"chameleon": "每滑出一塊，它就換一個顏色。",
	"gravity": "滑出後，上面的方塊會往下掉。",
	"endless": "方塊一直掉下來，看你撐多久。",
}
## 示範用的小盤面（steps 是示範時依序點哪幾塊，見 rule_demo.gd；方塊格式同關卡：x, y, 顏色, 方向 0上1右2下3左, 種類, 參數）；沒有的只顯示文字
const INTRO_DEMO := {
	"side": {"width": 3, "height": 2, "colors": 3, "buffer_rule": "side", "blocks": [[2, 0, 1, 1], [0, 0, 0, 3], [1, 0, 0, 3], [0, 1, 0, 3], [1, 1, 2, 2], [2, 1, 2, 1]], "steps": [0, 1, 2, 3]},
	"lock": {"width": 2, "height": 1, "colors": 2, "blocks": [[0, 0, 0, 0, 1, 1], [1, 0, 1, 0, 2, 1]], "steps": [1, 0, 1]},
	"question": {"width": 3, "height": 3, "colors": 3, "blocks": [[1, 0, 0, 0], [0, 1, 1, 3], [1, 1, 2, 0, 3, 0], [2, 1, 1, 1], [1, 2, 0, 2]], "steps": [0, 2]},
	"rotator": {"width": 3, "height": 1, "colors": 3, "blocks": [[0, 0, 0, 0], [1, 0, 1, 1, 4, 0], [2, 0, 2, 3]], "steps": [0, 1, 2]},
	"rainbow": {"width": 2, "height": 1, "colors": 2, "blocks": [[0, 0, 0, 0], [1, 0, 1, 0, 5, 0]], "steps": [0, 1]},
	"tie": {"width": 2, "height": 2, "colors": 3, "blocks": [[0, 1, 0, 0, 6, 1], [1, 1, 1, 0, 6, 1], [1, 0, 2, 1]], "steps": [2, 0]},
	"bomb": {"width": 2, "height": 2, "colors": 3, "blocks": [[0, 0, 0, 0], [0, 1, 1, 0, 7, 3], [1, 0, 2, 0], [1, 1, 2, 1]], "steps": [0, 1]},
	"chameleon": {"width": 3, "height": 1, "colors": 3, "blocks": [[0, 0, 2, 0], [1, 0, 0, 0, 8, 0], [2, 0, 2, 0]], "steps": [0, 2, 1]},
	"gravity": {"width": 2, "height": 2, "colors": 3, "gravity": true, "blocks": [[0, 0, 0, 2], [0, 1, 1, 3], [1, 1, 2, 2]], "steps": [1, 0]},
	"goal_lantern": {"width": 3, "height": 2, "colors": 3, "goal": {"type": "lantern", "blocks": [1]}, "blocks": [[1, 0, 0, 0], [1, 1, 1, 0], [0, 0, 2, 3], [0, 1, 0, 3], [2, 0, 1, 1], [2, 1, 2, 1]], "steps": [0, 1]},
	"goal_path": {"width": 3, "height": 2, "colors": 3, "goal": {"type": "path", "x": 1}, "blocks": [[1, 0, 0, 0], [1, 1, 1, 0], [0, 0, 2, 3], [0, 1, 0, 3], [2, 0, 1, 1], [2, 1, 2, 1]], "steps": [0, 1]},
	"goal_collect": {"width": 2, "height": 2, "colors": 3, "goal": {"type": "collect", "color": 0, "n": 1}, "blocks": [[0, 0, 0, 0], [1, 0, 0, 0], [0, 1, 0, 3], [1, 1, 1, 1]], "steps": [0, 1, 2]},
	"endless": {"width": 4, "height": 3, "colors": 3, "blocks": [[0, 2, 0, 3], [1, 2, 1, 0], [2, 2, 2, 0], [3, 2, 0, 1], [0, 2, 0, 3], [1, 1, 2, 0], [2, 1, 1, 0], [3, 2, 1, 1]], "steps": [0, 3, [4, 5, 6, 7], 4]},
}


## 這一關第一次出現、還沒介紹過的新元素（關卡沒有指定 intro 時自動判斷）
func _auto_intro() -> String:
	if is_endless:
		return "endless"
	if not board.goal.is_empty() and not ("goal_" + String(board.goal["type"])) in SaveData.store.data["seen_intro"]:
		return "goal_" + String(board.goal["type"])
	if board.gravity:
		return "gravity"
	# 困難模式第 1 關就是左進左出（試玩開關可能跳過簡單第 25 關的說明）
	if board.buffer_rule == "side" and not "side" in SaveData.store.data["seen_intro"]:
		return "side"
	var found := []
	for i in board.block_count():
		match board.kind[i]:
			ABoard.Kind.TIED:
				found.append("tie")
			ABoard.Kind.BOMB:
				found.append("bomb")
			ABoard.Kind.CHAMELEON:
				found.append("chameleon")
	for k in ["tie", "bomb", "chameleon"]:
		# 預告關（level.preview）只放一顆讓人先看過，不跳正式的介紹卡，留給正式登場那一關
		if k in found and not k in SaveData.store.data["seen_intro"] and k != String(level.get("preview", "")):
			return k
	return ""


## 機制提前（2026-12-08 開發者）：新機制正式登場的前一章尾端，先放一顆不會出事的，只跳一行小字
const PREVIEWS := {
	"bomb": "那顆有數字的是炸彈，數字是倒數。這次時間很夠，不用急",
	"tie": "綁在一起的兩塊會一起滑出，先看一眼就好",
}


func _show_intro() -> void:
	var pv := String(level.get("preview", ""))
	if PREVIEWS.has(pv) and not pv in SaveData.store.data["seen_intro"]:
		_tip(tr(PREVIEWS[pv]), 4.0)
	var key := String(level.get("intro", ""))
	if key == "" or key in SaveData.store.data["seen_intro"]:
		key = _auto_intro()
	var boss_new: bool = not _boss.is_empty() and not _boss_key(level_no) in SaveData.store.data["seen_intro"]
	if key == "" or not INTROS.has(key) or key in SaveData.store.data["seen_intro"]:
		if boss_new:
			_show_boss_card()
		return
	SaveData.store.data["seen_intro"].append(key)
	SaveData.save_data()
	_close_overlay()
	_boss_card_pending = boss_new
	_intro_card(key, false)


## 教學卡：full = false 一句話＋示範盤面＋「看更多」；true 完整說明
func _intro_card(key: String, full: bool) -> void:
	_close_overlay()
	var short := String(INTRO_SHORT.get(key, ""))
	if PixelUi.on() and INTRO_DEMO.has(key):  # 滿版的示範（2027-01-01），不用再「看更多」
		_overlay = load("res://scripts/ui/teach_scene.gd").new(null).make(self, tr(INTROS[key][0]), tr(short), INTRO_DEMO[key], load("res://scripts/ui/level_bg.gd").look_of(self), palette, _close_intro)
		return
	if full or short == "":
		load("res://scripts/ui/sign_board.gd").use("note")
		_overlay = Ui.overlay(self, tr(INTROS[key][0]), tr(INTROS[key][1]), Ui.ACCENT, [[tr("知道了"), _close_intro, Ui.ACCENT]], _intro_demo(key))
		return
	load("res://scripts/ui/sign_board.gd").use("note")
	_overlay = Ui.overlay(self, tr(INTROS[key][0]), tr(short), Ui.ACCENT,
		[[tr("知道了"), _close_intro, Ui.ACCENT], [tr("看更多"), _intro_card.bind(key, true)]], _intro_demo(key))


## 示範小盤面：用真的盤面元件畫，不能點（static：介面檢查工具 store_check 也用來截圖）
func _intro_demo(key: String) -> Control:
	return intro_demo(key, palette)


static func intro_demo(key: String, pal: Array[Color]) -> Control:
	if not INTRO_DEMO.has(key):
		return null
	var b := ABoard.new()
	b.load_level(INTRO_DEMO[key])
	var v := ABoardView.new()
	v.setup(b, Vector2(300, 220), pal)
	v.input_enabled = false
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return v


func _set_busy(v: bool) -> void:
	busy = v
	if view:
		view.input_enabled = not v


func _refresh() -> void:
	if is_push:
		_hearts.text = tr("步數 %d / %d") % [pboard.taps, pboard.tap_limit]
	else:
		_hearts.text = "♥ ".repeat(maxi(0, board.hearts)).strip_edges() + ("  " if board.hearts < _max_hearts else "") + "♡ ".repeat(maxi(0, _max_hearts - board.hearts)).strip_edges()
	_set_info()
	_light_thumb()
	_update_boss()
	if is_daily:
		_hearts.text += tr("　") + "●".repeat(_daily_left()) + "○".repeat(SaveData.DAILY_TRIES - _daily_left())
	if _heart_px and not is_push:
		_hearts.text = ""
		_heart_px.queue_redraw()
	if _fire:
		_fire.set_state(board.streak, board.state == ABoard.State.WON, board.state == ABoard.State.LOST)
	if _goal_ctrl:
		_goal_ctrl.queue_redraw()
	var playing := board.state == ABoard.State.PLAYING
	_set_tool(_undo_btn, _item_count_text("undo"), not board.can_undo() or board.state == ABoard.State.WON)
	_set_tool(_hint_btn, _item_count_text("hint"), not playing)
	_set_tool(_slot_btn, tr("已用") if board.slot_expanded else _item_count_text("slot"), board.slot_expanded or board.state == ABoard.State.WON)
	if _pull_btn:
		var can := eboard.can_pull()
		_pull_btn.text = (tr("下一排提早掉下來（+%d 分）") % eboard.pull_bonus()) if can or eboard.fever <= 0 else tr("狂熱時間：不會掉新排")
		_pull_btn.disabled = not can
		_next_ctrl.queue_redraw()
	view.queue_redraw()
	_buffer_ctrl.queue_redraw()


## 過關目標的一句話（開局提示用）
func _goal_text() -> String:
	match String(board.goal.get("type", "")):
		"lantern":
			return tr("目標：把 %d 盞燈籠方塊都滑出去") % board.goal["blocks"].size()
		"path":
			return tr("目標：清出一條山路（標記的那一行）")
		"collect":
			return tr("目標：消除 %d 組右上角的顏色") % int(board.goal["n"])
	return ""


## 右上角的目標小卡：圖示＋「燈籠 1/3」（達成變綠色）
func _draw_goal() -> void:
	var p := board.goal_progress()
	if p.is_empty():
		return
	var ci := _goal_ctrl
	var s := 40.0
	var y := floorf((ci.size.y - s) * 0.5)
	var label := ""
	match String(board.goal["type"]):
		"lantern":
			label = tr("燈籠")
		"path":
			label = tr("山路")
		"collect":
			label = tr("收集")
	var txt := "%s %d/%d" % [label, int(p[0]), int(p[1])]
	var f := Ui.font_at(ci, 24)
	var fs := Ui.body_fs(24)
	var tw := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var x := floorf(ci.size.x - tw - s - 8.0)
	var r := Rect2(x, y, s, s)
	if _scenic:
		ci.draw_style_box(PixelUi.box(Ui.PANEL, "plain", 0), Rect2(x - 8.0, y - 4.0, tw + s + 20.0, s + 8.0))
	match String(board.goal["type"]):
		"lantern":
			ABoardView.draw_lantern(ci, r, true)
		"path":
			ABoardView.draw_path_icon(ci, r)
		"collect":
			ABoardView.draw_block(ci, r.grow(-2), _col(int(board.goal["color"])), -1)
	var done := int(p[0]) >= int(p[1])
	ci.draw_string(f, Vector2(x + s + 8.0, y + s * 0.5 + fs * 0.36), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color("#4f8a3a") if done else Ui.TEXT)


## 無限模式：盤面上方的「下一排」預告（顏色、方向、落在哪一列；半透明）
func _draw_next() -> void:
	if not eboard or eboard.next_row.is_empty():
		return
	var c := view.cell
	var s := minf(c * 0.8, 48.0)
	var y := NEXT_H - s - 14.0  # 不壓到盤面的木框；方塊邊長要 16 的倍數，44 會被縮成 32
	# 「下一排」和還剩幾步寫在預告方塊正上方（2026-12-27；原本寫在盤面左邊外側，長螢幕會被切掉）：
	# 滑出一塊少一格，剩最後一格變紅；狂熱時不掉新排，格子變淡
	var f := Ui.font_at(_next_ctrl, 22)
	var fs := Ui.body_fs(22)
	var lw := f.get_string_size(tr("下一排"), HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var left := _next_left()
	var total := eboard.interval()
	var x0 := floorf((_next_ctrl.size.x - lw - 12.0 - total * 24.0 + 4.0) * 0.5)
	_edge_text(_next_ctrl, f, Vector2(x0, 14), tr("下一排"), HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Ui.TEXT)
	for k in total:
		_draw_pip(_next_ctrl, Vector2(x0 + lw + 12.0 + k * 24.0, -4), k < left, Ui.DANGER if left <= 1 else Color("#f5a623"), 0.4 if eboard.fever > 0 else 1.0)
	var origin := view.cell_rect(Vector2i(0, 0)).position
	for e: Array in eboard.next_row:
		var x: int = e[0]
		var r := Rect2(Vector2(origin.x + x * c + (c - s) * 0.5, y), Vector2(s, s))
		var kd: int = e[3]
		var col := Color("#fffaf0") if kd == ABoard.Kind.RAINBOW else _col(int(e[1]))
		ABoardView.draw_block(_next_ctrl, r, Color(col, 0.85), int(e[2]))
		if kd != ABoard.Kind.RAINBOW:
			ABoardView.draw_cb_mark(_next_ctrl, r, Color(col, 0.85), int(e[1]))
		if kd == ABoard.Kind.BOMB:
			_next_ctrl.draw_circle(r.get_center() + Vector2(s * 0.3, -s * 0.3), s * 0.14, Color("#3a2414"))
		elif kd == ABoard.Kind.RAINBOW:
			for k in 3:
				_next_ctrl.draw_rect(Rect2(r.position + Vector2(s * 0.15, s * (0.2 + k * 0.22)), Vector2(s * 0.7, s * 0.12)), [Color("#e5484d"), Color("#f5c84c"), Color("#3b7ddd")][k])


## 再滑出幾塊就掉下一排
func _next_left() -> int:
	return maxi(0, eboard.interval() - eboard.since)


## 計數小格：20×20，連擊、下一排、狂熱共用
func _draw_pip(ci: Control, p: Vector2, on: bool, col: Color, a := 1.0) -> void:
	ci.draw_rect(Rect2(p, Vector2(20, 20)), Color(PixelUi.INK, a))
	ci.draw_rect(Rect2(p + Vector2(4, 4), Vector2(12, 12)), Color(col if on else Color("#efe2c8"), a))


var _score_ctrl: Control
var _score_seen := 0
var _score_hop := 0.0


## 無限模式愛心下面只留大大的分數（2026-12-27 開發者：原本五個數字擠一行很難讀）。
## 波次過了會跳字、連擊會跳字、最高幾格看盤面就知道；狂熱時分數變紅、旁邊寫 ×2 和還剩幾步
func _draw_score() -> void:
	var f := Ui.font_at(_score_ctrl, 40)
	var hot := eboard.fever > 0
	var num := Scoring.comma(eboard.score) + (" ×2" if hot else "")
	var nw := f.get_string_size(num, HORIZONTAL_ALIGNMENT_LEFT, -1, 40).x
	var w := nw + (16.0 + EndlessBoard.FEVER_LEN * 24.0 - 4.0 if hot else 0.0)
	var x := floorf((_score_ctrl.size.x - w) * 0.5)
	_edge_text(_score_ctrl, f, Vector2(x, 38.0 - roundf(sin(_score_hop * PI) * 3.0) * 2.0), num, HORIZONTAL_ALIGNMENT_LEFT, -1, 40, Ui.DANGER if hot else Ui.TEXT)
	if hot:
		for k in EndlessBoard.FEVER_LEN:
			_draw_pip(_score_ctrl, Vector2(x + nw + 16.0 + k * 24.0, 14), k < eboard.fever, Ui.DANGER)


## 無限模式：提早掉落
func _on_pull_pressed() -> void:
	if busy or not eboard.can_pull():
		return
	var bonus := eboard.pull_bonus()
	_moving = true
	_shifted = false
	view.queue_ok = true
	var ids := _renumber(eboard.pull_row)
	if bonus > 0:
		_pop(tr("提早掉落 +%d 分") % bonus, Color("#7fd3ff"))
	await _anim_drop(ids)
	if eboard.wave_up:
		eboard.wave_up = false
		_pop(tr("第 %d 波！撐過一波 +%d 分") % [eboard.wave(), EndlessBoard.WAVE_BONUS], Color("#7fd3ff"))
	_refresh()
	_save_endless_snapshot()
	_check_end()
	_flush_queue()


func _daily_left() -> int:
	return maxi(0, SaveData.store.daily_tries_left(String(Session.daily["date"])))


func _elapsed() -> int:
	return (_end_ms if _end_ms > 0 else Time.get_ticks_msec()) - _start_ms


static func _fmt_ms(ms: int) -> String:
	return "%d:%02d" % [ms / 60000, (ms / 1000) % 60]


## 資訊列：每日挑戰的用時（＋有次數限制時的今日剩餘次數）
func _info_text() -> String:
	if is_endless:
		return ""  # 分數、下一排改用畫的（_draw_score、_draw_next）
	# 2026-12-08 開發者：托盤格子本身就看得到，用時只有比速度的每日挑戰在乎 → 主線不再顯示這一列
	var txt := (tr("用時 %s") % _fmt_ms(_elapsed())) if is_daily else ""
	if board.chain_star:
		pass  # 第 3 顆星的條件改用畫的（_draw_star_row）
	elif not is_endless and board.state == ABoard.State.PLAYING and board.streak >= 2:
		txt = tr("連擊 ×%d 進行中") % board.streak  # 連擊還連著就看得到（2026-12-13）
	if Release.ATTEMPT_LIMIT and not is_daily and not is_custom and not is_night and not is_tower and not is_fest:
		txt += (tr("　·　今日剩 %d 次") if txt != "" else tr("今日剩 %d 次")) % maxi(0, SaveData.attempts_left(proto, level_no))
	return txt


func _process(_d: float) -> void:
	# 入口站：告訴平台「正在玩」（關卡進行中、沒有彈窗）或「休息中」
	AdManager.set_gameplay(_start_ms > 0 and _end_ms == 0 and _overlay == null)
	_tick_boss(_d)
	if _observe > 0.0:
		_start_ms = Time.get_ticks_msec()  # 看盤面中：用時停在 0:00
		if _overlay == null and not busy:
			_observe -= _d
			if _observe <= 0.0:
				_end_observe()
			else:
				_observe_lbl.text = _observe_text()
	elif _wait_tap:
		_start_ms = Time.get_ticks_msec()  # 還沒點第一塊：用時停在 0:00
	if not _boss.is_empty() and _boss_go and board.state == ABoard.State.PLAYING and _overlay == null and not busy and _flights == 0 and _bg_pause_at == 0 and not BreakTimer.is_open():
		var tk: Array = ChapterBoss.tick(_boss_left, _d, _boss_full)
		_boss_left = float(tk[0])
		if bool(tk[1]):
			_boss_attack()
		if _boss_box:
			_boss_box.queue_redraw()
	if board.state == ABoard.State.PLAYING and _buffer_ctrl and (_shown_buffer.size() >= board.capacity - 2 or not ABoard.tray_note(_shown_buffer, board.buffer_rule).is_empty()):
		_warn_t += _d
		_buffer_ctrl.queue_redraw()
	else:
		_warn_t = 0.0
	if board.state == ABoard.State.PLAYING and _info and _overlay == null and _bg_pause_at == 0 and not BreakTimer.is_open():
		_refresh_info_only()
	if board.state == ABoard.State.PLAYING and _overlay == null and not busy and _observe <= 0.0 and (not _wait_tap or _hint_due()) and _ftue_step < 0 and view.hint_block < 0 and not is_daily and _bg_pause_at == 0 and not BreakTimer.is_open() and bool(SaveData.store.data["settings"].get("idle_hint", true)):
		_idle_t += _d
		if _idle_t >= IDLE and view.nudge_block < 0:
			_teach_item()
			if _overlay != null:
				return
			var pick := -1
			for bi in board.block_count():
				if board.can_exit(bi):
					if board.current_color(bi) in board.buffer:
						pick = bi
						break
					if pick < 0:
						pick = bi
			if pick >= 0:
				view.nudge_block = pick
				view.queue_redraw()
	else:
		_idle_t = 0.0


var _last_sec := -1


func _refresh_info_only() -> void:
	var sec := _elapsed() / 1000
	if sec != _last_sec:
		_last_sec = sec
		_set_info()


## 章末頭目的血條：右上角（愛心右邊），頭目頭像＋名字＋像素血條（剩下的方塊 = 頭目的血）
## 頭目關多一排（2026-11-25 開發者：頭像再放大）：盤面上方左邊站著大大的頭目，右邊是名字和一條長血條。
## 這一排佔 BOSS_ROW_H，盤面往下移、自動縮小一點。
const BOSS_ROW_H := 112.0  # 2026-11-27：血條下面多一排攻擊計量


func _build_boss_box() -> void:
	_boss_box = Control.new()
	_boss_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_boss_box.position = Vector2(30, _top + 188)
	_boss_box.size = Vector2(_vp.x - 60, BOSS_ROW_H - 8)
	_boss_box.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_boss_box.draw.connect(_draw_boss_box)
	add_child(_boss_box)
	var cv: Control = load("res://scripts/ui/critter_view.gd").new()
	cv.kind = String(_boss["kind"])
	cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cv.size = Vector2(150, 150)
	cv.position = Vector2(-14, _boss_box.size.y - 150 * 0.94)  # 腳踩在這一排的底線
	cv.name = "BossFace"
	_boss_box.add_child(cv)


func _draw_boss_box() -> void:
	var total := maxi(1, board.block_count())
	var hp := board.remaining() if board.state != ABoard.State.WON else 0
	var u := 3.0
	var x0 := 132.0
	var w := _boss_box.size.x - x0
	var f := Ui.font_at(_boss_box, 20)
	var fs := Ui.body_fs(20)
	_edge_text(_boss_box, f, Vector2(x0, 26), tr(String(_boss["name"])), HORIZONTAL_ALIGNMENT_LEFT, w - 90, fs, Ui.DANGER.darkened(0.2))
	_edge_text(_boss_box, f, Vector2(x0, 26), "%d / %d" % [hp, total], HORIZONTAL_ALIGNMENT_RIGHT, w, fs, Ui.DIM)
	var r := Rect2(x0, 38, w, 10 * u)
	_boss_box.draw_rect(r, PixelUi.INK)
	var inner := r.grow(-u)
	_boss_box.draw_rect(inner, Color("#efe2c8"))
	var fill := floorf(inner.size.x * float(hp) / float(total) / u) * u
	if fill > 0.0:
		_boss_box.draw_rect(Rect2(inner.position, Vector2(fill, inner.size.y)), Color("#e5484d"))
		_boss_box.draw_rect(Rect2(inner.position, Vector2(fill, u * 2)), Color("#f28a8d"))
		_boss_box.draw_rect(Rect2(inner.position + Vector2(0, inner.size.y - u), Vector2(fill, u)), Color("#b8343a"))
	# 剛被打到：白光閃一下
	if _boss_hit > 0.0:
		_boss_box.draw_rect(inner, Color(1, 1, 1, _boss_hit * 1.6))
	# 攻擊倒數（2026-11-27）：幾秒內沒消除頭目就攻擊；剩 5 秒內變紅。還沒開始點方塊時顯示「點方塊開始」
	if _boss_full > 0.0:
		var lab := tr("攻擊倒數 %d 秒") % ceili(_boss_left) if _boss_go else tr("攻擊倒數：點方塊開始")
		var fs2 := fs  # 再小就會缺筆畫；真的太長（外文）才縮
		var tw := f.get_string_size(lab, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x
		if tw > w * 0.7:
			fs2 = Ui.body_fs(17)
			tw = f.get_string_size(lab, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x
		_edge_text(_boss_box, f, Vector2(x0, 94), lab, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, Ui.DANGER if _boss_go and _boss_left <= _boss_full * 0.4 else Ui.DIM)
		var px0 := x0 + ceilf(maxf(200.0, tw + 14.0) / u) * u
		var tr2 := Rect2(px0, 80, _boss_box.size.x - px0, 14)
		_boss_box.draw_rect(tr2, PixelUi.INK)
		var tin := tr2.grow(-u)
		_boss_box.draw_rect(tin, Color("#efe2c8"))
		var tf := floorf(tin.size.x * clampf(_boss_left / _boss_full, 0.0, 1.0) / u) * u
		if tf > 0.0:
			_boss_box.draw_rect(Rect2(tin.position, Vector2(tf, tin.size.y)), Color("#e5484d") if _boss_left <= _boss_full * 0.4 else Color("#f5a623"))


## 頭目攻擊：扣 1 顆愛心、頭像撲過來、畫面震一下（2026-11-27）
func _boss_attack() -> void:
	Sfx.play("bump", 0.7)
	Ui.vibrate(160)
	board.hearts -= 1
	if board.hearts <= 0:
		board.state = ABoard.State.LOST
		board.lose_reason = "boss"
	_pop(tr("%s 攻擊！愛心 -1") % tr(String(_boss["name"])), Color("#ff7a59"))
	var face: Control = _boss_box.get_node_or_null("BossFace") if _boss_box else null
	if face:
		var tw := create_tween()
		tw.tween_property(face, "position:y", face.position.y + 26, 0.12)
		tw.tween_property(face, "position:y", face.position.y, 0.2)
	var shake := create_tween()
	shake.tween_property(view, "position:x", view.position.x + 10, 0.05)
	shake.tween_property(view, "position:x", view.position.x - 10, 0.08)
	shake.tween_property(view, "position:x", view.position.x, 0.05)
	_boss_box.queue_redraw()
	_refresh()
	if board.state != ABoard.State.PLAYING:
		busy = true
		await get_tree().create_timer(0.6).timeout
		busy = false
		_check_end()


static var _met := 0  # 剛演過登場的關卡：進去後不再重複同一句話


static func _boss_key(lv: int) -> String:
	return "boss_%d" % lv


## 每個頭目第一次遇到：滿版登場（boss_scene.gd；有其他新元素說明卡時，看完那張再演）
func _show_boss_card() -> void:
	if not _boss_key(level_no) in SaveData.store.data["seen_intro"]:
		_boss_enters(level_no, _close_overlay)


func _boss_enters(lv: int, go: Callable) -> void:
	SaveData.store.data["seen_intro"].append(_boss_key(lv))
	SaveData.save_data()
	_met = lv
	_close_overlay()
	_overlay = load("res://scripts/ui/boss_scene.gd").new(null).make(self, ChapterBoss.of("a", lv), load("res://scripts/ui/level_bg.gd").look_no(lv), int(ChapterBoss.attack_seconds(lv)), go)


func _close_intro() -> void:
	_close_overlay()
	if _boss_card_pending:
		_boss_card_pending = false
		_show_boss_card()


func _update_boss() -> void:
	if _boss_box == null:
		return
	var hp := board.remaining() if board.state != ABoard.State.WON else 0
	if _boss_hp >= 0 and hp < _boss_hp:
		_boss_hit = 0.3
	_boss_hp = hp
	_boss_box.queue_redraw()


## 頭目被打到：頭像左右晃、血條閃白（在 _process 裡跑）
func _tick_boss(delta: float) -> void:
	if _boss_box == null or _boss_hit <= 0.0:
		return
	_boss_hit = maxf(0.0, _boss_hit - delta)
	var face: Control = _boss_box.get_node_or_null("BossFace")
	if face:
		face.position.x = -14 + sin(_boss_hit * 60.0) * 8.0 * (_boss_hit / 0.3)
	_boss_box.queue_redraw()


## 縮圖上亮起已經拆掉的方塊（撤銷會再暗回去）；過關時整張亮
func _light_thumb() -> void:
	if _thumb == null or not _thumb.progressive or board == null:
		return
	var cells := []
	var all_lit := board.state == ABoard.State.WON
	for i in board.block_count():
		if all_lit or not board.is_alive(i):
			cells.append(board.home[i] if i < board.home.size() else board.pos[i])
	_thumb.set_lit(cells)


## 資訊列文字太長（字放大後、英文西文）就縮小字級，不被兩邊切掉（2026-11-25）
func _set_info() -> void:
	_info.text = _info_text()
	Ui.fit_label(_info)
	var lit: int = _star_state()[0]
	if lit > _stars_lit and _stars_lit > 0 and _star_row.visible and board.state == ABoard.State.PLAYING:
		var tw := _star_row.create_tween()  # 第 3 顆亮起來：跳一下
		tw.tween_method(func(v: float) -> void:
			_star_pop = v
			_star_row.queue_redraw(), 1.0, 0.0, 0.5)
	_stars_lit = lit
	_star_row.visible = board.chain_star
	_star_row.queue_redraw()
	if _score_ctrl:
		if eboard.score > _score_seen:
			var tw := _score_ctrl.create_tween()  # 加分：數字跳一下
			tw.tween_method(func(v: float) -> void:
				_score_hop = v
				_score_ctrl.queue_redraw(), 1.0, 0.0, 0.3)
		_score_seen = eboard.score
		_score_ctrl.queue_redraw()


var _star_row: Control
var _stars_lit := 0
var _star_pop := 0.0


## 現在過關會拿幾顆星、連擊連到第幾次（-1 = 不用再連：已經做到，或撞過牆拿不到第 3 顆了）
func _star_state() -> Array:
	var clean := clampi(board.hearts - board.refunded, 1, 3)
	if clean < 3:
		return [clean, -1]
	return [3, -1] if board.best_streak >= ABoard.STAR_STREAK else [2, mini(board.streak, ABoard.STAR_STREAK)]


## 愛心下面的三顆小星星（2026-12-27 開發者：「改愛心下面那行三星小字」；原本是一行很小的「三星：不撞牆＋連擊 ×3」）：
## 亮的 = 現在過關會拿到的；第 3 顆還沒亮時，旁邊三格連擊連一次亮一格
func _draw_star_row() -> void:
	if board == null or not board.chain_star:
		return
	var st := _star_state()
	var pips := int(st[1])
	var f := Ui.font_at(_star_row, 22)
	var fs := Ui.body_fs(22)
	var word := tr("連擊")
	var ww := f.get_string_size(word, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w := 104.0 + (20.0 + ww + 10.0 + ABoard.STAR_STREAK * 24.0 - 4.0 if pips >= 0 else 0.0)
	var x := floorf((_star_row.size.x - w) * 0.5)
	var tex := PixelUi.icon("star")
	for k in 3:
		var r := Rect2(x + k * 36.0, 2, 32, 32)
		if k == 2 and _star_pop > 0.0:
			var g := roundf(sin(_star_pop * PI) * 3.0) * 2.0  # 往上長，底下才不會被切掉
			r = Rect2(r.position - Vector2(g, g * 2.0), r.size + Vector2(g, g) * 2.0)
		_star_row.draw_texture_rect(tex, r, false, Color.WHITE if k < int(st[0]) else Color(0.35, 0.3, 0.28, 0.35))
	if pips < 0:
		return
	x += 124.0
	_edge_text(_star_row, f, Vector2(x, 26), word, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Ui.TEXT)
	x += ww + 10.0
	for k in ABoard.STAR_STREAK:
		var o := Rect2(x + k * 24.0, 8, 20, 20)
		_draw_pip(_star_row, o.position, k < pips, Color("#f5a623"))


func _item_count_text(item: String) -> String:
	if int(_free.get(item, 0)) > 0:
		return tr("免費")  # 小木屋家具或森林探險遺物給的
	var n := SaveData.item_count(item)
	return ("×%d" % n) if n > 0 else (tr("廣告") if Release.IN_LEVEL_ADS else "×0")


func _on_tap(i: int) -> void:
	if busy or _moving:
		# 2026-11-30 開發者：「點兩個方塊之間的等待稍久，手感不佳」→ 動畫中點的先記著，動畫一結束馬上執行（不再吃掉點擊）
		# 2026-12-17：照點的順序全部記住（以前只記最後一下，連點三下會少一塊）
		if _moving and view.queue_ok and not i in _queue and _queue.size() < QUEUE_MAX:
			_queue.append(i)
		return
	if board.state != ABoard.State.PLAYING:
		return
	if _observe > 0.0:  # 看盤面時間：點方塊就馬上開始，這一下也算數（2026-12-17 以前會被吃掉）
		_end_observe()
	_wait_tap = false
	_moving = true
	if _queue.is_empty():  # 還有記著的點擊時保留：它們是照掉落前的盤面點的
		_shifted = false
	# 2026-12-15：重力、無限模式也排隊（view 照畫面上的位置找方塊，掉新排時 _renumber 換編號）
	view.queue_ok = not is_push
	var hint0 := view.hint_block
	view.hint_block = -1
	view.nudge_block = -1
	_idle_t = 0.0
	if is_night:
		view.lights = [Vector2(board.pos[i])]  # 提燈跟著最後點的方塊
	var res := board.tap(i)
	_boss_go = true
	if String(res["type"]) in ["exit", "push", "bump"]:
		_boss_left = _boss_full  # 2026-11-27 第二版：每讓一塊方塊動起來，攻擊倒數就重來（動畫中暫停）
	var run := _run
	if _is_light(res):
		_fly_light(res)
		_flush_queue()
		return
	while _flights > 0:  # 撞牆、整串、炸彈這些要等前面的方塊落進托盤，畫面才不會亂
		await get_tree().process_frame
		if run != _run:
			return
	match res["type"]:
		"push":
			if int(res["exit"]) == i:
				Sfx.play_slide()
			else:
				Sfx.play("push")
			await _anim_push(res)
		"locked":
			Sfx.play("bump", 1.6)
			_tip(tr("先讓同一組的鑰匙方塊滑出，鎖才會打開"), 1.4)
			await _anim_shake(i)
		"bump":
			Sfx.play("bump")
			_misses += 1
			var stuck := _misses >= 2 and _hint_due()  # 撞完就教提示，這次不再跳別的話
			if bool(res.get("free", false)):  # 新手關：撞回來但不扣愛心，彈弓也不用掉
				if stuck:
					_queue.clear()
				else:
					_tip(tr("咚！前面被擋住了，換一塊試試。"), 1.3)
			elif _slingshot:
				_slingshot = false
				board.hearts += 1
				if board.state == ABoard.State.LOST and board.lose_reason == "hearts":
					board.state = ABoard.State.PLAYING
					board.lose_reason = ""
				_tip(tr("小木屋的傳說家具保護了你，愛心沒有少") if _clock_guard else tr("彈弓擋下了這一下，愛心沒有少"), 1.4)
			elif _undo_due():  # 第一次真的扣愛心：撞完就教撤銷，愛心和星星的說明留到下次撞到
				_bumped = true
				_queue.clear()
			elif stuck:
				_queue.clear()
			elif not is_endless and _tip_once("tip_heart"):  # B. 第一次撞到：說明愛心和星星（2026-11-30）
				_tip(tr("前面被擋住了，方塊撞回來，扣 1 顆愛心。
過關時剩幾顆愛心就拿幾顆星；按撤銷可以把愛心拿回來。"), 3.2)
			await _anim_bump(int(res["block"]), int(res["blocker"]))
			if run == _run and _ftue_step >= 0 and hint0 >= 0:
				view.hint_block = hint0  # 引導中撞到牆：繼續指著同一塊
		"exit":
			_bumped = false
			_misses = 0
			Sfx.play_slide()
			_hold_falls(res.get("falls", []))
			var more: Array = res.get("more", [])
			var train_es := more.filter(func(e: Dictionary) -> bool: return not e.has("react"))
			var reacts := more.filter(func(e: Dictionary) -> bool: return e.has("react"))
			for e: Dictionary in reacts:
				view.keep[int(e["block"])] = true
			if train_es.is_empty():
				if reacts.is_empty() and not res.has("pair"):
					_falls_early()  # 邊滑出邊掉落，不用等滑完才掉
				await _anim_exit(res)
				await _wait_falls()
			else:
				await _anim_train([res] + train_es)
				if _ftue_step < 0 and _tip_once("tip_train"):
					_tip(tr("同色、同方向的方塊，中間沒被擋住就會整串一起滑出！"), 2.8)
			if res.has("pair"):
				Sfx.play_slide()
				await _anim_exit(res["pair"])
			for e: Dictionary in reacts:
				# 連鎖：停一下讓玩家看到是哪一塊，再自動滑出（第 k 次 ×(k+1)）
				var k := int(e["react"])
				_pop(tr("連鎖 ×%d") % (k + 1), Color("#ffd35a"))
				Sfx.play("clear", 1.0 + 0.15 * k)
				if view.pressed_block == int(e["block"]):
					view.pressed_block = -1
				await get_tree().create_timer(0.22).timeout
				view.keep.erase(int(e["block"]))
				Sfx.play_slide()
				await _anim_exit(e)
			view.keep = {}
			if not reacts.is_empty() and _tip_once("tip_react"):
				_tip(tr("連鎖！消除後，剛好能湊成一組的方塊會自動滑出"), 2.4)
			await _anim_falls()
			if res.has("bomb"):
				_explode(int(res["bomb"]))
			if run != _run:
				return
			var any_clear := bool(res["cleared"]) or bool(res.get("pair", {}).get("cleared", false))
			_after_exit(res, any_clear)
			if _ftue_step >= 0:
				_advance_ftue(any_clear)
			if is_endless:
				if res.has("overflow"):  # 2026-11-25 第二版：暫存區爆滿扣愛心，不直接結束
					_shown_buffer = board.buffer.duplicate()  # 丟掉的那塊不要留在畫面上
					_buffer_ctrl.queue_redraw()
					_pop(tr("托盤爆滿！丟掉一塊、愛心 -1"), Color("#ff7a59"))
					Sfx.play("bump")
					Ui.vibrate(120)
				if bool(res.get("board_clear", false)):
					_tip(tr("清空盤面！+50 分"), 1.4)
				if int(res.get("unstuck", -1)) >= 0:
					_tip(tr("沒有路可走了，最上面的方塊轉成朝上"), 1.6)
				# 2026-11-25：狂熱、拆炸彈、波次跳出大字（連擊的大字與音效 2026-11-26 取消）
				if bool(res.get("fever", false)):
					_pop(tr("狂熱時間！%d 步不掉新排、分數 ×2") % EndlessBoard.FEVER_LEN, Color("#ff7a59"))
					Sfx.play("star")
				if bool(res.get("defused", false)):
					_pop(tr("拆掉炸彈 +%d") % EndlessBoard.DEFUSE_BONUS, Color("#9ad16b"))
				if bool(res.get("fever_end", false)):
					_pop(tr("狂熱結束"), Color("#e8e0d0"))
				while eboard.spawn_due():
					await _anim_drop(_renumber(eboard.spawn_row))
					if eboard.wave_up:
						eboard.wave_up = false
						_pop(tr("第 %d 波！撐過一波 +%d 分") % [eboard.wave(), EndlessBoard.WAVE_BONUS], Color("#7fd3ff"))
	if run != _run:  # 動畫中按了「重來」：這一下是上一局的
		return
	_refresh()
	_save_endless_snapshot()
	_idle_t = 0.0
	view.nudge_block = -1
	_check_end()
	if board.state == ABoard.State.PLAYING:
		_try_auto_finish()
	_flush_queue()


## 單純滑出一塊（沒有整串、連鎖、綁定、掉落、炸彈）：邏輯上已經進托盤了，不用等動畫，馬上可以點下一塊（2026-12-17）
func _is_light(res: Dictionary) -> bool:
	return String(res["type"]) == "exit" and not is_push and not is_endless and _ftue_step < 0 \
		and (res.get("more", []) as Array).is_empty() and (res.get("falls", []) as Array).is_empty() \
		and not res.has("pair") and not res.has("bomb")


func _fly_light(res: Dictionary) -> void:
	var run := _run
	_flights += 1
	Sfx.play_slide()
	await _anim_exit(res, true)
	if run != _run:
		return
	_flights -= 1
	_after_exit(res, bool(res["cleared"]))
	_refresh()
	_check_end()
	if board.state == ABoard.State.PLAYING:
		_try_auto_finish()


func _try_auto_finish() -> void:
	if is_push or is_endless or _ftue_step >= 0 or _flights > 0 or not _queue.is_empty() or busy or board.state != ABoard.State.PLAYING:
		return
	var auto := board.auto_finish_order()
	if not auto.is_empty():
		_run_auto_finish(auto)


func _run_auto_finish(auto: Array[int]) -> void:
	var run := _run
	_set_busy(true)
	_pop(tr("自動收尾！"), Color("#ffd84a"))
	for bid in auto:
		if run != _run or board.state != ABoard.State.PLAYING or not board.can_exit(bid):
			break
		var res := board.tap(bid)
		if String(res.get("type", "")) != "exit":
			break
		var more: Array = res.get("more", [])
		if more.is_empty():
			_fly_auto(res)
			await get_tree().create_timer(AUTO_GAP).timeout
		else:  # 整串一起滑出：等前面的落定再走
			while _flights > 0 and run == _run:
				await get_tree().process_frame
			if run != _run:
				return
			Sfx.play_slide()
			await _anim_train([res] + more)
			if run != _run:
				return
			_set_busy(true)
			_after_exit(res, bool(res["cleared"]))
			_refresh()
		if run != _run:
			return
	while _flights > 0 and run == _run:
		await get_tree().process_frame
	if run != _run:
		return
	_set_busy(false)
	_check_end()


const AUTO_GAP := 0.07  # 自動收尾：隔多久放下一塊。不等前一塊飛完，跟玩家連點一樣（原本一塊約半秒，太慢）


func _fly_auto(res: Dictionary) -> void:
	var run := _run
	_flights += 1
	Sfx.play_slide()
	await _anim_exit(res, true)
	if run != _run:
		return
	_flights -= 1
	_after_exit(res, bool(res["cleared"]))
	_refresh()


## 方塊落進托盤之後：蜂蜜罐、連擊跳字
func _after_exit(res: Dictionary, any_clear: bool) -> void:
	if _jar and any_clear and board.hearts < _max_hearts:
		board.hearts += 1
		_tip(tr("蜂蜜罐：愛心 +1"), 1.0)
	# 2026-11-26 開發者：取消連擊的大字與音效；2026-12-08 主線加連消，只跳一行小字、消除音調高一點
	# 2026-12-13 第四版：連擊看得到才有感——連擊 ≥2 就跳字、消除音調隨連擊一路升上去
	var st := int(res.get("streak", 0))
	if st >= 2 and int(res.get("clears", 0)) > 0:
		Sfx.play("clear", minf(1.1 + 0.12 * (st - 2), 1.7))
		var combo_txt := tr("連擊 ×%d！") % st
		if _chain_on:
			combo_txt += tr("（連消 +%d）") % (ABoard.CHAIN_STEP * (st - 1))
		_combo_pop(combo_txt)
		if _ftue_step < 0 and _tip_once("tip_combo"):  # 第一次連擊：講一次規則（2026-12-18）
			_tip(_combo_rule(), 3.6)
	else:
		_teach_item()


func _combo_rule() -> String:
	return tr("連擊！消除後馬上再消除就會一直疊加，中間最多隔 %d 下") % ABoard.STREAK_GAP


## 等飛行中的方塊都落進托盤（撤銷、提示、托盤 +1 用）。回傳 false = 這一局已經重來
func _settle() -> bool:
	var run := _run
	while _moving or _flights > 0:
		await get_tree().process_frame
		if run != _run:
			return false
	return true


## 動畫播完：照順序執行動畫中記下的點擊，一次一下。
## 點的當下走得出去、但方塊掉落或掉新排後被擋住了 → 只晃一下，不扣愛心（玩家看到的是掉落前的盤面）
func _flush_queue() -> void:
	_moving = false
	view.queue_ok = false
	while not _queue.is_empty():
		if busy or board.state != ABoard.State.PLAYING:
			_queue.clear()
			return
		var q: int = _queue.pop_front()
		if not board.is_alive(q):
			continue
		if _shifted and not board.is_locked(q) and not board.tap_ok(q):
			_queue.clear()
			_anim_shake(q)
			return
		_on_tap.call_deferred(q)
		return
	_teach_item()  # 有方塊掉落的那種滑動，落定了才教


## 無限模式掉新排（spawn 是 eboard.spawn_row 或 pull_row）：方塊會重新編號，記下的點擊和按著的方塊跟著換
func _renumber(spawn: Callable) -> Array[int]:
	var q: Array[int] = []
	for t in _queue:
		var nt := eboard.id_after_spawn(t)
		if nt >= 0:
			q.append(nt)
	var p := eboard.id_after_spawn(view.pressed_block)
	var ids: Array[int] = spawn.call()
	_queue = q
	view.pressed_block = p
	_shifted = true
	return ids


var _shifted := false  # 這一下之後盤面動過（重力掉落、掉新排）
var _falling := false


func _falls_early() -> void:
	if view.offsets.is_empty():
		return
	_falling = true
	await get_tree().create_timer(0.08).timeout
	await _anim_falls()
	_falling = false


func _wait_falls() -> void:
	if not _falling:
		return
	_set_busy(true)
	while _falling:
		await get_tree().process_frame
	_set_busy(false)


var _moving := false  # 正在處理一次點擊（含動畫）
const QUEUE_MAX := 10
var _queue: Array[int] = []  # 動畫中點的方塊，照順序
var _run := 0        # 第幾次開局：重來之後，上一局還在跑的動畫就不再動畫面
var _flights := 0    # 還沒落進托盤的單塊（_fly_light）
var _land_seq := 0   # 落進托盤要照點的順序：發號碼
var _land_done := 0  # 已經落定幾塊


## 重力：滑出前先把會掉下來的方塊留在原位（之後再播掉落）
func _hold_falls(falls: Array) -> void:
	view.offsets = {}
	_shifted = _shifted or not falls.is_empty()
	for f in falls:
		view.offsets[int(f[0])] = Vector2(Vector2i(f[1]) - Vector2i(f[2])) * view.cell


func _anim_falls() -> void:
	if view.offsets.is_empty():
		return
	_set_busy(true)
	var tw := create_tween()
	tw.tween_method(_set_push_t, 1.0, 0.0, 0.18).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	await tw.finished
	view.offsets = {}
	view.queue_redraw()
	_set_busy(false)


## 無限模式：新的一排從盤面上方掉下來
func _anim_drop(ids: Array[int]) -> void:
	if ids.is_empty():
		return
	_set_busy(true)
	view.offsets = {}
	for i in ids:
		view.offsets[i] = Vector2(0, -(board.pos[i].y + 1.2) * view.cell)
	Sfx.play("push")
	var tw := create_tween()
	tw.tween_method(_set_push_t, 1.0, 0.0, 0.32).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
	await tw.finished
	view.offsets = {}
	view.queue_redraw()
	_set_busy(false)


## 炸彈爆炸：火花＋震動
func _explode(b: int) -> void:
	var c := view.position + view.cell_rect(board.pos[b]).get_center()
	for col in [Color("#ff9a3c"), Color("#ffe08a"), Color("#c8402e"), Color("#3a2414")]:
		fx.burst(c, col, 8, 520.0)
	Sfx.play("bump", 0.6)
	Ui.vibrate(160)


# ---------- 道具（沒有就看廣告換一個） ----------

func _use_item(item: String, then: Callable) -> void:
	if busy or is_daily:
		return
	if not await _settle() or busy or board.state == ABoard.State.WON:
		return
	if SaveData.item_count(item) > 0 or int(_free.get(item, 0)) > 0:
		then.call()
	elif not _item_ad_ok():
		_tip(tr("道具用完了，可以到商店用金幣買"))
	else:
		_set_busy(true)
		AdManager.show_rewarded("item", _on_item_ad_reward.bind(item, then), _set_busy.bind(false))


## 道具用完可以看廣告換一個嗎：入口站（CrazyGames）規定關卡進行中不能出現看廣告，只有失敗畫面上可以
func _item_ad_ok() -> bool:
	return Release.IN_LEVEL_ADS or (board.state != ABoard.State.PLAYING and AdManager.can_offer_rewarded())


func _on_item_ad_reward(item: String, then: Callable) -> void:
	SaveData.add_item(item)
	_set_busy(false)
	then.call()


func _on_undo_pressed() -> void:
	if board.can_undo():
		_use_item("undo", _do_undo)


func _do_undo() -> void:
	if not board.can_undo() or not _spend("undo"):
		_refresh()
		return
	var refunded_before := board.refunded
	board.undo()
	_items_used += 1
	if not _boss.is_empty() and _boss_full > 0.0:
		_boss_left = _boss_full
	if board.refunded > refunded_before:
		_tip(tr("愛心回來了，不過星星不會跟著回來喔。"), 1.6)
	_close_overlay()
	view.hint_block = -1
	view.nudge_block = -1
	_idle_t = 0.0
	_shown_buffer = board.buffer.duplicate()
	_flash_slots = []
	_flies = []
	view.hidden_block = -1
	_set_busy(false)
	_refresh()


func _on_hint_pressed() -> void:
	if board.state == ABoard.State.PLAYING:
		_use_item("hint", _do_hint)


## 提示：解題器從目前局面找解，亮出下一步該點的方塊。已經無解時建議撤銷（不扣道具）
var _hint_sol: Array = []  # 上一次提示算出的整條解法：照著走的話下一次直接接著用

func _do_hint() -> void:
	var r: Dictionary
	if is_push:
		r = PSolver.new().solve(pboard, 3000)
	else:
		# 串滑出只是多了新走法，舊解題器（只會單塊滑出）找到的解照樣成立；連鎖會自動動到別的方塊，才要用認得新規則的搜尋
		r = FlagSolver.new().solve_from(board, 40000) if board.chain_react > 0 else ASolver.new().hint_from(board, [_hint_sol, level.get("solution", [])])
	if r["solvable"]:
		_idle_t = 0.0
		view.nudge_block = -1
		if not _spend("hint"):
			return
		_items_used += 1
		_tip_once("tip_item_hint")  # 自己會按了，不用再教
		view.hint_block = int(r["solution"][0])
		_hint_sol = r["solution"]
		_tip(tr("試試看亮起來的這一塊"))
	elif r["aborted"]:
		_tip(tr("算不出下一步，撤銷幾步再試試（沒有扣道具）"))
	else:
		_tip(tr("目前的局面已經無解，建議撤銷幾步（沒有扣道具）"))
	_refresh()


func _on_slot_pressed() -> void:
	if not board.slot_expanded and board.state != ABoard.State.WON:
		_use_item("slot", _do_slot)


## 暫存區 +1 格：本次挑戰有效（重來會恢復 5 格）
func _do_slot() -> void:
	if board.slot_expanded or not _spend("slot"):
		return
	board.expand_buffer()
	_items_used += 1
	_update_slot_size()
	_close_overlay()
	_shown_buffer = board.buffer.duplicate()
	_tip(tr("這次挑戰托盤變成 %d 格") % board.capacity)
	_refresh()


## 關卡中的設定視窗：開著的時候用時不算（每日挑戰、無限模式的分數才公平）
var _pause_at := 0


func _open_settings() -> void:
	if _overlay != null:
		return  # 已經有教學卡、結算等視窗
	_pause_at = Time.get_ticks_msec()
	var panel: VBoxContainer = load("res://scripts/ui/settings_panel.gd").new()
	panel.compact = true
	panel.custom_minimum_size.x = 560
	panel.changed.connect(func() -> void: view.queue_redraw())
	var btns := [[tr("繼續"), _close_settings, Ui.ACCENT]]
	if not is_tower or (board.moves > 0 or board.bumps > 0):
		btns.append([tr("重來"), func() -> void:
			_close_settings()
			_on_retry_btn()])
	btns.append([tr("返回") if (is_custom or is_daily or is_endless) else tr("選關"), func() -> void:
		_close_settings()
		_on_back_btn()])
	load("res://scripts/ui/sign_board.gd").use("hang")
	_overlay = Ui.overlay(self, tr("設定"), tr("調整時暫停計時"), Ui.ACCENT, btns, panel)


func _close_settings() -> void:
	if _pause_at > 0 and _end_ms == 0:
		_start_ms += Time.get_ticks_msec() - _pause_at
	_pause_at = 0
	_close_overlay()
	if _lesson != "":
		_blink({"hint": _hint_btn, "undo": _undo_btn, "slot": _slot_btn}[_lesson])
		_lesson = ""
	view.queue_redraw()
	if not _moving:
		_check_end()  # 最後一塊還在飛的時候開了設定：關掉之後補結算


func _close_overlay() -> void:
	if _overlay:
		_overlay.queue_free()
		_overlay = null


# ---------- 動畫 ----------

func _anim_bump(i: int, blocker: int) -> void:
	_set_busy(true)
	Ui.vibrate(60)
	var d := Vector2(ABoard.DIRS[board.current_dir(i)])
	var dist := (Vector2(board.pos[blocker] - board.pos[i]).length() - 1.0) * view.cell + view.cell * 0.18
	view.bump_block = i
	var tw := create_tween()
	tw.tween_method(_set_bump.bind(d), 0.0, dist, 0.08 + dist / 2400.0)
	tw.tween_method(_set_bump.bind(d), dist, 0.0, 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	_refresh()
	await tw.finished
	view.bump_block = -1
	view.bump_offset = Vector2.ZERO
	_set_busy(false)


## 鎖住的方塊：左右抖一下
func _anim_shake(i: int) -> void:
	_set_busy(true)
	view.bump_block = i
	var tw := create_tween()
	for k in 4:
		tw.tween_method(_set_bump.bind(Vector2(1, 0)), 0.0, (6.0 if k % 2 == 0 else -6.0), 0.04)
	tw.tween_method(_set_bump.bind(Vector2(1, 0)), -6.0, 0.0, 0.04)
	await tw.finished
	view.bump_block = -1
	view.bump_offset = Vector2.ZERO
	_set_busy(false)


func _set_bump(v: float, d: Vector2) -> void:
	view.bump_offset = d * v
	view.queue_redraw()


## 串滑出：整串幾乎同時飛出（每塊晚 0.06 秒，落進托盤的順序和盤面規則一樣）
func _anim_train(es: Array) -> void:
	_set_busy(true)
	_tip(tr("一串 %d 塊！") % es.size(), 0.8)
	for k in es.size():
		if k > 0:
			Sfx.play_slide()
			await get_tree().create_timer(0.06).timeout
		if k == es.size() - 1:
			await _anim_exit(es[k], true)
		else:
			_anim_exit(es[k], true)
	while not _flies.is_empty():
		await get_tree().process_frame
	_set_busy(false)


func _anim_exit(res: Dictionary, keep_busy := false) -> void:
	if not keep_busy:
		_set_busy(true)
	var run := _run
	var turn := _land_seq
	_land_seq += 1
	var i := int(res["block"])
	view.hidden_block = i
	var start_r := view.cell_rect(board.pos[i]).grow(-view.cell * 0.06)
	start_r.position += view.position
	var exit_dir := int(res.get("dir", res.get("exit_dir", board.dir[i])))
	fx.puff(start_r.get_center(), Vector2(ABoard.DIRS[exit_dir]), _col(int(res["color"])))
	var d := Vector2(ABoard.DIRS[exit_dir])
	# 滑到盤面外
	var out_r := start_r
	var board_rect := Rect2(view.position, view.size)
	while board_rect.grow(view.cell * 0.2).intersects(out_r):
		out_r.position += d * view.cell * 0.5
	var end_r: Rect2
	if bool(res.get("rainbow", false)):
		# 彩虹方塊不進暫存區：飛到畫面上方化成彩色粒子
		end_r = Rect2(Vector2(out_r.position.x, -view.cell), start_r.size * 0.6)
	else:
		var sr := _slot_rect(int(res["slot"]))
		end_r = Rect2(_buffer_ctrl.position + sr.position + Vector2(8, 8), sr.size - Vector2(16, 16))
	var fly := {"rect": start_r, "color": int(res["color"]), "dir": exit_dir, "rainbow": bool(res.get("rainbow", false)), "trail": Vector2.ZERO}
	_flies.append(fly)
	view.queue_redraw()
	var slide_t := 0.04 + start_r.position.distance_to(out_r.position) / 4500.0  # 2026-11-30 手感：整段約快 3 成
	var tw := create_tween()
	tw.tween_method(func(v: float): _set_fly(fly, start_r, out_r, v), 0.0, 1.0, slide_t)
	var entry := end_r
	var direct: bool = bool(res.get("rainbow", false)) or exit_dir == 2
	if direct:
		entry = out_r  # 往下的方塊本來就朝著暫存區：直接落進去
	else:
		# 2026-11-25（開發者：往四個方向飛出，最後卻都往下飛）：照自己的方向一路飛出畫面，
		# 再從同一側回到暫存區——往左的從左邊滑進來、往右的從右邊、往上的從暫存區上方落下來
		var off_r := out_r
		var screen := Rect2(Vector2.ZERO, _vp).grow(start_r.size.x)
		while screen.intersects(off_r):
			off_r.position += d * view.cell * 0.5
		# 2026-11-27（開發者：朝左的方塊從左邊飛回來卻排到最右邊）：只有「從哪邊滑出就從哪邊進」的關卡，
		# 朝左的才從左邊進；排隊規則一律排最右邊，所以從右邊回來
		var enter_left := exit_dir == 3 and board.buffer_rule == "side"
		match exit_dir:
			3 when enter_left:
				entry.position.x = -end_r.size.x * 1.2
			1, 3:
				entry.position.x = _vp.x + end_r.size.x * 0.2
			_:
				entry.position.y = end_r.position.y - 150.0
		tw.tween_callback(func(): fly["trail"] = d)
		tw.tween_method(func(v: float): _set_fly(fly, out_r, off_r, v), 0.0, 1.0, 0.03 + out_r.position.distance_to(off_r.position) / 6000.0).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	view.queue_redraw()
	await tw.finished
	# 前一塊還沒落定就等它：托盤的格子要照點的順序填。後面還有方塊在排隊時落快一點，連點才跟得上
	while run == _run and _land_done < turn:
		await get_tree().process_frame
	if run != _run:
		return
	var rush := _land_seq - turn > 1
	if not direct:
		fly["trail"] = (end_r.position - entry.position).normalized()
	var tw2 := create_tween()
	tw2.tween_method(func(v: float):
		fly["hide"] = exit_dir == 0 and not direct and v < 0.25  # 往上飛走的：從托盤上方冒出來，開頭先不畫
		_set_fly(fly, entry, end_r, v), 0.0, 1.0, (0.14 if direct else 0.12) * (0.5 if rush else 1.0)).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	await tw2.finished
	if run != _run:
		return
	if bool(res.get("rainbow", false)):
		for c in [Color("#e8735a"), Color("#f5c84c"), Color("#8dbf5a"), Color("#6baed6"), Color("#8e7cc3")]:
			fx.burst(out_r.get_center(), c, 5, 380.0)
		Sfx.play("clear", 1.3)
	_flies.erase(fly)
	_fly_ctrl.queue_redraw()
	view.hidden_block = -1
	_shown_buffer = res["buffer_before"]
	_refresh()
	if res["cleared"]:
		_flash_slots = res["cleared_slots"].duplicate()
		Sfx.play("clear")
		if _buffer_ctrl:
			_buffer_ctrl.pivot_offset = _buffer_ctrl.size * 0.5
			var btw := _buffer_ctrl.create_tween()
			btw.tween_property(_buffer_ctrl, "scale", Vector2(1.045, 1.045), 0.06).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
			btw.tween_property(_buffer_ctrl, "scale", Vector2.ONE, 0.10)
		for k in _flash_slots:
			fx.burst(_buffer_ctrl.position + _slot_rect(int(k)).get_center(), _col(int(res["color"])))
		Ui.vibrate(30)
		if _big_first_clear:
			_big_first_clear = false
			_first_clear_fx(_col(int(res["color"])))
		_buffer_ctrl.queue_redraw()
		await get_tree().create_timer(0.06 if _land_seq - turn > 1 else 0.1).timeout
		if run != _run:
			return
		_flash_slots = []
		_tray_known = true
		_shown_buffer = (res["buffer_after"] as Array).duplicate() if res.has("buffer_after") else board.buffer.duplicate()
		_buffer_ctrl.queue_redraw()
	elif board.state == ABoard.State.PLAYING and board.buffer.size() == board.capacity - 1:
		Sfx.play("tap", 0.55)
		Ui.vibrate(20)
	_land_done += 1
	if not keep_busy:
		_set_busy(false)


## 推動模式：被推的方塊從原位滑到新位置；有方塊被推出盤面時接著播滑出動畫
func _anim_push(res: Dictionary) -> void:
	_set_busy(true)
	view.offsets = {}
	for m in res["moves"]:
		view.offsets[int(m[0])] = Vector2(Vector2i(m[1]) - Vector2i(m[2])) * view.cell
	var tw := create_tween()
	tw.tween_method(_set_push_t, 1.0, 0.0, 0.14).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	if int(res["exit"]) >= 0:
		var ex := res.duplicate()
		ex["block"] = res["exit"]
		await _anim_exit(ex)
	if tw.is_running():
		await tw.finished
	view.offsets = {}
	view.queue_redraw()
	_set_busy(false)


var _push_base := {}


func _set_push_t(v: float) -> void:
	for b in view.offsets:
		if not _push_base.has(b):
			_push_base[b] = view.offsets[b]
	for b in _push_base:
		view.offsets[b] = _push_base[b] * v
	if v <= 0.0:
		_push_base = {}
	view.queue_redraw()


func _set_fly(fly: Dictionary, a: Rect2, b: Rect2, v: float) -> void:
	fly["rect"] = Rect2(a.position.lerp(b.position, v), a.size.lerp(b.size, v))
	_fly_ctrl.queue_redraw()


func _col(idx: int) -> Color:
	return palette[idx % palette.size()]


func _draw_fly() -> void:
	for f: Dictionary in _flies:
		if not bool(f.get("hide", false)):
			_draw_one_fly(f)


func _draw_one_fly(_fly: Dictionary) -> void:
	var rb := bool(_fly.get("rainbow", false))
	# 飛行中的殘影（兩道淡淡的色塊拖在後面）
	var tr_dir: Vector2 = _fly.get("trail", Vector2.ZERO)
	if tr_dir != Vector2.ZERO and not rb:
		var fr: Rect2 = _fly["rect"]
		for k in [2, 1]:
			var ghost := Rect2(fr.position - tr_dir * fr.size.x * 0.45 * k, fr.size).grow(-fr.size.x * 0.08 * k)
			_fly_ctrl.draw_rect(ghost, Color(_col(int(_fly["color"])), 0.35 / k))
	ABoardView.draw_block(_fly_ctrl, _fly["rect"], Color("#fffaf0") if rb else _col(int(_fly["color"])), int(_fly["dir"]))
	if not rb:
		ABoardView.draw_cb_mark(_fly_ctrl, _fly["rect"], _col(int(_fly["color"])), int(_fly["color"]))
	if rb and load("res://scripts/ui/pixel_ui.gd").on():
		load("res://scripts/ui/pixel_board.gd").draw_rainbow(_fly_ctrl, _fly["rect"])
	elif rb:
		var r: Rect2 = _fly["rect"]
		var cols := [Color("#e8735a"), Color("#f5c84c"), Color("#8dbf5a"), Color("#6baed6"), Color("#8e7cc3")]
		for c in cols.size():
			_fly_ctrl.draw_rect(Rect2(r.position + Vector2(r.size.x * 0.14, r.size.y * (0.62 + c * 0.06)), Vector2(r.size.x * 0.72, r.size.y * 0.05)), cols[c])


## 托盤上方那一行字：規則只在前 3 關寫（2026-12-26 開發者：「改托盤上方那行小字」；玩過的人早就會了）。
## 之後只留兩句有用的：快滿了、被隔開了；湊到 2 個看光圈就懂。無限模式規則不同（同色自動排一起），每局寫到第一次消除為止
func _tray_hint(note: Dictionary, danger: bool) -> String:
	if danger:
		return tr("注意！托盤只剩最後 1 格")
	var kind := String(note.get("kind", ""))
	if kind == "split":
		return tr("不同色隔開了，要連著 3 個才會消")
	var auto := board.buffer_rule == "group"
	if _tray_known if auto else SaveData.is_cleared("a", GENTLE_LEVELS):
		return ""
	if kind == "pair":
		return tr("再一個同色就能消！")
	return tr("托盤　·　同色會自動排在一起，湊 3 個就消") if auto else tr("托盤　·　由左往右排，連續 3 個同色才消") if board.buffer_rule == "line" else ""


func _draw_buffer() -> void:
	var ci := _buffer_ctrl
	var cap := board.capacity
	var danger := board.state == ABoard.State.PLAYING and _shown_buffer.size() >= cap - 1
	var note := ABoard.tray_note(_shown_buffer, board.buffer_rule) if board.state == ABoard.State.PLAYING and _flash_slots.is_empty() else {}
	var hint := _tray_hint(note, danger)
	var hfont := Ui.font_at(ci, 22)
	var hfs := Ui.body_fs(22)
	while hfs > 12 and hfont.get_string_size(hint, HORIZONTAL_ALIGNMENT_LEFT, -1, hfs).x > ci.size.x:  # 長語言（西班牙文等）縮字，不超出畫面（2026-12-06）
		hfs -= 1
	if _scenic:  # 有風景的時候：格子放在一塊木托盤上，提示字描奶油色邊
		var a := _slot_rect(0)
		ci.draw_style_box(PixelUi.box(PixelUi.WOOD, "wood", 1), Rect2(a.position, _slot_rect(cap - 1).end - a.position).grow_individual(14, 7, 14, 12))
	_edge_text(ci, hfont, Vector2(0, 13 if _scenic else 22), hint, HORIZONTAL_ALIGNMENT_LEFT, ci.size.x, hfs, Ui.DANGER if danger else Ui.DIM)  # 像素模式小字用內文字型
	# 托盤升溫（2026-12-08 開發者）：剩 2 格（一般是放到第 4 格之前）空格先變暖色、慢慢脈動；
	# 剩最後 1 格整排變紅、快閃、左右抖，不靠上面那行字提醒
	var heat := ABoard.tray_heat(_shown_buffer.size(), cap) if board.state == ABoard.State.PLAYING else 0
	var warm_col := Color("#e8a23a")
	for k in cap:
		var r := _slot_rect(k)
		if heat == 2:
			r.position.x += roundf(sin(_warn_t * 34.0 + k * 1.7) * 2.0)
		var empty := k >= _shown_buffer.size()
		var slot_col: Color = Ui.ACCENT if k >= ABoard.BUFFER_SIZE else Ui.PANEL
		if heat == 2 and (empty or _shown_buffer.size() >= cap):
			slot_col = Ui.DANGER
		elif heat == 1 and empty:
			slot_col = warm_col
		ABoardView.draw_slot(ci, r, slot_col)
		if heat == 2:
			ci.draw_rect(r.grow(3.0), Color(Ui.DANGER, (0.35 + 0.45 * absf(sin(_warn_t * 6.0))) if empty else 0.3), false, 4.0)
		elif heat == 1 and empty:
			ci.draw_rect(r.grow(3.0), Color(warm_col, 0.25 + 0.3 * absf(sin(_warn_t * 3.0))), false, 3.0)
		if k < _shown_buffer.size():
			var pr := r.grow(-8)
			if k in _flash_slots:
				pr = r.grow(2)
			if k in _flash_slots:  # 湊滿 3 個同色：變成帳篷，一起去露營（2026-12-06）
				ABoardView.draw_block(ci, pr, Color("#fffbe8"), -1)
				PixelBoard.draw_tent(ci, pr, Color("#e8735a"), Color("#5a3a26"))
			else:
				ABoardView.draw_block(ci, pr, _col(int(_shown_buffer[k])), -1)
			if not k in _flash_slots:
				ABoardView.draw_cb_mark(ci, pr, _col(int(_shown_buffer[k])), int(_shown_buffer[k]))
	_draw_tray_note(ci, note, cap)


## 托盤策略提示（2026-12-17）：湊到 2 個同色 → 兩塊套同色光圈、旁邊的空格淡淡亮著；
## 被不同色隔開 → 中間畫一道木隔板，看得出來為什麼消不掉
func _draw_tray_note(ci: Control, note: Dictionary, cap: int) -> void:
	if note.is_empty():
		return
	var slots: Array = note["slots"]
	var wave := absf(sin(_warn_t * 3.0))
	if String(note["kind"]) == "split":
		var a := _slot_rect(int(slots[0]))
		var b := _slot_rect(int(slots[1]))
		ci.draw_rect(Rect2((a.end.x + b.position.x) * 0.5 - 3.0, a.position.y - 4.0, 6.0, a.size.y + 8.0), Color(Ui.WOOD_DARK, 0.6 + 0.3 * wave))
		return
	var col := _col(int(note["color"]))
	for k: int in slots:
		ci.draw_rect(_slot_rect(k).grow(2.0), Color(col.darkened(0.15), 0.45 + 0.45 * wave), false, 4.0)
	var nx := int(note["next"])
	if nx >= _shown_buffer.size() and nx < cap:
		ci.draw_rect(_slot_rect(nx).grow(-_slot * 0.2), Color(col, 0.18 + 0.22 * wave))


## 新手引導：一直帶到第一次消除為止（最多 FTUE_MAX 步）。下一塊照解答順序；
## 跟暫存區顏色不同時（同色那塊被擋住）說明要先讓路，不要叫玩家「湊 3 個同色」卻指著別的顏色（2026-11-26）
const FTUE_MAX := 8
const FTUE_TRAIN := 100  # 第一次消除之後的連擊教學：指一串三塊的最後面，點下去整串滑出、直接連擊 ×2（2026-12-18）


## 教學走到哪一步（2026-12-25，看新玩家在哪一步離開）：第 1 關 1 進關、2 開場演完可以點、3 滑出第一塊、4 第一次消除、5 引導結束；
## 道具教學 11 提示、12 撤銷、13 托盤 +1。改了步驟要一起改 docs/supabase/events.sql 的報表
func _track_step(step: int) -> void:
	Leaderboard.track("step", "a", level_no, Time.get_ticks_msec() - _start_ms, step)


func _advance_ftue(cleared: bool) -> void:
	if _ftue_step == 0:
		_track_step(3)
	if _ftue_step < FTUE_TRAIN and cleared:
		_track_step(4)
	if _ftue_step < FTUE_TRAIN and cleared:
		var next: int = load("res://scripts/core/ftue_plan.gd").train_lesson(level, _ftue_order)
		# 玩家沒照提示點、盤面不一樣時，整串還在、托盤是空的才教
		if next >= 0 and board.buffer.is_empty() and board.tap_ok(next) and board.train_of(next).size() == 3:
			_ftue_step = FTUE_TRAIN
			view.hint_block = next
			_ftue_say(tr("點發光的方塊：同色、同方向的會整串一起滑出！"))
			return
	if cleared or _ftue_step >= FTUE_MAX:
		var lesson := _ftue_step == FTUE_TRAIN
		_track_step(5)
		_ftue_step = -1
		view.hint_block = -1
		view.nudge_block = -1
		_idle_t = 0.0
		view.hint_pulse = false
		_ftue_hide()
		if not "ftue_l1" in SaveData.store.data["seen_intro"]:
			SaveData.store.data["seen_intro"].append("ftue_l1")
			SaveData.save_data()
		if lesson and board.streak >= 2:
			_tip_once("tip_train")  # 剛剛教過了，之後不再跳同一句
			_tip_once("tip_combo")
			_tip(_combo_rule(), 4.5)
			return
		# 第一次消除有「做得好！」的大字（_first_clear_fx），等它飄走再出現這句，兩個才不會疊在一起
		get_tree().create_timer(1.1 if cleared else 0.0).timeout.connect(func() -> void:
			if is_inside_tree():
				_tip(tr("太棒了！把剩下的方塊都拆完吧"), 2.0))
		return
	_ftue_step += 1
	for b in _ftue_order:
		if board.is_alive(int(b)):
			view.hint_block = int(b)
			break
	var same := view.hint_block >= 0 and not board.buffer.is_empty() and board.current_color(view.hint_block) == board.buffer[board.buffer.size() - 1]
	if not same:
		_ftue_say(tr("同色的夥伴卡在後面，先請發光的那塊讓個路。"))
	elif board.buffer.size() >= 2:
		_ftue_say(tr("湊滿連續 3 個同色就會自動消除！"))
	else:
		_ftue_say(tr("再點一塊同色方塊，排進托盤"))


## ---------- 提示欄 ----------
## 關卡裡所有說明都顯示在托盤下面這一欄（2026-12-17）：位置固定留好，不蓋愛心、進度圖、盤面，也不擋點擊。
## 新手引導（_ftue_say）會一直留著；其他提示（_tip）過幾秒就收起來，收掉後換回引導的那一句。
const TIP_H := 72.0
var _tip_panel: Panel
var _tip_base := ""
var _tip_no := 0


func _ftue_say(text: String) -> void:
	_tip_base = text
	_tip_show(text)


func _ftue_hide() -> void:
	_tip_base = ""
	_tip_hide()


func _tip(text: String, seconds: float = 2.0) -> void:
	if _overlay:  # 結算、失敗視窗開著：提示欄被蓋住，改在畫面最上面
		Ui.toast(self, text, seconds, true)
		return
	_tip_show(text)
	var no := _tip_no
	var tw := create_tween()  # 綁在畫面上：離開關卡就跟著取消
	tw.tween_interval(seconds)
	tw.tween_callback(func() -> void:
		if no != _tip_no:
			return  # 已經換成別的提示
		if _tip_base != "":
			_tip_show(_tip_base)
		else:
			_tip_hide())


func _tip_show(text: String) -> void:
	_tip_no += 1
	if not is_instance_valid(_tip_panel):
		_tip_panel = Panel.new()
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(0.29, 0.2, 0.12, 0.95)
		sb.set_corner_radius_all(14)
		sb.border_color = Color("#f2c14e")
		sb.set_border_width_all(3)
		_tip_panel.add_theme_stylebox_override("panel", PixelUi.tip_box() if PixelUi.on() else sb)
		_tip_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_tip_panel.clip_contents = true
		var l := Ui.label("", 26, Color("#fff6e6"))
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.set_anchors_preset(Control.PRESET_FULL_RECT)
		l.offset_left = 16
		l.offset_right = -16
		_tip_panel.add_child(l)
		add_child(_tip_panel)
		if _overlay:
			move_child(_tip_panel, _overlay.get_index())
	var w := minf(_vp.x - 32.0, 680.0)
	var lb: Label = _tip_panel.get_child(0)
	lb.text = Ui.no_orphan(text)
	# 字級從大往小找，放得進兩行為止（外文比較長）
	var fs := 26
	while fs > 15 and Ui.font_at(lb, fs).get_multiline_string_size(lb.text, HORIZONTAL_ALIGNMENT_CENTER, w - 36.0, fs).y > TIP_H - 18.0:
		fs -= 1
	Ui.set_fit_fs(lb, fs)
	_tip_panel.size = Vector2(w, TIP_H)
	_tip_panel.position = Vector2((_vp.x - w) * 0.5, _vp.y - Ui.safe_insets(self).y - TIP_H - 8.0)


func _tip_hide() -> void:
	_tip_no += 1
	if is_instance_valid(_tip_panel):
		_tip_panel.queue_free()
	_tip_panel = null


## ---------- 第 1 關開場（2026-11-30 開發者：「前 5 秒要有鉤子」）----------
## 只在第一次玩第 1 關時播（存檔 seen_intro "opening_l1"），約 2.5 秒，點畫面任何地方可以跳過：
## ① 盤面中央顯示要拼的像素畫「拆開方塊，拼出這幅畫！」 ② 畫縮小飛向左上角的小圖
## ③ 方塊從上方一列列彈落、拼出盤面。播完才出現發光方塊的提示，計時也從這時開始
var _big_first_clear := false  # 新手第 1 關的第一次消除放大演出（_first_clear_fx）
const OPENING_DROP := 0.32     # 每塊方塊落下的時間（秒）
const OPENING_ROW_GAP := 0.07  # 下一列晚多久開始落（由下往上）


func _begin_observe() -> void:
	_observe = OBSERVE_SEC
	_observe_box = PanelContainer.new()
	_observe_box.add_theme_stylebox_override("panel", PixelUi.tip_box() if PixelUi.on() else Ui._box(Color(0.29, 0.2, 0.12, 0.92), 20))
	_observe_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_observe_box.z_index = 30
	_observe_lbl = Ui.label(_observe_text(), 26, Color("#fff6e6"))
	_observe_box.add_child(_observe_lbl)
	add_child(_observe_box)
	_observe_box.custom_minimum_size = Vector2(minf(560.0, _vp.x - 80), 0)
	_observe_box.reset_size()
	# 蓋在暫存區上（開局是空的），不擋盤面
	_observe_box.position = Vector2((_vp.x - _observe_box.size.x) * 0.5, _buffer_ctrl.position.y + 30.0 + (SLOT_MAX - _observe_box.size.y) * 0.5)


## 2026-12-08 開發者：開局 3 秒只在頭目關和有新機制的關保留（其他關每次都等會覺得慢）
func _observe_wanted() -> bool:
	return not _boss.is_empty() or String(level.get("intro", "")) != "" or String(level.get("preview", "")) != ""


func _observe_text() -> String:
	return tr("先看看盤面　%d") % ceili(_observe) + "\n" + tr("點方塊馬上開始")


func _end_observe(ding := true) -> void:
	_observe = 0.0
	_start_ms = Time.get_ticks_msec()
	if _observe_box:
		_observe_box.queue_free()
		_observe_box = null
		_observe_lbl = null
		if ding:
			Sfx.play("button", 1.3)


## 關卡內的規則提示只跳一次（存檔 seen_intro）
func _tip_once(key: String) -> bool:
	if not SaveData.enabled or key in SaveData.store.data["seen_intro"]:
		return false
	SaveData.store.data["seen_intro"].append(key)
	SaveData.save_data()
	return true


var _intro_done := false  # 開場動畫演過了，不用再出現那張畫的卡片
var _intro: RefCounted  # 正在演的開場動畫

func _play_opening(first_hint: String) -> void:
	_set_busy(true)
	_intro = null
	if PixelUi.on() and not _intro_done:  # 開場動畫（2026-12-31），演完接著掉方塊
		_intro_done = true
		_intro = load("res://scripts/ui/intro_scene.gd").new(null)
		_intro.play(self, level["picture"]["rows"], _play_opening.bind(first_hint))
		return
	view.clip_contents = true  # 方塊從盤面上緣外落下，超出盤面的部分不畫
	var drop := {}
	for i in board.block_count():
		drop[i] = (float(board.pos[i].y) + 1.5) * view.cell
		view.offsets[i] = Vector2(0.0, -float(drop[i]))
	view.queue_redraw()
	var catcher := Control.new()  # 擋住輸入；點一下就跳過開場
	catcher.set_anchors_preset(Control.PRESET_FULL_RECT)
	catcher.mouse_filter = Control.MOUSE_FILTER_STOP
	catcher.z_index = 45
	add_child(catcher)
	var dim := ColorRect.new()
	dim.color = Color(0.16, 0.1, 0.05, 0.0)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	catcher.add_child(dim)
	var card := _opening_card()
	catcher.add_child(card)
	card.reset_size()
	card.position = view.position + (view.size - card.size) * 0.5
	card.pivot_offset = card.size * 0.5
	card.scale = Vector2(0.4, 0.4)
	card.modulate.a = 0.0
	var thumb_at := (_thumb.position + _thumb.size * 0.5) if _thumb else Vector2(60.0, _top + 120.0)
	var tw := create_tween()
	catcher.gui_input.connect(func(e: InputEvent) -> void:
		var down: bool = (e is InputEventMouseButton or e is InputEventScreenTouch) and e.pressed
		if down and is_instance_valid(tw) and tw.is_running():
			tw.custom_step(60.0))  # 直接跳到最後（方塊落定、提示出現）
	# ① 像素畫彈出
	if _intro_done:
		card.visible = false
	else:
		_show_opening_card(tw, dim, card, thumb_at)
	# ③ 方塊由下往上一列列彈落
	tw.tween_callback(Sfx.play_slide)
	var first := true
	for i in board.block_count():
		var d := float(drop[i])
		var delay := float(board.height - 1 - board.pos[i].y) * OPENING_ROW_GAP + float(board.pos[i].x) * 0.012
		var mover := func(v: float) -> void:
			view.offsets[i] = Vector2(0.0, -d * (1.0 - v))
			view.queue_redraw()
		if not first:
			tw.parallel()  # 第一塊開一個新步驟，其餘的跟它同時進行（各自晚一點開始）
		tw.tween_method(mover, 0.0, 1.0, OPENING_DROP).set_delay(delay).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		first = false
	tw.finished.connect(func() -> void:
		view.offsets.clear()
		view.clip_contents = false
		view.queue_redraw()
		catcher.queue_free()
		_track_step(2)
		_start_ms = Time.get_ticks_msec()  # 開場不算進過關時間
		_set_busy(false)
		_ftue_say(first_hint))


## 開場的畫彈出來，再縮小飛向左上角的小圖（沒有開場動畫時才用）
func _show_opening_card(tw: Tween, dim: ColorRect, card: Control, thumb_at: Vector2) -> void:
	tw.tween_callback(Sfx.play.bind("star", 1.0))
	tw.tween_property(dim, "color:a", 0.45, 0.2)
	tw.parallel().tween_property(card, "modulate:a", 1.0, 0.15)
	tw.parallel().tween_property(card, "scale", Vector2.ONE, 0.3).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(1.0)
	tw.tween_property(card, "position", thumb_at - card.size * 0.5, 0.35).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.parallel().tween_property(card, "scale", Vector2(0.12, 0.12), 0.35).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	tw.parallel().tween_property(card, "modulate:a", 0.0, 0.35).set_delay(0.15)
	tw.parallel().tween_property(dim, "color:a", 0.0, 0.3)


## 開場的像素畫卡片：大張的目標像素畫＋一句說明
func _opening_card() -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 14)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l := Ui.label(tr("拆開方塊，拼出這幅畫！"), 34, Color("#fff6e6"))
	l.add_theme_color_override("font_outline_color", Color("#3a2414"))
	l.add_theme_constant_override("outline_size", 10)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size = Vector2(minf(560.0, view.size.x), 0)
	v.add_child(l)
	var rows: Array = level["picture"]["rows"]
	var px := floorf(minf(380.0, view.size.x * 0.8) / maxf(rows.size(), String(rows[0]).length()))
	var pic: Control = PictureView.make(rows, px)
	pic.framed = true
	var cc := CenterContainer.new()
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cc.add_child(pic)
	v.add_child(cc)
	return v


## 新手第 1 關的第一次消除：比平常大的粒子、彈出字、音效、震動，暫存區晃一下
func _first_clear_fx(col: Color) -> void:
	var center := _buffer_ctrl.position + _buffer_ctrl.size * 0.5
	for c in [col, Color("#ffd54a"), Color("#fff6e6")]:
		fx.burst(center, c, 16, 620.0)
	_pop(tr("做得好！"), Color("#ffd54a"))
	Sfx.play("star")
	Ui.vibrate(80)
	var x0 := _buffer_ctrl.position.x
	var tw := _buffer_ctrl.create_tween()
	for dx in [10.0, -8.0, 5.0, 0.0]:
		tw.tween_property(_buffer_ctrl, "position:x", x0 + dx, 0.05)


# ---------- 結束 ----------

const BRIEF_LEVELS := 5  # 前幾關用精簡過關卡

func _check_end() -> void:
	if board.state == ABoard.State.PLAYING:
		_tell_dead_end()
		return
	if _overlay or _ending or _flights > 0:
		return
	if not _tracked_end and not is_custom:  # 數據紀錄（2026-11-28）：哪一關過關／失敗、花多久
		_tracked_end = true
		Leaderboard.track("win" if board.state == ABoard.State.WON else "lose", _track_mode(), level_no, Time.get_ticks_msec() - _start_ms)
	if is_endless:
		_endless_over()
		return
	if board.state == ABoard.State.WON and (is_tower or is_fest):
		_end_ms = Time.get_ticks_msec()
		_event_win()
		return
	if board.state != ABoard.State.WON and is_tower:
		var rescue := _tower_rescue_buttons()
		if not rescue.is_empty():
			var say := tr("還可以用道具救場，或認輸扣 1 條生命。")
			_overlay = _lose_scene(tr("營火快熄了"), say, rescue) if PixelUi.on() else Ui.overlay(self, tr("營火快熄了"), say, Ui.DANGER, rescue)
			Sfx.play("lose")
			return
		_tower_lose()
		return
	if board.state == ABoard.State.WON and is_night:
		_end_ms = Time.get_ticks_msec()
		_night_win()
		return
	if board.state == ABoard.State.WON and is_daily:
		_end_ms = Time.get_ticks_msec()
		await _daily_win()
		return
	if board.state == ABoard.State.WON:
		_end_ms = Time.get_ticks_msec()
		var pre_win_played := false
		if level.has("picture") and not AdManager.instant:
			_ending = true
			_set_busy(true)
			_light_thumb()
			Sfx.play("win")
			pre_win_played = true
			move_child(fx, -1)
			fx.confetti(35)
			if _thumb:
				var tw_t := _thumb.create_tween()
				_thumb.pivot_offset = _thumb.size * 0.5
				tw_t.tween_property(_thumb, "scale", Vector2(1.18, 1.18), 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
				tw_t.tween_property(_thumb, "scale", Vector2.ONE, 0.18)
			await get_tree().create_timer(0.38).timeout
			_ending = false
		var stars: int = pboard.push_stars(int(level.get("par", 0))) if is_push else board.stars()
		# 完美過關（2026-11-25 第二版，開發者定義）：盤面清空時暫存區也消光。選關地圖上變金色圓牌，分數 +100
		var perfect := not is_custom and board.perfect()
		var chain_pts: int = board.chain_bonus if _chain_on else 0
		var score := Scoring.score(stars, _elapsed()) + (Scoring.PERFECT_BONUS if perfect else 0) + chain_pts
		var new_best := false
		var btns := []
		var small := []  # 次要的事排成一排小木片（2026-12-26）
		var prev_stars_shown := 0  # 這次過關前這關的星數（0 = 第一次過這關）
		var boss_bonus := 0  # 第一次打倒章末頭目的額外金幣
		var region_end := false  # 整區剛走完，接著要看木匠的木牌：卡片內容多，按鈕和提示少放一點
		var brief := false  # 前幾關的精簡過關卡：圖、星星、金幣，加一項新東西（2026-12-23）
		var newly: Array[String] = []
		var star_gold := 0  # 這次過關拿到的星星獎勵
		var garden_news := {"grew": false, "ripe": []}  # 菜圃長一階（2026-12-22）
		var new_seed := {}  # 第一次打倒這關的頭目拿到的種子
		var grown := ""  # 第一次過主線這關：營地長出的東西（2026-12-01）
		var landmark := -1  # 這關剛好讓一整區全過：營地蓋好的地標（主題編號）
		if is_custom:
			btns.append([tr("再玩一次"), request_start, Ui.ACCENT])
			btns.append([tr("返回"), _to_menu])
		else:
			var prev_cleared := Unlocks.cleared_count(SaveData.store)
			var first_clear := not SaveData.is_cleared(proto, level_no)
			if first_clear and proto == "a" and not (is_daily or is_endless or is_night or is_tower or is_fest):
				new_seed = Garden.seed_of(level_no)
				# 門口左右對稱，連著兩關會長同一種 → 只在換一種時說，不然看起來像重複（2026-12-23）
				if level_no == 1 or CampGrowth.kind_of(level_no) != CampGrowth.kind_of(level_no - 1):
					grown = CampGrowth.name_of(CampGrowth.kind_of(level_no))
				landmark = CampGrowth.landmark_from_clear(SaveData.store.data["cleared"]["a"], level_no)
			var prev_stars := SaveData.store.stars(proto, level_no)  # 通行證只給新拿到的星星（2026-11-27）
			prev_stars_shown = prev_stars
			SaveData.mark_cleared(proto, level_no, stars)
			garden_news = Garden.on_clear(SaveData.store)
			newly = Unlocks.newly_unlocked(prev_cleared, Unlocks.cleared_count(SaveData.store), SaveData.store)
			brief = proto == "a" and level_no <= BRIEF_LEVELS and Unlocks.cleared_count(SaveData.store) <= BRIEF_LEVELS and not (is_daily or is_endless or is_night or is_tower or is_fest)
			if perfect:
				SaveData.store.mark_perfect(proto, level_no)
				# 選關排行榜：只記第一次完美過關的耗時（2026-11-27）
				# 2026-12-09：連消加分一起記，排行成績 = 用時 − 連消加分
				if SaveData.store.record_perfect_time(proto, level_no, _elapsed(), chain_pts):
					Leaderboard.submit_level_time(proto, level_no, _elapsed(), chain_pts)
			new_best = SaveData.record_score(proto, level_no, score)
			# 金幣依星數給，每關（每個難度）只給一次；之後補到更多星時補差額（2026-12-24）
			_coins = Scoring.clear_coins(first_clear, prev_stars, stars)
			_repeat_clear = not first_clear
			if _coins > 0:
				SaveData.add_gold(_coins)
			if first_clear and not _boss.is_empty():
				boss_bonus = ChapterBoss.bonus_gold(level_no)
				if not bool(_boss.get("mini", false)):
					AdManager.happytime()  # 第一次打倒章末大頭目
				SaveData.add_gold(boss_bonus)
			_report = SaveData.report_clear({"proto": proto, "stars": stars, "prev_stars": prev_stars, "items_used": _items_used, "series": String(level.get("picture", {}).get("series", ""))})
			star_gold = StarRewards.grant(SaveData.store)  # 2026-12-17 星星累積到一定數量送一包金幣
			_won_streak = WinStreak.on_win(SaveData.store, proto, level_no)
			if not Release.PORTAL and ReviewPrompt.should_ask(SaveData.store, proto, level_no, landmark >= 0, SaveData.today()):
				Session.ask_review = true
			_ad_due = not is_push and not is_tower and not is_fest and AdRules.note_clear(SaveData.store, proto, level_no)
			SaveData.save_data()
			Leaderboard.submit(LB.TOTAL, SaveData.store.total_score())
			region_end = proto == "a" and load("res://scripts/core/carpenter.gd").due_after(SaveData.store, level_no)
			if region_end:
				btns.append([tr("繼續往前走"), _to_menu, Ui.ACCENT])  # 整區剛走完：回地圖看木匠的木牌，最後一區接結局（2026-12-19）
			elif level_no < LevelLib.count(proto):
				btns.append([tr("下一關"), _next, Ui.ACCENT])
			if _coins > 0 and AdManager.can_offer_rewarded() and AdRules.level_offer_ok(level_no, _ad_due):
				btns.append([AdRules.ad_label(tr("看廣告，金幣 ×2")), _double_coins, Ui.PANEL])  # 不搶眼
			# 2026-12-01 開發者同意：過關後只想「繼續玩」或「看看營地」→ 主線關卡的「選關」換成「回營地」
			var camp: bool = proto == "a" and Unlocks.is_open(SaveData.store, "cabin")
			small.append([tr("回營地"), _to_camp] if camp else [tr("選關"), _to_menu])
			if not (camp and region_end):
				small.append([tr("重來"), request_start])
		var pic: Control = null
		var title := tr("過關！")
		if level.has("picture"):
			var rows: Array = level["picture"]["rows"]
			var px := floorf((280.0 if _boss.is_empty() else 240.0) / maxf(rows.size(), String(rows[0]).length()))
			pic = PictureView.make(rows, px)
			pic.framed = true
			pic.reveal = 0.0
			var tw := pic.create_tween()
			tw.tween_method(pic.set_reveal, 0.0, 1.0, 0.6).set_delay(0.15)
			title = tr("完成「%s」") % tr(String(level["picture"]["name"]))
		if not _boss.is_empty():
			title = tr("打倒了%s！") % tr(String(_boss["name"]))
		# 星星：大顆金色、一顆顆彈出來（拿到幾顆星＝換幾份金幣）
		var star_row: Control = StarRow.make(stars, 64.0, ABoard.MAX_HEARTS)
		var extra := VBoxContainer.new()
		extra.add_theme_constant_override("separation", 20)
		if pic:
			extra.add_child(Control.new())  # 畫框會畫到外面一點，跟紙的上緣隔開
			pic.size_flags_horizontal = Control.SIZE_SHRINK_CENTER  # 下面文字變寬時畫框不要跟著拉長
			extra.add_child(pic)
		var sc := CenterContainer.new()
		sc.add_child(star_row)
		extra.add_child(sc)
		# 完美過關用圖上掛的金牌表示，不寫一行字（2026-12-26）。兩顆星不掛，看起來會怪（2026-12-24）
		if perfect and stars == 3 and pic and not brief:
			WinCard.hang_medal(pic)
		# 2026-12-06 檢查：過關面板原本 6～8 行字堆在一起 → 營地的新東西（最有感的獎勵）放大放在星星下面，
		# 分數、撞牆、用時、金幣收成兩行小字
		var news: Array[String] = []
		if grown != "":
			news.append(tr("營地長出了「%s」！") % tr(grown))
		if landmark >= 0:
			news.append(tr("一整區都過了！營地蓋好了「%s」") % tr(String(CampGrowth.LANDMARKS[landmark]["name"])))
		if not new_seed.is_empty():
			news.append(tr("拿到新種子：%s！") % tr(String(new_seed["name"])))
		if _garden_line(garden_news) != "":
			news.append(_garden_line(garden_news))
		var all_news := news.duplicate()
		if not newly.is_empty():
			var unames: Array[String] = []
			for uk in newly:
				unames.append(tr(String(Unlocks.NAMES.get(uk, uk))))
			news.append(tr("解鎖新功能：%s！") % "、".join(unames))
		if news.size() > 1:
			news = [news[-1]]  # 只說一件，越後面越重要：地標、種子、收成、新功能；其餘收進「成績」（2026-12-26）
		if not news.is_empty():
			var nl := Ui.label(Ui.no_orphan(news[0]), 26, Ui.GOOD)
			nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			nl.custom_minimum_size.x = 480
			extra.add_child(nl)
		Session.held_stickers.append_array(SaveData.check_stickers())  # 貼紙先收著，回主頁或營地再貼出來（2026-12-26 全部關卡都這樣）
		var body := tr("%s 分") % Scoring.comma(score)
		if perfect:
			body += (tr("（完美 +%d）") if stars == 3 else tr("（托盤清空 +%d）")) % Scoring.PERFECT_BONUS
		if chain_pts > 0:
			body += tr("（連消 +%d）") % chain_pts
		if not is_custom:
			body += ("\n" if perfect and chain_pts > 0 else tr("　")) + (tr("新紀錄！") if new_best else tr("最佳 %s") % Scoring.comma(SaveData.store.best_score(proto, level_no)))
		var line2: Array[String] = []
		if is_push:
			line2.append(tr("%d 步（標準 %d 步）・用時 %s") % [pboard.taps, int(level.get("par", 0)), _fmt_ms(_elapsed())])
		else:
			line2.append(tr("撞牆 %d 次・用時 %s") % [board.bumps, _fmt_ms(_elapsed())])
		if _coins > 0:
			line2.append(tr("+%d 金幣") % _coins)
		elif _repeat_clear:
			line2.append(tr("這關的金幣已經領過了"))
		body += "\n" + "・".join(line2)
		if star_gold > 0:
			body += "\n" + tr("星星獎勵：+%s 金幣") % Scoring.comma(star_gold)
		if _won_streak >= 2:
			body += "\n" + tr("主線連續過 %d 關！") % _won_streak
		if _coins > 0 and newly.is_empty() and not Unlocks.is_open(SaveData.store, "store"):  # 早期金幣用途要講清楚（2026-11-27）
			body += "\n" + tr("金幣可以在商店買提示、撤銷（過第 %d 關開放）") % Unlocks.need("store")
		if boss_bonus > 0:
			if bool(_boss.get("mini", false)):
				body += "\n" + tr("打倒小頭目：+%d 金幣") % boss_bonus
			else:
				body += "\n" + tr("打倒第 %d 章頭目：+%d 金幣") % [int(_boss["chapter"]), boss_bonus]
		if not region_end and board.chain_star and stars == 2 and board.hearts - board.refunded >= 3:
			body += "\n" + tr("沒撞牆！連擊 ×%d（連續消除，中間最多隔 %d 下）就有三顆星") % [ABoard.STAR_STREAK, ABoard.STREAK_GAP]
		body += _report_text()
		# 2026-12-23：第 6 關起也只留圖、星星、金幣、新東西；分數、用時、加分明細收進「成績」
		if not brief and not is_custom:
			if not perfect and stars == 3:
				body += "\n" + tr("托盤還剩 %d 塊・全部消光就是完美過關（+100 分）！") % board.buffer.size()
			var detail := body
			if all_news.size() > news.size():
				detail = "\n".join(all_news) + "\n" + detail
			small.append([tr("成績"), _show_detail.bind(detail, perfect and proto in ["a", "h"])])
		if not is_custom:
			var gold := _coins + star_gold + boss_bonus
			body = "" if gold > 0 or not brief else tr("這關的金幣已經領過了")
			if news.is_empty() and not brief:  # 沒有新消息才補一句
				if not region_end and board.chain_star and stars == 2 and board.hearts - board.refunded >= 3:
					body = tr("連擊 ×%d 就有三顆星") % ABoard.STAR_STREAK
				elif gold == 0 and new_best and prev_stars_shown > 0:
					body = tr("%s 分") % Scoring.comma(score) + tr("　") + tr("新紀錄！")
			if gold > 0:
				var cr := WinCard.reward("coin", "+%s" % Scoring.comma(gold))
				extra.add_child(cr)
				extra.move_child(cr, sc.get_index() + 1)
		if String(_boss.get("lose", "")) != "":  # 頭目認輸的一句話（2026-12-19）
			body = "「%s」\n" % tr(String(_boss["lose"])) + body
			body = body.strip_edges()
		if not small.is_empty():
			btns.append(small)
		if PixelUi.on() and pic:  # 滿版場景（2026-12-30）
			extra.free()
			if is_custom:  # 自製關沒有「成績」，補一顆，明細不要全擠在畫面上
				btns = [btns[0], [btns[1], [tr("成績"), _show_detail.bind(body)]]]
				body = ""
			var note := "\n".join(news) + ("\n" + body if not news.is_empty() and body != "" else body)
			_overlay = load("res://scripts/ui/win_scene.gd").new(null).make(self, {"title": title, "rows": level["picture"]["rows"], "stars": stars, "total": ABoard.MAX_HEARTS,
				"gold": 0 if is_custom else _coins + star_gold + boss_bonus, "note": note, "medal": perfect and stars == 3 and not brief, "boss": String(_boss.get("kind", ""))}, btns)
		else:
			_overlay = Ui.overlay(self, title, body, Ui.GOOD, btns, extra)
			star_row.animate(0.7)
		_celebrate(not pre_win_played)
	else:
		# 2026-12-05 試玩檢查：失敗畫面不要只是冷冰冰的「失敗／愛心用完了」
		var why := tr("步數用完了") if board.lose_reason == "taps" else tr("愛心用完了，方塊們今天不想搬家了。")
		if board.lose_reason == "bomb":
			why = tr("炸彈爆炸了！")
		if board.lose_reason == "boss":
			why = tr("被%s打倒了！倒數結束前點下一塊方塊，頭目就打不到你") % tr(String(_boss.get("name", "")))
		if board.lose_reason == "leftover":
			why = tr("大家都出發了，托盤上還有幾塊等不到伴。")
		if board.lose_reason == "buffer":
			why = tr("托盤排滿了，沒有連著三個合得來的。") if board.buffer_rule == "line" else tr("托盤排滿了，沒有三個合得來的。")
		var btns := []
		if board.lose_reason == "buffer" and not board.slot_expanded and not is_daily and ((_item_ad_ok() and AdRules.level_offer_ok(level_no, false)) or SaveData.item_count("slot") > 0):
			var ns := SaveData.item_count("slot")
			if ns > 0:
				btns.append([tr("托盤 +1 格（剩 %d）") % ns, _on_slot_pressed, Ui.ACCENT])
			else:
				btns.append([AdRules.ad_label(tr("看廣告，托盤 +1 格")), _on_slot_pressed, Ui.PANEL])  # 跟「重來」同樣式
		if board.can_undo() and not is_daily and (Release.IN_LEVEL_ADS or SaveData.item_count("undo") > 0):
			var n := SaveData.item_count("undo")
			btns.append([(tr("⇦ 撤銷一步（剩 %d）") % n) if n > 0 else tr("⇦ 看廣告撤銷一步"), _on_undo_pressed, Ui.ACCENT if btns.is_empty() else Ui.PANEL])
		var has_accent := btns.any(func(b: Array) -> bool: return b.size() >= 3 and b[2] == Ui.ACCENT)
		var retry_style: Variant = Ui.ACCENT if not has_accent else null
		if is_daily:
			if _daily_left() > 0:
				btns.append([tr("重來（今天剩 %d 次）") % _daily_left(), request_start, Ui.ACCENT])
			else:
				why += "\n" + tr("今天的 %d 次機會用完了，明天再來！") % SaveData.DAILY_TRIES
		elif is_custom:
			btns.append([tr("重來"), request_start, Ui.ACCENT])
		else:
			var left := SaveData.attempts_left(proto, level_no)
			if not Release.ATTEMPT_LIMIT:
				btns.append([tr("重來"), request_start, retry_style] if retry_style != null else [tr("重來"), request_start])
			else:
				var rtxt := (tr("重來（今日剩 %d 次）") % left) if left > 0 else tr("重來（看廣告）")
				btns.append([rtxt, request_start, retry_style] if retry_style != null else [rtxt, request_start])
		btns.append([tr("返回") if (is_custom or is_daily) else tr("選關"), _to_menu])
		var ws_now := WinStreak.count(SaveData.store)
		if ws_now >= 2 and not (is_custom or is_daily or is_night or is_tower or is_fest or is_endless or is_push):
			why += "\n" + tr("主線連續過 %d 關要沒了，用道具就能保住！") % ws_now
		if PixelUi.on():  # 滿版場景（2026-12-30）
			if btns.size() >= 3:  # 有救援道具時，重來和離開併成一排小木片
				var tail := btns.slice(-2)
				btns = btns.slice(0, -2)
				btns.append(tail.map(func(b: Array) -> Array: return b.slice(0, 2)))
			_overlay = _lose_scene(tr("營火熄了"), why, btns)
		else:
			_overlay = Ui.overlay(self, tr("營火熄了"), why, Ui.DANGER, btns, _lose_picture())
		Sfx.play("lose")


## 失敗的滿版場景：天黑、營火熄了、拼到一半的圖
func _lose_scene(title: String, why: String, btns: Array) -> Control:
	var half: bool = _thumb != null and _thumb.progressive
	return load("res://scripts/ui/lose_scene.gd").new(null).make(self, {"title": title, "note": why, "rows": level["picture"]["rows"] if half else [],
		"lit": _thumb.lit.duplicate() if half else {}, "left": board.remaining(), "boss": String(_boss.get("kind", ""))}, btns)


## 失敗卡：拼到一半的圖＋還剩幾塊，看得出差多少（2026-12-24）
func _lose_picture() -> Control:
	if _thumb == null or not _thumb.progressive:
		return null
	var rows: Array = level["picture"]["rows"]
	var pic: Control = PictureView.make(rows, floorf(200.0 / maxf(rows.size(), String(rows[0]).length())))
	pic.framed = true
	pic.progressive = true
	pic.lit = _thumb.lit.duplicate()
	pic.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 22)
	box.add_child(pic)
	if board.remaining() > 0:
		box.add_child(Ui.label(tr("剩 %d 塊") % board.remaining(), 30, Ui.TEXT))
	return box


## 過關卡的「成績」：分數怎麼來、用時、撞牆、各種加分（疊在過關卡上面，關掉就回去）
func _show_detail(text: String, rank: bool = false) -> void:
	var box: Array = []
	var bs := [[tr("知道了"), func() -> void: box[0].queue_free(), Ui.ACCENT]]
	if rank:
		bs.append([tr("查看排行榜"), _to_level_rank])
	load("res://scripts/ui/sign_board.gd").use("note")  # 記在筆記紙上，不再疊一間小木屋
	box.append(Ui.overlay(self, tr("成績"), text, Ui.ACCENT, bs))


## 結算時菜圃的一句話（沒有長就空的）
func _garden_line(g: Dictionary) -> String:
	if not (g["ripe"] as Array).is_empty():
		return tr("菜圃的%s可以收成了！") % "、".join((g["ripe"] as Array).map(func(c: String) -> String: return tr(String(Garden.find(c)["name"]))))
	return tr("菜圃長高了一階") if bool(g["grew"]) else ""


## 每日挑戰過關：第一次完成的成績記錄並上傳（時間不合理就不上傳），顯示分數、名次、連續天數
func _daily_win() -> void:
	var date := String(Session.daily["date"])
	var ms := _elapsed()
	var hearts := board.hearts
	var score := Daily.score(hearts, ms)
	var ok := Daily.plausible(ms, board.block_count())
	var rec := SaveData.record_daily(date, score, hearts, ms)
	var lines := []  # 全部收進「成績」
	var body := ""   # 卡片上只留分數、金幣、一句話（2026-12-26 開發者：每日和活動的過關畫面也精簡）
	var news := ""
	var coins := 0
	if rec["first"]:
		if ok:
			Leaderboard.submit(LB.DAILY, score, date)
			lines.append(tr("%s 分") % Scoring.comma(score))
		else:
			lines.append(tr("%s 分（時間不合理，沒有上傳）") % Scoring.comma(score))
		body = String(lines[0])
		lines.append(Daily.describe(score))
		lines.append(tr("連續 %d 天") % rec["streak"])
		if int(rec["streak"]) > 1:
			news = String(lines[-1])
		coins = Scoring.daily_coins(score)
		SaveData.add_gold(coins)
		lines.append(tr("+%d 金幣") % coins)
		if rec["reward"]:
			lines.append(tr("連續 %d 天獎勵：撤銷、提示、托盤 +1 各 1 個！") % rec["streak"])
			news = String(lines[-1])
		# 2026-11-25：今日好運＋月曆集章（讓每日挑戰有非玩不可的理由）
		var gl := _garden_line(Garden.on_clear(SaveData.store))  # 每日挑戰也讓菜圃長一階；練習不算（2026-12-22）
		var got_stamps: Array = DailyBonus.on_complete(SaveData.store, date, SaveData.today())
		SaveData.save_data()
		lines.append(tr("今日好運：森林探險多出發 %d 次、釣魚多 %d 竿") % [DailyBonus.LUCK_EXP, DailyBonus.LUCK_FISH])
		if gl != "":
			lines.append(gl)
		lines.append(tr("本月集章 %d 個") % DailyBonus.stamps(SaveData.store, date))
		for gs in got_stamps:
			lines.append(tr("集滿 %d 個章：%s") % [int(gs[0]), DailyBonus.reward_text(gs[1])])
			news = String(lines[-1])
	else:
		var best := SaveData.store.daily_record(date)
		lines.append(tr("練習：%s 分（%s）") % [Scoring.comma(score), Daily.describe(score)])
		body = tr("練習：%s 分") % Scoring.comma(score)
		lines.append(tr("今天上傳的成績：%s 分") % Scoring.comma(int(best.get("score", 0))))
	if Release.ONLINE:  # 精簡版沒有線上排行榜：不顯示名次（電腦上的模擬排行榜是假資料）
		var r: Dictionary = await Leaderboard.load_board(LB.DAILY, date)
		if r["signed_in"] and not r["me"].is_empty():
			lines.append(tr("今天第 %d 名（共 %d 人）") % [r["me"]["rank"], r["total"]])
		elif not r["signed_in"]:
			lines.append(tr("登入 Google Play 遊戲可以查看排名"))
	if rec["first"]:
		_report = SaveData.report_clear({"proto": "daily", "stars": 3, "items_used": 0, "series": String(level.get("picture", {}).get("series", ""))})
		var rt := _report_text()
		if rt != "":
			lines.append(rt.strip_edges())
	Session.held_stickers.append_array(SaveData.check_stickers())  # 回主頁再貼出來
	var small := []
	if _daily_left() > 0:
		small.append([tr("再玩一次"), request_start])
	if Release.ONLINE:
		small.append([tr("查看排行榜"), _to_leaderboard])
	small.append([tr("成績"), _show_detail.bind("\n".join(lines))])
	_side_win(tr("完成每日挑戰！"), body, "coin" if coins > 0 else "", coins, news, [[tr("返回"), _to_menu, Ui.ACCENT], small])


## 每日、祭典、營火之夜共用的過關卡：圖、獎勵、最多一句消息（主線的在 _check_end）
func _side_win(title: String, body: String, icon: String, amount: int, news: String, btns: Array) -> void:
	if PixelUi.on():  # 每種各有自己的滿版場景（2026-12-30）
		var words := [news] if is_daily else [body, news]
		_overlay = load("res://scripts/ui/side_scene.gd").new(null).make(self, {"kind": "day" if is_daily else ("night" if is_night else "fest"), "title": title, "big": body if is_daily else "",
			"rows": level["picture"]["rows"] if level.has("picture") else [], "icon": icon, "amount": amount, "note": "\n".join(words.filter(func(w: String) -> bool: return w != "")),
			"date": String(Session.daily.get("date", "")), "got": [], "boss": ""}, btns)
		_celebrate()
		return
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 20)
	if level.has("picture"):
		var rows: Array = level["picture"]["rows"]
		var pic := PictureView.make(rows, floorf(280.0 / maxf(rows.size(), String(rows[0]).length())))
		pic.framed = true
		pic.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		v.add_child(Control.new())  # 畫框會畫到外面一點，跟紙的上緣隔開
		v.add_child(pic)
	if icon != "":
		v.add_child(WinCard.reward(icon, "+%s" % Scoring.comma(amount)))
	if news != "":
		var nl := Ui.label(Ui.no_orphan(news), 26, Ui.GOOD)
		nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		nl.custom_minimum_size.x = 480
		v.add_child(nl)
	_overlay = Ui.overlay(self, title, body, Ui.GOOD, btns, v)
	_celebrate()


## 看廣告：這次過關的金幣再給一次（每次過關只能用一次）
func _double_coins() -> void:
	if _coins <= 0 or AdManager.is_busy():
		return
	var c := _coins
	_coins = 0
	AdManager.show_rewarded("double_gold", func(): SaveData.add_gold(c); _tip(tr("金幣 ×2！再得 %d 金幣") % c), func(): _coins = c)


## 過關演出：彩帶灑在彈窗上面
func _celebrate(with_sfx: bool = true) -> void:
	if with_sfx:
		Sfx.play("win")
	move_child(fx, -1)
	fx.confetti()
	Ui.vibrate(40)


func _to_leaderboard() -> void:
	Session.daily = {}
	Session.open_select = "leaderboard_endless" if is_endless else "leaderboard"
	Session.endless = {}
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")


func _to_level_rank() -> void:
	Session.open_select = "rank:%s:%d" % [proto, level_no]
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")


func _next() -> void:
	# 2026-12-05 試玩檢查：剛過關正開心時不打斷，插頁廣告延到回營地／選關（連續兩次按下一關才照播）
	if _ad_due:
		_ad_due = AdRules.defer_on_next(SaveData.store)
		SaveData.save_data()
	await _maybe_interstitial()
	# 2026-12-02 開發者同意：第 5 關同時介紹鎖和第一個頭目太擠 → 下一關是沒遇過的頭目時，先在這裡看登場
	if proto == "a" and not is_custom and not ChapterBoss.of(proto, level_no + 1).is_empty() and not _boss_key(level_no + 1) in SaveData.store.data["seen_intro"]:
		_boss_enters(level_no + 1, _go_next)
		return
	_go_next()


func _go_next() -> void:
	Session.level = level_no + 1
	get_tree().reload_current_scene()


var _report := {}


## 過關後的委託／通行證訊息
func _report_text() -> String:
	var out := ""
	if int(_report.get("xp", 0)) > 0 and Unlocks.is_open(SaveData.store, "pass"):  # 通行證先藏起來時不提（2026-12-01 精簡表）
		out += "\n" + tr("通行證經驗 +%d") % int(_report["xp"])
	return out


## 營火夜晚關卡過關：每晚第一次有金幣
func _night_win() -> void:
	var Night = load("res://scripts/core/night.gd")
	var first: bool = Night.finish(SaveData.store, String(Session.night["key"]))
	_report = SaveData.report_clear({"proto": "night", "stars": board.stars(), "items_used": _items_used, "series": String(level.get("picture", {}).get("series", ""))})
	var body := "" if first else tr("今晚的獎勵已經領過了")
	body = (body + _report_text()).strip_edges()
	_side_win(tr("營火之夜完成！"), body, "coin" if first else "", Night.COINS, "", [[tr("返回"), _to_menu, Ui.ACCENT]])


## 先用森林探險遺物給的免費道具，再用自己的
func _spend(item: String) -> bool:
	if int(_free.get(item, 0)) > 0:
		_free[item] = int(_free[item]) - 1
		return true
	return SaveData.use_item(item)


## 小木屋稀有家具的加成（cabin_perks.gd，2026-11-25）：免費提示、免費撤銷、第一次撞牆不扣愛心
func _apply_cabin_perks() -> void:
	var pk := CabinPerks.active(SaveData.store)
	_free = {"hint": int(pk["hint"]), "undo": int(pk["undo"]), "slot": int(pk["slot"])}
	_slingshot = bool(pk["guard"])
	_clock_guard = _slingshot


## 森林探險：套用遺物和事件留下的影響（舊存檔的頭目關暫存區少 1 格；2026-11-24 起頭目改成特殊規則）
func _apply_relics() -> void:
	var rel: Array = Session.tower.get("relics", [])
	var mods: Dictionary = Session.tower.get("mods", {})
	_free = {"hint": (1 if "compass" in rel else 0) + (2 if "mirror" in rel else 0) + int(mods.get("hint", 0)), "undo": 2 if "rope" in rel else 0}
	if bool(Session.tower.get("boss", false)) and not Session.tower.has("data"):
		board.capacity = ABoard.BUFFER_SIZE - 1
	if "stick" in rel:
		board.capacity += 1
	# 詛咒遺物（2026-11-25）：鬼火燈籠暫存區 +2、愛心 -1；狐狸面具暫存區 -1
	if "lantern" in rel:
		board.capacity += 2
		board.hearts -= 1
	if "mask" in rel:
		board.capacity -= 1
	board.capacity = maxi(3, board.capacity + int(mods.get("buffer", 0)))
	if "clover" in rel:
		board.hearts += 1
	board.hearts = maxi(1, board.hearts + int(mods.get("hearts", 0)))
	_max_hearts = maxi(ABoard.MAX_HEARTS, board.hearts)
	if "scope" in rel:
		for i in board.block_count():
			if board.kind[i] == ABoard.Kind.QUESTION:
				board.kind[i] = ABoard.Kind.NORMAL
	_slingshot = "slingshot" in rel
	_jar = "jar" in rel
	_update_slot_size()
	_shown_buffer = board.buffer.duplicate()


## 森林探險、季節祭典過關
func _event_win() -> void:
	var stars := mini(3, board.stars())
	if is_tower:
		var Exp = load("res://scripts/core/expedition.gd")
		var r: Dictionary = Exp.win(SaveData.store, stars)
		_track_run_end(Exp)
		_report = SaveData.report_clear({"proto": "tower", "stars": stars, "items_used": _items_used, "series": String(level.get("picture", {}).get("series", ""))})
		var title := (tr("打倒了%s！") % tr(String(Session.tower.get("boss_name", "")))) if bool(Session.tower.get("boss", false)) and Session.tower.has("data") else tr("通過這一層！")
		# 拿到的東西下面那排圖示都有名字，不再用文字重講（2026-12-26）
		var got := [[String(r["material"]), int(r["count"])]]
		for k: String in ["bait", "find", "furniture"]:
			if String(r.get(k, "")) != "":
				got.append([String(r[k]), 1])
		var lines: Array[String] = []
		if String(r.get("furniture", "")) != "":
			lines.append(tr("登頂獎勵：傳說家具「%s」擺進小木屋了！") % tr(String(CabinItems.find(String(r["furniture"]))["name"])))
		elif String(r.get("relic", "")) != "":
			lines.append(tr("頭目掉了遺物「%s」！") % tr(String(Exp.RELICS[r["relic"]]["name"])))
		lines.append(tr("果子 +%d") % int(r["berries"]))
		SaveData.save_data()
		if PixelUi.on():
			_overlay = load("res://scripts/ui/side_scene.gd").new(null).make(self, {"kind": "tower", "title": title, "note": "\n".join(lines) + _report_text(), "got": got, "boss": String(_boss.get("kind", ""))}, [[tr("繼續"), _to_menu, Ui.ACCENT]])
		else:
			_overlay = Ui.overlay(self, title, "\n".join(lines) + _report_text(), Ui.GOOD, [[tr("繼續"), _to_menu, Ui.ACCENT]], load("res://scripts/ui/item_icon.gd").got_row(got))
		_celebrate()
		return
	var F = load("res://scripts/core/festivals.gd")
	var fest: Dictionary = F.current(SaveData.today())
	var tokens := 0
	if not fest.is_empty() and String(fest["key"]) == String(Session.festival["key"]):
		tokens = F.clear(SaveData.store, fest, int(Session.festival["idx"]))
	_report = SaveData.report_clear({"proto": "festival", "stars": stars, "items_used": _items_used, "series": String(level.get("picture", {}).get("series", ""))})
	SaveData.save_data()
	var body := "" if tokens > 0 else tr("這一關的祭典章已經拿過了")
	_side_win(tr("祭典關卡完成！"), (body + _report_text()).strip_edges(), "stamp" if tokens > 0 else "", tokens, "", [[tr("繼續"), _to_menu, Ui.ACCENT]])


## 探險一趟結束（登頂或生命用完）記一筆：爬到第幾層、帶了哪道料理（2026-12-15）
func _track_run_end(Exp) -> void:
	var run: Dictionary = Exp.state(SaveData.store)["run"]
	if bool(run.get("over", false)):
		Leaderboard.track("win" if bool(run["won"]) else "lose", "trun", int(run["floor"]), 0, Exp.dish_no(run))


func _tower_lose() -> void:
	var Exp = load("res://scripts/core/expedition.gd")
	var r: Dictionary = Exp.lose(SaveData.store)
	_track_run_end(Exp)
	SaveData.save_data()
	var body := tr("保溫瓶救了你一次，生命沒有減少") if bool(r.get("saved", false)) else (tr("生命用完了，這一趟結束") if bool(r["over"]) else (tr("碎鏡子的詛咒：生命 -2，換條路再試試") if int(r.get("lost", 1)) >= 2 else tr("生命 -1，換條路再試試")))
	var back := [[tr("返回探險"), _to_menu, Ui.ACCENT]]
	_overlay = _lose_scene(tr("營火熄了"), body, back) if PixelUi.on() else Ui.overlay(self, tr("失敗"), body, Ui.DANGER, back)
	Sfx.play("lose")


## 插頁廣告：只在過關後離開（下一關、選關）時播，播完才換畫面
## 回營地／選關（leaving = true）時，順便播之前按「下一關」延後的那一次
func _maybe_interstitial(leaving: bool = false) -> void:
	if leaving and not _ad_due and AdRules.take_pending(SaveData.store):
		_ad_due = true
		SaveData.save_data()
	if _ad_due:
		_ad_due = false
		await AdManager.show_interstitial()


## 無限模式結束：分數、本週最佳、歷史最佳，上傳本週排行榜，給一點金幣
func _endless_over() -> void:
	_end_ms = Time.get_ticks_msec()
	var week := String(Session.endless["week"])
	var e: Dictionary = SaveData.store.data["endless"]
	e["run"] = {}
	if String(e.get("week", "")) != week:
		e["week"] = week
		e["week_best"] = 0
	var old_best := int(e.get("week_best", 0))
	var new_best := eboard.score > old_best
	e["week_best"] = maxi(int(e.get("week_best", 0)), eboard.score)
	e["best"] = maxi(int(e.get("best", 0)), eboard.score)
	e["games"] = int(e.get("games", 0)) + 1
	var gold := mini(150, floori(eboard.score / 10.0))
	if gold > 0:
		SaveData.add_gold(gold)
	SaveData.save_data()
	Leaderboard.submit(LB.ENDLESS, eboard.score, week)
	var why: String = {"full": tr("有一列堆滿了"), "buffer": tr("托盤滿了"), "hearts": tr("愛心用完了"), "bomb": tr("炸彈爆炸了"), "leftover": tr("托盤還有方塊沒消掉")}.get(board.lose_reason, "")
	# 卡片上只留大大的分數和有沒有破紀錄，其他收進「成績」（2026-12-27 開發者要求，比照主線過關畫面）
	var lines := [tr("%s 分（消了 %d 組、撐過 %d 排）") % [Scoring.comma(eboard.score), eboard.triples, eboard.rows]]
	lines.append(tr("到第 %d 波・最高連擊 %d") % [eboard.wave(), eboard.best_combo])
	var best_line := tr("本週新紀錄！") if new_best else tr("本週最佳 %s 分") % Scoring.comma(int(e["week_best"]))
	lines.append(best_line)
	lines.append((tr("・歷史最佳 %s 分") % Scoring.comma(int(e["best"]))).lstrip("・· "))  # 自己一行：外文接在後面會折行
	if gold > 0:
		lines.append(tr("+%d 金幣") % gold)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	v.add_child(Ui.label(Scoring.comma(eboard.score), 96, Color("#3a2414")))
	if new_best:  # 破紀錄：標題就寫新紀錄，結束的原因收進「成績」（2026-12-30）
		lines.push_front(String(why))
	else:
		v.add_child(Ui.label(best_line, 30, Ui.DIM))
	var small := [[tr("返回"), _to_menu]]
	if Release.ONLINE:
		small.append([tr("查看排行榜"), _to_leaderboard])
	small.append([tr("成績"), _show_detail.bind("\n".join(lines))])
	if PixelUi.on():  # 滿版場景：積木塔就是這一局的成績（2026-12-30）
		v.queue_free()
		_overlay = load("res://scripts/ui/endless_end.gd").new(null).make(self, {"title": best_line if new_best else String(why), "score": eboard.score,
			"best": int(e["week_best"]), "old": old_best, "best_text": best_line, "record": new_best, "twist": String(EndlessBoard.twist_of(week)["id"])}, [tr("再玩一次"), request_start], small)
	else:
		_overlay = Ui.overlay(self, best_line if new_best else String(why), "", Ui.GOOD if new_best else Ui.ACCENT, [[tr("再玩一次"), request_start, Ui.ACCENT], small], v)
	if new_best:
		_celebrate()
	else:
		Sfx.play("lose")


func _exit_tree() -> void:
	Leaderboard.set_place()
	AdManager.set_gameplay(false)


## 數據紀錄的模式代號：主線 a、困難 h、推動 p；每日 d、無限 e、探險 t、祭典 f、營火 n
func _track_mode() -> String:
	if is_daily:
		return "d"
	if is_endless:
		return "e"
	if is_tower:
		return "t"
	if is_fest:
		return "f"
	if is_night:
		return "n"
	return proto


## 過關畫面「回營地」：回主選單直接打開小木屋（2026-12-01）
func _to_camp() -> void:
	await _maybe_interstitial(true)
	Session.open_select = "cabin"
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")


func _to_menu() -> void:
	if board != null and board.state == ABoard.State.LOST and not (is_custom or is_daily or is_night or is_tower or is_fest or is_endless or is_push):
		WinStreak.on_fail(SaveData.store, proto, level_no)
		SaveData.save_data()
	elif board != null and board.state == ABoard.State.PLAYING and board.moves >= 3 and not (is_custom or is_daily or is_night or is_tower or is_fest or is_endless or is_push):
		SaveData.store.data["win_streak"] = 0
		SaveData.save_data()
	if not _tracked_end and not is_custom and board.state == ABoard.State.PLAYING:
		_tracked_end = true
		Leaderboard.track("quit", _track_mode(), level_no, Time.get_ticks_msec() - _start_ms)  # 玩到一半離開
	await _maybe_interstitial(board.state == ABoard.State.WON)  # 過關後離開才補播延後的那次
	if is_endless:
		Session.endless = {}
		Session.open_select = "endless"
	elif is_tower:
		Session.tower = {}
		Session.open_select = "tower"
	elif is_fest:
		Session.festival = {}
		Session.open_select = "festival"
	elif is_night:
		Session.night = {}
		Session.open_select = ""
	elif is_daily:
		Session.daily = {}
		Session.open_select = "daily"
	elif is_custom:
		Session.open_select = "trial" if Session.custom.has("trial") else "custom"  # 試做關卡回到試做頁
		Session.custom = {}
	else:
		Session.open_select = proto
	get_tree().change_scene_to_file("res://scenes/main_menu.tscn")


var _pops := 0  # 畫面上同時有幾個大字（往下錯開）


## 畫面中間跳出大字（彈出放大 → 往上飄、淡出）
## 連擊跳字：放在愛心下方的資訊列，不蓋住盤面（2026-12-13 開發者：橫幅會擋住方塊）；跳字時資訊列先讓位
func _combo_pop(text: String) -> void:
	if is_instance_valid(_combo_lbl):
		_combo_lbl.queue_free()
	var l := Ui.label(text, 30, Color("#ffd35a"))
	_combo_lbl = l
	l.add_theme_color_override("font_outline_color", Color("#3a2414"))
	l.add_theme_constant_override("outline_size", 10)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.z_index = 50
	add_child(l)
	var ms := l.get_combined_minimum_size()
	l.size = ms
	l.position = _info.position + (_info.size - ms) * 0.5
	if is_endless:  # 不要蓋住分數：跳在右邊
		l.position.x = _vp.x - ms.x - 24.0
	l.pivot_offset = ms * 0.5
	l.scale = Vector2(0.5, 0.5)
	_info.modulate.a = 0.0
	var tw := l.create_tween()
	tw.tween_property(l, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.8)
	tw.tween_property(l, "modulate:a", 0.0, 0.25)
	tw.tween_callback(func():
		_info.modulate.a = 1.0
		l.queue_free())


func _pop(text: String, col: Color) -> void:
	var l := Ui.label(text, 46, col)
	l.add_theme_color_override("font_outline_color", Color("#3a2414"))
	l.add_theme_constant_override("outline_size", 12)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.z_index = 50
	add_child(l)
	var ms := l.get_combined_minimum_size()
	l.size = ms
	l.position = Vector2((size.x - ms.x) * 0.5, size.y * 0.32 + _pops * 64.0)
	l.pivot_offset = ms * 0.5
	l.scale = Vector2(0.3, 0.3)
	_pops += 1
	var tw := l.create_tween()
	tw.tween_property(l, "scale", Vector2.ONE, 0.2).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.55)
	tw.tween_property(l, "position:y", l.position.y - 70.0, 0.45)
	tw.parallel().tween_property(l, "modulate:a", 0.0, 0.45)
	tw.tween_callback(func():
		_pops = maxi(0, _pops - 1)
		l.queue_free())


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		pause_external(true)
		_save_endless_snapshot()
		if what == NOTIFICATION_APPLICATION_PAUSED:
			LocalNotify.sync_os(SaveData.store, SaveData.today())
	elif what == NOTIFICATION_APPLICATION_RESUMED or what == NOTIFICATION_APPLICATION_FOCUS_IN:
		pause_external(false)
	elif what == NOTIFICATION_WM_GO_BACK_REQUEST:
		if BreakTimer.is_open():
			BreakTimer.dismiss()
		elif _intro != null:
			_intro.skip()
		elif _overlay != null:
			if _pause_at > 0:
				_close_settings()
			elif _confirm_open:
				_close_confirm()
			elif board.state == ABoard.State.PLAYING:
				_close_intro()
			else:
				_to_menu()
		else:
			_open_settings()


func pause_external(on: bool) -> void:
	if on:
		if board != null and board.state == ABoard.State.PLAYING and _end_ms == 0 and _bg_pause_at == 0:
			_bg_pause_at = Time.get_ticks_msec()
	else:
		if _bg_pause_at > 0 and _end_ms == 0:
			_start_ms += Time.get_ticks_msec() - _bg_pause_at
		_bg_pause_at = 0


func _on_retry_btn() -> void:
	if _overlay != null:
		return
	if board.state == ABoard.State.PLAYING and (board.moves > 0 or board.bumps > 0):
		if is_tower:
			_show_confirm(tr("結束這一戰？"), tr("森林探險不能免費重來，現在結束會扣 1 條生命。"), tr("結束（生命 -1）"), func() -> void:
				_close_confirm()
				_tower_lose(), Ui.DANGER)
			return
		if is_daily:
			_show_confirm(tr("確定要重來？"), tr("重新開始會用掉今天的 1 次機會（目前剩 %d 次）。") % _daily_left(), tr("確定重來"), func() -> void:
				_close_confirm()
				request_start(), Ui.DANGER)
			return
		if is_endless:
			_show_confirm(tr("確定要重來？"), tr("確定要不留目前分數，重新開始新的一局嗎？"), tr("確定重來"), func() -> void:
				_close_confirm()
				_clear_endless_snapshot()
				request_start(), Ui.DANGER)
			return
		if board.moves >= 3:
			_show_confirm(tr("重新開始？"), tr("確定要重新開始這一關嗎？"), tr("確定重來"), func() -> void:
				_close_confirm()
				request_start(), Ui.ACCENT)
			return
	if is_tower:
		return
	if is_endless:
		_clear_endless_snapshot()
	request_start()


func _on_back_btn() -> void:
	if _overlay != null:
		return
	if board.state == ABoard.State.PLAYING and (board.moves > 0 or board.bumps > 0):
		if is_tower:
			_show_confirm(tr("中途撤退？"), tr("中途撤退會扣 1 條生命，確定要撤退嗎？"), tr("撤退（生命 -1）"), func() -> void:
				_close_confirm()
				_tower_lose(), Ui.DANGER)
			return
		if is_daily:
			_show_confirm(tr("確定要離開？"), tr("現在離開這一次挑戰不會保留進度，確定要離開嗎？"), tr("離開"), func() -> void:
				_close_confirm()
				_to_menu(), Ui.DANGER)
			return
		if is_endless:
			_save_endless_snapshot()
			Session.menu_toast = tr("進度已自動保存")
			_to_menu()
			return
	_to_menu()


func _show_confirm(title: String, body: String, ok_text: String, ok_cb: Callable, ok_col: Color) -> void:
	_pause_at = Time.get_ticks_msec()
	_confirm_open = true
	load("res://scripts/ui/sign_board.gd").use("hang")
	_overlay = Ui.overlay(self, title, body, ok_col, [[ok_text, ok_cb, ok_col], [tr("繼續玩"), _close_confirm, Ui.PANEL]])


func _close_confirm() -> void:
	if _pause_at > 0 and _end_ms == 0:
		_start_ms += Time.get_ticks_msec() - _pause_at
	_pause_at = 0
	_confirm_open = false
	_close_overlay()


func _tower_rescue_buttons() -> Array:
	var btns := []
	if board.lose_reason == "buffer" and not board.slot_expanded and (SaveData.item_count("slot") > 0 or int(_free.get("slot", 0)) > 0 or _item_ad_ok()):
		var ns := SaveData.item_count("slot")
		if int(_free.get("slot", 0)) > 0:
			btns.append([tr("托盤 +1 格（免費）"), _on_slot_pressed, Ui.ACCENT])
		elif ns > 0:
			btns.append([tr("托盤 +1 格（剩 %d）") % ns, _on_slot_pressed, Ui.ACCENT])
		else:
			btns.append([AdRules.ad_label(tr("看廣告，托盤 +1 格")), _on_slot_pressed, Ui.PANEL])
	if board.can_undo() and (SaveData.item_count("undo") > 0 or int(_free.get("undo", 0)) > 0 or Release.IN_LEVEL_ADS):
		var nu := SaveData.item_count("undo")
		if int(_free.get("undo", 0)) > 0:
			btns.append([tr("⇦ 撤銷一步（免費）"), _on_undo_pressed, Ui.ACCENT if btns.is_empty() else Ui.PANEL])
		elif nu > 0:
			btns.append([tr("⇦ 撤銷一步（剩 %d）") % nu, _on_undo_pressed, Ui.ACCENT if btns.is_empty() else Ui.PANEL])
		else:
			btns.append([tr("⇦ 看廣告撤銷一步"), _on_undo_pressed, Ui.ACCENT if btns.is_empty() else Ui.PANEL])
	if not btns.is_empty():
		btns.append([tr("認輸（生命 -1）"), func() -> void:
			_close_overlay()
			_tower_lose(), Ui.DANGER])
	return btns


func _save_endless_snapshot() -> void:
	if not is_endless or eboard == null or eboard.state != ABoard.State.PLAYING:
		return
	if eboard.exits <= 0 and eboard.pulls <= 0:
		return
	SaveData.store.data["endless"]["run"] = eboard.to_dict()
	SaveData.save_data()


func _clear_endless_snapshot() -> void:
	if SaveData.store.data.has("endless") and SaveData.store.data["endless"] is Dictionary:
		if not (SaveData.store.data["endless"].get("run", {}) as Dictionary).is_empty():
			SaveData.store.data["endless"]["run"] = {}
			SaveData.save_data()
