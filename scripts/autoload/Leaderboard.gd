extends Node
## 排行榜（自動載入）：電腦上用模擬排行榜，Android 上用 Google Play 遊戲服務
## 遊戲其他地方只呼叫這裡，不直接碰實作。

const LeaderboardService = preload("res://scripts/core/leaderboard_service.gd")
const MockLeaderboard = preload("res://scripts/core/mock_leaderboard.gd")
const PlayGamesLeaderboard = preload("res://scripts/core/play_games_leaderboard.gd")
const SupabaseLeaderboard = preload("res://scripts/core/supabase_leaderboard.gd")
const OnlineConfig = preload("res://scripts/core/online_config.gd")
const Analytics = preload("res://scripts/core/analytics.gd")
const ErrorWatch = preload("res://scripts/core/error_watch.gd")
const Unlocks = preload("res://scripts/core/unlocks.gd")
const Release = preload("res://scripts/core/release.gd")

var service: LeaderboardService
var client: SupabaseLeaderboard.SupabaseClient  # 整個遊戲共用一個（排行榜、統計、Google 綁定）：各開各的會互相搶著換新權杖（沒有線上設定時是 null）
var analytics: Analytics  # 數據紀錄（不含個人資料）（沒有線上設定時是 null）
const EVENTS_QUEUE := "user://events_queue.json"  # Analytics 的預設排隊檔


func _ready() -> void:
	if OnlineConfig.ready():
		client = SupabaseLeaderboard.SupabaseClient.new(OnlineConfig.SUPABASE_URL, OnlineConfig.SUPABASE_KEY, self)
	_setup(true)
	if not OS.has_feature("editor"):  # 開發時的錯誤不送
		_watch = ErrorWatch.new(_on_error)
		OS.add_logger(_watch)
	_check_last_run()
	_feedback.call_deferred()


## ---------- 程式錯誤與突然關掉（2026-12-25） ----------
## 閃退、卡死時程式來不及回報，所以 Android 上「正在玩」時留一個檔，切到背景或正常離開就刪；
## 下次開遊戲檔案還在＝上次突然關掉。網頁關分頁不會通知，分不出來，所以不做。
const RUNNING := "user://running.json"
var _watch: ErrorWatch
var _place := ["", 0]  # 現在在玩哪一關 [模式, 第幾關]，不在關卡裡是 ["", 0]


func _on_error(msg: String) -> void:
	if analytics:
		analytics.track_error(msg, String(_place[0]), int(_place[1]))


## 進關卡、離開關卡時告訴這裡，錯誤紀錄才知道發生在哪一關
func set_place(mode: String = "", level: int = 0) -> void:
	_place = [mode, level]
	_mark_running(true)


func _mark_running(on: bool) -> void:
	if not OS.has_feature("android"):
		return
	if on:
		var f := FileAccess.open(RUNNING, FileAccess.WRITE)
		if f:
			f.store_string(JSON.stringify(_place))
	elif FileAccess.file_exists(RUNNING):
		DirAccess.remove_absolute(RUNNING)


func _check_last_run() -> void:
	if FileAccess.file_exists(RUNNING):
		var p = JSON.parse_string(FileAccess.get_file_as_string(RUNNING))
		if analytics and p is Array and p.size() == 2:
			analytics.track_error.call_deferred("上次突然關掉", String(p[0]), int(p[1]))
	_mark_running(true)


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_WM_CLOSE_REQUEST or what == NOTIFICATION_EXIT_TREE:
		_mark_running(false)
	elif what == NOTIFICATION_APPLICATION_RESUMED:
		_mark_running(true)


func _exit_tree() -> void:
	if _watch:
		OS.remove_logger(_watch)


## 補寄上次沒寄出去的回饋單、領木匠的回信（2026-12-25）；領到新的就通知主頁亮紅點
signal mail_came

func _feedback() -> void:
	var F = load("res://scripts/core/feedback.gd")
	var had: bool = not F.unread().is_empty()
	await F.sync(self)
	if not had and not F.unread().is_empty():
		mail_came.emit()


## 2026-12-09 上架前：玩家可以關掉「線上排行與匿名統計」（存檔 online_off）；關掉時什麼都不上傳，排行只顯示自己的紀錄
func _setup(launching: bool = false) -> void:
	analytics = null
	if OnlineConfig.ready() and not online_off():
		# 2026-11-27 開發者選 Supabase：所有平台（網頁、itch、CrazyGames、手機）共用關卡最快完美通關排行榜
		service = SupabaseLeaderboard.new(client)
		var plat := OS.get_name().to_lower() + ("-cg" if Release.PORTAL else "")
		analytics = Analytics.new(client, plat, String(ProjectSettings.get_setting("application/config/version", "")))
		_sync_pending.call_deferred()
		if launching:
			_track_open.call_deferred()
	elif OnlineConfig.ready():
		service = MockLeaderboard.new()  # 玩家關掉線上：只顯示自己的紀錄
	elif OS.has_feature("android"):
		service = PlayGamesLeaderboard.new()
	else:
		service = MockLeaderboard.new()


func online_off() -> bool:
	return bool(SaveData.store.data.get("online_off", false))


