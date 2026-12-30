extends VBoxContainer
## 寫信給木匠（2026-12-25 玩家回饋單）：三題點選、一頁填空，寫好放進信箱。資料與送出在 scripts/core/feedback.gd。
## 從設定頁進來；寫到一半離開，下次進來接著寫。

const Ui = preload("res://scripts/ui/ui.gd")
const PageDeco = preload("res://scripts/ui/page_deco.gd")
const Feedback = preload("res://scripts/core/feedback.gd")
const Release = preload("res://scripts/core/release.gd")
const CampFire = preload("res://scripts/ui/camp_fire.gd")
const PixelOutdoor = preload("res://scripts/ui/pixel_outdoor.gd")
const PixelPets = preload("res://scripts/ui/pixel_pets.gd")
const ScenePages = preload("res://scripts/ui/scene_pages.gd")
const PS = preload("res://scripts/ui/pixel_sprites.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Look = preload("res://scripts/ui/season_look.gd")

const ASK := Feedback.ASK
const FILL := Feedback.FILL
const SCENE_H := 250
const INK := Color("#3a2414")

static var _picks := [-1, -1, -1]
static var _fills := ["", ""]
static var _step := 0

var menu: Node  # 主選單
var _scene: Scene
var _card: Control
var _busy := false


## 設定頁的那一列；入口站版不能連自己的伺服器，不放
static func entry(menu: Node) -> Control:
	if Release.PORTAL:
		var none := Control.new()
		none.visible = false
		return none
	var h := HBoxContainer.new()
	var l := Ui.label(menu.tr("寫信給木匠"), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(l)
	var b := Ui.button(menu.tr("寫信"), Vector2(150, 72))
	b.pressed.connect(open.bind(menu))
	if not Feedback.unread().is_empty():
		menu._add_badge(b)
	h.add_child(b)
	return PageDeco.paper(h)


static func open(menu: Node) -> void:
	menu._settings_page = ""
	menu._clear()
	if PixelUi.on():
		_field(menu)
	menu._content.add_theme_constant_override("separation", 20)
	menu._header(menu.tr("寫信給木匠"), menu.show_settings)
	var page = load("res://scripts/ui/feedback_page.gd").new()
	page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	page.add_theme_constant_override("separation", 18)
	page.menu = menu
	menu._content.add_child(page)


## 整頁的營地風景（2026-12-31：原本是米色底，只有上面一條風景）
static func _field(menu: Node) -> void:
	var p := ScenePages.new(menu)
	var w := ceili(menu.size.x / 4.0)
	var h := ceili(menu.size.y / 4.0)
	var hz := 74 + int(Ui.safe_insets(menu).x / 4.0)
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	Look.night = Look.late()
	p._sky(img, 0, hz, Color("#7fc4ec"), Color("#e6f5fa"))
	p._cloud(img, 34, hz - 24)
	p._cloud(img, w - 30, hz - 30)
	p._hills(img, hz - 8, 8.0, 0.045, 0.6, hz + 4, Color("#9fc98a"))
	p._ground(img, hz, Color("#86b862"), 41)
	for q: Array in [[8, 3], [w - 8, 4], [w - 22, 0]]:
		p._pine(img, int(q[0]), hz + int(q[1]), Look.snowy())
	for q: Array in [[8, -34], [w - 10, -20]]:
		p._pine(img, int(q[0]), h + int(q[1]), Look.snowy(), 2)
	Look.night = false
	var t := TextureRect.new()
	t.texture = ImageTexture.create_from_image(img)
	t.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.size = Vector2(w, h) * 4.0
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	menu.add_child(t)
	menu.move_child(t, menu._margin.get_index())
	menu._home_scene = t


func _ready() -> void:
	_scene = Scene.new()
	_scene.custom_minimum_size = Vector2(0, SCENE_H)
	add_child(_scene)
	var m := Feedback.unread()
	if m.is_empty():
		_build()
	else:
		_mail(m)


## 要先移出去再刪：queue_free 到這一幀結束才走，move_child 的順序會算錯
func _drop_card() -> void:
	if _card:
		remove_child(_card)
		_card.queue_free()


func _build() -> void:
	_drop_card()
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	_card = PageDeco.paper(v)
	add_child(_card)
	# 填空時信紙放最上面，手機鍵盤跳出來才不會蓋住正在寫的那一行
	move_child(_scene, 1 if _step == ASK.size() else 0)
	if _step < ASK.size():
		_ask(v)
	else:
		_letter(v)


func _ask(v: VBoxContainer) -> void:
	var q: Array = ASK[_step]
	v.add_child(_wrap(Ui.label(tr(q[1]), 32)))
	var opts: Array = q[2]
	var box: BoxContainer = HBoxContainer.new() if opts.size() == 3 else VBoxContainer.new()
	box.add_theme_constant_override("separation", 12)
	v.add_child(box)
	for i in opts.size():
		var on: bool = _picks[_step] == i
		var b := Ui.button("" if opts.size() == 3 else tr(opts[i]), Vector2(0, 190 if opts.size() == 3 else 76), Ui.ACCENT if on else Ui.PANEL)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.pressed.connect(_pick.bind(i))
		box.add_child(b)
		if opts.size() == 3:
			_face(b, i, tr(opts[i]), on)
	if _step > 0:
		var back := Ui.button(tr("上一題"), Vector2(170, 72))
		back.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		back.pressed.connect(_back)
		v.add_child(back)
	elif not Feedback.last_reply().is_empty():
		var again := Ui.button(tr("看回信"), Vector2(170, 72))
		again.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		again.pressed.connect(func() -> void: _mail(Feedback.last_reply()))
		v.add_child(again)


## 選項的圖：好玩＝營火大小，難度＝方塊疊多高
func _face(b: Button, i: int, text: String, on: bool) -> void:
	var c := VBoxContainer.new()
	c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 12)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var art: Control
	if _step == 0:
		art = CampFire.new()
		art.set_state([0, 2, 4][i], false, false)
		art._lv = art._goal  # 一開始就是那個大小，不用慢慢變大
	else:
		art = Blocks.new()
		art.n = [1, 3, 6][i]
	art.size_flags_vertical = Control.SIZE_EXPAND_FILL
	art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.add_child(art)
	var l := _wrap(Ui.label(text, 26, Ui.ink_for(Ui.ACCENT) if on else Ui.TEXT))
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.add_child(l)
	b.add_child(c)


func _wrap(l: Label) -> Label:
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l


func _pick(i: int) -> void:
	if _busy:
		return
	_busy = true
	_picks[_step] = i
	Sfx.play("button")
	_build()  # 先看到選中的樣子，再換下一題
	await get_tree().create_timer(0.35).timeout
	_busy = false
	_step += 1
	_build()


func _back() -> void:
	if _busy:
		return
	_step -= 1
	_build()


func _letter(v: VBoxContainer) -> void:
	var edits: Array[LineEdit] = []
	for i in 2:
		v.add_child(Ui.label(tr(FILL[i]), 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
		var e := LineEdit.new()
		e.max_length = Feedback.MAX_TEXT
		e.text = _fills[i]
		e.custom_minimum_size = Vector2(0, 76)
		e.add_theme_font_size_override("font_size", 26)
		e.caret_blink = true
		e.text_changed.connect(func(t: String) -> void: _fills[i] = t)
		v.add_child(e)
		edits.append(e)
	edits[0].text_submitted.connect(func(_t: String) -> void: edits[1].grab_focus())
	edits[1].text_submitted.connect(func(_t: String) -> void: edits[1].release_focus())
	v.add_child(_wrap(Ui.label(tr("可以空著。不記名，只附上你過了幾關。"), 20, Ui.DIM)))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	var back := Ui.button(tr("上一題"), Vector2(170, 80))
	back.pressed.connect(_back)
	h.add_child(back)
	var send := Ui.button(tr("寄出"), Vector2(0, 80), Ui.ACCENT)
	send.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	send.pressed.connect(_send)
	h.add_child(send)
	v.add_child(h)


## 這張要送出去的內容
static func row() -> Dictionary:
	var a := {}
	for i in ASK.size():
		if _picks[i] >= 0:
			a[ASK[i][0]] = ASK[i][2][_picks[i]]
	return Feedback.make(I18n.current, String(ProjectSettings.get_setting("application/config/version", "")),
		(SaveData.store.data["cleared"]["a"] as Array).size(), a, _fills[0], _fills[1])


func _send() -> void:
	if _busy:
		return
	_busy = true
	var r := row()
	Feedback.add(r)
	Feedback.remember(r)
	_picks = [-1, -1, -1]
	_fills = ["", ""]
	_step = 0
	var over := [false]
	var post := func() -> void:
		await Feedback.flush(Leaderboard)
		over[0] = true
	post.call()
	Sfx.play("button")
	# 信紙縮小飛進信箱
	_card.pivot_offset = _card.size * 0.5
	var to: Vector2 = _scene.global_position + _scene.slot() - _card.size * 0.5
	var tw := create_tween().set_parallel().set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	tw.tween_property(_card, "scale", Vector2(0.04, 0.04), 0.6)
	tw.tween_property(_card, "global_position", to, 0.6)
	await tw.finished
	_card.modulate.a = 0.0
	_scene.hop()
	Sfx.play("win")
	# 等伺服器回話，最多 8 秒；玩家先離開也照樣會送
	var t0 := Time.get_ticks_msec()
	while not over[0] and Time.get_ticks_msec() - t0 < 8000:
		await get_tree().process_frame
	_done(not Feedback.has(r["p_id"]))


func _done(sent: bool) -> void:
	_drop_card()
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 20)
	_card = PageDeco.paper(v)
	add_child(_card)
	move_child(_scene, 0)
	v.add_child(_wrap(Ui.label(tr("收到了，我刻完這塊就看。") if sent else tr("現在寄不出去。\n信先放信箱，下次開遊戲再寄。"), 28)))
	var b := Ui.button(tr("好"), Vector2(0, 80), Ui.ACCENT)
	b.pressed.connect(menu.show_settings)
	v.add_child(b)


## 木匠的回信：看到就算看過。收下後還有下一封就接著看，沒有就回設定
func _mail(m: Dictionary) -> void:
	Feedback.mark_seen(str(m["id"]))
	_drop_card()
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 18)
	_card = PageDeco.paper(v)
	add_child(_card)
	move_child(_scene, 0)
	v.add_child(_wrap(Ui.label(tr("木匠回信了。"), 32)))
	if str(m.get("said", "")) != "":
		v.add_child(_words(tr("你寫的：%s") % str(m["said"]), 22, Ui.DIM))
	v.add_child(_words(str(m["reply"]), 28, Ui.TEXT))
	var b := Ui.button(tr("收下"), Vector2(0, 80), Ui.ACCENT)
	b.pressed.connect(func() -> void:
		var more := Feedback.unread()
		if more.is_empty():
			menu.show_settings()
		else:
			_mail(more))
	v.add_child(b)


## 信上的字不是遊戲裡寫好的，字型可能沒有：手機版有系統字型接手，網頁版沒有，請瀏覽器畫成圖
func _words(s: String, fs: int, col: Color) -> Control:
	if OS.has_feature("web"):
		var f := Ui.font()
		for i in s.length():
			if s.unicode_at(i) > 32 and not f.has_char(s.unicode_at(i)):
				var w := Words.new()
				w.text = s
				w.fs = fs
				w.col = col
				return w
	var l := _wrap(Ui.label(s, fs, col, HORIZONTAL_ALIGNMENT_LEFT))
	l.auto_translate_mode = Node.AUTO_TRANSLATE_MODE_DISABLED
	l.autowrap_mode = TextServer.AUTOWRAP_ARBITRARY if I18n.current in ["zh", "cn", "ja"] else TextServer.AUTOWRAP_WORD_SMART
	return l


class Words extends TextureRect:
	const JS := """(function(s,w,fs,col){
var c=document.createElement('canvas'),x=c.getContext('2d'),f='700 '+fs+'px sans-serif',lh=Math.round(fs*1.45),L=[],l='';
x.font=f;
(s.match(/\\n|[\\x21-\\u02ff]+|[^]/gu)||[]).forEach(function(t){
if(t==='\\n'){L.push(l);l='';return;}
if(l&&x.measureText(l+t).width>w){L.push(l);l='';}
if(l||t!==' ')l+=t;});
L.push(l);c.width=w;c.height=lh*L.length;x.font=f;x.fillStyle=col;x.textBaseline='middle';
L.forEach(function(t,i){x.fillText(t,0,lh*(i+0.5));});
return c.toDataURL('image/png').split(',')[1];})(%s,%d,%d,%s)"""
	var text := ""
	var fs := 28
	var col := Color.BLACK
	var _w := 0

	func _ready() -> void:
		expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		stretch_mode = TextureRect.STRETCH_KEEP
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		resized.connect(_paint)
		_paint.call_deferred()

	func _paint() -> void:
		var w := int(size.x)
		if w < 40 or w == _w:
			return
		_w = w
		var r = JavaScriptBridge.eval(JS % [JSON.stringify(text), w, fs, JSON.stringify("#" + col.to_html(false))], true)
		var img := Image.new()
		if r is String and img.load_png_from_buffer(Marshalls.base64_to_raw(r)) == OK:
			texture = ImageTexture.create_from_image(img)
			custom_minimum_size.y = img.get_height()


## 難度那題的小圖：一疊方塊
class Blocks extends Control:
	const U := 4
	const COL := ["#5baa5a", "#e8823a", "#4f93dc"]
	var n := 1
	var _tex: ImageTexture

	func _ready() -> void:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		var img := Image.create(30, 30, false, Image.FORMAT_RGBA8)
		var k := 0
		var w := {1: 1, 3: 2, 6: 3}[n] as int  # 最下面一排幾塊，往上一排少一塊
		for r in w:
			for c in w - r:
				ScenePages._block(img, 15 - (w - r) * 5 + c * 10, 20 - r * 10, 10, Color(COL[k % 3]))
				k += 1
		_tex = ImageTexture.create_from_image(img)

	func _draw() -> void:
		draw_texture_rect(_tex, Rect2(roundf(size.x * 0.5 - 15 * U), size.y - 30 * U, 30 * U, 30 * U), false)


## 上面那條風景：木匠坐在信箱旁邊等
class Scene extends Control:
	const U := 5
	var _bg: ImageTexture
	var _t := 0.0
	var _hop := 0.0
	var _frame := -1

	func _ready() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		clip_contents = true
		resized.connect(_paint)
		_paint.call_deferred()

	func _process(delta: float) -> void:
		_t += delta
		_hop = maxf(0.0, _hop - delta * 2.0)
		var f := int(_t * 12.0)
		if f != _frame:
			_frame = f
			queue_redraw()

	func hop() -> void:
		_hop = 1.0

	## 信箱口的位置（元件座標）
	func slot() -> Vector2:
		return Vector2(size.x * 0.66, size.y * 0.5)

	func _paint() -> void:
		if size.x < U or size.y < U or PixelUi.on():  # 像素風的風景鋪滿整頁
			return
		var pal := {"top": Color("#79b8ea"), "bottom": Color("#e6f4ff"), "hill1": Color("#9fd07a"), "hill2": Color("#86c266"), "pine": Color("#5f9e48"),
			"grass": Color("#95d46e"), "grass2": Color("#8acb63"), "tuft": Color("#62a348")}
		var p := PixelOutdoor.new()
		p.w = ceili(size.x / U)
		p.h = ceili(size.y / U)
		p.img = Image.create(p.w, p.h, false, Image.FORMAT_RGBA8)
		p.hz = int(p.h * 0.56)
		p.anchors = {}
		p.lights = []
		p.o = {"pal": pal, "night": false}
		p._sky(pal["top"], pal["bottom"])
		p._hills(pal)
		p._ground(pal)
		PS.blit(p.img, "tent_big", int(p.w * 0.12) - 8, p.hz + 6 - PS.size_of("tent_big").y, false, INK)
		_bg = ImageTexture.create_from_image(p.img)
		queue_redraw()

	func _draw() -> void:
		if _bg:
			draw_texture_rect(_bg, Rect2(Vector2.ZERO, Vector2(_bg.get_size()) * U), false)
		var foot := size.y - U * 5.0
		if not _bg:
			PS.draw_at(self, "tent_big", Vector2(size.x * 0.18, foot - U * 5.0), U, false, {}, INK)
		PixelPets.draw(self, "bear", Vector2(roundf(size.x * 0.45 / U) * U, foot), U, _t, 1.0)
		var up := roundf(absf(sin(_hop * PI * 2.0)) * 3.0 * _hop) * U
		PS.draw_at(self, "mailbox", Vector2(size.x * 0.66, foot - up), U * 2, false, {}, INK)
