extends Node
## 廣告管理（目前是「模擬模式」：顯示 1.2 秒假廣告後直接給獎勵）
##
## 上架前接 AdMob：
##   1. 安裝 Godot 4 的 AdMob 外掛（例如 poingstudios/godot-admob-plugin）
##   2. 把 _play_rewarded() 換成外掛的「載入 + 顯示激勵廣告」，
##      在「使用者獲得獎勵」回呼裡呼叫 on_reward
##   遊戲其他地方都只呼叫 show_rewarded()，不需要改。
##
## 廣告版位（里程碑 2 才會接上，全部是玩家「自己選擇看」的激勵廣告）：
##   continue    失敗時繼續
##   item        看廣告獲得 1 個道具
##   double_gold 過關金幣 ×2
##   attempt     同一關今天的 3 次挑戰用完時，多挑戰一次
##   fish／visitor／expedition（2026-11-26）：釣魚多 3 竿、訪客委託金幣 ×2、森林探險第 3 趟，各每天一次（ad_rules.gd）
##   插頁廣告：主線第 10 關以後每 3 關才一次，且永遠不在關卡進行中出現（時機見 scripts/core/ad_rules.gd）

const Release = preload("res://scripts/core/release.gd")
const MOCK_DURATION := 1.2

var instant := false        # 自動測試時設為 true，不等待
var _busy := false
var _layer: CanvasLayer
var _label: Label

const PLACEMENT_NAMES := {
	"continue": "失敗時繼續",
	"item": "獲得道具",
	"double_gold": "雙倍金幣",
	"attempt": "多挑戰一次",
	"interstitial": "插頁廣告",
	"fish": "多釣 3 次",
	"visitor": "委託金幣 ×2",
	"expedition": "多出發一次",
}


func is_busy() -> bool:
	return _busy


func show_rewarded(placement: String, on_reward: Callable) -> void:
	if _busy:
		return
	_busy = true
	print("[Ad] rewarded: ", placement)
	await _play_rewarded(placement)
	_busy = false
	on_reward.call()


func show_interstitial() -> void:
	if not Release.ADS or _busy or instant or bool(SaveData.store.data["shop"].get("no_ads", false)):
		return  # 買了「移除廣告」就不播插頁廣告（看廣告換獎勵仍可自己選）
	_busy = true
	print("[Ad] interstitial")
	await _play_mock("interstitial")
	_busy = false


func _play_rewarded(placement: String) -> void:
	if instant:
		return
	await _play_mock(placement)


func _play_mock(placement: String) -> void:
	_ensure_overlay()
	_label.text = tr("（測試）廣告播放中…\n%s") % tr(PLACEMENT_NAMES.get(placement, placement))
	_layer.visible = true
	await get_tree().create_timer(MOCK_DURATION).timeout
	_layer.visible = false


func _ensure_overlay() -> void:
	if _layer:
		return
	_layer = CanvasLayer.new()
	_layer.layer = 100
	add_child(_layer)
	var bg := ColorRect.new()
	bg.color = Color(0, 0, 0, 0.88)
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_STOP
	_layer.add_child(bg)
	_label = Label.new()
	_label.set_anchors_preset(Control.PRESET_FULL_RECT)
	_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_label.add_theme_font_size_override("font_size", 40)
	bg.add_child(_label)
