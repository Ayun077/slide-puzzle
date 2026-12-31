extends "res://scripts/ui/goods_scene.gd"
## 每日挑戰、無限模式、通行證、季節祭典（非祭典期間）、音樂盒的滿版場景（介面統一第三階段，2026-12-29）。
## 原本是米色底加白框；場景裡只放東西和數字，說明在點開的牌子或右上角「？」。

const Dates = preload("res://scripts/core/dates.gd")
const Daily = preload("res://scripts/core/daily.gd")
const DailyBonus = preload("res://scripts/core/daily_bonus.gd")
const EndlessBoard = preload("res://scripts/proto_a/a_endless_board.gd")
const Pass = preload("res://scripts/core/season_pass.gd")
const Seasons = preload("res://scripts/core/seasons.gd")
const Records = preload("res://scripts/core/records.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const Session = preload("res://scripts/core/session.gd")

const Box = preload("res://scripts/ui/record_box.gd")

const LEAF := [Color("#4e8f4a"), Color("#6fae5a"), Color("#8fc874")]


# ================= 共用 =================

## 可以按的木牌或紙牌上的一排：圖示＋數字
func _chip(x: float, y: float, w: float, icon: String, s: String, col := INK, px := 40.0) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 4)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ic: Control = PageDeco._icon(icon, px)
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(ic)
	var l := Ui.label(s, 24, col)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(l)
	_put(h, x, y, w, 11)
	return h


func _big(text: String, x: float, y: float, w: float, h: float, cb: Callable, face := Ui.ACCENT) -> Button:
	var b := Ui.button(text, Vector2.ZERO, face)
	b.add_theme_font_size_override("font_size", 28)
	b.pressed.connect(cb)
	_put(b, x, y, w, h)
	Ui.fit_button(b, 16, true)
	return b


## 紅點：可以領、新的
func _red(b: Control, at: Vector2) -> void:
	var dot := Control.new()
	dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dot.position = at * U
	dot.size = Vector2(20, 20)
	dot.draw.connect(func() -> void:
		Ui._notched(dot, Rect2(0, 0, 20, 20), INK)
		Ui._notched(dot, Rect2(3, 3, 14, 14), Ui.DANGER))
	b.add_child(dot)


static func _rope(img: Image, x: int, y0: int, y1: int) -> void:
	for y in range(y0, y1):
		_px(img, x, y, Color("#7d5530") if y % 3 else Color("#c99a5c"))
		_px(img, x + 1, y, Color("#c99a5c") if y % 3 else Color("#7d5530"))


## 由下往上的長路：跟 _paths 一樣，但先算好每一列的左右邊再一次畫完（逐點疊圓要兩秒）
static func _long_road(img: Image, pts: Array, r0: float, r1: float, c: Color) -> Dictionary:
	var span := {}
	var total := pts.size() - 1
	for i in total:
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		var n := maxi(1, int(a.distance_to(b) / 1.5))
		for k in n + 1:
			var t := float(k) / n
			var p := a.cubic_interpolate(b, pts[maxi(0, i - 1)], pts[mini(total, i + 2)], t)
			var rr := lerpf(r0, r1, (i + t) / total)
			for y in range(ceili(p.y - rr), floori(p.y + rr) + 1):
				var hw := sqrt(maxf(0.0, rr * rr - (y - p.y) * (y - p.y)))
				var was: Vector2 = span.get(y, Vector2(9999, -9999))
				span[y] = Vector2(minf(was.x, p.x - hw), maxf(was.y, p.x + hw))
	for y: int in span:
		var x0 := roundi(span[y].x)
		var x1 := roundi(span[y].y)
		_r(img, x0 - 1, y, x1 - x0 + 3, 1, c.darkened(0.16))
		_r(img, x0, y, x1 - x0 + 1, 1, c)
	return span


# ================= 每日挑戰 =================
# 樹枝上掛著兩塊板子：上面是今天的題目，下面是這個月的月曆，蓋滿章就能拿繩子上的獎品

const DAY_BOARD := 78


## 開頁前就要排版的頁面先量好畫面大小（_start 裡面才會量）
func _measure() -> void:
	W = ceili(m.size.x / U)
	H = ceili((m.size.y - Ui.safe_insets(m).y) / U)
	_oy = ceili(Ui.safe_insets(m).x / U)


func _cal() -> Dictionary:
	var today := Dates.today_utc()
	var first := today.substr(0, 8) + "01"
	var lead := Dates.weekday(first)
	var n := 0
	var d := first
	while d.substr(0, 7) == today.substr(0, 7):
		n += 1
		d = Dates.add_days(d, 1)
	var rows := ceili((lead + n) / 7.0)
	var y := _top_y() + 6 + DAY_BOARD + 6
	var ch := clampi((_bottom() - y - 25 - 76) / rows, 12, 26)
	var end := y + 25 + rows * ch + 3
	return {"low": maxi(end + 4, _bottom() - 72), "first": first, "lead": lead, "days": n, "rows": rows, "y": y, "cw": (W - 24) / 7, "ch": ch, "end": end}


func show_daily(wait: bool) -> void:
	var st = SaveData.store
	var today := Dates.today_utc()
	_measure()
	var c := _cal()
	var top := _start("daily|%d" % int(c["rows"]), _tr("每日挑戰"), m.show_main, _paint_daily, m._daily_rules)
	var y := top + 6
	var lv: Dictionary = {} if wait else m._today_level()
	if lv.is_empty():
		_para(_tr("今天的關卡準備中…") if wait else _tr("今天的關卡產生失敗，請稍後再試"), 26, 74, y + 8, W - 88, 40)
	else:
		_today_board(y, lv, st.daily_record(today), st.daily_tries_left(today))
	_month(c, today)
	_prizes(int(c["low"]), DailyBonus.stamps(st, today))
	var z := _bottom()
	_sign(8, z - 24, 66, 17, _tr("我的紀錄"), "", m.show_leaderboard.bind(m.LB.DAILY)).set_meta("records", true)
	_person(W - 50, z - 8, -1.0)  # 站在第三、四份獎品中間，帽子才不會蓋到牌子


func _today_board(y: int, lv: Dictionary, rec: Dictionary, left: int) -> void:
	var rows: Array = lv["picture"]["rows"]
	var pic := PictureView.make(rows, floorf(196.0 / maxf(rows.size(), String(rows[0]).length())), rec.is_empty())
	pic.position = Vector2(41, y + 33) * U - pic.size * 0.5
	_view.add_child(pic)
	var x := 75
	var w := W - x - 12
	if rec.is_empty():
		var rule := Daily.rule_of(Dates.today_utc())
		_text(_tr(String(rule["name"])), 32, x, y + 5, w, "ink")
		_para(_tr(String(rule["desc"])), 20, x, y + 16, w, 14)
	else:
		var sc := int(rec["score"])
		_text(_tr("「%s」　%s 分").replace("　", " ") % [_tr(String(lv["picture"]["name"])), Scoring.comma(sc)], 28, x, y + 6, w, "ink")
		_text(Daily.describe(sc), 20, x, y + 18, w, "ink")
	var go := _big((_tr("開始挑戰") if rec.is_empty() else _tr("再玩一次")) if left > 0 else _tr("明天再來"), x, y + 32, w, 21, m._start_daily, Ui.ACCENT if left > 0 else Ui.PANEL)
	go.disabled = left <= 0
	go.set_meta("go", true)
	# 今天還能玩幾次：三顆愛心旁的小格子
	var pips: Control = PixelUi.pips(left, 3, Ui.ACCENT, 3)
	pips.position = Vector2(x + w / 2.0, y + 55) * U - Vector2(pips.custom_minimum_size.x / 2.0, 0)
	_view.add_child(pips)
	# 第一次完成送的東西
	var done := not rec.is_empty()
	var gifts := [["tower", "+%d" % DailyBonus.LUCK_EXP], ["trout", "+%d" % DailyBonus.LUCK_FISH]]
	if Unlocks.is_open(SaveData.store, "pass"):
		gifts.append(["star", "+%d" % Pass.XP_DAILY])
	_text(_tr("已領取") if done else _tr("完成送"), 22, 12, y + 64, 50, "ink")
	var gw := (W - 76) / gifts.size()
	for i in gifts.size():
		_chip(64 + i * gw, y + 62, gw, String(gifts[i][0]), String(gifts[i][1]), Ui.GOOD.darkened(0.25) if done else INK)


