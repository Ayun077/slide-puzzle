extends "res://tools/help_shot.gd"
## 解鎖新功能的指引：--tool=unlock_shot --pixel --out=<資料夾> [--langs=zh] [--h=1600]（要換掉 APPDATA）
## 檢查：指著對的分頁、字沒超出；點牌子會進去、點分頁會進去、點別處只收掉；進去之後才講那一句話。

func _ready() -> void:
	if get_tree().root.has_meta("dialog_shot"):
		return
	get_tree().root.set_meta("dialog_shot", true)
	SaveData.enabled = false
	Leaderboard.set_online(false)
	for lang in _arg("langs", "zh").split(","):
		I18n.set_language(lang, false)
		for c: Array in [["cabin", 1, "card"], ["store", 3, "card"], ["cabin", 1, "tab"], ["store", 3, "away"]]:
			var st = load("res://scripts/core/save_store.gd").new()
			SaveData.store = st
			for lv in range(1, int(c[1]) + 1):
				st.mark_cleared("a", lv, 3)
			st.data["nickname"] = "Mori"
			st.data["seen_intro"].append_array(["opening_l1", "ftue_l1", "ftue_welcome", "name_ask"])
			if c[0] == "store":
				st.data["seen_intro"].append("unlock_cabin")
			var m: Node = await _open("res://scenes/main_menu.tscn")
			m._close_dialog()
			SaveData.enabled = true
			m._guide = {"popup": c[0], "dots": []}
			m._show_unlock_guide()
			SaveData.enabled = false
			await get_tree().create_timer(1.45).timeout
			var d: Control = m._dialog
			var ok: bool = is_instance_valid(d) and "_card" in d and is_instance_valid(d._card)
			var note := ""
			if ok:
				var r: Rect2 = d._card.get_global_rect()
				if not Rect2(Vector2.ZERO, _sv.size).encloses(r):
					note += " 超出"
				if String(d._tab.get_meta("tab")) != {"cabin": "camp", "store": "store"}[c[0]]:
					note += " 指錯分頁"
				_sv.get_texture().get_image().save_png("%s/%s_%s_%s.png" % [_arg("out", ""), lang, c[0], c[2]])
				SaveData.enabled = true
				await _tap_at({"card": r.get_center(), "tab": d._tab.get_global_rect().get_center(), "away": Vector2(360, 160)}[c[2]])
				await get_tree().create_timer(1.0).timeout
				SaveData.enabled = false
				var said: bool = is_instance_valid(m._dialog) and "_more" in m._dialog and m._dialog._more != null
				note += (" 進去了，也講了那句話" if said else " 沒過：沒進去") if c[2] != "away" else (" 只收掉" if not is_instance_valid(m._dialog) and m.get_tree().get_nodes_in_group("next_unlock").all(func(n: Node) -> bool: return n.visible) else " 沒過：沒收掉")
			print("shot ", lang, " ", c[0], " ", c[2], " ", "OK" if ok else "沒開", note)
	get_tree().quit()
