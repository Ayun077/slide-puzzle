extends "res://tools/lesson_tap.gd"
## 無限模式結束卡：真的玩到結束，再按「成績」「再玩一次」。--tool=endless_end --pixel --out=<資料夾> [--lang=es] [--h=1600]（要換掉 APPDATA，見 lesson_tap.gd）

func _btn(root: Node, text: String) -> Button:
	for b: Button in root.find_children("*", "Button", true, false):
		if b.text == text and b.is_visible_in_tree():
			return b
	return null

func _press(root: Node, text: String) -> void:
	var b := _btn(root, text)
	_ok("  有「%s」這顆按鍵" % text, b != null)
	if b:
		await _click(b.get_global_rect().get_center())
		await _wait(0.6)

## 先滑出 good 塊，再一直撞到愛心用完
func _lose(g: Node, good: int) -> void:
	for n in 60:
		if g.board.state != 0 or g._overlay:
			break
		var hit := -1
		for b in g.board.block_count():
			if g.board.is_alive(b) and g.board.tap_ok(b) == (n < good):
				hit = b
				if n >= good or g.board.current_color(b) in g.board.buffer:
					break
		if hit < 0:
			good = 0 if n < good else n + 2
			continue
		await _click(g.view.get_global_transform() * g.view._block_rect(hit).get_center())
		await _wait(0.5)
	await _wait(1.5)

func _card(g: Node, name: String, record: bool) -> void:
	_ok("結束後跳出結束卡（%s）" % name, g._overlay != null and g.board.state != 0)
	if g._overlay == null:
		return
	var texts: Array = g._overlay.find_children("*", "Label", true, false).filter(func(l: Label) -> bool: return l.is_visible_in_tree() and l.text != "").map(func(l: Label) -> String: return l.text)
	_ok("  破紀錄兩句（新紀錄、分數；再破一次多一句高了幾分），沒破三句（原因、分數、本週最佳）", texts.size() == ((2 if name == "new" else 3) if record else 3) and (tr("愛心用完了") in texts) != record, texts)
	_ok("  分數是這一局的分數", load("res://scripts/core/scoring.gd").comma(g.eboard.score) in texts)
	_ok("  有沒有破紀錄寫對", (tr("本週新紀錄！") in texts) == record)
	_ok("  沒進狂熱就不寫狂熱", g.eboard.fever > 0 or g._pull_btn.text != tr("狂熱時間：不會掉新排"), g.eboard.fever)
	var medals: Array = g._overlay.find_children("*", "Control", true, false).filter(func(c: Control) -> bool: return c.custom_minimum_size == Vector2(66, 90) and c.is_visible_in_tree())
	_ok("  破紀錄才有金牌，而且有掛出來", medals.size() == (1 if record else 0) and (not record or medals[0].scale.x > 0.9), medals.size())
	await _shot("over_" + name)

func _all() -> void:
	SaveData.store.data["seen_intro"].append_array(["tip_items", "tip_heart", "tip_train", "endless"])
	Session.endless = {"week": "2026-W52"}
	var g: Node = await _open(1)
	await _lose(g, 8)
	_ok("彩帶那層跟畫面一樣大", g.fx.size == g.size, g.fx.size)
	await _card(g, "new", true)
	var first: int = g.eboard.score
	var gold: int = mini(150, floori(first / 10.0))
	_ok("  金幣照給", SaveData.store.gold() >= gold and gold > 0, SaveData.store.gold())
	var card: Control = g._overlay
	await _press(card, tr("成績"))
	await _shot("over_detail")
	var all := ""
	for l: Label in g.find_children("*", "Label", true, false):
		all += l.text.replace("\u2060", "").replace("\u00a0", " ") + "\n"  # 斷行用的看不見字元先拿掉
	_ok("  成績裡有結束的原因", tr("愛心用完了") in all)
	_ok("  成績裡有組數、波次、歷史最佳、金幣", (tr("到第 %d 波・最高連擊 %d") % [g.eboard.wave(), g.eboard.best_combo]) in all and (tr("+%d 金幣") % gold) in all and (tr("・歷史最佳 %s 分") % str(first)).lstrip("・· ") in all)
	await _press(g, tr("知道了"))
	_ok("  關掉成績就回到結束卡", is_instance_valid(card) and card.is_visible_in_tree() and _btn(g, tr("知道了")) == null)
	await _press(card, tr("再玩一次"))
	_ok("  再玩一次：開新的一局，分數歸零", g._overlay == null and g.board.state == 0 and g.eboard.score == 0)
	await _lose(g, 0)
	await _card(g, "old", false)
	_ok("  紀錄沒有被蓋掉", int(SaveData.store.data["endless"]["week_best"]) == first)
	# 差一點就追上
	g._overlay.queue_free()
	g._overlay = null
	g.eboard.score = maxi(1, first * 8 / 10)
	g._endless_over()
	await _wait(2.6)
	await _card(g, "near", false)
	# 再破一次：舊紀錄的繩子留在下面，箭頭寫高了幾分；差 1 分、差很多都要放得下
	for c: Array in [["again", first * 2], ["one", first * 2 + 1]]:
		g._overlay.queue_free()
		g._overlay = null
		g.eboard.score = c[1]
		g._endless_over()
		await _wait(2.6)
		await _card(g, c[0], true)
	# 分數很大也放得下
	g._overlay.queue_free()
	g._overlay = null
	g.eboard.score = 1234567
	g._endless_over()
	await _wait(2.6)
	await _card(g, "big", true)
	Session.endless = {}
