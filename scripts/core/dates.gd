extends RefCounted
## 日期工具（UTC）：每日挑戰一律以 UTC 換日，全世界同一天拿到同一關

## unix 秒數 → "YYYY-MM-DD"（UTC）
static func utc_date(unix: int) -> String:
	var d := Time.get_datetime_dict_from_unix_time(unix)
	return "%04d-%02d-%02d" % [d["year"], d["month"], d["day"]]


static func today_utc() -> String:
	return utc_date(int(Time.get_unix_time_from_system()))


static func to_unix(date: String) -> int:
	return Time.get_unix_time_from_datetime_string(date + "T00:00:00")


static func add_days(date: String, n: int) -> String:
	return utc_date(to_unix(date) + n * 86400)


## 0 = 星期日 … 6 = 星期六
static func weekday(date: String) -> int:
	return int(Time.get_datetime_dict_from_unix_time(to_unix(date))["weekday"])
