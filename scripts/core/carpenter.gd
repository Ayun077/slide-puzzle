extends RefCounted
## 森林木匠（2026-12-19 開發者定案：小品、不要解謎）：一隻戴草帽的熊，一邊露營一邊把喜歡的東西刻成方塊，留在路上給後來的人玩。
## 每個主題全區完成看到一張木牌；走完最後一區在營火邊遇到木匠，拿到刻著自己營地的方塊。畫面在 scripts/ui/carpenter_scene.gd

const Themes = preload("res://scripts/core/themes.gd")

const NAME := "森林木匠"
const GIFT_ITEM := "carpenter_block"   # 營地擺飾（cabin_items.gd）
const END_KEY := "carpenter_end"       # 存檔 seen_intro：看過結局

## 主題 id → 木牌上的字（固定兩句，一句寫在一片木板上）
const SIGNS := {
	"town": "蘋果是我刻的第一塊。\n有點歪，別笑。",
	"garden": "刺蝟說不像牠。\n刻了三次還是不像。",
	"harbor": "今天什麼都沒刻，\n吃了三支冰棒。",
	"lake": "山上好冷。\n營火留給你，記得添柴。",
	"castle": "你真的走到這裡啦！\n轉過頭來。",
	"summit": "帽子差點飛走。\n坐一下再下山吧。",  # 森林探險第一次登頂
}

const SUMMIT_KEY := "carpenter_summit"
const BOTTLE_KEY := "carpenter_bottle"
## 瓶中信裡的紙條
const BOTTLE := "冰棒棍不要丟海裡。\n我有撿回來。"

## 結局：每點一下換下一句，最後一頁給方塊
const ENDING := [
	"這一路我刻了好多東西，\n就差這一幅。",
	"坐吧，水快開了。",
]
const ENDING_GIFT := "木匠的方塊"
const ENDING_GIFT_DESC := "刻的是你的營地"


## 回到地圖時該看哪一區的木牌：done = 每一區有沒有全部過關、ids = 主題 id。沒有回傳 -1。
## 走完最後一區但還沒看過結局（改版前就全破、或看到一半離開）→ 再給最後一區的木牌，後面接結局
static func pending(seen: Array, ids: Array, done: Array) -> int:
	for t in ids.size():
		if bool(done[t]) and not ("region_" + String(ids[t])) in seen:
			return t
	var last := ids.size() - 1
	return last if last >= 0 and bool(done[last]) and not END_KEY in seen else -1


## 主線剛過第 level 關，接著該不該回地圖看木牌：這一關是某區的最後一關、整區都過了、而且木牌（或結局）還沒看過
static func due_after(store, level: int) -> bool:
	var t := Themes.of_level(level)
	if t >= Themes.count() or level != Themes.last_level(t):
		return false
	for lv in range(Themes.first_level(t), level + 1):
		if not store.is_cleared("a", lv):
			return false
	var seen: Array = store.data["seen_intro"]
	return not ("region_" + String(Themes.info(t)["id"])) in seen or (t == Themes.count() - 1 and not END_KEY in seen)


## 森林探險登頂過、山頂的木牌還沒看（改版前就登頂的，下次打開探險補看）
static func summit_due(store) -> bool:
	return int(store.data["expedition"].get("best", 0)) >= 15 and not SUMMIT_KEY in store.data["seen_intro"]


## 有瓶中信、還沒讀過裡面的紙條
static func bottle_due(store) -> bool:
	return store.owns("bottle") and not BOTTLE_KEY in store.data["seen_intro"]


## 結局看完：記下來、送方塊（只送一次）
static func finish(store) -> void:
	if not END_KEY in store.data["seen_intro"]:
		store.data["seen_intro"].append(END_KEY)
	if not store.owns(GIFT_ITEM):
		store.data["cabin"].append(GIFT_ITEM)
