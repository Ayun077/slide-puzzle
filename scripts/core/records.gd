extends RefCounted
## 唱片（純邏輯，2026-11-24）：小木屋的音樂盒播放的背景音樂，以唱片的形式收集。
## 目錄在 products.gd 的 RECORDS（商品種類 record，存檔 shop["records"]，預設送「木屋搖籃曲」）。
## 選的唱片存在 settings["music_track"]（"" = 原本的音樂）；只換主頁與小木屋的背景音樂，關卡裡照舊（Sfx.play_music）。
## 取得方式（src）：
##   shop        商店用金幣買
##   fish        釣魚釣到「稀有家具」那一格時，和稀有家具一起抽（fishing.gd）
##   expedition  森林探險本週最高爬到第 EXP_FLOOR 層（存檔時 sync 檢查）
##   festival    完成一次季節祭典的全部關卡（festivals.gd 的 clear）
##   summit      森林探險爬到山頂（第 SUMMIT_FLOOR 層，存檔時 sync 檢查；2026-11-25）
##   stickers    集滿貼紙簿的全部貼紙（存檔時 sync 檢查；2026-11-25）

const Products = preload("res://scripts/core/products.gd")

const EXP_FLOOR := 10  # 第二個頭目
const SUMMIT_FLOOR := 15  # 山頂（最後一個頭目）
const FESTIVAL_RECORD := "rec_festival"
## 唱片的正式音樂（2026-11-24：開發者用 Google Flow Music 產生，提示詞見 docs/music_prompts.md）。
## 放在 res://audio/music/<唱片 id>.mp3.bin（或 .ogg.bin）；檔案還沒放進來時播程式合成的小曲（tune）。
## 副檔名 .bin 讓 Godot 不匯入、直接讀原始檔，匯出設定的 include_filter 已經包含 audio/music/*.bin。
const MUSIC_DIR := "res://audio/music/"
const MUSIC_EXTS := [".mp3.bin", ".ogg.bin"]
## 舊版音樂盒直接選的合成小曲 → 對應的唱片（讀舊存檔時送給玩家、沿用選擇）
const OLD_TUNES := {"lullaby": "rec_lullaby", "campfire": "rec_campfire", "raindrop": "rec_raindrop"}
## 取得方式的說明（畫面用 tr 翻譯）
const SOURCE_TEXT := {
	"default": "一開始就有",
	"shop": "在商店用金幣買",
	"fish": "釣魚偶爾會釣到（稀有獎勵）",
	"expedition": "森林探險爬到第 10 層",
	"festival": "完成一次季節祭典的全部關卡",
	"summit": "森林探險爬到山頂（第 15 層）",
	"stickers": "集滿貼紙簿的全部貼紙",
}


static func all() -> Array:
	return Products.RECORDS


static func find(id: String) -> Dictionary:
	for r in Products.RECORDS:
		if String(r["id"]) == id:
			return r
	return {}


static func has(store, id: String) -> bool:
	return not find(id).is_empty() and Products.owns(store, id)


## 擁有的唱片（依目錄順序）
static func owned(store) -> Array:
	var out := []
	for r in Products.RECORDS:
		if Products.owns(store, String(r["id"])):
			out.append(String(r["id"]))
	return out


static func rarity(id: String) -> int:
	return int(find(id).get("rarity", 0))


static func tune_of(id: String) -> String:
	return String(find(id).get("tune", ""))


## 這張唱片可以放音樂檔的路徑（依優先順序）
static func music_paths(id: String) -> Array:
	var out := []
	for ext in MUSIC_EXTS:
		out.append(MUSIC_DIR + id + String(ext))
	return out


## 已經放進專案的音樂檔（沒有 → ""，改播合成小曲）
static func music_file(id: String) -> String:
	if find(id).is_empty():
		return ""
	for p in music_paths(id):
		if FileAccess.file_exists(String(p)):
			return String(p)
		if FileAccess.file_exists(cached_path(String(p))):
			return cached_path(String(p))
	return ""


