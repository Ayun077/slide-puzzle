extends RefCounted
## 主頁的主題外觀（2026-11-23 開發者要求：主頁 UI 跟著小屋主題換）
## tiles：六個入口方塊的顏色（主線、推動、自己畫、圖鑑、小木屋、排行榜）
## card / edge：每日挑戰卡片與下方入口的底色、邊框；tint：背景疊色；deco：背景飄落的裝飾

const STYLES := {
	"": {"tiles": ["#e8823a", "#8e7cc3", "#4fa89b", "#e8b84a", "#a8754a", "#fff9ee"], "card": "#fff3dc", "edge": "#e8823a", "tint": "", "deco": "camp"},
	"sweets": {"tiles": ["#f48fb1", "#b39ddb", "#4db6ac", "#ffca7a", "#e57fa0", "#fff3f8"], "card": "#fff0f6", "edge": "#f48fb1", "tint": "#f7c6d9", "deco": "sprinkles"},
	"halloween": {"tiles": ["#e8823a", "#7e57c2", "#5d4a7a", "#e8b84a", "#4a3a63", "#fff3e0"], "card": "#fde7cf", "edge": "#7e57c2", "tint": "#6b4fa0", "deco": "bats"},
	"sakura": {"tiles": ["#e89ab8", "#b39ddb", "#81b88a", "#f2b8c6", "#c27b97", "#fff6f8"], "card": "#fff3f7", "edge": "#e89ab8", "tint": "#f7c6d9", "deco": "petals"},
	"xmas": {"tiles": ["#c94a3a", "#3f8a5c", "#2c6e49", "#e0b13a", "#a8473a", "#fffaf0"], "card": "#fffaf0", "edge": "#c94a3a", "tint": "#cfe0ee", "deco": "snow"},
	"autumn": {"tiles": ["#c9622f", "#a3683a", "#8c8a3c", "#e0953a", "#8b5a3c", "#fff6e8"], "card": "#fff3dc", "edge": "#c9622f", "tint": "#e0953a", "deco": "leaves"},
	"summer": {"tiles": ["#2c4a8a", "#5a6fb0", "#3f8a5c", "#e5484d", "#264252", "#eef4fb"], "card": "#eef4fb", "edge": "#2c4a8a", "tint": "#2c4a8a", "deco": "fireflies"},
	"picnic": {"tiles": ["#e5484d", "#f2994a", "#7bb04a", "#e8b84a", "#c0563f", "#fffaf0"], "card": "#fff4f0", "edge": "#e5484d", "tint": "#ffd9cf", "deco": "butterflies"},
	"farm": {"tiles": ["#c9a227", "#b5523b", "#7bb04a", "#d9b870", "#8b5a3c", "#fffaf0"], "card": "#fff8e6", "edge": "#b5523b", "tint": "#e8d4a0", "deco": "hay"},
	"rainy": {"tiles": ["#5f7f9f", "#7f8ca0", "#5f8f72", "#e0b13a", "#4f6a8a", "#f2f5f9"], "card": "#f2f5f9", "edge": "#5f7f9f", "tint": "#a9bdd1", "deco": "rain"},
	"balloon": {"tiles": ["#f2994a", "#e5484d", "#3b7ddd", "#3fa34d", "#9b6bd6", "#fffaf0"], "card": "#fff6e8", "edge": "#f2994a", "tint": "#fde0c4", "deco": "balloons"},
	"mushroom": {"tiles": ["#2f7a6a", "#3f5a8a", "#5fa890", "#d9534f", "#264d40", "#eef7f3"], "card": "#eef7f3", "edge": "#2f7a6a", "tint": "#2f5a4c", "deco": "glow"},
	"desert": {"tiles": ["#d9a85a", "#3f7fb8", "#c9703f", "#e8b84a", "#8b6a45", "#fff6e0"], "card": "#fff3dc", "edge": "#c9703f", "tint": "#f2c98a", "deco": "sand"},
	"beach": {"tiles": ["#3f9fd8", "#2f7aa8", "#f2994a", "#e8b84a", "#e57373", "#fffaf0"], "card": "#f0f9ff", "edge": "#3f9fd8", "tint": "#bfe6f7", "deco": "bubbles"},
}


static func of(theme_id: String) -> Dictionary:
	return STYLES.get(theme_id, STYLES[""])


static func col(theme_id: String, key: String) -> Color:
	return Color(String(of(theme_id)[key]))


static func tile(theme_id: String, i: int) -> Color:
	return Color(String(of(theme_id)["tiles"][i]))


## 背景疊色：深色主題疊淡一點，免得字看不清楚
static func tint(theme_id: String) -> Color:
	var h := String(of(theme_id)["tint"])
	if h == "":
		return Color(0, 0, 0, 0)
	var c := Color(h)
	c.a = 0.14 if c.get_luminance() < 0.4 else 0.3
	return c
