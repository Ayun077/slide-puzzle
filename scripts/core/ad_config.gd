extends RefCounted
## AdMob 廣告單元 ID（2026-12-09）。
## 開發者在 AdMob 後台建好「方塊露營」App 後：
##   1. App ID（ca-app-pub-…~…）填進 project.godot 的 admob/general/android/app_id（目前是 Google 的測試 App ID）
##   2. 下面兩個廣告單元 ID 換成正式的（ca-app-pub-…/…）
## 除錯版（debug 匯出）一律用 Google 的測試廣告：自己點正式廣告會被 AdMob 停權。

const REWARDED := "ca-app-pub-2436862438288197/1569787752"       # 激勵廣告（看完給獎勵），2026-12-10 填入正式 ID
const INTERSTITIAL := "ca-app-pub-2436862438288197/7654356515"   # 插頁廣告（關卡之間），2026-12-10 填入正式 ID

## Google 公開的測試廣告單元（https://developers.google.com/admob/android/test-ads）
const TEST_REWARDED := "ca-app-pub-3940256099942544/5224354917"
const TEST_INTERSTITIAL := "ca-app-pub-3940256099942544/1033173712"


## 實際要用的廣告單元：除錯版或還沒填正式 ID → 測試廣告
static func unit(kind: String, debug: bool) -> String:
	var real := REWARDED if kind == "rewarded" else INTERSTITIAL
	if debug or real == "":
		return TEST_REWARDED if kind == "rewarded" else TEST_INTERSTITIAL
	return real
