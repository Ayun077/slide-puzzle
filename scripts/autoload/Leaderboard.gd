extends Node
## 排行榜（自動載入）：電腦上用模擬排行榜，Android 上用 Google Play 遊戲服務
## 遊戲其他地方只呼叫這裡，不直接碰實作。

const LeaderboardService = preload("res://scripts/core/leaderboard_service.gd")
const MockLeaderboard = preload("res://scripts/core/mock_leaderboard.gd")
const PlayGamesLeaderboard = preload("res://scripts/core/play_games_leaderboard.gd")

var service: LeaderboardService


func _ready() -> void:
	if OS.has_feature("android"):
		service = PlayGamesLeaderboard.new()
	else:
		service = MockLeaderboard.new()


func is_mock() -> bool:
	return service is MockLeaderboard


func is_signed_in() -> bool:
	return service.is_signed_in()


func sign_in() -> void:
	service.sign_in()


func submit(board_id: String, score: int, date: String = "") -> void:
	service.submit_score(board_id, score, date)


func load_board(board_id: String, date: String = "") -> Dictionary:
	return await service.load_board(board_id, date)


## 關卡最快完美過關（第一次完美的耗時，毫秒）
func submit_level_time(proto: String, level: int, ms: int) -> void:
	service.submit_level_time("%s:%d" % [proto, level], ms)


func load_level_times(proto: String, level: int) -> Dictionary:
	return await service.load_level_times("%s:%d" % [proto, level])
