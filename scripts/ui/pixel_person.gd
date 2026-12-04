extends RefCounted
## 像素人物（2026-11-24，啟動參數 --pixel 時 Critters.person 改用這個）。
## 20×40 的格子分層疊起來：女生長髮（身體後面）→ 身體（服裝＋腳）→ 臉 → 頭髮 → 女生前髮束 → 頭飾 → 臉飾。
## 每層是一組字串，"." 不蓋掉底下；列號 r 以臉頂端附近為基準（r0 = 毛線帽毛球），r-10 起可畫高帽子。
## 大寫／小寫成對的代號會換成玩家選的顏色（小寫是暗面），其他代號是固定色。

## 匯出的正式版（手機）一律是像素風；電腦上開發時用 -- --pixel 切換（不帶參數 = 舊的平滑畫風，測試照舊）
static var enabled: bool = "--pixel" in OS.get_cmdline_user_args() or OS.has_feature("template")

const W := 20
const H := 40
const TOP := -10  # 第一列的 r
const PAD := 4    # 左右各多留 4 格：手往斜上方舉高、拿應援棒時會超出 20 格（2026-11-25）
const GW := W + PAD * 2

const FIXED := {
	"K": "#3a2414", "W": "#fffaf0", "w": "#fffaf0", "n": "#e3d7c3", "E": "#2b1a10",
	"U": "#ffe27a", "O": "#6b4428", "o": "#4e301c", "I": "#fffaf0", "i": "#e2dccf",
	"A": "#f2994a", "a": "#c9762f", "X": "#e5484d", "x": "#b8363b", "V": "#8f99a6",
	"Z": "#f2c037", "z": "#b8892e", "J": "#f0d690", "j": "#c9ae62", "C": "#5fae58",
	"c": "#3f8a3e", "D": "#2a2a30", "F": "#f48fb1", "M": "#6fb04a", "L": "#6b4a9e",
	"l": "#4a3270", "e": "#6baed6", "f": "#c98a5a", "m": "#5a3b22", "k": "#e8b07a",
	"T": "#c3cad3", "1": "#fff6c8", "2": "#ff6fae",
}

# ---------- 臉（r9～r17）----------
const FACE_BOY := [9, [
	"..KSSSSSSSSSSSSSSK..",
	".KSSSSSSSSSSSSSSSSK.",
	".KSSSSSSSSSSSSSSSsK.",
	".KSSSSSSSSSSSSSSSsK.",
	".KSSSwESSSSSSwESSsK.",
	".KSSSEESSSSSSEESSsK.",
	".KSSSEESSSSSSEESSsK.",
	"..KSPPSSS99SSSPPSK..",
	"...KKSSSSSSSSSSKK...",
]]
const FACE_GIRL := [9, [
	"..KSSSSSSSSSSSSSSK..",
	".KSSSSSSSSSSSSSSSSK.",
	".KSSSSSSSSSSSSSSSsK.",
	".KSSSSSSSSSSSSSSSsK.",
	".KSSKwESSSSSSwEKSsK.",
	".KSSSEESSSSSSEESSsK.",
	".KSSSEESSSSSSEESSsK.",
	"..KSPPSSS99SSSPPSK..",
	"...KKSSSSSSSSSSKK...",
]]

