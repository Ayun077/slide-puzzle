extends Node
## 小木屋／營地擺滿的樣子、每件家具的樣子（不寫存檔）：
## godot --path . res://tools/room_preview.tscn -- --pixel --out=<資料夾>

const CI = preload("res://scripts/core/cabin_items.gd")
const CabinView = preload("res://scripts/ui/cabin_view.gd")
const Growth = preload("res://scripts/core/camp_growth.gd")
const ForestPages = preload("res://scripts/ui/forest_pages.gd")


func _ready() -> void:
	SaveData.enabled = false
	load("res://scripts/ui/ui.gd").install_text_fonts(get_tree())
	var out := "user://"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			out = a.substr(6)
	# buy = 只有金幣買得到的（一般玩家）；all = 連釣魚、祭典、通行證、兌換碼都有
	for area in ["in", "out", "attic", "tree", "boat"]:
		for kind in ["buy", "all"]:
			var ids := []
			for it in CI.in_area(area):
				if kind == "all" or CI.source(it) == "":
					ids.append(String(it["id"]))
			var v := _view(area, CI.shown(ids, {}))
			if area == "out":
				var lv := range(1, 41 if kind == "buy" else 101)
				v.growth = Growth.shown(Growth.list(lv), [])
				v.landmarks = [0, 1] if kind == "buy" else [0, 1, 2, 3, 4]
			if kind == "all" and CI.ROOM_SPOTS.has(area):
				var st = load("res://scripts/core/save_store.gd").new()
				for it in CI.ITEMS:
					if CI.is_legend(it["id"]):
						st.data["cabin"].append(it["id"])
						if CI.move_to(st, it["id"], area):
							v.guests[it["id"]] = st.data["moved"][it["id"]][1]
							v.owned.append(it["id"])
			await _shot(v, "%s/room_%s_%s.png" % [out, area, kind], Vector2i(664, 360))
	get_tree().quit()


func _view(area: String, ids: Array) -> Control:
	var v: Control = CabinView.new()
	v.area = area
	v.owned = ids
	v.show_hint = false
	v.season = "summer"
	v.people = [ForestPages.my_look()]
	CabinView.clock_hour = 12
	return v


func _shot(v: Control, path: String, sz: Vector2i) -> void:
	var sv := SubViewport.new()
	sv.size = sz
	sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(sv)
	v.size = sz
	sv.add_child(v)
	for k in 12:
		await get_tree().process_frame
	await RenderingServer.frame_post_draw
	sv.get_texture().get_image().save_png(path)
	sv.queue_free()
