extends RefCounted
## 像素風樣本（2026-11-24）：啟動參數加 --pixel 才開。在程式繪製的畫面上蓋一層，
## 把底下已畫好的圖每 BLOCK×BLOCK 取一個顏色，變成點陣；UI 文字不在這層底下，維持清晰。

const BLOCK := 4.0  # 一顆像素佔幾個設計單位（720 寬 → 180 顆）

static var enabled: bool = "--pixel" in OS.get_cmdline_user_args()
static var _shader: Shader


static func attach(view: Control, force: bool = false) -> void:
	if not enabled and not force:
		return
	# 每個覆蓋層前面先複製一次畫面，同一頁有好幾塊時才不會拿到舊的
	var bb := BackBufferCopy.new()
	bb.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
	view.add_child(bb)
	var cover := ColorRect.new()
	cover.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cover.set_anchors_preset(Control.PRESET_FULL_RECT)
	var mat := ShaderMaterial.new()
	mat.shader = _get_shader()
	cover.material = mat
	view.add_child(cover)
	view.draw.connect(func() -> void:
		var k := view.get_global_transform_with_canvas().get_scale().x * view.get_viewport().get_final_transform().get_scale().x
		mat.set_shader_parameter("block", maxf(1.0, roundf(BLOCK * k))))


static func _get_shader() -> Shader:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
uniform sampler2D screen_tex : hint_screen_texture, filter_nearest;
uniform float block = 4.0;
void fragment() {
	vec2 p = (floor(FRAGCOORD.xy / block) + 0.5) * block;
	COLOR = vec4(texture(screen_tex, p * SCREEN_PIXEL_SIZE).rgb, 1.0);
}
"""
	return _shader
