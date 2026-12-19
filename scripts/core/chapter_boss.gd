extends RefCounted
## 章末頭目（2026-11-25 開發者選的玩法調整）：主線每章最後一關（第 10、20…70 關，本來就是「困難」節奏）當小頭目。
## 不改關卡內容（每關都驗證過有解），只加演出與獎勵：
##   開局頭目登場、右上角頭目血條（= 剩下的方塊）、拆一塊頭目晃一下、過關「打倒了 XX！」、第一次打倒多拿金幣。
## 動物圖用 pixel_pets / critters 現有的種類。
##
## 2026-11-27 開發者：「頭目跟一般關卡沒有差別，除了會顯示血條」→ 加兩個真正的玩法差異：
## ① 頭目攻擊：第一次點方塊後開始倒數，ATTACK_SEC 秒內沒有湊出消除，頭目就攻擊、扣 1 顆愛心；
##    每次消除都會打中頭目（暈眩）、倒數重來。設定、說明卡開著時暫停。
##    （本來想用「連續幾步沒消除」計量，但暫存區只有 5 格、連 5 步沒消除就已經輸了，而且任何過關路線的
##    消除與不消除步數總數都一樣，步數計量分不出玩得好不好 → 改成時間壓力，這才是一般關卡沒有的。）
## ② 頭目技能：第 2 章起每個頭目帶自己的特殊方塊（綁繩、變色龍、炸彈，主線一般關卡沒有），
##    用 AFeatures 依關卡的解加裝，加完仍有解；種子固定，每次進來都一樣。第 1 章頭目只有攻擊（先學會頭目戰）。
##
## 2026-11-27 開發者第二版：「第五關改成 10 秒內要點擊下一個方塊，第 70 關難到要在 3 秒內點擊」
## 「每 5 關新增小頭目，秒數與後 5 關的頭目相同」→
##   倒數改成「每讓一塊方塊動起來就重來」（點到鎖住的方塊不算），方塊動畫播放時暫停；
##   第 5、15…65 關是小頭目（只有攻擊倒數、沒有特殊方塊，關卡內容不變），秒數跟下一個章末頭目一樣。

const AFeatures = preload("res://scripts/proto_a/a_features.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")

const EVERY := 10
const BONUS_GOLD := 200
const MINI_BONUS_GOLD := 80
## 第 1～10 章（小頭目跟同一章的章末頭目）幾秒內沒點下一塊就攻擊。
## 第 8～10 章（2026-11-29 加到 100 關）維持 3 秒（開發者定的最快），難度改由頭目的特殊方塊增加
const ATTACK_SEC := [10, 9, 8, 6, 5, 4, 3, 3, 3, 3]

## 2026-12-01 改版：頭目跟著主題內容重排（花園的小豬在第 40 關…），倒數秒數仍照關卡位置
const BOSSES := [
	{"kind": "squirrel", "name": "木屑松鼠", "line": "木工房的方塊都是我的！", "lose": "好啦，其實是木匠借我玩的。", "skill": "", "feats": {}},
	{"kind": "fox", "name": "惡作劇狐狸", "line": "小鎮的信件被我打包成方塊了～", "lose": "信還你。我只偷看了一點點。", "skill": "變色把戲：方塊會一直換顏色", "feats": {"chameleons": 2}},
	{"kind": "hedgehog", "name": "刺刺刺蝟", "line": "想過去？先拆掉我的刺刺方塊！", "lose": "拆得好乾淨！刺都省得收了。", "skill": "刺刺炸彈：數字歸零前要讓它滑出", "feats": {"bombs": 1}},
	{"kind": "pig", "name": "貪吃小豬", "line": "花園的花都是我的，方塊也是！", "lose": "花還你，方塊也還你……便當可以留給我嗎？", "skill": "藤蔓綁繩：綁繩加上會換顏色的方塊", "feats": {"ties": 2, "chameleons": 1}},
	{"kind": "tiger", "name": "曬太陽老虎", "line": "別吵我睡午覺……除非你拆得完。", "lose": "拆完啦？那我繼續睡。", "skill": "懶洋洋綁繩：兩塊綁在一起才走得動", "feats": {"ties": 2}},
	{"kind": "rabbit", "name": "兔船長", "line": "碼頭的最後一箱貨，看你拆不拆得完！", "lose": "貨都到齊了，開船！", "skill": "全員出動：綁繩、炸彈、變色一起來", "feats": {"ties": 1, "bombs": 1, "chameleons": 1}},
	{"kind": "owl", "name": "湖畔貓頭鷹", "line": "這道題，連我都想了一整晚。", "lose": "原來是這樣拆。出題的那隻熊真壞。", "skill": "夜色變幻：更多會換顏色的方塊", "feats": {"chameleons": 3}},
	{"kind": "gorilla", "name": "山頂大猩猩", "line": "山頂的方塊，比石頭還硬！", "lose": "好吧，你比石頭還硬。", "skill": "落石炸彈：兩顆炸彈同時倒數", "feats": {"bombs": 2}},
	{"kind": "deer", "name": "星空小鹿", "line": "星星排好了，你拆得動嗎？", "lose": "亂掉的星星，也很好看。", "skill": "流星炸彈：會換顏色的方塊加上炸彈", "feats": {"chameleons": 2, "bombs": 1}},
	{"kind": "dragon", "name": "城堡守護龍", "line": "走到這裡的人，你是第一個！", "lose": "去吧，有隻熊等你很久了。", "skill": "守護龍的考驗：綁繩、兩顆炸彈、變色一起來", "feats": {"ties": 1, "bombs": 2, "chameleons": 1}},
]


