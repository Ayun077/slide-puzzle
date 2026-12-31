extends RefCounted
## 共用 UI：主題、配色、安全區域、常用元件（全部程式繪製，不使用外部素材）
##
## 風格：溫暖手作風（2026-11-22 開發者選定）——奶油色紙張底、木頭托盤、像小木塊的方塊、
## 按鈕底部有厚邊像實體按鍵，按下會往下沉並微縮。

const PALETTE: Array[Color] = [
	Color("#e8735a"),  # 珊瑚紅
	Color("#4fa89b"),  # 青綠
	Color("#e8b84a"),  # 芥末黃
	Color("#8e7cc3"),  # 紫
	Color("#6baed6"),  # 天藍
	Color("#8dbf5a"),  # 葉綠
	Color("#e89ab8"),  # 粉
	Color("#a8754a"),  # 木頭棕
]
const BG := Color("#f4ead5")       # 紙張底色
const BG2 := Color("#eadbbd")      # 凹下去的區塊（暫存區格子、卡片內底）
const PANEL := Color("#fff9ee")    # 一般按鈕、卡片
const TEXT := Color("#4a3420")     # 深咖啡字
const DIM := Color("#7a6248")      # 次要文字（2026-12-08 全像素字之後筆畫變細，加深一點才看得清楚）
const ACCENT := Color("#e8823a")   # 主要按鈕（暖橘）
const DANGER := Color("#d9534f")
const GOOD := Color("#5baa5a")
const LINE := Color("#dcc6a0")     # 卡片邊線
const WOOD := Color("#c99b67")     # 盤面木頭托盤
const WOOD_DARK := Color("#9c7044")
const WOOD_LIGHT := Color("#d9b386")

static var _theme: Theme
static var _font: Font


## 字型：內嵌裁切過的 Noto Sans TC／JP（OFL，見 assets/fonts/OFL.txt）。
## 日文介面用 JP 字型、簡體中文用 SC 字型（字形正確），其他語言用 TC；缺字時依序退回其他內嵌字型、系統字型。
static func font() -> Font:
	if _font == null:
		var sys := SystemFont.new()
		sys.font_names = PackedStringArray([
			"Noto Sans TC", "Noto Sans CJK TC", "Microsoft JhengHei", "PingFang TC",
			"Heiti TC", "Source Han Sans TC", "Hiragino Sans", "Droid Sans Fallback", "sans-serif",
		])
		sys.font_weight = 700
		sys.antialiasing = TextServer.FONT_ANTIALIASING_NONE  # 2026-11-25：全面關掉抗鋸齒（像素風）
		var loc := TranslationServer.get_locale()
		var order := ["NotoSansTC", "NotoSansJP", "NotoSansSC"]
		if loc.begins_with("ja"):
			order = ["NotoSansJP", "NotoSansTC", "NotoSansSC"]
		elif loc.begins_with("ko"):
			order = ["NotoSansKR", "NotoSansTC", "NotoSansJP", "NotoSansSC"]  # Korean（2026-11-29）
		elif loc == "zh_CN":
			order = ["NotoSansSC", "NotoSansTC", "NotoSansJP"]  # 簡體中文（字形依大陸規範）
		if not "NotoSansKR" in order:
			order.append("NotoSansKR")  # 其他語言也要顯示得出語言選單的「한국어」
		var main := _embedded(order[0])
		var pixel := _pixel_font()
		var first_fb: Array[Font] = []
		if pixel and main:
			# 像素模式（--pixel）：像素字型「俐方體11號」當主要字型，沒收錄的字退回 Noto Sans
			order.push_front(order[0])
			main = pixel
			if loc.begins_with("ko"):
				var ko_pixel := _pixel_font("res://assets/fonts/Galmuri11-subset.ttf.bin")
				if ko_pixel:
					# Korean：同樣是 11 號點陣的「Galmuri11」當主要字型（Hangul），CJK 字與假名退回俐方體
					ko_pixel.fallbacks = [pixel]
					main = ko_pixel
			elif loc.begins_with("ja"):
				# 日文的「、。」要靠格子左下角；俐方體是台灣排法（置中），前面墊一個只有標點的小字型
				var ja_punct := _pixel_font("res://assets/fonts/PixelJaPunct.ttf.bin")
				if ja_punct:
					first_fb.append(pixel)
					main = ja_punct
		if main:
			var fb: Array[Font] = first_fb
			for nm in order.slice(1):
				var f := _embedded(nm)
				if f:
					fb.append(f)
			fb.append(sys)
			main.fallbacks = fb
			_font = main
		else:
			_font = sys
	return _font


## 像素字型（tools/build_pixel_font.py 產生；授權見 assets/fonts/OFL-Cubic11.txt）。
## 字形是 12 格的點陣：關掉反鋸齒和 hinting，字才會是方方正正的像素。
static func _pixel_font(path: String = "") -> FontFile:
	if not load("res://scripts/ui/pixel_person.gd").enabled:
		return null
	if path == "":
		path = "res://assets/fonts/Cubic11-subset.ttf.bin"
		for arg in OS.get_cmdline_user_args():
			if arg.begins_with("--pixel-font="):
				path = arg.substr(13)  # 比較其他像素字型用：--pixel-font=<字型檔路徑>
	if not FileAccess.file_exists(path):
		return null
	var f := FontFile.new()
	f.data = FileAccess.get_file_as_bytes(path)
	f.antialiasing = TextServer.FONT_ANTIALIASING_NONE
	f.hinting = TextServer.HINTING_NONE
	f.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_DISABLED
	f.generate_mipmaps = false
	return f


static func _embedded(name: String) -> FontFile:
	var path := "res://assets/fonts/%s-Bold-subset.ttf.bin" % name
	if not FileAccess.file_exists(path):
		return null
	var f := FontFile.new()
	f.data = FileAccess.get_file_as_bytes(path)
	f.antialiasing = TextServer.FONT_ANTIALIASING_NONE  # 2026-11-25 開發者：「關掉抗鋸齒」，內文黑體也不平滑
	f.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_DISABLED
	return f


