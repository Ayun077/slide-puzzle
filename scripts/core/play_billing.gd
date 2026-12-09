extends RefCounted
## Google Play 付款的純資料部分（2026-12-09 接 godot-google-play-billing 3.3.0，Billing Library 9.1）：
## 外掛回傳的字典 → 遊戲要的資料。不碰外掛，測試不用手機。
## 外掛的欄位名稱（Utils 類別）：product_details[].product_id、one_time_purchase_offer_details_list[].formatted_price、
## purchases[].product_ids／purchase_token／purchase_state／is_acknowledged、response_code、debug_message。

## 可以重複買的商品：付款後要「消耗」（consume），Google Play 才讓玩家再買一次。
## 通行證只對這一期有效（一個月），下一期要能再買，所以也是消耗型。其他（once）是永久商品：只「確認」（acknowledge）。
const CONSUMABLE := ["coins_m", "coins_l", "items_pack", "pass"]

## 外掛的 PurchaseState：0 不明、1 已付款、2 等待中（例如超商付款還沒繳）
const STATE_PURCHASED := 1
const STATE_PENDING := 2

## BillingResponseCode
const OK := 0
const USER_CANCELED := 1
const ITEM_ALREADY_OWNED := 7

## 記住最近處理過的付款憑證，最多留這麼多筆（同一筆不會發兩次）
const MAX_TOKENS := 200


static func is_consumable(id: String) -> bool:
	return id in CONSUMABLE


## query_product_details_response → {商品 id: 在地價格字串}
static func parse_prices(response: Dictionary) -> Dictionary:
	var out := {}
	if int(response.get("response_code", -1)) != OK:
		return out
	for d in response.get("product_details", []):
		if not d is Dictionary:
			continue
		var offers = d.get("one_time_purchase_offer_details_list", [])
		if offers is Array and offers.size() > 0 and offers[0] is Dictionary:
			var price := String(offers[0].get("formatted_price", ""))
			if price != "":
				out[String(d.get("product_id", ""))] = price
	return out


## 回應裡的付款清單（on_purchase_updated／query_purchases_response 都放在 purchases）
static func purchases_of(response: Dictionary) -> Array:
	var p = response.get("purchases", [])
	return p if p is Array else []


## 一筆付款要做什麼：{deliver: [要發放的商品 id], token, consume: bool, acknowledge: bool}
## 已付款才處理；發過的憑證（delivered）不再發放，但還沒消耗／確認的照樣補做（上次可能做到一半就關掉遊戲）
static func plan(purchase: Dictionary, delivered: Array) -> Dictionary:
	var token := String(purchase.get("purchase_token", ""))
	var out := {"deliver": [], "token": token, "consume": false, "acknowledge": false}
	if token == "" or int(purchase.get("purchase_state", 0)) != STATE_PURCHASED:
		return out
	var ids: Array = purchase.get("product_ids", [])
	var consumable := false
	for id in ids:
		if is_consumable(String(id)):
			consumable = true
	if not token in delivered:
		for id in ids:
			out["deliver"].append(String(id))
	out["consume"] = consumable
	out["acknowledge"] = not consumable and not bool(purchase.get("is_acknowledged", false))
	return out


## 把憑證記下來（太舊的丟掉）
static func remember(delivered: Array, token: String) -> Array:
	var out := delivered.duplicate()
	if not token in out:
		out.append(token)
	if out.size() > MAX_TOKENS:
		out = out.slice(out.size() - MAX_TOKENS)
	return out
