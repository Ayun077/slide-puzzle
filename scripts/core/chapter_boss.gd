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

const AFeatures = preload("res://scripts/proto_a/a_features.gd")
const ABoard = preload("res://scripts/proto_a/a_board.gd")

const EVERY := 10
const BONUS_GOLD := 200
const ATTACK_SEC := [30, 28, 26, 24, 22, 20, 20]  # 第 1～7 章頭目幾秒沒消除就攻擊

const BOSSES := [
	{"kind": "squirrel", "name": "木屑松鼠", "line": "木工房的方塊都是我的！", "skill": "", "feats": {}},
	{"kind": "fox", "name": "惡作劇狐狸", "line": "小鎮的信件被我打包成方塊了～", "skill": "變色把戲：方塊會一直換顏色", "feats": {"chameleons": 2}},
	{"kind": "hedgehog", "name": "刺刺刺蝟", "line": "想過去？先拆掉我的刺刺方塊！", "skill": "刺刺炸彈：數字歸零前要讓它滑出", "feats": {"bombs": 1}},
	{"kind": "tiger", "name": "曬太陽老虎", "line": "別吵我睡午覺……除非你拆得完。", "skill": "懶洋洋綁繩：兩塊綁在一起才走得動", "feats": {"ties": 2}},
	{"kind": "owl", "name": "湖畔貓頭鷹", "line": "這道題，連我都想了一整晚。", "skill": "夜色變幻：更多會換顏色的方塊", "feats": {"chameleons": 3}},
	{"kind": "gorilla", "name": "山頂大猩猩", "line": "山頂的方塊，比石頭還硬！", "skill": "落石炸彈：兩顆炸彈同時倒數", "feats": {"bombs": 2}},
	{"kind": "rabbit", "name": "兔船長", "line": "碼頭的最後一箱貨，看你拆不拆得完！", "skill": "全員出動：綁繩、炸彈、變色一起來", "feats": {"ties": 1, "bombs": 1, "chameleons": 1}},
]


static func is_boss(proto: String, level: int) -> bool:
	return proto == "a" and level > 0 and level % EVERY == 0


## 第幾關的頭目（不是頭目關回傳 {}）；超過 7 章時輪流
static func of(proto: String, level: int) -> Dictionary:
	if not is_boss(proto, level):
		return {}
	var b: Dictionary = BOSSES[(level / EVERY - 1) % BOSSES.size()].duplicate()
	b["chapter"] = level / EVERY
	return b


## 頭目關的關卡：加裝這個頭目的特殊方塊（種子由關卡編號決定，每次都一樣）
static func prepare(level: Dictionary, level_no: int) -> Dictionary:
	var b := of("a", level_no)
	var feats: Dictionary = b.get("feats", {})
	if b.is_empty() or feats.is_empty() or not level.has("solution"):
		return level
	var rng := RandomNumberGenerator.new()
	rng.seed = 7919 * level_no + 17
	return AFeatures.decorate(level, feats, rng)


## 頭目攻擊倒數幾秒（第幾章越後面越短）
static func attack_seconds(level_no: int) -> float:
	var ch := clampi(level_no / EVERY, 1, ATTACK_SEC.size())
	return float(ATTACK_SEC[ch - 1])


## 倒數往前走 delta 秒：[剩幾秒, 這一下有沒有攻擊]（攻擊後倒數重新開始）
static func tick(left: float, delta: float, full: float) -> Array:
	left -= delta
	if left <= 0.0:
		return [full, true]
	return [left, false]
