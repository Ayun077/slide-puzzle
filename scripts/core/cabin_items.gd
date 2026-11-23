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
]

const COINS_PER_STAR := 10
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
