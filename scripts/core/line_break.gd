extends RefCounted
## 中文斷行（2026-12-17）：最後一行不要只剩一兩個字（「出／發！」「點區／域」）。
## 每一行結尾的 5 個字用「不可斷行」記號（U+2060）連在一起；「第 N 關…」整組也不拆開

static var _lv_re: RegEx


static func no_orphan(text: String) -> String:
	if _lv_re == null:
		_lv_re = RegEx.create_from_string("[（(]?過?第 ?[0-9]+(～[0-9]+)? ?[關层層章級](開放|解鎖)?[）)]?")
	const WJ := "\u2060"
	var out: PackedStringArray = []
	for line in text.split("\n"):
		var cjk := false
		for ch in line:
			if ch.unicode_at(0) >= 0x3040 and ch.unicode_at(0) < 0xAC00:
				cjk = true
				break
		if not cjk or line.length() < 7:
			out.append(line)
			continue
		var glue := {}
		for k in range(line.length() - 5, line.length() - 1):
			glue[k] = true
		for m in _lv_re.search_all(line):
			for k in range(m.get_start(), m.get_end() - 1):
				glue[k] = true
		var s := ""
		for k in line.length():
			var ch := line[k]
			if ch == " " and (glue.has(k) or glue.has(k - 1)):
				ch = "\u00a0"
			s += ch
			if glue.has(k):
				s += WJ
		out.append(s)
	return "\n".join(out)
