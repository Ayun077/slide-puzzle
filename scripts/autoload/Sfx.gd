extends Node
## 音效與背景音樂（自動載入）
## - 短音效全部用程式即時合成（正弦波、雜訊、包絡），沒有外部素材，授權沒有疑慮
## - 背景音樂放在 res://audio/music/（用開發者的 Google Flow Music 付費方案產生，來源記錄在 docs/assets/MUSIC.md）
## - 尊重設定：settings.sound / settings.music

const RATE := 22050
const VOICES := 8
## 方塊溜出的音色（設定裡可選）。2026-11-23 開發者覺得原本的木頭聲不夠悅耳，做四種讓他試聽。
const SLIDE_STYLES := ["marimba", "kalimba", "bubble", "wood"]
const SLIDE_NAMES := {"marimba": "木琴", "kalimba": "拇指琴", "bubble": "泡泡", "wood": "木頭（原本）"}
## 五聲音階（do re mi sol la do）：連續滑出時一格一格往上爬，怎麼點都和諧
const PENTA := [1.0, 1.125, 1.25, 1.5, 1.6667, 2.0]

var _streams := {}
var _players: Array[AudioStreamPlayer] = []
var _next := 0
var _music: AudioStreamPlayer
var _music_path := ""
var _rng := RandomNumberGenerator.new()


func _ready() -> void:
	_rng.seed = 7  # 雜訊用固定種子，每次合成出來的聲音都一樣
	for k in VOICES:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_players.append(p)
	_music = AudioStreamPlayer.new()
	_music.volume_db = -8.0
	add_child(_music)
	_streams["button"] = _make(0.05, func(t): return _env(t, 0.004, 0.04) * (0.6 * sin(TAU * 620.0 * t) + 0.25 * sin(TAU * 1240.0 * t)))
	_streams["tap"] = _make(0.06, func(t): return _env(t, 0.002, 0.05) * (0.7 * sin(TAU * 880.0 * t * (1.0 - t * 2.0)) + 0.3 * _noise()))
	# 方塊溜出：低沉的木頭「咚」＋很輕的低頻滑動聲（2026-11-23 開發者反映原本太吵，改柔和、音量約原本的三分之一）
	_streams["slide_wood"] = _make(0.14, func(t): return _env(t, 0.004, 0.07) * (0.22 * sin(TAU * 330.0 * t) + 0.08 * sin(TAU * 660.0 * t)) + _env(t, 0.02, 0.08) * 0.10 * _soft_noise())
	# 木琴：基音＋很快消失的 4 倍泛音（敲擊感），尾音圓潤
	_streams["slide_marimba"] = _make(0.4, func(t): return _env(t, 0.002, 0.22) * 0.34 * sin(TAU * 523.25 * t) + _env(t, 0.001, 0.03) * 0.12 * sin(TAU * 2093.0 * t))
	# 拇指琴：清脆的高音＋不和諧泛音，餘韻較長
	_streams["slide_kalimba"] = _make(0.6, func(t): return _env(t, 0.002, 0.4) * (0.28 * sin(TAU * 659.25 * t) + 0.05 * sin(TAU * 659.25 * 2.76 * t)) + _env(t, 0.001, 0.02) * 0.06 * sin(TAU * 659.25 * 5.4 * t))
	# 泡泡：音高快速往上滑的「啵」
	_streams["slide_bubble"] = _make(0.14, func(t): return _env(t, 0.004, 0.07) * 0.32 * sin(TAU * (380.0 * t + 2600.0 * t * t)))
	# 星星彈出：明亮的叮
	_streams["star"] = _make(0.5, func(t): return _env(t, 0.002, 0.3) * (0.3 * sin(TAU * 1046.5 * t) + 0.1 * sin(TAU * 2093.0 * t)))
	_streams["push"] = _make(0.14, func(t): return _env(t, 0.005, 0.09) * (0.26 * sin(TAU * 200.0 * t) + 0.08 * _soft_noise()))
	_streams["bump"] = _make(0.18, func(t): return _env(t, 0.003, 0.16) * (0.8 * sin(TAU * (150.0 - 200.0 * t) * t) + 0.25 * _noise()))
	_streams["clear"] = _make(0.5, func(t): return _chord(t, [1046.5, 1318.5, 1568.0], 0.06))
	_streams["win"] = _make(1.1, func(t): return _chord(t, [523.25, 659.25, 783.99, 1046.5], 0.11))
	_streams["lose"] = _make(0.6, func(t): return _env(t, 0.01, 0.55) * 0.5 * sin(TAU * (440.0 - 160.0 * t) * t))


