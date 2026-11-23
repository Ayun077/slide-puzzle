extends RefCounted
## 方塊溜出的音階（純資料，可測試）。
## 大調 Do Re Mi Fa Sol La Si（純律比例）。2026-11-23 開發者指定：
## 往上爬兩個八度（Do～Si、高音 Do～Si），再從高音 Si 一路走回 Do，如此來回。每關從 Do 起。

const SCALE := [1.0, 1.125, 1.25, 1.3333, 1.5, 1.6667, 1.875]
const OCTAVES := 2


## 第 k 個音的音高倍率：0～13 往上，接著 12～1 往下，週期 26
static func note(k: int) -> float:
	var n := SCALE.size() * OCTAVES
	var period := 2 * (n - 1)
	var i := k % period
	if i >= n:
		i = period - i
	return SCALE[i % SCALE.size()] * pow(2.0, i / SCALE.size())


## 一趟來回的長度（試聽用）
static func round_trip() -> int:
	return 2 * (SCALE.size() * OCTAVES - 1)