## 月曆：完成的日子蓋章（金銀銅看分數），今天框起來
func _month(c: Dictionary, today: String) -> void:
	var y := int(c["y"])
	var n := DailyBonus.stamps(SaveData.store, today)
	var streak: int = SaveData.store.current_streak(today)
	_text("%s / %s" % [today.substr(0, 4), today.substr(5, 2)], 24, 12, y + 4, 44, "light")
	var mid := _chip(W / 2 - 28, y + 2, 56, "stamp", "%d / 20" % mini(n, 20), Color("#fff8e8"), 36.0)
	mid.set_meta("stamps", n)
	_chip(W - 48, y + 2, 38, "fire", str(streak), Color("#fff8e8"), 36.0)
	var hb := _touch(W - 48, y, 40, 16)
	hb.set_meta("streak", streak)
	hb.pressed.connect(func() -> void:
		Ui.toast(m, _tr("連續 %d 天　再 %d 天領道具") % [streak, 7 - streak % 7]))
	var cw := int(c["cw"])
	var ch := int(c["ch"])
	var x0 := (W - cw * 7) / 2
	var week := ["日", "一", "二", "三", "四", "五", "六"]
	for k in 7:
		_text(_tr(week[k]), 18, x0 + k * cw, y + 17, cw, "ink")
	var marks := []
	var d := String(c["first"])
	for k in int(c["days"]):
		marks.append([d == today, SaveData.store.daily_record(d), d < today])
		d = Dates.add_days(d, 1)
	var grid := Control.new()
	grid.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(grid, x0, y + 25, cw * 7, int(c["rows"]) * ch)
	grid.draw.connect(func() -> void:
		for k in marks.size():
			var at := int(c["lead"]) + k
			var o := Vector2(at % 7 * cw, at / 7 * ch) * U
			var mid_at := o + Vector2(cw, ch) * U * 0.5
			var col := INK
			if marks[k][0]:
				grid.draw_rect(Rect2(o + Vector2(U, 0), Vector2(cw - 2, ch - 1) * U), Ui.ACCENT)
				grid.draw_rect(Rect2(o + Vector2(2 * U, U), Vector2(cw - 4, ch - 3) * U), Color("#fff2d2"))
			var rec: Dictionary = marks[k][1]
			if not rec.is_empty():
				var sc := int(rec.get("score", 0))
				var face := Color("#f5c84c") if sc >= 3900 else Color("#c9d3db") if sc >= 3800 else Color("#d99a5e") if sc >= 3500 else Color("#8fc874")
				var r := mini(ch / 2 - 1, 7)
				for yy in range(-r, r):
					for xx in range(-r, r):
						var q := Vector2(xx + 0.5, yy + 0.5).length()
						if q <= r:
							grid.draw_rect(Rect2((mid_at / U).floor() * U + Vector2(xx, yy) * U, Vector2(U, U)), face.darkened(0.35) if q > r - 1.2 else face)
			elif marks[k][2]:
				col = Color("#b9a684")
			grid.draw_string(Ui.font(), Vector2(o.x, mid_at.y + 8), str(k + 1), HORIZONTAL_ALIGNMENT_CENTER, cw * U, 22, col))


## 繩子上掛的四份獎品：蓋到第幾個章就能拿
func _prizes(y: int, n: int) -> void:
	var w := (W - 20) / 4
	for i in DailyBonus.STAMPS.size():
		var need := int(DailyBonus.STAMPS[i][0])
		var b := _touch(10 + i * w, y, w, 36)
		b.set_meta("prize", need)
		b.pressed.connect(m._stamp_prize.bind(need))
		var ic: Control = PageDeco._icon(String(m.STAMP_ICONS[need]), 76.0)
		ic.position = Vector2((w * U - 76) / 2.0, 6 * U)
		ic.size = Vector2(76, 76)
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		b.add_child(ic)
		_tag(b, _num("✓" if n >= need else str(need), 22), Vector2(w / 2 - 9, 25), 18, Color("#a9d98f") if n >= need else Color("#fff6e0"))


func _paint_daily(img: Image) -> void:
	var c := _cal()
	var top := _top_y()
	var z := _bottom()
	var hz := z - 62
	_sky(img, 0, hz, Color("#7fc4ec"), Color("#e6f5fa"))
	_cloud(img, W - 20, hz - 70)
	_hills(img, hz - 6, 8.0, 0.045, 0.6, hz + 4, Color("#9fc98a"))
	_ground(img, hz, Color("#86b862"), 31)
	for y in range(0, hz + 16):  # 左邊的樹幹
		var wob := roundi(sin(y * 0.07) * 1.5) + (maxi(0, y - hz) / 3)
		_r(img, 0, y, 8 + wob, 1, Color("#8b5a34"))
		_r(img, 0, y, 3, 1, Color("#a8703f"))
		_px(img, 8 + wob, y, INK)
		if y % 9 < 2:
			_r(img, 2 + y % 4, y, 4, 1, Color("#6e4529"))
	for x in W:  # 橫的樹枝
		var yy := top + 1 + roundi(sin(x * 0.05) * 1.6)
		var hh := 6 if x < W * 0.6 else 5
		_r(img, x, yy - 1, 1, hh + 2, INK)
		_r(img, x, yy, 1, hh, Color("#8b5a34"))
		_r(img, x, yy, 1, 2, Color("#b07a48"))
	var r := RandomNumberGenerator.new()
	r.seed = 6
	for i in 26:  # 樹葉
		var x := r.randi_range(0, 34) if i % 2 else r.randi_range(W - 38, W)
		var lp := Vector2(x, r.randi_range(0, top + 1))
		var rr := r.randf_range(5.0, 9.0)
		_disc(img, lp.x, lp.y + 1, rr, Look.c(Color("#2f6a3a")))
		_disc(img, lp.x, lp.y, rr - 1.0, Look.c(LEAF[i % 3]))
		_disc(img, lp.x - 1.5, lp.y - 2.0, rr * 0.4, Look.c(LEAF[mini(i % 3 + 1, 2)]).lightened(0.12))
	var y := top + 6
	for x: int in [30, W - 32]:
		_rope(img, x, top + 4, y + 1)
		_rope(img, x, y + DAY_BOARD, int(c["y"]) + 1)
	# 今天的題目：一塊木板，左邊釘著畫紙
	_slab(img, 7, y, W - 14, DAY_BOARD, false)
	_box(img, 14, y + 6, 55, 54, Color("#fffaf0"))
	_r(img, 15, y + 58, 53, 1, Color("#dccfb2"))
	_box(img, 39, y + 4, 4, 4, Color("#e5484d"))
	_r(img, 12, y + 61, W - 24, 1, Color("#bd8450"))
	# 月曆
	var cy := int(c["y"])
	var ch := int(c["end"]) - cy
	_r(img, 9, cy + 2, W - 16, ch, Color("#6a8f55") if cy + ch > hz else Color("#9ab8c4"))
	_box(img, 7, cy, W - 14, ch, Color("#fffaf0"))
	_r(img, 8, cy + 1, W - 16, 15, Color("#d9534f"))
	_r(img, 8, cy + 1, W - 16, 1, Color("#f08a80"))
	_r(img, 8, cy + 15, W - 16, 1, Color("#a83a38"))
	for k in range(1, int(c["rows"])):
		for x in range(12, W - 12, 2):
			_px(img, x, cy + 24 + k * int(c["ch"]), Color("#e2d6ba"))
	# 掛獎品的繩子
	var py := int(c["low"])
	for x: int in [4, W - 8]:
		_box(img, x, py - 2, 5, 44, Color("#a8703f"))
		_r(img, x + 1, py - 1, 1, 42, Color("#c98d55"))
	for x in range(8, W - 7):
		var t := (x - 8.0) / (W - 16.0)
		var dip := int(sin(t * PI) * 4.0)
		_r(img, x, py + dip, 1, 2, Color("#7d5530") if x % 3 else Color("#c99a5c"))
	Wood.stump(img, W - 50, z - 16, 26, 12, Look.c(Color("#5f9446")))


