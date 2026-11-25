extends RefCounted
## 季節與天氣（純邏輯）：依現實日期換季，每天的天氣用日期當種子決定（同一天大家一樣）。
## 2026-11-23 開發者要求：主題是玩家自己選，季節與天氣則自動變化（原本樣子的小屋才套用）。

const NAMES := {"spring": "春天", "summer": "夏天", "autumn": "秋天", "winter": "冬天"}
const WEATHER_NAMES := {"sun": "晴天", "rain": "下雨", "snow": "下雪"}


static func month_of(date: String) -> int:
	return int(date.substr(5, 2))


## 北半球：3～5 月春、6～8 月夏、9～11 月秋、12～2 月冬
static func season_of(date: String) -> String:
	var m := month_of(date)
	if m >= 3 and m <= 5:
		return "spring"
	if m >= 6 and m <= 8:
		return "summer"
	if m >= 9 and m <= 11:
		return "autumn"
	return "winter"


static func _rng(date: String, salt: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash(date + "|" + salt)
	return r


## 今天的天氣：春天比較常下雨，冬天會下雪
static func weather_of(date: String) -> String:
	var r := _rng(date, "weather").randf()
	match season_of(date):
		"spring":
			return "rain" if r < 0.28 else "sun"
		"summer":
			return "rain" if r < 0.18 else "sun"
		"autumn":
			return "rain" if r < 0.2 else "sun"
	if r < 0.4:
		return "snow"
	return "rain" if r < 0.48 else "sun"


## 季節通行證的季別：冬天跨年，12 月算當年、1～2 月算前一年
static func season_id(date: String) -> String:
	var y := int(date.substr(0, 4))
	var s := season_of(date)
	if s == "winter" and month_of(date) <= 2:
		y -= 1
	return "%d-%s" % [y, s]


## 這一季還剩幾天（含今天；通行證倒數用）
static func days_left(date: String) -> int:
	var a := Time.get_unix_time_from_datetime_string(date + "T00:00:00")
	var b := Time.get_unix_time_from_datetime_string(season_end(date) + "T00:00:00")
	return int((b - a) / 86400) + 1


## 這一季的最後一天（通行證倒數用）
static func season_end(date: String) -> String:
	var y := int(date.substr(0, 4))
	match season_of(date):
		"spring":
			return "%d-05-31" % y
		"summer":
			return "%d-08-31" % y
		"autumn":
			return "%d-11-30" % y
	var ey := y + 1 if month_of(date) == 12 else y
	var leap := (ey % 4 == 0 and ey % 100 != 0) or ey % 400 == 0
	return "%d-02-%d" % [ey, 29 if leap else 28]
