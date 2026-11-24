extends Node
## 只截主頁（像素介面樣本，2026-11-24）：輸出到 docs/screenshots/px18_*.png
##   godot --path . -- --home-shot --pixel
## 加 --wide 改用寬螢幕尺寸。

const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
const Products = preload("res://scripts/core/products.gd")
const OUT := "res://docs/screenshots/"

var _sv: SubViewport


func _ready() -> void:
	SaveData.enabled = false
	I18n.set_language("zh", false)
	AdManager.instant = true
	PixelPerson.enabled = true
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT))
	var st = SaveData.store
	SaveData.store.data["cabin"] = ["rug", "plant", "chair", "table", "lamp", "clock", "window", "frame", "bookshelf", "bed", "fireplace", "cat"]
	for th in ["", "halloween", "xmas", "desert", "sakura", "autumn", "sweets", "summer", "picnic", "farm", "rainy", "balloon", "mushroom", "beach"]:
		if th != "":
			Products.give(st, th)
		Products.equip(st, th)
		await _new_view("res://scenes/main_menu.tscn")
		await _frames(30)
		await _shot("px18_home%s" % ("" if th == "" else "_" + th))
	Products.equip(st, "")
	print("主頁截圖完成")
	get_tree().quit(0)


func _new_view(scene_path: String) -> Node:
	if _sv:
		_sv.queue_free()
		await get_tree().process_frame
	_sv = SubViewport.new()
	_sv.size = Vector2i(1100, 1280) if "--wide" in OS.get_cmdline_user_args() else Vector2i(720, 1280)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_sv.transparent_bg = false
	add_child(_sv)
	var scene: Node = load(scene_path).instantiate()
	_sv.add_child(scene)
	await _frames(4)
	return scene


func _frames(n: int) -> void:
	for k in n:
		await get_tree().process_frame


func _shot(name: String) -> void:
	await _frames(3)
	await RenderingServer.frame_post_draw
	var img := _sv.get_texture().get_image()
	img.save_png(ProjectSettings.globalize_path(OUT + name + ".png"))
	print("  已存 ", name)