# ---------- 頭髮 ----------
## 戴帽子時：只露出帽緣下的瀏海和鬢角
const HAIR_COVER_BOY := [8, [
	"..KHHHHHHHHHHHHHHK..",
	"...HHHH.H......HH...",
	"..HH............HH..",
	"..H..............H..",
]]
const HAIR_COVER_GIRL := [8, [
	"..KHHHHHHHHHHHHHHK..",
	"...HHHHHHHH..HHHH...",
	"..HHHH.HH......HHH..",
	"..HH............HH..",
]]
## 不戴帽子（或髮箍、皇冠）：頭頂的頭髮。男生三撮翹髮
const HAIR_BARE_BOY := [3, [
	"......KK.KK.KK......",
	".....KHHKHHKHHK.....",
	"....KHHHHHHHHHHK....",
	"...KHHhHHHHHHHHHK...",
	"..KHHHHHHHHHHHHhHK..",
	"..KHHHHHHHHHHHHHHK..",
	"..KHHHHHHSHSSSSHHK..",
	"..HHH...........HH..",
	"..H..............H..",
]]
const HAIR_BARE_GIRL := [4, [
	"......KKKKKKKK......",
	"....KKHHHHHHHHKK....",
	"...KHHHHHHhHHHHHK...",
	"..KHHHHHHHhHHHHHHK..",
	"..KHHHHHHHHHHHHHHK..",
	"...HHHHHHHH..HHHH...",
	"..HHHH.HH......HHH..",
	"..HH............HH..",
]]
## 女生長髮：畫在身體後面，從頭兩側垂到肩膀下
const HAIR_BACK_GIRL := [9, [
	".KHHHHHHHHHHHHHHHHK.",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHHHHHHHHHHHHHHHHHHK",
	"KHhHHHHHHHHHHHHHHhHK",
	"KHhK............KhHK",
	"KHhK............KhHK",
	"KhHK............KHhK",
	"KHhK............KhHK",
	"KhHK............KHhK",
	".KK..............KK.",
]]
## 女生垂在臉旁、肩膀前的兩束頭髮
const LOCKS_GIRL := [12, [
	"KH................HK",
	"KH................HK",
	"KH................HK",
	"KHH..............HHK",
	".KH..............HK.",
	".KH..............HK.",
	".KHK............KHK.",
	"..K..............K..",
]]
## 女生不戴帽子時的紅色小髮夾
const CLIP_GIRL := [6, [
	"....KK..............",
	"...KXXK.............",
	"...KxXK.............",
	"....KK..............",
]]

