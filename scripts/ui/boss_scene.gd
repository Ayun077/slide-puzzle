extends "res://scripts/ui/end_scene.gd"
## 頭目登場（2027-01-01，原本是一塊寫三行規則的牌子，之後的頭目只有一行一閃而過的小字）：
## 頭目從天上跳下來，地面震一下，頭上冒出那句話；下面一張紙條寫幾秒內要點、帶什麼招。每個頭目第一次遇到演一次。

const HIT_AT := 0.35      # 幾秒落地

## boss：chapter_boss.gd 的那一筆；look：哪一區的風景；secs：幾秒沒點就攻擊
func make(g: Control, boss: Dictionary, look: String, secs: int, go: Callable) -> Control:
	var root := _stage(g)
	root.z_index = 40
	var keys := _keys([[g.tr("開始！"), go, Ui.ACCENT]])
	root.add_child(keys)
	var y := g.size.y - Ui.safe_insets(g).y - 44.0 - 96.0
	keys.position = Vector2((g.size.x - 540.0) * 0.5, y)
	var skill := String(boss.get("skill", ""))
	y = _note(root, g.tr("%d 秒沒點方塊，愛心 -1") % secs + ("\n" + g.tr(skill) if skill != "" else ""), y - 20.0)
	var foot := floorf(y / U) * U - 24.0
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_view(img, look, int(foot / U) - 108)
	root.move_child(_layer(root, img, Vector2.ZERO), 0)
	_title_board(root, g.tr(String(boss["name"])))
	var kind := String(boss["kind"])
	var tall := 18
	var dot := 4  # 頭目的一點是幾格：寬的小一點，才不會壓到主角
	if Critters.PixelPets.KINDS.has(kind):
		var rows: Array = Critters.PixelPets.KINDS[kind]["rows"]
		tall = rows.size()
		dot = clampi(116 / String(rows[0]).length(), 3, 6 if H > 360 else 5)
	var at := Vector2(W / 2 + 22, foot / U).floor() * U
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	var says := _boss_says(root, g.tr(String(boss["line"])), at.x, at.y - (tall * dot + 7) * U)
	var hit := [false]
	_alive(root, func(ci: Control) -> void:
		# 震動、聲音、對話都跟著同一個時鐘，手機慢的時候才不會搶在頭目落地前
		if _clock >= HIT_AT and not hit[0]:
			hit[0] = true
			Sfx.play("bump", 0.7)
			Ui.vibrate(60)
		var k := int((_clock - HIT_AT) / 0.05)
		root.position.y = (2 if k % 2 == 0 else -2) * U if _clock >= HIT_AT and k < 4 else 0.0
		for c: Control in says:
			c.modulate.a = clampf((_clock - HIT_AT - 0.25) / 0.1, 0.0, 1.0)
		var p := minf(_clock / HIT_AT, 1.0)
		var up := roundf((1.0 - p * p) * (at.y / U))
		var hop := 0
		if p >= 1.0 and _clock < HIT_AT + 0.3:  # 主角被震得跳一下
			hop = roundi(sin((_clock - HIT_AT) / 0.3 * PI) * 5.0)
		Critters.PixelPets.force_px = dot * U
		Critters.draw_extra(ci, kind, at, 120.0, _clock, -1.0, false, int(up / dot))
		Critters.PixelPets.force_px = 0.0
		_boss_dust(ci, at, _clock - HIT_AT)
		Critters.person(ci, Vector2(76, foot + 12.0), 30.0, _clock, 1.0, false, false, who, -1.0, "", {"arms": 0, "frame": 0, "hop": hop}), 0.05)
	return root


## 落地時兩邊揚起的塵土
func _boss_dust(ci: Control, at: Vector2, age: float) -> void:
	if age < 0.0 or age > 0.45:
		return
	var n := int(age / 0.07)
	for s: int in [-1, 1]:
		for k in 4:
			var d := 7 - k - n / 2
			if d > 0:
				ci.draw_rect(Rect2(at + Vector2(s * (30 + n * 5 + k * 7) - d / 2, -d - k * n / 2) * U, Vector2(d, d) * U), Color("#fffaf0"))


## 頭上的對話框，尖角指著頭目
func _boss_says(root: Control, line: String, x: float, bottom: float) -> Array:
	var tag := PanelContainer.new()
	var sb: StyleBox = PixelUi.box(PixelUi.CREAM, "plain", 0)
	sb.set_content_margin_all(24)
	tag.add_theme_stylebox_override("panel", sb)
	tag.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var wide := Ui.font_at(root, 32).get_string_size(line, HORIZONTAL_ALIGNMENT_LEFT, -1, Ui.body_fs(32)).x + 12.0
	if wide > 500.0:  # 一行放不下：從標點斷，不要斷在詞中間
		for cut: String in ["，", "……", "？", "、"]:
			var i := line.find(cut)
			if i > 0 and i + cut.length() < line.length():
				line = line.insert(i + cut.length(), "\n")
				break
	var l := Ui.label(Ui.no_orphan(line), 32, INK)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size.x = clampf(wide, 240.0, 500.0)
	tag.add_child(l)
	root.add_child(tag)
	var tail := Control.new()
	tail.mouse_filter = Control.MOUSE_FILTER_IGNORE
	tail.draw.connect(func() -> void:
		for i in 5:
			tail.draw_rect(Rect2(Vector2(i - 5, i) * U, Vector2(11 - i * 2, 1) * U), INK)
			if i < 4:
				tail.draw_rect(Rect2(Vector2(i - 4, i) * U, Vector2(9 - i * 2, 1) * U), PixelUi.CREAM))
	root.add_child(tail)
	var put := func() -> void:
		tag.size = tag.get_combined_minimum_size()
		tag.position = (Vector2(clampf(x - tag.size.x * 0.5, 24.0, W * U - tag.size.x - 24.0), maxf((_oy + 38) * U, bottom - tag.size.y)) / U).floor() * U
		tail.position = Vector2(x, tag.position.y + tag.size.y - U)
	put.call()
	tag.minimum_size_changed.connect(put)
	for c: Control in [tag, tail]:
		c.modulate.a = 0.0
	return [tag, tail]
