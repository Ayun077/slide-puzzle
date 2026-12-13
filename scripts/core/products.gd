extends RefCounted
## 商店商品目錄與發放邏輯（純資料，可在無畫面測試中驗證）。
## 2026-11-23 開發者要求：金幣價格統一提高約 1.5 倍（主題 3,000～4,500、造型 2,300～4,500、單項道具 180～240）
## 原則（2026-11-23 與開發者討論）：只賣「方便」和「好看」，不賣會讓排行榜分數變高的東西；不做抽獎。
## - 儲值商品（price_twd）：模擬版直接成功；之後接 Google Play Billing，價格以 Play 回傳的在地價格為準
## - 大額金幣商品（price_gold）：主題、方塊造型，也可以直接用錢買（price_twd）
## 存檔欄位 data["shop"]：no_ads、bought（一次性商品）、themes、theme（使用中）、skins、skin（使用中）

## 2026-11-28 開發者：第一版上架只賣這 9 個（Play Console 只要建這些商品 ID）；
## 主題、方塊造型的台幣直購價先不開（只能用金幣買），之後要開把 id 加進來
const LAUNCH_IAP := ["no_ads", "starter", "coins_m", "coins_l", "items_pack", "pass", "bundle_snowfox", "bundle_sakura", "supporter"]


## 這個商品現在能不能用真錢買
static func money_on_sale(id: String) -> bool:
	return id in LAUNCH_IAP


## 儲值（花真錢）
const IAP := [
	{"id": "starter", "name": "新手禮包", "price_twd": 190, "once": true, "tag": "只能買一次・含移除廣告",
		"grant": {"no_ads": true, "gold": 6000, "items": {"hint": 10, "undo": 10, "slot": 5}}},  # 分開買 NT$380 → 50% OFF（金幣袋加量後金幣跟著加）
	{"id": "no_ads", "name": "移除廣告", "price_twd": 150, "once": true, "tag": "",
		"grant": {"no_ads": true}},
	# 2026-11-28 開發者：「加大金幣袋的金幣量」→ 拿掉一小袋，一大袋 1,000→3,000、一箱 2,500→8,000
	# （原本用金幣袋湊一個主題要約 NT$340，直購才 NT$90，金幣袋太不划算）
	{"id": "coins_m", "name": "一大袋金幣", "price_twd": 90, "tag": "", "grant": {"gold": 3000}},
	{"id": "coins_l", "name": "一箱金幣", "price_twd": 190, "tag": "最划算", "grant": {"gold": 8000}},
	{"id": "items_pack", "name": "道具包", "price_twd": 60, "tag": "", "grant": {"items": {"hint": 10, "undo": 10, "slot": 10}}},
	{"id": "pass", "name": "季節通行證", "price_twd": 150, "tag": "這一期有效（一個月）", "grant": {"pass": true}},
	# 2026-11-26 開發者：限定主題套組（只能直購、不能靠金幣）——給收藏型玩家明確的理由；套組裡的主題已經有就換 THEME_DUP_GOLD 金幣
	{"id": "bundle_snowfox", "name": "雪夜小狐套組", "price_twd": 150, "once": true, "tag": "限定・金幣買不到",
		"grant": {"pet": "pet_snowfox", "theme": "xmas", "gold": 500}},
	{"id": "bundle_sakura", "name": "櫻花小兔套組", "price_twd": 90, "once": true, "tag": "限定・金幣買不到",
		"grant": {"pet": "pet_sakurabunny", "theme": "sakura"}},
	# 2026-11-26 開發者：贊助包——小屋專屬紀念擺飾（開發者感謝雕像，cabin_items.gd）
	# 2026-12-13 開發者：調整成 150 元的內容及價格（原 290 元：移除廣告＋8,000 金幣＋雕像）。
	# 同日再改：「保留移除廣告，價格改為200」。移除廣告（NT$150）＋4,000 金幣（約 NT$110）＋道具各 10 個（NT$60）＋雕像
	{"id": "supporter", "name": "開發者贊助包", "price_twd": 200, "once": true, "tag": "請開發者喝杯咖啡",
		"grant": {"no_ads": true, "gold": 4000, "items": {"hint": 10, "undo": 10, "slot": 10}, "furniture": "dev_statue"}},
]
## 限定套組裡的主題已經有了：改送這麼多金幣
const THEME_DUP_GOLD := 1500

## 用金幣買單項道具（消耗型，可以一直買）
const GOLD_ITEMS := [
	{"id": "g_hint", "name": "提示 ×3", "item": "hint", "count": 3, "price_gold": 230},
	{"id": "g_undo", "name": "撤銷 ×3", "item": "undo", "count": 3, "price_gold": 180},
	{"id": "g_slot", "name": "托盤 +1 ×2", "item": "slot", "count": 2, "price_gold": 240},
]