# ---------- 身體（r18～r25）＋腳 ----------
const TORSO := {
	"": [18, [
		"...KGGGGGGGGGGGgK...",
		"..KYYGGGGGGGGGGYYK..",
		".KYyKYBYYYYYYBYKyYK.",
		".KYyKYBBBBBBBbYKyYK.",
		".KYyKYBBUBBUBbYKyYK.",
		".KSSKBBBBBBBBBbKSSK.",
		"..KKKBBBbBBbBBBKKK..",
		"....KBBBBBBBBBbK....",
	]],
	"girl": [18, [
		"...KGGGGGGGGGGGgK...",
		"..KYYGGGGGGGGGGYYK..",
		".KYyKYBYYYYYYBYKyYK.",
		".KYyKYBBBBBBBbYKyYK.",
		".KYyKYBBBBBBBbYKyYK.",
		".KSSKBBBBBBBBBbKSSK.",
		"..KKBBBBBBBBBBBBKK..",
		"..KBBBBBBBBBBBBBbK..",
		".KWWWWWWWWWWWWWWWWK.",
	]],
	"hoodie": [18, [
		"...KyYYYYYYYYYYyK...",
		"..KYYYYWYYYYWYYYYK..",
		".KYyKYYWYYYYWYYKyYK.",
		".KYyKYYYYYYYYYYKyYK.",
		".KYyKYyyyyyyyyYKyYK.",
		".KSSKYyYYYYYYyYKSSK.",
		"..KKKYYYYYYYYYYKKK..",
		"....KyyyyyyyyyyK....",
	]],
	"dress": [18, [
		"...KWWWWWWWWWWWWK...",
		"..KYYWWWWWWWWWWYYK..",
		".KYyKYYYYYYYYYYKyYK.",
		".KYyKYYYYYYYYYYKyYK.",
		".KYyKyyyyyyyyyyKyYK.",
		".KSSKYYYYYYYYYYKSSK.",
		"..KYYYYYYYYYYYYYYK..",
		".KYyYyYyYyYyYyYyYyK.",
	]],
	"sailor": [18, [
		"...KBBBBBBBBBBBBK...",
		"..KYBWBBBBBBBBWBYK..",
		".KYyKYBBXXXXBBYKyYK.",
		".KYyKYYYBXXBYYYKyYK.",
		".KYyKYYYYXXYYYYKyYK.",
		".KSSKYYYYYYYYYYKSSK.",
		"..KKKBBBBBBBBBBKKK..",
		"....KBBBBBBBBBbK....",
	]],
	"raincoat": [18, [
		"...KYYYYYYYYYYYYK...",
		"..KYYYYYYyYYYYYYYK..",
		".KYyKYYYYyYYYYYKyYK.",
		".KYyKYYYYyUYYYYKyYK.",
		".KYyKYYYYyYYYYYKyYK.",
		".KSSKYYYYyUYYYYKSSK.",
		"..KKKYYYYyYYYYYKKK..",
		"....KyyyyyyyyyyK....",
	]],
	"yukata": [18, [
		"...KYWSSSSSSSSWYK...",
		"..KYYYWSSSSSSWYYYK..",
		".KYWKYYWYYSWYYWKyYK.",
		".KYyKYYYYWYYYYYKyWK.",
		".KYyKAAAAAAAAAAKyYK.",
		".KSSKAaAAAAAAaAKSSK.",
		"..KKKYYWYYYYWYYKKK..",
		"....KYYYYYWYYYyK....",
	]],
	"suit": [18, [
		"...KYWWWWWWWWWWYK...",
		"..KYYYWWWWWWWWYYYK..",
		".KYyKYYWWXXWWYYKyYK.",
		".KYyKYYYWXXWYYYKyYK.",
		".KYyKYYYYXXYYYYKyYK.",
		".KSSKYYYUYYUYYYKSSK.",
		"..KKKBBBBBBBBBBKKK..",
		"....KBBBBBBBBBbK....",
	]],
	"chef": [18, [
		"...KXXXXXXXXXXXXK...",
		"..KYYYXXXXXXXXYYYK..",
		".KYyKYYVYYYYVYYKyYK.",
		".KYyKYYYYYYYYYYKyYK.",
		".KYyKYYVYYYYVYYKyYK.",
		".KSSKYYYYYYYYYYKSSK.",
		"..KKKYYVYYYYVYYKKK..",
		"....KyyyyyyyyyyK....",
	]],
	"knight": [18, [
		"...KVVVVVVVVVVVVK...",
		"..KYYYYYYYYYYYYYYK..",
		".KYVKYYYYZZYYYYKVYK.",
		".KYVKYYYZZZZYYYKVYK.",
		".KYVKYYYYZZYYYYKVYK.",
		".KVVKVVVVVVVVVVKVVK.",
		"..KKKYYYYYYYYYYKKK..",
		"....KYVYVYVYVYVK....",
	]],
	# 2026-11-25 新增
	"pajama": [18, [
		"...KWWYYYYYYYYWWK...",
		"..KYYYWYYYYYYWYYYK..",
		".KYyKYYYYYWYYYYKyYK.",
		".KYyKYWYYYYYYWYKyYK.",
		".KYyKYYYYWYYYYYKyYK.",
		".KSSKYYWYYYYWYYKSSK.",
		"..KKKBBBBBBBBBBKKK..",
		"....KBBWBBBBWBbK....",
	]],
	"sport": [18, [
		"...KWYYYYYYYYYYWK...",
		"..KYYYYYYWWYYYYYYK..",
		".KWyKYYYYWYYYYYKyWK.",
		".KWyKYYYYWYYYYYKyWK.",
		".KWyKYYYYWYYYYYKyWK.",
		".KSSKWWWWWWWWWWKSSK.",
		"..KKKBBBBBBBBBBKKK..",
		"....KBBBBBBBBBbK....",
	]],
	"explorer": [18, [
		"...KWWWWWWWWWWWWK...",
		"..KYYYWWWWWWWWYYYK..",
		".KYyKYYYWWWWYYYKyYK.",
		".KYyKYmmYWWYmmYKyYK.",
		".KYyKYmmYWWYmmYKyYK.",
		".KSSKYYYYWWYYYYKSSK.",
		"..KKKBBBBBBBBBBKKK..",
		"....KBBBBBBBBBbK....",
	]],
	"coat": [18, [
		"...KXXXXXXXXXXXXK...",
		"..KYXXXXXXXXXXXXYK..",
		".KYyKYYYYXxYYYYKyYK.",
		".KYyKYYYYXxUYYYKyYK.",
		".KYyKYYYYYYYYYYKyYK.",
		".KSSKYYYYYYUYYYKSSK.",
		"..KKKYYYYYYYYYYKKK..",
		"....KyyyyyyyyyyK....",
	]],
	"robe": [18, [
		"...KZYYYYYYYYYYZK...",
		"..KYYYZYYYYYYYYYYK..",
		".KYyKYYYYYYYZYYKyYK.",
		".KYyKYZYYYYYYYYKyYK.",
		".KYyKYYYYYZYYYYKyYK.",
		".KSSKYYYYYYYYYYKSSK.",
		"..KYYYZYYYYYYZYYYK..",
		".KYYYYYYYYYYYYYYYYK.",
	]],
}
const LEGS := {
	"boy": [26, [
		"....KBBBBKKBBBbK....",
		"....KBBBBKKBBBbK....",
		"...KOOOOOKKOOOOOK...",
		"...KKKKKK..KKKKKK...",
	]],
	# 走路（2026-11-25 開發者：「人物走動、跳舞方式很奇怪」）：原本雙腳一開一合像開合跳，改成左右腳輪流抬起
	"boy_liftL": [26, [
		"....KBBBBKKBBBbK....",
		"...KOOOOOKKBBBbK....",
		"...KKKKKKKKOOOOOK...",
		"...........KKKKKK...",
	]],
	"boy_liftR": [26, [
		"....KBBBBKKBBBbK....",
		"....KBBBBKKOOOOOK...",
		"...KOOOOOKKKKKKKK...",
		"...KKKKKK...........",
	]],
	"girl": [27, [
		".....KIIK..KIiK.....",
		"....KOOOK..KOOOK....",
		"....KKKKK..KKKKK....",
	]],
	"girl_liftL": [27, [
		"....KOOOK..KIiK.....",
		"....KKKKK..KOOOK....",
		"...........KKKKK....",
	]],
	"girl_liftR": [27, [
		".....KIIK..KOOOK....",
		"....KOOOK..KKKKK....",
		"....KKKKK...........",
	]],
}

