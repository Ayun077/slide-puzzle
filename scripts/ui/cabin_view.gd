extends Control
const ItemLand = preload("res://scripts/ui/item_land.gd")
const MoveHint = preload("res://scripts/ui/move_hint.gd")
const GLOWS := ["campfire", "tent", "camp_lantern", "lanterns", "lamp", "fireplace", "fest_rabbit_lantern"]
const SoloIcons = preload("res://scripts/ui/solo_icons.gd")  # 預先畫好的家具小圖
const CampFire = preload("res://scripts/ui/camp_fire.gd")
const AADraw = preload("res://scripts/ui/aa_draw.gd")
const PixelPerson = preload("res://scripts/ui/pixel_person.gd")
const PixelPets = preload("res://scripts/ui/pixel_pets.gd")
const PixelOutdoor = preload("res://scripts/ui/pixel_outdoor.gd")
const PixelIndoor = preload("res://scripts/ui/pixel_indoor.gd")
const PixelAreas = preload("res://scripts/ui/pixel_areas.gd")
const FurnitureUse = preload("res://scripts/ui/furniture_use.gd")
const PixelSprites = preload("res://scripts/ui/pixel_sprites.gd")
## 小木屋（全部程式繪製，手作繪本風：每樣東西有深色描邊、亮面、地上陰影）。
## area = "in" 畫屋內房間，"out" 畫屋外營地；已買的家具畫在固定位置。
## solo 不是空字串時只畫那一件（商店卡片的預覽圖）。

const Ui = preload("res://scripts/ui/ui.gd")
const APictures = preload("res://scripts/proto_a/a_pictures.gd")
const CabinItems = preload("res://scripts/core/cabin_items.gd")
const PixelGrowth = preload("res://scripts/ui/pixel_growth.gd")
const React = preload("res://scripts/ui/furniture_react.gd")

const PX_INK := Color("#3a2414")      # 像素模式的描邊
const INK := Color("#5a3b22")          # 描邊
const WOOD := Color("#b07a4a")
const WOOD_D := Color("#8b5a3c")
const WOOD_L := Color("#d39a63")
## 夜晚主題：屋內整體調暗，燈、壁爐、蠟燭的光才明顯（2026-11-23 修正夏夜屋內仍像白天）
const NIGHT_THEMES := ["halloween", "summer", "mushroom"]
## 現在幾點（0～23）；-1 = 看裝置時間。晚上 19 點到早上 6 點，屋外營地變成夜景（2026-12-02 星星、營燈光暈）
static var clock_hour := -1
const ANIMATED := ["fireplace", "cat", "clock", "campfire", "lanterns", "dog", "pond", "table", "tent"]

var area := "in"
var owned: Array = []
var frame_rows: Array = []   # 相框裡的像素圖
var solo := ""
var solo_icon := false           # 像素模式的單件家具：只畫家具本身（去背），不畫房間（家具清單、物品圖鑑用）
var cabin_theme := ""            # 小屋主題：xmas / sakura / halloween（商店買的），空字串 = 原本的樣子
var pets: Array = []             # 擁有的寵物 id（pet_fox…）
var sets: Array = []             # 擁有的主題家具套組 id（set_xmas…）
var season := ""                 # 季節（spring/summer/autumn/winter），空字串 = 不套用
var weather := ""                # 天氣（sun/rain/snow）
var frame_style := ""            # 牆上相框的造型
var show_hint := true            # 空蕩蕩時的提示文字（主頁橫幅不顯示）
var people: Array = []           # 在這裡走動的人物外觀（第一個是玩家，其他是拜訪過的朋友）
var music_on := true             # 音樂開著時人物會不時跳舞
var growth: Array = []           # 屋外營地：過關長出來的小東西（CampGrowth.list，2026-12-01）
var _growth_at := 0.0
var growth_new: Array = []       # 這次才第一次看到的（關卡編號），閃幾秒
var growth_ripe: Array = []      # 今天熟了可以採收的（關卡編號），頭上冒小泡泡
var carvings := 0                # 木匠來訪送的小方塊有幾塊（visitors.gd blocks，2026-12-19）
var landmarks: Array = []        # 已經蓋好的主題地標（主題編號，CampGrowth.LANDMARKS）
var camp_tap := false            # 自己的屋外營地：點熟的東西採收、點池塘／營火／信箱、點小木屋進屋內
var camp_tap_any := false        # 主頁橫幅：沒點到東西也發 "camp"（2026-12-02 開發者：只有點小木屋進屋內，其他地方能採收）
var musicbox_tap := false        # 點屋內的音樂盒開選唱片視窗（2026-11-24；ForestPages.setup_view 只在自己的屋內打開）
var _press_at := Vector2(-1, -1)
var road := false                # 主頁場景版的泥土小路（pixel_road.gd）
var walk_from := 0.06            # 人物走動的範圍（畫面寬度比例）
var walk_to := 0.94
var person_scale := 1.4          # 人物大小（2026-11-23 開發者覺得太小，0.9 → 1.4；人物頁再放大）
var _t := 0.0
## 動畫更新頻率（每秒幾次重畫）：0 = 每幀。商店等清單裡的小預覽設低一點，十幾張同時在動會卡（2026-11-26）
var anim_fps := 0.0
var _since_draw := 0.0
var _ptex: ImageTexture      # 像素模式：屋外背景（快取，主題／季節／天氣／家具／大小變了才重畫）
var _pkey := ""
var _panch := {}
var _itex: ImageTexture      # 像素模式：屋內（快取）
var _ikey := ""
var _ianch := {}
## 家具自由擺放（2026-11-25 開發者：「家具自由擺放」；只有像素模式）：
## layout = 這個空間裡移動過的家具 {id: [x, y]}（位移，畫面寬高比例）。移動過的家具（和正在搬的 edit_item）
## 不畫進背景，改成各自一張圖層（只有這件家具的房間 − 空房間）疊在最上面、照位移畫。
var guests := {}  # 搬進閣樓／船屋的收藏：{家具 id: 第幾格}（2026-12-22）
var layout := {}
var edit_mode := false           # 擺放模式：在畫面上拖動 edit_item
var edit_item := ""
signal layout_edited             # 放開手指（存檔用）
signal item_picked(id: String, moved: bool)  # 在畫面上直接按住一件家具、放開之後（2026-12-30）
var drag_hint := false           # 還沒搬過家具：畫一隻手示範拖動
var _picked_now := false
var _hung := ""                  # 最後落地的那件（吊床掛上去會晃）
var _landed := ""                # 剛買、剛落地的家具（彈一下、揚灰塵）
var _land_t := 0.0
var _dragged := false
signal camp_tapped(what: String)  # 屋外營地點到東西（2026-12-01）："harvest:<關卡>"、"pond"、"campfire"、"mailbox"
var _drag_from := Vector2(-1, -1)
var _drag_off := Vector2.ZERO
static var _layer_cache := {}
var _atex: ImageTexture      # 像素模式：擴建空間／章節風景（快取）
var _akey := ""
var _aanch := {}
## 2026-11-25：像素背景也在所有 CabinView 之間共用（換頁再回來不用重畫；一張要畫一兩秒會卡頓）。最多留 32 張
## （2026-11-26 從 16 張加到 32：商店「小屋」分頁的擴建＋主題預覽就超過 16 張，來回切換會一直重畫）
static var _bg_cache := {}
var _pet_rects := {}             # 寵物點擊區 id -> Rect2
var _pet_hop := {}               # 寵物彈跳時刻 id -> float
## 點家具（2026-12-22）：tap_items = 可以點；wonders = 今天還有小驚喜的家具（頭上一顆星星）；own = 自己的營地（記得哪盞燈關了）
var tap_items := false
var own := false
var wonders: Array = []
signal wonder_tapped(id: String)
static var lights_off := {}      # 關掉的燈 {家具 id: true}，重開遊戲會再亮
var _use := FurnitureUse.new()   # 主角正在用哪件家具（坐、躺、烤火、聽音樂）
var _person_at := Vector2.ZERO
var _react := {}                 # 反應中的家具 id → 開始時刻
var _tap_fx: Array = []          # 互動愛心／火星特效 [{kind, pos, t0, vx, vy}]


static func _cache_bg(key: String, tex: ImageTexture, anch: Dictionary) -> void:
	if _bg_cache.size() >= 32:
		_bg_cache.erase(_bg_cache.keys()[0])
	_bg_cache[key] = [tex, anch]


func _ready() -> void:
	if PixelPerson.enabled:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


## 音樂盒在畫面上的範圍（和 _draw_inside、PixelIndoor 擺的位置一樣：w × 0.84、地板線 + h × 0.33）
func musicbox_rect() -> Rect2:
	var s := size.y * 0.07
	var base := Vector2(size.x * 0.84, size.y * 0.62 + size.y * 0.33) + _off("musicbox") * size
	return Rect2(base + Vector2(-s * 1.3, -s * 1.9), Vector2(s * 2.9, s * 2.2))


## 點音樂盒 → 選唱片。按下和放開在同一個地方才算（手機上拖動畫面不會誤開）
func _gui_input(event: InputEvent) -> void:
	if edit_mode:
		_edit_input(event)
		return
	if camp_tap and solo == "" and area == "out":
		_camp_input(event)
		return
	if not musicbox_tap or solo != "" or area != "in" or not _has("musicbox"):
		if solo == "" and not (event is InputEventMouseButton):
			return
		if solo == "":
			var mb2 := event as InputEventMouseButton
			if mb2 != null and mb2.button_index == MOUSE_BUTTON_LEFT:
				if mb2.pressed:
					_press_at = mb2.position
					return
				var moved2 := _press_at.distance_to(mb2.position) >= 24.0
				_press_at = Vector2(-1, -1)
				if not moved2 and (_hit_pet(mb2.position) != "" or _tap_item(mb2.position)):
					accept_event()
		return
	var mb := event as InputEventMouseButton
	if mb == null or mb.button_index != MOUSE_BUTTON_LEFT:
		return
	if mb.pressed:
		_press_at = mb.position
		return
	var tapped := _press_at.distance_to(mb.position) < 24.0 and musicbox_rect().grow(8.0).has_point(mb.position)
	var moved_in := _press_at.distance_to(mb.position) >= 24.0
	_press_at = Vector2(-1, -1)
	if tapped:
		accept_event()
		if own:
			FurnitureUse.later(self, "musicbox")  # 選完唱片回來，主角在旁邊跟著跳舞
		var top: Control = self  # 視窗蓋在最外層的畫面上（主選單），不會被小木屋的框裁掉
		while top.get_parent() is Control:
			top = top.get_parent() as Control
		load("res://scripts/ui/record_box.gd").new(top).open()
	elif not moved_in and (_hit_pet(mb.position) != "" or _tap_item(mb.position)):
		accept_event()


func _camp_input(event: InputEvent) -> void:
	var mb := event as InputEventMouseButton
	if mb == null or mb.button_index != MOUSE_BUTTON_LEFT:
		return
	if mb.pressed:
		_press_at = mb.position
		return
	var moved := _press_at.distance_to(mb.position) >= 24.0
	_press_at = Vector2(-1, -1)
	if moved:
		return
	var what := camp_hit(mb.position)
	if not what.begins_with("harvest:") and _hit_pet(mb.position) != "":
		accept_event()
		return
	var on_item := item_at(mb.position)  # 營火、池塘旁邊的椅子、睡袋、棉花糖架：點到誰就用誰
	if (what in ["", "house"] or (what in ["campfire", "pond"] and on_item != "campfire" and FurnitureUse.USE.has(on_item))) and _tap_item(mb.position):  # 小木屋前面的家具優先
		accept_event()
		return
	if what == "campfire":
		_spawn_fx("spark", mb.position, 6)
		if own:
			FurnitureUse.later(self, "campfire")  # 點營火會開料理頁；回來時主角坐在火邊烤
		_play_sfx("tap", 0.7)
	elif what == "" and _has("tent") and Rect2(Vector2(size.x * 0.43, size.y * 0.44), Vector2(size.x * 0.26, size.y * 0.28)).has_point(mb.position - _off("tent") * size):
		_spawn_fx("spark", mb.position, 4)
		_play_sfx("push", 1.2)
		accept_event()
		return
	if what == "" and camp_tap_any:
		what = "camp"
	if what != "":
		accept_event()
		camp_tapped.emit(what)


## owned 是所有空間的家具：這件是不是擺在目前這個空間
func here(id: String) -> bool:
	return id in owned and (guests.has(id) or String(CabinItems.find(id).get("area", "in")) == area)


## 家具在畫面上的範圍；不知道的回傳空的
func item_rect(id: String) -> Rect2:
	var px := float(_px_unit())
	var s: Array = SoloIcons.spot(id) if here(id) else []
	if guests.has(id):
		var g: Array = CabinItems.ROOM_SPOTS[area][int(guests[id])]
		var gs := PixelSprites.size_of(PixelAreas.GUEST_ART[id])
		s = [g[0], float(g[1]) + (gs.y * 0.5 * px / size.y if g.size() > 2 else 0.0), gs.x, gs.y]
	if s.is_empty():
		return Rect2()
	if id == "sleeping_bag" and not guests.has(id):  # 跟著帳篷擺（往下固定幾格），用比例換算在高螢幕會偏
		var gh := ceilf(size.y / px)
		s = [s[0], (floorf(gh * 0.52) + floorf(gh * 0.19) + 7.0) * px / size.y, s[2], s[3]]
	if id in ["lamp", "bottle", "exp_star_hourglass"] and not guests.has(id):  # 桌面、窗台也是固定幾格，要照 pixel_indoor 算（關掉的檯燈會往上飄）
		var gh := ceilf(size.y / px)
		var y := floorf(gh * 0.62) + floorf(gh * 0.19) - 16.0 if id == "lamp" else floorf(gh * 0.08) + floorf(gh * 0.3) + 3.0
		s = [s[0], y * px / size.y, s[2], s[3]]
	var mid: float = {"fish_trophy": 0.51, "fest_noren": 0.13, "fest_summer_fan": 0.43, "pass_moon_chime": 0.05}.get(id, 0.0)
	if mid > 0.0 and not guests.has(id):  # 掛牆上的對的是中間（風鈴是上緣），不是腳底：高螢幕點擊範圍才不會偏
		s = [s[0], (floorf(ceilf(size.y / px) * mid) + float(s[3]) * (1.0 if id == "pass_moon_chime" else 0.5)) * px / size.y, s[2], s[3]]
	var sz := Vector2(s[2], s[3]) * px
	return Rect2(Vector2(size.x * float(s[0]) - sz.x * 0.5, size.y * float(s[1]) - sz.y) + _off(id) * size, sz)


## 人和寵物左右走動的範圍（畫面寬度比例）：有池塘時只走池塘左邊或右邊較寬的那一側，不踩到水面（2026-12-23）
func walk_range(from: float, to: float, y0: float, y1: float) -> Vector2:
	var r := item_rect("pond")
	if r.size.x <= 0.0 or r.end.y < y0 or r.position.y > y1:
		return Vector2(from, to)
	var left := Vector2(from, minf(to, r.position.x / size.x - 0.03))
	var right := Vector2(maxf(from, r.end.x / size.x + 0.03), to)
	var best := left if left.y - left.x >= right.y - right.x else right
	return best if best.y - best.x > 0.08 else Vector2(from, to)


## 點到哪件家具：重疊時選離中心最近的那件（照家具大小算比例，長長的籬笆不會搶走帳篷）
func item_at(pos: Vector2) -> String:
	var best := ""
	var near := 1e9
	for id: Variant in owned:
		var r := item_rect(String(id))
		if r.size.x <= 0.0 or not r.grow(6.0).has_point(pos):
			continue
		var d := ((pos - r.get_center()) / r.size).length()
		if d < near:
			near = d
			best = String(id)
	return best


## 給 furniture_use.gd 用：現在時刻、一格多大、主角現在站在哪
func now() -> float:
	return _t


func px_unit() -> int:
	return _px_unit()


func person_pos() -> Vector2:
	return _person_at


func _tap_item(pos: Vector2) -> bool:
	if not tap_items or not PixelPerson.enabled:
		return false
	var id := item_at(pos)
	if id == "" or not React.REACT.has(id):
		return false
	react(id)
	_use.start(self, id)
	if id in wonders:
		wonders.erase(id)
		wonder_tapped.emit(id)
	return true


## 一件家具的反應：動一下、冒東西、一個聲音
func react(id: String) -> void:
	var e: Array = React.REACT[id]
	var r := item_rect(id)
	var top := Vector2(r.get_center().x, r.position.y + r.size.y * 0.3)
	if e[0] == "light":
		if lights_off.has(id):
			lights_off.erase(id)
			_spawn_fx(e[1], top, 4)
		else:
			lights_off[id] = true
	else:
		_react[id] = _t
		_spawn_fx(e[1], top, 5)
	var n := 3 if id == "clock" else 1  # 咕咕鐘叫三聲
	for k in n:
		if k == 0:
			_react_sound(e)
		else:
			get_tree().create_timer(0.22 * k).timeout.connect(_react_sound.bind(e))
	queue_redraw()


func _react_sound(e: Array) -> void:
	var sfx := get_node_or_null("/root/Sfx")
	if sfx and e[2] in React.VOICES:
		sfx.call("tone", e[2], e[3])
	else:
		_play_sfx(e[2], e[3])


## 新買的家具落地：彈一下、揚灰塵，主角走過去看（椅子、床這類直接用用看）
func land(id: String) -> void:
	if not id in owned:
		owned = owned + [id]
	_landed = id
	_hung = id
	_land_t = _t
	_play_sfx("push", 0.7)
	_use.visit(self, id)
	queue_redraw()


func _reacting(id: String) -> bool:
	return _react.has(id)


## 小鳥探頭、流星；今天還有驚喜的家具頭上一顆一閃一閃的星星
func _draw_item_fx() -> void:
	var px := float(_px_unit())
	if _landed != "":
		if not _landed in ItemLand.HUNG:
			ItemLand.dust(self, item_rect(_landed), px, _t - _land_t)
		if _t - _land_t > 0.6:
			_landed = ""
	if _reacting("clock"):
		var c := item_rect("clock")
		PixelSprites.draw_at(self, "bird", Vector2(c.get_center().x, c.position.y + 2 * px), px, false, {}, PX_INK)
	if _reacting("telescope"):
		var a := (_t - float(_react["telescope"])) / React.DUR
		for k in 6:
			var q := a - k * 0.05
			if q > 0.0 and q < 1.0:
				var at := (Vector2(lerpf(0.41, 0.57, q), lerpf(0.12, 0.26, q)) * size / px).floor() * px
				draw_rect(Rect2(at, Vector2(px, px)), Color(Color(1, 1, 0.8) if late_night() or cabin_theme in NIGHT_THEMES else Color("#f08a1c"), 1.0 - k * 0.15))  # 白天的天空淺，流星換深一點的橘
	for id: Variant in wonders:
		var r := item_rect(String(id))
		if r.size.x <= 0.0:
			continue
		var c := (Vector2(r.get_center().x, r.position.y - 5 * px) / px).floor() * px
		var big := sin(_t * 4.0) > 0.0
		for d: Vector2 in [Vector2(0, 0), Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)] + ([Vector2(2, 0), Vector2(-2, 0), Vector2(0, 2), Vector2(0, -2)] if big else []):
			draw_rect(Rect2(c + d * px, Vector2(px, px)), Color("#fff3b0") if d == Vector2.ZERO else Color("#f5c84c"))


func _process(delta: float) -> void:
	_t += delta
	if PixelPerson.enabled and solo == "" and not people.is_empty() and _person_at != Vector2.ZERO:
		_use.step(self, delta)
	for id: String in _react.keys():
		if _t - float(_react[id]) > React.DUR:
			_react.erase(id)
			queue_redraw()
	# 捲到畫面外、或被隱藏時不重畫（清單裡常有十幾張預覽，只有看得到的幾張需要動）
	if not is_visible_in_tree():
		return
	var xf := get_global_transform_with_canvas()  # 含畫布位移／縮放，跟畫面座標一致
	if not get_viewport_rect().intersects(xf * Rect2(Vector2.ZERO, size)):
		return
	if anim_fps > 0.0:
		_since_draw += delta
		if _since_draw < 1.0 / anim_fps:
			return
		_since_draw = 0.0
	if edit_mode or cabin_theme != "" or (area != "in" and solo == "") or not pets.is_empty() or not people.is_empty() or weather in ["rain", "snow"] or solo.begins_with("pet_") or (solo != "" and PixelPerson.enabled) or not _tap_fx.is_empty() or not _pet_hop.is_empty() or not _react.is_empty() or not wonders.is_empty():
		queue_redraw()  # 煙囪的煙一直在飄
		return
	for id in ANIMATED:
		if id in owned:
			queue_redraw()
			return


func _draw() -> void:
	if solo != "":
		if not (PixelPerson.enabled and _draw_solo_pixel()):
			_draw_solo()
	elif PixelPerson.enabled and area in ["attic", "tree", "boat", "lake", "peak", "pier"]:
		_draw_area_pixel(area)
	elif area in ["attic", "tree", "boat"]:
		_draw_exp(area)
	elif area in ["lake", "peak", "pier"]:
		_draw_scene(area)
	elif area == "out":
		_draw_outside()
	else:
		_draw_inside()
	if solo == "":
		if PixelPerson.enabled:
			_draw_item_fx()
		_draw_tap_fx()
		if edit_mode and PixelPerson.enabled:
			_draw_edit_hint()


func _play_sfx(sfx_name: String, pitch: float = 1.0) -> void:
	var sfx := get_node_or_null("/root/Sfx")
	if sfx:
		sfx.call("play", sfx_name, pitch)


func _spawn_fx(kind: String, pos: Vector2, count: int) -> void:
	for k in count:
		var ang := -PI * 0.5 + (float(k) - (count - 1) * 0.5) * 0.45
		var spd := 38.0 + float(k % 3) * 18.0
		_tap_fx.append({"kind": kind, "pos": pos, "t0": _t, "vx": cos(ang) * spd, "vy": sin(ang) * spd})
	queue_redraw()


func _hit_pet(pos: Vector2) -> String:
	for id: String in _pet_rects:
		if (_pet_rects[id] as Rect2).grow(12.0).has_point(pos):
			_pet_hop[id] = _t
			_spawn_fx("heart", pos - Vector2(0, 12), 3)
			_play_sfx("star", 1.35)
			return id
	return ""


func _draw_tap_fx() -> void:
	if _tap_fx.is_empty():
		return
	var keep := []
	for p: Dictionary in _tap_fx:
		var age := _t - float(p["t0"])
		if age < 0.0 or age > 0.9:
			continue
		keep.append(p)
		var pos: Vector2 = Vector2(p["pos"]) + Vector2(float(p["vx"]), float(p["vy"])) * age
		var a := 1.0 - age / 0.9
		if String(p["kind"]) == "heart":
			var hc := Color(0.95, 0.36, 0.44, a)
			draw_rect(Rect2(pos + Vector2(-6, -4), Vector2(5, 5)), hc)
			draw_rect(Rect2(pos + Vector2(1, -4), Vector2(5, 5)), hc)
			draw_rect(Rect2(pos + Vector2(-4, 0), Vector2(8, 5)), hc)
			draw_rect(Rect2(pos + Vector2(-2, 4), Vector2(4, 3)), hc)
		else:
			var sc := Color(React.COLORS.get(String(p["kind"]), "#ffc752"))
			sc.a = a
			if String(p["kind"]) in ["leaf", "petal", "snow", "feather", "page", "drop"]:  # 往下飄
				pos.y += 90.0 * age * age
			if String(p["kind"]) == "note":  # 音符：一點一豎
				draw_rect(Rect2(pos + Vector2(3, -13), Vector2(3, 13)), sc)
			draw_rect(Rect2(pos - Vector2(3, 3), Vector2(6, 6)), sc)
	_tap_fx = keep


func _has(id: String) -> bool:
	return id in owned


# ================= 共用小工具 =================

func _box(r: Rect2, col: Color, outline: float = 3.0) -> void:
	draw_rect(r, col)
	draw_rect(Rect2(r.position, Vector2(r.size.x, minf(5.0, r.size.y * 0.25))), col.lightened(0.18))
	if outline > 0.0:
		draw_rect(r, INK, false, outline)


func _ellipse_pts(c: Vector2, rad: Vector2, n: int = 28) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for k in n:
		var a := k * TAU / n
		pts.append(c + Vector2(cos(a) * rad.x, sin(a) * rad.y))
	return pts


func _ellipse(c: Vector2, rad: Vector2, col: Color, outline: float = 0.0) -> void:
	var pts := _ellipse_pts(c, rad)
	AADraw.poly(self,pts, col)
	if outline > 0.0:
		pts.append(pts[0])
		draw_polyline(pts, INK, outline, false)


func _poly(pts: PackedVector2Array, col: Color, outline: float = 3.0) -> void:
	AADraw.poly(self,pts, col)
	if outline > 0.0:
		var p2 := pts.duplicate()
		p2.append(pts[0])
		draw_polyline(p2, INK, outline, false)


func _shadow(c: Vector2, rx: float, ry: float) -> void:
	AADraw.poly(self,_ellipse_pts(c, Vector2(rx, ry)), Color(0.25, 0.14, 0.05, 0.22))


func _glow(c: Vector2, r: float, col: Color) -> void:
	for k in 5:
		var f := 1.0 - k * 0.18
		draw_circle(c, r * f, Color(col.r, col.g, col.b, 0.06 + k * 0.02), true, -1.0, false)


func _count_area(a: String) -> int:
	var n := guests.size()
	for it in CabinItems.in_area(a):
		if _has(String(it["id"])):
			n += 1
	return n


func _hint(text: String) -> void:
	if not show_hint:
		return
	# 2026-11-30：日文和 ko 提示比較長，置中會壓到左下角的人物 → 只用人物右邊的空間，放不下就縮字
	var x0 := size.x * 0.17
	var w := size.x - x0 - size.x * 0.02
	var fs := 24
	while fs > 15 and Ui.font().get_string_size(text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > w:
		fs -= 1
	draw_string(Ui.font(), Vector2(x0, size.y * 0.84), text, HORIZONTAL_ALIGNMENT_CENTER, w, fs, Color("#fff6e6"))


# ================= 屋內 =================

func _draw_inside() -> void:
	if PixelPerson.enabled:
		_draw_inside_pixel()
		return
	var w := size.x
	var h := size.y
	var fy := h * 0.62
	_wall(Rect2(0, 0, w, fy))
	_floor(Rect2(0, fy, w, h - fy))
	_theme_wall(Rect2(0, 0, w, fy))
	if _has("window"):
		var wr := Rect2(w * 0.08, h * 0.08, w * 0.26, h * 0.3)
		# 窗外透進來的光
		var beam := Color(0.7, 0.8, 1.0, 0.1) if cabin_theme in NIGHT_THEMES else (Color(0.8, 0.85, 0.95, 0.08) if cabin_theme == "rainy" else Color(1, 0.95, 0.7, 0.14))
		AADraw.poly(self,PackedVector2Array([wr.position + Vector2(0, wr.size.y), wr.end, Vector2(wr.end.x + w * 0.14, h), Vector2(wr.position.x + w * 0.1, h)]), beam)
		_window(wr)
	if _has("clock"):
		_clock(Vector2(w * 0.89, h * 0.17), h * 0.065)
	if _has("frame"):
		_frame(Rect2(w * 0.62, h * 0.1, w * 0.15, h * 0.22))
	if _has("fireplace"):
		_fireplace(Rect2(w * 0.38, fy - h * 0.3, w * 0.22, h * 0.31))
	if _has("bookshelf"):
		_bookshelf(Rect2(w * 0.02, fy - h * 0.4, w * 0.16, h * 0.47))
	if _has("bed"):
		_bed(Rect2(w * 0.68, fy - h * 0.04, w * 0.3, h * 0.2))
	if _has("rug"):
		_rug(Vector2(w * 0.5, fy + h * 0.21), Vector2(w * 0.24, h * 0.09))
	if _has("table"):
		_table(Rect2(w * 0.2, fy + h * 0.03, w * 0.19, h * 0.15))
	if _has("lamp"):
		_lamp(Vector2(w * 0.255, fy + h * 0.03), h * 0.11)
	if _has("chair"):
		_chair(Rect2(w * 0.07, fy + h * 0.02, w * 0.09, h * 0.22))
	if _has("plant"):
		_plant(Vector2(w * 0.92, fy + h * 0.32), h * 0.12)
	if _has("cat"):
		_cat(Vector2(w * 0.5, fy + h * 0.2), h * 0.065)
	if cabin_theme in NIGHT_THEMES:
		draw_rect(Rect2(0, 0, w, h), Color(0.1, 0.08, 0.28, 0.24))
		if _has("lamp"):
			_glow(Vector2(w * 0.255, fy + h * 0.03 - h * 0.11 * 0.7), h * 0.16, Color("#ffd27a"))
		if _has("fireplace"):
			_glow(Vector2(w * 0.49, fy - h * 0.06), h * 0.22, Color("#ffb347"))
	if _has("musicbox"):
		_musicbox(Vector2(w * 0.84, fy + h * 0.33), h * 0.07)
	if _has("bottle"):
		_bottle(Vector2(w * 0.63, fy + h * 0.35), h * 0.06)
	if _has("fish_trophy"):
		_fish_trophy(Vector2(w * 0.49, h * 0.16), h * 0.05)
	if _has("fest_summer_fan"):
		_summer_fan(Vector2(w * 0.86, h * 0.36), h * 0.07)
	if _has("fest_sakura_bonsai"):
		_bonsai(Vector2(w * 0.3, fy + h * 0.35), h * 0.08)
	if _has("fest_harvest_basket"):
		_harvest_basket(Vector2(w * 0.4, fy + h * 0.36), h * 0.07)
	if _has("fest_snowglobe"):
		_snowglobe(Vector2(w * 0.85, fy + h * 0.35), h * 0.06)
	if _has("exp_mushroom_lamp"):
		_mushroom_lamp(Vector2(w * 0.22, fy + h * 0.36), h * 0.07)
	if _has("exp_star_hourglass"):
		_star_hourglass(Vector2(w * 0.53, fy + h * 0.37), h * 0.07)
	if _has("dev_statue"):  # 壁爐檯面中間；沒有壁爐就放地板
		if _has("fireplace"):
			_dev_statue(Vector2(w * 0.465, fy - h * 0.3), h * 0.06)
		else:
			_dev_statue(Vector2(w * 0.7, fy + h * 0.36), h * 0.06)
	if _has("pass_aurora_jar"):
		_aurora_jar(Vector2(w * 0.545, fy - h * 0.3), h * 0.06)
	if _has("pass_moon_chime"):
		_moon_chime(Vector2(w * 0.965, h * 0.05), h * 0.06)
	_theme_inside(w, h, fy)
	_draw_pets("in", fy + h * 0.24, fy + h * 0.34, h * 0.07)
	if _count_area("in") == 0 and cabin_theme == "":
		_hint(TranslationServer.translate("空蕩蕩的小屋，買家具來布置吧！"))


func _wall(r: Rect2) -> void:
	draw_rect(r, Color("#dcb98d"))
	var n := 9
	var pw := r.size.x / n
	for k in n:
		var x := r.position.x + k * pw
		draw_rect(Rect2(x, r.position.y, pw, r.size.y), Color("#dcb98d") if k % 2 == 0 else Color("#d6b285"))
		draw_line(Vector2(x, r.position.y), Vector2(x, r.end.y), Color("#c09468"), 2, false)
		draw_circle(Vector2(x + 6, r.position.y + 10), 1.8, Color("#a27a52"), true, -1.0, false)
		draw_circle(Vector2(x + 6, r.end.y - 18), 1.8, Color("#a27a52"), true, -1.0, false)
	# 踢腳板
	draw_rect(Rect2(r.position.x, r.end.y - 12, r.size.x, 12), WOOD_D)
	draw_line(Vector2(r.position.x, r.end.y - 12), Vector2(r.end.x, r.end.y - 12), Color("#a8754a"), 2, false)


func _floor(r: Rect2) -> void:
	draw_rect(r, Color("#bb8b58"))
	var rows := 5
	var rh := r.size.y / rows
	for k in rows:
		var y := r.position.y + k * rh
		draw_rect(Rect2(r.position.x, y, r.size.x, rh), Color("#bb8b58") if k % 2 == 0 else Color("#b48452"))
		draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color("#9c6d40"), 2, false)
		var off := 0.0 if k % 2 == 0 else r.size.x / 8.0
		for j in 5:
			var x := r.position.x + off + j * r.size.x / 4.0
			draw_line(Vector2(x, y), Vector2(x, y + rh), Color("#9c6d40"), 2, false)


