extends SceneTree
## 主線連消檢查（2026-12-08；2026-12-13 改看連擊 best_streak、照串滑出規則模擬）：找出每一關「不撞牆過關而且至少連消一次」的走法。
##   godot --headless --path . --script res://tools/chain_check.gd [-- --write]
## 內建解本身就有連消的關卡不用標；內建解沒有、但把其中一步挪前挪後就有的，加 --write 會在關卡檔寫上 "chain": true。
## 有連消走法的關卡，第 3 顆星才加「至少連消一次」的條件（ABoard.chain_feasible）。
## 重新生成關卡（build_levels）之後要再跑一次。

func _wins_with_chain(ABoard, d: Dictionary, sol: Array) -> bool:
	var b = ABoard.new()
	b.load_level(d)
	b.train_exit = true  # 2026-12-13：照正式規則模擬（串滑出已上線）
	for i in sol:
		if b.state != ABoard.State.PLAYING or String(b.tap(int(i)).get("type", "")) != "exit":
			return false
	return b.state == ABoard.State.WON and b.best_streak >= ABoard.STAR_STREAK


func _init() -> void:
	var ABoard = load("res://scripts/proto_a/a_board.gd")
	var write := "--write" in OS.get_cmdline_user_args()
	for proto in ["a", "h"]:
		var own := 0
		var moved := []
		var no := []
		var total := 0
		for n in range(1, 1000):
			var path := "res://levels/%s/level_%03d.json" % [proto, n]
			if not FileAccess.file_exists(path):
				break
			total += 1
			var text := FileAccess.get_file_as_string(path)
			var d: Dictionary = JSON.parse_string(text)
			var sol: Array = d.get("solution", [])
			if _wins_with_chain(ABoard, d, sol):
				own += 1
				continue
			var found := false
			for k in sol.size():
				if found:
					break
				for j in range(maxi(0, k - 8), mini(sol.size(), k + 9)):
					if j == k:
						continue
					var s2 := sol.duplicate()
					var x = s2.pop_at(k)
					s2.insert(j, x)
					if _wins_with_chain(ABoard, d, s2):
						found = true
						break
			if found:
				moved.append(n)
				if write and not text.contains("\"chain\""):
					var cut := text.rfind("}")
					var f := FileAccess.open(path, FileAccess.WRITE)
					f.store_string(text.substr(0, cut).rstrip(" \t\r\n") + ",\n\t\"chain\": true\n}\n")
					f.close()
			else:
				no.append(n)
		print("%s：共 %d 關；內建解就有連消 %d 關；挪一步就有 %d 關 %s；找不到 %d 關 %s" % [proto, total, own, moved.size(), str(moved), no.size(), str(no)])
	quit(0)
