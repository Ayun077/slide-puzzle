extends RefCounted
## 克制的本機推播提醒（純邏輯＋Android 原生外掛安全橋接）
## 每天最多安排 1 則隔天同時段的溫柔提醒；沒裝原生外掛時安靜略過。

const NOTIFY_ID := 1
const DELAY_SEC := 22 * 3600


static func next_plan(store, date: String) -> Dictionary:
	if not bool(store.data.get("settings", {}).get("notify", true)):
		return {}
	var dd: Dictionary = store.data.get("daily", {}) if store.data.get("daily") is Dictionary else {}
	var done_today: bool = dd.get("records", {}).has(date)
	var streak := int(dd.get("streak", 0))
	if done_today and streak >= 2:
		return {
			"id": NOTIFY_ID,
			"delay_sec": DELAY_SEC,
			"title": "方塊露營",
			"body": "每日挑戰更新囉，回來延續你的連續天數吧！",
		}
	return {
		"id": NOTIFY_ID,
		"delay_sec": DELAY_SEC,
		"title": "方塊露營",
		"body": "營地的小東西熟了，今日訪客也在門口等你喔！",
	}


static func sync_os(store, date: String) -> void:
	if not OS.has_feature("android") or not Engine.has_singleton("LocalNotification"):
		return
	var ln: Object = Engine.get_singleton("LocalNotification")
	var plan := next_plan(store, date)
	if plan.is_empty():
		if ln.has_method("cancel"):
			ln.call("cancel", NOTIFY_ID)
		return
	if ln.has_method("schedule"):
		ln.call("schedule", TranslationServer.translate(String(plan["title"])), TranslationServer.translate(String(plan["body"])), int(plan["delay_sec"]), int(plan["id"]))
