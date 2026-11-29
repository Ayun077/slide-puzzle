extends Node
## 多語言（自動載入）：繁體中文原文就是翻譯的 key，簡體中文／英文／日文／西班牙文放在 i18n/<語言>.json
## （由 tools/i18n_source.py 產生；簡體中文用 OpenCC 從繁中自動轉換）。第一次啟動依手機語言決定，之後用存檔裡的設定。
## 2026-11-23 加簡體中文（給新加坡、馬來西亞的玩家）：代碼 "cn"、地區設定 zh_CN。
## 注意：Godot 會把 zh_CN 的翻譯也套到 zh_TW（同一種語言），所以簡體翻譯只有選簡體時才登記。

const Release = preload("res://scripts/core/release.gd")
## 2026-11-29 加Korean（代碼 "ko"）：字型用 Galmuri11（像素）＋ Noto Sans KR，見 tools/build_ko_fonts.py
const LANGS := ["zh", "cn", "en", "ja", "ko", "es"]
const NAMES := {"zh": "繁體中文", "cn": "简体中文", "en": "English", "ja": "日本語", "ko": "한국어", "es": "Español"}
const LOCALE := {"zh": "zh_TW", "cn": "zh_CN"}

var current := "zh"
var _cn: Translation  # 簡體中文翻譯（選簡體時才加進 TranslationServer）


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
		t.locale = String(LOCALE.get(code, code))
		for k in d:
			t.add_message(k, String(d[k]))
		if code == "cn":
			_cn = t
		else:
			TranslationServer.add_translation(t)
	var saved := String(SaveData.store.data["settings"].get("lang", ""))
	set_language(saved if saved in LANGS else Release.first_language(Release.PORTAL, detect()), false)


## 依系統語言猜：中文 → 中國、新加坡、馬來西亞或簡體字用簡中，其他中文用繁中；日文、Korean、西班牙文；其他都用英文
static func detect() -> String:
	var l := OS.get_locale_language()
	if l == "zh":
		var full := OS.get_locale()
		for tag in ["CN", "SG", "MY", "Hans"]:
			if tag in full:
				return "cn"
		return "zh"
	if l in ["ja", "ko", "es"]:
		return l
	return "en"


func set_language(code: String, save := true) -> void:
	current = code
	if _cn:
		TranslationServer.remove_translation(_cn)  # 沒加過也沒關係
		if code == "cn":
			TranslationServer.add_translation(_cn)
	TranslationServer.set_locale(String(LOCALE.get(code, code)))
	load("res://scripts/ui/ui.gd").reset_font()
	if save:
		SaveData.store.data["settings"]["lang"] = code
		SaveData.save_data()