# ---------- 頭飾 ----------
const HEAD := {
	# 漁夫帽（2026-12-02 開發者：「露營元素還是不夠明確」→ 沒戴時裝帽子時的預設帽子，原本是毛線帽）
	"bucket": [3, [
		"......KKKKKKKK......",
		".....KRRRRRRRRK.....",
		"....KRQQRRRRRRrK....",
		"....KRQRRRRRRRrK....",
		"...KmmmmmmmmmmmmK...",
		"KKRRRRRRRRRRRRRRRRKK",
		".KKrrrrrrrrrrrrrrKK.",
	]],
	"beanie": [0, [
		"........KKKK........",
		".......KWWWWK.......",
		".......KWWWnK.......",
		".....KKKRRRRKKK.....",
		"....KRQQRRRRRRrK....",
		"...KRQRRRRRRRRRrK...",
		"..KRQRRRRRRRRRRRrK..",
		"..KrRrRrRrRrRrRrrK..",
		"..KrrrrrrrrrrrrrrK..",
	]],
	"straw": [2, [
		"......KKKKKKKK......",
		".....KJJJJJJJJK.....",
		"....KJJJJJJJJjjK....",
		"....KXXXXXXXXxxK....",
		".KKKKJJJJJJJJjjKKKK.",
		"KJJJJJJJJJJJJJJJJjjK",
		".KKjjjjjjjjjjjjjjKK.",
	]],
	"cap": [3, [
		"......KKKKKKK.......",
		"....KKCCCCCCCKK.....",
		"...KCCCCWCCCCCCK....",
		"..KCCCCCCCCCCCCCK...",
		"..KCCCCCCCCCCCCCcKK.",
		"..KccccccccccccccccK",
	]],
	"bunny": [-6, [
		".....KK......KK.....",
		"....KWWK....KWWK....",
		"....KWFK....KWFK....",
		"....KWFK....KWFK....",
		"....KWFK....KWFK....",
		"....KWFK....KWFK....",
		"....KWFK....KWFK....",
		"....KWWK....KWWK....",
		"....KWWK....KWWK....",
		".....KK......KK.....",
		"....................",
		"....KWWWWWWWWWWK....",
	]],
	"cat": [1, [
		"...K............K...",
		"...KK..........KK...",
		"...KFK........KFK...",
		"...KFDK......KDFK...",
		"...KDDDDDDDDDDDDK...",
	]],
	"bow": [1, [
		"......KK....KK......",
		".....KXXK..KXXK.....",
		".....KXWXxxXWXK.....",
		".....KXXXxxXXXK.....",
		"......KXXKKXXK......",
		".......KK..KK.......",
	]],
	"flower": [4, [
		"...F...W...F...W....",
		"..FZFMWZWMFZFMWZWM..",
		"..MFMMMWMMMFMMMWMM..",
	]],
	"chef_hat": [-4, [
		"......KKKKKKKK......",
		"....KKWWWWWWWWKK....",
		"...KWWWWWWWWWWWnK...",
		"...KWWWnWWWWnWWWK...",
		"...KWWWWWWWWWWWnK...",
		"....KWWWWWWWWWWK....",
		"....KWWWnWWnWWWK....",
		"....KWWWnWWnWWWK....",
		"....KWWWnWWnWWWK....",
		"...KKWWWnWWnWWWKK...",
		"..KWWWWWWWWWWWWWWK..",
		"..KWWWWWWWWWWWWWWK..",
		"..KnnnnnnnnnnnnnnK..",
	]],
	"witch": [-8, [
		"..............KK....",
		"............KKlK....",
		"...........KLLK.....",
		"..........KLLLK.....",
		".........KLLLlK.....",
		"........KLLLLlK.....",
		".......KLLLZLLlK....",
		"......KLLLZZZLLlK...",
		"......KLLLLZLLLlK...",
		".....KLLLLLLLLLLlK..",
		".....KLLLLLLLLLLlK..",
		"....KllllllllllllK..",
		"....KLLLLLLLLLLLLK..",
		".KKKKLLLLLLLLLLKKKK.",
		"KLLLLLLLLLLLLLLLLLLK",
		".KKllllllllllllllKK.",
	]],
	"crown": [1, [
		".....K...KK...K.....",
		".....KK.KZZK.KK.....",
		".....KZKZZZZKZK.....",
		".....KZZXZZeZZK.....",
		".....KzzzzzzzzK.....",
	]],
	# 2026-11-25 新增
	"beret": [3, [
		"..........KK........",
		"......KKKKxKKK......",
		"....KKXXXXXXXXKK....",
		"...KXXXXXXXXXXXXK...",
		"..KXXXXXXXXXXXXXxK..",
		"..KxxxxxxxxxxxxxxK..",
	]],
	"santa": [-2, [
		"..............KK....",
		".............KWWK...",
		"............KKWWK...",
		"..........KKXXKK....",
		"........KKXXXXK.....",
		"......KKXXXXXXK.....",
		".....KXXXXXXXXxK....",
		"....KXXXXXXXXXXxK...",
		"...KXXXXXXXXXXXXxK..",
		"..KWWWWWWWWWWWWWWK..",
		"..KWWWWWWWWWWWWWnK..",
	]],
	"frog": [0, [
		"...KKKK......KKKK...",
		"..KCWWCK....KCWWCK..",
		"..KCWECK....KCWECK..",
		"..KCCCCKKKKKKCCCCK..",
		"..KCCCCCCCCCCCCCCK..",
		"..KCCCCCCCCCCCCCcK..",
		"..KCCCCCCCCCCCCCcK..",
		"..KccccccccccccccK..",
		"..KXXXXXXXXXXXXXXK..",
	]],
	"headphones": [3, [
		"....KKKKKKKKKKKK....",
		"...KDDDDDDDDDDDDK...",
		"..KDK..........KDK..",
		"..KD............DK..",
		"..KD............DK..",
		".KDK............KDK.",
		"KXXK............KXXK",
		"KXXK............KXXK",
		"KXXK............KXXK",
		".KK..............KK.",
	]],
	"halo": [-3, [
		"......KKKKKKKK......",
		"....KKZZZZZZZZKK....",
		"...KZZKKKKKKKKZZK...",
		"....KKZZZZZZZZKK....",
		"......KKKKKKKK......",
	]],
}
## 這些頭飾露出頭頂的頭髮
const BARE_HEADS := ["bare", "bunny", "cat", "bow", "flower", "crown", "headphones", "halo"]

