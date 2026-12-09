extends Node
## 儲值服務（自動載入）。
## - Android：接 Google Play 付款（addons/GodotGooglePlayBilling，2026-12-09）。付款成功 → Products.grant() → 存檔 →
##   消耗型商品 consume、永久商品 acknowledge（Google 規定 3 天內沒確認會自動退款）。價格用 Play 回傳的在地價格。
## - 電腦（開發測試）：模擬版，按確定就直接發放，不會扣錢。
## - Android 但外掛沒載入：一律購買失敗（不能在正式版白送東西）。
## 純資料的判斷（哪些要消耗、回應怎麼讀）在 scripts/core/play_billing.gd。

const Products = preload("res://scripts/core/products.gd")
const PlayBilling = preload("res://scripts/core/play_billing.gd")
const BILLING_SCRIPT := "res://addons/GodotGooglePlayBilling/BillingClient.gd"
const PLUGIN := "GodotGooglePlayBilling"

signal _restored(count: int)

var _busy := false
var _billing: Node  # BillingClient（只有 Android 有）
var _prices := {}   # 商品 id → Play 的在地價格字串
var _pending := {}  # 商品 id → 購買完成時要呼叫的 on_done(ok)
var _restoring := false


func _ready() -> void:
	if not play_mode():
		return
	_billing = load(BILLING_SCRIPT).new()
	add_child(_billing)
	_billing.connected.connect(_on_connected)
	_billing.query_product_details_response.connect(_on_product_details)
	_billing.query_purchases_response.connect(_on_purchases)
	_billing.on_purchase_updated.connect(_on_purchase_updated)
	_billing.start_connection()


## 是不是走真正的 Google Play 付款
func play_mode() -> bool:
	return OS.has_feature("android") and Engine.has_singleton(PLUGIN)


## 模擬付款（電腦上測試用）：確認視窗會註明「不會扣款」
func is_mock() -> bool:
	return not OS.has_feature("android")


func is_busy() -> bool:
	return _busy


## 顯示用價格：Play 回傳的在地價格；還沒拿到（或模擬版）用台幣
func price_label(id: String) -> String:
	if _prices.has(id):
		return String(_prices[id])
	var p := Products.find(id)
	return "NT$%d" % int(p.get("price_twd", 0))


## 購買確認視窗的內文（模擬版註明不會扣款）
func confirm_text(name: String, id: String) -> String:
	if is_mock():
		return tr("「%s」　%s\n（測試版：模擬付款，不會扣款）") % [name, price_label(id)]
	return "「%s」　%s" % [name, price_label(id)]


## 購買儲值商品。on_done(ok: bool)
func purchase(id: String, on_done: Callable) -> void:
	if _busy or not Products.can_buy(SaveData.store, id):
		on_done.call(false)
		return
	if is_mock():
		_busy = true
		print("[IAP] mock purchase: ", id)
		await get_tree().create_timer(0.35).timeout
		var ok := Products.grant(SaveData.store, id)
		if ok:
			SaveData.save_data()
		_busy = false
		on_done.call(ok)
		return
	if not play_mode() or not await _ensure_connected():
		on_done.call(false)
		return
	_busy = true
	_pending[id] = on_done
	var r: Dictionary = _billing.purchase(id)
	if int(r.get("response_code", PlayBilling.OK)) != PlayBilling.OK:
		print("[IAP] purchase failed to start: ", r.get("debug_message", ""))
		_finish(id, false)


## 恢復購買：向 Google Play 查還有效的購買，把沒拿到的補發。回傳補發的數量（模擬版回傳已擁有的永久商品數）
func restore() -> int:
	if is_mock():
		return Products.restore(SaveData.store)
	if not play_mode() or not await _ensure_connected():
		return 0
	_restoring = true
	_billing.query_purchases(0)  # ProductType.INAPP
	return await _restored


func _ensure_connected() -> bool:
	if _billing.is_ready():
		return true
	_billing.start_connection()
	var t0 := Time.get_ticks_msec()
	while not _billing.is_ready() and Time.get_ticks_msec() - t0 < 6000:
		await get_tree().process_frame
	return _billing.is_ready()


func _on_connected() -> void:
	_billing.query_product_details(PackedStringArray(Products.LAUNCH_IAP), 0)  # ProductType.INAPP
	_billing.query_purchases(0)  # 上次付款後還沒發放／確認就關掉遊戲的，補做


func _on_product_details(response: Dictionary) -> void:
	_prices.merge(PlayBilling.parse_prices(response), true)


func _on_purchases(response: Dictionary) -> void:
	var n := _handle(PlayBilling.purchases_of(response))
	for id in _pending.keys():  # 「已經買過」後查回來，但這次沒有可發的（永久商品早就有了）
		_finish(id, Products.owns(SaveData.store, id))
	if _restoring:
		_restoring = false
		_restored.emit(n)


func _on_purchase_updated(response: Dictionary) -> void:
	var code := int(response.get("response_code", -1))
	if code == PlayBilling.ITEM_ALREADY_OWNED:
		_billing.query_purchases(0)  # 已經買過（換手機、重裝）：查回來補發，_on_purchases 會通知等待中的購買
		return
	if code != PlayBilling.OK:
		print("[IAP] purchase not completed: ", code, " ", response.get("debug_message", ""))
		for id in _pending.keys():
			_finish(id, false)
		return
	_handle(PlayBilling.purchases_of(response))
	if not _pending.is_empty():  # 回應裡沒有已付款的（例如選了之後再付款）：先告訴畫面沒完成，付款完成後下次開遊戲自動發放
		for id in _pending.keys():
			_finish(id, false)
		_toast(tr("付款還在處理中，完成後會自動發放"))


## 處理一批付款：發放、存檔、消耗／確認。回傳發放成功的數量
func _handle(purchases: Array) -> int:
	var delivered: Array = SaveData.store.data.get("iap_tokens", [])
	var n := 0
	for p in purchases:
		if not p is Dictionary:
			continue
		var plan := PlayBilling.plan(p, delivered)
		if String(plan["token"]) == "":
			continue
		for id in plan["deliver"]:
			var ok := Products.grant(SaveData.store, String(id))  # 永久商品已經有了會回 false，一樣算處理完
			if ok:
				n += 1
			if _pending.has(id):
				_finish(String(id), true)
		if not plan["deliver"].is_empty():
			delivered = PlayBilling.remember(delivered, String(plan["token"]))
			SaveData.store.data["iap_tokens"] = delivered
			SaveData.save_data()  # 先存檔再消耗：消耗後 Google 就不會再給這筆
		if plan["consume"]:
			_billing.consume_purchase(String(plan["token"]))
		elif plan["acknowledge"]:
			_billing.acknowledge_purchase(String(plan["token"]))
	return n


func _finish(id: String, ok: bool) -> void:
	var cb: Callable = _pending.get(id, Callable())
	_pending.erase(id)
	_busy = not _pending.is_empty()
	if cb.is_valid():
		cb.call(ok)


func _toast(text: String) -> void:
	var scene := get_tree().current_scene
	if scene is Control:
		load("res://scripts/ui/ui.gd").toast(scene, text, 2.5)