## 網頁版（2026-11-27 開發者：「遊戲打開偏慢」）：唱片音樂不打包進遊戲，用到才從網頁旁邊的 music/ 下載，存在這裡
const CACHE_DIR := "user://music/"


static func cached_path(res_path: String) -> String:
	return CACHE_DIR + res_path.get_file()


## 要下載時用的檔名（正式音樂都是 OGG）
static func download_path(id: String) -> String:
	return MUSIC_DIR + id + ".ogg.bin"


static func source_of(id: String) -> String:
	return String(SOURCE_TEXT.get(String(find(id).get("src", "")), ""))


## 送一張唱片（釣魚、探險、祭典）；已經有就回傳 false。新拿到的記進 records_new，音樂盒裡會標「新」
static func give(store, id: String) -> bool:
	if find(id).is_empty() or not Products.give(store, id):
		return false
	var sh: Dictionary = Products.shop(store)
	if not sh.get("records_new") is Array:
		sh["records_new"] = []
	if not id in sh["records_new"]:
		sh["records_new"].append(id)
	return true


static func is_new(store, id: String) -> bool:
	var nl = Products.shop(store).get("records_new", [])
	return nl is Array and id in nl


## 新拿到、還沒在主頁跳過提示的唱片（2026-12-01 開發者：「玩家不知道唱片可以換音樂」→ 回主頁跳一次說明）
static func untold(store) -> Array:
	var sh: Dictionary = Products.shop(store)
	var nl = sh.get("records_new", [])
	var told = sh.get("records_told", [])
	var out := []
	if nl is Array:
		for id in nl:
			if not (told is Array and id in told):
				out.append(String(id))
	return out


static func mark_told(store, ids: Array) -> void:
	var sh: Dictionary = Products.shop(store)
	if not sh.get("records_told") is Array:
		sh["records_told"] = []
	for id in ids:
		if not id in sh["records_told"]:
			sh["records_told"].append(id)


## 音樂盒看過了：清掉「新」標記
static func clear_new(store) -> void:
	Products.shop(store)["records_new"] = []


## 目前音樂盒放的唱片（沒選或不再擁有 → ""）
static func current(store) -> String:
	var id := String(store.data["settings"].get("music_track", ""))
	return id if has(store, id) else ""


## 選唱片（"" = 原本的音樂）；沒擁有的不能選
static func select(store, id: String) -> bool:
	if id != "" and not has(store, id):
		return false
	store.data["settings"]["music_track"] = id
	return true


## 釣魚的稀有獎勵裡還能抽到的唱片
static func fish_pool(store) -> Array:
	var out := []
	for r in Products.RECORDS:
		if String(r["src"]) == "fish" and not Products.owns(store, String(r["id"])):
			out.append(String(r["id"]))
	return out


## 檢查達成條件就送的唱片（森林探險的層數、集滿貼紙）。回傳這次新送的 id
static func sync(store) -> Array:
	var got := []
	var ex = store.data.get("expedition", {})
	var best: int = int(ex.get("best", 0)) if ex is Dictionary else 0
	var st = store.data.get("stickers", [])
	var all_stickers: bool = st is Array and st.size() >= load("res://scripts/core/achievements.gd").LIST.size()
	for r in Products.RECORDS:
		var src := String(r["src"])
		var ok := (src == "expedition" and best >= EXP_FLOOR) or (src == "summit" and best >= SUMMIT_FLOOR) or (src == "stickers" and all_stickers)
		if ok and give(store, String(r["id"])):
			got.append(String(r["id"]))
	return got


## 讀舊存檔：舊版音樂盒選的是 mp3（menu/game/daily）→ 回到原本的音樂；選的是合成小曲 → 送那張唱片並沿用
static func migrate(store) -> void:
	var t := String(store.data["settings"].get("music_track", ""))
	if t == "" or not find(t).is_empty():
		return
	if OLD_TUNES.has(t):
		Products.give(store, String(OLD_TUNES[t]))
		store.data["settings"]["music_track"] = String(OLD_TUNES[t])
	else:
		store.data["settings"]["music_track"] = ""