func _window(r: Rect2) -> void:
	_box(r.grow(9), WOOD_D)
	# 天空漸層＋雲＋太陽
	var bands := 6
	var night := cabin_theme in NIGHT_THEMES
	var sky_a := Color("#9fd3f0")
	var sky_b := Color("#e6f6fb")
	if cabin_theme in ["halloween", "summer", "mushroom", "rainy", "xmas", "balloon"]:
		var pal := _pal()
		sky_a = pal["top"]
		sky_b = pal["bottom"]
	if cabin_theme == "xmas":
		sky_a = Color("#9fb8d6")
		sky_b = Color("#e8eef6")
	for k in bands:
		var c := sky_a.lerp(sky_b, float(k) / (bands - 1))
		draw_rect(Rect2(r.position.x, r.position.y + k * r.size.y / bands, r.size.x, r.size.y / bands + 1), c)
	if _weather() != "":
		var pw := _pal()
		for k in bands:
			draw_rect(Rect2(r.position.x, r.position.y + k * r.size.y / bands, r.size.x, r.size.y / bands + 1), Color(pw["top"]).lerp(pw["bottom"], float(k) / (bands - 1)))
	if not cabin_theme in ["rainy", "xmas"] and not _weather() in ["rain", "snow"]:
		draw_circle(r.position + r.size * Vector2(0.74, 0.3), r.size.y * (0.18 if night else 0.13), Color("#fff1c9") if night else Color("#fff1a8"), true, -1.0, false)
	if night:
		for k in 6:
			draw_circle(r.position + Vector2(fmod(k * 37.0, r.size.x), fmod(k * 23.0, r.size.y * 0.6)), 1.5, Color(1, 1, 0.9, 0.8), true, -1.0, false)
	for cc in ([] if night else [Vector2(0.18, 0.3), Vector2(0.4, 0.66)]):
		var p: Vector2 = r.position + r.size * cc
		draw_circle(p, r.size.y * 0.07, Color.WHITE, true, -1.0, false)
		draw_circle(p + Vector2(r.size.y * 0.08, 2), r.size.y * 0.09, Color.WHITE, true, -1.0, false)
		draw_circle(p + Vector2(r.size.y * 0.17, 4), r.size.y * 0.06, Color.WHITE, true, -1.0, false)
	# 窗外的主題景色
	match cabin_theme:
		"xmas":
			# 下雪＋窗外雪地
			draw_rect(Rect2(r.position.x, r.end.y - r.size.y * 0.22, r.size.x, r.size.y * 0.22), Color("#f4f8fc"))
			for k in 22:
				var fx := fmod(k * 29.0 + sin(_t + k) * 6.0 + r.size.x, r.size.x)
				var fy2 := fmod(k * 17.0 + _t * (22.0 + (k % 4) * 6.0), r.size.y)
				draw_circle(r.position + Vector2(fx, fy2), 1.6 + k % 2, Color.WHITE, true, -1.0, false)
		"rainy":
			for k in 26:
				var rx := fmod(k * 23.0 + _t * 30.0, r.size.x)
				var ry := fmod(k * 41.0 + _t * 300.0, r.size.y)
				draw_line(r.position + Vector2(rx, ry), r.position + Vector2(rx - 2, ry + 9), Color(1, 1, 1, 0.7), 1.2, false)
		"beach":
			draw_rect(Rect2(r.position.x, r.position.y + r.size.y * 0.55, r.size.x, r.size.y * 0.45), Color("#4fa8d8"))
			for k in 4:
				draw_arc(r.position + Vector2(10 + k * r.size.x / 4.0 + fmod(_t * 6.0, 12.0), r.size.y * 0.7), 6, PI, TAU, 6, Color(1, 1, 1, 0.7), 1.5, false)
		"balloon":
			_hot_air_balloon(r.position + Vector2(r.size.x * 0.3 + sin(_t * 0.5) * 6, r.size.y * 0.55), r.size.y * 0.12, 0)
		"mushroom":
			_fireflies(r, 5, Color(0.5, 0.9, 1.0))
	if cabin_theme == "":
		if season == "winter":
			draw_rect(Rect2(r.position.x, r.end.y - r.size.y * 0.2, r.size.x, r.size.y * 0.2), Color("#f4f8fc"))
		elif season == "autumn":
			for k in 3:
				var lp := r.position + Vector2(fmod(k * 37.0 + sin(_t + k) * 8.0, r.size.x), fmod(k * 29.0 + _t * 18.0, r.size.y))
				_maple(lp, 5.0, [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")][k], _t + k)
		_weather_fx(r, 22)
	# 窗格＋反光
	draw_line(r.position + Vector2(r.size.x * 0.5, 0), r.position + Vector2(r.size.x * 0.5, r.size.y), WOOD_D, 6, false)
	draw_line(r.position + Vector2(0, r.size.y * 0.5), r.position + Vector2(r.size.x, r.size.y * 0.5), WOOD_D, 6, false)
	draw_line(r.position + Vector2(8, 8), r.position + Vector2(22, 22), Color(1, 1, 1, 0.6), 3, false)
	if cabin_theme == "xmas":
		for corner in [r.position, Vector2(r.end.x, r.position.y), Vector2(r.position.x, r.end.y), r.end]:
			draw_circle(corner, r.size.y * 0.16, Color(1, 1, 1, 0.45), true, -1.0, false)
	# 窗台
	_box(Rect2(r.position.x - 16, r.end.y + 8, r.size.x + 32, 10), WOOD_L, 2)
	if cabin_theme == "xmas":
		_ellipse(Vector2(r.get_center().x, r.end.y + 8), Vector2(r.size.x * 0.55, 5), Color("#f7fbff"))
	# 窗簾桿＋窗簾（有皺摺）＋綁帶
	draw_line(Vector2(r.position.x - 30, r.position.y - 18), Vector2(r.end.x + 30, r.position.y - 18), INK, 5, false)
	for side in [0, 1]:
		var cw := 30.0
		var x0: float = r.position.x - 22.0 if side == 0 else r.end.x - 8.0
		var pts := PackedVector2Array([Vector2(x0, r.position.y - 16), Vector2(x0 + cw, r.position.y - 16)])
		if side == 0:
			pts.append_array([Vector2(x0 + cw * 0.55, r.position.y + r.size.y * 0.55), Vector2(x0 + cw * 0.9, r.end.y + 14), Vector2(x0, r.end.y + 14)])
		else:
			pts.append_array([Vector2(x0 + cw, r.end.y + 14), Vector2(x0 + cw * 0.1, r.end.y + 14), Vector2(x0 + cw * 0.45, r.position.y + r.size.y * 0.55)])
		var cur_c := _fs_col("curtain", Color("#e8735a"))
		_poly(pts, cur_c, 2.5)
		for f in [0.33, 0.66]:
			draw_line(Vector2(x0 + cw * f, r.position.y - 14), Vector2(x0 + cw * f, r.position.y + r.size.y * 0.42), cur_c.darkened(0.15), 2, false)
		draw_rect(Rect2(x0 + cw * 0.22, r.position.y + r.size.y * 0.52, cw * 0.55, 7), Color("#f5c84c"))


func _clock(c: Vector2, r: float) -> void:
	# 咕咕鐘：木屋形外殼＋鐘面＋擺錘＋兩個松果錘
	var body := Rect2(c - Vector2(r * 1.25, r * 1.2), Vector2(r * 2.5, r * 2.6))
	_poly(PackedVector2Array([body.position + Vector2(-8, 4), Vector2(c.x, body.position.y - r * 1.0), Vector2(body.end.x + 8, body.position.y + 4)]), Color("#6e4529"))
	_box(body, WOOD)
	draw_circle(Vector2(c.x, body.position.y - r * 0.2), r * 0.22, Color("#3a2a20"), true, -1.0, false)  # 小鳥門
	var cc := c + Vector2(0, r * 0.2)
	draw_circle(cc, r * 0.9, INK, true, -1.0, false)
	draw_circle(cc, r * 0.82, Color("#fffaf0"), true, -1.0, false)
	for k in 12:
		var a := k * TAU / 12
		draw_circle(cc + Vector2(cos(a), sin(a)) * r * 0.66, 1.6, INK, true, -1.0, false)
	var a1 := _t * 0.5
	draw_line(cc, cc + Vector2(cos(a1), sin(a1)) * r * 0.62, INK, 2.5, false)
	draw_line(cc, cc + Vector2(0, -r * 0.45), INK, 3.5, false)
	var sw := sin(_t * 3.0) * r * 0.45
	draw_line(Vector2(c.x, body.end.y), Vector2(c.x + sw, body.end.y + r * 1.4), Color("#c9a227"), 2.5, false)
	draw_circle(Vector2(c.x + sw, body.end.y + r * 1.4), r * 0.22, Color("#c9a227"), true, -1.0, false)
	for dx in [-r * 0.6, r * 0.6]:
		draw_line(Vector2(c.x + dx, body.end.y), Vector2(c.x + dx, body.end.y + r * 0.9), INK, 1.5, false)
		_ellipse(Vector2(c.x + dx, body.end.y + r * 1.05), Vector2(r * 0.14, r * 0.24), WOOD_D, 1.5)


func _frame(r: Rect2) -> void:
	var FrameSkin = load("res://scripts/ui/frame_skin.gd")
	var inner := r.grow(-10)
	if frame_style != "" and frame_style != "frame_wood":
		FrameSkin.draw_back(self, inner, frame_style)
	else:
		draw_rect(r.grow(10), INK)
		draw_rect(r.grow(8), Color("#c9a227"))
		draw_rect(r.grow(4), Color("#e2c25a"))
		draw_rect(r, Color("#fffaf0"))
	_frame_pic(r)
	if frame_style != "" and frame_style != "frame_wood":
		FrameSkin.draw_front(self, inner, frame_style)


func _frame_pic(r: Rect2) -> void:
	if frame_rows.is_empty():
		return
	var rows := frame_rows
	var cols := String(rows[0]).length()
	var px := floorf(minf((r.size.x - 8) / cols, (r.size.y - 8) / rows.size()))
	var off := r.position + (r.size - Vector2(cols, rows.size()) * px) * 0.5
	for y in rows.size():
		var row := String(rows[y])
		for x in row.length():
			if row[x] != ".":
				draw_rect(Rect2(off + Vector2(x, y) * px, Vector2(px, px)), Color(String(APictures.COLORS.get(row[x], "#ff00ff"))))


func _fireplace(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.6, 10)
	# 石頭
	draw_rect(r, Color("#a6adb6"))
	var bh := r.size.y / 6.0
	var bw := r.size.x / 4.0
	for row in 6:
		var y := r.position.y + row * bh
		var x := r.position.x - (0.0 if row % 2 == 0 else bw * 0.5)
		var k := row
		while x < r.end.x:
			var x0 := maxf(x, r.position.x)
			var x1 := minf(x + bw, r.end.x)
			var tone: Color = [Color("#b8bfc8"), Color("#9aa2ac"), Color("#aab1ba")][k % 3]
			draw_rect(Rect2(x0 + 1, y + 1, x1 - x0 - 2, bh - 2), tone)
			x += bw
			k += 1
	draw_rect(r, INK, false, 3)
	# 爐口（圓拱）
	var hole := Rect2(r.position + r.size * Vector2(0.18, 0.36), r.size * Vector2(0.64, 0.64))
	var arch := PackedVector2Array([hole.position + Vector2(0, hole.size.y)])
	for k in 13:
		var a := PI + k * PI / 12
		arch.append(Vector2(hole.get_center().x, hole.position.y + hole.size.y * 0.32) + Vector2(cos(a) * hole.size.x * 0.5, sin(a) * hole.size.y * 0.32))
	arch.append(hole.end)
	_poly(arch, Color("#2e2018"), 3)
	# 木柴＋火焰＋光暈
	var base := Vector2(hole.get_center().x, hole.end.y - 6)
	draw_line(base + Vector2(-hole.size.x * 0.32, 0), base + Vector2(hole.size.x * 0.3, -6), Color("#6e4529"), 9, false)
	draw_line(base + Vector2(-hole.size.x * 0.28, -6), base + Vector2(hole.size.x * 0.32, 0), WOOD_D, 9, false)
	_flame(base + Vector2(0, -6), hole.size.x * 0.34, hole.size.y * 0.7)
	_glow(base + Vector2(0, -hole.size.y * 0.25), hole.size.x * 0.9, Color("#ffb347"))
	# 壁爐台＋蠟燭
	_box(Rect2(r.position + Vector2(-12, -14), Vector2(r.size.x + 24, 16)), WOOD_D)
	_box(Rect2(r.position.x + 6, r.position.y - 32, 9, 18), Color("#fffaf0"), 1.5)
	draw_circle(Vector2(r.position.x + 10.5, r.position.y - 37), 4.0 + sin(_t * 8.0), Color("#f5c84c"), true, -1.0, false)


func _flame(base: Vector2, hw: float, hh: float) -> void:
	var f1 := 0.85 + 0.15 * sin(_t * 9.0)
	var f2 := 0.85 + 0.15 * sin(_t * 11.0 + 1.3)
	var sway := sin(_t * 5.0) * hw * 0.15
	AADraw.poly(self,PackedVector2Array([base + Vector2(-hw, 0), base + Vector2(-hw * 0.6, -hh * 0.5 * f2), base + Vector2(sway, -hh * f1), base + Vector2(hw * 0.6, -hh * 0.55 * f2), base + Vector2(hw, 0)]), Color("#ef7f3a"))
	AADraw.poly(self,PackedVector2Array([base + Vector2(-hw * 0.6, 0), base + Vector2(sway * 0.6, -hh * 0.65 * f2), base + Vector2(hw * 0.6, 0)]), Color("#f6b73c"))
	AADraw.poly(self,PackedVector2Array([base + Vector2(-hw * 0.28, 0), base + Vector2(sway * 0.3, -hh * 0.32 * f1), base + Vector2(hw * 0.28, 0)]), Color("#fff0a0"))


func _bookshelf(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.6, 8)
	_box(r, WOOD_D)
	var inner := r.grow(-6)
	draw_rect(inner, Color("#5e3a22"))
	var cols := [Color("#e8735a"), Color("#4fa89b"), Color("#f5c84c"), Color("#8e7cc3"), Color("#6baed6"), Color("#e89ab8")]
	var shelves := 3
	var sh := inner.size.y / shelves
	for shelf in shelves:
		var y := inner.position.y + shelf * sh
		var floor_y := y + sh - 6
		var x := inner.position.x + 3
		var k := shelf * 2
		while x < inner.end.x - 12:
			var bw := 8.0 + (k % 3) * 3.0
			var bh := sh - 14 - (k % 2) * 7
			if k % 5 == 4 and x < inner.end.x - 28:
				# 斜靠的書
				var lean := bh * 0.35
				_poly(PackedVector2Array([Vector2(x, floor_y), Vector2(x + bw, floor_y), Vector2(x + bw + lean, floor_y - bh * 0.94), Vector2(x + lean, floor_y - bh * 0.94)]), cols[k % cols.size()], 1.5)
				x += bw + lean + 3
			else:
				var br := Rect2(x, floor_y - bh, bw, bh)
				draw_rect(br, cols[k % cols.size()])
				draw_rect(br, INK, false, 1.5)
				draw_line(Vector2(x + 1, br.position.y + bh * 0.2), Vector2(x + bw - 1, br.position.y + bh * 0.2), Color(1, 1, 1, 0.5), 2, false)
				x += bw + 1.5
			k += 1
		draw_rect(Rect2(r.position.x + 3, floor_y, r.size.x - 6, 6), WOOD)
	# 頂上的小盆栽
	var top := Vector2(r.get_center().x + r.size.x * 0.18, r.position.y)
	for a in [-0.9, -0.3, 0.3, 0.9]:
		_ellipse(top + Vector2(sin(a) * 10, -22 - cos(a) * 6), Vector2(5, 8), Color("#5baa5a"), 1)
	_poly(PackedVector2Array([top + Vector2(-9, -14), top + Vector2(9, -14), top + Vector2(6, 0), top + Vector2(-6, 0)]), Color("#e8735a"), 1.5)


func _bed(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.55, 10)
	# 床頭板（圓頂）
	var hb := Rect2(r.position + Vector2(0, -r.size.y * 0.65), Vector2(18, r.size.y * 1.65))
	draw_circle(Vector2(hb.get_center().x, hb.position.y), 12, INK, true, -1.0, false)
	draw_circle(Vector2(hb.get_center().x, hb.position.y), 10, WOOD_D, true, -1.0, false)
	_box(hb, WOOD_D)
	# 床架＋床墊
	_box(Rect2(r.position.x, r.position.y + r.size.y * 0.45, r.size.x, r.size.y * 0.55), WOOD)
	_box(Rect2(r.position + Vector2(14, -6), Vector2(r.size.x - 18, r.size.y * 0.55)), Color("#fffaf0"))
	# 拼布被
	var q := Rect2(r.position + Vector2(r.size.x * 0.34, -10), Vector2(r.size.x * 0.66 - 4, r.size.y * 0.62))
	var qc := _fs_cols("quilt", [Color("#6baed6"), Color("#8fc4e4"), Color("#f5c84c"), Color("#e89ab8")])
	var n := 4
	for i in n:
		for j in 2:
			draw_rect(Rect2(q.position + Vector2(i * q.size.x / n, j * q.size.y / 2), Vector2(q.size.x / n, q.size.y / 2)), qc[(i + j * 2) % qc.size()])
	draw_rect(q, INK, false, 2.5)
	# 枕頭
	var pl := Rect2(r.position + Vector2(22, -20), Vector2(r.size.x * 0.25, 20))
	_ellipse(pl.get_center(), pl.size * 0.5, Color.WHITE, 2)
	# 床尾板
	_box(Rect2(r.end.x - 12, r.position.y - r.size.y * 0.15, 14, r.size.y * 1.15), WOOD_D)


func _rug(c: Vector2, rad: Vector2) -> void:
	# 兩端流蘇
	for k in 12:
		var y := c.y - rad.y * 0.5 + k * rad.y / 12.0
		draw_line(Vector2(c.x - rad.x * 0.97, y), Vector2(c.x - rad.x * 0.97 - 9, y), Color("#f5e6c8"), 2, false)
		draw_line(Vector2(c.x + rad.x * 0.97, y), Vector2(c.x + rad.x * 0.97 + 9, y), Color("#f5e6c8"), 2, false)
	var rc := _fs_cols("rug", [Color("#e8735a"), Color("#f5c84c"), Color("#4fa89b"), Color("#f5e6c8")])
	_ellipse(c, rad, rc[0], 2.5)
	_ellipse(c, rad * 0.8, rc[1])
	_ellipse(c, rad * 0.6, rc[2])
	_ellipse(c, rad * 0.4, rc[3])
	# 鋸齒花紋
	var pts := PackedVector2Array()
	for k in 41:
		var a := k * TAU / 40
		var rr := 0.71 if k % 2 == 0 else 0.67
		pts.append(c + Vector2(cos(a) * rad.x * rr, sin(a) * rad.y * rr))
	draw_polyline(pts, Color("#fffaf0"), 2, false)


func _table(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.55, 7)
	_box(Rect2(r.position + Vector2(6, 14), Vector2(8, r.size.y - 14)), Color("#6e4529"), 2)
	_box(Rect2(r.position + Vector2(r.size.x - 14, 14), Vector2(8, r.size.y - 14)), Color("#6e4529"), 2)
	_box(Rect2(r.position + Vector2(-4, 0), Vector2(r.size.x + 8, 14)), WOOD)
	# 冒煙的馬克杯
	var m := Vector2(r.position.x + r.size.x * 0.72, r.position.y)
	_box(Rect2(m + Vector2(-8, -18), Vector2(16, 18)), Color("#4fa89b"), 2)
	draw_arc(m + Vector2(9, -10), 5, -PI * 0.5, PI * 0.5, 8, INK, 2, false)
	for k in 2:
		var sx := m.x - 3 + k * 6
		draw_line(Vector2(sx, m.y - 22), Vector2(sx + sin(_t * 2.0 + k) * 3, m.y - 32), Color(1, 1, 1, 0.6), 2, false)


func _lamp(base: Vector2, hgt: float) -> void:
	_glow(base + Vector2(0, -hgt * 0.7), hgt * 0.9, Color("#ffe28a"))
	_ellipse(base, Vector2(hgt * 0.2, hgt * 0.06), Color("#6e4529"), 2)
	draw_line(base, base + Vector2(0, -hgt * 0.6), INK, 4, false)
	_poly(PackedVector2Array([base + Vector2(-hgt * 0.32, -hgt * 0.58), base + Vector2(hgt * 0.32, -hgt * 0.58), base + Vector2(hgt * 0.18, -hgt), base + Vector2(-hgt * 0.18, -hgt)]), Color("#f5c84c"), 2.5)
	draw_line(base + Vector2(-hgt * 0.25, -hgt * 0.7), base + Vector2(hgt * 0.25, -hgt * 0.7), Color("#e8735a"), 3, false)


func _chair(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x, r.end.y), r.size.x * 0.7, 6)
	var seat_y := r.position.y + r.size.y * 0.52
	# 椅背（兩根柱＋三條橫木）
	_box(Rect2(r.position.x, r.position.y, 9, r.size.y), WOOD_D, 2)
	_box(Rect2(r.position.x + r.size.x * 0.55, r.position.y + r.size.y * 0.06, 7, seat_y - r.position.y - r.size.y * 0.06), WOOD_D, 2)
	for k in 3:
		_box(Rect2(r.position.x, r.position.y + 8 + k * (seat_y - r.position.y - 16) / 3.0, r.size.x * 0.55 + 7, 6), WOOD, 1.5)
	# 椅面＋前腳＋小坐墊
	_box(Rect2(r.end.x - 9, seat_y + 12, 8, r.end.y - seat_y - 12), Color("#6e4529"), 2)
	_box(Rect2(r.position.x + 1, seat_y + 12, 8, r.end.y - seat_y - 12), Color("#6e4529"), 2)
	_box(Rect2(r.position.x - 2, seat_y, r.size.x + 4, 12), WOOD_L)
	_ellipse(Vector2(r.get_center().x + 4, seat_y - 2), Vector2(r.size.x * 0.4, 6), _fs_col("cushion", Color("#e89ab8")), 1.5)


func _plant(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.45, 6)
	var leaves := [[-1.3, Color("#3f8f48")], [-0.7, Color("#5baa5a")], [-0.1, Color("#3f8f48")], [0.5, Color("#5baa5a")], [1.1, Color("#3f8f48")], [-0.4, Color("#8dbf5a")], [0.2, Color("#8dbf5a")]]
	var root := base + Vector2(0, -s * 0.6)
	for lf in leaves:
		var a: float = -PI * 0.5 + float(lf[0]) * 0.6
		var dir := Vector2(cos(a), sin(a))
		var tip := root + dir * s * 1.15
		var nrm := Vector2(-dir.y, dir.x) * s * 0.16
		_poly(PackedVector2Array([root, root.lerp(tip, 0.5) + nrm, tip, root.lerp(tip, 0.5) - nrm]), lf[1], 1.5)
		draw_line(root, tip, Color(1, 1, 1, 0.3), 1.5, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.36, -s * 0.6), base + Vector2(s * 0.36, -s * 0.6), base + Vector2(s * 0.27, 0), base + Vector2(-s * 0.27, 0)]), Color("#e0704f"), 2.5)
	_box(Rect2(base + Vector2(-s * 0.42, -s * 0.68), Vector2(s * 0.84, s * 0.14)), Color("#e8835f"), 2)


func _cat(c: Vector2, s: float) -> void:
	# 縮成一團睡覺的橘貓（尾巴慢慢擺、頭上飄 z）
	_shadow(c + Vector2(s * 0.2, s * 0.85), s * 1.5, s * 0.25)
	var col := Color("#f2994a")
	var tail := c + Vector2(-s * 1.1, s * 0.5)
	var tip := tail + Vector2(-s * 0.7, -s * 0.5 + sin(_t * 1.6) * s * 0.4)
	draw_line(tail, tip, INK, s * 0.42, false)
	draw_line(tail, tip, col, s * 0.3, false)
	_ellipse(c, Vector2(s * 1.3, s * 0.9), col, 2.5)
	for k in 3:
		draw_arc(c + Vector2(-s * 0.3 + k * s * 0.35, -s * 0.1), s * 0.5, PI * 1.2, PI * 1.6, 6, Color("#d9772f"), 3, false)
	var hd := c + Vector2(s * 1.05, -s * 0.35)
	_poly(PackedVector2Array([hd + Vector2(-s * 0.5, -s * 0.25), hd + Vector2(-s * 0.4, -s * 0.85), hd + Vector2(-s * 0.05, -s * 0.45)]), col, 2)
	_poly(PackedVector2Array([hd + Vector2(s * 0.1, -s * 0.45), hd + Vector2(s * 0.45, -s * 0.85), hd + Vector2(s * 0.55, -s * 0.2)]), col, 2)
	_ellipse(hd, Vector2(s * 0.62, s * 0.5), col, 2.5)
	draw_arc(hd + Vector2(-s * 0.22, 0), s * 0.12, 0.2, PI - 0.2, 6, INK, 2, false)
	draw_arc(hd + Vector2(s * 0.2, 0), s * 0.12, 0.2, PI - 0.2, 6, INK, 2, false)
	draw_circle(hd + Vector2(0, s * 0.16), 2.5, Color("#e8735a"), true, -1.0, false)
	var zy := sin(_t * 1.2) * 4.0
	draw_string(Ui.font(), hd + Vector2(s * 0.5, -s * 0.9 + zy), "z", HORIZONTAL_ALIGNMENT_LEFT, -1, maxi(10, int(s * 0.6)), Color(1, 1, 1, 0.85))


# ================= 屋外營地 =================

func _draw_outside() -> void:
	if PixelPerson.enabled:
		_draw_outside_pixel()
		return
	var w := size.x
	var h := size.y
	var gy := h * 0.52
	_sky(Rect2(0, 0, w, gy + 4), _has("lanterns"))
	_hills(w, gy)
	_grass(Rect2(0, gy, w, h - gy))
	if _is_snowy():
		_snow_ground(Rect2(0, gy, w, h - gy))
	_theme_backdrop(w, h, gy)
	# 小路
	AADraw.poly(self,PackedVector2Array([Vector2(w * 0.17, gy + h * 0.1), Vector2(w * 0.23, gy + h * 0.1), Vector2(w * 0.42, h), Vector2(w * 0.18, h)]), Color("#e2c28e"))
	if _has("fence"):
		_fence(w * 0.34, w, gy + h * 0.06, h * 0.11)
	if cabin_theme == "sakura":
		_sakura_tree(Vector2(w * 0.42, gy + h * 0.04), h * 0.42)
	_cabin_ext(Rect2(w * 0.03, h * 0.2, w * 0.3, h * 0.42))
	if _is_snowy():
		_roof_snow(Rect2(w * 0.03, h * 0.2, w * 0.3, h * 0.42))
	if _has("tree"):
		_tree(Vector2(w * 0.87, gy + h * 0.1), h * 0.48)
	if _has("lanterns"):
		_lanterns(Vector2(w * 0.32, h * 0.3), Vector2(w * 0.84 if _has("tree") else w * 0.99, h * 0.3))
	if _has("tent"):
		_tent(Vector2(w * 0.56, gy + h * 0.14), w * 0.13, h * 0.27)
	if _has("flowers"):
		_flowers(Rect2(w * 0.02, gy + h * 0.1, w * 0.14, h * 0.08))
	if _has("mailbox"):
		_mailbox(Vector2(w * 0.3, gy + h * 0.2), h * 0.17)
	if _has("pond"):
		_pond(Vector2(w * 0.83, h * 0.87), Vector2(w * 0.13, h * 0.08))
	if _has("dog"):
		_dog(Vector2(w * 0.72, gy + h * 0.23), h * 0.06)
	if _has("logs"):
		_logs(Vector2(w * 0.36, h * 0.9), w * 0.12)
	if _has("campfire"):
		_campfire(Vector2(w * 0.56, h * 0.88), h * 0.07)
	if _has("anchor"):
		_anchor_deco(Vector2(w * 0.1, h * 0.95), h * 0.07)
	if _has("fest_scarecrow"):
		_scarecrow(Vector2(w * 0.22, gy + h * 0.16), h * 0.1)
	if _has("fest_sakura_lantern"):
		_stone_lantern(Vector2(w * 0.66, gy + h * 0.2), h * 0.08, Color("#f7b6cc"))
	if _has("fest_goldfish_lantern"):
		_goldfish_lantern(Vector2(w * 0.74, gy + h * 0.06), h * 0.06)
	if _has("exp_owl_totem"):
		_owl_totem(Vector2(w * 0.77, gy + h * 0.12), h * 0.09)
	if _has("pass_windmill"):
		_windmill(Vector2(w * 0.96, gy + h * 0.17), h * 0.07)
	if _has("pass_fox_statue"):
		_fox_statue(Vector2(w * 0.42, h * 0.69), h * 0.06)
	if _has("pass_wishing_well"):
		_wishing_well(Vector2(w * 0.645, h * 0.96), h * 0.06)
	if _has("code_motorbike"):
		_motorbike(Vector2(w * 0.385, h * 0.82), h * 0.05)
	if _has("code_stone_grandpa"):
		_stone_grandpa(Vector2(w * 0.53, h * 0.76), h * 0.06)
	if _has("fest_snow_lantern"):
		_snow_lantern(Vector2(w * 0.47, h * 0.98), h * 0.06)
	_theme_outside(w, h, gy)
	_weather_fx(Rect2(0, 0, w, h), 40)
	_draw_pets("out", gy + h * 0.3, h * 0.97, h * 0.07)
	if _count_area("out") == 0 and cabin_theme == "" and growth.is_empty():  # 長了東西就不算空地（2026-12-01）
		_hint(TranslationServer.translate("屋外空地，買點東西來露營吧！"))


# ================= 像素風（--pixel，2026-11-24）：屋外 =================

## 一顆像素多大：主頁橫幅 3、小屋頁和人物頁 4
func _px_unit() -> int:
	return clampi(roundi(size.y * 0.07 * 1.4 * 0.14), 2, 4)


func _draw_outside_pixel() -> void:
	var px := _px_unit()
	var gw := int(ceil(size.x / px))
	var gh := int(ceil(size.y / px))
	var w := size.x
	var h := size.y
	var gy := h * 0.52
	var ids := PackedStringArray()
	for id: Variant in owned:
		ids.append(str(id))
	var fl := _floating()
	var key := "%d|%d|%d|%s|%s|%s|%s|F%s|G%d|L%d" % [px, gw, gh, cabin_theme, season, weather, ",".join(ids), ",".join(fl), _growth_key(), int(late_night()) + (2 if road else 0)]
	if (key != _pkey or _ptex == null) and _bg_cache.has("out|" + key):
		_pkey = key
		_ptex = _bg_cache["out|" + key][0]
		_panch = _bg_cache["out|" + key][1]
	if key != _pkey or _ptex == null:
		_pkey = key
		var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
		_panch = PixelOutdoor.new().paint(img, _out_opts(_without(fl)))
		_ptex = ImageTexture.create_from_image(img)
		_cache_bg("out|" + key, _ptex, _panch)
	draw_texture_rect(_ptex, Rect2(0, 0, gw * px, gh * px), false)
	var anch := _draw_floating("out", fl, px, gw, gh, _panch)
	if anch.has("chim"):
		var chim: Vector2i = anch["chim"]
		_pixel_smoke(chim, px)
	_pixel_out_dyn(anch, px)
	_pixel_growth_fx(px, gw, gh)
	_pixel_ripe_fx(px, gw, gh)
	if _has("dog"):
		PixelPets.draw(self, "dog", Vector2(w * 0.72, gy + h * 0.23) + _off("dog") * size, px, _t, 1.0, false)
	_pixel_theme_fx("out", px, gw, gh)
	_pixel_weather(px, gw, gh)
	PixelPerson.force_px = px
	PixelPets.force_px = px
	_draw_pets("out", gy + h * 0.3, h * 0.97, h * 0.07)
	PixelPerson.force_px = 0.0
	PixelPets.force_px = 0.0
	if _count_area("out") == 0 and cabin_theme == "" and growth.is_empty():  # 長了東西就不算空地（2026-12-01）
		_hint(TranslationServer.translate("屋外空地，買點東西來露營吧！"))


## 煙囪的煙：三團慢慢往上飄，快散掉時變成網點
func _pixel_smoke(chim: Vector2i, px: int) -> void:
	for k in 3:
		var ph := fmod(_t * 0.25 + k / 3.0, 1.0)
		var cx := chim.x + int(ph * 4.0)
		var cy := chim.y + 1 - int(ph * 12.0)
		var r := 1.5 + ph * 2.0
		for yy in range(-3, 4):
			for xx in range(-3, 4):
				if Vector2(xx, yy).length() > r:
					continue
				if ph > 0.7 and absi(cx + xx + cy + yy) % 2 == 1:
					continue
				draw_rect(Rect2((cx + xx) * px, (cy + yy) * px, px, px), Color("#f2e4d4"))


## 雨：一格寬、三格長的線；雪：一格的白點左右飄
func _pixel_weather(px: int, gw: int, gh: int) -> void:
	var mode := _weather()
	if cabin_theme == "xmas":
		mode = "snow"
	elif cabin_theme == "rainy":
		mode = "rain"
	match mode:
		"rain":
			for k in 46:
				var x := int(fmod(k * 37.0 + _t * 6.0, float(gw)))
				var y := int(fmod(k * 53.0 + _t * 70.0, float(gh)))
				draw_rect(Rect2(x * px, y * px, px, px * 3), Color(0.85, 0.92, 1.0, 0.7))
		"snow":
			for k in 50:
				var x := int(fmod(k * 29.0 + sin(_t + k) * 2.0 + gw, float(gw)))
				var y := int(fmod(k * 17.0 + _t * (5.0 + (k % 4)), float(gh)))
				draw_rect(Rect2(x * px, y * px, px, px), Color.WHITE)


# ================= 像素風（--pixel，2026-11-24）：屋內 =================

func _draw_inside_pixel() -> void:
	var px := _px_unit()
	var gw := int(ceil(size.x / px))
	var gh := int(ceil(size.y / px))
	var h := size.y
	var fy := h * 0.62
	var ids := PackedStringArray()
	for id: Variant in owned:
		ids.append(str(id))
	var fl := _floating()
	var lit := _moved_lights(fl, gw, gh)
	var key := "%s|%d|%d|%d|%s|%s|%s|%s|%s|%s|%d|F%s" % [str(late_in()) + str(_table_on()) + str(lit), px, gw, gh, cabin_theme, season, weather, ",".join(ids), str(sets), frame_style, frame_rows.hash(), ",".join(fl)]
	if (key != _ikey or _itex == null) and _bg_cache.has("in|" + key):
		_ikey = key
		_itex = _bg_cache["in|" + key][0]
		_ianch = _bg_cache["in|" + key][1]
	if key != _ikey or _itex == null:
		_ikey = key
		var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
		_ianch = PixelIndoor.new().paint(img, _in_opts(_without(fl)).merged({"lights": lit}))
		_itex = ImageTexture.create_from_image(img)
		_cache_bg("in|" + key, _itex, _ianch)
	draw_texture_rect(_itex, Rect2(0, 0, gw * px, gh * px), false)
	_pixel_in_dyn(_draw_floating("in", fl, px, gw, gh, _ianch), px)
	_pixel_theme_fx("in", px, gw, gh)
	PixelPerson.force_px = px
	PixelPets.force_px = px
	_draw_pets("in", fy + h * 0.24, fy + h * 0.34, h * 0.07)
	PixelPerson.force_px = 0.0
	PixelPets.force_px = 0.0
	if _count_area("in") == 0 and cabin_theme == "":
		_hint(TranslationServer.translate("空蕩蕩的小屋，買家具來布置吧！"))


## 窗外會動的東西：雨、雪、落葉、熱氣球、螢火蟲（只畫在窗框裡）
func _pixel_window_fx(r: Rect2i, px: int) -> void:
	var mode := _weather()
	if cabin_theme == "xmas":
		mode = "snow"
	elif cabin_theme == "rainy":
		mode = "rain"
	var rw := float(maxi(1, r.size.x))
	var rh := float(maxi(3, r.size.y - 2))
	match mode:
		"rain":
			for k in 14:
				var x := r.position.x + int(fmod(k * 23.0 + _t * 5.0, rw))
				var y := r.position.y + int(fmod(k * 41.0 + _t * 50.0, rh))
				draw_rect(Rect2(x * px, y * px, px, px * 2), Color(1, 1, 1, 0.7))
		"snow":
			for k in 14:
				var x := r.position.x + int(fmod(k * 29.0 + sin(_t + k) * 1.5 + rw, rw))
				var y := r.position.y + int(fmod(k * 17.0 + _t * (4.0 + (k % 3)), rh + 1.0))
				draw_rect(Rect2(x * px, y * px, px, px), Color.WHITE)
	if cabin_theme == "" and season == "autumn":
		var lc := [Color("#c9622f"), Color("#e0953a"), Color("#e8c14a")]
		for k in 3:
			var x := r.position.x + int(fmod(k * 13.0 + sin(_t + k) * 2.0 + rw, rw - 2.0))
			var y := r.position.y + int(fmod(k * 9.0 + _t * 3.0, rh - 2.0))
			PixelSprites.draw(self, "maple", Vector2(x * px, y * px), px, false, {"L": lc[k]})
	if cabin_theme == "balloon":
		var bx := r.position.x + 3 + int(fmod(_t * 1.5, rw + 4.0)) - 6
		if bx > r.position.x - 1 and bx < r.end.x - 11:
			PixelSprites.draw(self, "air_balloon", Vector2(bx * px, (r.position.y + 4 + roundi(sin(_t) * 1.0)) * px), px)
	if cabin_theme == "mushroom":
		for k in 5:
			if sin(_t * 3.0 + k * 1.7) > 0.0:
				var x := r.position.x + int(fmod(k * 11.0 + sin(_t * 0.5 + k) * 3.0 + rw, rw))
				var y := r.position.y + int(fmod(k * 7.0 + cos(_t * 0.4 + k) * 2.0 + rh, rh))
				draw_rect(Rect2(x * px, y * px, px, px), Color("#8ce8ff"))


## 主題粒子：花瓣、落葉、雪、雨、螢火蟲、蝙蝠、幽靈、蝴蝶、熱氣球、海鷗、螃蟹、母雞、駱駝、糖屑
func _pixel_theme_fx(where: String, px: int, gw: int, gh: int) -> void:
	var out := where == "out"
	var w := size.x
	var h := size.y
	var wall := int(gh * 0.62)
	match cabin_theme:
		"sakura":
			for k in (24 if out else 14):
				var x := int(fmod(k * 53.0 + _t * (3.0 + k % 3) + sin(_t * 1.3 + k) * 2.0 + gw, float(gw)))
				var y := int(fmod(k * 31.0 + _t * (5.0 + k % 4), float(gh)))
				draw_rect(Rect2(x * px, y * px, px * 2, px), Color("#f7c6d9"))
				draw_rect(Rect2(x * px, y * px, px, px), Color("#fbe0ea"))
		"autumn":
			var lc := [Color("#e0863a"), Color("#c9522f"), Color("#f2b45a")]
			for k in (16 if out else 8):
				var x := int(fmod(k * 47.0 + sin(_t * 0.9 + k) * 4.0 + _t * 2.0 + gw, float(gw)))
				var y := int(fmod(k * 29.0 + _t * (4.0 + k % 3), float(gh)))
				PixelSprites.draw(self, "maple", Vector2(x * px, y * px), px, false, {"L": lc[k % 3]})
		"halloween":
			for k in (4 if out else 3):
				var x := int(fmod(k * 67.0 + _t * (8.0 + k * 3.0), gw + 20.0)) - 10
				var y := int((gh * 0.08 if out else gh * 0.12) + k * 5 + sin(_t * 3.0 + k) * 2.0)
				PixelSprites.draw(self, "bat%d" % (int(_t * 8.0 + k) % 2), Vector2(x * px, y * px), px)
			if out:
				PixelSprites.draw_at(self, "ghost", Vector2(w * 0.68 + sin(_t * 0.7) * 30.0, h * 0.24 + sin(_t * 2.0) * 8.0), px, sin(_t * 0.7 + 1.5) < 0.0, {}, Color("#3a2414"))
				PixelSprites.draw_at(self, "ghost", Vector2(w * 0.42 + sin(_t * 0.5 + 2.0) * 20.0, h * 0.38 + sin(_t * 1.6 + 1.0) * 6.0), px, false, {}, Color("#3a2414"))
		"picnic":
			var bc := [Color("#f7b6cc"), Color("#fff1a8"), Color("#bfe0f5"), Color("#fffaf0")]
			for k in (4 if out else 3):
				var x := int(gw * (0.1 + 0.22 * k) + sin(_t * 0.9 + k) * 10.0)
				var y := int((gh * 0.6 if out else gh * 0.3) + sin(_t * 1.7 + k * 2.0) * 6.0)
				PixelSprites.draw(self, "butterfly%d" % (int(_t * 6.0 + k) % 2), Vector2(x * px, y * px), px, false, {"P": bc[k % 4]})
		"farm":
			if out:
				var hx := w * 0.5 + sin(_t * 0.4) * 20.0
				PixelSprites.draw_at(self, "hen", Vector2(hx, h * 0.97), px, cos(_t * 0.4) < 0.0, {}, Color("#3a2414"))
				PixelSprites.draw_at(self, "chick", Vector2(hx + w * 0.05, h * 0.98), px, cos(_t * 0.4) < 0.0, {}, Color("#3a2414"))
		"balloon":
			if out:
				var bcol := [[Color("#e5484d"), Color("#f5c84c")], [Color("#3b7ddd"), Color("#fffaf0")], [Color("#3fa34d"), Color("#f5c84c")], [Color("#f2a7c3"), Color("#fffaf0")]]
				for k in 4:
					var bx := fmod(k * 197.0 + _t * (6.0 + k * 2.0), w + 120.0) - 60.0
					var by := h * (0.18 + 0.08 * (k % 3)) + sin(_t * 0.8 + k) * 6.0
					var pc: Array = bcol[k]
					var ca: Color = pc[0]
					PixelSprites.draw_at(self, "air_balloon", Vector2(bx, by), px, false, {"A": ca, "a": ca.lightened(0.3), "B": pc[1]}, Color("#3a2414"))
		"mushroom", "summer":
			var fc := Color("#8ce8ff") if cabin_theme == "mushroom" else Color("#e8ff8c")
			var n := (20 if cabin_theme == "mushroom" else 18) if out else (5 if cabin_theme == "mushroom" else 6)
			var y0 := int(gh * 0.2) if out else 2
			var y1 := gh if out else wall
			for k in n:
				var b := sin(_t * 3.0 + k * 1.7)
				if b < -0.2:
					continue
				var x := int(fmod(k * 71.0 + sin(_t * 0.5 + k) * 6.0 + gw, float(gw)))
				var y := y0 + int(fmod(k * 37.0 + cos(_t * 0.4 + k) * 4.0 + (y1 - y0), float(maxi(1, y1 - y0))))
				draw_rect(Rect2(x * px, y * px, px, px), fc)
				if b > 0.6:
					var g := Color(fc, 0.35)
					draw_rect(Rect2((x - 1) * px, y * px, px, px), g)
					draw_rect(Rect2((x + 1) * px, y * px, px, px), g)
					draw_rect(Rect2(x * px, (y - 1) * px, px, px), g)
					draw_rect(Rect2(x * px, (y + 1) * px, px, px), g)
		"beach":
			if out:
				PixelSprites.draw_at(self, "crab", Vector2(w * 0.25 + sin(_t * 0.6) * 30.0, h * 0.97), px, false, {}, Color("#3a2414"))
				for k in 3:
					var x := fmod(k * 170.0 + _t * (14.0 + k * 4.0), w + 60.0) - 30.0
					PixelSprites.draw_at(self, "seagull%d" % (int(_t * 4.0 + k) % 2), Vector2(x, h * (0.12 + 0.05 * k)), px)
		"desert":
			if out:
				var hz := int(_panch.get("hz", int(gh * 0.52)))
				var lead := fmod(_t * 1.5, gw + 60.0) - 10.0
				for k in 3:
					var x := int(lead) - k * 17
					if x < int(gw * 0.42) or x > gw - 18:
						continue
					PixelSprites.draw(self, "camel%d" % (int(_t * 4.0 + k) % 2), Vector2(x * px, (hz - 10) * px), px, false, {}, Color("#3a2414"))
		"sweets":
			if out:
				var sc := [Color("#f2a7c3"), Color("#bfe6d4"), Color("#fff1a8"), Color("#c9b8f0"), Color("#6baed6")]
				for k in 24:
					var x := int(fmod(k * 97.0 / px + _t * 2.5 + gw, float(gw)))
					var y := int(fmod(k * 53.0 / px + _t * (5.0 + k % 4), float(gh)))
					draw_rect(Rect2(x * px, y * px, px * 2, px), sc[k % sc.size()])


