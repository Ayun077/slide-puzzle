extends RefCounted
## 小木屋家具目錄（純資料）。每件家具有固定位置，買了就擺上去。
## 價格以金幣計：主線／推動模式過關得「星數 × 10」，每日挑戰第一次完成得 30。

const ITEMS := [
	{"id": "rug", "name": "編織地毯", "price": 60},
	{"id": "plant", "name": "綠色盆栽", "price": 50},
	{"id": "chair", "name": "木頭椅子", "price": 60},
	{"id": "table", "name": "小木桌", "price": 80},
	{"id": "lamp", "name": "暖光檯燈", "price": 70},
	{"id": "clock", "name": "咕咕掛鐘", "price": 90},
	{"id": "window", "name": "格子窗與窗簾", "price": 100},
	{"id": "frame", "name": "像素畫相框", "price": 80},
	{"id": "bookshelf", "name": "書櫃", "price": 120},
	{"id": "bed", "name": "小床", "price": 150},
	{"id": "fireplace", "name": "壁爐", "price": 180},
	{"id": "cat", "name": "橘貓室友", "price": 200},
]

const COINS_PER_STAR := 10
const DAILY_COINS := 30


static func find(id: String) -> Dictionary:
	for it in ITEMS:
		if it["id"] == id:
			return it
	return {}