## 小頭目：第 5、15…65 關（跟同一章的章末頭目一樣快，沒有特殊方塊）
const MINIS := [
	{"kind": "cat_orange", "name": "貪睡橘貓", "line": "這些方塊是我的貓窩，不准拿！", "lose": "好吧，貓窩分你一半。"},
	{"kind": "shiba", "name": "看門柴犬", "line": "汪！要過去得先手腳快一點！", "lose": "汪！通過！摸一下頭再走。"},
	{"kind": "lop", "name": "垂耳兔小隊長", "line": "小隊長命令：三秒內動起來！", "lose": "小隊長宣布：你升官了！"},
	{"kind": "frog", "name": "花園青蛙", "line": "花園的方塊，一塊都不准摘！", "lose": "呱……留一朵花給我就好。"},
	{"kind": "calico", "name": "三花貓班長", "line": "點名！動作慢的要罰站～", "lose": "全員到齊，下課！"},
	{"kind": "bluesheep", "name": "碼頭綿羊", "line": "咩～跟得上我的節奏嗎？", "lose": "咩～原來跟不上的是我。"},
	{"kind": "dog", "name": "巡山小狗", "line": "山路上的方塊歸我巡邏！", "lose": "巡邏結束！這段路我陪你走。"},
	{"kind": "snowfox", "name": "雪地狐狸", "line": "雪一下，方塊就凍住啦！", "lose": "雪停了，路給你過。"},
	{"kind": "bat", "name": "夜空蝙蝠", "line": "天黑了，方塊歸我管～", "lose": "天快亮了，我先回家睡～"},
	{"kind": "penguin", "name": "守門企鵝", "line": "城門由我守，快一點才過得去！", "lose": "城門開了，小心地滑。"},
]


## 頭目關（章末頭目或小頭目）
static func is_boss(proto: String, level: int) -> bool:
	return proto == "a" and level > 0 and level % (EVERY / 2) == 0


static func is_mini(proto: String, level: int) -> bool:
	return is_boss(proto, level) and level % EVERY != 0


## 第幾關的頭目（不是頭目關回傳 {}）；超過 10 章時輪流
static func of(proto: String, level: int) -> Dictionary:
	if not is_boss(proto, level):
		return {}
	if is_mini(proto, level):
		var m: Dictionary = MINIS[(level / EVERY) % MINIS.size()].duplicate()
		m["chapter"] = level / EVERY + 1
		m["mini"] = true
		m["skill"] = ""
		m["feats"] = {}
		return m
	var b: Dictionary = BOSSES[(level / EVERY - 1) % BOSSES.size()].duplicate()
	b["chapter"] = level / EVERY
	return b


## 第一次打倒的額外金幣
static func bonus_gold(level_no: int) -> int:
	return MINI_BONUS_GOLD if is_mini("a", level_no) else BONUS_GOLD


## 頭目關的關卡：加裝這個頭目的特殊方塊（種子由關卡編號決定，每次都一樣）
static func prepare(level: Dictionary, level_no: int) -> Dictionary:
	var b := of("a", level_no)
	var feats: Dictionary = b.get("feats", {})
	if b.is_empty() or feats.is_empty() or not level.has("solution"):
		return level
	var rng := RandomNumberGenerator.new()
	rng.seed = 7919 * level_no + 17
	return AFeatures.decorate(level, feats, rng)


## 頭目攻擊倒數幾秒（第幾章越後面越短；小頭目跟後面 5 關的章末頭目一樣）
static func attack_seconds(level_no: int) -> float:
	var ch := clampi((level_no + EVERY - 1) / EVERY, 1, ATTACK_SEC.size())
	return float(ATTACK_SEC[ch - 1])


## 倒數往前走 delta 秒：[剩幾秒, 這一下有沒有攻擊]（攻擊後倒數重新開始）
static func tick(left: float, delta: float, full: float) -> Array:
	left -= delta
	if left <= 0.0:
		return [full, true]
	return [left, false]
