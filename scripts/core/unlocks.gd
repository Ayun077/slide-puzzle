extends RefCounted
## 新手漸進解鎖（純資料，不依賴 Node）：
## 依主線簡單難度已過關數（cleared["a"]）逐步開放主頁入口，降低前 5 分鐘認知負擔。

const REQ: Dictionary = {
	"cabin": 1,
	"gallery": 1,
	"pass": 1,
	"character": 2,
	"store": 2,
	"daily": 3,
	"endless": 3,
	"expedition": 5,
	"bag": 5,
}

const NAMES: Dictionary = {
	"cabin": "小木屋",
	"gallery": "圖鑑",
	"pass": "通行證",
	"character": "人物",
	"store": "商店",
	"daily": "每日挑戰",
	"endless": "無限模式",
	"expedition": "森林探險",
	"bag": "背包・市集",
}


static func cleared_count(store) -> int:
	return (store.data["cleared"]["a"] as Array).size()


static func need(feature: String) -> int:
	return int(REQ.get(feature, 0))


static func is_open(store, feature: String) -> bool:
	if not REQ.has(feature):
		return true
	return cleared_count(store) >= int(REQ[feature])


static func newly_unlocked(prev_cleared: int, now_cleared: int) -> Array[String]:
	var out: Array[String] = []
	for k in REQ:
		var req := int(REQ[k])
		if prev_cleared < req and now_cleared >= req:
			out.append(String(k))
	return out
