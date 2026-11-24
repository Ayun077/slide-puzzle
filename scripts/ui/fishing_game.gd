extends Control
const AADraw = preload("res://scripts/ui/aa_draw.gd")
## 釣魚小遊戲（全螢幕遮罩）：
## 1. 拋竿後等浮標下沉（咬鉤）→ 2. 時機條上的指針來回跑，停在綠色區域時按「收線」→ 3. 看釣到什麼。
## 咬鉤後 1.2 秒內沒按就跑掉；釣到什麼由 Fishing.cast（日期＋第幾竿當種子）決定。

const Ui = preload("res://scripts/ui/ui.gd")
const Fishing = preload("res://scripts/core/fishing.gd")

signal finished

var date := ""
var bait := ""  # 空字串 = 用今天的免費次數
## 森林探險的「溪邊」小遊戲（2026-11-24）：不用今天的次數、不給金幣和魚，改成依釣到的東西給果子（reward）。
## 此時 date 放的是這一趟地圖的種子＋層數
var expedition := false
var reward := 0
const EXP_BERRIES := {"minnow": 2, "boot": 1, "trout": 3, "carp": 4, "goldfish": 6, "rare": 5, "salmon": 5}
var _params := {}
var _state := "wait"    # wait / bite / reel / done
var _t := 0.0
var _bite_t := 0.0
var _marker := 0.0
var _btn: Button
var _msg: Label
var _scene: Control


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.08, 0.05, 0.6)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)
	var panel := PanelContainer.new()
	var sb := Ui.card_style(Ui.PANEL, 28)
	sb.set_content_margin_all(24)
	panel.add_theme_stylebox_override("panel", sb)
	panel.position = Vector2(40, 220)
	panel.size = Vector2(get_viewport_rect().size.x - 80, 760)
	add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 16)
	panel.add_child(v)
	v.add_child(Ui.label(tr("溪邊釣魚　釣到的東西換果子") if expedition else tr("釣魚　今天還剩 %d 次") % Fishing.left(SaveData.store, date), 32))
	_scene = Control.new()
	_scene.custom_minimum_size = Vector2(0, 420)
	_scene.draw.connect(_draw_scene)
	_scene.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST  # 釣到的魚用像素圖
	v.add_child(_scene)
	_msg = Ui.label(tr("等浮標沉下去……"), 28, Ui.DIM)
	_msg.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(_msg)
	_btn = Ui.button(tr("拉竿！"), Vector2(0, 96), Ui.PANEL)
	_btn.pressed.connect(_on_press)
	v.add_child(_btn)
	if expedition:
		_params = Fishing.cast_params(date, 0)
		return
	var n := Fishing.bait_index(SaveData.store, date) if bait != "" else int(Fishing.state(SaveData.store, date)["count"])
	_params = Fishing.cast_params(date, n, Fishing.has_salmon(SaveData.store), bait)


func _process(delta: float) -> void:
	_t += delta
	match _state:
		"wait":
			if _t >= float(_params["wait"]):
				_state = "bite"
				_bite_t = 0.0
				_msg.text = tr("好重！是大傢伙！快拉竿！") if bool(_params.get("big", false)) else tr("咬鉤了！快拉竿！")
				_btn.add_theme_color_override("font_color", Ui.DANGER)
				Sfx.play("bump", 1.4)
				Ui.vibrate(30)
		"bite":
			_bite_t += delta
			if _bite_t > 1.2:
				_finish(false, tr("魚跑掉了……"))
		"reel":
			_marker = 0.5 + 0.5 * sin(_t * TAU * 0.55 * float(_params["speed"]))
	_scene.queue_redraw()


func _on_press() -> void:
	match _state:
		"wait":
			_finish(false, tr("太早拉竿，魚被嚇跑了"))
		"bite":
			_state = "reel"
			_t = 0.0
			_msg.text = tr("指針停在綠色區域時按「收線」")
			_btn.text = tr("收線！")
			Sfx.play("tap")
		"reel":
			var z := float(_params["zone"])
			var ok := _marker >= z and _marker <= z + float(_params["width"])
			if ok:
				_finish(true, "")
			else:
				_finish(false, tr("線鬆掉了，魚跑掉了"))
		"done":
			finished.emit()
			queue_free()


