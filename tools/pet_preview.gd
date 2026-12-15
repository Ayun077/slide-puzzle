extends SceneTree
## 像素寵物放大預覽（2026-12-15：兌換碼寵物外觀調整時對照用）
##   godot --headless --path . --script res://tools/pet_preview.gd -- --out=<png> [--kinds=a,b]
## 每隻一欄：站姿放大、走路（或跳舞）放大、實際遊戲大小

const PixelPets = preload("res://scripts/ui/pixel_pets.gd")
const CODE_PETS := ["cat_orange", "calico", "shiba", "tiger", "bluesheep", "gorilla", "lop"]  # 梅傑德不是像素圖，用 store_check 的 code_pets_store 看


func _init() -> void:
	var out := "user://pet_preview.png"
	var kinds: Array = CODE_PETS
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
		elif a.begins_with("--kinds="):
			kinds = Array(a.substr(8).split(","))
	var big := 10
	var cw := 290
	var img := Image.create(cw * 4, 640 * ceili(kinds.size() / 4.0), false, Image.FORMAT_RGBA8)
	img.fill(Color("#a9c987"))
	for i in kinds.size():
		var kind := String(kinds[i])
		var ox := (i % 4) * cw + 10
		var oy := (i / 4) * 640 + 10
		_paint(img, kind, false, false, ox, oy, big)
		_paint(img, kind, true, true, ox, oy + 270, big)
		_paint(img, kind, false, false, ox, oy + 540, 3)
	img.save_png(out)
	print("ok ", out)
	quit()


func _paint(img: Image, kind: String, step: bool, alt: bool, ox: int, oy: int, px: int) -> void:
	var pal := {"K": Color(PixelPets.OUTLINE)}
	for d: Dictionary in [PixelPets.COMMON, PixelPets.KINDS[kind]["pal"]]:
		for k in d:
			pal[k] = Color(String(d[k]))
	for r in PixelPets._frame(kind, step, alt)[2]:
		img.fill_rect(Rect2i(ox + int(r[0]) * px, oy + int(r[1]) * px, int(r[2]) * px, px), pal.get(r[3], Color.MAGENTA))