## 小屋主題：換掉屋內牆面與屋外景色，加上應景裝飾（家具照舊擺著）
const THEMES := [
	# series：集滿這個圖鑑系列就免費送
	{"id": "sweets", "name": "甜點派對", "desc": "粉彩壁紙、大蛋糕、氣球與棒棒糖", "price_gold": 3000, "price_twd": 60},
	{"id": "halloween", "name": "萬聖節之夜", "desc": "滿月、南瓜田、魔藥鍋、小幽靈與蝙蝠", "price_gold": 3000, "price_twd": 60},
	{"id": "sakura", "name": "櫻花春日", "desc": "粉色壁紙、櫻花樹、飄落的花瓣", "price_gold": 3000, "price_twd": 60},
	{"id": "xmas", "name": "聖誕雪夜", "desc": "雪地、雪人、聖誕樹與禮物", "price_gold": 3800, "price_twd": 90},
	{"id": "autumn", "name": "楓葉秋日", "desc": "楓紅大樹、落葉堆、蘋果籃與蘑菇", "price_gold": 3000, "price_twd": 60},
	{"id": "summer", "name": "夏夜螢火", "desc": "銀河星空、螢火蟲、風鈴與西瓜", "price_gold": 3800, "price_twd": 90, "series": "night", "tier": 2},
	# 第二套：集滿該系列且每張都 3 星才送（tier 2）
	{"id": "picnic", "name": "果園野餐", "desc": "紅白格紋、野餐籃、結滿橘子的果樹與蝴蝶", "price_gold": 4500, "price_twd": 90},
	{"id": "farm", "name": "小小牧場", "desc": "穀倉木牆、雞蛋籃、綿羊、母雞和小雞", "price_gold": 4500, "price_twd": 90, "series": "garden", "tier": 2},
	{"id": "rainy", "name": "雨天午後", "desc": "窗外下雨、熱茶、雨靴、水窪與彩虹", "price_gold": 4500, "price_twd": 90},
	{"id": "balloon", "name": "熱氣球之旅", "desc": "明信片、行李箱、地球儀，天上飄著熱氣球", "price_gold": 4500, "price_twd": 90},
	{"id": "mushroom", "name": "發光蘑菇森林", "desc": "苔蘚牆、垂藤、會發光的大蘑菇與藍色螢火蟲", "price_gold": 4500, "price_twd": 90, "series": "forest", "tier": 2},
	{"id": "desert", "name": "沙漠金字塔", "desc": "金色沙丘、金字塔、仙人掌與駱駝商隊", "price_gold": 0, "code": true},
	{"id": "beach", "name": "海灘假期", "desc": "藍白條紋、救生圈、沙灘、海浪、沙堡與螃蟹", "price_gold": 4500, "price_twd": 90, "series": "sea", "tier": 2},
]

## 方塊造型：只換外觀，顏色與玩法不變
## 2026-11-25 開發者：「像素」造型和像素介面的木頭積木看起來一樣，拿掉（舊存檔買過的退 PIXEL_SKIN_REFUND 金幣，見 save_store.gd）
const PIXEL_SKIN_REFUND := 2300
const SKINS := [
	{"id": "wood", "name": "木頭積木", "desc": "預設造型", "price_gold": 0, "price_twd": 0},
	{"id": "candy", "name": "糖果", "desc": "圓潤亮晶晶，帶斜條紋", "price_gold": 2300, "price_twd": 60},
	{"id": "yarn", "name": "毛線", "desc": "針織紋路，毛茸茸", "price_gold": 2300, "price_twd": 60},
	{"id": "cookie", "name": "糖霜餅乾", "desc": "烤餅乾加上彩色糖霜與糖珠", "price_gold": 3000, "price_twd": 60, "series": "food", "tier": 2},
	{"id": "gem", "name": "寶石", "desc": "切面寶石，會閃光", "price_gold": 4500, "price_twd": 90, "series": "castle", "tier": 2},
	{"id": "jelly", "name": "果凍", "desc": "半透明 QQ 果凍，有小氣泡", "price_gold": 3000, "price_twd": 60},
	{"id": "ice", "name": "冰塊", "desc": "冰凍的方塊，帶霜花和裂紋", "price_gold": 3800, "price_twd": 90},
]


## ---------- 2026-11-23 新增：寵物、小屋擴建、相框／工具盤造型、方塊音色組、主題家具套組、季節通行證 ----------

