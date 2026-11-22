extends Node
## 多語言（自動載入）：繁體中文原文就是翻譯的 key，英文／日文／西班牙文放在 i18n/<語言>.json
## （由 tools/i18n_source.py 產生）。第一次啟動依手機語言決定，之後用存檔裡的設定。

const LANGS := ["zh", "en", "ja", "es"]
const NAMES := {"zh": "繁體中文", "en": "English", "ja": "日本語", "es": "Español"}

var current := "zh"


func _ready() -> void:
	for code in LANGS:
		if code == "zh":
			continue
		var path := "res://i18n/%s.json" % code
		if not FileAccess.file_exists(path):
			continue
		var d = JSON.parse_string(FileAccess.get_file_as_string(path))
		if not d is Dictionary:
			continue
		var t := Translation.new()
		t.locale = code
		for k in d:
			t.add_message(k, String(d[k]))
		TranslationServer.add_translation(t)
	var saved := String(SaveData.store.data["settings"].get("lang", ""))
	set_language(saved if saved in LANGS else detect(), false)


## 依系統語言猜：中文 → 繁中、日文、西班牙文，其他都用英文
static func detect() -> String:
	var l := OS.get_locale_language()
	if l == "zh":
		return "zh"
	if l in ["ja", "es"]:
		return l
	return "en"


func set_language(code: String, save := true) -> void:
	current = code
	TranslationServer.set_locale("zh_TW" if code == "zh" else code)
	load("res://scripts/ui/ui.gd").reset_font()
	if save:
		SaveData.store.data["settings"]["lang"] = code
		SaveData.save_data()