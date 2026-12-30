extends TextureRect
## 買下家具的那一刻（2026-12-30）：從木架跳出來，落進場景（落地的灰塵、彈一下、主角過去看在 cabin_view.gd 的 land）。
## 原本是直接出現、中間跳一行「擺進營地了」，那行字正好蓋住新家具。

const SoloIcons = preload("res://scripts/ui/solo_icons.gd")
const TIME := 0.6
const HUNG := ["clock", "window", "frame", "lanterns", "hammock", "birdhouse", "flag", "boatlamp"]  # 掛著的：不彈、沒有灰塵


## from：木架上那件的中心（畫面座標）
static func fly(room: Control, id: String, from: Vector2) -> void:
	var px := float(room.px_unit())
	from.x = clampf(from.x, 60.0, room.size.x - 60.0)  # 木架捲到旁邊的也從畫面裡跳出來
	var spot: Rect2 = room.item_rect(id)
	var ic: Dictionary = SoloIcons.baked(id)
	var real: Dictionary = {} if id in room.GLOWS else room.live_picture(id)  # 場景裡實際的樣子；會發光的連光暈一起，改用小圖
	if (ic.is_empty() and real.is_empty()) or spot.size.x <= 0.0:
		room.land(id)
		return
	room.owned = (room.owned as Array).filter(func(o: Variant) -> bool: return String(o) != id)
	room.queue_redraw()
	var pic: TextureRect = load("res://scripts/ui/item_land.gd").new()
	if real.is_empty():
		var at := AtlasTexture.new()
		at.atlas = ic["tex"]
		at.region = ic["rect"]
		pic.texture = at
	else:
		pic.texture = real["tex"]
	pic.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	pic.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	pic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pic.size = Vector2(ic["size"]) * px if real.is_empty() else (real["rect"] as Rect2).size
	room.get_parent().add_child(pic)
	var a := from - room.global_position - pic.size * 0.5
	var b := Vector2(spot.get_center().x - pic.size.x * 0.5, spot.end.y - pic.size.y)
	if not real.is_empty():
		b = (real["rect"] as Rect2).position
	var step := func(u: float) -> void:
		pic.position = ((a.lerp(b, u) - Vector2(0, sin(u * PI) * 45.0 * px)) / px).round() * px
	step.call(0.0)
	var t := pic.create_tween()
	t.tween_method(step, 0.0, 1.0, TIME).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	t.tween_callback(func() -> void:
		pic.queue_free()
		if is_instance_valid(room):
			room.land(id))


## 落地的灰塵：腳邊往兩旁散開，越來越小
static func dust(ci: CanvasItem, r: Rect2, px: float, age: float) -> void:
	if age > 0.55:
		return
	var u := age / 0.55
	for k in 8:
		var side := -1.0 if k % 2 == 0 else 1.0
		var x := r.get_center().x + side * (r.size.x * 0.35 + (4.0 + k * 1.6) * sqrt(u) * px)
		var y := r.end.y - (float(k / 2 % 3) * 2.0 + 2.0 * u) * px
		var n := roundi(lerpf(5.0, 1.0, u)) - int(k % 3 == 0)
		if n > 0:
			ci.draw_rect(Rect2((Vector2(x, y) / px).round() * px, Vector2(n, n) * px), Color("#fff6e0", 0.9 - u * 0.5))
