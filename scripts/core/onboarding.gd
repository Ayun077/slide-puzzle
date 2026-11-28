extends RefCounted
## 新手引導用的文字資料（純資料，不依賴 Node）：開場故事、解鎖新功能說明卡。畫面在 scripts/ui/main_menu.gd

## 開場故事（2026-11-26 開發者：「一開始的新手引導太快了，稍微做點背景」）：三頁，最後一頁才講玩法、開始第 1 關
const STORY := [
	["森林深處的小木屋", "你搬進了森林深處的一間小木屋。\n屋子空蕩蕩的，只有門前一條小路和滿山的樹。"],
	["會說故事的方塊", "森林裡散落著神奇的木頭方塊。\n把它們一塊塊拆開，就會拼出藏在裡面的像素畫，還能換到金幣和家具。"],
	["歡迎來到方塊森林！", "點選方塊讓它沿箭頭滑出，在下方湊滿連續 3 個同色即可消除。\n先試試看第 1 關「蘋果」吧！"],
]


## 解鎖新功能的引導（2026-11-26 開發者：「解鎖了並沒有跳出引導，請按解鎖的功能提供引導」）：
## 回到主頁時，已解鎖但還沒介紹過的功能一個一個跳說明卡，可以直接「去看看」。每項：[圖示, 說明]
## 主線早就過了所有解鎖關卡的舊存檔不補跳（直接記成看過）。
const UNLOCK_GUIDE := {
	"cabin": ["house", "過關拿到的家具會放進小木屋。\n進去看看，把它布置成你喜歡的樣子！"],
	"gallery": ["book", "拆完的像素畫都收在圖鑑裡。\n集滿一個系列、或整個系列都拿 3 星，就能領取獎勵。"],
	"pass": ["star", "過關會累積通行證經驗，升級就能領取金幣和道具。\n每兩週換一期，記得回來領！"],
	"character": ["flower", "小木屋的主人就是你！\n在這裡換髮型、衣服和配件。"],
	"store": ["coin", "過關拿到的金幣可以在這裡買提示、撤銷等道具，卡關時很好用！\n之後還能買寵物、小屋主題和方塊造型。"],
	"daily": ["calendar_s", "每天一關，全世界都是同一題。\n不能用道具、每天 3 次機會，完成還有今日好運加成。"],
	"endless": ["blocks", "方塊會一直從上面掉下來，看你能撐多久、拿多少分。"],
	"expedition": ["tower", "一層一層往上爬的冒險：路上有岔路、事件和頭目。"],
	"bag": ["bag", "探險和釣魚拿到的稀有物品都放在背包裡，可以到市集交換。"],
}


# ---------- 說明卡的節奏（2026-11-28 開發者同意：一次只跳一張，其他亮紅點） ----------
## 前幾關幾乎每關都解鎖一個功能（小木屋 1、商店 2、圖鑑 3、人物 5），每次回主頁都跳卡會一直打斷玩家。
## 規則：一次回主頁最多跳一張；距離上一張至少再過 GUIDE_GAP 關才跳下一張；
## 沒輪到的功能在入口亮紅點，玩家自己點進去就算看過，不再跳卡。

const Unlocks = preload("res://scripts/core/unlocks.gd")
const GUIDE_GAP := 2


## 已解鎖、還沒介紹過的功能（照解鎖順序）。早就玩過的舊存檔功能直接記成看過（會改 store，呼叫的人負責存檔）
static func pending_guides(store) -> Array:
	var seen: Array = store.data["seen_intro"]
	var had: Array = store.data.get("unlocked", [])
	var cleared := Unlocks.cleared_count(store)
	var out := []
	for k in Unlocks.REQ:
		var feat := String(k)
		var key := "unlock_" + feat
		if key in seen or not Unlocks.is_open(store, feat):
			continue
		if feat in had or cleared > Unlocks.need(feat) + 3:
			seen.append(key)  # 舊存檔：早就玩過這個功能，不補介紹
			continue
		out.append(feat)
	out.sort_custom(func(a, b): return Unlocks.need(a) < Unlocks.need(b))
	return out


## pending：pending_guides 的結果；cleared：目前過關數；last：上一次跳卡時的過關數（-1 = 還沒跳過）
## → {popup: 這次要跳卡的功能（"" = 不跳）, dots: 只亮紅點的功能}
static func guide_plan(pending: Array, cleared: int, last: int) -> Dictionary:
	if pending.is_empty():
		return {"popup": "", "dots": []}
	if last < 0 or cleared - last >= GUIDE_GAP:
		return {"popup": String(pending[0]), "dots": pending.slice(1)}
	return {"popup": "", "dots": pending.duplicate()}
