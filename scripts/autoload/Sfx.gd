extends Node
## 音效與背景音樂（自動載入）
## - 短音效全部用程式即時合成（正弦波、雜訊、包絡），沒有外部素材，授權沒有疑慮
## - 背景音樂放在 res://audio/music/（用開發者的 Google Flow Music 付費方案產生，來源記錄在 docs/assets/MUSIC.md）
## - 尊重設定：settings.sound / settings.music

const RATE := 22050
const VOICES := 8
## 方塊溜出的音色（設定裡可選）。2026-11-23 開發者覺得原本的木頭聲不夠悅耳，做四種讓他試聽。
const SLIDE_STYLES := ["marimba", "kalimba", "bubble", "wood", "musicbox", "bell"]
const FREE_STYLES := ["marimba", "kalimba", "bubble", "wood"]  # musicbox、bell 是商店的方塊音色組
const SLIDE_NAMES := {"marimba": "木琴", "kalimba": "拇指琴", "bubble": "泡泡", "wood": "木頭（原本）", "musicbox": "音樂盒", "bell": "手搖鈴"}
## 音樂盒（小屋家具）放的唱片：程式合成的五首小曲（原創旋律，見下面 TUNES），唱片目錄與收集規則在 scripts/core/records.gd
const Records = preload("res://scripts/core/records.gd")
const WebMusic = preload("res://scripts/core/web_music.gd")  # 網頁版的音樂交給瀏覽器播，換歌不頓
const NoteScale = preload("res://scripts/core/note_scale.gd")  # Do～Si 四個八度來回

var _climb := 0  # 這一關目前爬到第幾個音

var _streams := {}
var _players: Array[AudioStreamPlayer] = []
var _next := 0
var _music: Node  # AudioStreamPlayer，網頁版是 WebMusic（用法一樣）
var _music_alt: Node
var _music_tween: Tween
var _music_path := ""
var _bg_muted := false
var _rng := RandomNumberGenerator.new()


func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_PAUSED or what == NOTIFICATION_APPLICATION_FOCUS_OUT:
		_bg_muted = true
		if _music:
			_music.stream_paused = true
		if _music_alt:
			_music_alt.stream_paused = true
	elif what == NOTIFICATION_APPLICATION_RESUMED or what == NOTIFICATION_APPLICATION_FOCUS_IN:
		_bg_muted = false
		if _music:
			_music.stream_paused = false
		if _music_alt:
			_music_alt.stream_paused = false
## 網頁版音樂：主選單、關卡、每日挑戰 3 首打包在遊戲裡（一開就有聲音）；唱片用到才下載（見 _want_download）
var _fetch_queue: Array[String] = []
var _fetch_busy := false
var _http: HTTPRequest
var _waiting_for := ""  # 目前畫面該播、但還在下載的音樂檔


func _ready() -> void:
	_rng.seed = 7  # 雜訊用固定種子，每次合成出來的聲音都一樣
	for k in VOICES:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_players.append(p)
	_music = WebMusic.make()
	_music.volume_db = MUSIC_BASE_DB
	add_child(_music)
	_music_alt = WebMusic.make()
	_music_alt.volume_db = -80.0
	add_child(_music_alt)
	apply_volume()
	_streams["button"] = _make(0.05, func(t): return _env(t, 0.004, 0.04) * (0.6 * sin(TAU * 620.0 * t) + 0.25 * sin(TAU * 1240.0 * t)))
	_synth_rest()