var _lp := 0.0


## 低通過的雜訊（比白雜訊柔和，像木頭在桌面上滑）
func _soft_noise() -> float:
	_lp += (_rng.randf_range(-1.0, 1.0) - _lp) * 0.08
	return _lp * 4.0


func _noise() -> float:
	return _rng.randf_range(-1.0, 1.0)


## 起音 a 秒、之後在 d 秒內指數衰減
static func _env(t: float, a: float, d: float) -> float:
	if t < a:
		return t / a
	return exp(-(t - a) / maxf(0.001, d) * 3.0)


## 琶音：每個音隔 gap 秒進來，帶一點泛音，像木琴／鐘琴
static func _chord(t: float, freqs: Array, gap: float) -> float:
	var s := 0.0
	for k in freqs.size():
		var tt := t - k * gap
		if tt <= 0.0:
			continue
		var f: float = freqs[k]
		s += _env(tt, 0.003, 0.35) * (0.5 * sin(TAU * f * tt) + 0.15 * sin(TAU * f * 2.0 * tt))
	return s * 0.55


func _make(length: float, fn: Callable) -> AudioStreamWAV:
	var n := int(length * RATE)
	var data := PackedByteArray()
	data.resize(n * 2)
	for i in n:
		var v := clampf(float(fn.call(float(i) / RATE)), -1.0, 1.0)
		data.encode_s16(i * 2, int(v * 30000.0))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = RATE
	w.stereo = false
	w.data = data
	return w


## 第 k 個音（五聲音階往上爬，超過一個八度就停在最高）
static func note(k: int) -> float:
	return PENTA[clampi(k, 0, PENTA.size() - 1)]


func slide_style() -> String:
	var st := String(SaveData.store.data["settings"].get("slide_sound", SLIDE_STYLES[0]))
	return st if st in SLIDE_STYLES else SLIDE_STYLES[0]


## 試聽某種音色：do mi sol do 往上爬
func preview_slide(style: String) -> void:
	for k in [0, 2, 3, 5]:
		get_tree().create_timer(0.16 * [0, 2, 3, 5].find(k)).timeout.connect(_play_raw.bind("slide_" + style, note(k)))


func _play_raw(name: String, pitch: float) -> void:
	var p := _players[_next]
	_next = (_next + 1) % _players.size()
	p.stream = _streams[name]
	p.pitch_scale = pitch
	p.play()


func play(name: String, pitch: float = 1.0) -> void:
	if name == "slide":
		name = "slide_" + slide_style()
	if not _streams.has(name) or not bool(SaveData.store.data["settings"].get("sound", true)):
		return
	var p := _players[_next]
	_next = (_next + 1) % _players.size()
	p.stream = _streams[name]
	p.pitch_scale = pitch
	p.play()


## 播放背景音樂：name = "menu" / "game" / "daily"，檔案 res://audio/music/<name>.mp3.bin
## （副檔名 .bin 讓 Godot 不匯入，直接讀原始 MP3；匯出時由 include_filter 帶進去）。
## 同一首正在播就不重來；檔案不存在或設定關閉時安靜停止。
func play_music(name: String) -> void:
	_music_path = name
	if not bool(SaveData.store.data["settings"].get("music", true)):
		_music.stop()
		return
	if _music.playing and _music.get_meta("track", "") == name:
		return
	var path := "res://audio/music/%s.mp3.bin" % name
	if not FileAccess.file_exists(path):
		_music.stop()
		return
	var s := AudioStreamMP3.new()
	s.data = FileAccess.get_file_as_bytes(path)
	s.loop = true
	_music.stream = s
	_music.set_meta("track", name)
	_music.play()


## 設定變更後重新套用（關掉音樂就停、打開就接著播）
func refresh_music() -> void:
	if _music_path != "":
		play_music(_music_path)