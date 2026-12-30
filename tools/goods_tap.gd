extends "res://tools/head_tap.gd"
## 第二階段五頁的點擊檢查（2026-12-29）：市集、背包、今日委託、人物、相簿都用滑鼠點一遍，順便截圖。
## --tool=goods_tap --pixel [--out=<資料夾>] [--lang=es] [--h=1600]；會讀寫相簿資料夾，先把 APPDATA 指到別處再跑。
## 不截圖時加 --headless，不會跳出視窗；要截圖時加 --away，並放一份 override.cfg（mode=1、no_focus=true），用完刪掉

var _out := ""
var _lang := "zh"
var _h := 1280


func _ready() -> void:
	SaveData.enabled = false
	if "--away" in OS.get_cmdline_user_args():  # 引擎啟動時會把視窗拉回螢幕內，所以開好之後再移到螢幕外
		get_window().position = Vector2i(-6000, 0)
		get_window().mode = Window.MODE_WINDOWED
		get_window().position = Vector2i(-6000, 0)
	load("res://scripts/ui/cabin_view.gd").clock_hour = 12
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			_out = a.substr(6)
			DirAccess.make_dir_recursive_absolute(_out)
		elif a.begins_with("--lang="):
			_lang = a.substr(7)
		elif a.begins_with("--h="):
			_h = int(a.substr(4))
		elif a.begins_with("--hour="):
			load("res://scripts/ui/cabin_view.gd").clock_hour = int(a.substr(7))
	I18n.set_language(_lang, false)
	await _market()
	await _bag()
	await _request()
	await _dress()
	await _album()
	print("點擊檢查完成：問題 %d 個" % _bad)
	get_tree().quit()


func _page(pg: String, gold: int, bag: Dictionary = {}, prep := Callable()) -> Node:
	var menu := await _open("settings", gold)
	_sv.size = Vector2i(720, _h)
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	SaveData.store.data["bag"] = bag.duplicate()
	if prep.is_valid():
		prep.call(SaveData.store)
	for i in 3:
		await get_tree().process_frame
	var t0 := Time.get_ticks_usec()
	(menu.forest if pg in ["visitor", "character", "album"] else menu.adventure).call("show_" + pg)
	await get_tree().process_frame
	print("打開 %s：%d ms" % [pg, (Time.get_ticks_usec() - t0) / 1000])
	await _wait()
	return menu


func _wait() -> void:
	for i in 8:
		await get_tree().process_frame


func _by(n: Node, key: String, val: Variant = null) -> Button:
	for b: Button in n.find_children("*", "Button", true, false):
		if b.has_meta(key) and (val == null or b.get_meta(key) == val) and b.is_visible_in_tree() and not b.is_queued_for_deletion():
			return b
	return null


## 吊牌上的第 k 顆按鍵
func _key(menu: Node, k: int) -> Button:
	var d: Node = menu._dialog if is_instance_valid(menu._dialog) else menu.forest._dlg
	if not is_instance_valid(d):
		return null
	var out := d.find_children("*", "Button", true, false)
	return out[k] if k < out.size() else null


func _hit(b: Button, what: String) -> void:
	if b == null:
		_check(what + "（找不到按鍵）", false)
		return
	await _tap(b)
	await _wait()


func _shot(name: String) -> void:
	if _out == "":
		return
	await get_tree().create_timer(0.35).timeout
	await RenderingServer.frame_post_draw
	_sv.get_texture().get_image().save_png("%s/%s_%s.png" % [_out, _lang, name])


func _market() -> void:
	var menu := await _page("market", 0)
	await _shot("market_empty")
	await _hit(_by(menu, "ghost", "resin"), "市集點影子")
	_check("市集：影子只說去哪裡拿，不能賣", menu._dialog.find_children("*", "Button", true, false).size() == 1 and SaveData.store.gold() == 0)
	await _shot("market_ghost")
	await _hit(_key(menu, 0), "關閉")
	await _hit(_by(menu, "listing"), "市集沒錢")
	_check("市集：沒錢時吊牌只有關閉", menu._dialog.find_children("*", "Button", true, false).size() == 1)
	await _shot("market_poor")
	menu = await _page("market", 0, {}, func(st) -> void:  # 剛開市集的新玩家：森林探險還沒開
		st.data["unlocked"] = []
		st.data["cleared"]["a"] = (st.data["cleared"]["a"] as Array).slice(0, 10))
	await _shot("market_new")
	await _hit(_by(menu, "ghost", "resin"), "新玩家點影子")
	var plain := func(t: String) -> String:  # 去掉換行處理加的不可見字元和空格
		return t.replace(char(0x2060), "").replace(char(0xa0), "").replace(" ", "")
	var words: Array = menu._dialog.find_children("*", "Label", true, false).map(func(l: Node) -> String: return l.text)
	_check("市集：還沒開放的寫第幾關開", words.any(func(t: String) -> bool: return plain.call(tr("第 %d 關開放") % 18) in plain.call(t)))
	_check("市集：現在拿得到的排前面", String(menu.find_children("*", "Button", true, false).filter(func(b: Node) -> bool: return b.has_meta("ghost"))[0].get_meta("ghost")) == "specimen_goldfish")
	await _shot("market_locked")
	menu = await _page("market", 5000, {"pinecone": 2, "resin": 1})
	await _hit(_by(menu, "listing"), "市集買")
	await _shot("market_buy")
	await _hit(_key(menu, 0), "購買")
	_check("市集：買了一件", SaveData.store.gold() < 5000 and (SaveData.store.data["market"]["sold_out"] as Array).size() == 1)
	_check("市集：買完那格不能再按", _by(menu, "listing", int(SaveData.store.data["market"]["sold_out"][0])).disabled)
	var g: int = SaveData.store.gold()
	var n := int(SaveData.store.data["bag"].get("pinecone", 0))
	await _hit(_by(menu, "mine", "pinecone"), "市集賣")
	await _shot("market_sell")
	for k in n:
		await _hit(_key(menu, 0), "賣出")
	_check("市集：連賣 %d 個，賣光吊牌自己收" % n, SaveData.store.gold() == g + 27 * n and not SaveData.store.data["bag"].has("pinecone") and not is_instance_valid(menu._dialog))
	await _shot("market_after")