## 其他音效等主選單出現後，一格做一個（2026-12-31：以前開機時一口氣做完，網頁版要多等半秒）。還沒做好的先不出聲
func _synth_rest() -> void:
	var tr := get_tree()
	for k in 3:
		await tr.process_frame
	# 星星彈出：明亮的叮
	_streams["star"] = _make(0.5, func(t): return _env(t, 0.002, 0.3) * (0.3 * sin(TAU * 1046.5 * t) + 0.1 * sin(TAU * 2093.0 * t)))
	await tr.process_frame
	_streams["push"] = _make(0.14, func(t): return _env(t, 0.005, 0.09) * (0.26 * sin(TAU * 200.0 * t) + 0.08 * _soft_noise()))
	await tr.process_frame
	_streams["bump"] = _make(0.18, func(t): return _env(t, 0.003, 0.16) * (0.8 * sin(TAU * (150.0 - 200.0 * t) * t) + 0.25 * _noise()))
	await tr.process_frame
	_streams["clear"] = _make(0.5, func(t): return _chord(t, [1046.5, 1318.5, 1568.0], 0.06))
	await tr.process_frame
	_streams["win"] = _make(1.1, func(t): return _chord(t, [523.25, 659.25, 783.99, 1046.5], 0.11))
	await tr.process_frame
	_streams["lose"] = _make(0.6, func(t): return _env(t, 0.01, 0.55) * 0.5 * sin(TAU * (440.0 - 160.0 * t) * t))
	await tr.process_frame
	# 釣魚（2026-12-01 開發者：「釣魚的音效很怪，上鉤後更明顯」→ 原本借用撞方塊的聲音，改成釣魚專用）
	# 咬鉤：浮標被拉下水的「啵、啵通」（音高快速往下掉的水滴聲兩下＋一點水聲）
	_streams["fish_bite"] = _make(0.4, func(t): return _plop(t, 1.0) + _plop(t - 0.15, 0.7) + _env(t, 0.002, 0.08) * 0.10 * _soft_noise())
	await tr.process_frame
	# 拉竿：捲線器的「答答答」（很短的齒輪聲，慢慢變小）
	_streams["fish_hook"] = _make(0.42, func(t): return _ratchet(t) * _env(t, 0.004, 0.42))
	await tr.process_frame
	# 釣起來：水花（柔和的水聲）＋一聲清亮的叮
	_streams["fish_splash"] = _make(0.6, func(t): return _env(t, 0.004, 0.22) * 0.32 * _soft_noise() + _env(t - 0.08, 0.003, 0.3) * (0.22 * sin(TAU * 1318.5 * t) + 0.07 * sin(TAU * 2637.0 * t)) * (1.0 if t > 0.08 else 0.0))
	await tr.process_frame
	# 魚跑掉：低沉的「撲通」
	_streams["fish_miss"] = _make(0.5, func(t): return _env(t, 0.003, 0.4) * 0.45 * sin(TAU * (90.0 * t + 170.0 * 0.12 * (1.0 - exp(-t / 0.12)))) + _env(t, 0.002, 0.06) * 0.08 * _soft_noise())
	await tr.process_frame
	_ensure_style(slide_style())  # 目前選用的音色先合成好，第一次滑出才不會卡


## 水滴「啵」：頻率從約 1100Hz 很快掉到 180Hz（相位照頻率積分，聽起來才是乾淨的滑音）；t < 0 時無聲
static func _plop(t: float, amp: float) -> float:
	if t < 0.0:
		return 0.0
	var ph := TAU * (180.0 * t + 900.0 * 0.03 * (1.0 - exp(-t / 0.03)))
	return _env(t, 0.002, 0.09) * 0.55 * amp * sin(ph)


## 齒輪聲：每 0.035 秒一下很短的「答」
func _ratchet(t: float) -> float:
	var tt := fmod(t, 0.035)
	return exp(-tt * 260.0) * (0.30 * sin(TAU * 2100.0 * tt) + 0.18 * _noise())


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


## 各音色的單音（f = 頻率）。木頭聲音量約原本設計的三分之一（2026-11-23 開發者反映太吵）。
func _voice(style: String, t: float, f: float) -> float:
	match style:
		"marimba":  # 木琴：基音＋很快消失的 4 倍泛音（敲擊感），尾音圓潤
			return _env(t, 0.002, 0.22) * 0.34 * sin(TAU * f * t) + _env(t, 0.001, 0.03) * 0.12 * sin(TAU * 4.0 * f * t)
		"kalimba":  # 拇指琴：清脆＋不和諧泛音，餘韻較長
			return _env(t, 0.002, 0.4) * (0.28 * sin(TAU * f * t) + 0.05 * sin(TAU * f * 2.76 * t)) + _env(t, 0.001, 0.02) * 0.06 * sin(TAU * f * 5.4 * t)
		"bubble":  # 泡泡：音高快速往上滑的「啵」
			var k := f / 523.25
			return _env(t, 0.004, 0.07) * 0.32 * sin(TAU * k * (380.0 * t + 2600.0 * t * t))
		"musicbox":  # 八音盒：很高的清脆音梳＋長餘韻
			return _env(t, 0.001, 0.5) * (0.22 * sin(TAU * f * 2.0 * t) + 0.06 * sin(TAU * f * 6.0 * t)) + _env(t, 0.001, 0.015) * 0.05 * sin(TAU * f * 9.0 * t)
		"bell":  # 手搖鈴：鐘的不和諧泛音
			return _env(t, 0.002, 0.6) * (0.24 * sin(TAU * f * t) + 0.1 * sin(TAU * f * 2.4 * t) + 0.05 * sin(TAU * f * 4.1 * t))
		_:  # 木頭：低沉的「咚」
			var k := f / 523.25
			return _env(t, 0.004, 0.07) * (0.22 * sin(TAU * 330.0 * k * t) + 0.08 * sin(TAU * 660.0 * k * t))
	return 0.0