## 寵物：會在屋內外走動（大額金幣）
const BOSS_PET_DESC := "被你打倒的頭目搬來小屋住了，頭上還戴著小皇冠"
const PETS := [
	{"id": "pet_rabbit", "name": "小兔子", "desc": "在草地上蹦蹦跳跳，耳朵會動", "price_gold": 5000},
	{"id": "pet_hedgehog", "name": "小刺蝟", "desc": "慢慢散步，累了就縮成一顆球", "price_gold": 5500, "series": "animal", "tier": 2},
	{"id": "pet_fox", "name": "小狐狸", "desc": "尾巴蓬鬆，喜歡在營火邊打盹", "price_gold": 6000},
	{"id": "pet_owl", "name": "貓頭鷹", "desc": "眨眼睛、偶爾飛一圈，晚上眼睛會發亮", "price_gold": 6500},
	# 2026-11-23：兌換碼限定（code = true：商店不賣、也不顯示，兌換後才出現）
	{"id": "pet_orangecat", "name": "小橘貓", "desc": "原本的橘貓室友，現在會到處散步了", "price_gold": 0, "code": true},
	{"id": "pet_calico", "name": "三花貓", "desc": "白底配橘色和黑色的花紋", "price_gold": 0, "code": true},
	{"id": "pet_shiba", "name": "柴犬", "desc": "原本的柴犬鄰居，搬來一起住了", "price_gold": 0, "code": true},
	{"id": "pet_tiger", "name": "小老虎", "desc": "還很小的老虎，圓耳朵、條紋尾巴", "price_gold": 0, "code": true},
	{"id": "pet_bluesheep", "name": "淺藍綿羊", "desc": "毛是淺藍色的綿羊，眼睛會發亮", "price_gold": 0, "code": true},
	{"id": "pet_gorilla", "name": "跳舞猩猩", "desc": "在主頁門口原地轉圈跳舞", "price_gold": 0, "code": true},
	{"id": "pet_medjed", "name": "Q 版梅傑德", "desc": "古埃及神話裡罩著白布的神，飄來飄去", "price_gold": 0, "code": true},
	{"id": "pet_lop", "name": "長耳兔", "desc": "焦糖色的兔子，耳朵長長的，跳起來耳尖會晃", "price_gold": 0, "code": true},  # 兌換碼 Hana（2026-11-25）
	# 2026-11-26：限定套組才有（iap = 哪個套組；商店不能用金幣買）
	{"id": "pet_snowfox", "name": "雪狐", "desc": "雪白的小狐狸，尾巴尖是淡淡的冰藍色", "price_gold": 0, "iap": "bundle_snowfox"},
	{"id": "pet_sakurabunny", "name": "櫻花兔", "desc": "粉紅色的小兔子，蹦跳時像飄落的花瓣", "price_gold": 0, "iap": "bundle_sakura"},
	# 2026-11-27 開發者：「出現過的頭目都能在商店寵物出現」→ 每個頭目一隻「頭目夥伴」（同一種動物戴小皇冠），
	# boss = 第幾關的頭目，打倒後才上架；兌換碼與套組限定的寵物維持原本的拿法
	{"id": "pet_boss_cat_orange", "name": "貪睡橘貓", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 5},
	{"id": "pet_boss_squirrel", "name": "木屑松鼠", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 10},
	{"id": "pet_boss_shiba", "name": "看門柴犬", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 15},
	{"id": "pet_boss_fox", "name": "惡作劇狐狸", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 20},
	{"id": "pet_boss_lop", "name": "垂耳兔小隊長", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 25},
	{"id": "pet_boss_hedgehog", "name": "刺刺刺蝟", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 30},
	{"id": "pet_boss_calico", "name": "三花貓班長", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 45},
	{"id": "pet_boss_tiger", "name": "曬太陽老虎", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 50},
	{"id": "pet_boss_dog", "name": "巡山小狗", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 65},
	{"id": "pet_boss_owl", "name": "湖畔貓頭鷹", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 70},
	{"id": "pet_boss_snowfox", "name": "雪地狐狸", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 75},
	{"id": "pet_boss_gorilla", "name": "山頂大猩猩", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 80},
	{"id": "pet_boss_bluesheep", "name": "碼頭綿羊", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 55},
	{"id": "pet_boss_rabbit", "name": "兔船長", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 60},
	{"id": "pet_boss_frog", "name": "花園青蛙", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 35},
	{"id": "pet_boss_pig", "name": "貪吃小豬", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 40},
	{"id": "pet_boss_bat", "name": "夜空蝙蝠", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 85},
	{"id": "pet_boss_deer", "name": "星空小鹿", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 90},
	{"id": "pet_boss_penguin", "name": "守門企鵝", "desc": BOSS_PET_DESC, "price_gold": 5000, "boss": 95},
	{"id": "pet_boss_dragon", "name": "城堡守護龍", "desc": BOSS_PET_DESC, "price_gold": 6000, "boss": 100},
]


## 頭目夥伴：打倒過那一關（主線簡單）的頭目才會出現在商店、才能買
static func boss_pet_open(store, id: String) -> bool:
	var p := find(id)
	return not p.has("boss") or store.is_cleared("a", int(p["boss"]))