# ================= 像素風（--pixel，2026-11-24）：擴建空間與章節風景 =================

func _draw_area_pixel(a: String) -> void:
	var px := _px_unit()
	var gw := int(ceil(size.x / px))
	var gh := int(ceil(size.y / px))
	var h := size.y
	var ids := PackedStringArray()
	for id: Variant in owned:
		ids.append(str(id))
	var fl := _floating()
	var lit := _moved_lights(fl, gw, gh)
	var key := "%s|%d|%d|%d|%s|%s|%s|%s|F%s" % [a + str(late_in()) + str(lit), px, gw, gh, cabin_theme, season, weather, ",".join(ids) + str(guests), ",".join(fl)]
	if (key != _akey or _atex == null) and _bg_cache.has("area|" + key):
		_akey = key
		_atex = _bg_cache["area|" + key][0]
		_aanch = _bg_cache["area|" + key][1]
	if key != _akey or _atex == null:
		_akey = key
		var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
		_aanch = PixelAreas.new().paint_area(img, a, _area_opts(_without(fl)).merged({"lights": lit}))
		_atex = ImageTexture.create_from_image(img)
		_cache_bg("area|" + key, _atex, _aanch)
	draw_texture_rect(_atex, Rect2(0, 0, gw * px, gh * px), false)
	var an := _draw_floating(a, fl, px, gw, gh, _aanch)
	var fp := float(px)
	if an.has("water"):
		var wv: Vector2i = an["water"]
		_pixel_ripples(wv.x, wv.y, gw, 16 if a == "lake" else 20, 3.0 if a == "pier" else 1.5, fp)
	_pixel_area_dyn(a, an, px, gw, gh)
	if a != "attic":
		_pixel_weather(px, gw, gh)
	PixelPerson.force_px = px
	PixelPets.force_px = px
	match a:
		"attic":
			_draw_pets(a, h * 0.85, h * 0.95, h * 0.08)
		"tree":
			_draw_pets(a, h * 0.62 - 4, h * 0.62 - 4, h * 0.07)
		"boat":
			_draw_pets(a, h * 0.62 - 10, h * 0.62 - 10, h * 0.07)
		_:
			_draw_pets(a, h * 0.9, h * 0.95, h * 0.07)
	PixelPerson.force_px = 0.0
	PixelPets.force_px = 0.0
	if a in ["attic", "tree", "boat"] and _count_area(a) == 0:
		_hint(TranslationServer.translate("新的空間，買家具來布置吧！"))


## 屋內會動的部分：火、熱氣、鐘擺、貓的 z、蠟燭、窗外（商店小圖也用）
func _pixel_in_dyn(a: Dictionary, px: int) -> void:
	if a.has("fire"):
		var f: Vector2i = a["fire"]
		var k := int(_t * 7.0) % 3
		PixelSprites.draw(self, "fire", Vector2((f.x - 6) * px, (f.y - 10 - (1 if k == 0 else 0)) * px), px, k == 2)
	if a.has("steam"):
		var sp: Vector2i = a["steam"]
		for k in 2:
			var ph := fmod(_t * 0.8 + k * 0.5, 1.0)
			var yy := sp.y + 4 - int(ph * 6.0)
			var xx := sp.x + k * 2 + (1 if int(ph * 6.0) % 2 == 0 else 0)
			draw_rect(Rect2(xx * px, yy * px, px, px), Color(1, 1, 1, 0.8 * (1.0 - ph)))
	if a.has("pend"):
		var pp: Vector2i = a["pend"]
		var ln := int(a["pend_len"])
		var sw := sin(_t * 3.0) * ln * 0.35
		for i in ln:
			draw_rect(Rect2((pp.x + roundi(sw * i / float(ln))) * px, (pp.y + i) * px, px, px), Color("#c9a227"))
		draw_rect(Rect2((pp.x + roundi(sw) - 1) * px, (pp.y + ln) * px, px * 3, px * 2), Color("#c9a227"))
		draw_rect(Rect2((pp.x + roundi(sw) - 1) * px, (pp.y + ln + 1) * px, px * 3, px), Color("#a8841f"))
	if a.has("cat"):
		var cp: Vector2i = a["cat"]
		var ph := fmod(_t * 0.5, 1.0)
		PixelSprites.draw(self, "zz", Vector2((cp.x + int(ph * 3.0)) * px, (cp.y - int(ph * 6.0)) * px), px, false, {"W": Color(1, 1, 1, 0.9 * (1.0 - ph * 0.6))})
	var cl: Array = a.get("candles", [])
	for c: Vector2i in cl:
		if sin(_t * 9.0 + c.x) > -0.7:
			PixelSprites.draw(self, "candle_flame", Vector2((c.x - 1) * px, (c.y + (0 if sin(_t * 7.0 + c.x) > 0.0 else 1)) * px), px)
	if a.has("window"):
		_pixel_window_fx(a["window"], px)


## 屋外會動的部分：營火（商店小圖也用）
func _pixel_out_dyn(a: Dictionary, px: int) -> void:
	# 晚上大顆的星星一閃一閃（2026-12-02）
	var st: Array = a.get("stars", [])
	for i in st.size():
		var s: Vector2i = st[i]
		var b := 0.5 + 0.5 * sin(_t * 1.8 + i * 2.3)
		if b > 0.75:
			for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				draw_rect(Rect2((s.x + d.x) * px, (s.y + d.y) * px, px, px), Color(1, 1, 0.85, (b - 0.75) * 3.0))
		draw_rect(Rect2(s.x * px, s.y * px, px, px), Color(1, 1, 0.9, 0.4 + 0.6 * b))
	if a.has("fire"):
		var f: Vector2i = a["fire"]
		CampFire.draw_flame(self, f, px, _t, 5, 11)  # 2026-12-13 火堆放大


## 擴建空間與章節風景會動的部分（商店小圖也用）
func _pixel_area_dyn(a: String, an: Dictionary, px: int, gw: int, gh: int) -> void:
	var fp := float(px)
	var h := size.y
	match a:
		"attic":
			var st: Array = an.get("stars", [])
			for i in st.size():
				var s: Vector2i = st[i]
				var b := 0.55 + 0.45 * sin(_t * 2.0 + i * 1.7)
				draw_rect(Rect2(s.x * fp, s.y * fp, fp, fp), Color(1, 1, 0.85, b))
				if b > 0.9 and i % 3 == 0:
					for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
						draw_rect(Rect2((s.x + d.x) * fp, (s.y + d.y) * fp, fp, fp), Color(1, 1, 0.85, 0.5))
			if an.has("puffs"):
				_pixel_puffs(an["puffs"], fp)
			_pixel_window_fx(an["sky"], px)
			if an.has("rock"):
				var rp: Vector2i = an["rock"]
				PixelSprites.draw_at(self, "attic_rocker", Vector2((rp.x + roundi(sin(_t * (9.0 if _reacting("rocking") else 1.6)) * (2.5 if _reacting("rocking") else 1.2))) * fp, rp.y * fp), fp, false, {}, PX_INK)
		"tree":
			if an.has("ham_a"):
				_pixel_hammock(an["ham_a"], an["ham_b"], gh, fp)
			if an.has("bird"):
				var bp: Vector2i = an["bird"]
				var hop := 1 if fmod(_t, 3.0) < 0.3 else (int(_t * 10.0) % 3 if _reacting("birdhouse") else 0)
				PixelSprites.draw_at(self, "bird", Vector2(bp.x * fp, (bp.y - hop) * fp), fp, fmod(_t, 7.0) > 5.0, {}, PX_INK)
			if an.has("flag"):
				_pixel_flag(an["flag"], fp, 8, 5, true)
		"boat":
			if an.has("rowboat"):
				var rb: Vector2i = an["rowboat"]
				PixelSprites.draw_at(self, "rowboat", Vector2(rb.x * fp, (rb.y + roundi(sin(_t * (12.0 if _reacting("rowboat") else 1.5)))) * fp), fp, false, {}, PX_INK)
		"lake":
			for k in 3:
				var dx := roundi(fmod(_t * 2.5 * (1.0 + k * 0.2) + k * 45.0, float(gw + 24))) - 12
				var dy := int(gh * (0.62 + k * 0.05))
				draw_rect(Rect2((dx - 8) * fp, dy * fp, 3 * fp, fp), Color(1, 1, 1, 0.5))
				PixelSprites.draw_at(self, "duck", Vector2(dx * fp, dy * fp), fp, false, {}, PX_INK)
		"peak":
			var cy: int = an.get("clouds", int(gh * 0.6))
			for k in 7:
				var cx := roundi(fmod(k * 31.0 + _t * (1.0 + (k % 3) * 0.3), float(gw + 24))) - 20
				PixelSprites.draw(self, "cloud", Vector2(cx * fp, (cy + (k % 3) * 2 - 1) * fp), fp, k % 2 == 1)
			if an.has("flag"):
				_pixel_flag(an["flag"], fp, 9, 6, false)
		"pier":
			_pixel_beam(an["beam"], gw, fp)
			var fb: Vector2i = an["fboat"]
			PixelSprites.draw_at(self, "fishing_boat", Vector2(fb.x * fp, (fb.y + roundi(sin(_t * 1.8))) * fp), fp, false, {}, PX_INK)
			for k in 3:
				var x := fmod(k * 230.0 + _t * (18.0 + k * 5.0), size.x + 60.0) - 30.0
				PixelSprites.draw_at(self, "seagull%d" % (int(_t * 4.0 + k) % 2), Vector2(x, h * (0.12 + 0.07 * k)), fp)


# ================= 家具自由擺放（2026-11-25） =================

func _in_opts(items: Array) -> Dictionary:
	var sky := [Color("#9fd3f0"), Color("#e6f6fb")]
	var pal := _pal()
	if cabin_theme in ["halloween", "summer", "mushroom", "rainy", "balloon"] or _weather() != "":
		sky = [pal["top"], pal["bottom"]]
	if cabin_theme == "xmas":
		sky = [Color("#9fb8d6"), Color("#e8eef6")]
	return {"theme": cabin_theme, "owned": items, "night": cabin_theme in NIGHT_THEMES, "late": late_in(), "table_on": _table_on(), "mantel": owned,
		"season": season, "weather": _weather(), "sky": sky, "frame_rows": frame_rows, "pic_colors": APictures.COLORS, "frame_style": frame_style,
		"curtain": _fs_col("curtain", Color("#e8735a")),
		"quilt": _fs_cols("quilt", [Color("#6baed6"), Color("#8fc4e4"), Color("#f5c84c"), Color("#e89ab8")]),
		"rug": _fs_cols("rug", [Color("#e8735a"), Color("#f5c84c"), Color("#4fa89b"), Color("#f5e6c8")]),
		"cushion": _fs_col("cushion", Color("#e89ab8"))}


## 傍晚（有燈串）看的是全部的家具，不是畫進背景的那些：搬動燈串時天色不會跟著變
func _out_opts(items: Array) -> Dictionary:
	var evening := _has("lanterns") and cabin_theme == "" and not (_weather() in ["rain", "snow"])
	var late := late_night() and not (cabin_theme in NIGHT_THEMES)
	var pal := _pal()
	if late:  # 真的晚上：深藍夜空，整片調暗，燈和營火的光暈才看得出來
		pal["top"] = Color("#1f2a5c")
		pal["bottom"] = Color("#46508f")
	elif evening:
		pal["top"] = Color("#6b6fb3")
		pal["bottom"] = Color("#f6b48a")
	return {"road": road, "pal": pal, "theme": cabin_theme, "look": _look(), "snowy": _is_snowy(),
		"night": late or evening or cabin_theme in NIGHT_THEMES, "dark": late, "weather": _weather(), "season": season, "owned": items, "growth": growth, "landmarks": landmarks, "carvings": carvings}


## 現在是不是晚上（19:00～隔天 6:00）
static func late_night() -> bool:
	var hr: int = clock_hour if clock_hour >= 0 else int(Time.get_datetime_dict_from_system()["hour"])
	return hr >= 19 or hr < 6


## 晚上小木屋裡搬動過（或正在落地）的檯燈、壁爐照在哪裡：[[什麼燈, 位置]]。正在搬的那一件先不照，放好才亮
func _moved_lights(fl: Array, gw: int, gh: int) -> Array:
	var out := []
	if not late_in():
		return out
	for e: Array in [["lamp", "lamp"], ["fireplace", "fire"], ["boatlamp", "boatlamp"]]:
		if not e[0] in fl or lights_off.has(e[0]) or (edit_mode and edit_item in [e[0], SEAT.get(e[0], "-")]):
			continue
		var an: Dictionary = _layer(area, e[0], gw, gh).get("anch", {})
		if an.has(e[1]):
			var o := _off(e[0])
			out.append([e[1], (an[e[1]] as Vector2i) + Vector2i(roundi(o.x * gw), roundi(o.y * gh))])
	return out


## 小木屋裡要不要畫成晚上（夜晚主題本來就有自己的夜色）
func late_in() -> bool:
	return late_night() and not (cabin_theme in NIGHT_THEMES)


## 長出來的東西換了才重畫背景
func _growth_key() -> int:
	var k := growth.size() * 7 + landmarks.size() + carvings * 1009
	for it: Dictionary in growth:
		k = (k * 31 + int(it["level"])) % 1000003
	return k


## 熟了可以採的東西：頭上一顆白色小泡泡，裡面是採得到的顏色，上下輕輕晃
func _pixel_ripe_fx(px: int, gw: int, gh: int) -> void:
	if growth_ripe.is_empty():
		return
	for it: Dictionary in growth:
		if not (int(it["level"]) in growth_ripe):
			continue
		var f := PixelGrowth.foot(it, gw, gh)
		var top := f.y - PixelGrowth.size_of(String(it["kind"])).y - 6 + int(round(sin(_t * 3.0 + int(it["level"])) * 1.0))
		var cx := f.x
		# 7×7 的圓泡泡（深色外框、白底），中間一顆金色星星，底下一個小尖角指著那一樣
		for yy in range(-3, 4):
			for xx in range(-3, 4):
				if absi(xx) + absi(yy) > 4:
					continue
				var edge := absi(xx) + absi(yy) == 4 or absi(xx) == 3 or absi(yy) == 3
				draw_rect(Rect2((cx + xx) * px, (top + yy) * px, px, px), Color("#3a2414") if edge else Color("#fffaf0"))
		for d: Vector2i in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			draw_rect(Rect2((cx + d.x) * px, (top + d.y) * px, px, px), Color("#f5c84c"))
		draw_rect(Rect2(cx * px, top * px, px, px), Color("#fff3b0"))
		draw_rect(Rect2(cx * px, (top + 4) * px, px, px), Color("#3a2414"))


## 屋外營地點到哪裡：熟的東西（優先）、池塘、營火、信箱；都沒有回傳 ""
func camp_hit(pos: Vector2) -> String:
	var px := _px_unit()
	var gw := int(ceil(size.x / px))
	var gh := int(ceil(size.y / px))
	var best := ""
	var best_d := 1e9
	for it: Dictionary in growth:
		if not (int(it["level"]) in growth_ripe):
			continue
		var f := PixelGrowth.foot(it, gw, gh)
		var c := Vector2(f.x * px, (f.y - PixelGrowth.size_of(String(it["kind"])).y * 0.6) * px)
		var d := c.distance_to(pos)
		if d < maxf(14.0 * px, 36.0) and d < best_d:
			best_d = d
			best = "harvest:%d" % int(it["level"])
	if best != "":
		return best
	var w := size.x
	var h := size.y
	var gy := h * 0.52
	var spots := {
		"pond": Rect2(Vector2(w * 0.70, h * 0.79), Vector2(w * 0.26, h * 0.17)),
		"campfire": Rect2(Vector2(w * 0.49, h * 0.76), Vector2(w * 0.14, h * 0.14)),
		"mailbox": Rect2(Vector2(w * 0.26, gy + h * 0.06), Vector2(w * 0.08, h * 0.16)),
	}
	for id in spots:
		if _has(id) and (spots[id] as Rect2).grow(6.0).has_point(pos - _off(id) * size):
			return id
	if house_rect().has_point(pos):
		return "house"
	return ""


## 營火的中心；沒擺營火回傳 (-1, -1)
func fire_at() -> Vector2:
	return Vector2(size.x * 0.56, size.y * 0.83) + _off("campfire") * size if _has("campfire") else Vector2(-1, -1)


## 屋外的小木屋（含屋頂）在畫面上的範圍：跟 pixel_outdoor.gd 的 _house 對齊（x0、牆寬 44、牆高 20、屋頂 13 格）
func house_rect() -> Rect2:
	var px := _px_unit()
	var gw := int(ceil(size.x / px))
	var gh := int(ceil(size.y / px))
	var x0 := maxi(3, int(gw * 0.03)) + 2
	var base := int(gh * 0.62)
	return Rect2(Vector2(x0 - 3, base - 20 - 13) * px, Vector2(44 + 6, 20 + 13 + 1) * px)


## 說「長出新東西」的那一刻才開始閃
func show_growth(levels: Array) -> void:
	growth_new = levels
	_growth_at = _t


## 剛長出來的東西：頭上閃幾顆星、慢慢冒出來的感覺（前 6 秒）
func _pixel_growth_fx(px: int, gw: int, gh: int) -> void:
	var age := _t - _growth_at
	if growth_new.is_empty() or age > 6.0:
		return
	var a := clampf(1.0 - (age - 4.0) / 2.0, 0.0, 1.0)
	for it: Dictionary in growth:
		if not (int(it["level"]) in growth_new):
			continue
		var f := PixelGrowth.foot(it, gw, gh)
		var top := f.y - PixelGrowth.size_of(String(it["kind"])).y - 3
		for k in 3:
			var ph := fmod(_t * 1.4 + k / 3.0 + int(it["level"]) * 0.17, 1.0)
			var sx := f.x + (k - 1) * 4
			var sy := top - int(ph * 6.0)
			var c := Color(1.0, 0.93, 0.5, a * (1.0 - ph))
			draw_rect(Rect2(sx * px, sy * px, px, px), c)
			if ph < 0.5:
				for d: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					draw_rect(Rect2((sx + d.x) * px, (sy + d.y) * px, px, px), Color(c, c.a * 0.6))


func _area_opts(items: Array) -> Dictionary:
	var pal := _pal()
	var late := late_in() and area in ["attic", "tree", "boat", "lake", "peak", "pier"]
	if late:
		pal["top"] = Color("#1f2a5c")
		pal["bottom"] = Color("#46508f")
	return {"pal": pal, "late": late, "glass": _in_opts([])["sky"], "theme": cabin_theme, "look": _look(), "snowy": _is_snowy(),
		"night": cabin_theme in NIGHT_THEMES, "weather": _weather(), "season": season, "owned": items, "guests": guests}


func _paint_full(ar: String, items: Array, gw: int, gh: int) -> Array:
	var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
	var an: Dictionary
	match ar:
		"in":
			an = PixelIndoor.new().paint(img, _in_opts(items).merged({"no_light": true}))  # 圖層只畫家具，光由背景照（_moved_lights）
		"out":
			an = PixelOutdoor.new().paint(img, _out_opts(items))
		_:
			an = PixelAreas.new().paint_area(img, ar, _area_opts(items).merged({"no_light": true}))
	return [img, an]


## 這件家具的位移（畫面寬高比例）
func _off(id: String) -> Vector2:
	var v: Variant = layout.get(id)
	if v is Array and v.size() >= 2:
		return Vector2(float(v[0]), float(v[1]))
	return _perch(id)


## 小木屋裡放在別件家具上的擺飾（2026-12-31：先買檯燈、還沒買桌子，燈就浮在半空）：{擺飾: 放在誰上面}。
## 那件不在就站到地上；在的話跟著它走，搬桌子時檯燈一起搬。自己搬動過的照搬的位置
const SEAT := {"lamp": "table", "fest_snowglobe": "bookshelf", "pass_aurora_jar": "fireplace", "dev_statue": "fireplace",
	"bottle": "window", "exp_star_hourglass": "window"}


func _perch(id: String) -> Vector2:
	if not SEAT.has(id) or area != "in" or guests.has(id):
		return Vector2.ZERO
	var gw := ceilf(size.x / _px_unit())
	var gh := ceilf(size.y / _px_unit())
	if SEAT[id] in owned:
		var up := Vector2.ZERO
		if id == "dev_statue":  # 平常畫在地上，有壁爐才上檯面
			up = Vector2(int(gw * 0.465) - int(gw * 0.7), -int(gh * 0.3) - int(gh * 0.36)) / Vector2(gw, gh)
		return _off(SEAT[id]) + up
	match id:
		"lamp":
			return Vector2(0, 9.0 / gh)
		"fest_snowglobe":
			return Vector2(0, 0.21)
		"pass_aurora_jar":
			return Vector2(0, 0.35)
		"bottle":
			return Vector2(0.07, 0.23)
		"exp_star_hourglass":
			return Vector2(0.02, 0.23)
	return Vector2.ZERO


## 桌子在原位：主題的野餐籃、茶具才放桌上，不然放地上
func _table_on() -> bool:
	return "table" in owned and _off("table") == Vector2.ZERO


## 不畫進背景、改成圖層的家具：移動過的＋正在搬的
func _floating() -> Array:
	var out := []
	if not PixelPerson.enabled or solo != "":
		return out
	for id: Variant in layout:
		if String(id) in owned and _off(String(id)) != Vector2.ZERO:
			out.append(String(id))
	for id: String in SEAT:
		if here(id) and not id in out and _off(id) != Vector2.ZERO:
			out.append(id)
	# 吊床、小木船、搖椅是現場畫的，沒有圖層：浮起來會整件不見，留在背景裡畫
	if edit_mode and edit_item != "" and edit_item in owned and not edit_item in out and can_move(edit_item):
		out.append(edit_item)
	if _landed != "" and here(_landed) and not _landed in out and can_move(_landed):
		out.append(_landed)
	if own and not edit_mode:
		for id: String in _react:
			if React.REACT[id][0] != "" and here(id) and not id in out:
				out.append(id)
		for id: String in lights_off:
			if here(id) and not id in out:
				out.append(id)
	out.sort()
	return out


func _without(fl: Array) -> Array:
	if fl.is_empty():
		return owned
	var out := []
	for id: Variant in owned:
		if not String(id) in fl:
			out.append(id)
	return out


## 一件家具的圖層：{tex, box（格子範圍）, anch（這件家具多出來的會動部分的錨點）}；畫不出來回傳 {}
func _layer(ar: String, id: String, gw: int, gh: int) -> Dictionary:
	var ctx := "%s|%d|%d|%s|%s|%s|%s|%s|%d|%s" % [ar + str(late_night()), gw, gh, cabin_theme, season, _weather(), frame_style, str(sets), frame_rows.hash(), str(_has("lanterns")) + str(_table_on())]
	var key := "%s@%s|%s" % [id, guests.get(id, ""), ctx]
	if _layer_cache.has(key):
		return _layer_cache[key]
	if _layer_cache.size() > 80:
		_layer_cache.clear()
	if not _layer_cache.has("empty|" + ctx):
		_layer_cache["empty|" + ctx] = _paint_full(ar, [], gw, gh)
	var e: Array = _layer_cache["empty|" + ctx]
	var w := _paint_full(ar, [id], gw, gh)
	var a: PackedByteArray = (e[0] as Image).get_data()
	var b: PackedByteArray = (w[0] as Image).get_data()
	var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
	var n := 0
	for i in range(0, a.size(), 4):
		if a[i] != b[i] or a[i + 1] != b[i + 1] or a[i + 2] != b[i + 2]:
			var p := i / 4
			img.set_pixel(p % gw, p / gw, Color8(b[i], b[i + 1], b[i + 2], b[i + 3]))
			n += 1
	var out := {}
	if n > 0:
		var box := img.get_used_rect()
		var crop := img.get_region(box)
		var anch := {}
		var ea: Dictionary = e[1]
		var wa: Dictionary = w[1]
		for k: Variant in wa:
			if not ea.has(k) or ea[k] != wa[k]:
				anch[k] = wa[k]
		out = {"tex": ImageTexture.create_from_image(crop), "box": box, "anch": anch}
	_layer_cache[key] = out
	return out


static func _shift(v: Variant, o: Vector2i) -> Variant:
	if v is Vector2i:
		return v + o
	if v is Rect2i:
		return Rect2i(v.position + o, v.size)
	if v is Array:
		var out := []
		for x: Variant in v:
			out.append(_shift(x, o))
		return out
	return v


## 把浮起來的家具照位移畫上去（越下面的越前面），回傳加上它們會動部分錨點的 anch
func _draw_floating(ar: String, fl: Array, px: int, gw: int, gh: int, anch: Dictionary) -> Dictionary:
	if fl.is_empty():
		return anch
	var merged := anch.duplicate()
	var items := []
	for id: String in fl:
		var L := _layer(ar, id, gw, gh)
		if L.is_empty():
			continue
		var o := Vector2i(roundi(_off(id).x * gw), roundi(_off(id).y * gh))
		items.append([L, o, id])
	var foot := {}  # 腳底越低越前面；選中的最前面；放在別件上面的緊跟在那件後面畫
	for e: Array in items:
		foot[e[2]] = (e[0]["box"] as Rect2i).end.y + (e[1] as Vector2i).y + (100000 if edit_mode and e[2] == edit_item else 0)
	for id: String in SEAT:
		if ar == "in" and foot.has(id) and foot.has(SEAT[id]) and not layout.has(id) and not (edit_mode and id == edit_item):
			foot[id] = foot[SEAT[id]] + 0.5
	items.sort_custom(func(p: Array, q: Array) -> bool: return foot[p[2]] < foot[q[2]])
	for e: Array in items:
		var L: Dictionary = e[0]
		var o: Vector2i = e[1]
		var box: Rect2i = L["box"]
		var r := Rect2(Vector2(box.position + o) * px, Vector2(box.size) * px)
		if ar == "in" and SEAT.has(e[2]) and not SEAT[e[2]] in owned and not layout.has(e[2]):  # 站在地上的要有影子，不然像飄著
			var sp := item_rect(e[2])
			var at := (sp.position / px).round() * px
			var wd := roundf(sp.size.x / px) * px
			var by := roundf(sp.end.y / px) * px
			draw_rect(Rect2(at.x - px, by - px, wd + 2 * px, px), Color(0.13, 0.07, 0.03, 0.42))
			draw_rect(Rect2(at.x + px, by, wd - 2 * px, px), Color(0.13, 0.07, 0.03, 0.42))
		if e[2] == _landed and not _landed in ItemLand.HUNG:
			var up := clampf((_t - _land_t) / 0.4, 0.0, 1.0)
			r.position.y -= roundf(absf(sin(up * TAU)) * 4.0 * (1.0 - up)) * px
		if own and not edit_mode:
			if e[2] == "lanterns" and lights_off.has("lanterns"):  # 串燈橫跨整個營地，小圖只有一段
				draw_texture_rect(L["tex"], r, false, Color(0.62, 0.58, 0.68))
				continue
			if lights_off.has(e[2]):  # 關燈：只畫燈本身，暗一點，沒有光
				var ic: Dictionary = SoloIcons.baked(e[2])
				var ir := item_rect(e[2])
				if not ic.is_empty():
					var isz := Vector2(ic["size"]) * px
					var ip := (Vector2(ir.get_center().x - isz.x * 0.5, ir.end.y - isz.y) / px).round() * px
					draw_texture_rect_region(ic["tex"], Rect2(ip, isz), ic["rect"], Color(0.62, 0.58, 0.68))
				continue
			if _react.has(e[2]):
				var ps: Array = React.pose(React.REACT[e[2]][0], _t - float(_react[e[2]]))
				r.position += Vector2(ps[0]) * px
				if ps[1]:
					r = Rect2(r.position, Vector2(-r.size.x, r.size.y))
		if edit_mode and String(e[2]) == edit_item:  # 選中的排在最後畫：先把其他的壓暗，它就亮出來
			var y0 := roundf(size.y * 0.7 / px) * px
			draw_rect(Rect2(0, 0, size.x, y0), Color(0.1, 0.07, 0.16, 0.42))
			for k in 10:  # 往下慢慢變淡，跟下半部的地面接得起來
				var y1 := roundf(lerpf(y0, size.y, k / 10.0) / px) * px
				draw_rect(Rect2(0, y1, size.x, roundf(lerpf(y0, size.y, (k + 1) / 10.0) / px) * px - y1), Color(0.1, 0.07, 0.16, 0.42 * (1.0 - (k + 1) / 11.0)))
		draw_texture_rect(L["tex"], r, false)
		for k: Variant in L["anch"]:
			var sv: Variant = _shift(L["anch"][k], o)
			if sv is Array and merged.get(k) is Array:
				merged[k] = (merged[k] as Array) + (sv as Array)
			else:
				merged[k] = sv
	return merged


## 選中的家具四角框起來；還沒搬過的玩家，再畫一隻手示範拖動（2026-12-30，原本是一圈黃色虛線）
func _draw_edit_hint() -> void:
	var px := _px_unit()
	var on: bool = edit_item != "" and edit_item in owned
	if on:
		var r := item_rect(edit_item)
		var pic := picture(edit_item)
		if not edit_item in GLOWS and not pic.is_empty():  # 照實際畫出來的大小（地毯比點擊範圍大很多）
			r = pic["rect"]
		if r.size.x > 0.0:
			MoveHint.corners(self, r, px, _t)
	if not drag_hint or _drag_from.x >= 0.0:
		return
	var id := edit_item if on else _hint_item()
	var r2 := item_rect(id)
	if id == "" or r2.size.x <= 0.0:
		return
	var far := 24 if r2.end.x + 30 * px < size.x else -24
	var gone := MoveHint.shift(_t, far) * px
	var L := _layer(area, id, int(ceil(size.x / px)), int(ceil(size.y / px)))
	if gone != 0 and not L.is_empty():
		var box: Rect2i = L["box"]
		var at := Vector2(box.position) * px + (_off(id) * size / px).round() * px + Vector2(gone, 0)
		draw_texture_rect(L["tex"], Rect2(at, Vector2(box.size) * px), false, Color(1, 1, 1, 0.6))
	MoveHint.hand(self, r2.get_center() + Vector2(gone, 0), px, _t)


## 一件家具在場景裡實際畫出來的樣子：{tex, rect}；畫不出來回傳 {}
func picture(id: String) -> Dictionary:
	var px := _px_unit()
	var L := _layer(area, id, int(ceil(size.x / px)), int(ceil(size.y / px)))
	if L.is_empty():
		return {}
	var b: Rect2i = L["box"]
	return {"tex": L["tex"], "rect": Rect2(Vector2(b.position) * px + (_off(id) * size / px).round() * px, Vector2(b.size) * px)}


## 吊床、旗子是現場畫的，沒有現成的圖：從木架飛過去時照場景裡的樣子畫一張
func live_picture(id: String) -> Dictionary:
	if id == "rocking":  # 圖層裡只有影子，椅子是現場畫的：改用烤好的小圖
		return {}
	if not id in ["hammock", "flag"] or area != "tree":
		return picture(id)
	var px := _px_unit()
	var gw := int(ceil(size.x / px))
	var gh := int(ceil(size.y / px))
	var an: Dictionary = _paint_full(area, [id], gw, gh)[1]
	var img := Image.create(gw, gh, false, Image.FORMAT_RGBA8)
	var put := func(x: int, y: int, c: Color) -> void:
		if x >= 0 and y >= 0 and x < gw and y < gh:
			img.set_pixel(x, y, c)
	if id == "hammock" and an.has("ham_a"):
		_hammock_cells(an["ham_a"], an["ham_b"], gh, 0.0, put)
	elif id == "flag" and an.has("flag"):
		var L := _layer(area, id, gw, gh)
		if not L.is_empty():
			img.blit_rect((L["tex"] as ImageTexture).get_image(), Rect2i(Vector2i.ZERO, (L["box"] as Rect2i).size), (L["box"] as Rect2i).position)
		_flag_cells(an["flag"], 8, 5, true, put)
	var box := img.get_used_rect()
	if box.size.x < 1:
		return {}
	return {"tex": ImageTexture.create_from_image(img.get_region(box)), "rect": Rect2(Vector2(box.position) * px + (_off(id) * size / px).round() * px, Vector2(box.size) * px)}


## 示範用哪一件：離畫面中間最近、不會發光的（發光的小圖連光暈一起）
func _hint_item() -> String:
	var best := ""
	var near := 1e9
	for v: Variant in owned:
		var r := item_rect(String(v))
		if r.size.x <= 0.0 or String(v) in GLOWS or not can_move(String(v)):
			continue
		var d := r.get_center().distance_to(size * Vector2(0.5, 0.7))
		if d < near:
			near = d
			best = String(v)
	return best


## 這件家具能不能搬（像素模式、畫得出圖層）
func can_move(id: String) -> bool:
	if not PixelPerson.enabled or size.x < 4.0:
		return false
	var px := _px_unit()
	return not _layer(area, id, int(ceil(size.x / px)), int(ceil(size.y / px))).is_empty()


## 位移不能讓家具跑出畫面
func _clamp_off(id: String, o: Vector2) -> Vector2:
	var px := _px_unit()
	var gw := int(ceil(size.x / px))
	var gh := int(ceil(size.y / px))
	var L := _layer(area, id, gw, gh)
	if L.is_empty():
		return o
	var box: Rect2i = L["box"]
	return Vector2(clampf(o.x, -box.position.x / float(gw), (gw - box.end.x) / float(gw)),
		clampf(o.y, -box.position.y / float(gh), (gh - box.end.y) / float(gh)))


func _edit_input(event: InputEvent) -> void:
	var mb := event as InputEventMouseButton
	if mb and mb.button_index == MOUSE_BUTTON_LEFT:
		accept_event()
		if mb.pressed:
			# 按到哪件就搬哪件；按在選中的那件上或空地，還是搬選中的（小東西被手指遮住時方便）
			var hit := item_at(mb.position)
			_picked_now = hit != "" and hit != edit_item and not (edit_item in owned and item_rect(edit_item).grow(6.0).has_point(mb.position))
			if _picked_now:
				edit_item = hit
				_play_sfx("tap")
				queue_redraw()
			_dragged = false
			_drag_from = mb.position
			_drag_off = _off(edit_item)
		elif _drag_from.x >= 0.0:
			_drag_from = Vector2(-1, -1)
			layout_edited.emit()
			if _picked_now or _dragged:
				item_picked.emit(edit_item, _dragged)
		return
	var mm := event as InputEventMouseMotion
	if mm and _drag_from.x >= 0.0 and edit_item != "" and size.x > 0.0 and can_move(edit_item):
		accept_event()
		var o := _clamp_off(edit_item, _drag_off + (mm.position - _drag_from) / size)
		if o == Vector2.ZERO:
			layout.erase(edit_item)
		else:
			layout[edit_item] = [snappedf(o.x, 0.0001), snappedf(o.y, 0.0001)]
		_dragged = _dragged or mm.position.distance_to(_drag_from) > 8.0
		queue_redraw()


# ================= 像素風（--pixel，2026-11-24）：商店／背包的家具小圖 =================
## 在虛擬畫布上用對應的像素 painter 各畫一次「什麼都沒有」和「只有這件」，
## 比對不同的格子框出家具（再加上會動的部分的錨點），依卡片大小整數倍放大、裁切貼上。

const SOLO_W := 240
const SOLO_H := 135
static var _solo_cache := {}
static var _solo_frame := -1
static var _solo_painted := 0


const ICON_W := 166  # 小圖照遊戲裡營地的格子大小畫（跟房間的比例一樣）
const ICON_H := 90


func _solo_paint(ar: String, items: Array, mask: bool = false) -> Array:
	var img := Image.create(ICON_W if mask else SOLO_W, ICON_H if mask else SOLO_H, false, Image.FORMAT_RGBA8)
	var an: Dictionary
	match ar:
		"in":
			an = PixelIndoor.new().paint(img, {"theme": "", "owned": items, "night": false, "season": season, "weather": "", "no_fx": true, "mask": mask,
				"sky": [Color("#9fd3f0"), Color("#e6f6fb")], "frame_rows": frame_rows, "pic_colors": APictures.COLORS, "frame_style": frame_style,
				"curtain": Color("#e8735a"), "quilt": [Color("#6baed6"), Color("#8fc4e4"), Color("#f5c84c"), Color("#e89ab8")],
				"rug": [Color("#e8735a"), Color("#f5c84c"), Color("#4fa89b"), Color("#f5e6c8")], "cushion": Color("#e89ab8")})
		"out":
			an = PixelOutdoor.new().paint(img, {"pal": _pal(), "theme": "", "look": _look(), "snowy": _is_snowy(), "night": false,
				"weather": "", "season": season, "owned": items, "no_fx": true, "mask": mask})
		_:
			an = PixelAreas.new().paint_area(img, ar, {"pal": _pal(), "theme": "", "look": _look(), "snowy": _is_snowy(), "night": false,
				"weather": "", "season": season, "owned": items, "no_fx": true, "mask": mask})
	return [img, an]