## 像素模式的內文字型（2026-11-25 開發者：「目前的字體看久了不太好閱讀」，選了「標題像素字＋內文黑體」）：
## 像素字「俐方體11號」是 12 格點陣，只有 24、36… 這種整數倍才方正；16～22 號的小字筆畫粗細不均，看久了很累。
## 所以字級小於 PIXEL_MIN 的文字改用 Noto Sans（平滑），標題、大按鈕維持像素字。
const PIXEL_MIN := 24
## 2026-12-08 開發者：「兩套字體混用，二選一」→ 全部用像素字。小字不再換黑體，改成一律放大到 24 號
## （俐方體的整數倍，筆畫才方正；原本小字是 18～20 號 +3，所以只大 1～3 號）。改回 false 就是原本的「標題像素＋內文黑體」。
const ONE_FONT := true
static var _body_font: Font
static var _tree_hooked := false


static func body_font() -> Font:
	if _body_font == null:
		var keep := _font
		_font = null
		var pp: GDScript = load("res://scripts/ui/pixel_person.gd")
		var was: bool = pp.enabled
		pp.enabled = false
		_body_font = font()  # 不含像素字的同一套字型（語言對應的 Noto Sans＋備用字型）
		pp.enabled = was
		_font = keep
	return _body_font


## 畫面比例：寬視窗（電腦瀏覽器等）維持直式、左右留木頭色的邊，規則在 scripts/core/screen_fit.gd
const LETTERBOX := Color("#3a2a1c")
static var _aspect_hooked := false


static func install_aspect(tree: SceneTree) -> void:
	if _aspect_hooked:
		return
	_aspect_hooked = true
	var root := tree.root
	var fit := func() -> void:
		var keep: bool = load("res://scripts/core/screen_fit.gd").wide_window(Vector2(root.size))
		root.content_scale_aspect = Window.CONTENT_SCALE_ASPECT_KEEP if keep else Window.CONTENT_SCALE_ASPECT_EXPAND
		if keep:
			RenderingServer.set_default_clear_color(LETTERBOX)
	root.size_changed.connect(fit)
	fit.call()


## 像素模式：之後加進畫面樹的文字元件，依字級自動選像素字或內文字型（字級之後改了也會跟著換）
static func install_text_fonts(tree: SceneTree) -> void:
	if _tree_hooked or not load("res://scripts/ui/pixel_person.gd").enabled:
		return
	_tree_hooked = true
	tree.node_added.connect(func(n: Node):
		if n is Label or n is Button or n is LineEdit or n is RichTextLabel:
			var c: Control = n
			c.theme_changed.connect(_bump_text.bind(c))
			_bump_text.call_deferred(c)
			c.theme_changed.connect(_pick_text_font.bind(c))
			_pick_text_font.call_deferred(c)
		if n is Button or n is PanelContainer or n is Panel or n is Label:
			var c2: Control = n
			c2.theme_changed.connect(_pixel_styles.bind(c2))
			_pixel_styles.call_deferred(c2))


## 像素模式（2026-11-25 開發者選「通用按鈕與卡片」）：各頁面自己做的圓角卡片、按鈕（StyleBoxFlat）
## 一律換成像素九宮格（和主頁、關卡盤面同一套）。不用一個個改頁面：元件加進畫面樹、或樣式被換掉時自動轉換。
## 太小的東西（進度條、小圓點）、透明的框、大圓（藥丸、圓形）保留原樣。
static func _pixel_styles(c: Control) -> void:
	if not is_instance_valid(c) or not c.is_inside_tree():
		return
	var ms := c.custom_minimum_size
	if (ms.x > 0.0 and ms.x < 28.0) or (ms.y > 0.0 and ms.y < 28.0):
		return
	if c is Button:
		var nb = c.get_theme_stylebox("normal") if c.has_theme_stylebox_override("normal") else null
		if not (nb is StyleBoxFlat):
			return
		var keyed: bool = (nb as StyleBoxFlat).border_width_bottom > (nb as StyleBoxFlat).border_width_top + 2
		for st in ["normal", "hover", "pressed", "disabled"]:
			if not c.has_theme_stylebox_override(st):
				continue
			var sb = c.get_theme_stylebox(st)
			if sb is StyleBoxFlat:
				var px := pixel_box(sb, 2 if keyed else 0, st == "pressed" and keyed)
				if px:
					c.add_theme_stylebox_override(st, px)
		c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		return
	if c is Label:
		# 小標籤（「最划算」「新！」這類有底色的字）：換成薄的像素牌子，內距不放大
		if not c.has_theme_stylebox_override("normal"):
			return
		var lb = c.get_theme_stylebox("normal")
		if lb is StyleBoxFlat and (lb as StyleBoxFlat).bg_color.a >= 0.3 and (lb as StyleBoxFlat).corner_radius_top_left > 0:
			var f: StyleBoxFlat = lb
			var face := f.bg_color
			face.a = 1.0
			var PU = load("res://scripts/ui/pixel_ui.gd")
			var tb: StyleBoxTexture = PU.box(face, "plain", 0, false)
			for side in [SIDE_LEFT, SIDE_TOP, SIDE_RIGHT, SIDE_BOTTOM]:
				tb.set_content_margin(side, maxf(f.get_margin(side), 6.0 if side == SIDE_LEFT or side == SIDE_RIGHT else 3.0))
			c.add_theme_stylebox_override("normal", tb)
			c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		return
	if c.has_theme_stylebox_override("panel"):
		var sb = c.get_theme_stylebox("panel")
		if sb is StyleBoxFlat:
			var f: StyleBoxFlat = sb
			var px := pixel_box(f, 2 if f.border_width_bottom > f.border_width_top + 2 else 0, false)
			if px:
				c.add_theme_stylebox_override("panel", px)
				c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