func _bag() -> void:
	var menu := await _page("bag", 100)
	await _shot("bag_empty")
	for id: String in ["specimen_goldfish", "crucian"]:
		await _hit(_by(menu, "ghost", id), "背包點影子 " + id)
		_check("背包：影子 %s 有來源" % id, is_instance_valid(menu._dialog) and menu._dialog.find_children("*", "HBoxContainer", true, false).any(func(c: Node) -> bool: return c.has_meta("source")))
		await _hit(_key(menu, 0), "關閉")
	menu = await _page("bag", 100, {"pinecone": 1, "trout": 2})
	_check("背包：有的不會再出現影子", _by(menu, "ghost", "pinecone") == null and _by(menu, "good", "pinecone") != null)
	await _shot("bag_few")
	var full := {}
	for id in load("res://scripts/core/market.gd").ITEMS:
		full[id] = 12
	for id in ["bait_common", "bait_rare", "bait_gold", "trout", "crab", "crop_corn", "crop_carrot", "dish_soup", "dish_feast", "dish_pie", "crop_grape", "koi"]:
		full[id] = 2
	menu = await _page("bag", 100, full)
	await _shot("bag_full")
	for id: String in ["resin", "bait_rare", "trout", "crop_corn"]:
		await _hit(_by(menu, "good", id), "背包 " + id)
		_check("背包：點 %s 有吊牌" % id, is_instance_valid(menu._dialog))
		if id == "resin":
			await _shot("bag_tag")
		await _hit(_key(menu, 0), "關閉")
	var old: Node = menu.adventure.scene._view
	await _hit(_find(menu, tr("今日委託")) if _find(menu, tr("今日委託")) else _sign_of(menu, tr("今日委託")), "背包到今日委託")
	_check("背包：到今日委託", not is_instance_valid(old))


func _sign_of(menu: Node, text: String) -> Button:
	for l: Label in menu.find_children("*", "Label", true, false):
		if l.text == text and l.is_visible_in_tree():
			var p: Node = l.get_parent()
			while p and not p is Button:
				p = p.get_parent()
			if p:
				return p
	return null


func _want(task: String, arg: String, need: int) -> Callable:
	return func(st) -> void:
		for id in ["campfire", "pond"]:
			if not st.owns(id):
				st.data["cabin"].append(id)
		var V = load("res://scripts/core/visitors.gd")
		V.today(st, SaveData.today())
		var t: Dictionary = V.state(st, SaveData.today())["t"]
		t["task"] = task
		t["arg"] = arg
		t["need"] = need


func _request() -> void:
	var menu := await _page("visitor", 100, {}, _want("any_fish", "any_fish", 3))
	await _shot("request_lack")
	_check("委託：缺魚時按鍵是去釣魚", _by(menu, "act") != null and _by(menu, "act").text == tr("去釣魚"))
	menu = await _page("visitor", 100, {"trout": 4, "resin": 2}, _want("dish", "dish_smoked", 1))
	await _shot("request_dish")
	await _hit(_by(menu, "dish", "dish_skewer"), "點烤魚串")
	await _shot("request_cook")
	await _hit(_key(menu, 0), "煮")
	_check("委託：煮好一份", int(SaveData.store.data["bag"].get("dish_skewer", 0)) == 1)
	await _hit(_by(menu, "dish", "dish_veg_soup"), "點缺材料的")
	_check("委託：缺材料只有關閉", menu._dialog.find_children("*", "Button", true, false).size() == 1)
	await _hit(_key(menu, 0), "關閉")
	await _hit(_by(menu, "act"), "煮好交給牠")
	_check("委託：交出去、收到信", (SaveData.store.data["visitors"]["letters"] as Array).size() == 1 and SaveData.store.gold() > 100)
	await _wait()
	menu.forest._close()
	menu._close_dialog()
	menu.forest.show_request()
	await _wait()
	await _shot("request_done")
	_check("委託：完成後沒有主按鍵", _by(menu, "act") == null)
	var box: Control = menu.adventure.scene._view
	for b: Button in box.find_children("*", "Button", true, false):
		if b.position == Vector2(4, b.position.y / 4) * 4 and b.size == Vector2(52, 48) * 4:
			await _hit(b, "信箱")
			break
	_check("委託：信箱打開", is_instance_valid(menu._dialog))
	await _shot("request_letters")