## 這件家具的小圖資料（所有卡片共用快取）：empty、tex、box（家具所在的格子範圍）、anch
func _solo_data(ar: String) -> Dictionary:
	var key := "%s|%s|%s|%s|%d" % [solo, ar, season, frame_style, frame_rows.hash()]
	if solo_icon and _solo_cache.has("icon|" + key):
		return _solo_cache["icon|" + key]
	if _solo_cache.has(key):
		return _solo_cache[key]
	# 2026-11-25：一格畫面最多新畫一張小圖（一張 50～90ms），其他卡片下一格再畫，打開清單時不會一次卡一兩秒
	var f := Engine.get_process_frames()
	if f != _solo_frame:
		_solo_frame = f
		_solo_painted = 0
	if _solo_painted >= 1:
		return {}
	_solo_painted += 1
	if solo_icon:  # 去背小圖只要畫這件東西，不必連房間畫三次（2026-12-31，切到小木屋會頓）
		var only := _solo_icon(_solo_paint(ar, [solo], true)[0])
		if int(only.get("n", 0)) >= ICON_MIN:
			_solo_cache["icon|" + key] = {"empty": false, "icon": only}
			return _solo_cache["icon|" + key]
	# 「什麼都沒有」的那張每件家具都一樣，也快取起來（2026-11-25：原本每張卡片都重畫一次，開小木屋頁會卡）
	var bkey := "base|%s|%s|%s|%d" % [ar, season, frame_style, frame_rows.hash()]
	if not _solo_cache.has(bkey):
		_solo_cache[bkey] = _solo_paint(ar, [])
	var base: Array = _solo_cache[bkey]
	var with := _solo_paint(ar, [solo])
	var bi: Image = base[0]
	var wi: Image = with[0]
	var a := bi.get_data()
	var b := wi.get_data()
	var x0 := SOLO_W
	var y0 := SOLO_H
	var x1 := -1
	var y1 := -1
	var stride := SOLO_W * 4
	for y in SOLO_H:
		var r0 := y * stride
		if a.slice(r0, r0 + stride) == b.slice(r0, r0 + stride):
			continue
		for x in SOLO_W:
			var i := r0 + x * 4
			if a[i] != b[i] or a[i + 1] != b[i + 1] or a[i + 2] != b[i + 2] or a[i + 3] != b[i + 3]:
				x0 = mini(x0, x)
				x1 = maxi(x1, x)
				y0 = mini(y0, y)
				y1 = maxi(y1, y)
	var box := Rect2i()
	if x1 >= 0:
		box = Rect2i(x0, y0, x1 - x0 + 1, y1 - y0 + 1)
	var icon := _solo_icon(_solo_paint(ar, [solo], true)[0])
	# 會動的部分（搖椅、小鳥、旗子、吊床、划艇、火、鐘擺…）不在圖裡，用新多出來的錨點補
	var ba: Dictionary = base[1]
	var wa: Dictionary = with[1]
	for k: Variant in wa:
		if ba.has(k) or not wa[k] is Vector2i:
			continue
		var p: Vector2i = wa[k]
		var ab := Rect2i(p.x - 12, p.y - 14, 24, 22)
		box = ab if box.size == Vector2i.ZERO else box.merge(ab)
	if solo == "dog":  # 狗是每格另外畫的
		box = Rect2i(int(SOLO_W * 0.72) - 14, int(SOLO_H * 0.75) - 18, 28, 20)
	var d := {"empty": box.size == Vector2i.ZERO}
	if not bool(d["empty"]):
		d["box"] = box.grow(3).intersection(Rect2i(0, 0, SOLO_W, SOLO_H))
		d["tex"] = ImageTexture.create_from_image(wi)
		d["anch"] = wa
		if int(icon.get("n", 0)) >= ICON_MIN:
			d["icon"] = icon
	_solo_cache[key] = d
	return d


## 去背的家具小圖（2026-11-25 開發者：家具清單和物品圖鑑「很多家具都沒有」像素化）
## 2026-12-22：原本拿「有家具」和「空房間」比顏色，顏色跟牆、地板接近的地方就破洞，又多描一圈變成一團黑
## → 改成在透明底上只畫這件家具（畫法的 mask），輪廓本來就深的地方不再描第二圈
const ICON_MAX_PX := 4   # 家具小圖每個像素最多放大幾倍（統一粗細）
const ICON_MIN := 24      # 家具本身的格子太少（主要是會動的部分，例如吊床）就還是用房間裁切
const ICON_LINE := Color("#3a2414")


func _solo_icon(src: Image) -> Dictionary:
	var used := src.get_used_rect()
	if used.size == Vector2i.ZERO:
		return {}
	var tight := Image.create(used.size.x + 2, used.size.y + 2, false, Image.FORMAT_RGBA8)
	tight.blit_rect(src, used, Vector2i(1, 1))
	var out := tight.duplicate() as Image
	var n := 0
	for y in tight.get_height():
		for x in tight.get_width():
			if tight.get_pixel(x, y).a > 0.5:
				n += 1
				continue
			for dv: Vector2i in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				var q := Vector2i(x, y) + dv
				if q.x < 0 or q.y < 0 or q.x >= tight.get_width() or q.y >= tight.get_height():
					continue
				var c := tight.get_pixelv(q)
				if c.a > 0.5 and c.get_luminance() > 0.3:
					out.set_pixel(x, y, ICON_LINE)
					break
	if n < ICON_MIN:
		return {"n": n}
	out = out.get_region(out.get_used_rect())
	return {"n": n, "tex": ImageTexture.create_from_image(out), "size": out.get_size()}


## 卡片的放大倍率：家具塞得下的最大整數倍（2～6；圍籬、燈串這種很寬的只露中間一段），裁切範圍不能比畫布大
func _solo_scale(bs: Vector2i) -> int:
	var fit := floori(minf(size.x / float(maxi(1, bs.x)), size.y / float(maxi(1, bs.y))))
	var need := ceili(maxf(size.x / float(SOLO_W), size.y / float(SOLO_H)))
	return maxi(clampi(fit, 2, 6), need)


func _solo_crop(center: Vector2i, s: int, fy: float) -> Rect2i:
	var cw := mini(ceili(size.x / float(s)), SOLO_W)
	var ch := mini(ceili(size.y / float(s)), SOLO_H)
	var x := clampi(center.x - (cw >> 1), 0, SOLO_W - cw)
	var y := clampi(center.y - int(ch * fy), 0, SOLO_H - ch)
	return Rect2i(x, y, cw, ch)


## 回傳 false = 像素版畫不出來（改用原本的畫法）
func _draw_solo_pixel() -> bool:
	if size.x < 4.0 or size.y < 4.0:
		return true
	if solo.begins_with("pet_"):
		_draw_solo_pet_pixel()
		return true
	if solo_icon and season == "" and not SoloIcons.disabled:
		var bk: Dictionary = SoloIcons.baked(solo)
		if not bk.is_empty():
			var bsz: Vector2i = bk["size"]
			var bkk := clampi(floori(minf(size.x * 0.92 / bsz.x, size.y * 0.92 / bsz.y)), 1, ICON_MAX_PX)
			var bds := Vector2(bsz * bkk)
			draw_texture_rect_region(bk["tex"], Rect2(((size - bds) * 0.5).floor(), bds), bk["rect"])
			return true
	var ar := String(CabinItems.find(solo).get("area", "in"))
	var d := _solo_data(ar)
	if d.is_empty():
		queue_redraw()  # 這一格輪不到，下一格再畫
		return true
	if bool(d["empty"]):
		return false
	if solo_icon and d.has("icon"):
		var ic: Dictionary = d["icon"]
		var isz: Vector2i = ic["size"]
		# 2026-11-26：原本每件家具各自放到最大，小盆栽的像素格比扁扁的地毯粗好幾倍、看起來不像同一套美術
		# → 放大倍數最多 ICON_MAX_PX（大部分家具一樣粗），只有放不下的大家具才再縮小
		var k := clampi(floori(minf(size.x * 0.92 / isz.x, size.y * 0.92 / isz.y)), 1, ICON_MAX_PX)
		var dsz := Vector2(isz * k)
		draw_texture_rect(ic["tex"], Rect2(((size - dsz) * 0.5).floor(), dsz), false)
		return true
	var box: Rect2i = d["box"]
	var s := _solo_scale(box.size)
	var crop := _solo_crop(box.get_center(), s, 0.5)
	var tex: ImageTexture = d["tex"]
	draw_texture_rect_region(tex, Rect2(Vector2.ZERO, Vector2(crop.size * s)), Rect2(crop))
	draw_set_transform(Vector2(-crop.position * s))
	var an: Dictionary = d["anch"]
	match ar:
		"in":
			_pixel_in_dyn(an, s)
		"out":
			_pixel_out_dyn(an, s)
			if solo == "dog":
				PixelPets.draw(self, "dog", Vector2(SOLO_W * 0.72, SOLO_H * 0.75) * s, s, _t, 1.0, false)
		_:
			_pixel_area_dyn(ar, an, s, SOLO_W, SOLO_H)
	draw_set_transform(Vector2.ZERO)
	return true


## 寵物卡片：屋外右邊沒有小屋的那塊草地，寵物用像素版
func _draw_solo_pet_pixel() -> void:
	var key := "pet_bg|%s" % season
	if not _solo_cache.has(key):
		var p := _solo_paint("out", [])
		_solo_cache[key] = {"tex": ImageTexture.create_from_image(p[0])}
	var tex: ImageTexture = _solo_cache[key]["tex"]
	var w := size.x
	var h := size.y
	var s := maxi(clampi(roundi(h * 0.025), 2, 5), ceili(maxf(w / float(SOLO_W), h / float(SOLO_H))))
	var crop := _solo_crop(Vector2i(int(SOLO_W * 0.72), int(SOLO_H * 0.52)), s, 0.55)
	draw_texture_rect_region(tex, Rect2(Vector2.ZERO, Vector2(crop.size * s)), Rect2(crop))
	var Critters = load("res://scripts/ui/critters.gd")
	var kind: String = PET_KIND.get(solo, "fox")
	PixelPets.force_px = s
	PixelPets.crown = solo.begins_with("pet_boss_")
	if kind in EXTRA_KINDS:
		Critters.draw_extra(self, kind, Vector2(w * 0.5, h * 0.9), h * 0.3, _t, 1.0, not kind in GORILLA_KINDS)
	else:
		Critters.draw(self, kind, Vector2(w * 0.5 + sin(_t * 0.6) * w * 0.15, h * 0.9), h * 0.3, _t, 1.0 if cos(_t * 0.6) > 0 else -1.0, true)
	PixelPets.force_px = 0.0
	PixelPets.crown = false

## 水面的亮線：一段段白線慢慢往右漂、忽明忽暗
func _pixel_ripples(y0: int, y1: int, gw: int, n: int, speed: float, fp: float) -> void:
	for k in n:
		var x := int(fmod(k * 37.0 + _t * speed * (1.0 + (k % 3) * 0.3), float(gw + 6))) - 3
		var y := y0 + 2 + int(fmod(k * 13.0, float(maxi(1, y1 - y0 - 3))))
		var a := 0.3 + 0.3 * sin(_t * 2.0 + k)
		if a > 0.05:
			draw_rect(Rect2(x * fp, y * fp, (2 + k % 3) * fp, fp), Color(1, 1, 1, a))


## 吊床：兩端綁在樹上，中間垂下來輕輕晃，紅黃條紋
func _pixel_hammock(ha: Vector2i, hb: Vector2i, gh: int, fp: float) -> void:
	var sw := sin(_t * 1.4) * 1.5
	var hang := (_t - _land_t) / 1.2
	if _hung == "hammock" and hang < 1.0:  # 剛掛上去：晃幾下才停
		sw += sin(hang * TAU * 2.5) * 5.0 * (1.0 - hang)
	_hammock_cells(ha, hb, gh, sw, func(x: int, y: int, c: Color) -> void: draw_rect(Rect2(x * fp, y * fp, fp, fp), c))


static func _hammock_cells(ha: Vector2i, hb: Vector2i, gh: int, sw: float, put: Callable) -> void:
	var n := maxi(1, hb.x - ha.x)
	var sag := gh * 0.09
	for i in n + 1:
		var f := float(i) / float(n)
		var x := ha.x + i + roundi(sw * sin(f * PI))
		var y := roundi(lerpf(ha.y, hb.y, f) + sin(f * PI) * sag)
		var thick := 2 if (i > 2 and i < n - 2) else 1
		var c := Color("#f5c84c") if (i >> 2) % 2 == 1 else Color("#e8735a")
		put.call(x, y - 1, PX_INK)
		for k in thick:
			put.call(x, y + k, c)
		put.call(x, y + thick, PX_INK)


## 閣樓白天的天窗：兩朵雲慢慢飄過去，被窗框和中間的直條擋住
func _pixel_puffs(sk: Rect2i, fp: float) -> void:
	var bar := sk.position.x + (sk.size.x >> 1)
	for k in 2:
		var x0 := sk.position.x - 14 + int(fmod(_t * (0.7 + k * 0.25) + 12.0 + k * 24.0, float(sk.size.x + 16)))
		var y0 := sk.position.y + int(sk.size.y * (0.22 + k * 0.38))
		for row: Array in [[4, 5, 0], [2, 10, 1], [0, 13, 2], [1, 12, 3]]:
			for i in int(row[1]):
				var x: int = x0 + int(row[0]) + i
				if x >= sk.position.x and x < sk.end.x and x != bar:
					draw_rect(Rect2(x * fp, (y0 + int(row[2])) * fp, fp, fp), Color("#d3e6f2") if row[2] == 3 else Color("#ffffff"))


## 旗子：桿子右邊一面紅旗，越往外飄得越大
func _pixel_flag(top: Vector2i, fp: float, fw: int, fh: int, dot: bool) -> void:
	_flag_cells(top, fw, fh, dot, func(x: int, y: int, c: Color) -> void: draw_rect(Rect2(x * fp, y * fp, fp, fp), c))


func _flag_cells(top: Vector2i, fw: int, fh: int, dot: bool, put: Callable) -> void:
	for c in fw:
		var dy := roundi(sin(_t * 5.0 - c * 0.7) * (c / float(fw)) * 1.5)
		for r in fh:
			var col := Color("#e5484d") if r > 0 else Color("#f07a7e")
			if c == fw - 1 or r == fh - 1:
				col = Color("#b8363b")
			var plus := (absi(c - (fw >> 1)) <= 1 and r == (fh >> 1)) or (c == (fw >> 1) and absi(r - (fh >> 1)) <= 1)
			if dot and plus:
				col = Color("#fffaf0")
			put.call(top.x + c, top.y + r + dy, col)


## 燈塔的光：左右掃過去的網點光束
func _pixel_beam(bm: Vector2i, gw: int, fp: float) -> void:
	var s := sin(_t * 1.5)
	var ln := int(absf(s) * gw * 0.3)
	var dir := 1 if s >= 0.0 else -1
	for i in range(2, ln):
		var half := int(i * 0.2)
		for j in range(-half, half + 1):
			if (i + j) % 2 == 0:
				draw_rect(Rect2((bm.x + dir * i) * fp, (bm.y + j) * fp, fp, fp), Color(1, 0.95, 0.6, 0.4 * (1.0 - float(i) / float(ln))))
	if sin(_t * 6.0) > -0.5:
		draw_rect(Rect2((bm.x - 1) * fp, bm.y * fp, 3 * fp, fp), Color("#fffbe0"))


## 屋外配色：依主題換天空、山丘、草地顏色
func _pal() -> Dictionary:
	var d := _pal_base()
	if _weather() == "rain":
		d["top"] = Color("#8d9aab")
		d["bottom"] = Color("#c9d3dc")
	elif _weather() == "snow":
		d["top"] = Color("#a9b8c8")
		d["bottom"] = Color("#e6edf4")
	return d


func _pal_base() -> Dictionary:
	match _look():
		"desert":
			return {"top": Color("#f2a65a"), "bottom": Color("#fde7b0"), "hill1": Color("#e8c07a"), "hill2": Color("#dcb06a"), "pine": Color("#c9954a"), "grass": Color("#ecd08e"), "grass2": Color("#e2c480"), "tuft": Color("#c9a060")}
		"winter_s":
			return {"top": Color("#9fc0e0"), "bottom": Color("#eef4fa"), "hill1": Color("#dfe8f0"), "hill2": Color("#eef3f8"), "pine": Color("#5f8a6a"), "grass": Color("#f2f6fa"), "grass2": Color("#e6edf4"), "tuft": Color("#c9d6e4")}
		"autumn_s":
			return {"top": Color("#8fbfe0"), "bottom": Color("#fbe0b0"), "hill1": Color("#d9a35a"), "hill2": Color("#c98a45"), "pine": Color("#a3683a"), "grass": Color("#b8b45a"), "grass2": Color("#aaa650"), "tuft": Color("#8c8a3c")}
		"halloween":
			return {"top": Color("#2e2350"), "bottom": Color("#e8824a"), "hill1": Color("#4a3a63"), "hill2": Color("#3b2f52"), "pine": Color("#2a2140"), "grass": Color("#5f7a4a"), "grass2": Color("#56703f"), "tuft": Color("#3f5a32")}
		"summer":
			return {"top": Color("#14254d"), "bottom": Color("#3d5a8a"), "hill1": Color("#2c4a5a"), "hill2": Color("#264252"), "pine": Color("#1c3340"), "grass": Color("#3f7a54"), "grass2": Color("#386f4b"), "tuft": Color("#2c5a3c")}
		"sweets":
			return {"top": Color("#f7c6d9"), "bottom": Color("#fff0e0"), "hill1": Color("#bfe6d4"), "hill2": Color("#a8dcc4"), "pine": Color("#f2a7c3"), "grass": Color("#a8dcb0"), "grass2": Color("#9cd2a4"), "tuft": Color("#7fbf8a")}
		"picnic":
			return {"top": Color("#79b8ea"), "bottom": Color("#e6f4ff"), "hill1": Color("#9fd07a"), "hill2": Color("#86c266"), "pine": Color("#5f9e48"), "grass": Color("#95d46e"), "grass2": Color("#8acb63"), "tuft": Color("#62a348")}
		"farm":
			return {"top": Color("#8cc4ec"), "bottom": Color("#fff2cf"), "hill1": Color("#b9d68a"), "hill2": Color("#a3c975"), "pine": Color("#7aa55a"), "grass": Color("#a8d47a"), "grass2": Color("#9dca70"), "tuft": Color("#76a852")}
		"rainy":
			return {"top": Color("#8d9aab"), "bottom": Color("#c9d3dc"), "hill1": Color("#8fae8a"), "hill2": Color("#7f9f7b"), "pine": Color("#5f7f62"), "grass": Color("#7fae6a"), "grass2": Color("#75a361"), "tuft": Color("#557f48")}
		"balloon":
			return {"top": Color("#f7b38a"), "bottom": Color("#fde9c4"), "hill1": Color("#b6c98a"), "hill2": Color("#9fbc78"), "pine": Color("#6f9e62"), "grass": Color("#9cc872"), "grass2": Color("#92bf68"), "tuft": Color("#6c9a4c")}
		"mushroom":
			return {"top": Color("#1f3d4a"), "bottom": Color("#4f8a7a"), "hill1": Color("#2f5a4c"), "hill2": Color("#264d40"), "pine": Color("#1a3a30"), "grass": Color("#3f7a5a"), "grass2": Color("#387052"), "tuft": Color("#2a5a40")}
		"beach":
			return {"top": Color("#6ec3ee"), "bottom": Color("#d8f2fb"), "hill1": Color("#4fa8d8"), "hill2": Color("#3f96c8"), "pine": Color("#3f96c8"), "grass": Color("#f2dca8"), "grass2": Color("#ead09a"), "tuft": Color("#e0c48a")}
		"autumn":
			return {"top": Color("#8fbfe0"), "bottom": Color("#fbe0b0"), "hill1": Color("#d9a35a"), "hill2": Color("#c98a45"), "pine": Color("#a3683a"), "grass": Color("#b8b45a"), "grass2": Color("#aaa650"), "tuft": Color("#8c8a3c")}
	return {"top": Color("#7fb5e0"), "bottom": Color("#fde4b8"), "hill1": Color("#a8c98a"), "hill2": Color("#8dbb72"), "pine": Color("#6f9e62"), "grass": Color("#8cc46a"), "grass2": Color("#82ba60"), "tuft": Color("#5f9e48")}


func _sky(r: Rect2, evening: bool) -> void:
	var pal := _pal()
	var top: Color = pal["top"]
	var bottom: Color = pal["bottom"]
	if evening and cabin_theme == "":
		top = Color("#6b6fb3")
		bottom = Color("#f6b48a")
	var n := 10
	for k in n:
		draw_rect(Rect2(r.position.x, r.position.y + k * r.size.y / n, r.size.x, r.size.y / n + 1), top.lerp(bottom, float(k) / (n - 1)))
	if cabin_theme == "halloween":
		_halloween_sky(r)
		return
	if cabin_theme == "summer":
		_summer_sky(r)
		return
	if cabin_theme == "rainy":
		# 灰色雨雲
		for k in 5:
			var p := Vector2(fmod(k * 157.0 + _t * 4.0, r.size.x + 80.0) - 40.0, r.size.y * (0.12 + 0.08 * (k % 2)))
			for j in 3:
				draw_circle(p + Vector2(j * 18, (j % 2) * 5), 16 - (j % 2) * 3, Color("#aab4c0"), true, -1.0, false)
		return
	if evening and cabin_theme == "":
		# 傍晚：星星閃爍＋彎月（主題有自己的天空時不畫）
		for k in 14:
			var p := Vector2(fmod(k * 97.0, r.size.x), fmod(k * 41.0, r.size.y * 0.5))
			draw_circle(p, 1.5 + 0.8 * sin(_t * 2.0 + k), Color(1, 1, 0.9, 0.8), true, -1.0, false)
		var mc := Vector2(r.size.x * 0.62, r.size.y * 0.25)
		draw_circle(mc, 16, Color("#fff4d0"), true, -1.0, false)
		draw_circle(mc + Vector2(6, -4), 14, top.lerp(bottom, 0.25), true, -1.0, false)
	elif _weather() in ["rain", "snow"]:
		for k in 5:
			var p := Vector2(fmod(k * 157.0 + _t * 4.0, r.size.x + 80.0) - 40.0, r.size.y * (0.12 + 0.08 * (k % 2)))
			for j in 3:
				draw_circle(p + Vector2(j * 18, (j % 2) * 5), 16 - (j % 2) * 3, Color("#aab4c0"), true, -1.0, false)
	else:
		draw_circle(Vector2(r.size.x * 0.62, r.size.y * 0.28), 22, Color("#fff1a8"), true, -1.0, false)
		for cx in [0.42, 0.75]:
			var p := Vector2(r.size.x * cx, r.size.y * (0.2 if cx < 0.6 else 0.12))
			draw_circle(p, 12, Color.WHITE, true, -1.0, false)
			draw_circle(p + Vector2(14, 3), 15, Color.WHITE, true, -1.0, false)
			draw_circle(p + Vector2(30, 5), 10, Color.WHITE, true, -1.0, false)


func _hills(w: float, gy: float) -> void:
	var p1 := PackedVector2Array([Vector2(0, gy)])
	var p2 := PackedVector2Array([Vector2(0, gy)])
	for k in 21:
		var x := k * w / 20.0
		p1.append(Vector2(x, gy - 40 - 26 * sin(k * 0.55 + 0.6)))
		p2.append(Vector2(x, gy - 14 - 12 * sin(k * 0.8 + 2.0)))
	p1.append(Vector2(w, gy))
	p2.append(Vector2(w, gy))
	var pal := _pal()
	AADraw.poly(self,p1, pal["hill1"])
	for k in 9:
		var x := 30.0 + k * w / 9.0 + fmod(k * 37.0, 30.0)
		var hh := 30.0 + fmod(k * 13.0, 18.0)
		var y := gy - 10 - 12 * sin(k * 0.8 + 2.0)
		var pc: Color = pal["pine"]
		if _look() in ["autumn", "autumn_s"]:
			pc = [Color("#c9622f"), Color("#e0953a"), Color("#a3683a")][k % 3]
		AADraw.poly(self,PackedVector2Array([Vector2(x - hh * 0.35, y), Vector2(x, y - hh), Vector2(x + hh * 0.35, y)]), pc)
	AADraw.poly(self,p2, pal["hill2"])
	_spring_blossoms(w, gy)
	if cabin_theme == "beach":
		# 海面＋浪花＋帆船
		draw_rect(Rect2(0, gy - 50, w, 54), Color("#4fa8d8"))
		for k in 12:
			var x := fmod(k * 83.0 + _t * 14.0, w)
			draw_arc(Vector2(x, gy - 30 + (k % 3) * 12), 8, PI, TAU, 6, Color(1, 1, 1, 0.7), 2, false)
		var sx := fmod(_t * 8.0, w + 80.0) - 40.0
		_poly(PackedVector2Array([Vector2(sx - 14, gy - 40), Vector2(sx + 14, gy - 40), Vector2(sx + 10, gy - 34), Vector2(sx - 10, gy - 34)]), Color("#8b5a3c"), 1)
		_poly(PackedVector2Array([Vector2(sx, gy - 40), Vector2(sx, gy - 66), Vector2(sx + 14, gy - 42)]), Color("#fffaf0"), 1)


func _grass(r: Rect2) -> void:
	var pal := _pal()
	draw_rect(r, pal["grass"])
	for k in 4:
		draw_rect(Rect2(r.position.x, r.position.y + k * r.size.y / 4.0, r.size.x, 3), pal["grass2"])
	for k in 40:
		var p := r.position + Vector2(fmod(k * 73.0, r.size.x), 10 + fmod(k * 29.0, maxf(1.0, r.size.y - 14)))
		draw_line(p, p + Vector2(-3, -7), pal["tuft"], 2, false)
		draw_line(p, p + Vector2(3, -8), pal["tuft"], 2, false)


func _cabin_ext(r: Rect2) -> void:
	_shadow(Vector2(r.get_center().x + 10, r.end.y), r.size.x * 0.6, 10)
	var wall := Rect2(r.position.x, r.position.y + r.size.y * 0.35, r.size.x, r.size.y * 0.65)
	var logs := 6
	var lh := wall.size.y / logs
	for k in logs:
		var y := wall.position.y + k * lh
		draw_rect(Rect2(wall.position.x, y, wall.size.x, lh), WOOD if k % 2 == 0 else Color("#a6703f"))
		draw_line(Vector2(wall.position.x, y), Vector2(wall.end.x, y), WOOD_D, 2, false)
		draw_circle(Vector2(wall.position.x + 4, y + lh * 0.5), lh * 0.42, WOOD_L, true, -1.0, false)
		draw_circle(Vector2(wall.end.x - 4, y + lh * 0.5), lh * 0.42, WOOD_L, true, -1.0, false)
	draw_rect(wall, INK, false, 3)
	# 煙囪＋飄的煙
	var ch := Rect2(r.position.x + r.size.x * 0.68, r.position.y + r.size.y * 0.05, r.size.x * 0.12, r.size.y * 0.25)
	_box(ch, Color("#9aa2ac"), 2.5)
	for k in 3:
		var ph := fmod(_t * 0.5 + k / 3.0, 1.0)
		draw_circle(Vector2(ch.get_center().x + sin(_t + k) * 5 + ph * 12, ch.position.y - 8 - ph * 50), 5 + ph * 7, Color(1, 1, 1, 0.5 * (1.0 - ph)), true, -1.0, false)
	# 屋頂
	var l := Vector2(r.position.x - 14, wall.position.y + 4)
	var apex := Vector2(r.get_center().x, r.position.y + r.size.y * 0.02)
	var rr := Vector2(r.end.x + 14, wall.position.y + 4)
	_poly(PackedVector2Array([l, apex, rr]), Color("#c0563f"), 3)
	for k in 3:
		var f := 0.3 + k * 0.22
		draw_line(l.lerp(apex, f), rr.lerp(apex, f), Color("#a8473a"), 2, false)
	# 門＋亮燈的窗
	var door := Rect2(r.position.x + r.size.x * 0.5, wall.position.y + wall.size.y * 0.35, r.size.x * 0.2, wall.size.y * 0.65)
	_box(door, Color("#6e4529"))
	draw_circle(door.position + Vector2(door.size.x * 0.8, door.size.y * 0.55), 3, Color("#f5c84c"), true, -1.0, false)
	var win := Rect2(r.position.x + r.size.x * 0.12, wall.position.y + wall.size.y * 0.25, r.size.x * 0.24, wall.size.y * 0.32)
	_box(win.grow(4), WOOD_D, 2)
	draw_rect(win, Color("#ffe08a"))
	draw_line(win.position + Vector2(win.size.x * 0.5, 0), win.position + Vector2(win.size.x * 0.5, win.size.y), WOOD_D, 3, false)
	draw_line(win.position + Vector2(0, win.size.y * 0.5), win.position + Vector2(win.size.x, win.size.y * 0.5), WOOD_D, 3, false)


func _fence(x0: float, x1: float, y: float, hh: float) -> void:
	_box(Rect2(x0, y - hh * 0.75, x1 - x0, 7), WOOD_L, 2)
	_box(Rect2(x0, y - hh * 0.35, x1 - x0, 7), WOOD_L, 2)
	var x := x0
	while x < x1 - 10:
		_poly(PackedVector2Array([Vector2(x, y), Vector2(x, y - hh), Vector2(x + 7, y - hh - 8), Vector2(x + 14, y - hh), Vector2(x + 14, y)]), Color("#e8cfa0"), 2)
		x += 34.0


func _tree(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.35, hh * 0.06)
	_poly(PackedVector2Array([base + Vector2(-hh * 0.07, 0), base + Vector2(-hh * 0.05, -hh * 0.55), base + Vector2(hh * 0.05, -hh * 0.55), base + Vector2(hh * 0.08, 0)]), WOOD_D, 2.5)
	var c := base + Vector2(0, -hh * 0.7)
	var blobs := [Vector2(-0.18, 0.05), Vector2(0.18, 0.05), Vector2(0, -0.12), Vector2(-0.1, 0.14), Vector2(0.1, 0.14)]
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.19, INK, true, -1.0, false)
	var leaf := {"autumn": Color("#e0863a"), "halloween": Color("#4f6e48"), "summer": Color("#3f8a52")}.get(cabin_theme, Color("#5baa5a")) as Color
	var leaf_l := {"autumn": Color("#f2b45a"), "halloween": Color("#66855a"), "summer": Color("#56a06a")}.get(cabin_theme, Color("#7fc46e")) as Color
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.175, leaf, true, -1.0, false)
	if cabin_theme == "autumn":
		for b in [Vector2(0.18, 0.05), Vector2(-0.1, 0.14)]:
			draw_circle(c + b * hh, hh * 0.12, Color("#c9522f"), true, -1.0, false)
	for b in [Vector2(-0.12, -0.05), Vector2(0.05, -0.14)]:
		draw_circle(c + b * hh, hh * 0.08, leaf_l, true, -1.0, false)
	for b in [Vector2(-0.2, 0.1), Vector2(0.15, 0.0), Vector2(0.02, 0.18)]:
		draw_circle(c + b * hh, maxf(3.0, hh * 0.025), Color("#e8735a"), true, -1.0, false)


func _lanterns(a: Vector2, b: Vector2) -> void:
	var sag := 26.0
	var pts := PackedVector2Array()
	var n := 24
	for k in n + 1:
		var f := float(k) / n
		pts.append(a.lerp(b, f) + Vector2(0, sin(f * PI) * sag))
	draw_polyline(pts, INK, 2, false)
	var cols := [Color("#f5c84c"), Color("#e8735a"), Color("#6baed6"), Color("#8dbf5a"), Color("#e89ab8")]
	if cabin_theme == "halloween":
		cols = [Color("#f2994a"), Color("#9b7fd4"), Color("#8dd45a")]
	for k in 9:
		var f := (k + 0.5) / 9.0
		var p := a.lerp(b, f) + Vector2(0, sin(f * PI) * sag + 8)
		var col: Color = cols[k % cols.size()]
		var tw := 0.75 + 0.25 * sin(_t * 3.0 + k * 1.7)
		draw_circle(p, 13, Color(col.r, col.g, col.b, 0.2 * tw), true, -1.0, false)
		_ellipse(p, Vector2(5, 7), col.lightened(0.2 * tw), 1.5)


func _tent(base: Vector2, hw: float, hh: float) -> void:
	_shadow(base + Vector2(0, 2), hw * 1.2, 10)
	var apex := base + Vector2(0, -hh)
	draw_line(apex, base + Vector2(-hw * 1.35, 0), INK, 1.5, false)
	draw_line(apex, base + Vector2(hw * 1.35, 0), INK, 1.5, false)
	_poly(PackedVector2Array([base + Vector2(-hw, 0), apex, base + Vector2(hw, 0)]), Color("#e8a23a"), 3)
	AADraw.poly(self,PackedVector2Array([base + Vector2(-hw + 3, -2), apex + Vector2(0, 5), base + Vector2(-hw * 0.55, -2)]), Color("#d48a2a"))
	# 門簾（一邊捲起來）
	_poly(PackedVector2Array([base + Vector2(-hw * 0.35, 0), apex + Vector2(0, hh * 0.3), base + Vector2(hw * 0.35, 0)]), Color("#5e3a22"), 2)
	_poly(PackedVector2Array([base + Vector2(hw * 0.05, 0), apex + Vector2(0, hh * 0.3), base + Vector2(hw * 0.4, 0)]), Color("#f2c46a"), 2)
	# 三角旗
	draw_line(apex, apex + Vector2(0, -18), INK, 2, false)
	_poly(PackedVector2Array([apex + Vector2(0, -18), apex + Vector2(16, -13 + sin(_t * 4.0) * 2), apex + Vector2(0, -8)]), Color("#e8735a"), 1.5)


func _flowers(r: Rect2) -> void:
	var cols := [Color("#e8735a"), Color("#f5c84c"), Color("#e89ab8"), Color("#8e7cc3"), Color("#fffaf0")]
	for k in 7:
		var x := r.position.x + 8 + k * (r.size.x - 16) / 6.0
		var y := r.end.y - 16 - (k % 2) * 10
		draw_line(Vector2(x, r.end.y - 10), Vector2(x, y), Color("#3f8f48"), 2.5, false)
		_ellipse(Vector2(x + 4, y + 8), Vector2(4, 2), Color("#5baa5a"))
		var col: Color = cols[k % cols.size()]
		for p in 5:
			var a := p * TAU / 5
			draw_circle(Vector2(x, y) + Vector2(cos(a), sin(a)) * 5, 4, col, true, -1.0, false)
		draw_circle(Vector2(x, y), 3, Color("#f5a623"), true, -1.0, false)
	_box(Rect2(r.position.x, r.end.y - 12, r.size.x, 12), WOOD_D, 2)


func _mailbox(base: Vector2, hh: float) -> void:
	_shadow(base, 14, 4)
	_box(Rect2(base.x - 4, base.y - hh * 0.6, 8, hh * 0.6), WOOD_D, 2)
	var bx := Rect2(base.x - hh * 0.28, base.y - hh, hh * 0.56, hh * 0.4)
	draw_circle(Vector2(bx.get_center().x, bx.position.y), bx.size.x * 0.5 + 1.5, INK, true, -1.0, false)
	draw_circle(Vector2(bx.get_center().x, bx.position.y), bx.size.x * 0.5 - 1.5, Color("#d9534f"), true, -1.0, false)
	_box(bx, Color("#d9534f"))
	# 信從縫裡露出來
	draw_rect(Rect2(bx.position.x + 3, bx.position.y + 3, bx.size.x * 0.5, 4), Color("#fffaf0"))
	# 小旗子
	draw_line(Vector2(bx.end.x, bx.position.y + 6), Vector2(bx.end.x + 4, bx.position.y - 14), INK, 2, false)
	draw_rect(Rect2(bx.end.x + 2, bx.position.y - 16, 10, 7), Color("#f5c84c"))


func _pond(c: Vector2, rad: Vector2) -> void:
	_ellipse(c, rad + Vector2(6, 4), Color("#b8a88a"), 2)
	for k in 7:
		var a := k * TAU / 7
		_ellipse(c + Vector2(cos(a) * (rad.x + 3), sin(a) * (rad.y + 2)), Vector2(7, 5), Color("#a6adb6"), 1.5)
	_ellipse(c, rad, Color("#6baed6"))
	_ellipse(c + Vector2(-rad.x * 0.2, -rad.y * 0.2), rad * 0.55, Color("#8fc4e4"))
	var rp := fmod(_t * 0.6, 1.0)
	draw_arc(c + Vector2(rad.x * 0.3, 0), rad.y * (0.2 + rp * 0.5), 0, TAU, 20, Color(1, 1, 1, 0.6 * (1.0 - rp)), 1.5, false)
	# 荷葉＋小花
	_ellipse(c + Vector2(-rad.x * 0.45, rad.y * 0.2), Vector2(10, 6), Color("#5baa5a"), 1.5)
	draw_circle(c + Vector2(-rad.x * 0.4, rad.y * 0.12), 3, Color("#e89ab8"), true, -1.0, false)


func _dog(c: Vector2, s: float) -> void:
	# 坐著的柴犬：捲尾巴搖來搖去
	_shadow(c + Vector2(0, s * 1.0), s * 1.3, s * 0.25)
	var col := Color("#e0a050")
	var cream := Color("#fbecd0")
	var wag := sin(_t * 8.0) * 0.25
	var tc := c + Vector2(-s * 0.9, -s * 0.1)
	draw_arc(tc, s * 0.35, PI * 0.5 + wag, PI * 2.0 + wag, 10, INK, s * 0.3, false)
	draw_arc(tc, s * 0.35, PI * 0.5 + wag, PI * 2.0 + wag, 10, col, s * 0.2, false)
	_ellipse(c, Vector2(s * 0.95, s * 1.0), col, 2.5)
	_ellipse(c + Vector2(s * 0.25, s * 0.25), Vector2(s * 0.45, s * 0.6), cream)
	var hd := c + Vector2(s * 0.35, -s * 1.15)
	_poly(PackedVector2Array([hd + Vector2(-s * 0.6, -s * 0.2), hd + Vector2(-s * 0.45, -s * 0.95), hd + Vector2(-s * 0.1, -s * 0.5)]), col, 2)
	_poly(PackedVector2Array([hd + Vector2(s * 0.15, -s * 0.5), hd + Vector2(s * 0.5, -s * 0.95), hd + Vector2(s * 0.62, -s * 0.15)]), col, 2)
	_ellipse(hd, Vector2(s * 0.7, s * 0.6), col, 2.5)
	_ellipse(hd + Vector2(0, s * 0.22), Vector2(s * 0.45, s * 0.3), cream)
	draw_circle(hd + Vector2(-s * 0.25, -s * 0.08), maxf(2.0, s * 0.09), INK, true, -1.0, false)
	draw_circle(hd + Vector2(s * 0.25, -s * 0.08), maxf(2.0, s * 0.09), INK, true, -1.0, false)
	draw_circle(hd + Vector2(0, s * 0.1), maxf(2.4, s * 0.1), INK, true, -1.0, false)
	draw_circle(hd + Vector2(-s * 0.42, s * 0.12), maxf(2.0, s * 0.09), Color(0.95, 0.5, 0.5, 0.5), true, -1.0, false)
	draw_circle(hd + Vector2(s * 0.42, s * 0.12), maxf(2.0, s * 0.09), Color(0.95, 0.5, 0.5, 0.5), true, -1.0, false)
	draw_line(hd + Vector2(-s * 0.4, s * 0.55), hd + Vector2(s * 0.4, s * 0.55), Color("#d9534f"), maxf(3.0, s * 0.14), false)


