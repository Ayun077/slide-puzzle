extends Logger
## 收程式錯誤（2026-12-25）：自己的檔案讀不到、程式裡 push_error 的。引擎自己的雜訊（網路、音效裝置…）不收。
## **正式版收不到一般的腳本錯誤**（空物件、陣列超出範圍…）：Godot 正式版會跳過出錯那行、不產生訊息（實際匯出網頁版試過）。
## 所以不該發生的情況要自己寫 push_error("…")，才會回報。
## 同一個錯誤只交一次，一次開啟最多 MAX_PER_RUN 種。可能從別的執行緒叫進來，所以要上鎖、用 call_deferred 交出去。

const MAX_PER_RUN := 5

var _report: Callable  # func(msg: String)
var _seen := {}
var _lock := Mutex.new()


func _init(report: Callable) -> void:
	_report = report


func _log_error(function: String, file: String, line: int, code: String, rationale: String, _editor_notify: bool, error_type: int, backtraces: Array[ScriptBacktrace]) -> void:
	var text := describe(function, file, line, code, rationale, error_type, backtraces)
	if text == "":
		return
	_lock.lock()
	var skip: bool = _seen.has(text) or _seen.size() >= MAX_PER_RUN
	if not skip:
		_seen[text] = true
	_lock.unlock()
	if not skip:
		_report.call_deferred(text)


## 錯誤寫成一行「訊息 @ 檔案:行 函式」；不用收的回傳 ""
static func describe(function: String, file: String, line: int, code: String, rationale: String, error_type: int, backtraces: Array = []) -> String:
	if error_type == ERROR_TYPE_WARNING:
		return ""
	var msg := rationale if rationale != "" else code
	if error_type == ERROR_TYPE_ERROR and function != "push_error" and not "res://" in msg and not file.begins_with("res://"):
		return ""
	var at := "%s:%d %s" % [file.get_file(), line, function]
	for b in backtraces:
		if b.get_frame_count() > 0:
			at = "%s:%d %s" % [b.get_frame_file(0).get_file(), b.get_frame_line(0), b.get_frame_function(0)]
			break
	return clean(msg).left(180) + " @ " + at.left(76)


## 雙引號裡可能是玩家打的字，除了遊戲自己的檔名都拿掉
static func clean(msg: String) -> String:
	var parts := msg.replace("\n", " ").split("\"")
	for i in range(1, parts.size(), 2):  # 第 1、3、5…段在引號裡面
		if not parts[i].begins_with("res://"):
			parts[i] = "…"
	return "\"".join(parts)