## 人物時裝（2026-11-23 擴充）：三個欄位各自換上——slot：outfit 服裝、head 頭飾、face 臉飾；style：critters.gd 的畫法
## 存檔 shop["wear"] = {outfit, head, face}（商品 id，空字串 = 原本的樣子）；舊存檔的 shop["costume"]（小白鬍子）會搬到 face
const COSTUMES := [
	# 服裝
	{"id": "cos_hoodie", "name": "連帽衫", "desc": "軟綿綿的天藍色帽 T", "price_gold": 1500, "slot": "outfit", "style": "hoodie"},
	{"id": "cos_dress", "name": "小洋裝", "desc": "粉紅色蓬蓬裙、白色小圓領", "price_gold": 1800, "slot": "outfit", "style": "dress"},
	{"id": "cos_sailor", "name": "水手服", "desc": "海軍領與紅色領巾", "price_gold": 1800, "slot": "outfit", "style": "sailor"},
	{"id": "cos_raincoat", "name": "黃色雨衣", "desc": "下雨天也要出門散步", "price_gold": 2000, "slot": "outfit", "style": "raincoat"},
	{"id": "cos_yukata", "name": "浴衣", "desc": "藍底白點，繫上橘色腰帶", "price_gold": 2600, "slot": "outfit", "style": "yukata"},
	{"id": "cos_suit", "name": "小西裝", "desc": "深藍外套配紅領帶", "price_gold": 2600, "slot": "outfit", "style": "suit"},
	{"id": "cos_chef", "name": "廚師服", "desc": "雙排扣白色廚師服", "price_gold": 2200, "slot": "outfit", "style": "chef"},
	{"id": "cos_knight", "name": "騎士盔甲", "desc": "銀色盔甲，胸口有金色徽章", "price_gold": 5000, "slot": "outfit", "style": "knight"},
	# 2026-11-25 開發者：服飾再多開發
	{"id": "cos_pajama", "name": "星星睡衣", "desc": "淺藍色睡衣，印著小星星", "price_gold": 1500, "slot": "outfit", "style": "pajama"},
	{"id": "cos_sport", "name": "運動服", "desc": "紅色運動外套，胸前一條拉鍊", "price_gold": 1800, "slot": "outfit", "style": "sport"},
	{"id": "cos_explorer", "name": "探險背心", "desc": "卡其色背心，口袋裝滿地圖", "price_gold": 2200, "slot": "outfit", "style": "explorer"},
	{"id": "cos_coat", "name": "冬季大衣", "desc": "咖啡色大衣配紅圍巾", "price_gold": 2600, "slot": "outfit", "style": "coat"},
	{"id": "cos_robe", "name": "魔法師長袍", "desc": "紫色長袍，綴著金色星星", "price_gold": 4000, "slot": "outfit", "style": "robe"},
	# 頭飾
	{"id": "cos_bare", "name": "不戴帽子", "desc": "露出頭髮", "price_gold": 300, "slot": "head", "style": "bare"},
	{"id": "cos_straw", "name": "草帽", "desc": "寬帽簷、紅色緞帶", "price_gold": 1200, "slot": "head", "style": "straw"},
	{"id": "cos_cap", "name": "棒球帽", "desc": "綠色帽子、帽簷朝前", "price_gold": 1000, "slot": "head", "style": "cap"},
	{"id": "cos_bunny", "name": "兔耳髮箍", "desc": "長長的兔耳朵", "price_gold": 1500, "slot": "head", "style": "bunny"},
	{"id": "cos_catears", "name": "貓耳髮箍", "desc": "尖尖的貓耳朵", "price_gold": 1500, "slot": "head", "style": "cat"},
	{"id": "cos_bow", "name": "大蝴蝶結", "desc": "紅色圓點蝴蝶結", "price_gold": 1200, "slot": "head", "style": "bow"},
	{"id": "cos_flower", "name": "花冠", "desc": "春天的小花編成一圈", "price_gold": 1800, "slot": "head", "style": "flower"},
	{"id": "cos_chefhat", "name": "廚師帽", "desc": "高高蓬蓬的白帽子", "price_gold": 1500, "slot": "head", "style": "chef_hat"},
	{"id": "cos_witch", "name": "巫師帽", "desc": "紫色尖帽，帽上有星星", "price_gold": 2600, "slot": "head", "style": "witch"},
	{"id": "cos_crown", "name": "小皇冠", "desc": "金色皇冠鑲著寶石", "price_gold": 5000, "slot": "head", "style": "crown"},
	{"id": "cos_beret", "name": "畫家貝雷帽", "desc": "紅色貝雷帽，頂上一小撮", "price_gold": 1200, "slot": "head", "style": "beret"},
	{"id": "cos_headphones", "name": "大耳機", "desc": "邊解謎邊聽音樂", "price_gold": 1500, "slot": "head", "style": "headphones"},
	{"id": "cos_frog", "name": "青蛙帽", "desc": "帽子上有一雙青蛙眼睛", "price_gold": 1800, "slot": "head", "style": "frog"},
	{"id": "cos_santa", "name": "聖誕帽", "desc": "紅帽子、白毛球", "price_gold": 1800, "slot": "head", "style": "santa"},
	{"id": "cos_halo", "name": "天使光環", "desc": "頭上飄著金色光環", "price_gold": 3500, "slot": "head", "style": "halo"},
	# 臉飾
	{"id": "cos_glasses", "name": "圓框眼鏡", "desc": "斯文的圓眼鏡", "price_gold": 1000, "slot": "face", "style": "glasses"},
	{"id": "cos_sunglasses", "name": "墨鏡", "desc": "酷酷的黑色墨鏡", "price_gold": 1500, "slot": "face", "style": "sunglasses"},
	{"id": "cos_freckles", "name": "雀斑", "desc": "臉頰上的小雀斑", "price_gold": 600, "slot": "face", "style": "freckles"},
	{"id": "cos_mustache", "name": "八字鬍", "desc": "翹翹的紳士鬍子", "price_gold": 1200, "slot": "face", "style": "mustache"},
	{"id": "cos_star", "name": "星星貼紙", "desc": "臉頰貼一顆星星", "price_gold": 800, "slot": "face", "style": "star"},
	{"id": "cos_bandage", "name": "OK 繃", "desc": "冒險留下的小傷口", "price_gold": 600, "slot": "face", "style": "bandage"},
	{"id": "cos_mask", "name": "口罩", "desc": "白色口罩", "price_gold": 800, "slot": "face", "style": "mask"},
	{"id": "cos_blush", "name": "腮紅", "desc": "臉頰紅通通", "price_gold": 600, "slot": "face", "style": "blush"},
	{"id": "cos_eyepatch", "name": "海盜眼罩", "desc": "遮住一隻眼睛的黑眼罩", "price_gold": 1200, "slot": "face", "style": "eyepatch"},
	{"id": "cos_heartglasses", "name": "愛心眼鏡", "desc": "紅色愛心形狀的眼鏡", "price_gold": 1500, "slot": "face", "style": "heartglasses"},
	{"id": "cos_beard", "name": "小白鬍子", "desc": "蓬蓬的白鬍子", "price_gold": 0, "code": true, "slot": "face", "style": "beard", "acc": "beard"},
	# 配件（2026-11-25，兌換碼限定）：拿在手上的、圍在脖子上的
	{"id": "cos_lightstick", "name": "應援棒", "desc": "會發光的粉紅色應援棒，跳舞時舉高高", "price_gold": 0, "code": true, "slot": "hand", "style": "lightstick"},
	{"id": "cos_redscarf", "name": "紅色圍巾", "desc": "長長的紅色毛線圍巾", "price_gold": 0, "code": true, "slot": "hand", "style": "redscarf"},
]
const WEAR_SLOTS := ["outfit", "head", "face", "hand"]
## 外觀字典裡對應的鍵（face 沿用舊的 "acc"）
const WEAR_LOOK_KEY := {"outfit": "outfit", "head": "head", "face": "acc", "hand": "hand"}

