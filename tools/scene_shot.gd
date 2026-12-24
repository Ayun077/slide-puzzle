extends Node
## 四頁場景版截圖（2026-12-24）：--tool=scene_shot --pixel --out=<資料夾> [--h=1280] [--langs=zh] [--only=festival] [--old]
## 用假的存檔畫，不會動到真正的存檔。
var _sv: SubViewport


func _arg(key: String, def: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + key + "="):
			return a.substr(key.length() + 3)
	return def


func _ready() -> void:
	SaveData.enabled = false
	var out := _arg("out", "") + "/"
	var SP = load("res://scripts/ui/scene_pages.gd")
	var AC = load("res://scripts/proto_a/a_custom.gd")
	var AP = load("res://scripts/proto_a/a_pictures.gd")
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		for case in _arg("cases", "festival:2026-12-22,modes,records,custom").split(","):
			var pg := String(case).get_slice(":", 0)
			for v in _arg("looks", "a,b").split(","):
				for full in _arg("fill", "1").split(","):
					var st = load("res://scripts/core/save_store.gd").new()
					if full == "1":
						for lv in range(1, 31):
							st.mark_cleared("a", lv, 3 if lv % 4 else 2)
						st.data["expedition"]["best"] = 6
						st.data["daily"]["best_streak"] = 7
						st.data["daily"]["streak"] = 3
						st.data["endless"]["best"] = 4280
						st.data["endless"]["games"] = 6
						for k in 5:
							var p: Dictionary = AP.PICTURES[[5, 12, 17, 23, 30][k]]
							st.data["custom"].append({"name": p["name"], "code": AC.encode(p["rows"], p["name"], "normal")})
					st.data["seen_intro"].append("ftue_welcome")
					SaveData.store = st
					SP.look[pg] = "" if v == "old" else v
					if _sv:
						_sv.queue_free()
						await get_tree().process_frame
					_sv = SubViewport.new()
					_sv.size = Vector2i(720, int(_arg("h", "1280")))
					_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
					add_child(_sv)
					var menu: Node = load("res://scenes/main_menu.tscn").instantiate()
					_sv.add_child(menu)
					for i in 4:
						await get_tree().process_frame
					match pg:
						"festival":
							menu.adventure.date_override = String(case).get_slice(":", 1)
							if full == "1":
								var F = load("res://scripts/core/festivals.gd")
								var s: Dictionary = F.state(st, F.current(menu.adventure.date_override))
								s["cleared"] = [0, 1]
								s["tokens"] = 6
							menu.adventure.show_festival()
						"modes": menu.show_challenges()
						"records": menu._show_records()
						"custom": menu.show_custom()
					for i in 14:
						await get_tree().process_frame
					var nm := "%s_%s_%s%s%s" % [pg, v, lang, "" if full == "1" else "_new", ("_" + String(case).get_slice(":", 1).substr(5, 2)) if ":" in case else ""]
					_sv.get_texture().get_image().save_png(out + nm + ".png")
					print(nm)
	get_tree().quit()
