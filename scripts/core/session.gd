extends RefCounted
## 場景之間傳遞的暫存狀態（目前選的原型與關卡）

static var proto := "a"
static var level := 1
static var open_select := ""  # 回到主選單時要直接打開哪個畫面："a" / "b" / "custom" / "gallery"
static var custom := {}       # 非空 = 正在玩玩家自己畫的關卡 {name, level, index}
static var edit_index := -1   # 畫圖畫面：編輯第幾個作品（-1 = 新作品）
static var daily := {}        # 非空 = 正在玩每日挑戰 {date, level}
static var daily_cache := {}  # 今天已產生的每日挑戰 {date, level}（避免每次進畫面重算）