func _dress() -> void:
	var give := func(st) -> void:
		for id in ["pet_orangecat", "pet_shiba"]:
			load("res://scripts/core/products.gd").give(st, id)
	var menu := await _page("character", 9999, {}, give)
	await _shot("dress")
	await _hit(_by(menu, "body", "girl"), "女生")
	_check("人物：換女生", String(SaveData.store.data["avatar"].get("body", "")) == "girl")
	var ids := []
	for b: Button in menu.find_children("*", "Button", true, false):
		if b.has_meta("cloth") and String(b.get_meta("cloth")) != "":
			ids.append(String(b.get_meta("cloth")))
	await _hit(_by(menu, "cloth", ids[1]), "試穿")
	_check("人物：試穿不扣錢", SaveData.store.gold() == 9999 and _by(menu, "buy", ids[1]) != null)
	await _hit(_by(menu, "off"), "取消試穿")
	_check("人物：取消試穿", _by(menu, "off") == null)
	await _hit(_by(menu, "cloth", ids[1]), "再試穿")
	for tab: String in ["head", "face"]:
		await _hit(_by(menu, "tab", tab), tab)
		var list := []
		for b: Button in menu.find_children("*", "Button", true, false):
			if b.has_meta("cloth") and String(b.get_meta("cloth")) != "" and not b.is_queued_for_deletion():
				list.append(b)
		await _hit(list[0], "試穿 " + tab)
	await _shot("dress_try3")
	await _hit(_by(menu, "buy", ids[1]), "買")
	await _shot("dress_buy")
	await _hit(_key(menu, 0), "確定買")
	_check("人物：買好並穿上", SaveData.store.gold() < 9999 and load("res://scripts/core/products.gd").owns(SaveData.store, ids[1]))
	await _hit(_by(menu, "tab", "outfit"), "服裝")
	await _shot("dress_owned")
	await _hit(_by(menu, "tab", "pets"), "寵物")
	await _shot("dress_pets")
	var was: bool = load("res://scripts/core/products.gd").pet_on(SaveData.store, "pet_shiba")
	await _hit(_by(menu, "pet", "pet_shiba"), "柴犬")
	_check("人物：寵物帶出門／在家切換", load("res://scripts/core/products.gd").pet_on(SaveData.store, "pet_shiba") != was)


func _album() -> void:
	var Photos = load("res://scripts/core/photos.gd")
	for p in Photos.list():
		if String(p).get_file().begins_with("check_"):
			Photos.remove(p)
	var menu := await _page("album", 100)
	if Photos.list().is_empty():
		await _shot("album_empty")
	# 拍真的營地當照片
	menu.show_cabin("out")
	await _wait()
	var im := Image.create(720, 704, false, Image.FORMAT_RGBA8)
	if DisplayServer.get_name() != "headless":  # 沒有視窗時畫不出東西，用空白照片
		await get_tree().create_timer(0.3).timeout
		await RenderingServer.frame_post_draw
		im = _sv.get_texture().get_image().get_region(Rect2i(0, 0, 720, 704))
	for k in 8:
		Photos.save(im, "check_%d" % k)
	menu.forest.show_album()
	await _wait()
	await _shot("album_1")
	var first := String(_by(menu, "photo").get_meta("photo"))
	await _hit(_by(menu, "turn", 1), "下一頁")
	_check("相簿：翻頁", _by(menu, "photo") != null and String(_by(menu, "photo").get_meta("photo")) != first)
	await _shot("album_2")
	await _hit(_by(menu, "photo"), "點照片")
	_check("相簿：放大", is_instance_valid(menu.forest._dlg))
	await _shot("album_photo")
	var n: int = Photos.list().size()
	await _hit(_key(menu, 1), "刪除")
	_check("相簿：刪一張", Photos.list().size() == n - 1)
	await _hit(_by(menu, "photo"), "點最後一張")
	await _hit(_key(menu, 1), "刪除")
	_check("相簿：刪到這頁沒有了就回上一頁", _by(menu, "photo") != null)
	for k in 8:
		Photos.remove("user://photos/check_%d.png" % k)
