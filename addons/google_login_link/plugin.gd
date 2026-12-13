@tool
extends EditorPlugin
## 匯出 Android 版時，把「Google 登入完導回遊戲」的網址登記進 AndroidManifest（2026-12-13）。
##
## 為什麼改 android/build 裡的檔案，而不用 _get_android_manifest_application_element_contents：
## 那個函式的內容會排在 <activity .GodotApp> 前面，而 activity-alias 指到還沒出現的 activity 時，App 會裝不起來。
## android/build 不進 git、重裝範本會被蓋掉，所以每次匯出前都檢查一次，沒有才補。

var _export: LinkExport


func _enter_tree() -> void:
	_export = LinkExport.new()
	add_export_plugin(_export)


func _exit_tree() -> void:
	remove_export_plugin(_export)
	_export = null


class LinkExport extends EditorExportPlugin:
	const MANIFEST := "res://android/build/src/main/AndroidManifest.xml"
	const MARK := ".GoogleLoginReturn"

	func _get_name() -> String:
		return "GoogleLoginLink"

	func _export_begin(features: PackedStringArray, _is_debug: bool, _path: String, _flags: int) -> void:
		if not "android" in features or not FileAccess.file_exists(MANIFEST):
			return
		var text := FileAccess.get_file_as_string(MANIFEST)
		var out := patched(text)
		if out == text:
			return
		var f := FileAccess.open(MANIFEST, FileAccess.WRITE)
		if f == null:
			push_error("GoogleLoginLink：寫不進 AndroidManifest，Google 登入完會回不到遊戲")
			return
		f.store_string(out)

	static func patched(text: String) -> String:
		if MARK in text:
			return text
		var Google = load("res://scripts/core/google_account.gd")
		var parts: PackedStringArray = String(Google.CALLBACK).split("://")
		var alias := """
        <activity-alias
            android:name="%s"
            android:targetActivity=".GodotApp"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="%s" android:host="%s" />
            </intent-filter>
        </activity-alias>

    </application>""" % [MARK, parts[0], parts[1]]
		return text.replace("\n    </application>", alias)
