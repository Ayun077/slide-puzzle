extends SceneTree
## 像素人物放大預覽（2026-12-04 開發者：「人物不夠可愛、耐看」→ 改臉時對照用）
##   godot --headless --path . --script res://tools/person_preview.gd -- --out=<png>
## 一排：男生、女生、側臉、抬腳、舉手、幾套時裝；每格放大 8 倍，下面一排是實際遊戲大小（3 倍）

const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
const Critters = preload("res://scripts/ui/critters.gd")

const CASES := [
	[false, "", "", "", 0, false, 0],
	[true, "", "", "", 0, false, 0],
	[false, "", "", "", 1, true, 0],
	[false, "", "bare", "", 0, false, 3],
	[true, "", "bare", "", 0, false, 0],
	[false, "hoodie", "beanie", "", 0, false, 0],
	[true, "dress", "straw", "", 0, false, 0],
	[false, "explorer", "", "", 0, false, 0],
]


## --acc：所有臉飾，上排男生、下排女生（2026-12-15 開發者：「很多臉飾都一言難盡」→ 重畫時對照用）
const ACC_LIST := ["", "glasses", "sunglasses", "heartglasses", "eyepatch", "freckles", "blush", "star", "bandage", "mustache", "mask", "beard"]


func _init() -> void:
	var out := "user://person_preview.png"
	var cases: Array = CASES
	var per_row := 8
	if "--acc" in OS.get_cmdline_user_args():
		cases = []
		per_row = 6
		for half in 2:
			for g in [false, true]:
				for i in 6:
					cases.append([g, "", "bare" if "--bare" in OS.get_cmdline_user_args() else "", ACC_LIST[half * 6 + i], 0, "--side" in OS.get_cmdline_user_args(), 0])
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
	var big := 8
	var small := 3
	var gw: int = PixelPerson.GW
	var gh: int = PixelPerson.H
	var cw := gw * big + 16
	var img := Image.create(cw * per_row, (gh * big + 16 + gh * small + 16) * ceili(cases.size() / float(per_row)), false, Image.FORMAT_RGBA8)
	img.fill(Color("#f3e6cf"))
	for i in cases.size():
		var cs: Array = cases[i]
		var girl: bool = cs[0]
		var look := Critters.DEFAULT_LOOK.duplicate()
		var col := {}
		for k in ["hat", "shirt", "pants", "hair", "skin", "scarf"]:
			col[k] = Color(String(look[k]))
		if girl:
			col["hat"] = Color("#f48fb1")
			col["pants"] = Color("#d9534f")
		var oc: Dictionary = Critters.OUTFIT_COLORS
		if oc.has(cs[1]):
			col["shirt"] = Color(String(oc[cs[1]][0]))
			col["pants"] = col["skin"] if String(oc[cs[1]][1]) == "skin" else Color(String(oc[cs[1]][1]))
		var pal: Dictionary = PixelPerson.palette(col, String(cs[1]))
		var runs: Array = PixelPerson._runs(girl, cs[1], cs[2], cs[3], cs[4], cs[5], cs[6], "")
		for sc in [[big, 8, 8], [small, 8 + (cw - gw * small) / 2 - 8, gh * big + 24]]:
			var px: int = sc[0]
			for r in runs:
				var ch: String = r[3]
				if not pal.has(ch):
					continue
				img.fill_rect(Rect2i((i % per_row) * cw + int(sc[1]) + int(r[0]) * px, (i / per_row) * (gh * big + 16 + gh * small + 16) + int(sc[2]) + int(r[1]) * px, int(r[2]) * px, px), pal[ch])
	img.save_png(out)
	print("ok ", out)
	quit()
