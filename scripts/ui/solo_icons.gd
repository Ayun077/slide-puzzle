extends RefCounted
## 家具小圖預先畫好（2026-12-17 試玩回饋：切到營地時縮圖一張一張冒出來）：
## 以前每張要現場畫整個房間再比對（50～90 毫秒），現在由 tools/bake_solo_icons.gd 先畫成一張圖集。
## 改了家具畫法要重跑那支工具（測試會檢查）。「相框」掛的是玩家自己的圖，不在圖集裡
const PNG := "res://assets/icon/solo_icons.png"
const CFG := "res://config/solo_icons.cfg"
const SOURCES := ["pixel_indoor", "pixel_outdoor", "pixel_areas", "pixel_sprites", "pixel_deco", "pixel_growth", "frame_skin"]
static var disabled := false
static var _baked: Variant = null
static var _spots := {}


static func source_hash() -> String:
	var all := ""
	for f: String in SOURCES:
		all += FileAccess.get_file_as_string("res://scripts/ui/%s.gd" % f).replace("\r", "")
	return all.md5_text()


## 家具在自己空間裡的位置（點擊用）：[中心 x 比例, 腳底 y 比例, 寬（格）, 高（格）]；沒有回傳 []
static func spot(id: String) -> Array:
	if _spots.is_empty():
		var cfg := ConfigFile.new()
		if cfg.load(CFG) == OK and cfg.has_section("spots"):
			for k in cfg.get_section_keys("spots"):
				_spots[k] = cfg.get_value("spots", k)
	return _spots.get(id, [])


## {tex, rect, size}；圖集裡沒有這件回傳空字典
static func baked(id: String) -> Dictionary:
	if _baked == null:
		_baked = {}
		var cfg := ConfigFile.new()
		if cfg.load(CFG) == OK and ResourceLoader.exists(PNG):
			var tex: Texture2D = load(PNG)
			for k in cfg.get_section_keys("icons"):
				var r: Rect2i = cfg.get_value("icons", k)
				_baked[k] = {"tex": tex, "rect": Rect2(r), "size": r.size}
	return (_baked as Dictionary).get(id, {})
