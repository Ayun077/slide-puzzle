extends RefCounted
## 線上服務設定（2026-11-27 開發者選 Supabase）
## 填好 SUPABASE_URL 和 SUPABASE_KEY（anon public key 或 publishable key，設計上就是放在遊戲裡的公開金鑰）就會連線；
## 空字串 = 不連線，排行榜只顯示自己的紀錄。設定步驟見 docs/supabase/README.md。
## 注意：不要填 service_role／secret key。

const SUPABASE_URL := "https://gziupwujmjdbysjgcuza.supabase.co"
const SUPABASE_KEY := "sb_publishable_WfHyp5N1sg_M4Tn_3lEs_g_yEXOFifn"
## 隱私權政策（2026-12-09；原始檔 docs/play/privacy.html，放在開發者網站 netlify-site）
const PRIVACY_URL := "https://candid-medovik-a8c730.netlify.app/privacy-block-camp.html"


static func ready() -> bool:
	return SUPABASE_URL.begins_with("https://") and SUPABASE_KEY != ""
