extends "res://scripts/core/leaderboard_service.gd"
## 模擬排行榜（電腦上開發用）
## - 自己的分數存在 save_path（JSON），每個排行榜只保留最佳成績（每日挑戰按日期分開）
## - 其他玩家是用帶種子的亂數產生的假資料（名字是隨機組合的暱稱），同一天同一個排行榜每次都一樣

const FAKE_PLAYERS := 300
const ADJ := ["快樂的", "安靜的", "勇敢的", "愛睡的", "閃亮的", "迷糊的", "認真的", "慢吞吞的", "好奇的", "害羞的"]
const NOUN := ["小貓", "雲朵", "企鵝", "蘑菇", "火箭", "海豚", "燈塔", "草莓", "兔子", "松果", "小雞", "熱氣球"]

var save_path := "user://mock_leaderboard.json"
var signed_in := true
var mine := {}  # {"daily": {"2026-11-22": 分數}, "total": 分數}


func _init(path: String = "") -> void:
	if path != "":
		save_path = path
	if FileAccess.file_exists(save_path):
		var d = JSON.parse_string(FileAccess.get_file_as_string(save_path))
		if d is Dictionary:
			mine = d


func is_available() -> bool:
	return true


func is_signed_in() -> bool:
	return signed_in


func sign_in() -> void:
	signed_in = true


func submit_score(board_id: String, score: int, date: String = "") -> void:
	if not signed_in:
		return
	if board_id == DAILY:
		if not mine.has(DAILY):
			mine[DAILY] = {}
		if score > int(mine[DAILY].get(date, -1)):
			mine[DAILY][date] = score
	elif score > int(mine.get(board_id, -1)):
		mine[board_id] = score
	var f := FileAccess.open(save_path, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(mine))


func my_score(board_id: String, date: String = "") -> int:
	if board_id == DAILY:
		return int(mine.get(DAILY, {}).get(date, -1))
	return int(mine.get(board_id, -1))


const LEVEL_CHAIN := "level_chain"  # 和 LEVEL_TIME 同一次的連消加分


## 關卡最快完美過關：只記第一次（之後再送不覆蓋）；模擬版不產生假玩家，只有自己
func submit_level_time(key: String, ms: int, chain: int = 0) -> void:
	if not signed_in or ms <= 0:
		return
	if not mine.get(LEVEL_TIME) is Dictionary:
		mine[LEVEL_TIME] = {}
	if mine[LEVEL_TIME].has(key):
		return
	mine[LEVEL_TIME][key] = ms
	if not mine.get(LEVEL_CHAIN) is Dictionary:
		mine[LEVEL_CHAIN] = {}
	mine[LEVEL_CHAIN][key] = chain
	var f := FileAccess.open(save_path, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(mine))


func load_level_times(key: String) -> Dictionary:
	if not signed_in:
		return {"signed_in": false, "entries": [], "me": {}, "total": 0}
	var d = mine.get(LEVEL_TIME, {})
	var ms := int(d.get(key, -1)) if d is Dictionary else -1
	if ms <= 0:
		return {"signed_in": true, "entries": [], "me": {}, "total": 0}
	var cd = mine.get(LEVEL_CHAIN, {})
	var chain := int(cd.get(key, 0)) if cd is Dictionary else 0
	var e := {"rank": 1, "name": String(TranslationServer.translate("你")), "ms": ms, "chain": chain, "rank_ms": rank_ms(ms, chain), "me": true}
	return {"signed_in": true, "entries": [e], "me": {"rank": 1, "ms": ms, "chain": chain, "rank_ms": rank_ms(ms, chain)}, "total": 1}


func load_board(board_id: String, date: String = "") -> Dictionary:
	if not signed_in:
		return {"signed_in": false, "entries": [], "me": {}, "total": 0}
	var rows := _fake_scores(board_id, date)
	var me := my_score(board_id, date)
	if me >= 0:
		rows.append({"name": String(TranslationServer.translate("你")), "score": me, "me": true})
	rows.sort_custom(func(a, b): return a["score"] > b["score"] or (a["score"] == b["score"] and a["me"] and not b["me"]))
	var entries := []
	var mine_row := {}
	var rank := 0
	var prev := -1
	for k in rows.size():
		if rows[k]["score"] != prev:
			rank = k + 1  # 同分同名次
			prev = rows[k]["score"]
		var e: Dictionary = rows[k].duplicate()
		e["rank"] = rank
		if k < 50:
			entries.append(e)
		if e["me"]:
			mine_row = {"rank": rank, "score": e["score"]}
	return {"signed_in": true, "entries": entries, "me": mine_row, "total": rows.size()}


func _fake_scores(board_id: String, date: String) -> Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(board_id) ^ (hash(date) if board_id == DAILY else 0)  # 模擬資料用，跨版本不必一致
	var out := []
	for k in FAKE_PLAYERS:
		var adj := String(TranslationServer.translate(ADJ[rng.randi_range(0, ADJ.size() - 1)]))
		var noun := String(TranslationServer.translate(NOUN[rng.randi_range(0, NOUN.size() - 1)]))
		var spaced := not (TranslationServer.get_locale().begins_with("zh") or TranslationServer.get_locale().begins_with("ja"))
		var name: String = adj + (" " if spaced else "") + noun
		if rng.randf() < 0.5:
			name += str(rng.randi_range(1, 99))
		var s := 0
		match board_id:
			DAILY:
				var r := rng.randf()
				var hearts := 3 if r < 0.55 else (2 if r < 0.85 else 1)
				var ms := int(rng.randf_range(45.0, 420.0) * 1000.0)
				s = hearts * 1000 + maxi(0, 999 - ms / 1000)
			TOTAL:
				s = int(round(110000.0 * pow(rng.randf(), 1.4)))
		out.append({"name": name, "score": s, "me": false})
	return out
