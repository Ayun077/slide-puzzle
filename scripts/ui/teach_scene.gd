extends "res://scripts/ui/end_scene.gd"
## 新方塊、新規則第一次出現（2027-01-01，原本是一張蓋在盤面上的筆記紙，示範盤面不會動，要按「看更多」才看得懂）：
## 風景裡立著一塊示範盤面，手指真的點給玩家看，主角在旁邊看；只留一句話和一顆鍵。

const RuleDemo = preload("res://scripts/ui/rule_demo.gd")


func make(g: Control, title: String, line: String, data: Dictionary, look: String, pal: Array[Color], go: Callable) -> Control:
	var root := _stage(g)
	root.z_index = 40
	var keys := _keys([[g.tr("知道了"), go, Ui.ACCENT]])
	root.add_child(keys)
	var y := g.size.y - Ui.safe_insets(g).y - 44.0 - 96.0
	keys.position = Vector2((g.size.x - 540.0) * 0.5, y)
	y = _note(root, line, y - 20.0)
	var foot := floorf(y / U) * U - 24.0
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	_paint_view(img, look, int(foot / U) - 108)
	var back := _layer(root, img, Vector2.ZERO)
	root.move_child(back, 0)
	_title_board(root, title)
	var head := (_oy + 40) * U
	var demo := RuleDemo.new()
	demo.position = Vector2(64, head)
	demo.setup(data, Vector2(W * U - 64.0, foot - head), pal)
	root.add_child(demo)
	var r := demo.board_rect()
	_stakes(img, r.position.x, r.end.x, r.position.y, int((foot - 88.0) / U))
	(back.texture as ImageTexture).update(img)
	var who: Dictionary = load("res://scripts/ui/forest_pages.gd").my_look()
	_alive(root, func(ci: Control) -> void:
		var age: float = demo.t - demo.joy  # 湊滿三個或達成目標：主角舉手跳一下
		var glad := age >= 0.0 and age < 1.0
		var hop := roundi(sin(age / 0.4 * PI) * 5.0) if age >= 0.0 and age < 0.4 else 0
		Critters.person(ci, Vector2(72, foot + 4.0), 30.0, _clock, 1.0, false, false, who, -1.0, "joy" if glad else "", {"arms": 3 if glad else 0, "frame": 0, "hop": hop}), 0.05)
	return root