# ================= 無限模式 =================
# 冒險頁那座積木塔的近看：本週打得越好，塔疊得越高，人站在塔頂

const TWIST_ICON := {"rainbow": "blocks", "wind": "leaf", "bomb": "fire", "fever": "fire"}
const TB := 13  # 一塊積木幾格


func _tower_n(best: int) -> int:
	return clampi(3 + int(sqrt(float(best)) / 7.0), 3, (_tower_foot() - _top_y() - 58) / TB)


func _tower_foot() -> int:
	return _bottom() - 56


func show_endless() -> void:
	var a = m.adventure
	var e: Dictionary = SaveData.store.data["endless"]
	var wk: String = a.endless_week()
	var best: int = a._endless_week_best()
	var ever := int(e.get("best", 0))
	var tw: Dictionary = EndlessBoard.twist_of(wk)
	_measure()
	var n := _tower_n(best)
	var top := _start("endless|%s|%d" % [tw["id"], n], _tr("無限模式"), m.show_challenges, _paint_tower.bind(String(tw["id"]), n), a._endless_rules)
	var ty := _tower_foot() - n * TB
	_person(47, ty + 1)
	# 右邊一根木樁：這週的玩法、這週和歷來最高分
	var x := 90
	var w := W - x - 7
	_text(_tr(String(tw["name"])), 30, x + 3, top + 17, w - 6, "ink")
	_para(_tr(String(tw["desc"])), 20, x + 4, top + 28, w - 8, 27)
	_chip(x, top + 67, w, "star", Scoring.comma(best), INK, 44.0).set_meta("week", best)
	_chip(x, top + 89, w, "trophy", Scoring.comma(ever), INK, 44.0).set_meta("ever", ever)
	var tip := _touch(x, top + 63, w, 42)
	tip.set_meta("scores", true)
	tip.pressed.connect(func() -> void:
		Ui.toast(m, _tr("本週最佳 %s 分") % Scoring.comma(best) + "\n" + _tr("歷史最佳 %s 分・玩了 %d 局") % [Scoring.comma(ever), int(e.get("games", 0))], 2.6))
	var run: Dictionary = e.get("run", {}) if e.get("run") is Dictionary else {}
	var z := _bottom()
	var go := func(data: Dictionary) -> void:
		Session.endless = data
		m.get_tree().change_scene_to_file("res://scenes/game_a.tscn")
	if not run.is_empty() and String(run.get("week", "")) == wk and not (run.get("blocks", []) as Array).is_empty():
		var wave := 1 + floori(int(run.get("rows", 0)) / float(EndlessBoard.WAVE_ROWS))
		_big(_tr("繼續上一局（%s 分・第 %d 波）") % [Scoring.comma(int(run.get("score", 0))), wave], 10, z - 52, W - 20, 23, go.bind({"week": wk, "resume": true})).set_meta("go", "resume")
		_big(_tr("開新的一局"), 34, z - 26, W - 68, 19, func() -> void:
			SaveData.store.data["endless"]["run"] = {}
			SaveData.save_data()
			go.call({"week": wk}), Ui.PANEL).set_meta("go", "new")
	else:
		_big(_tr("開始！"), 24, z - 42, W - 48, 27, go.bind({"week": wk})).set_meta("go", "new")


## n 排積木，從地上往上疊（結束畫面 endless_end.gd 也用這個畫）
static func _stack(img: Image, x0: int, foot: int, n: int) -> void:
	var r := RandomNumberGenerator.new()
	r.seed = 8
	for row in n:
		var shift := [0, 1, -1, 0][row % 4] as int
		for k in 4:
			var bx := x0 + k * TB + shift
			var by := foot - (row + 1) * TB
			var col := Color(BLOCKS[r.randi_range(0, 4)])
			_block(img, bx, by, TB + 1, col)
			var d := r.randi_range(0, 3)
			for q: Array in [[0, -3], [-1, -2], [0, -2], [1, -2], [-2, -1], [0, -1], [2, -1], [0, 0], [0, 1], [0, 2]]:
				var p := Vector2i(int(q[0]), int(q[1]))
				for t in d:
					p = Vector2i(-p.y, p.x)
				_px(img, bx + 6 + p.x, by + 6 + p.y, Color("#fffaf0"))


func _paint_tower(img: Image, twist: String, n: int) -> void:
	var top := _top_y()
	var foot := _tower_foot()
	var hz := foot - 16
	var warm := twist == "fever"
	_sky(img, 0, hz, Color("#5a5f9c") if warm else Color("#7fc4ec"), Color("#f6b48a") if warm else Color("#e6f5fa"))
	if twist == "rainbow":
		var cols := ["#e5686b", "#f39a4c", "#f5d76a", "#7cc47a", "#6fa8e0", "#a58ae0"]
		for k in 6:
			var rr := 92.0 - k * 4.0
			for s in 900:
				var an := PI + PI * s / 900.0
				_r(img, int(W * 0.45 + cos(an) * rr), int(hz - 6 + sin(an) * rr * 1.25), 2, 4, Color(String(cols[k])).lerp(Color("#cfeaf6"), 0.35))
	_cloud(img, 18, top + 26, Color("#ffd9c0") if warm else Color("#ffffff"))
	_cloud(img, 78, top + 92, Color("#ffd9c0") if warm else Color("#ffffff"))
	_hills(img, hz - 8, 9.0, 0.04, 0.6, hz + 4, Color("#a07a6a") if warm else Color("#9fc98a"))
	_ground(img, hz, Color("#7f9a5a") if warm else Color("#86b862"), 13)
	for t: Array in [[8, 8], [W - 10, 4], [W - 26, 10]]:
		_pine(img, int(t[0]), hz + int(t[1]), Look.snowy())
	if twist == "wind":
		for g: Array in [[4, 60, 40], [58, 82, 30], [10, 118, 26], [70, 134, 44], [6, 168, 34]]:
			var y := top + int(g[1])
			_r(img, int(g[0]), y, int(g[2]), 2, Color("#ffffff"))
			for q: Array in [[0, -2], [2, -4], [0, -6], [-3, -5]]:
				_r(img, int(g[0]) + int(g[2]) + int(q[0]), y + int(q[1]), 2, 2, Color("#ffffff"))
	# 積木塔
	var x0 := 47 - TB * 2
	_r(img, x0 - 5, foot - 1, TB * 4 + 12, 4, Look.c(Color("#6c9a4c") if not warm else Color("#64803f")))
	_stack(img, x0, foot, n)
	if twist == "bomb":  # 塔邊掛一串爆竹
		var yy := foot - n * TB + 4
		var k := 0
		while yy < foot - 6:
			_r(img, x0 - 4, yy, 1, 7, Color("#7d5530"))
			_box(img, x0 - 9 + (k % 2) * 5, yy, 5, 7, Color("#e5484d"))
			_r(img, x0 - 8 + (k % 2) * 5, yy + 2, 3, 1, Color("#f5c84c"))
			yy += 6
			k += 1
	if warm:
		for fx: int in [x0 - 11, x0 + TB * 4 + 10]:
			_glow(img, fx, foot - 6, 14, Color("#ffd98a"))
			PS.put(img, "fire", fx, foot + 2, false, INK)
	# 木樁和兩塊牌子
	var x := 90
	var w := W - x - 7
	_box(img, x + w / 2 - 3, top + 8, 7, hz + 12 - top - 8, Color("#a8703f"))
	_r(img, x + w / 2 - 2, top + 9, 1, hz + 10 - top - 8, Color("#c98d55"))
	_slab(img, x, top + 13, w, 45, false)
	_slab(img, x, top + 63, w, 19, false)
	_slab(img, x, top + 85, w, 19, false)


