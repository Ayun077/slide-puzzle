extends Node
## 廣告管理
## - Android：AdMob（addons/admob，2026-12-09 接上；實際播放在 scripts/ui/admob_android.gd，廣告單元 ID 在 scripts/core/ad_config.gd）
## - CrazyGames 網頁版：CrazyGames SDK（見下方）
## - 電腦（開發測試）：模擬模式，顯示 1.2 秒假廣告後直接給獎勵
## - Android 但外掛沒載入：沒有廣告（不提供看廣告按鈕，也不會白給獎勵）
## 遊戲其他地方都只呼叫 show_rewarded()／show_interstitial()，不需要改。
##
## 廣告版位（里程碑 2 才會接上，全部是玩家「自己選擇看」的激勵廣告）：
##   continue    失敗時繼續
##   item        看廣告獲得 1 個道具
##   double_gold 過關金幣 ×2
##   attempt     同一關今天的 3 次挑戰用完時，多挑戰一次
##   fish／visitor／expedition（2026-11-26）：釣魚多 3 竿、訪客委託金幣 ×2、森林探險第 3 趟，各每天一次（ad_rules.gd）
##   插頁廣告：主線第 10 關以後每 3 關才一次，且永遠不在關卡進行中出現（時機見 scripts/core/ad_rules.gd）
##
## 2026-11-27 CrazyGames 版（Release.PORTAL）：廣告走 CrazyGames SDK（網頁的 window.bfSdk，寫在 export_presets.cfg「Web CrazyGames」的 head_include）。
##   廣告播放時擋住畫面、靜音；沒播成功不給獎勵；SDK 要求靜音（muteAudio）時整個遊戲靜音。
##   也負責通知平台「正在玩／休息中」（gameplayStart／gameplayStop）與大成就（happytime）。

const Release = preload("res://scripts/core/release.gd")
const Ui = preload("res://scripts/ui/ui.gd")
const AdRules = preload("res://scripts/core/ad_rules.gd")
const MOCK_DURATION := 1.2
const NO_FILL_WAIT_MS := 30000  # 送出請求後這麼久都沒開始播，就當作沒有廣告

var instant := false        # 自動測試時設為 true，不等待
var unavailable := false    # 確定這次沒有廣告可看（基本上架期間、擋廣告）：不再提供看廣告按鈕
var _busy := false
var _layer: CanvasLayer
var _label: Label
var _js_cb: JavaScriptObject  # JS 回呼要留著，不然會被回收
var _ad_state := ""           # ""（等待中）／started／finished／error
var _ad_error := ""
var _last_rewarded_ms := 0
var _gameplay := false
var _ad_muted := false
var _sdk_muted := false
var _poll := 0.0
var _admob: Node  # Android 的 AdMob（admob_android.gd）；沒有外掛時是 null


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


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	if OS.has_feature("android") and Release.ADS and Engine.has_singleton("PoingGodotAdMob"):
		_admob = load("res://scripts/ui/admob_android.gd").new()
		add_child(_admob)


func _android() -> bool:
	return OS.has_feature("android")


## 歐洲等地區要能在設定裡重新選擇廣告同意（Google 規定）
func privacy_options_required() -> bool:
	return _admob != null and _admob.privacy_options_required()


func show_privacy_options() -> void:
	if _admob:
		_admob.show_privacy_options()


func _portal() -> bool:
	return Release.PORTAL and OS.has_feature("web")


func _sdk() -> JavaScriptObject:
	return JavaScriptBridge.get_interface("bfSdk") if _portal() else null


func is_busy() -> bool:
	return _busy


## 現在可以提供「看廣告換…」按鈕嗎（沒有廣告的版本一律不行）
func can_offer_rewarded() -> bool:
	if not Release.ADS:
		return false
	if _android():
		return _admob != null
	if not _portal():
		return true
	return AdRules.can_offer_rewarded(Time.get_ticks_msec(), _last_rewarded_ms, unavailable)


