extends RefCounted
## 計分（主線、推動模式、每日挑戰共用；2026-11-22 開發者要求數字不要太大）
##   分數 = 等級 × 1000 + max(0, 999 − 用時秒數)
##   等級：主線與每日挑戰 = 剩餘愛心（1～3）；推動模式 = 星數（1～3）
## 例：3 顆愛心、83 秒 → 3,916。先比愛心（星數），一樣再比速度。
## 總分排行 = 主線與推動模式每關最佳分數加總。

const TIME_CAP := 999


static func score(grade: int, ms: int) -> int:
	return grade * 1000 + maxi(0, TIME_CAP - ms / 1000)


static func grade_of(score_value: int) -> int:
	return score_value / 1000


## 分數裡的時間分換回秒數（時間分為 0 時回傳 -1，表示超過 999 秒）
static func seconds_of(score_value: int) -> int:
	var bonus := score_value % 1000
	return TIME_CAP - bonus if bonus > 0 else -1


static func comma(n: int) -> String:
	var s := str(absi(n))
	var out := ""
	while s.length() > 3:
		out = "," + s.right(3) + out
		s = s.left(s.length() - 3)
	return ("-" if n < 0 else "") + s + out