func _logs(c: Vector2, hw: float) -> void:
	_shadow(c + Vector2(0, 10), hw * 1.1, 6)
	for dx in [-hw * 0.65, hw * 0.65]:
		_box(Rect2(c.x + dx - 7, c.y, 14, 12), WOOD_D, 2)
	_box(Rect2(c.x - hw, c.y - 16, hw * 2, 16), WOOD)
	_ellipse(Vector2(c.x - hw, c.y - 8), Vector2(6, 8), WOOD_L, 2)
	_ellipse(Vector2(c.x + hw, c.y - 8), Vector2(6, 8), WOOD_L, 2)
	draw_line(Vector2(c.x - hw * 0.6, c.y - 9), Vector2(c.x + hw * 0.4, c.y - 9), WOOD_D, 1.5, false)


func _campfire(c: Vector2, s: float) -> void:
	_glow(c + Vector2(0, -s * 0.8), s * 3.2, Color("#ffb347"))
	for k in 7:
		var a := PI + k * PI / 6
		_ellipse(c + Vector2(cos(a) * s * 1.2, sin(a) * s * 0.35 + s * 0.15), Vector2(s * 0.28, s * 0.2), Color("#a6adb6"), 1.5)
	for pair in [[Vector2(-0.9, 0.1), Vector2(0.8, -0.2), WOOD_D], [Vector2(-0.8, -0.2), Vector2(0.9, 0.1), Color("#6e4529")]]:
		draw_line(c + pair[0] * s, c + pair[1] * s, INK, s * 0.36, false)
		draw_line(c + pair[0] * s, c + pair[1] * s, pair[2], s * 0.26, false)
	_flame(c + Vector2(0, -s * 0.15), s * 0.6, s * 1.6)
	# 火星
	for k in 4:
		var ph := fmod(_t * 0.8 + k * 0.25, 1.0)
		draw_circle(c + Vector2(sin(k * 2.1 + _t) * s * 0.5, -s * 1.2 - ph * s * 2.0), 2.0 * (1.0 - ph) + 0.5, Color("#ffd27a"), true, -1.0, false)
	# 烤棉花糖的樹枝
	draw_line(c + Vector2(s * 2.2, s * 0.6), c + Vector2(s * 0.5, -s * 1.0), Color("#6e4529"), 3, false)
	_ellipse(c + Vector2(s * 0.45, -s * 1.05), Vector2(5, 4), Color("#fffaf0"), 1.5)


# ================= 主題 =================

func _theme_wall(r: Rect2) -> void:
	var inner := Rect2(r.position, Vector2(r.size.x, r.size.y - 12))
	var pw := r.size.x / 9
	match cabin_theme:
		"desert":
			# 砂岩磚牆＋上緣一條幾何紋飾帶（原創紋樣）
			draw_rect(inner, Color("#e8c890"))
			var bh := inner.size.y / 7.0
			for row in 7:
				var off := 0.0 if row % 2 == 0 else pw * 0.5
				draw_line(Vector2(0, row * bh), Vector2(r.size.x, row * bh), Color("#d4ad6e"), 2, false)
				var x := -off
				while x < r.size.x:
					draw_line(Vector2(x, row * bh), Vector2(x, row * bh + bh), Color("#d4ad6e"), 2, false)
					x += pw
			draw_rect(Rect2(0, 8, r.size.x, 22), Color("#3f7fb8"))
			for k in 18:
				var x := k * r.size.x / 18.0
				AADraw.poly(self,PackedVector2Array([Vector2(x, 30), Vector2(x + r.size.x / 36.0, 12), Vector2(x + r.size.x / 18.0, 30)]), Color("#e8b84a"))
		"sakura":
			# 粉色壁紙＋小花點點
			draw_rect(inner, Color("#f6d5d5"))
			for k in 60:
				var p := r.position + Vector2(fmod(k * 53.0, r.size.x), 14 + fmod(k * 37.0, r.size.y - 40))
				for q in 5:
					var a := q * TAU / 5
					draw_circle(p + Vector2(cos(a), sin(a)) * 3.5, 2.6, Color("#fbe9ea"), true, -1.0, false)
				draw_circle(p, 1.8, Color("#f0a7b5"), true, -1.0, false)
		"halloween":
			# 深紫條紋壁紙（上暗下亮）＋小星星與月亮圖案
			var bands := 6
			for k in bands:
				draw_rect(Rect2(0, k * inner.size.y / bands, r.size.x, inner.size.y / bands + 1), Color("#3d2f5a").lerp(Color("#5e4a82"), float(k) / (bands - 1)))
			for k in 9:
				draw_rect(Rect2(r.position.x + k * pw + pw * 0.45, 0, pw * 0.1, inner.size.y), Color(1, 1, 1, 0.05))
			for k in 18:
				var p := Vector2(fmod(k * 113.0, r.size.x), 40 + fmod(k * 61.0, inner.size.y - 60))
				if k % 3 == 0:
					draw_circle(p, 5, Color("#f5d98a"), true, -1.0, false)
					draw_circle(p + Vector2(2.5, -1.5), 4.4, Color("#4a3a6c"), true, -1.0, false)
				else:
					draw_circle(p, 1.8, Color(1, 0.9, 0.6, 0.5), true, -1.0, false)
			# 左上角蜘蛛網＋垂下來的小蜘蛛
			for k in 4:
				draw_arc(Vector2.ZERO, 22.0 + k * 18.0, 0, PI * 0.5, 8, Color(1, 1, 1, 0.5), 1.5, false)
			for a in [0.15, 0.55, 1.0, 1.4]:
				draw_line(Vector2.ZERO, Vector2(cos(a), sin(a)) * 84.0, Color(1, 1, 1, 0.5), 1.5, false)
			var sy := 70.0 + sin(_t * 1.3) * 14.0
			draw_line(Vector2(48, 30), Vector2(48, sy), Color(1, 1, 1, 0.6), 1, false)
			draw_circle(Vector2(48, sy + 5), 6, Color("#2a2038"), true, -1.0, false)
			for side in [-1.0, 1.0]:
				for j in 3:
					draw_line(Vector2(48, sy + 3 + j * 2.5), Vector2(48 + side * 10, sy - 1 + j * 5), Color("#2a2038"), 1.5, false)
			draw_circle(Vector2(46, sy + 4), 1.4, Color.WHITE, true, -1.0, false)
			draw_circle(Vector2(50, sy + 4), 1.4, Color.WHITE, true, -1.0, false)
		"autumn":
			# 暖橘壁紙＋小楓葉圖案
			draw_rect(inner, Color("#f0d2a2"))
			for k in 9:
				draw_rect(Rect2(r.position.x + k * pw, 0, pw * 0.5, inner.size.y), Color(0.85, 0.5, 0.25, 0.08))
			for k in 22:
				var p := Vector2(fmod(k * 89.0, r.size.x), 30 + fmod(k * 53.0, inner.size.y - 50))
				_maple(p, 5.0, Color(0.85, 0.45, 0.2, 0.35), _t * 0.0 + k)
		"sweets":
			# 粉紅薄荷條紋＋點點
			for k in 18:
				draw_rect(Rect2(r.position.x + k * pw * 0.5, 0, pw * 0.5, inner.size.y), Color("#fbd9e5") if k % 2 == 0 else Color("#fdeef3"))
			for k in 30:
				draw_circle(Vector2(fmod(k * 71.0, r.size.x), 30 + fmod(k * 43.0, inner.size.y - 50)), 3, [Color("#bfe6d4"), Color("#fff1a8"), Color("#c9b8f0")][k % 3], true, -1.0, false)
		"summer":
			# 清涼的淺藍綠壁紙＋直條紋
			draw_rect(inner, Color("#d6ece6"))
			for k in 18:
				draw_rect(Rect2(r.position.x + k * pw * 0.5, 0, pw * 0.12, inner.size.y), Color(0.3, 0.6, 0.6, 0.12))
		"picnic":
			# 奶油色牆＋紅白格紋腰帶
			draw_rect(inner, Color("#fbf1dc"))
			var cs := 14.0
			for y in 4:
				for x in int(r.size.x / cs) + 1:
					if (x + y) % 2 == 0:
						draw_rect(Rect2(x * cs, inner.end.y - (y + 1) * cs, cs, cs), Color(0.85, 0.3, 0.28, 0.35))
		"farm":
			# 下半紅色穀倉木板、上半白牆
			draw_rect(inner, Color("#f7efe0"))
			var half := inner.size.y * 0.55
			draw_rect(Rect2(0, half, r.size.x, inner.size.y - half), Color("#c0563f"))
			for k in 18:
				draw_line(Vector2(k * r.size.x / 18.0, half), Vector2(k * r.size.x / 18.0, inner.end.y), Color("#a8473a"), 2, false)
			draw_rect(Rect2(0, half - 6, r.size.x, 8), Color("#fffaf0"))
		"rainy":
			draw_rect(inner, Color("#dfe6ec"))
			for k in 40:
				draw_circle(Vector2(fmod(k * 67.0, r.size.x), 24 + fmod(k * 41.0, inner.size.y - 40)), 2.2, Color(0.55, 0.65, 0.78, 0.35), true, -1.0, false)
		"balloon":
			# 地圖色系的淡黃牆＋經緯線
			draw_rect(inner, Color("#f6ead0"))
			for k in 8:
				draw_line(Vector2(0, k * inner.size.y / 8.0), Vector2(r.size.x, k * inner.size.y / 8.0), Color(0.6, 0.45, 0.3, 0.12), 1.5, false)
			for k in 12:
				draw_line(Vector2(k * r.size.x / 12.0, 0), Vector2(k * r.size.x / 12.0, inner.end.y), Color(0.6, 0.45, 0.3, 0.12), 1.5, false)
		"mushroom":
			# 苔綠色牆＋從天花板垂下的藤蔓
			draw_rect(inner, Color("#a9c99a"))
			for k in 9:
				var x := 30.0 + k * r.size.x / 9.0
				var vl := 50.0 + fmod(k * 37.0, 60.0)
				draw_line(Vector2(x, 0), Vector2(x + sin(_t + k) * 3, vl), Color("#4f8a4a"), 3, false)
				for j in 4:
					_ellipse(Vector2(x + (6 if j % 2 == 0 else -6), j * vl / 4.0 + 10), Vector2(6, 3.5), Color("#5baa5a"))
		"beach":
			# 藍白橫條紋
			for k in 10:
				draw_rect(Rect2(0, k * inner.size.y / 10.0, r.size.x, inner.size.y / 10.0 + 1), Color("#e8f4fb") if k % 2 == 0 else Color("#bfe0f2"))
		"xmas":
			draw_rect(inner, Color("#e3d3b0"))
			for k in 9:
				draw_rect(Rect2(r.position.x + k * pw + pw * 0.42, 0, pw * 0.16, inner.size.y), Color(0.75, 0.25, 0.22, 0.2))


func _theme_inside(w: float, h: float, fy: float) -> void:
	match cabin_theme:
		"desert":
			# 陶罐、盆栽仙人掌、小地毯上的貓咪雕像
			for k in 2:
				var b := Vector2(w * (0.62 + k * 0.08), fy + h * 0.3)
				_ellipse(b + Vector2(0, -h * 0.06), Vector2(h * 0.05, h * 0.065), Color("#c9703f") if k == 0 else Color("#3f7fb8"), 2)
				_box(Rect2(b + Vector2(-h * 0.025, -h * 0.14), Vector2(h * 0.05, h * 0.03)), Color("#c9703f") if k == 0 else Color("#3f7fb8"), 2)
			var cb := Vector2(w * 0.94, fy + h * 0.1)
			_box(Rect2(cb + Vector2(-h * 0.04, -h * 0.05), Vector2(h * 0.08, h * 0.05)), Color("#c9703f"), 2)
			_poly(PackedVector2Array([cb + Vector2(-h * 0.02, -h * 0.05), cb + Vector2(-h * 0.02, -h * 0.17), cb + Vector2(h * 0.02, -h * 0.17), cb + Vector2(h * 0.02, -h * 0.05)]), Color("#5f9e48"), 2)
			draw_line(cb + Vector2(h * 0.02, -h * 0.11), cb + Vector2(h * 0.05, -h * 0.11), Color("#5f9e48"), 5, false)
			draw_line(cb + Vector2(h * 0.05, -h * 0.11), cb + Vector2(h * 0.05, -h * 0.15), Color("#5f9e48"), 5, false)
		"picnic":
			_bunting(Vector2(w * 0.2, 10), Vector2(w * 0.98, 10), [Color("#d9534f"), Color("#fffaf0"), Color("#8dbf5a")])
			_picnic_basket(Vector2(w * 0.31, fy + h * 0.03), h * 0.07)
			_butterflies(Rect2(0, 0, w, fy), 3)
		"farm":
			_horseshoe(Vector2(w * 0.85, h * 0.42), h * 0.05)
			_egg_basket(Vector2(w * 0.31, fy + h * 0.03), h * 0.07)
			_chick(Vector2(w * 0.36, fy + h * 0.08), h * 0.03)
		"rainy":
			_tea_set(Vector2(w * 0.31, fy + h * 0.03), h * 0.06)
			_rain_boots(Vector2(w * 0.95, fy + h * 0.16), h * 0.07)
		"balloon":
			for k in 4:
				_postcard(Vector2(w * (0.26 + k * 0.08), 26 + (k % 2) * 10), h * 0.06, k)
			_suitcase(Vector2(w * 0.31, fy + h * 0.03), h * 0.08)
			_globe(Vector2(w * 0.95, fy + h * 0.16), h * 0.06)
		"mushroom":
			_glow_mushroom(Vector2(w * 0.31, fy + h * 0.03), h * 0.1, Color("#7fd6e8"))
			_glow_mushroom(Vector2(w * 0.95, fy + h * 0.17), h * 0.06, Color("#c9a0f0"))
			_fireflies(Rect2(0, 0, w, fy), 5, Color(0.5, 0.9, 1.0))
		"beach":
			_life_ring(Vector2(w * 0.86, h * 0.45), h * 0.05)
			_shell_jar(Vector2(w * 0.31, fy + h * 0.03), h * 0.07)
			_starfish(Vector2(w * 0.95, fy + h * 0.17), h * 0.035, Color("#f2994a"))
		"xmas":
			# 牆上的綠色彩帶＋彩球
			var pts := PackedVector2Array()
			for k in 41:
				pts.append(Vector2(k * w / 40.0, 14 + absf(sin(k * PI / 5.0)) * 22))
			draw_polyline(pts, Color("#3f8f48"), 8, false)
			var balls := [Color("#d9534f"), Color("#f5c84c"), Color("#6baed6")]
			for k in 8:
				var i := 2 + k * 5
				draw_circle(pts[i] + Vector2(0, 8), 6, balls[k % 3], true, -1.0, false)
			_xmas_tree(Vector2(w * 0.31, fy + h * 0.02), h * 0.36)
			if _has("fireplace"):
				var socks := [Color("#d9534f"), Color("#3f8f48"), Color("#d9534f")]
				for k in 3:
					_stocking(Vector2(w * 0.4 + k * w * 0.07, fy - h * 0.3 + 2), h * 0.07, socks[k])
		"sakura":
			_vase_branch(Vector2(w * 0.31, fy + h * 0.02), h * 0.3)
			_petals(w, h, 14)
		"halloween":
			# 牆上的三角旗串（橘、紫、黑，黑旗上有蝙蝠）
			var a := Vector2(w * 0.2, 10)
			var b := Vector2(w * 0.98, 10)
			var pcols := [Color("#f2994a"), Color("#8e6cc8"), Color("#2a2038")]
			var pts := PackedVector2Array()
			for k in 25:
				var f := float(k) / 24
				pts.append(a.lerp(b, f) + Vector2(0, sin(f * PI) * 30))
			draw_polyline(pts, INK, 2, false)
			for k in 11:
				var f := (k + 0.5) / 11.0
				var p := a.lerp(b, f) + Vector2(0, sin(f * PI) * 30)
				var col: Color = pcols[k % 3]
				_poly(PackedVector2Array([p + Vector2(-13, 0), p + Vector2(13, 0), p + Vector2(0, 26)]), col, 1.5)
				if k % 3 == 2:
					draw_circle(p + Vector2(0, 8), 3, Color("#f2994a"), true, -1.0, false)
					draw_line(p + Vector2(-7, 6), p + Vector2(7, 6), Color("#f2994a"), 2, false)
			# 戴巫師帽的貓、地上南瓜燈、糖果鍋、蠟燭、掃帚
			if _has("cat"):
				_witch_hat(Vector2(w * 0.5 + h * 0.065 * 1.05, fy + h * 0.2 - h * 0.065 * 0.8), h * 0.05)
			_broom(Vector2(w * 0.36, fy + h * 0.02), h * 0.26)
			_cauldron(Vector2(w * 0.3, fy + h * 0.03), h * 0.07)
			_pumpkin(Vector2(w * 0.95, fy + h * 0.16), h * 0.05, true)
			_pumpkin(Vector2(w * 0.86, fy + h * 0.18), h * 0.035, false)
			if _has("fireplace"):
				for k in 3:
					_candle(Vector2(w * 0.45 + k * w * 0.05, fy - h * 0.3 - 2), h * (0.05 + (k % 2) * 0.02))
			_bats(w, h * 0.4, 3)
		"autumn":
			# 楓葉彩帶、蘋果籃、窗外飄進來的落葉
			var pts := PackedVector2Array()
			for k in 41:
				pts.append(Vector2(k * w / 40.0, 12 + absf(sin(k * PI / 5.0)) * 20))
			draw_polyline(pts, Color("#8b5a3c"), 3, false)
			for k in 8:
				_maple(pts[2 + k * 5] + Vector2(0, 8), 10.0, [Color("#e0863a"), Color("#c9522f"), Color("#f2b45a")][k % 3], k * 0.7)
			_apple_basket(Vector2(w * 0.31, fy + h * 0.03), h * 0.08)
			_falling_leaves(w, h, 8)
		"sweets":
			# 彩色三角旗、氣球、雙層蛋糕
			var pts := PackedVector2Array()
			for k in 25:
				var f := float(k) / 24
				pts.append(Vector2(w * 0.2, 10).lerp(Vector2(w * 0.98, 10), f) + Vector2(0, sin(f * PI) * 26))
			draw_polyline(pts, INK, 2, false)
			var pc := [Color("#f2a7c3"), Color("#bfe6d4"), Color("#fff1a8"), Color("#c9b8f0")]
			for k in 11:
				var p := pts[1 + k * 2]
				_poly(PackedVector2Array([p + Vector2(-12, 0), p + Vector2(12, 0), p + Vector2(0, 22)]), pc[k % 4], 1.5)
			_balloons(Vector2(w * 0.62, fy - h * 0.02), h * 0.06)
			_cake(Vector2(w * 0.31, fy + h * 0.03), h * 0.08)
		"summer":
			# 風鈴、西瓜盤、窗邊螢火蟲
			_wind_chime(Vector2(w * 0.5, 0), h * 0.22)
			_watermelon_plate(Vector2(w * 0.31, fy + h * 0.04), h * 0.07)
			_fireflies(Rect2(0, 0, w, fy), 6)


## 主題的遠景（畫在小屋、帳篷之前）：沙漠的金字塔、駱駝商隊
func _theme_backdrop(w: float, h: float, gy: float) -> void:
	if cabin_theme != "desert":
		return
	for k in 3:
		var px := w * (0.5 + k * 0.17)
		var ph := h * (0.18 - k * 0.04)
		AADraw.poly(self,PackedVector2Array([Vector2(px - ph * 1.1, gy - 2), Vector2(px, gy - 2 - ph), Vector2(px + ph * 1.1, gy - 2)]), Color("#d9a85a"))
		AADraw.poly(self,PackedVector2Array([Vector2(px, gy - 2 - ph), Vector2(px + ph * 1.1, gy - 2), Vector2(px + ph * 0.3, gy - 2)]), Color("#c08a45"))
	# 駱駝商隊：在遠方地平線上慢慢走過（大小跟著畫面高度；走到邊緣就不畫，不會超出畫面）
	var u := h * 0.03
	var lead := fmod(_t * u * 0.6, w + u * 20.0) - u * 4.0
	for k in 3:
		var x := lead - k * u * 4.2
		if x < u * 2.5 or x > w - u * 2.5:
			continue
		_camel(Vector2(x, gy + u * 0.3), u, _t + k * 0.7)


## 側面的駱駝（c = 腳底中心，u = 大小單位，身高約 3.4u，朝右走）
func _camel(c: Vector2, u: float, t: float) -> void:
	var col := Color("#c99560")
	var dark := Color("#a8754a")
	var step := sin(t * 6.0) * u * 0.35
	for k in 4:
		var lx := c.x + (-1.0 + k * 0.62) * u + (step if k % 2 == 0 else -step)
		draw_line(Vector2(lx, c.y - u * 1.4), Vector2(lx, c.y), dark, maxf(1.5, u * 0.22), false)
	draw_line(c + Vector2(-u * 1.3, -u * 1.75), c + Vector2(-u * 1.6, -u * 1.1), dark, maxf(1.0, u * 0.12), false)  # 尾巴
	_ellipse(c + Vector2(0, -u * 1.75), Vector2(u * 1.35, u * 0.6), col)  # 身體
	_ellipse(c + Vector2(-u * 0.15, -u * 2.3), Vector2(u * 0.6, u * 0.55), col)  # 駝峰
	AADraw.poly(self,PackedVector2Array([c + Vector2(u * 0.9, -u * 2.0), c + Vector2(u * 1.25, -u * 1.65), c + Vector2(u * 1.75, -u * 2.8), c + Vector2(u * 1.45, -u * 3.0)]), col)  # 脖子
	_ellipse(c + Vector2(u * 1.8, -u * 3.05), Vector2(u * 0.48, u * 0.28), col)  # 頭
	draw_circle(c + Vector2(u * 1.85, -u * 3.12), maxf(1.0, u * 0.08), Color("#4a3420"), true, -1.0, false)
	draw_rect(Rect2(c + Vector2(-u * 0.55, -u * 2.25), Vector2(u * 0.8, u * 0.35)), Color("#d9534f"))  # 背上的毯子
	draw_rect(Rect2(c + Vector2(-u * 0.55, -u * 2.0), Vector2(u * 0.8, u * 0.08)), Color("#f5c84c"))


func _theme_outside(w: float, h: float, gy: float) -> void:
	match cabin_theme:
		"desert":
			# 前景：棕櫚樹、仙人掌（金字塔和駱駝商隊在 _theme_backdrop，畫在小屋後面）
			var tb := Vector2(w * 0.9, h * 0.95)
			_poly(PackedVector2Array([tb + Vector2(-6, 0), tb + Vector2(-3, -h * 0.35), tb + Vector2(3, -h * 0.35), tb + Vector2(6, 0)]), Color("#a8754a"), 2)
			for k in 5:
				var a := -PI * 0.9 + k * PI * 0.2
				var tip := tb + Vector2(0, -h * 0.35) + Vector2(cos(a), sin(a) * 0.5 + 0.2) * h * 0.16
				draw_line(tb + Vector2(0, -h * 0.35), tip, Color("#5f9e48"), 7, false)
			var cc := Vector2(w * 0.47, h * 0.93)
			_poly(PackedVector2Array([cc + Vector2(-7, 0), cc + Vector2(-7, -h * 0.16), cc + Vector2(7, -h * 0.16), cc + Vector2(7, 0)]), Color("#5f9e48"), 2)
			draw_line(cc + Vector2(7, -h * 0.09), cc + Vector2(15, -h * 0.09), Color("#5f9e48"), 6, false)
			draw_line(cc + Vector2(15, -h * 0.09), cc + Vector2(15, -h * 0.13), Color("#5f9e48"), 6, false)
		"picnic":
			_fruit_tree(Vector2(w * 0.42, gy + h * 0.04), h * 0.4)
			_picnic_blanket(Vector2(w * 0.46, h * 0.8), h * 0.08)
			_butterflies(Rect2(0, h * 0.4, w, h * 0.5), 4)
		"farm":
			_hay(Vector2(w * 0.46, h * 0.73), h * 0.06)
			_sheep(Vector2(w * 0.12, h * 0.86), h * 0.05)
			_sheep(Vector2(w * 0.25, h * 0.94), h * 0.04)
			_hen(Vector2(w * 0.5 + sin(_t * 0.4) * 20, h * 0.95), h * 0.04)
			_chick(Vector2(w * 0.55 + sin(_t * 0.4) * 20, h * 0.97), h * 0.022)
		"rainy":
			_rainbow(Vector2(w * 0.7, h * 0.52), h * 0.36)
			for k in 3:
				var pc := Vector2(w * (0.1 + k * 0.3), h * (0.8 + 0.06 * (k % 2)))
				_ellipse(pc, Vector2(40, 8), Color(0.6, 0.72, 0.85, 0.6))
				var rp := fmod(_t * 0.8 + k * 0.3, 1.0)
				draw_arc(pc, 30.0 * rp, 0, TAU, 20, Color(1, 1, 1, 0.5 * (1.0 - rp)), 1.5, false)
			_umbrella(Vector2(w * 0.12, h * 0.9), h * 0.12)
			_rain(Rect2(0, 0, w, h), 70)
		"balloon":
			for k in 4:
				var bx := fmod(k * 197.0 + _t * (6.0 + k * 2.0), w + 120.0) - 60.0
				_hot_air_balloon(Vector2(bx, h * (0.1 + 0.08 * (k % 3)) + sin(_t * 0.8 + k) * 6), h * (0.05 + 0.015 * (k % 2)), k)
			_signpost(Vector2(w * 0.45, h * 0.78), h * 0.14)
		"mushroom":
			_glow_mushroom(Vector2(w * 0.42, gy + h * 0.05), h * 0.22, Color("#7fd6e8"))
			_glow_mushroom(Vector2(w * 0.1, h * 0.95), h * 0.1, Color("#c9a0f0"))
			_glow_mushroom(Vector2(w * 0.47, h * 0.78), h * 0.06, Color("#f0a0c0"))
			_fireflies(Rect2(0, h * 0.2, w, h * 0.8), 20, Color(0.5, 0.9, 1.0))
		"beach":
			_sandcastle(Vector2(w * 0.1, h * 0.93), h * 0.07)
			_beach_umbrella(Vector2(w * 0.46, h * 0.8), h * 0.18)
			_crab(Vector2(w * 0.25 + sin(_t * 0.6) * 30, h * 0.94), h * 0.03)
			_starfish(Vector2(w * 0.4, h * 0.95), h * 0.025, Color("#f2994a"))
			_seagulls(w, h)
		"xmas":
			_snowman(Vector2(w * 0.1, h * 0.92), h * 0.075)
			for k in 40:
				var x := fmod(k * 83.0 + sin(_t + k) * 12.0 + w, w)
				var y := fmod(k * 47.0 + _t * (30.0 + (k % 5) * 8.0), h)
				draw_circle(Vector2(x, y), 2.0 + k % 3, Color(1, 1, 1, 0.9), true, -1.0, false)
		"sakura":
			_petals(w, h, 24)
		"halloween":
			# 地上飄的薄霧、南瓜田（有藤蔓）、木牌、兩隻小幽靈、蝙蝠
			for k in 5:
				var x := fmod(k * 173.0 + _t * 12.0, w + 200.0) - 100.0
				_ellipse(Vector2(x, gy + h * (0.12 + 0.08 * (k % 3))), Vector2(90, 9), Color(1, 1, 1, 0.12))
			var vine := PackedVector2Array()
			for k in 13:
				vine.append(Vector2(w * 0.02 + k * w * 0.012, h * 0.93 - sin(k * 0.9) * 6))
			draw_polyline(vine, Color("#3f6a32"), 3, false)
			_pumpkin(Vector2(w * 0.06, h * 0.95), h * 0.05, false)
			_pumpkin(Vector2(w * 0.13, h * 0.93), h * 0.065, true)
			_pumpkin(Vector2(w * 0.47, h * 0.76), h * 0.04, true)
			_boo_sign(Vector2(w * 0.27, gy + h * 0.24), h * 0.1)
			_ghost(Vector2(w * 0.68 + sin(_t * 0.7) * 30, h * 0.2 + sin(_t * 2.0) * 8), h * 0.06)
			_ghost(Vector2(w * 0.42 + sin(_t * 0.5 + 2.0) * 20, h * 0.34 + sin(_t * 1.6 + 1.0) * 6), h * 0.04)
			_bats(w, h * 0.3, 4)
		"autumn":
			# 落葉堆、蘑菇、乾草捆、飄落的楓葉
			for k in 6:
				var p := Vector2(w * (0.08 + k * 0.16), h * (0.86 + 0.05 * (k % 2)))
				for j in 5:
					_maple(p + Vector2((j - 2) * 9, -absf(j - 2) * -2), 8.0, [Color("#e0863a"), Color("#c9522f"), Color("#f2b45a")][(k + j) % 3], k + j)
			_hay(Vector2(w * 0.46, h * 0.73), h * 0.06)
			for k in 3:
				_mushroom(Vector2(w * (0.1 + k * 0.05), h * (0.8 + 0.02 * k)), h * (0.03 + 0.008 * k))
			_falling_leaves(w, h, 16)
		"sweets":
			# 棒棒糖、甜筒樹、氣球、拐杖糖、飄落的彩色糖屑
			for k in 3:
				_lollipop(Vector2(w * (0.06 + k * 0.06), h * 0.97), h * (0.16 + (k % 2) * 0.04), [Color("#f2a7c3"), Color("#c9b8f0"), Color("#bfe6d4")][k])
			_balloons(Vector2(w * 0.45, h * 0.72), h * 0.045)
			for k in 2:
				_candy_cane(Vector2(w * (0.42 + k * 0.05), h * 0.97), h * 0.12)
			for k in 24:
				var x := fmod(k * 97.0 + _t * 10.0 + w, w)
				var y := fmod(k * 53.0 + _t * (20.0 + (k % 4) * 6.0), h)
				draw_line(Vector2(x, y), Vector2(x + 5, y + 2), pc_sprinkle(k), 3, false)
		"summer":
			# 銀河、螢火蟲、西瓜、蘆葦、屋簷風鈴
			for k in 6:
				var x := w * (0.02 + k * 0.025)
				draw_line(Vector2(x, h), Vector2(x + sin(_t + k) * 4, h * 0.74 + (k % 3) * 8), Color("#2c5a3c"), 3, false)
				_ellipse(Vector2(x + sin(_t + k) * 4, h * 0.74 + (k % 3) * 8), Vector2(3, 9), Color("#8b5a3c"))
			_watermelon(Vector2(w * 0.46, h * 0.75), h * 0.05)
			_wind_chime(Vector2(w * 0.29, h * 0.33), h * 0.12)
			_fireflies(Rect2(0, h * 0.3, w, h * 0.7), 18)


func _snow_ground(r: Rect2) -> void:
	draw_rect(r, Color("#eef4fa"))
	for k in 5:
		_ellipse(r.position + Vector2(fmod(k * 191.0, r.size.x), r.size.y * (0.3 + 0.13 * k)), Vector2(70, 8), Color("#dbe7f3"))


func _roof_snow(r: Rect2) -> void:
	var wall_y := r.position.y + r.size.y * 0.35
	var apex := Vector2(r.get_center().x, r.position.y + r.size.y * 0.02)
	var l := Vector2(r.position.x - 14, wall_y + 4)
	var rr := Vector2(r.end.x + 14, wall_y + 4)
	# 內緣點沿屋頂斜線往下 9px，保證多邊形不自我交叉
	AADraw.poly(self,PackedVector2Array([l, apex, rr, rr.lerp(apex, 0.08) + Vector2(0, 9), apex + Vector2(0, 12), l.lerp(apex, 0.08) + Vector2(0, 9)]), Color("#f7fbff"))


func _xmas_tree(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.3, 6)
	_box(Rect2(base.x - hh * 0.05, base.y - hh * 0.12, hh * 0.1, hh * 0.12), WOOD_D, 2)
	for k in 3:
		var y := base.y - hh * 0.1 - k * hh * 0.26
		var ww := hh * (0.36 - k * 0.08)
		_poly(PackedVector2Array([Vector2(base.x - ww, y), Vector2(base.x, y - hh * 0.4), Vector2(base.x + ww, y)]), Color("#3f8f48"), 2.5)
	var cols := [Color("#d9534f"), Color("#f5c84c"), Color("#6baed6"), Color("#e89ab8")]
	for k in 9:
		var row := k / 3
		var f := float(k % 3) / 2.0
		var y := base.y - hh * 0.16 - row * hh * 0.26
		var ww := hh * (0.26 - row * 0.08)
		var tw := 0.7 + 0.3 * sin(_t * 3.0 + k)
		draw_circle(Vector2(base.x - ww + f * ww * 2.0, y), 4.5, cols[k % cols.size()].lightened(0.3 * tw), true, -1.0, false)
	_star_shape(Vector2(base.x, base.y - hh * 0.1 - 2 * hh * 0.26 - hh * 0.4), hh * 0.07, Color("#f5c84c"))
	# 樹下的禮物
	var gifts := [[-0.3, Color("#d9534f")], [0.2, Color("#6baed6")], [-0.05, Color("#8e7cc3")]]
	for g in gifts:
		var gr := Rect2(base.x + hh * float(g[0]) - hh * 0.07, base.y - hh * 0.13, hh * 0.14, hh * 0.13)
		_box(gr, g[1], 2)
		draw_line(Vector2(gr.get_center().x, gr.position.y), Vector2(gr.get_center().x, gr.end.y), Color("#f5c84c"), 3, false)
		draw_line(Vector2(gr.position.x, gr.get_center().y), Vector2(gr.end.x, gr.get_center().y), Color("#f5c84c"), 3, false)


func _star_shape(c: Vector2, r: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := -PI / 2 + k * PI / 5
		pts.append(c + Vector2(cos(a), sin(a)) * (r if k % 2 == 0 else r * 0.45))
	_poly(pts, col, 1.5)


func _stocking(top: Vector2, s: float, col: Color) -> void:
	_poly(PackedVector2Array([top, top + Vector2(s * 0.5, 0), top + Vector2(s * 0.5, s * 0.8), top + Vector2(s * 0.75, s * 1.0), top + Vector2(s * 0.6, s * 1.25), top + Vector2(0, s * 1.05)]), col, 2)
	_box(Rect2(top + Vector2(-2, 0), Vector2(s * 0.5 + 4, s * 0.22)), Color("#fffaf0"), 1.5)


func _snowman(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.1, s * 0.2)
	_ellipse(base + Vector2(0, -s * 0.8), Vector2(s, s * 0.85), Color("#fbfdff"), 2.5)
	var hd := base + Vector2(0, -s * 2.1)
	_ellipse(hd, Vector2(s * 0.68, s * 0.62), Color("#fbfdff"), 2.5)
	draw_circle(hd + Vector2(-s * 0.22, -s * 0.1), 2.5, INK, true, -1.0, false)
	draw_circle(hd + Vector2(s * 0.22, -s * 0.1), 2.5, INK, true, -1.0, false)
	AADraw.poly(self,PackedVector2Array([hd + Vector2(0, s * 0.02), hd + Vector2(s * 0.45, s * 0.12), hd + Vector2(0, s * 0.18)]), Color("#f2994a"))
	draw_line(hd + Vector2(-s * 0.55, s * 0.5), hd + Vector2(s * 0.55, s * 0.5), Color("#d9534f"), s * 0.18, false)
	draw_rect(Rect2(hd + Vector2(-s * 0.4, -s * 0.72), Vector2(s * 0.8, s * 0.12)), Color("#3a2a20"))
	draw_rect(Rect2(hd + Vector2(-s * 0.26, -s * 1.1), Vector2(s * 0.52, s * 0.4)), Color("#3a2a20"))
	draw_line(base + Vector2(-s * 0.9, -s * 1.1), base + Vector2(-s * 1.6, -s * 1.6), WOOD_D, 3, false)
	draw_line(base + Vector2(s * 0.9, -s * 1.1), base + Vector2(s * 1.6, -s * 1.5), WOOD_D, 3, false)


func _sakura_tree(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.35, hh * 0.05)
	_poly(PackedVector2Array([base + Vector2(-hh * 0.06, 0), base + Vector2(-hh * 0.03, -hh * 0.5), base + Vector2(hh * 0.04, -hh * 0.5), base + Vector2(hh * 0.07, 0)]), Color("#6e4529"), 2.5)
	var c := base + Vector2(0, -hh * 0.68)
	var blobs := [Vector2(-0.22, 0.06), Vector2(0.22, 0.04), Vector2(0, -0.1), Vector2(-0.1, 0.15), Vector2(0.12, 0.15), Vector2(-0.3, -0.06), Vector2(0.3, -0.08)]
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.17, INK, true, -1.0, false)
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.158, Color("#f4b6c2"), true, -1.0, false)
	for b in [Vector2(-0.12, -0.05), Vector2(0.1, -0.12), Vector2(0.22, 0.08)]:
		draw_circle(c + b * hh, hh * 0.07, Color("#fbd9df"), true, -1.0, false)


func _vase_branch(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.15, 5)
	var root := base + Vector2(0, -hh * 0.3)
	for st in [Vector2(-0.25, -1.0), Vector2(0.05, -1.1), Vector2(0.3, -0.85)]:
		var tip: Vector2 = root + st * hh * 0.7
		draw_line(root, tip, Color("#6e4529"), 3, false)
		for k in 4:
			var p: Vector2 = root.lerp(tip, 0.4 + k * 0.2) + Vector2(5.0 * (1 if k % 2 == 0 else -1), 0)
			draw_circle(p, 6, Color("#f4b6c2"), true, -1.0, false)
			draw_circle(p, 2, Color("#e57a92"), true, -1.0, false)
	_poly(PackedVector2Array([base + Vector2(-hh * 0.1, -hh * 0.32), base + Vector2(hh * 0.1, -hh * 0.32), base + Vector2(hh * 0.13, -hh * 0.1), base + Vector2(hh * 0.08, 0), base + Vector2(-hh * 0.08, 0), base + Vector2(-hh * 0.13, -hh * 0.1)]), Color("#6baed6"), 2)


func _petals(w: float, h: float, n: int) -> void:
	for k in n:
		var x := fmod(k * 97.0 + _t * (18.0 + (k % 4) * 6.0) + sin(_t * 1.5 + k) * 20.0 + w, w)
		var y := fmod(k * 59.0 + _t * (26.0 + (k % 3) * 9.0), h)
		var a := _t * 2.0 + k
		var d := Vector2(cos(a), sin(a)) * 4.0
		var n2 := Vector2(-d.y, d.x) * 0.6
		var p := Vector2(x, y)
		AADraw.poly(self,PackedVector2Array([p - d, p + n2, p + d, p - n2]), Color("#f7c1cc"))


