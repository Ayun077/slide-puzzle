extends RefCounted
## 新手引導用的文字資料（純資料，不依賴 Node）：開場故事、解鎖新功能說明卡。畫面在 scripts/ui/main_menu.gd

## 開場故事（2026-11-26 開發者：「一開始的新手引導太快了，稍微做點背景」；2026-12-01 改名後改成露營之旅）：三頁，最後一頁才講玩法、開始第 1 關
const STORY := [
	["出發去露營！", "你背著帳篷，來到山腳下的營地。\n營地旁有一間空蕩蕩的小木屋，就當作這趟旅程的基地吧。"],
	["會說故事的方塊", "營地四周散落著神奇的木頭方塊。\n把它們一塊塊拆開，就會拼出藏在裡面的像素畫，還能換到金幣和露營用品。\n拆完一區，就沿著地圖往下一個營地出發！"],
	["歡迎來到方塊露營！", "點選方塊讓它沿箭頭滑出，在下方湊滿連續 3 個同色即可消除。\n先試試看第 1 關「蘋果」吧！"],
]


## 解鎖新功能的引導（2026-11-26 開發者：「解鎖了並沒有跳出引導，請按解鎖的功能提供引導」）：
## 回到主頁時，已解鎖但還沒介紹過的功能一個一個跳說明卡，可以直接「去看看」。每項：[圖示, 說明]
## 主線早就過了所有解鎖關卡的舊存檔不補跳（直接記成看過）。
const UNLOCK_GUIDE := {
	"cabin": ["house", "帳篷和營火都搭好了，這裡就是你的營地！\n過關拿到的家具可以擺在營地或小木屋裡。"],
	"gallery": ["book", "拆完的像素畫都收在「收藏」裡。\n集滿一個系列、或整個系列都拿 3 星，就能領取獎勵。"],
	"pass": ["star", "過關會累積通行證經驗，升級就能領取金幣和道具。\n每個月換一期，記得回來領！"],
	"character": ["flower", "小木屋的主人就是你！\n在這裡換髮型、衣服和配件。"],
	"store": ["coin", "過關拿到的金幣可以在這裡買提示、撤銷等道具，卡關時很好用！\n之後還能買寵物、小屋主題和方塊造型。"],
	"daily": ["calendar_s", "每天一關，全世界都是同一題。\n不能用道具、每天 3 次機會，完成還有今日好運加成。"],
	"endless": ["blocks", "方塊會一直從上面掉下來，看你能撐多久、拿多少分。"],
	"expedition": ["tower", "一層一層往上爬的冒險：路上有岔路、事件和頭目。"],
	"bag": ["bag", "釣到的魚、探險素材和稀有物品都放在背包裡。
在營地點營火，可以把魚和素材煮成料理。"],
	"market": ["coin", "大陸地圖上的市集小鎮開張了！
森林商人每天擺攤，可以用金幣買賣稀有物品。"],
}


## ---------- 遊戲說明（2026-11-30 開發者：「引導太少、功能說明不全」）----------
## 每個主題：[圖示, 標題, 說明]。三個地方用到（畫面在 main_menu.gd）：
## A. 第一次打開某個功能時跳一次（存檔 seen_intro "help_<key>"）；解鎖說明卡也改用這裡的完整說明
## B. 關卡裡的規則提示另外寫在 game_a.gd（第一次撞到方塊、第 2 關介紹道具）
## C. 設定 →「遊戲說明」可以隨時重看全部主題（照 HELP_ORDER 排）
const HELP := {
	"basics": ["blocks", "關卡怎麼玩", "點方塊，它會沿著箭頭方向滑出盤面，排進下方的暫存區。\n暫存區湊滿 3 個同色就會消除；暫存區滿了還湊不出來就失敗。\n方塊的路被擋住時會撞回來，扣 1 顆愛心。\n過關時剩幾顆愛心，就拿幾顆星。"],
	"items": ["bulb", "道具", "撤銷：退回上一步，撞掉的愛心也會回來。\n提示：讓下一步該點的方塊發光。\n暫存 +1：這次挑戰的暫存區多 1 格。\n道具用完可以到商店用金幣買。"],
	"cabin": ["house", "營地", "帳篷和營火一開始就搭好了，過關拿到的家具可以擺在營地或小木屋裡。\n每過一關，營地就長出一樣東西；每天有幾樣會熟，頭上冒泡泡時點一下就能採收。\n一整區全部過關，營地遠方會蓋起那一區的地標。\n信箱、營火料理、釣魚、營火之夜都在營地。"],
	"store": ["coin", "商店", "用過關賺到的金幣買道具：提示、撤銷、暫存 +1。\n還有寵物、唱片、小屋主題、方塊造型和相框，買了就能換上。"],
	"gallery": ["book", "收藏", "拆完的像素畫都收在這裡，依系列排好。\n集滿一個系列、或整個系列都拿 3 星，就能領取獎勵。\n貼紙簿也在這裡：達成各種成就就會拿到貼紙。"],
	"character": ["flower", "人物", "小木屋的主人就是你！\n在這裡換髮型、衣服和配件。"],
	"daily": ["calendar_s", "每日挑戰", "每天一關，全世界都是同一題。\n不能用道具，每天 3 次機會。\n每天都來完成，連續天數越多獎勵越好。"],
	"map": ["star", "大陸地圖", "主線關卡分成好幾個區域，每區 20 關，打倒區域裡的頭目就能往下一區走；點區域看那一區的路線。
每 5 關有一個頭目：倒數結束前要點下一塊方塊，不然會被頭目打中。
已經過的關可以重玩，也能看最快完美通關的紀錄；簡單模式全部過關後，會開啟困難模式。"],
	"mailbox": ["stamp", "訪客與信箱", "每天會有一位動物訪客上門，請你幫忙找一樣東西（魚、素材或料理）。\n交給牠就能拿到金幣、通行證經驗和一封信。\n信都收在屋外營地的信箱裡，有新信時營地會亮紅點。"],
	"bag": ["bag", "背包", "探險素材、釣到的魚、料理和稀有物品都放在背包。
在營地點營火，可以把魚和素材煮成料理，拿去交給訪客。"],
	"market": ["coin", "市集", "市集小鎮在大陸地圖上，每天有森林商人擺攤，可以用金幣買賣稀有物品。
每筆成交收一點手續費；商人的貨每天換一批。"],
	"fishing": ["leaf", "釣魚", "每天可以免費釣 5 次。\n浮標沉下去時拉竿，再在指針停在綠色區域時收線。\n越稀有的魚，綠色區域越窄；還有只能用釣的稀有家具。"],
	"music": ["flower", "音樂盒", "選一張唱片，主頁和小木屋就會播那首音樂；主頁上方的「音樂盒」按鈕隨時能換。
唱片可以在商店買，也能從釣魚、森林探險、季節祭典和貼紙簿拿到；還沒拿到的唱片可以先試聽整首。"],
	"album": ["brush", "相簿", "在小木屋按「拍照」，照片會存進相簿，最多留 60 張。
網頁版點照片可以「分享」給朋友。"],
	"pass": ["star", "通行證", "過關、完成訪客委託都會累積經驗，每 50 點升一級，共 15 級，每一級都有獎勵。\n每個月換一期，經驗會重新開始。\n重玩關卡時，只有多拿到的星星才算經驗。"],
	"endless": ["blocks", "無限模式", "方塊會一排排從上面掉下來，看你能撐多久、拿多少分。\n暫存區爆滿會丟掉一塊並扣 1 顆愛心。\n每週的最高分都會記下來。"],
	"night": ["bulb", "營火之夜", "晚上 6 點到早上 6 點才會出現。\n盤面會變暗，只看得到營火和提燈照亮的地方。\n每晚第一次完成有金幣獎勵。"],
	"festival": ["flower", "季節祭典", "每年四次、每次一週。\n祭典期間有 5 張祭典關卡，每張第一次過關拿 3 枚祭典章。\n祭典章可以換限定家具；全部過關還送限定唱片。"],
	"expedition": ["tower", "森林探險", "從山腳爬到山頂共 15 層，每天可以出發 2 次。\n每層選一條岔路：步道關卡、營地、小販、事件、寶箱或小遊戲。\n第 5、10、15 層有頭目。生命 3 條，用完這一趟就結束。\n路上拿到的稀有素材會放進背包。"],
	"records": ["trophy", "我的紀錄", "你的各種成績都記在這裡：每日挑戰、總分和無限模式的最佳紀錄。"],
}
const HELP_ORDER := ["basics", "items", "cabin", "store", "gallery", "character", "daily", "map", "mailbox", "bag", "market", "fishing", "music", "album", "pass", "endless", "night", "festival", "expedition", "records"]


## 第一次打開這個功能要不要跳說明（會記進 seen_intro，呼叫的人負責存檔）
static func take_help(store, key: String) -> bool:
	var seen: Array = store.data["seen_intro"]
	if not HELP.has(key) or ("help_" + key) in seen:
		return false
	seen.append("help_" + key)
	return true


# ---------- 說明卡的節奏（2026-11-28 開發者同意：一次只跳一張，其他亮紅點） ----------
## 前幾關幾乎每關都解鎖一個功能（小木屋 1、商店 2、圖鑑 3、人物 5），每次回主頁都跳卡會一直打斷玩家。
## 規則：一次回主頁最多跳一張；距離上一張至少再過 GUIDE_GAP 關才跳下一張；
## 沒輪到的功能在入口亮紅點，玩家自己點進去就算看過，不再跳卡。

## 2026-12-01 開發者同意「步調放慢」：前 20 關解鎖 10 個功能，跳卡會一直打斷 → 只有營地（小木屋）和商店（卡關用的道具）會跳卡，
## 其他功能只在入口亮紅點，第一次點進去才看說明（help_once）。
const Unlocks = preload("res://scripts/core/unlocks.gd")
const GUIDE_GAP := 2
const POPUP_FEATS := ["cabin", "store"]
## 解鎖後過了這麼多關還沒點，就不再亮紅點（舊存檔早就玩過的功能也照這個直接記成看過）
const DOT_KEEP := 10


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
		if feat in had or cleared > Unlocks.need(feat) + DOT_KEEP:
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
	var dots: Array = pending.duplicate()
	if last < 0 or cleared - last >= GUIDE_GAP:
		for f in pending:
			if String(f) in POPUP_FEATS:
				dots.erase(f)
				return {"popup": String(f), "dots": dots}
	return {"popup": "", "dots": dots}