## 功能解鎖（兌換碼限定）
const UNLOCKS := [
	{"id": "unl_salmon", "name": "池塘鮭魚", "desc": "池塘多了鮭魚可以釣", "price_gold": 0, "code": true},
]

## 小屋擴建：每個多一個可以布置的空間（裡面的家具另外買）
const EXPANSIONS := [
	{"id": "exp_attic", "name": "閣樓", "desc": "屋頂下的小房間，有天窗可以看星星", "price_gold": 6000, "area": "attic"},
	{"id": "exp_tree", "name": "樹屋", "desc": "大樹上的秘密基地，有繩梯和吊床", "price_gold": 8000, "area": "tree"},
	{"id": "exp_boat", "name": "湖邊船屋", "desc": "蓋在湖面上的木屋，可以划船、掛釣竿", "price_gold": 10000, "area": "boat"},
]

## 相框造型：過關展示的像素圖、小屋牆上的相框
## series：圖鑑該系列免費送（tier 2 = 全部 3 星才送）；pass：季節通行證付費線限定（不能用金幣買）
const FRAMES := [
	{"id": "frame_wood", "name": "原木框", "desc": "預設造型", "price_gold": 0},
	{"id": "frame_gold", "name": "金色畫框", "desc": "華麗的雕花金框", "price_gold": 2300, "series": "travel", "tier": 2},
	{"id": "frame_flower", "name": "花環框", "desc": "四周開滿小花", "price_gold": 2300},
	{"id": "frame_reed", "name": "湖畔蘆葦框", "desc": "蘆葦、香蒲和小水滴", "price_gold": 3000},
	{"id": "frame_stone", "name": "山岳石框", "desc": "石塊堆成，角落有積雪", "price_gold": 3000},
	{"id": "frame_rope", "name": "碼頭繩框", "desc": "粗麻繩繞一圈，掛著小船錨", "price_gold": 3000},
	{"id": "frame_spring", "name": "櫻花框", "desc": "春季通行證限定", "price_gold": 0, "pass": "spring"},
	{"id": "frame_summer", "name": "貝殼框", "desc": "夏季通行證限定", "price_gold": 0, "pass": "summer"},
	{"id": "frame_autumn", "name": "楓葉框", "desc": "秋季通行證限定", "price_gold": 0, "pass": "autumn"},
	{"id": "frame_winter", "name": "雪花框", "desc": "冬季通行證限定", "price_gold": 0, "pass": "winter"},
]

## 工具盤造型：關卡的木盤與下方暫存區
const TRAYS := [
	{"id": "tray_wood", "name": "原木盤", "desc": "預設造型", "price_gold": 0},
	{"id": "tray_felt", "name": "綠絨布盤", "desc": "像桌遊的綠色絨布", "price_gold": 2300},
	{"id": "tray_candy", "name": "粉彩盤", "desc": "粉紅與薄荷色的甜點盤", "price_gold": 2300, "series": "life", "tier": 2},
	{"id": "tray_marble", "name": "大理石盤", "desc": "白色大理石帶灰色紋路", "price_gold": 3000},
	{"id": "tray_lake", "name": "湖水盤", "desc": "藍色湖水與小漣漪", "price_gold": 3800, "series": "lake", "tier": 2},
	{"id": "tray_snow", "name": "雪山盤", "desc": "白雪覆蓋的石盤", "price_gold": 3800, "series": "mountain", "tier": 2},
	{"id": "tray_deck", "name": "船板盤", "desc": "碼頭的木甲板與銅釘", "price_gold": 3800, "series": "pier", "tier": 2},
]

## 方塊音色組（設定裡原本的 4 種免費）
const SOUNDS := [
	{"id": "snd_musicbox", "name": "音樂盒音色", "desc": "清脆的八音盒", "price_gold": 1500, "style": "musicbox"},
	{"id": "snd_bell", "name": "手搖鈴音色", "desc": "圓潤的鐘聲", "price_gold": 1500, "style": "bell"},
]