# ---------- 臉飾 ----------
const ACC := {
	"glasses": [11, [
		"....KKKK....KKKK....",
		"....K..KKKKKK..K....",
		"....K..K....K..K....",
		"....KKKK....KKKK....",
	]],
	"sunglasses": [11, [
		"....KKKK....KKKK....",
		"....DWDDKKKKDWDD....",
		"....DDDD....DDDD....",
	]],
	"freckles": [14, [
		"...f.f........f.f...",
		"....f..........f....",
	]],
	"mustache": [14, [
		"......K......K......",
		"......KmmmmmmK......",
	]],
	"star": [13, [
		"...............Z....",
		"..............ZZZ...",
		"...............Z....",
	]],
	"bandage": [14, [
		"...kkkk.............",
		"...kkkk.............",
	]],
	"mask": [14, [
		"...KWWWWWWWWWWWWK...",
		"...KWWnWWWWWWnWWK...",
		"....KWWWWWWWWWWK....",
	]],
	"blush": [14, [
		"...FF..........FF...",
		"...FF..........FF...",
	]],
	"eyepatch": [11, [
		"..KKKKKKKKKKKKKKKK..",
		"....DDDD............",
		"....DDDD............",
		".....DD.............",
	]],
	"heartglasses": [11, [
		"....XX.XX..XX.XX....",
		"....XXXXXKKXXXXX....",
		".....XXX....XXX.....",
		"......X......X......",
	]],
	"beard": [14, [
		"..WW............WW..",
		"..WWWW...KK...WWWW..",
		"..WWWWWWWWWWWWWWWW..",
		"...WWWWWWWWWWWWWW...",
		"....WWWnWWWWnWWW....",
		"......WWWWWWWW......",
		"........WWWW........",
	]],
}