func _pumpkin(base: Vector2, s: float, lit: bool) -> void:
	_shadow(base, s * 1.2, s * 0.2)
	var c := base + Vector2(0, -s * 0.8)
	if lit:
		_glow(c, s * 2.2, Color("#ffb347"))
	_ellipse(c + Vector2(-s * 0.45, 0), Vector2(s * 0.6, s * 0.8), Color("#e8823a"), 2)
	_ellipse(c + Vector2(s * 0.45, 0), Vector2(s * 0.6, s * 0.8), Color("#e8823a"), 2)
	_ellipse(c, Vector2(s * 0.6, s * 0.85), Color("#f2994a"), 2)
	draw_line(c + Vector2(0, -s * 0.8), c + Vector2(s * 0.15, -s * 1.15), Color("#3f8f48"), 4, false)
	if lit:
		var glow := Color("#ffe08a") if sin(_t * 7.0) > -0.6 else Color("#f6b73c")
		AADraw.poly(self,PackedVector2Array([c + Vector2(-s * 0.5, -s * 0.2), c + Vector2(-s * 0.3, -s * 0.45), c + Vector2(-s * 0.12, -s * 0.2)]), glow)
		AADraw.poly(self,PackedVector2Array([c + Vector2(s * 0.12, -s * 0.2), c + Vector2(s * 0.3, -s * 0.45), c + Vector2(s * 0.5, -s * 0.2)]), glow)
		AADraw.poly(self,PackedVector2Array([c + Vector2(-s * 0.55, s * 0.12), c + Vector2(-s * 0.25, s * 0.24), c + Vector2(0, s * 0.12), c + Vector2(s * 0.25, s * 0.24), c + Vector2(s * 0.55, s * 0.12), c + Vector2(s * 0.3, s * 0.5), c + Vector2(-s * 0.3, s * 0.5)]), glow)


func _bats(w: float, top_h: float, n: int) -> void:
	var col := Color("#2e2340")
	for k in n:
		var x := fmod(k * 211.0 + _t * (40.0 + k * 12.0), w + 60.0) - 30.0
		var y := 30.0 + fmod(k * 67.0, top_h) + sin(_t * 3.0 + k) * 10.0
		var flap := sin(_t * 12.0 + k) * 6.0
		var c := Vector2(x, y)
		for sx in [-1.0, 1.0]:
			AADraw.poly(self,PackedVector2Array([c, c + Vector2(16 * sx, -6 - flap), c + Vector2(10 * sx, 2)]), col)
			AADraw.poly(self,PackedVector2Array([c + Vector2(6 * sx, 0), c + Vector2(21 * sx, 2 - flap * 0.5), c + Vector2(8 * sx, 5)]), col)
		draw_circle(c + Vector2(0, 1), 5, col, true, -1.0, false)
		draw_circle(c + Vector2(-1.8, 0), 1.2, Color("#ffd27a"), true, -1.0, false)
		draw_circle(c + Vector2(1.8, 0), 1.2, Color("#ffd27a"), true, -1.0, false)


func _ghost(c: Vector2, s: float) -> void:
	var pts := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12
		pts.append(c + Vector2(cos(a) * s, sin(a) * s))
	for k in 5:
		pts.append(Vector2(c.x + s - k * s * 0.5, c.y + s * 1.2 + (6.0 if k % 2 == 0 else 0.0) + sin(_t * 4.0 + k) * 2))
	_poly(pts, Color(1, 1, 1, 0.92), 2)
	draw_circle(c + Vector2(-s * 0.3, 0), 3, INK, true, -1.0, false)
	draw_circle(c + Vector2(s * 0.3, 0), 3, INK, true, -1.0, false)
	_ellipse(c + Vector2(0, s * 0.35), Vector2(4, 5), INK)
	draw_circle(c + Vector2(-s * 0.55, s * 0.2), s * 0.14, Color(1, 0.6, 0.7, 0.6), true, -1.0, false)
	draw_circle(c + Vector2(s * 0.55, s * 0.2), s * 0.14, Color(1, 0.6, 0.7, 0.6), true, -1.0, false)


# ---------- 第二套系列主題的小物件 ----------

func _bunting(a: Vector2, b: Vector2, cols: Array) -> void:
	var pts := PackedVector2Array()
	for k in 25:
		var f := float(k) / 24
		pts.append(a.lerp(b, f) + Vector2(0, sin(f * PI) * 26))
	draw_polyline(pts, INK, 2, false)
	for k in 11:
		var q := pts[1 + k * 2]
		_poly(PackedVector2Array([q + Vector2(-12, 0), q + Vector2(12, 0), q + Vector2(0, 22)]), cols[k % cols.size()], 1.5)


func _butterflies(r: Rect2, n: int) -> void:
	var cols := [Color("#f5c84c"), Color("#e89ab8"), Color("#6baed6")]
	for k in n:
		var c := r.position + Vector2(fmod(k * 157.0 + _t * 20.0 + sin(_t + k) * 30.0, r.size.x), fmod(k * 83.0, r.size.y * 0.8) + sin(_t * 2.0 + k) * 12.0 + 20.0)
		var f := absf(sin(_t * 10.0 + k))
		var col: Color = cols[k % 3]
		_ellipse(c + Vector2(-5 * f, -3), Vector2(5 * f + 1, 5), col)
		_ellipse(c + Vector2(5 * f, -3), Vector2(5 * f + 1, 5), col)
		draw_line(c + Vector2(0, -6), c + Vector2(0, 4), INK, 2, false)


func _picnic_basket(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.2, s * 0.2)
	draw_arc(base + Vector2(0, -s * 0.8), s * 0.6, PI, TAU, 14, INK, 4, false)
	_box(Rect2(base + Vector2(-s, -s * 0.8), Vector2(s * 2, s * 0.8)), Color("#c9934f"), 2)
	for k in 3:
		draw_line(base + Vector2(-s, -s * 0.6 + k * s * 0.25), base + Vector2(s, -s * 0.6 + k * s * 0.25), Color("#a8754a"), 2, false)
	draw_rect(Rect2(base + Vector2(-s * 0.7, -s * 0.95), Vector2(s * 1.4, s * 0.18)), Color("#d9534f"))
	draw_circle(base + Vector2(s * 0.5, -s * 1.0), s * 0.2, Color("#f5c84c"), true, -1.0, false)


func _picnic_blanket(c: Vector2, s: float) -> void:
	var pts := PackedVector2Array([c + Vector2(-s * 2.4, -s * 0.6), c + Vector2(s * 2.0, -s * 0.6), c + Vector2(s * 2.6, s * 0.8), c + Vector2(-s * 2.0, s * 0.8)])
	_poly(pts, Color("#fffaf0"), 2)
	for k in 5:
		var f := float(k) / 5.0
		draw_line(pts[0].lerp(pts[3], f + 0.1), pts[1].lerp(pts[2], f + 0.1), Color(0.85, 0.3, 0.28, 0.6), 5, false)
		draw_line(pts[0].lerp(pts[1], f + 0.1), pts[3].lerp(pts[2], f + 0.1), Color(0.85, 0.3, 0.28, 0.6), 5, false)
	_picnic_basket(c + Vector2(-s * 0.8, s * 0.1), s * 0.6)
	_ellipse(c + Vector2(s * 0.8, 0), Vector2(s * 0.45, s * 0.18), Color("#fffaf0"), 1.5)
	_poly(PackedVector2Array([c + Vector2(s * 0.5, -s * 0.05), c + Vector2(s * 1.1, -s * 0.05), c + Vector2(s * 0.8, -s * 0.35)]), Color("#f2d38a"), 1.5)
	_box(Rect2(c + Vector2(s * 1.4, -s * 0.5), Vector2(s * 0.3, s * 0.5)), Color("#f2994a"), 1.5)


func _fruit_tree(base: Vector2, hh: float) -> void:
	_shadow(base, hh * 0.35, hh * 0.05)
	_poly(PackedVector2Array([base + Vector2(-hh * 0.06, 0), base + Vector2(-hh * 0.04, -hh * 0.5), base + Vector2(hh * 0.04, -hh * 0.5), base + Vector2(hh * 0.07, 0)]), WOOD_D, 2.5)
	var c := base + Vector2(0, -hh * 0.68)
	var blobs := [Vector2(-0.2, 0.05), Vector2(0.2, 0.04), Vector2(0, -0.1), Vector2(-0.1, 0.15), Vector2(0.12, 0.15)]
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.17, INK, true, -1.0, false)
	for b in blobs:
		draw_circle(c + b * hh, hh * 0.158, Color("#6cbf5a"), true, -1.0, false)
	for k in 7:
		draw_circle(c + Vector2(sin(k * 2.3) * hh * 0.28, cos(k * 1.7) * hh * 0.18), maxf(3.0, hh * 0.035), Color("#f2994a"), true, -1.0, false)


func _horseshoe(c: Vector2, s: float) -> void:
	draw_arc(c, s, PI * 0.15, PI * 0.85 + PI, 16, INK, s * 0.45, false)
	draw_arc(c, s, PI * 0.15, PI * 0.85 + PI, 16, Color("#a6adb6"), s * 0.32, false)


func _egg_basket(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.1, s * 0.18)
	for k in 4:
		_ellipse(base + Vector2(-s * 0.5 + k * s * 0.33, -s * 0.75), Vector2(s * 0.18, s * 0.24), Color("#fff3dc") if k % 2 == 0 else Color("#e8c9a0"), 1.5)
	_poly(PackedVector2Array([base + Vector2(-s * 0.85, -s * 0.6), base + Vector2(s * 0.85, -s * 0.6), base + Vector2(s * 0.6, 0), base + Vector2(-s * 0.6, 0)]), Color("#c9934f"), 2)


func _chick(c: Vector2, s: float) -> void:
	_ellipse(c, Vector2(s, s * 0.85), Color("#f5d44c"), 1.5)
	draw_circle(c + Vector2(s * 0.45, -s * 0.6), s * 0.55, INK, true, -1.0, false)
	draw_circle(c + Vector2(s * 0.45, -s * 0.6), s * 0.5, Color("#f5d44c"), true, -1.0, false)
	draw_circle(c + Vector2(s * 0.6, -s * 0.7), maxf(1.2, s * 0.1), INK, true, -1.0, false)
	AADraw.poly(self,PackedVector2Array([c + Vector2(s * 0.9, -s * 0.6), c + Vector2(s * 1.2, -s * 0.5), c + Vector2(s * 0.9, -s * 0.4)]), Color("#f2994a"))


func _hen(c: Vector2, s: float) -> void:
	var peck := maxf(0.0, sin(_t * 3.0)) * s * 0.4
	_ellipse(c, Vector2(s * 1.1, s * 0.8), Color("#fffaf0"), 2)
	var hd := c + Vector2(s * 0.8, -s * 0.8 + peck)
	draw_circle(hd, s * 0.45, INK, true, -1.0, false)
	draw_circle(hd, s * 0.4, Color("#fffaf0"), true, -1.0, false)
	draw_circle(hd + Vector2(0, -s * 0.45), s * 0.15, Color("#d9534f"), true, -1.0, false)
	draw_circle(hd + Vector2(s * 0.12, -s * 0.05), maxf(1.5, s * 0.08), INK, true, -1.0, false)
	AADraw.poly(self,PackedVector2Array([hd + Vector2(s * 0.35, -s * 0.05), hd + Vector2(s * 0.65, s * 0.05), hd + Vector2(s * 0.35, s * 0.15)]), Color("#f2994a"))
	_poly(PackedVector2Array([c + Vector2(-s * 0.9, -s * 0.2), c + Vector2(-s * 1.4, -s * 0.9), c + Vector2(-s * 0.6, -s * 0.5)]), Color("#fffaf0"), 1.5)


func _sheep(c: Vector2, s: float) -> void:
	_shadow(c + Vector2(0, s * 1.0), s * 1.3, s * 0.2)
	for dx in [-0.6, -0.2, 0.3, 0.6]:
		draw_line(c + Vector2(s * dx, s * 0.4), c + Vector2(s * dx, s * 1.0), INK, 4, false)
	for k in 8:
		var a := k * TAU / 8
		draw_circle(c + Vector2(cos(a) * s * 0.75, sin(a) * s * 0.45), s * 0.42, INK, true, -1.0, false)
	for k in 8:
		var a := k * TAU / 8
		draw_circle(c + Vector2(cos(a) * s * 0.75, sin(a) * s * 0.45), s * 0.38, Color("#fbf8f2"), true, -1.0, false)
	draw_circle(c, s * 0.6, Color("#fbf8f2"), true, -1.0, false)
	var hd := c + Vector2(s * 1.05, -s * 0.2 + sin(_t * 1.5) * s * 0.05)
	_ellipse(hd, Vector2(s * 0.38, s * 0.45), Color("#4a3a32"), 1.5)
	draw_circle(hd + Vector2(s * 0.1, -s * 0.1), maxf(1.5, s * 0.07), Color.WHITE, true, -1.0, false)


func _tea_set(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.4, s * 0.2)
	_ellipse(base + Vector2(-s * 0.3, -s * 0.6), Vector2(s * 0.7, s * 0.6), Color("#fffaf0"), 2)
	draw_arc(base + Vector2(-s * 1.0, -s * 0.6), s * 0.25, PI * 0.5, PI * 1.5, 8, INK, 2.5, false)
	draw_line(base + Vector2(s * 0.35, -s * 0.7), base + Vector2(s * 0.7, -s * 0.95), INK, 3, false)
	draw_circle(base + Vector2(-s * 0.3, -s * 1.2), s * 0.12, Color("#6baed6"), true, -1.0, false)
	draw_rect(Rect2(base + Vector2(-s * 0.6, -s * 0.65), Vector2(s * 0.6, s * 0.1)), Color("#6baed6"))
	_box(Rect2(base + Vector2(s * 0.7, -s * 0.4), Vector2(s * 0.4, s * 0.4)), Color("#fffaf0"), 1.5)
	for k in 2:
		draw_line(base + Vector2(s * 0.82 + k * 8, -s * 0.5), base + Vector2(s * 0.82 + k * 8 + sin(_t * 2.0 + k) * 3, -s * 0.85), Color(1, 1, 1, 0.6), 2, false)


func _rain_boots(base: Vector2, s: float) -> void:
	for k in 2:
		var b := base + Vector2((k - 0.5) * s * 0.7, 0)
		_poly(PackedVector2Array([b + Vector2(-s * 0.25, -s), b + Vector2(s * 0.15, -s), b + Vector2(s * 0.15, -s * 0.3), b + Vector2(s * 0.45, -s * 0.15), b + Vector2(s * 0.45, 0), b + Vector2(-s * 0.25, 0)]), Color("#f5c84c"), 2)


func _rain(r: Rect2, n: int) -> void:
	for k in n:
		var x := fmod(k * 53.0 + _t * 40.0, r.size.x)
		var y := fmod(k * 97.0 + _t * 420.0, r.size.y)
		draw_line(r.position + Vector2(x, y), r.position + Vector2(x - 3, y + 12), Color(0.85, 0.92, 1.0, 0.7), 1.5, false)


func _rainbow(c: Vector2, r: float) -> void:
	var cols := [Color("#e8735a"), Color("#f2994a"), Color("#f5c84c"), Color("#8dbf5a"), Color("#6baed6"), Color("#8e7cc3")]
	for k in cols.size():
		var col: Color = cols[k]
		col.a = 0.55
		draw_arc(c, r - k * 7.0, PI, TAU, 40, col, 7, false)


func _umbrella(base: Vector2, hh: float) -> void:
	draw_line(base, base + Vector2(hh * 0.1, -hh), INK, 3, false)
	var top := base + Vector2(hh * 0.1, -hh)
	var pts := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12
		pts.append(top + Vector2(cos(a) * hh * 0.55, sin(a) * hh * 0.4))
	_poly(pts, Color("#e8735a"), 2)
	for k in 3:
		draw_line(top, top + Vector2((k - 1) * hh * 0.3, 0), Color("#c95a44"), 2, false)


func _postcard(c: Vector2, s: float, k: int) -> void:
	var r := Rect2(c - Vector2(s * 0.75, s * 0.5), Vector2(s * 1.5, s))
	draw_rect(r, Color("#fffaf0"))
	draw_rect(r, INK, false, 1.5)
	draw_rect(Rect2(r.position + Vector2(4, 4), Vector2(s * 0.7, s - 8)), [Color("#6baed6"), Color("#8dbf5a"), Color("#f2994a"), Color("#e89ab8")][k % 4])
	draw_rect(Rect2(r.end - Vector2(s * 0.4, s * 0.85), Vector2(s * 0.3, s * 0.35)), Color("#d9534f"))
	draw_circle(Vector2(c.x, r.position.y), 3, Color("#d9534f"), true, -1.0, false)


func _suitcase(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.1, s * 0.18)
	draw_arc(base + Vector2(0, -s * 1.0), s * 0.25, PI, TAU, 8, INK, 4, false)
	_box(Rect2(base + Vector2(-s * 0.9, -s * 1.0), Vector2(s * 1.8, s)), Color("#c0563f"), 2)
	draw_line(base + Vector2(-s * 0.5, -s), base + Vector2(-s * 0.5, 0), Color("#8b3a2a"), 4, false)
	draw_line(base + Vector2(s * 0.5, -s), base + Vector2(s * 0.5, 0), Color("#8b3a2a"), 4, false)
	draw_circle(base + Vector2(-s * 0.1, -s * 0.6), s * 0.15, Color("#f5c84c"), true, -1.0, false)
	draw_rect(Rect2(base + Vector2(s * 0.05, -s * 0.4), Vector2(s * 0.3, s * 0.2)), Color("#6baed6"))


func _globe(base: Vector2, s: float) -> void:
	_box(Rect2(base + Vector2(-s * 0.5, -s * 0.2), Vector2(s, s * 0.2)), WOOD_D, 1.5)
	draw_line(base + Vector2(0, -s * 0.2), base + Vector2(0, -s * 0.5), INK, 3, false)
	var c := base + Vector2(0, -s * 1.2)
	draw_circle(c, s * 0.7, INK, true, -1.0, false)
	draw_circle(c, s * 0.65, Color("#6baed6"), true, -1.0, false)
	_ellipse(c + Vector2(-s * 0.2, -s * 0.15), Vector2(s * 0.25, s * 0.18), Color("#8dbf5a"))
	_ellipse(c + Vector2(s * 0.25, s * 0.2), Vector2(s * 0.18, s * 0.25), Color("#8dbf5a"))
	draw_arc(c, s * 0.8, -PI * 0.7, PI * 0.3, 16, Color("#c9a227"), 3, false)


func _hot_air_balloon(c: Vector2, s: float, k: int) -> void:
	var cols := [[Color("#e8735a"), Color("#f5c84c")], [Color("#6baed6"), Color("#fffaf0")], [Color("#8e7cc3"), Color("#e89ab8")], [Color("#8dbf5a"), Color("#f5c84c")]]
	var pair: Array = cols[k % cols.size()]
	var pts := PackedVector2Array()
	for j in 25:
		var a := -PI * 0.5 + j * TAU / 24
		var rr := s * (1.0 if sin(a) < 0.3 else 1.0 - (sin(a) - 0.3) * 0.6)
		pts.append(c + Vector2(cos(a) * rr, sin(a) * rr * 1.15))
	_poly(pts, pair[0], 2)
	for j in 3:
		draw_line(c + Vector2((j - 1) * s * 0.32, -s * 0.8), c + Vector2((j - 1) * s * 0.2, s * 0.75), pair[1], s * 0.14, false)
	draw_line(c + Vector2(-s * 0.35, s * 0.95), c + Vector2(-s * 0.22, s * 1.5), INK, 1.5, false)
	draw_line(c + Vector2(s * 0.35, s * 0.95), c + Vector2(s * 0.22, s * 1.5), INK, 1.5, false)
	_box(Rect2(c + Vector2(-s * 0.25, s * 1.5), Vector2(s * 0.5, s * 0.4)), Color("#a8754a"), 1.5)


func _signpost(base: Vector2, hh: float) -> void:
	_box(Rect2(base.x - 4, base.y - hh, 8, hh), WOOD_D, 1.5)
	_poly(PackedVector2Array([Vector2(base.x - 4, base.y - hh * 0.95), Vector2(base.x + hh * 0.6, base.y - hh * 0.95), Vector2(base.x + hh * 0.75, base.y - hh * 0.82), Vector2(base.x + hh * 0.6, base.y - hh * 0.7), Vector2(base.x - 4, base.y - hh * 0.7)]), WOOD_L, 1.5)
	_poly(PackedVector2Array([Vector2(base.x + 4, base.y - hh * 0.62), Vector2(base.x - hh * 0.55, base.y - hh * 0.62), Vector2(base.x - hh * 0.7, base.y - hh * 0.5), Vector2(base.x - hh * 0.55, base.y - hh * 0.38), Vector2(base.x + 4, base.y - hh * 0.38)]), WOOD_L, 1.5)


func _glow_mushroom(base: Vector2, s: float, col: Color) -> void:
	var g := 0.75 + 0.25 * sin(_t * 1.5 + base.x)
	_glow(base + Vector2(0, -s * 0.8), s * 1.4 * g, col)
	_box(Rect2(base.x - s * 0.18, base.y - s * 0.75, s * 0.36, s * 0.75), Color("#f3ecd8"), 2)
	var cap := PackedVector2Array()
	for k in 17:
		var a := PI + k * PI / 16
		cap.append(base + Vector2(0, -s * 0.7) + Vector2(cos(a) * s * 0.7, sin(a) * s * 0.55))
	_poly(cap, col.lerp(Color.WHITE, 0.15 * g), 2)
	for k in 4:
		draw_circle(base + Vector2(-s * 0.4 + k * s * 0.27, -s * (0.95 + 0.12 * (k % 2))), s * 0.07, Color(1, 1, 1, 0.85), true, -1.0, false)


func _life_ring(c: Vector2, s: float) -> void:
	draw_arc(c, s, 0, TAU, 24, INK, s * 0.55, false)
	for k in 4:
		draw_arc(c, s, k * PI / 2, k * PI / 2 + PI / 2, 8, Color("#d9534f") if k % 2 == 0 else Color("#fffaf0"), s * 0.45, false)


func _shell_jar(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.8, s * 0.15)
	_box(Rect2(base + Vector2(-s * 0.55, -s * 1.1), Vector2(s * 1.1, s * 1.1)), Color(0.85, 0.95, 1.0, 0.6), 2)
	_starfish(base + Vector2(-s * 0.2, -s * 0.3), s * 0.25, Color("#f2994a"))
	_ellipse(base + Vector2(s * 0.2, -s * 0.35), Vector2(s * 0.22, s * 0.18), Color("#f7c1cc"), 1)
	_ellipse(base + Vector2(0, -s * 0.7), Vector2(s * 0.2, s * 0.15), Color("#fff3dc"), 1)
	_box(Rect2(base + Vector2(-s * 0.6, -s * 1.25), Vector2(s * 1.2, s * 0.18)), WOOD_L, 1.5)


func _starfish(c: Vector2, s: float, col: Color) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := -PI / 2 + k * PI / 5
		pts.append(c + Vector2(cos(a), sin(a)) * (s if k % 2 == 0 else s * 0.45))
	_poly(pts, col, 1.5)


func _sandcastle(base: Vector2, s: float) -> void:
	_box(Rect2(base + Vector2(-s, -s * 0.8), Vector2(s * 2, s * 0.8)), Color("#e8c98a"), 2)
	for k in 3:
		_box(Rect2(base + Vector2(-s + k * s * 0.75, -s * 1.3), Vector2(s * 0.5, s * 0.5)), Color("#efd49a"), 1.5)
	draw_line(base + Vector2(0, -s * 1.3), base + Vector2(0, -s * 1.8), INK, 1.5, false)
	AADraw.poly(self,PackedVector2Array([base + Vector2(0, -s * 1.8), base + Vector2(s * 0.35, -s * 1.7), base + Vector2(0, -s * 1.6)]), Color("#d9534f"))


func _beach_umbrella(base: Vector2, hh: float) -> void:
	_shadow(base + Vector2(hh * 0.2, 0), hh * 0.6, hh * 0.08)
	draw_line(base, base + Vector2(-hh * 0.1, -hh), INK, 4, false)
	var top := base + Vector2(-hh * 0.1, -hh)
	for k in 6:
		var a0 := PI + k * PI / 6
		var a1 := PI + (k + 1) * PI / 6
		_poly(PackedVector2Array([top, top + Vector2(cos(a0) * hh * 0.6, sin(a0) * hh * 0.35), top + Vector2(cos(a1) * hh * 0.6, sin(a1) * hh * 0.35)]), Color("#e8735a") if k % 2 == 0 else Color("#fffaf0"), 1.5)
	_ellipse(base + Vector2(hh * 0.35, -hh * 0.05), Vector2(hh * 0.3, hh * 0.08), Color("#6baed6"), 1.5)


func _crab(c: Vector2, s: float) -> void:
	_ellipse(c, Vector2(s, s * 0.65), Color("#e8735a"), 2)
	for side in [-1.0, 1.0]:
		draw_circle(c + Vector2(side * s * 1.3, -s * 0.5), s * 0.35, Color("#e8735a"), true, -1.0, false)
		for k in 3:
			draw_line(c + Vector2(side * s * 0.7, s * 0.2 + k * 3), c + Vector2(side * s * 1.3, s * 0.6 + k * 3), INK, 2, false)
		draw_line(c + Vector2(side * s * 0.3, -s * 0.5), c + Vector2(side * s * 0.35, -s * 0.9), INK, 2, false)
		draw_circle(c + Vector2(side * s * 0.35, -s * 0.95), maxf(1.8, s * 0.12), INK, true, -1.0, false)


func _seagulls(w: float, h: float) -> void:
	for k in 3:
		var c := Vector2(fmod(k * 230.0 + _t * (18.0 + k * 5.0), w + 60.0) - 30.0, h * (0.12 + 0.07 * k))
		var f := sin(_t * 5.0 + k) * 4.0
		draw_polyline(PackedVector2Array([c + Vector2(-12, -2 - f), c + Vector2(-5, 2), c, c + Vector2(5, 2), c + Vector2(12, -2 - f)]), INK, 2, false)


# ---------- 甜點派對 ----------

func pc_sprinkle(k: int) -> Color:
	return [Color("#f2a7c3"), Color("#bfe6d4"), Color("#fff1a8"), Color("#c9b8f0"), Color("#6baed6")][k % 5]


func _balloons(base: Vector2, s: float) -> void:
	var cols := [Color("#f2a7c3"), Color("#6baed6"), Color("#fff1a8")]
	for k in 3:
		var c := base + Vector2((k - 1) * s * 1.1, -s * 3.2 - (k % 2) * s * 0.8) + Vector2(sin(_t * 1.3 + k) * 3, 0)
		draw_line(base, c + Vector2(0, s * 0.9), Color(0.35, 0.23, 0.13, 0.6), 1.5, false)
		_ellipse(c, Vector2(s * 0.75, s * 0.9), cols[k], 2)
		draw_circle(c + Vector2(-s * 0.25, -s * 0.3), s * 0.15, Color(1, 1, 1, 0.7), true, -1.0, false)


func _cake(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.3, s * 0.18)
	_box(Rect2(base + Vector2(-s, -s * 0.8), Vector2(s * 2, s * 0.8)), Color("#f7c6d9"), 2)
	_box(Rect2(base + Vector2(-s * 0.65, -s * 1.45), Vector2(s * 1.3, s * 0.65)), Color("#fff3dc"), 2)
	for k in 6:
		draw_circle(base + Vector2(-s * 0.85 + k * s * 0.34, -s * 0.8), s * 0.12, Color("#fffaf0"), true, -1.0, false)
	for k in 3:
		var x := base.x - s * 0.4 + k * s * 0.4
		draw_rect(Rect2(x - 2, base.y - s * 1.75, 4, s * 0.3), [Color("#6baed6"), Color("#f2a7c3"), Color("#bfe6d4")][k])
		_ellipse(Vector2(x, base.y - s * 1.82), Vector2(2.5, 4.5 * (1.0 + 0.15 * sin(_t * 9.0 + k))), Color("#f6b73c"))
	draw_circle(base + Vector2(0, -s * 1.5), s * 0.14, Color("#d9534f"), true, -1.0, false)


func _lollipop(base: Vector2, hh: float, col: Color) -> void:
	draw_line(base, base + Vector2(0, -hh * 0.7), Color("#fffaf0"), 5, false)
	var c := base + Vector2(0, -hh * 0.85)
	var r := hh * 0.22
	draw_circle(c, r + 2, INK, true, -1.0, false)
	draw_circle(c, r, col, true, -1.0, false)
	var pts := PackedVector2Array()
	for k in 30:
		var a := k * 0.5 + _t * 0.5
		pts.append(c + Vector2(cos(a), sin(a)) * r * float(k) / 30.0)
	draw_polyline(pts, Color.WHITE, 2.5, false)


func _candy_cane(base: Vector2, hh: float) -> void:
	var top := base + Vector2(0, -hh)
	draw_line(base, top, INK, 8, false)
	draw_arc(top + Vector2(hh * 0.15, 0), hh * 0.15, PI, TAU, 10, INK, 8, false)
	draw_line(base, top, Color("#fffaf0"), 6, false)
	draw_arc(top + Vector2(hh * 0.15, 0), hh * 0.15, PI, TAU, 10, Color("#fffaf0"), 6, false)
	for k in 5:
		var y := base.y - hh * 0.15 - k * hh * 0.18
		draw_line(Vector2(base.x - 3, y + 3), Vector2(base.x + 3, y - 3), Color("#d9534f"), 3, false)


# ---------- 萬聖節／秋日／夏夜 的小物件 ----------

func _halloween_sky(r: Rect2) -> void:
	# 大大的滿月＋光暈＋月面坑洞，飄過的雲，閃爍的星星
	var mc := Vector2(r.size.x * 0.6, r.size.y * 0.3)
	var mr := r.size.y * 0.16
	_glow(mc, mr * 2.4, Color("#fff0c0"))
	draw_circle(mc, mr, Color("#fff1c9"), true, -1.0, false)
	draw_circle(mc + Vector2(-mr * 0.3, -mr * 0.2), mr * 0.18, Color("#f0dca8"), true, -1.0, false)
	draw_circle(mc + Vector2(mr * 0.35, mr * 0.25), mr * 0.13, Color("#f0dca8"), true, -1.0, false)
	draw_circle(mc + Vector2(mr * 0.1, -mr * 0.45), mr * 0.08, Color("#f0dca8"), true, -1.0, false)
	for k in 16:
		var p := Vector2(fmod(k * 97.0, r.size.x), fmod(k * 41.0, r.size.y * 0.55))
		draw_circle(p, 1.4 + 0.8 * sin(_t * 2.0 + k), Color(1, 0.95, 0.8, 0.8), true, -1.0, false)
	var cx := fmod(_t * 10.0, r.size.x + 160.0) - 80.0
	for k in 3:
		draw_circle(Vector2(cx + k * 22, mc.y + mr * 0.5 + (k % 2) * 4), 14 - (k % 2) * 3, Color(0.35, 0.25, 0.45, 0.55), true, -1.0, false)


func _summer_sky(r: Rect2) -> void:
	# 銀河帶＋滿天星星＋上弦月
	for k in 40:
		var f := float(k) / 40.0
		var p := Vector2(r.size.x * f, r.size.y * (0.55 - f * 0.45)) + Vector2(sin(k * 7.3) * 18, cos(k * 3.1) * 14)
		draw_circle(p, 16 + fmod(k * 7.0, 10.0), Color(0.7, 0.75, 1.0, 0.025), true, -1.0, false)
		draw_circle(p + Vector2(6, -3), 1.2, Color(1, 1, 1, 0.5), true, -1.0, false)
	for k in 50:
		var p := Vector2(fmod(k * 83.0, r.size.x), fmod(k * 37.0, r.size.y * 0.85))
		draw_circle(p, 1.2 + 0.7 * sin(_t * 1.5 + k * 1.3), Color(1, 1, 0.95, 0.85), true, -1.0, false)
	var mc := Vector2(r.size.x * 0.82, r.size.y * 0.22)
	draw_circle(mc, 15, Color("#fff4d0"), true, -1.0, false)
	draw_circle(mc + Vector2(-7, -3), 13, Color("#14254d").lerp(Color("#3d5a8a"), 0.2), true, -1.0, false)


func _maple(c: Vector2, s: float, col: Color, rot: float) -> void:
	var pts := PackedVector2Array()
	for k in 10:
		var a := rot - PI / 2 + k * TAU / 10
		pts.append(c + Vector2(cos(a), sin(a)) * (s if k % 2 == 0 else s * 0.45))
	AADraw.poly(self,pts, col)
	draw_line(c, c + Vector2(cos(rot + PI / 2), sin(rot + PI / 2)) * s * 0.9, col.darkened(0.3), maxf(1.0, s * 0.12), false)


func _falling_leaves(w: float, h: float, n: int) -> void:
	var cols := [Color("#e0863a"), Color("#c9522f"), Color("#f2b45a")]
	for k in n:
		var x := fmod(k * 131.0 + sin(_t * 1.2 + k) * 30.0 + _t * 8.0 + w, w)
		var y := fmod(k * 71.0 + _t * (22.0 + (k % 4) * 7.0), h)
		_maple(Vector2(x, y), 7.0, cols[k % 3], _t * 1.5 + k)


func _witch_hat(c: Vector2, s: float) -> void:
	_ellipse(c + Vector2(0, s * 0.1), Vector2(s * 0.9, s * 0.22), Color("#3a2a55"), 1.5)
	_poly(PackedVector2Array([c + Vector2(-s * 0.45, s * 0.05), c + Vector2(s * 0.45, s * 0.05), c + Vector2(s * 0.3, -s * 0.6), c + Vector2(s * 0.75, -s * 1.1), c + Vector2(-s * 0.05, -s * 0.7)]), Color("#3a2a55"), 1.5)
	draw_rect(Rect2(c + Vector2(-s * 0.42, -s * 0.12), Vector2(s * 0.84, s * 0.14)), Color("#f2994a"))


func _broom(base: Vector2, hh: float) -> void:
	var top := base + Vector2(hh * 0.18, -hh)
	draw_line(base + Vector2(0, -hh * 0.25), top, INK, 6, false)
	draw_line(base + Vector2(0, -hh * 0.25), top, Color("#a8754a"), 4, false)
	_poly(PackedVector2Array([base + Vector2(-hh * 0.02, -hh * 0.28), base + Vector2(hh * 0.06, -hh * 0.26), base + Vector2(hh * 0.12, 0), base + Vector2(-hh * 0.1, 0)]), Color("#e0b85a"), 1.5)
	draw_line(base + Vector2(-hh * 0.02, -hh * 0.22), base + Vector2(hh * 0.07, -hh * 0.21), Color("#8e6cc8"), 3, false)


func _cauldron(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.2, s * 0.2)
	var c := base + Vector2(0, -s * 0.75)
	# 冒泡的綠色魔藥
	for k in 3:
		var ph := fmod(_t * 0.7 + k * 0.33, 1.0)
		draw_circle(c + Vector2((k - 1) * s * 0.35, -s * 0.5 - ph * s * 1.2), s * 0.12 * (1.0 - ph) + 1.0, Color(0.6, 0.9, 0.4, 0.8 * (1.0 - ph)), true, -1.0, false)
	_ellipse(c, Vector2(s * 0.95, s * 0.8), Color("#2a2038"), 2)
	_ellipse(c + Vector2(0, -s * 0.55), Vector2(s * 0.8, s * 0.2), Color("#8dd45a"), 2)
	draw_line(c + Vector2(-s * 0.5, s * 0.7), c + Vector2(-s * 0.65, s * 0.95), Color("#2a2038"), 4, false)
	draw_line(c + Vector2(s * 0.5, s * 0.7), c + Vector2(s * 0.65, s * 0.95), Color("#2a2038"), 4, false)
	# 糖果
	draw_circle(c + Vector2(-s * 0.3, -s * 0.6), s * 0.12, Color("#e89ab8"), true, -1.0, false)
	draw_circle(c + Vector2(s * 0.25, -s * 0.62), s * 0.12, Color("#f5c84c"), true, -1.0, false)


func _candle(base: Vector2, hh: float) -> void:
	_box(Rect2(base.x - 5, base.y - hh, 10, hh), Color("#fff3dc"), 1.5)
	draw_line(Vector2(base.x + 2, base.y - hh), Vector2(base.x + 2, base.y - hh + 6), Color("#f0e0c0"), 3, false)
	var f := 1.0 + 0.2 * sin(_t * 9.0 + base.x)
	_glow(Vector2(base.x, base.y - hh - 6), 16, Color("#ffd27a"))
	_ellipse(Vector2(base.x, base.y - hh - 6), Vector2(3.5, 6.5 * f), Color("#f6b73c"))


func _apple_basket(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.1, s * 0.18)
	for k in 5:
		draw_circle(base + Vector2(-s * 0.6 + k * s * 0.3, -s * 0.75 - (k % 2) * s * 0.12), s * 0.22, Color("#d9534f") if k % 3 != 1 else Color("#8dbf5a"), true, -1.0, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.85, -s * 0.65), base + Vector2(s * 0.85, -s * 0.65), base + Vector2(s * 0.65, 0), base + Vector2(-s * 0.65, 0)]), Color("#c9934f"), 2)
	for k in 3:
		draw_line(base + Vector2(-s * 0.8 + k * 0.05 * s, -s * 0.45 + k * s * 0.2), base + Vector2(s * 0.8 - k * 0.05 * s, -s * 0.45 + k * s * 0.2), Color("#a8754a"), 2, false)
	draw_arc(base + Vector2(0, -s * 0.65), s * 0.7, PI, TAU, 14, INK, 3, false)


func _hay(c: Vector2, s: float) -> void:
	_shadow(c + Vector2(0, s * 0.6), s * 1.4, s * 0.2)
	_box(Rect2(c + Vector2(-s * 1.2, -s * 0.6), Vector2(s * 2.4, s * 1.2)), Color("#e8c45a"), 2)
	for k in 6:
		draw_line(c + Vector2(-s * 1.1 + k * s * 0.42, -s * 0.5), c + Vector2(-s * 1.0 + k * s * 0.42, s * 0.5), Color("#c9a23a"), 1.5, false)
	draw_line(c + Vector2(-s * 0.5, -s * 0.6), c + Vector2(-s * 0.5, s * 0.6), Color("#a8754a"), 3, false)
	draw_line(c + Vector2(s * 0.5, -s * 0.6), c + Vector2(s * 0.5, s * 0.6), Color("#a8754a"), 3, false)