# ================= 通行證 =================
# 一條往上走的登山步道：每一級一顆踏腳石，獎品擺在路邊的木箱上，人站在現在的等級

const STEP := 40
const TRAIL_LOW := 54
const LAND := {
	"spring": {"ground": "#9cc96c", "path": "#ead9b0", "tree": "sakura", "sky": ["#8fd0ef", "#fdeaf1"], "hill": "#b9d69a"},
	"summer": {"ground": "#7fb85a", "path": "#e6d1a0", "tree": "green", "sky": ["#5fb4ea", "#e4f5f8"], "hill": "#8fca86"},
	"autumn": {"ground": "#c9a85a", "path": "#ecd9ae", "tree": "maple", "sky": ["#8fc4e0", "#fbe9c8"], "hill": "#d9a35c"},
	"winter": {"ground": "#e9f1f6", "path": "#cdbfa6", "tree": "snow", "sky": ["#8fb6dc", "#eef5fa"], "hill": "#c9d8e6"},
}

static var _trail_tex := {}


func _trail_h() -> int:
	return _trail_top() + Pass.TIERS * STEP + TRAIL_LOW


## 步道從標題後面就開始，捲到最上面時山頂剛好露在木牌下面
func _trail_top() -> int:
	return _top_y() + 27 + 62


func _step_at(k: int) -> Vector2:
	var two := Release.IAP
	return Vector2(W / 2.0 + (-1.0 if k % 2 == 0 else 1.0) * (6.0 if two else 20.0), _trail_h() - TRAIL_LOW - k * STEP - STEP / 2.0)


## 獎品放在哪：有付費線時免費在左、付費在右；只有免費線時放在彎路的另一邊
func _prize_at(track: String, k: int) -> Vector2:
	var y := _step_at(k).y
	if Release.IAP:
		return Vector2(36 if track == "free" else W - 36, y)
	return Vector2(W - 44 if k % 2 == 0 else 44, y)


func show_pass() -> void:
	var f = m.forest
	var st = SaveData.store
	var d: String = f.today()
	var p := Pass.ensure(st, d)
	SaveData.save_data()
	var lvl := Pass.level(st)
	var season: String = Seasons.season_of(d)
	var top := _start("pass|" + season, _tr("季節通行證"), m.show_main, _paint_pass_sky.bind(season), f._pass_rules)
	var buy: bool = not bool(p["premium"]) and Release.IAP
	var low := _bottom() - (28 if buy else 0)
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	sc.set_meta("trail", true)
	_put(sc, 0, 0, W, low)
	_view.move_child(sc, 1)  # 標題和木牌疊在步道上面
	var leaf := TextureRect.new()  # 標題後面的樹冠：獎品捲上去時不會從牌子的縫裡露出來
	leaf.texture = _canopy(season, top + 16)
	leaf.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	leaf.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	leaf.mouse_filter = Control.MOUSE_FILTER_STOP
	_put(leaf, 0, 0, W, top + 16)
	_view.move_child(leaf, 2)
	var page_view := _view
	var road := Control.new()
	road.custom_minimum_size = Vector2(W, _trail_h()) * U
	road.mouse_filter = Control.MOUSE_FILTER_PASS
	sc.add_child(road)
	var tr := TextureRect.new()
	tr.texture = _trail(season)
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.size = road.custom_minimum_size
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	road.add_child(tr)
	_view = road  # 下面的東西都放在會捲的步道上
	var first := -1
	for k in Pass.TIERS:
		var at := _step_at(k)
		var here := k < lvl
		var stone := Control.new()
		stone.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_put(stone, at.x - 9, at.y - 7, 18, 15)
		stone.draw.connect(func() -> void:
			for yy in 15:
				var hw := int(sqrt(1.0 - pow((yy - 7.0) / 7.6, 2.0)) * 9.0)
				stone.draw_rect(Rect2((9 - hw) * U, yy * U, hw * 2 * U, U), INK)
				if yy > 0 and yy < 14 and hw > 1:
					var col := Color("#7cc26a") if here else Color("#d9d2c4")
					stone.draw_rect(Rect2((10 - hw) * U, yy * U, (hw * 2 - 2) * U, U), col.lightened(0.25) if yy < 4 else col.darkened(0.15) if yy > 10 else col)
			stone.draw_string(Ui.font(), Vector2(0, 9.6 * U), str(k + 1), HORIZONTAL_ALIGNMENT_CENTER, 18 * U, 26, INK))
		for track: String in f._pass_tracks():
			_loot(track, k, p, d)
			if first < 0 and Pass.can_claim(st, d, track, k):
				first = k
	var me := _step_at(maxi(0, lvl - 1))
	var side := 1.0 if lvl % 2 == 1 else -1.0  # 站在踏腳石靠路中間的那邊，不擋號碼也不擋箱子
	_person(me.x + side * 15, me.y + 5 if lvl > 0 else me.y + 30, side)
	_view = page_view
	_pass_plank(top, lvl, int(p["xp"]), d)
	if buy:
		_big(_tr("開通付費線　%s") % Iap.price_label("pass"), 8, low + 3, W - 16, 21, f._buy_pass).set_meta("buy", true)
	# 打開時看得到第一個能領的獎品，沒有就看現在的等級
	var see := first if first >= 0 else maxi(0, lvl - 1)
	var to := int((_step_at(see).y + STEP * 0.8) * U - sc.size.y)
	if first >= 0:
		to = int(_step_at(see).y * U - sc.size.y * 0.6)
	sc.sort_children.connect(func() -> void: sc.set_deferred("scroll_vertical", maxi(0, to)), CONNECT_ONE_SHOT)  # road 的大小一開始就定了，不會有 resized


