extends SceneTree
## 檢查像素圖並輸出預覽：docs/pictures/<編號>_<id>.png 與 docs/pictures/all.png
##   godot --headless --path . --script res://tools/picture_preview.gd

const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const OUT := "res://docs/pictures/"
const CELL := 24
const GAP := 2


func _init() -> void:
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT))
	var bad := 0
	var imgs: Array[Image] = []
	for idx in APictures.PICTURES.size():
		var pic: Dictionary = APictures.PICTURES[idx]
		var sz := APictures.size_of(pic)
		var cs := APictures.counts(pic)
		var total := 0
		for ch in cs:
			total += int(cs[ch])
		var probs := APictures.problems(pic)
		bad += probs.size()
		print("%2d %-16s %dx%d 共 %2d 格 %d 色 %s %s" % [idx + 1, pic["id"], sz.x, sz.y, total, cs.size(), cs, "" if probs.is_empty() else "  ✗ " + "；".join(probs)])
		var img := _render(pic)
		img.save_png(ProjectSettings.globalize_path(OUT + "%02d_%s.png" % [idx + 1, pic["id"]]))
		imgs.append(img)
	# 總覽：5 欄
	var cols := 5
	var tile := Vector2i(8 * CELL + 40, 10 * CELL + 40)
	var rows := ceili(imgs.size() / float(cols))
	var sheet := Image.create(tile.x * cols, tile.y * rows, false, Image.FORMAT_RGBA8)
	sheet.fill(Color("#1d2230"))
	for k in imgs.size():
		var im := imgs[k]
		var at := Vector2i((k % cols) * tile.x + (tile.x - im.get_width()) / 2, (k / cols) * tile.y + (tile.y - im.get_height()) / 2)
		sheet.blit_rect(im, Rect2i(Vector2i.ZERO, im.get_size()), at)
	sheet.save_png(ProjectSettings.globalize_path(OUT + "all.png"))
	print("問題數：", bad)
	quit(1 if bad > 0 else 0)


func _render(pic: Dictionary) -> Image:
	var sz := APictures.size_of(pic)
	var img := Image.create(sz.x * CELL, sz.y * CELL, false, Image.FORMAT_RGBA8)
	img.fill(Color("#2a3042"))
	var rows: Array = pic["rows"]
	for y in sz.y:
		var row := String(rows[y])
		for x in mini(sz.x, row.length()):
			var ch := row[x]
			if ch == ".":
				img.fill_rect(Rect2i(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2), Color("#3a4258"))
				continue
			var col := Color(String(APictures.COLORS.get(ch, "#ff00ff")))
			img.fill_rect(Rect2i(x * CELL + GAP / 2, y * CELL + GAP / 2, CELL - GAP, CELL - GAP), col)
	return img
