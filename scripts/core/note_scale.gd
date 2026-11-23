extends RefCounted
## 方塊溜出的音階（純資料，可測試）。
## 大調 Do Re Mi Fa Sol La Si（純律比例）。2026-11-23 開發者指定：
## 往上爬四個八度（每個八度 Do～Si），到最高的 Si 再一路走回最低的 Do，如此來回。每關從 Do 起。
## 播放時每個八度各有一段合成好的聲音（從 BASE_HZ 起），八度內才用 pitch_scale 變調，
## 高音才不會被變調變得又尖又短。

const SCALE := [1.0, 1.125, 1.25, 1.3333, 1.5, 1.6667, 1.875]
const OCTAVES := 4
const BASE_HZ := 130.81  # C3：四個八度 C3～B6


## 第 k 個音在整條音階的位置：0～27 往上，接著 26～1 往下，週期 54
static func index(k: int) -> int:
	var n := SCALE.size() * OCTAVES
	var period := 2 * (n - 1)
	var i := k % period
	if i >= n:
		i = period - i
	return i


## 第 k 個音在第幾個八度（0 = 最低）
static func octave(k: int) -> int:
	return index(k) / SCALE.size()


## 第 k 個音在八度內的音高倍率（1.0～1.875）
static func ratio(k: int) -> float:
	return SCALE[index(k) % SCALE.size()]


## 第 k 個音相對最低 Do 的音高倍率
static func note(k: int) -> float:
	return ratio(k) * pow(2.0, octave(k))


## 一趟來回的長度（試聽用）
static func round_trip() -> int:
	return 2 * (SCALE.size() * OCTAVES - 1)