## 唱片（2026-11-24；2026-11-25 從 5 張加到 15 張）：小木屋的音樂盒播放的背景音樂。
## 有 Flow Music 音樂檔（audio/music/<id>.ogg.bin）就播檔案，沒有就播程式合成的原創小曲（tune → Sfx.TUNES）。
## rarity 沿用 market.gd 的稀有度分級（0 一般、1 稀有、2 珍貴、3 傳說）；col = 唱片中間標籤的顏色。
## src 取得方式：default 一開始就有、shop 商店用金幣買、fish 釣魚的稀有獎勵、
## expedition 森林探險爬到第 Records.EXP_FLOOR 層、festival 完成一次季節祭典的全部關卡、
## summit 森林探險爬到山頂、stickers 集滿貼紙（規則在 scripts/core/records.gd）
const RECORDS := [
	{"id": "rec_lullaby", "name": "木屋搖籃曲", "desc": "八音盒輕輕哼的晚安曲", "price_gold": 0, "rarity": 0, "src": "default", "tune": "lullaby", "col": "#f2a7c3"},
	{"id": "rec_campfire", "name": "營火之歌", "desc": "拇指琴彈的營火邊小調", "price_gold": 2000, "rarity": 1, "src": "shop", "tune": "campfire", "col": "#e8823a"},
	{"id": "rec_raindrop", "name": "雨滴", "desc": "手搖鈴敲出窗外的雨聲", "price_gold": 0, "rarity": 1, "src": "fish", "tune": "raindrop", "col": "#5b8fd6"},
	{"id": "rec_summit", "name": "山頂的風", "desc": "木琴吹過山頂的風，探險家的歌", "price_gold": 0, "rarity": 2, "src": "expedition", "tune": "summit", "col": "#6fae5a"},
	{"id": "rec_festival", "name": "祭典之夜", "desc": "燈籠、煙火和熱鬧的小鼓", "price_gold": 0, "rarity": 3, "src": "festival", "tune": "festival", "col": "#f5c84c"},
	# 2026-11-25 再加十張（商店六張、釣魚兩張、爬到山頂一張、集滿貼紙一張）
	{"id": "rec_dawn", "name": "森林的早晨", "desc": "木琴敲醒森林的第一道陽光", "price_gold": 600, "rarity": 0, "src": "shop", "tune": "dawn", "col": "#f7d774"},
	{"id": "rec_brook", "name": "小溪散步", "desc": "拇指琴沿著小溪蹦蹦跳跳", "price_gold": 900, "rarity": 0, "src": "shop", "tune": "brook", "col": "#7cc7d9"},
	{"id": "rec_picnic", "name": "野餐日", "desc": "格子布、三明治和輕快的木琴", "price_gold": 1800, "rarity": 1, "src": "shop", "tune": "picnic", "col": "#e5484d"},
	{"id": "rec_snow", "name": "初雪", "desc": "八音盒數著一片一片落下的雪", "price_gold": 2500, "rarity": 1, "src": "shop", "tune": "snow", "col": "#dfe9f5"},
	{"id": "rec_teatime", "name": "午後茶會", "desc": "拇指琴配著熱紅茶和餅乾", "price_gold": 3000, "rarity": 1, "src": "shop", "tune": "teatime", "col": "#c98b5a"},
	{"id": "rec_firefly", "name": "螢火蟲", "desc": "池塘邊一閃一閃的手搖鈴", "price_gold": 0, "rarity": 1, "src": "fish", "tune": "firefly", "col": "#c8e65a"},
	{"id": "rec_starry", "name": "星空下", "desc": "躺在草地上數星星的慢歌", "price_gold": 0, "rarity": 2, "src": "fish", "tune": "starry", "col": "#3b4f9e"},
	{"id": "rec_harvest", "name": "豐收舞曲", "desc": "秋天的麥田裡大家一起跳舞", "price_gold": 6000, "rarity": 2, "src": "shop", "tune": "harvest", "col": "#e8a23a"},
	{"id": "rec_peak", "name": "雲上的山頂", "desc": "爬到最高處，腳下是一片雲海", "price_gold": 0, "rarity": 2, "src": "summit", "tune": "peak", "col": "#9fd4f0"},
	{"id": "rec_aurora", "name": "極光", "desc": "夜空裡慢慢流動的綠色光帶", "price_gold": 0, "rarity": 3, "src": "stickers", "tune": "aurora", "col": "#5fe0b0"},
]

## 主題家具套組：已擁有的主題才能買；套用後床、地毯、椅子、窗簾跟著主題換花色
const SET_PRICE := 1500


static func set_id(theme_id: String) -> String:
	return "set_" + theme_id


## 沒有家具套組的主題（2026-11-25 開發者：沙漠金字塔不要家具套組；舊存檔買過的退 SET_PRICE 金幣）
const NO_SET := ["desert"]


static func has_set(theme_id: String) -> bool:
	return not theme_id in NO_SET


static func theme_sets() -> Array:
	var out := []
	for t in THEMES:
		if not has_set(String(t["id"])):
			continue
		out.append({"id": set_id(String(t["id"])), "name": "家具套組", "desc": "床單、地毯、椅墊、窗簾跟著主題換", "price_gold": SET_PRICE, "theme": t["id"]})
	return out