func _mushroom(base: Vector2, s: float) -> void:
	_box(Rect2(base.x - s * 0.25, base.y - s * 0.8, s * 0.5, s * 0.8), Color("#fff3dc"), 1.5)
	var cap := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12
		cap.append(base + Vector2(0, -s * 0.75) + Vector2(cos(a) * s * 0.75, sin(a) * s * 0.6))
	_poly(cap, Color("#d9534f"), 1.5)
	draw_circle(base + Vector2(-s * 0.3, -s * 1.0), s * 0.1, Color.WHITE, true, -1.0, false)
	draw_circle(base + Vector2(s * 0.2, -s * 1.15), s * 0.08, Color.WHITE, true, -1.0, false)


func _wind_chime(top: Vector2, hh: float) -> void:
	draw_line(top, top + Vector2(0, hh * 0.3), INK, 1.5, false)
	var c := top + Vector2(0, hh * 0.45)
	var bell := PackedVector2Array()
	for k in 13:
		var a := PI + k * PI / 12
		bell.append(c + Vector2(cos(a) * hh * 0.18, sin(a) * hh * 0.18))
	bell.append(c + Vector2(hh * 0.18, hh * 0.05))
	bell.append(c + Vector2(-hh * 0.18, hh * 0.05))
	_poly(bell, Color(0.75, 0.9, 1.0, 0.85), 1.5)
	draw_circle(c + Vector2(-hh * 0.06, -hh * 0.06), hh * 0.03, Color("#e8735a"), true, -1.0, false)
	var sw := sin(_t * 2.2) * hh * 0.12
	var tail := c + Vector2(sw, hh * 0.45)
	draw_line(c + Vector2(0, hh * 0.05), tail, INK, 1, false)
	_poly(PackedVector2Array([tail, tail + Vector2(hh * 0.1, hh * 0.02), tail + Vector2(hh * 0.08, hh * 0.3), tail + Vector2(-hh * 0.08, hh * 0.28)]), Color("#fffaf0"), 1)


func _watermelon(c: Vector2, s: float) -> void:
	_shadow(c + Vector2(0, s * 0.8), s * 1.1, s * 0.2)
	_ellipse(c, Vector2(s * 1.05, s * 0.85), Color("#3f8f48"), 2)
	for k in 4:
		draw_arc(c + Vector2((k - 1.5) * s * 0.4, 0), s * 0.75, -PI * 0.4, PI * 0.4, 8, Color("#2c6a34"), 2, false)


func _watermelon_plate(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.2, s * 0.18)
	_ellipse(base + Vector2(0, -s * 0.1), Vector2(s * 1.1, s * 0.25), Color("#fffaf0"), 1.5)
	for k in 3:
		var p := base + Vector2((k - 1) * s * 0.55, -s * 0.25)
		var wedge := PackedVector2Array([p + Vector2(-s * 0.3, 0), p + Vector2(s * 0.3, 0), p + Vector2(0, -s * 0.55)])
		_poly(PackedVector2Array([p + Vector2(-s * 0.34, 0.0), p + Vector2(s * 0.34, 0.0), p + Vector2(0, -s * 0.6)]), Color("#3f8f48"), 1.5)
		AADraw.poly(self,wedge, Color("#e8535f"))
		draw_circle(p + Vector2(-s * 0.08, -s * 0.2), 1.8, INK, true, -1.0, false)
		draw_circle(p + Vector2(s * 0.08, -s * 0.25), 1.8, INK, true, -1.0, false)


func _fireflies(r: Rect2, n: int, tint: Color = Color(0.9, 1.0, 0.55)) -> void:
	for k in n:
		var p := r.position + Vector2(fmod(k * 97.0 + sin(_t * 0.6 + k) * 40.0 + r.size.x, r.size.x), fmod(k * 59.0 + cos(_t * 0.5 + k * 1.7) * 26.0 + r.size.y, r.size.y))
		var on := 0.5 + 0.5 * sin(_t * 2.5 + k * 2.1)
		draw_circle(p, 9, Color(tint.r, tint.g, tint.b, 0.15 * on), true, -1.0, false)
		draw_circle(p, 3, Color(tint.r, tint.g, tint.b, 0.4 + 0.6 * on), true, -1.0, false)


func _boo_sign(base: Vector2, hh: float) -> void:
	_box(Rect2(base.x - 4, base.y - hh, 8, hh), WOOD_D, 1.5)
	var board := Rect2(base.x - hh * 0.55, base.y - hh * 1.05, hh * 1.1, hh * 0.45)
	_box(board, WOOD_L, 2)
	draw_string(Ui.font(), Vector2(board.position.x, board.get_center().y + hh * 0.12), "BOO!", HORIZONTAL_ALIGNMENT_CENTER, board.size.x, int(hh * 0.3), Color("#8e3a2a"))


# ================= 商店預覽 =================

func _draw_solo() -> void:
	var w := size.x
	var h := size.y
	if solo.begins_with("pet_"):
		_sky(Rect2(0, 0, w, h * 0.6), false)
		_grass(Rect2(0, h * 0.6, w, h * 0.4))
		var Critters = load("res://scripts/ui/critters.gd")
		var kind: String = PET_KIND.get(solo, "fox")
		PixelPets.crown = solo.begins_with("pet_boss_")
		if kind in EXTRA_KINDS:
			Critters.draw_extra(self, kind, Vector2(w * 0.5, h * 0.9), h * 0.3, _t, 1.0, not kind in GORILLA_KINDS)
		else:
			Critters.draw(self, kind, Vector2(w * 0.5 + sin(_t * 0.6) * w * 0.15, h * 0.9), h * 0.3, _t, 1.0 if cos(_t * 0.6) > 0 else -1.0, true)
		PixelPets.crown = false
		return
	var ar := String(CabinItems.find(solo).get("area", "in"))
	if ar in ["attic", "tree", "boat"]:
		var keep := owned
		owned = [solo]
		_draw_exp(ar)
		owned = keep
		return
	if String(CabinItems.find(solo).get("area", "in")) == "out":
		_sky(Rect2(0, 0, w, h * 0.62), solo == "lanterns")
		_grass(Rect2(0, h * 0.62, w, h * 0.38))
	else:
		_wall(Rect2(0, 0, w, h * 0.7))
		_floor(Rect2(0, h * 0.7, w, h * 0.3))
	match solo:
		"window": _window(Rect2(w * 0.32, h * 0.22, w * 0.36, h * 0.38))
		"clock": _clock(Vector2(w * 0.5, h * 0.3), h * 0.12)
		"frame": _frame(Rect2(w * 0.32, h * 0.14, w * 0.36, h * 0.52))
		"fireplace": _fireplace(Rect2(w * 0.28, h * 0.34, w * 0.44, h * 0.54))
		"bookshelf": _bookshelf(Rect2(w * 0.32, h * 0.16, w * 0.36, h * 0.76))
		"bed": _bed(Rect2(w * 0.12, h * 0.56, w * 0.76, h * 0.26))
		"rug": _rug(Vector2(w * 0.5, h * 0.72), Vector2(w * 0.34, h * 0.18))
		"table": _table(Rect2(w * 0.24, h * 0.5, w * 0.52, h * 0.38))
		"lamp": _lamp(Vector2(w * 0.5, h * 0.88), h * 0.7)
		"chair": _chair(Rect2(w * 0.38, h * 0.14, w * 0.26, h * 0.76))
		"plant": _plant(Vector2(w * 0.5, h * 0.92), h * 0.4)
		"cat": _cat(Vector2(w * 0.42, h * 0.66), h * 0.17)
		"flowers": _flowers(Rect2(w * 0.12, h * 0.62, w * 0.76, h * 0.22))
		"fence": _fence(w * 0.05, w * 0.95, h * 0.84, h * 0.42)
		"mailbox": _mailbox(Vector2(w * 0.5, h * 0.9), h * 0.7)
		"logs": _logs(Vector2(w * 0.5, h * 0.78), w * 0.3)
		"tree": _tree(Vector2(w * 0.5, h * 0.95), h * 0.9)
		"lanterns": _lanterns(Vector2(w * 0.02, h * 0.16), Vector2(w * 0.98, h * 0.16))
		"campfire": _campfire(Vector2(w * 0.5, h * 0.8), h * 0.15)
		"pond": _pond(Vector2(w * 0.5, h * 0.76), Vector2(w * 0.34, h * 0.15))
		"tent": _tent(Vector2(w * 0.5, h * 0.88), w * 0.28, h * 0.56)
		"dog": _dog(Vector2(w * 0.5, h * 0.7), h * 0.16)
		"musicbox": _musicbox(Vector2(w * 0.45, h * 0.88), h * 0.2)
		"bottle": _bottle(Vector2(w * 0.45, h * 0.85), h * 0.22)
		"fish_trophy": _fish_trophy(Vector2(w * 0.5, h * 0.4), h * 0.16)
		"anchor": _anchor_deco(Vector2(w * 0.5, h * 0.95), h * 0.25)
		"fest_sakura_lantern": _stone_lantern(Vector2(w * 0.5, h * 0.95), h * 0.28, Color("#f7b6cc"))
		"fest_sakura_bonsai": _bonsai(Vector2(w * 0.5, h * 0.92), h * 0.3)
		"fest_goldfish_lantern": _goldfish_lantern(Vector2(w * 0.5, h * 0.3), h * 0.2)
		"fest_summer_fan": _summer_fan(Vector2(w * 0.5, h * 0.42), h * 0.24)
		"fest_scarecrow": _scarecrow(Vector2(w * 0.5, h * 0.95), h * 0.3)
		"fest_harvest_basket": _harvest_basket(Vector2(w * 0.5, h * 0.9), h * 0.25)
		"fest_snow_lantern": _snow_lantern(Vector2(w * 0.5, h * 0.92), h * 0.24)
		"fest_snowglobe": _snowglobe(Vector2(w * 0.5, h * 0.9), h * 0.22)
		"exp_mushroom_lamp": _mushroom_lamp(Vector2(w * 0.5, h * 0.9), h * 0.25)
		"exp_star_hourglass": _star_hourglass(Vector2(w * 0.5, h * 0.92), h * 0.25)
		"exp_owl_totem": _owl_totem(Vector2(w * 0.5, h * 0.95), h * 0.28)
		"pass_aurora_jar": _aurora_jar(Vector2(w * 0.5, h * 0.88), h * 0.25)
		"pass_moon_chime": _moon_chime(Vector2(w * 0.5, h * 0.1), h * 0.22)
		"pass_wishing_well": _wishing_well(Vector2(w * 0.5, h * 0.95), h * 0.22)
		"pass_fox_statue": _fox_statue(Vector2(w * 0.5, h * 0.95), h * 0.25)
		"dev_statue": _dev_statue(Vector2(w * 0.5, h * 0.95), h * 0.25)
		"pass_windmill": _windmill(Vector2(w * 0.5, h * 0.95), h * 0.22)
		"code_motorbike": _motorbike(Vector2(w * 0.5, h * 0.85), h * 0.2)
		"code_stone_grandpa": _stone_grandpa(Vector2(w * 0.5, h * 0.95), h * 0.25)


# ================= 2026-11-23：季節與天氣（原本樣子的小屋才套用） =================

## 目前的「外觀」：玩家選的主題優先，沒有主題時用季節（autumn_s / winter_s）
func _look() -> String:
	if cabin_theme != "":
		return cabin_theme
	match season:
		"autumn":
			return "autumn_s"
		"winter":
			return "winter_s"
	return ""


func _is_snowy() -> bool:
	return cabin_theme == "xmas" or (cabin_theme == "" and season == "winter")


func _weather() -> String:
	return weather if cabin_theme == "" else ""


## 窗外／屋外的天氣粒子
func _weather_fx(r: Rect2, n: int) -> void:
	match _weather():
		"rain":
			for k in n:
				var rx := fmod(k * 23.0 + _t * 30.0, r.size.x)
				var ry := fmod(k * 41.0 + _t * 300.0, r.size.y)
				draw_line(r.position + Vector2(rx, ry), r.position + Vector2(rx - 2, ry + 9), Color(1, 1, 1, 0.6), 1.2, false)
		"snow":
			for k in n:
				var fx := fmod(k * 29.0 + sin(_t + k) * 6.0 + r.size.x, r.size.x)
				var fy2 := fmod(k * 17.0 + _t * (22.0 + (k % 4) * 6.0), r.size.y)
				draw_circle(r.position + Vector2(fx, fy2), 1.6 + k % 2, Color.WHITE, true, -1.0, false)


## 春天：山坡上的櫻花點點
func _spring_blossoms(w: float, gy: float) -> void:
	if cabin_theme != "" or season != "spring":
		return
	for k in 26:
		var p := Vector2(fmod(k * 61.0, w), gy - 8 - fmod(k * 23.0, 46.0))
		draw_circle(p, 4.0, Color("#f7c6d9"), true, -1.0, false)
		draw_circle(p + Vector2(3, 2), 3.0, Color("#fbe0ea"), true, -1.0, false)


# ================= 主題家具套組：床單、地毯、椅墊、窗簾跟著主題換 =================

const FSETS := {
	"sweets": {"quilt": ["#f7a8c8", "#a8dcc4", "#fde68a", "#c9b3ec"], "rug": ["#f7a8c8", "#fff0e0", "#a8dcc4", "#fde68a"], "curtain": "#f7a8c8", "cushion": "#a8dcc4"},
	"halloween": {"quilt": ["#8e5ac8", "#f2994a", "#3b2f52", "#f5c84c"], "rug": ["#3b2f52", "#f2994a", "#8e5ac8", "#2a2140"], "curtain": "#6b3fa0", "cushion": "#f2994a"},
	"sakura": {"quilt": ["#f7c6d9", "#fbe0ea", "#e89ab8", "#fff6f8"], "rug": ["#e89ab8", "#fbe0ea", "#f7c6d9", "#fff6f8"], "curtain": "#f2a7c3", "cushion": "#fbe0ea"},
	"xmas": {"quilt": ["#c94a3a", "#3f8a5c", "#fffaf0", "#c94a3a"], "rug": ["#c94a3a", "#fffaf0", "#3f8a5c", "#fffaf0"], "curtain": "#3f8a5c", "cushion": "#c94a3a"},
	"autumn": {"quilt": ["#c9622f", "#e0953a", "#8b5a3c", "#e8c14a"], "rug": ["#a3683a", "#e0953a", "#c9622f", "#f5e6c8"], "curtain": "#c9622f", "cushion": "#e8c14a"},
	"summer": {"quilt": ["#2c4a8a", "#6baed6", "#f5c84c", "#3fa34d"], "rug": ["#2c4a8a", "#6baed6", "#f5c84c", "#e8f4fb"], "curtain": "#2c4a8a", "cushion": "#e5484d"},
	"picnic": {"quilt": ["#e5484d", "#fffaf0", "#e5484d", "#fffaf0"], "rug": ["#e5484d", "#fffaf0", "#e5484d", "#fffaf0"], "curtain": "#e5484d", "cushion": "#f2994a"},
	"farm": {"quilt": ["#c9a227", "#8b5a3c", "#f4f1ea", "#a8d47a"], "rug": ["#8b5a3c", "#e8d4a0", "#c9a227", "#f4f1ea"], "curtain": "#b5523b", "cushion": "#e8d4a0"},
	"rainy": {"quilt": ["#6f8fb0", "#a9bdd1", "#f5c84c", "#dbe4ee"], "rug": ["#6f8fb0", "#dbe4ee", "#a9bdd1", "#f5c84c"], "curtain": "#6f8fb0", "cushion": "#f5c84c"},
	"balloon": {"quilt": ["#e5484d", "#f5c84c", "#3b7ddd", "#3fa34d"], "rug": ["#e5484d", "#f5c84c", "#3b7ddd", "#fffaf0"], "curtain": "#f2994a", "cushion": "#3b7ddd"},
	"mushroom": {"quilt": ["#2f7a6a", "#5fb8a0", "#e5484d", "#f4f1ea"], "rug": ["#264d40", "#5fb8a0", "#e5484d", "#f4f1ea"], "curtain": "#2f5a4c", "cushion": "#e5484d"},
	# 2026-11-25 補上：原本沒有沙漠的花色，買了套組卻什麼都沒變
	"desert": {"quilt": ["#d9824a", "#f2d49b", "#3fa3a0", "#e8b04a"], "rug": ["#b5523b", "#f2d49b", "#3fa3a0", "#e8b04a"], "curtain": "#d9824a", "cushion": "#3fa3a0"},
	"beach": {"quilt": ["#3b7ddd", "#fffaf0", "#3b7ddd", "#fffaf0"], "rug": ["#4fa8d8", "#f2dca8", "#fffaf0", "#f2994a"], "curtain": "#4fa8d8", "cushion": "#f2dca8"},
}


## 有買這個主題的家具套組、而且主題正在使用中，才回傳花色
func _fset() -> Dictionary:
	if cabin_theme == "" or not ("set_" + cabin_theme) in sets:
		return {}
	return FSETS.get(cabin_theme, {})


func _fs_cols(key: String, fallback: Array) -> Array:
	var fs := _fset()
	if not fs.has(key):
		return fallback
	var out := []
	for h in fs[key]:
		out.append(Color(String(h)))
	return out


func _fs_col(key: String, fallback: Color) -> Color:
	var fs := _fset()
	return Color(String(fs[key])) if fs.has(key) else fallback


# ================= 新家具：音樂盒、只能釣到的稀有家具 =================

func _musicbox(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.7, 5)
	_box(Rect2(base + Vector2(-s * 0.6, -s * 0.55), Vector2(s * 1.2, s * 0.55)), Color("#c0563f"))
	draw_rect(Rect2(base + Vector2(-s * 0.6, -s * 0.36), Vector2(s * 1.2, s * 0.08)), Color("#f5c84c"))
	# 打開的蓋子＋轉圈的小舞者
	_poly(PackedVector2Array([base + Vector2(-s * 0.6, -s * 0.55), base + Vector2(s * 0.6, -s * 0.55), base + Vector2(s * 0.5, -s * 1.15), base + Vector2(-s * 0.7, -s * 1.15)]), Color("#a8473a"), 2)
	var sway := sin(_t * 3.0) * s * 0.12
	var d := base + Vector2(sway, -s * 0.62)
	draw_line(d, d + Vector2(0, -s * 0.3), INK, 2, false)
	AADraw.poly(self,PackedVector2Array([d + Vector2(-s * 0.18, -s * 0.05), d + Vector2(s * 0.18, -s * 0.05), d + Vector2(0, -s * 0.28)]), Color("#f48fb1"))
	draw_circle(d + Vector2(0, -s * 0.36), s * 0.08, Color("#fde0c8"), true, -1.0, false)
	# 飄出的音符
	for k in 2:
		var ph := fmod(_t * 0.6 + k * 0.5, 1.0)
		var np := base + Vector2(s * (0.7 + ph * 0.4), -s * (0.8 + ph * 0.8))
		draw_circle(np, s * 0.08, Color(0.35, 0.23, 0.13, 1.0 - ph), true, -1.0, false)
		draw_line(np + Vector2(s * 0.07, 0), np + Vector2(s * 0.07, -s * 0.25), Color(0.35, 0.23, 0.13, 1.0 - ph), 2, false)


func _bottle(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.6, 4)
	var b := Rect2(base + Vector2(-s * 0.55, -s * 0.5), Vector2(s * 1.0, s * 0.5))
	draw_rect(b, Color(0.6, 0.85, 0.75, 0.7))
	draw_rect(Rect2(b.end.x, b.position.y + b.size.y * 0.25, s * 0.3, b.size.y * 0.5), Color(0.6, 0.85, 0.75, 0.7))
	draw_rect(Rect2(b.end.x + s * 0.3, b.position.y + b.size.y * 0.28, s * 0.12, b.size.y * 0.44), Color("#8b5a3c"))
	draw_rect(b, INK, false, 2)
	# 捲起來的信
	draw_rect(Rect2(b.position + Vector2(s * 0.2, s * 0.14), Vector2(s * 0.55, s * 0.22)), Color("#f5e6c8"))
	draw_line(b.position + Vector2(s * 0.45, s * 0.14), b.position + Vector2(s * 0.45, s * 0.36), Color("#c0563f"), 2, false)
	draw_line(b.position + Vector2(s * 0.1, s * 0.08), b.position + Vector2(s * 0.4, s * 0.08), Color(1, 1, 1, 0.7), 2, false)


func _fish_trophy(c: Vector2, s: float) -> void:
	_box(Rect2(c + Vector2(-s, -s * 0.55), Vector2(s * 2.0, s * 1.1)), WOOD_D)
	var body := c + Vector2(-s * 0.1, 0)
	_ellipse(body, Vector2(s * 0.6, s * 0.3), Color("#f2b13a"), 2)
	_poly(PackedVector2Array([body + Vector2(s * 0.5, 0), body + Vector2(s * 0.85, -s * 0.28), body + Vector2(s * 0.85, s * 0.28)]), Color("#f2b13a"), 2)
	draw_circle(body + Vector2(-s * 0.35, -s * 0.06), s * 0.06, INK, true, -1.0, false)
	draw_line(body + Vector2(-s * 0.1, -s * 0.25), body + Vector2(-s * 0.1, s * 0.25), Color("#e08a1a"), 2, false)
	if fmod(_t, 3.0) < 0.3:
		draw_circle(body + Vector2(s * 0.1, -s * 0.1), s * 0.08, Color(1, 1, 1, 0.8), true, -1.0, false)


func _anchor_deco(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.6, 5)
	var col := Color("#6f7680")
	draw_line(base + Vector2(0, -s * 1.4), base + Vector2(0, -s * 0.1), INK, s * 0.2, false)
	draw_line(base + Vector2(0, -s * 1.4), base + Vector2(0, -s * 0.1), col, s * 0.13, false)
	draw_line(base + Vector2(-s * 0.4, -s * 1.1), base + Vector2(s * 0.4, -s * 1.1), col, s * 0.12, false)
	draw_arc(base + Vector2(0, -s * 0.5), s * 0.5, 0.15, PI - 0.15, 14, INK, s * 0.2, false)
	draw_arc(base + Vector2(0, -s * 0.5), s * 0.5, 0.15, PI - 0.15, 14, col, s * 0.12, false)
	draw_circle(base + Vector2(0, -s * 1.55), s * 0.16, INK, true, -1.0, false)
	draw_circle(base + Vector2(0, -s * 1.55), s * 0.1, Color("#c9a227"), true, -1.0, false)
	# 生鏽與藤壺
	draw_circle(base + Vector2(s * 0.3, -s * 0.2), s * 0.06, Color("#a8754a"), true, -1.0, false)
	draw_circle(base + Vector2(-s * 0.05, -s * 0.8), s * 0.05, Color("#f4f1ea"), true, -1.0, false)


# ================= 寵物：在屋內外走動 =================

## 寵物 id → 畫哪種動物
const PET_KIND := {"pet_fox": "fox", "pet_rabbit": "rabbit", "pet_owl": "owl", "pet_hedgehog": "hedgehog",
	"pet_orangecat": "cat_orange", "pet_calico": "calico", "pet_shiba": "shiba", "pet_tiger": "tiger",
	"pet_bluesheep": "bluesheep", "pet_gorilla": "gorilla", "pet_medjed": "medjed", "pet_lop": "lop",
	"pet_snowfox": "snowfox", "pet_sakurabunny": "sakurabunny",
	# 頭目夥伴（2026-11-27）：跟頭目同一種動物，畫的時候多戴一頂小皇冠（PixelPets.crown）
	"pet_boss_cat_orange": "cat_orange", "pet_boss_squirrel": "squirrel", "pet_boss_shiba": "shiba", "pet_boss_fox": "fox",
	"pet_boss_lop": "lop", "pet_boss_hedgehog": "hedgehog", "pet_boss_calico": "calico", "pet_boss_tiger": "tiger",
	"pet_boss_dog": "dog", "pet_boss_owl": "owl", "pet_boss_snowfox": "snowfox", "pet_boss_gorilla": "gorilla",
	"pet_boss_bluesheep": "bluesheep", "pet_boss_rabbit": "rabbit",
	# 第 8～10 章（2026-11-29）
	"pet_boss_frog": "frog", "pet_boss_pig": "pig", "pet_boss_bat": "bat",
	"pet_boss_deer": "deer", "pet_boss_penguin": "penguin", "pet_boss_dragon": "dragon"}
## 用 draw_extra 畫的（兌換碼夥伴）
const EXTRA_KINDS := ["cat_orange", "calico", "shiba", "tiger", "bluesheep", "gorilla", "medjed", "frog", "pig", "bat", "deer", "penguin", "dragon"]
const OWL_KINDS := ["owl"]  # 停在高處、偶爾飛一圈
const GORILLA_KINDS := ["gorilla"]  # 不走路，原地跳舞


## 這隻寵物現在在屋內還是屋外（每 90 秒換一次，每隻錯開）
func pet_area(i: int) -> String:
	var slot := int(Time.get_unix_time_from_system() / 90.0)
	return "in" if (slot + i) % 2 == 0 else "out"


const PET_SCALE := 1.5  # 動物統一放大（2026-11-23 開發者要求 1.5 倍；人物大小不變）


func _draw_pets(where: String, y0: float, y1: float, s: float) -> void:
	_draw_people(y0, y1, s)
	_pet_rects = {}
	s *= PET_SCALE
	var Critters = load("res://scripts/ui/critters.gd")
	var w := size.x
	var glow := cabin_theme in NIGHT_THEMES
	var wr := walk_range(0.12, 0.88, y0, y1)
	for i in pets.size():
		var id := String(pets[i])
		if not PET_KIND.has(id):
			continue
		var kind: String = PET_KIND[id]
		PixelPets.crown = id.begins_with("pet_boss_")
		if kind in GORILLA_KINDS:
			if where == "in":
				continue  # 跳舞猩猩一直待在門口（主頁、屋外）
		elif where in ["in", "out"] and pet_area(i) != where:
			continue
		var sp := 0.25 + i * 0.07
		var ph := _t * sp + i * 1.9
		var x := w * ((wr.x + wr.y) * 0.5 + (wr.y - wr.x) * 0.5 * sin(ph))
		var vx := cos(ph)
		var face := 1.0 if vx >= 0.0 else -1.0
		var moving := absf(vx) > 0.25 and fmod(_t + i * 3.0, 11.0) < 8.0
		if not moving:
			x = w * ((wr.x + wr.y) * 0.5 + (wr.y - wr.x) * 0.5 * sin(ph))
		var y := lerpf(y0, y1, 0.5 + 0.5 * sin(i * 2.3))
		var hop := 0.0
		if _pet_hop.has(id):
			var dt := _t - float(_pet_hop[id])
			if dt >= 0.0 and dt < 0.45:
				hop = -sin(dt / 0.45 * PI) * s * 0.55
			else:
				_pet_hop.erase(id)
		var dp := Vector2(x, y + hop)
		var hit_s := s
		if kind in OWL_KINDS:
			# 貓頭鷹停在書櫃／大樹上，偶爾飛一圈
			var fly := fmod(_t + i * 4.0, 14.0) < 2.0
			var perch := Vector2(w * 0.12, size.y * 0.47) if where == "in" else Vector2(w * 0.92, size.y * 0.3)
			if not where in ["in", "out"]:
				perch = Vector2(w * 0.82, y)  # 擴建與風景：站在地上
			dp = perch + Vector2(0, hop)
			if fly:
				var a := fmod(_t + i * 4.0, 14.0) / 2.0 * TAU
				dp += Vector2(sin(a) * w * 0.2, -absf(sin(a * 0.5)) * size.y * 0.15)
			Critters.draw(self, kind, dp, s * 0.8, _t, 1.0, false, glow)
		elif kind in GORILLA_KINDS:
			# 猩猩不走路：在畫面左邊原地轉圈跳舞
			dp = Vector2(w * (0.1 + 0.04 * float(i % 3)), y + hop)
			Critters.draw_extra(self, kind, dp, s * 1.1, _t, face, false)  # 2026-11-23 開發者要求移到左邊
		elif kind in EXTRA_KINDS:
			Critters.draw_extra(self, kind, dp, s, _t, face, moving)
		else:
			Critters.draw(self, kind, dp, s, _t, face, moving, glow)
		_pet_rects[id] = Rect2(dp - Vector2(hit_s, hit_s * 1.4), Vector2(hit_s * 2.0, hit_s * 1.8))
	PixelPets.crown = false


# ================= 小屋擴建：閣樓、樹屋、湖邊船屋 =================

func _draw_exp(a: String) -> void:
	match a:
		"attic":
			_draw_attic()
		"tree":
			_draw_treehouse()
		"boat":
			_draw_boathouse()
	if _count_area(a) == 0:
		_hint(TranslationServer.translate("新的空間，買家具來布置吧！"))


func _draw_attic() -> void:
	var w := size.x
	var h := size.y
	var fy := h * 0.7
	draw_rect(Rect2(0, 0, w, h), Color("#6e4529"))
	# 斜屋頂的兩面牆
	_poly(PackedVector2Array([Vector2(0, fy), Vector2(0, h * 0.35), Vector2(w * 0.5, 0), Vector2(w, h * 0.35), Vector2(w, fy)]), Color("#d6b285"), 0)
	for k in 8:
		var x := w * k / 8.0
		draw_line(Vector2(x, fy), Vector2(w * 0.5 + (x - w * 0.5) * 0.15, 0), Color("#c09468"), 2, false)
	draw_line(Vector2(0, h * 0.35), Vector2(w * 0.5, 0), WOOD_D, 10, false)
	draw_line(Vector2(w, h * 0.35), Vector2(w * 0.5, 0), WOOD_D, 10, false)
	# 天窗＋星空
	var sk := Rect2(w * 0.4, h * 0.1, w * 0.2, h * 0.2)
	draw_rect(sk, Color("#1f2a55"))
	for k in 8:
		draw_circle(sk.position + Vector2(fmod(k * 31.0, sk.size.x), fmod(k * 19.0, sk.size.y)), 1.5 + 0.6 * sin(_t * 2.0 + k), Color(1, 1, 0.85, 0.9), true, -1.0, false)
	_weather_fx(sk, 10)
	draw_rect(sk, WOOD_D, false, 6)
	draw_line(sk.position + Vector2(sk.size.x * 0.5, 0), sk.position + Vector2(sk.size.x * 0.5, sk.size.y), WOOD_D, 4, false)
	AADraw.poly(self,PackedVector2Array([sk.position + Vector2(0, sk.size.y), sk.end, Vector2(sk.end.x + w * 0.08, fy), Vector2(sk.position.x - w * 0.08, fy)]), Color(0.75, 0.8, 1.0, 0.12))
	_floor(Rect2(0, fy, w, h - fy))
	# 吊燈泡
	draw_line(Vector2(w * 0.25, h * 0.2), Vector2(w * 0.25, h * 0.36), INK, 2, false)
	_glow(Vector2(w * 0.25, h * 0.38), h * 0.12, Color("#ffe08a"))
	draw_circle(Vector2(w * 0.25, h * 0.38), 7, Color("#ffe08a"), true, -1.0, false)
	if _has("trunk"):
		var tr := Rect2(w * 0.06, fy - h * 0.04, w * 0.22, h * 0.16)
		_shadow(Vector2(tr.get_center().x, tr.end.y), tr.size.x * 0.55, 6)
		_box(tr, Color("#8e5a3a"))
		for f in [0.25, 0.75]:
			draw_rect(Rect2(tr.position.x + tr.size.x * f - 5, tr.position.y, 10, tr.size.y), Color("#5a3b22"))
		draw_rect(Rect2(tr.get_center().x - 7, tr.position.y + 6, 14, 12), Color("#c9a227"))
		_box(Rect2(tr.position + Vector2(18, -10), Vector2(26, 12)), Color("#e8735a"), 2)  # 皮箱上的舊帽子
	if _has("rocking"):
		var rc := Vector2(w * 0.78, fy + h * 0.12)
		var rock := sin(_t * 1.6) * 0.12
		var pts := []
		for p in [Vector2(-40, 0), Vector2(40, 0), Vector2(-30, -26), Vector2(30, -26), Vector2(-32, -80), Vector2(-24, -26)]:
			pts.append(rc + p.rotated(rock))
		draw_arc(rc + Vector2(0, -40).rotated(rock), 48, PI * 0.3 + rock, PI * 0.7 + rock, 14, WOOD_D, 6, false)
		draw_line(pts[2], pts[0], WOOD_D, 5, false)
		draw_line(pts[3], pts[1], WOOD_D, 5, false)
		_poly(PackedVector2Array([rc + Vector2(-34, -30).rotated(rock), rc + Vector2(34, -30).rotated(rock), rc + Vector2(30, -20).rotated(rock), rc + Vector2(-30, -20).rotated(rock)]), WOOD_L, 2)
		_poly(PackedVector2Array([rc + Vector2(-34, -30).rotated(rock), rc + Vector2(-26, -30).rotated(rock), rc + Vector2(-20, -88).rotated(rock), rc + Vector2(-30, -88).rotated(rock)]), WOOD, 2)
		_ellipse(rc + Vector2(0, -34).rotated(rock), Vector2(26, 6), Color("#6baed6"), 1.5)
	if _has("telescope"):
		var tb := Vector2(w * 0.5, fy + h * 0.06)
		for dx in [-26, 0, 26]:
			draw_line(tb + Vector2(0, -h * 0.16), tb + Vector2(dx, 0), INK, 4, false)
		var tube_a := tb + Vector2(-20, -h * 0.13)
		var tube_b := tb + Vector2(26, -h * 0.3)
		draw_line(tube_a, tube_b, INK, 18, false)
		draw_line(tube_a, tube_b, Color("#3b7ddd"), 13, false)
		draw_line(tube_b, tube_b + (tube_b - tube_a).normalized() * 10, Color("#c9a227"), 16, false)
	_draw_pets("attic", fy + h * 0.15, fy + h * 0.25, h * 0.08)


func _draw_treehouse() -> void:
	var w := size.x
	var h := size.y
	_sky(Rect2(0, 0, w, h), false)
	# 大樹：樹幹＋好幾團樹冠
	_poly(PackedVector2Array([Vector2(w * 0.42, h), Vector2(w * 0.46, h * 0.35), Vector2(w * 0.56, h * 0.35), Vector2(w * 0.6, h)]), WOOD_D, 3)
	for c in [Vector2(0.2, 0.2), Vector2(0.5, 0.1), Vector2(0.82, 0.22), Vector2(0.1, 0.45), Vector2(0.9, 0.5)]:
		_ellipse(Vector2(w * c.x, h * c.y), Vector2(w * 0.2, h * 0.17), Color("#5f9e48"), 3)
		_ellipse(Vector2(w * c.x - 10, h * c.y - 8), Vector2(w * 0.12, h * 0.09), Color("#7fbf5a"))
	# 平台＋小屋
	var py := h * 0.62
	_box(Rect2(w * 0.12, py, w * 0.76, 16), WOOD)
	var hut := Rect2(w * 0.32, py - h * 0.3, w * 0.36, h * 0.3)
	_box(hut, WOOD_L)
	for k in 4:
		draw_line(Vector2(hut.position.x, hut.position.y + k * hut.size.y / 4.0), Vector2(hut.end.x, hut.position.y + k * hut.size.y / 4.0), WOOD, 2, false)
	_poly(PackedVector2Array([hut.position + Vector2(-14, 0), Vector2(hut.get_center().x, hut.position.y - h * 0.14), Vector2(hut.end.x + 14, hut.position.y)]), Color("#5f9e48"), 3)
	_box(Rect2(hut.get_center().x - 18, hut.end.y - h * 0.18, 36, h * 0.18), Color("#6e4529"))
	# 欄杆
	for k in 10:
		var x := w * 0.13 + k * w * 0.083
		draw_line(Vector2(x, py), Vector2(x, py - 22), WOOD_D, 4, false)
	draw_line(Vector2(w * 0.12, py - 22), Vector2(w * 0.88, py - 22), WOOD_D, 4, false)
	# 繩梯
	for k in 6:
		var y := py + 16 + k * (h - py) / 6.0
		draw_line(Vector2(w * 0.7, y), Vector2(w * 0.78, y), WOOD_L, 4, false)
	draw_line(Vector2(w * 0.7, py + 16), Vector2(w * 0.7, h), Color("#d8b884"), 3, false)
	draw_line(Vector2(w * 0.78, py + 16), Vector2(w * 0.78, h), Color("#d8b884"), 3, false)
	_weather_fx(Rect2(0, 0, w, h), 30)
	if _has("hammock"):
		var a := Vector2(w * 0.06, py - h * 0.2)
		var b := Vector2(w * 0.3, py - h * 0.22)
		var sw := sin(_t * 1.4) * 8.0
		var pts := PackedVector2Array()
		for k in 11:
			var f := k / 10.0
			pts.append(a.lerp(b, f) + Vector2(sw * sin(f * PI), sin(f * PI) * 34.0))
		draw_polyline(pts, INK, 9, false)
		draw_polyline(pts, Color("#e8735a"), 6, false)
		for k in [2, 5, 8]:
			draw_line(pts[k], pts[k] + Vector2(0, -6), Color("#f5c84c"), 3, false)
	if _has("birdhouse"):
		var bh := Vector2(w * 0.86, h * 0.42)
		draw_line(bh + Vector2(-30, 14), bh + Vector2(20, 14), WOOD_D, 6, false)
		_box(Rect2(bh + Vector2(-16, -24), Vector2(32, 34)), Color("#6baed6"))
		_poly(PackedVector2Array([bh + Vector2(-22, -24), bh + Vector2(0, -44), bh + Vector2(22, -24)]), Color("#e8735a"), 2)
		draw_circle(bh + Vector2(0, -8), 6, INK, true, -1.0, false)
		var bob := sin(_t * 6.0) * 2.0
		draw_circle(bh + Vector2(-26, 6 + bob), 7, Color("#f5c84c"), true, -1.0, false)
		draw_circle(bh + Vector2(-30, 4 + bob), 1.6, INK, true, -1.0, false)
		_poly(PackedVector2Array([bh + Vector2(-33, 6 + bob), bh + Vector2(-39, 7 + bob), bh + Vector2(-33, 9 + bob)]), Color("#f2994a"), 1)
	if _has("flag"):
		var fp := Vector2(hut.end.x - 10, hut.position.y - h * 0.12)
		draw_line(fp, fp + Vector2(0, -h * 0.16), INK, 4, false)
		var pts := PackedVector2Array()
		for k in 6:
			pts.append(fp + Vector2(k * 9.0, -h * 0.16 + sin(_t * 5.0 + k) * 3.0))
		for k in range(5, -1, -1):
			pts.append(fp + Vector2(k * 9.0, -h * 0.08 + sin(_t * 5.0 + k) * 3.0))
		AADraw.poly(self,pts, Color("#e5484d"))
		draw_circle(fp + Vector2(22, -h * 0.12 + sin(_t * 5.0 + 2) * 3.0), 5, Color("#fffaf0"), true, -1.0, false)
	_draw_pets("tree", py - 4, py - 4, h * 0.07)


