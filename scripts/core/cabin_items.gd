extends RefCounted
## 小木屋家具目錄（純資料）。每件家具有固定位置，買了就擺上去。
## area：in = 屋內、out = 屋外營地（2026-11-23 開發者要求加屋外）。
## 價格以金幣計（2026-11-23 統一提高 1.5 倍）；過關拿到的金幣見 scripts/core/scoring.gd 的 level_coins、daily_coins。

const ITEMS := [
	{"id": "rug", "name": "編織地毯", "price": 90, "area": "in", "starter": true},
	{"id": "plant", "name": "綠色盆栽", "price": 80, "area": "in"},
	{"id": "chair", "name": "木頭椅子", "price": 90, "area": "in"},
	{"id": "table", "name": "小木桌", "price": 120, "area": "in"},
	{"id": "lamp", "name": "暖光檯燈", "price": 100, "area": "in"},
	{"id": "clock", "name": "咕咕掛鐘", "price": 140, "area": "in"},
	{"id": "window", "name": "格子窗與窗簾", "price": 150, "area": "in", "starter": true},
	{"id": "frame", "name": "像素畫相框", "price": 120, "area": "in"},
	{"id": "bookshelf", "name": "書櫃", "price": 180, "area": "in"},
	{"id": "bed", "name": "小床", "price": 220, "area": "in"},
	{"id": "fireplace", "name": "壁爐", "price": 270, "area": "in"},
	{"id": "flowers", "name": "小花圃", "price": 90, "area": "out"},
	{"id": "fence", "name": "木籬笆", "price": 90, "area": "out"},
	{"id": "mailbox", "name": "紅色信箱", "price": 100, "area": "out"},
	{"id": "logs", "name": "木頭長椅", "price": 120, "area": "out"},
	{"id": "tree", "name": "大橡樹", "price": 160, "area": "out"},
	{"id": "lanterns", "name": "串燈", "price": 150, "area": "out"},
	{"id": "campfire", "name": "營火", "price": 180, "area": "out", "starter": true},
	{"id": "pond", "name": "小池塘", "price": 210, "area": "out"},
	{"id": "tent", "name": "露營帳篷", "price": 240, "area": "out", "starter": true},
	# 露營裝備（2026-12-02 開發者：「露營元素還是不夠明確」）
	{"id": "camp_chair", "name": "露營椅", "price": 110, "area": "out", "starter": true},
	{"id": "camp_lantern", "name": "營燈", "price": 130, "area": "out", "starter": true},
	{"id": "sleeping_bag", "name": "睡袋", "price": 120, "area": "out"},
	{"id": "smores", "name": "烤棉花糖架", "price": 90, "area": "out"},
	{"id": "tarp", "name": "天幕", "price": 200, "area": "out", "starter": true},
	# 2026-12-13 開發者：「露營元素偏少」
	{"id": "camp_table", "name": "折疊桌", "price": 160, "area": "out", "starter": true},
	{"id": "cooler", "name": "保冷箱", "price": 110, "area": "out"},
	{"id": "backpack", "name": "登山背包", "price": 130, "area": "out"},
	{"id": "camp_sign", "name": "營地路牌", "price": 100, "area": "out"},
	# 2026-11-23：音樂盒（擁有後可以換背景音樂）
	{"id": "musicbox", "name": "音樂盒", "price": 400, "area": "in"},
	# 小屋擴建的空間（要先在商店買擴建）
	{"id": "telescope", "name": "天文望遠鏡", "price": 600, "area": "attic"},
	{"id": "trunk", "name": "舊皮箱", "price": 450, "area": "attic"},
	{"id": "rocking", "name": "搖椅", "price": 500, "area": "attic"},
	{"id": "hammock", "name": "吊床", "price": 500, "area": "tree"},
	{"id": "birdhouse", "name": "小鳥屋", "price": 400, "area": "tree"},
	{"id": "flag", "name": "秘密基地旗", "price": 350, "area": "tree"},
	{"id": "rowboat", "name": "小木船", "price": 700, "area": "boat"},
	{"id": "rodrack", "name": "釣竿架", "price": 450, "area": "boat"},
	{"id": "boatlamp", "name": "船燈", "price": 400, "area": "boat"},
	# 只能釣到的稀有家具（fish = true，不能用金幣買）
	{"id": "bottle", "name": "瓶中信", "price": 0, "area": "in", "fish": true},
	{"id": "fish_trophy", "name": "金魚擺飾", "price": 0, "area": "in", "fish": true},
	{"id": "anchor", "name": "古董船錨", "price": 0, "area": "out", "fish": true},
	# 季節祭典限定（fest = true，用祭典章換；過了就拿不到，可以交易）
	{"id": "fest_onsen_tub", "name": "木桶浴池", "price": 0, "area": "out", "fest": "onsen"},
	{"id": "fest_noren", "name": "溫泉門簾", "price": 0, "area": "in", "fest": "onsen"},
	{"id": "fest_rabbit_lantern", "name": "兔子提燈", "price": 0, "area": "out", "fest": "lantern"},
	{"id": "fest_tangyuan_cart", "name": "湯圓攤車", "price": 0, "area": "out", "fest": "lantern"},
	{"id": "fest_koi_flag", "name": "鯉魚旗", "price": 0, "area": "out", "fest": "breeze"},
	{"id": "fest_paper_pinwheel", "name": "紙風車", "price": 0, "area": "in", "fest": "breeze"},
	{"id": "fest_firefly_jar", "name": "螢火蟲瓶", "price": 0, "area": "in", "fest": "firefly"},
	{"id": "fest_bamboo_lantern", "name": "竹燈", "price": 0, "area": "out", "fest": "firefly"},
	{"id": "fest_paper_umbrella", "name": "紙傘", "price": 0, "area": "in", "fest": "rain"},
	{"id": "fest_stone_frog", "name": "青蛙石像", "price": 0, "area": "out", "fest": "rain"},
	{"id": "fest_star_lamp", "name": "星星夜燈", "price": 0, "area": "in", "fest": "star"},
	{"id": "fest_moon_chair", "name": "月亮椅", "price": 0, "area": "in", "fest": "star"},
	{"id": "fest_moon_rabbit", "name": "月兔擺飾", "price": 0, "area": "in", "fest": "moon"},
	{"id": "fest_bbq_grill", "name": "烤肉架", "price": 0, "area": "out", "fest": "moon"},
	{"id": "fest_wood_drum", "name": "木頭鼓", "price": 0, "area": "in", "fest": "bonfire"},
	{"id": "fest_wood_torch", "name": "木頭火把", "price": 0, "area": "out", "fest": "bonfire"},
	{"id": "fest_sakura_lantern", "name": "櫻花燈籠", "price": 0, "area": "out", "fest": "sakura"},
	{"id": "fest_sakura_bonsai", "name": "櫻花盆景", "price": 0, "area": "in", "fest": "sakura"},
	{"id": "fest_goldfish_lantern", "name": "金魚燈籠", "price": 0, "area": "out", "fest": "summer"},
	{"id": "fest_summer_fan", "name": "夏日團扇", "price": 0, "area": "in", "fest": "summer"},
	{"id": "fest_scarecrow", "name": "稻草人", "price": 0, "area": "out", "fest": "harvest"},
	{"id": "fest_harvest_basket", "name": "豐收籃", "price": 0, "area": "in", "fest": "harvest"},
	{"id": "fest_snow_lantern", "name": "雪燈籠", "price": 0, "area": "out", "fest": "snow"},
	{"id": "fest_snowglobe", "name": "雪花水晶球", "price": 0, "area": "in", "fest": "snow"},
	# 森林探險登頂才拿得到的傳說家具（exp = true，2026-11-25）：每登頂一次給下一件還沒有的
	{"id": "exp_mushroom_lamp", "name": "螢光蘑菇燈", "price": 0, "area": "in", "exp": true},
	{"id": "exp_star_hourglass", "name": "星砂沙漏", "price": 0, "area": "in", "exp": true},
	{"id": "exp_owl_totem", "name": "貓頭鷹圖騰", "price": 0, "area": "out", "exp": true},
	# 通行證付費線第 15 級的傳說家具（pass = true，2026-11-25）：每一期輪流送其中一件
	{"id": "pass_aurora_jar", "name": "極光瓶", "price": 0, "area": "in", "pass": true},
	{"id": "pass_wishing_well", "name": "許願井", "price": 0, "area": "out", "pass": true},
	{"id": "pass_moon_chime", "name": "月亮風鈴", "price": 0, "area": "in", "pass": true},
	{"id": "pass_fox_statue", "name": "狐狸石像", "price": 0, "area": "out", "pass": true},
	{"id": "pass_windmill", "name": "小風車", "price": 0, "area": "out", "pass": true},
	# 兌換碼限定（code = true，2026-11-25）：兌換之前家具清單不顯示
	{"id": "code_motorbike", "name": "打檔機車", "price": 0, "area": "out", "code": true},
	{"id": "code_stone_grandpa", "name": "石頭爺爺", "price": 0, "area": "out", "code": true},
	# 主線走完，森林木匠送的（story = true，2026-12-19）
	{"id": "carpenter_block", "name": "木匠的方塊", "price": 0, "area": "out", "story": true},
	# 開發者贊助包限定（iap = true，2026-11-26）：買之前家具清單不顯示
	{"id": "dev_statue", "name": "開發者感謝雕像", "price": 0, "area": "in", "iap": true},
]