## 上面的木牌：等級、經驗條、還剩幾天
func _pass_plank(top: int, lvl: int, xp: int, d: String) -> void:
	var full := lvl >= Pass.TIERS
	var into := Pass.XP_PER_TIER if full else xp % Pass.XP_PER_TIER
	var board := Control.new()
	board.mouse_filter = Control.MOUSE_FILTER_IGNORE
	board.set_meta("level", lvl)
	_put(board, 0, top + 2, W, 25)
	var wood := Image.create(W, 26, false, Image.FORMAT_RGBA8)
	_slab(wood, 5, 1, W - 10, 24, false)
	var tex := ImageTexture.create_from_image(wood)
	board.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	board.draw.connect(func() -> void:
		board.draw_texture_rect(tex, Rect2(0, -U, W * U, 26 * U), false)
		var bx := 40
		var bw := W - bx - 52
		board.draw_rect(Rect2((bx - 1) * U, 7 * U, (bw + 2) * U, 10 * U), INK)
		board.draw_rect(Rect2(bx * U, 8 * U, bw * U, 8 * U), Color("#8a5c38"))
		var fill := roundi(bw * into / float(Pass.XP_PER_TIER))
		board.draw_rect(Rect2(bx * U, 8 * U, fill * U, 8 * U), Color("#7cc26a"))
		board.draw_rect(Rect2(bx * U, 8 * U, fill * U, 2 * U), Color("#b4e89c")))
	_chip(8, top + 8, 30, "star", str(lvl), INK, 40.0)
	_text(_tr("還剩 %d 天") % Pass.days_left(d), 20, W - 50, top + 11, 43, "ink")
	var tip := _touch(6, top + 2, W - 12, 24)
	tip.set_meta("plank", true)
	tip.pressed.connect(func() -> void:
		Ui.toast(m, _tr("已滿級！") if full else _tr("再 %d 經驗升到 %d 級") % [Pass.XP_PER_TIER - into, lvl + 1]))


## 一份獎品：能領的牌子是橘色加紅點，領過的打勾
func _loot(track: String, k: int, p: Dictionary, d: String) -> void:
	var f = m.forest
	var r := Pass.reward(track, k, d)
	var got: bool = k in p[track] or float(k) in p[track]
	var can := Pass.can_claim(SaveData.store, d, track, k)
	var at := _prize_at(track, k)
	var b := _touch(at.x - 32, at.y - 19, 64, 38)
	b.mouse_filter = Control.MOUSE_FILTER_PASS
	b.set_meta("loot", "%s%d" % [track, k])
	b.set_meta("can", can)
	var names := []
	var word := ""
	var pics := HBoxContainer.new()
	pics.alignment = BoxContainer.ALIGNMENT_CENTER
	pics.add_theme_constant_override("separation", 0)
	pics.mouse_filter = Control.MOUSE_FILTER_IGNORE
	for key: String in r:
		var ic: Control
		match key:
			"frame":
				ic = PageDeco._icon("album", 72.0)
				word = _tr(String(Products.find(String(r[key])).get("name", "")))
			"furniture":
				ic = _item("furniture", String(r[key]), 88.0)
				word = _tr(String(CabinItems.find(String(r[key])).get("name", "")))
			"gold":
				ic = PageDeco._icon("coin", 64.0)
				word = Scoring.comma(int(r[key]))
			_:
				ic = PageDeco._icon({"hint": "bulb", "undo": "undo", "slot": "slot"}[key], 72.0 if r.size() < 3 else 56.0)
				word = "×%d" % int(r[key])
		names.append(word)
		ic.size_flags_vertical = Control.SIZE_SHRINK_END
		ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pics.add_child(ic)
	pics.position = Vector2.ZERO
	pics.size = Vector2(64, 23) * U
	pics.modulate = Color(1, 1, 1, 0.35) if got else Color.WHITE
	b.add_child(pics)
	var lock: bool = track == "paid" and not bool(p["premium"])
	var same := names.all(func(s: String) -> bool: return s == names[0])
	_tag(b, _num("✓" if got else String(names[0]) if same else " ".join(names), 22), Vector2(12, 25), 40,
		Color("#a9d98f") if got else Color("#f5a04c") if can else Color("#dccdf0") if track == "paid" else Color("#fff6e0"))
	if can:
		_red(b, Vector2(49, 22))
		b.pressed.connect(f._claim_pass.bind(track, k))
	else:
		if lock:
			var lk: Control = PageDeco._icon("lock", 40.0)
			lk.position = Vector2(48, 14) * U
			lk.size = Vector2(40, 40)
			lk.mouse_filter = Control.MOUSE_FILTER_IGNORE
			b.add_child(lk)
		b.pressed.connect(func() -> void:
			if not got:
				Ui.toast(m, f._reward_label(r)))


func _paint_pass_sky(img: Image, season: String) -> void:
	_r(img, 0, 0, W, H, Color("#8a5a34") if Release.IAP else Color(String(LAND[season]["ground"])))


func _canopy(season: String, h: int) -> ImageTexture:
	var cols: Array = {"spring": ["#d97fa4", "#f3a9c4", "#fcd3e1"], "summer": ["#3f7f43", "#5b9e4e", "#86bf68"],
		"autumn": ["#b8602a", "#e08a3c", "#f3b45a"], "winter": ["#2f5f3a", "#3f7a4a", "#f4f9fc"]}[season]
	var img := Image.create(W, h, false, Image.FORMAT_RGBA8)
	_r(img, 0, 0, W, h - 8, Color(String(cols[0])))
	for i in range(-1, W / 12 + 2):  # 下緣一球一球的
		var y := h - 9 - (i % 2) * 2
		_disc(img, i * 12, y, 8.0, INK)
	for i in range(-1, W / 12 + 2):
		_disc(img, i * 12, h - 9 - (i % 2) * 2, 7.0, Color(String(cols[0])))
	var r := RandomNumberGenerator.new()
	r.seed = 5
	for i in W * h / 130:
		var c := Vector2(r.randi_range(0, W), r.randi_range(0, h - 12))
		_disc(img, c.x, c.y, r.randf_range(3.5, 6.0), Color(String(cols[1])))
		_disc(img, c.x - 1, c.y - 2, 2.4, Color(String(cols[2])))
	return ImageTexture.create_from_image(img)


func _trail(season: String) -> ImageTexture:
	var key := "%s|%d|%d|%s" % [season, W, _trail_top(), Release.IAP]
	if not _trail_tex.has(key):
		_trail_tex.clear()
		var img := Image.create(W, _trail_h(), false, Image.FORMAT_RGBA8)
		_paint_trail(img, season)
		_trail_tex[key] = ImageTexture.create_from_image(img)
	return _trail_tex[key]