## 配件：紅色圍巾（蓋住衣領，左胸前垂下一條圍巾尾巴）

const RED_SCARF := [18, [
	"...KGGGGGGGGGGGgK...",
	"....KGgK............",
	"....KGgK............",
	"....KGgK............",
	"....KgGK............",
	".....KK.............",
]]
## 舉起來的左手：往斜上方揮（x 從 -4 開始；h 手、s 袖子、d 袖子暗面），右手用鏡像
const RAISE := [[12, ".KK."], [13, "KhhK"], [14, "KhhK"], [15, ".KsdK"], [16, "..KsdK"], [17, "...KsdK"], [18, "....KsdK"], [19, ".....Ksd"], [20, "......KK"]]

## 小屋畫面設定的像素大小（跟背景同一個格子）；0 = 用呼叫時給的大小
## 嘴巴顏色（2026-12-04 開發者：紅色小嘴「太紅了」→ 柔和的咖啡紅）
static var mouth_color := "#b0655a"
static var force_px := 0.0
static var _cache := {}


## 疊出整張格子，轉成「同色連續一段」的清單：[x, y, 長度, 代號]
## frame：0 站著、1 抬左腳、2 抬右腳；side：走路時眼睛嘴巴偏向前進方向；arms：1 舉左手、2 舉右手、3 兩手；hand：配件
static func _runs(girl: bool, outfit: String, head: String, acc: String, frame: int, side: bool = false, arms: int = 0, hand: String = "") -> Array:
	var key := "%s|%s|%s|%s|%d|%s|%d|%s" % [girl, outfit, head, acc, frame, side, arms, hand]
	if _cache.has(key):
		return _cache[key]
	var buf := PackedByteArray()
	buf.resize(GW * H)
	buf.fill(46)
	if girl:
		_layer(buf, HAIR_BACK_GIRL)
	var torso_key := outfit if (outfit != "" and outfit != "girl" and TORSO.has(outfit)) else ("girl" if girl else "")
	var girl_legs := girl and torso_key == "girl"
	_layer(buf, LEGS[("girl" if girl_legs else "boy") + ["", "_liftL", "_liftR"][clampi(frame, 0, 2)]])
	_layer(buf, TORSO[torso_key])
	var fc: Array = FACE_GIRL if girl else FACE_BOY
	_layer(buf, _side_face(fc) if side else fc)
	var bare := head in BARE_HEADS
	if bare:
		_layer(buf, HAIR_BARE_GIRL if girl else HAIR_BARE_BOY)
	else:
		_layer(buf, HAIR_COVER_GIRL if girl else HAIR_COVER_BOY)
	if girl:
		_layer(buf, LOCKS_GIRL)
		if head in ["bare", "cat", "bunny"]:
			_layer(buf, CLIP_GIRL)
	var hk := head if HEAD.has(head) else ("" if bare else "bucket")
	if hk != "":
		_layer(buf, HEAD[hk])
	if ACC.has(acc):
		_layer(buf, ACC[acc], 1 if side else 0)
	if hand == "redscarf":
		_layer(buf, RED_SCARF)
	if arms & 1:
		_raise(buf, false)
	if arms & 2:
		_raise(buf, true)
	if hand == "lightstick":
		_stick(buf, (arms & 2) != 0)
	var runs := []
	for y in H:
		var x := 0
		while x < GW:
			var ch := buf[y * GW + x]
			if ch == 46:
				x += 1
				continue
			var n := 1
			while x + n < GW and buf[y * GW + x + n] == ch:
				n += 1
			runs.append([x, y, n, String.chr(ch)])
			x += n
	_cache[key] = runs
	return runs