## 一開始就有的家具（2026-12-02 開發者：「露營元素還是不夠明確」→ 帳篷和營火從第一天就在營地裡）
## 舊存檔買過的照原價退金幣（save_store.gd 的 starter_camp）
const STARTER := ["campfire", "tent"]
## 2026-12-13 開發者：「露營元素偏少」→ 露營椅、營燈、天幕、折疊桌也從第一天就有（starter_camp = 2；買過的一樣退金幣）
const STARTER_2 := ["camp_chair", "camp_lantern", "tarp", "camp_table"]
## 2026-12-26 小木屋滿版後剛開始只有空牆 → 窗戶、地毯也一開始就有（starter_camp = 3；買過的一樣退金幣）
const STARTER_3 := ["window", "rug"]

## 森林探險登頂的傳說家具（依序給）
const EXP_REWARDS := ["exp_mushroom_lamp", "exp_star_hourglass", "exp_owl_totem"]
## 通行證付費線第 15 級：第 n 期送 PASS_REWARDS[n % 5]（SeasonPass.reward 決定）
const PASS_REWARDS := ["pass_aurora_jar", "pass_wishing_well", "pass_moon_chime", "pass_fox_statue", "pass_windmill"]

## 2026-11-23：橘貓室友、柴犬鄰居從商店移除，改成兌換碼的寵物（會走動）；舊存檔買過的自動換成寵物
const MOVED_TO_PETS := {"cat": "pet_orangecat", "dog": "pet_shiba"}