## 一個圓角樣式 → 像素九宮格（保留底色、內距；強調色的粗外框保留成外框色）。不適合轉的回傳 null
static func pixel_box(sb: StyleBoxFlat, depth: int, pressed: bool) -> StyleBox:
	if sb.bg_color.a < 0.3 or sb.corner_radius_top_left >= 40 or sb.corner_radius_top_left == 0:
		return null
	var face := sb.bg_color
	face.a = 1.0
	var kind := "paper" if face.get_luminance() > 0.55 else "plain"
	if face.get_luminance() < 0.5 and face.h > 0.04 and face.h < 0.12 and face.s > 0.3:
		kind = "wood"   # 木頭色的卡片用木紋
	var PU = load("res://scripts/ui/pixel_ui.gd")
	var line: Color = PU.INK
	var bc := sb.border_color
	if maxi(sb.border_width_left, sb.border_width_top) >= 3 and bc.s > 0.45 and bc.v > 0.45:
		line = bc.darkened(0.25)   # 選中、強調用的彩色外框
	var px: StyleBoxTexture = PU.box(face, kind, depth, pressed, line)
	for side in [SIDE_LEFT, SIDE_TOP, SIDE_RIGHT, SIDE_BOTTOM]:
		px.set_content_margin(side, maxf(sb.get_margin(side), 9.0))
	return px


## 像素模式的小字放大（2026-11-25 開發者：「整體遊戲文字不夠易讀，可能要再大一些」）：
## 各頁面寫的字級小於 PIXEL_MIN（內文字型那些）一律加 TEXT_BUMP。不用一頁頁改：元件加進畫面樹、或字級被改時自動加。
## meta：_fs_base = 頁面原本寫的字級（決定用內文字型還是像素字），_fs_set = 我們（或自動縮字）最後設定的字級，避免重複加
const TEXT_BUMP := 3


static func _bump_text(c: Control) -> void:
	if not is_instance_valid(c) or not c.is_inside_tree():
		return
	var key := "normal_font_size" if c is RichTextLabel else "font_size"
	var cur := c.get_theme_font_size(key)
	if c.has_meta("_fs_set") and int(c.get_meta("_fs_set")) == cur:
		return
	c.set_meta("_fs_base", cur)
	var want := cur + TEXT_BUMP if cur < PIXEL_MIN else cur
	if ONE_FONT and cur < PIXEL_MIN and load("res://scripts/ui/pixel_person.gd").enabled:
		want = PIXEL_MIN
	c.set_meta("_fs_set", want)
	if want != cur:
		c.add_theme_font_size_override(key, want)
		if c is RichTextLabel:
			for k in ["bold_font_size", "italics_font_size", "bold_italics_font_size", "mono_font_size"]:
				c.add_theme_font_size_override(k, want)


## 自動縮字（文字放不下時縮小）用這個設字級：標記成「已經是最後字級」，小字放大不會再加一次
static func set_fit_fs(c: Control, fs: int) -> void:
	c.set_meta("_fs_set", fs)
	c.add_theme_font_size_override("font_size", fs)


## 2026-12-08 開發者（多語言排版）：英文、西文這種字比中文長很多的語言
static func long_lang() -> bool:
	var loc := TranslationServer.get_locale()
	return not (loc.begins_with("zh") or loc.begins_with("ja") or loc.begins_with("ko"))


## 格子頁的欄數：長語言少一欄（4 → 3、5 → 4），名字才放得下
static func grid_cols(n: int) -> int:
	return n - 1 if n >= 4 and long_lang() else n


## 少一欄之後每格可以多寬：原本 n 欄、每格 w
static func grid_cell_w(w: float, n: int) -> float:
	return floorf(w * n / grid_cols(n))


## 購買鈕：金幣圖示＋數字，不寫「金幣／coins／monedas」（各語言一樣寬）。
## 2026-12-28 統一：買得起＝橘色，金幣不夠＝米色。黃色只留給「賣出」；商店架上、營地木架的白紙牌是標價，不是購買鈕
static func price_button(price: int, min_size: Vector2) -> Button:
	var enough: bool = SaveData.store.gold() >= price
	var b := button("", min_size, ACCENT if enough else PANEL)
	b.add_child(price_tag(price, 22, ink_for(ACCENT) if enough else DIM))
	return b


## 金幣圖示＋數字（置中的一小排；放進按鈕或卡片裡）
static func price_tag(price: int, fs: int = 20, color: Color = TEXT) -> Control:
	var cc := CenterContainer.new()
	cc.set_anchors_preset(Control.PRESET_FULL_RECT)
	cc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ic := TextureRect.new()
	ic.texture = load("res://scripts/ui/pixel_ui.gd").icon_scaled("coin", 24)
	ic.stretch_mode = TextureRect.STRETCH_KEEP_CENTERED
	ic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(ic)
	var l := label(load("res://scripts/core/scoring.gd").comma(price), fs, color)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.add_child(l)
	cc.add_child(h)
	return cc


## 縮字的下限（2026-12-08 開發者：「縮字設下限，到下限就換行，不要裁切」）
const FIT_FLOOR := 16