## 存檔欄位對應（kind → data["shop"] 裡的陣列）
const OWN_KEY := {"theme": "themes", "skin": "skins", "pet": "pets", "expansion": "exps", "frame": "frames", "tray": "trays", "sound": "sounds", "set": "sets", "costume": "costumes", "unlock": "unlocks", "record": "records"}
## 可以「換上」的種類 → 使用中欄位
const EQUIP_KEY := {"theme": "theme", "skin": "skin", "frame": "frame", "tray": "tray"}  # 時裝分三欄另外處理（wear）


static func default_shop() -> Dictionary:
	return {"no_ads": false, "bought": [], "themes": [], "theme": "", "skins": ["wood"], "skin": "wood",
		"pets": [], "exps": [], "frames": ["frame_wood"], "frame": "frame_wood", "trays": ["tray_wood"], "tray": "tray_wood",
		"sounds": [], "sets": [], "costumes": [], "costume": "", "unlocks": [], "wear": {"outfit": "", "head": "", "face": ""}, "pets_off": [],
		"records": ["rec_lullaby"], "records_new": []}  # 唱片：預設送搖籃曲；records_new = 還沒在音樂盒看過的新唱片


static func find(id: String) -> Dictionary:
	for list in [IAP, GOLD_ITEMS, THEMES, SKINS, PETS, EXPANSIONS, FRAMES, TRAYS, SOUNDS, COSTUMES, UNLOCKS, RECORDS]:
		for p in list:
			if p["id"] == id:
				return p
	if id.begins_with("set_"):
		for p in theme_sets():
			if p["id"] == id:
				return p
	return {}


## 組合包分開買要多少錢（台幣）：移除廣告照單買價、金幣照「一大袋金幣」的單價、道具照「道具包」的單價
static func separate_twd(id: String) -> float:
	var g: Dictionary = find(id).get("grant", {})
	var v := 0.0
	if bool(g.get("no_ads", false)):
		v += float(find("no_ads")["price_twd"])
	var cm: Dictionary = find("coins_m")
	v += float(g.get("gold", 0)) * float(cm["price_twd"]) / float(cm["grant"]["gold"])
	var ip: Dictionary = find("items_pack")
	var per := 0
	for k in ip["grant"]["items"]:
		per += int(ip["grant"]["items"][k])
	for k in g.get("items", {}):
		v += float(g["items"][k]) * float(ip["price_twd"]) / float(per)
	return v


## 組合包比分開買便宜幾 %（新手禮包：分開買 NT$380、賣 NT$190 → 50%）
static func discount_pct(id: String) -> int:
	var v := separate_twd(id)
	if v <= 0.0:
		return 0
	return int(round((1.0 - float(find(id)["price_twd"]) / v) * 100.0))


static func kind_of(id: String) -> String:
	for p in GOLD_ITEMS:
		if p["id"] == id:
			return "gold_item"
	for p in THEMES:
		if p["id"] == id:
			return "theme"
	for p in SKINS:
		if p["id"] == id:
			return "skin"
	for pre in [["pet_", "pet"], ["exp_", "expansion"], ["frame_", "frame"], ["tray_", "tray"], ["snd_", "sound"], ["set_", "set"], ["cos_", "costume"], ["unl_", "unlock"], ["rec_", "record"]]:
		if id.begins_with(pre[0]):
			return pre[1]
	return "iap"


static func shop(store) -> Dictionary:
	if not store.data.get("shop") is Dictionary:
		store.data["shop"] = default_shop()
	return store.data["shop"]


static func owns(store, id: String) -> bool:
	var sh := shop(store)
	var k := kind_of(id)
	if OWN_KEY.has(k):
		return id in sh.get(OWN_KEY[k], [])
	return id in sh["bought"]


## 這個商品只能用其他方式拿到（通行證限定、商店不賣的唱片），不能用金幣或錢買
static func reward_only(id: String) -> bool:
	var p := find(id)
	return p.has("pass") or p.has("iap") or bool(p.get("code", false)) or (p.has("src") and String(p["src"]) != "shop")


## 這個商品現在還能買嗎（一次性商品買過就不行；移除廣告已生效時新手禮包仍可買）
static func can_buy(store, id: String) -> bool:
	var p := find(id)
	if p.is_empty():
		return false
	if kind_of(id) == "gold_item":
		return true
	if kind_of(id) == "set":
		return not owns(store, id) and owns(store, String(p["theme"]))  # 套組要先有主題
	if kind_of(id) != "iap":
		return not owns(store, id) and not reward_only(id) and boss_pet_open(store, id)
	if id == "pass":
		return not bool(store.data.get("pass", {}).get("premium", false))
	if bool(p.get("once", false)) and owns(store, id):
		return false
	if id == "no_ads" and bool(shop(store)["no_ads"]):
		return false
	return true