const _LEN := {"marimba": 0.4, "kalimba": 0.6, "bubble": 0.14, "wood": 0.14, "musicbox": 0.7, "bell": 0.8}


## 第一次用到某種音色時才合成：每個八度合成一段 Do（slide_<音色>_<八度>），八度內用 pitch_scale 變調
func _ensure_style(style: String) -> void:
	if _streams.has("slide_%s_0" % style):
		return
	for o in NoteScale.OCTAVES:
		var f := NoteScale.BASE_HZ * pow(2.0, o)
		var gain := 1.25 if o == 0 else 1.0  # 最低的八度手機喇叭比較小聲，稍微補一點
		_streams["slide_%s_%d" % [style, o]] = _make(float(_LEN[style]), func(t: float) -> float: return gain * (_voice(style, t, f) + (0.25 * _voice(style, t, f * 2.0) if o == 0 else 0.0)))


func _slide_key(style: String, k: int) -> String:
	return "slide_%s_%d" % [style, NoteScale.octave(k)]


## 新的一關：從 do 開始爬
func reset_climb() -> void:
	_climb = 0


## 方塊溜出：播下一個音（四個八度來回）
func play_slide() -> void:
	var style := slide_style()
	_ensure_style(style)
	play(_slide_key(style, _climb), NoteScale.ratio(_climb))
	_climb += 1


func slide_style() -> String:
	var st := String(SaveData.store.data["settings"].get("slide_sound", SLIDE_STYLES[0]))
	return st if st in SLIDE_STYLES else SLIDE_STYLES[0]


## 試聽某種音色：完整來回一趟（上四個八度再下來）
## 2026-11-27 開發者：「切換音色試聽時前一個音色不會停」→ 每次試聽換一個代號，舊的排程音符不播，
## 正在響的試聽音也先停掉
var _preview_gen := 0
var _preview_playing: Array[AudioStreamPlayer] = []


func preview_slide(style: String) -> void:
	stop_preview_slide()
	_ensure_style(style)
	var gen := _preview_gen
	for k in NoteScale.round_trip() + 1:
		get_tree().create_timer(0.08 * k).timeout.connect(_play_preview.bind(gen, _slide_key(style, k), NoteScale.ratio(k)))


## 停掉還沒播完的音色試聽
func stop_preview_slide() -> void:
	_preview_gen += 1
	for p in _preview_playing:
		p.stop()
	_preview_playing.clear()


func _play_preview(gen: int, name: String, pitch: float) -> void:
	if gen != _preview_gen:
		return
	_preview_playing.append(_play_raw(name, pitch))


func _play_raw(name: String, pitch: float) -> AudioStreamPlayer:
	var p := _players[_next]
	_next = (_next + 1) % _players.size()
	p.stream = _streams[name]
	p.pitch_scale = pitch
	p.play()
	return p


## 點家具：用現成音色敲一聲（只合成這一段，第一次點才做）
func tone(style: String, pitch: float = 1.0) -> void:
	var k := "tone_" + style
	if not _streams.has(k):
		_streams[k] = _make(float(_LEN[style]), func(t: float) -> float: return _voice(style, t, 523.25))
	play(k, pitch)


func play(name: String, pitch: float = 1.0) -> void:
	if _bg_muted or not _streams.has(name) or not bool(SaveData.store.data["settings"].get("sound", true)):
		return
	var p := _players[_next]
	_next = (_next + 1) % _players.size()
	p.stream = _streams[name]
	p.pitch_scale = pitch
	p.play()


