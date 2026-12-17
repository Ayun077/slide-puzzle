extends Node
## 遊玩時間提醒（自動載入，2026-11-23 開發者要求）
## 設定 settings.play_mode：
##   "offwork" 下班時間 → 不提醒
##   "break"   休息時間 → 每玩 10 分鐘跳一次提醒，免得玩到忘記時間
## 只有視窗在前景時才計時；切換模式會從 0 重新算。

const EVERY := 600.0

var played := 0.0  # 這次切到「休息時間」後累積的遊玩秒數
var _dlg: Control


func mode() -> String:
	return String(SaveData.store.data["settings"].get("play_mode", "offwork"))


func set_mode(m: String) -> void:
	SaveData.store.data["settings"]["play_mode"] = m
	SaveData.save_data()
	played = 0.0


func _process(delta: float) -> void:
	if mode() != "break" or not get_window().has_focus():
		return
	played += delta
	if played >= EVERY:
		played = 0.0
		_remind()


func is_open() -> bool:
	return is_instance_valid(_dlg)


func dismiss() -> void:
	_close()


func _remind() -> void:
	var scene := get_tree().current_scene
	if scene == null or not scene is Control or is_instance_valid(_dlg):
		return
	var Ui = load("res://scripts/ui/ui.gd")
	Sfx.play("star")
	if scene.has_method("pause_external"):
		scene.pause_external(true)
	_dlg = Ui.overlay(scene, tr("休息一下吧"), tr("又玩了 %d 分鐘囉。站起來伸展一下、喝口水，再回來繼續拆圖！") % int(EVERY / 60.0), Ui.ACCENT, [[tr("好，我知道了"), _close, Ui.ACCENT]])


func _close() -> void:
	var scene := get_tree().current_scene
	if scene and scene.has_method("pause_external"):
		scene.pause_external(false)
	if is_instance_valid(_dlg):
		_dlg.queue_free()
	_dlg = null