## 付款成功後發放（儲值或用錢買主題／造型都走這裡）
static func grant(store, id: String) -> bool:
	if not can_buy(store, id):
		return false
	var sh := shop(store)
	var k := kind_of(id)
	if OWN_KEY.has(k):
		sh[OWN_KEY[k]].append(id)
		return true
	var p := find(id)
	var g: Dictionary = p["grant"]
	if bool(g.get("pass", false)):
		store.data["pass"]["premium"] = true  # 季節通行證付費線（只對這一期有效，一個月）
		return true
	if bool(g.get("no_ads", false)):
		sh["no_ads"] = true
	if g.has("pet"):
		give(store, String(g["pet"]))
	if g.has("theme") and not give(store, String(g["theme"])):
		store.add_gold(THEME_DUP_GOLD)  # 主題已經有了
	if g.has("furniture") and not store.owns(String(g["furniture"])):
		store.data["cabin"].append(String(g["furniture"]))
	if g.has("gold"):
		store.add_gold(int(g["gold"]))
	var items: Dictionary = g.get("items", {})
	for it in items:
		store.add_item(it, int(items[it]))
	if bool(p.get("once", false)):
		sh["bought"].append(id)
	return true


## 用金幣買主題／造型
static func buy_with_gold(store, id: String) -> bool:
	var p := find(id)
	if p.is_empty() or kind_of(id) == "iap" or not can_buy(store, id):
		return false
	var price := int(p["price_gold"])
	if store.gold() < price:
		return false
	store.data["gold"] = store.gold() - price
	if kind_of(id) == "gold_item":
		store.add_item(String(p["item"]), int(p["count"]))
		return true
	return grant(store, id)


## 換上主題／造型（必須已擁有；主題傳 "" 代表原本的樣子）
static func equip(store, id: String) -> bool:
	var sh := shop(store)
	if id == "":
		sh["theme"] = ""
		return true
	if id.begins_with("cos_none"):  # "cos_none:head" 脫掉那一欄；只有 "cos_none" 就全部脫掉
		var slot := id.substr(9)
		for sl in WEAR_SLOTS:
			if slot == "" or slot == sl:
				wear(store)[sl] = ""
		return true
	if not owns(store, id):
		return false
	var k := kind_of(id)
	if k == "costume":
		wear(store)[String(find(id).get("slot", "face"))] = id
		return true
	if k == "sound":
		store.data["settings"]["slide_sound"] = String(find(id)["style"])
		return true
	if k == "record":  # 唱片：音樂盒放這張（主頁與小木屋的背景音樂）
		store.data["settings"]["music_track"] = id
		return true
	if not EQUIP_KEY.has(k):
		return false
	sh[EQUIP_KEY[k]] = id
	return true


## 寵物開關（2026-11-23）：shop["pets_off"] 裡的寵物在家休息，不出現在小屋、主頁、分享碼
static func active_pets(sh: Dictionary) -> Array:
	var off: Array = sh.get("pets_off", []) if sh.get("pets_off") is Array else []
	var out := []
	for id in sh.get("pets", []):
		if not id in off:
			out.append(id)
	return out


static func pet_on(store, id: String) -> bool:
	return owns(store, id) and id in active_pets(shop(store))


static func toggle_pet(store, id: String) -> void:
	var sh := shop(store)
	if not sh.get("pets_off") is Array:
		sh["pets_off"] = []
	var off: Array = sh["pets_off"]
	if id in off:
		off.erase(id)
	elif owns(store, id):
		off.append(id)


## 時裝：三欄換上的商品 id（舊存檔的 costume 搬到 face）
static func wear(store) -> Dictionary:
	var sh := shop(store)
	if not sh.get("wear") is Dictionary:
		sh["wear"] = {"outfit": "", "head": "", "face": ""}
	var w: Dictionary = sh["wear"]
	for sl in WEAR_SLOTS:
		if not w.has(sl):
			w[sl] = ""
	if String(sh.get("costume", "")) != "":
		if String(w["face"]) == "":
			w["face"] = String(sh["costume"])
		sh["costume"] = ""
	return w


## 這件時裝現在有沒有穿著
static func wearing(store, id: String) -> bool:
	return String(wear(store).get(String(find(id).get("slot", "")), "")) == id


## 把時裝套到外觀字典上（look 的 outfit／head／acc）
static func apply_costume(look: Dictionary, id: String) -> void:
	var p := find(id)
	if p.is_empty() or kind_of(id) != "costume":
		return
	look[WEAR_LOOK_KEY[String(p.get("slot", "face"))]] = String(p.get("style", ""))


## 玩家穿著的時裝套到外觀上
static func apply_wear(store, look: Dictionary) -> Dictionary:
	var w := wear(store)
	for sl in WEAR_SLOTS:
		if String(w[sl]) != "":
			apply_costume(look, String(w[sl]))
	return look


## 分享碼／留言碼讀進來的外觀：只收認得的時裝畫法（避免亂碼）
static func sanitize_wear(src: Dictionary, dst: Dictionary) -> void:
	for p in COSTUMES:
		var key: String = WEAR_LOOK_KEY[String(p["slot"])]
		if String(src.get(key, "")) == String(p["style"]):
			dst[key] = String(p["style"])


## 直接送（系列獎勵、通行證、釣魚）：已經有就回傳 false
static func give(store, id: String) -> bool:
	var k := kind_of(id)
	if not OWN_KEY.has(k) or owns(store, id):
		return false
	shop(store)[OWN_KEY[k]].append(id)
	return true


## 恢復購買：模擬版沒有伺服器，回傳已擁有的永久商品數
static func restore(store) -> int:
	var sh := shop(store)
	var n: int = sh["bought"].size() - 4  # 預設的方塊、相框、工具盤、唱片不算
	for k in OWN_KEY.values():
		n += sh.get(k, []).size()
	return n
