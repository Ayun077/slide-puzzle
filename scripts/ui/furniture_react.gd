extends RefCounted
## 點家具的小反應（2026-12-22 開發者：「每件家具點了都要有反應」）：id → [動作, 冒出來的東西, 聲音, 音高]
## 動作：hop 跳一下、sway 左右晃、flip 快速翻面（風車）、shake 抖（機車）、light 開關燈、"" 只冒東西（太大或本來就會動的）
## 聲音：Sfx 現成的音效，或音色名（bell、marimba、kalimba、musicbox、wood），不另外做新音色
## 新增家具要在這裡補一列（測試會查）
const REACT := {
	"rug": ["", "dust", "push", 1.3], "plant": ["sway", "leaf", "push", 1.5], "chair": ["hop", "dust", "wood", 1.0],
	"table": ["hop", "dust", "wood", 0.8], "lamp": ["light", "star", "button", 0.8], "clock": ["", "note", "bell", 1.2],
	"window": ["", "leaf", "push", 1.7], "frame": ["sway", "star", "wood", 1.4], "bookshelf": ["", "page", "push", 1.4],
	"bed": ["", "feather", "push", 0.9], "fireplace": ["", "spark", "push", 0.7], "musicbox": ["hop", "note", "musicbox", 1.0],
	"flowers": ["", "petal", "kalimba", 1.5], "fence": ["", "dust", "marimba", 0.8], "mailbox": ["hop", "page", "wood", 1.3],
	"logs": ["hop", "dust", "wood", 0.7], "tree": ["", "leaf", "push", 1.2], "lanterns": ["light", "star", "button", 0.8],
	"campfire": ["", "spark", "push", 0.7], "pond": ["", "drop", "fish_splash", 1.2], "tent": ["", "dust", "push", 1.2],
	"camp_chair": ["hop", "dust", "wood", 1.1], "camp_lantern": ["light", "star", "button", 0.8], "sleeping_bag": ["hop", "feather", "push", 1.0],
	"smores": ["sway", "smoke", "push", 0.8], "tarp": ["", "drop", "push", 1.1], "camp_table": ["hop", "dust", "wood", 0.9],
	"cooler": ["hop", "snow", "wood", 0.6], "backpack": ["hop", "leaf", "push", 1.1], "camp_sign": ["sway", "dust", "wood", 1.2],
	"telescope": ["", "star", "bell", 1.5], "trunk": ["hop", "dust", "wood", 0.6], "rocking": ["", "dust", "wood", 0.8],
	"hammock": ["", "leaf", "push", 1.3], "birdhouse": ["", "note", "musicbox", 1.5], "flag": ["", "star", "push", 1.6],
	"rowboat": ["", "drop", "fish_splash", 1.0], "rodrack": ["sway", "drop", "fish_hook", 1.0], "boatlamp": ["light", "star", "button", 0.8],
	"bottle": ["sway", "drop", "kalimba", 1.4], "fish_trophy": ["sway", "drop", "fish_bite", 1.0], "anchor": ["hop", "dust", "marimba", 0.5],
	"fest_onsen_tub": ["", "drop", "fish_bite", 1.0], "fest_noren": ["sway", "leaf", "push", 1.2],
	"fest_rabbit_lantern": ["light", "star", "button", 0.9], "fest_tangyuan_cart": ["hop", "smoke", "wood", 0.9],
	"fest_koi_flag": ["sway", "leaf", "push", 1.2],
	"fest_paper_pinwheel": ["flip", "leaf", "push", 1.6],
	"fest_firefly_jar": ["light", "star", "bell", 1.5],
	"fest_bamboo_lantern": ["light", "star", "button", 0.8],
	"fest_paper_umbrella": ["hop", "drop", "fish_bite", 1.2],
	"fest_stone_frog": ["hop", "drop", "marimba", 0.6],
	"fest_star_lamp": ["light", "star", "button", 1.1],
	"fest_moon_chair": ["sway", "star", "musicbox", 0.8],
	"fest_moon_rabbit": ["hop", "star", "marimba", 1.4],
	"fest_bbq_grill": ["shake", "smoke", "wood", 0.8],
	"fest_wood_drum": ["shake", "note", "wood", 0.5],
	"fest_wood_torch": ["light", "spark", "button", 0.7],
	"fest_sakura_lantern": ["light", "petal", "button", 0.8], "fest_sakura_bonsai": ["sway", "petal", "kalimba", 1.3],
	"fest_goldfish_lantern": ["light", "star", "button", 0.8], "fest_summer_fan": ["flip", "leaf", "push", 1.6],
	"fest_scarecrow": ["sway", "leaf", "push", 1.1], "fest_harvest_basket": ["hop", "leaf", "wood", 1.1],
	"fest_snow_lantern": ["light", "snow", "button", 0.8], "fest_snowglobe": ["sway", "snow", "musicbox", 1.3],
	"exp_mushroom_lamp": ["light", "star", "button", 0.8], "exp_star_hourglass": ["flip", "star", "kalimba", 1.6],
	"exp_owl_totem": ["hop", "note", "marimba", 0.7], "pass_aurora_jar": ["sway", "star", "bell", 1.7],
	"pass_wishing_well": ["", "drop", "fish_bite", 0.8], "pass_moon_chime": ["sway", "note", "bell", 1.8],
	"pass_fox_statue": ["hop", "heart", "marimba", 1.2], "pass_windmill": ["flip", "leaf", "fish_hook", 1.2],
	"code_motorbike": ["shake", "smoke", "fish_hook", 0.5], "code_stone_grandpa": ["hop", "heart", "marimba", 0.6],
	"carpenter_block": ["hop", "dust", "marimba", 1.0], "dev_statue": ["hop", "star", "bell", 1.4],
}
const COLORS := {
	"spark": "#ffc752", "dust": "#d9bd8f", "leaf": "#6fa84f", "petal": "#f4a7c0", "drop": "#7cc4ea", "snow": "#ffffff",
	"smoke": "#c9c4be", "page": "#fff6e0", "feather": "#fffaf0", "star": "#ffe27a", "note": "#e8735a",
}
const VOICES := ["bell", "marimba", "kalimba", "musicbox", "wood"]
const DUR := 0.7


## 反應中的家具：[位移（格）, 要不要左右翻]
static func pose(move: String, age: float) -> Array:
	var fade := 1.0 - clampf(age / DUR, 0.0, 1.0)
	match move:
		"hop":
			return [Vector2i(0, -roundi(absf(sin(age / DUR * TAU)) * 3.0 * fade)), false]
		"sway":
			return [Vector2i(roundi(sin(age * 22.0) * 2.0 * fade), 0), false]
		"shake":
			return [Vector2i(int(age * 24.0) % 2, 0), false]
		"flip":
			return [Vector2i.ZERO, int(age * 12.0) % 2 == 1]
	return [Vector2i.ZERO, false]
