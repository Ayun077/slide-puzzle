extends RefCounted
## 畫面比例規則（純邏輯，不依賴 Node；2026-11-26，放上 itch.io 前）：遊戲是 720×1280 直式。
## 手機直式照舊「延伸」填滿；視窗比直式寬（電腦瀏覽器、橫放的平板，寬/高 > WIDE_RATIO）時改成「維持比例」。
## 畫面套用在 scripts/ui/ui.gd 的 install_aspect()

const WIDE_RATIO := 0.9


static func wide_window(win_size: Vector2) -> bool:
	return win_size.y > 0.0 and win_size.x / win_size.y > WIDE_RATIO
