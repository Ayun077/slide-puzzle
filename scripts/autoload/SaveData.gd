extends Node
## 存檔（JSON）。資料與讀寫邏輯在 SaveStore（RefCounted），這裡只負責在遊戲中自動讀寫。

const SaveStore = preload("res://scripts/core/save_store.gd")
const PATH := "user://save.json"

var enabled := true
var store := SaveStore.new()


func _ready() -> void:
	store.load_from(PATH)


func save_data() -> void:
	if enabled:
		store.save_to(PATH)


func is_cleared(proto: String, level: int) -> bool:
	return store.is_cleared(proto, level)


func mark_cleared(proto: String, level: int, result: int = 0) -> void:
	store.mark_cleared(proto, level, result)
	save_data()


func item_count(item: String) -> int:
	return store.item_count(item)


func add_item(item: String, n: int = 1) -> void:
	store.add_item(item, n)
	save_data()


func use_item(item: String) -> bool:
	var ok := store.use_item(item)
	if ok:
		save_data()
	return ok


func vibration_on() -> bool:
	return bool(store.data["settings"].get("vibration", true))
