extends Node
## 網頁版的背景音樂：交給瀏覽器在背景解開、播放。用法跟 AudioStreamPlayer 一樣（stream、volume_db、play…），給 Sfx 用。
## Godot 網頁版每次 play() 都在主畫面上把整首解完，一首約 0.3 秒，換歌就頓一下（2026-12-31）。
## 瀏覽器解不開（舊的 Safari 不認得 ogg）、或不是檔案的音樂（合成小曲），就用裡面的 AudioStreamPlayer 照舊播。

const JS := """
(function () {
	if (window.bfMusic) return true;
	var AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return false;
	var ctx = new AC(), songs = new Map(), voices = {};
	var wake = function () { if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(function () {}); };
	document.addEventListener('visibilitychange', function () { if (document.hidden) ctx.suspend(); else wake(); });  // 切到別的分頁就安靜
	['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (e) { window.addEventListener(e, wake, true); });
	var halt = function (v) { if (v.src) { v.src.onended = null; try { v.src.stop(); } catch (e) {} v.src.disconnect(); v.src = null; } };
	var begin = function (v) {
		if (v.src || v.paused || !v.buf) return;
		v.src = ctx.createBufferSource();
		v.src.buffer = v.buf;
		v.src.loop = v.loop;
		v.src.connect(v.gain);
		v.t0 = ctx.currentTime - v.at;
		v.src.start(0, v.at);
	};
	window.bfMusic = {
		voices: voices, ctx: ctx,
		has: function (key) { return songs.has(key); },
		put: function (key, b64) {
			while (songs.size > 1) songs.delete(songs.keys().next().value);  // 解開的一首約 40MB，只留最近兩首
			songs.set(key, fetch('data:application/octet-stream;base64,' + b64).then(function (r) { return r.arrayBuffer(); })
				.then(function (b) { return new Promise(function (ok, no) { ctx.decodeAudioData(b, ok, no); }); }));
		},
		play: function (id, key, loop, paused, ready, fail) {
			var v = voices[id];
			if (!v) { v = voices[id] = { gain: ctx.createGain(), turn: 0 }; v.gain.gain.value = 0; v.gain.connect(ctx.destination); }
			halt(v);
			var turn = ++v.turn, p = songs.get(key);
			v.buf = null; v.at = 0; v.loop = loop; v.paused = paused;
			songs.delete(key); songs.set(key, p);
			p.then(function (buf) { if (v.turn === turn) { v.buf = buf; begin(v); ready(turn); } },
				function () { songs.delete(key); if (v.turn === turn) fail(turn); });
			wake();
			return turn;
		},
		pause: function (id, on) {
			var v = voices[id];
			if (!v || v.paused === on) return;
			v.paused = on;
			if (on && v.src) { v.at = (ctx.currentTime - v.t0) % v.buf.duration; halt(v); }
			if (!on) begin(v);
		},
		stop: function (id) { var v = voices[id]; if (v) { v.turn++; halt(v); v.buf = null; } },
		gain: function (id, g) { var v = voices[id]; if (v) v.gain.gain.value = g; }
	};
	return true;
})()
"""

signal heard  # 解好、真的開始出聲

static var _broken := false  # 這個瀏覽器解不開：之後都照舊播

var stream: AudioStream
var volume_db := 0.0
var playing := false
var sounding := false  # 按了播放但還在解的時候是 false
var stream_paused := false:
	set(v):
		stream_paused = v
		_plain.stream_paused = v
		if _api and _turn > 0:
			_api.pause(_id(), v)
var _plain := AudioStreamPlayer.new()
var _api: JavaScriptObject
var _ok: JavaScriptObject
var _fail: JavaScriptObject
var _turn := 0  # 瀏覽器正在播第幾次（0 = 沒有在用瀏覽器播）
var _gain := -1.0


## 網頁版而且瀏覽器做得到就回傳這個，其他平台回傳原本的播放器
static func make() -> Node:
	if OS.has_feature("web") and bool(JavaScriptBridge.eval(JS, true)):
		return new()
	return AudioStreamPlayer.new()


func _ready() -> void:
	add_child(_plain)
	_plain.finished.connect(func() -> void: playing = false)
	_api = JavaScriptBridge.get_interface("bfMusic")
	_ok = JavaScriptBridge.create_callback(_on_ready_to_play)
	_fail = JavaScriptBridge.create_callback(_on_fail)


func play() -> void:
	stop()
	if stream == null:
		return
	playing = true
	var path := String(stream.get_meta("path", ""))
	if _broken or path == "":
		_play_plain()
		return
	if not bool(_api.has(path)):
		_api.put(path, Marshalls.raw_to_base64(FileAccess.get_file_as_bytes(path)))
	_turn = int(_api.play(_id(), path, bool(stream.get("loop")), stream_paused, _ok, _fail))
	_gain = -1.0
	_process(0.0)


func stop() -> void:
	playing = false
	sounding = false
	_plain.stop()
	if _turn > 0:
		_api.stop(_id())
	_turn = 0


func _play_plain() -> void:
	_plain.stream = stream
	_plain.volume_db = volume_db
	_plain.play()
	_plain.stream_paused = stream_paused
	sounding = true
	heard.emit()


func _on_ready_to_play(args: Array) -> void:
	if playing and int(args[0]) == _turn:
		sounding = true
		heard.emit()


func _on_fail(args: Array) -> void:
	_broken = true
	if playing and int(args[0]) == _turn:
		_turn = 0
		_play_plain()


func _id() -> String:
	return str(get_instance_id())


## 音量跟著淡入淡出走；廣告把主音軌靜音時也要安靜
func _process(_dt: float) -> void:
	_plain.volume_db = volume_db
	if _turn > 0:
		var g := 0.0 if AudioServer.is_bus_mute(0) else db_to_linear(volume_db + AudioServer.get_bus_volume_db(0))
		if absf(g - _gain) > 0.0005 or (g == 0.0 and _gain != 0.0):
			_gain = g
			_api.gain(_id(), g)