func _finish(success: bool, why: String) -> void:
	_state = "done"
	if expedition:
		_btn.text = tr("好")
		_btn.remove_theme_color_override("font_color")
		if not success:
			_msg.text = why
			Sfx.play("lose")
			return
		var c := Fishing.pick(date, 0)
		reward = int(EXP_BERRIES.get(String(c["id"]), 2))
		_msg.text = tr("釣到%s！換到 %d 顆果子") % [tr(String(c["name"])), reward]
		Sfx.play("win")
		return
	var r := Fishing.cast(SaveData.store, date, success, bait)
	SaveData.save_data()
	_btn.text = tr("好")
	_btn.remove_theme_color_override("font_color")
	if not success:
		_msg.text = why
		Sfx.play("lose")
		return
	Sfx.play("win")
	if String(r.get("item", "")) != "":
		var CabinItems = load("res://scripts/core/cabin_items.gd")
		_msg.text = tr("釣到稀有家具「%s」！已經擺進小木屋") % tr(String(CabinItems.find(String(r["item"]))["name"]))
	elif String(r.get("record", "")) != "":  # 2026-11-24：只能釣到的唱片
		_msg.text = tr("釣到唱片「%s」！可以在小木屋的音樂盒播放") % tr(String(load("res://scripts/core/records.gd").find(String(r["record"]))["name"]))
	else:
		_msg.text = tr("釣到%s！+%d 金幣") % [tr(String(r["name"])), int(r["gold"])]
	_caught = String(r["id"])
	# 拿到的東西：帶稀有度邊框的圖示（稀有家具、標本、魚）
	var got := []
	if String(r.get("item", "")) != "":
		got.append([String(r["item"]), 1])
	elif String(r.get("record", "")) != "":
		got.append([String(r["record"]), 1])
	else:
		got.append([String(r["id"]), 1])
		if String(r.get("specimen", "")) != "":
			got.append([String(r["specimen"]), 1])
	var gr: Control = load("res://scripts/ui/item_icon.gd").got_row(got)
	_msg.get_parent().add_child(gr)
	_msg.get_parent().move_child(gr, _msg.get_index() + 1)


var _caught := ""


