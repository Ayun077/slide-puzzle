extends RefCounted
## 上架版本開關（2026-11-25 開發者：「先做精簡版」上架）
##
## 第一版還沒接 Google Play 付款、AdMob 廣告、Play 遊戲服務，以下入口全部隱藏，接好之後把對應開關改成 true：
## - IAP（花真錢）：商店「推薦」分頁（新手禮包、移除廣告、通行證、金幣袋）、道具包、主題／造型的台幣價、
##   通行證付費線（只顯示免費線）、只有付費線才拿得到的季節相框
## - ADS（廣告）：插頁廣告不播；「看廣告換道具／再挑戰一次／金幣 ×2」的按鈕拿掉。
##   每關每天 3 次的限制原本就是為了讓玩家看廣告換次數，沒有廣告就不限次數
## - ONLINE（Play 遊戲服務）：排行榜改成「我的紀錄」（只有自己的成績，不顯示電腦上的假玩家）、
##   （Google 帳號綁定另外看 ACCOUNT）
## 邏輯（Products、SaveStore、模擬服務）都還在，測試照常跑；只有畫面入口看開關。

## 2026-12-09 接好 Google Play 付款與 AdMob（addons/）：Android 版打開付費與廣告；網頁、電腦版照舊關閉
static var IAP: bool = OS.has_feature("android")
## 2026-11-27 開發者：「先接 CrazyGames」→ 網頁入口站版本用匯出設定「Web CrazyGames」（自訂功能 crazygames）：
## - PORTAL：在 CrazyGames 上，廣告走它的 SDK（AdManager），付費與線上服務照樣關閉
## - ADS：有沒有廣告（目前只有 CrazyGames 版有）
## - ATTEMPT_LIMIT：每關每天 3 次、用完看廣告換——入口站規定激勵廣告不能是過關的必要條件，所以關掉
## - IN_LEVEL_ADS：關卡進行中「道具用完看廣告換一個」——入口站規定遊戲進行中不能出現看廣告按鈕，所以關掉
static var PORTAL: bool = OS.has_feature("crazygames")
static var ADS: bool = PORTAL or OS.has_feature("android")
## 2026-11-28 開發者：「拿掉每關每天只能玩 3 次」→ 所有版本都不限次數（卡關被擋，玩家通常直接離開而不是看廣告）
static var ATTEMPT_LIMIT: bool = false
static var IN_LEVEL_ADS: bool = ADS and not PORTAL
const ONLINE := false
## 2026-12-13 綁定 Google 帳號＋雲端存檔：Android 版才有；電腦上加 --account 可以用模擬帳號看畫面
## 2026-12-16 開發者：「這版就把 Google 綁定做好」→ 1.1.0 放出。後台要先設好（docs/supabase/README.md 最後一節），不然按了會失敗；
## 出狀況要先收起來時把 GOOGLE_READY 改成 false
const GOOGLE_READY := true
static var ACCOUNT: bool = (GOOGLE_READY and OS.has_feature("android")) or "--account" in OS.get_cmdline_user_args()

## 分享照片時附的遊戲連結（2026-12-01）；入口站版（PORTAL）規定不能放外部連結，分享時不帶
const SHARE_URL := "https://shiba077.itch.io/blockforest"
const PLAY_URL := "https://play.google.com/store/apps/details?id=com.blockforest.game"


static func share_url() -> String:
	if PORTAL:
		return ""
	return PLAY_URL if OS.has_feature("android") else SHARE_URL


## 第一次啟動的語言：CrazyGames 版規定預設英文（玩家可在設定裡換），其他版本照系統語言
static func first_language(portal: bool, detected: String) -> String:
	return "en" if portal else detected
