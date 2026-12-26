extends "res://tools/lesson_tap.gd"
## 托盤上方那行字什麼時候出現：--tool=tray_shot --pixel --out=<資料夾> [--lang=es] [--h=1600]（要換掉 APPDATA，見 lesson_tap.gd）

const Board = preload("res://scripts/proto_a/a_board.gd")

func _all() -> void:
	var seen: Array = SaveData.store.data["seen_intro"]
	seen.append_array(["tip_items", "tip_heart", "tip_train"])
	SaveData.store.data["cleared"]["a"] = [1, 2]
	var g: Node = await _open(3)
	_ok("第 3 關還有規則", _line(g) != "", _line(g))
	await _shot("tray_new")
	for lv in [3, 4, 5]:
		SaveData.store.mark_cleared("a", lv, 3)
	g = await _open(6)
	_ok("過了第 3 關就收掉", _line(g) == "", _line(g))
	await _shot("tray_known")
	await _fill(g, [0, 0])
	_ok("湊到 2 個只留光圈", _line(g) == "", _line(g))
	await _shot("tray_pair")
	await _fill(g, [0, 0, 1])
	_ok("被隔開還是會說", _line(g) != "", _line(g))
	await _shot("tray_split")
	await _fill(g, [0, 1, 2, 1])
	_ok("剩最後 1 格還是會說", _line(g) != "", _line(g))
	await _shot("tray_full")
	Session.endless = {"week": "2026-W52"}
	g = await _open(1)
	await _wait(1.0)
	if g._overlay:
		g._overlay.queue_free()
		g._overlay = null
	_ok("無限模式開局有規則（規則不同）", _line(g) != "", _line(g))
	await _shot("tray_endless")
	var n := 0
	while not g._tray_known and n < 40:
		n += 1
		var want := -1
		for b in g.board.block_count():
			if g.board.is_alive(b) and g.board.tap_ok(b) and (want < 0 or g.board.current_color(b) in g.board.buffer):
				want = b
		if want < 0:
			break
		await _click(g.view.get_global_transform() * g.view._block_rect(want).get_center())
		await _wait(0.6)
	await _wait(1.0)
	_ok("無限模式消過一次就收掉（點了 %d 塊）" % n, g._tray_known and (_line(g) == "" or g._shown_buffer.size() >= g.board.capacity - 1), _line(g))
	Session.endless = {}

func _line(g: Node) -> String:
	return g._tray_hint(Board.tray_note(g._shown_buffer, g.board.buffer_rule), g._shown_buffer.size() >= g.board.capacity - 1)

func _fill(g: Node, buf: Array) -> void:
	g.board.buffer.assign(buf)
	g._shown_buffer = g.board.buffer.duplicate()
	g._buffer_ctrl.queue_redraw()
	await _wait(0.4)