## 擴建空間 → 需要的擴建商品
const EXP_AREAS := {"attic": "exp_attic", "tree": "exp_tree", "boat": "exp_boat"}
## 章節風景（第 5～7 章全部過關才解鎖，只能參觀）
const SCENES := {"lake": 7, "peak": 8, "pier": 6}  # 2026-12 主題重排：第 61～70（湖邊）、71～80（山頂）、51～60（碼頭）關全過解鎖



static func find(id: String) -> Dictionary:
	for it in ITEMS:
		if it["id"] == id:
			return it
	return {}


## 拿不到金幣價格的家具從哪裡來：fish 釣魚、fest 祭典、exp 森林探險、pass 通行證、code 兌換碼、iap 贊助包、story 主線走完；可以用金幣買的回傳 ""
static func source(it: Dictionary) -> String:
	if bool(it.get("code", false)):
		return "code"
	if bool(it.get("iap", false)):
		return "iap"
	if bool(it.get("fish", false)):
		return "fish"
	if it.has("fest"):
		return "fest"
	if bool(it.get("exp", false)):
		return "exp"
	if bool(it.get("pass", false)):
		return "pass"
	if bool(it.get("story", false)):
		return "story"
	return ""


## 傳說家具：釣到的、祭典限定、森林探險登頂、通行證付費線（不能用金幣買）
static func is_legend(id: String) -> bool:
	return source(find(id)) != ""