## 設定頁的開關：開＝連線上排行並送匿名統計；關＝完全不上傳
func set_online(on: bool) -> void:
	SaveData.store.data["online_off"] = not on
	SaveData.save_data()
	_setup()


## 刪除線上紀錄：伺服器上的訪客身分、名字、成績、統計全刪，成功後自動關掉上傳。回傳 {ok, reason}
## 沒有開線上時（關掉或沒有設定）也要刪得掉：臨時建一個連線用的實例。
func delete_online_data() -> Dictionary:
	if not OnlineConfig.ready():
		return {"ok": true, "reason": ""}
	var s: SupabaseLeaderboard = service if service is SupabaseLeaderboard else SupabaseLeaderboard.new(client)
	var r: Dictionary = await s.delete_account()
	if r["ok"]:
		if analytics:
			analytics.queue = []  # 還沒送出的統計也不送了
		if FileAccess.file_exists(EVENTS_QUEUE):
			DirAccess.remove_absolute(EVENTS_QUEUE)
		SaveData.store.data["nickname_uid"] = ""
		SaveData.store.data["online_off"] = true
		SaveData.save_data()
		_setup()
		Account.forget()  # 雲端存檔和 Google 綁定也跟著帳號刪掉了
	return r


## 換了身分或讀回雲端存檔之後：成績和名字重新跟伺服器對一次
func resync() -> void:
	if level_online():
		_sync_pending()


## 啟動時把還沒上傳的第一次完美耗時補上去（之前離線、或改版前就有的紀錄）
func _sync_pending() -> void:
	var t = SaveData.store.data.get("perfect_ms", {})
	if t is Dictionary and not t.is_empty():
		var c = SaveData.store.data.get("perfect_chain", {})
		await (service as SupabaseLeaderboard).sync_pending(t, c if c is Dictionary else {})
	_sync_name()


## 自訂名字還沒設定到目前的訪客身分（之前離線、換裝置後雲端存檔帶過來）→ 補設定
func _sync_name() -> void:
	var nick := String(SaveData.store.data.get("nickname", ""))
	if nick == "":
		return
	var s := service as SupabaseLeaderboard
	if not await s.client.ensure_session():
		return
	if String(SaveData.store.data.get("nickname_uid", "")) == s.client.user_id():
		return
	var r: Dictionary = await s.set_name(nick)
	if r["ok"]:
		SaveData.store.data["nickname_uid"] = s.client.user_id()
	elif String(r["reason"]) in ["empty", "long", "chars", "banned"]:
		SaveData.store.data["nickname"] = ""  # 這個名字伺服器不收（離線時取的、或規則改了）：變回自動暱稱，回主頁再請玩家取一次
		SaveData.store.data["seen_intro"].erase("name_ask")
	else:
		return
	SaveData.save_data()


## 排行榜上顯示的自己的名字（自訂的優先；還沒登入過回傳 ""）
func my_name() -> String:
	var nick := String(SaveData.store.data.get("nickname", ""))
	if nick != "":
		return nick
	if not level_online():
		return ""
	var c = (service as SupabaseLeaderboard).client
	if not await c.ensure_session():
		return ""
	return SupabaseLeaderboard.SupabaseClient.display_name(c.my_name())


## 改名：成功（或連不上、先存本機）時存進存檔；回傳 {ok, reason, name, pending}（reason 說明見 player_name.gd reason_text）
func set_my_name(name: String) -> Dictionary:
	if not level_online():
		return {"ok": false, "reason": "offline", "name": name}
	var s := service as SupabaseLeaderboard
	var r: Dictionary = await s.set_name(name)
	if String(r["reason"]) == "offline":
		# 連不上：先存在本機（排行榜之後由 _sync_name 補設定；伺服器不收時會請玩家重取）
		SaveData.store.data["nickname"] = name
		SaveData.store.data["nickname_uid"] = ""
		SaveData.save_data()
		return {"ok": true, "reason": "", "name": name, "pending": true}
	if r["ok"]:
		SaveData.store.data["nickname"] = String(r["name"])
		SaveData.store.data["nickname_uid"] = s.client.user_id()
		SaveData.save_data()
	return r


## 開遊戲：value = 主線已過關數（看玩家隔天還回不回來、玩到哪）
func _track_open() -> void:
	track("open", "a", 0, Unlocks.cleared_count(SaveData.store))


## 記一筆數據事件（kind 見 analytics.gd KINDS）；沒有線上設定時什麼都不做
func track(kind: String, mode: String = "", level: int = 0, value: int = 0, extra: int = 0) -> void:
	if analytics:
		analytics.track(kind, mode, level, value, extra)


## 關卡最快完美通關有沒有連線上排行榜（沒有就只顯示自己的紀錄）
func level_online() -> bool:
	return service is SupabaseLeaderboard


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
func submit_level_time(proto: String, level: int, ms: int, chain: int = 0) -> void:
	service.submit_level_time("%s:%d" % [proto, level], ms, chain)


func load_level_times(proto: String, level: int) -> Dictionary:
	return await service.load_level_times("%s:%d" % [proto, level])
