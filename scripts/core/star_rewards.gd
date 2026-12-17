extends RefCounted
## 星星獎勵（2026-12-17 試玩回饋：過關一次 100 金幣、寵物要五千，中間沒有大一點的金幣可拿）：
## 主線星星累積到一定數量送一包金幣，過關時自動發，不用另外領。純資料，不依賴 Node。

## [要幾顆星, 送多少金幣]，由少到多
const STEPS := [
	[12, 500], [24, 500], [36, 800], [48, 800], [60, 1000], [80, 1000],
	[100, 1200], [130, 1200], [160, 1200], [200, 1500], [250, 1500], [300, 1500],
]


## 目前的星星數（跟主頁左上角的數字一樣）
static func stars(store) -> int:
	return store.total_stars("a") + store.total_stars("p")


static func claimed(store, need: int) -> bool:
	for v in store.data["star_claimed"]:
		if int(v) == need:  # 存檔讀回來是小數
			return true
	return false


## 發出所有到了還沒拿的獎勵，回傳這次一共多少金幣（0 = 沒有）
static func grant(store) -> int:
	var have := stars(store)
	var sum := 0
	for s: Array in STEPS:
		if have >= int(s[0]) and not claimed(store, int(s[0])):
			store.data["star_claimed"].append(int(s[0]))
			sum += int(s[1])
	if sum > 0:
		store.add_gold(sum)
	return sum


## 下一個還沒到的獎勵 [要幾顆星, 金幣]；全拿完回傳空陣列
static func next(store) -> Array:
	var have := stars(store)
	for s: Array in STEPS:
		if have < int(s[0]):
			return s
	return []
