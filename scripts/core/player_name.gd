extends RefCounted
## 玩家自訂名字（2026-11-28 開發者：排行榜名字「自由輸入」）。
## 遊戲端先檢查長度和字（name_chars.gd：字型裡有收錄的字），不當字詞、冒充官方由伺服器檢查
## （docs/supabase/player_names.sql 的 set_name；字詞表 banned_words.txt 不放在遊戲裡）。

const NameChars = preload("res://scripts/core/name_chars.gd")


## 去掉頭尾空白、連續空白變一個（和伺服器 set_name 一樣）
static func clean(s: String) -> String:
	var parts: Array[String] = []
	for p in s.strip_edges().split(" ", false):
		parts.append(p)
	return " ".join(parts)


## 檢查（先 clean 過）：'' = 可以送出；empty / long / chars = 不收的原因
static func check(s: String) -> String:
	if s.replace(" ", "").replace("_", "").replace("-", "").replace(".", "").replace("·", "") == "":
		return "empty"
	if s.length() > NameChars.MAX_LEN:
		return "long"
	for ch in s:
		if not NameChars.CHARS.contains(ch):
			return "chars"
	return ""


## 不收的原因 → 給玩家看的說明（還沒翻譯的 key，畫面層再 tr）
static func reason_text(reason: String) -> String:
	match reason:
		"empty":
			return "請輸入名字"
		"long":
			return "名字太長了，最多 %d 個字"  # 畫面層 tr 之後再填 MAX_LEN
		"chars":
			return "有些字遊戲裡沒有收錄（變成方框或空白的字），請換成別的字"
		"banned":
			return "這個名字不能用，換一個吧"
		"wait":
			return "改太快了，等幾秒再試"
	return "連不上排行榜，稍後再試"
