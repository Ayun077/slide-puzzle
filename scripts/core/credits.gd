extends RefCounted
## 致謝與授權（2026-11-25）：設定頁最下面「致謝與授權」的內容。
## OFL 字型與 Godot（MIT）都要求隨遊戲附上授權聲明，這裡列出來源、版權與授權全文的位置。
## 新增外部素材時，記得在 ENTRIES 補一筆，授權檔放進 assets/fonts/*.txt（匯出設定已包含）。

## license_file：授權全文（res:// 路徑）；"engine" = 由 Godot 執行時提供（Engine.get_license_text() 等）；"" = 沒有全文
const ENTRIES := [
	{"title": "遊戲引擎", "name": "Godot Engine",
		"credit": "© 2014-present Godot Engine contributors\n© 2007-2014 Juan Linietsky, Ariel Manzur",
		"license": "MIT License", "license_file": "engine"},
	{"title": "字型", "name": "Noto Sans TC / JP / SC",
		"credit": "© 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'",
		"license": "SIL Open Font License 1.1", "license_file": "res://assets/fonts/OFL.txt"},
	{"title": "像素字型", "name": "俐方體11號 Cubic 11",
		"credit": "Cubic 11 by ACh-K\nJF Dot M+H 12 © 2005 M+ FONTS PROJECT\nM+ BITMAP FONTS © 2002-2004 COZ",
		"license": "SIL Open Font License 1.1", "license_file": "res://assets/fonts/OFL-Cubic11.txt"},
	# 2026-11-29 Korean介面
	{"title": "字型", "name": "Noto Sans KR",
		"credit": "© 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'",
		"license": "SIL Open Font License 1.1", "license_file": "res://assets/fonts/OFL-NotoSansKR.txt"},
	{"title": "像素字型", "name": "Galmuri11",
		"credit": "© 2019-2025 Lee Minseo (quiple@quiple.dev)",
		"license": "SIL Open Font License 1.1", "license_file": "res://assets/fonts/OFL-Galmuri11.txt"},
	{"title": "背景音樂", "name": "Google Flow Music",
		"credit": "背景音樂與唱片音樂使用 Google Flow Music 產生",
		"license": "", "license_file": ""},
	{"title": "美術與音效", "name": "方塊露營",
		"credit": "畫面全部由程式繪製，音效全部由程式即時合成",
		"license": "", "license_file": ""},
]


## 讀授權全文；找不到檔案回傳空字串
static func license_text(path: String) -> String:
	if path == "engine":
		return engine_license_text()
	if path == "" or not FileAccess.file_exists(path):
		return ""
	return FileAccess.get_file_as_string(path)


## Godot 本身的 MIT 授權，加上引擎內建第三方元件的版權與授權（Godot 官方建議一起附上）
static func engine_license_text() -> String:
	var parts := PackedStringArray()
	parts.append("Godot Engine\n\n" + Engine.get_license_text())
	var comps := PackedStringArray()
	var used := {}
	for info in Engine.get_copyright_info():
		for p in info.get("parts", []):
			var lic := String(p.get("license", ""))
			used[lic] = true
			var who := "\n".join(PackedStringArray(p.get("copyright", [])))
			comps.append("%s\n%s\nLicense: %s" % [String(info.get("name", "")), who, lic])
	parts.append("Third-party components\n\n" + "\n\n".join(comps))
	var texts: Dictionary = Engine.get_license_info()
	for lic in used:
		for name in String(lic).replace("(", " ").replace(")", " ").replace(" and ", " ").replace(" or ", " ").split(" ", false):
			if texts.has(name) and not parts.has("License: " + name + "\n\n" + String(texts[name])):
				parts.append("License: " + name + "\n\n" + String(texts[name]))
	return "\n\n――――――――――\n\n".join(parts)