static func in_area(area: String) -> Array:
	var out := []
	for it in ITEMS:
		if String(it.get("area", "in")) == area:
			out.append(it)
	return out


## 每個空間自動擺出來的收藏（釣魚、祭典、探險、通行證…拿到的）最多幾件；更早拿到的先收起來。
## 2026-12-22 開發者：「擺滿是否會過於擁擠或雜亂，該如何改善」。用金幣買的不算，一定擺出來
const SHOW_MAX := {"out": 4}


## 要擺出來的家具。owned 是照拿到的先後排的；stow：玩家自己決定過的 {id: true 收起來／false 擺出來}
## moved、area：搬到閣樓／船屋的收藏只在那裡出現，原本的空間不擺、也不佔名額
static func shown(all: Array, stow: Dictionary, moved: Dictionary = {}, area: String = "") -> Array:
	var owned := all.filter(func(id: Variant) -> bool: return not moved.has(id))
	var guests := all.filter(func(id: Variant) -> bool: return moved.has(id) and String(moved[id][0]) == area)
	var room := SHOW_MAX.duplicate()
	for id: Variant in owned:
		if stow.get(id) == false and is_legend(String(id)):
			var a := String(find(String(id)).get("area", "in"))
			if room.has(a):
				room[a] = int(room[a]) - 1
	var out := []
	for i in range(owned.size() - 1, -1, -1):  # 從最近拿到的開始排
		var id := String(owned[i])
		if stow.has(id):
			if not bool(stow[id]):
				out.push_front(owned[i])
			continue
		var a := String(find(id).get("area", "in"))
		if room.has(a) and is_legend(id):
			if int(room[a]) <= 0:
				continue
			room[a] = int(room[a]) - 1
		out.push_front(owned[i])
	if ROOM_SPOTS.has(area):  # 閣樓、船屋：沒搬過來的收藏不算擺在這裡
		out = out.filter(func(id: Variant) -> bool: return not is_legend(String(id)))
	return out + guests


## 收藏可以搬去的空間和每一格的位置（畫面寬高比例，腳底；w = 掛牆上的中心點）。搬過去之後還可以自己拖
const ROOM_SPOTS := {
	"attic": [
		[0.34, 0.75], [0.64, 0.75], [0.92, 0.76], [0.3, 0.97], [0.6, 0.97], [0.9, 0.97],
		[0.35, 0.5, "w"], [0.67, 0.5, "w"], [0.84, 0.5, "w"],
	],
	"boat": [
		[0.27, 0.587], [0.37, 0.587], [0.455, 0.587], [0.655, 0.6], [0.74, 0.6], [0.825, 0.6],
		[0.905, 0.33, "w"], [0.905, 0.51, "w"],
	],
}
const ON_WALL := ["fish_trophy", "fest_summer_fan", "fest_noren", "pass_moon_chime"]


static func can_visit(id: String, area: String) -> bool:
	return ROOM_SPOTS.has(area) and is_legend(id)


## 把收藏搬到閣樓／船屋的第一個空格；滿了回傳 false
static func move_to(store, id: String, area: String) -> bool:
	if not can_visit(id, area) or not store.owns(id):
		return false
	var moved: Dictionary = store.data["moved"]
	var used := []
	for k: Variant in moved:
		if k != id and String(moved[k][0]) == area and store.owns(String(k)):
			used.append(int(moved[k][1]))
	var spots: Array = ROOM_SPOTS[area]
	for i in spots.size():
		if (spots[i].size() > 2) == (id in ON_WALL) and not i in used:
			moved[id] = [area, i]
			return true
	return false


## 搬回原本的空間（在閣樓／船屋拖過的位移一起清掉）
static func move_home(store, id: String) -> void:
	var moved: Dictionary = store.data["moved"]
	if moved.has(id):
		var lay: Variant = store.data["layout"].get(String(moved[id][0]))
		if lay is Dictionary:
			lay.erase(id)
		moved.erase(id)