## 播放背景音樂：name = "menu" / "game" / "daily" / "boss" / "rec_*"，檔案 res://audio/music/<name>.ogg.bin
## 同一首正在播就不重來；切歌時做平滑淡入淡出。
func play_music(name: String) -> void:
	_music_path = name
	_waiting_for = ""
	if not bool(SaveData.store.data["settings"].get("music", true)):
		_stop_music_all()
		return
	var rec := ""
	if name == "menu" or record_in_game():
		rec = Records.current(SaveData.store)
	if rec != "":
		if Records.music_file(rec) == "":
			_waiting_for = Records.download_path(rec)
			_want_download(_waiting_for, true)
		if Records.music_file(rec) != "":
			name = rec
		elif OS.has_feature("web"):
			# 網頁版下載中先照播原本的主畫面或關卡音樂，下載好再淡入換唱片
			rec = ""
		else:
			name = Records.tune_of(rec)
	_preview_id += 1
	_set_preview("")
	if _music.playing and _music.get_meta("track", "") == name:
		return
	if rec != "" and name == rec:
		_crossfade_to(_file_stream(Records.music_file(rec)), name)
		return
	if name in TUNES:
		_music.set_meta("track", name)
		_with_tune(name, func(s: AudioStreamWAV) -> void:
			if _music.get_meta("track", "") == name:  # 合成好的時候還是要播這首（沒有被換掉）
				_crossfade_to(s, name))
		return
	var path := _resolve_music("res://audio/music/%s.ogg.bin" % name)
	if path == "":
		path = _resolve_music("res://audio/music/%s.mp3.bin" % name)
	if path == "":
		_waiting_for = "res://audio/music/%s.ogg.bin" % name  # 網頁版：下載好就自動淡入切換
		_want_download(_waiting_for, true)
		if _music is WebMusic and _music.playing and _music.get_meta("track", "") != "":
			return  # 下載好之前，原本那首繼續播
		var fallback := _resolve_music("res://audio/music/game.ogg.bin")
		if fallback != "":
			if not (_music.playing and _music.get_meta("track", "") == "game"):
				_crossfade_to(_file_stream(fallback), "game")
		else:
			_stop_music_all()
			_music.set_meta("track", "")
		return
	_crossfade_to(_file_stream(path), name)


func _stop_music_all() -> void:
	if _music_tween and _music_tween.is_valid():
		_music_tween.kill()
	if _music:
		_music.stop()
	if _music_alt:
		_music_alt.stop()


func _crossfade_to(stream: AudioStream, track_key: String, dur: float = 0.8) -> void:
	var target_db := _target_music_db()
	if _music_tween and _music_tween.is_valid():
		_music_tween.kill()
	if not is_inside_tree():
		_music.stream = stream
		_music.set_meta("track", track_key)
		_music.volume_db = target_db
		_music.play()
		return
	var had_prev: bool = _music.playing and _music.stream != null
	if had_prev and _music_alt:
		if not (_music is WebMusic) or _music.sounding:  # 還在解、沒出聲的那個直接換歌，不要動到正在響的
			var old_p := _music
			_music = _music_alt
			_music_alt = old_p
		_music.stream = stream
		_music.set_meta("track", track_key)
		_music.volume_db = -40.0
		_music.stream_paused = _bg_muted
		_music.play()
		if _music is WebMusic and not _music.sounding:  # 新的那首解好才開始淡，中間不會安靜
			for p: Node in [_music, _music_alt]:
				if p.heard.is_connected(_fade_over):
					p.heard.disconnect(_fade_over)
			_music.heard.connect(_fade_over.bind(dur), CONNECT_ONE_SHOT)
		else:
			_fade_over(dur)
	else:
		_music.stream = stream
		_music.set_meta("track", track_key)
		_music.volume_db = -40.0
		_music.stream_paused = _bg_muted
		_music.play()
		_music_tween = create_tween()
		_music_tween.tween_property(_music, "volume_db", target_db, 0.35)


func _fade_over(dur: float) -> void:
	if _music_tween and _music_tween.is_valid():
		_music_tween.kill()
	_music_tween = create_tween().set_parallel(true)
	_music_tween.tween_property(_music, "volume_db", _target_music_db(), dur)
	_music_tween.tween_property(_music_alt, "volume_db", -45.0, dur)
	_music_tween.chain().tween_callback(func():
		if is_instance_valid(_music_alt):
			_music_alt.stop())


func record_in_game() -> bool:
	return bool(SaveData.store.data["settings"].get("record_in_game", false))


