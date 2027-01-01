extends SceneTree
## 無畫面自動測試
##   godot --headless --path . --script res://tests/run_tests.gd
## 全部通過回傳 0，否則回傳 1

const ABoard = preload("res://scripts/proto_a/a_board.gd")
const ASolver = preload("res://scripts/proto_a/a_solver.gd")
const AGen = preload("res://scripts/proto_a/a_generator.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const PGen = preload("res://scripts/proto_a/a_picture_gen.gd")
const ACustom = preload("res://scripts/proto_a/a_custom.gd")
const PushBoard = preload("res://scripts/proto_a/a_push_board.gd")
const PSolver = preload("res://scripts/proto_a/a_push_solver.gd")
const Daily = preload("res://scripts/core/daily.gd")
const Dates = preload("res://scripts/core/dates.gd")
const MockLeaderboard = preload("res://scripts/core/mock_leaderboard.gd")
const SaveStore = preload("res://scripts/core/save_store.gd")
const LevelLib = preload("res://scripts/core/level_library.gd")

var _count := 0
var _fails := 0
var _group := ""


func _init() -> void:
	var t0 := Time.get_ticks_msec()
	_run("A 規則：滑出與撞牆", _test_a_slide_bump)
	_run("A 規則：多方塊互相阻擋", _test_a_buffer_clear)
	_run("A 規則：勝敗判定", _test_a_win_lose)
	_run("A 規則：撤銷（含退回愛心）", _test_a_undo)
	_run("A 規則：一排式托盤（連續 3 個同色才消）", _test_a_line_rule)
	_run("A 道具：托盤 +1 格、星數", _test_a_slot_stars)
	_run("A 新元素：鎖與鑰匙、問號、轉向箭頭、彩虹、從哪邊進托盤", _test_a_special)
	_run("A 解題器：有解/無解判定", _test_a_solver_small)
	_run("A 提示：從遊戲中途找下一步（主線 20 關）", _test_a_hint)
	_run("A 生成器：可重現且必定有解", _test_a_generator)
	_run("A 像素圖：格式合法（每色為 3 的倍數）", _test_a_pictures)
	_run("A 圖鑑主題系列：每張圖都有系列、獎勵只能領一次", _test_a_series)
	_run("A 自己畫關卡：檢查、產生、分享代碼", _test_a_custom)
	_run("A 像素圖生成器：可重現、每張圖都有解", _test_a_picture_gen)
	_run("A 主線 20 關：解題器驗證 + 實際重播過關 + 與像素圖一致", _test_a_levels)
	_run("推動模式規則：自己滑出、推進空格、推出邊緣、步數上限、撤銷", _test_push_rules)
	_run("推動模式 10 關：標準解重播過關、解題器可解、與像素圖一致", _test_push_levels)
	_run("每日挑戰：同一天兩次產生的關卡完全相同、有解、不同天不同", _test_daily_same)
	_run("每日挑戰：計分、合理性、連續天數", _test_daily_score_streak)
	_run("排行榜：模擬版上傳與排名", _test_mock_leaderboard)
	_run("存檔讀寫往返", _test_save_roundtrip)
	_run("金幣、小木屋、成就貼紙", _test_cabin_stickers)
	_run("加裝新方塊後仍有解（每種都試）", _test_features)
	_run("每日挑戰次數：同一關一天 3 次、換日恢復、廣告 +1", _test_daily_attempts)
	_run("森林訪客委託（要東西）、營火料理：每天固定、交東西、領信、換日", _test_visitors)
	_run("季節與天氣、季節通行證", _test_seasons_pass)
	_run("釣魚、營火夜晚關卡", _test_fishing_night)
	_run("兌換碼、小屋分享代碼", _test_redeem_cabin_code)
	_run("新商品：寵物、擴建、相框、工具盤、音色、家具套組", _test_new_goods)
	_run("金幣規則：主線依分數、每日挑戰依分數", _test_coin_rules)
	_run("困難／挑戰難度：解鎖、關卡可解", _test_difficulty)
	_run("人物與朋友、訪客小知識", _test_people_facts)
	_run("兌換碼夥伴、舊家具換寵物", _test_code_pets)
	_run("兌換碼 2026-11-25 批次、配件、人物動作", _test_codes_1125)
	_run("留言板、季節祭典", _test_guestbook_festival)
	_run("森林探險、背包與市集", _test_expedition_market)
	_run("商店：儲值發放、金幣買主題／造型、換上、存檔往返", _test_shop)
	_run("方塊音階：Do～Si 兩個八度來回", _test_scale)
	_run("唱片：收集、稀有度、取得管道、音樂盒選擇與存檔", _test_records)
	_run("A 新元素：綁定、炸彈、變色龍、重力", _test_new_kinds)
	_run("小盤面生成：可重現、加裝新方塊後仍有解（含重力）", _test_quick_gen)
	_run("森林探險改版：岔路、頭目規則、生成關卡、事件取捨、小遊戲", _test_expedition_v2)
	_run("森林探險山路地圖：預看岔路、走過的路、遺物小圖", _test_expedition_map)
	_run("探險帶料理：吃掉一份、四種效果、森林大餐挑遺物", _test_expedition_dish)
	_run("動畫中連點：照畫面位置找方塊、掉新排後編號對得上", _test_tap_queue)
	_run("無限模式：同一週方塊相同、掉落、堆滿結束", _test_endless)
	_run("過關要清空托盤、每日今日規則、家具套組花色、關卡快取", _test_rules_1125)
	_run("雲端存檔與 Google 帳號（模擬）", _test_cloud_1125)
	_run("綁定 Google 帳號與雲端存檔對齊", _test_google_account)
	_run("每日挑戰的今日好運與月曆集章、無限模式的連擊狂熱波次", _test_daily_endless_1125)
	_run("玩法調整：完美過關、章末頭目、家具加成、詛咒遺物", _test_play_1125)
	_run("各玩法的過關目標：燈籠、山路、收集顏色", _test_goals)
	_run("家具自由擺放：存檔", _test_layout)
	_run("致謝與授權：授權全文都讀得到、字串都有翻譯", _test_credits)
	_run("營收：限定套組、贊助包、外圍激勵廣告", _test_monetize_1126)
	_run("體驗優化：漸進解鎖、通知紅點、色弱設定", _test_ux_1126)
	_run("字型：程式與翻譯用到的字都有收錄（網頁版沒有系統字型可以補）", _test_font_coverage)
	_run("日文標點靠左下角", _test_ja_punct)
	_run("祭典按鈕寬度", _test_festival_button_width)
	_run("托盤說明寬度", _test_tray_hint_width)
	_run("地圖牌子寬度", _test_map_plate_width)
	_run("韓文：每個字串都有翻、格式符號一致、選得到", _test_korean)
	_run("開場故事、解鎖新功能引導：每個功能都有說明、文字都有翻譯", _test_story_unlock_guide)
	_run("畫面比例：手機直式延伸、電腦寬視窗維持直式", _test_aspect)
	_run("音樂檔大小：全部 OGG、合計 30 MB 以下（網頁版載入速度）", _test_music_size)
	_run("第 1 關新手引導：前三下同色、第三下就消除，照提示一定過關", _test_ftue_plan)
	_run("聰明自動玩家：結果固定、第 1 關一定過、比隨機強", _test_smart_play)
	_run("頭目戰：攻擊倒數、頭目技能加裝後仍有解", _test_boss_fight)
	_run("itch 回饋 11-27：頭目夥伴、完美耗時排行、第 20 關難度", _test_itch_feedback_1127)
	_run("Supabase 排行榜：暱稱、登入回應、排行解析、設定", _test_supabase_pure)
	_run("CrazyGames 存檔走 Data Module：雲端有就用雲端", _test_portal_save)
	_run("排行榜防作弊：每關最快下限表與不收判斷", _test_level_limits)
	_run("自訂排行榜名字：字的規則、伺服器清單一致、顯示", _test_player_name)
	_run("新手見面禮：前三個不同的日子各一份", _test_welcome_gift)
	_run("數據紀錄：事件格式、離線排隊、和資料表一致", _test_analytics)
	_run("回饋單：內容、離線排隊、每種語言都有翻", _test_feedback)
	_run("新功能說明卡節奏：一次一張、隔 2 關、其他亮紅點", _test_guide_pace)
	_run("營地長東西、主線難度帶", _test_camp_growth_and_band)
	_run("營地採收、地標、入口收進營地", _test_camp_harvest_landmarks)
	_run("連消改版：串滑出、連鎖、連擊（第四版規則）", _test_combo_proto)
	_run("關卡排行：用時減連消加分、只列前 10 名", _test_chain_rank)
	_run("手遊邏輯健檢：原子存檔、托盤旗標、訪客、無限續玩", _test_mobile_audit)
	_run("成長與手感升級：連勝保底、評分引導、推播、自動收尾、首購提示", _test_growth_polish)
	_run("小菜圃：種下、過關長大、收成、料理、訪客、存檔", _test_garden)
	_run("森林木匠：木牌、結局、方塊擺飾、翻譯", _test_carpenter)
	_run("試玩回饋 12-17：托盤提示、斷行、星星獎勵、家具小圖", _test_playtest_1217)
	print("")
	print("共 %d 項檢查，失敗 %d 項（%.1f 秒）" % [_count, _fails, (Time.get_ticks_msec() - t0) / 1000.0])
	print("結果：" + ("全部通過" if _fails == 0 else "有測試失敗"))
	quit(0 if _fails == 0 else 1)


func _run(name: String, f: Callable) -> void:
	for a in OS.get_cmdline_user_args():  # 只跑名稱有這幾個字的組：-- --only=小菜圃,家具
		if a.begins_with("--only=") and not Array(a.substr(7).split(",")).any(func(k: String) -> bool: return name.contains(k)):
			return
	_group = name
	var before := _fails
	var t := Time.get_ticks_msec()
	f.call()
	print("%s %s（%d ms）" % ["✔" if _fails == before else "✘", name, Time.get_ticks_msec() - t])


func check(cond: bool, what: String) -> void:
	_count += 1
	if not cond:
		_fails += 1
		printerr("    失敗 [%s] %s" % [_group, what])


# ---------------- 原型 A ----------------

func _a(w: int, h: int, colors: int, blocks: Array) -> ABoard:
	var b := ABoard.new()
	b.load_level({"width": w, "height": h, "colors": colors, "blocks": blocks})
	return b


func _test_a_slide_bump() -> void:
	# 0 號在 (0,0) 往右，會被 (2,0) 往上的 1 號擋住
	var b := _a(3, 3, 2, [[0, 0, 0, 1], [2, 0, 1, 0]])
	check(not b.can_exit(0), "被擋住的方塊不能滑出")
	check(b.can_exit(1), "往上的方塊可以滑出")
	var r := b.tap(0)
	check(r["type"] == "bump" and int(r["blocker"]) == 1, "撞到 1 號")
	check(b.hearts == ABoard.MAX_HEARTS - 1 and b.is_alive(0), "撞牆扣 1 顆愛心、方塊彈回原位")
	r = b.tap(1)
	check(r["type"] == "exit" and b.buffer == [1], "滑出後進入托盤")
	check(b.can_exit(0), "擋路的方塊離開後就能滑出")
	b.tap(0)
	check(b.remaining() == 0, "盤面清空")
	# 2026-12-05 溫和撞擊：新手關撞到不扣愛心，也不留撤銷紀錄
	var g := _a(3, 3, 2, [[0, 0, 0, 1], [2, 0, 1, 0]])
	g.gentle_bumps = true
	for k in 5:
		r = g.tap(0)
	check(r["type"] == "bump" and bool(r.get("free", false)), "溫和撞擊：回傳 free")
	check(g.hearts == ABoard.MAX_HEARTS and g.state == ABoard.State.PLAYING and g.bumps == 5, "溫和撞擊：連撞 5 次愛心不少、不會輸")
	check(not g.can_undo(), "溫和撞擊：沒有可撤銷的步")
	# 插頁廣告：按下一關先延後，連續第二次照播；離開時補播
	var store := _FakeStore.new()
	check(not AdRulesT.defer_on_next(store) and AdRulesT.take_pending(store) and not AdRulesT.take_pending(store), "插頁廣告：下一關延後、離開時補播一次")
	check(not AdRulesT.defer_on_next(store) and AdRulesT.defer_on_next(store) and not AdRulesT.take_pending(store), "插頁廣告：連按兩次下一關，第二次照播")


const AdRulesT = preload("res://scripts/core/ad_rules.gd")


class _FakeStore:
	var data := {"ads": {}}


func _test_a_buffer_clear() -> void:
	var b := _a(4, 2, 2, [[0, 1, 0, 0], [1, 1, 1, 0], [2, 1, 0, 0], [3, 1, 0, 0], [0, 0, 1, 2], [3, 0, 1, 2]])
	# 下排四個往上，但 (0,0)、(3,0) 有往下的方塊擋住 0 號和 3 號
	check(b.tap(1)["type"] == "exit", "1 號滑出")
	b.tap(2)
	check(b.buffer.size() == 2, "托盤 2 格")
	var r := b.tap(4)  # (0,0) 往下會被 0 號擋 → 撞牆
	check(r["type"] == "bump", "往下的方塊被下面擋住")
	check(not b.can_exit(0), "0 號被 (0,0) 擋住")
	b.tap(5)  # (3,0) 往下，被 3 號擋
	check(b.hearts == 1, "撞兩次剩 1 顆愛心")


func _test_a_win_lose() -> void:
	# 三個同色往上 → 三消 → 勝利
	var b := _a(3, 1, 1, [[0, 0, 0, 0], [1, 0, 0, 0], [2, 0, 0, 0]])
	b.tap(0)
	b.tap(1)
	var r := b.tap(2)
	check(r["cleared"] and b.buffer.is_empty(), "湊滿 3 個同色自動消除")
	check(b.state == ABoard.State.WON, "盤面清空 → 勝利")
	# 6 個方塊：5 種不同顏色先滑出 → 暫存區滿 → 失敗
	b = _a(6, 1, 6, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0], [5, 0, 5, 0]])
	for i in 5:
		b.tap(i)
	check(b.state == ABoard.State.LOST and b.lose_reason == "buffer", "托盤滿 5 格湊不出三消 → 失敗")
	check(b.tap(5)["type"] == "none", "失敗後不能再操作")
	# 撞 3 次 → 愛心用完
	b = _a(2, 1, 2, [[0, 0, 0, 1], [1, 0, 1, 0]])
	for i in 3:
		b.tap(0)
	check(b.state == ABoard.State.LOST and b.lose_reason == "hearts", "愛心用完 → 失敗")
	b.reset()
	check(b.state == ABoard.State.PLAYING and b.hearts == 3 and b.remaining() == 2, "重來會還原盤面")


func _test_a_undo() -> void:
	var b := _a(3, 3, 2, [[0, 0, 0, 1], [2, 0, 1, 0]])
	check(not b.can_undo(), "開局不能撤銷")
	b.tap(0)  # 撞牆
	check(b.hearts == ABoard.MAX_HEARTS - 1, "撞牆扣愛心")
	check(b.undo() and b.hearts == ABoard.MAX_HEARTS and b.bumps == 1 and b.refunded == 1, "撤銷撞牆會退回愛心，但記下退回數、撞牆次數不退")
	b.tap(1)
	check(b.undo() and b.is_alive(1) and b.buffer.is_empty() and b.moves == 0, "撤銷滑出：方塊回到盤面、托盤還原")
	check(not b.can_undo(), "撤銷到開局後不能再撤銷")
	# 撤銷退回的愛心不算星星（2026-12-06）
	b = _a(3, 3, 2, [[0, 0, 0, 1], [2, 0, 1, 0]])
	b.tap(0)
	b.undo()
	b.tap(1)
	b.tap(0)
	check(b.state == ABoard.State.WON and b.hearts == ABoard.MAX_HEARTS and b.stars() == ABoard.MAX_HEARTS - 1, "撞牆後撤銷再過關：愛心滿但少 1 星")
	# 愛心用完失敗 → 撤銷可以回到遊戲中
	b = _a(2, 1, 2, [[0, 0, 0, 1], [1, 0, 1, 0]])
	for i in 3:
		b.tap(0)
	check(b.state == ABoard.State.LOST, "撞 3 次失敗")
	check(b.undo() and b.state == ABoard.State.PLAYING and b.hearts == 1 and b.lose_reason == "", "失敗後撤銷回到遊戲中（剩 1 顆愛心）")
	# 暫存區滿失敗 → 撤銷
	b = _a(6, 1, 6, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0], [5, 0, 5, 0]])
	for i in 5:
		b.tap(i)
	check(b.undo() and b.state == ABoard.State.PLAYING and b.buffer.size() == 4, "托盤滿失敗後撤銷，托盤回到 4 格")
	b.reset()
	check(not b.can_undo(), "重來會清空撤銷紀錄")


func _test_a_line_rule() -> void:
	# 同一欄 6 個往上的方塊，只能由上往下依序滑出：顏色 A B A B A B
	var col := {"width": 1, "height": 6, "colors": 2, "blocks": [
		[0, 0, 0, 0], [0, 1, 1, 0], [0, 2, 0, 0], [0, 3, 1, 0], [0, 4, 0, 0], [0, 5, 1, 0]]}
	var b := ABoard.new()
	b.load_level(col)
	for i in 6:
		b.tap(i)
	check(b.state == ABoard.State.WON, "舊規則（同色自動聚集）：A B A B A B 可以過關")
	var lv := col.duplicate(true)
	lv["buffer_rule"] = "line"
	b.load_level(lv)
	for i in 4:
		b.tap(i)
	check(b.buffer == [0, 1, 0, 1], "一排式：依進入順序排列，不會自動聚集")
	b.tap(4)
	check(b.state == ABoard.State.LOST and b.lose_reason == "buffer", "一排式：A B A B A 塞滿 5 格 → 失敗")
	var s := ASolver.new()
	s.setup(col)
	check(s.solve()["solvable"], "解題器：舊規則判定有解")
	s.setup(lv)
	check(not s.solve()["solvable"], "解題器：一排式判定無解")
	# A B B B → 消掉 BBB 只剩 A；cleared_slots 是最右邊三格
	var lv2 := {"width": 4, "height": 1, "colors": 2, "buffer_rule": "line", "blocks": [
		[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 1, 0], [3, 0, 1, 0]]}
	b.load_level(lv2)
	b.tap(0)
	b.tap(1)
	b.tap(2)
	var r := b.tap(3)
	check(r["cleared"] and r["cleared_slots"] == [1, 2, 3] and b.buffer == [0], "最右邊連續 3 個同色消除，留下前面的 A")
	check(ABoard.run_of([0, 1, 1] as Array[int], 1, "line") == 2 and ABoard.run_of([1, 0, 1] as Array[int], 1, "line") == 1, "最右邊連續同色數計算正確")


func _test_a_slot_stars() -> void:
	var lv := {"width": 6, "height": 1, "colors": 6, "buffer_rule": "line", "blocks": [
		[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0], [5, 0, 5, 0]]}
	var b := ABoard.new()
	b.load_level(lv)
	for i in 5:
		b.tap(i)
	check(b.state == ABoard.State.LOST and b.lose_reason == "buffer", "5 格塞滿失敗")
	check(b.expand_buffer() and b.capacity == 6 and b.state == ABoard.State.PLAYING, "托盤 +1 格後回到遊戲中")
	check(not b.expand_buffer(), "同一次挑戰只能 +1 一次")
	b.reset()
	check(b.capacity == ABoard.BUFFER_SIZE, "重來恢復 5 格")
	# 星數 = 過關時剩幾顆愛心
	var b2 := _a(3, 3, 2, [[0, 0, 0, 1], [2, 0, 1, 0], [1, 2, 1, 0], [1, 1, 1, 0], [0, 2, 0, 0], [2, 2, 0, 0]])
	b2.tap(0)  # 撞牆
	for i in [1, 3, 2, 0, 4, 5]:
		b2.tap(i)
	check(b2.state == ABoard.State.WON and b2.stars() == 2, "撞牆 1 次過關 → 2 星（實際 %d）" % b2.stars())
	var s := SaveStore.new()
	s.mark_cleared("a", 1, 2)
	s.mark_cleared("a", 1, 3)
	s.mark_cleared("a", 1, 1)
	s.mark_cleared("a", 2, 2)
	check(s.stars("a", 1) == 3 and s.total_stars("a") == 5 and s.stars("a", 3) == 0, "最佳星數與總星數")
	check(s.item_count("hint") == 3 and s.item_count("slot") == 1, "新玩家送 3 個提示、1 個托盤 +1")
	var old := SaveStore.new()
	old.from_json('{"version":1,"items":{"undo":2}}')
	check(old.item_count("undo") == 2 and old.item_count("hint") == 3, "舊存檔保留原有道具，補上新道具")


func _test_a_hint() -> void:
	var all_ok := true
	for i in [1, 5, 10, 15, 20, 23, 31, 34, 37, 40]:
		var lv := LevelLib.load_level("a", i)
		var sol: Array = lv["solution"]
		var b := ABoard.new()
		b.load_level(lv)
		for k in sol.size() / 2:  # 照預定解走一半，再請提示接手
			b.tap(int(sol[k]))
		var guard := 0
		while b.state == ABoard.State.PLAYING and guard < 100:
			guard += 1
			var r := ASolver.new().solve_from(b, 300000)
			if not r["solvable"]:
				break
			var res := b.tap(int(r["solution"][0]))
			if res["type"] != "exit":
				break
		if b.state != ABoard.State.WON:
			all_ok = false
			printerr("    第 %d 關提示沒能帶到過關" % i)
	check(all_ok, "每關走一半後，一路照提示都能過關")
	# 無解局面：提示要回報無解
	var lv2 := {"width": 6, "height": 1, "colors": 5, "buffer_rule": "line", "blocks": [
		[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0], [5, 0, 4, 0]]}
	var b2 := ABoard.new()
	b2.load_level(lv2)
	check(not ASolver.new().solve_from(b2)["solvable"], "必敗局面提示回報無解")


func _test_a_special() -> void:
	const K := ABoard.Kind
	# 鎖與鑰匙：鎖 (1,0) 在鑰匙 (0,0) 滑出前點了不會動、不扣愛心
	var b := _a(3, 1, 1, [[0, 0, 0, 0, K.KEY, 7], [1, 0, 0, 0, K.LOCK, 7], [2, 0, 0, 0]])
	check(b.is_locked(1) and not b.can_exit(1), "鑰匙還在時鎖住")
	check(b.tap(1)["type"] == "locked" and b.hearts == 3 and not b.can_undo(), "點鎖住的方塊：沒反應、不扣愛心、不算一步")
	b.tap(0)
	check(not b.is_locked(1) and b.can_exit(1), "鑰匙滑出後解鎖")
	b.tap(1)
	b.tap(2)
	check(b.state == ABoard.State.WON, "鎖與鑰匙關卡可以過關")
	# 轉向箭頭：每滑出一個方塊順時針轉 90°
	var r := _a(3, 3, 1, [[0, 0, 0, 0], [2, 0, 0, 0], [1, 1, 0, 0, K.ROTATOR, 0]])
	check(r.current_dir(2) == 0 and r.has_rotator(), "轉向箭頭起始朝上")
	r.tap(0)
	check(r.current_dir(2) == 1, "滑出 1 個後朝右")
	r.tap(1)
	check(r.current_dir(2) == 2, "滑出 2 個後朝下")
	r.undo()
	check(r.current_dir(2) == 1, "撤銷後方向也還原")
	# 彩虹：滑出不進暫存區
	var rb := _a(2, 1, 2, [[0, 0, 0, 0], [1, 0, 1, 0, K.RAINBOW, 0]])
	rb.tap(0)
	var res := rb.tap(1)
	check(res["rainbow"] and rb.buffer == [0], "彩虹方塊滑出後不進托盤")
	# 問號：四周都有方塊時看不到顏色，旁邊空出來就翻開
	var q := _a(3, 3, 1, [[1, 0, 0, 0], [0, 1, 0, 3], [1, 1, 0, 0, K.QUESTION, 0], [2, 1, 0, 1], [1, 2, 0, 2]])
	check(q.is_hidden(2), "問號四周都被擋住 → 看不到顏色")
	q.tap(0)
	check(not q.is_hidden(2), "上面的方塊滑出後翻開")
	# 從哪邊滑出就從哪邊進：往左滑出的放最左邊、只檢查剛放入那一端
	var s := _a(4, 1, 2, [[0, 0, 0, 3], [3, 0, 1, 1], [1, 0, 0, 0], [2, 0, 1, 0]], )
	s.buffer_rule = "side"
	s.tap(1)  # 顏色 1 往右 → 右邊
	s.tap(0)  # 顏色 0 往左 → 左邊
	check(s.buffer == [0, 1], "往左滑出放最左邊、往右放最右邊（%s）" % str(s.buffer))
	var buf: Array[int] = [1, 1, 0]
	var at := ABoard.buffer_push(buf, 1, "side", true)
	var cs := ABoard.clear_slots(buf, 1, "side", true)
	check(at == 0 and cs == [0, 1, 2], "左邊連續 3 個同色消除")
	var buf2: Array[int] = [1, 1, 0]
	ABoard.buffer_push(buf2, 1, "side", false)
	check(ABoard.clear_slots(buf2, 1, "side", false).is_empty(), "右邊放入時不會消掉左邊的同色")
	# 解題器：鎖的順序、轉向箭頭、彩虹都能正確處理
	var lv := {"width": 3, "height": 2, "colors": 1, "buffer_rule": "line", "blocks": [
		[0, 1, 0, 0, K.LOCK, 1], [2, 1, 0, 0, K.KEY, 1], [0, 0, 0, 1, K.ROTATOR, 0], [2, 0, 0, 0, K.RAINBOW, 0]]}
	var sv := ASolver.new()
	sv.setup(lv)
	var sol := sv.solve()
	check(sol["solvable"] and sv.replay_ok(sol["solution"]), "解題器處理鎖、轉向、彩虹（%s）" % str(sol["solution"]))
	var bb := ABoard.new()
	bb.load_level(lv)
	var ok := true
	for i in sol["solution"]:
		if bb.tap(int(i))["type"] != "exit":
			ok = false
	check(ok and bb.state == ABoard.State.WON, "解題器的解在盤面上實際重播過關")


func _test_a_pictures() -> void:
	check(APictures.PICTURES.size() >= 20, "至少 20 張圖")
	var ids := {}
	for pic in APictures.PICTURES:
		var probs := APictures.problems(pic)
		check(probs.is_empty(), "%s：%s" % [pic["id"], "；".join(probs)])
		check(not ids.has(pic["id"]), "圖的 id 不重複：%s" % pic["id"])
		ids[pic["id"]] = true
		var sz := APictures.size_of(pic)
		check(sz.x >= 6 and sz.x <= 8 and sz.y >= 8 and sz.y <= 10, "%s 尺寸在 6×8～8×10 內" % pic["id"])
	# 重力章（2026-11-30）：標 gravity 的圖在重力下不會變形（每個格子底下都有格子或是最底列）；主線與困難第 71～80 關都是重力關（2026-12 主題重排後）
	var grav_bad := []
	for i in APictures.PICTURES.size():
		var gp: Dictionary = APictures.PICTURES[i]
		if not gp.get("gravity", false):
			continue
		var gr: Array = gp["rows"]
		for y in gr.size() - 1:
			for x in String(gr[y]).length():
				if String(gr[y])[x] != "." and String(gr[y + 1])[x] == ".":
					grav_bad.append("%s(%d,%d)" % [gp["id"], x, y])
		for mode in ["a", "h"]:
			var lv: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://levels/%s/level_%03d.json" % [mode, i + 1]))
			if not bool(lv.get("gravity", false)):
				grav_bad.append("%s 第 %d 關沒開重力" % [mode, i + 1])
	check(grav_bad.is_empty(), "重力圖不會變形、對應的關卡都開了重力（%s）" % [grav_bad])
	var gcount := 0
	for i in range(70, 80):
		gcount += 1 if APictures.PICTURES[i].get("gravity", false) else 0
	check(gcount == 10, "湖光山色後半（第 71～80 關）全部是重力圖")
	check(String(APictures.daily_pic(51)["id"]) == "pine" and String(APictures.daily_pic(50)["id"]) == "snow_peak" and String(APictures.daily_pic(10)["id"]) == String(APictures.PICTURES[10]["id"]), "每日挑戰沿用第 6 章換圖前的舊圖")


func _test_a_series() -> void:
	var ids := {}
	for se in APictures.SERIES:
		ids[se["id"]] = 0
	var ok := true
	for p in APictures.PICTURES:
		if not ids.has(p.get("series", "")):
			ok = false
			printerr("    %s 沒有合法的系列" % p["id"])
		else:
			ids[p["series"]] += 1
	check(ok, "每張圖都屬於一個系列")
	for k in ids:
		check(ids[k] >= 3, "系列 %s 至少 3 張圖（實際 %d）" % [k, ids[k]])
	const P = preload("res://scripts/core/products.gd")
	var used := {}
	for se in APictures.SERIES:
		# 2026-11-23：所有系列都沒有集滿獎勵，只有全部 3 星送一件商品
		check(not se.has("reward"), "系列 %s 沒有集滿獎勵" % se["id"])
		for key in ["reward", "reward3"]:
			var rw: Dictionary = se.get(key, {})
			if key == "reward" and rw.is_empty():
				continue
			check(rw.size() == 1, "系列 %s 的 %s 是一件商品" % [se["id"], key])
			for k in rw:
				var id := String(rw[k])
				check(not P.find(id).is_empty() and P.kind_of(id) == k, "系列 %s 送的是商店裡的商品（%s）" % [se["id"], id])
				check(String(P.find(id).get("series", "")) == String(se["id"]), "商店標示 %s 可以從系列 %s 拿到" % [id, se["id"]])
				check(not used.has(id), "每個系列送的東西不重複：%s" % id)
				used[id] = true
	check(APictures.SERIES.size() == 12, "12 個系列")
	var s0 := SaveStore.new()
	check(s0.claim_series("lake_3star", {"frame": "frame_reed"}) and P.owns(s0, "frame_reed"), "全三星：送相框造型")
	var s := SaveStore.new()
	check(s.claim_series("food", {"theme": "sweets"}) and P.owns(s, "sweets"), "集滿系列：送對應的小屋主題")
	check(not s.claim_series("food", {"theme": "sweets"}), "同一系列不能重複領")
	P.grant(s, "xmas")
	var g0 := s.gold()
	check(s.claim_series("travel", {"theme": "xmas"}) and s.gold() == g0 + SaveStore.SERIES_DUP_GOLD, "主題已經買過：改送金幣")
	var before := s.item_count("hint")
	check(s.claim_series("old", {"hint": 2}) and s.item_count("hint") == before + 2, "舊格式的道具獎勵仍可領")
	var s2 := SaveStore.new()
	check(s2.from_json(s.to_json()) and s2.series_claimed("food"), "領取紀錄會存檔")


func _test_a_custom() -> void:
	var canvas := ACustom.empty_canvas()
	check(canvas.size() == 10 and String(canvas[0]).length() == 8, "空白畫布 8×10")
	check(ACustom.crop(canvas).is_empty(), "空白畫布裁切後是空的")
	var drawn := ["........", "...RR...", "..RRRR..", "..RRRR..", "...GG...", "...G....", "........", "........", "........", "........"]
	var c := ACustom.crop(drawn)
	check(c.size() == 5 and String(c[0]).length() == 4, "裁切後 4×5")
	var chk := ACustom.check(c)
	check(chk["total"] == 13 and chk["counts"]["R"] == 10 and chk["counts"]["G"] == 3 and not chk["ok"], "紅 10 格不是 3 的倍數 → 不能做成關卡")
	check(ACustom.missing(10) == 2 and ACustom.missing(9) == 0 and ACustom.missing(4) == 2 and ACustom.missing(5) == 1, "還差幾格才是 3 的倍數")
	check(not ACustom.check(["RRR"])["ok"], "太少格不行")
	# 用主線圖測試產生關卡、可重現、有解、分享代碼往返
	var all_ok := true
	for idx in [0, 7, 18]:
		var rows: Array = APictures.PICTURES[idx]["rows"]
		for diff in ["easy", "hard"]:
			var l1 := ACustom.make_level(rows, "測試", diff)
			var l2 := ACustom.make_level(rows, "測試", diff)
			if l1.is_empty() or JSON.stringify(l1) != JSON.stringify(l2) or not _replay_a(l1, l1["solution"]) or l1.get("buffer_rule") != "line":
				all_ok = false
	check(all_ok, "同一張圖＋難度產生同一關、預定解可過關、使用一排式托盤")
	check(ACustom.make_level(APictures.PICTURES[19]["rows"], "太大", "easy").is_empty(), "超過 54 格的圖不能做成自製關卡")
	var code := ACustom.encode(drawn, "小花🌸", "hard")
	var d := ACustom.decode(code)
	check(d.is_empty(), "不合法的畫作（紅 10 格）解碼後被不收絕")
	var ok_rows := ["RRR", "GGG", "RRR"]
	code = ACustom.encode(ok_rows, "我的貓貓", "hard")
	d = ACustom.decode("  " + code + "\n")
	check(code.begins_with(ACustom.CODE_PREFIX) and d.get("name") == "我的貓貓" and d.get("difficulty") == "hard" and d.get("rows") == ok_rows, "分享代碼往返（含中文名稱、前後空白）")
	check(ACustom.decode("PX1-亂打的").is_empty() and ACustom.decode("hello").is_empty(), "壞掉的代碼回傳空")
	var half := {"r": ACustom.empty_canvas(), "n": "畫一半", "d": "hard", "w": []}
	half["r"][3] = "..RR...."
	var st := SaveStore.new()
	st.data["draft"] = half
	st.data["custom"] = [{"name": "a", "code": code, "draft": half}, {"name": "b", "code": code}]
	var st2 := SaveStore.new()
	check(st2.from_json(st.to_json()) and ACustom.draft(st2.data["draft"]) == half and ACustom.draft(st2.data["custom"][0]["draft"]) == half, "草稿存讀往返（不合規則的圖也留得住）")
	check(ACustom.draft(st2.data["custom"][1].get("draft")).is_empty() and ACustom.draft({}).is_empty(), "沒有草稿")
	check(ACustom.draft({"r": ["RR"]}).is_empty() and ACustom.draft({"r": 3}).is_empty() and ACustom.draft({"r": ACustom.empty_canvas(), "n": 5, "d": 1, "w": "x"}) == {"r": ACustom.empty_canvas(), "n": "", "d": "normal", "w": []}, "壞掉的草稿不會出錯")
	check(st2.from_json("{\"gold\": 1}") and st2.data["draft"] == {}, "舊存檔沒有草稿欄位")
	check(ACustom.fnv1a("abc") == ACustom.fnv1a("abc") and ACustom.fnv1a("abc") != ACustom.fnv1a("abd"), "穩定雜湊")


func _test_a_picture_gen() -> void:
	var pic: Dictionary = APictures.PICTURES[7]
	var d1 := PGen.generate(pic, {"tangle": 1.5, "max_buffer": 3}, 77)
	var d2 := PGen.generate(pic, {"tangle": 1.5, "max_buffer": 3}, 77)
	var d3 := PGen.generate(pic, {"tangle": 1.5, "max_buffer": 3}, 78)
	check(JSON.stringify(d1) == JSON.stringify(d2), "同種子產生完全相同的關卡")
	check(JSON.stringify(d1["blocks"]) != JSON.stringify(d3["blocks"]), "不同種子產生不同箭頭")
	var all_ok := true
	var bad := []
	for idx in APictures.PICTURES.size():
		var p: Dictionary = APictures.PICTURES[idx]
		for k in 3:
			for mb in [2, 3]:
				var rule := "line" if k != 1 else "group"
				var d := PGen.generate(p, {"tangle": k * 1.5, "max_buffer": mb, "rule": rule}, 500 + idx * 10 + k)
				if d.is_empty() or not _replay_a(d, d["construct_solution"]) or not _matches_picture(d):
					all_ok = false
					bad.append("%s/%d/%d" % [p["id"], k, mb])
	check(all_ok, "每張圖 × 6 組參數（兩種托盤規則）都能生成、預定解可過關、方塊與圖一致 %s" % str(bad))


## 方塊的位置與顏色是否和關卡附的像素圖完全一致
func _matches_picture(lv: Dictionary) -> bool:
	if not lv.has("picture"):
		return false
	var rows: Array = lv["picture"]["rows"]
	var pal: Array = lv["palette"]
	var seen := 0
	for b in lv["blocks"]:
		var ch := String(rows[int(b[1])])[int(b[0])]
		if ch == "." or APictures.COLORS.get(ch, "") != pal[int(b[2])]:
			return false
		seen += 1
	var cells := 0
	for r in rows:
		for ch in String(r):
			if ch != ".":
				cells += 1
	return seen == cells


func _test_a_solver_small() -> void:
	var s := ASolver.new()
	# 顏色 0,1,2,3,4,4：任何順序在第 5 步暫存區都會滿 → 無解
	s.setup({"width": 6, "height": 1, "colors": 5, "blocks": [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0], [5, 0, 4, 0]]})
	check(not s.solve()["solvable"], "必敗盤面判定為無解")
	# 需要先清掉擋路者才有解的盤面
	var lv := {"width": 3, "height": 3, "colors": 2, "blocks": [
		[0, 2, 0, 0], [0, 1, 1, 1], [1, 2, 0, 0], [1, 1, 1, 1], [2, 2, 0, 0], [2, 1, 1, 0]]}
	s.setup(lv)
	var r := s.solve()
	check(r["solvable"] and r["solution"].size() == 6, "可解盤面找得到 6 步解")
	check(_replay_a(lv, r["solution"]), "解題器的解實際重播可以過關")
	var an := s.analyze()
	check(an["complete"] and an["winnable"], "完整窮舉並確認可勝")


func _replay_a(lv: Dictionary, solution: Array) -> bool:
	var b := ABoard.new()
	b.load_level(lv)
	for i in solution:
		var r := b.tap(int(i))
		if r["type"] != "exit":
			return false
	return b.state == ABoard.State.WON and b.bumps == 0


func _test_a_generator() -> void:
	var p := {"width": 7, "height": 9, "colors": 4, "count": 27, "max_buffer": 3, "tangle": 1.5}
	var d1 := AGen.generate(p, 4242)
	var d2 := AGen.generate(p, 4242)
	var d3 := AGen.generate(p, 4243)
	check(not d1.is_empty(), "生成成功")
	check(JSON.stringify(d1) == JSON.stringify(d2), "同種子產生完全相同的關卡")
	check(JSON.stringify(d1["blocks"]) != JSON.stringify(d3["blocks"]), "不同種子產生不同關卡")
	var rng := RandomNumberGenerator.new()
	rng.seed = 99
	var all_ok := true
	for k in 40:
		var q := {
			"width": rng.randi_range(6, 8), "height": rng.randi_range(8, 10),
			"colors": rng.randi_range(3, 6), "count": 3 * rng.randi_range(4, 16),
			"max_buffer": rng.randi_range(2, 4), "tangle": rng.randf_range(0.0, 2.5),
		}
		var d := AGen.generate(q, 1000 + k)
		if d.is_empty():
			all_ok = false
			continue
		var s := ASolver.new()
		s.setup(d)
		var r := s.solve()
		if not r["solvable"] or not _replay_a(d, r["solution"]):
			all_ok = false
	check(all_ok, "隨機參數生成 40 關全部有解")


func _test_a_levels() -> void:
	var n := LevelLib.count("a")
	check(n == 100 and APictures.PICTURES.size() == 100, "主線有 100 關、100 張圖（實際 %d）" % n)
	var kinds_seen := {}
	for i in range(1, n + 1):
		var lv := LevelLib.load_level("a", i)
		var w := int(lv["width"])
		var h := int(lv["height"])
		check(w >= 6 and w <= 8 and h >= 8 and h <= 10, "第 %d 關盤面在 6×8～8×10 內" % i)
		var s := ASolver.new()
		s.setup(lv)
		var r := s.solve(2000000)
		check(r["solvable"], "第 %d 關解題器驗證有解" % i)
		check(_replay_a(lv, r["solution"]), "第 %d 關解題器的解重播過關" % i)
		check(_replay_a(lv, lv.get("solution", [])), "第 %d 關檔案內附的解重播過關" % i)
		check(_matches_picture(lv), "第 %d 關方塊與像素圖一致" % i)
		if i >= 5:  # 2026-12-06 配色調整：第 5 關起至少 3 色、主色不超過六成（簡單、困難都查）
			for lvx in [lv, LevelLib.load_level("h", i)]:
				var cc := {}
				for bl in lvx["blocks"]:
					cc[int(bl[2])] = int(cc.get(int(bl[2]), 0)) + 1
				var topc := 0
				for c in cc:
					topc = maxi(topc, int(cc[c]))
				check(cc.size() >= 3 and float(topc) / lvx["blocks"].size() <= APictures.BALANCE_MAX + 0.001, "第 %d 關（%s）配色：%d 色、主色 %d/%d" % [i, lvx.get("difficulty", "a"), cc.size(), topc, lvx["blocks"].size()])
				check(lvx["picture"]["rows"] == APictures.main_pic(APictures.PICTURES[i - 1])["rows"], "第 %d 關（%s）用的是主線版的圖" % [i, lvx.get("difficulty", "a")])
				check(APictures.family_share(lvx["picture"]) <= APictures.FAMILY_MAX + 0.001, "第 %d 關（%s）不是單一色系（%.2f）" % [i, lvx.get("difficulty", "a"), APictures.family_share(lvx["picture"])])
		check(String(lv.get("buffer_rule", "")) == ("line" if i < 25 else "side"), "第 %d 關的托盤規則（1～24 一排、25 起從哪邊進）" % i)
		for bl in lv["blocks"]:
			if bl.size() > 4:
				kinds_seen[int(bl[4])] = true
		if i == 5 or i == 30:
			var locks := 0
			for bl in lv["blocks"]:
				if bl.size() > 4 and int(bl[4]) == ABoard.Kind.LOCK:
					locks += 1
			check(locks >= 1, "第 %d 關有鎖（%d 個）" % [i, locks])
		check(String(lv["picture"]["id"]) == String(APictures.PICTURES[i - 1]["id"]), "第 %d 關使用第 %d 張圖" % [i, i])
	var intro_at := {5: "lock", 10: "question", 15: "rainbow", 20: "rotator", 25: "side"}
	for lvn in intro_at:
		check(String(LevelLib.load_level("a", lvn).get("intro", "")) == intro_at[lvn], "第 %d 關登場新規則「%s」" % [lvn, intro_at[lvn]])
	for lvn in range(1, 5):
		var plain := true
		for bl in LevelLib.load_level("a", lvn)["blocks"]:
			if bl.size() > 4 and int(bl[4]) != 0:
				plain = false
		check(plain, "第 %d 關沒有特殊方塊" % lvn)
	for k in [ABoard.Kind.KEY, ABoard.Kind.LOCK, ABoard.Kind.QUESTION, ABoard.Kind.ROTATOR, ABoard.Kind.RAINBOW]:
		check(kinds_seen.has(k), "主線裡出現了特殊方塊種類 %d" % k)


# ---------------- 推動模式 ----------------

func _push(w: int, h: int, blocks: Array, extra: Dictionary = {}) -> PushBoard:
	var d := {"width": w, "height": h, "colors": 3, "blocks": blocks, "buffer_rule": "line", "mode": "push"}
	d.merge(extra, true)
	var b := PushBoard.new()
	b.load_level(d)
	return b


func _test_push_rules() -> void:
	# 一列 5 格：0 號在 (0,0) 往右；1 號 (2,0)、2 號 (3,0)；(4,0) 空
	var b := _push(5, 1, [[0, 0, 0, 1], [2, 0, 1, 0], [3, 0, 2, 0]])
	check(b.peek_exit(0) == -1, "預覽：前方一串還有空格 → 沒有方塊離開")
	var r := b.tap(0)
	check(r["exit"] == -1 and b.pos[1] == Vector2i(3, 0) and b.pos[2] == Vector2i(4, 0) and b.pos[0] == Vector2i(2, 0), "推進空格：整串前進 1 格，推的方塊補上")
	check(b.hearts == 3 and b.state == ABoard.State.PLAYING, "推動不扣愛心")
	check(b.peek_exit(0) == 2, "預覽：這次會把最前面的 2 號推出去")
	r = b.tap(0)
	check(r["exit"] == 2 and not b.is_alive(2) and b.buffer == [2] and b.pos[1] == Vector2i(4, 0) and b.pos[0] == Vector2i(3, 0), "頂到邊緣：最前面那塊被推出進托盤，其餘前進")
	check(b.undo() and b.is_alive(2) and b.pos[2] == Vector2i(4, 0) and b.pos[0] == Vector2i(2, 0) and b.buffer.is_empty() and b.block_at(Vector2i(4, 0)) == 2, "撤銷：位置、托盤都還原")
	b.reset()
	check(b.pos[0] == Vector2i(0, 0) and b.pos[1] == Vector2i(2, 0) and b.taps == 0, "重來回到初始位置")
	# 前方淨空 → 自己滑出
	var b2 := _push(3, 2, [[0, 0, 0, 0], [1, 1, 1, 1]])
	check(b2.tap(0)["exit"] == 0 and not b2.is_alive(0), "前方淨空時自己滑出")
	# 步數上限
	var b3 := _push(5, 1, [[0, 0, 0, 1], [2, 0, 1, 0], [3, 0, 2, 0]], {"tap_limit": 1})
	b3.tap(0)
	check(b3.state == ABoard.State.LOST and b3.lose_reason == "taps", "步數用完 → 失敗")
	# 星數
	var b4 := _push(3, 1, [[0, 0, 0, 0], [1, 0, 0, 0], [2, 0, 0, 0]])
	for i in 3:
		b4.tap(i)
	check(b4.state == ABoard.State.WON and b4.push_stars(3) == 3 and b4.push_stars(2) == 2 and b4.push_stars(1) == 1, "星數依步數與標準步數比較")
	# 解題器
	var b5 := _push(5, 1, [[0, 0, 0, 1], [2, 0, 0, 0], [4, 0, 0, 3]])
	var s := PSolver.new().solve(b5)
	check(s["solvable"], "解題器找得到解")
	var ok := true
	for i in s["solution"]:
		b5.tap(int(i))
	check(b5.state == ABoard.State.WON, "解題器的解重播過關")


func _test_push_levels() -> void:
	var n := LevelLib.count("p")
	check(n == 10, "推動模式有 10 關（實際 %d）" % n)
	for i in range(1, n + 1):
		var lv := LevelLib.load_level("p", i)
		check(lv.get("mode") == "push" and lv.get("buffer_rule") == "line", "第 %d 關是推動模式＋一排式托盤" % i)
		var b := PushBoard.new()
		b.load_level(lv)
		for k in lv["solution"]:
			b.tap(int(k))
		check(b.state == ABoard.State.WON and b.taps <= int(lv["tap_limit"]), "第 %d 關標準解在步數上限內過關" % i)
		check(int(lv["par"]) == lv["solution"].size() and int(lv["tap_limit"]) > int(lv["par"]), "第 %d 關步數上限比標準解寬鬆" % i)
		check(_matches_picture(lv), "第 %d 關方塊與像素圖一致" % i)
		var b2 := PushBoard.new()
		b2.load_level(lv)
		check(PSolver.new().solve(b2, 20000)["solvable"], "第 %d 關解題器驗證有解" % i)


# ---------------- 每日挑戰與排行榜 ----------------

func _test_daily_same() -> void:
	check(Dates.utc_date(0) == "1970-01-01" and Dates.add_days("2026-12-31", 1) == "2027-01-01" and Dates.add_days("2028-03-01", -1) == "2028-02-29", "UTC 日期計算（跨年、閏年）")
	var t0 := Time.get_ticks_msec()
	var a := Daily.make("2026-11-22")
	var b := Daily.make("2026-11-22")
	print("    產生一天的每日挑戰約 %d 毫秒" % ((Time.get_ticks_msec() - t0) / 2))
	check(not a.is_empty() and Daily.level_hash(a) == Daily.level_hash(b) and JSON.stringify(a) == JSON.stringify(b), "同一天連跑兩次，盤面雜湊完全相同")
	check(a.get("buffer_rule") == "line" and _replay_a(a, a["solution"]) and _matches_picture(a), "每日挑戰有解、一排式托盤、與像素圖一致")
	var s := ASolver.new()
	s.setup(a)
	check(s.solve()["solvable"], "解題器驗證有解")
	var hashes := {}
	for k in 5:
		var d := Daily.make(Dates.add_days("2026-11-22", k + 1))
		hashes[Daily.level_hash(d)] = true
	check(hashes.size() == 5, "連續 5 天的關卡都不同")
	# 2026-11-26：事先算好的表（daily_table.gd）組出來的關卡要和現場搜尋完全一樣，而且要快
	var DT = load("res://scripts/core/daily_table.gd")
	check(DT.ROWS.size() >= 400 and DT.ROWS.has("2026-12-01") and DT.ROWS.has("2027-12-31"), "每日挑戰表涵蓋 2026-12 到 2027 年底")
	var slow := Daily.search("2026-11-22")
	check(Daily.level_hash(slow) == Daily.level_hash(a) and JSON.stringify(slow) == JSON.stringify(a), "查表組出的每日挑戰和現場搜尋完全相同")
	var t1 := Time.get_ticks_msec()
	Daily.make("2027-03-15")
	var fast_ms := Time.get_ticks_msec() - t1
	print("    查表產生一天的每日挑戰約 %d 毫秒" % fast_ms)
	check(fast_ms < 1500, "查表產生每日挑戰不到 1.5 秒（原本搜尋約 9 秒）")
	check(Daily.seed_for("2026-11-22") == Daily.seed_for("2026-11-22") and Daily.seed_for("2026-11-22") != Daily.seed_for("2026-11-23"), "種子只由日期決定")


func _test_daily_score_streak() -> void:
	check(Daily.score(3, 83000) == 3916, "3 顆愛心 83 秒 → 3,916")
	check(Daily.score(3, 999999999) == 3000 and Daily.score(2, 0) == 2999, "時間分最低 0；少一顆愛心一定比較低")
	check(Daily.score(3, 60000) > Daily.score(3, 61000), "愛心一樣時越快分數越高")
	check(Daily.describe(3916).begins_with("3 顆愛心 · 1 分 23 秒"), "分數拆回文字（%s）" % Daily.describe(3916))
	var sc := SaveStore.new()
	check(sc.record_score("a", 1, 3500) and not sc.record_score("a", 1, 3000) and sc.record_score("a", 1, 3800) and sc.best_score("a", 1) == 3800, "每關只保留最佳分數")
	sc.record_score("p", 2, 2500)
	check(sc.total_score() == 6300, "總分 = 主線＋推動模式每關最佳加總")
	var sc2 := SaveStore.new()
	check(sc2.from_json(sc.to_json()) and sc2.total_score() == 6300, "分數會存檔")
	check(not Daily.plausible(5000, 30) and Daily.plausible(9000, 30), "30 步至少要 9 秒才合理")
	var st := SaveStore.new()
	var r := st.record_daily("2026-11-20", 300000, 3, 1000)
	check(r["first"] and r["streak"] == 1, "第一次完成，連續 1 天")
	check(not st.record_daily("2026-11-20", 399000, 3, 900)["first"] and int(st.daily_record("2026-11-20")["score"]) == 300000, "同一天第二次完成不算、不改成績")
	st.record_daily("2026-11-21", 300000, 3, 1000)
	check(st.current_streak("2026-11-21") == 2 and st.current_streak("2026-11-22") == 2 and st.current_streak("2026-11-23") == 0, "連續 2 天；隔一天沒玩就中斷")
	st.record_daily("2026-11-23", 300000, 3, 1000)
	check(st.current_streak("2026-11-23") == 1 and int(st.data["daily"]["best_streak"]) == 2, "中斷後重新從 1 開始，最佳紀錄保留")
	var before := st.item_count("hint")
	var got_reward := false
	for k in range(1, 7):
		var rr := st.record_daily(Dates.add_days("2026-11-23", k), 300000, 3, 1000)
		got_reward = got_reward or rr["reward"]
	check(st.current_streak("2026-11-29") == 7 and got_reward and st.item_count("hint") == before + 1, "連續 7 天送道具")
	var st2 := SaveStore.new()
	check(st2.from_json(st.to_json()) and st2.current_streak("2026-11-29") == 7, "每日紀錄會存檔")
	# 每天 3 次機會
	var st3 := SaveStore.new()
	for k in SaveStore.DAILY_TRIES:
		check(st3.use_daily_try("2026-11-22"), "每日挑戰第 %d 次可以開始" % (k + 1))
	check(not st3.use_daily_try("2026-11-22") and st3.daily_tries_left("2026-11-22") == 0, "每日挑戰 3 次用完不能再開始")
	check(st3.daily_tries_left("2026-11-23") == SaveStore.DAILY_TRIES and st3.use_daily_try("2026-11-23"), "隔天（UTC）恢復 3 次")
	check(st3.data["daily"]["tries"].size() == 1, "只保留當天的次數紀錄")
	var old := SaveStore.new()
	check(old.from_json('{"daily":{"records":{},"streak":0,"best_streak":0,"last_date":""}}') and old.daily_tries_left("2026-11-22") == SaveStore.DAILY_TRIES, "舊存檔沒有次數欄位時補上")


func _test_mock_leaderboard() -> void:
	var path := "user://test_mock_leaderboard.json"
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	var lb := MockLeaderboard.new(path)
	var b0 := lb.load_board(MockLeaderboard.DAILY, "2026-11-22")
	check(b0["signed_in"] and b0["me"].is_empty() and b0["total"] == MockLeaderboard.FAKE_PLAYERS, "還沒上傳時沒有自己的名次")
	lb.submit_score(MockLeaderboard.DAILY, 3995, "2026-11-22")
	lb.submit_score(MockLeaderboard.DAILY, 1000, "2026-11-22")
	var b1 := lb.load_board(MockLeaderboard.DAILY, "2026-11-22")
	check(int(b1["me"]["score"]) == 3995 and int(b1["me"]["rank"]) <= 5, "上傳後有名次、只保留最佳成績（第 %d 名）" % int(b1["me"].get("rank", -1)))
	check(lb.load_board(MockLeaderboard.DAILY, "2026-11-23")["me"].is_empty(), "每日排行榜按日期分開")
	var ok := true
	for k in range(1, b1["entries"].size()):
		if b1["entries"][k]["score"] > b1["entries"][k - 1]["score"]:
			ok = false
	check(ok, "排行榜由高到低排序")
	var lb2 := MockLeaderboard.new(path)
	check(lb2.my_score(MockLeaderboard.DAILY, "2026-11-22") == 3995, "模擬排行榜的成績會存檔")
	lb2.signed_in = false
	check(not lb2.load_board(MockLeaderboard.TOTAL)["signed_in"], "未登入時不回傳排名")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


# ---------------- 存檔 ----------------

func _test_save_roundtrip() -> void:
	var path := "user://test_save_roundtrip.json"
	var s := SaveStore.new()
	s.data["gold"] = 1234
	s.mark_cleared("a", 3, 2)
	s.mark_cleared("a", 1, 3)
	s.data["settings"]["vibration"] = false
	check(s.item_count("undo") == SaveStore.START_UNDO, "新存檔贈送 %d 次撤銷" % SaveStore.START_UNDO)
	check(s.use_item("undo") and s.item_count("undo") == SaveStore.START_UNDO - 1, "使用撤銷扣 1")
	s.add_item("undo", 5)
	var e := SaveStore.new()
	e.data["items"]["undo"] = 0
	check(not e.use_item("undo"), "沒有道具時不能使用")
	check(s.save_to(path), "寫入存檔")
	var s2 := SaveStore.new()
	check(s2.load_from(path), "讀取存檔")
	check(s2.to_json() == s.to_json(), "讀寫往返內容一致")
	check(s2.is_cleared("a", 1) and s2.is_cleared("a", 3) and not s2.is_cleared("a", 2), "過關紀錄正確")
	check(int(s2.data["gold"]) == 1234 and s2.data["settings"]["vibration"] == false, "金幣與設定正確")
	check(s2.item_count("undo") == SaveStore.START_UNDO + 4, "道具數量正確")
	var old := SaveStore.new()
	check(old.from_json('{"version":1,"gold":5}') and old.item_count("undo") == SaveStore.START_UNDO, "舊存檔沒有道具欄位時補上預設值")
	var s3 := SaveStore.new()
	check(not s3.from_json("這不是 JSON"), "壞掉的存檔不會讀入")
	check(s3.to_json() == SaveStore.new().to_json(), "讀取失敗時維持預設值")
	_test_save_damage(s.to_json(), path)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))


func _test_daily_attempts() -> void:
	var s := SaveStore.new()
	var d1 := "2026-11-22"
	check(s.attempts_left("a", 5, d1) == 3, "一開始有 3 次")
	for k in 3:
		check(s.use_attempt("a", 5, d1), "第 %d 次挑戰可以開始" % (k + 1))
	check(s.attempts_left("a", 5, d1) == 0 and not s.use_attempt("a", 5, d1), "用完 3 次後不能再開始")
	check(s.attempts_left("a", 6, d1) == 3, "其他關卡次數不受影響")
	s.add_attempt("a", 5, d1)
	check(s.use_attempt("a", 5, d1) and not s.use_attempt("a", 5, d1), "看廣告 +1 次，用完又不能開始")
	var s2 := SaveStore.new()
	check(s2.from_json(s.to_json()) and s2.attempts_left("a", 5, d1) == 0, "存檔讀寫後今天的次數仍然用完")
	check(s2.attempts_left("a", 5, "2026-11-23") == 3, "換日後恢復 3 次")
	check(s2.attempts_left("a", 5, d1) == 3, "日期改變就重新計算（不會保留前一天）")


func _test_cabin_stickers() -> void:
	var s := SaveStore.new()
	check(s.gold() == 0 and not s.buy("plant", 60), "金幣不夠不能買")
	s.add_gold(100)
	check(s.buy("plant", 60) and s.owns("plant") and s.gold() == 40, "買家具扣金幣、記錄已擁有")
	check(not s.buy("plant", 60), "同一件不能買兩次")
	const A = preload("res://scripts/core/achievements.gd")
	check(A.check(s, 40).is_empty(), "什麼都沒做時沒有貼紙")
	s.mark_cleared("a", 1, 3)
	var got := A.check(s, 40)
	check(got == ["first_clear"] and "first_clear" in s.data["stickers"], "過第 1 關拿到「第一張圖」")
	check(A.check(s, 40).is_empty(), "同一張貼紙不會重複給")
	for k in ["chair", "plant", "lamp", "clock"]:
		s.add_gold(200)
		s.buy(k, 50)
	check("cabin_5" in A.check(s, 40), "擺 5 件家具拿到「布置達人」")
	var s2 := SaveStore.new()
	check(s2.from_json(s.to_json()) and s2.owns("lamp") and "cabin_5" in s2.data["stickers"], "家具與貼紙會存檔")
	const CabinItems = preload("res://scripts/core/cabin_items.gd")
	var ids := {}
	for it in CabinItems.ITEMS:
		ids[it["id"]] = true
	check(ids.size() == CabinItems.ITEMS.size() and ids.size() >= 10, "家具 id 不重複、至少 10 件")


func _test_features() -> void:
	const AFeatures = preload("res://scripts/proto_a/a_features.gd")
	var ok := true
	var bad := []
	for idx in [2, 7, 20, 25]:
		var pic: Dictionary = APictures.PICTURES[idx]
		var d := PGen.generate(pic, {"tangle": 1.5, "max_buffer": 3, "rule": "line"}, 4400 + idx)
		d["solution"] = d["construct_solution"]
		d.erase("construct_solution")
		for feats in [{"locks": 2}, {"questions": 3}, {"rotators": 2}, {"rainbow": true}, {"locks": 1, "rotators": 1, "questions": 1, "rainbow": true}]:
			var rng := RandomNumberGenerator.new()
			rng.seed = idx
			var e := AFeatures.decorate(d, feats, rng)
			var s := ASolver.new()
			s.setup(e)
			var b := ABoard.new()
			b.load_level(e)
			for i in e["solution"]:
				b.tap(int(i))
			if not s.replay_ok(e["solution"]) or b.state != ABoard.State.WON or not _matches_picture(e):
				ok = false
				bad.append("%s %s" % [pic["id"], JSON.stringify(feats)])
	check(ok, "加裝鎖、問號、轉向、彩虹後解法仍可過關、方塊仍與圖一致 %s" % str(bad))


func _test_shop() -> void:
	const P = preload("res://scripts/core/products.gd")
	var s := SaveStore.new()
	check(not bool(s.data["shop"]["no_ads"]) and s.data["shop"]["skin"] == "wood", "新存檔：有廣告、木頭造型")
	check(P.owns(s, "wood") and not P.owns(s, "candy"), "預設只擁有木頭造型")
	var hint0 := s.item_count("hint")
	check(P.grant(s, "starter"), "新手禮包可以買")
	check(bool(s.data["shop"]["no_ads"]) and s.gold() == 6000 and s.item_count("hint") == hint0 + 10, "新手禮包：免廣告＋6000 金幣＋道具")
	check(not P.can_buy(s, "starter") and not P.grant(s, "starter"), "新手禮包只能買一次")
	check(not P.can_buy(s, "no_ads"), "已免廣告時不再賣移除廣告")
	check(P.grant(s, "coins_l") and P.grant(s, "coins_l") and s.gold() == 22000, "金幣可以重複買")
	check(not P.equip(s, "candy"), "沒買的造型不能換上")
	var after_candy := 22000 - int(P.find("candy")["price_gold"])
	check(P.buy_with_gold(s, "candy") and s.gold() == after_candy and P.owns(s, "candy"), "用金幣買糖果造型")
	check(not P.buy_with_gold(s, "candy") and s.gold() == after_candy, "同一個造型不能買兩次")
	check(P.equip(s, "candy") and s.data["shop"]["skin"] == "candy", "換上糖果造型")
	var s2 := SaveStore.new()
	s2.add_gold(100)
	check(not P.buy_with_gold(s2, "gem") and s2.gold() == 100 and not P.owns(s2, "gem"), "金幣不夠買不了，也不扣錢")
	check(P.grant(s, "xmas") and P.equip(s, "xmas") and s.data["shop"]["theme"] == "xmas", "直接付費買主題並換上")
	check(P.equip(s, "") and s.data["shop"]["theme"] == "", "主題可以換回原本")
	var back := SaveStore.new()
	check(back.from_json(s.to_json()), "存檔讀回")
	check(P.owns(back, "candy") and P.owns(back, "xmas") and bool(back.data["shop"]["no_ads"]) and back.data["shop"]["skin"] == "candy", "商店資料存檔往返一致")
	var old := SaveStore.new()
	old.data.erase("shop")
	var old_back := SaveStore.new()
	check(old_back.from_json(old.to_json()) and old_back.data["shop"]["skin"] == "wood" and P.owns(old_back, "wood"), "舊存檔沒有商店欄位會補上預設")
	for list in [P.IAP, P.THEMES, P.SKINS]:
		for it in list:
			check(int(it.get("price_twd", 0)) >= 0 and String(it["name"]) != "", "商品資料完整：%s" % it["id"])
	for it in P.THEMES + P.SKINS:
		if it["id"] != "wood" and not bool(it.get("code", false)):
			check(int(it["price_gold"]) >= 1500, "主題／造型是大額金幣商品：%s" % it["id"])


func _test_scale() -> void:
	var NS = preload("res://scripts/core/note_scale.gd")
	var seq := []
	for k in 56:
		seq.append(NS.note(k))
	check(is_equal_approx(seq[0], 1.0) and is_equal_approx(seq[7], 2.0) and is_equal_approx(seq[21], 8.0), "Do、第二個八度的 Do、第四個八度的 Do")
	check(is_equal_approx(seq[27], 1.875 * 8.0) and NS.octave(27) == 3, "第 28 個是第四個八度的 Si（最高）")
	var up := true
	for k in 27:
		up = up and seq[k + 1] > seq[k]
	check(up, "前 28 個一路往上")
	var down := true
	for k in range(27, 53):
		down = down and seq[k + 1] < seq[k]
	check(down, "從最高的 Si 一路往下")
	check(is_equal_approx(seq[54], 1.0) and seq[55] > seq[54], "回到最低的 Do 後重新往上")
	var inside := true
	for k in 56:
		inside = inside and NS.ratio(k) >= 1.0 and NS.ratio(k) < 2.0 and NS.octave(k) >= 0 and NS.octave(k) < NS.OCTAVES
	check(inside, "播放時八度內的變調倍率都在 1～2 之間")


func _test_layout() -> void:
	var ls := SaveStore.new()
	check(ls.data["layout"] is Dictionary and ls.data["layout"].is_empty(), "新存檔有空的家具擺放")
	# 收起來（2026-12-22）：營地自動擺出來的收藏有上限，買的一定擺，玩家決定過的照玩家的
	var CIs = load("res://scripts/core/cabin_items.gd")
	check(ls.data["stow"] is Dictionary and ls.data["stow"].is_empty(), "新存檔沒有收起來的家具")
	var os = SaveStore.new()
	os.data["layout"] = {"in": {"musicbox": [0.1, 0.0], "bed": [0.1, 0.0]}}
	var od: Dictionary = os.data.duplicate(true)
	od.erase("stow")
	os.from_json(JSON.stringify(od))
	var once: Dictionary = os.data["layout"]["in"].duplicate(true)
	os.from_json(os.to_json())
	check(is_equal_approx(once["musicbox"][0], 0.03) and is_equal_approx(once["bed"][0], 0.1) and is_equal_approx(os.data["layout"]["in"]["musicbox"][0], 0.03), "舊存檔搬過的家具留在原地，只換算一次")
	var all_out: Array = CIs.in_area("out").map(func(i: Dictionary) -> String: return i["id"])
	var legends: Array = all_out.filter(func(i: String) -> bool: return CIs.is_legend(i))
	var sh1: Array = CIs.shown(all_out, {})
	check(sh1.filter(func(i: String) -> bool: return CIs.is_legend(i)) == legends.slice(-4), "營地只自動擺最近拿到的 4 件收藏")
	check(all_out.all(func(i: String) -> bool: return CIs.is_legend(i) or i in sh1), "買的家具一定擺出來")
	var first := String(legends[0])
	var sh2: Array = CIs.shown(all_out, {first: false, "tent": true})
	check(first in sh2 and not "tent" in sh2 and sh2.filter(func(i: String) -> bool: return CIs.is_legend(i)).size() == 4, "自己擺出來的一定在、收起來的不在")
	# 點家具有反應、每天小驚喜（2026-12-22）
	var RE = load("res://scripts/ui/furniture_react.gd")
	var SI = load("res://scripts/ui/solo_icons.gd")
	for i: Dictionary in CIs.ITEMS:
		var sp: Array = SI.spot(i["id"])
		check(RE.REACT.has(i["id"]) and sp.size() == 4 and float(sp[0]) > 0.0 and float(sp[0]) < 1.0 and float(sp[1]) > 0.0 and float(sp[1]) <= 1.0, "%s 點得到、有反應" % i["name"])
	var tv = load("res://scripts/ui/cabin_view.gd").new()
	tv.size = Vector2(664, 352)
	tv.owned = CIs.ITEMS.map(func(i: Dictionary) -> String: return i["id"])
	for a: String in ["in", "out", "attic", "tree", "boat"]:
		tv.area = a
		var wrong := []
		for i: Dictionary in CIs.ITEMS:
			if (tv.item_rect(i["id"]).size.x > 0.0) != (i["area"] == a) or (i["area"] == a and tv.item_at(tv.item_rect(i["id"]).get_center()) != i["id"]):
				wrong.append(i["id"])
		check(wrong.is_empty(), "%s 每件都點得到自己、點不到別的空間的家具 %s" % [a, wrong])
	tv.free()
	var DW = load("res://scripts/core/daily_wonder.gd")
	var ws = SaveStore.new()
	check(DW.ready(ws, "2026-12-22").is_empty() and DW.claim(ws, "2026-12-22", "bottle").is_empty(), "沒有家具就沒有驚喜")
	ws.data["cabin"].append_array(DW.IDS)
	var wg := int(ws.data["gold"])
	var w1: Dictionary = DW.claim(ws, "2026-12-22", "pass_wishing_well")
	check(int(w1["gold"]) >= 20 and int(w1["gold"]) <= 50 and int(ws.data["gold"]) == wg + int(w1["gold"]), "許願井給一點金幣")
	check(DW.claim(ws, "2026-12-22", "pass_wishing_well").is_empty(), "許願井一天一次")
	check(String(DW.claim(ws, "2026-12-22", "bottle")["note"]) == DW.NOTES[0] and int(ws.data["bag"]["bait_common"]) == 1, "瓶中信：第一張紙條和一個魚餌")
	var ws2 = SaveStore.new()
	ws2.from_json(ws.to_json())
	check(DW.ready(ws2, "2026-12-22") == ["telescope"] and DW.ready(ws2, "2026-12-23").size() == 3, "領過的會存檔，隔天又有")
	check(String(DW.claim(ws2, "2026-12-23", "bottle")["note"]) == DW.NOTES[1], "隔天漂來下一張紙條")
	# 收藏搬到閣樓、船屋（2026-12-22）
	var PA = load("res://scripts/ui/pixel_areas.gd")
	var PSp = load("res://scripts/ui/pixel_sprites.gd")
	var all_leg: Array = CIs.ITEMS.map(func(i: Dictionary) -> String: return i["id"]).filter(func(i: String) -> bool: return CIs.is_legend(i))
	check(all_leg.all(func(i: String) -> bool: return PA.GUEST_ART.has(i) and PSp.rows(PA.GUEST_ART[i]).size() > 0), "每件收藏搬到閣樓、船屋都有圖")
	var mv = SaveStore.new()
	mv.data["cabin"].append_array(all_leg)
	check(CIs.move_to(mv, "anchor", "boat") and not CIs.move_to(mv, "tent", "boat") and not CIs.move_to(mv, "anchor", "tree"), "收藏可以搬去船屋；一般家具不行")
	var in_boat: Array = CIs.shown(mv.data["cabin"], {}, mv.data["moved"], "boat")
	var in_out: Array = CIs.shown(mv.data["cabin"], {}, mv.data["moved"], "out")
	check(not "fest_scarecrow" in in_boat, "沒搬過來的收藏不算擺在船屋")
	check("anchor" in in_boat and not "anchor" in in_out, "搬走的收藏只在新的空間出現")
	var n_moved := 0
	for i: String in all_leg:
		n_moved += 1 if CIs.move_to(mv, i, "attic") else 0
	check(n_moved == CIs.ROOM_SPOTS["attic"].size(), "閣樓放滿就不能再搬（%d 件）" % n_moved)
	var used_spots: Array = mv.data["moved"].values().map(func(v: Array) -> String: return str(v))
	check(used_spots.all(func(v: String) -> bool: return used_spots.count(v) == 1), "每件收藏各佔一格")
	mv.data["layout"]["attic"] = {all_leg[0]: [0.1, 0.0]}
	CIs.move_home(mv, all_leg[0])
	check(not mv.data["moved"].has(all_leg[0]) and mv.data["layout"]["attic"].is_empty(), "搬回去後原本的空間又有、拖過的位移清掉")
	var mv2 = SaveStore.new()
	mv2.from_json(mv.to_json())
	check(mv2.data["moved"] == mv.data["moved"], "搬到哪裡會存檔")
	var CGs = load("res://scripts/core/camp_growth.gd")
	var gl: Array = CGs.shown(CGs.list(range(1, 101)), [33])
	check(gl.size() == CGs.PATH_SLOTS + CGs.SHOW_SMALL + CGs.SHOW_BIG + 1 and gl.any(func(i: Dictionary) -> bool: return i["level"] == 33), "長出來的東西有上限，今天熟的一定看得到（%d）" % gl.size())
	ls.data["layout"] = {"in": {"bed": [0.1, -0.2]}}
	var ls2 := SaveStore.new()
	check(ls2.from_json(ls.to_json()) and is_equal_approx(float(ls2.data["layout"]["in"]["bed"][1]), -0.2), "家具擺放會存檔")
	var old := ls.to_json().replace("\"layout\"", "\"layout_old\"")
	var ls3 := SaveStore.new()
	check(ls3.from_json(old) and ls3.data["layout"] is Dictionary, "舊存檔沒有擺放欄位也能讀")


func _test_goals() -> void:
	const G = preload("res://scripts/core/goals.gd")
	check(G.make("daily", LevelLib.load_level("a", 5)).is_empty(), "主線、每日沒有特別目標（清空盤面）")
	var ok := {"night": true, "tower": true, "festival": true}
	var early := {"night": 0, "tower": 0, "festival": 0}
	for i in [3, 8, 12, 18, 23, 27, 31, 36, 40]:
		var lv := LevelLib.load_level("a", i)
		for mode in ["night", "tower", "festival"]:
			var g := G.make(mode, lv)
			check(g == G.make(mode, lv), "同一關目標每次都一樣")
			if g.is_empty():
				continue
			var d := lv.duplicate()
			d["goal"] = g
			var b := ABoard.new()
			b.load_level(d)
			var steps := 0
			for t in lv["solution"]:
				if b.state != ABoard.State.PLAYING:
					break
				b.tap(int(t))
				steps += 1
			if b.state != ABoard.State.WON or not (b.goal_met() or b.remaining() == 0):
				ok[mode] = false
				printerr("    第 %d 關 %s 目標照解答走沒有過關" % [i, mode])
			if b.remaining() > 0:
				early[mode] += 1
	check(ok["night"], "營火之夜：照解答走一定點亮所有燈籠")
	check(ok["tower"], "森林探險：照解答走一定開出山路")
	check(ok["festival"], "季節祭典：照解答走一定收集夠顏色")
	check(early["night"] > 0 and early["tower"] > 0, "目標達成就過關，不用清空盤面")
	# 燈籠：滑出燈籠方塊就過關；撤銷會退回進度
	var lv2 := {"width": 3, "height": 1, "colors": 1, "buffer_rule": "group", "blocks": [[0, 0, 0, 3], [1, 0, 0, 3], [2, 0, 0, 3]],
		"goal": {"type": "lantern", "blocks": [0]}}
	var b2 := ABoard.new()
	b2.load_level(lv2)
	check(b2.goal_progress() == [0, 1] and b2.is_goal_block(0), "燈籠進度 0 / 1")
	b2.tap(0)
	check(b2.state == ABoard.State.WON and b2.remaining() == 2, "燈籠滑出去就過關（盤面還有方塊）")
	# 收集：消除一組目標顏色就過關
	var lv3 := {"width": 4, "height": 1, "colors": 2, "buffer_rule": "group", "blocks": [[0, 0, 1, 3], [1, 0, 1, 3], [2, 0, 1, 3], [3, 0, 0, 3]],
		"goal": {"type": "collect", "color": 1, "n": 1}}
	var b3 := ABoard.new()
	b3.load_level(lv3)
	b3.tap(0)
	b3.tap(1)
	check(b3.collected == 0 and b3.undo() and b3.goal_progress() == [0, 1], "收集進度能撤銷")
	b3.tap(1)
	b3.tap(2)
	check(b3.collected == 1 and b3.state == ABoard.State.WON, "消除一組目標顏色就過關")
	# 山路：那一行清空就過關
	var lv4 := {"width": 2, "height": 2, "colors": 1, "buffer_rule": "group", "blocks": [[0, 0, 0, 0], [0, 1, 0, 0], [1, 1, 0, 1]],
		"goal": {"type": "path", "x": 0}}
	var b4 := ABoard.new()
	b4.load_level(lv4)
	b4.tap(0)
	check(b4.state == ABoard.State.PLAYING and b4.goal_progress() == [1, 2], "山路還沒清完")
	b4.tap(1)
	check(b4.state == ABoard.State.WON and b4.remaining() == 1, "山路那一行清空就過關")


func _test_visitors() -> void:
	const V = preload("res://scripts/core/visitors.gd")
	const CK = preload("res://scripts/core/cooking.gd")
	const F = preload("res://scripts/core/fishing.gd")
	const MK = preload("res://scripts/core/market.gd")
	var s := SaveStore.new()
	s.data["cabin"] = []
	var d := "2026-11-23"
	var a := V.today(s, d)
	check(a == V.today(s, d), "同一天的訪客與委託都一樣")
	check(String(a["task"]) == "mat" and String(a["arg"]) == "resin" and int(a["need"]) == 2, "沒有小池塘、探險還沒走遠：只會要 2 個松脂")
	var diff := false
	for k in range(1, 10):
		var s1 := SaveStore.new()
		if V.today(s1, "2026-12-%02d" % k)["visitor"] != a["visitor"]:
			diff = true
	check(diff, "不同天會換訪客")
	# 有小池塘＋營火：會要魚、料理；探險還沒走遠時只要不需要遠方素材的料理
	var kinds := {}
	var only_near := true
	for k in 80:
		var sk := SaveStore.new()
		sk.data["cabin"] = ["pond", "campfire"]
		var t := V.today(sk, "2027-%02d-%02d" % [k / 28 + 1, k % 28 + 1])
		kinds[String(t["task"])] = true
		check(String(t["task"]) in V.TASKS and V.LETTERS.has(String(t["visitor"])), "委託與訪客都在名單裡")
		if String(t["task"]) == "dish" and not String(t["arg"]) in ["dish_skewer", "dish_smoked"]:
			only_near = false
	check(kinds.size() == V.TASKS.size() - 1 and not kinds.has("crop"), "沒種過菜：四種委託（指定的魚、幾條魚、素材、料理）都會出現")
	check(only_near, "探險還沒走遠：料理只會要烤魚串、松脂燻魚")
	# 白天買了小池塘，已經接下的委託不會變
	var s3 := SaveStore.new()
	s3.data["cabin"] = []
	var t0 := V.today(s3, d)
	s3.data["cabin"].append("pond")
	check(V.today(s3, d) == t0, "當天買了小池塘，委託不會換掉")
	# 交東西
	check(not V.deliver(s, d) and not V.can_deliver(s, d), "東西不夠交不出去")
	s.data["bag"]["resin"] = 3
	check(V.can_deliver(s, d) and V.deliver(s, d), "東西夠了：交給訪客")
	check(int(s.data["bag"]["resin"]) == 1 and bool(V.state(s, d)["done"]), "交出 2 個松脂、委託完成")
	check(not V.deliver(s, d), "完成後不會再交一次")
	var g0 := s.gold()
	var r := V.claim(s, d)
	check(not r.is_empty() and s.gold() == g0 + int(V.REWARD["mat"]) and int(r["letter"]["g"]) == int(V.REWARD["mat"]), "領謝禮：金幣")
	check(s.data["visitors"]["letters"].size() == 1 and int(s.data["visitors"]["unread"]) == 1, "收到一封信、未讀 +1")
	check(V.letter_text(r["letter"]) != "", "信有內容")
	check(V.claim(s, d).is_empty(), "同一天只能領一次")
	check(not bool(V.state(s, "2026-11-24")["done"]), "換日後是新的委託")
	var s2 := SaveStore.new()
	check(s2.from_json(s.to_json()) and s2.data["visitors"]["letters"].size() == 1, "信件會存檔")
	# 營火料理
	var c := SaveStore.new()
	c.data["cabin"] = []
	c.data["bag"]["carp"] = 1
	c.data["bag"]["crucian"] = 2
	check(not CK.cook(c, "dish_skewer"), "沒有營火不能煮")
	c.data["cabin"].append("campfire")
	check(CK.cook(c, "dish_skewer") and CK.count(c, "dish_skewer") == 1, "煮好一份烤魚串")
	check(CK.count(c, "crucian") == 0 and CK.count(c, "carp") == 1 and not c.data["bag"].has("crucian"), "先用便宜的魚")
	check(CK.missing(c, "dish_smoked") == "resin" and not CK.cook(c, "dish_smoked"), "少了松脂不能煮")
	check(CK.missing(c, "dish_pie") == "fish", "魚不夠會說少了魚")
	check(CK.give(c, "any_fish", 1) and CK.fish_count(c) == 0, "交出任何一條魚")
	check(MK.name_of("dish_pie") == "柴烤魚派" and MK.name_of("crucian") == "鯽魚", "背包顯示料理、魚的名字")
	# 釣到的食材魚放進背包；雜物不會
	var fs := SaveStore.new()
	var food := 0
	var junk_in := false
	for day in range(1, 15):
		for k in F.PER_DAY:
			var fr := F.cast(fs, "2026-10-%02d" % day, true)
			if bool(fr.get("food", false)):
				food += 1
			if String(fr.get("id", "")) in ["minnow", "boot", "can"] and fs.data["bag"].has(String(fr["id"])):
				junk_in = true
	check(food > 0 and CK.fish_count(fs) == food, "釣到的魚放進背包當食材")
	check(not junk_in, "小魚、舊長靴、空罐子不會放進背包")
	# 2026-11-25 新物品：探險多撿到的東西、更多料理
	const EX = preload("res://scripts/core/expedition.gd")
	const COL = preload("res://scripts/core/collection.gd")
	check("pinecone" in EX.find_pool(1) and not "amber" in EX.find_pool(1) and "amber" in EX.find_pool(12), "探險撿到的東西：越高層越稀有")
	for e in EX.FINDS:
		check(MK.ITEMS.has(String(e[0])), "撿到的東西都能在市集交易：%s" % e[0])
	var bt := SaveStore.new()
	bt.data["cabin"] = ["campfire"]
	bt.data["bag"]["wild_berry"] = 2
	bt.data["bag"]["pinecone"] = 1
	check(CK.cook(bt, "dish_berry_tart") and bt.data["bag"].size() == 1, "野莓松果塔不用魚")
	var dish_ids := []
	for g in COL.groups():
		if String(g["title"]) == "營火料理":
			dish_ids = g["ids"]
	check(dish_ids.size() == CK.RECIPES.size() and dish_ids.size() >= 8, "物品圖鑑有營火料理")
	check(MK.rarity("dish_feast") == 3 and MK.rarity("dish_skewer") == 0, "料理有稀有度")
	check(not MK.sell(bt, "2026-11-25", "dish_berry_tart"), "料理不能賣")


func _test_seasons_pass() -> void:
	const SE = preload("res://scripts/core/seasons.gd")
	const SP = preload("res://scripts/core/season_pass.gd")
	check(SE.season_of("2026-03-01") == "spring" and SE.season_of("2026-07-15") == "summer" and SE.season_of("2026-11-23") == "autumn" and SE.season_of("2027-01-05") == "winter", "依月份換季")
	check(SE.season_id("2026-12-10") == "2026-winter" and SE.season_id("2027-02-20") == "2026-winter", "冬天跨年算同一季")
	check(SE.season_end("2027-01-10") == "2027-02-28" and SE.season_end("2028-02-01") == "2028-02-29", "冬季結束日（含閏年）")
	check(SE.weather_of("2026-11-23") == SE.weather_of("2026-11-23"), "同一天天氣一樣")
	var snow := false
	var summer_snow := false
	for k in 28:
		if SE.weather_of("2027-01-%02d" % (k + 1)) == "snow":
			snow = true
		if SE.weather_of("2026-07-%02d" % (k + 1)) == "snow":
			summer_snow = true
	check(snow and not summer_snow, "冬天會下雪、夏天不會")
	var s := SaveStore.new()
	var d := "2026-11-23"
	SP.ensure(s, d)
	check(SP.level(s) == 0 and not SP.can_claim(s, d, "free", 0), "一開始 0 級，不能領")
	check(SP.XP_PER_TIER == 100 and SP.TIERS == 15 and SP.FREE.size() == 15 and SP.PAID.size() == 15, "通行證 15 級、每級 100 經驗（一個月一期），兩條線都有 15 個獎勵")
	SP.add_xp(s, d, SP.XP_PER_TIER * 2 + 10)
	check(SP.level(s) == 2, "兩級多一點經驗 = 2 級")
	check(SP.star_xp(0, 3) == 3 * SP.XP_STAR and SP.star_xp(3, 3) == 0 and SP.star_xp(1, 3) == 2 * SP.XP_STAR and SP.star_xp(3, 1) == 0, "通行證：重玩同樣星數不給經驗，只算新拿到的星星")
	var g0 := s.gold()
	check(not SP.claim(s, d, "free", 0).is_empty() and s.gold() == g0 + 100, "領免費線第 1 級")
	check(SP.claim(s, d, "free", 0).is_empty(), "同一級不能領兩次")
	check(not SP.can_claim(s, d, "paid", 0), "沒買通行證不能領付費線")
	check(P_grant(s, "pass") and SP.can_claim(s, d, "paid", 0), "買了通行證可以領付費線")
	SP.add_xp(s, d, 99999)
	check(SP.level(s) == SP.TIERS, "經驗有上限，最多 15 級")
	var r := SP.claim(s, d, "paid", SP.TIERS - 2)
	check(String(r.get("frame", "")) == "frame_autumn" and preload("res://scripts/core/products.gd").owns(s, "frame_autumn"), "秋季付費線第 14 級送楓葉框")
	var leg := SP.legend_of(d)
	check(leg in preload("res://scripts/core/cabin_items.gd").PASS_REWARDS and not s.owns(leg), "這一期第 15 級是通行證傳說家具")
	var g1 := s.gold()
	r = SP.claim(s, d, "paid", SP.TIERS - 1)
	check(String(r.get("furniture", "")) == leg and s.owns(leg) and s.gold() == g1, "付費線第 15 級送傳說家具，擺進小木屋")
	const CI1 = preload("res://scripts/core/cabin_items.gd")
	var seen := {}
	for k in CI1.PASS_REWARDS.size():
		seen[SP.legend_of("2026-%02d-15" % (k + 1))] = true
	check(seen.size() == CI1.PASS_REWARDS.size(), "每一期輪流送不同的傳說家具")
	var pass_ok := CI1.PASS_REWARDS.size() >= 5
	for id in CI1.PASS_REWARDS:
		pass_ok = pass_ok and CI1.is_legend(String(id)) and CI1.source(CI1.find(String(id))) == "pass" and load("res://scripts/core/cabin_perks.gd").PERKS.has(id) and load("res://scripts/ui/pixel_deco.gd").SPR.has(String(id).trim_prefix("pass_"))
	check(pass_ok, "通行證傳說家具：金色、有加成、有像素圖")
	var s3 := SaveStore.new()
	s3.data["cabin"].append(leg)
	SP.ensure(s3, d)
	P_grant(s3, "pass")
	SP.add_xp(s3, d, 99999)
	var g3 := s3.gold()
	SP.claim(s3, d, "paid", SP.TIERS - 1)
	check(s3.gold() == g3 + 1500, "已經有那件傳說家具：改給 1500 金幣")
	SP.ensure(s, "2026-11-30")
	check(SP.level(s) == SP.TIERS, "同一期（11 月）進度還在")
	SP.ensure(s, "2026-12-01")
	check(int(s.data["pass"]["xp"]) == 0 and not bool(s.data["pass"]["premium"]), "下個月換一期，通行證重來")
	check(SP.period_end("2026-11-25") == "2026-11-30" and SP.days_left("2026-11-25") == 6 and SP.days_left("2026-12-01") == 31 and SP.days_left("2026-02-01") == 28 and SP.period_end("2026-12-15") == "2026-12-31", "通行證一個月一期：到哪天、還剩幾天（含 2 月、跨年）")
	check(SP.period_id("2026-01-31") == SP.period_id("2026-01-01") and SP.period_id("2026-02-01") != SP.period_id("2026-01-31"), "期別依月份")
	var two_week := SaveStore.new()
	two_week.data["pass"] = {"season": "p23", "xp": 300, "premium": true, "free": [0], "paid": []}
	SP.ensure(two_week, "2026-11-28")
	check(int(two_week.data["pass"]["xp"]) == 300 and bool(two_week.data["pass"]["premium"]), "兩週一期的舊存檔改版後進度與付費線沿用")
	var old_s := SaveStore.new()
	old_s.data["pass"] = {"season": "2026-autumn", "xp": 350, "premium": true, "free": [0], "paid": []}
	SP.ensure(old_s, "2026-11-25")
	check(int(old_s.data["pass"]["xp"]) == 350 and bool(old_s.data["pass"]["premium"]) and old_s.data["pass"]["season"] == SP.period_id("2026-11-25"), "舊的每季存檔沿用到這一期")


func P_grant(s, id: String) -> bool:
	return preload("res://scripts/core/products.gd").grant(s, id)


func _test_fishing_night() -> void:
	const F = preload("res://scripts/core/fishing.gd")
	const N = preload("res://scripts/core/night.gd")
	var s := SaveStore.new()
	var d := "2026-11-23"
	check(F.left(s, d) == F.PER_DAY, "每天 %d 次" % F.PER_DAY)
	# 2026-11-23：越稀有綠色區域越窄；拋竿前決定的魚就是釣到的魚
	var by_w := F.CATCH.duplicate()
	by_w.sort_custom(func(x, y): return int(x["w"]) > int(y["w"]))
	check(float(F.CATCH[0]["zone"]) > float(F.CATCH[F.CATCH.size() - 1]["zone"]), "小魚的綠條比稀有家具寬")
	var narrow_ok := true
	for c in F.CATCH:
		if c["id"] in ["goldfish", "rare"]:
			narrow_ok = narrow_ok and float(c["zone"]) <= 0.1
	check(narrow_ok, "金魚、稀有家具的綠條很窄（≤ 0.1）")
	var sp := SaveStore.new()
	var same := true
	for k in F.PER_DAY:
		var want := String(F.pick("2026-12-01", k)["id"])
		var cp := F.cast_params("2026-12-01", k)
		same = same and is_equal_approx(float(cp["width"]), float(F.pick("2026-12-01", k)["zone"])) and float(cp["zone"]) + float(cp["width"]) <= 1.0
		var got := String(F.cast(sp, "2026-12-01", true)["id"])
		same = same and (got == want or (want == "rare" and got == "goldfish"))
	check(same, "拋竿前算好的魚與綠條寬度，跟實際釣到的一致")
	check(F.cast_params(d, 0) == F.cast_params(d, 0), "同一竿的參數一樣")
	var miss := F.cast(s, d, false)
	check(miss["id"] == "miss" and F.left(s, d) == F.PER_DAY - 1, "失敗也算一次")
	var total := 0
	while F.left(s, d) > 0:
		var r := F.cast(s, d, true)
		total += int(r["gold"])
	check(F.cast(s, d, true).is_empty(), "次數用完就不能釣")
	check(F.left(s, "2026-11-24") == F.PER_DAY, "換日恢復")
	# 稀有家具：釣很多天一定會釣到，而且不重複
	var s2 := SaveStore.new()
	for day in 200:
		var dd := "2027-%02d-%02d" % [day / 28 % 12 + 1, day % 28 + 1]
		while F.left(s2, dd) > 0:
			F.cast(s2, dd, true)
	var rare := 0
	for id in F.RARE:
		if s2.owns(id):
			rare += 1
	check(rare == F.RARE.size(), "釣很多次會把稀有家具都釣到（%d/%d）" % [rare, F.RARE.size()])
	var uniq := {}
	for id in s2.data["cabin"]:
		uniq[id] = true
	check(uniq.size() == s2.data["cabin"].size(), "稀有家具不會重複")
	# 2026-11-25：魚種增加＋季節限定魚
	check(String(F.seasonal_for("2026-04-10").get("id", "")) == "sakura_trout" and String(F.seasonal_for("2026-07-10").get("id", "")) == "ayu", "春天櫻鱒、夏天香魚")
	check(String(F.seasonal_for("2026-10-10").get("id", "")) == "bass" and String(F.seasonal_for("2027-01-10").get("id", "")) == "smelt", "秋天鱸魚、冬天公魚")
	check(F.seasonal_for("x").is_empty(), "不是日期就沒有季節魚")
	var cat_ids := {}
	var sprites_ok := true
	var PIt = load("res://scripts/ui/pixel_items.gd")
	# 2026-12-29：圖鑑和背包的影子只看得出外形，魚不能只換顏色
	var shapes := {}
	for f: Dictionary in load("res://scripts/core/fishing.gd").catalog():
		if PIt.SPRITES.has(String(f["id"])):
			shapes[String(f["id"])] = "".join(PackedStringArray(PIt.SPRITES[String(f["id"])]["rows"]))
	var twins := []
	var fish_ids := shapes.keys()
	for i in fish_ids.size():
		for j in range(i + 1, fish_ids.size()):
			var gap := 256  # 移動幾格對齊後再比，不然同一條魚畫高一點就混過去
			for dy in range(-2, 3):
				for dx in range(-1, 2):
					var n := 0
					for y in range(-2, 18):
						for x in range(-1, 17):
							var a_on: bool = x >= 0 and x < 16 and y >= 0 and y < 16 and shapes[fish_ids[i]][y * 16 + x] != "."
							var u := x + dx
							var v := y + dy
							var b_on: bool = u >= 0 and u < 16 and v >= 0 and v < 16 and shapes[fish_ids[j]][v * 16 + u] != "."
							n += int(a_on != b_on)
					gap = mini(gap, n)
			if gap < 15:
				twins.append("%s／%s" % [fish_ids[i], fish_ids[j]])
	check(shapes.size() >= 15 and twins.is_empty(), "每條魚的外形都不同（太像：%s）" % "、".join(twins))
	for c: Dictionary in F.catalog():
		cat_ids[String(c["id"])] = true
		sprites_ok = sprites_ok and PIt.SPRITES.has(String(c["id"]))
	check(cat_ids.size() >= 16 and not cat_ids.has("rare"), "圖鑑有 16 種以上的魚（不含稀有家具）")
	check(sprites_ok, "每種魚都有像素圖")
	check(String(F.find("koi").get("name", "")) == "錦鯉" and F.find("nope").is_empty(), "find 找得到魚、找不到回空")
	var season_seen := {}
	for day in 120:
		var dd2 := "2026-%02d-%02d" % [day / 28 % 12 + 1, day % 28 + 1]
		for k in F.PER_DAY:
			season_seen[String(F.pick(dd2, k)["id"])] = true
	check(season_seen.has("sakura_trout") or season_seen.has("smelt"), "季節魚真的釣得到")
	# 2026-12-22 地點與魚影
	var spot_seen := {"pond": {}, "boat": {}, "lake": {}}
	var shadow_ok := true
	var rare_shadow := 0
	var rare_pick := 0
	for day in 120:
		var dd3 := "2027-%02d-%02d" % [day / 28 + 1, day % 28 + 1]
		for k in F.PER_DAY:
			for sp3 in F.SPOTS:
				var trio := F.shadows(dd3, k, false, "", sp3)
				var ids := {}
				for c in trio:
					ids[String(c["id"])] = true
					spot_seen[sp3][String(c["id"])] = true
				shadow_ok = shadow_ok and ids.size() == F.SHADOWS and ids.has(String(F.pick(dd3, k, false, "", sp3)["id"]))
				rare_shadow += int(ids.has("rare"))
				rare_pick += int(F.pick(dd3, k, false, "", sp3)["id"] == "rare")
	check(shadow_ok, "三個魚影不重複，其中一個是原本會抽到的")
	check(rare_shadow == rare_pick, "有魚影之後，稀有家具出現的機率沒有變")
	check(spot_seen["boat"].has("pike") and spot_seen["boat"].has("icefish") and spot_seen["lake"].has("rainbow") and spot_seen["lake"].has("sunfish"), "船屋、湖邊有自己的魚")
	check(not spot_seen["pond"].has("pike") and not spot_seen["pond"].has("rainbow") and not spot_seen["lake"].has("pike") and not spot_seen["boat"].has("rainbow"), "只在那個地點出現")
	var pick_ok := true
	for slot in F.SHADOWS:
		var ss := SaveStore.new()
		var want3: Dictionary = F.shadows("2026-10-02", 0, false, "", "lake")[slot]
		var got3 := F.cast(ss, "2026-10-02", true, "", "lake", slot)
		pick_ok = pick_ok and (want3["id"] == got3["id"] or want3["id"] == "rare") and is_equal_approx(float(F.cast_params("2026-10-02", 0, false, "", "lake", slot)["width"]), float(want3["zone"]))
	check(pick_ok, "選哪個魚影就釣到哪條")
	check(N.is_night(18) and N.is_night(2) and not N.is_night(12) and not N.is_night(6), "晚上 6 點～早上 6 點開放")
	check(N.night_key("2026-11-24", 2) == "2026-11-23" and N.night_key("2026-11-23", 20) == "2026-11-23", "凌晨算前一晚")
	check(N.pick_level("2026-11-23", []) == 0 and N.pick_level("2026-11-23", [3, 1, 2]) == N.pick_level("2026-11-23", [1, 2, 3]), "從已過關卡挑，順序不影響")
	check(N.pick_level("x", [7]) == 7, "只過一關就挑那一關")
	var g0 := s.gold()
	check(N.finish(s, "2026-11-23") and s.gold() == g0 + N.COINS, "第一次完成有金幣")
	check(not N.finish(s, "2026-11-23") and s.gold() == g0 + N.COINS, "同一晚第二次沒有")


func _test_redeem_cabin_code() -> void:
	const R = preload("res://scripts/core/redeem.gd")
	const CC = preload("res://scripts/core/cabin_code.gd")
	const P = preload("res://scripts/core/products.gd")
	var s := SaveStore.new()
	check(not R.redeem(s, "NOPE", "2026-11-23")["ok"], "錯的碼不能兌換")
	var g0 := s.gold()
	check(R.redeem(s, " slidebit-2026 ", "2026-11-23")["ok"] and s.gold() == g0 + 500, "大小寫、空白、連字號不影響")
	check(R.redeem(s, "SLIDEBIT2026", "2026-11-23")["reason"] == "used", "同一個碼只能用一次")
	var s2 := SaveStore.new()
	check(R.redeem(s2, "SLIDEBIT2026", "2028-01-01")["reason"] == "expired", "過了截止日不能用")
	check(R.redeem(s, "FORESTFRIENDS", "2026-11-23")["ok"] and P.owns(s, "frame_flower"), "兌換碼可以送相框")
	for k in R.CODES:
		check(String(k).length() == 64, "只存雜湊，不存原文")
	s.data["cabin"] = ["rug", "lamp", "tent"]
	P.give(s, "pet_fox")
	P.give(s, "exp_attic")
	var code := CC.encode(s, "小屋")
	var d := CC.decode(code)
	check(d["cabin"] == ["rug", "lamp", "tent"] and d["pets"] == ["pet_fox"] and d["exps"] == ["exp_attic"], "分享代碼往返一致")
	check(CC.decode(code.substr(0, code.length() - 1) + ("A" if not code.ends_with("A") else "B")).is_empty(), "檢查碼不對就不收絕")
	check(CC.decode("hello").is_empty(), "亂打的代碼不收絕")
	var fake := {"n": "x", "f": ["rug", "rocket_ship"], "t": "candy", "p": ["pet_dragon", "pet_owl"], "e": [], "s": [], "fr": "frame_gold"}
	var body := Marshalls.utf8_to_base64(JSON.stringify(fake))
	var fd := CC.decode(CC.PREFIX + body + "-" + body.sha256_text().substr(0, 4).to_upper())
	check(fd["cabin"] == ["rug"] and fd["pets"] == ["pet_owl"] and fd["theme"] == "", "代碼裡不存在的東西會被濾掉")


func _test_new_goods() -> void:
	const P = preload("res://scripts/core/products.gd")
	const CI = preload("res://scripts/core/cabin_items.gd")
	var s := SaveStore.new()
	check(P.owns(s, "frame_wood") and P.owns(s, "tray_wood") and not P.owns(s, "pet_fox"), "預設有原木框、原木盤")
	check(P.find("starter")["price_twd"] > P.find("no_ads")["price_twd"], "新手禮包比移除廣告貴")
	var launch_ok := P.LAUNCH_IAP.size() == 9
	for id in P.LAUNCH_IAP:
		launch_ok = launch_ok and P.find(String(id)).has("price_twd")
	check(launch_ok and not P.money_on_sale("halloween") and not P.money_on_sale("candy") and P.find("coins_s").is_empty(), "第一版只賣 9 個真錢商品，主題／造型只能用金幣")
	check(float(P.find("coins_l")["grant"]["gold"]) / P.find("coins_l")["price_twd"] > float(P.find("coins_m")["grant"]["gold"]) / P.find("coins_m")["price_twd"], "一箱金幣比一大袋划算")
	s.add_gold(100000)
	for id in ["pet_fox", "exp_boat", "frame_gold", "tray_marble", "snd_bell"]:
		var g0 := s.gold()
		check(P.buy_with_gold(s, id) and P.owns(s, id) and s.gold() == g0 - int(P.find(id)["price_gold"]), "用金幣買 %s" % id)
		check(not P.buy_with_gold(s, id), "%s 不能重複買" % id)
	check(not P.buy_with_gold(s, "frame_winter") and not P.owns(s, "frame_winter"), "通行證限定相框不能用金幣買")
	check(P.equip(s, "tray_marble") and s.data["shop"]["tray"] == "tray_marble", "換上工具盤")
	check(P.equip(s, "frame_gold") and s.data["shop"]["frame"] == "frame_gold", "換上相框")
	check(P.equip(s, "snd_bell") and s.data["settings"]["slide_sound"] == "bell", "換上方塊音色")
	check(not P.buy_with_gold(s, "set_xmas"), "沒有主題不能買家具套組")
	P.give(s, "xmas")
	check(P.buy_with_gold(s, "set_xmas") and P.owns(s, "set_xmas"), "有主題才能買家具套組")
	for e in P.EXPANSIONS:
		check(CI.in_area(String(e["area"])).size() >= 3, "擴建「%s」至少有 3 件家具" % e["name"])
		check(int(e["price_gold"]) >= 6000, "擴建是大額金幣商品")
	for pt in P.PETS:
		if not bool(pt.get("code", false)) and not pt.has("iap"):
			check(int(pt["price_gold"]) >= 5000, "寵物是大額金幣商品")
	check(not s.buy("bottle", 0), "只能釣到的家具不能用金幣買")
	var back := SaveStore.new()
	check(back.from_json(s.to_json()) and P.owns(back, "pet_fox") and back.data["shop"]["tray"] == "tray_marble", "新商品存檔往返")
	var old := SaveStore.new()
	old.data.erase("visitors")
	old.data["shop"].erase("frames")
	old.data["settings"].erase("seasons")
	var ob := SaveStore.new()
	check(ob.from_json(old.to_json()) and ob.data["visitors"].has("letters") and P.owns(ob, "frame_wood") and ob.data["settings"].has("seasons"), "舊存檔補上新欄位")


func _test_coin_rules() -> void:
	const SC = preload("res://scripts/core/scoring.gd")
	check(SC.level_coins(3) == 100 and SC.level_coins(2) == 50 and SC.level_coins(1) == 10, "過關金幣：三星 100、兩星 50、一星 10")
	check(SC.clear_coins(true, 0, 2) == 50 and SC.clear_coins(true, 0, 3) == 100, "第一次過關拿全額")
	check(SC.clear_coins(false, 2, 3) == 50 and SC.clear_coins(false, 1, 3) == 90 and SC.clear_coins(false, 1, 2) == 40, "之後星數變多，補差額")
	check(SC.clear_coins(false, 3, 3) == 0 and SC.clear_coins(false, 3, 2) == 0 and SC.clear_coins(false, 2, 2) == 0, "星數沒變多就不再給")
	check(SC.daily_coins(3950) == 300 and SC.daily_coins(3900) == 300, "每日挑戰 3900 分以上 300")
	check(SC.daily_coins(3899) == 200 and SC.daily_coins(3800) == 200, "每日挑戰 3800 分以上 200")
	check(SC.daily_coins(3799) == 100 and SC.daily_coins(3500) == 100, "每日挑戰 3500 分以上 100")
	check(SC.daily_coins(3499) == 30, "每日挑戰 3500 分以下保底 30")


func _test_difficulty() -> void:
	var s := SaveStore.new()
	var n := LevelLib.count("a")
	check(not s.mode_unlocked("h", n) and not s.mode_unlocked("x", n) and s.mode_unlocked("a", n), "一開始只有簡單")
	for i in range(1, n):
		s.mark_cleared("a", i, 3)
	check(not s.mode_unlocked("h", n), "差一關還不能玩困難")
	s.mark_cleared("a", n, 1)
	check(n == 100 and s.mode_unlocked("h", n) and not s.mode_unlocked("x", n), "簡單 100 關全過 → 困難解鎖")
	for i in range(1, n + 1):
		s.mark_cleared("h", i, 1)
	check(s.mode_unlocked("x", n), "困難全過 → 挑戰解鎖")
	s.record_score("h", 1, 3500)
	var back := SaveStore.new()
	check(back.from_json(s.to_json()) and back.is_cleared("h", 3) and back.best_score("h", 1) == 3500, "困難的進度會存檔")
	for mode in ["h"]:  # 挑戰難度（x）先不做
		var m := LevelLib.count(mode)
		check(m == n, "%s 難度有 %d 關（實際 %d）" % [mode, n, m])
		var ok := true
		var harder := 0
		var side := 0
		for i in range(1, m + 1):
			var lv := LevelLib.load_level(mode, i)
			var easy := LevelLib.load_level("a", i)
			ok = ok and _replay_a(lv, lv.get("solution", [])) and String(lv["picture"]["id"]) == String(easy["picture"]["id"])
			# 2026-11-27 困難改用聰明玩家重挑：用同一把尺（聰明玩家過關率）比較，困難不能比簡單容易
			if String(lv.get("buffer_rule", "")) == "side":
				side += 1
			if float(lv["metrics"].get("smart_win_rate", 1.0)) <= float(easy["metrics"].get("smart_win_rate", 1.0)):
				harder += 1
		check(ok, "%s 難度每關的解都能重播過關、圖和簡單一樣" % mode)
		# 2026-11-27 開發者：困難一律「從哪邊滑出就從哪邊進」
		check(side == m, "%s 難度每關都是左進左出規則（%d / %d）" % [mode, side, m])
		check(harder >= m * 0.8, "%s 難度大多比簡單難（%d / %d 關聰明玩家過關率不高於簡單）" % [mode, harder, m])


func _test_people_facts() -> void:
	const V = preload("res://scripts/core/visitors.gd")
	const CC = preload("res://scripts/core/cabin_code.gd")
	const CR = preload("res://scripts/ui/critters.gd")
	var s := SaveStore.new()
	var t := V.today(s, "2026-11-23")
	check(int(t["fact"]) >= 0 and int(t["fact"]) < V.FACTS.size() and V.fact_text(int(t["fact"])) != "", "訪客帶來一則小知識")
	var seen := {}
	for k in 60:
		seen[int(V.today(s, "2027-%02d-%02d" % [k / 28 + 1, k % 28 + 1])["fact"])] = true
	check(seen.size() >= 15, "小知識每天會換（60 天出現 %d 則）" % seen.size())
	check(CR.look_from("abc") == CR.look_from("abc") and CR.look_from("abc") != CR.look_from("xyz"), "朋友外觀固定、不同朋友不一樣")
	s.data["avatar"] = {"hat": "#3b7ddd"}
	var d := CC.decode(CC.encode(s, "小屋"))
	check(String(d["look"].get("hat", "")) == "#3b7ddd", "小屋代碼帶著人物外觀")
	for k in 70:
		s.add_friend("朋友", CR.look_from(str(k)), "2026-11-23")
	check(s.data["friends"].size() == s.FRIENDS_MAX, "朋友最多記 %d 位" % s.FRIENDS_MAX)
	s.add_friend("朋友", CR.look_from("7"), "2026-11-24")
	check(s.data["friends"].size() == s.FRIENDS_MAX and String(s.data["friends"][-1]["date"]) == "2026-11-24", "同一位朋友再拜訪只更新")



func _test_codes_1125() -> void:
	const R = preload("res://scripts/core/redeem.gd")
	const P = preload("res://scripts/core/products.gd")
	const CI = preload("res://scripts/core/cabin_items.gd")
	const PP = preload("res://scripts/ui/pixel_person.gd")
	const COL = preload("res://scripts/core/collection.gd")
	var s := SaveStore.new()
	var d := "2026-11-25"
	check(COL.secret(s, "furniture", "code_motorbike") and CI.source(CI.find("code_stone_grandpa")) == "code", "兌換碼家具拿到之前是秘密")
	var g0 := s.gold()
	for code in ["zanzan", "ChenShan", "LEGEND", "Hana", "Eren", "Ohaiyo", "4"]:
		check(R.redeem(s, code, d)["ok"], "兌換碼 %s 可以用" % code)
	check(s.owns("code_motorbike") and s.owns("code_stone_grandpa"), "ZanZan、Ohaiyo 送屋外家具")
	check(P.owns(s, "cos_lightstick") and P.owns(s, "cos_redscarf") and P.owns(s, "pet_lop") and not P.owns(s, "pet_rabbit"), "ChenShan、Eren 送配件，Hana 送長耳兔")
	check(s.gold() == g0 + 1004, "Legend 1000 金幣、4 是 4 金幣")
	check(not COL.secret(s, "furniture", "code_motorbike"), "兌換後圖鑑顯示名稱")
	check(R.redeem(s, "ZanZan", d)["reason"] == "used", "同一個碼只能用一次")
	var g1 := s.gold()
	check(R.redeem(s, "abnernn", d)["ok"] and s.gold() == g1 + 369, "Abnernn 送 369 金幣（不分大小寫）")
	check(P.equip(s, "cos_lightstick") and P.wear(s)["hand"] == "cos_lightstick", "應援棒換上配件欄")
	check(P.equip(s, "cos_redscarf") and P.wear(s)["hand"] == "cos_redscarf" and P.apply_wear(s, {})["hand"] == "redscarf", "配件欄同時只戴一樣")
	check(P.equip(s, "cos_none:hand") and P.wear(s)["hand"] == "", "配件可以脫掉")
	check(not P.can_buy(s, "cos_lightstick") and not P.buy_with_gold(SaveStore.new(), "cos_redscarf"), "配件不能用金幣買")
	# 人物動作：每一種組合都畫得出來，舉手、抬腳的圖和站著不一樣
	var stand: Array = PP._runs(false, "", "", "", 0)
	check(PP._runs(false, "", "", "", 1) != stand and PP._runs(false, "", "", "", 2) != stand, "走路左右腳輪流抬起")
	check(PP._runs(false, "", "", "", 0, true) != stand, "走路時臉朝前進方向")
	for outfit in ["", "knight", "dress", "robe"]:
		for girl in [false, true]:
			for arms in [1, 2, 3]:
				check(not PP._runs(girl, outfit, "", "", 0, false, arms, "lightstick").is_empty(), "跳舞舉手（%s %s %d）" % [outfit, girl, arms])


func _test_code_pets() -> void:
	const R = preload("res://scripts/core/redeem.gd")
	const P = preload("res://scripts/core/products.gd")
	const F = preload("res://scripts/core/fishing.gd")
	var s := SaveStore.new()
	var d := "2026-11-23"
	var want := {"Medjed": ["desert", "pet_medjed"], "Andy": ["cos_beard"], "Tora": ["pet_tiger"], "Sake": ["unl_salmon"], "Bliznetsy": ["pet_bluesheep"],
		"Nico": ["pet_orangecat"], "Moon": ["pet_calico"], "NaiNai": ["pet_gorilla"], "Shiba": ["pet_shiba"]}
	for code in want:
		check(R.redeem(s, code, d)["ok"], "兌換碼 %s 可以用" % code)
		for id in want[code]:
			check(P.owns(s, id), "兌換碼 %s 送 %s" % [code, id])
	check(F.has_salmon(s), "兌換 Sake 後池塘有鮭魚")
	check(not P.can_buy(s, "pet_tiger") and not P.buy_with_gold(SaveStore.new(), "pet_shiba"), "兌換碼限定的不能用金幣買")
	check(P.equip(s, "cos_beard") and P.wear(s)["face"] == "cos_beard" and P.equip(s, "cos_none") and P.wear(s)["face"] == "", "時裝可以穿脫")
	# 時裝三欄（2026-11-23）
	var buyer := SaveStore.new()
	buyer.data["gold"] = 99999
	check(P.buy_with_gold(buyer, "cos_hoodie") and P.buy_with_gold(buyer, "cos_crown") and P.buy_with_gold(buyer, "cos_glasses"), "時裝可以用金幣買")
	check(not P.equip(buyer, "cos_dress") and not P.buy_with_gold(buyer, "cos_beard"), "沒買的時裝不能穿、兌換碼限定的不能買")
	for id in ["cos_hoodie", "cos_crown", "cos_glasses"]:
		P.equip(buyer, id)
	check(P.wear(buyer) == {"outfit": "cos_hoodie", "head": "cos_crown", "face": "cos_glasses", "hand": ""} and P.wearing(buyer, "cos_crown"), "服裝、頭飾、臉飾可以同時穿")
	var lk := P.apply_wear(buyer, {})
	check(lk == {"outfit": "hoodie", "head": "crown", "acc": "glasses"}, "穿著的時裝套到外觀")
	P.equip(buyer, "cos_none:head")
	check(P.wear(buyer)["head"] == "" and P.wear(buyer)["outfit"] == "cos_hoodie", "只脫掉頭飾")
	var rt := SaveStore.new()
	check(rt.from_json(buyer.to_json()) and P.wear(rt)["outfit"] == "cos_hoodie" and P.owns(rt, "cos_crown"), "時裝存檔往返一致")
	var olds := SaveStore.new()
	olds.data["shop"]["costumes"] = ["cos_beard"]
	olds.data["shop"]["costume"] = "cos_beard"
	olds.data["shop"].erase("wear")
	var olds2 := SaveStore.new()
	check(olds2.from_json(olds.to_json()) and P.wear(olds2)["face"] == "cos_beard" and String(olds2.data["shop"]["costume"]) == "", "舊存檔的小白鬍子搬到臉飾")
	var clean := {}
	P.sanitize_wear({"outfit": "knight", "head": "<script>", "acc": "mask", "x": "y"}, clean)
	check(clean == {"outfit": "knight", "acc": "mask"}, "分享碼只收認得的時裝")
	var ids := {}
	for cp in P.COSTUMES:
		ids[cp["id"]] = true
		check(cp["slot"] in P.WEAR_SLOTS and String(cp["style"]) != "" and P.kind_of(cp["id"]) == "costume", "時裝 %s 資料完整" % cp["id"])
	check(ids.size() == P.COSTUMES.size() and ids.size() >= 20, "時裝很多款而且 id 不重複")
	# 寵物開關（2026-11-23）
	var ps := SaveStore.new()
	ps.data["shop"]["pets"] = ["pet_fox", "pet_owl"]
	P.toggle_pet(ps, "pet_owl")
	check(P.active_pets(P.shop(ps)) == ["pet_fox"] and not P.pet_on(ps, "pet_owl") and P.pet_on(ps, "pet_fox"), "寵物可以收起來")
	P.toggle_pet(ps, "pet_owl")
	P.toggle_pet(ps, "pet_tiger")
	check(P.active_pets(P.shop(ps)) == ["pet_fox", "pet_owl"] and not "pet_tiger" in P.shop(ps)["pets_off"], "寵物再放出來；沒有的寵物不能切換")
	check(P.active_pets({"pets": ["pet_fox"]}) == ["pet_fox"], "舊存檔沒有 pets_off 也能用")
	# 女生版人物：分享碼帶著走
	const CC = preload("res://scripts/core/cabin_code.gd")
	var gs := SaveStore.new()
	gs.data["avatar"]["body"] = "girl"
	gs.data["shop"]["pets"] = ["pet_fox", "pet_owl"]
	P.toggle_pet(gs, "pet_owl")
	var gd := CC.decode(CC.encode(gs, "小花"))
	check(gd["look"].get("body", "") == "girl" and gd["pets"] == ["pet_fox"], "分享碼帶著女生版外觀、只帶出門的寵物")
	const CI = preload("res://scripts/core/cabin_items.gd")
	check(CI.find("cat").is_empty() and CI.find("dog").is_empty(), "橘貓室友、柴犬鄰居從商店移除")
	var old := SaveStore.new()
	old.data["cabin"] = ["rug", "cat", "dog"]
	var back := SaveStore.new()
	check(back.from_json(old.to_json()) and back.data["cabin"] == ["rug"] and P.owns(back, "pet_orangecat") and P.owns(back, "pet_shiba"), "舊存檔的橘貓、柴犬換成寵物")


func _test_guestbook_festival() -> void:
	const G = preload("res://scripts/core/guestbook.gd")
	const FE = preload("res://scripts/core/festivals.gd")
	var s := SaveStore.new()
	var code := G.encode("小明", 2, 3, {"hat": "#3b7ddd", "acc": "beard"}, "2026-11-23")
	var e := G.decode(code)
	check(e["name"] == "小明" and e["sticker"] == 2 and e["message"] == 3 and e["look"]["hat"] == "#3b7ddd", "留言碼往返一致")
	check(G.decode(code + "x").is_empty() and G.decode("NOTE1-abc-0000").is_empty(), "壞掉的留言碼不收絕")
	check(G.add(s, e) and not G.add(s, e) and s.data["guestbook"].size() == 1, "同一則留言不重複")
	check(FE.current("2026-11-23").is_empty(), "平常沒有祭典")
	var nx := FE.next_after("2026-11-30")
	check(nx["id"] == "snow" and nx["start_date"] == "2026-12-20" and int(nx["days"]) == 20, "祭典空頁：11/30 的下一個是 20 天後的雪燈祭")
	check(FE.next_after("2026-12-27")["start_date"] == "2027-01-20", "雪燈祭之後跨年到溫泉祭")
	check(FE.current("2027-01-20")["id"] == "onsen" and FE.current("2027-02-26")["id"] == "lantern" and FE.current("2027-02-27").is_empty(), "溫泉祭、花燈祭的日期")
	check(FE.FESTIVALS.size() == 12, "一年 12 個祭典")
	for i in range(1, FE.FESTIVALS.size()):
		check(String(FE.FESTIVALS[i - 1]["end"]) < String(FE.FESTIVALS[i]["start"]), "祭典照日期排、不重疊")
	for fe: Dictionary in FE.FESTIVALS:  # 每個祭典：兩件家具、過完五關剛好換得完、有場景配色
		var sum := 0
		for fi: Dictionary in fe["items"]:
			sum += int(fi["cost"])
			check(load("res://scripts/core/cabin_items.gd").find(fi["id"]).get("fest", "") == fe["id"], "%s 的家具資料" % fe["name"])
		check(sum == FE.LEVELS * FE.TOKENS_PER and String(fe["start"]) <= String(fe["end"]) and load("res://scripts/ui/scene_pages.gd").FEST.has(fe["id"]), "%s 換得完、不跨年、有場景" % fe["name"])
	var f := FE.current("2027-04-01")
	check(f["id"] == "sakura" and f["key"] == "sakura-2027", "四月初是賞花祭")
	check(FE.current("2026-10-08")["id"] == "harvest" and FE.current("2026-12-26")["id"] == "snow" and FE.current("2026-07-20")["id"] == "summer", "豐收祭、雪燈祭、夏日祭的日期")
	var lv := FE.levels(f, APictures.PICTURES, 70)
	check(lv.size() == FE.LEVELS and lv == FE.levels(f, APictures.PICTURES, 70), "祭典有 5 張關卡、每次一樣")
	check(FE.clear(s, f, 0) == FE.TOKENS_PER and FE.clear(s, f, 0) == 0, "祭典關卡第一次給章")
	FE.clear(s, f, 1)
	check(FE.redeem_item(s, f, "fest_sakura_lantern") and s.owns("fest_sakura_lantern") and not FE.redeem_item(s, f, "fest_sakura_bonsai"), "用章換限定家具，不夠就不能換")


func _test_expedition_market() -> void:
	const EX = preload("res://scripts/core/expedition.gd")
	const MK = preload("res://scripts/core/market.gd")
	var s := SaveStore.new()
	var d := "2026-11-23"
	check(EX.week_of("2026-11-23") == "2026-11-23" and EX.week_of("2026-11-29") == "2026-11-23", "週代號是星期一")
	check(EX.can_start(s, d), "今天可以出發")
	var run := EX.start(s, d, EX.week_of(d))
	check(not EX.can_start(s, d) and EX.active(s), "出發後今天不能再出發")
	var ok := true
	for f in range(1, 16):
		var ch: Array = EX._choices(run, f)
		ok = ok and not ch.is_empty() and (f % 5 != 0 or ch[0]["type"] == "boss")
		ok = ok and (f % 5 == 0 or ch[0]["type"] == "level")
	check(ok, "每層都有岔路、第 5／10／15 層是頭目")
	var r := EX.win(s, 3)
	check(int(run["floor"]) == 1 and int(r["berries"]) == 4 and int(s.data["bag"].get("resin", 0)) == 1, "過關：上一層、果子、松脂進背包")
	EX.lose(s)
	check(int(run["lives"]) == 2, "失敗扣一條生命")
	run["relics"].append("thermos")
	check(bool(EX.lose(s).get("saved", false)) and int(run["lives"]) == 2 and not "thermos" in run["relics"], "保溫瓶擋一次")
	EX.lose(s)
	var g0 := s.gold()
	check(bool(EX.lose(s)["over"]) and bool(run["over"]) and s.gold() > g0, "生命歸零結束並結算金幣")
	check(EX.runs_left(s, d) == 1 and EX.can_start(s, d), "每天可以出發 2 次：第一趟結束後還能再出發")
	var run_b := EX.start(s, d, EX.week_of(d))
	check(String(run_b["seed"]) != String(run["seed"]), "第二趟的地圖和第一趟不同")
	EX._finish(s, run_b, false)
	check(EX.runs_left(s, d) == 0 and not EX.can_start(s, d), "第二趟結束後今天不能再出發")
	check(EX.can_start(s, "2026-11-24"), "隔天又能出發")
	# 物品圖鑑：賣掉之後仍算收集過；兌換碼限定的東西沒拿到時不顯示名稱
	const COL = preload("res://scripts/core/collection.gd")
	var sc := SaveStore.new()
	var p0: Array = COL.progress(sc)
	check(int(p0[1]) > 50 and int(p0[0]) >= 3, "物品圖鑑列出所有物品（%d 件，預設造型已收集 %d 件）" % [int(p0[1]), int(p0[0])])
	sc.data["bag"]["resin"] = 1
	sc.note_found()
	sc.data["bag"].erase("resin")
	check(COL.has(sc, "bag", "resin") and int(COL.progress(sc)[0]) == int(p0[0]) + 1, "背包物品用掉後仍算收集過")
	check(COL.secret(sc, "pet", "pet_medjed") and not COL.secret(sc, "pet", "pet_fox"), "兌換碼限定寵物沒拿到時藏名字")
	var ids := {}
	var dup := false
	for g in COL.groups():
		for id in g["ids"]:
			dup = dup or ids.has(id)
			ids[id] = true
			check(COL.name_of(String(g["kind"]), String(id)) != "", "物品 %s 有名稱" % id)
	check(not dup, "物品圖鑑沒有重複的物品")
	var no_src := []
	var no_tr := []
	var en: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/en.json"))
	for g in COL.groups():
		for id in g["ids"]:
			var src: Array = COL.source(s, String(g["kind"]), String(id))
			if src.size() != 4 or String(src[1]) == "":
				no_src.append(id)
			for w in [src[1], src[2]]:
				if String(w) != "" and not en.has(w):
					no_tr.append(w)
	check(no_src.is_empty(), "物品圖鑑每一件都寫得出從哪裡拿（缺：%s）" % str(no_src))
	check(no_tr.is_empty(), "物品圖鑑的來源都有翻譯（缺：%s）" % str(no_tr))
	# 插頁廣告：第 15 關以後每 3 關一次；買了移除廣告就不播
	const AR = preload("res://scripts/core/ad_rules.gd")
	var sa := SaveStore.new()
	var shows := 0
	for k in 6:
		if AR.note_clear(sa, "a", 3):
			shows += 1
	check(shows == 0, "第 10 關以前不播插頁廣告")
	var seq := []
	for k in 6:
		seq.append(AR.note_clear(sa, "a", 20))
	check(seq == [false, false, true, false, false, true], "第 10 關以後每 3 關播一次")
	check(not AR.note_clear(sa, "p", 30) and not AR.note_clear(sa, "x", 30), "推動模式、挑戰不播")
	sa.data["shop"]["no_ads"] = true
	var any := false
	for k in 9:
		any = any or AR.note_clear(sa, "h", 40)
	check(not any, "買了移除廣告就不播插頁廣告")
	# 2026-11-27 CrazyGames 版：激勵廣告看過後 2 分鐘內不再提供；確定沒有廣告就不提供；一般版（測試環境）沒有廣告、不限次數
	check(AR.can_offer_rewarded(5000, 0, false) and not AR.can_offer_rewarded(5000, 0, true), "沒看過可以提供、沒有廣告就不提供")
	check(not AR.can_offer_rewarded(100000, 1000, false) and AR.can_offer_rewarded(1000 + AR.REWARDED_GAP_MS, 1000, false), "看過後要隔 2 分鐘")
	# 2026-11-29：前 2 關教學不提供看廣告；這次離開要播插頁廣告時結算畫面不提供看廣告（同一關之間只能擇一）
	check(not AR.level_offer_ok(1, false) and not AR.level_offer_ok(2, false) and AR.level_offer_ok(3, false), "第 3 關起才提供看廣告")
	check(not AR.level_offer_ok(12, true) and AR.level_offer_ok(12, false), "要播插頁廣告時不提供看廣告")
	check(AR.ad_label("看廣告").begins_with("▶"), "看廣告按鈕有 ▶ 圖示")
	const RL = preload("res://scripts/core/release.gd")
	check(not RL.PORTAL and not RL.ADS and not RL.ATTEMPT_LIMIT and not RL.IN_LEVEL_ADS, "一般版沒有廣告、不限次數")
	check(RL.first_language(true, "zh") == "en", "CrazyGames 版第一次啟動是英文")
	check(RL.first_language(false, "zh") == "zh", "一般版照系統語言")
	const MKR = preload("res://scripts/core/market.gd")
	check(MKR.rarity("resin") == 0 and MKR.rarity("edelweiss") == 1 and MKR.rarity("star_sand") == 2 and MKR.rarity("fest_snowglobe") == 3 and MKR.rarity("bait_gold") == 3, "稀有度分級")
	var s2 := SaveStore.new()
	var run2 := EX.start(s2, d, EX.week_of(d))
	for f in 15:
		EX.win(s2, 3)
	check(bool(run2["won"]) and int(s2.data["bag"].get("star_sand", 0)) >= 2, "爬完 15 層登頂、拿到星砂")
	check(MK.listings(d) == MK.listings(d) and MK.listings(d).size() == MK.LISTINGS, "市集每天的掛賣固定")
	var s3 := SaveStore.new()
	s3.add_gold(100000)
	check(MK.buy(s3, d, 0) and not MK.buy(s3, d, 0), "買下掛賣、同一筆不能買兩次")
	s3.data["bag"]["resin"] = 1
	var g1 := s3.gold()
	check(MK.sell(s3, d, "resin") and s3.gold() == g1 + MK.sell_price("resin") and not s3.data["bag"].has("resin"), "賣給收購商（扣手續費）")
	for k in 10:
		MK.buy(s3, d, k % MK.LISTINGS)
	s3.data["bag"]["spruce"] = 1
	check(MK.sell(s3, d, "spruce"), "交易不限次數")
	# 魚餌：免費 5 次用完後還能用魚餌；稀有魚餌比較容易釣到好東西
	const F = preload("res://scripts/core/fishing.gd")
	var s4 := SaveStore.new()
	for k in F.PER_DAY:
		F.cast(s4, d, true)
	check(F.cast(s4, d, true).is_empty(), "免費次數用完")
	s4.data["bag"]["bait_gold"] = 1
	var got := F.cast(s4, d, true, "bait_gold")
	check(not got.is_empty() and F.bait_count(s4, "bait_gold") == 0, "用黃金魚餌多釣一竿、魚餌用掉")
	check(not got["id"] in ["minnow", "boot"], "黃金魚餌不會釣到小魚和舊長靴")
	check(not MK.sell(s4, d, "bait_common"), "魚餌不能賣")
	var rare_plain := 0
	var rare_gold := 0
	for k in 400:
		if F.pick("2027-01-01", 1000 + k)["id"] in F.RARE_IDS:
			rare_plain += 1
		if F.pick("2027-01-01", 1000 + k, false, "bait_gold")["id"] in F.RARE_IDS:
			rare_gold += 1
	check(rare_gold > rare_plain * 2, "黃金魚餌釣到稀有東西的機率高很多（%d vs %d / 400）" % [rare_gold, rare_plain])
	var s5 := SaveStore.new()
	var drops := 0
	for day in 20:
		s5.data["expedition"]["date"] = ""
		EX.start(s5, "2027-02-%02d" % (day + 1), "w")
		for f in 5:
			if String(EX.win(s5, 3).get("bait", "")) != "":
				drops += 1
	check(drops > 10 and drops < 90, "森林探險會掉魚餌（100 層掉了 %d 次）" % drops)


# ---------------- 唱片（音樂盒，2026-11-24） ----------------

func _test_records() -> void:
	const P = preload("res://scripts/core/products.gd")
	const REC = preload("res://scripts/core/records.gd")
	const COL = preload("res://scripts/core/collection.gd")
	const MK = preload("res://scripts/core/market.gd")
	const FE = preload("res://scripts/core/festivals.gd")
	const F = preload("res://scripts/core/fishing.gd")
	var s := SaveStore.new()
	# 目錄：15 張（2026-11-25 從 5 張加到 15 張）、各有曲子與稀有度，取得管道涵蓋預設／商店／釣魚／探險／祭典／山頂／貼紙
	var srcs := {}
	var tunes := {}
	var ok := REC.all().size() == 15
	for r in REC.all():
		var id := String(r["id"])
		srcs[String(r["src"])] = true
		tunes[String(r["tune"])] = true
		ok = ok and P.kind_of(id) == "record" and int(r["rarity"]) >= 0 and int(r["rarity"]) < MK.RARITY_NAMES.size()
		ok = ok and COL.rarity("record", id) == int(r["rarity"]) and COL.kind_of(id) == "record" and REC.source_of(id) != ""
	check(ok and REC.all().size() == 15 and tunes.size() == 15, "15 張唱片、15 首不同的曲子，稀有度沿用市集分級")
	check(srcs.size() == 7 and srcs.has("default") and srcs.has("shop") and srcs.has("fish") and srcs.has("expedition") and srcs.has("festival") and srcs.has("summit") and srcs.has("stickers"), "取得管道：預設、商店、釣魚、森林探險、祭典、山頂、集滿貼紙")
	var tunes_ok := true
	var sfx_src := FileAccess.get_file_as_string("res://scripts/autoload/Sfx.gd")  # 測試裡沒有 autoload，讀原始碼檢查
	for tn in tunes:
		tunes_ok = tunes_ok and sfx_src.contains('"%s": {"bpm"' % tn)
	check(tunes_ok, "每張唱片的合成小曲都寫在 Sfx.TUNES")
	check(REC.owned(s) == ["rec_lullaby"] and REC.current(s) == "", "新存檔送一張搖籃曲，預設播原本的音樂")
	var in_col := false
	for g in COL.groups():
		if String(g["kind"]) == "record":
			in_col = g["ids"].size() == REC.all().size()
	check(in_col and COL.has(s, "record", "rec_lullaby") and not COL.has(s, "record", "rec_festival"), "唱片列進物品圖鑑")
	check(P.restore(s) == 0, "預設唱片不算恢復購買的項目")
	# 商店：只有商店唱片能用金幣買；其他只能用各自的方式拿到
	check(not P.can_buy(s, "rec_raindrop") and not P.can_buy(s, "rec_summit") and not P.can_buy(s, "rec_festival") and not P.can_buy(s, "rec_lullaby"), "釣魚／探險／祭典／預設的唱片不能買")
	check(not P.buy_with_gold(s, "rec_campfire"), "金幣不夠不能買")
	s.add_gold(5000)
	check(P.buy_with_gold(s, "rec_campfire") and REC.has(s, "rec_campfire") and s.gold() == 5000 - int(P.find("rec_campfire")["price_gold"]), "商店用金幣買營火之歌")
	# 選擇：沒有的不能選；選了存在設定裡
	check(not REC.select(s, "rec_festival") and REC.current(s) == "", "沒有的唱片不能放")
	check(REC.select(s, "rec_campfire") and REC.current(s) == "rec_campfire" and String(s.data["settings"]["music_track"]) == "rec_campfire", "音樂盒放營火之歌")
	check(P.equip(s, "rec_lullaby") and REC.current(s) == "rec_lullaby", "商店的「放這張」也會換唱片")
	# 祭典：全部關卡都過了送傳說唱片，只送一次
	var f := FE.current("2027-04-01")
	for k in FE.LEVELS - 1:
		FE.clear(s, f, k)
	check(not REC.has(s, "rec_festival"), "祭典關卡還沒全部過不送")
	FE.clear(s, f, FE.LEVELS - 1)
	check(REC.has(s, "rec_festival") and REC.is_new(s, "rec_festival"), "祭典全部過關送「祭典之夜」，標成新唱片")
	REC.clear_new(s)
	check(not REC.is_new(s, "rec_festival") and not REC.give(s, "rec_festival"), "看過就不是新的；同一張不會重複送")
	# 森林探險：最高爬到第 10 層，存檔時送
	s.data["expedition"]["best"] = REC.EXP_FLOOR - 1
	check(REC.sync(s).is_empty() and not REC.has(s, "rec_summit"), "探險還沒到第 10 層不送")
	s.data["expedition"]["best"] = REC.EXP_FLOOR
	var path := "user://test_records.json"
	s.save_to(path)
	check(REC.has(s, "rec_summit") and REC.sync(s).is_empty(), "探險爬到第 10 層，存檔時送「山頂的風」（只送一次）")
	check(not REC.has(s, "rec_peak"), "還沒爬到山頂不送「雲上的山頂」")
	s.data["expedition"]["best"] = REC.SUMMIT_FLOOR
	check(REC.sync(s) == ["rec_peak"], "爬到第 15 層山頂送「雲上的山頂」")
	s.data["stickers"] = []
	var ach_list: Array = load("res://scripts/core/achievements.gd").LIST
	for k in ach_list.size() - 1:
		s.data["stickers"].append(String(ach_list[k]["id"]))
	check(REC.sync(s).is_empty() and not REC.has(s, "rec_aurora"), "貼紙差一張沒集滿不送「極光」")
	s.data["stickers"].append(String(ach_list[ach_list.size() - 1]["id"]))
	check(REC.sync(s) == ["rec_aurora"], "集滿全部貼紙送傳說唱片「極光」")
	s.save_to(path)  # 下面的存檔往返要比對最新的收藏
	# 釣魚：稀有獎勵裡抽得到「雨滴」，不會擺進家具
	var s2 := SaveStore.new()
	var fished := false
	for day in 200:
		var dd := "2027-%02d-%02d" % [floori(day / 28.0) % 12 + 1, day % 28 + 1]
		while F.left(s2, dd) > 0:
			var got := F.cast(s2, dd, true)
			fished = fished or String(got.get("record", "")) == "rec_raindrop"
	var fish_recs := REC.has(s2, "rec_raindrop") and REC.has(s2, "rec_firefly") and REC.has(s2, "rec_starry")
	check(fished and fish_recs and not "rec_raindrop" in s2.data["cabin"] and REC.fish_pool(s2).is_empty(), "釣魚釣得到「雨滴」「螢火蟲」「星空下」唱片，釣到後不再出現")
	# 存檔往返：唱片與選擇都保留
	var s3 := SaveStore.new()
	check(s3.load_from(path) and REC.owned(s3) == REC.owned(s) and REC.current(s3) == "rec_lullaby", "存檔讀回來：唱片收藏與音樂盒的選擇都在")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	# 舊存檔：沒有唱片欄位 → 補上預設唱片；舊音樂盒選的合成小曲換成唱片，選 mp3 的回到原本
	var old := SaveStore.defaults()
	old["shop"].erase("records")
	old["settings"]["music_track"] = "campfire"
	var s4 := SaveStore.new()
	check(s4.from_json(JSON.stringify(old)) and REC.has(s4, "rec_lullaby") and REC.has(s4, "rec_campfire") and REC.current(s4) == "rec_campfire", "舊存檔選的營火之歌換成唱片")
	old["settings"]["music_track"] = "game"
	check(s4.from_json(JSON.stringify(old)) and REC.current(s4) == "" and String(s4.data["settings"]["music_track"]) == "", "舊存檔選 mp3 曲目的回到原本的音樂")
	# 正式音樂檔（Flow Music）：有檔案播檔案，沒有就播合成小曲
	var files_ok := true
	for r in REC.all():
		var rid := String(r["id"])
		var paths: Array = REC.music_paths(rid)
		var mf := REC.music_file(rid)
		files_ok = files_ok and paths.size() == 2 and String(paths[0]) == "res://audio/music/%s.mp3.bin" % rid
		files_ok = files_ok and (mf == "" or (mf in paths and FileAccess.file_exists(mf)))
	check(files_ok and REC.music_file("rec_nothing") == "", "唱片音樂檔路徑：audio/music/<唱片id>.mp3.bin（沒放檔案就用合成小曲）")
	var loaded := true
	for r in REC.all():
		var mf2 := REC.music_file(String(r["id"]))
		if mf2.ends_with(".ogg.bin"):
			var og := AudioStreamOggVorbis.load_from_buffer(FileAccess.get_file_as_bytes(mf2))
			loaded = loaded and og != null and og.get_length() > 60.0
		elif mf2 != "":
			var mp := AudioStreamMP3.new()
			mp.data = FileAccess.get_file_as_bytes(mf2)
			loaded = loaded and mp.get_length() > 60.0
	check(loaded, "放進來的唱片音樂檔讀得進來、長度超過 1 分鐘")


# ---------------- 2026-11-24：新方塊、小盤面、森林探險改版、無限模式 ----------------

func _test_new_kinds() -> void:
	var K := ABoard.Kind
	# 綁定：A(0,1)←、B(1,1)↑ 綁在一起，X(1,0)↑ 擋住 B
	var b := _a(3, 3, 3, [[0, 1, 0, 3, K.TIED, 1], [1, 1, 0, 0, K.TIED, 1], [1, 0, 0, 0]])  # 同色：滑完暫存區剛好消光（2026-11-25 起要清空暫存區才過關）
	check(b.partner[0] == 1 and b.partner[1] == 0 and b.partner[2] == -1, "綁定：同一組的兩塊互為搭檔")
	var r := b.tap(0)
	check(r["type"] == "bump" and int(r["block"]) == 1 and int(r["blocker"]) == 2 and b.is_alive(0), "綁定：另一塊被擋住時兩塊都走不了")
	b.tap(2)
	r = b.tap(0)
	check(r["type"] == "exit" and r.has("pair") and not b.is_alive(0) and not b.is_alive(1) and b.state == ABoard.State.WON, "綁定：兩塊一起滑出")
	check(int(r["slot"]) >= 0 and int(r["pair"]["block"]) == 1, "綁定：點的那塊先進托盤、搭檔接著進")
	var b2 := _a(3, 1, 3, [[1, 0, 0, 3, K.TIED, 1], [2, 0, 1, 3, K.TIED, 1]])
	check(b2.can_exit(1) and b2.blocker_of(1) == -1, "綁定：搭檔擋在前面不算擋路")
	# 炸彈：引信 2，先滑出兩塊別的 → 爆炸
	var bb := _a(3, 1, 3, [[0, 0, 0, 0, K.BOMB, 2], [1, 0, 1, 0], [2, 0, 2, 0]])
	check(bb.fuse_left(0) == 2, "炸彈：一開始剩 2 步")
	bb.tap(1)
	check(bb.state == ABoard.State.PLAYING and bb.fuse_left(0) == 1, "炸彈：滑出一塊後剩 1 步")
	r = bb.tap(2)
	check(bb.state == ABoard.State.LOST and bb.lose_reason == "bomb" and int(r.get("bomb", -1)) == 0, "炸彈：引信到了還在盤面上 → 爆炸失敗")
	bb.undo()
	r = bb.tap(0)
	check(r["type"] == "exit" and bb.state == ABoard.State.PLAYING, "炸彈：在引信到之前滑出就安全")
	# 變色龍：每滑出一塊換下一個顏色
	var cb := _a(2, 1, 3, [[0, 0, 0, 0, K.CHAMELEON, 0], [1, 0, 1, 0]])
	check(cb.current_color(0) == 0, "變色龍：起始顏色")
	cb.tap(1)
	check(cb.current_color(0) == 1, "變色龍：滑出一塊後換成下一個顏色")
	r = cb.tap(0)
	check(int(r["color"]) == 1 and cb.buffer == [1, 1], "變色龍：以滑出當下的顏色進托盤")
	# 重力：同一列由下往上 2(←)、1(↑)、0(↑)
	var g := ABoard.new()
	g.load_level({"width": 2, "height": 3, "colors": 3, "gravity": true, "blocks": [[0, 0, 0, 0], [0, 1, 1, 0], [0, 2, 2, 3]]})
	check(not g.can_exit(1) and g.can_exit(0) and g.can_exit(2), "重力：上面有方塊時往上的走不了")
	r = g.tap(2)
	check(g.pos[1] == Vector2i(0, 2) and g.pos[0] == Vector2i(0, 1) and (r["falls"] as Array).size() == 2, "重力：滑出後上面的方塊往下掉")
	g.undo()
	check(g.pos[2] == Vector2i(0, 2) and g.pos[1] == Vector2i(0, 1) and g.pos[0] == Vector2i(0, 0), "重力：撤銷後位置還原")
	var gd := ABoard.new()
	gd.load_level({"width": 1, "height": 2, "colors": 3, "gravity": true, "blocks": [[0, 0, 0, 2], [0, 1, 1, 2]]})
	check(gd.can_exit(1) and not gd.can_exit(0), "重力：往下的只有最底下那塊走得了")
	# 解題器也懂這些規則
	var s := ASolver.new()
	s.setup({"width": 3, "height": 1, "colors": 3, "blocks": [[0, 0, 0, 0, K.BOMB, 1], [1, 0, 0, 0], [2, 0, 0, 0]]})
	var sol: Array = s.solve()["solution"]
	check(not sol.is_empty() and int(sol[0]) == 0, "解題器：炸彈要先處理")


func _test_quick_gen() -> void:
	const QG = preload("res://scripts/proto_a/a_quick_gen.gd")
	const AFeatures = preload("res://scripts/proto_a/a_features.gd")
	var specs := [
		{"w": 4, "h": 5, "colors": 3, "count": 9},
		{"w": 5, "h": 6, "colors": 3, "count": 15, "tangle": 1.5, "feats": {"ties": 2, "questions": 1}},
		{"w": 5, "h": 6, "colors": 4, "count": 15, "tangle": 1.5, "feats": {"bombs": 2, "rotators": 1}},
		{"w": 5, "h": 6, "colors": 3, "count": 15, "tangle": 1.5, "feats": {"chameleons": 3, "locks": 1, "rainbow": true}},
		{"w": 6, "h": 7, "colors": 4, "count": 21, "tangle": 1.5, "gravity": true, "feats": {"bombs": 1, "chameleons": 2}},
	]
	var ok := true
	var bad := []
	for sp in specs:
		for sd in 3:
			var d := QG.make(sp, 500 + sd)
			var again := QG.make(sp, 500 + sd)
			var b := ABoard.new()
			b.load_level(d)
			for i in d.get("solution", []):
				b.tap(int(i))
			var sv := ASolver.new()
			sv.setup(d)
			if d.is_empty() or JSON.stringify(d["blocks"]) != JSON.stringify(again["blocks"]) or b.state != ABoard.State.WON or not sv.replay_ok(d["solution"]):
				ok = false
				bad.append("%s#%d" % [JSON.stringify(sp), sd])
	check(ok, "小盤面：同種子同關卡、照解法玩一定過關（含綁定／炸彈／變色龍／重力）%s" % str(bad))
	# 像素圖關卡（line 規則）加裝新方塊也仍然有解
	var ok2 := true
	var bad2 := []
	for idx in [2, 7, 20]:
		var pic: Dictionary = APictures.PICTURES[idx]
		var d := PGen.generate(pic, {"tangle": 1.5, "max_buffer": 3, "rule": "line"}, 4400 + idx)
		d["solution"] = d["construct_solution"]
		d.erase("construct_solution")
		for feats in [{"ties": 2}, {"bombs": 2}, {"chameleons": 2}, {"ties": 1, "bombs": 1, "chameleons": 1, "rotators": 1}]:
			var rng := RandomNumberGenerator.new()
			rng.seed = idx
			var e := AFeatures.decorate(d, feats, rng)
			var b := ABoard.new()
			b.load_level(e)
			for i in e["solution"]:
				b.tap(int(i))
			var sv := ASolver.new()
			sv.setup(e)
			if b.state != ABoard.State.WON or not sv.replay_ok(e["solution"]):
				ok2 = false
				bad2.append("%s %s" % [pic["id"], JSON.stringify(feats)])
	check(ok2, "像素圖關卡加裝綁定、炸彈、變色龍後解法仍可過關 %s" % str(bad2))


func _test_tap_queue() -> void:
	var EB = load("res://scripts/proto_a/a_endless_board.gd")
	var eb = EB.new()
	eb.start_game("2026-12-14")
	var ok := true
	var seen := 0
	for turn in 60:
		var pick := -1
		for i in eb.pos.size():
			if eb.tap_ok(i):
				pick = i
				break
		if pick < 0 or eb.state != ABoard.State.PLAYING:
			break
		eb.tap(pick)
		if not eb.spawn_due():
			continue
		var before := {}
		for i in eb.pos.size():
			var n: int = eb.id_after_spawn(i)
			ok = ok and (n >= 0) == eb.is_alive(i)
			if n >= 0:
				before[n] = [eb.pos[i], eb.current_color(i), eb.current_dir(i)]
		eb.spawn_row()
		for n in before:
			seen += 1
			ok = ok and eb.pos[n] == before[n][0] and eb.current_color(n) == before[n][1]
	check(ok and seen > 20, "掉新排後，記下的方塊換成新編號還是同一塊（比對 %d 塊）" % seen)
	check(eb.id_after_spawn(-1) == -1 and eb.id_after_spawn(999) == -1, "沒有記下方塊時維持 -1")
	var v = load("res://scripts/ui/a_board_view.gd").new()
	var b := ABoard.new()
	b.load_level({"width": 3, "height": 4, "colors": 3, "blocks": [[0, 3, 0, 0], [1, 3, 1, 0]], "gravity": true})
	v.board = b
	v.cell = 100.0
	check(v.block_at_point(Vector2(50, 350), true) == 0 and v.block_at_point(Vector2(50, 150), true) == -1, "靜止時照格子找方塊")
	v.offsets = {0: Vector2(0, -200)}
	check(v.block_at_point(Vector2(50, 150), true) == 0 and v.block_at_point(Vector2(50, 350), true) == -1 and v.block_at_point(Vector2(150, 350), true) == 1, "掉落中照畫面上看到的位置找方塊")
	v.free()


func _test_expedition_dish() -> void:
	var EX = load("res://scripts/core/expedition.gd")  # 匿名函式抓不到區域常數，用變數
	var CK = load("res://scripts/core/cooking.gd")
	var d := "2026-12-15"
	var w: String = EX.week_of(d)
	var begin := func(dish: String, have: int) -> Array:
		var s := SaveStore.new()
		if have > 0:
			s.data["bag"][dish] = have
		return [s, EX.start(s, d, w, dish)]
	var known := true
	for id in EX.DISHES:
		known = known and not CK.find(id).is_empty()
	check(known, "探險料理都是煮得出來的料理")
	var base: Dictionary = begin.call("", 0)[1]
	check(int(base["lives"]) == EX.START_LIVES and int(base["berries"]) == 0 and base["mods"].is_empty() and EX.dish_no(base) == 0, "不帶料理：和以前一樣")
	var none: Dictionary = begin.call("dish_soup", 0)[1]
	check(int(none["lives"]) == EX.START_LIVES and not none.has("dish"), "手上沒有這道料理：沒有效果，照樣出發")
	var other: Array = begin.call("dish_pie", 1)
	check(CK.count(other[0], "dish_pie") == 1 and not other[1].has("dish"), "不是探險料理：不會被吃掉")
	var soup: Array = begin.call("dish_soup", 2)
	check(int(soup[1]["lives"]) == EX.START_LIVES + 1 and CK.count(soup[0], "dish_soup") == 1, "雪絨花魚湯：生命 +1，只吃掉一份")
	var tart: Dictionary = begin.call("dish_berry_tart", 1)[1]
	check(int(tart["berries"]) == 3 and tart["choices"] == base["choices"], "野莓松果塔：果子 +3，地圖和不帶料理時相同")
	var sk: Array = begin.call("dish_skewer", 1)
	check(int(sk[1]["mods"]["buffer"]) == 1, "烤魚串：第一場解謎托盤 +1")
	EX.leave(sk[0])
	check(int(sk[1]["mods"].get("buffer", 0)) == 1, "烤魚串：走非解謎的岔路不會用掉")
	EX.win(sk[0], 3)
	check(sk[1]["mods"].is_empty() and int(EX.DISHES["dish_skewer"]["eff"]["mod"]["buffer"]) == 1, "烤魚串：解完第一場就沒了，設定表沒被改到")
	var feast: Array = begin.call("dish_feast", 1)
	var run: Dictionary = feast[1]
	var offer: Array = run["offer"]
	var plain := offer.size() == 3
	for id in offer:
		plain = plain and not EX.is_curse(id)
	check(plain and run["relics"].is_empty(), "森林大餐：三個遺物可以挑，沒有詛咒遺物")
	check(not EX.take_start_relic(feast[0], "不存在") and run.has("offer"), "森林大餐：不能拿清單以外的")
	var pick := String(offer[1])
	check(EX.take_start_relic(feast[0], pick) and run["relics"] == [pick] and not run.has("offer") and int(run["floor"]) == 0, "森林大餐：挑一個，還在第一層")
	check(not EX.take_start_relic(feast[0], String(offer[0])), "森林大餐：只能挑一次")


## 2026-12-16 山路地圖：可以先看後面的路、記得走過哪裡
func _test_expedition_map() -> void:
	var EX = load("res://scripts/core/expedition.gd")
	var d := "2026-12-16"
	var s := SaveStore.new()
	var pre: Dictionary = EX.preview(s, d)
	var before := JSON.stringify(s.data)
	var seen := []
	for f in range(1, 16):
		seen.append(JSON.stringify(EX.layer(pre, f)))
	check(JSON.stringify(s.data) == before, "出發前預看不會改到存檔")
	var run: Dictionary = EX.start(s, d, EX.week_of(d))
	check(EX.seen_to(run) == 5, "一開始看得到第 5 層的頭目為止")
	var same := true
	var went := []
	for f in range(1, 15):
		same = same and JSON.stringify(run["choices"]) == seen[f - 1] and EX.boss_rules(run, 15) == EX.boss_rules(pre, 15)
		var k: int = (run["choices"] as Array).size() - 1
		went.append(k)
		EX.mark(run, run["choices"][k])
		EX.leave(s)
	check(same, "預看到的岔路和真的走到時一樣")
	var remember := true
	for f in range(1, 15):
		remember = remember and EX.picked(run, f) == went[f - 1]
	check(remember and not run.has("pick") and EX.seen_to(run) == 15 and EX.picked(run, 15) == -1, "記得每一層走的是哪條路")
	check(EX.preview(s, d)["seed"] != run["seed"], "同一天第二趟預看的是另一張地圖")
	# 失敗留在原地換一條路：記的是後來真的走過的
	var s2 := SaveStore.new()
	var r2: Dictionary = EX.start(s2, d, EX.week_of(d))
	EX.mark(r2, r2["choices"][0])
	EX.lose(s2)
	EX.mark(r2, r2["choices"][1])
	EX.leave(s2)
	check(EX.picked(r2, 1) == 1, "失敗後換一條路：記後來走的那條")
	# 舊存檔走到一半沒有紀錄
	var s3 := SaveStore.new()
	var r3: Dictionary = EX.start(s3, d, EX.week_of(d))
	r3["floor"] = 7
	r3["choices"] = EX._choices(r3, 8)
	check(EX.picked(r3, 7) == -1 and EX.seen_to(r3) == 10, "舊存檔走到一半：沒有路線紀錄也能畫地圖")
	EX.mark(r3, r3["choices"][0])
	EX.leave(s3)
	check(EX.picked(r3, 7) == -1 and EX.picked(r3, 8) == 0, "舊存檔接著走：從這一層開始記")
	var art: Dictionary = load("res://scripts/ui/relic_art.gd").ART
	var drawn := true
	for id in EX.RELICS:
		drawn = drawn and art.has(id) and (art[id]["rows"] as Array).size() == 12
	check(drawn, "每個遺物都有小圖")


func _test_expedition_v2() -> void:
	const EX = preload("res://scripts/core/expedition.gd")
	var s := SaveStore.new()
	var d := "2026-11-24"
	var run := EX.start(s, d, EX.week_of(d))
	var ok := true
	for f in range(1, 15):
		if f % 5 == 0:
			continue
		var ch: Array = EX._choices(run, f)
		var levels := 0
		var types := {}
		for node in ch:
			if node["type"] == "level":
				levels += 1
			ok = ok and not types.has(node["type"])
			types[node["type"]] = true
			ok = ok and (node["type"] != "event" or EX.EVENTS.has(node["event"])) and (node["type"] != "game" or EX.GAMES.has(node["game"]))
		ok = ok and levels == 1 and ch.size() >= 2
	check(ok, "每層只有一條步道、岔路不重複、事件和小遊戲都有內容")
	var all := {}
	for f in [5, 10, 15]:
		for rule in EX.boss_rules(run, f):
			all[rule] = true
	var last := EX.boss_rules(run, 15)
	check(all.size() == 4 and EX.boss_rules(run, 5).size() == 1 and last.size() == 2 and not ("gravity" in last and "tie" in last), "頭目：四條規則各出現一次，山神兩條且不是重力＋綁定")
	check(EX.boss_name(run, 15) == EX.FINAL_BOSS and EX.boss_name(run, 5) == String(EX.BOSSES[EX.boss_rules(run, 5)[0]]["name"]), "頭目名字")
	# 生成的關卡：同一趟同一層相同、照解法玩會過關、頭目關有對應的規則
	var gen_ok := true
	for f in [1, 7, 12, 5, 10, 15]:
		var node := {"type": "boss" if f % 5 == 0 else "level", "level": {"f": f, "k": 0}}
		var lv := EX.level_for(run, node)
		var lv2 := EX.level_for(run, node)
		var b := ABoard.new()
		b.load_level(lv)
		for i in lv.get("solution", []):
			b.tap(int(i))
		gen_ok = gen_ok and not lv.is_empty() and JSON.stringify(lv["blocks"]) == JSON.stringify(lv2["blocks"]) and b.state == ABoard.State.WON
		if f % 5 == 0:
			for rule in EX.boss_rules(run, f):
				var want := {"tie": ABoard.Kind.TIED, "bomb": ABoard.Kind.BOMB, "chameleon": ABoard.Kind.CHAMELEON}
				if rule == "gravity":
					gen_ok = gen_ok and bool(lv.get("gravity", false))
				else:
					var has := false
					for blk in lv["blocks"]:
						has = has or (blk.size() > 4 and int(blk[4]) == int(want[rule]))
					gen_ok = gen_ok and has
	check(gen_ok, "探險關卡：可重現、有解、頭目關套用自己的規則")
	check(EX.level_for(run, {"type": "level", "level": {"mode": "a", "no": 3, "boss": false}}).is_empty(), "舊存檔的主線關卡岔路照舊走舊流程")
	# 事件：果子不夠不能選；選了會套用效果、往上走、影響下一關
	run["berries"] = 0
	check(not EX.can_choose(run, "fox", 0) and EX.can_choose(run, "fox", 1), "事件：果子不夠的選項不能選")
	var f0 := int(run["floor"])
	EX.choose_event(s, "squirrel", 0)
	check(int(run["berries"]) == 5 and int(run["mods"]["buffer"]) == -1 and int(run["floor"]) == f0 + 1, "事件：幫松鼠搬家 → 果子 +5、下一關托盤 −1、往上一層")
	run["lives"] = 1
	EX.choose_event(s, "bush", 0)
	check(int(run["lives"]) == 1 and int(run["berries"]) == 11, "事件：生命不會因事件歸零")
	EX.choose_event(s, "altar", 0)
	check(bool(run["mods"]["double"]) and int(run["mods"]["feats"]["bombs"]) == 1, "事件：石碑 → 下一關多炸彈、獎勵加倍")
	var spec := EX.level_spec(run, int(run["floor"]) + 1, false)
	check(int(spec["feats"].get("bombs", 0)) >= 1, "事件的影響會加進下一關的生成參數")
	var bag0 := int(s.data["bag"].get(EX.material_for(int(run["floor"]) + 1), 0))
	var w := EX.win(s, 3)
	check(int(w["berries"]) == 8 and int(w["count"]) == 2 and run["mods"].is_empty() and int(s.data["bag"].get(w["material"], 0)) == bag0 + 2, "獎勵加倍：果子、素材都 ×2，用完就清掉")
	var f1 := int(run["floor"])
	var b0 := int(run["berries"])
	EX.game_done(s, 4)
	check(int(run["berries"]) == b0 + 4 and int(run["floor"]) == f1 + 1, "小遊戲：拿到果子、往上一層")
	check(EX.memory_spots("x|1", 4, 12) == EX.memory_spots("x|1", 4, 12) and EX.memory_spots("x|1", 4, 12).size() == 4 and EX.memory_berries(4, 4) == 6 and EX.memory_berries(2, 4) == 2, "採蘑菇：位置可重現、全部採到多 2 顆")
	run["relics"].append("prism")
	check(bool(EX.level_spec(run, 3, false)["feats"].get("rainbow", false)), "遺物稜鏡：每關多一組彩虹")


func _test_endless() -> void:
	const EB = preload("res://scripts/proto_a/a_endless_board.gd")
	var a := EB.new()
	a.start_game("2026-11-23")
	var b := EB.new()
	b.start_game("2026-11-23")
	var c := EB.new()
	c.start_game("2026-11-30")
	var sig := func(x) -> String:
		var parts := []
		for i in x.block_count():
			parts.append("%s,%d,%d,%d" % [x.pos[i], x.color[i], x.dir[i], x.kind[i]])
		return ";".join(parts)
	check(a.remaining() == 12 and a.rows == 3, "無限模式：一開始掉 3 排共 12 塊")
	check(sig.call(a) == sig.call(b) and sig.call(a) != sig.call(c), "無限模式：同一週方塊相同、不同週不同")
	# 貪婪玩家（能湊三消先消、其次接同色）一直玩下去，掉落、計分都要正常；盤面最多 54 塊
	var ok := true
	var taps := 0
	while a.state == ABoard.State.PLAYING and taps < 300:
		var pick := -1
		var best := -1
		for i in a.block_count():
			if a.can_exit(i):
				var rank := ABoard.run_of(a.buffer, a.current_color(i), "group") + (3 if a.kind[i] == ABoard.Kind.RAINBOW else 0)
				if rank > best:
					best = rank
					pick = i
		if pick < 0:
			break
		a.tap(pick)
		taps += 1
		while a.spawn_due():
			a.spawn_row()
		ok = ok and a.remaining() <= EB.W * EB.H and a.block_count() <= ABoard.MAX_BLOCKS
	check(ok and a.rows > 3 and a.score > 0 and a.exits > 0, "無限模式：邊玩邊掉新的一排、分數增加（%d 步、%d 排、%d 分）" % [taps, a.rows, a.score])
	check(not a.can_undo(), "無限模式：不能撤銷")
	# 一直掉不滑出 → 有一列堆滿就結束
	var f := EB.new()
	f.start_game("2026-11-23")
	var n := 0
	while f.state == ABoard.State.PLAYING and n < 40:
		f.spawn_row()
		n += 1
	check(f.state == ABoard.State.LOST and f.lose_reason == "full" and f.tallest() == EB.H, "無限模式：某一列堆滿就結束")
	var s := SaveStore.new()
	check(s.data.has("endless") and int(s.data["endless"]["best"]) == 0, "存檔有無限模式的紀錄欄位")


func _test_rules_1125() -> void:
	# 2026-11-25 第二版：盤面清空但暫存區還有方塊 → 一樣過關（不是完美）；兩邊都空 = 完美過關
	var a := ABoard.new()
	a.load_level({"width": 3, "height": 1, "colors": 2, "blocks": [[0, 0, 0, 3], [1, 0, 1, 0], [2, 0, 0, 1]]})
	a.tap(0)
	a.tap(1)
	a.tap(2)
	check(a.alive == 0 and a.state == ABoard.State.WON and not a.perfect(), "方塊都滑出去、托盤還有方塊 → 過關但不是完美")
	var w := ABoard.new()
	w.load_level({"width": 3, "height": 1, "colors": 1, "blocks": [[0, 0, 0, 3], [1, 0, 0, 0], [2, 0, 0, 1]]})
	w.tap(0)
	w.tap(1)
	w.tap(2)
	check(w.state == ABoard.State.WON and w.perfect(), "方塊和托盤都清空 → 完美過關")
	var sv := ASolver.new()
	sv.setup({"width": 3, "height": 1, "colors": 2, "blocks": [[0, 0, 0, 3], [1, 0, 1, 0], [2, 0, 0, 1]]})
	check(not sv.solve(10000)["solvable"], "解題器：托盤消不完的關卡判定無解")
	# 主線關卡在新規則下都還有解（照存好的解重播）
	var bad := []
	for mode in ["a", "h", "x"]:
		for i in range(1, LevelLib.count(mode) + 1):
			var d := LevelLib.load_level(mode, i)
			if d.is_empty() or not d.has("solution") or String(d.get("mode", "")) == "push":
				continue
			var rs := ASolver.new()
			rs.setup(d)
			if not rs.replay_ok(d["solution"]):
				bad.append("%s%d" % [mode, i])
	check(bad.is_empty(), "主線關卡的解在新規則下仍然過關（不行的：%s）" % [bad])
	# 每日挑戰：今日規則照星期幾，關卡裡真的有那種方塊
	var tue := "2026-11-24"
	check(Daily.rule_of(tue)["name"] == "炸彈日" and Daily.rule_of("2026-11-29")["name"] == "大雜燴日", "今日規則依星期幾（週二炸彈日、週日大雜燴日）")
	var dl := Daily.make(tue)
	var bombs := 0
	for bk in dl.get("blocks", []):
		if bk.size() > 4 and int(bk[4]) == ABoard.Kind.BOMB:
			bombs += 1
	var ds := ASolver.new()
	ds.setup(dl)
	check(bombs > 0 and ds.replay_ok(dl["solution"]) and String(dl.get("daily_rule", "")) == "炸彈日", "炸彈日的每日關卡有炸彈而且仍然有解（%d 顆）" % bombs)
	check(Daily.level_hash(Daily.make(tue)) == Daily.level_hash(dl), "加了今日規則，同一天的關卡仍然完全相同")
	# 每個小屋主題都有家具套組花色
	var cv_src := FileAccess.get_file_as_string("res://scripts/ui/cabin_view.gd")  # cabin_view 用到 Sfx，測試裡不能載入，改查原始碼
	var fsets := cv_src.substr(cv_src.find("const FSETS"), 6000)
	var Products = load("res://scripts/core/products.gd")
	var miss := []
	for t in Products.THEMES:
		if fsets.find('"%s": {"quilt"' % String(t["id"])) < 0:
			miss.append(t["id"])
	check(miss.is_empty(), "每個小屋主題都有家具套組花色（缺：%s）" % [miss])
	# 關卡快取：回傳複本，改了不影響下次讀取
	var l1 := LevelLib.load_level("a", 1)
	l1["blocks"] = []
	check(not LevelLib.load_level("a", 1)["blocks"].is_empty(), "關卡快取回傳複本，呼叫端改了不會弄壞快取")


## 2026-11-25：綁定 Google 帳號、雲端存檔（電腦上用模擬帳號）
func _test_cloud_1125() -> void:
	var CS = load("res://scripts/core/cloud_save.gd")
	var MA = load("res://scripts/core/mock_account.gd")
	var a := SaveStore.new()
	a.mark_cleared("a", 1, 3)
	a.mark_cleared("a", 2, 3)
	a.record_score("a", 1, 900)
	a.add_gold(1234)
	var text: String = CS.pack(a, 1700000000)
	var u: Dictionary = CS.unpack(text)
	check(u["ok"] and int(u["summary"]["cleared"]) == 2 and int(u["summary"]["score"]) == 900 and int(u["summary"]["gold"]) == a.gold() and int(u["summary"]["saved_at"]) == 1700000000, "打包雲端存檔：摘要記下過關數、總分、金幣、時間")
	check(not CS.unpack("")["ok"] and not CS.unpack("亂碼")["ok"] and not CS.unpack("{}")["ok"], "壞掉或空的雲端存檔不能讀")
	var b := SaveStore.new()
	check(CS.ahead(CS.summary(b), u["summary"]) == "cloud" and CS.ahead(u["summary"], CS.summary(b)) == "local" and CS.ahead(u["summary"], u["summary"]) == "same", "比較進度：過關多的那邊比較新")
	check(CS.restore(b, text) and b.is_cleared("a", 2) and b.gold() == a.gold(), "讀回雲端存檔：進度和金幣都回來")
	var before := b.to_json()
	check(not CS.restore(b, "壞掉") and b.to_json() == before, "讀回失敗時本機存檔不變")
	var st := "user://test_mock_account.cfg"
	var cl := "user://test_mock_cloud.json"
	for f in [st, cl]:
		if FileAccess.file_exists(f):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(f))
	var acc = MA.new(st, cl)
	check(acc.is_available() and not acc.is_signed_in() and not acc.save_cloud(text, 0)["ok"] and not acc.load_cloud()["ok"], "沒綁定前不能上傳、讀不到雲端")
	check(acc.sign_in() == "done" and acc.is_signed_in() and acc.player_name() != "", "模擬帳號綁定成功")
	check(acc.load_cloud()["ok"] and not acc.load_cloud()["found"], "剛綁定：雲端還沒有存檔")
	check(int(acc.save_cloud(text, 0)["rev"]) == 1 and String(acc.load_cloud()["text"]) == text, "綁定後上傳、讀回同一份")
	check(acc.save_cloud(text, 0)["conflict"] and int(acc.save_cloud(text, 1)["rev"]) == 2, "版本對不上就不蓋掉別支手機的存檔")
	var acc2 = MA.new(st, cl)
	check(acc2.is_signed_in() and int(acc2.load_cloud()["rev"]) == 2, "重開遊戲：綁定狀態和雲端存檔都還在")
	for f in [st, cl]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(f))
	var src := FileAccess.get_file_as_string("res://project.godot")
	check(src.contains('Account="*res://scripts/autoload/Account.gd"'), "Account 有登記成自動載入")


## 2026-12-13：Google 綁定（Supabase）：誰新誰舊的判斷、導回網址、斷線不能弄丟身分
func _test_google_account() -> void:
	var CS = load("res://scripts/core/cloud_save.gd")
	var GA = load("res://scripts/core/google_account.gd")
	var SC = load("res://scripts/core/supabase_client.gd")
	# 兩邊誰新
	var st := {"rev": 3, "hash": "old", "sent": "old"}
	check(CS.decide("x", false, "x", 9, {}) == "same", "對齊：內容一樣")
	check(CS.decide("new", false, "old", 3, st) == "upload", "離線玩過、雲端沒變 → 上傳")
	check(CS.decide("marks", false, "other", 4, st) == "adopt", "這支沒玩、別支手機玩過 → 換成雲端的")
	check(CS.decide("new", true, "other", 4, st) == "ask", "兩支手機都玩過 → 問玩家")
	check(CS.decide("zero", false, "old", 3, st, true) == "adopt", "存檔歸零、雲端有進度 → 換回雲端的，不上傳")
	check(CS.decide("less", true, "old", 3, st, true) == "ask", "過的關變少又有新進度 → 問玩家，不上傳")
	check(CS.decide("new", false, "mine", 4, {"rev": 3, "hash": "old", "sent": "mine"}) == "upload", "上次其實傳到了、只是沒收到回應 → 不問，接著傳")
	# 指紋
	var a := SaveStore.new()
	a.mark_cleared("a", 1, 3)
	var h: String = CS.fingerprint(a.to_json())
	var b := SaveStore.new()
	b.from_json(a.to_json())
	check(h != "" and CS.fingerprint(b.to_json()) == h, "存檔往返後指紋不變")
	b.data["settings"]["music_vol"] = 5
	b.data["nickname_uid"] = "u"
	check(CS.fingerprint(b.to_json()) == h, "只改音量不算新進度")
	b.data["unlocked"].append("x")
	check(CS.fingerprint(b.to_json()) != h and CS.fingerprint(b.to_json(), false) == CS.fingerprint(a.to_json(), false), "解鎖標記會備份，但不算玩出新進度")
	b.add_gold(1)
	check(CS.fingerprint(b.to_json(), false) != CS.fingerprint(a.to_json(), false) and CS.fingerprint("壞掉") == "", "多 1 金幣就算新進度；讀不懂回傳空的")
	# 讀回時保留這支手機的設定
	var phone := SaveStore.new()
	phone.data["settings"]["lang"] = "ja"
	phone.data["online_off"] = true
	check(CS.is_new(phone) and CS.restore(phone, CS.pack(a, 1)) and phone.is_cleared("a", 1) and phone.data["settings"]["lang"] == "ja" and phone.data["online_off"], "讀回進度，但語言和線上開關照這支手機的")
	var paid := SaveStore.new()
	paid.data["iap_tokens"] = ["t"]
	check(not CS.is_new(paid) and not CS.is_new(phone), "買過東西或過過關就不算新手機，不會直接被蓋掉")
	# PKCE（RFC 7636 附錄 B 的範例）與網址
	check(GA.challenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk") == "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM", "驗證碼換算符合標準")
	var v: String = GA.make_verifier()
	check(v.length() == 96 and v != GA.make_verifier(), "驗證碼夠長、每次不同")
	check("redirect_to=com.blockforest.game%3A%2F%2Fauth-callback" in GA.login_path(v) and not v in GA.link_path(v), "登入網址帶導回位置，不會洩漏驗證碼")
	var cb: String = GA.CALLBACK
	check(GA.parse_callback(cb + "?code=ab-1") == {"code": "ab-1", "error": ""}, "導回網址：成功")
	check(GA.parse_callback(cb + "?error=server_error&error_code=identity_already_exists#error=server_error")["error"] == "identity_already_exists", "導回網址：這個 Google 綁過了")
	check(GA.parse_callback(cb + "#error=access_denied&error_description=x")["error"] == "access_denied", "導回網址：玩家取消")
	check(GA.parse_callback("") == {} and GA.parse_callback("https://x.invalid/?code=1") == {} and GA.parse_callback(cb) == {}, "不是登入導回的網址不處理")
	# 身分
	var user := {"id": "u", "email": "a@example.com", "app_metadata": {"providers": ["google"]}}
	var s: Dictionary = SC.parse_session({"access_token": "t", "refresh_token": "r", "user": user}, 0.0)
	check(s["google"] and s["email"] == "a@example.com" and not SC.parse_session({"access_token": "t", "user": {"id": "u"}}, 0.0)["google"], "看得出身分有沒有綁 Google")
	check(not SC.refresh_refused(0) and not SC.refresh_refused(429) and not SC.refresh_refused(503) and SC.refresh_refused(400), "斷線、伺服器忙時保留身分；明確拒絕才換新的")
	var path := "user://test_google_session.json"
	var c = SC.new("https://x.invalid", "k", null, path)
	c._store({"access_token": "t", "refresh_token": "r", "expires_in": 3600, "user": user})
	c._store({"access_token": "t2", "refresh_token": "r2", "expires_in": 3600})
	c.drop_access_token()
	check(c.linked() and c.user_id() == "u" and c.email() == "a@example.com", "換新權杖、丟掉過期權杖後還是同一個綁好的帳號")
	c.forget_session()
	check(not c.linked(), "登出後沒有綁定")
	# 匯出時登記導回網址
	var link = load("res://addons/google_login_link/plugin.gd")
	check(link != null and "google_login_link/plugin.cfg" in FileAccess.get_file_as_string("res://project.godot"), "匯出外掛有啟用")
	var sql := FileAccess.get_file_as_string("res://docs/supabase/cloud_save.sql")
	check("bf_save_get" in sql and "bf_save_put" in sql and "not linked" in sql, "有雲端存檔 SQL")


## 2026-11-25：每日挑戰的好處（今日好運、月曆集章）；無限模式的連擊、狂熱、波次、本週玩法
func _test_daily_endless_1125() -> void:
	var DB = load("res://scripts/core/daily_bonus.gd")
	var Ex = load("res://scripts/core/expedition.gd")
	var Fi = load("res://scripts/core/fishing.gd")
	var s := SaveStore.new()
	var base_exp: int = Ex.runs_left(s, "2026-11-25")
	var base_fish: int = Fi.left(s, "2026-11-25")
	check(not DB.lucky(s, "2026-11-25"), "還沒完成每日挑戰：沒有今日好運")
	for k in 4:
		s.record_daily("2026-11-%02d" % (k + 1), 3000, 3, 60000)
	check(DB.claim(s, "2026-11-04").is_empty() and DB.stamps(s, "2026-11-04") == 4, "集 4 個章還沒有獎勵")
	s.record_daily("2026-11-25", 3000, 3, 60000)
	var g0 := s.gold()
	var got: Array = DB.on_complete(s, "2026-11-25", "2026-11-25")
	check(got.size() == 1 and int(got[0][0]) == 5 and s.gold() == g0 + 300, "集滿 5 個章領 300 金幣")
	check(DB.claim(s, "2026-11-25").is_empty(), "同一個門檻不會重複領")
	check(DB.lucky(s, "2026-11-25") and Ex.runs_left(s, "2026-11-25") == base_exp + DB.LUCK_EXP and Fi.left(s, "2026-11-25") == base_fish + DB.LUCK_FISH, "今日好運：森林探險多 1 次、釣魚多 2 竿")
	check(not DB.lucky(s, "2026-11-26") and Ex.runs_left(s, "2026-11-26") == base_exp, "隔天好運就沒了")
	for k in range(5, 20):
		s.record_daily("2026-11-%02d" % (k + 1), 3000, 3, 60000)
	var got2: Array = DB.claim(s, "2026-11-20")
	check(got2.size() == 3 and int(s.data["bag"].get("star_sand", 0)) == 1 and int(s.data["bag"].get("carved_bird", 0)) == 1 and int(s.data["bag"].get("bait_gold", 0)) == 1, "集到 20 個章：10／15／20 的獎勵一次補發")
	check(DB.next_goal(s, "2026-11-20").is_empty() and DB.stamps(s, "2026-12-01") == 0 and not DB.next_goal(s, "2026-12-01").is_empty(), "下個月重新集章")
	var s2 := SaveStore.new()
	check(s2.from_json(s.to_json()) and DB.claimed(s2, "2026-11-20").size() == 4 and DB.claim(s2, "2026-11-20").is_empty(), "存檔讀回：領過的集章獎勵不會再領")
	# 無限模式：本週玩法固定、連擊與狂熱
	const EB = preload("res://scripts/proto_a/a_endless_board.gd")
	check(EB.twist_of("2026-11-23") == EB.twist_of("2026-11-23") and EB.TWISTS.has(EB.twist_of("2026-11-30")), "本週玩法：同一週固定")
	var names := {}
	for w in 20:
		names[String(EB.twist_of("2027-W%02d" % w)["id"])] = true
	check(names.size() >= 3, "本週玩法會輪換（20 週出現 %d 種）" % names.size())
	var a := EB.new()
	a.start_game("2026-11-23")
	var max_combo := 0
	var fevered := false
	var taps := 0
	var waves_ok := true
	while a.state == ABoard.State.PLAYING and taps < 400:
		var pick := -1
		var best := -1
		for i in a.block_count():
			if a.can_exit(i):
				var rank := ABoard.run_of(a.buffer, a.current_color(i), "group") + (3 if a.kind[i] == ABoard.Kind.RAINBOW else 0)
				if rank > best:
					best = rank
					pick = i
		if pick < 0:
			break
		var since_before := a.since
		var fever_before := a.fever
		var res: Dictionary = a.tap(pick)
		taps += 1
		max_combo = maxi(max_combo, int(res.get("combo", 0)))
		fevered = fevered or bool(res.get("fever", false))
		if fever_before > 0 and res["type"] == "exit" and not res.has("board_clear") and not res.has("refill") and a.since != since_before and a.state == ABoard.State.PLAYING:
			waves_ok = false  # 狂熱時間不該累積掉落步數
		while a.spawn_due():
			a.spawn_row()
	check(max_combo >= 2 and a.best_combo == max_combo, "無限模式：連續消除會連擊（最高 %d）" % max_combo)
	check(fevered, "無限模式：連擊夠多會進入狂熱時間")
	check(waves_ok, "狂熱時間不掉新排")
	check(a.wave() == 1 + floori(a.rows / 10.0), "波次 = 每 10 排一波（第 %d 波）" % a.wave())


## 2026-11-25 玩法調整（邊拆邊亮是畫面，這裡測邏輯）
func _test_play_1125() -> void:
	const CB = preload("res://scripts/core/chapter_boss.gd")
	const CP = preload("res://scripts/core/cabin_perks.gd")
	const EX = preload("res://scripts/core/expedition.gd")
	# 完美過關：記一次、第二次不算新的、存檔往返還在、舊存檔沒有欄位也能讀
	var s := SaveStore.new()
	check(not s.is_perfect("a", 3) and s.mark_perfect("a", 3) and not s.mark_perfect("a", 3) and s.is_perfect("a", 3), "完美過關只記第一次")
	s.mark_perfect("p", 2)
	check(s.perfect_count("a") == 1 and s.perfect_count("p") == 1, "完美過關依模式計數")
	var s2 := SaveStore.new()
	check(s2.from_json(s.to_json()) and s2.is_perfect("a", 3), "完美過關存檔往返")
	var old := SaveStore.new()
	var raw: Dictionary = JSON.parse_string(old.to_json())
	raw.erase("perfect")
	var s3 := SaveStore.new()
	check(s3.from_json(JSON.stringify(raw)) and not s3.is_perfect("a", 1) and s3.mark_perfect("a", 1), "舊存檔沒有完美過關欄位也正常")
	# 章末頭目：每章第 10 關、10 章各不同、只有主線簡單難度
	var kinds := {}
	for ch in range(1, 11):
		var b := CB.of("a", ch * 10)
		kinds[String(b.get("kind", ""))] = true
		check(int(b.get("chapter", 0)) == ch and String(b.get("name", "")) != "", "第 %d 章有頭目" % ch)
	check(kinds.size() == 10, "10 章的頭目都不一樣")
	check(CB.of("a", 9).is_empty() and CB.of("a", 11).is_empty() and CB.of("h", 10).is_empty() and CB.of("p", 10).is_empty(), "其他關卡、困難、推動模式沒有頭目")
	var PP = load("res://scripts/ui/pixel_pets.gd")
	var sprites_ok := true
	for b: Dictionary in CB.BOSSES:
		sprites_ok = sprites_ok and PP.has(String(b["kind"]))
	check(sprites_ok, "頭目都有像素圖")
	# 小頭目（2026-11-27 第二版）：第 5、15…65 關，7 隻都不一樣、跟章末頭目也不重複、沒有特殊方塊
	var mini_kinds := {}
	for ch in range(1, 11):
		var m := CB.of("a", ch * 10 - 5)
		mini_kinds[String(m.get("kind", ""))] = true
		check(bool(m.get("mini", false)) and int(m.get("chapter", 0)) == ch and (m["feats"] as Dictionary).is_empty() and PP.has(String(m["kind"])), "第 %d 關有小頭目" % (ch * 10 - 5))
	check(mini_kinds.size() == 10 and not mini_kinds.keys().any(func(k): return kinds.has(k)), "小頭目 10 隻都不一樣，也不跟章末頭目重複")
	check(not CB.is_boss("a", 4) and CB.is_mini("a", 5) and not CB.is_mini("a", 10) and CB.bonus_gold(5) < CB.bonus_gold(10), "第 4 關不是頭目、小頭目金幣比章末頭目少")
	var lv5 := LevelLib.load_level("a", 5)
	check(JSON.stringify(CB.prepare(lv5, 5)) == JSON.stringify(lv5), "小頭目不改關卡內容")
	# 家具加成：沒有家具什麼都沒有；書櫃、壁爐、掛鐘各給一種
	var c := SaveStore.new()
	var none := CP.active(c)
	check(int(none["hint"]) == 0 and int(none["undo"]) == 0 and not bool(none["guard"]), "沒有家具就沒有加成")
	c.data["cabin"].append_array(["bookshelf", "fireplace", "clock", "musicbox"])
	var common := CP.active(c)
	check(int(common["hint"]) == 0 and int(common["undo"]) == 0 and not bool(common["guard"]), "一般家具（書櫃、壁爐…）沒有加成")
	c.data["cabin"].append_array(["bottle", "fest_snowglobe", "fish_trophy", "anchor"])
	var all := CP.active(c)
	check(int(all["hint"]) == 1 and int(all["undo"]) == 1 and bool(all["guard"]) and all["names"].size() == 4, "稀有家具：瓶中信提示、金魚擺飾撤銷、船錨擋撞牆，同效果不疊加")
	var CI0 = load("res://scripts/core/cabin_items.gd")
	var COL = load("res://scripts/core/collection.gd")
	var rare_ok := true
	for id in CP.PERKS:
		rare_ok = rare_ok and CI0.is_legend(String(id)) and int(COL.rarity("furniture", String(id))) == 3
	check(rare_ok, "有加成的都是傳說家具")
	check(not CI0.is_legend("musicbox") and not CI0.is_legend("telescope"), "金幣買得到的家具不是傳說")
	var gold_all := true
	for it: Dictionary in CI0.ITEMS:
		var gold_r: bool = int(COL.rarity("furniture", String(it["id"]))) == 3
		gold_all = gold_all and gold_r == CI0.is_legend(String(it["id"])) and gold_r == CP.PERKS.has(it["id"])
	check(gold_all, "稀有度金色＝傳說家具＝有解謎加成")
	var exp_ok := true
	for id in CI0.EXP_REWARDS:
		exp_ok = exp_ok and CI0.is_legend(String(id)) and CP.PERKS.has(id) and load("res://scripts/ui/pixel_deco.gd").SPR.has(String(id).trim_prefix("exp_"))
	check(exp_ok, "森林探險登頂家具：傳說、有加成、有像素圖")
	c.data["cabin"].append("exp_mushroom_lamp")
	check(int(CP.active(c)["slot"]) == 1, "螢光蘑菇燈：每關第一次托盤 +1 免費")
	# 登頂：依序給下一件還沒有的探險家具，全部有了就不給
	var t := SaveStore.new()
	var got_order := []
	for k in 4:
		var tr_run := EX.start(t, "2026-11-25", EX.week_of("2026-11-25"))
		tr_run["floor"] = EX.FLOORS - 1
		var w := EX.win(t, 3)
		got_order.append(String(w.get("furniture", "")))
	check(got_order == ["exp_mushroom_lamp", "exp_star_hourglass", "exp_owl_totem", ""] and t.owns("exp_owl_totem"), "登頂依序拿到探險傳說家具")
	check(load("res://scripts/core/scoring.gd").PERFECT_BONUS == 100, "完美過關 +100 分")
	var PR = load("res://scripts/core/products.gd")
	check(is_equal_approx(PR.separate_twd("starter"), 380.0) and PR.discount_pct("starter") == 50, "新手禮包 50% OFF")
	var px := SaveStore.new()
	px.data["shop"]["skins"].append("pixel")
	px.data["shop"]["skin"] = "pixel"
	var px2 := SaveStore.new()
	px2.from_json(JSON.stringify(px.data))
	check(not "pixel" in px2.data["shop"]["skins"] and px2.data["shop"]["skin"] == "wood" and px2.gold() == PR.PIXEL_SKIN_REFUND and PR.find("pixel").is_empty(), "像素方塊造型下架：退金幣、換回木頭積木")
	# 沙漠金字塔沒有家具套組：商店不賣，舊存檔買過的退金幣
	var ds := SaveStore.new()
	ds.data["shop"]["sets"].append("set_desert")
	ds.data["shop"]["sets"].append("set_xmas")
	var ds2 := SaveStore.new()
	ds2.from_json(JSON.stringify(ds.data))
	var desert_sold := false
	for it in PR.theme_sets():
		desert_sold = desert_sold or it["id"] == "set_desert"
	check(not PR.has_set("desert") and not desert_sold and not "set_desert" in ds2.data["shop"]["sets"] and "set_xmas" in ds2.data["shop"]["sets"] and ds2.gold() == PR.SET_PRICE, "沙漠金字塔沒有家具套組，買過的退金幣")
	# 好友頁：拜訪過的朋友記住小屋代碼，留言板又遇到同一位時不會把代碼洗掉
	var fs := SaveStore.new()
	var LK := {"skin": 1, "hair": 2}
	fs.add_friend("阿花", LK, "2026-11-24", "CABIN1-abc")
	fs.add_friend("阿花", LK, "2026-11-25")
	check(fs.data["friends"].size() == 1 and String(fs.data["friends"][0]["code"]) == "CABIN1-abc" and fs.data["friends"][0]["date"] == "2026-11-25", "好友記住小屋代碼")
	# 貼紙 30 張：每張都有像素圖、id 不重複；新條件會觸發
	var ACH = load("res://scripts/core/achievements.gd")
	var PSK = load("res://scripts/ui/pixel_stickers.gd")
	var ach_ids := {}
	var art_all := true
	for ac: Dictionary in ACH.LIST:
		ach_ids[ac["id"]] = true
		art_all = art_all and PSK.has(String(ac["id"]))
	check(ACH.LIST.size() == 30 and ach_ids.size() == 30 and art_all, "貼紙 30 張、都有像素圖")
	var sk := SaveStore.new()
	sk.data["cleared"]["a"].append_array([1, 10])
	sk.data["perfect"].append("a:1")
	sk.data["shop"]["pets"].append("pet_fox")
	var sgot: Array = ACH.check(sk, 70)
	check("perfect_1" in sgot and "boss_1" in sgot and "pet_1" in sgot and not "boss_5" in sgot, "新貼紙：完美過關、打倒頭目、第一隻寵物")
	# 時裝：每件都有像素畫法
	var PPN = load("res://scripts/ui/pixel_person.gd")
	var cos_ok := true
	for cs: Dictionary in PR.COSTUMES:
		var sty := String(cs["style"])
		match String(cs["slot"]):
			"outfit":
				cos_ok = cos_ok and PPN.TORSO.has(sty)
			"head":
				cos_ok = cos_ok and (PPN.HEAD.has(sty) or sty == "bare" or sty == "chef_hat" and PPN.HEAD.has("chef_hat"))
			"face":
				cos_ok = cos_ok and PPN.ACC.has(sty)
	check(cos_ok and PR.COSTUMES.size() >= 39, "時裝 39 件、都有像素畫法")
	# 無限模式第二版：預告、提早掉落、暫存區爆滿扣愛心
	var EB = load("res://scripts/proto_a/a_endless_board.gd")
	var eb = EB.new()
	eb.start_game("2026-11-23")
	var preview: Array = eb.next_row.duplicate(true)
	var before_n: int = eb.block_count()
	var bonus0: int = eb.pull_bonus()
	var score0: int = eb.score
	var ids: Array = eb.pull_row()
	var match_ok := ids.size() == preview.size()
	for k in mini(ids.size(), preview.size()):
		match_ok = match_ok and eb.pos[ids[k]].x == int(preview[k][0]) and eb.current_color(ids[k]) == int(preview[k][1])
	check(match_ok and eb.block_count() == before_n + preview.size(), "無限模式：預告的下一排就是掉下來的那一排")
	check(bonus0 == EB.PULL_BONUS * eb.interval() and eb.score == score0 + bonus0 and eb.since == 0, "提早掉落：沒走的步數 × 5 分")
	var eb2 = EB.new()
	eb2.start_game("2026-11-23")
	var eb3 = EB.new()
	eb3.start_game("2026-11-23")
	eb3.pull_row()
	eb2.since = eb2.interval()
	eb2.spawn_row()
	check(eb2.next_row == eb3.next_row and eb2.rows == eb3.rows, "提早掉落不改變之後掉下來的內容（同一週大家一樣）")
	var eb4 = EB.new()
	eb4.start_game("2026-11-23")
	eb4.buffer.clear()
	for k in EB.CAPACITY - 1:
		eb4.buffer.append(10 + k)  # 塞滿不會消的顏色
	var tap_i := -1
	for i in eb4.block_count():
		if eb4.is_alive(i) and eb4.can_exit(i) and eb4.kind[i] != EB.Kind.RAINBOW and eb4.partner[i] < 0:
			tap_i = i
			break
	var h0: int = eb4.hearts
	var ores: Dictionary = eb4.tap(tap_i)
	check(ores.has("overflow") and eb4.hearts == h0 - 1 and eb4.state == EB.State.PLAYING and eb4.buffer.size() == EB.CAPACITY - 1, "托盤爆滿：丟掉一塊、扣一顆愛心，繼續玩")
	var CI = load("res://scripts/core/cabin_items.gd")
	var ids_ok := true
	for id in CP.PERKS:
		ids_ok = ids_ok and not CI.find(id).is_empty()
	check(ids_ok, "加成家具都在家具清單裡")
	# 詛咒遺物：只在寶箱第三個選項、小販和頭目掉落不會有
	var e := SaveStore.new()
	var run := EX.start(e, "2026-11-25", EX.week_of("2026-11-25"))
	var chest_curse := 0
	var shop_curse := 0
	for k in 40:
		var r := RandomNumberGenerator.new()
		r.seed = k
		var off := EX.relic_offer(run, r, true)
		if off.size() == 3 and EX.is_curse(String(off[2])) and not EX.is_curse(String(off[0])) and not EX.is_curse(String(off[1])):
			chest_curse += 1
		r.seed = k
		for id in EX.relic_offer(run, r):
			if EX.is_curse(String(id)):
				shop_curse += 1
	check(chest_curse == 40 and shop_curse == 0, "詛咒遺物只在寶箱第三格")
	run["relics"].append("mirror")
	run["lives"] = 3
	var lr := EX.lose(e)
	check(int(lr["lost"]) == 2 and int(run["lives"]) == 1, "碎鏡子：失敗扣 2 條生命")
	run["relics"].append("mask")
	var berries0 := int(run["berries"])
	var wr := EX.win(e, 3)
	check(int(wr["berries"]) >= 8 and int(run["berries"]) - berries0 == int(wr["berries"]), "狐狸面具：果子加倍")


func _test_credits() -> void:
	const Credits = preload("res://scripts/core/credits.gd")
	for e in Credits.ENTRIES:
		var f := String(e["license_file"])
		if f != "":
			check(Credits.license_text(f).length() > 500, "授權全文讀得到：%s" % e["name"])
	check(Credits.engine_license_text().contains("MIT"), "Godot 授權含 MIT 全文")
	var en: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/en.json"))
	var miss := []
	for e in Credits.ENTRIES:
		for k in ["title", "credit"]:
			var s := String(e[k])
			if s.unicode_at(0) > 0x2E80 and not en.has(s):
				miss.append(s)
	for s in ["致謝與授權", "查看授權全文", "感謝這些工具與素材，讓方塊露營得以完成。"]:
		if not en.has(s):
			miss.append(s)
	check(miss.is_empty(), "致謝頁字串都有英文翻譯 %s" % str(miss))


func _test_monetize_1126() -> void:
	const P = preload("res://scripts/core/products.gd")
	const CI = preload("res://scripts/core/cabin_items.gd")
	const AR = preload("res://scripts/core/ad_rules.gd")
	const FI = preload("res://scripts/core/fishing.gd")
	const EX = preload("res://scripts/core/expedition.gd")
	const VI = preload("res://scripts/core/visitors.gd")
	const COL = preload("res://scripts/core/collection.gd")
	var d := "2026-12-03"
	# 限定寵物：金幣買不到，只有套組
	var s := SaveStore.new()
	s.add_gold(999999)
	for id in ["pet_snowfox", "pet_sakurabunny"]:
		check(P.reward_only(id) and not P.can_buy(s, id) and not P.buy_with_gold(s, id), "%s 不能用金幣買" % id)
		check(P.can_buy(s, String(P.find(id)["iap"])), "%s 的套組買得到" % id)
		check(COL.rarity("pet", id) == 3, "%s 是傳說稀有度" % id)
	# 雪夜套組：寵物＋聖誕主題＋500 金幣；只能買一次
	var g0 := s.gold()
	check(P.grant(s, "bundle_snowfox") and P.owns(s, "pet_snowfox") and P.owns(s, "xmas") and s.gold() == g0 + 500, "雪夜小狐套組發放寵物、主題、金幣")
	check(not P.can_buy(s, "bundle_snowfox") and not P.grant(s, "bundle_snowfox"), "限定套組只能買一次")
	# 櫻花套組：主題已經有 → 改送金幣
	check(P.buy_with_gold(s, "sakura"), "先用金幣買櫻花主題")
	g0 = s.gold()
	check(P.grant(s, "bundle_sakura") and P.owns(s, "pet_sakurabunny") and s.gold() == g0 + P.THEME_DUP_GOLD, "套組裡的主題已經有就換金幣")
	# 贊助包：移除廣告＋金幣＋雕像
	var s2 := SaveStore.new()
	g0 = s2.gold()
	check(CI.source(CI.find("dev_statue")) == "iap" and CI.is_legend("dev_statue"), "感謝雕像是贊助包限定家具")
	check(P.grant(s2, "supporter") and bool(s2.data["shop"]["no_ads"]) and s2.owns("dev_statue") and s2.gold() == g0 + 4000 and s2.item_count("hint") >= 10, "贊助包發放移除廣告、金幣、道具、雕像")
	check(int(P.find("supporter")["price_twd"]) == 200, "贊助包 200 元")
	check(not P.can_buy(s2, "supporter"), "贊助包只能買一次")
	check(not P.can_buy(s2, "no_ads") and P.can_buy(s2, "bundle_sakura"), "買了贊助包就不用再買移除廣告")
	var rt := SaveStore.new()
	rt.from_json(s2.to_json())
	check(rt.owns("dev_statue") and P.owns(rt, "supporter"), "贊助包存檔往返")
	# 激勵廣告：釣魚多 3 竿，每天一次
	var s3 := SaveStore.new()
	FI.state(s3, d)["count"] = FI.PER_DAY
	check(FI.left(s3, d) == 0 and FI.can_ad_bonus(s3, d), "釣魚次數用完可以看廣告")
	check(AR.use_bonus(s3, d, "fish") and FI.left(s3, d) == AR.FISH_BONUS, "看廣告多釣 3 竿")
	check(not AR.use_bonus(s3, d, "fish") and not FI.can_ad_bonus(s3, d), "釣魚廣告每天只能一次")
	var extra_ok := true
	for k in AR.FISH_BONUS:
		extra_ok = extra_ok and not FI.cast(s3, d, true).is_empty()
	check(extra_ok and FI.left(s3, d) == 0 and FI.cast(s3, d, true).is_empty(), "多出來的 3 竿真的釣得到、用完就沒了")
	check(not AR.bonus_used(s3, "2026-12-04", "fish") and FI.left(s3, "2026-12-04") == FI.PER_DAY, "換日恢復")
	check(not AR.use_bonus(s3, d, "coins"), "沒有的廣告種類不給")
	# 森林探險第 3 趟
	var s4 := SaveStore.new()
	check(not EX.can_ad_bonus(s4, d), "還有出發次數時不顯示廣告")
	s4.data["expedition"]["date"] = d
	s4.data["expedition"]["count"] = EX.RUNS_PER_DAY
	check(EX.runs_left(s4, d) == 0 and EX.can_ad_bonus(s4, d), "出發次數用完可以看廣告")
	check(AR.use_bonus(s4, d, "expedition") and EX.runs_left(s4, d) == 1 and EX.can_start(s4, d), "看廣告多出發一次（第 3 趟）")
	check(not EX.can_ad_bonus(s4, d), "探險廣告每天只能一次")
	# 訪客委託金幣 ×2
	var s5 := SaveStore.new()
	check(not VI.can_ad_double(s5, d) and VI.ad_double(s5, d) == 0, "還沒領委託不能看廣告 ×2")
	VI.state(s5, d)["done"] = true
	var r := VI.claim(s5, d)
	g0 = s5.gold()
	check(VI.can_ad_double(s5, d), "領完委託可以看廣告 ×2")
	check(VI.ad_double(s5, d) == int(r["gold"]) and s5.gold() == g0 + int(r["gold"]), "看廣告再拿一次委託金幣")
	check(not VI.can_ad_double(s5, d) and VI.ad_double(s5, d) == 0, "委託 ×2 每天只能一次")
	var rt5 := SaveStore.new()
	rt5.from_json(s5.to_json())
	check(AR.bonus_used(rt5, d, "visitor"), "廣告使用紀錄存檔往返")


func _test_ux_1126() -> void:
	const UL = preload("res://scripts/core/unlocks.gd")
	const BG = preload("res://scripts/core/badges.gd")
	const SP = preload("res://scripts/core/season_pass.gd")
	const PR = preload("res://scripts/core/products.gd")
	var d := "2026-12-03"
	var s := SaveStore.new()
	# 色弱設定預設 false，開啟後存檔往返保留
	check(not bool(s.data["settings"]["colorblind"]), "色弱標記預設關閉")
	s.data["settings"]["colorblind"] = true
	var rt := SaveStore.new()
	rt.from_json(s.to_json())
	check(bool(rt.data["settings"]["colorblind"]), "色弱設定存檔往返")
	# 漸進解鎖（2026-11-26 拉長到第 15 關）：0 關時九項都鎖定，之後每 2～3 關開一個
	check(UL.cleared_count(s) == 0, "新存檔主線過 0 關")
	for k in UL.REQ:
		check(not UL.is_open(s, String(k)), "0 關時 %s 鎖定" % k)
	check(UL.next_locked(s) == ["cabin", 1], "新存檔下一個解鎖是小木屋（第 1 關）")
	check(UL.newly_unlocked(0, 1) == ["cabin"], "過第 1 關只解鎖小木屋")
	s.mark_cleared("a", 1, 3)
	check(UL.is_open(s, "cabin") and not UL.is_open(s, "gallery"), "過 1 關：小木屋開、圖鑑還沒")
	for lv in [2, 3]:
		s.mark_cleared("a", lv, 3)
	check(UL.is_open(s, "gallery") and not UL.is_open(s, "character"), "過 3 關：圖鑑開、人物還沒")
	check(UL.newly_unlocked(1, 2) == ["store"], "過第 2 關就開商店（2026-11-27 開發者：早期金幣要有用途）")
	check(UL.newly_unlocked(7, 8) == ["bag"] and UL.newly_unlocked(9, 10) == ["market"], "過第 8 關開背包、第 10 關開市集（2026-12 拆開）")
	check(UL.newly_unlocked(17, 18) == ["expedition"], "過第 18 關開森林探險（最後一個）")
	var last := 0
	for k in UL.REQ:
		last = maxi(last, int(UL.REQ[k]))
	check(last >= 15 and last <= 20, "全部功能在第 20 關內開完（2026-12-01 開發者），但不要太快全開")
	# 舊存檔（沒有 unlocked 欄位）：照舊門檻保留已經開過的功能，不會被鎖回去
	var old := SaveStore.new()
	for lv in range(1, 6):
		old.mark_cleared("a", lv, 3)
	var oj: Dictionary = JSON.parse_string(old.to_json())
	oj.erase("unlocked")
	var old2 := SaveStore.new()
	old2.from_json(JSON.stringify(oj))
	check(UL.is_open(old2, "pass") and UL.is_open(old2, "bag") and UL.is_open(old2, "market") and UL.is_open(old2, "expedition"), "舊存檔過 5 關：原本開過的背包、市集、探險照樣開著（通行證舊門檻第 1 關，也開著）")
	check(not "pass" in UL.newly_unlocked(9, 10, old2), "舊存檔早就開過的功能，過關時不再顯示「新解鎖」")
	var new2 := SaveStore.new()
	new2.from_json(old.to_json())
	check(UL.is_open(new2, "pass") and not UL.is_open(new2, "bag"), "新存檔（有 unlocked 欄位）照新門檻：過 5 關通行證開、背包還沒開")
	# 紅點：未解鎖時一律 false
	var s2 := SaveStore.new()
	SP.add_xp(s2, d, SP.XP_PER_TIER)
	s2.data["cabin"].append("pond")
	PR.shop(s2)["records_new"] = ["rec_dawn"]
	var b0 := BG.home(s2, d)
	check(not bool(b0["pass"]) and not bool(b0["cabin"]) and not bool(b0["gallery"]) and not bool(b0["visitor"]), "未解鎖時所有紅點都是 false")
	# 解鎖後：通行證可領時 true，領完變 false
	for lv in range(1, UL.need("pass") + 1):
		s2.mark_cleared("a", lv, 3)
	var b1 := BG.home(s2, d)
	check(bool(b1["pass"]) and not bool(b1["cabin"]), "通行證解鎖後可領就亮紅點；新唱片不讓營地亮紅點（上方音樂盒自己變紅，2026-12-02）")
	PR.shop(s2)["records_new"] = []
	check(not BG.cabin_ready(s2, d), "只有池塘還能釣魚、沒有新唱片時，小木屋不亮紅點")
	SP.claim(s2, d, "free", 0)
	check(not BG.pass_claimable(s2, d), "領完通行證獎勵後紅點消失")
	check(UL.is_open(s2, "pass") and UL.next_locked(s2).find("pass") < 0, "通行證過第 5 關就開（免費線，2026-12-07）")
	check("pass" in UL.newly_unlocked(UL.need("pass") - 1, UL.need("pass")), "過第 5 關時顯示通行證「新解鎖」")
	var mm := FileAccess.get_file_as_string("res://scripts/ui/main_menu.gd")
	var home := mm.substr(mm.find("func show_main"), mm.find("func _show_welcome_gift") - mm.find("func show_main"))
	home += FileAccess.get_file_as_string("res://scripts/ui/home_ground.gd")  # 主頁下半部的入口在這個檔（2026-12-25）
	check(not ("adventure.show_endless" in home) and not ("adventure.show_expedition" in home) and "show_challenges" in home, "主頁只有一個「冒險」入口（無限＋探險收在裡面）")


## 2026-11-26：網頁版沒有系統字型備援，字型子集缺字就會顯示成空白框（歡迎視窗「先逛逛主頁」的「逛」）。
## 新增畫面文字或翻譯後這項失敗，要重新執行 tools/build_fonts.py 和 tools/build_pixel_font.py
const FONT_EXEMPT := "⚙　"  # ⚙ 只在開發用的非像素模式出現（正式版畫圖示）；全形空白不用畫，Godot 的 has_char 對它回 false


## 2026-11-29 開發者：「語言補上韓文」
func _test_korean() -> void:
	var en: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/en.json"))
	var ko: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/ko.json"))
	var re := RegEx.new()
	re.compile("%[-0-9.+]*[sdf%]")
	var miss := []
	var bad := []
	var hangul := 0
	for k in en:
		if not ko.has(k):
			miss.append(String(k).left(10))
			continue
		var a := []
		for m in re.search_all(String(k)):
			a.append(m.get_string())
		var b := []
		for m in re.search_all(String(ko[k])):
			b.append(m.get_string())
		a.sort()
		b.sort()
		if a != b:
			bad.append(String(k).left(10))
		for ch in String(ko[k]):
			if ch.unicode_at(0) >= 0xAC00 and ch.unicode_at(0) <= 0xD7A3:
				hangul += 1
				break
	check(miss.is_empty(), "韓文翻譯齊全（缺：%s）" % ", ".join(miss.slice(0, 5)))
	check(bad.is_empty(), "韓文的 %%d、%%s 和原文一致（不一致：%s）" % ", ".join(bad.slice(0, 5)))
	check(hangul > en.size() * 0.8, "韓文檔大部分是韓文（%d / %d）" % [hangul, en.size()])
	var I18n = load("res://scripts/autoload/I18n.gd")
	check("ko" in I18n.LANGS and String(I18n.NAMES["ko"]) == "한국어", "語言設定可以選韓文")
	var gal := FileAccess.get_file_as_bytes("res://assets/fonts/Galmuri11-subset.ttf.bin")
	check(gal.size() > 0 and FileAccess.file_exists("res://assets/fonts/OFL-Galmuri11.txt") and FileAccess.file_exists("res://assets/fonts/OFL-NotoSansKR.txt"), "韓文像素字型與授權檔都在")
	# 2026-12-03 全盤檢查：通行證「再 %d 經驗升到 %d 級」韓文把數字順序寫反（「100레벨까지 경험치 1」）
	check(String(ko["再 %d 經驗升到 %d 級"]).begins_with("경험치 %d"), "韓文通行證經驗提示：第一個 %d 是經驗、第二個是等級")
	# 營地分頁、動作按鈕的短版：每種外文都要有，不然長名稱會被縮到看不清楚
	for lang in ["en", "ja", "es", "ko"]:
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))
		for k in ["營火料理#短", "湖邊船屋#短", "樹屋#短", "山頂#短"]:
			check(d.has(k) and not ("#" in String(d[k])), "%s 有短版「%s」" % [lang, k])
	var mm_src := FileAccess.get_file_as_string("res://scripts/ui/main_menu.gd")
	check("Ui.short(spec[1])" in mm_src and "Ui.short(\"今日委託\")" in mm_src, "營地分頁和今日委託按鈕用短版文字")
	check("Ui.fit_button(b, 12, true)" in FileAccess.get_file_as_string("res://scripts/ui/store_page.gd"), "商店分類按鈕左右內距縮小")


## 日文的「、。」要靠格子左下角：標點小字型只收這四個字，行高和俐方體一樣才不會讓日文版面跳動
func _test_ja_punct() -> void:
	var p := FontFile.new()
	p.data = FileAccess.get_file_as_bytes("res://assets/fonts/PixelJaPunct.ttf.bin")
	var base := FontFile.new()
	base.data = FileAccess.get_file_as_bytes("res://assets/fonts/Cubic11-subset.ttf.bin")
	check(p.has_char("、".unicode_at(0)) and p.has_char("。".unicode_at(0)) and not p.has_char("あ".unicode_at(0)), "日文標點字型只收標點")
	check(is_equal_approx(p.get_height(24), base.get_height(24)) and is_equal_approx(p.get_ascent(24), base.get_ascent(24)), "日文標點字型的行高和俐方體一樣")
	check(is_equal_approx(p.get_string_size("、。", HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x, base.get_string_size("、。", HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x), "日文標點字寬不變，換行位置不會動")


## 托盤上方那一行說明：每種語言都要放得下、不縮字（像素字縮小會缺筆畫，西文曾縮到看不清楚）
func _test_tray_hint_width() -> void:
	var font := FontFile.new()
	font.data = FileAccess.get_file_as_bytes("res://assets/fonts/Cubic11-subset.ttf.bin")
	var gal := FontFile.new()
	gal.data = FileAccess.get_file_as_bytes("res://assets/fonts/Galmuri11-subset.ttf.bin")
	var ko_font: FontFile = gal.duplicate()
	ko_font.fallbacks = [font]
	var src := FileAccess.get_file_as_string("res://scripts/ui/game_a.gd")
	var bad: Array[String] = []
	for key in ["注意！托盤只剩最後 1 格", "再一個同色就能消！", "不同色隔開了，要連著 3 個才會消",
			"托盤　·　由左往右排，連續 3 個同色才消", "托盤　·　同色會自動排在一起，湊 3 個就消"]:
		check(key in src, "托盤說明「%s」還在用" % key)
		for lang in ["zh", "en", "ja", "es", "cn", "ko"]:
			var text: String = key
			if lang != "zh":
				text = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))[key]
			var w := (ko_font if lang == "ko" else font).get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x
			if w > 605.0:
				bad.append("%s %d「%s」" % [lang, int(w), text])
	check(bad.is_empty(), "托盤說明不必縮字就放得下（太長：%s）" % "、".join(bad))


## 大陸地圖牌子的解鎖說明：每種語言都要放得下、不縮字（韓文曾縮到最小還折成兩行）
func _test_map_plate_width() -> void:
	var font := FontFile.new()
	font.data = FileAccess.get_file_as_bytes("res://assets/fonts/Cubic11-subset.ttf.bin")
	var ko_font := FontFile.new()
	ko_font.data = FileAccess.get_file_as_bytes("res://assets/fonts/Galmuri11-subset.ttf.bin")
	ko_font.fallbacks = [font]
	var bad: Array[String] = []
	for lang in ["zh", "en", "ja", "es", "cn", "ko"]:
		for key: String in ["第 %d 關開放", "全區完成！"]:
			var text := key
			if lang != "zh":
				text = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))[key]
			text = text.replace("%d", "81")
			var w := (ko_font if lang == "ko" else font).get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, 24).x
			if w > 186.0:  # 牌子寬 210，扣掉左右留白
				bad.append("%s %d「%s」" % [lang, int(w), text])
	check(bad.is_empty(), "地圖牌子的第二行不必縮字（太長：%s）" % "、".join(bad))


## 主頁的祭典按鈕：每個祭典 × 每種語言，縮到最小字級要放得下（雪燈祭的西文曾把設定按鈕擠出畫面）
func _test_festival_button_width() -> void:
	var F = load("res://scripts/core/festivals.gd")
	var font := FontFile.new()
	font.data = FileAccess.get_file_as_bytes("res://assets/fonts/Cubic11-subset.ttf.bin")
	var gal := FontFile.new()
	gal.data = FileAccess.get_file_as_bytes("res://assets/fonts/Galmuri11-subset.ttf.bin")
	font.fallbacks = [gal]
	var bad: Array[String] = []
	for lang in ["zh", "en", "ja", "es", "cn", "ko"]:
		var d := {}
		if lang != "zh":
			d = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))
		var key := "%s 進行中・到 %s　章 %d"
		for f in F.FESTIVALS:
			var text: String = String(d.get(key, key)) % [d.get(f["name"], f["name"]), "12/31", 999]
			if font.get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x > 600.0:
				bad.append("%s/%s" % [lang, f["name"]])
	check(bad.is_empty(), "祭典按鈕每種語言都放得下（太長：%s）" % ", ".join(bad))


func _test_font_coverage() -> void:
	var fonts: Array[FontFile] = []
	for nm in ["Cubic11-subset", "NotoSansTC-Bold-subset", "NotoSansJP-Bold-subset", "NotoSansSC-Bold-subset", "NotoSansKR-Bold-subset", "Galmuri11-subset"]:
		var f := FontFile.new()
		f.data = FileAccess.get_file_as_bytes("res://assets/fonts/%s.ttf.bin" % nm)
		fonts.append(f)
	var chars := {}
	var files: Array[String] = []
	_gd_files("res://scripts", files)
	for path in files:
		for ch in FileAccess.get_file_as_string(path):
			chars[ch] = true
	for lang in ["en", "ja", "es", "cn", "ko"]:
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))
		for k in d:
			for ch in String(k) + String(d[k]):
				chars[ch] = true
	var missing := ""
	for ch in chars:
		var c := String(ch).unicode_at(0)
		if c < 0x20 or c == 0x7F or ch in FONT_EXEMPT:
			continue
		var ok := false
		for f in fonts:
			if f.has_char(c):
				ok = true
				break
		if not ok:
			missing += String(ch)
	check(missing == "", "所有用到的字都至少有一套字型收錄（缺：%s）" % missing)


func _gd_files(dir: String, out: Array[String]) -> void:
	for f in DirAccess.get_files_at(dir):
		if f.ends_with(".gd"):
			out.append(dir.path_join(f))
	for sub in DirAccess.get_directories_at(dir):
		_gd_files(dir.path_join(sub), out)


## 2026-12-19：森林木匠（每個主題一張木牌、最後一區接結局、送營地擺飾）
func _test_carpenter() -> void:
	var CP = load("res://scripts/core/carpenter.gd")
	var TH = load("res://scripts/core/themes.gd")
	var CI = load("res://scripts/core/cabin_items.gd")
	var ids := []
	var two := true
	for t in TH.count():
		var id := String(TH.info(t)["id"])
		ids.append(id)
		two = two and CP.SIGNS.has(id) and String(CP.SIGNS.get(id, "")).split("\n").size() == 2
	check(two, "每個主題都有木牌、剛好兩句")
	check(CP.pending([], ids, [false, false, false, false, false]) == -1, "還沒全區完成不跳木牌")
	check(CP.pending([], ids, [true, false, false, false, false]) == 0, "第一區完成看第一張木牌")
	check(CP.pending(["region_town"], ids, [true, false, false, false, false]) == -1, "看過的木牌不再跳")
	var all := ids.map(func(i: String) -> String: return "region_" + i)
	var done := [true, true, true, true, true]
	check(CP.pending(all, ids, done) == 4, "改版前就全破的存檔補看最後一張木牌和結局")
	var s := SaveStore.new()
	s.data["seen_intro"].append_array(all)
	CP.finish(s)
	CP.finish(s)
	check(s.owns("carpenter_block") and s.data["cabin"].count("carpenter_block") == 1, "結局送一個木匠的方塊，不會重複")
	check(CP.pending(s.data["seen_intro"], ids, done) == -1, "看過結局就不再跳")
	# 每區最後一關過關後直接帶去看木牌，不會被「下一關」跳過
	var s2 := SaveStore.new()
	for lv in range(1, 20):
		s2.mark_cleared("a", lv, 3)
	check(not CP.due_after(s2, 19) and not CP.due_after(s2, 20), "整區還沒過完不帶去看木牌")
	s2.mark_cleared("a", 20, 3)
	check(CP.due_after(s2, 20) and not CP.due_after(s2, 19), "第 20 關過了就帶去看木牌")
	s2.data["seen_intro"].append("region_town")
	check(not CP.due_after(s2, 20), "看過木牌，重玩第 20 關照常是下一關")
	for lv in range(21, 101):
		s2.mark_cleared("a", lv, 3)
	s2.data["seen_intro"].append("region_castle")
	check(CP.due_after(s2, 100), "第 100 關過了、還沒看結局就帶去看")
	CP.finish(s2)
	check(not CP.due_after(s2, 100), "看過結局不再帶去")
	# 第二批：信、頭目認輸、瓶中信、山頂、結局後來訪（2026-12-19）
	var V = load("res://scripts/core/visitors.gd")
	var CBoss = load("res://scripts/core/chapter_boss.gd")
	var v5 := SaveStore.new()
	var order := []
	for i in 7:
		order.append(V.next_letter(v5, "fox"))
		v5.data["visitors"]["letters"].append({"v": "fox", "k": order[-1], "date": "2026-12-%02d" % (i + 1)})
	check(order == [0, 3, 1, 4, 2, 0, 3], "每隻動物五封信都收過才重複")
	var v3 := SaveStore.new()
	for k in 3:
		v3.data["visitors"]["letters"].append({"v": "owl", "k": k, "date": "2026-12-01"})
	check(V.next_letter(v3, "owl") == 3, "舊存檔收過三封：接著收木匠的新信")
	check(V.today(SaveStore.new(), "2027-01-01")["visitor"] != V.BEAR, "沒看結局木匠不會來")
	var vb := SaveStore.new()
	CP.finish(vb)
	var came := []
	var fresh := 0
	var dup := false
	for i in 60:
		var day := Time.get_date_string_from_unix_time(1798761600 + i * 86400)  # 2027-01-01 起
		var t: Dictionary = V.today(vb, day)
		vb.data["bag"][String(t["arg"])] = 9
		V.deliver(vb, day)
		var r: Dictionary = V.claim(vb, day)
		if String(t["visitor"]) == V.BEAR:
			came.append(i)
			fresh += 1 if bool(r["block"]) else 0
			check(not r["letter"].has("f") and V.letter_text(r["letter"]) != "", "木匠的信有內容、不附小知識")
		elif bool(r["block"]):
			dup = true
	check(came.slice(0, 4) == [0, 5, 10, 15], "看完結局就來，之後每 5 天一次（%s）" % str(came.slice(0, 4)))
	check(fresh == 6 and not dup and V.blocks(vb) == 6 and load("res://scripts/ui/carved_block.gd").MOTIFS.size() == 6 and V.LETTERS[V.BEAR].size() == 6, "六塊小方塊各拿一次，之後不再重複送")
	var wait := SaveStore.new()
	CP.finish(wait)
	check(V.today(wait, "2027-01-01")["visitor"] == V.BEAR and V.today(wait, "2027-01-02")["visitor"] == V.BEAR, "沒完成木匠的委託，牠隔天還會來")
	var lose := {}
	for lv in range(5, 101, 5):
		lose[String(CBoss.of("a", lv).get("lose", ""))] = true
	check(lose.size() == 20 and not lose.has(""), "20 隻頭目各有一句認輸的話")
	var sm := SaveStore.new()
	sm.data["cabin"].erase("bottle")
	check(not CP.summit_due(sm) and not CP.bottle_due(sm), "沒登頂、沒釣到瓶中信：不跳")
	sm.data["expedition"]["best"] = load("res://scripts/core/expedition.gd").FLOORS
	sm.data["cabin"].append("bottle")
	check(CP.summit_due(sm) and CP.bottle_due(sm), "登頂過、有瓶中信：跳一次")
	sm.data["seen_intro"].append_array([CP.SUMMIT_KEY, CP.BOTTLE_KEY])
	check(not CP.summit_due(sm) and not CP.bottle_due(sm), "看過就不再跳")
	var it: Dictionary = CI.find("carpenter_block")
	check(String(it["area"]) == "out" and CI.source(it) == "story" and load("res://scripts/ui/pixel_deco.gd").has("carpenter_block"), "方塊是營地擺飾、不能用金幣買、有像素圖")
	var texts: Array = [CP.NAME, CP.ENDING_GIFT, CP.ENDING_GIFT_DESC, "下一站：%s", "轉過頭", "擺到營地", "商店可以領養新夥伴", "繼續往前走", "主線走完才拿得到"]
	texts.append_array(CP.SIGNS.values())
	texts.append_array(CP.ENDING)
	texts.append_array([CP.BOTTLE, "下山", "木匠的小方塊 %d／6", "擺到營地了"])
	texts.append_array(lose.keys())
	for who in V.LETTERS:
		texts.append_array(V.LETTERS[who])
	for lang in ["en", "ja", "es", "cn", "ko"]:
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))
		var bad := []
		for x in texts:
			if not d.has(x) or String(x).count("\n") != String(d.get(x, "")).count("\n"):
				bad.append(String(x).left(10))
		check(bad.is_empty(), "%s 木匠的字都有翻、行數一樣（缺：%s）" % [lang, ", ".join(bad)])


## 2026-11-26：開場故事三頁、解鎖新功能說明卡（主選單）
func _test_story_unlock_guide() -> void:
	var MM = load("res://scripts/core/onboarding.gd")
	var UL = load("res://scripts/core/unlocks.gd")
	var story: Array = MM.STORY
	var guide: Dictionary = MM.UNLOCK_GUIDE
	check(story.size() == 3 and story.size() == load("res://scripts/ui/intro_scene.gd").BEATS.size(), "開場故事有 3 段，跟動畫對得上")
	for k in UL.REQ:
		check(guide.has(k) and String(guide[k][1]) != "", "解鎖功能「%s」有說明卡" % k)
	var texts: Array[String] = ["下一步", "略過", "新功能：%s", "去看看", "知道了"]
	for pg in story:
		texts.append(String(pg))
	for k in guide:
		texts.append(String(guide[k][1]))
	for lang in ["en", "ja", "es", "cn", "ko"]:
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))
		var miss := []
		for s in texts:
			if not d.has(s):
				miss.append(s.left(12))
		check(miss.is_empty(), "%s 翻譯齊全（缺：%s）" % [lang, ", ".join(miss)])


## 2026-11-26：放上 itch.io 前，電腦瀏覽器的寬視窗維持直式比例
## 2026-11-27 開發者：「頭目跟一般關卡沒有差別」→ 攻擊計量＋頭目技能
func _test_boss_fight() -> void:
	var CB = load("res://scripts/core/chapter_boss.gd")
	check(CB.tick(10.0, 1.0, 30.0) == [9.0, false] and CB.tick(0.5, 1.0, 30.0) == [30.0, true], "攻擊倒數：時間到就攻擊並重新倒數")
	check(CB.attack_seconds(5) == 10.0 and CB.attack_seconds(10) == 10.0 and CB.attack_seconds(70) == 3.0 and CB.attack_seconds(65) == 3.0, "第 5 關 10 秒、第 70 關 3 秒，小頭目跟後面 5 關的頭目一樣")
	var sec_ok := true
	for n in range(15, 101, 5):
		sec_ok = sec_ok and CB.attack_seconds(n) <= CB.attack_seconds(n - 5)
	check(sec_ok, "越後面的頭目倒數越短（不會變長）")
	for n in range(10, 101, 10):
		var base := LevelLib.load_level("a", n)
		var lv: Dictionary = CB.prepare(base, n)
		check(JSON.stringify(lv) == JSON.stringify(CB.prepare(base, n)), "第 %d 關頭目關每次加裝結果相同" % n)
		var sv := ASolver.new()
		sv.setup(lv)
		check(sv.replay_ok(lv["solution"]), "第 %d 關頭目關加裝技能後照解可過關" % n)
		if n >= 20:
			var sp := 0
			for b in lv["blocks"]:
				if b.size() > 4 and int(b[4]) in [ABoard.Kind.TIED, ABoard.Kind.BOMB, ABoard.Kind.CHAMELEON]:
					sp += 1
			check(sp > 0, "第 %d 關頭目帶了自己的特殊方塊（%d 塊）" % [n, sp])


## 2026-11-27：第 1 關引導原本照內建解先點兩塊棕色，前兩下看不到消除
## 2026-11-27：檢查「萬能攻略」用的聰明自動玩家（tools/smart_player.gd 跑 70 關）
func _test_smart_play() -> void:
	var SP = load("res://scripts/core/smart_play.gd")
	var lv := LevelLib.load_level("a", 1)
	var sp = SP.new()
	sp.setup(lv)
	var r1: Dictionary = sp.win_rate(20, 5)
	check(r1 == sp.win_rate(20, 5), "同一個種子結果相同")
	check(float(r1["win"]) == 1.0, "第 1 關聰明玩家每次都過（%.2f）" % float(r1["win"]))
	var lv2 := LevelLib.load_level("a", 33)
	var sp2 = SP.new()
	sp2.setup(lv2)
	var sv := ASolver.new()
	sv.setup(lv2)
	check(float(sp2.win_rate(30, 5)["win"]) >= sv.random_win_rate(30, 5), "聰明玩家至少不比隨機差")


func _test_ftue_plan() -> void:
	var FP = load("res://scripts/core/ftue_plan.gd")
	var lv := LevelLib.load_level("a", 1)
	var order: Array = FP.teach_order(lv)
	var bd := ABoard.new()
	bd.load_level(lv)
	check(order.size() == bd.block_count(), "教學順序涵蓋全部方塊（%d 塊）" % bd.block_count())
	var c0 := bd.current_color(int(order[0]))
	var all_free := true
	for k in 3:
		all_free = all_free and bd.can_exit(int(order[k])) and bd.current_color(int(order[k])) == c0
	check(all_free, "前三下是一開始就能滑出的同色方塊")
	for k in 3:
		bd.tap(int(order[k]))
	check(bd.buffer.is_empty() and bd.remaining() == bd.block_count() - 3, "第三下就消除（托盤清空）")
	var sv := ASolver.new()
	sv.setup(lv)
	check(sv.replay_ok(order), "照教學順序一路點下去會過關、托盤消光")
	var again: Array = FP.teach_order(lv)
	check(again == order, "教學順序每次都一樣")
	# 2026-12-18 連擊教學：第一次消除後點指定的一塊 → 整串三塊滑出、連擊 ×2，之後還過得了關
	var les: int = FP.train_lesson(lv, order)
	check(les >= 0, "第 1 關找得到連擊教學用的一串")
	var cb := ABoard.new()
	cb.load_level(lv)
	cb.train_exit = true
	for k in 3:
		cb.tap(int(order[k]))
	var cr: Dictionary = cb.tap(les)
	check((cr.get("more", []) as Array).size() == 2 and int(cr["streak"]) == 2 and cb.buffer.is_empty(), "連擊教學：一下滑出三塊、連擊 ×2、托盤清空")
	check(bool(sv.solve_from(cb, 300000)["solvable"]), "連擊教學之後還是過得了關")


## 2026-11-26：音樂原本佔網頁版包體八成以上（53 MB），壓成約 64 kbps OGG
func _test_music_size() -> void:
	var total := 0
	var n := 0
	var all_ogg := true
	for f in DirAccess.get_files_at("res://audio/music"):
		if not f.ends_with(".bin"):
			continue
		n += 1
		all_ogg = all_ogg and f.ends_with(".ogg.bin")
		total += FileAccess.get_file_as_bytes("res://audio/music/" + f).size()
	print("    音樂 %d 首，合計 %.1f MB" % [n, total / 1048576.0])
	check(n >= 18 and all_ogg, "音樂檔都是 OGG（主畫面、遊戲中、每日挑戰也是）")
	check(total < 30 * 1048576, "音樂合計 30 MB 以下")


func _test_aspect() -> void:
	var U = load("res://scripts/core/screen_fit.gd")
	check(not U.wide_window(Vector2(1080, 2400)), "手機直式（1080×2400）照舊延伸")
	check(not U.wide_window(Vector2(450, 800)), "itch.io 嵌入框（450×800）照舊延伸")
	check(not U.wide_window(Vector2(1100, 1280)), "寬一點的直式（平板 1100×1280）照舊延伸")
	check(U.wide_window(Vector2(1920, 1080)), "電腦全螢幕（1920×1080）維持直式、左右留邊")
	check(U.wide_window(Vector2(1024, 768)), "橫放平板（1024×768）維持直式")


## 2026-11-27 itch 試玩回饋：頭目夥伴（打倒才上架）、第一次完美通關耗時排行、第 20 關難度、商店提早
func _test_itch_feedback_1127() -> void:
	var PR = load("res://scripts/core/products.gd")
	var CB = load("res://scripts/core/chapter_boss.gd")
	var CV = load("res://scripts/ui/cabin_view.gd")
	# 每個頭目（含小頭目）都有一隻頭目夥伴：名字一樣、畫同一種動物、打倒前不能買
	var s := SaveStore.new()
	s.data["gold"] = 999999
	for lv in range(5, 101, 5):
		var b: Dictionary = CB.of("a", lv)
		var found := {}
		for p in PR.PETS:
			if int(p.get("boss", 0)) == lv:
				found = p
		check(not found.is_empty() and String(found["name"]) == String(b["name"]), "第 %d 關頭目有頭目夥伴" % lv)
		if found.is_empty():
			continue
		var id := String(found["id"])
		check(String(CV.PET_KIND.get(id, "")) == String(b["kind"]), "頭目夥伴 %s 畫成頭目的動物" % id)
		check(int(found["price_gold"]) >= 5000, "頭目夥伴是大額金幣商品")
		check(not PR.can_buy(s, id) and not PR.boss_pet_open(s, id), "沒打倒第 %d 關頭目時不能買" % lv)
		s.mark_cleared("a", lv, 3)
		check(PR.boss_pet_open(s, id) and PR.can_buy(s, id), "打倒第 %d 關頭目後可以買" % lv)
	check(PR.buy_with_gold(s, "pet_boss_fox") and PR.owns(s, "pet_boss_fox"), "可以用金幣買頭目夥伴")
	# 第一次完美通關耗時：只記第一次、存檔往返
	var t := SaveStore.new()
	check(t.perfect_time("a", 12) == -1, "沒完美過時沒有耗時")
	check(t.record_perfect_time("a", 12, 65432), "第一次完美記下耗時")
	check(not t.record_perfect_time("a", 12, 30000) and t.perfect_time("a", 12) == 65432, "之後再完美不覆蓋第一次的耗時")
	var rt := SaveStore.new()
	check(rt.from_json(t.to_json()) and rt.perfect_time("a", 12) == 65432, "完美耗時存檔往返")
	var old := SaveStore.new()
	var oj: Dictionary = JSON.parse_string(old.to_json())
	oj.erase("perfect_ms")
	var ob := SaveStore.new()
	check(ob.from_json(JSON.stringify(oj)) and ob.perfect_time("a", 1) == -1 and ob.record_perfect_time("a", 1, 1000), "舊存檔沒有耗時欄位也能記")
	# 模擬排行榜：只收第一次
	var path := "user://test_level_times.json"
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	var lb := MockLeaderboard.new(path)
	check(lb.load_level_times("a:3")["entries"].is_empty(), "還沒上傳時關卡排行榜是空的")
	lb.submit_level_time("a:3", 42100)
	lb.submit_level_time("a:3", 12000)
	var r: Dictionary = lb.load_level_times("a:3")
	check(r["entries"].size() == 1 and int(r["me"]["ms"]) == 42100, "關卡排行榜只算第一次完美的耗時")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	check(load("res://scripts/core/leaderboard_service.gd").time_text(83450) == "1:23.4", "耗時顯示到 0.1 秒")
	# 第 20 關（開發者：過難）：聰明玩家過關率要在 50% 以上
	var d20 := LevelLib.load_level("a", 20)
	check(float(d20.get("metrics", {}).get("smart_win_rate", 0.0)) >= 0.5, "第 20 關聰明玩家過關率 ≥ 50%%（%.2f）" % float(d20.get("metrics", {}).get("smart_win_rate", 0.0)))
	# 商店過第 2 關就開
	var u := SaveStore.new()
	u.mark_cleared("a", 1, 3)
	u.mark_cleared("a", 2, 3)
	check(load("res://scripts/core/unlocks.gd").is_open(u, "store"), "過 2 關就能進商店")


## 2026-11-27 Supabase 排行榜：不連網路，只測純資料的部分
func _test_supabase_pure() -> void:
	var SC = load("res://scripts/core/supabase_client.gd")
	var SL = load("res://scripts/core/supabase_leaderboard.gd")
	var OC = load("res://scripts/core/online_config.gd")
	# 暱稱代號：同一個 id 永遠一樣、格式符合伺服器檢查、能顯示
	var n1: String = SC.name_code("11111111-2222-3333-4444-555555555555")
	check(n1 == SC.name_code("11111111-2222-3333-4444-555555555555"), "同一個訪客身分暱稱固定")
	var re := RegEx.create_from_string("^n:[0-9]{1,2}:[0-9]{1,2}:[0-9]{1,2}$")
	check(re.search(n1) != null, "暱稱代號符合資料表的格式檢查（%s）" % n1)
	var shown: String = SC.display_name(n1)
	check(shown != "" and shown != "玩家" and not shown.begins_with("n:"), "暱稱代號能顯示成名字（%s）" % shown)
	check(SC.display_name("<script>") == "玩家" and SC.display_name("n:99:0:1") == "玩家", "看不懂的代號顯示「玩家」")
	# 登入回應與權杖到期
	var s: Dictionary = SC.parse_session({"access_token": "a", "refresh_token": "r", "expires_in": 3600, "user": {"id": "u1"}}, 1000.0)
	check(s["user_id"] == "u1" and is_equal_approx(float(s["expires_at"]), 4600.0), "解析登入回應")
	check(SC.session_valid(s, 2000.0) and not SC.session_valid(s, 4580.0), "權杖快到期前 60 秒就換新")
	check(SC.parse_session({"error": "x"}, 0.0).is_empty() and SC.parse_session(null, 0.0).is_empty(), "登入失敗回傳空的")
	# 排行回應解析
	var b: Dictionary = SL.parse_board({"entries": [{"rank": 1, "name": n1, "ms": 61234, "me": false}, {"rank": 2, "name": "n:0:0:7", "ms": 70000, "me": true}],
		"me": {"rank": 2, "ms": 70000}, "total": 37})
	check(b["entries"].size() == 2 and int(b["entries"][0]["ms"]) == 61234 and String(b["entries"][0]["name"]) == shown, "解析排行（名字換成目前語言）")
	check(int(b["me"]["rank"]) == 2 and int(b["total"]) == 37 and bool(b["entries"][1]["me"]), "解析自己的名次與總人數")
	check(SL.parse_board({"entries": [], "me": null, "total": 0})["me"].is_empty(), "沒有成績時自己的名次是空的")
	check(not SL.parse_board({"entries": [{"rank": 1, "name": "n:2:9:15", "ms": 19696, "me": null}], "me": null, "total": 1})["entries"][0]["me"], "沒登入讀時 me 是 null 也能解析")
	check(bool(SL.parse_board("oops").get("offline", false)), "回應格式不對時當作離線")
	# 設定：沒填就不連線
	check(OC.ready() == (OC.SUPABASE_URL != "" and OC.SUPABASE_KEY != ""), "有填網址和金鑰才連線")
	check(not OC.SUPABASE_KEY.contains("service_role") and not OC.SUPABASE_KEY.begins_with("sb_secret_"), "遊戲裡不能放 service_role／secret 金鑰")
	# 資料表 SQL 的格式檢查跟遊戲端一致
	var sql := FileAccess.get_file_as_string("res://docs/supabase/schema.sql")
	check(sql.contains("ms between 3000 and 3600000") and sql.contains("'^n:[0-9]{1,2}:[0-9]{1,2}:[0-9]{1,2}$'"), "資料表的檢查條件跟遊戲端一致")

func _test_portal_save() -> void:
	var PS = load("res://scripts/core/portal_save.gd")
	var SS = load("res://scripts/core/save_store.gd")
	check(PS.decide(null) == "push", "雲端沒存檔 → 推本機的上去")
	check(PS.decide("") == "push", "雲端是空字串 → 推本機的")
	check(PS.decide("壞掉的{") == "push", "雲端內容壞掉 → 不採用，推本機的")
	var s = SS.new()
	s.add_gold(123)
	check(PS.decide(s.to_json()) == "adopt", "雲端有正常存檔 → 用雲端的")
	var t = SS.new()
	check(t.from_json(s.to_json()) and t.data["gold"] == s.data["gold"], "雲端存檔讀回來金幣一樣")
	var cfg := FileAccess.get_file_as_string("res://export_presets.cfg")
	check("loadSave" in cfg and "storeSave" in cfg and "data.setItem('bf_save'" in cfg, "CrazyGames 匯出設定的橋接有存讀檔")

func _test_level_limits() -> void:
	var SL = load("res://scripts/core/supabase_leaderboard.gd")
	var sql := FileAccess.get_file_as_string("res://docs/supabase/level_limits.sql")
	check(sql != "", "有 docs/supabase/level_limits.sql")
	# 表要跟目前的關卡一致（關卡改了忘記重跑 tools/supabase_limits.py 會在這裡抓到）
	var bad := []
	for m in ["a", "h", "p"]:
		var n := 1
		while FileAccess.file_exists("res://levels/%s/level_%03d.json" % [m, n]):
			var d = JSON.parse_string(FileAccess.get_file_as_string("res://levels/%s/level_%03d.json" % [m, n]))
			var want := maxi(3000, (d["blocks"] as Array).size() * 170)
			if not ("('%s:%d', %d)" % [m, n, want]) in sql:
				bad.append("%s:%d" % [m, n])
			n += 1
	check(bad.is_empty(), "每關下限都在表裡且是最新的（要重跑 tools/supabase_limits.py：%s）" % [bad.slice(0, 5)])
	check("level_limits l" in sql and "ms >= l.min_ms" in sql, "上傳規則有檢查下限")
	check(SL.rejected({"code": 403, "data": {"code": "42501"}}), "規則不收 → 不再重傳")
	check(not SL.rejected({"code": 401, "data": {"code": "PGRST301"}}), "登入過期不算不收（之後還要重傳）")
	check(not SL.rejected({"code": 0, "data": null}), "連不上不算不收")
	check(SL.error_code({"code": 0, "result": 0}, {"code": 401, "result": 0}) == "0/401", "連不上時的錯誤代碼：登入讀取/直接讀取")
	check(SL.error_code({"code": 200, "result": 7}, {"code": 200}) == "200.7/200", "Godot 端出錯時加上結果碼")

## 2026-11-28 數據紀錄（不連網路）
func _test_analytics() -> void:
	var AN = load("res://scripts/core/analytics.gd")
	var e: Dictionary = AN.make("win", "abcdefghijk", 12, -5, 0, "android", "1.0.0", 1764316800.0)
	check(e["mode"] == "abcdefgh" and e["value"] == 0 and e["level"] == 12 and String(e["client_at"]).ends_with("Z"), "事件欄位會裁成資料表允許的範圍")
	var path := "user://test_events_queue.json"
	if FileAccess.file_exists(path):
		DirAccess.remove_absolute(path)
	var a = AN.new(null, "test", "1", path)
	a.track("win", "a", 3, 1000)
	a.track("nope", "a", 3, 1000)
	check(a.queue.size() == 1, "不認得的事件種類不記")
	var b = AN.new(null, "test", "1", path)
	check(b.queue.size() == 1 and b.queue[0]["kind"] == "win", "連不上時事件存在本機，下次啟動還在")
	check(not ".0" in JSON.stringify(b.queue), "存在本機的事件讀回來，送出時數字還是整數（伺服器不收 0.0）")
	# 2026-12-25 教學步驟與程式錯誤：新種類自己一批，伺服器還沒更新時不連累過關紀錄
	b.track("step", "a", 1, 500, 3)
	b.track("step", "a", 1, 900, 4)
	b.track_error("字".repeat(400), "a", 7)
	b.track("open")
	check(AN.batch_size(b.queue) == 1 and AN.batch_size(b.queue.slice(1)) == 2 and AN.batch_size(b.queue.slice(3)) == 1, "過關、教學、錯誤分開送")
	check(b.queue[3]["msg"].length() == AN.MSG_MAX and b.queue[3]["level"] == 7 and not b.queue[1].has("msg"), "錯誤訊息有截短、記得第幾關，其他事件沒有這一欄")
	var EW = load("res://scripts/core/error_watch.gd")
	check(EW.describe("_ready", "res://scripts/ui/a.gd", 12, "Invalid call 'x' in base 'Nil'.", "", Logger.ERROR_TYPE_SCRIPT) == "Invalid call 'x' in base 'Nil'. @ a.gd:12 _ready", "腳本錯誤寫成一行")
	check(EW.describe("f", "core/x.cpp", 1, "", "Cannot connect", Logger.ERROR_TYPE_ERROR) == "" and EW.describe("f", "res://a.gd", 1, "w", "", Logger.ERROR_TYPE_WARNING) == "", "引擎雜訊、警告不收")
	check(EW.describe("push_error", "core/variant/variant_utility.cpp", 1, "", "存檔寫不進去", Logger.ERROR_TYPE_ERROR).begins_with("存檔寫不進去"), "自己 push_error 的要收")
	check(EW.describe("f", "core/x.cpp", 1, "", "Failed loading \"res://a.png\" for \"小明\"", Logger.ERROR_TYPE_ERROR).begins_with("Failed loading \"res://a.png\" for \"…\""), "自己的檔案讀不到要收；引號裡的其他字拿掉")
	for i in AN.MAX_QUEUE + 20:
		b.track("open")
	check(b.queue.size() == AN.MAX_QUEUE, "最多留 %d 筆" % AN.MAX_QUEUE)
	DirAccess.remove_absolute(path)
	var sql := FileAccess.get_file_as_string("res://docs/supabase/events.sql")
	var ok := true
	for k in AN.KINDS:
		ok = ok and ("'%s'" % k) in sql
	check("client_at, msg)" in sql, "events.sql 收錯誤訊息")
	for col in e:
		ok = ok and (col + ",") in sql.substr(sql.find("grant insert"), 120) or col == "client_at"
	check(ok and "with check (user_id = auth.uid())" in sql, "events.sql 的種類、欄位和遊戲送的一樣，只能新增自己的")


## 2026-12-25 寫信給木匠（回饋單）：伺服器規則在 prototypes/83-pinball-mint/supabase/feedback.sql，那邊另有測試
func _test_feedback() -> void:
	var F = load("res://scripts/core/feedback.gd")
	var r: Dictionary = F.make("zh", "1.1.0", 12, {"好玩嗎": "很好玩"}, "  " + "字".repeat(80), " ")
	check(r["p_game"] == "camp" and String(r["p_stuck"]).length() == 60 and r["p_wish"] == "" and r["p_progress"] == "過了 12 關", "字數裁到伺服器收得下，前後空白拿掉")
	var re := RegEx.create_from_string("^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$")
	check(re.search(r["p_id"]) != null and F.uuid() != F.uuid(), "每張編號不同、格式正確")
	var path := "user://test_feedback_queue.json"
	if FileAccess.file_exists(path):
		DirAccess.remove_absolute(path)
	F.add(r, path)
	check(F.has(r["p_id"], path) and JSON.stringify(F.queue(path)[0]) == JSON.stringify(r), "寄不出去時留在手機，讀回來一樣")
	for i in F.MAX_QUEUE + 5:
		F.add(F.make("zh", "1", i, {}, "", ""), path)
	check(F.queue(path).size() == F.MAX_QUEUE and not F.has(r["p_id"], path), "最多留 %d 張，舊的先丟" % F.MAX_QUEUE)
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string("{壞掉")
	f.close()
	check(F.queue(path).is_empty(), "檔案壞掉當作沒有")
	DirAccess.remove_absolute(path)
	var mp := "user://test_feedback_mail.json"
	if FileAccess.file_exists(mp):
		DirAccess.remove_absolute(mp)
	check(F.unread(mp).is_empty() and F.last_reply(mp).is_empty() and F.waiting(mp).is_empty(), "沒寄過信：沒有回信也不用去問")
	var r2: Dictionary = F.make("zh", "1", 1, {}, "", "貓咪")
	F.remember(r, mp)
	F.remember(r2, mp)
	check(F.waiting(mp) == [r["p_id"], r2["p_id"]], "記得寄出的編號，之後拿去問回信")
	F.take_replies({r["p_id"]: "謝謝", "別人的編號": "不是你的"}, mp)
	check(F.unread(mp)["reply"] == "謝謝" and F.unread(mp)["said"] == r["p_stuck"] and F.waiting(mp) == [r2["p_id"]] and F.mails(mp).size() == 2, "領到回信；沒回的下次再問")
	F.mark_seen(r["p_id"], mp)
	check(F.unread(mp).is_empty() and F.last_reply(mp)["reply"] == "謝謝", "看過就不算新的，還能再看")
	F.take_replies(null, mp)
	F.take_replies([1], mp)
	F.take_replies({r2["p_id"]: null}, mp)
	check(F.waiting(mp) == [r2["p_id"]], "伺服器回奇怪的東西當作沒回信")
	F._save([{"id": "a", "at": 1, "said": "", "reply": "", "seen": false}], mp, 20)
	check(F.waiting(mp).is_empty(), "超過 90 天就不再問")
	DirAccess.remove_absolute(mp)
	check(F.settled({"ok": true, "code": 200, "data": "ok"}) and F.settled({"ok": false, "code": 400, "data": null}), "收到了、內容不合規定：不留")
	check(not F.settled({"ok": true, "code": 200, "data": "busy"}) and not F.settled({"ok": false, "code": 404, "data": {}}) and not F.settled({"ok": false, "code": 0, "data": null}), "太忙、還沒建表、斷線：留著")
	var words: Array = F.FILL.duplicate()
	words.append_array(["木匠回信了。", "你寫的：%s", "收下", "看回信"])
	for q in F.ASK:
		words.append(q[1])
		words.append_array(q[2])
	for lang in ["en", "ja", "es", "cn", "ko"]:
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))
		check(words.all(func(w: String) -> bool: return d.has(w)), "%s：題目和選項都有翻" % lang)


## 2026-11-28 新手見面禮
func _test_welcome_gift() -> void:
	var WG = load("res://scripts/core/welcome_gift.gd")
	var SS = load("res://scripts/core/save_store.gd")
	var P = load("res://scripts/core/products.gd")
	var s = SS.new()
	var g0: int = s.gold()
	check(WG.can_claim(s, "2026-12-01") and not WG.claim(s, "2026-12-01").is_empty(), "第一天可以領")
	check(s.gold() == g0 + 300 and not WG.can_claim(s, "2026-12-01") and WG.claim(s, "2026-12-01").is_empty(), "同一天不能領第二次")
	check(WG.can_claim(s, "2026-12-05"), "不必連續：隔幾天回來領下一份")
	WG.claim(s, "2026-12-05")
	var r3: Dictionary = WG.claim(s, "2026-12-06")
	check(r3.get("pet", "") == "pet_rabbit" and P.owns(s, "pet_rabbit"), "第三天送小兔子")
	check(not WG.can_claim(s, "2026-12-07") and WG.claimed(s) == 3, "三天領完就沒有了")
	var s2 = SS.new()
	P.give(s2, "pet_rabbit")
	WG.claim(s2, "a")
	WG.claim(s2, "b")
	var g2: int = s2.gold()
	var r: Dictionary = WG.claim(s2, "c")
	check(not r.has("pet") and s2.gold() == g2 + 300 + WG.PET_DUP_GOLD and int(r["gold"]) == 300 + WG.PET_DUP_GOLD, "已經有小兔子：改送金幣（只加一次）")


## 2026-11-28 玩家自訂名字：遊戲端規則、和伺服器 SQL 用同一份字表、字型都有收錄
func _test_player_name() -> void:
	var PN = load("res://scripts/core/player_name.gd")
	var NC = load("res://scripts/core/name_chars.gd")
	var SC = load("res://scripts/core/supabase_client.gd")
	var SL = load("res://scripts/core/supabase_leaderboard.gd")
	check(PN.clean("  小  松果 ") == "小 松果", "去掉頭尾空白、連續空白變一個")
	check(PN.check("勇敢的松果") == "" and PN.check("Ayun_07") == "" and PN.check("ねこ") == "", "中英日文字、數字、底線可以用")
	check(PN.check("") == "empty" and PN.check(" _ ") == "empty", "空的或只有符號不行")
	check(PN.check("一二三四五六七八九十一") == "long", "超過 %d 個字不行" % NC.MAX_LEN)
	check(PN.check("a<b") == "chars" and PN.check("n:1:2:3") == "chars" and PN.check("😀") == "chars", "符號、表情、冒號（自動暱稱代號用）不行")
	check(PN.check("龘") == "chars", "字型沒收錄的罕見字不行（會顯示成空白框）")
	check(SC.display_name("勇敢的松果") == "勇敢的松果", "自訂名字原樣顯示")
	check(SC.display_name("<b>x</b>") == "玩家", "不合規則的名字不顯示")
	for r in ["empty", "long", "chars", "banned", "wait", "offline"]:
		check(PN.reason_text(r) != "", "原因 %s 有說明" % r)
	check(SL.parse_set_name({"ok": true, "data": {"ok": false, "reason": "banned"}}, "x") == {"ok": false, "reason": "banned", "name": "x"}, "伺服器不收：帶回原因")
	check(SL.parse_set_name({"ok": false, "code": 0, "data": null}, "x")["reason"] == "offline", "連不上 → offline")
	check(SL.parse_set_name({"ok": true, "data": {"ok": true, "reason": "", "name": "a b"}}, "a  b")["name"] == "a b", "成功時用伺服器整理過的名字")
	# 刪除線上紀錄（2026-12-09）
	check(SL.parse_delete({"ok": true, "code": 200, "data": {"ok": true}})["ok"], "刪除成功")
	check(SL.parse_delete({"ok": false, "code": 0, "data": null})["reason"] == "offline", "刪除：連不上 → offline")
	check(SL.parse_delete({"ok": false, "code": 404, "data": {"code": "PGRST202"}})["reason"] == "server", "刪除：伺服器沒裝函式 → server")
	var sc = load("res://scripts/core/supabase_client.gd").new("https://x.invalid", "k", null, "user://test_supabase_session.json")
	sc.session = {"refresh_token": "r", "user_id": "u"}
	sc._store({"access_token": "a", "refresh_token": "r", "expires_in": 3600, "user": {"id": "u"}})
	check(sc.has_account() and FileAccess.file_exists("user://test_supabase_session.json"), "刪除前：有訪客身分")
	sc.forget_session()
	check(not sc.has_account() and not FileAccess.file_exists("user://test_supabase_session.json"), "刪除後：訪客身分與存檔都清掉")
	# Google Play 付款回應（2026-12-09）
	var PB = load("res://scripts/core/play_billing.gd")
	var Pr = load("res://scripts/core/products.gd")
	for id in Pr.LAUNCH_IAP:
		check(PB.is_consumable(id) != bool(Pr.find(id).get("once", false)), "付款：%s 不是永久就是消耗型" % id)
	check(PB.parse_prices({"response_code": 0, "product_details": [{"product_id": "no_ads", "one_time_purchase_offer_details_list": [{"formatted_price": "$4.99"}]}]}) == {"no_ads": "$4.99"}, "付款：讀在地價格")
	check(PB.parse_prices({"response_code": 6}).is_empty(), "付款：查價失敗不給價格")
	var buy := {"purchase_token": "t1", "purchase_state": 1, "product_ids": ["coins_m"], "is_acknowledged": false}
	check(PB.plan(buy, []) == {"deliver": ["coins_m"], "token": "t1", "consume": true, "acknowledge": false}, "付款：金幣袋發放並消耗")
	check(PB.plan(buy, ["t1"])["deliver"].is_empty() and PB.plan(buy, ["t1"])["consume"], "付款：發過的不再發，但還是補消耗")
	var perm := {"purchase_token": "t2", "purchase_state": 1, "product_ids": ["no_ads"], "is_acknowledged": false}
	check(PB.plan(perm, [])["acknowledge"] and not PB.plan(perm, [])["consume"], "付款：永久商品要確認、不消耗")
	perm["is_acknowledged"] = true
	check(not PB.plan(perm, [])["acknowledge"], "付款：已確認的不重複確認")
	check(PB.plan({"purchase_token": "t3", "purchase_state": 2, "product_ids": ["pass"]}, [])["deliver"].is_empty(), "付款：等待付款中的不發放")
	var toks := []
	for i in 205:
		toks = PB.remember(toks, "k%d" % i)
	check(toks.size() == PB.MAX_TOKENS and toks[-1] == "k204", "付款：憑證只留最近 200 筆")
	var AC = load("res://scripts/core/ad_config.gd")
	check(AC.unit("rewarded", true) == AC.TEST_REWARDED and AC.unit("interstitial", true) == AC.TEST_INTERSTITIAL, "廣告：除錯版一律用測試廣告")
	# 伺服器 SQL 跟遊戲用同一份字表（字型重建後忘記重跑 tools/supabase_names.py 會在這裡抓到）
	var sql := FileAccess.get_file_as_string("res://docs/supabase/player_names.sql")
	check(("strpos('%s', ch)" % NC.CHARS) in sql, "player_names.sql 的字表和 name_chars.gd 一樣")
	check(("between 1 and %d" % NC.MAX_LEN) in sql and "security definer" in sql and "coalesce(pn.name, t.name)" in sql, "SQL 有長度限制、改名函式、排行榜用自訂名字")
	var fonts: Array[FontFile] = []
	for nm in ["NotoSansTC-Bold-subset", "NotoSansJP-Bold-subset", "NotoSansSC-Bold-subset"]:
		var f := FontFile.new()
		f.data = FileAccess.get_file_as_bytes("res://assets/fonts/%s.ttf.bin" % nm)
		fonts.append(f)
	var miss := ""
	for ch in String(NC.CHARS).replace(" ", ""):
		var ok := false
		for f in fonts:
			if f.has_char(ch.unicode_at(0)):
				ok = true
				break
		if not ok:
			miss += ch
	check(miss == "", "名字能用的字字型都有收錄（缺：%s）" % miss)

func _test_guide_pace() -> void:
	var OB = load("res://scripts/core/onboarding.gd")
	var SS = load("res://scripts/core/save_store.gd")
	check(OB.guide_plan([], 3, -1)["popup"] == "", "沒有新功能就不跳")
	var p1: Dictionary = OB.guide_plan(["cabin"], 1, -1)
	check(p1["popup"] == "cabin" and p1["dots"].is_empty(), "第一次解鎖照常跳卡")
	var p2: Dictionary = OB.guide_plan(["store"], 2, 1)
	check(p2["popup"] == "" and p2["dots"] == ["store"], "上一張才隔 1 關：不跳，亮紅點")
	var p3: Dictionary = OB.guide_plan(["store", "gallery"], 3, 1)
	check(p3["popup"] == "store" and p3["dots"] == ["gallery"], "隔 2 關：只跳一張，其他亮紅點")
	# 實際模擬新玩家前 7 關：每關回主頁最多一張，總共跳的張數比解鎖的功能少
	var st = SS.new()
	var shown := []
	for lv in range(1, 8):
		st.mark_cleared("a", lv, 3)
		var plan: Dictionary = OB.guide_plan(OB.pending_guides(st), lv, int(st.data["guide_last"]))
		if plan["popup"] != "":
			shown.append(plan["popup"])
			st.data["seen_intro"].append("unlock_" + String(plan["popup"]))
			st.data["guide_last"] = lv
	check(shown.size() <= 4 and shown[0] == "cabin", "前 7 關跳卡不超過 4 張、第一張是小木屋（實際：%s）" % [shown])
	# 2026-12-01 步調放慢：只有營地和商店會跳卡，其他只亮紅點
	check(shown == ["cabin", "store"], "前 7 關只跳營地和商店兩張（實際：%s）" % [shown])
	var p4: Dictionary = OB.guide_plan(["gallery"], 5, -1)
	check(p4["popup"] == "" and p4["dots"] == ["gallery"], "圖鑑不跳卡，只亮紅點")
	var p5: Dictionary = OB.guide_plan(["gallery", "store"], 5, -1)
	check(p5["popup"] == "store" and p5["dots"] == ["gallery"], "商店排在後面也會跳卡")
	check(not OB.pending_guides(st).is_empty(), "沒跳到的功能還在等玩家點紅點")
	var old = SS.new()
	for lv in range(1, 31):
		old.mark_cleared("a", lv, 3)
	old.data["unlocked"] = ["cabin", "store"]
	check(OB.pending_guides(old).is_empty(), "早就過很多關的舊存檔不補介紹")
	# 遊戲說明（2026-11-30）：每個會解鎖的功能都有說明；順序表跟資料一致；第一次打開只跳一次
	var Unl = load("res://scripts/core/unlocks.gd")
	var miss := []
	for k in Unl.REQ:
		if not OB.HELP.has(k):
			miss.append(k)
	check(miss.is_empty(), "每個解鎖功能都有遊戲說明（缺：%s）" % [miss])
	check(OB.HELP_ORDER.size() == OB.HELP.size() and OB.HELP_ORDER.all(func(k): return OB.HELP.has(k)), "遊戲說明頁的順序表包含所有主題")
	var hs = SS.new()
	check(OB.take_help(hs, "cabin") and not OB.take_help(hs, "cabin"), "說明卡第一次打開跳、第二次不跳")
	check(not OB.take_help(hs, "沒有這個"), "沒有說明的主題不跳")
	var untr := []
	for lang in ["en", "ja", "es", "ko"]:
		var tbl: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/%s.json" % lang))
		for k in OB.HELP:
			for txt in [String(OB.HELP[k][1]), String(OB.HELP[k][2]), String(OB.HELP[k][3])]:
				if not tbl.has(txt):
					untr.append(lang + ":" + txt.left(6))
	check(untr.is_empty(), "遊戲說明都有英日西韓翻譯（缺：%s）" % [untr])
	# 2026-12-14 開發者：文字太多 → 跳出來的說明卡只給一句話，完整說明留在設定
	var short_bad := []
	for k in OB.HELP:
		var one := String(OB.HELP[k][3]) if OB.HELP[k].size() > 3 else ""
		if one == "" or "\n" in one or one.length() > 22:
			short_bad.append(k)
	check(short_bad.is_empty(), "每張說明卡都有一句話版（22 字內、不換行）（不合：%s）" % [short_bad])


## 2026-12-01 開發者：過關讓營地長出東西；主線難度以「卡一下、想通、過關」為主
func _test_camp_growth_and_band() -> void:
	var CG = load("res://scripts/core/camp_growth.gd")
	var PG = load("res://scripts/ui/pixel_growth.gd")
	var Th = load("res://scripts/core/themes.gd")
	var bad_spr := []
	var bad_name := []
	var kinds: Array = CG.BIG.duplicate()
	for grp in CG.SMALL:
		kinds.append_array(grp)
	for k in kinds:
		if not PG.SPR.has(k):
			bad_spr.append(k)
			continue
		var rows: Array = PG.SPR[k]
		for r in rows:
			if String(r).length() != String(rows[0]).length():
				bad_spr.append(k)
				break
		if not CG.NAMES.has(k):
			bad_name.append(k)
	check(bad_spr.is_empty(), "每種長出來的東西都有像素圖、每排一樣寬（有問題：%s）" % [bad_spr])
	check(bad_name.is_empty(), "每種長出來的東西都有名字（缺：%s）" % [bad_name])
	check(CG.SMALL.size() >= Th.count() and CG.BIG.size() >= Th.count(), "每個主題都有自己會長的東西")
	var in_house := []
	var out_range := []
	for lv in range(1, 101):
		var p: Vector2 = CG.spot(lv)
		if p.x < CG.HOUSE_X and p.y < CG.HOUSE_Y:
			in_house.append(lv)
		if p.x < 0.0 or p.x > 1.0 or p.y < CG.Y_MIN or p.y > CG.Y_MAX:
			out_range.append(lv)
	check(in_house.is_empty() and out_range.is_empty(), "長的位置都在草地上、不擋小木屋（%s %s）" % [in_house, out_range])
	check(CG.kind_of(37) == CG.kind_of(37) and CG.spot(37) == CG.spot(37), "同一關每次長一樣的東西、同一個位置")
	check(CG.kind_of(10) == CG.BIG[0] and CG.kind_of(30) == CG.BIG[1], "頭目關長大的")
	check(CG.kind_of(25) in CG.SMALL[1], "長什麼跟著主題（第 25 關是森林花園）")
	var lst: Array = CG.list([5, 1, 30, 12])
	var sorted_ok := true
	for i in range(1, lst.size()):
		if (lst[i]["pos"] as Vector2).y < (lst[i - 1]["pos"] as Vector2).y:
			sorted_ok = false
	check(lst.size() == 4 and sorted_ok, "營地清單照上下排好（後面的蓋住前面的）")
	check(CG.unseen([1, 2, 3], [1, 3]) == [2], "只有還沒看過的會閃")
	var tbl: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/en.json"))
	var untr := []
	for k in kinds:
		if not tbl.has(String(CG.NAMES.get(k, ""))):
			untr.append(k)
	check(untr.is_empty() and tbl.has("營地長出了「%s」！") and tbl.has("營地長出了 %d 樣新東西！"), "營地長東西的文字都有翻譯（缺：%s）" % [untr])
	# 舊存檔：已經過的關算看過，不會整片一起閃；新存檔從空的開始
	var SS = load("res://scripts/core/save_store.gd")
	var old = SS.new()
	old.mark_cleared("a", 1, 3)
	old.mark_cleared("a", 2, 3)
	var d: Dictionary = old.data.duplicate(true)
	d.erase("growth_seen")
	var re = SS.new()
	re.from_json(JSON.stringify(d))
	check((re.data["growth_seen"] as Array).size() == 2, "舊存檔讀進來時已過的關算看過")
	check((SS.new().data["growth_seen"] as Array).is_empty(), "新存檔還沒看過任何東西")
	# 難度帶：第 5 關起聰明玩家過關率都在 27%～88%（不會一眼就過、也不會撞牆；第 18 關加難＋轉向，候選最高約 28%）
	var BL = load("res://tools/build_levels.gd")
	var off_band := []
	for lv in range(5, 101):
		var m: Dictionary = LevelLib.load_level("a", lv).get("metrics", {})
		var r := float(m.get("smart_win_rate", 0.0))
		if r < 0.27 or r > 0.88:
			off_band.append("%d:%.2f" % [lv, r])
		var tg: float = BL.a_smart_target(lv)
		if tg < BL.A_BAND.x - 0.001 or tg > BL.A_BAND.y + 0.001:
			off_band.append("目標%d" % lv)
	check(off_band.is_empty(), "主線第 5～100 關聰明玩家過關率都在 27%%～88%%（超出：%s）" % [off_band])


## 2026-12-01 開發者：讓長出來的東西可以採收、營地的階段目標（地標）
func _test_camp_harvest_landmarks() -> void:
	var CG = load("res://scripts/core/camp_growth.gd")
	var PG = load("res://scripts/ui/pixel_growth.gd")
	var Mk = load("res://scripts/core/market.gd")
	var SS = load("res://scripts/core/save_store.gd")
	var bad := []
	for k in CG.NAMES:
		var id := String(CG.YIELD.get(k, ""))
		if id == "" or (id != "gold" and not Mk.ITEMS.has(id)):
			bad.append(k)
	check(bad.is_empty(), "每種長出來的東西都採得到背包素材或金幣（有問題：%s）" % [bad])
	var st = SS.new()
	check(CG.ripe(st, "2026-12-01").is_empty(), "還沒過關時沒有東西可以採")
	for lv in range(1, 46):
		st.mark_cleared("a", lv, 3)
	var r1: Array = CG.ripe(st, "2026-12-01")
	check(r1.size() == CG.ripe_count(45) and r1.size() == 3, "過 45 關一天熟 3 樣（實際 %d）" % r1.size())
	check(r1 == CG.ripe(st, "2026-12-01"), "同一天熟的東西固定")
	check(r1 != CG.ripe(st, "2026-12-02") or r1 != CG.ripe(st, "2026-12-03"), "換一天熟的東西不一樣")
	check(CG.ripe_count(300) == CG.MAX_RIPE, "一天最多熟 %d 樣" % CG.MAX_RIPE)
	var lv0 := int(r1[0])
	var y: Dictionary = CG.yield_of(lv0)
	var before_gold := int(st.data["gold"])
	var before_bag := int(st.data["bag"].get(y["id"], 0))
	var got: Dictionary = CG.harvest(st, lv0, "2026-12-01")
	check(got == y, "採收拿到這一樣該給的東西")
	if String(y["id"]) == "gold":
		check(int(st.data["gold"]) == before_gold + int(y["n"]), "採到金幣")
	else:
		check(int(st.data["bag"][y["id"]]) == before_bag + int(y["n"]), "採到的素材放進背包")
	check(CG.harvest(st, lv0, "2026-12-01").is_empty(), "同一樣同一天不能採兩次")
	check(not (lv0 in CG.ripe(st, "2026-12-01")) and CG.ripe(st, "2026-12-01").size() == 2, "採過的不再冒泡泡")
	check(CG.harvest(st, 999, "2026-12-01").is_empty(), "不是今天熟的不能採")
	check(CG.ripe(st, "2026-12-02").size() == 3, "隔天重新長熟")
	var re = SS.new()
	re.from_json(st.to_json())
	check(re.data["harvest"] is Dictionary, "採收紀錄存進存檔")
	check(not CG.harvestable_mats(st.data["cleared"]["a"]).has("gold"), "訪客只會要素材（不會要金幣）")
	# 地標：一整區 20 關全過才蓋
	var c19 := range(1, 20)
	check(CG.landmarks(c19).is_empty(), "第 1 區還差 1 關時沒有地標")
	check(CG.landmark_from_clear(c19, 20) == 0, "過第 20 關時蓋好第 1 區的地標")
	check(CG.landmark_from_clear(range(1, 21), 20) == -1, "重玩已過的關不再算一次")
	check(CG.landmarks(range(1, 41)) == [0, 1], "過 40 關有兩個地標")
	var nx: Dictionary = CG.next_landmark(range(1, 26))
	check(int(nx["t"]) == 1 and int(nx["have"]) == 5 and int(nx["total"]) == 20, "下一個地標的進度（%s）" % [nx])
	check(CG.next_landmark(range(1, 101)).is_empty(), "全部過關後所有地標都蓋好")
	var miss := []
	for spec in CG.LANDMARKS:
		var rows: Array = PG.LM.get(spec["id"], [])
		if rows.is_empty():
			miss.append(spec["id"])
			continue
		for row in rows:
			if String(row).length() != String(rows[0]).length():
				miss.append(spec["id"])
				break
	check(miss.is_empty(), "每個地標都有像素圖、每排一樣寬（有問題：%s）" % [miss])
	check(CG.LANDMARKS.size() >= load("res://scripts/core/themes.gd").count(), "每個主題都有地標")
	# 收斂入口：主頁上方不再有信箱；信件沒讀時營地亮紅點
	var Bd = load("res://scripts/core/badges.gd")
	var b = SS.new()
	b.data["visitors"]["unread"] = 1
	check(Bd.cabin_ready(b, "2026-12-01"), "有沒讀的信時營地亮紅點")
	b.data["visitors"]["unread"] = 0
	check(not Bd.cabin_ready(b, "2026-12-01"), "沒有新信、新唱片時營地不亮（採收不催）")
	var fp := FileAccess.get_file_as_string("res://scripts/ui/forest_pages.gd")
	var ha := fp.substr(fp.find("func home_actions"), fp.find("func night_label") - fp.find("func home_actions"))
	check(not ("show_mailbox" in ha) and not ("start_night" in ha), "主頁上方不再放信箱、營火之夜")
	# 2026-12-01 開發者：「剛開始幾關的東西集中長在小木屋門口和小路兩旁，排得整齊一點」
	var feet := []
	for slot in CG.PATH_SLOTS:
		feet.append(CG.path_foot(slot, 165, 95))
	var clash := []
	for i in feet.size():
		for j in range(i + 1, feet.size()):
			var d: Vector2i = feet[i] - feet[j]
			if absi(d.x) < 7 and absi(d.y) < 7:
				clash.append([i, j])
	check(clash.is_empty(), "門口／小路兩旁的格子不會疊在一起（%s）" % [clash])
	var on_path := []
	for i in feet.size():
		var f: Vector2i = feet[i]
		var dy := float(f.y - int(95 * 0.62))
		var door_c := maxi(3, int(165 * 0.03)) + 2 + 32
		if f.x > int(door_c - 4 - dy * 0.35) - 2 and f.x < int(door_c + 4 + dy * 0.9) + 2:
			on_path.append(i)
	check(on_path.is_empty(), "門口／小路兩旁的東西不會長在小路上（%s）" % [on_path])
	check(CG.path_slot(1) == 0 and CG.path_slot(10) == -1 and CG.path_slot(11) == 9, "前幾關依序排在門口和小路（頭目關跳過）")
	check(not ("tag.z_index" in fp), "主頁「我的營地」標籤不用 z_index（會蓋到彈出視窗上）")
	check(not ("我的營地 ›" in fp), "主頁橫幅不再放「我的營地」標籤（整張橫幅就是入口）")
	# 2026-12-02 開發者：「只有點擊小木屋會到屋內，外部應該要可以採集植物」
	var cvw = load("res://scripts/ui/cabin_view.gd").new()
	cvw.area = "out"
	cvw.size = Vector2(660, 380)
	var hr: Rect2 = cvw.house_rect()
	check(cvw.camp_hit(hr.get_center()) == "house" and cvw.camp_hit(Vector2(600, 120)) == "", "營地點到小木屋回 house、點天空不算")
	cvw.free()
	check("_banner_tap" in fp and "m.show_cabin(\"in\")" in fp and "m._harvest([int(what.substr(8))], true)" in fp, "主頁橫幅：小木屋進屋內、熟的植物直接採收")
	var hb := fp.substr(fp.find("func home_banner"), fp.find("func home_actions") - fp.find("func home_banner"))
	check(not ("show_cabin(\"\")" in hb) and not ("show_cabin(\"out\")" in hb) and not ("camp_tap_any = true" in hb), "主頁橫幅點空地不會打開營地頁（只有點小木屋才進去）")
	var mmsrc := FileAccess.get_file_as_string("res://scripts/ui/main_menu.gd")
	var adsrc := FileAccess.get_file_as_string("res://scripts/ui/adventure_pages.gd")
	check("m.camp_from_home = true" in fp and "func back_from_camp" in mmsrc and "m._header(tr(\"今日委託\"), m.back_from_camp)" in fp and "m.back_from_camp(\"\")" in fp, "主頁直接點信箱／營火／池塘：用完回主頁，不跑進營地頁")
	# 2026-12-02 露營感：帳篷營火一開始就有、舊存檔退錢、露營裝備、夜景、營地頁改名
	var cmp_SS2 = load("res://scripts/core/save_store.gd")
	var cmp_fresh = cmp_SS2.new()
	check(cmp_fresh.owns("tent") and cmp_fresh.owns("campfire"), "新存檔一開始就有帳篷和營火")
	var cmp_old = cmp_SS2.new()
	var cmp_od: Dictionary = cmp_old.data.duplicate(true)
	cmp_od.erase("starter_camp")
	cmp_od["cabin"] = ["tent"]
	cmp_od["gold"] = 10
	check(cmp_old.from_json(JSON.stringify(cmp_od)) and cmp_old.owns("campfire") and cmp_old.owns("tent") and cmp_old.gold() == 10 + 240, "舊存檔補發營火、買過的帳篷退 240 金幣")
	var cmp_again = cmp_SS2.new()
	check(cmp_again.from_json(cmp_old.to_json()) and cmp_again.gold() == cmp_old.gold(), "退錢只退一次")
	# 2026-12-13 露營椅、營燈也變成一開始就有：starter_camp 1 的存檔補營燈、買過的椅子退 110
	var cmp_v1: Dictionary = cmp_fresh.data.duplicate(true)
	cmp_v1["starter_camp"] = 1
	cmp_v1["cabin"] = ["tent", "campfire", "camp_chair"]
	cmp_v1["gold"] = 10
	var cmp_s1 = cmp_SS2.new()
	check(cmp_s1.from_json(JSON.stringify(cmp_v1)) and cmp_s1.owns("camp_lantern") and cmp_s1.owns("tarp") and cmp_s1.owns("camp_table") and cmp_s1.gold() == 10 + 110 and cmp_s1.data["cabin"].count("tent") == 1, "舊存檔補營燈、天幕、折疊桌，買過的露營椅退金幣，帳篷不重複退")
	# 2026-12-26 窗戶、地毯也一開始就有：新存檔就有；starter_camp 2 的存檔補上，買過的地毯退 90
	var cmp_v2: Dictionary = cmp_fresh.data.duplicate(true)
	cmp_v2["starter_camp"] = 2
	cmp_v2["cabin"] = ["tent", "campfire", "camp_chair", "rug"]
	cmp_v2["gold"] = 10
	var cmp_s3 = cmp_SS2.new()
	var cmp_new = cmp_SS2.new()
	check(cmp_new.owns("window") and cmp_new.owns("rug") and cmp_new.gold() == 0, "新存檔的小木屋有窗戶和地毯")
	var cmp_A = load("res://scripts/core/achievements.gd")
	cmp_new.data["cabin"].append_array(["plant", "lamp"])
	check(not "cabin_5" in cmp_A.check(cmp_new, 100), "送的窗戶、地毯不算進「布置達人」")
	cmp_new.data["cabin"].append("bed")
	check("cabin_5" in cmp_A.check(cmp_new, 100), "再買一件就拿到「布置達人」，跟以前一樣")
	check(cmp_s3.from_json(JSON.stringify(cmp_v2)) and cmp_s3.owns("window") and cmp_s3.data["cabin"].count("rug") == 1 and cmp_s3.gold() == 100, "舊存檔補窗戶，買過的地毯退 90，露營椅不重複退")
	var cmp_s4 = cmp_SS2.new()
	check(cmp_s4.from_json(cmp_s3.to_json()) and cmp_s4.gold() == 100, "窗戶、地毯只退一次")
	var cmp_fire = load("res://scripts/ui/camp_fire.gd")
	check(cmp_fire.level_of(0, false, false) == 1 and cmp_fire.level_of(3, false, false) == 4 and cmp_fire.level_of(99, false, false) == 5 and cmp_fire.level_of(0, true, false) == 5 and cmp_fire.level_of(2, false, true) == 0, "連擊營火：連擊越高火越大、過關最大、失敗熄掉")
	# 兌換碼 Autumn 改成 Nico
	var cmp_R = load("res://scripts/core/redeem.gd")
	var cmp_rs = cmp_SS2.new()
	check(not bool(cmp_R.redeem(cmp_rs, "Autumn", "2026-12-13")["ok"]) and bool(cmp_R.redeem(cmp_rs, "nico", "2026-12-13")["ok"]) and load("res://scripts/core/products.gd").owns(cmp_rs, "pet_orangecat"), "兌換碼 Nico 給小橘貓，Autumn 失效")
	var cmp_CI = load("res://scripts/core/cabin_items.gd")
	var cmp_PD = load("res://scripts/ui/pixel_deco.gd")
	for cmp_gid in ["camp_chair", "camp_lantern", "sleeping_bag", "smores", "tarp", "camp_table", "cooler", "backpack", "camp_sign"]:
		check(not cmp_CI.find(cmp_gid).is_empty() and String(cmp_CI.find(cmp_gid)["area"]) == "out" and int(cmp_CI.find(cmp_gid)["price"]) > 0 and cmp_PD.has("tarp_big" if cmp_gid == "tarp" else cmp_gid), "露營裝備「%s」在商店賣、有像素圖" % cmp_gid)
	var cmp_CVs = load("res://scripts/ui/cabin_view.gd")
	cmp_CVs.clock_hour = 21
	var cmp_late_a: bool = cmp_CVs.late_night()
	cmp_CVs.clock_hour = 12
	var cmp_late_b: bool = cmp_CVs.late_night()
	cmp_CVs.clock_hour = 3
	var cmp_late_c: bool = cmp_CVs.late_night()
	cmp_CVs.clock_hour = -1
	check(cmp_late_a and not cmp_late_b and cmp_late_c, "晚上 19～6 點是夜景")
	var cmp_mm2 := FileAccess.get_file_as_string("res://scripts/ui/main_menu.gd")
	check("tr(\"營地\"), 34)" in cmp_mm2 and "[[\"out\", \"營地\"], [\"in\", \"小木屋\"]]" in cmp_mm2, "營地頁標題是「營地」，分頁是營地／小木屋")
	check(load("res://scripts/ui/pixel_person.gd").HEAD.has("bucket") and "\"bucket\")" in FileAccess.get_file_as_string("res://scripts/ui/pixel_person.gd"), "人物預設戴漁夫帽")
	# 2026-12-04 開發者：「那個橘色的東西是甚麼？人物不夠可愛、耐看」→ 拿掉肩膀旁的背包；臉改成 2×3 大眼＋腮紅＋微笑
	var cmp_pp = load("res://scripts/ui/pixel_person.gd")
	check(not ("PACK" in FileAccess.get_file_as_string("res://scripts/ui/pixel_person.gd")), "人物肩膀旁不再畫背包")
	for cmp_fc in [cmp_pp.FACE_BOY, cmp_pp.FACE_GIRL]:
		var cmp_rows: Array = cmp_fc[1]
		var cmp_e := 0
		var cmp_p := 0
		for cmp_row in cmp_rows:
			cmp_e += String(cmp_row).count("E")
			cmp_p += String(cmp_row).count("P")
		check(cmp_e == 10 and String(cmp_rows[4]).count("w") == 2 and cmp_p == 4, "臉：兩眼各 2×3（左上亮點、往下一格額頭大一點）、兩頰腮紅")
		# 同一天開發者：「A 比較好，但是這個笑容很詭異」→ 4 格黑色 U 形笑改成 2 格暗紅小嘴
		check(String(cmp_rows[7]).count("99") == 1 and not ("K" in String(cmp_rows[6]).substr(3, 14)), "臉：嘴巴是 2 格小嘴，不是黑色 U 形笑")
	# 再下一句：「嘴太紅了」→ 嘴巴用自己的代號 9，咖啡紅，不跟其他地方的紅色共用
	var cmp_mc: Color = cmp_pp.palette({"skin": Color.WHITE, "hair": Color.WHITE, "hat": Color.WHITE, "shirt": Color.WHITE, "pants": Color.WHITE, "scarf": Color.WHITE}, "")["9"]
	check(cmp_mc.s < 0.55 and cmp_mc.v < 0.8, "嘴巴是柔和的咖啡紅，不是鮮紅")
	var cmp_side: Array = cmp_pp._side_face(cmp_pp.FACE_BOY)[1]
	var cmp_len_ok := true
	for cmp_row in cmp_side:
		cmp_len_ok = cmp_len_ok and String(cmp_row).length() == 20
	check(cmp_len_ok and String(cmp_side[7]).begins_with("..K"), "側臉每列 20 格、下巴外框不跑掉")
	# 2026-12-04 上色規則（從參考圖學到的）：外圍輪廓用同色系最深階、身體裡的分隔線維持深咖啡、帽子頭髮左上亮面
	var cmp_col := {"skin": Color("#f6d3b3"), "hair": Color("#5a3b22"), "hat": Color("#7f9a52"), "shirt": Color("#f5c84c"), "pants": Color("#3b6aa0"), "scarf": Color("#4fa89b")}
	var cmp_pal: Dictionary = cmp_pp.palette(cmp_col, "")
	var cmp_runs: Array = cmp_pp._runs(false, "", "", "", 0)
	var cmp_codes := {}
	for cmp_r in cmp_runs:
		cmp_codes[String(cmp_r[3])] = true
	var cmp_hat_ol := String.chr(cmp_pp.OUTLINE_BASE + "R".unicode_at(0))
	check(cmp_codes.has(cmp_hat_ol) and cmp_codes.has("K"), "帽子外圍是同色系外框，身體裡還有深咖啡分隔線")
	check(cmp_codes.has("Q") and cmp_codes.has("^"), "帽子、頭髮左上有亮面")
	check(not cmp_codes.has("~") and not cmp_codes.has("+"), "衣服、臉不自動加亮面（會變橫紋）")
	var cmp_missing := []
	for cmp_c in cmp_codes:
		if not cmp_pal.has(cmp_c) and cmp_c != "K":
			cmp_missing.append(cmp_c.unicode_at(0))
	check(cmp_missing.is_empty(), "每個代號都有顏色（缺：%s）" % str(cmp_missing))
	var cmp_green: Color = cmp_pal[cmp_hat_ol]
	check(cmp_green.v < 0.45 and absf(cmp_green.h - Color("#7f9a52").h) < 0.12, "綠帽子的外框是深綠色，不是咖啡色")
	var cmp_sh: Color = cmp_pal["y"]
	check(cmp_sh.v < Color("#f5c84c").v and cmp_sh.h != Color("#f5c84c").h, "暗面不只變暗、色相也偏移")
	# 2026-12-02 新手引導補強
	var cmp_OB = load("res://scripts/core/onboarding.gd")
	var cmp_help_txt := ""
	for cmp_hk in cmp_OB.HELP:
		cmp_help_txt += String(cmp_OB.HELP[cmp_hk][2])
	check(not ("屋外營地" in cmp_help_txt) and not ("通行證經驗和一封信" in cmp_help_txt) and not ("小木屋的主人" in cmp_help_txt), "說明文字跟上營地改名、通行證隱藏")
	check(cmp_OB.HELP.has("cooking") and "cooking" in cmp_OB.HELP_ORDER and "m.help_once.call_deferred(\"cooking\")" in FileAccess.get_file_as_string("res://scripts/ui/forest_pages.gd"), "營火料理第一次打開有說明卡")
	# 2026-12-08 開發者：料理＋訪客＋背包合成「今日委託」一頁
	var req_fp := FileAccess.get_file_as_string("res://scripts/ui/forest_pages.gd")
	var req_mm := FileAccess.get_file_as_string("res://scripts/ui/main_menu.gd")
	check("func show_request" in req_fp and "m.adventure.request_sections(v)" in req_fp and "_letter_rows(v)" in req_fp, "今日委託頁：訪客、食材食譜、信在同一頁")
	check("forest.show_request" in req_mm and not ("adventure.show_cooking" in req_mm) and not ("forest.show_mailbox" in req_mm), "營地只剩一顆「今日委託」，不再分營火料理和信箱")
	check("if full and key == \"cabin\":" in req_mm and String(cmp_OB.HELP["cabin"][2]).length() <= 22, "營地說明的「看更多」開圖示卡，不再是一大段字")
	var cmp_ga := FileAccess.get_file_as_string("res://scripts/ui/game_a.gd")
	check("ChapterBoss.of(proto, level_no + 1)" in cmp_ga and "_boss_enters(level_no + 1, _go_next)" in cmp_ga, "第一次遇到頭目前，先在上一關按「下一關」時看頭目登場（第 5 關只跳鎖的說明）")
	# 2026-12-02 主頁訪客：像素泡泡取代文字框、會走動
	var cmp_fp2 := FileAccess.get_file_as_string("res://scripts/ui/forest_pages.gd")
	check(not ("bubble_text" in cmp_fp2) and "cv.bubble = \"ask\"" in cmp_fp2 and "cv.wander = " in cmp_fp2, "主頁訪客頭上是像素泡泡（不是「有委託！」文字框），而且會走動")
	var cmp_cv = load("res://scripts/ui/critter_view.gd").new()
	cmp_cv.wander = 20.0
	cmp_cv._t = 3.0
	var cmp_w1: Array = cmp_cv._wander_state()
	cmp_cv._t = 1.0
	var cmp_w0: Array = cmp_cv._wander_state()
	check(bool(cmp_w1[2]) and float(cmp_w1[0]) > 0.0 and not bool(cmp_w0[2]) and float(cmp_w0[0]) == 0.0, "訪客一輪裡有走有停")
	var win_src := FileAccess.get_file_as_string("res://scripts/ui/game_a.gd")
	check("if perfect and stars == 3 and pic and not brief:" in win_src and "WinCard.hang_medal(pic)" in win_src and not "完美過關 ★" in win_src, "完美過關掛金牌、不寫字；三顆星才掛，前幾關不掛")
	cmp_cv.free()
	# 開局看盤面時間（2026-12-04）：3 秒、期間用時不走、點方塊只結束倒數、教學關和無限模式不倒數
	var obs_src := FileAccess.get_file_as_string("res://scripts/ui/game_a.gd")
	check("const OBSERVE_SEC := 3.0" in obs_src, "開局看盤面時間是 3 秒")
	check("if _observe > 0.0:  # 看盤面時間：點方塊就馬上開始，這一下也算數（2026-12-17 以前會被吃掉）
		_end_observe()
	_wait_tap = false" in obs_src.replace("
", "
"), "看盤面中點方塊：倒數結束，那一下同時讓方塊滑出")
	check("_start_ms = Time.get_ticks_msec()  # 看盤面中：用時停在 0:00" in obs_src, "看盤面中用時不走")
	check("if _ftue_step < 0 and not is_endless:
		if _observe_wanted():
			_begin_observe()" in obs_src.replace("
", "
"), "新手引導和無限模式不倒數")
	check("return not _boss.is_empty() or String(level.get(\"intro\", \"\")) != \"\"" in obs_src and "_wait_tap = true" in obs_src, "只有頭目關和新機制關倒數，其他關點第一塊才計時")
	# 2026-12-08 開發者：主線連消（連續兩次點擊都消除）＋第 3 顆星條件
	# 2026-12-13：第 3 顆星的連消條件改看連擊（best_streak >= STAR_STREAK）
	# 九塊一排、三色，照內建解點下去會連擊 3（每次消除之間最多隔 1 下）
	var ch_blocks := [[0, 0, 0, 0], [1, 0, 0, 0], [2, 0, 1, 0], [3, 0, 1, 0], [4, 0, 0, 0], [5, 0, 2, 0], [6, 0, 1, 0], [7, 0, 2, 0], [8, 0, 2, 0]]
	var ch_d := {"width": 9, "height": 1, "colors": 3, "buffer_rule": "group", "solution": [0, 1, 2, 3, 4, 5, 6, 7, 8], "blocks": ch_blocks}
	var ch_b := ABoard.new()
	ch_b.load_level(ch_d)
	ch_b.chain_star = true
	for ch_i in [0, 1, 2, 3]:
		ch_b.tap(ch_i)
	check(ch_b.streak == 0 and ch_b.chain_bonus == 0, "還沒消除：連擊 0")
	var ch_r: Dictionary = ch_b.tap(4)
	check(bool(ch_r["cleared"]) and int(ch_r["streak"]) == 1 and ch_b.chain_bonus == 0, "第一下消除：連擊 1，還沒加分")
	ch_b.tap(5)
	ch_r = ch_b.tap(6)
	check(int(ch_r["streak"]) == 2 and ch_b.chain_bonus == ABoard.CHAIN_STEP, "隔一下再消：連擊 2、加分")
	ch_b.tap(7)
	ch_r = ch_b.tap(8)
	check(int(ch_r["streak"]) == 3 and ch_b.best_streak == 3 and ch_b.chain_bonus == ABoard.CHAIN_STEP * 3, "再消一組：連擊 3、加分再 +20")
	check(ch_b.state == ABoard.State.WON and ch_b.stars() == 3, "不撞牆＋連擊 %d → 三星" % ABoard.STAR_STREAK)
	ch_b.undo()
	check(ch_b.streak == 2 and ch_b.best_streak == 2 and ch_b.chain_bonus == ABoard.CHAIN_STEP, "撤銷會把連擊退回去")
	var ch_c := ABoard.new()
	ch_c.load_level(ch_d)
	ch_c.chain_star = true
	for ch_i in [0, 1, 4, 2, 3, 6, 5, 7, 8]:  # 同一關改成一色一色拆，連擊都斷在中間
		ch_c.tap(ch_i)
	check(ch_c.state == ABoard.State.WON and ch_c.best_streak < ABoard.STAR_STREAK and ch_c.stars() == 2, "不撞牆但連擊不夠：開了條件的關卡只有兩星")
	ch_c.chain_star = false
	check(ch_c.stars() == 3, "沒開連消條件的關卡：不撞牆就三星（舊規則）")
	check(ABoard.chain_feasible(ch_d) and ABoard.chain_star_level(ch_d, 6) and not ABoard.chain_star_level(ch_d, 5), "內建解連得起來的關卡才開條件，而且第 6 關起才算")
	var ch_n := 0
	for ch_p in ["a", "h"]:
		for ch_lv in range(1, 101):
			if ABoard.chain_star_level(LevelLib.load_level(ch_p, ch_lv), ch_lv):
				ch_n += 1
	check(ch_n >= 150, "主線兩種難度大多數關卡都連得起來（%d / 200）" % ch_n)
	check("board.chain_star = _chain_on and ABoard.chain_star_level(level, level_no)" in obs_src and "+ chain_pts" in obs_src, "遊戲畫面：主線才算連消加分與第 3 顆星")
	# 2026-12-08 開發者：機制提前——炸彈（41 關正式教）先在 39 關放一顆不會爆的、綁定（61 關）先在 59 關放一組
	for pv_p in ["a", "h"]:
		var pv39: Dictionary = LevelLib.load_level(pv_p, 39)
		var pv_bombs := (pv39["blocks"] as Array).filter(func(b): return int(b[4]) == ABoard.Kind.BOMB)
		check(String(pv39.get("preview", "")) == "bomb" and pv_bombs.size() == 1 and int(pv_bombs[0][5]) >= (pv39["blocks"] as Array).size(), "%s 第 39 關：一顆引信比整關還長的炸彈" % pv_p)
		var pv59: Dictionary = LevelLib.load_level(pv_p, 59)
		var pv_ties := (pv59["blocks"] as Array).filter(func(b): return int(b[4]) == ABoard.Kind.TIED)
		check(String(pv59.get("preview", "")) == "tie" and pv_ties.size() == 2, "%s 第 59 關：一組綁定方塊" % pv_p)
		for pv_d in [pv39, pv59]:
			var pv_s = load("res://scripts/proto_a/a_solver.gd").new()
			pv_s.setup(pv_d)
			check(pv_s.replay_ok(pv_d["solution"]), "%s 預告關照內建解走得完" % pv_p)
	check("k != String(level.get(\"preview\", \"\"))" in obs_src and "_tip(tr(PREVIEWS[pv])" in obs_src, "預告關只跳一行小字，不佔掉正式登場那關的介紹卡")
	# 2026-12-14 開發者：文字太多 → 新方塊教學卡一句話＋示範小盤面
	var ga_s = load("res://scripts/ui/game_a.gd")
	var ga_en: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://i18n/en.json"))
	var ga_bad := []
	for k in ga_s.INTROS:
		if k == "boss":
			continue  # 頭目卡另外處理（倒數規則要講清楚）
		var one := String(ga_s.INTRO_SHORT.get(k, ""))
		if one == "" or "\n" in one or one.length() > 22 or not ga_en.has(one):
			ga_bad.append(k)
	check(ga_bad.is_empty(), "新方塊教學卡都有一句話版（22 字內、有翻譯）（不合：%s）" % [ga_bad])
	var demo_bad := []
	for k in ga_s.INTRO_DEMO:
		var db = ABoard.new()
		db.load_level(ga_s.INTRO_DEMO[k])
		if db.block_count() == 0 or not ga_s.INTROS.has(k):
			demo_bad.append(k)
	check(demo_bad.is_empty(), "教學卡的示範盤面都讀得進來（不合：%s）" % [demo_bad])
	# 2027-01-01：示範會自己動，照真的規則一步一步走得完，不能撞到、不能輸
	var rd_pal: Array[Color] = []
	rd_pal.assign(load("res://scripts/ui/ui.gd").PALETTE)
	var step_bad := []
	for k in ga_s.INTROS:
		if k == "boss":
			continue
		if not ga_s.INTRO_DEMO.has(k):
			step_bad.append(k)
			continue
		var rd = load("res://scripts/ui/rule_demo.gd").new()
		rd.setup(ga_s.INTRO_DEMO[k], Vector2(592, 760), rd_pal)
		for rd_step in rd._steps:
			var was: int = rd._b.remaining()
			rd._do(rd_step)
			if rd._b.remaining() == was and not (k == "lock" and rd._shake[0] >= 0):
				step_bad.append(k)
		if rd._b.bumps > 0 or rd._b.state == ABoard.State.LOST:
			step_bad.append(k)
		if k in ["goal_lantern", "goal_path", "goal_collect"] and not rd._b.goal_met():
			step_bad.append(k)
		rd.free()
	check(step_bad.is_empty(), "每種新方塊、新規則都有會動的示範，照規則走得完（不合：%s）" % [step_bad])
	# 2026-12-08 開發者：兌換後說東西放在哪、配件縮圖看得出差別
	var rd_fp := FileAccess.get_file_as_string("res://scripts/ui/forest_pages.gd")
	check("tr(\"到營地的「人物」換上\") + _open_note(Unl, \"character\")" in rd_fp and "tr(\"兌換成功\")" in rd_fp and not ("parts.append(tr(\"道具\"))" in rd_fp), "兌換成功：列出每樣東西、說放在哪、功能還沒開會說第幾關開放")
	# 2027-01-01：兌換碼給的每一種東西，兌換畫面都畫得出來
	var rs_src := FileAccess.get_file_as_string("res://scripts/ui/redeem_scene.gd")
	var rs_bad := []
	var rs_codes: Dictionary = load("res://scripts/core/redeem.gd").CODES
	for rs_code in rs_codes:
		for rs_kind in rs_codes[rs_code]["reward"]:
			if not "\"%s\"" % rs_kind in rs_src and not rs_kind in rs_bad:
				rs_bad.append(rs_kind)
	check(rs_bad.is_empty() and ga_en.has("兌換成功"), "兌換成功的畫面：每種獎勵都有畫、標題有翻譯（不合：%s）" % [rs_bad])
	check("if slot == \"hand\":" in rd_fp, "人物頁配件縮圖看上半身（應援棒、圍巾看得到）")
	check(ABoard.tray_heat(2, 5) == 0 and ABoard.tray_heat(3, 5) == 1 and ABoard.tray_heat(4, 5) == 2 and ABoard.tray_heat(4, 6) == 1, "托盤剩 2 格開始升溫、剩 1 格危險")
	check(not "剩餘方塊 %d" in obs_src, "關卡中不再顯示剩餘方塊／托盤／用時那一列")


func _test_combo_proto() -> void:
	# 串滑出：同一列三塊同色朝上，點最下面那塊
	var col := [[0, 0, 0, 0], [0, 1, 0, 0], [0, 2, 0, 0], [2, 2, 1, 0]]
	var off := _a(3, 3, 2, col)
	check(off.tap(2)["type"] == "bump", "旗標關：點後面那塊照樣撞到前面")
	var on := _a(3, 3, 2, col)
	on.train_exit = true
	check(on.train_of(2) == [2, 1, 0] and on.tap_ok(2) and not off.tap_ok(2), "串滑出：後面那塊連同前方同色同方向的方塊一起算")
	var r := on.tap(2)
	check(r["type"] == "exit" and int(r["block"]) == 0 and (r["more"] as Array).size() == 2 and int(r["clears"]) == 1, "串滑出：最前面先出去、三塊一起進托盤並消除")
	check(on.buffer.is_empty() and on.remaining() == 1 and on.max_clears == 1, "串滑出：托盤消光、只剩別的方塊")
	var head := _a(3, 3, 2, col)
	head.train_exit = true
	head.tap(0)
	check(head.buffer == [0] and head.remaining() == 3, "串滑出：點最前面那塊只出去一塊")
	var mixed := _a(3, 3, 2, [[0, 0, 1, 0], [0, 1, 0, 0], [0, 2, 0, 0]])
	mixed.train_exit = true
	var mr := mixed.tap(2)
	check(mixed.train_of(2) == [2, 1] and mr["type"] == "bump" and int(mr["blocker"]) == 0, "串滑出：前方換顏色就斷開，串的最前面被擋住照樣撞牆")
	var turn := _a(3, 3, 2, [[0, 0, 0, 1], [0, 1, 0, 0], [0, 2, 0, 0]])
	turn.train_exit = true
	check(turn.train_of(2) == [2, 1], "串滑出：方向不同不串")
	# 2026-12-18 開發者：隔一格以上、同向也要連得起來
	var gap := _a(6, 2, 2, [[5, 0, 0, 1], [3, 0, 0, 1], [0, 0, 0, 1], [0, 1, 1, 0]])
	gap.train_exit = true
	check(gap.train_of(2) == [2, 1, 0] and gap.tap_blocker(2) == -1, "串滑出：中間隔著空格，同色同方向照樣整串")
	var gr := gap.tap(2)
	check(gr["type"] == "exit" and int(gr["clears"]) == 1 and gap.remaining() == 1, "串滑出：隔空的三塊一起滑出並消除")
	gap.undo()
	check(gap.remaining() == 4 and gap.buffer.is_empty(), "串滑出：隔空整串可以一次撤銷")
	var wall := _a(6, 1, 2, [[5, 0, 0, 1], [3, 0, 1, 1], [0, 0, 0, 1]])
	wall.train_exit = true
	check(wall.train_of(2) == [2] and wall.tap_blocker(2) == 1, "串滑出：中間有別的顏色擋住就不串")
	# 連鎖（補對）：消掉一組後，會直接湊滿的方塊自動滑出
	var rk := _a(3, 2, 3, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [2, 1, 2, 1]])
	rk.chain_react = 2
	rk.buffer.assign([0, 0, 1, 1])
	var rr := rk.tap(0)
	var more: Array = rr.get("more", [])
	check(more.size() == 1 and int(more[0]["block"]) == 1 and int(more[0]["react"]) == 1 and int(rr["clears"]) == 2, "連鎖：消掉一組後，補得成一組的方塊自動滑出再消")
	check(rk.buffer.is_empty() and rk.is_alive(2) and rk.streak == 2, "連鎖：湊不成的方塊不會自己跑出去")
	var cap := _a(6, 2, 6, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0], [5, 1, 5, 0]])
	cap.chain_react = 2
	cap.capacity = 11
	cap.buffer.assign([0, 0, 1, 1, 2, 2, 3, 3, 4, 4])
	var cr := cap.tap(0)
	check((cr["more"] as Array).size() == ABoard.REACT_MAX and int(cr["clears"]) == 1 + ABoard.REACT_MAX and cap.is_alive(4), "連鎖：一下最多自動滑出 3 次")
	var same := _a(3, 2, 2, [[0, 0, 0, 0], [1, 0, 0, 0], [2, 0, 0, 0], [2, 1, 1, 0]])
	same.chain_react = 1
	same.buffer.assign([0, 0])
	var sr := same.tap(0)
	check((sr["more"] as Array).size() == 1 and int(sr["more"][0]["block"]) == 1 and same.buffer == [0] and same.is_alive(2), "連鎖（同色版）：剛消掉的顏色滑出一塊，沒湊滿就停")
	var none := _a(3, 2, 3, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 1, 2, 0]])
	none.buffer.assign([0, 0, 1, 1])
	none.tap(0)
	check(none.is_alive(1) and none.buffer == [1, 1], "旗標關：消除後不會自動滑出")
	# 連擊第四版（2026-12-13）：消除之後寬限 STREAK_GAP 步沒消除還連著，超過才斷
	var kb := _a(6, 1, 4, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 1, 0], [3, 0, 2, 0], [4, 0, 3, 0], [5, 0, 1, 0]])
	kb.capacity = 8
	kb.buffer.assign([0, 0, 1, 1])
	kb.tap(0)
	check(kb.streak == 1 and kb.buffer == [1, 1], "連擊：第一下消除 → 連擊 1")
	kb.tap(3)
	check(kb.streak == 1, "連擊：寬限 %d 步內沒消除還連著" % ABoard.STREAK_GAP)
	var kr: Dictionary = kb.tap(1)
	check(int(kr["streak"]) == 2 and kb.best_streak == 2 and kb.chain_bonus == ABoard.CHAIN_STEP, "連擊：寬限內再消一組 → 連擊 2、連消加分")
	kb.undo()
	check(kb.streak == 1 and kb.best_streak == 1 and kb.chain_bonus == 0, "撤銷會退回連擊數")
	var gb := _a(6, 1, 5, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 2, 0], [3, 0, 3, 0], [4, 0, 4, 0], [5, 0, 1, 0]])
	gb.capacity = 8
	gb.buffer.assign([0, 0])
	gb.tap(0)
	gb.tap(1)
	check(gb.streak == 1, "連擊：還在寬限內不歸零")
	gb.tap(2)
	check(gb.streak == 0 and gb.best_streak == 1, "連擊：連續 %d 下沒消除就斷掉" % (ABoard.STREAK_GAP + 1))
	# 另一個試過的規則（預設關）：沒消除但托盤多一對也算有進展
	var pb := _a(4, 1, 3, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 1, 0], [3, 0, 2, 0]])
	pb.streak_gap = 0
	pb.streak_pair = true
	pb.buffer.assign([0, 0, 1])
	pb.tap(0)
	pb.tap(1)
	pb.tap(2)
	check(pb.best_streak == 2 and pb.streak == 2, "連擊（托盤版）：中間那下讓托盤多一對，不算斷")
	var ob := _a(4, 1, 3, [[0, 0, 0, 0], [1, 0, 1, 0], [2, 0, 1, 0], [3, 0, 2, 0]])
	ob.streak_gap = 0
	ob.streak_pair = false
	ob.buffer.assign([0, 0, 1])
	ob.tap(0)
	ob.tap(1)
	ob.tap(2)
	check(ob.best_streak == 1 and ob.streak == 1, "舊規則（寬限 0、不看托盤）：中間沒消除就斷")
	check(ABoard.pair_count([0, 0, 1, 1, 2] as Array[int], "group") == 2 and ABoard.pair_count([0, 0, 1, 0] as Array[int], "line") == 1, "托盤有幾對")
	# 無限模式開旗標：同一週結果固定、可以一直玩下去
	const EB = preload("res://scripts/proto_a/a_endless_board.gd")
	var scores := []
	for t in 2:
		var eb = EB.new()
		eb.train_exit = true
		eb.chain_react = 2
		eb.start_game("2026-12-07")
		var taps := 0
		while eb.state == EB.State.PLAYING and taps < 120:
			if eb.spawn_due():
				eb.spawn_row()
				continue
			var pick := -1
			for i in eb.block_count():
				if eb.tap_ok(i):
					pick = i
					break
			if pick < 0:
				break
			var er: Dictionary = eb.tap(pick)
			if er["type"] != "exit":
				break
			taps += 1
		scores.append([eb.score, eb.rows, eb.best_streak, taps])
	check(scores[0] == scores[1] and int(scores[0][3]) > 20, "無限模式開連消旗標：同一週結果相同、不會卡住")
	# 開旗標時的提示：搜尋完盤面要回到原狀，給的解照著點一定完美過關
	const FS = preload("res://scripts/proto_a/a_flag_solver.gd")
	var solved := 0
	var replay_ok := true
	var restored := true
	for n in range(1, 13):
		var d := LevelLib.load_level("a", n)
		var fb := ABoard.new()
		fb.load_level(d)
		fb.train_exit = true
		fb.chain_react = 2
		var a0: int = fb.alive
		var fr: Dictionary = FS.new().solve_from(fb, 40000)
		restored = restored and fb.alive == a0 and fb.buffer.is_empty() and not fb.can_undo() and fb.state == ABoard.State.PLAYING
		if not bool(fr["solvable"]):
			continue
		solved += 1
		for i in fr["solution"]:
			fb.tap(int(i))
		replay_ok = replay_ok and fb.perfect()
	check(restored, "開旗標的提示：搜尋完盤面回到原狀")
	check(solved >= 10 and replay_ok, "開旗標的提示：前 12 關至少 10 關算得出解，照著點都完美過關（%d 關）" % solved)


## 2026-12-17 試玩回饋：托盤提示、斷行、星星獎勵、家具小圖圖集
func _test_playtest_1217() -> void:
	# 2026-12-19：內部名稱決定網頁版存檔的資料夾，改了玩家進度就讀不到（顯示名稱在 name_localized）
	check(String(ProjectSettings.get_setting("application/config/name")) == "Block Forest", "專案內部名稱維持不變（網頁存檔路徑靠它）")
	check(ABoard.tray_note([1, 1], "line").get("kind", "") == "pair" and ABoard.tray_note([1, 1, 2], "line").get("kind", "") == "split" and ABoard.tray_note([1], "line").is_empty(), "托盤提示：兩個同色在最後面＝再一個就消；同色被隔開＝要提醒")
	var UiS = load("res://scripts/core/line_break.gd")
	var t: String = UiS.no_orphan("沿著地圖往下一個營地出發！")
	check(t.replace("\u2060", "").replace("\u00a0", " ") == "沿著地圖往下一個營地出發！" and t.ends_with("營\u2060地\u2060出\u2060發\u2060！"), "斷行：最後 5 個字連在一起，文字本身不變")
	check(UiS.no_orphan("Tap a block to start") == "Tap a block to start", "斷行：英文不處理")
	const SR = preload("res://scripts/core/star_rewards.gd")
	var st := SaveStore.new()
	check(SR.grant(st) == 0 and SR.next(st) == [12, 500], "星星獎勵：沒有星星就沒有")
	for i in range(1, 5):
		st.mark_cleared("a", i, 3)
	var g0: int = st.gold()
	check(SR.grant(st) == 500 and st.gold() == g0 + 500 and SR.grant(st) == 0 and SR.next(st) == [24, 500], "星星獎勵：12 顆星送 500，只送一次")
	var st2 := SaveStore.new()
	check(st2.from_json(st.to_json()) and SR.grant(st2) == 0 and SR.claimed(st2, 12), "星星獎勵：重開遊戲不會再送一次")
	var old: Dictionary = JSON.parse_string(st.to_json())
	old.erase("star_claimed")
	var st3 := SaveStore.new()
	check(st3.from_json(JSON.stringify(old)) and SR.grant(st3) == 500, "星星獎勵：舊存檔補發到過的")
	var CV = load("res://scripts/ui/solo_icons.gd")
	var cfg := ConfigFile.new()
	cfg.load(CV.CFG)
	check(String(cfg.get_value("source", "hash", "")) == CV.source_hash(), "家具小圖圖集跟畫法一致（不一致就重跑 --tool=bake_solo_icons）")
	check(not CV.baked("campfire").is_empty() and CV.baked("frame").is_empty(), "家具小圖圖集：營火有、相框沒有（掛玩家自己的圖）")


## 2026-12-09 關卡排行：成績 = 第一次完美通關用時 − 連消加分（每 1 分算 1 秒），只列前 10 名和自己
func _test_chain_rank() -> void:
	const LBS = preload("res://scripts/core/leaderboard_service.gd")
	var SL = load("res://scripts/core/supabase_leaderboard.gd")
	check(LBS.rank_ms(58400, 20) == 38400 and LBS.rank_ms(5000, 100) == 0 and LBS.rank_ms(42000, 0) == 42000, "排行成績 = 用時 − 連消加分 × 1 秒，最少 0")
	var st := SaveStore.new()
	check(st.record_perfect_time("a", 7, 58400, 20) and st.perfect_chain("a", 7) == 20 and st.perfect_chain("a", 8) == 0, "存檔記下第一次完美那一次的連消加分")
	check(not st.record_perfect_time("a", 7, 30000, 90) and st.perfect_chain("a", 7) == 20, "之後再完美不覆蓋連消加分")
	var rt := SaveStore.new()
	check(rt.from_json(st.to_json()) and rt.perfect_chain("a", 7) == 20, "連消加分存檔往返")
	var path := "user://test_chain_rank.json"
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	var lb := MockLeaderboard.new(path)
	lb.submit_level_time("a:7", 58400, 20)
	var r: Dictionary = lb.load_level_times("a:7")
	check(int(r["entries"][0]["chain"]) == 20 and int(r["entries"][0]["rank_ms"]) == 38400 and int(r["me"]["rank_ms"]) == 38400, "本機排行帶連消加分與排行成績")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	check(not SL.insert_body("a:7", 58400, 0, "n:1:2:3").has("chain") and int(SL.insert_body("a:7", 58400, 20, "n:1:2:3")["chain"]) == 20, "上傳：連消加分 0 時不送（伺服器還沒更新也收得到）")
	var b: Dictionary = SL.parse_board({"entries": [{"rank": 1, "name": "n:0:0:1", "ms": 50000, "chain": 30, "me": false}, {"rank": 2, "name": "n:0:0:2", "ms": 30000, "me": true}],
		"me": {"rank": 2, "ms": 30000}, "total": 2})
	check(int(b["entries"][0]["rank_ms"]) == 20000 and int(b["entries"][1]["chain"]) == 0 and int(b["me"]["rank_ms"]) == 30000, "解析排行：有連消加分的算排行成績，舊伺服器沒有 chain 當 0")
	check(LBS.time_text(LBS.rank_ms(58400, 20)) == "0:38.4" and LBS.time_text(LBS.rank_ms(42000, 0)) == "0:42.0", "排行顯示：用排行成績（扣掉連消的秒數）")
	check(LBS.LEVEL_TOP == 10, "排行只列前 10 名")
	var off := SaveStore.new()
	off.data["online_off"] = true
	off.data["iap_tokens"] = ["tok-1"]
	var off2 := SaveStore.new()
	check(off2.from_json(off.to_json()) and bool(off2.data.get("online_off", false)) and off2.data.get("iap_tokens", []) == ["tok-1"], "關掉線上排行、已發放的付款代號重開遊戲後還在")
	var sql := FileAccess.get_file_as_string("res://docs/supabase/player_names.sql")
	var up := FileAccess.get_file_as_string("res://docs/supabase/chain_rank.sql")
	check("order by greatest(t.ms - t.chain * 1000, 0)" in sql and "order by greatest(t.ms - t.chain * 1000, 0)" in up and "p_limit int default 10" in up, "伺服器排行也看用時 − 連消加分、預設前 10 名")
	var gsrc := FileAccess.get_file_as_string("res://scripts/ui/game_a.gd")
	check("record_perfect_time(proto, level_no, _elapsed(), chain_pts)" in gsrc, "完美過關記錄帶連消加分")


## 2026-12-18 手遊邏輯健檢測試
func _test_mobile_audit() -> void:
	# 1. 原子寫入與 .bak 自動還原
	var sp := "user://test_atomic_save.json"
	var sp_abs := ProjectSettings.globalize_path(sp)
	for suf in ["", ".bak", ".tmp"]:
		DirAccess.remove_absolute(sp_abs + suf)
	var st := SaveStore.new()
	st.add_gold(777)
	check(st.save_to(sp), "原子寫入成功")
	st.add_gold(111)
	check(st.save_to(sp), "第二次存檔產生 .bak")
	check(FileAccess.file_exists(sp + ".bak"), ".bak 備份存在")
	# 破壞主檔：從 .bak 還原
	var bad_f := FileAccess.open(sp, FileAccess.WRITE)
	bad_f.store_string("{broken json")
	bad_f.close()
	var st_rec := SaveStore.new()
	check(st_rec.load_from(sp) and st_rec.gold() == 777, "主檔損毀時從 .bak 自動還原")
	for suf in ["", ".bak", ".tmp"]:
		DirAccess.remove_absolute(sp_abs + suf)

	# 2. slot_expanded 與探險遺物不衝突
	var b := ABoard.new()
	b.load_level({"width": 3, "height": 3, "colors": 3, "blocks": [[0, 0, 0, 0], [1, 0, 0, 0], [2, 0, 0, 0]]})
	b.capacity = 6  # 模擬登山杖（+1 格）
	check(b.expand_buffer() and b.capacity == 7 and b.slot_expanded, "有登山杖（6 格）仍可用托盤 +1 格")
	check(not b.expand_buffer(), "托盤 +1 格每關仍限用一次")
	var b2 := ABoard.new()
	b2.load_level({"width": 3, "height": 3, "colors": 3, "blocks": [[0, 0, 0, 0], [1, 0, 0, 0], [2, 0, 0, 0]]})
	b2.capacity = 4  # 模擬狐狸面具（-1 格）
	check(b2.expand_buffer() and b2.capacity == 5 and not b2.expand_buffer(), "有狐狸面具（4 格）也只能用一次托盤 +1 格")

	# 3. 新手過第 1 關（未解鎖探險）時訪客不要求探險樹膠 resin
	var VS = load("res://scripts/core/visitors.gd")
	var vs_st := SaveStore.new()
	vs_st.mark_cleared("a", 3, 3)  # 第 3 關有營地可採收（sprout -> pinecone），但尚未解鎖探險（第 18 關）
	var v_ask: Dictionary = VS.today(vs_st, "2026-12-18")
	check(String(v_ask.get("task", "")) != "mat" or String(v_ask.get("arg", "")) != "resin", "未解鎖探險的新手不抽樹膠委託")

	# 4. 無限模式快照序列化與還原
	var EB = load("res://scripts/proto_a/a_endless_board.gd")
	var eb1 = EB.new()
	eb1.start_game("2026-W50")
	for k in eb1.pos.size():
		if eb1.can_exit(k):
			eb1.tap(k)
			break
	var snap: Dictionary = eb1.to_dict()
	var eb2 = EB.new()
	check(eb2.from_dict(snap) and eb2.score == eb1.score and eb2.exits == eb1.exits and eb2.buffer == eb1.buffer and eb2.remaining() == eb1.remaining(), "無限模式快照還原後狀態一致")

	# 5. Android 分享連結
	var Rel = load("res://scripts/core/release.gd")
	check(Rel.PLAY_URL.begins_with("https://play.google.com/") and Rel.share_url() != "", "分享連結函式正常")


## 2026-12-18 成長與手感升級測試
func _test_growth_polish() -> void:
	var WS = load("res://scripts/core/win_streak.gd")
	var RP = load("res://scripts/core/review_prompt.gd")
	var LN = load("res://scripts/core/local_notify.gd")
	var BG = load("res://scripts/core/badges.gd")
	var st := SaveStore.new()

	# 1. 主線連勝與同關連敗保底
	for k in 5:
		WS.on_win(st, "a", k + 1)
	var pk: Dictionary = WS.perks(st)
	check(WS.count(st) == 5 and int(pk["undo"]) == 1 and bool(pk["guard"]) and int(pk["hint"]) == 1, "5 連勝享有撤銷、護盾、提示福利")
	WS.on_fail(st, "a", 6)
	WS.on_fail(st, "a", 6)
	check(WS.count(st) == 0 and not WS.pity_hint(st, "a", 6), "連敗 2 次尚未觸發保底")
	WS.on_fail(st, "a", 6)
	check(WS.pity_hint(st, "a", 6) and not WS.pity_hint(st, "a", 7), "同關連敗 3 次觸發免費提示保底")
	WS.on_win(st, "a", 6)
	check(not WS.pity_hint(st, "a", 6) and WS.count(st) == 1, "過關後清除保底並重新累計連勝")

	# 2. 高光評分引導
	check(not RP.should_ask(st, "a", 5, false, "2026-12-18"), "第 5 關一般關卡不跳評分")
	check(RP.should_ask(st, "a", 10, false, "2026-12-18"), "打倒第 10 關頭目觸發評分引導")
	RP.mark_asked(st, "2026-12-18")
	check(not RP.should_ask(st, "a", 25, true, "2026-12-18"), "同一天不重複詢問評分")
	RP.mark_asked(st, "2026-12-19")
	check(not RP.should_ask(st, "a", 25, true, "2026-12-20"), "超過終生上限 2 次不再詢問")

	# 3. 本機推播提醒
	check(not LN.next_plan(st, "2026-12-18").is_empty(), "開啟通知時產生隔日提醒")
	st.data["settings"]["notify"] = false
	check(LN.next_plan(st, "2026-12-18").is_empty(), "關閉通知時回傳空計畫")

	# 4. 尾盤自動連飛收尾
	var ab := ABoard.new()
	ab.load_level({"width": 3, "height": 2, "colors": 3, "blocks": [
		[0, 0, 0, 0], [1, 0, 0, 0], [2, 0, 0, 0],
	]})
	var auto: Array[int] = ab.auto_finish_order()
	check(auto.size() == 3, "剩 3 塊且路通時可自動收尾")
	var ab_lock := ABoard.new()
	ab_lock.load_level({"width": 3, "height": 2, "colors": 3, "blocks": [
		[0, 0, 0, 0, ABoard.Kind.KEY, 1], [1, 0, 0, 0, ABoard.Kind.LOCK, 1], [2, 0, 0, 0],
	]})
	check(ab_lock.auto_finish_order().is_empty(), "有鎖鑰特殊方塊時不觸發自動收尾")

	# 2026-12-23：試算的副本漏抄盤面格子，串滑出時會無限迴圈（第 2 關就卡死）
	var ab_wall := ABoard.new()
	ab_wall.train_exit = true
	ab_wall.load_level({"width": 3, "height": 2, "colors": 3, "blocks": [
		[0, 0, 0, 1], [1, 0, 0, 1], [2, 0, 0, 1],
	]})
	var auto_wall: Array[int] = ab_wall.auto_finish_order()
	for wb in auto_wall:
		if ab_wall.is_alive(wb):
			ab_wall.tap(wb)
	check(not auto_wall.is_empty() and ab_wall.state == ABoard.State.WON, "一整串同色方塊也能自動收尾，照順序點真的會清空")

	# 5. 第一次存夠金幣買家具提示
	var st_buy := SaveStore.new()
	st_buy.mark_cleared("a", 1, 3)
	st_buy.add_gold(100)
	check(BG.cabin_first_buy(st_buy), "過第 1 關且金幣>=80 未買過家具時亮首購提示")
	st_buy.buy("plant", 80)
	check(not BG.cabin_first_buy(st_buy), "買過第一件家具後不再亮首購提示")

	# 6. 季節通行證調順後經驗與新手直進第 1 關
	var SP = load("res://scripts/core/season_pass.gd")
	check(SP.XP_STAR == 10 and SP.XP_DAILY == 40 and SP.XP_VISITOR == 80, "通行證經驗已調順")
	var mm_src := FileAccess.get_file_as_string("res://scripts/ui/main_menu.gd")
	check("_start_ftue_level.call_deferred()" in mm_src, "新手進場直接開第 1 關")


func _test_garden() -> void:
	var G = load("res://scripts/core/garden.gd")
	var CK = load("res://scripts/core/cooking.gd")
	var VI = load("res://scripts/core/visitors.gd")
	var st := SaveStore.new()
	check(not G.is_open(st) and not bool(G.on_clear(st)["grew"]), "過 3 關才開菜圃")
	for lv in range(1, 4):
		st.mark_cleared("a", lv, 3)
	check(G.is_open(st) and not G.used(st), "過 3 關開菜圃；還沒打開過不算用過")
	check(G.ripe_count(st) == 1, "第一次打開就有一塊熟的胡蘿蔔")
	check(int(G.harvest(st, 0)["n"]) == 2 and CK.count(st, "crop_carrot") == 2 and G.harvest(st, 0).is_empty(), "收成進背包、不能重複收")
	check(not G.plant(st, 0, "crop_corn") and G.seeds(st).size() == 3 and G.shelves(st) == 2, "一開始三種種子；看得到下一區但不能種")
	st.mark_cleared("a", 30, 3)
	check(G.plant(st, 0, "crop_corn") and G.seeds(st).size() == 4 and G.shelves(st) == 2, "打倒第 30 關頭目拿到玉米")
	check(not G.plant(st, 0, "crop_carrot") and not G.plant(st, 9, "crop_carrot"), "種了的地、不存在的地不能種")
	# 2026-12-22：第二區起每區三種，分別是那一區的第 5、10、15 關頭目
	const CB = preload("res://scripts/core/chapter_boss.gd")
	const TH = preload("res://scripts/core/themes.gd")
	const FI = preload("res://scripts/core/fishing.gd")
	const PXI = preload("res://scripts/ui/pixel_items.gd")
	const GA = preload("res://scripts/ui/garden_art.gd")
	var seeds_ok: bool = G.CROPS.size() == TH.count() * 3
	var art_ok := true
	var fish_ids := {}
	for i in G.CROPS.size():
		var c: Dictionary = G.CROPS[i]
		var cid := String(c["id"])
		if i >= 3:
			seeds_ok = seeds_ok and CB.is_boss("a", int(c["boss"])) and int(c["boss"]) == TH.first_level(i / 3) + 4 + (i % 3) * 5 and G.seed_of(int(c["boss"]))["id"] == cid
		else:
			seeds_ok = seeds_ok and not c.has("boss")
		art_ok = art_ok and PXI.SPRITES.has(cid) and GA.ART.has(cid + "_2") and GA.ART.has(cid + "_3")
		fish_ids[String(c["fish"])] = not FI.find(String(c["fish"])).is_empty()
	check(seeds_ok, "每區三種作物，第二區起由第 5、10、15 關頭目解鎖")
	check(art_ok, "每種作物都有物品圖和兩張植株圖")
	check(fish_ids.size() == G.CROPS.size() and not fish_ids.values().has(false), "每種作物引來不同的魚")
	var used_in := {}
	for r in CK.RECIPES:
		check(PXI.SPRITES.has(String(r["id"])), "料理有像素圖 " + String(r["id"]))
		for mt in r["mat"]:
			used_in[mt] = true
	check(G.CROPS.all(func(c: Dictionary) -> bool: return used_in.has(c["id"])), "每種作物都有料理")
	# 作物當魚餌：一定看得到指定的魚、用掉一個作物和一次免費竿數
	var lure_ok := true
	for d in range(1, 29):
		for spot in FI.SPOTS:
			for c in G.CROPS:
				var lf: Dictionary = FI.lure_fish(String(c["id"]), spot)
				var tri: Array = FI.shadows("2026-05-%02d" % d, 1, false, String(c["id"]), spot).map(func(x: Dictionary) -> String: return String(x["id"]))
				lure_ok = lure_ok and tri.size() == 3 and (lf.is_empty() or String(lf["id"]) in tri) and tri.count(tri[0]) == 1 and tri[1] != tri[2]
	check(lure_ok, "用作物當魚餌，三個魚影裡一定有指定的魚")
	check(FI.lure_fish("crop_blueberry", "pond").is_empty() and FI.lure_fish("crop_blueberry", "lake")["id"] == "rainbow", "虹鱒只在湖邊引得來")
	var ls := SaveStore.new()
	ls.data["bag"]["crop_strawberry"] = 9
	ls.data["bag"]["crop_blueberry"] = 1
	var ld := "2026-12-22"
	check(FI.lures(ls, "pond") == ["crop_strawberry"], "只列出這裡用得上的作物")
	var lslot: int = FI.shadows(ld, 0, false, "crop_strawberry").map(func(x: Dictionary) -> String: return String(x["id"])).find("sakura_trout")
	check(FI.cast(ls, ld, true, "crop_strawberry", "pond", lslot).get("id", "") == "sakura_trout" and FI.left(ls, ld) == FI.PER_DAY - 1 and int(ls.data["bag"]["crop_strawberry"]) == 8, "冬天用草莓釣到櫻鱒，用掉一個作物和一竿")
	while FI.left(ls, ld) > 0:
		FI.cast(ls, ld, false, "crop_strawberry")
	check(FI.cast(ls, ld, true, "crop_strawberry").is_empty() and int(ls.data["bag"]["crop_strawberry"]) == 4, "次數用完，作物不能多釣、也不會被扣")
	var gsrc := FileAccess.get_file_as_string("res://scripts/ui/game_a.gd")
	var dw := gsrc.substr(gsrc.find("func _daily_win"), 2500)
	check(dw.find("Garden.on_clear") > dw.find("if rec[\"first\"]") and dw.find("Garden.on_clear") < dw.find("	else:\n		var best"), "第一次完成每日挑戰菜圃會長，練習不算")
	for k in 4:
		G.on_clear(st)
	check(G.harvest(st, 0).is_empty() and G.on_clear(st)["ripe"] == ["crop_corn"], "玉米過 5 關才熟")
	var rt := SaveStore.new()
	rt.from_json(st.to_json())
	check(G.ripe_count(rt) == 1 and int(rt.data["garden"]["harvests"]) == 1, "菜圃存檔往返")
	G.harvest(st, 0)
	G.plant(st, 1, "crop_carrot")
	G.on_clear(st)
	G.on_clear(st)
	check(bool(G.harvest(st, 1)["worm"]) and CK.count(st, "bait_common") == 1, "第 3 次收成挖到蚯蚓")
	st.data["bag"]["crop_potato"] = 2
	check(CK.cook(st, "dish_veg_soup") and CK.count(st, "crop_potato") == 0 and CK.count(st, "crop_carrot") == 3, "用作物煮料理")
	var asked := false
	for d in range(1, 29):
		var t: Dictionary = VI.today(st, "2026-02-%02d" % d)
		asked = asked or String(t["task"]) == "crop"
	check(asked, "種過菜之後訪客會來要作物")


## 存檔壞掉（2026-12-25）：用備份救回、備份不被壞檔蓋掉、只有壞掉的那一欄歸零
func _test_save_damage(good: String, path: String) -> void:
	var write := func(p: String, t: String) -> void:
		var f := FileAccess.open(p, FileAccess.WRITE)
		f.store_string(t)
		f.close()
	var ends := ["", ".bak", ".bad", ".tmp"]
	var half := good.left(good.length() / 2)
	write.call(path, half)
	write.call(path + ".bak", good)
	var a := SaveStore.new()
	check(a.load_from(path) and a.to_json() == good, "主檔斷半：用備份救回")
	check(FileAccess.get_file_as_string(path + ".bak") == good and FileAccess.get_file_as_string(path + ".bad") == half, "救回後備份還是好的，壞檔另外留著")
	write.call(path, half)
	write.call(path + ".bak", half)
	var b := SaveStore.new()
	check(not b.load_from(path) and b.save_to(path) and b.save_to(path), "兩份都壞：從頭開始，還能存")
	check(FileAccess.get_file_as_string(path + ".bad") == half, "存兩次之後壞檔還在")
	for e: String in ends:
		if FileAccess.file_exists(path + e):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(path + e))
	var full: Dictionary = JSON.parse_string(good)
	var plain := SaveStore.new()
	plain.from_json(good)
	var bad := []
	for k: String in full:
		for v: Variant in [null, 5, "x", [], {}]:
			if SaveStore._same_type(v, full[k]):
				continue
			var d := full.duplicate(true)
			d[k] = v
			var t := SaveStore.new()
			var ok: bool = t.from_json(JSON.stringify(d)) == true
			for other: String in full:
				ok = ok and SaveStore._same_type(t.data.get(other), plain.data[other])
			if k != "cleared":
				ok = ok and t.data["cleared"] == plain.data["cleared"]
			if k != "gold":
				ok = ok and t.data["gold"] == plain.data["gold"]
			if not ok:
				bad.append("%s=%s" % [k, JSON.stringify(v)])
	check(bad.is_empty(), "一欄壞掉只影響那一欄：%s" % ", ".join(bad))
