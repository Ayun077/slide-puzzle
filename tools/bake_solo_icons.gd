extends Node
## 把家具小圖（營地清單、物品圖鑑、商店用的去背小圖）先畫好拼成一張圖集，遊戲裡直接貼，不用現場畫。
## 改了 scripts/ui/pixel_indoor.gd／pixel_outdoor.gd／pixel_areas.gd 等家具畫法之後重跑：
##   godot --path . -- --tool=bake_solo_icons --pixel
## 產生 assets/icon/solo_icons.png 和 config/solo_icons.cfg，跑完再執行一次 godot --headless --path . --import

const CabinView = preload("res://scripts/ui/cabin_view.gd")
const SoloIcons = preload("res://scripts/ui/solo_icons.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const WIDTH := 512


## 小圖只截一段、或整件會動的家具：照營地裡實際畫的位置
func _wide_spots(spots: Dictionary) -> void:
	var v: Control = CabinView.new()
	var gw: int = CabinView.ICON_W
	var gh: int = CabinView.ICON_H
	for e: Array in [["out", "fence"], ["out", "lanterns"], ["tree", "flag"]]:
		v.area = e[0]
		v.owned = [e[1]]
		var b: Rect2i = v._layer(e[0], e[1], gw, gh)["box"]
		if e[1] == "flag":  # 旗桿只有一格寬，加上右邊飄的旗面
			b.size.x = 9
		spots[e[1]] = [snappedf((b.position.x + b.size.x * 0.5) / gw, 0.001), snappedf(float(b.end.y) / gh, 0.001), b.size.x, b.size.y]
	v.owned = ["hammock"]
	var an: Dictionary = v._paint_full("tree", ["hammock"], gw, gh)[1]
	var a: Vector2i = an["ham_a"]
	var z: Vector2i = an["ham_b"]
	spots["hammock"] = [snappedf((a.x + z.x) * 0.5 / gw, 0.001), snappedf((maxi(a.y, z.y) + gh * 0.1) / gh, 0.001), z.x - a.x, int(gh * 0.12)]
	v.free()


func _ready() -> void:
	SoloIcons.disabled = true
	var list := []  # [id, Image]
	var live := []
	var spots := {}
	for it in CabinItems.ITEMS:
		var sv: Control = CabinView.new()
		sv.frame_rows = APictures.PICTURES[0]["rows"]
		var b: Rect2i = (sv._solo_paint(String(it.get("area", "in")), [it["id"]], true)[0] as Image).get_used_rect()
		if b.size.x > 3 and b.size.y > 3:
			spots[it["id"]] = [snappedf((b.position.x + b.size.x * 0.5) / CabinView.ICON_W, 0.001), snappedf(float(b.end.y) / CabinView.ICON_H, 0.001), b.size.x, b.size.y]
		sv.free()
	_wide_spots(spots)
	for it in CabinItems.ITEMS:
		var id := String(it["id"])
		if id == "frame":
			continue
		var v: Control = CabinView.new()
		v.solo = id
		v.solo_icon = true
		v.owned = [id]
		v.frame_rows = APictures.PICTURES[0]["rows"]
		add_child(v)
		var d := {}
		while d.is_empty():
			d = v._solo_data(String(it.get("area", "in")))
			if d.is_empty():
				await get_tree().process_frame
		if id in ["hammock", "flag"]:  # 會動的這兩件：用樹屋裡第一格的樣子
			v.area = "tree"
			v.size = Vector2(720, 640)
			var src: Image = (v.live_picture(id)["tex"] as ImageTexture).get_image()
			if id == "flag":  # 旗桿太長，小圖裡旗面會縮到看不清楚
				src = src.get_region(Rect2i(0, 0, src.get_width(), 13))
			var one: Dictionary = v._solo_icon(src)
			list.append([id, (one["tex"] as ImageTexture).get_image()])
		elif d.has("icon"):
			list.append([id, (d["icon"]["tex"] as ImageTexture).get_image()])
		else:
			live.append(id)
		v.queue_free()
	list.sort_custom(func(a: Array, b: Array) -> bool: return a[1].get_height() > b[1].get_height())
	var cfg := ConfigFile.new()
	cfg.set_value("source", "hash", SoloIcons.source_hash())
	for k: String in spots:
		cfg.set_value("spots", k, spots[k])
	var x := 0
	var y := 0
	var row := 0
	for e: Array in list:
		var im: Image = e[1]
		if x + im.get_width() + 1 > WIDTH:
			x = 0
			y += row + 1
			row = 0
		cfg.set_value("icons", e[0], Rect2i(Vector2i(x, y), im.get_size()))
		x += im.get_width() + 1
		row = maxi(row, im.get_height())
	var out := Image.create(WIDTH, y + row, false, Image.FORMAT_RGBA8)
	for e: Array in list:
		out.blit_rect(e[1], Rect2i(Vector2i.ZERO, e[1].get_size()), (cfg.get_value("icons", e[0]) as Rect2i).position)
	print("圖集 %s：%d 件（%s）；現場畫 %s" % [out.get_size(), list.size(), error_string(out.save_png(SoloIcons.PNG)), live])
	cfg.save(SoloIcons.CFG)
	get_tree().quit()
