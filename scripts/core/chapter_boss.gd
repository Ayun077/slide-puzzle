extends RefCounted
## 章末頭目（2026-11-25 開發者選的玩法調整）：主線每章最後一關（第 10、20…70 關，本來就是「困難」節奏）當小頭目。
## 不改關卡內容（每關都驗證過有解），只加演出與獎勵：
##   開局頭目登場、右上角頭目血條（= 剩下的方塊）、拆一塊頭目晃一下、過關「打倒了 XX！」、第一次打倒多拿金幣。
## 動物圖用 pixel_pets / critters 現有的種類。

const EVERY := 10
const BONUS_GOLD := 200

const BOSSES := [
	{"kind": "squirrel", "name": "木屑松鼠", "line": "木工房的方塊都是我的！"},
	{"kind": "fox", "name": "惡作劇狐狸", "line": "小鎮的信件被我打包成方塊了～"},
	{"kind": "hedgehog", "name": "刺刺刺蝟", "line": "想過去？先拆掉我的刺刺方塊！"},
	{"kind": "tiger", "name": "曬太陽老虎", "line": "別吵我睡午覺……除非你拆得完。"},
	{"kind": "owl", "name": "湖畔貓頭鷹", "line": "這道題，連我都想了一整晚。"},
	{"kind": "gorilla", "name": "山頂大猩猩", "line": "山頂的方塊，比石頭還硬！"},
	{"kind": "rabbit", "name": "兔船長", "line": "碼頭的最後一箱貨，看你拆不拆得完！"},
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