## 單行標籤放不下時縮小字級（最小 min_fs），放得下時回到原本（放大後）的字級。文字常變的資訊列用
static func fit_label(l: Label, min_fs: int = 14) -> void:
	if l.size.x < 1.0:
		return
	var room := l.size.x - 4.0 - l.get_theme_stylebox("normal").get_minimum_size().x  # 有底板的標籤要扣掉內距
	if not l.has_meta("_fs_base"):
		l.set_meta("_fs_base", l.get_theme_font_size("font_size"))
	var fs := body_fs(int(l.get_meta("_fs_base")))
	var floor_fs := mini(fs, maxi(min_fs, FIT_FLOOR))
	while fs > floor_fs and font_at(l, fs).get_string_size(l.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > room:
		fs -= 1
	if fs != l.get_theme_font_size("font_size"):
		set_fit_fs(l, fs)
	# 縮到下限還放不下：換行（最多兩行），不裁切
	if l.autowrap_mode == TextServer.AUTOWRAP_OFF and font_at(l, fs).get_string_size(l.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > room:
		l.custom_minimum_size.x = maxf(l.custom_minimum_size.x, l.size.x)
		l.clip_text = false
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.max_lines_visible = 2


## 窄格子裡的名稱（家具、時裝、寵物、貼紙…）：放不下先縮小字級，縮到 min_fs 還放不下才截斷加「…」。
## 只設 clip_text 的置中標籤會把頭尾都切掉（英文「lessage in a bottl」），2026-11-25 全盤檢查時統一改用這個
static func fit_clip(l: Label, min_fs: int = 13) -> void:
	l.clip_text = true
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l.resized.connect(func(): fit_label(l, min_fs))


## 按鈕文字放不下就縮小字級、還是放不下就截斷加「…」，不要把整排或整頁撐寬
## （英文、西班牙文字比較長；2026-11-25 從主頁小按鈕搬來共用）。排版完才知道真正寬度，所以掛在 resized
## narrow = true：左右內距縮到 NARROW_PAD（2026-12-03 全盤檢查：一排四、五顆的分頁按鈕，
## 原本左右各留 18 像素，西文「Mascotas」、英文「Campfire dishes」被縮到看不清楚）
const NARROW_PAD := 9.0


static func fit_button(b: Button, min_fs: int = 14, narrow := false) -> void:
	b.clip_text = true
	b.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	if narrow:
		b.set_meta("_narrow", true)
		# 像素模式會在按鈕進畫面樹後換掉樣式（theme_changed），換完要再縮一次內距、重算字級
		b.theme_changed.connect(func() -> void:
			if is_instance_valid(b) and b.is_inside_tree():
				_fit_button_now(b, min_fs))
	b.resized.connect(_fit_button_now.bind(b, min_fs))


## 把按鈕各狀態樣式的左右內距縮到 NARROW_PAD（只在比它大時才換，避免 theme_changed 無限迴圈）
static func _narrow_now(b: Button) -> void:
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		var sb := b.get_theme_stylebox(st)
		if sb == null or sb.get_margin(SIDE_LEFT) <= NARROW_PAD + 0.5:
			continue
		var d: StyleBox = null
		if sb is StyleBoxFlat and load("res://scripts/ui/pixel_person.gd").enabled:
			d = pixel_box(sb, 2, st == "pressed")  # 像素模式：直接換成像素框，不然選中的按鈕會留著平滑圓角（2026-12-15）
		if d == null:
			d = sb.duplicate()
		d.content_margin_left = NARROW_PAD
		d.content_margin_right = NARROW_PAD
		b.add_theme_stylebox_override(st, d)


static func _fit_button_now(b: Button, min_fs: int) -> void:
	if not is_instance_valid(b) or b.size.x < 1.0:
		return
	if b.has_meta("_narrow"):
		_narrow_now(b)
	if not b.has_meta("_fs_base"):
		b.set_meta("_fs_base", b.get_theme_font_size("font_size"))
	var sb := b.get_theme_stylebox("normal")
	var room := b.size.x - sb.get_margin(SIDE_LEFT) - sb.get_margin(SIDE_RIGHT) - 4.0
	if b.icon:
		room -= b.icon.get_width() + b.get_theme_constant("h_separation")
	var fs := body_fs(int(b.get_meta("_fs_base")))
	var floor_fs := mini(fs, maxi(min_fs, FIT_FLOOR))
	while fs > floor_fs and font_at(b, fs).get_string_size(b.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > room:
		fs -= 1
	if fs != b.get_theme_font_size("font_size"):
		set_fit_fs(b, fs)
	# 縮到下限還放不下：按鈕文字換行（按鈕會長高），不裁切
	if b.autowrap_mode == TextServer.AUTOWRAP_OFF and font_at(b, fs).get_string_size(b.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > room:
		b.custom_minimum_size.x = maxf(b.custom_minimum_size.x, b.size.x)
		b.clip_text = false
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART


## 整頁檢查：沒設換行、但文字比 max_w 寬的標籤和按鈕改成自動換行（在橫排裡的順便撐滿剩下的寬度），
## 英文、日文、西文比中文長很多，不換行會把整頁撐寬（2026-11-26 每日挑戰、圖鑑頁破圖）。頁面建好後呼叫
static func wrap_long(n: Node, max_w: float) -> void:
	if not is_instance_valid(n) or n.is_queued_for_deletion():
		return
	var txt := ""
	var can := false
	if n is Label:
		var l := n as Label
		can = l.autowrap_mode == TextServer.AUTOWRAP_OFF and not l.clip_text
		txt = l.text
	elif n is Button:
		var b := n as Button
		can = b.autowrap_mode == TextServer.AUTOWRAP_OFF and not b.clip_text
		txt = b.text
	if can and txt != "":
		var c := n as Control
		var fs := c.get_theme_font_size("font_size")
		var f := font_at(c, fs)
		var w := 0.0
		for ln in txt.split("\n"):
			w = maxf(w, f.get_string_size(ln, HORIZONTAL_ALIGNMENT_LEFT, -1, body_fs(fs)).x)
		if w > max_w:
			if c is Label:
				(c as Label).autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			else:
				(c as Button).autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			if c.get_parent() is HBoxContainer:
				c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for ch in n.get_children():
		wrap_long(ch, max_w)


## 自己畫字（draw_string）時的字級：像素模式下小字一樣放大
static func body_fs(fs: int) -> int:
	return fs + TEXT_BUMP if _tree_hooked and fs < PIXEL_MIN else fs


static func _pick_text_font(c: Control) -> void:
	if not is_instance_valid(c) or not c.is_inside_tree():
		return
	var rich := c is RichTextLabel
	var size_key := "normal_font_size" if rich else "font_size"
	var small := int(c.get_meta("_fs_base", c.get_theme_font_size(size_key))) < PIXEL_MIN and not ONE_FONT
	var keys: Array = ["normal_font", "bold_font"] if rich else ["font"]
	# 用 meta 記住「這個覆寫是我們加的」：換語言後 body_font() 是新的字型物件，舊的覆寫也要換掉
	# （2026-11-25 修：原本比對 == body_font()，換語言後認不出舊覆寫，小字一直留著前一個語言的字型）
	# 先設好 meta 再改覆寫：改覆寫會觸發 theme_changed 又呼叫回這裡，meta 晚設會無限遞迴
	# （2026-11-26 修：英文商店「小屋」分頁堆疊溢位、捲動卡頓）
	var mine: bool = c.get_meta("_body_font", false)
	if small and (mine or not c.has_theme_font_override(keys[0])):
		c.set_meta("_body_font", true)
		for k in keys:
			if not c.has_theme_font_override(k) or c.get_theme_font(k) != body_font():
				c.add_theme_font_override(k, body_font())
	elif mine:
		c.set_meta("_body_font", false)
		for k in keys:
			c.remove_theme_font_override(k)


## 這個字級實際會用的字型：像素模式下小於 PIXEL_MIN 會換成內文字型（比像素字寬），量文字寬度要用這個
static func font_at(c: Control, fs: int) -> Font:
	if ONE_FONT and not c.has_theme_font_override("font"):
		return font()
	if _tree_hooked and c.get_meta("_body_font", false):
		return body_font()  # 小字放大後字級可能 ≥ PIXEL_MIN，但仍是內文字型
	if _tree_hooked and not c.has_theme_font_override("font"):
		# 用原本的字級判斷（_pick_text_font 也是看原本字級決定換不換內文字型）：縮小字級後仍是像素字型，
		# 用目前字級判斷會拿較窄的內文字型量寬度，量起來放得下、實際畫出來被截斷（2026-11-25「營火之…」）
		return body_font() if int(c.get_meta("_fs_base", fs)) < PIXEL_MIN else font()
	return c.get_theme_font("font")


static var _retired: Array[Font] = []


## 切換語言後重設字型（日文要換 JP 字型）
static func reset_font() -> void:
	# 舊字型先留著不釋放：畫面上還有文字排版快取指著舊字型，馬上釋放會噴 "fd is null"（換語言只會發生幾次，留著不占多少記憶體）
	for f in [_font, _body_font]:
		if f:
			_retired.append(f)
	_font = null
	_body_font = null
	if _theme:
		_theme.default_font = font()


## 按鈕／卡片上的字色：淺色底用深咖啡、深色底用白色
static func ink_for(c: Color) -> Color:
	return TEXT if c.get_luminance() > 0.6 else Color("#fffaf0")


static func theme() -> Theme:
	if _theme:
		return _theme
	var t := Theme.new()
	t.default_font = font()
	t.default_font_size = 30
	var pxm: bool = load("res://scripts/ui/pixel_person.gd").enabled
	for st in ["normal", "hover", "pressed", "disabled"]:
		t.set_stylebox(st, "Button", pixel_box(_key(PANEL, st), 2, st == "pressed") if pxm else _key(PANEL, st))
	t.set_stylebox("focus", "Button", StyleBoxEmpty.new())
	for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		t.set_color(c, "Button", TEXT)
	t.set_color("font_disabled_color", "Button", DIM)
	t.set_color("font_color", "Label", TEXT)
	# 輸入框：紙片樣式
	var le := _box(PANEL, 16)
	le.border_color = LINE
	le.set_border_width_all(3)
	var le_box: StyleBox = pixel_box(le, 0, false) if pxm else le
	# 2026-11-25 開發者：「兌換碼輸入時不知道有沒有點擊到」——點到（正在輸入）時改成淡黃底＋橘色粗框
	var lf := _box(Color("#fff6dc"), 16)
	lf.border_color = ACCENT
	lf.set_border_width_all(5)
	var le_focus: StyleBox = pixel_box(lf, 0, false) if pxm else lf
	t.set_stylebox("normal", "LineEdit", le_box)
	t.set_stylebox("focus", "LineEdit", le_focus)
	t.set_color("caret_color", "LineEdit", ACCENT)
	t.set_constant("caret_width", "LineEdit", 4)
	t.set_stylebox("read_only", "LineEdit", le_box)
	t.set_color("font_color", "LineEdit", TEXT)
	t.set_color("font_placeholder_color", "LineEdit", DIM)
	t.set_color("font_uneditable_color", "LineEdit", TEXT)
	t.set_color("default_color", "RichTextLabel", TEXT)
	# 捲軸細一點、木頭色
	var grab := StyleBoxFlat.new()
	grab.anti_aliasing = false  # 像素風：不要平滑邊緣
	grab.bg_color = WOOD
	grab.set_corner_radius_all(0 if pxm else 6)
	t.set_stylebox("grabber", "VScrollBar", grab)
	t.set_stylebox("grabber_highlight", "VScrollBar", grab)
	t.set_stylebox("grabber_pressed", "VScrollBar", grab)
	var track := StyleBoxFlat.new()
	track.anti_aliasing = false  # 像素風：不要平滑邊緣
	track.bg_color = Color(0, 0, 0, 0.05)
	track.set_corner_radius_all(6)
	t.set_stylebox("scroll", "VScrollBar", track)
	_theme = t
	return t


static func _box(c: Color, radius: int = 18) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = c
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = 18
	sb.content_margin_right = 18
	sb.content_margin_top = 12
	sb.content_margin_bottom = 12
	return sb


## 實體按鍵樣式：底部厚邊（較深色），按下時厚邊變薄、內容往下沉
static func _key(c: Color, state: String) -> StyleBoxFlat:
	var face := c
	if state == "hover":
		face = c.lightened(0.06)
	elif state == "disabled":
		face = c.lerp(BG2, 0.6)
	var sb := _box(face, 22)
	var edge := c.darkened(0.28) if c.get_luminance() < 0.8 else LINE.darkened(0.12)
	sb.border_color = edge
	sb.border_width_left = 2
	sb.border_width_right = 2
	sb.border_width_top = 2
	sb.border_width_bottom = 2 if state == "pressed" else 7
	if state == "pressed":
		sb.content_margin_top = 17
		sb.content_margin_bottom = 7
	sb.shadow_color = Color(0.35, 0.22, 0.08, 0.10 if state != "pressed" else 0.05)
	sb.shadow_size = 6
	sb.shadow_offset = Vector2(0, 4)
	sb.anti_aliasing = false
	return sb


static func button(text: String, min_size: Vector2 = Vector2(0, 84), color: Color = PANEL) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = min_size
	if color != PANEL:
		for st in ["normal", "hover", "pressed", "disabled"]:
			b.add_theme_stylebox_override(st, _key(color, st))
		var ink := ink_for(color)
		for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
			b.add_theme_color_override(c, ink)
	_add_press_feel(b)
	return b


## 開關（2026-12-15）：像素小開關，綠色靠右 = 開、米色靠左 = 關，不用再寫「開」「關」
static func switch_button(on: bool) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(104, 60)
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	for st in ["normal", "hover", "pressed", "disabled", "focus"]:
		b.add_theme_stylebox_override(st, StyleBoxEmpty.new())
	b.draw.connect(func() -> void:
		var ink: Color = load("res://scripts/ui/pixel_ui.gd").INK
		var face := GOOD if on else Color("#d9c9a8")
		var r := Rect2(4, 8, b.size.x - 8, b.size.y - 16)
		_notched(b, r, ink)
		_notched(b, r.grow(-4), face)
		b.draw_rect(Rect2(r.position + Vector2(8, 4), Vector2(r.size.x - 16, 4)), face.darkened(0.18))
		var k := Rect2(r.end.x - 48 if on else r.position.x - 4, 4, 52, b.size.y - 8)
		_notched(b, k, ink)
		_notched(b, k.grow(-4), Color("#fffaf0"))
		b.draw_rect(Rect2(k.position.x + 8, k.end.y - 12, k.size.x - 16, 4), Color("#d8c3a0"))
		for i in 2:
			b.draw_rect(Rect2(k.position.x + 18 + i * 12, k.position.y + 16, 4, k.size.y - 36), ink))
	_add_press_feel(b)
	return b


## 四個角各缺一格的像素方塊
static func _notched(ci: CanvasItem, r: Rect2, c: Color) -> void:
	ci.draw_rect(Rect2(r.position + Vector2(4, 0), r.size - Vector2(8, 0)), c)
	ci.draw_rect(Rect2(r.position + Vector2(0, 4), r.size - Vector2(0, 8)), c)


## 按下微縮、放開彈回
static func _add_press_feel(b: Control) -> void:
	b.resized.connect(func(): b.pivot_offset = b.size * 0.5)
	if b is BaseButton:
		b.button_down.connect(func(): b.create_tween().tween_property(b, "scale", Vector2(0.96, 0.96), 0.06))
		b.pressed.connect(func(): Sfx.play("button"))
		b.button_up.connect(func(): b.create_tween().tween_property(b, "scale", Vector2.ONE, 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT))


## 空間小的地方用短版翻譯（2026-11-30：外文太長會被自動縮到看不清楚）：翻譯檔有「key#短」就用它，沒有就用原本的翻譯
static func short(key: String) -> String:
	var t := String(TranslationServer.translate(key + "#短"))
	return String(TranslationServer.translate(key)) if "#" in t else t


static func label(text: String, size: int = 30, color: Color = TEXT, align: int = HORIZONTAL_ALIGNMENT_CENTER) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.horizontal_alignment = align
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return l


## 卡片裡「圖示＋文字」整組置中（2026-11-23 開發者要求主頁元素置中）；
## 卡片太窄、文字放不下時退回文字填滿右邊並裁切，不會超出卡片
static func center_group(box: Control, row: HBoxContainer, text_col: VBoxContainer) -> void:
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	text_col.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	for l in text_col.get_children():
		if l is Label:
			l.clip_text = false
	box.resized.connect(func():
		var room := box.size.x - row.offset_left + row.offset_right
		if room < 1.0:
			return  # 還沒排版
		# 其他圖示與間距
		var others := 0.0
		var sep := row.get_theme_constant("separation")
		for ch in row.get_children():
			if ch != text_col and ch is Control and ch.visible:
				others += ch.get_combined_minimum_size().x + sep
		# 文字放不下時先縮小字級（最多小 FIT_SHRINK），還是放不下才裁切（2026-11-25 英文、西班牙文標題太長）
		var shrink := 0
		var text_w := _group_text_width(text_col, shrink)
		while others + text_w > room and shrink < FIT_SHRINK:
			shrink += 2
			text_w = _group_text_width(text_col, shrink)
		for l in text_col.get_children():
			if l is Label:
				set_fit_fs(l, int(l.get_meta("base_fs")) - shrink)
		var fits := others + text_w <= room
		text_col.size_flags_horizontal = Control.SIZE_SHRINK_CENTER if fits else Control.SIZE_EXPAND_FILL
		text_col.custom_minimum_size.x = text_w if fits else 0.0  # 有些標籤設了省略號，最小寬度是 0，要明確給寬度
		for l in text_col.get_children():
			if l is Label:
				l.clip_text = not fits)


const FIT_SHRINK := 10


## 一組標籤裡最寬的那行（字級各自縮小 shrink），量原本文字不受裁切影響
static func _group_text_width(text_col: VBoxContainer, shrink: int) -> float:
	var w := 0.0
	for l in text_col.get_children():
		if l is Label:
			if not l.has_meta("base_fs"):
				l.set_meta("base_fs", l.get_theme_font_size("font_size"))
			var fs: int = int(l.get_meta("base_fs")) - shrink
			var f: Font = font_at(l, fs)
			w = maxf(w, ceilf(f.get_string_size(l.text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x) + 2.0)
	return w


## 紙卡片（奶油底、細邊線、柔和陰影）
static func card_style(color: Color = PANEL, radius: int = 24) -> StyleBoxFlat:
	var sb := _box(color, radius)
	sb.border_color = LINE
	sb.set_border_width_all(3)
	sb.shadow_color = Color(0.35, 0.22, 0.08, 0.12)
	sb.shadow_size = 10
	sb.shadow_offset = Vector2(0, 5)
	sb.content_margin_left = 24
	sb.content_margin_right = 24
	sb.content_margin_top = 20
	sb.content_margin_bottom = 20
	return sb


## 安全區域（瀏海、底部手勢列），回傳 Vector2(上, 下) 以畫面座標計
static func safe_insets(ctrl: Control) -> Vector2:
	if not OS.has_feature("mobile"):
		return Vector2.ZERO
	var safe := DisplayServer.get_display_safe_area()
	var win := DisplayServer.window_get_size()
	if win.y <= 0 or safe.size.y <= 0:
		return Vector2.ZERO
	var scale := ctrl.get_viewport_rect().size.y / float(win.y)
	return Vector2(maxf(0.0, safe.position.y * scale), maxf(0.0, (win.y - safe.end.y) * scale))


## 紙張背景（奶油色＋細小纖維點，固定種子所以每次都一樣）
static func background(parent: Control) -> Control:
	var bg: Control = load("res://scripts/ui/paper_bg.gd").new()
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(bg)
	return bg


## 勝利 / 失敗彈窗。buttons: [[文字, Callable, 顏色], ...]
static func overlay(parent: Control, title: String, body: String, title_color: Color, buttons: Array, extra: Control = null) -> Control:
	var root := ColorRect.new()
	root.color = Color(0.25, 0.16, 0.06, 0.45)
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	parent.add_child(root)
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(center)
	var panel := PanelContainer.new()
	var pb: StyleBox = card_style(PANEL, 32)
	pb.content_margin_left = 36
	pb.content_margin_right = 36
	pb.content_margin_top = 32
	pb.content_margin_bottom = 32
	var boarded: bool = load("res://scripts/ui/pixel_ui.gd").on()
	var kind: String = load("res://scripts/ui/sign_board.gd").take(parent)
	if boarded:
		pb = StyleBoxEmpty.new()
		pb.content_margin_left = 36
		pb.content_margin_right = 36
		pb.content_margin_top = load("res://scripts/ui/sign_board.gd").TOP[kind]
		pb.content_margin_bottom = 32
	panel.add_theme_stylebox_override("panel", pb)
	panel.custom_minimum_size = Vector2(580, 0)
	center.add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 26 if boarded else 20)
	panel.add_child(v)
	if boarded:
		load("res://scripts/ui/sign_board.gd").dress(panel, v, kind)
		title_color = Color("#3a2414") if title_color in [ACCENT, TEXT] else title_color.darkened(0.35)
	var tl := label(no_orphan(title), 46, title_color)
	tl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	tl.custom_minimum_size = Vector2(508, 0)
	v.add_child(tl)
	if extra:
		var cc := CenterContainer.new()
		cc.add_child(extra)
		v.add_child(cc)
	if body != "":
		var b := label(no_orphan(body), 26, DIM)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.custom_minimum_size = Vector2(508, 0)
		v.add_child(b)
	for spec in buttons:
		if spec[0] is Array:  # 一排小按鍵
			v.add_child(load("res://scripts/ui/win_card.gd").key_row(spec, 508.0))
			continue
		var btn := button(String(spec[0]), Vector2(0, 88), spec[2] if spec.size() > 2 else PANEL)
		btn.pressed.connect(spec[1])
		if boarded:
			load("res://scripts/ui/sign_board.gd").key(btn, spec[2] if spec.size() > 2 else PANEL)
			btn.set_meta("sign_key", true)
		v.add_child(btn)
	_fit_overlay(parent, panel, v)
	# 彈出：淡入＋卡片從小彈到原尺寸
	root.modulate.a = 0.0
	panel.pivot_offset = Vector2(290, 200)
	panel.scale = Vector2(0.9, 0.9)
	var tw := root.create_tween().set_parallel(true)
	tw.tween_property(root, "modulate:a", 1.0, 0.18)
	tw.tween_property(panel, "scale", Vector2.ONE, 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	return root


## 內容太多、卡片比畫面高時（2026-12-17：過關同時拿到貼紙、解鎖、頭目獎金）：間距和按鈕收一點，最下面的按鈕才不會跑出畫面
static func _fit_overlay(parent: Control, panel: PanelContainer, v: VBoxContainer) -> void:
	await parent.get_tree().process_frame
	if not is_instance_valid(panel) or panel.size.y <= parent.size.y - 24.0:
		return
	var roofed := panel.get_theme_stylebox("panel") is StyleBoxEmpty
	v.add_theme_constant_override("separation", 24 if roofed else 12)
	var pb: StyleBox = panel.get_theme_stylebox("panel").duplicate()
	pb.content_margin_top = 56 if roofed else 18
	pb.content_margin_bottom = 18
	panel.add_theme_stylebox_override("panel", pb)
	for c in v.get_children():
		if c is Button:
			c.custom_minimum_size.y = 70
	panel.reset_size()
	# 還是太高（外文折行多）：整張等比縮小，最下面的按鈕才不會被切掉（2026-12-19）
	await parent.get_tree().process_frame
	if not is_instance_valid(panel) or panel.size.y <= parent.size.y - 24.0:
		return
	var center: Control = panel.get_parent()
	center.pivot_offset = Vector2(center.size.x * 0.5, 0)
	center.scale = Vector2.ONE * ((parent.size.y - 24.0) / panel.size.y)
	center.position.y = 12.0


## 新貼紙通知（依序顯示）
static func announce_stickers(parent: Control, ids: Array) -> void:
	var k := 0
	for id in ids:
		if load("res://scripts/core/achievements.gd").find(String(id)).is_empty():
			continue
		var sid := String(id)
		if parent.has_method("queue_tip"):  # 主頁、營地：跟其他提示一起排隊
			parent.queue_tip("sticker:" + sid, func() -> void: _sticker_toast(parent, sid))
			continue
		parent.get_tree().create_timer(0.3 + k * 1.8).timeout.connect(func(): if is_instance_valid(parent): _sticker_toast(parent, sid))
		k += 1


## 一列「貼紙圖＋獲得貼紙「…」！」，一次拿到好幾張也只佔一列；沒有貼紙回傳 null
static func sticker_row(ids: Array, fs: int = 26, color: Color = Color("#fff6e6")) -> Control:
	var names: Array[String] = []
	var known: Array[String] = []
	for id in ids:
		var a: Dictionary = load("res://scripts/core/achievements.gd").find(String(id))
		if not a.is_empty():
			known.append(String(id))
			names.append(String(TranslationServer.translate(a["name"])))
	if known.is_empty():
		return null
	if known.size() > 2:  # 三張以上：圖排一排（放不下就換行），下面只寫張數，不然字會被擠成直的一長條（2026-12-23）
		var col := VBoxContainer.new()
		col.add_theme_constant_override("separation", 6)
		var flow := HFlowContainer.new()
		flow.alignment = FlowContainer.ALIGNMENT_CENTER
		flow.custom_minimum_size.x = 480
		flow.add_theme_constant_override("h_separation", 10)
		for sid in known:
			flow.add_child(_sticker_art(sid))
		col.add_child(flow)
		col.add_child(label(String(TranslationServer.translate("獲得 %d 張貼紙！")) % known.size(), fs, color))
		return col
	var v := HBoxContainer.new()
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 12)
	for sid in known:
		v.add_child(_sticker_art(sid))
	var l := label(no_orphan(String(TranslationServer.translate("獲得貼紙「%s」！")) % "、".join(names)), fs, color)
	if known.size() > 1:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = 508 - known.size() * 70
	v.add_child(l)
	return v


static func _sticker_art(sid: String) -> Control:
	var art := Control.new()
	art.custom_minimum_size = Vector2(58, 54)
	art.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	art.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	art.draw.connect(func(): load("res://scripts/ui/pixel_stickers.gd").draw(art, sid, Rect2(Vector2.ZERO, art.size), false, -6.0))
	return art


## 拿到貼紙：貼在畫面最上面，從小彈大（不蓋住畫面中間的內容與按鈕）
static func _sticker_toast(parent: Control, id: String) -> void:
	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel", _box(Color(0.29, 0.2, 0.12, 0.92), 24))
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.set_meta("tip", true)
	panel.add_child(sticker_row([id]))
	parent.add_child(panel)
	panel.reset_size()
	panel.position = Vector2((parent.size.x - panel.size.x) * 0.5, safe_insets(parent).x + 16.0)
	panel.pivot_offset = panel.size * 0.5
	panel.scale = Vector2(0.4, 0.4)
	var tw := panel.create_tween()
	tw.tween_property(panel, "scale", Vector2.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(1.3)
	tw.tween_property(panel, "modulate:a", 0.0, 0.3)
	tw.tween_callback(panel.queue_free)


## 畫面中央偏上短暫顯示一行提示文字
## 中文斷行：最後一行不要只剩一兩個字（見 scripts/core/line_break.gd）
static func no_orphan(text: String) -> String:
	return load("res://scripts/core/line_break.gd").no_orphan(text)


## top = true：貼在畫面最上面（結算視窗開著時用，不蓋住像素畫和按鈕）
static func toast(parent: Control, text: String, seconds: float = 2.0, top: bool = false) -> void:
	var panel := PanelContainer.new()
	var PU = load("res://scripts/ui/pixel_ui.gd")
	var sb: StyleBox = PU.tip_box() if PU.on() else _box(Color(0.29, 0.2, 0.12, 0.92), 20)
	panel.add_theme_stylebox_override("panel", sb)
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l := label(no_orphan(text), 26, Color("#fff6e6"))
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size = Vector2(minf(560.0, parent.size.x - 80), 0)
	panel.add_child(l)
	parent.add_child(panel)
	panel.reset_size()
	panel.position = Vector2((parent.size.x - panel.size.x) * 0.5, safe_insets(parent).x + 16.0 if top else parent.size.y * 0.32)
	# 前一條還在就排在它下面，不要疊在一起（2026-12-30）；同一句、或已經有三條，就把舊的收掉
	var live := parent.get_children().filter(func(c: Node) -> bool: return c != panel and c.has_meta("toast") and c.get_meta("toast") == top and not c.is_queued_for_deletion())
	var others := live.filter(func(c: Node) -> bool: return c.get_meta("said") != text)
	for c: Control in live:
		if not c in others or others.size() > 2:
			c.queue_free()
		else:
			panel.position.y = maxf(panel.position.y, c.position.y + c.size.y + 8.0)
	panel.set_meta("toast", top)
	panel.set_meta("tip", true)
	panel.set_meta("said", text)
	var tw := panel.create_tween()
	tw.tween_interval(seconds)
	tw.tween_property(panel, "modulate:a", 0.0, 0.3)
	tw.tween_callback(panel.queue_free)


static func vibrate(ms: int) -> void:
	if OS.has_feature("mobile") and SaveData.vibration_on():
		Input.vibrate_handheld(ms)
