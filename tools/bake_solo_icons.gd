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


func _ready() -> void:
	SoloIcons.disabled = true
	var list := []  # [id, Image]
	var live := []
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
		if d.has("icon"):
			list.append([id, (d["icon"]["tex"] as ImageTexture).get_image()])
		else:
			live.append(id)
		v.queue_free()
	list.sort_custom(func(a: Array, b: Array) -> bool: return a[1].get_height() > b[1].get_height())
	var cfg := ConfigFile.new()
	cfg.set_value("source", "hash", SoloIcons.source_hash())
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
