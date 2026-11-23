extends RefCounted
## 相簿（2026-11-23）：在小木屋任何空間拍照，照片存在 user://photos/，最多留 60 張（最舊的先刪）。

const DIR := "user://photos"
const MAX_KEEP := 60


static func list() -> Array:
	var out := []
	if not DirAccess.dir_exists_absolute(DIR):
		return out
	for f in DirAccess.get_files_at(DIR):
		if f.ends_with(".png"):
			out.append(DIR + "/" + f)
	out.sort()
	out.reverse()  # 新的在前面
	return out


## 存一張照片，回傳檔案路徑
static func save(img: Image, stamp: String) -> String:
	DirAccess.make_dir_recursive_absolute(DIR)
	var path := "%s/%s.png" % [DIR, stamp]
	var k := 1
	while FileAccess.file_exists(path):
		path = "%s/%s_%d.png" % [DIR, stamp, k]
		k += 1
	img.save_png(path)
	var all := list()
	while all.size() > MAX_KEEP:
		DirAccess.remove_absolute(all.pop_back())
	return path


static func remove(path: String) -> void:
	if path.begins_with(DIR):
		DirAccess.remove_absolute(path)


## 存到裝置：電腦版複製到「圖片」資料夾；手機版之後接分享外掛（目前存在遊戲資料夾裡）
static func export(path: String) -> String:
	var pics := OS.get_system_dir(OS.SYSTEM_DIR_PICTURES)
	if pics == "" or OS.has_feature("mobile"):
		return ""
	var target := pics.path_join("BlockForest")
	DirAccess.make_dir_recursive_absolute(target)
	var dest := target.path_join(path.get_file())
	DirAccess.copy_absolute(ProjectSettings.globalize_path(path), dest)
	return dest
