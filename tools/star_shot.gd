extends "res://tools/lesson_tap.gd"
## 愛心下面的三顆小星星：--tool=star_shot --pixel --out=<資料夾> [--lang=es] [--h=1600]（要換掉 APPDATA，見 lesson_tap.gd）

const Board = preload("res://scripts/proto_a/a_board.gd")
const Lib = preload("res://scripts/core/level_library.gd")

func _all() -> void:
	SaveData.store.data["seen_intro"].append_array(["tip_items", "tip_heart", "tip_train"])
	for lv in [4, 5]:
		SaveData.store.mark_cleared("a", lv, 3)
	var g: Node = await _open(4)
	_ok("第 4 關（只看愛心）不顯示星星", not g._star_row.visible)
	g = await _open(6)
	_ok("第 6 關開局：兩顆亮、連擊 0", g._star_row.visible and g._star_state() == [2, 0], g._star_state())
	await _shot("star_open")
	g.board.streak = 2
	g._set_info()
	await _wait(0.2)
	await _shot("star_two")
	g.board.streak = 3
	g.board.best_streak = 3
	g._set_info()
	await _wait(0.2)
	await _shot("star_pop")
	await _wait(0.6)
	_ok("連到 3 次：三顆亮、格子收掉", g._star_state() == [3, -1], g._star_state())
	await _shot("star_done")
	g = await _open(6)
	await _bump(g)
	_ok("撞一次：剩兩顆、格子收掉", g._star_state() == [2, -1], g._star_state())
	await _shot("star_bump")
	await _click(g._undo_btn.get_global_rect().get_center())
	await _wait(1.0)
	_ok("撤銷：愛心回來、星星不回來", g.board.hearts == 3 and g._star_state() == [2, -1], [g.board.hearts, g._star_state()])
	g = await _open(7)
	_ok("第 7 關沒有連擊條件：不顯示星星", not g._star_row.visible)
	var three := 8
	while not (Board.chain_feasible(Lib.load_level("a", three)) and three % 5 != 0):
		three += 1
	for lv in [6, three]:  # 照內建解真的打完，看最後亮的和過關給的一不一樣；第二關會連到 3 次
		SaveData.store.mark_cleared("a", lv, 1)
		g = await _open(lv)
		if g._overlay:
			g._close_intro()
			await _wait(0.5)
		var last: Array = []
		var most := 0
		for b in g.level["solution"]:
			if g.board.state != 0:
				break
			if g.board.is_alive(int(b)):
				await _click(g.view.get_global_transform() * g.view._block_rect(int(b)).get_center())
				await _wait(0.45)
				last = g._star_state()
				most = maxi(most, int(last[1]))
		await _wait(1.5)
		if lv == three:
			_ok("  真的連到 3 次、第三顆亮", g._star_state()[0] == 3)
		_ok("第 %d 關打完：亮的星星＝過關拿到的（連擊格最多亮 %d）" % [lv, most], g.board.stars() > 0 and g._star_state()[0] == g.board.stars(), [g._star_state(), g.board.stars(), g.board.best_streak])
