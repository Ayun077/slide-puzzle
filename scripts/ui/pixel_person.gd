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
	"T": "#c3cad3", "1": "#fff6c8", "2": "#ff6fae", "q": "#f48fb1",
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
	# 坐著（2026-12-29）：兩腳往前伸、鞋底朝著畫面，蓋在身體前面
	"boy_sit": [25, [
		"..KBBBBBBKKBBBBBbK..",
		"..KBBBBBBKKBBBBBbK..",
		"..KOOOOOOKKOOOOOOK..",
		"..KOooooOKKOooooOK..",
		"..KKKKKKK..KKKKKKK..",
	]],
	"girl_sit": [26, [
		"...KIIIIKKKKIIIiK...",
		"...KOOOOK..KOOOOK...",
		"...KOooOK..KOooOK...",
		"...KKKKKK..KKKKKK...",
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
## 眼睛在 r13～r15（x5～6、x13～14），嘴巴在 r16（x9～10）：眼鏡要框住眼睛，其他的不要蓋到眼睛
const ACC := {
	"glasses": [12, [
		"....mmmm....mmmm....",
		"...mI..Im..mI..Im...",
		"...mI..ImmmmI..Im...",
		"...mI..Im..mI..Im...",
		"....mmmm....mmmm....",
	]],
	"sunglasses": [12, [
		"...DDDDDDDDDDDDDD...",
		"...DDWDDD..DDWDDD...",
		"...DWDDDD..DWDDDD...",
		"....DDDD....DDDD....",
	]],
	"freckles": [15, [
		"...f...f....f...f...",
		"...SfSf......fSfS...",
	]],
	"mustache": [15, [
		"........mmmm........",
		"....m..mmmmmm..m....",
		".....mmm.99.mmm.....",
	]],
	"star": [15, [
		"...............Z....",
		".............ZZUZZ..",
		"..............Z.Z...",
	]],
	"bandage": [10, [
		".........fkIIkf.....",
		".........fkIIkf.....",
	]],
	"mask": [14, [
		"..n..............n..",
		"...n...WWWWWW...n...",
		"...WWWWWWWWWWWWWW...",
		"....WWnnnnnnnnWW....",
		".....WWWWWWWWWW.....",
	]],
	"blush": [15, [
		"...qq..........qq...",
		"...qqqq......qqqq...",
	]],
	"eyepatch": [11, [
		"............DDDDD...",
		"....DDDDDDDD........",
		"..DDDVDDD...........",
		"...DDDDDD...........",
		"....DDDD............",
		".....DD.............",
	]],
	"heartglasses": [12, [
		"...XX..XX..XX..XX...",
		"...XWXXXXXXXWXXXX...",
		"...XXXXXX..XXXXXX...",
		"....XXXX....XXXX....",
		".....XX......XX.....",
	]],
	"beard": [14, [
		"..W..............W..",
		"..WW...WWWWWW...WW..",
		"..WWWWWWW99WWWWWWW..",
		"..WWWWWWWWWWWWWWWW..",
		"...WWWnWWWWWWnWWW...",
		"....WWWWWnnWWWWW....",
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
const MOODS := {  # [眼睛, 嘴巴]。joy 笑彎的眼睛、張嘴；soft 微笑；sad 八字眉（要跟眼睛隔一列，連在一起會像生氣）、嘴角垂下；blow 閉眼吹氣
	"joy": [[[5, 13], [6, 13], [4, 14], [7, 14], [13, 13], [14, 13], [12, 14], [15, 14]], [[8, 15], [9, 15], [10, 15], [11, 15], [9, 16], [10, 16]]],
	"soft": [[[5, 13], [6, 13], [4, 14], [7, 14], [13, 13], [14, 13], [12, 14], [15, 14]], [[8, 15], [11, 15], [9, 16], [10, 16]]],
	"sad": [[[4, 12], [5, 12], [6, 11], [7, 11], [5, 14], [6, 14], [5, 15], [6, 15], [15, 12], [14, 12], [13, 11], [12, 11], [13, 14], [14, 14], [13, 15], [14, 15]], [[8, 16], [9, 15], [10, 15], [11, 16]]],
	"blow": [[[4, 14], [5, 14], [6, 14], [7, 14], [12, 14], [13, 14], [14, 14], [15, 14]], [[10, 15], [11, 15], [10, 16], [11, 16]]],
}
const LIE_ACC := ["freckles", "mustache", "star", "bandage", "blush", "beard"]  # 睡覺時留著的臉飾（眼鏡、口罩拿掉）
static var _cache := {}


## 疊出整張格子，轉成「同色連續一段」的清單：[x, y, 長度, 代號]
## frame：0 站著、1 抬左腳、2 抬右腳；side：走路時眼睛嘴巴偏向前進方向；arms：1 舉左手、2 舉右手、3 兩手；hand：配件
static func _runs(girl: bool, outfit: String, head: String, acc: String, frame: int, side: bool = false, arms: int = 0, hand: String = "", pose: String = "") -> Array:
	var key := "%s|%s|%s|%s|%d|%s|%d|%s|%s" % [girl, outfit, head, acc, frame, side, arms, hand, pose]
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
	if pose.begins_with("sit"):
		for r in range(26, 30):  # 先擦掉站著的腳（長袍、浴衣的下半截也一起收起來）
			for x in W:
				_put(buf, x, r, 46)
		_layer(buf, LEGS["girl_sit" if girl_legs else "boy_sit"])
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
	if pose == "lie":  # 閉眼：上面兩列眼睛擦掉，留最下面一條線
		for r in [13, 14]:
			for x in range(3, 17):
				if _at(buf, x, r) in [69, 119]:  # E、w
					_put(buf, x, r, 83)
	var mood := {"joy": "joy", "sit_sad": "sad", "sit_blow": "blow", "sit_soft": "soft", "sit_joy": "joy"}.get(pose, "") as String
	if mood != "":  # 表情（畫在鬍子、眼鏡下面）：先擦掉眼睛和嘴巴，再畫
		for r in range(13, 17):
			for x in range(4, 16):
				if _at(buf, x, r) in [69, 119, 57, 75]:  # E、w、9、睫毛
					_put(buf, x, r, 83)
		for q: Array in MOODS[mood][0]:
			_put(buf, q[0], q[1], 69)
		for q: Array in MOODS[mood][1]:
			_put(buf, q[0], q[1], 57)
	if ACC.has(acc):
		_layer(buf, ACC[acc], 1 if side else 0)
	if hand == "redscarf":
		_layer(buf, RED_SCARF)
	if mood == "sad":  # 垂頭：整顆頭往下沉兩格，蓋住領巾
		for r in range(19, TOP + 1, -1):
			for x in range(-PAD, W + PAD):
				var up := _at(buf, x, r - 2)
				if up != 46 or r < 18:
					_put(buf, x, r, up)
		for x in range(-PAD, W + PAD):
			_put(buf, x, TOP, 46)
			_put(buf, x, TOP + 1, 46)
	if arms & 1:
		_raise(buf, false)
	if arms & 2:
		_raise(buf, true)
	if hand == "lightstick":
		_stick(buf, (arms & 2) != 0)
	_shade_pass(buf)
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


# ---------- 上色規則（2026-12-04 開發者看了參考圖：「舊人物好了，但從剛剛學到的調整一下」）----------
## 1. 外框不再一律深咖啡：每顆外框像素換成旁邊最多的那種材料的「最深階」（綠帽子配深綠框、臉配深紅咖啡框）
## 2. 暗面不是單純變暗：往藍紫偏、更飽和；亮面往黃偏、變淡（palette() 的 tone()）
## 3. 光從左上來：帽子、頭髮的上緣，在左半邊換成亮面
## 外框代號 = 128 + 材料代號（PackedByteArray 一格一個位元組，不會撞到原本的字母）
const OUTLINE_BASE := 128
## 數鄰居時不算的代號：眼睛、亮點、嘴巴、腮紅、扣子、應援棒
const NOT_MATERIAL := "Ew9PpU12q"
## 同一種材料的各階（亮、暗）都算回基本色
const FAMILY := {"s": "S", "+": "S", "P": "S", "p": "S", "h": "H", "^": "H", "r": "R", "Q": "R",
	"y": "Y", "~": "Y", "b": "B", "=": "B", "g": "G", "-": "G", "m": "O", "f": "S"}  # m、f 的大寫是別的材料（綠、粉紅），外框要算咖啡色和臉的顏色
## 會自動加亮面的基本色 → 亮面代號
const LIGHT := {"S": "+", "H": "^", "R": "Q", "Y": "~", "B": "=", "G": "-"}
## 只有帽子、頭髮自動加亮面（臉、衣服加了會變成一條條橫紋，2026-12-04 試過）
const LIGHT_ON := "RH"
const LIGHT_MAX_X := 9  # 20 格寬的座標，x ≤ 9 是左半邊（受光那側）


static func _family(ch: int) -> int:
	var c := String.chr(ch)
	if FAMILY.has(c):
		return String(FAMILY[c]).unicode_at(0)
	var up := c.to_upper()
	if up != c and FIXED.has(up):  # 固定色的成對代號（O/o、A/a…）
		return up.unicode_at(0)
	return ch


static func _is_material(ch: int) -> bool:
	return ch != 46 and ch != 75 and ch < OUTLINE_BASE and not (String.chr(ch) in NOT_MATERIAL)


## 上下左右有一格是空的 = 輪廓外圍
static func _on_edge(src: PackedByteArray, gx: int, y: int) -> bool:
	for d in [[1, 0], [-1, 0], [0, 1], [0, -1]]:
		var xx: int = gx + int(d[0])
		var yy: int = y + int(d[1])
		if xx < 0 or xx >= GW or yy < 0 or yy >= H or src[yy * GW + xx] == 46:
			return true
	return false


static func _shade_pass(buf: PackedByteArray) -> void:
	var src := buf.duplicate()
	var nb := [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]]
	for y in H:
		for gx in GW:
			var ch := src[y * GW + gx]
			if ch == 75 and _on_edge(src, gx, y):  # 外圍輪廓的 K：看鄰居（身體裡面的分隔線維持深咖啡，不然袖子會變一條條）
				var cnt := {}
				var best := -1
				var best_n := 0
				for d in nb:
					var xx: int = gx + int(d[0])
					var yy: int = y + int(d[1])
					if xx < 0 or xx >= GW or yy < 0 or yy >= H:
						continue
					var n := src[yy * GW + xx]
					if not _is_material(n):
						continue
					var f := _family(n)
					cnt[f] = int(cnt.get(f, 0)) + int(d[2])
					if int(cnt[f]) > best_n:
						best_n = int(cnt[f])
						best = f
				if best >= 0:
					buf[y * GW + gx] = OUTLINE_BASE + best
			elif String.chr(ch) in LIGHT_ON and gx - PAD <= LIGHT_MAX_X and y > 0:
				var up := src[(y - 1) * GW + gx]
				if not _is_material(up) or _family(up) != ch:
					buf[y * GW + gx] = String(LIGHT[String.chr(ch)]).unicode_at(0)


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
	var bases := {}
	for k in pairs:
		bases[k] = col[pairs[k]]
	if outfit == "dress":  # 洋裝露出腿
		bases["B"] = col["skin"]
	if hand == "redscarf":
		bases["G"] = Color("#d9343e")
	for k in bases:
		var base: Color = bases[k]
		pal[k] = base
		pal[String(k).to_lower()] = tone(base, 1)
		pal[String(LIGHT[k])] = tone(base, -1)
	pal["P"] = Color("#f29a9a")
	pal["p"] = (col["skin"] as Color).lerp(Color("#f29a9a"), 0.45)
	pal["9"] = Color(mouth_color)  # 嘴巴
	# 外框：每種材料的最深階（固定色也一樣）
	for k in pal.keys():
		var code := String(k).unicode_at(0)
		if code >= OUTLINE_BASE or code == 75:
			continue
		var fam := String.chr(_family(code))
		if fam == String(k) and _is_material(code):
			pal[String.chr(OUTLINE_BASE + code)] = tone(pal[k], 2)
	return pal


## 色相偏移的明暗：step -1 亮面（往黃偏、變淡）、1 暗面（往藍紫偏、更飽和）、2 外框（再暗很多）
static func tone(c: Color, step: int) -> Color:
	var h := c.h
	var sat := c.s
	var v := c.v
	var toward := 0.14 if step < 0 else 0.72
	var amt: float = [0.025, 0.0, 0.022, 0.07][step + 1]
	var d := fposmod(toward - h + 0.5, 1.0) - 0.5
	h = fposmod(h + clampf(d, -amt, amt), 1.0)
	if sat > 0.05:
		sat = clampf(float([sat * 0.8, sat, sat * 1.1 + 0.06, sat * 1.1 + 0.18][step + 1]), 0.0, 1.0)
	v = clampf(float([v + 0.1, v, v * 0.8, v * 0.42][step + 1]), 0.0, 1.0)
	return Color.from_hsv(h, sat, v, c.a)


## c = 腳底中心、px = 一顆像素多大；col 是已經決定好的顏色（skin、hair、hat、shirt、pants、legs、scarf）
## frame：0 站著、1 抬左腳、2 抬右腳；side：側臉；arms：舉手（1 左、2 右、3 兩手）；hand：配件（lightstick、redscarf）
static func draw(ci: CanvasItem, c: Vector2, px: float, face: float, frame: int, bob: int, girl: bool, outfit: String, head: String, acc: String, col: Dictionary, shadow: bool = true, side: bool = false, arms: int = 0, hand: String = "", pose: String = "") -> void:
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
	if pose == "lie":  # 躺著只畫頭（身體在棉被、睡袋裡）：整張轉九十度、頭頂朝左，c = 頭的中心
		x0 = roundf(c.x) - 20 * px
		y0 = roundf(c.y) - GW * px * 0.5
		for r in _runs(girl, "", "bare", acc if acc in LIE_ACC else "", 0, false, 0, "", pose):
			if int(r[1]) > 17 - TOP or not pal.has(r[3]):
				continue
			ci.draw_rect(Rect2(x0 + int(r[1]) * px, y0 + int(r[0]) * px, px, int(r[2]) * px), pal[r[3]])
		return
	for r in _runs(girl, outfit, head, acc, frame, side, arms, hand, pose):
		var rx: int = r[0]
		var ry: int = r[1]
		var n: int = r[2]
		var ch: String = r[3]
		if not pal.has(ch):
			continue
		var fx := rx if face > 0 else GW - rx - n
		var cc: Color = pal[ch]
		ci.draw_rect(Rect2(x0 + fx * px, y0 + ry * px, n * px, px), cc)
