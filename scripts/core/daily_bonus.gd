extends RefCounted
## 每日挑戰的好處（2026-11-25，開發者：「每日挑戰好像沒有讓玩家挑戰的必要性」）
## 完成每日挑戰（第一次完成，成績好壞都算）之後：
##   1. 今日好運：今天森林探險多出發 LUCK_EXP 次、釣魚多 LUCK_FISH 竿 —— 每天都有非玩不可的理由
##   2. 月曆集章：這個月完成幾天就蓋幾個章，集到 5／10／15／20 個章各領一次獎勵 —— 每個月的長期目標
## 日期都是 UTC（和每日挑戰同一天）。

const LUCK_EXP := 1
const LUCK_FISH := 2
## [集章數, 獎勵]；獎勵：gold = 金幣，其他 id 放進背包（魚餌、稀有素材）
const STAMPS := [
	[5, {"gold": 300}],
	[10, {"bait_gold": 1, "gold": 300}],
	[15, {"star_sand": 1}],
	[20, {"carved_bird": 1, "gold": 1000}],
]


## 今日好運生效了嗎。date = 本機日期（森林探險、釣魚的「今天」用本機日期，每日挑戰用 UTC，所以完成時另外記本機日期）
static func lucky(store, date: String) -> bool:
	var d = store.data.get("daily", {})
	return d is Dictionary and String(d.get("lucky", "")) == date


## 第一次完成每日挑戰時呼叫：今日好運生效（本機日期 local）＋發集章獎勵（UTC 日期 utc）。回傳新領的集章獎勵
static func on_complete(store, utc: String, local: String) -> Array:
	store.data["daily"]["lucky"] = local
	return claim(store, utc)


## 這個月（date 所在月份）蓋了幾個章
static func stamps(store, date: String) -> int:
	var month := date.substr(0, 7)
	var n := 0
	for k in store.data["daily"]["records"]:
		if String(k).begins_with(month):
			n += 1
	return n


## 這個月領過的門檻（只讀，不改存檔；整數化：5.0 和 5 在 Array.has 裡不相等）
static func _claimed(store, month: String) -> Array:
	var sc = store.data["daily"].get("stamp_claimed", {})
	var out := []
	if sc is Dictionary and sc.get(month) is Array:
		for x in sc[month]:
			out.append(int(x))
	return out


## 已經領過的集章獎勵（這個月）
static func claimed(store, date: String) -> Array:
	return _claimed(store, date.substr(0, 7))


## 集到門檻就發獎勵（record_daily 之後呼叫）。回傳這次新領的 [[門檻, 獎勵], ...]
static func claim(store, date: String) -> Array:
	var have := stamps(store, date)
	var month := date.substr(0, 7)
	var done := _claimed(store, month)
	var out := []
	for s in STAMPS:
		var need := int(s[0])
		if have >= need and not need in done:
			done.append(need)
			_give(store, s[1])
			out.append(s)
	if not out.is_empty():
		store.data["daily"]["stamp_claimed"] = {month: done}  # 只留這個月的紀錄
	return out


static func _give(store, reward: Dictionary) -> void:
	for k in reward:
		if k == "gold":
			store.add_gold(int(reward[k]))
		else:
			store.data["bag"][k] = int(store.data["bag"].get(k, 0)) + int(reward[k])


## 下一個還沒集到的門檻（都集到了回傳 []）
static func next_goal(store, date: String) -> Array:
	var done := claimed(store, date)
	for s in STAMPS:
		if not int(s[0]) in done:
			return s
	return []


## 獎勵的文字（畫面用；名稱用 tr 翻譯）
static func reward_text(reward: Dictionary) -> String:
	var parts := []
	for k in reward:
		if k == "gold":
			parts.append(TranslationServer.translate("%d 金幣") % int(reward[k]))
		else:
			parts.append("%s ×%d" % [TranslationServer.translate(load("res://scripts/core/market.gd").name_of(String(k))), int(reward[k])])
	return "、".join(parts)