## 一層疊上去（dx：往右偏幾格，側臉時臉飾跟著眼睛走）
static func _layer(buf: PackedByteArray, spec: Array, dx: int = 0) -> void:
	var r0: int = spec[0]
	var rows: Array = spec[1]
	for i in rows.size():
		var y := r0 - TOP + i
		if y < 0 or y >= H:
			continue
		var row := String(rows[i])
		for x in mini(W, row.length()):
			var ch := row.unicode_at(x)
			if ch != 46:
				_put(buf, x + dx, y + TOP, ch)


## 用 20 格寬的座標（x 可以是 -4～23）讀寫格子；r 是列號
static func _at(buf: PackedByteArray, x: int, r: int) -> int:
	var y := r - TOP
	var gx := x + PAD
	if gx < 0 or gx >= GW or y < 0 or y >= H:
		return 46
	return buf[y * GW + gx]


static func _put(buf: PackedByteArray, x: int, r: int, ch: int) -> void:
	var y := r - TOP
	var gx := x + PAD
	if gx < 0 or gx >= GW or y < 0 or y >= H:
		return
	buf[y * GW + gx] = ch


## 側臉：眉毛、眼睛、臉頰、嘴巴往右挪一格（朝左走時整張圖鏡像）
static func _side_face(spec: Array) -> Array:
	var rows := []
	for i in spec[1].size():
		var row := String(spec[1][i])
		var r: int = int(spec[0]) + i
		if r >= 11 and r <= 15:
			row = row.substr(0, 2) + "S" + row.substr(2, 14) + row.substr(17)
		elif r == 16:  # 嘴巴下緣那一列（臉的外框在 x2）
			row = row.substr(0, 3) + "S" + row.substr(3, 13) + row.substr(17)
		rows.append(row)
	return [spec[0], rows]


## 把手舉起來：擦掉垂在身旁的手臂，改畫高舉過頭的手（袖子、手的顏色沿用原本的）
static func _raise(buf: PackedByteArray, right: bool) -> void:
	var mx := func(x: int) -> int: return 19 - x if right else x
	var sleeve := _at(buf, mx.call(2), 20)
	var dark := _at(buf, mx.call(3), 20)
	var hand := _at(buf, mx.call(2), 23)
	for r in range(20, 24):
		for x in range(1, 4):
			_put(buf, mx.call(x), r, 46)
	for x in range(2, 4):
		if _at(buf, mx.call(x), 24) == 75:  # K
			_put(buf, mx.call(x), 24, 46)
	var sub := {104: hand, 115: sleeve, 100: dark}  # h s d
	for spec in RAISE:
		var row := String(spec[1])
		for i in row.length():
			var ch := row.unicode_at(i)
			if ch == 46:
				continue
			_put(buf, mx.call(i - 4), int(spec[0]), int(sub.get(ch, ch)))