func set_record_in_game(v: bool) -> void:
	SaveData.store.data["settings"]["record_in_game"] = v
	SaveData.save_data()
	restart_music()


## 音樂檔在哪：遊戲裡有就用遊戲裡的，網頁版下載過的用瀏覽器裡的，都沒有回傳 ""
func _resolve_music(path: String) -> String:
	if FileAccess.file_exists(path):
		return path
	var c := Records.cached_path(path)
	return c if FileAccess.file_exists(c) else ""


## 網頁版：把音樂檔排進下載清單（一次下載一首；front = 現在就要用，排到正在下載的那首後面第一個）
func _want_download(path: String, front: bool = false) -> void:
	if not OS.has_feature("web") or _resolve_music(path) != "":
		return
	var i := _fetch_queue.find(path)
	var first := 1 if _fetch_busy else 0
	if i >= 0 and (not front or i <= first):
		return
	if i >= 0:
		_fetch_queue.remove_at(i)
	if front:
		_fetch_queue.insert(mini(first, _fetch_queue.size()), path)
	else:
		_fetch_queue.append(path)
	_next_fetch()


func _next_fetch() -> void:
	while not _fetch_busy and not _fetch_queue.is_empty():
		var path: String = _fetch_queue[0]
		if _resolve_music(path) != "":
			_fetch_queue.pop_front()
			continue
		# 每首用一個新的 HTTPRequest（舊的丟掉），不讓上一首下載的狀態留到下一首（2026-12-01 試聽修正）
		if is_instance_valid(_http):
			_http.queue_free()
		_http = HTTPRequest.new()
		# GitHub Pages 會對 .bin 回 gzip，瀏覽器已經解壓過，Godot 網頁版再解一次就失敗 → 試聽顯示「下載失敗」（2026-12-07）
		_http.accept_gzip = false
		add_child(_http)
		_http.request_completed.connect(_on_music_fetched)
		var base = JavaScriptBridge.eval("new URL('music/', document.baseURI).href", true)
		if _http.request(String(base) + path.get_file()) == OK:
			_fetch_busy = true
		else:
			_fetch_queue.pop_front()
			_preview_fail(path)


