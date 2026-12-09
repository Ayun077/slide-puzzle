extends Node
## Android 的 AdMob（poingstudios godot-admob 5.1.0，2026-12-09）。只有 AdManager 在 Android 上才會載入這個檔。
## 流程：啟動 → 使用者同意（UMP，歐洲等地區會跳同意視窗）→ 初始化 → 預先載入激勵廣告與插頁廣告。
## 對外只有 show_rewarded()（回傳有沒有看完）、show_interstitial()、privacy_options_required()、show_privacy_options()。

const AdConfig = preload("res://scripts/core/ad_config.gd")
const LOAD_WAIT_MS := 8000  # 玩家按了「看廣告」但廣告還沒載好：最多等這麼久

var _started := false
var _rewarded: RewardedAd
var _interstitial: InterstitialAd
var _loading_rewarded := false
var _loading_interstitial := false
var _showing := false
var _earned := false


func _ready() -> void:
	var params := ConsentRequestParameters.new()
	UserMessagingPlatform.consent_information.update(params, _on_consent_info, func(_e: FormError) -> void: _start())


func _on_consent_info() -> void:
	if UserMessagingPlatform.consent_information.get_is_consent_form_available() \
			and UserMessagingPlatform.consent_information.get_consent_status() == ConsentInformation.ConsentStatus.REQUIRED:
		UserMessagingPlatform.load_consent_form(
			func(form: ConsentForm) -> void: form.show(func(_e: FormError) -> void: _start()),
			func(_e: FormError) -> void: _start())
	else:
		_start()


func _start() -> void:
	if _started:
		return
	_started = true
	var cfg := RequestConfiguration.new()
	cfg.max_ad_content_rating = RequestConfiguration.MAX_AD_CONTENT_RATING_PG  # 闔家遊戲：不出現限制級廣告
	MobileAds.set_request_configuration(cfg)
	var listener := OnInitializationCompleteListener.new()
	listener.on_initialization_complete = func(_s: InitializationStatus) -> void:
		_load_rewarded()
		_load_interstitial()
	MobileAds.initialize(listener)


func _debug() -> bool:
	return OS.is_debug_build()


func _load_rewarded() -> void:
	if _rewarded or _loading_rewarded or not _started:
		return
	_loading_rewarded = true
	var cb := RewardedAdLoadCallback.new()
	cb.on_ad_loaded = func(ad: RewardedAd) -> void:
		_loading_rewarded = false
		_rewarded = ad
	cb.on_ad_failed_to_load = func(e: LoadAdError) -> void:
		_loading_rewarded = false
		print("[Ad] rewarded failed to load: ", e.message)
	RewardedAdLoader.new().load(AdConfig.unit("rewarded", _debug()), AdRequest.new(), cb)


func _load_interstitial() -> void:
	if _interstitial or _loading_interstitial or not _started:
		return
	_loading_interstitial = true
	var cb := InterstitialAdLoadCallback.new()
	cb.on_ad_loaded = func(ad: InterstitialAd) -> void:
		_loading_interstitial = false
		_interstitial = ad
	cb.on_ad_failed_to_load = func(e: LoadAdError) -> void:
		_loading_interstitial = false
		print("[Ad] interstitial failed to load: ", e.message)
	InterstitialAdLoader.new().load(AdConfig.unit("interstitial", _debug()), AdRequest.new(), cb)


## 播一則激勵廣告；看完（拿到獎勵）回傳 true
func show_rewarded() -> bool:
	if not _rewarded:
		_load_rewarded()
		var t0 := Time.get_ticks_msec()
		while not _rewarded and Time.get_ticks_msec() - t0 < LOAD_WAIT_MS:
			await get_tree().process_frame
		if not _rewarded:
			return false
	var ad := _rewarded
	_rewarded = null
	_earned = false
	_showing = true
	var cbs := FullScreenContentCallback.new()
	cbs.on_ad_dismissed_full_screen_content = func() -> void: _showing = false
	cbs.on_ad_failed_to_show_full_screen_content = func(_e: AdError) -> void: _showing = false
	ad.full_screen_content_callback = cbs
	var reward := OnUserEarnedRewardListener.new()
	reward.on_user_earned_reward = func(_item: RewardedItem) -> void: _earned = true
	ad.show(reward)
	while _showing:
		await get_tree().process_frame
	ad.destroy()
	_load_rewarded()  # 先載好下一則
	return _earned


## 播一則插頁廣告（沒載好就跳過這次）
func show_interstitial() -> void:
	if not _interstitial:
		_load_interstitial()
		return
	var ad := _interstitial
	_interstitial = null
	_showing = true
	var cbs := FullScreenContentCallback.new()
	cbs.on_ad_dismissed_full_screen_content = func() -> void: _showing = false
	cbs.on_ad_failed_to_show_full_screen_content = func(_e: AdError) -> void: _showing = false
	ad.full_screen_content_callback = cbs
	ad.show()
	while _showing:
		await get_tree().process_frame
	ad.destroy()
	_load_interstitial()


## 這個地區的玩家要能在設定裡重新選擇廣告同意（歐洲等地區，Google 規定）
func privacy_options_required() -> bool:
	return UserMessagingPlatform.consent_information.get_privacy_options_requirement_status() \
		== ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED


func show_privacy_options() -> void:
	UserMessagingPlatform.show_privacy_options_form(func(_e: FormError) -> void: pass)
