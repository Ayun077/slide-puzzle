extends RefCounted
## 小木屋家具目錄（純資料）。每件家具有固定位置，買了就擺上去。
## area：in = 屋內、out = 屋外營地（2026-11-23 開發者要求加屋外）。
## 價格以金幣計（2026-11-23 統一提高 1.5 倍）：主線／推動模式過關得「星數 × 10」，每日挑戰第一次完成得 30。

const ITEMS := [
	{"id": "rug", "name": "編織地毯", "price": 90, "area": "in"},
	{"id": "plant", "name": "綠色盆栽", "price": 80, "area": "in"},
	{"id": "chair", "name": "木頭椅子", "price": 90, "area": "in"},
	{"id": "table", "name": "小木桌", "price": 120, "area": "in"},
	{"id": "lamp", "name": "暖光檯燈", "price": 100, "area": "in"},
	{"id": "clock", "name": "咕咕掛鐘", "price": 140, "area": "in"},
	{"id": "window", "name": "格子窗與窗簾", "price": 150, "area": "in"},
	{"id": "frame", "name": "像素畫相框", "price": 120, "area": "in"},
	{"id": "bookshelf", "name": "書櫃", "price": 180, "area": "in"},
	{"id": "bed", "name": "小床", "price": 220, "area": "in"},
	{"id": "fireplace", "name": "壁爐", "price": 270, "area": "in"},
	{"id": "cat", "name": "橘貓室友", "price": 300, "area": "in"},
	{"id": "flowers", "name": "小花圃", "price": 90, "area": "out"},
	{"id": "fence", "name": "木籬笆", "price": 90, "area": "out"},
	{"id": "mailbox", "name": "紅色信箱", "price": 100, "area": "out"},
	{"id": "logs", "name": "木頭長椅", "price": 120, "area": "out"},
	{"id": "tree", "name": "大橡樹", "price": 160, "area": "out"},
	{"id": "lanterns", "name": "串燈", "price": 150, "area": "out"},
	{"id": "campfire", "name": "營火", "price": 180, "area": "out"},
	{"id": "pond", "name": "小池塘", "price": 210, "area": "out"},
	{"id": "tent", "name": "露營帳篷", "price": 240, "area": "out"},
	{"id": "dog", "name": "柴犬鄰居", "price": 300, "area": "out"},
	# 2026-11-23：音樂盒（擁有後可以換背景音樂）
	{"id": "musicbox", "name": "音樂盒", "price": 400, "area": "in"},
	# 小屋擴建的空間（要先在商店買擴建）
	{"id": "telescope", "name": "天文望遠鏡", "price": 600, "area": "attic"},
	{"id": "trunk", "name": "舊皮箱", "price": 450, "area": "attic"},
	{"id": "rocking", "name": "搖椅", "price": 500, "area": "attic"},
	{"id": "hammock", "name": "吊床", "price": 500, "area": "tree"},
	{"id": "birdhouse", "name": "小鳥屋", "price": 400, "area": "tree"},
	{"id": "flag", "name": "秘密基地旗", "price": 350, "area": "tree"},
	{"id": "rowboat", "name": "小木船", "price": 700, "area": "boat"},
	{"id": "rodrack", "name": "釣竿架", "price": 450, "area": "boat"},
	{"id": "boatlamp", "name": "船燈", "price": 400, "area": "boat"},
	# 只能釣到的稀有家具（fish = true，不能用金幣買）
	{"id": "bottle", "name": "瓶中信", "price": 0, "area": "in", "fish": true},
	{"id": "fish_trophy", "name": "金魚擺飾", "price": 0, "area": "in", "fish": true},
	{"id": "anchor", "name": "古董船錨", "price": 0, "area": "out", "fish": true},
]

## 擴建空間 → 需要的擴建商品
const EXP_AREAS := {"attic": "exp_attic", "tree": "exp_tree", "boat": "exp_boat"}
## 章節風景（第 5～7 章全部過關才解鎖，只能參觀）
const SCENES := {"lake": 5, "peak": 6, "pier": 7}

## 2026-11-23 起主線金幣改依分數給（scripts/core/scoring.gd level_coins），這個常數只留給舊說明
const COINS_PER_STAR := 10
## 每日挑戰改依分數給（scoring.gd daily_coins）；30 是 3500 分以下的保底
const DAILY_COINS := 30


static func find(id: String) -> Dictionary:
	for it in ITEMS:
		if it["id"] == id:
			return it
	return {}


static func in_area(area: String) -> Array:
	var out := []
	for it in ITEMS:
		if String(it.get("area", "in")) == area:
			out.append(it)
	return out