## 一座山：越往上顏色越接近山頂，每三級一道崖，路過崖的地方是木階梯，中間有一條小溪
func _paint_trail(img: Image, season: String) -> void:
	var p: Dictionary = LAND[season]
	var tall := img.get_height()
	var hz := _trail_top() - 34
	var low := Color(String(p["ground"]))
	var high := Color("#f3f7fa") if season == "winter" else low.lerp(Color("#cfd2b4"), 0.55)
	_sky(img, 0, hz + 6, Color(String(p["sky"][0])), Color(String(p["sky"][1])))
	_cloud(img, 30, hz - 26)
	_cloud(img, W - 26, hz - 14)
	_hills(img, hz - 4, 9.0, 0.045, 1.0, hz + 10, Color(String(p["hill"])))
	var pts := [Vector2(W * 0.5, tall + 6)]
	for k in Pass.TIERS:
		pts.append(_step_at(k))
	pts.append(Vector2(W * 0.5, hz + 10))
	# 地面：五層，由上往下
	var edges := []
	for k: int in [12, 9, 6, 3]:
		edges.append(int(_step_at(k).y) + 21)
	var y0 := hz
	for b in 5:
		var y1: int = edges[b] + 6 if b < 4 else tall
		var face := high.lerp(low, b / 4.0)
		if season == "winter":
			face = Color("#f1f6fa").lerp(Color("#d5e3ec"), b / 4.0)
		for x in W:
			var top := y0 + (roundi(sin(x * 0.05 + 1.2) * 3.0 - 4.0 * exp(-pow((x - W * 0.5) / 40.0, 2.0))) if b == 0 else _ledge(x, b - 1))
			_r(img, x, top, 1, y1 + 16 - top, face)  # 多畫一點，下一層的崖腳高低不平
			if b > 0:  # 崖腳的陰影
				_r(img, x, top, 1, 2, face.darkened(0.14))
		var r := RandomNumberGenerator.new()
		r.seed = 40 + b
		for i in (y1 - y0) * W / 260:  # 草叢或雪堆
			var gx := r.randi_range(2, W - 5)
			var gy := r.randi_range(y0 + 12, maxi(y0 + 13, y1 - 4))
			var gc := face.darkened(0.12) if i % 3 else face.lightened(0.35)
			_px(img, gx, gy, gc)
			_px(img, gx + 1, gy - 1, gc)
			_px(img, gx + 2, gy, gc)
		y0 = y1 + 8
	var rock := Color("#8fa0ae") if season == "winter" else Color("#a98a68")
	for b in 4:
		var top_col := high.lerp(low, b / 4.0) if season != "winter" else Color("#ffffff")
		for x in W:
			var y: int = edges[b] + _ledge(x, b)
			_r(img, x, y - 2, 1, 2, top_col.lightened(0.18))
			_r(img, x, y, 1, 1, top_col.darkened(0.3))
			_r(img, x, y + 1, 1, 10, rock if (x * 5 + b * 3) % 17 > 2 else rock.darkened(0.16))
			_r(img, x, y + 4 + (x / 11 + b) % 3 * 2, 1, 1, rock.darkened(0.12))
			_r(img, x, y + 1, 1, 2, rock.lightened(0.14))
			_r(img, x, y + 11, 1, 1, rock.darkened(0.45))
	# 小溪橫過第 7、8 級之間
	var sy := int(_step_at(7).y) + 21
	for x in W:
		var y := sy + roundi(sin(x * 0.06) * 2.0)
		_r(img, x, y - 1, 1, 12, low.darkened(0.25))
		_r(img, x, y, 1, 10, Color("#6fb7de") if season != "winter" else Color("#a9d3ea"))
		if (x + 4) % 19 < 7:
			_r(img, x, y + 3 + x / 19 % 2 * 3, 1, 1, Color("#e8f6fc"))
	var span := _long_road(img, pts, 13.0, 10.0, Color(String(p["path"])))
	for b in 4:
		_plank_steps(img, span, edges[b] - 1, 13, Color("#c08a56"))
	_plank_steps(img, span, sy - 3, 16, Color("#a8703f"))
	# 山頂的旗子
	_box(img, W / 2 - 1, hz - 18, 4, 30, Color("#a8703f"))
	for y in 13:
		_r(img, W / 2 + 3, hz - 17 + y, 22 - absi(y - 6), 1, INK if y in [0, 12] else Color("#e5484d") if y < 9 else Color("#b8363b"))
	# 樹、石頭、灌木：只放在路和獎品都碰不到的地方，由遠到近畫
	var q := RandomNumberGenerator.new()
	q.seed = 14
	for k in range(Pass.TIERS - 1, -1, -1):
		var at := _step_at(k)
		if Release.IAP:
			for x: int in [6, W - 6]:
				_tree(img, String(p["tree"]), x, int(at.y) - 2)
			continue
		var road_right := at.x > W * 0.5
		var x0 := W - 15 if road_right else 15  # 踏腳石外側的空地
		if k != 0:
			match k % 3:
				0:
					_tree(img, String(p["tree"]), x0, int(at.y) + 9)
				1:
					_tree(img, String(p["tree"]), x0 + (3 if road_right else -3), int(at.y) + 2)
					_rock(img, x0 - (6 if road_right else -6), int(at.y) + 11, rock, season == "winter")
				2:
					_rock(img, x0, int(at.y) + 4, rock, season == "winter")
					_bush(img, x0 + (4 if road_right else -4), int(at.y) + 11, low, season == "winter")
	# 放獎品的木箱
	for k in range(Pass.TIERS - 1, -1, -1):
		for track: String in (["free", "paid"] if Release.IAP else ["free"]):
			var at := _prize_at(track, k)
			_crate(img, int(at.x), int(at.y) + 4, track == "paid")


static func _ledge(x: int, b: int) -> int:
	return roundi(sin(x * 0.045 + b * 1.9) * 3.0 + sin(x * 0.13 + b) * 1.2)


## 路上的木階梯／木橋：一片一片橫的木板
static func _plank_steps(img: Image, span: Dictionary, y0: int, h: int, c: Color) -> void:
	for y in range(y0, y0 + h):
		var w: Vector2 = span.get(y, Vector2.ZERO)
		var x0 := roundi(w.x) - 1
		var n := roundi(w.y) - x0 + 2
		var k := (y - y0) % 4
		_r(img, x0, y, n, 1, INK if y in [y0, y0 + h - 1] else c.lightened(0.22) if k == 1 else c.darkened(0.3) if k == 0 else c)
		_px(img, x0, y, INK)
		_px(img, x0 + n - 1, y, INK)


static func _rock(img: Image, cx: int, foot: int, c: Color, snowy: bool) -> void:
	for y in 7:
		var hw: int = [2, 4, 5, 6, 6, 7, 6][y]
		_r(img, cx - hw - 1, foot - 7 + y, hw * 2 + 2, 1, INK)
		_r(img, cx - hw, foot - 7 + y, hw * 2, 1, (Color("#ffffff") if snowy else c.lightened(0.25)) if y < 3 else c.darkened(0.14) if y > 4 else c)
	_r(img, cx - 2, foot - 8, 4, 1, INK)
	_r(img, cx - 6, foot, 12, 1, INK)


static func _bush(img: Image, cx: int, foot: int, c: Color, snowy: bool) -> void:
	var g := Color("#5f8f6a") if snowy else c.darkened(0.28)
	for q: Array in [[-4, 3.6], [4, 3.6], [0, 4.6]]:
		_disc(img, cx + int(q[0]), foot - 4, float(q[1]) + 1.0, INK)
	for q: Array in [[-4, 3.6], [4, 3.6], [0, 4.6]]:
		_disc(img, cx + int(q[0]), foot - 4, float(q[1]), g)
		_disc(img, cx + int(q[0]) - 1, foot - 6, float(q[1]) * 0.5, Color("#ffffff") if snowy else g.lightened(0.25))


static func _crate(img: Image, cx: int, y: int, fancy: bool) -> void:
	var face := Color("#b87c48")
	_r(img, cx - 20, y + 15, 44, 2, Color(0.2, 0.15, 0.08, 1).lerp(Color("#7d8a58"), 0.6))
	_box(img, cx - 22, y, 44, 16, face)
	for yy: int in [y + 5, y + 10]:
		_r(img, cx - 21, yy, 42, 1, Color("#8b5a34"))
	_box(img, cx - 24, y - 2, 48, 5, Color("#e0ad74"))
	_r(img, cx - 23, y - 1, 46, 1, Color("#f2cb95"))
	if fancy:  # 付費線：箱子上鋪一塊紫色的布
		for x in 40:
			var drop := 7 + (2 if x % 8 in [3, 4] else 1 if x % 8 in [2, 5] else 0)
			_r(img, cx - 20 + x, y - 2, 1, drop, Color("#8f6ad6") if x % 8 < 4 else Color("#a585e6"))
			_px(img, cx - 20 + x, y - 2 + drop, INK)
		_r(img, cx - 21, y - 3, 42, 1, INK)


# ================= 季節祭典（祭典還沒到） =================
# 下一個祭典的攤位已經搭好，空地上掛著一年十二盞燈籠，亮的那盞就是下一個

