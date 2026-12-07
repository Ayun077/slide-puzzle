extends RefCounted
## 新手漸進解鎖（純資料，不依賴 Node）：
## 依主線簡單難度已過關數（cleared["a"]）逐步開放主頁入口，降低前 5 分鐘認知負擔。
## 2026-11-26：原本過第 5 關就幾乎全開，主頁一下子 13 個入口、沒有主次 → 拉長到第 15 關，
## 每 2～3 關開一個，玩家先熟悉「過關 → 拿家具 → 布置小木屋」這條主線，再慢慢加別的玩法。
## 2026-11-27 開發者：再拉長到第 25 關（主線 70 關，15 關約半小時就全開太快）；背包跟商店一起開。
## 每日挑戰不要太晚（第 7 關）：它是每天回來玩的理由。
## 2026-11-27 開發者（itch 試玩回饋）：「商店太晚出現、早期金幣用途不明」→ 商店改成過第 2 關就開（背包照舊第 10 關）。

## 2026-12-01 開發者：「推出的功能都在前二十關解鎖完畢」→ 全部壓到第 20 關內（主題 1 走完就全開）；背包與市集拆開，市集在第 10 關頭目之後
const REQ: Dictionary = {
	"cabin": 1,
	"store": 2,
	"gallery": 3,
	"character": 5,
	"daily": 6,
	"bag": 8,
	"market": 10,
	"pass": 5,  # 2026-12-07 開發者：「通行證改第五關解鎖」
	"endless": 15,
	"expedition": 18,
}

## 2026-12-01 開發者同意精簡表：先藏起來的功能（程式和存檔都留著，所有入口都不顯示、不提示解鎖）
## 通行證：付費線要等內購開了才有意義，現在只是一個看得到拿不到的入口
## 2026-12-07 開發者：「先把通行證的免費線打開」→ 不再藏，第 5 關解鎖（付費線仍看 Release.IAP）
const HIDDEN := []


## 營火之夜（只在晚上出現的主頁小按鈕）：2026-11-28 開發者「營火之夜等解鎖後再出現」→ 主線過 NIGHT_REQ 關才顯示。
## 不放進 REQ：它沒有固定入口（白天不在主頁），不跳說明卡、不亮紅點
const NIGHT_REQ := 12


## 舊版門檻（2026-11-26 以前）：舊存檔照這個表算已經開過的功能，改版後不會被重新鎖上
const LEGACY_REQ: Dictionary = {
	"cabin": 1, "gallery": 1, "pass": 1, "character": 2, "store": 2,
	"daily": 3, "endless": 3, "expedition": 5, "bag": 5, "market": 5,
}

const NAMES: Dictionary = {
	"cabin": "營地",
	"gallery": "收藏",
	"pass": "通行證",
	"character": "人物",
	"store": "商店",
	"daily": "每日挑戰",
	"endless": "無限模式",
	"expedition": "森林探險",
	"bag": "背包",
	"market": "市集",
}


static func cleared_count(store) -> int:
	return (store.data["cleared"]["a"] as Array).size()


static func need(feature: String) -> int:
	return int(REQ.get(feature, 0))


static func is_open(store, feature: String) -> bool:
	if feature in HIDDEN:
		return false
	if not REQ.has(feature):
		return true
	if feature in (store.data.get("unlocked", []) as Array):
		return true
	return cleared_count(store) >= int(REQ[feature])


## 舊存檔（沒有 unlocked 欄位）讀進來時：依舊門檻已經開過的功能
static func legacy_open(cleared: int) -> Array:
	var out := []
	for k in LEGACY_REQ:
		if cleared >= int(LEGACY_REQ[k]):
			out.append(String(k))
	return out


## 下一個還沒開的功能：[功能, 需要過幾關]；全開回傳 []
static func next_locked(store) -> Array:
	var best := []
	for k in REQ:
		if k in HIDDEN or is_open(store, String(k)):
			continue
		if best.is_empty() or int(REQ[k]) < int(best[1]):
			best = [String(k), int(REQ[k])]
	return best


## store 有給的話，舊存檔早就開過的功能（unlocked）不再算「新解鎖」
static func newly_unlocked(prev_cleared: int, now_cleared: int, store = null) -> Array[String]:
	var out: Array[String] = []
	var had: Array = store.data.get("unlocked", []) if store != null else []
	for k in REQ:
		var req := int(REQ[k])
		if k in HIDDEN:
			continue
		if prev_cleared < req and now_cleared >= req and not k in had:
			out.append(String(k))
	return out
