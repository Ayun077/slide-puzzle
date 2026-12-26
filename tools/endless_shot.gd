extends "res://tools/lesson_tap.gd"
## 無限模式的分數和「下一排」：--tool=endless_shot --pixel --out=<資料夾> [--lang=es] [--h=1600]（要換掉 APPDATA，見 lesson_tap.gd）

func _all() -> void:
	SaveData.store.data["seen_intro"].append_array(["tip_items", "tip_heart", "tip_train", "endless"])
	Session.endless = {"week": "2026-W52"}
	var g: Node = await _open(1)
	_ok("一長串小字沒了", g._info.text == "" and g._info_text() == "")
	_ok("「下一排」在盤面寬度裡面", g._next_ctrl.position.x >= 0.0 and g._next_ctrl.position.x + g._next_ctrl.size.x <= 720.0)
	await _shot("end_open")
	var bad := 0
	var falls := 0
	var shot := false
	for n in 14:
		var want := -1
		for b in g.board.block_count():
			if g.board.is_alive(b) and g.board.tap_ok(b) and (want < 0 or g.board.current_color(b) in g.board.buffer):
				want = b
		if want < 0 or g.board.state != 0:
			break
		var left: int = g._next_left()
		var rows: int = g.eboard.rows
		var hot: bool = g.eboard.fever > 0
		await _click(g.view.get_global_transform() * g.view._block_rect(want).get_center())
		await _wait(0.9)
		if g.eboard.rows > rows:
			falls += 1
			if left != 1 and not hot:
				bad += 1
		elif left == 1 and not hot and g.eboard.fever == 0:
			bad += 1
		if g._next_left() == 1 and not shot:
			shot = true
			await _shot("end_last")
	_ok("格子剩 1 就真的掉下一排（掉了 %d 次）" % falls, bad == 0 and falls > 0, bad)
	_ok("分數有在加", g.eboard.score > 0 and g._score_seen == g.eboard.score, g.eboard.score)
	g._combo_pop(tr("連擊 ×%d！") % 3)
	g.eboard.score = 12340
	g._set_info()
	await _wait(0.4)
	await _shot("end_combo")
	await _wait(1.0)
	g.eboard.fever = 5
	g._refresh()
	await _wait(0.5)
	await _shot("end_fever")
	Session.endless = {}