func _draw_boathouse() -> void:
	var w := size.x
	var h := size.y
	var wy := h * 0.62
	_sky(Rect2(0, 0, w, wy), false)
	# 遠山
	_poly(PackedVector2Array([Vector2(0, wy), Vector2(w * 0.2, wy - h * 0.2), Vector2(w * 0.38, wy - h * 0.08), Vector2(w * 0.6, wy - h * 0.25), Vector2(w, wy - h * 0.05), Vector2(w, wy)]), Color("#8dbb72"), 0)
	# 湖面
	draw_rect(Rect2(0, wy, w, h - wy), Color("#4f9fcf"))
	for k in 14:
		var x := fmod(k * 71.0 + _t * 10.0, w)
		draw_line(Vector2(x, wy + 10 + (k % 5) * 18), Vector2(x + 20, wy + 10 + (k % 5) * 18), Color(1, 1, 1, 0.35), 2, false)
	# 船屋：木樁＋牆＋屋頂
	var bh := Rect2(w * 0.5, h * 0.18, w * 0.46, wy - h * 0.18)
	for k in 4:
		var x := bh.position.x + 10 + k * (bh.size.x - 20) / 3.0
		_box(Rect2(x - 5, wy - 4, 10, h * 0.25), WOOD_D, 2)
	_box(bh, Color("#c98a55"))
	for k in 5:
		draw_line(Vector2(bh.position.x, bh.position.y + k * bh.size.y / 5.0), Vector2(bh.end.x, bh.position.y + k * bh.size.y / 5.0), WOOD, 2, false)
	_poly(PackedVector2Array([bh.position + Vector2(-16, 0), Vector2(bh.get_center().x, bh.position.y - h * 0.15), Vector2(bh.end.x + 16, bh.position.y)]), Color("#4f7a9a"), 3)
	var door := Rect2(bh.position.x + bh.size.x * 0.2, bh.position.y + bh.size.y * 0.3, bh.size.x * 0.6, bh.size.y * 0.7)
	draw_rect(door, Color("#3f2a1a"))
	draw_rect(door, INK, false, 3)
	# 棧板
	_box(Rect2(w * 0.04, wy - 6, w * 0.5, 14), WOOD_L, 2)
	_weather_fx(Rect2(0, 0, w, h), 30)
	if _has("rowboat"):
		var bc := Vector2(w * 0.25, wy + h * 0.18 + sin(_t * 1.5) * 4.0)
		_poly(PackedVector2Array([bc + Vector2(-w * 0.16, -14), bc + Vector2(w * 0.16, -14), bc + Vector2(w * 0.12, 10), bc + Vector2(-w * 0.12, 10)]), Color("#e8735a"), 3)
		draw_line(bc + Vector2(-w * 0.15, -10), bc + Vector2(w * 0.15, -10), Color("#fffaf0"), 3, false)
		draw_line(bc + Vector2(-w * 0.05, -16), bc + Vector2(-w * 0.2, 16), WOOD_D, 4, false)
		draw_line(bc + Vector2(w * 0.05, -16), bc + Vector2(w * 0.2, 16), WOOD_D, 4, false)
	if _has("rodrack"):
		var rr := Rect2(w * 0.05, wy - h * 0.3, w * 0.2, h * 0.24)
		_box(Rect2(rr.position.x, rr.end.y - 8, rr.size.x, 8), WOOD_D, 2)
		_box(Rect2(rr.position.x, rr.position.y, rr.size.x, 8), WOOD_D, 2)
		for k in 3:
			var x := rr.position.x + 14 + k * rr.size.x * 0.3
			draw_line(Vector2(x, rr.end.y), Vector2(x + 6, rr.position.y - 30), INK, 3, false)
			draw_circle(Vector2(x + 2, rr.end.y - 24), 5, Color("#c9a227"), true, -1.0, false)
			draw_line(Vector2(x + 6, rr.position.y - 30), Vector2(x + 14, rr.position.y + 10), Color(1, 1, 1, 0.6), 1, false)
	if _has("boatlamp"):
		var lp := Vector2(w * 0.52, wy - 8)
		draw_line(lp, lp + Vector2(0, -h * 0.2), INK, 4, false)
		_glow(lp + Vector2(10, -h * 0.17), h * 0.12, Color("#ffd27a"))
		_box(Rect2(lp + Vector2(2, -h * 0.21), Vector2(16, 22)), Color("#ffe08a"), 2)
	_draw_pets("boat", wy - 10, wy - 10, h * 0.07)


# ================= 章節風景：湖邊、山頂、海邊碼頭（第 5～7 章全部過關解鎖） =================

func _draw_scene(a: String) -> void:
	var w := size.x
	var h := size.y
	match a:
		"lake":
			var wy := h * 0.5
			_sky(Rect2(0, 0, w, wy), false)
			_poly(PackedVector2Array([Vector2(0, wy), Vector2(w * 0.15, wy - h * 0.22), Vector2(w * 0.32, wy - h * 0.1), Vector2(w * 0.55, wy - h * 0.3), Vector2(w * 0.8, wy - h * 0.12), Vector2(w, wy - h * 0.2), Vector2(w, wy)]), Color("#7f9fb5"), 0)
			draw_rect(Rect2(0, wy, w, h - wy), Color("#5fa8d0"))
			# 山的倒影
			_poly(PackedVector2Array([Vector2(0, wy), Vector2(w * 0.15, wy + h * 0.12), Vector2(w * 0.32, wy + h * 0.06), Vector2(w * 0.55, wy + h * 0.16), Vector2(w * 0.8, wy + h * 0.07), Vector2(w, wy + h * 0.1), Vector2(w, wy)]), Color(0.5, 0.62, 0.72, 0.35), 0)
			for k in 18:
				var x := fmod(k * 53.0 + _t * 8.0, w)
				draw_line(Vector2(x, wy + 20 + (k % 6) * 22), Vector2(x + 16, wy + 20 + (k % 6) * 22), Color(1, 1, 1, 0.35), 2, false)
			# 小碼頭＋蘆葦＋游泳的鴨子
			_box(Rect2(w * 0.62, h * 0.72, w * 0.38, 12), WOOD_L, 2)
			for k in 3:
				_box(Rect2(w * 0.66 + k * w * 0.11, h * 0.72, 7, h * 0.14), WOOD_D, 2)
			for k in 9:
				var x := w * 0.02 + k * 11.0
				draw_line(Vector2(x, h), Vector2(x + sin(_t + k) * 3, h * 0.72 - (k % 3) * 12), Color("#5f8f48"), 3, false)
				if k % 3 == 0:
					draw_rect(Rect2(x - 3 + sin(_t + k) * 3, h * 0.72 - (k % 3) * 12, 7, 16), Color("#8b5a3c"))
			for k in 3:
				var dx := fmod(_t * 12.0 + k * 60.0, w + 80.0) - 40.0
				var dc := Vector2(dx, h * (0.62 + k * 0.05))
				_ellipse(dc, Vector2(14 - k * 2, 8 - k), Color("#f5c84c"), 1.5)
				draw_circle(dc + Vector2(10 - k, -8 + k), 6 - k, Color("#f5c84c"), true, -1.0, false)
				_poly(PackedVector2Array([dc + Vector2(15 - k, -8 + k), dc + Vector2(21 - k, -7 + k), dc + Vector2(15 - k, -5 + k)]), Color("#f2994a"), 1)
		"peak":
			# 山頂：腳下是雲海，遠方的雪峰，插著旗子
			var top := Color("#f6b48a")
			var bot := Color("#fde4b8")
			for k in 10:
				draw_rect(Rect2(0, k * h * 0.06, w, h * 0.06 + 1), Color("#6b7fc3").lerp(top, k / 9.0))
			draw_rect(Rect2(0, h * 0.6, w, h * 0.4), bot)
			draw_circle(Vector2(w * 0.78, h * 0.42), h * 0.1, Color("#fff1c9"), true, -1.0, false)
			for k in 4:
				var bx := w * (0.1 + k * 0.28)
				_poly(PackedVector2Array([Vector2(bx - w * 0.18, h * 0.62), Vector2(bx, h * (0.26 + (k % 2) * 0.08)), Vector2(bx + w * 0.18, h * 0.62)]), Color("#8a929e"), 0)
				_poly(PackedVector2Array([Vector2(bx - w * 0.06, h * (0.4 + (k % 2) * 0.06)), Vector2(bx, h * (0.26 + (k % 2) * 0.08)), Vector2(bx + w * 0.06, h * (0.4 + (k % 2) * 0.06))]), Color("#ffffff"), 0)
			for k in 8:
				var cx := fmod(k * 113.0 + _t * 6.0, w + 120.0) - 60.0
				for j in 3:
					draw_circle(Vector2(cx + j * 26, h * 0.64 + (j % 2) * 8), 24 - (j % 2) * 6, Color(1, 1, 1, 0.9), true, -1.0, false)
			# 腳下的岩石＋旗子
			_poly(PackedVector2Array([Vector2(0, h), Vector2(0, h * 0.8), Vector2(w * 0.3, h * 0.7), Vector2(w * 0.55, h * 0.74), Vector2(w * 0.8, h * 0.82), Vector2(w, h * 0.78), Vector2(w, h)]), Color("#7a8290"), 3)
			_ellipse(Vector2(w * 0.3, h * 0.71), Vector2(w * 0.1, 6), Color("#ffffff"))
			var fp := Vector2(w * 0.32, h * 0.72)
			draw_line(fp, fp + Vector2(0, -h * 0.28), INK, 4, false)
			var pts := PackedVector2Array()
			for k in 6:
				pts.append(fp + Vector2(k * 10.0, -h * 0.28 + sin(_t * 6.0 + k) * 3.0))
			for k in range(5, -1, -1):
				pts.append(fp + Vector2(k * 10.0, -h * 0.18 + sin(_t * 6.0 + k) * 3.0))
			AADraw.poly(self,pts, Color("#e5484d"))
		"pier":
			var wy := h * 0.48
			_sky(Rect2(0, 0, w, wy), false)
			draw_rect(Rect2(0, wy, w, h - wy), Color("#3f8fc8"))
			for k in 20:
				var x := fmod(k * 67.0 + _t * 14.0, w)
				draw_arc(Vector2(x, wy + 14 + (k % 6) * 20), 8, PI, TAU, 6, Color(1, 1, 1, 0.6), 2, false)
			# 遠方燈塔
			var lh := Vector2(w * 0.82, wy)
			_poly(PackedVector2Array([lh + Vector2(-14, 0), lh + Vector2(-9, -h * 0.26), lh + Vector2(9, -h * 0.26), lh + Vector2(14, 0)]), Color("#fffaf0"), 2)
			for k in 3:
				draw_rect(Rect2(lh + Vector2(-12 + k * 1.5, -h * (0.07 + k * 0.07)), Vector2(24 - k * 3.0, h * 0.03)), Color("#e5484d"))
			draw_rect(Rect2(lh + Vector2(-8, -h * 0.31), Vector2(16, h * 0.05)), Color("#f5c84c"))
			var beam := sin(_t * 1.5)
			AADraw.poly(self,PackedVector2Array([lh + Vector2(0, -h * 0.285), lh + Vector2(beam * w * 0.3, -h * 0.34), lh + Vector2(beam * w * 0.3, -h * 0.23)]), Color(1, 0.95, 0.6, 0.3))
			# 木棧道碼頭
			_poly(PackedVector2Array([Vector2(0, h * 0.68), Vector2(w * 0.6, h * 0.62), Vector2(w * 0.62, h * 0.67), Vector2(0, h * 0.76)]), WOOD_L, 3)
			for k in 5:
				var x := w * (0.05 + k * 0.13)
				_box(Rect2(x, h * (0.7 - k * 0.012), 8, h * 0.2), WOOD_D, 2)
			# 小漁船上下晃
			var bc := Vector2(w * 0.45, h * 0.84 + sin(_t * 1.8) * 4.0)
			_poly(PackedVector2Array([bc + Vector2(-60, -14), bc + Vector2(60, -14), bc + Vector2(44, 12), bc + Vector2(-44, 12)]), Color("#e5484d"), 3)
			_box(Rect2(bc + Vector2(-16, -40), Vector2(32, 26)), Color("#fffaf0"))
			draw_rect(Rect2(bc + Vector2(-8, -34), Vector2(16, 10)), Color("#8fd3f4"))
			_seagulls(w, h)
	_weather_fx(Rect2(0, 0, w, h), 30)
	_draw_pets(a, h * 0.9, h * 0.95, h * 0.07)


# ================= 人物（2026-11-23）：小木屋的主人與拜訪過的朋友在這裡走動，不時隨音樂起舞 =================

func _draw_people(y0: float, y1: float, s: float) -> void:
	if people.is_empty():
		return
	var t := _t - _use.held  # 主角用家具時，平常走路的時鐘停住
	var Critters = load("res://scripts/ui/critters.gd")
	var w := size.x
	var sz := s * person_scale
	var dancing := music_on and _in_window(t + 3.0, DANCE_EVERY, DANCE_FROM, DANCE_LEN)
	var wr := walk_range(walk_from, walk_to, y0, y1)
	var span := maxf(10.0, w * (wr.y - wr.x))
	var drawn := []
	for i in people.size():
		# 2026-11-23 改：走路速度固定、腳步跟著走過的距離、跳舞和停下來時原地不動（原本會邊跳邊滑）
		var pause_u := t + i * 3.0
		var pausing := _in_window(pause_u, PAUSE_EVERY, PAUSE_FROM, PAUSE_LEN)
		var moved_t := t - (_window_total(t + 3.0, DANCE_EVERY, DANCE_FROM, DANCE_LEN) if music_on else 0.0) - _window_total(pause_u, PAUSE_EVERY, PAUSE_FROM, PAUSE_LEN)
		var speed := sz * (1.6 + 0.25 * float(i % 3))  # 每秒走幾個頭寬
		var d := moved_t * speed + i * 137.0
		var m := fmod(d, span * 2.0)
		var x := w * wr.x + (m if m < span else span * 2.0 - m)
		var face := 1.0 if m < span else -1.0
		var lane := float(i % 3) / 2.0 if people.size() > 1 else 0.5  # 前中後三排
		var y := lerpf(y0, y1, lane)
		var stride := sz * 2.4
		drawn.append([y, x, face, d / stride * PI, i])
	drawn.sort_custom(func(a, b): return a[0] < b[0])  # 後面的人先畫
	for e in drawn:
		var i: int = e[4]
		var pausing := _in_window(t + i * 3.0, PAUSE_EVERY, PAUSE_FROM, PAUSE_LEN)
		if i == 0:
			_person_at = Vector2(e[1], e[0])
			if _use.busy():
				_use.draw(self, Critters, sz, people[0])
				continue
		Critters.person(self, Vector2(e[1], e[0]), sz, t + i * 0.37, e[2], not pausing and not dancing, dancing, people[i], e[3])


## 每 every 秒中，從 from 秒開始的 len 秒算「在窗內」
const DANCE_EVERY := 14.0
const DANCE_FROM := 10.0
const DANCE_LEN := 4.0
const PAUSE_EVERY := 9.0
const PAUSE_FROM := 7.0
const PAUSE_LEN := 1.6


static func _in_window(u: float, every: float, from: float, ln: float) -> bool:
	var r := fmod(u, every)
	return r >= from and r < from + ln


## 到 u 為止落在窗內的總秒數（拿來把這段時間從走路時間扣掉）
static func _window_total(u: float, every: float, from: float, ln: float) -> float:
	return floorf(u / every) * ln + clampf(fmod(u, every) - from, 0.0, ln)


# ================= 季節祭典限定家具（2026-11-23） =================

func _stone_lantern(base: Vector2, s: float, glow_col: Color) -> void:
	_shadow(base, s * 0.7, 5)
	var stone := Color("#b9b2a6")
	_box(Rect2(base + Vector2(-s * 0.5, -s * 0.25), Vector2(s, s * 0.25)), stone, 2)
	_box(Rect2(base + Vector2(-s * 0.15, -s * 1.0), Vector2(s * 0.3, s * 0.75)), stone, 2)
	_box(Rect2(base + Vector2(-s * 0.45, -s * 1.45), Vector2(s * 0.9, s * 0.45)), stone, 2)
	_glow(base + Vector2(0, -s * 1.22), s * 0.7, glow_col)
	draw_rect(Rect2(base + Vector2(-s * 0.2, -s * 1.36), Vector2(s * 0.4, s * 0.26)), Color("#ffe9b0"))
	_poly(PackedVector2Array([base + Vector2(-s * 0.7, -s * 1.45), base + Vector2(0, -s * 1.85), base + Vector2(s * 0.7, -s * 1.45)]), stone, 2)
	for k in 3:
		draw_circle(base + Vector2(-s * 0.5 + k * s * 0.5, -s * 1.85 + (k % 2) * s * 0.3), s * 0.12, glow_col, true, -1.0, false)


func _bonsai(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.8, 5)
	_poly(PackedVector2Array([base + Vector2(-s * 0.8, -s * 0.35), base + Vector2(s * 0.8, -s * 0.35), base + Vector2(s * 0.6, 0), base + Vector2(-s * 0.6, 0)]), Color("#3f7fb8"), 2)
	draw_line(base + Vector2(0, -s * 0.35), base + Vector2(-s * 0.25, -s * 0.9), WOOD_D, s * 0.16, false)
	draw_line(base + Vector2(-s * 0.25, -s * 0.9), base + Vector2(s * 0.3, -s * 1.3), WOOD_D, s * 0.12, false)
	for c in [Vector2(-0.5, -1.1), Vector2(0.1, -1.45), Vector2(0.55, -1.2), Vector2(-0.1, -1.0)]:
		draw_circle(base + c * s, s * 0.32, Color("#f7b6cc"), true, -1.0, false)
		draw_circle(base + c * s + Vector2(-s * 0.08, -s * 0.08), s * 0.14, Color("#fbd3e0"), true, -1.0, false)


func _goldfish_lantern(c: Vector2, s: float) -> void:
	draw_line(c + Vector2(0, -s * 2.0), c + Vector2(0, -s * 0.6), INK, 2, false)
	var sway := sin(_t * 1.5) * 0.15
	var body := c + Vector2(sin(sway) * s * 0.3, 0)
	_glow(body, s * 1.2, Color("#ffb36a"))
	_ellipse(body, Vector2(s * 0.8, s * 0.55), Color("#e5484d"), 2)
	_poly(PackedVector2Array([body + Vector2(s * 0.7, 0), body + Vector2(s * 1.3, -s * 0.45), body + Vector2(s * 1.15, 0), body + Vector2(s * 1.3, s * 0.45)]), Color("#e5484d"), 2)
	draw_circle(body + Vector2(-s * 0.45, -s * 0.1), s * 0.1, Color("#fffaf0"), true, -1.0, false)
	draw_circle(body + Vector2(-s * 0.45, -s * 0.1), s * 0.05, INK, true, -1.0, false)
	draw_arc(body + Vector2(-s * 0.1, 0), s * 0.3, -0.8, 0.8, 6, Color("#ffd27a"), 2, false)


func _summer_fan(c: Vector2, s: float) -> void:
	draw_line(c + Vector2(0, s * 0.3), c + Vector2(0, s * 1.4), WOOD_D, s * 0.14, false)
	_ellipse(c, Vector2(s * 0.9, s * 0.8), Color("#fffaf0"), 2)
	for k in 3:
		var a := -0.6 + k * 0.6
		draw_line(c + Vector2(0, s * 0.3), c + Vector2(sin(a), -cos(a)) * s * 0.75, Color(0.8, 0.75, 0.65), 1.5, false)
	_watermelon(c + Vector2(0, -s * 0.05), s * 0.45)


func _scarecrow(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.6, 5)
	draw_line(base, base + Vector2(0, -s * 2.2), WOOD_D, s * 0.14, false)
	draw_line(base + Vector2(-s * 1.0, -s * 1.55), base + Vector2(s * 1.0, -s * 1.55), WOOD_D, s * 0.12, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.45, -s * 1.7), base + Vector2(s * 0.45, -s * 1.7), base + Vector2(s * 0.55, -s * 0.7), base + Vector2(-s * 0.55, -s * 0.7)]), Color("#6f9fd0"), 2)
	for k in [-1, 1]:
		for j in 3:
			draw_line(base + Vector2(k * s * 1.0, -s * 1.55), base + Vector2(k * s * (1.15 + j * 0.06), -s * (1.45 - j * 0.1)), Color("#e8c14a"), 2, false)
	draw_circle(base + Vector2(0, -s * 2.0), s * 0.32, Color("#f0d9a0"), true, -1.0, false)
	draw_arc(base + Vector2(0, -s * 2.0), s * 0.32, 0, TAU, 14, INK, 2, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.55, -s * 2.2), base + Vector2(s * 0.55, -s * 2.2), base + Vector2(s * 0.2, -s * 2.6), base + Vector2(-s * 0.2, -s * 2.6)]), Color("#c9703f"), 2)
	draw_circle(base + Vector2(-s * 0.1, -s * 2.02), s * 0.04, INK, true, -1.0, false)
	draw_circle(base + Vector2(s * 0.1, -s * 2.02), s * 0.04, INK, true, -1.0, false)


func _harvest_basket(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.9, 5)
	for c in [Vector2(-0.4, -0.75), Vector2(0.1, -0.85), Vector2(0.5, -0.7)]:
		draw_circle(base + c * s, s * 0.3, [Color("#e5484d"), Color("#f2994a"), Color("#e8c14a")][int(c.x * 10) % 3], true, -1.0, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.85, -s * 0.65), base + Vector2(s * 0.85, -s * 0.65), base + Vector2(s * 0.65, 0), base + Vector2(-s * 0.65, 0)]), Color("#c9954a"), 2)
	for k in 3:
		draw_line(base + Vector2(-s * 0.8 + k * 0.05 * s, -s * (0.5 - k * 0.17)), base + Vector2(s * 0.8 - k * 0.05 * s, -s * (0.5 - k * 0.17)), Color("#a8754a"), 2, false)
	draw_line(base + Vector2(-s * 0.2, -s * 0.9), base + Vector2(-s * 0.05, -s * 1.15), Color("#5f9e48"), 3, false)


func _snow_lantern(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.7, 4)
	_ellipse(base + Vector2(0, -s * 0.3), Vector2(s * 0.8, s * 0.35), Color("#f4f8fc"), 2)
	_ellipse(base + Vector2(0, -s * 0.85), Vector2(s * 0.6, s * 0.4), Color("#f4f8fc"), 2)
	_glow(base + Vector2(0, -s * 0.85), s * 0.9, Color("#ffd27a"))
	draw_rect(Rect2(base + Vector2(-s * 0.18, -s * 0.98), Vector2(s * 0.36, s * 0.26)), Color("#ffe08a"))
	_ellipse(base + Vector2(0, -s * 1.3), Vector2(s * 0.45, s * 0.22), Color("#f4f8fc"), 2)


## 森林探險登頂的傳說家具（2026-11-25）：螢光蘑菇燈、星砂沙漏、貓頭鷹圖騰
func _mushroom_lamp(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.9, 4)
	_glow(base + Vector2(0, -s * 1.1), s * 1.3, Color("#7fe0d0"))
	_box(Rect2(base + Vector2(-s * 0.9, -s * 0.25), Vector2(s * 1.8, s * 0.25)), WOOD_D, 2)
	_box(Rect2(base + Vector2(-s * 0.14, -s * 0.95), Vector2(s * 0.28, s * 0.7)), Color("#f0e2c4"), 2)
	_poly(PackedVector2Array([base + Vector2(-s * 0.75, -s * 0.9), base + Vector2(-s * 0.5, -s * 1.4), base + Vector2(0, -s * 1.6), base + Vector2(s * 0.5, -s * 1.4), base + Vector2(s * 0.75, -s * 0.9)]), Color("#7fe0d0"), 2)
	draw_circle(base + Vector2(-s * 0.25, -s * 1.25), s * 0.09, Color("#e8fff8"), true, -1.0, false)
	draw_circle(base + Vector2(s * 0.3, -s * 1.15), s * 0.07, Color("#e8fff8"), true, -1.0, false)
	_box(Rect2(base + Vector2(s * 0.45, -s * 0.6), Vector2(s * 0.14, s * 0.35)), Color("#f0e2c4"), 1)
	draw_circle(base + Vector2(s * 0.52, -s * 0.65), s * 0.22, Color("#7fe0d0"), true, -1.0, false)


func _star_hourglass(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.6, 4)
	_box(Rect2(base + Vector2(-s * 0.55, -s * 0.2), Vector2(s * 1.1, s * 0.2)), WOOD_D, 2)
	_box(Rect2(base + Vector2(-s * 0.55, -s * 1.7), Vector2(s * 1.1, s * 0.2)), WOOD_D, 2)
	var glass := Color("#d6eef5")
	_poly(PackedVector2Array([base + Vector2(-s * 0.4, -s * 1.5), base + Vector2(s * 0.4, -s * 1.5), base + Vector2(0, -s * 0.95)]), glass, 2)
	_poly(PackedVector2Array([base + Vector2(-s * 0.4, -s * 0.2), base + Vector2(s * 0.4, -s * 0.2), base + Vector2(0, -s * 0.75)]), glass, 2)
	_poly(PackedVector2Array([base + Vector2(-s * 0.25, -s * 1.42), base + Vector2(s * 0.25, -s * 1.42), base + Vector2(0, -s * 1.1)]), Color("#f5c84c"), 0)
	_poly(PackedVector2Array([base + Vector2(-s * 0.3, -s * 0.22), base + Vector2(s * 0.3, -s * 0.22), base + Vector2(0, -s * 0.5)]), Color("#f5c84c"), 0)
	draw_line(base + Vector2(0, -s * 1.0), base + Vector2(0, -s * 0.5), Color("#f5c84c"), 2.0)


func _owl_totem(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.7, 4)
	_box(Rect2(base + Vector2(-s * 0.4, -s * 1.3), Vector2(s * 0.8, s * 1.3)), WOOD, 2)
	_box(Rect2(base + Vector2(-s * 0.6, -s * 2.1), Vector2(s * 1.2, s * 0.85)), WOOD, 2)
	_poly(PackedVector2Array([base + Vector2(-s * 0.6, -s * 2.1), base + Vector2(-s * 0.45, -s * 2.4), base + Vector2(-s * 0.25, -s * 2.1)]), WOOD, 2)
	_poly(PackedVector2Array([base + Vector2(s * 0.25, -s * 2.1), base + Vector2(s * 0.45, -s * 2.4), base + Vector2(s * 0.6, -s * 2.1)]), WOOD, 2)
	for sx in [-1.0, 1.0]:
		draw_circle(base + Vector2(sx * s * 0.27, -s * 1.75), s * 0.22, Color("#f5e6c8"), true, -1.0, false)
		draw_circle(base + Vector2(sx * s * 0.27, -s * 1.75), s * 0.09, INK, true, -1.0, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.1, -s * 1.6), base + Vector2(s * 0.1, -s * 1.6), base + Vector2(0, -s * 1.4)]), Color("#f5c84c"), 0)
	for k in 3:
		draw_line(base + Vector2(-s * 0.3, -s * (0.35 + k * 0.3)), base + Vector2(s * 0.3, -s * (0.35 + k * 0.3)), WOOD_D, 2.0)


## 通行證付費線第 15 級的傳說家具（2026-11-25）：極光瓶、月亮風鈴、許願井、狐狸石像、小風車
## base 是底部中間（月亮風鈴是掛點）；s 大約是高度的一半
func _aurora_jar(base: Vector2, s: float) -> void:
	_glow(base + Vector2(0, -s * 0.8), s * 1.2, Color("#8ef0c8"))
	_box(Rect2(base + Vector2(-s * 0.6, -s * 1.5), Vector2(s * 1.2, s * 1.5)), Color("#8ef0c8"), 2)
	_ellipse(base + Vector2(-s * 0.1, -s * 0.9), Vector2(s * 0.3, s * 0.45), Color("#c49af5"))
	_ellipse(base + Vector2(s * 0.2, -s * 0.5), Vector2(s * 0.22, s * 0.25), Color("#4fc9a0"))
	_box(Rect2(base + Vector2(-s * 0.3, -s * 1.85), Vector2(s * 0.6, s * 0.35)), Color("#a8763f"), 2)
	draw_line(base + Vector2(-s * 0.4, -s * 1.3), base + Vector2(-s * 0.4, -s * 0.4), Color("#f0fffa"), 2.0)


func _moon_chime(top: Vector2, s: float) -> void:
	var string := Color("#8b5a34")
	draw_line(top, top + Vector2(0, s * 0.4), string, 2.0)
	draw_line(top + Vector2(-s * 0.6, s * 0.4), top + Vector2(s * 0.6, s * 0.4), string, 3.0)
	for sx in [-0.5, 0.5]:
		draw_line(top + Vector2(sx * s, s * 0.4), top + Vector2(sx * s, s * 0.8), string, 1.5)
		draw_circle(top + Vector2(sx * s, s * 0.9), s * 0.14, Color("#f5c84c"), true, -1.0, false)
	draw_line(top + Vector2(0, s * 0.4), top + Vector2(0, s * 1.0), string, 1.5)
	draw_circle(top + Vector2(0, s * 1.5), s * 0.5, Color("#fff2a8"), true, -1.0, false)
	draw_circle(top + Vector2(-s * 0.15, s * 1.35), s * 0.1, Color("#f5d76e"), true, -1.0, false)
	draw_circle(top + Vector2(s * 0.18, s * 1.65), s * 0.08, Color("#f5d76e"), true, -1.0, false)


func _wishing_well(base: Vector2, s: float) -> void:
	_shadow(base, s * 1.3, 4)
	_box(Rect2(base + Vector2(-s * 1.1, -s * 0.9), Vector2(s * 2.2, s * 0.9)), Color("#b8bfc8"), 2)
	_box(Rect2(base + Vector2(-s * 1.0, -s * 0.95), Vector2(s * 2.0, s * 0.18)), Color("#5aa8e0"), 0)
	draw_circle(base + Vector2(s * 0.4, -s * 0.86), s * 0.1, Color("#f5c84c"), true, -1.0, false)
	for sx in [-0.85, 0.85]:
		_box(Rect2(base + Vector2(sx * s - s * 0.1, -s * 2.1), Vector2(s * 0.2, s * 1.2)), Color("#8b5a34"), 2)
	_poly(PackedVector2Array([base + Vector2(-s * 1.3, -s * 2.0), base + Vector2(0, -s * 2.7), base + Vector2(s * 1.3, -s * 2.0)]), Color("#c94a3a"), 2)
	draw_line(base + Vector2(0, -s * 2.0), base + Vector2(0, -s * 1.5), Color("#d8c49a"), 2.0)
	_box(Rect2(base + Vector2(-s * 0.2, -s * 1.5), Vector2(s * 0.4, s * 0.3)), Color("#6e4529"), 1)


func _fox_statue(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.9, 4)
	_box(Rect2(base + Vector2(-s * 0.9, -s * 0.35), Vector2(s * 1.8, s * 0.35)), Color("#9aa2ac"), 2)
	var stone := Color("#e3ddd0")
	_ellipse(base + Vector2(0, -s * 0.9), Vector2(s * 0.6, s * 0.6), stone, 2)
	_ellipse(base + Vector2(s * 0.7, -s * 0.8), Vector2(s * 0.35, s * 0.2), stone, 2)
	_ellipse(base + Vector2(0, -s * 1.75), Vector2(s * 0.5, s * 0.42), stone, 2)
	for sx in [-1.0, 1.0]:
		_poly(PackedVector2Array([base + Vector2(sx * s * 0.45, -s * 1.95), base + Vector2(sx * s * 0.5, -s * 2.4), base + Vector2(sx * s * 0.15, -s * 2.1)]), stone, 2)
		draw_circle(base + Vector2(sx * s * 0.2, -s * 1.8), s * 0.07, INK, true, -1.0, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.4, -s * 1.4), base + Vector2(s * 0.4, -s * 1.4), base + Vector2(0, -s * 1.1)]), Color("#d9483b"), 1)


## 開發者感謝雕像（贊助包）：金色台座上的石頭小人，捧著一顆紅色愛心
func _dev_statue(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.9, 4)
	_box(Rect2(base + Vector2(-s * 0.8, -s * 0.35), Vector2(s * 1.6, s * 0.35)), Color("#f5c84c"), 2)
	var stone := Color("#e3ddd0")
	_ellipse(base + Vector2(0, -s * 0.95), Vector2(s * 0.5, s * 0.6), stone, 2)
	_ellipse(base + Vector2(0, -s * 1.85), Vector2(s * 0.45, s * 0.42), stone, 2)
	for sx in [-1.0, 1.0]:
		draw_circle(base + Vector2(sx * s * 0.16, -s * 1.9), s * 0.06, INK, true, -1.0, false)
	var hc := base + Vector2(0, -s * 1.0)
	draw_circle(hc + Vector2(-s * 0.11, -s * 0.06), s * 0.14, Color("#e5484d"), true, -1.0, false)
	draw_circle(hc + Vector2(s * 0.11, -s * 0.06), s * 0.14, Color("#e5484d"), true, -1.0, false)
	_poly(PackedVector2Array([hc + Vector2(-s * 0.24, 0), hc + Vector2(s * 0.24, 0), hc + Vector2(0, s * 0.26)]), Color("#e5484d"), 0)


## 打檔機車（兌換碼 ZanZan）：側面、紅色油箱、黑色坐墊
func _motorbike(base: Vector2, s: float) -> void:
	_shadow(base, s * 2.0, 4)
	for wx in [-1.3, 1.3]:
		var wc := base + Vector2(wx * s, -s * 0.6)
		draw_circle(wc, s * 0.62, INK, true, -1.0, false)
		draw_circle(wc, s * 0.38, Color("#c3cad3"), true, -1.0, false)
		draw_circle(wc, s * 0.12, INK, true, -1.0, false)
	draw_line(base + Vector2(-s * 1.3, -s * 0.6), base + Vector2(s * 0.2, -s * 0.75), INK, s * 0.18, false)
	draw_line(base + Vector2(s * 1.3, -s * 0.6), base + Vector2(s * 0.95, -s * 1.9), Color("#c3cad3"), s * 0.16, false)
	_box(Rect2(base + Vector2(-s * 0.5, -s * 1.2), Vector2(s * 1.0, s * 0.45)), Color("#8a929c"), 1)
	_poly(PackedVector2Array([base + Vector2(-s * 0.2, -s * 1.2), base + Vector2(-s * 0.1, -s * 1.7), base + Vector2(s * 0.85, -s * 1.75), base + Vector2(s * 0.95, -s * 1.2)]), Color("#d9483b"), 2)
	_box(Rect2(base + Vector2(-s * 1.4, -s * 1.55), Vector2(s * 1.2, s * 0.3)), Color("#3a2a22"), 1)
	draw_line(base + Vector2(s * 0.85, -s * 1.95), base + Vector2(s * 1.25, -s * 2.05), INK, s * 0.12, false)
	draw_circle(base + Vector2(s * 1.2, -s * 1.6), s * 0.18, Color("#fff3a8"), true, -1.0, false)


## 石頭爺爺（兌換碼 Ohaiyo）：石刻的老爺爺，長眉毛、大鬍子，頭頂長了一點青苔
func _stone_grandpa(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.9, 4)
	_ellipse(base + Vector2(0, -s * 0.12), Vector2(s * 0.95, s * 0.22), Color("#7fae5a"), 2)
	var stone := Color("#c9c4b8")
	_ellipse(base + Vector2(0, -s * 0.75), Vector2(s * 0.7, s * 0.6), stone, 2)
	_ellipse(base + Vector2(0, -s * 1.75), Vector2(s * 0.55, s * 0.55), stone, 2)
	_ellipse(base + Vector2(0, -s * 1.3), Vector2(s * 0.45, s * 0.5), Color("#e6e1d6"), 2)
	for sx in [-1.0, 1.0]:
		draw_line(base + Vector2(sx * s * 0.08, -s * 1.95), base + Vector2(sx * s * 0.42, -s * 1.9), Color("#e6e1d6"), s * 0.12, false)
		draw_circle(base + Vector2(sx * s * 0.22, -s * 1.78), s * 0.06, INK, true, -1.0, false)
	_ellipse(base + Vector2(-s * 0.1, -s * 2.25), Vector2(s * 0.22, s * 0.08), Color("#7fae5a"))


func _windmill(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.8, 4)
	_poly(PackedVector2Array([base + Vector2(-s * 0.6, 0), base + Vector2(-s * 0.35, -s * 1.8), base + Vector2(s * 0.35, -s * 1.8), base + Vector2(s * 0.6, 0)]), Color("#f0e2c4"), 2)
	_box(Rect2(base + Vector2(-s * 0.15, -s * 0.5), Vector2(s * 0.3, s * 0.5)), Color("#8b5a34"), 1)
	var hub := base + Vector2(0, -s * 1.9)
	var a := _t * 1.2
	for k in 4:
		var dir := Vector2.from_angle(a + k * PI / 2.0)
		var side := dir.orthogonal() * s * 0.22
		_poly(PackedVector2Array([hub + dir * s * 0.2, hub + dir * s * 1.3, hub + dir * s * 1.3 + side, hub + dir * s * 0.2 + side]), Color("#e8dcc0"), 1.5)
	draw_circle(hub, s * 0.16, Color("#d9483b"), true, -1.0, false)


func _snowglobe(base: Vector2, s: float) -> void:
	_shadow(base, s * 0.8, 4)
	_box(Rect2(base + Vector2(-s * 0.7, -s * 0.35), Vector2(s * 1.4, s * 0.35)), WOOD_D, 2)
	draw_circle(base + Vector2(0, -s * 1.05), s * 0.8, INK, true, -1.0, false)
	draw_circle(base + Vector2(0, -s * 1.05), s * 0.75, Color("#d8ecfa"), true, -1.0, false)
	_poly(PackedVector2Array([base + Vector2(-s * 0.3, -s * 0.6), base + Vector2(0, -s * 1.3), base + Vector2(s * 0.3, -s * 0.6)]), Color("#3f8a5c"), 0)
	for k in 6:
		var p := base + Vector2(sin(_t + k * 1.7) * s * 0.5, -s * 1.05 + fmod(k * 0.27 + _t * 0.3, 1.0) * s * 0.7 - s * 0.35)
		draw_circle(p, s * 0.05, Color.WHITE, true, -1.0, false)
	draw_arc(base + Vector2(-s * 0.25, -s * 1.35), s * 0.25, PI, PI * 1.5, 6, Color(1, 1, 1, 0.8), 2, false)