## 應援棒：拿在右手，手放下時直直立在胸前，舉手時高舉過頭
static func _stick(buf: PackedByteArray, raised: bool) -> void:
	var cells := []
	if raised:
		cells = [[21, 6, 75], [22, 6, 75], [21, 7, 50], [22, 7, 50], [21, 8, 49], [22, 8, 50], [21, 9, 49], [22, 9, 50], [21, 10, 49], [22, 10, 50], [21, 11, 50], [22, 11, 50],
			[21, 12, 68], [22, 12, 68], [21, 15, 68], [22, 15, 68]]
	else:
		cells = [[16, 17, 75], [17, 17, 75], [16, 18, 50], [17, 18, 50], [16, 19, 49], [17, 19, 50], [16, 20, 49], [17, 20, 50], [16, 21, 49], [17, 21, 50],
			[16, 22, 50], [17, 22, 50], [16, 24, 68], [17, 24, 68]]
	for c in cells:
		_put(buf, c[0], c[1], c[2])


## 應援棒發光的範圍（20 格寬的座標）
static func _stick_glow(raised: bool) -> Rect2i:
	return Rect2i(21, 6, 2, 6) if raised else Rect2i(16, 17, 2, 6)


## 代號 → 顏色（固定色＋玩家選的顏色；小寫是暗面）。tools/person_preview.gd 也用這個
static func palette(col: Dictionary, outfit: String, hand: String = "") -> Dictionary:
	var pal := {}
	for k in FIXED:
		pal[k] = Color(String(FIXED[k]))
	var pairs := {"S": "skin", "H": "hair", "R": "hat", "Y": "shirt", "B": "pants", "G": "scarf"}
	for k in pairs:
		var base: Color = col[pairs[k]]
		pal[k] = base
		pal[String(k).to_lower()] = base.darkened(0.18)
	pal["Q"] = (col["hat"] as Color).lightened(0.3)
	pal["P"] = Color("#f29a9a")
	pal["p"] = (col["skin"] as Color).lerp(Color("#f29a9a"), 0.45)
	pal["9"] = Color(mouth_color)  # 嘴巴
	if outfit == "dress":  # 洋裝露出腿
		pal["B"] = col["skin"]
		pal["b"] = (col["skin"] as Color).darkened(0.12)
	if hand == "redscarf":
		pal["G"] = Color("#d9343e")
		pal["g"] = Color("#a8232c")
	return pal


## c = 腳底中心、px = 一顆像素多大；col 是已經決定好的顏色（skin、hair、hat、shirt、pants、legs、scarf）
## frame：0 站著、1 抬左腳、2 抬右腳；side：側臉；arms：舉手（1 左、2 右、3 兩手）；hand：配件（lightstick、redscarf）
static func draw(ci: CanvasItem, c: Vector2, px: float, face: float, frame: int, bob: int, girl: bool, outfit: String, head: String, acc: String, col: Dictionary, shadow: bool = true, side: bool = false, arms: int = 0, hand: String = "") -> void:
	if force_px > 0.0:
		px = force_px
	c = (c / px).round() * px  # 對齊像素格子
	var pal := palette(col, outfit, hand)
	var x0 := roundf(c.x) - GW * px * 0.5
	var y0 := roundf(c.y) - H * px - bob * px  # 最後一列（r29）是鞋底，貼齊腳底線
	if shadow:
		var sc := Color(0.2, 0.12, 0.05, 0.22)
		ci.draw_rect(Rect2(roundf(c.x) - 7 * px, roundf(c.y) - px, 14 * px, px), sc)
		ci.draw_rect(Rect2(roundf(c.x) - 5 * px, roundf(c.y), 10 * px, px), sc)
	if hand == "lightstick":  # 應援棒的光暈（畫在人物後面）
		var g := _stick_glow((arms & 2) != 0)
		var gx := g.position.x + PAD
		if face <= 0:
			gx = GW - gx - g.size.x
		var gr := Rect2(x0 + gx * px, y0 + (g.position.y - TOP) * px, g.size.x * px, g.size.y * px)
		ci.draw_rect(gr.grow(px * 2), Color(1.0, 0.45, 0.72, 0.16))
		ci.draw_rect(gr.grow(px), Color(1.0, 0.5, 0.75, 0.22))
	for r in _runs(girl, outfit, head, acc, frame, side, arms, hand):
		var rx: int = r[0]
		var ry: int = r[1]
		var n: int = r[2]
		var ch: String = r[3]
		if not pal.has(ch):
			continue
		var fx := rx if face > 0 else GW - rx - n
		var cc: Color = pal[ch]
		ci.draw_rect(Rect2(x0 + fx * px, y0 + ry * px, n * px, px), cc)