func show_festival_wait() -> void:
	var nx := Festivals.next_after(m.adventure.today())
	var at := Festivals.FESTIVALS.find_custom(func(f: Dictionary) -> bool: return f["id"] == nx["id"])
	var top := _start("festwait|" + String(nx["id"]), _tr("季節祭典"), m.show_main, _paint_wait.bind(nx, at), _help("festival"))
	var cx := W / 2
	for i in 2:
		var it: Dictionary = nx["items"][i]
		var id := String(it["id"])
		var x := cx - 62 + i * 64
		var pic := _item("furniture", id, 124.0)
		var need := pic.custom_minimum_size
		pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pic.position = (Vector2(x + 30, top + 48) * U - need * Vector2(0.5, 1.0)).floor()
		pic.size = need
		_view.add_child(pic)
		var b := _touch(x, top + 14, 60, 52)
		b.set_meta("preview", id)
		b.pressed.connect(_about_fest.bind(at))
		_tag(b, _cost(int(it["cost"])), Vector2(13, 38), 34)
	_text(_tr(String(nx["name"])), 34, cx - 58, top + 76, 116, "ink").set_meta("next", nx["id"])
	_text(_tr("還有 %d 天・%s 開始") % [int(nx["days"]), String(nx["start_date"]).substr(5).replace("-", "/")], 22, cx - 58, top + 88, 116, "ink")
	for k in 12:
		var c := _lamp_at(k)
		var b := _touch(c.x - 18, c.y - 20, 36, 42)
		b.set_meta("lamp", k)
		b.pressed.connect(_about_fest.bind(k))
		_text(String(Festivals.FESTIVALS[k]["start"]).substr(0, 2).trim_prefix("0"), 32, c.x - 12, c.y - 5, 24, "ink")


func _cost(n: int) -> Control:
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 4)
	h.add_child(PageDeco._icon("stamp", 32.0))
	h.add_child(Ui.label(str(n), 22, INK))
	return h


func _lamp_at(k: int) -> Vector2i:
	var y0 := _top_y() + 128
	var gap := (_bottom() - 28 - y0) / 2
	return Vector2i(27 + k % 4 * (W - 54) / 3, y0 + k / 4 * mini(gap, 78) + [0, 3, 3, 0][k % 4])


func _about_fest(k: int) -> void:
	var f: Dictionary = Festivals.FESTIVALS[k]
	m._close_dialog()
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.add_theme_constant_override("separation", 24)
	for it: Dictionary in f["items"]:
		var v := VBoxContainer.new()
		v.alignment = BoxContainer.ALIGNMENT_END
		var cc := CenterContainer.new()
		cc.add_child(_item("furniture", String(it["id"]), 140.0))
		v.add_child(cc)
		var l := Ui.label(_tr(String(CabinItems.find(String(it["id"]))["name"])), 22, Ui.TEXT)
		l.custom_minimum_size = Vector2(200, 0)
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(l)
		h.add_child(v)
	Board.use("note")
	m._dialog = Ui.overlay(m, _tr(String(f["name"])), "%s ～ %s" % [String(f["start"]).replace("-", "/"), String(f["end"]).replace("-", "/")],
		Ui.TEXT, [[_tr("知道了"), m._close_dialog, Ui.ACCENT]], h)
	_tap_out()


func _paint_wait(img: Image, nx: Dictionary, at: int) -> void:
	var top := _top_y()
	var hz := top + 58
	_paint_fest_base(img, nx, hz)
	var p: Dictionary = FEST[nx["id"]]
	for t: Array in [[9, 8], [W - 9, 10], [22, 2], [W - 24, 3]]:
		_tree(img, String(p["tree"]), int(t[0]), hz + int(t[1]))
	_long_road(img, [Vector2(W * 0.5, H + 8), Vector2(W * 0.46, H * 0.75), Vector2(W * 0.5, top + 70)], 20.0, 14.0, Color(String(p["path"])))
	_stall(img, W / 2 - 66, top + 6, 132, 64, Color(String(nx["color"])))
	for x: int in [W / 2 - 46, W / 2 + 40]:
		_box(img, x, top + 90, 6, 18, Color("#a8703f"))
	_slab(img, W / 2 - 62, top + 73, 124, 27, false)
	for row in 3:
		var a := _lamp_at(row * 4)
		var y := a.y - 24
		for x: int in [2, W - 8]:
			_box(img, x, y - 4, 6, 50, Color("#a8703f"))
			_r(img, x + 1, y - 3, 1, 48, Color("#c98d55"))
		for x in range(7, W - 7):
			_r(img, x, y + int(sin((x - 7.0) / (W - 14.0) * PI) * 4.0), 1, 2, Color("#7d5530") if x % 3 else Color("#c99a5c"))
		for k in 4:
			var i := row * 4 + k
			_wait_lamp(img, _lamp_at(i), Color(String(Festivals.FESTIVALS[i]["color"])), i == at)
	_petals(img, String(nx["id"]))


## 燈籠：下一個祭典的那盞點亮
static func _wait_lamp(img: Image, c: Vector2i, col: Color, lit: bool) -> void:
	_r(img, c.x, c.y - 21, 1, 7, INK)
	if lit:
		_glow(img, c.x, c.y, 30, Color("#ffd98a"))
	var paper := Color("#ffe48a") if lit else Color("#efe6d2")
	for y in range(-12, 13):
		var t := absf(float(y)) / 12.0
		var w := 13 - (0 if t < 0.5 else roundi((t - 0.5) * (t - 0.5) * 24.0))
		_r(img, c.x - w - 1, c.y + y, w * 2 + 2, 1, INK)
		_r(img, c.x - w, c.y + y, w * 2, 1, paper if posmod(y, 6) != 0 else paper.darkened(0.08))
		_r(img, c.x + w - 3, c.y + y, 3, 1, paper.darkened(0.12))
	for y: int in [-15, 11]:
		_box(img, c.x - 7, c.y + y, 14, 5, col)
	_r(img, c.x - 1, c.y + 16, 2, 5, col)


# ================= 音樂盒 =================
# 小木屋的唱片牆：點有的直接放，沒有的是影子，點開看去哪裡拿、可以先試聽

const DISC_ROW := 45

var _leave: Callable  # 從哪裡來就回哪裡