func _draw_scene() -> void:
	var c := _scene
	var w := c.size.x
	var h := c.size.y
	var wy := h * 0.35
	c.draw_rect(Rect2(0, 0, w, wy), Color("#bfe3f5"))
	c.draw_rect(Rect2(0, wy, w, h - wy), Color("#4f9fcf"))
	for k in 10:
		var x := fmod(k * 97.0 + _t * 12.0, w)
		c.draw_line(Vector2(x, wy + 30 + (k % 4) * 50), Vector2(x + 24, wy + 30 + (k % 4) * 50), Color(1, 1, 1, 0.3), 2, true)
	# 釣竿與線
	var tip := Vector2(w * 0.25, h * 0.08)
	c.draw_line(Vector2(0, h * 0.45), tip, Color("#6e4529"), 8, true)
	var bob := Vector2(w * 0.6, wy + 40)
	if _state == "wait":
		bob.y += sin(_t * 3.0) * 4.0
	elif _state == "bite":
		bob.y += 18 + sin(_bite_t * 30.0) * 6.0
	var hooked := _state == "done" and _caught != ""
	if hooked:
		bob = _hook_point(Vector2(w * 0.5, h * 0.55 + sin(_t * 4.0) * 4.0))  # 釣到了：線接在魚嘴（靴子、寶箱接在上緣）
	c.draw_line(tip, bob, Color(1, 1, 1, 0.8), 2, true)
	if not hooked:
		c.draw_circle(bob, 13, Color("#e5484d"), true, -1.0, true)
		c.draw_circle(bob + Vector2(0, -6), 7, Color("#fffaf0"), true, -1.0, true)
	if _state == "bite":
		for k in 3:
			c.draw_arc(bob + Vector2(0, 10), 20 + k * 12 + fmod(_bite_t * 40.0, 12.0), PI * 1.1, PI * 1.9, 10, Color(1, 1, 1, 0.6), 2, true)
	# 時機條
	if _state == "reel":
		var bar := Rect2(w * 0.08, h - 70, w * 0.84, 34)
		c.draw_rect(bar, Ui.BG2)
		var z := float(_params["zone"])
		c.draw_rect(Rect2(bar.position.x + bar.size.x * z, bar.position.y, bar.size.x * float(_params["width"]), bar.size.y), Ui.GOOD)
		c.draw_rect(bar, Ui.TEXT, false, 3)
		var mx := bar.position.x + bar.size.x * _marker
		c.draw_line(Vector2(mx, bar.position.y - 10), Vector2(mx, bar.end.y + 10), Ui.DANGER, 6, true)
	# 釣到的東西
	if _state == "done" and _caught != "":
		var fc := Vector2(w * 0.5, h * 0.55 + sin(_t * 4.0) * 4.0)
		if PixelItems.has(_caught):
			# 2026-11-25：釣到的魚改成像素圖（和背包的小圖同一張），魚頭朝左、咬著釣線
			var flip := _caught != "boot"
			c.draw_set_transform(fc, 0.0, Vector2(-1, 1) if flip else Vector2.ONE)
			c.draw_texture_rect(PixelItems.texture(_caught, false), Rect2(-Vector2(18, 18) * CATCH_PX * 0.5, Vector2(18, 18) * CATCH_PX), false)
			c.draw_set_transform(Vector2.ZERO)
			return
		var col: Color = {"minnow": Color("#a0a8b3"), "salmon": Color("#f08a6a"), "trout": Color("#8dbf5a"), "carp": Color("#c98a45"), "goldfish": Color("#f2b13a"), "boot": Color("#6e4529"), "rare": Color("#9b6bd6")}.get(_caught, Color("#a0a8b3"))
		if _caught == "boot":
			c.draw_rect(Rect2(fc + Vector2(-20, -50), Vector2(40, 60)), col)
			c.draw_rect(Rect2(fc + Vector2(-20, 0), Vector2(70, 26)), col)
		elif _caught == "rare":
			c.draw_rect(Rect2(fc + Vector2(-50, -36), Vector2(100, 72)), Color("#8b5a3c"))
			c.draw_rect(Rect2(fc + Vector2(-50, -36), Vector2(100, 20)), Color("#a8754a"))
			c.draw_rect(Rect2(fc + Vector2(-8, -20), Vector2(16, 20)), Color("#f5c84c"))
			for k in 6:
				var a := _t * 2.0 + k
				c.draw_circle(fc + Vector2(cos(a), sin(a)) * 80, 4, Color("#fff1a8"), true, -1.0, true)
		else:
			var pts := PackedVector2Array()
			for k in 24:
				var a := k * TAU / 24.0
				pts.append(fc + Vector2(cos(a) * 70, sin(a) * 34))
			AADraw.poly(c,pts, col)
			AADraw.poly(c,PackedVector2Array([fc + Vector2(60, 0), fc + Vector2(100, -32), fc + Vector2(100, 32)]), col)
			c.draw_circle(fc + Vector2(-42, -8), 7, Color("#3a2a1a"), true, -1.0, true)


const PixelItems = preload("res://scripts/ui/pixel_items.gd")
const CATCH_PX := 11.0  # 釣到的東西放大倍數（18 格 × 11 ≈ 200 像素）


## 釣線要接的位置：魚 = 嘴巴（像素圖最右邊那一格，畫的時候左右翻轉所以在左邊）；靴子、寶箱 = 上緣中間
func _hook_point(fc: Vector2) -> Vector2:
	if not PixelItems.has(_caught):
		return fc + Vector2(0, -36)
	var img: Image = PixelItems.texture(_caught, false).get_image()
	var half := 18.0 * CATCH_PX * 0.5
	if _caught == "boot":
		for y in 18:
			for x in 18:
				if img.get_pixel(x, y).a > 0.5:
					return fc + Vector2(-half + (x + 0.5) * CATCH_PX, -half + y * CATCH_PX)
		return fc
	for x in range(17, -1, -1):
		var ys := []
		for y in 18:
			if img.get_pixel(x, y).a > 0.5:
				ys.append(y)
		if not ys.is_empty():
			var my := float(ys[floori(ys.size() / 2.0)]) + 0.5
			return fc + Vector2(half - (x + 1) * CATCH_PX, -half + my * CATCH_PX)
	return fc