## 看激勵廣告：看完才呼叫 on_reward；沒播成功呼叫 on_fail（並提示稍後再試），不給獎勵
func show_rewarded(placement: String, on_reward: Callable, on_fail: Callable = Callable()) -> void:
	if _busy:
		return
	_busy = true
	print("[Ad] rewarded: ", placement)
	var ok: bool = await _play_rewarded(placement)
	_busy = false
	if ok:
		_last_rewarded_ms = Time.get_ticks_msec()
		on_reward.call()
	else:
		if on_fail.is_valid():
			on_fail.call()
		var scene := get_tree().current_scene
		if scene is Control:
			Ui.toast(scene, tr("目前沒有廣告可以看，請稍後再試"), 2.0)


func show_interstitial() -> void:
	if not Release.ADS or _busy or instant or bool(SaveData.store.data["shop"].get("no_ads", false)):
		return  # 買了「移除廣告」就不播插頁廣告（看廣告換獎勵仍可自己選）
	_busy = true
	print("[Ad] interstitial")
	if _portal():
		await _play_sdk("midgame")  # 頻率由 SDK 控制（太早的請求會被忽略）
	elif _admob:
		_set_ad_mute(true)
		await _admob.show_interstitial()
		_set_ad_mute(false)
	elif not _android():
		await _play_mock("interstitial")
	_busy = false


func _play_rewarded(placement: String) -> bool:
	if instant:
		return true
	if _portal():
		return await _play_sdk("rewarded")
	if _android():
		if _admob == null:
			return false
		_set_ad_mute(true)
		var ok: bool = await _admob.show_rewarded()
		_set_ad_mute(false)
		return ok
	await _play_mock(placement)
	return true


## 透過 CrazyGames SDK 播一則廣告；播完回傳 true。播放期間擋住畫面、靜音
func _play_sdk(kind: String) -> bool:
	var sdk := _sdk()
	if sdk == null:
		return false
	_ensure_overlay()
	_label.text = ""
	_layer.visible = true
	_ad_state = ""
	_ad_error = ""
	if _js_cb == null:
		_js_cb = JavaScriptBridge.create_callback(_on_sdk_event)
	sdk.ad(kind, _js_cb)
	var t0 := Time.get_ticks_msec()
	while _ad_state == "" or _ad_state == "started":
		if _ad_state == "" and Time.get_ticks_msec() - t0 > NO_FILL_WAIT_MS:
			_ad_state = "error"
			_ad_error = "timeout"
			break
		await get_tree().process_frame
	_set_ad_mute(false)
	_layer.visible = false
	if _ad_state == "error":
		print("[Ad] error: ", _ad_error)
		if _ad_error in ["adsDisabled", "adblock"]:
			unavailable = true
	return _ad_state == "finished"


func _on_sdk_event(args: Array) -> void:
	var ev := String(args[0]) if args.size() > 0 else "error"
	match ev:
		"started":
			_ad_state = "started"
			_set_ad_mute(true)  # 規定：真的開始播才靜音
		"finished":
			_ad_state = "finished"
		_:
			_ad_state = "error"
			_ad_error = String(args[1]) if args.size() > 1 else "other"


func _set_ad_mute(on: bool) -> void:
	_ad_muted = on
	AudioServer.set_bus_mute(0, _ad_muted or _sdk_muted)


## 平台要求靜音（muteAudio 設定）時，遊戲裡的音量開關不能把聲音打開：直接把主音軌靜音
func _process(delta: float) -> void:
	if not _portal():
		return
	_poll -= delta
	if _poll > 0.0:
		return
	_poll = 0.5
	var sdk := _sdk()
	if sdk == null:
		return
	var m := bool(sdk.muted())
	if m != _sdk_muted:
		_sdk_muted = m
		AudioServer.set_bus_mute(0, _ad_muted or _sdk_muted)


## 通知平台：玩家正在玩（true）／休息中（false：選單、結算、暫停）。重複呼叫會自動略過
func set_gameplay(on: bool) -> void:
	if on == _gameplay:
		return
	_gameplay = on
	var sdk := _sdk()
	if sdk != null:
		sdk.game("gameplayStart" if on else "gameplayStop")


## 大成就（打倒章末頭目）：平台規定少用
func happytime() -> void:
	var sdk := _sdk()
	if sdk != null:
		sdk.game("happytime")


func _play_mock(placement: String) -> void:
	_ensure_overlay()
	_label.text = tr("（測試）廣告播放中…
%s") % tr(PLACEMENT_NAMES.get(placement, placement))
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