func show_music(back: Callable) -> void:
	_leave = back
	var st = SaveData.store
	if not Records.sync(st).is_empty():
		SaveData.save_data()
	var cur := Records.current(st)
	var got: Array = Records.owned(st)
	var top := _start("music", _tr("音樂盒"), _quit_music, _paint_music, _help("music"), [_cream("%d / %d" % [got.size(), Records.all().size()], 24)])
	var y0 := top + 4
	var tall := _desk_y() - 34 - y0
	var g := _grid("music", 8, y0, W - 16, tall, 4)
	var box := Vector2((W - 16) / 4, DISC_ROW)
	var ids := [""]
	for r: Dictionary in Records.all():
		ids.append(String(r["id"]))
	for id: String in ids:
		var have := id == "" or id in got
		var on := id == cur
		var b := Button.new()  # 不能先 _touch 再搬進格子：重進場景樹會噴一堆錯誤訊息，打開慢一秒
		for q in ["normal", "hover", "pressed", "focus"]:
			b.add_theme_stylebox_override(q, StyleBoxEmpty.new())
		b.custom_minimum_size = box * U
		b.mouse_filter = Control.MOUSE_FILTER_PASS
		b.set_meta("disc", id)
		_rail(b, DISC_ROW - 7)
		var pic: Control = PageDeco._icon("note", 96.0) if id == "" else _item("record", id, 136.0)
		var need := pic.custom_minimum_size
		pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pic.position = Vector2(floorf((box.x * U - need.x) / 2.0 / U) * U, (DISC_ROW - 7) * U - need.y + (16 if id != "" else 0))
		pic.size = need
		if not have:
			pic.material = _flat(Color("#8a5c38"))
		b.add_child(pic)
		if on:
			_tag(b, _num(_tr("播放中"), 20), Vector2(3, DISC_ROW - 11), int(box.x) - 6, Color("#a9d98f"))
		elif have and id != "" and Records.is_new(st, id):
			_red(b, Vector2(box.x - 9, 6))
		b.pressed.connect(_play.bind(id) if have else _about_disc.bind(id))
		g.add_child(b)
	# 留聲機旁邊的牌子：現在放的是哪一首、關卡裡要不要也放
	var z := _desk_y()
	_text(_tr("原本的音樂") if cur == "" else _tr(String(Records.find(cur)["name"])), 28, 86, z - 26, W - 98, "ink").set_meta("now", cur)
	var in_game: bool = Sfx.record_in_game()
	_text(_tr("關卡中也播"), 22, 50, z + 14, W - 108, "light")
	var sw := _touch(W - 56, z + 8, 48, 22)
	sw.set_meta("in_game", in_game)
	sw.pressed.connect(func() -> void:
		Sfx.set_record_in_game(not Sfx.record_in_game())
		Sfx.play("button")
		show_music(_leave))
	sw.draw.connect(func() -> void:
		var o := Vector2(6, 5) * U
		sw.draw_rect(Rect2(o, Vector2(34, 13) * U), INK)
		sw.draw_rect(Rect2(o + Vector2(U, U), Vector2(32, 11) * U), Color("#5baa5a") if in_game else Color("#cbbb9a"))
		var kx := 19 if in_game else 1
		sw.draw_rect(Rect2(o + Vector2(kx - 1, -1) * U, Vector2(16, 15) * U), INK)
		sw.draw_rect(Rect2(o + Vector2(kx, 0) * U, Vector2(14, 13) * U), Color("#fffaf0"))
		sw.draw_rect(Rect2(o + Vector2(kx, 11) * U, Vector2(14, 2) * U), Color("#dccfb2")))
	# 唱盤上的唱片：一直轉
	var plate := Control.new()
	plate.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_put(plate, 40, z - 19, 1, 1)
	_pets.append(plate)
	var lab := Color("#f5c84c") if cur == "" else Color(String(Records.find(cur)["col"]))
	plate.draw.connect(func() -> void:
		for y in range(-5, 6):
			var hw := int(sqrt(1.0 - pow(y / 5.6, 2.0)) * 24.0)
			plate.draw_rect(Rect2(-hw * U, y * U, hw * 2 * U, U), Color("#1f1f27") if absi(y) == 5 else Color("#33333f"))
		for s in 2:  # 反光跟著轉
			var a := _t * 3.0 + s * PI
			for q in range(10, 21, 2):
				plate.draw_rect(Rect2((Vector2(cos(a) * q, sin(a) * q * 0.21)).round() * U, Vector2(2 * U, U)), Color("#6a6a7c"))
		for y in range(-2, 3):
			var hw := 8 if absi(y) < 2 else 5
			plate.draw_rect(Rect2(-hw * U, y * U, hw * 2 * U, U), lab)
		plate.draw_rect(Rect2(-U, -U, 2 * U, U), INK))
	Records.clear_new(st)


func _desk_y() -> int:
	return _bottom() - 38


func _quit_music() -> void:
	Sfx.stop_preview()
	_leave.call()


func _play(id: String) -> void:
	if id == Records.current(SaveData.store):
		return
	Sfx.stop_preview()
	if Sfx.set_record(id):
		Sfx.play("button")
		show_music.call_deferred(_leave)


func _about_disc(id: String) -> void:
	m._close_dialog()
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	var cc := CenterContainer.new()
	cc.add_child(_item("record", id, 200.0))
	v.add_child(cc)
	v.add_child(_from("record", id))
	var hear := Ui.button(_tr("停止") if Sfx.preview_rec == id else _tr("試聽"), Vector2(0, 84), Ui.ACCENT)
	hear.set_meta("hear", id)
	hear.pressed.connect(func() -> void: Box.toggle_preview(id))
	Box.watch_preview(hear, id)
	v.add_child(hear)
	Board.use("tag")
	m._dialog = Ui.overlay(m, _tr(String(Records.find(id)["name"])), _tr(String(Market.RARITY_NAMES[Records.rarity(id)])), Ui.TEXT, [[_tr("關閉"), m._close_dialog]], v)
	_tap_out()


func _paint_music(img: Image) -> void:
	for y in H:  # 原木牆
		var k := y % 15
		var c := Color("#c08a56") if k > 2 else Color("#d8a670")
		if k >= 12:
			c = Color("#9a683c") if k < 14 else Color("#6e4529")
		_r(img, 0, y, W, 1, c)
	var z := _desk_y()
	var y0 := _top_y() + 4
	var y1 := z - 34
	_r(img, 5, y0 - 2, W - 10, y1 - y0 + 4, INK)  # 唱片架
	_r(img, 6, y0 - 1, W - 12, y1 - y0 + 2, Color("#6b4226"))
	for x in range(8 + (W - 16) / 4, W - 12, (W - 16) / 4):
		_r(img, x, y0, 1, y1 - y0, Color("#5c3820"))
	# 桌子
	_r(img, 0, z - 11, W, 1, INK)
	_r(img, 0, z - 10, W, 11, Color("#e0ad74"))
	_r(img, 0, z - 10, W, 1, Color("#f5cf9d"))
	_r(img, 0, z + 1, W, 1, INK)
	_r(img, 0, z + 2, W, H - z, Color("#8a5a34"))
	for x in range(0, W, 26):
		_r(img, x, z + 2, 1, H - z, Color("#6e4529"))
	_slab(img, 82, z - 29, W - 90, 17, false)  # 曲名牌
	for x: int in [92, W - 22]:
		_box(img, x, z - 13, 5, 6, Color("#a8703f"))
	gramophone(img, 10, z)


## 留聲機：箱子、唱盤、喇叭。x0 = 箱子左邊，z = 桌面；唱盤中心在 (x0 + 30, z - 19)（拿到新唱片的畫面也用）
static func gramophone(img: Image, x0: int, z: int) -> void:
	_box(img, x0, z - 14, 60, 13, Color("#a8703f"))
	_r(img, x0 + 1, z - 13, 58, 2, Color("#c98d55"))
	_r(img, x0 + 1, z - 4, 58, 2, Color("#8b5a34"))
	_box(img, x0 + 27, z - 9, 6, 4, Color("#f5c84c"))
	_disc(img, x0 + 30, z - 17, 1.0, INK)
	var horn := Image.create(46, 34, false, Image.FORMAT_RGBA8)
	for x in 30:  # 喇叭口朝左上
		var hw := 2 + int(pow((29 - x) / 29.0, 1.7) * 13.0)
		for y in range(-hw, hw + 1):
			horn.set_pixel(6 + x, clampi(15 + x / 4 + y, 0, 33), Color("#f5c84c") if y < hw / 3 else Color("#d9a33a"))
	for y in range(-14, 15):
		var ew := int(sqrt(1.0 - pow(y / 14.6, 2.0)) * 4.0)
		for x in range(-ew, ew + 1):
			horn.set_pixel(6 + x, 15 + y, Color("#8a5a20") if absi(x) < ew else Color("#fff1a8"))
	PixelUi._rect(horn, 34, 21, 4, 12, Color("#b8842c"))
	PixelUi._outline(horn)
	img.blend_rect(horn, Rect2i(0, 0, 46, 34), Vector2i(x0 + 20, z - 52))
