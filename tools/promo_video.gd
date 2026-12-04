extends Node
## 宣傳影片／GIF 錄影（2026-11-27）：用 Godot 的錄影模式一格一格錄，不會因為電腦慢而掉格。
##   godot --path . --write-movie <資料夾>/f.png --fixed-fps 30 res://tools/promo_video.tscn -- --pixel [--lang=en]
## 之後用 ffmpeg 把 PNG 串成 mp4／gif（見 docs/itch/promo.md）。
## 內容（約 20 秒）：第 33 關玩幾步 → 第 40 關頭目戰 → 第 32 關最後幾步過關、拼出像素圖

const Session = preload("res://scripts/core/session.gd")

var _g: Node


func _ready() -> void:
	await get_tree().process_frame  # 等根節點準備好才能往視窗底下加場景
	SaveData.enabled = false
	var lang := "zh"  # 加 --lang=en 錄英文版（CrazyGames 用）
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--lang="):
			lang = a.substr(7)
	I18n.set_language(lang, false)
	AdManager.instant = true
	var st = SaveData.store
	for k in ["ftue_welcome", "ftue_l1", "boss"] + load("res://scripts/ui/game_a.gd").INTROS.keys():
		if not k in st.data["seen_intro"]:
			st.data["seen_intro"].append(k)
	for i in range(1, 32):
		st.mark_cleared("a", i, 3)
	await _play(33, 0, 9, 0.2)
	await _play(40, 0, 7, 0.2)
	await _play(32, 34, -1, 0.2)
	await _wait(2.5)
	get_tree().quit(0)


## 開第 level 關：先不播動畫走完前 silent 步，再一步一步點 taps 步（-1 = 點到過關）
func _play(level_no: int, silent: int, taps: int, gap: float) -> void:
	if _g:
		_g.queue_free()
		await get_tree().process_frame
	Session.proto = "a"
	Session.level = level_no
	_g = load("res://scenes/game_a.tscn").instantiate()
	get_tree().root.add_child(_g)  # 跟正式遊戲一樣直接放在視窗底下，版面才會對齊
	await _wait(0.3)
	if _g._overlay:
		_g._close_overlay()
	_g._end_observe(false)  # 影片不需要開局看盤面的 3 秒
	var sol: Array = _g.level["solution"]
	for k in silent:
		_g.board.tap(int(sol[k]))
	if silent > 0:
		_g._shown_buffer = _g.board.buffer.duplicate()
		_g._refresh()
		_g.view.queue_redraw()
	await _wait(0.5)
	var end := sol.size() if taps < 0 else mini(sol.size(), silent + taps)
	for k in range(silent, end):
		await _g._on_tap(int(sol[k]))
		await _wait(gap)
	await _wait(0.6)


func _wait(sec: float) -> void:
	await get_tree().create_timer(sec).timeout
