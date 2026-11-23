extends Node
## 儲值服務（自動載入）。目前是模擬版：按下購買會跳出「模擬付款」確認，按確定就直接發放，不會扣錢。
## 之後接 Google Play Billing 時只要改 purchase() / restore()：
## 付款成功 → Products.grant() → 存檔；價格改用 Play 回傳的在地價格字串（price_label）。

const Products = preload("res://scripts/core/products.gd")

const MOCK := true
var _busy := false


func is_busy() -> bool:
	return _busy


## 顯示用價格（模擬版用台幣；正式版用 Play 的在地價格）
func price_label(id: String) -> String:
	var p := Products.find(id)
	return "NT$%d" % int(p.get("price_twd", 0))


## 購買儲值商品，或直接用錢買主題／造型。on_done(ok: bool)
func purchase(id: String, on_done: Callable) -> void:
	if _busy or not Products.can_buy(SaveData.store, id):
		on_done.call(false)
		return
	_busy = true
	print("[IAP] mock purchase: ", id)
	await get_tree().create_timer(0.35).timeout
	var ok := Products.grant(SaveData.store, id)
	if ok:
		SaveData.save_data()
	_busy = false
	on_done.call(ok)


## 恢復購買（模擬版：存檔裡的永久商品就是全部）
func restore() -> int:
	return Products.restore(SaveData.store)
