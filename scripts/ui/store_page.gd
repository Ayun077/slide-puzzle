extends RefCounted
## 商店頁（模擬版儲值）。由主選單建立：StorePage.new(menu).show()
## 版面（2026-11-24 起分頁，不用一路往下滑）：上方一排分類按鈕，只列出目前分類的商品
## - 推薦：新手禮包、移除廣告、季節通行證、金幣、恢復購買／說明
## - 道具：單項道具、道具包
## - 寵物
## - 小屋：小屋擴建、小屋主題
## - 造型：方塊造型、相框造型、工具盤造型
## - 音樂：方塊音色、唱片

const Ui = preload("res://scripts/ui/ui.gd")
const Products = preload("res://scripts/core/products.gd")
const Scoring = preload("res://scripts/core/scoring.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const SkinPreview = preload("res://scripts/ui/skin_preview.gd")
const ABoardView = preload("res://scripts/ui/a_board_view.gd")
const PixelUi = preload("res://scripts/ui/pixel_ui.gd")
const Release = preload("res://scripts/core/release.gd")

## 分類：[代號, 按鈕文字]
const TABS := [["featured", "推薦"], ["items", "道具"], ["pets", "寵物"], ["cabin", "小屋"], ["looks", "造型"], ["music", "音樂"]]

static var tab := "featured"  # 目前的分類（離開商店再回來仍停在上次的分類）

var m  # 主選單
var _list: VBoxContainer
var _scroll_y := 0


func _init(menu) -> void:
	m = menu


func show() -> void:
	if not Release.IAP and tab == "featured":
		tab = "items"  # 精簡版沒有「推薦」分頁（裡面都是花真錢的商品）
	if PixelUi.on() and tab != "featured":  # 2026-12-26：滿版的店（貨架、櫃檯）；只有花真錢的「推薦」還用下面的卡片
		load("res://scripts/ui/store_scene.gd").new(m).open(self)
		return
	var keep := _scroll_y
	m._clear()
	m._back_cb = m.show_main
	m._show_tabs("store")
	m._content.add_theme_constant_override("separation", 14)
	var top := HBoxContainer.new()
	var back := Ui.button(tr("‹ 返回"), Vector2(150, 76))
	back.pressed.connect(m.show_main)
	top.add_child(back)
	var t := Ui.label(tr("商店"), 34)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(t)
	var ask := Ui.button("？", Vector2(76, 76))  # 2026-12-14 開發者：文字太多 → 分類副標、商品介紹收掉，規則放這裡
	ask.pressed.connect(_store_rules)
	top.add_child(ask)
	top.add_child(m._coin_badge())
	m._content.add_child(top)
	if PixelUi.on():  # 2026-11-25：像素介面像一間店：紅白遮雨棚＋木頭貨架上的分類牌
		m._content.add_child(load("res://scripts/ui/page_deco.gd").awning(56))
		var shelf := PanelContainer.new()
		shelf.add_theme_stylebox_override("panel", PixelUi.box(PixelUi.WOOD, "wood", 1))
		shelf.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		shelf.add_child(_tab_bar())
		m._content.add_child(shelf)
	else:
		m._content.add_child(_tab_bar())
	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.get_v_scroll_bar().value_changed.connect(func(v: float): _scroll_y = int(v))
	m._content.add_child(scroll)
	_list = VBoxContainer.new()
	_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_list.add_theme_constant_override("separation", 16)
	scroll.add_child(_list)
	var st = SaveData.store
	match tab:
		"items":
			var items := HBoxContainer.new()
			items.add_theme_constant_override("separation", 12)
			for p in Products.GOLD_ITEMS:
				items.add_child(_gold_item_card(p))
			_list.add_child(items)
			if Release.IAP:
				_list.add_child(_wide_card("items_pack", _grant_chips("items_pack"), "items"))
		"pets":
			var bosses := []
			for p in Products.PETS:
				if p.has("boss"):
					if Products.boss_pet_open(SaveData.store, String(p["id"])):
						bosses.append(p)
					continue
				var card := _goods_card(p, "pet")
				if card.get_child_count() == 0:  # 還沒拿到的兌換碼／套組限定：不佔位置（不然頭目夥伴上面會空一大段）
					card.free()
					continue
				_list.add_child(card)
			# 頭目夥伴（2026-11-27）：打倒過的頭目才列出來
			if not bosses.is_empty():
				_section(tr("頭目夥伴"))
			for p in bosses:
				_list.add_child(_goods_card(p, "pet"))
		"cabin":
			_section(tr("小屋擴建"))
			for p in Products.EXPANSIONS:
				_list.add_child(_goods_card(p, "expansion"))
			_section(tr("小屋主題"))
			for p in Products.THEMES:
				_list.add_child(_goods_card(p, "theme"))
		"looks":
			_section(tr("方塊造型"))
			for p in Products.SKINS:
				_list.add_child(_goods_card(p, "skin"))
			_section(tr("相框造型"))
			for p in Products.FRAMES:
				_list.add_child(_goods_card(p, "frame"))
			_section(tr("工具盤造型"))
			for p in Products.TRAYS:
				_list.add_child(_goods_card(p, "tray"))
		"music":
			_section(tr("唱片"))
			for p in Products.RECORDS:
				_list.add_child(_goods_card(p, "record"))
			_section(tr("方塊音色"))
			for p in Products.SOUNDS:
				_list.add_child(_goods_card(p, "sound"))
		_:
			if Products.can_buy(st, "starter"):
				_list.add_child(_starter_card())
			if Products.can_buy(st, "no_ads"):
				_list.add_child(_wide_card("no_ads", tr("關卡之間不再有廣告"), "noads"))
			if Products.can_buy(st, "pass"):
				_list.add_child(_wide_card("pass", tr("這個月多一條獎勵線"), "star"))
			# 2026-11-26：限定套組（寵物金幣買不到）、開發者贊助包
			var limited := []
			for id in ["bundle_snowfox", "bundle_sakura"]:
				if Products.can_buy(st, id):
					limited.append(id)
			if not limited.is_empty():
				_section(tr("限定套組"))
				for id in limited:
					_list.add_child(_wide_card(id, _grant_chips(id), _pet_preview(String(Products.find(id)["grant"]["pet"]))))
			if Products.can_buy(st, "supporter"):
				_section(tr("支持開發者"))
				_list.add_child(_wide_card("supporter", _grant_chips("supporter"), load("res://scripts/ui/item_icon.gd").make("dev_statue", 84)))
			_section(tr("金幣"))
			var coins := HBoxContainer.new()
			coins.add_theme_constant_override("separation", 12)
			for id in ["coins_m", "coins_l"]:
				coins.add_child(_coin_card(id))
			_list.add_child(coins)
			var restore := Ui.button(tr("恢復購買"), Vector2(0, 70))
			restore.pressed.connect(_restore)
			_list.add_child(restore)
			var note := Ui.label((tr("測試版：不會真的扣款") if Iap.is_mock() else tr("透過 Google Play 付款，數位商品購買後無法退款")), 18, Ui.DIM)
			note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			_list.add_child(note)
	if keep > 0:
		(func(): scroll.scroll_vertical = keep).call_deferred()


## 上方的分類按鈕：目前的分類用醒目色，其他用一般底色
func _tab_bar() -> Control:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	for t in TABS:
		var id := String(t[0])
		if id == "featured" and not Release.IAP:
			continue
		var b := Ui.button(tr(String(t[1])), Vector2(0, 64), Ui.ACCENT if id == tab else Ui.PANEL)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.add_theme_font_size_override("font_size", 22)
		Ui.fit_button(b, 12, true)  # 西文「Mascotas」等較長：內距縮小、再縮字，不撐寬整頁
		b.pressed.connect(_switch_tab.bind(id))
		row.add_child(b)
	return row


func _switch_tab(id: String) -> void:
	if id == tab:
		return
	tab = id
	_scroll_y = 0  # 換分類從最上面看起
	show()  # 音效由 Ui.button 播；2026-12-15 以前這裡又多播一聲，兩個音疊在一起很怪


func _section(title: String, sub: String = "") -> void:
	if PixelUi.on():  # 2026-11-25：像素介面的分類標題是木頭招牌
		_list.add_child(load("res://scripts/ui/page_deco.gd").banner(title, "coin", sub))
		return
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 12)
	h.add_child(Ui.label(title, 28, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	if sub != "":
		var s := Ui.label(sub, 20, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		s.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART  # 外文說明較長：換行，不撐寬整頁
		s.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		s.size_flags_vertical = Control.SIZE_SHRINK_END
		h.add_child(s)
	_list.add_child(h)


func _card(color: Color = Ui.PANEL) -> PanelContainer:
	var c := PanelContainer.new()
	if PixelUi.on():  # 像素介面：紙卡片（顏色跟著商品）
		c.add_theme_stylebox_override("panel", PixelUi.box(PixelUi.PAPER if color == Ui.PANEL else color.lerp(PixelUi.PAPER, 0.35), "paper"))
		c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	else:
		var cs := Ui.card_style(color, 22)
		cs.set_content_margin_all(16)
		c.add_theme_stylebox_override("panel", cs)
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return c


func _icon(kind: String, px: float) -> Control:
	var ic: Control = load("res://scripts/ui/icon_view.gd").new()
	ic.kind = kind
	ic.custom_minimum_size = Vector2(px, px)
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return ic


func _price_btn(id: String, wide: bool = true, off: int = 0) -> Button:
	var b := Ui.button(Iap.price_label(id), Vector2(0 if wide else 150, 64), Ui.ACCENT)
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(_confirm_money.bind(id))
	if off > 0:
		_deal_fx(b, off)
	return b


## 價格鈕上的折扣（2026-11-25 開發者：「50% OFF 出現在 190 的按鈕上」；後來覺得動態特效太醒目、煩人，改成不會動的小標籤）：
## 按鈕右邊一個半透明白框「50% OFF」
func _deal_fx(b: Button, off: int) -> void:
	var badge := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = Color(1, 1, 1, 0.18)
	sb.border_color = Color(1, 1, 1, 0.7)
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(6)
	sb.content_margin_left = 8
	sb.content_margin_right = 8
	sb.content_margin_top = 0
	sb.content_margin_bottom = 0
	badge.add_theme_stylebox_override("panel", sb)
	badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bl := Ui.label("%d%% OFF" % off, 16, Color.WHITE)
	bl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	badge.add_child(bl)
	b.add_child(badge)
	var place := func() -> void:
		badge.size = badge.get_combined_minimum_size()
		# 按鈕底下有一條按鍵厚度（約 8px），標籤對齊按鍵面的正中間
		badge.position = Vector2(b.size.x - badge.size.x - 14.0, (b.size.y - 8.0 - badge.size.y) / 2.0)
	b.resized.connect(place)
	# 像素介面會在標籤進畫面後換外框，最小尺寸跟著變：每次變了都重新擺
	badge.resized.connect(place)
	badge.minimum_size_changed.connect(place)


# ---------- 新手禮包（主打） ----------

func _starter_card() -> Control:
	var p := Products.find("starter")
	var c := _card(Color("#fde7cf"))
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	c.add_child(v)
	var h := HFlowContainer.new()  # 西文標籤很長：放不下時標籤換到下一行，不撐寬整頁
	h.add_theme_constant_override("v_separation", 6)
	var t := Ui.label(tr(p["name"]), 32, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(t)
	h.add_child(_tag(tr("限購一次"), Ui.DANGER))
	v.add_child(h)
	# 2026-11-25 開發者：「% OFF」（比分開買便宜多少，見 Products.discount_pct）放在價格鈕上
	var off := Products.discount_pct("starter")
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 18)
	var g: Dictionary = p["grant"]  # 內容照 Products 的 grant 寫，改禮包內容不用再改這裡
	var gi: Dictionary = g.get("items", {})
	for spec in [["noads", tr("免插頁廣告")], ["coin", Scoring.comma(int(g.get("gold", 0)))], ["bulb", "×%d" % int(gi.get("hint", 0))], ["undo", "×%d" % int(gi.get("undo", 0))], ["slot", "×%d" % int(gi.get("slot", 0))]]:
		var col := VBoxContainer.new()
		col.add_theme_constant_override("separation", 2)
		col.add_child(_mini_icon(spec[0]))
		col.add_child(Ui.label(spec[1], 18, Ui.TEXT))
		row.add_child(col)
	v.add_child(row)
	v.add_child(_price_btn("starter", true, off))
	return c


func _mini_icon(kind: String) -> Control:
	# 全部用程式繪製的圖示（icon_view.gd）：coin / bulb / undo / slot / noads / bag
	var cc := CenterContainer.new()
	cc.custom_minimum_size = Vector2(64, 60)
	cc.add_child(_icon("bag" if kind == "items" else kind, 58))
	return cc


func _tag(text: String, col: Color) -> Control:
	var l := Ui.label(text, 18, Color("#fffaf0"))
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = false  # 像素風：不要平滑邊緣
	sb.bg_color = col
	sb.set_corner_radius_all(14)
	sb.content_margin_left = 10
	sb.content_margin_right = 10
	sb.content_margin_top = 2
	sb.content_margin_bottom = 2
	l.add_theme_stylebox_override("normal", sb)
	l.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	return l


# ---------- 金幣買單項道具 ----------

func _gold_item_card(p: Dictionary) -> Control:
	var c := _card()
	c.size_flags_horizontal = Control.SIZE_EXPAND_FILL  # 三張卡平分寬度
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	c.add_child(v)
	var ic := CenterContainer.new()
	ic.add_child(_icon({"hint": "bulb", "undo": "undo", "slot": "slot"}[String(p["item"])], 72))
	v.add_child(ic)
	v.add_child(Ui.label(tr(p["name"]), 22, Ui.TEXT))
	v.add_child(Ui.label(tr("目前 %d 個") % SaveData.item_count(String(p["item"])), 18, Ui.DIM))
	var price := int(p["price_gold"])
	var b := Ui.price_button(price, Vector2(0, 60), Ui.PALETTE[2] if SaveData.store.gold() >= price else Ui.PANEL)  # 2026-12-08：金幣圖示＋數字
	b.add_theme_font_size_override("font_size", 20)
	Ui.fit_button(b, 13)  # 西文「240 monedas」三張並排會擠：縮字，不撐寬整頁
	b.pressed.connect(_buy_gold_item.bind(String(p["id"])))
	v.add_child(b)
	return c


## 單項道具便宜又常買，不跳確認視窗，直接扣金幣
func _buy_gold_item(id: String) -> void:
	var p := Products.find(id)
	if SaveData.store.gold() < int(p["price_gold"]):
		Ui.toast(m, tr("金幣不夠，還差 %s") % Scoring.comma(int(p["price_gold"]) - SaveData.store.gold()))
		return
	if Products.buy_with_gold(SaveData.store, id):
		SaveData.save_data()
		Sfx.play("clear")
		show()
		Ui.toast(m, tr("買到了：%s") % tr(p["name"]), 1.2)


# ---------- 橫向卡片：移除廣告、道具包 ----------

## desc = 一句話，或做好的元件（內容圖示列）；icon = 圖示代號，或做好的預覽
func _wide_card(id: String, desc, icon) -> Control:
	var p := Products.find(id)
	var c := _card()
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 14)
	c.add_child(h)
	var ic: Control = icon if icon is Control else _mini_icon(String(icon))
	ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(ic)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var nl := Ui.label(tr(p["name"]), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT)
	nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(nl)
	if desc is Control:
		v.add_child(desc)
	else:
		var d := Ui.label(String(desc), 18, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		v.add_child(d)
	h.add_child(v)
	var b := _price_btn(id, false)
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(b)
	return c


## 商品內容：小圖示＋數量（2026-12-15 開發者：「整個商店文字過多」→ 不再寫成一長句）
func _grant_chips(id: String) -> Control:
	var g: Dictionary = Products.find(id)["grant"]
	var gold := int(g.get("gold", 0))
	var specs := []
	if g.get("no_ads", false):
		specs.append(["noads", ""])
	if g.has("theme"):
		if Products.owns(SaveData.store, String(g["theme"])):
			gold += Products.THEME_DUP_GOLD  # 主題已經有了：改送金幣，直接算進去
		else:
			specs.append(["house", tr(String(Products.find(String(g["theme"]))["name"]))])
	if gold > 0:
		specs.append(["coin", Scoring.comma(gold)])
	var items: Dictionary = g.get("items", {})
	for spec in [["hint", "bulb"], ["undo", "undo"], ["slot", "slot"]]:
		if items.has(spec[0]):
			specs.append([spec[1], "×%d" % int(items[spec[0]])])
	var flow := HFlowContainer.new()
	flow.add_theme_constant_override("h_separation", 12)
	flow.add_theme_constant_override("v_separation", 4)
	for spec in specs:
		var chip := HBoxContainer.new()
		chip.add_theme_constant_override("separation", 4)
		var ic := _icon(String(spec[0]), 32)
		ic.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		chip.add_child(ic)
		if String(spec[1]) != "":
			chip.add_child(Ui.label(String(spec[1]), 18, Ui.TEXT))
		flow.add_child(chip)
	return flow


## 套組寵物的小預覽圖
func _pet_preview(pet: String) -> Control:
	var prev: Control = CabinView.new()
	prev.solo = pet
	prev.custom_minimum_size = Vector2(140, 100)
	prev.clip_contents = true
	prev.anim_fps = 15.0
	prev.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return prev


# ---------- 金幣三張 ----------

func _coin_card(id: String) -> Control:
	var p := Products.find(id)
	var c := _card(Color("#fff3d6") if id == "coins_l" else Ui.PANEL)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	c.add_child(v)
	var tag := String(p.get("tag", ""))
	v.add_child(_tag(tr(tag), Ui.GOOD) if tag != "" else Ui.label(" ", 18))
	var pile := CenterContainer.new()
	pile.custom_minimum_size = Vector2(0, 70)
	var stack := Control.new()
	var n: int = {"coins_m": 2, "coins_l": 3}[id]
	stack.custom_minimum_size = Vector2(44 + (n - 1) * 22, 60)
	for k in n:
		var ic := _icon("coin", 44)
		ic.position = Vector2(k * 22, 14 - (k % 2) * 12)
		stack.add_child(ic)
	pile.add_child(stack)
	v.add_child(pile)
	v.add_child(Ui.label(Scoring.comma(int(p["grant"]["gold"])), 28, Ui.TEXT))
	v.add_child(_price_btn(id))
	return c


# ---------- 主題／造型 ----------

## 商品的預覽：小屋、寵物、造型的樣子；唱片和音色是試聽鍵
func _preview(p: Dictionary, kind: String) -> Control:
	var id := String(p["id"])
	var frame := PanelContainer.new()
	var fs := Ui.card_style(Ui.WOOD_DARK if kind == "theme" else Color("#f3e6cf"), 14)
	fs.set_content_margin_all(4)
	frame.add_theme_stylebox_override("panel", fs)
	if kind == "theme":
		var prev: Control = CabinView.new()
		prev.area = "out"
		prev.cabin_theme = id
		prev.owned = ["tent", "campfire", "fence"]
		prev.custom_minimum_size = Vector2(230, 140)
		prev.clip_contents = true
		prev.anim_fps = 15.0  # 小預覽動畫每秒 15 張就夠，省下手機效能
		frame.add_child(prev)
	elif kind in ["pet", "expansion"]:
		var prev: Control = CabinView.new()
		if kind == "pet":
			prev.solo = id
		else:
			prev.area = String(p["area"])
			var CI = load("res://scripts/core/cabin_items.gd")
			for it in CI.in_area(prev.area):
				prev.owned.append(it["id"])
		prev.custom_minimum_size = Vector2(230, 140)
		prev.clip_contents = true
		prev.anim_fps = 15.0  # 小預覽動畫每秒 15 張就夠，省下手機效能
		frame.add_child(prev)
	elif kind == "frame":
		var APictures = load("res://scripts/proto_a/a_pictures.gd")
		var cc := CenterContainer.new()
		cc.custom_minimum_size = Vector2(230, 140)
		var pv: Control = load("res://scripts/ui/picture_view.gd").make(APictures.PICTURES[26]["rows"], 11.0)
		pv.framed = true
		pv.frame_style = id
		cc.add_child(pv)
		frame.add_child(cc)
	elif kind == "tray":
		var tp: Control = load("res://scripts/ui/tray_preview.gd").new()
		tp.style = id
		tp.custom_minimum_size = Vector2(230, 120)
		frame.add_child(tp)
	elif kind == "sound":
		var sb := Ui.button(tr("▶ 試聽"), Vector2(230, 100), Color("#fbe0ea"))
		sb.pressed.connect(func(): Sfx.preview_slide(String(p["style"])))
		frame.add_child(sb)
	elif kind == "record":  # 唱片：稀有度邊框的圖示＋試聽
		var ItemIcon = load("res://scripts/ui/item_icon.gd")
		var rv := HBoxContainer.new()
		rv.custom_minimum_size = Vector2(230, 110)
		rv.add_theme_constant_override("separation", 8)
		rv.add_child(ItemIcon.framed(id, 84, int(p["rarity"])))
		var RB = load("res://scripts/ui/record_box.gd")
		var sb := Ui.button(tr("■ 停止") if Sfx.preview_rec == id else tr("▶ 試聽"), Vector2(120, 90), Color("#fbe0ea"))
		sb.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		sb.pressed.connect(func(): RB.toggle_preview(id))
		RB.watch_preview(sb, id, "▶ 試聽", "■ 停止")
		rv.add_child(sb)
		frame.add_child(rv)
	else:
		var sp: Control = SkinPreview.new()
		sp.skin = id
		sp.custom_minimum_size = Vector2(230, 110)
		frame.add_child(sp)
	if not kind in ["sound", "record"]:
		frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return frame


func _goods_card(p: Dictionary, kind: String) -> Control:
	var id := String(p["id"])
	var st = SaveData.store
	if bool(p.get("code", false)) and not Products.owns(st, id):
		return Control.new()  # 兌換碼限定：兌換之前不出現在商店
	if (p.has("pass") or p.has("iap")) and not Release.IAP and not Products.owns(st, id):
		return Control.new()  # 通行證付費線、限定套組：精簡版沒有付費，拿不到就不列出來
	var owned := Products.owns(st, id)
	var sh := Products.shop(st)
	var using := false
	if Products.EQUIP_KEY.has(kind):
		using = sh[Products.EQUIP_KEY[kind]] == id
	elif kind == "sound":
		using = String(st.data["settings"].get("slide_sound", "")) == String(p["style"])
	elif kind == "record":
		using = load("res://scripts/core/records.gd").current(st) == id
	var c := _card(Color("#eef6e8") if using else Ui.PANEL)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 14)
	c.add_child(h)
	var frame := _preview(p, kind)
	h.add_child(frame)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 6)
	h.add_child(v)
	v.add_child(Ui.label(tr(p["name"]), 26, Ui.TEXT, HORIZONTAL_ALIGNMENT_LEFT))
	if p.has("series") and not owned:  # 收藏系列免費拿：圖鑑圖示＋系列名＋條件（綠色）
		var APictures = load("res://scripts/proto_a/a_pictures.gd")
		for se in APictures.SERIES:
			if se["id"] == p["series"]:
				var how := tr("「%s」全 3 星") if int(p.get("tier", 1)) == 2 else tr("集滿「%s」")
				var hr := HBoxContainer.new()
				hr.add_theme_constant_override("separation", 6)
				hr.add_child(_icon("book", 30))
				var hl := Ui.label(how % tr(String(se["name"])), 18, Ui.GOOD, HORIZONTAL_ALIGNMENT_LEFT)
				hl.clip_text = true
				hl.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
				hl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				hr.add_child(hl)
				v.add_child(hr)
	if Products.reward_only(id) and not owned:
		var how := tr("通行證第 14 級")
		if p.has("iap"):
			how = tr(String(Products.find(String(p["iap"]))["name"]))
		elif kind == "record":
			how = tr({"fish": "釣魚", "expedition": "探險第 10 層", "festival": "祭典全部過關", "summit": "探險第 15 層", "stickers": "集滿貼紙"}.get(String(p.get("src", "")), ""))
		var lr := HBoxContainer.new()  # 鎖頭＋去哪裡拿
		lr.add_theme_constant_override("separation", 6)
		var lk := _icon("lock", 32)
		lk.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		lr.add_child(lk)
		var rl := Ui.label(how, 18, Ui.DIM, HORIZONTAL_ALIGNMENT_LEFT)
		rl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		rl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lr.add_child(rl)
		v.add_child(lr)
		return c
	if owned and kind in ["pet", "expansion"]:
		v.add_child(Ui.label(tr("已擁有"), 22, Ui.GOOD, HORIZONTAL_ALIGNMENT_LEFT))
		return c
	if owned:
		var b := Ui.button(tr("使用中") if using else tr("換上"), Vector2(0, 60), Ui.GOOD if using else Ui.ACCENT)
		if kind == "record":
			b.text = tr("播放中") if using else tr("放這張")
		b.add_theme_font_size_override("font_size", 22)
		b.disabled = using
		b.pressed.connect(_equip.bind(id))
		v.add_child(b)
		if kind == "theme" and using:
			var off := Ui.button(tr("換回原本的樣子"), Vector2(0, 52))
			off.add_theme_font_size_override("font_size", 20)
			off.pressed.connect(_equip.bind(""))
			v.add_child(off)
	else:
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		var price := int(p["price_gold"])
		var gb := Ui.price_button(price, Vector2(0, 60), Ui.PALETTE[2] if st.gold() >= price else Ui.PANEL)
		gb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		gb.add_theme_font_size_override("font_size", 20)
		gb.pressed.connect(_confirm_gold.bind(id))
		row.add_child(gb)
		if p.has("price_twd") and Release.IAP and Products.money_on_sale(id):
			var mb := Ui.button(Iap.price_label(id), Vector2(0, 60), Ui.ACCENT)
			mb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			mb.add_theme_font_size_override("font_size", 20)
			mb.pressed.connect(_confirm_money.bind(id))
			row.add_child(mb)
		v.add_child(row)
	return c


## 商店右上角「？」
func _store_rules() -> void:
	var ads := [["noads", tr("移除廣告後，仍可自己看廣告拿獎勵")]] if Release.IAP else []
	m.rule_sheet(tr("商店"), ads + [
		["coin", tr("過關賺金幣，用金幣買")],
		["book", tr("綠字：完成收藏系列就免費")],
		["blocks", tr("造型只換外觀，玩法不變")],
		["note", tr("唱片和音色可以先試聽")],
	])


# ---------- 動作 ----------

var _dlg: Control


func _close_dialog() -> void:
	if is_instance_valid(_dlg):
		_dlg.queue_free()
	_dlg = null


func _confirm_money(id: String) -> void:
	var p := Products.find(id)
	_close_dialog()
	load("res://scripts/ui/sign_board.gd").use("tag")
	_dlg = Ui.overlay(m, tr("確認購買"), Iap.confirm_text(tr(p["name"]), id), Ui.TEXT,
		[[tr("購買"), _do_money.bind(id), Ui.ACCENT], [tr("取消"), _close_dialog]])


func _do_money(id: String) -> void:
	_close_dialog()
	Iap.purchase(id, _after_buy.bind(id))


func _confirm_gold(id: String) -> void:
	var p := Products.find(id)
	var price := int(p["price_gold"])
	_close_dialog()
	if SaveData.store.gold() < price:
		Ui.toast(m, tr("金幣不夠，還差 %s") % Scoring.comma(price - SaveData.store.gold()))
		return
	load("res://scripts/ui/sign_board.gd").use("tag")
	_dlg = Ui.overlay(m, tr("用金幣購買"), tr("花 %s 金幣買「%s」？") % [Scoring.comma(price), tr(p["name"])], Ui.TEXT,
		[[tr("購買"), _do_gold.bind(id), Ui.PALETTE[2]], [tr("取消"), _close_dialog]])


func _do_gold(id: String) -> void:
	_close_dialog()
	var ok := Products.buy_with_gold(SaveData.store, id)
	if ok:
		SaveData.save_data()
	_after_buy(ok, id)


func _after_buy(ok: bool, id: String) -> void:
	if not is_instance_valid(m):
		return
	if not ok:
		Ui.toast(m, tr("購買沒有完成"))
		return
	Sfx.play("win")
	var kind := Products.kind_of(id)
	if kind != "iap" and kind != "set":
		Products.equip(SaveData.store, id)  # 買了就直接換上
		_apply_skin()
		SaveData.save_data()
		if kind == "record":
			Sfx.restart_music()  # 唱片：主頁背景音樂馬上換
	show()
	if kind == "frame":  # 2026-11-25 開發者問相框套用到哪：買完直接說
		Ui.toast(m, tr("「%s」換上了：過關畫面、圖鑑的圖、小屋牆上的「像素畫相框」都會用這個框") % tr(Products.find(id)["name"]), 3.0)
	else:
		Ui.toast(m, tr("購買完成：「%s」") % tr(Products.find(id)["name"]))
	m.check_stickers()


func _equip(id: String) -> void:
	Products.equip(SaveData.store, id)
	_apply_skin()
	SaveData.save_data()
	if Products.kind_of(id) == "record":
		Sfx.restart_music()
	show()


func _apply_skin() -> void:
	ABoardView.skin = String(Products.shop(SaveData.store)["skin"])
	ABoardView.tray = String(Products.shop(SaveData.store)["tray"])
	load("res://scripts/ui/frame_skin.gd").current = String(Products.shop(SaveData.store)["frame"])


func _restore() -> void:
	var n: int = await Iap.restore()
	if not is_instance_valid(m):
		return
	Ui.toast(m, tr("已恢復 %d 項購買") % maxi(0, n))
