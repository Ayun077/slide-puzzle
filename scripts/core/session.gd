extends RefCounted
## 場景之間傳遞的暫存狀態（目前選的原型與關卡）

static var proto := "a"
static var level := 1
static var open_select := ""  # 回到主選單時要直接打開哪個畫面："a" / "custom" / "gallery"
static var menu_toast := ""  # 主選單重新載入後要顯示的一句話
static var custom := {}       # 非空 = 正在玩玩家自己畫的關卡 {name, level, index}
static var edit_index := -1   # 畫圖畫面：編輯第幾個作品（-1 = 新作品）
static var daily := {}        # 非空 = 正在玩每日挑戰 {date, level}
static var daily_cache := {}  # 今天已產生的每日挑戰 {date, level}（避免每次進畫面重算）
static var tower := {}        # 非空 = 森林探險的一關 {mode, no, boss, relics}
static var festival := {}     # 非空 = 季節祭典關卡 {key, idx, level}
static var endless := {}      # 非空 = 正在玩無限模式 {week}
static var night := {}        # 非空 = 正在玩營火夜晚關卡 {key, level}
## 2026-11-25：主選單和關卡畫面的場景一直留著（不然每次換畫面都要重新載入、編譯程式，進關卡卡 0.7 秒）
static var kept_scenes := {}
static var ask_review := false  # 過關觸發高光時，回主頁彈出星星鼓勵引導
static var held_stickers: Array = []  # 前幾關過關卡不列貼紙，回主頁或營地再貼出來（2026-12-23）
