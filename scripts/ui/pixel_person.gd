extends RefCounted
## 像素人物（2026-11-24，啟動參數 --pixel 時 Critters.person 改用這個）。
## 20×40 的格子分層疊起來：女生長髮（身體後面）→ 身體（服裝＋腳）→ 臉 → 頭髮 → 女生前髮束 → 頭飾 → 臉飾。
## 每層是一組字串，"." 不蓋掉底下；列號 r 以臉頂端附近為基準（r0 = 毛線帽毛球），r-10 起可畫高帽子。
## 大寫／小寫成對的代號會換成玩家選的顏色（小寫是暗面），其他代號是固定色。

static var enabled: bool = "--pixel" in OS.get_cmdline_user_args()

const W := 20
const H := 40
const TOP := -10  # 第一列的 r

const FIXED := {
	"K": "#3a2414", "W": "#fffaf0", "w": "#fffaf0", "n": "#e3d7c3", "E": "#2b1a10",
	"U": "#ffe27a", "O": "#6b4428", "o": "#4e301c", "I": "#fffaf0", "i": "#e2dccf",
	"A": "#f2994a", "a": "#c9762f", "X": "#e5484d", "x": "#b8363b", "V": "#8f99a6",
	"Z": "#f2c037", "z": "#b8892e", "J": "#f0d690", "j": "#c9ae62", "C": "#5fae58",
	"c": "#3f8a3e", "D": "#2a2a30", "F": "#f48fb1", "M": "#6fb04a", "L": "#6b4a9e",
	"l": "#4a3270", "e": "#6baed6", "f": "#c98a5a", "m": "#5a3b22", "k": "#e8b07a",
	"T": "#c3cad3",
}

# ---------- 臉（r9～r17）----------
const FACE_BOY := [9, [
	"..KSSSSSSSSSSSSSSK..",
	".KSSSSSSSSSSSSSSSSK.",
	".KSSSKKSSSSSSKKSSsK.",
	".KSSSEwSSSSSSEwSSsK.",
	".KSSSEESSSSSSEESSsK.",
	".KSSpSSSSSSSSSSpSsK.",
	".KSSSSSSSKKSSSSSSsK.",
	"..KSSSSSSSSSSSSSsK..",
	"...KKSSSSSSSSSSKK...",
]]
const FACE_GIRL := [9, [
	"..KSSSSSSSSSSSSSSK..",
	".KSSSSSSSSSSSSSSSSK.",
	".KSSKSSSSSSSSSSKSsK.",
	".KSSSEwSSSSSSEwSSsK.",
	".KSSSEESSSSSSEESSsK.",
	".KSSPPSSSSSSSSPPSsK.",
	".KSSSSSSSKKSSSSSSsK.",
	"..KSSSSSSSSSSSSSsK..",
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
	"boy_step": [26, [
		"....KBBBBKKBBBbK....",
		"...KBBBBK..KBBBbK...",
		"..KOOOOOK..KOOOOOK..",
		"..KKKKKKK..KKKKKKK..",
	]],
	"girl": [27, [
		".....KIIK..KIiK.....",
		"....KOOOK..KOOOK....",
		"....KKKKK..KKKKK....",
	]],
	"girl_step": [27, [
		"....KIIK....KIiK....",
		"...KOOOK....KOOOK...",
		"...KKKKK....KKKKK...",
	]],
}

# ---------- 頭飾 ----------
const HEAD := {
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

## 小屋畫面設定的像素大小（跟背景同一個格子）；0 = 用呼叫時給的大小
static var force_px := 0.0
static var _cache := {}


## 疊出整張格子，轉成「同色連續一段」的清單：[x, y, 長度, 代號]
static func _runs(girl: bool, outfit: String, head: String, acc: String, step: bool) -> Array:
	var key := "%s|%s|%s|%s|%s" % [girl, outfit, head, acc, step]
	if _cache.has(key):
		return _cache[key]
	var buf := PackedByteArray()
	buf.resize(W * H)
	buf.fill(46)
	if girl:
		_layer(buf, HAIR_BACK_GIRL)
	var torso_key := outfit if (outfit != "" and outfit != "girl" and TORSO.has(outfit)) else ("girl" if girl else "")
	var girl_legs := girl and torso_key == "girl"
	_layer(buf, LEGS[("girl" if girl_legs else "boy") + ("_step" if step else "")])
	_layer(buf, TORSO[torso_key])
	_layer(buf, FACE_GIRL if girl else FACE_BOY)
	var bare := head in BARE_HEADS
	if bare:
		_layer(buf, HAIR_BARE_GIRL if girl else HAIR_BARE_BOY)
	else:
		_layer(buf, HAIR_COVER_GIRL if girl else HAIR_COVER_BOY)
	if girl:
		_layer(buf, LOCKS_GIRL)
		if head in ["bare", "cat", "bunny"]:
			_layer(buf, CLIP_GIRL)
	var hk := head if HEAD.has(head) else ("" if bare else "beanie")
	if hk != "":
		_layer(buf, HEAD[hk])
	if ACC.has(acc):
		_layer(buf, ACC[acc])
	var runs := []
	for y in H:
		var x := 0
		while x < W:
			var ch := buf[y * W + x]
			if ch == 46:
				x += 1
				continue
			var n := 1
			while x + n < W and buf[y * W + x + n] == ch:
				n += 1
			runs.append([x, y, n, String.chr(ch)])
			x += n
	_cache[key] = runs
	return runs


static func _layer(buf: PackedByteArray, spec: Array) -> void:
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
				buf[y * W + x] = ch


## c = 腳底中心、px = 一顆像素多大；col 是已經決定好的顏色（skin、hair、hat、shirt、pants、legs、scarf）
static func draw(ci: CanvasItem, c: Vector2, px: float, face: float, step: bool, bob: int, girl: bool, outfit: String, head: String, acc: String, col: Dictionary, shadow: bool = true) -> void:
	if force_px > 0.0:
		px = force_px
	c = (c / px).round() * px  # 對齊像素格子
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
	if outfit == "dress":  # 洋裝露出腿
		pal["B"] = col["skin"]
		pal["b"] = (col["skin"] as Color).darkened(0.12)
	var x0 := roundf(c.x) - W * px * 0.5
	var y0 := roundf(c.y) - H * px - bob * px  # 最後一列（r29）是鞋底，貼齊腳底線
	if shadow:
		var sc := Color(0.2, 0.12, 0.05, 0.22)
		ci.draw_rect(Rect2(roundf(c.x) - 7 * px, roundf(c.y) - px, 14 * px, px), sc)
		ci.draw_rect(Rect2(roundf(c.x) - 5 * px, roundf(c.y), 10 * px, px), sc)
	for r in _runs(girl, outfit, head, acc, step):
		var rx: int = r[0]
		var ry: int = r[1]
		var n: int = r[2]
		var ch: String = r[3]
		if not pal.has(ch):
			continue
		var fx := rx if face > 0 else W - rx - n
		var cc: Color = pal[ch]
		ci.draw_rect(Rect2(x0 + fx * px, y0 + ry * px, n * px, px), cc)