func _on_music_fetched(result: int, code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	_fetch_busy = false
	if _fetch_queue.is_empty():
		return
	var path: String = _fetch_queue.pop_front()
	if result == HTTPRequest.RESULT_SUCCESS and code == 200 and body.size() > 1000:
		DirAccess.make_dir_recursive_absolute(Records.CACHE_DIR)
		var f := FileAccess.open(Records.cached_path(path), FileAccess.WRITE)
		if f:
			f.store_buffer(body)
			f.close()
			if path == _waiting_for:
				_waiting_for = ""
				restart_music()
			if String(_preview_wait.get("path", "")) == path:
				var pw := _preview_wait
				_preview_wait = {}
				if int(pw["my"]) == _preview_id:  # 等的期間沒有又按別的
					preview_record(String(pw["id"]), float(pw["secs"]))
		else:
			_preview_fail(path)
	else:
		print("[Music] 下載失敗：", path, " ", result, " ", code)
		_preview_fail(path)
	_next_fetch()


## 等著試聽的唱片下載失敗：停掉試聽、按鈕顯示「下載失敗」（再按一次會重新下載）
func _preview_fail(path: String) -> void:
	if String(_preview_wait.get("path", "")) != path:
		return
	var failed := String(_preview_wait["id"])
	stop_preview()
	preview_failed = failed
	preview_changed.emit()


## 讀原始音樂檔（.mp3.bin / .ogg.bin），設成循環播放
func _file_stream(path: String) -> AudioStream:
	var bytes := FileAccess.get_file_as_bytes(path)
	if path.ends_with(".ogg.bin"):
		var o := AudioStreamOggVorbis.load_from_buffer(bytes)
		if o:
			o.loop = true
			o.set_meta("path", path)
		return o
	var s := AudioStreamMP3.new()
	s.data = bytes
	s.loop = true
	s.set_meta("path", path)
	return s


## 設定變更後重新套用（關掉音樂就停、打開就接著播）
func refresh_music() -> void:
	if _music_path != "":
		play_music(_music_path)


# ---------- 音樂盒小曲（程式合成，原創旋律） ----------

## 每首：bpm、音色、旋律（音階級數：0 = Do，負數往下，-99 = 休止），每個音一拍
## roots（可省略）：每四拍一個低音的級數；沒寫就是 Do／Fa 每兩小節交替
const TUNES := {
	"lullaby": {"bpm": 84, "voice": "musicbox", "notes": [4, 2, 0, 2, 4, 4, 4, -99, 3, 1, -1, 1, 3, 3, 3, -99, 4, 5, 7, 5, 4, 2, 0, 2, 1, -1, 0, -99, 0, -99, -99, -99]},
	"campfire": {"bpm": 104, "voice": "kalimba", "notes": [0, 2, 4, 2, 5, 4, 2, -99, 0, 2, 4, 7, 5, -99, 4, -99, 3, 2, 1, 2, 3, 4, 2, 0, -1, 0, 2, 1, 0, -99, -99, -99]},
	"raindrop": {"bpm": 72, "voice": "bell", "notes": [7, -99, 4, 5, 7, -99, 9, 7, 5, -99, 4, 2, 4, -99, -99, -99, 7, -99, 4, 5, 7, -99, 11, 9, 7, -99, 5, 4, 2, -99, -99, -99]},
	# 2026-11-24 新增兩首（唱片「山頂的風」「祭典之夜」）
	"summit": {"bpm": 96, "voice": "marimba", "roots": [-7, -9, -10, -3, -7, -9, -10, -3],
		"notes": [0, 4, 7, 9, 7, -99, 4, 5, 4, 2, 0, -99, 2, 4, 5, -99, 4, 7, 9, 11, 12, -99, 11, 9, 7, 5, 4, 2, 4, -99, -99, -99]},
	"festival": {"bpm": 132, "voice": "kalimba", "roots": [-7, -7, -10, -3, -7, -7, -10, -3],
		"notes": [0, 0, 4, -99, 5, 4, 2, -99, 0, 2, 4, 7, 4, -99, 2, -99, 5, 5, 7, -99, 9, 7, 5, -99, 4, 2, 1, 2, 0, -99, -99, -99]},
	# 2026-11-25 再加十首（十張新唱片；有 Flow Music 檔案時播檔案）
	"dawn": {"bpm": 92, "voice": "marimba", "notes": [0, 2, 4, 7, 4, 2, 4, -99, 5, 4, 2, 4, 2, 0, 2, -99, 0, 2, 4, 7, 9, 7, 4, -99, 5, 4, 2, 1, 0, -99, -99, -99]},
	"brook": {"bpm": 110, "voice": "kalimba", "notes": [4, 5, 4, 2, 4, 5, 7, -99, 7, 5, 4, 5, 4, 2, 0, -99, 2, 4, 2, 0, 2, 4, 5, 4, 2, 1, 2, 4, 0, -99, -99, -99]},
	"picnic": {"bpm": 120, "voice": "marimba", "roots": [-7, -10, -7, -10, -9, -3, -7, -7],
		"notes": [0, 2, 4, 0, 5, 4, 2, 0, 4, 5, 7, 5, 4, -99, 2, -99, 0, 2, 4, 0, 5, 7, 9, 7, 5, 4, 2, 1, 0, -99, 0, -99]},
	"snow": {"bpm": 80, "voice": "musicbox", "notes": [7, -99, 7, 9, 7, 4, 2, -99, 4, -99, 4, 5, 4, 2, 0, -99, 2, 4, 5, 7, 9, 7, 5, 4, 2, 4, 1, 2, 0, -99, -99, -99]},
	"teatime": {"bpm": 96, "voice": "kalimba", "notes": [0, 4, 2, 5, 4, 7, 5, -99, 4, 2, 0, 2, 4, -99, -99, -99, 5, 9, 7, 5, 4, 7, 5, 4, 2, 4, 2, 1, 0, -99, -99, -99]},
	"firefly": {"bpm": 76, "voice": "bell", "notes": [9, -99, 7, -99, 4, 7, 9, -99, 11, 9, 7, -99, 5, -99, -99, -99, 7, -99, 5, -99, 2, 5, 7, -99, 9, 7, 4, -99, 2, -99, -99, -99]},
	"starry": {"bpm": 66, "voice": "bell", "roots": [-7, -9, -10, -11, -7, -9, -10, -3],
		"notes": [0, -99, 4, -99, 7, -99, 11, -99, 9, -99, 7, -99, 4, -99, -99, -99, 5, -99, 9, -99, 12, -99, 11, 9, 7, -99, 4, -99, 2, -99, -99, -99]},
	"harvest": {"bpm": 128, "voice": "marimba", "roots": [-7, -10, -9, -3, -7, -10, -3, -7],
		"notes": [0, 0, 2, 4, 4, 2, 4, 5, 7, 7, 5, 4, 2, -99, 2, -99, 4, 4, 5, 7, 9, 7, 5, 4, 2, 4, 2, 1, 0, -99, 0, -99]},
	"peak": {"bpm": 100, "voice": "marimba", "roots": [-7, -9, -10, -3, -7, -9, -10, -7],
		"notes": [4, 7, 11, 12, 11, 9, 7, -99, 9, 7, 5, 4, 5, -99, -99, -99, 4, 5, 7, 9, 11, 12, 14, -99, 12, 11, 9, 11, 12, -99, -99, -99]},
	"aurora": {"bpm": 70, "voice": "musicbox", "roots": [-7, -9, -10, -3, -7, -9, -10, -7],
		"notes": [12, -99, 11, 9, 7, -99, 9, 11, 12, -99, 14, 12, 11, -99, -99, -99, 9, -99, 7, 5, 4, -99, 5, 7, 9, 7, 5, 4, 7, -99, -99, -99]},
}
const _MAJOR := [0, 2, 4, 5, 7, 9, 11]
var _tune_cache := {}


static func degree_hz(d: int) -> float:
	var o := floori(d / 7.0)
	var k := d - o * 7
	return 261.63 * pow(2.0, o + _MAJOR[k] / 12.0)


var _tune_jobs := {}  # 正在背景合成的小曲 → 合成好之後要呼叫的 Callable 清單


## 2026-11-25：合成一首要 0.5 秒，放到背景執行緒算（原本在主執行緒算，換唱片、試聽時畫面會卡住）。
## 已經有就馬上 cb.call(stream)，沒有就合成好之後在主執行緒呼叫
func _with_tune(name: String, cb: Callable) -> void:
	if _tune_cache.has(name):
		cb.call(_tune_cache[name])
		return
	if _tune_jobs.has(name):
		_tune_jobs[name].append(cb)
		return
	_tune_jobs[name] = [cb]
	WorkerThreadPool.add_task(func() -> void:
		var s := _synth(name)
		_tune_done.call_deferred(name, s))


func _tune_done(name: String, s: AudioStreamWAV) -> void:
	_tune_cache[name] = s
	var cbs: Array = _tune_jobs.get(name, [])
	_tune_jobs.erase(name)
	for cb: Callable in cbs:
		cb.call(s)


## 真正的合成（不碰快取，可以在背景執行緒跑）
func _synth(name: String) -> AudioStreamWAV:
	var t: Dictionary = TUNES[name]
	var beat := 60.0 / float(t["bpm"])
	var notes: Array = t["notes"]
	var rate := 16000
	var n := int(beat * notes.size() * rate)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var cache := {}
	var voice := String(t["voice"])
	for i in notes.size():
		var d := int(notes[i])
		var parts := []
		if d > -50:
			parts.append(d)
		if i % 4 == 0:  # 低音：每四拍一個根音
			var roots: Array = t.get("roots", [])
			parts.append(int(roots[floori(i / 4.0) % roots.size()]) if not roots.is_empty() else -7 + (0 if (i / 8) % 2 == 0 else 3))
		for dd in parts:
			if not cache.has(dd):
				var f := degree_hz(dd)
				var ln := int(minf(beat * 2.0, 1.2) * rate)
				var wav := PackedFloat32Array()
				wav.resize(ln)
				for j in ln:
					wav[j] = _voice(voice, float(j) / rate, f) * (0.6 if dd < -3 else 1.0)
				cache[dd] = wav
			var w: PackedFloat32Array = cache[dd]
			var start := int(i * beat * rate)
			for j in w.size():
				var at := (start + j) % n  # 尾音繞回開頭，循環時不會斷
				buf[at] += w[j]
	var data := PackedByteArray()
	data.resize(n * 2)
	for i in n:
		data.encode_s16(i * 2, int(clampf(buf[i] * 0.8, -1.0, 1.0) * 30000.0))
	var s := AudioStreamWAV.new()
	s.format = AudioStreamWAV.FORMAT_16_BITS
	s.mix_rate = rate
	s.stereo = false
	s.data = data
	s.loop_mode = AudioStreamWAV.LOOP_FORWARD
	s.loop_begin = 0
	s.loop_end = n
	return s


## 音樂盒換唱片（"" = 原本的音樂）：存檔並馬上換掉正在播的背景音樂。沒擁有的唱片回傳 false
func set_record(id: String) -> bool:
	if not Records.select(SaveData.store, id):
		return false
	SaveData.save_data()
	restart_music()
	return true


## 重新開始播目前畫面該播的音樂（商店換上唱片後用）
func restart_music() -> void:
	_music.set_meta("track", "")
	refresh_music()


var _preview_id := 0
var _preview_wait := {}  # 網頁版：等下載好再試聽的唱片 {path, id, secs, my}
## 正在試聽的唱片 id（"" = 沒有）；變了就發 preview_changed，音樂盒、商店的「試聽／停止」按鈕跟著換字
var preview_rec := ""
## 網頁版：試聽的唱片還在下載（按鈕顯示「下載中…」）；下載失敗的唱片 id（按鈕顯示「下載失敗」，再按一次重試）
## 2026-12-01 開發者：「試聽完全沒有用」— 原本下載時舊音樂照播、失敗也沒提示，按了像沒反應
var preview_loading := false
var preview_failed := ""
signal preview_changed


func _set_preview(id: String, loading: bool = false) -> void:
	if preview_rec != id or preview_loading != loading:
		preview_rec = id
		preview_loading = loading
		if id != "":
			preview_failed = ""
		preview_changed.emit()


## 試聽唱片（商店、音樂盒還沒拿到的唱片）：有音樂檔播檔案；網頁版還沒下載就先下載、好了再播；手機版沒檔案才播合成小曲。
## 2026-12-01 開發者：「目前不能完全試聽」→ secs <= 0（預設）＝整首播完，播完或按「停止」就換回原本該播的音樂
func preview_record(id: String, secs: float = 0.0) -> void:
	var file := Records.music_file(id)
	var tune := Records.tune_of(id)
	if file == "" and not TUNES.has(tune):
		return
	_preview_id += 1
	var my := _preview_id
	_set_preview(id)
	var start := func(s: AudioStream) -> void:
		if my != _preview_id:
			return  # 合成好之前又按了別的
		var dur := secs
		if dur <= 0.0:
			if "loop" in s:
				s.set("loop", false)
			dur = s.get_length() if s.get_length() > 1.0 else 30.0
		_music.stream = s
		_music.set_meta("track", "preview")
		_music.play()
		get_tree().create_timer(dur + 0.2).timeout.connect(func():
			if my == _preview_id:
				stop_preview())
	if file != "":
		var fs := _file_stream(file)
		if fs == null and file.begins_with("user://"):  # 下載快取的檔案壞了：刪掉重新下載
			DirAccess.remove_absolute(file)
			preview_record(id, secs)
			return
		if fs == null:
			stop_preview()
			return
		start.call(fs)
	elif OS.has_feature("web"):
		# 網頁版：先下載，下載好才開始試聽（原本會先播合成小曲，聽起來像電子樂）
		# 下載中先把原本的音樂停掉，按鈕顯示「下載中…」，一按就知道有反應
		_set_preview(id, true)
		_music.stop()
		_music.set_meta("track", "")
		_preview_wait = {"path": Records.download_path(id), "id": id, "secs": secs, "my": my}
		_want_download(Records.download_path(id), true)
	else:
		_with_tune(tune, start)


## 停止試聽，換回原本該播的音樂
func stop_preview() -> void:
	if preview_rec == "":
		return
	_preview_id += 1
	_preview_wait = {}
	_set_preview("")
	restart_music()


# ---------- 音量（設定頁的滑桿，0～100） ----------

const MUSIC_BASE_DB := -8.0


static func vol_db(v: int) -> float:
	return -80.0 if v <= 0 else linear_to_db(v / 100.0)


func _target_music_db() -> float:
	var st: Dictionary = SaveData.store.data["settings"]
	return MUSIC_BASE_DB + vol_db(int(st.get("music_vol", 55)))


func apply_volume() -> void:
	var st: Dictionary = SaveData.store.data["settings"]
	for p in _players:
		p.volume_db = vol_db(int(st.get("sfx_vol", 75)))
	_music.volume_db = _target_music_db()


func set_volume(key: String, v: int) -> void:
	SaveData.store.data["settings"][key] = clampi(v, 0, 100)
	apply_volume()
