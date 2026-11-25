# 交接檔（2026-11-25）

> 給下一個 Claude Code 分頁：先讀這份，再讀 `docs/KICKOFF.md`（規格與進度紀錄）。回覆一律用繁體中文。

## 目前狀態

- 分支 master，工作區乾淨（最新 commit 看 `git log -1`）。`check_scripts` 錯誤 0，測試 1895 項全過。
- **2026-11-25 最後一批**（「別讓每個系統都是再拆一盤方塊」）：
  - **兌換碼 7 組**（ZanZan、ChenShan、Legend、Hana、Eren、Ohaiyo、4，原文見 KICKOFF）：
    - 時裝多一個「配件」欄（`Products.WEAR_SLOTS` 的 `hand`，外觀鍵 `look["hand"]`）：應援棒 `cos_lightstick`、紅色圍巾 `cos_redscarf`，都是兌換碼限定，拿到才出現「配件」分頁。
    - 兌換碼家具 `code = true`（`CabinItems.source` 回傳 "code"）：打檔機車 `code_motorbike`、石頭爺爺 `code_stone_grandpa`，兌換前家具清單不顯示、圖鑑顯示「？？？」；兌換碼獎勵新增 `furniture` 種類。金色傳說家具都要有解謎加成，所以兩件也有（暫存格、撞牆）。
  - **人物動作重做**（開發者：「人物走動、跳舞方式很奇怪」）：`PixelPerson` 格子左右各多 4 格（`PAD`、`GW`），`draw` 改吃 frame（0 站、1 抬左腳、2 抬右腳）／side（走路側臉）／arms（1 左手、2 右手、3 兩手舉高）／hand。走路一步四格、臉朝前進方向；跳舞左右手輪流往斜上方揮、第四拍兩手一起，腳跟著踏。
  - **第二輪調整**：Hana 改送長耳兔 `pet_lop`（焦糖色、長耳朵，像素 `LOP`）；打檔機車重畫成黑紅咖啡騎士（31×17）、停在小屋前路邊；
    兌換碼輸入框點到時變淡黃底＋橘框、橘色游標，下面一行寫「輸入中／已輸入幾個字」（`Ui.theme` 的 LineEdit focus 樣式，所有輸入框共用），空白送出會提醒；
    像素人物走路步伐快 5 倍（原本約 0.7 秒才換腳，像定格滑行），抬腳那格身體彈一格。
  - **App 圖示**（開發者選第 4 版「小狐狸坐在大方塊上」）：`assets/icon/`：`icon_512.png`（商店、`config/icon`）、`icon_192.png`、Android 自適應 `adaptive_fg_432.png`／`adaptive_bg_432.png`／`adaptive_mono_432.png`（主題圖示），兩個 Android 匯出設定的 `launcher_icons/*` 都指過去；`icon.svg` 刪掉。前景只畫在中間 264px 的安全圓裡。
  - **拜訪朋友先拿掉**（開發者：「等有確定要伺服器再拜訪吧 先幫我移除 保留NPC市集」）：小木屋動作列的「好友」、好友頁（小屋代碼分享／拜訪）、信箱的留言板、主頁門口走動的朋友、人物頁的朋友列都移除；`Session.visit` 拿掉。`core/cabin_code.gd`、`core/guestbook.gd` 和它們的測試保留給之後的伺服器版（沒有畫面）；存檔裡的 `friends`、`guestbook`、`SaveStore.add_friend`／`FRIENDS_MAX`（60）也還在但沒用到。成就「交朋友」`friend_1` 換成「熱心鄰居」`letters_10`（完成 10 次訪客委託）。NPC 模擬市集不動。
  - **訪客委託改成要東西**（`core/visitors.gd`）：指定的魚／幾條魚／探險素材／營火料理，只會要拿得到的（看有沒有小池塘、營火、探險走到第幾層）；當天第一次算出就記在 `visitors.t`。`deliver()` 交出東西＋通行證經驗，再 `claim()`。過關不再影響委託（`SaveData.report_clear` 只算經驗）。
  - **營火料理**（`core/cooking.gd`）：釣到的食材魚放進背包（金幣照拿），背包「食材・料理」區煮，有營火才能煮；8 道菜，魚和料理不能交易。
  - **各玩法的過關目標**（`core/goals.gd`＋`a_board.gd` 的 `goal`）：營火之夜「點亮燈籠」（燈籠方塊都滑出去）、森林探險「開山路」（標記那一行清空，頭目關除外）、季節祭典「收集顏色」（消除 n 組某色）。盤面清空一定也算過關。右上角目標小卡、說明卡 `goal_*`。
  - 探險每層 60% 多撿到一樣東西（`Expedition.FINDS`：松果、野莓、森林蘑菇 `wild_mushroom`、藍色羽毛、野蜂蜜、琥珀；id `mushroom` 已被小屋主題用掉）。物品圖鑑多「營火料理」，共 196 件；圖鑑每組格子置中、預覽不再撐寬格子。
  - **家具自由擺放**（只有像素模式）：小木屋頁「擺放」→ 選家具、在畫面上拖動；存 `data["layout"][空間][id] = [x, y]`（畫面比例）。`CabinView` 把移動過的家具從背景拿掉，改用「只有這件的房間 − 空房間」的圖層疊上去（`_layer`、`_draw_floating`），會動的部分錨點跟著位移。
- 沒有寫到一半的程式。**目前的主線是「像素風格」**：試玩一律用 `-- --pixel` 開（像素模式），使用者一區一區要求像素化。
- 2026-11-25 這個分頁做完的事（依序）：
  - 每日挑戰今日規則＋月曆集章、無限模式狂熱波次、通行證／商店／探險／釣魚／綿羊（淺藍色羊）等一批；10 張新唱片的 Flow Music。
  - 字型「B 混合」：像素模式下字級 ≥ 24 用像素字「俐方體11號」，< 24 用 Noto Sans（`Ui.PIXEL_MIN`、`Ui.install_text_fonts`、`Ui.font_at`）。
  - 家具清單卡片、物品圖鑑改成單件家具的像素圖示（`cabin_view.gd` 的 `solo_icon`）；道具、貼紙、通行證圖示像素化（`PixelUi.GRID_ICONS`）。
  - 音樂盒唱片清單可捲動（關閉鈕原本被擠出畫面）、點外面也能關。
  - 全盤檢查：刪掉沒用到的 `_logo`、`PixelUi.logo`、`Sfx._tune`；修英日文縮字被切、換語言小字字型沒換、換語言 "fd is null"、跨 UTC 午夜開始每日挑戰卡住。
  - **棋盤像素化**（`scripts/ui/pixel_board.gd`）：16×16 方塊貼圖、像素箭頭、鎖／鑰匙／問號／轉向／彩虹／炸彈／變色龍標記、工具盤與暫存區、關卡畫面按鈕與像素愛心。
  - **通用按鈕與卡片像素化**：`Ui._pixel_styles` 在元件加進畫面樹或換樣式時，把圓角 `StyleBoxFlat` 自動換成 `PixelUi.box`（太小、透明、半徑 ≥ 40 的不換）。讀回樣式時不要再假設是 `StyleBoxFlat`（編輯器色票就踩過）。
  - **選關頁像素化**：關卡圓牌（`PixelUi.disc_box`，原尺寸貼圖不拉伸）、像素星星（`star_row.gd`，空星用 `PixelUi.icon_tinted`）、章節背景小圖（`map_backdrop.gd` 的 `SPR`／`_draw_pixel`）。
- **方塊造型像素化**（2026-11-25 下午）：糖果、毛線、糖霜餅乾、果凍、冰塊、寶石都在 `pixel_board.gd` 的 `block_tex(col, d, style)` 畫成 16×16 貼圖（`_candy`／`_yarn`／`_cookie`／`_jelly`／`_ice`／`_gem`，四角切階數 `_cut`）；造型方塊的陰影用貼圖剪影；寶石右上閃光每隔一段時間亮一下。「像素」造型在像素模式下等於木頭。
- **採蘑菇小遊戲像素化**（`memory_game.gd` 的 `_draw_field_px`）：像素草地、`PixelUi.GRID_ICONS` 新增 `mushroom`、`bush`，沒採到的用白色方框圈、點錯畫像素叉叉。
- 相框（`frame_skin.gd` 的 `paint_*_px`，過關展示、圖鑑、商店、小屋牆上）和 `icon_view.gd` 在像素模式下其實都已是像素版；只剩非像素模式的舊畫法。
- 英文月曆改成月份縮寫（i18n 鍵 `"1 月"`～`"12 月"`：Jan～Dec、ene～dic）。
- **剩下的平滑元件像素化**（2026-11-25 晚）：
  - 標籤小圓角（「最划算」等）：`Ui._pixel_styles` 也處理 `Label` 的 normal 樣式，換成 `PixelUi.box(...,"plain")`。
  - 設定頁音量滑桿：`PixelUi.bar_box`、`PixelUi.slider_knob`。
  - 主選單進度條（`_progress_row`）。
  - 每日月曆集章：像素格子，蓋章用 `GRID_ICONS["stamp"]`。
  - 釣魚場景：`fishing_game.gd` 的 `_draw_scene_px` 與 `_bg_img`，像素天空、水面、樹林、河岸、釣線、浮標、漣漪、收線條。
  - 刻意沒動的：剩餘次數的「●●●」字元、夜晚關卡的光暈。
- **小字放大**（2026-11-25 晚，開發者：「整體遊戲文字不夠易讀」）：
  - 像素模式下，頁面寫的字級小於 `Ui.PIXEL_MIN`（24）的文字，會自動加 `Ui.TEXT_BUMP`（目前 3），在 `Ui._bump_text` 裡處理。
  - 是否改用內文字型，仍依原本字級（meta `_fs_base`）決定。
  - 自動縮字要用 `Ui.set_fit_fs`，不然會被再加一次；單行資訊列用 `Ui.fit_label`。自己用 `draw_string` 畫字時，字級要包一層 `Ui.body_fs()`。
  - 想再大一點或小一點，改 `TEXT_BUMP` 一個數字就好。
- **外語跑版修正**（2026-11-25 晚）：英文、西班牙文的小木屋、通行證、市集、商店、森林探險被長字撐出畫面。
  - 共用 `Ui.fit_button`：按鈕文字先縮小字級，還放不下就加「…」。小屋分頁、動作列、通行證購買鈕、商店分類都改用它。
  - 小屋動作列超過 4 個按鈕時排成兩排。
  - 長說明文字改成可換行；市集品名過長時截斷。
  - 檢查工具：`-- --screenshots --lang=en --pixel` 會把主要頁面截成 `L_en_*`，並列出 `[太寬]`、`[整排太寬]` 的元件。這些截圖用完要刪掉，不要提交。
  - 補上缺少的翻譯：商店分類「推薦」「小屋」「造型」；「賣出 %d」改譯為 Sell；「開通付費線才能領」改譯為 Premium only。
- **玩法調整**（2026-11-25 晚，開發者選的五項）：
  - **邊拆邊亮**：關卡左上角縮圖一開始是剪影，每拆掉一塊就亮起對應那格（閃白＋放大）。實作在 `picture_view.gd` 的 `progressive`／`set_lit` 和 `game_a.gd` 的 `_light_thumb`；方塊的 `home` 就是圖上的格子。
  - **章末頭目**（`core/chapter_boss.gd`）：
    - 主線簡單難度每章第 10 關。關卡內容不變（原本就是「困難」節奏，而且都驗證過有解）。
    - 開局頭目登場台詞；棋盤上方一整列（`BOSS_ROW_H`）放大頭目頭像（150px）和血條（剩餘方塊），被打到會晃。
    - 過關標題是「打倒了 XX！」，第一次打倒 +200 金幣。
    - 選關地圖的頭目關有紫色「頭目」牌和頭目小圖。
  - **家具加成**（`core/cabin_perks.gd`）：
    - 只限傳說家具＝**稀有度金色**（開發者定義）：`Collection.rarity("furniture", id) == 3` 和 `CabinItems.is_legend()`（釣到的、祭典限定、森林探險登頂，`source()` 回傳 fish／fest／exp）是同一批。**每件金色家具都有加成**，測試雙向檢查。
      - 提示免費：瓶中信、雪花水晶球、貓頭鷹圖騰、櫻花盆景。
      - 撤銷免費：金魚擺飾、豐收籃、星砂沙漏、夏日團扇。
      - 加暫存格免費（`_do_slot` 改用 `_spend`）：螢光蘑菇燈、金魚燈籠、雪燈籠。
      - 撞牆不扣愛心：古董船錨、稻草人、櫻花燈籠。
    - 同效果不疊加（每種最多一次）。
    - 森林探險登頂（`Exp._finish` won）依 `CabinItems.EXP_REWARDS` 給下一件還沒有的探險家具，記在 `run["furniture"]`；三件都有了就不給。不能交易。
    - 家具卡片：傳說家具的按鈕寫「釣魚才拿得到／祭典限定／森林探險登頂獎勵」（以前祭典家具顯示「0 金幣」按了沒反應）。
    - 每日挑戰、無限模式、森林探險、自訂關卡都不套用。
    - 道具鈕會顯示「免費」；家具卡片寫出加成效果。
  - **詛咒遺物**（`expedition.gd` 的 RELICS 裡標 `curse`）：
    - 鬼火燈籠：暫存區 +2、愛心 -1。
    - 狐狸面具：果子 ×2、素材 +1、暫存區 -1。
    - 碎鏡子：每關 2 次免費提示、失敗扣 2 條生命。
    - 只在寶箱的第三個選項出現（紫色按鈕）；小販、事件、頭目掉落都不會給。
  - **通關／完美過關**（2026-11-25 開發者改規則）：
    - 棋盤上的方塊全部拆光就算通關，暫存區還剩方塊也算（`ABoard` 在 `alive == 0` 時直接 WON）。
    - 暫存區也清空才是完美過關（`ABoard.perfect()`），分數 +`Scoring.PERFECT_BONUS`（100）。撞牆、用道具不影響；星星仍看剩幾顆愛心。
    - 沒完美時過關畫面提示「暫存區還剩 N 塊」。提示解法（`a_solver`）仍以清空暫存區為目標。
    - 無限模式：剩方塊時補新一批但不給清盤獎勵。
    - 存檔 `data["perfect"]`，格式為 `"a:12"`；過關畫面顯示「★ 完美過關 ★」，選關地圖該關變金色圓牌。
- **每日挑戰卡片**：第一行是標題加剩餘次數的像素圓點（`PixelUi.pips`），下面兩行同字級、左邊對齊。
- **釣魚魚種擴充**（2026-11-25 晚）：
  - 新增鯽魚、溪蝦、空罐子（垃圾）、毛蟹、鯰魚、錦鯉（稀有）。
  - 季節限定魚：春櫻鱒、夏香魚、秋鱸魚、冬公魚，定義在 `Fishing.SEASONAL`，由 `seasonal_for(date)` 取得，`pick()` 會把當季的魚放進池子。
  - `Fishing.catalog()`（圖鑑全部魚）與 `Fishing.find(id)` 取代直接讀 `CATCH`。`collection.gd`、`market.gd` 已改用它們。
  - `CATCH` 的第一個必須是 minnow、最後一個必須是 rare，測試靠這個順序。
  - 每種魚都有 `PixelItems.SPRITES` 的 16×16 圖；非像素模式則由 `item_icon.gd` 補色。
- **方塊飛出動畫**（2026-11-25）：方塊照自己的方向飛出畫面再回到暫存區——往左的從左邊滑進、往右的從右邊、往上的從格子上方淡入落下，往下的直接落進去；飛行時有兩道殘影。只改畫面，暫存區仍是一排（給四個暫存區太簡單）。實作在 `game_a.gd` 的 `_anim_exit`、`_draw_fly`。
- **一批調整**（2026-11-25 深夜）：
  - 市集交易不限次數（拿掉 `TRADES_PER_DAY`／`trades_left`，`trades` 只計數），仍收手續費。
  - **通行證兩週一期**（開發者後來改的）：從 2026-01-05（週一）起每 14 天一期，期別 `SeasonPass.period_id`＝`"p<n>"`，`period_end`／`days_left` 給頁面倒數「兩週一期・還剩 N 天」。舊存檔的季別（如 `2026-autumn`）第一次讀到時進度和付費線沿用到當期。經驗需求調低成每級 60（`XP_PER_TIER`），共 10 級。
    - 付費線第 9 級：當季相框（同季幾期都同一個框，有了換 1500 金幣）。
    - 付費線第 10 級：**通行證限定傳說家具**，`SeasonPass.legend_of(date)` 依期別輪流 `CabinItems.PASS_REWARDS`（極光瓶：提示、許願井：暫存格、月亮風鈴：撤銷、狐狸石像：撞牆、小風車：撤銷）。`pass = true`、`source()` 回傳 "pass"，是金色傳說、有加成、不能交易；已經有就換 1500 金幣。11/23～12/6 這期是狐狸石像。
    - 位置：極光瓶在壁爐檯面、月亮風鈴掛在屋內右上角、許願井在營火右邊、狐狸石像在信箱和帳篷中間、小風車在籬笆最右邊（`pixel_indoor`／`pixel_outdoor`／`cabin_view` 三處同座標）。
  - 新手禮包的「50% OFF」是 NT$190 價格鈕右邊的紅色徽章（`store_page.gd` 的 `_deal_fx`）：半透明白框小標籤、不會動（動態特效開發者覺得太醒目、煩人，已拿掉）。內容：內容改成移除廣告＋2,000 金幣＋提示 10、撤銷 10、暫存 +1 ×5，`Products.separate_twd`（照商店單價分開買）＝ NT$380、賣 NT$190，`discount_pct`＝50。卡片上的內容直接讀 grant。
  - 拿掉「像素」方塊造型（和木頭一樣）。舊存檔買過的退 `PIXEL_SKIN_REFUND`（2300）金幣、套用中的改回木頭（`save_store.gd` 載入時處理）。
  - 相框套用處：過關畫面、推動模式關卡卡片、小屋牆上的「像素畫相框」家具，**現在也用在圖鑑**（`main_menu.gd` 的 `_gallery_cell`，已過關的畫出圖加框）。買相框後的提示會寫出這幾個地方。
  - 貼紙擴增到 30 張（`achievements.gd` 新增 18 張，`pixel_stickers.gd` 有 badge 數字或 16×16 圖）。
  - 時裝 39 件：新增服裝 5（睡衣、運動服、探險背心、冬季大衣、魔法師長袍）、頭飾 5（貝雷帽、大耳機、青蛙帽、聖誕帽、天使光環）、臉飾 3（腮紅、海盜眼罩、愛心眼鏡）。像素版在 `pixel_person.gd`，非像素版在 `critters.gd`。
  - **無限模式第二版**（開發者：「只是按掉能出去的箭頭再賭掉下來的顏色，體感不佳」）：
    - 盤面上方預告「下一排」（`EndlessBoard.next_row`，內容仍由週 id 決定，提早掉不會改變後面的排）。
    - 「下一排提早掉下來」按鈕：每少等一步 +`PULL_BONUS`（5）分；狂熱時間不能用。
  - **全盤檢查（2026-11-25）**：刪掉沒用到的 `ui/person_view.gd`、`ui/sticker_view.gd`（留言板／朋友畫面拿掉後的殘留）、4 個沒用到的常數或預載、`LevelLib.clear_cache`、39 條沒用到的翻譯；截圖工具拿掉留言板那張（以前會在這裡報錯）。
    - 排版：`Ui.font_at` 改用原本字級判斷字型（以前縮小後量錯寬度，主頁「營火之夜」被截成「營火之…」）；新增 `Ui.fit_clip`（窄格子名稱先縮字再加「…」），用在家具、時裝、寵物、貼紙、排行榜、背包名稱；英文森林探險頁登頂獎勵那行會換行（以前把整頁撐寬）；商店遮雨棚不再凸出右邊；寬螢幕主線地圖置中。
    - 刻意保留：`core/guestbook.gd`／`cabin_code.gd`／`add_friend`（等伺服器版）。
    - **原型 B 整個刪除**（開發者：確定不會回來）：畫面（`game_b.tscn`、`game_b.gd`、`b_board_view.gd`）、規則與機器人（`scripts/proto_b/`）、20 關（`levels/b/`）、8 組測試、`build_levels.gd` 的 B 產生器、`docs/reports/proto_b_levels.md`、`docs/screenshots/b*.png`、存檔預設的 `b` 欄位。舊存檔裡的 `cleared.b`／`best.b` 留著也不影響。要看當年的樣子：`git show ef4f366`。
  - **無限模式第三版**（開發者：「後面只要一直無腦按能出去的方塊就行」）：用模擬比較亂按／挑顏色／多看兩步三種玩法調參數。
    - 新方塊朝下 11% → 4%（`P_DOWN`），能選的方塊和顏色變多；炸彈一律朝上、引信 8～11（`BOMB_FUSE`）。
    - 結果：亂按約 11 排（和以前一樣），多看兩步約 24 排（以前 17），分數差 3.1 倍（以前 2.3 倍）。要再調可以照 `a_endless_board.gd` 開頭註解的方法重跑模擬。
  - **小木屋頁版面**：小屋畫面固定在上面，下面的動作列、主題、家具清單放進同一個捲動區（`show_cabin` 的 `page`／`body`），重畫同一個空間（買家具、換主題）時保留捲到的位置（`_cabin_scroll`）。
  - ~~好友頁~~（2026-11-25 已移除，見上面「拜訪朋友先拿掉」）（`forest_pages.gd` 的 `show_friends`，小木屋動作列「好友」進入）：我的小屋代碼＋複製、貼上朋友代碼拜訪、我的朋友（最多 6 位，點一下再去他的小木屋）。`add_friend` 多存 `code`；留言板來的人沒有代碼，列表上顯示不能點。原本的「分享小屋」「拜訪朋友」兩顆按鈕與對話框已移除；朋友小屋頁的返回回好友頁。
  - 沙漠金字塔沒有家具套組（`Products.NO_SET`、`has_set`）；舊存檔買過的退 `SET_PRICE`（1500）金幣。
  - 森林探險頁拿掉無限模式入口（只留主頁那張卡），主頁「森林探險」副標改成「爬塔」。
  - 小木屋家具卡片的按鈕用 `Ui.fit_button`（「通行證第 10 級獎勵」太長曾把三欄撐寬、整頁跑版，文字也改成「通行證獎勵」）。
  - 無限模式頁的「返回」回主頁（以前回森林探險）；規則說明改成第二版（預告、提早掉落、爆滿扣愛心）。
  - **主頁：無限模式和每日挑戰並排**（各半寬，`main_menu.gd` 的 `_half_card`／`_half_text`／`_daily_card`／`_endless_card`）。每日卡左邊日曆＋剩餘次數圓點，右邊標題、今日規則、分數或連續天數；無限卡寫本週玩法與本週最佳。文字放不下用 `Ui.fit_label` 縮到 14。
    - 暫存區爆滿不直接結束：丟掉剛進來那塊、扣一顆愛心（剩最後一顆時才結束）。

## 常用指令（在 `D:/小遊戲` 執行）

```
GODOT="D:/Downloads/Godot_v4.7.2-stable_win64.exe/Godot_v4.7.2-stable_win64_console.exe"
$GODOT --headless --path . res://tools/check_scripts.tscn          # 編譯檢查，要印出「檢查完成，錯誤 0」
$GODOT --headless --path . --script res://tests/run_tests.gd       # 測試，約 70 秒
$GODOT --path . -- --screenshots --pixel                           # 全頁巡覽截圖（tools/screenshot_runner.gd，會覆蓋 docs/screenshots，看完用 git checkout 還原）
$GODOT --headless --path . --script res://tools/build_levels.gd -- a3|h|h70|x   # 產生關卡
python tools/i18n_source.py   # 改翻譯後重產 en/ja/es/cn
python tools/build_fonts.py   # 有新字就重建字型子集
```

開遊戲視窗用同資料夾的 GUI 版 `Godot_v4.7.2-stable_win64.exe --path . -- --pixel`（像素模式，使用者目前都看這個）。
重開前先用 `tasklist | grep -i godot` 找舊視窗，`taskkill //PID <pid> //F` 關掉；不要用 `taskkill //IM`（會連測試一起殺掉）。
臨時截圖工具：寫 `tools/scratch_*.gd`，用 `$GODOT --path . -- --tool=<名稱> --pixel` 跑（SubViewport 720×1280、`SaveData.enabled = false`，PNG 存 scratchpad），提交前刪掉。
截圖模式：`--critters`（動物與人物對照 c1、沙漠 c2、全部時裝 c3、頭髮放大對照 c3b、主頁 c0、人物頁 c6～c9）、`--items`、`--forest`；加 `--wide` 是 1100×1280 寬螢幕。截圖程式結束時會 Segmentation fault，是 Godot 關閉時的老問題，圖片已經存好，不用理會。

## 架構慣例

- Godot 4.7.2、GDScript、720×1280 直式，美術全用程式畫（`draw_*`）。
- 純邏輯模組放 `scripts/core/`，接受 `store`（SaveStore）和 `date`；隨機一律 `hash(date + 鹽)` 當種子，禁止全域 `randi()`。
- 存檔新欄位：加進 `save_store.gd` 的 `defaults()`，`from_json` 會補齊；字典型子欄位放 `DICT_KEYS`。
- 商品（`products.gd`）用 id 前綴分類：`pet_ exp_ frame_ tray_ snd_ set_ cos_ unl_`，經 `OWN_KEY`／`EQUIP_KEY` 對到存檔清單。`code: true` 是兌換碼限定（商店隱藏到擁有為止），`pass` 是通行證限定。
- 兌換碼：`redeem.gd` 存 `slidebit|<大寫碼>` 的 SHA-256，不存明碼。碼的清單寫在 KICKOFF。
- 翻譯：原文在 `tools/i18n_source.py`（tuple 為 en, ja, es），簡中由 OpenCC tw2sp 產生；簡中翻譯只在選簡中時註冊。
- 警告視為錯誤：從未型別化的變數或字典／陣列取值時，要明確寫型別。
- 換行：部分檔案是 CRLF，改檔要對照 `git show HEAD:<檔案>` 保持原樣（Python 用 bytes 讀寫）。
- 寫 Python 修改腳本請放 scratchpad，用 Write 寫，不要用 bash heredoc（反斜線、引號會壞）。

## 主要模組（這幾批新增）

| 功能 | 邏輯 | 畫面 |
|---|---|---|
| 森林探險（15 層爬塔） | `core/expedition.gd` | `ui/adventure_pages.gd`、`ui/game_a.gd`（`Session.tower`） |
| 季節祭典 | `core/festivals.gd` | `ui/adventure_pages.gd`（`Session.festival`） |
| 背包・模擬市集 | `core/market.gd` | `ui/adventure_pages.gd` 的 `show_bag` |
| 釣魚、魚餌 | `core/fishing.gd` | `ui/fishing_game.gd`、`ui/forest_pages.gd` |
| 留言板（留言碼）、小屋代碼 | `core/guestbook.gd`、`core/cabin_code.gd` | 目前沒有畫面（等伺服器版） |
| 相簿 | `core/photos.gd` | `ui/forest_pages.gd` |
| 人物、寵物繪圖 | — | `ui/critters.gd`、`ui/cabin_view.gd` |
| 主頁主題樣式 | — | `ui/home_style.gd`、`ui/home_deco.gd`、`ui/main_menu.gd` |
| 下班／休息時間提醒 | — | `autoload/BreakTimer.gd` |
| 訪客委託（要東西）、營火料理 | `core/visitors.gd`、`core/cooking.gd` | `ui/forest_pages.gd` 的 `show_visitor`、`ui/adventure_pages.gd` 的 `_food_section` |
| 各玩法過關目標 | `core/goals.gd`、`proto_a/a_board.gd` | `ui/game_a.gd` 的 `_draw_goal`、`ui/a_board_view.gd` |
| 家具自由擺放 | `data["layout"]` | `ui/cabin_view.gd`（`layout`、`edit_mode`）、`ui/main_menu.gd` 的 `_layout_panel` |

## 使用者的偏好與決定

- 回覆一律用繁體中文（包含任務清單、wrap_up 的摘要和按鈕）。
- **調整期間不要匯出 APK**；改完後：編譯檢查 → 測試 → commit → 關掉舊的試玩視窗、重新開 Godot 試玩視窗給使用者看。使用者說要給朋友時才匯出 APK。
- 機械性工作（翻譯、字型、跑測試、截圖）交給 Haiku 子代理，設計與程式由 Opus 做；要省 token。
- 「挑戰難度」先不做。
- 「自己畫關卡」入口已換成「森林探險」，程式和作品都保留。
- 圖鑑系列只有全三星才送獎勵；主線金幣只在第一次過關給。
- 動物要比人物小；主頁門口走最近 5 位朋友。
- 問號方塊：顏色本來就藏住，規則不改；只另外藏住箭頭和按住時的路線。
- 遊戲名稱：方塊森林／Block Forest（日文 ブロックの森）。兌換碼雜湊的鹽 `slidebit|` 保持不變。
- 主頁不捲動，所有入口要放在同一頁（商店、通行證、背包同一排三格）；稀有度邊框（普通／稀有／珍貴／傳說）用 `item_icon.gd` 的 `framed`／`got_row`，分級在 `market.gd` 與 `collection.gd` 的 `rarity`。
- 插頁廣告：`core/ad_rules.gd`（主線第 10 關後每 3 關，過關離開時播；no_ads 不播）。
- 人物時裝（`Products.COSTUMES`，26 款）：分服裝／頭飾／臉飾三欄各自換上（存檔 `shop.wear`，舊的 `shop.costume` 自動搬到臉飾）；畫法在 `critters.gd` 的 `_outfit_body`／`_headwear`／`_face_acc`。人物頁上方是預覽，下方分頁（服裝／頭飾／臉飾）列出全部時裝，點一下試穿、已擁有的直接換上、沒有的就在人物頁用金幣買（商店不賣時裝）；分享碼、留言碼用 `sanitize_wear` 只收認得的畫法。截圖 `--critters` 的 `c3_costumes` 是全部時裝一覽。
- 主頁卡片裡的「圖示＋文字」整組置中（`Ui.center_group`；卡片太窄放不下時才退回靠左裁切）。截圖加 `--wide` 可看寬螢幕（1100×1280）。
- 跳舞猩猩固定在主頁橫幅／屋外的左邊。
- 人物有男生／女生兩版（存檔 `avatar.body = "girl"`，人物頁切換）；時裝兩版通用。分享碼／留言碼會帶 `body`。
  - 男生：短髮貼頭、頭頂三撮翹髮、斜瀏海、鬢角短露出耳朵、粗眉毛、腮紅淡。
  - 女生：自然長髮（背後順著頭形垂下、髮尾長短不一的尖髮束，`_long_hair`；兩束垂在肩膀前，`_front_locks`）、旁分圓弧瀏海、不戴帽子時有紅色小髮夾（`_ribbons`）、睫毛、粉紅毛線帽、紅色吊帶裙配白褲襪。使用者明確要長髮，雙馬尾被否決過。
  - 前面的頭髮都在 `_hair_front(ci, h, s, face, hair, girl, top)`：`top` = 露出頭頂（不戴帽子、髮箍、皇冠），否則只畫帽緣下的瀏海。頭髮多邊形若自我交錯會整塊畫不出來（只剩外框），改形狀後一定要截 `c3b_hair` 放大確認。
  - 身體輪廓 `_body_poly`／`_body_fill`／`_body_line`（圓肩），8 款服裝也用它；手腳有外框、鞋子橢圓、臉有耳朵和外框。
- 抗鋸齒：相容渲染器（gl_compatibility）不支援 2D MSAA（設定會被忽略並出警告）。改在繪圖層處理：圓、線、弧開 antialiased；多邊形用 `scripts/ui/aa_draw.gd` 的 `AADraw.poly`（填滿後描同色抗鋸齒邊，半透明的不描）。`critters.gd` 自己有一份 `_poly`。關卡盤面（`a_board_view.gd` 等）刻意沒改。新寫繪圖程式時請照這個方式。
- 寵物開關：人物頁「寵物」分頁點一下切換帶出門／在家休息（存檔 `shop.pets_off`；`Products.active_pets` 給小屋、主頁、分享碼用）。
- 寵物在小屋裡統一放大 1.5 倍（`cabin_view.gd` 的 `PET_SCALE`），仍比人物小；柴犬、小老虎 2026-11-23 改過外觀。
- 釣魚每天免費 5 次；魚餌只從森林探險掉落，不能交易。
- 森林探險每天 2 趟（第二趟地圖種子是「日期#2」）；季節祭典只在祭典期間出現在主頁、獨立一行。
- 物品圖鑑（圖鑑頁上方入口）：`core/collection.gd`、`ui/collection_page.gd`；背包物品賣掉仍算收集過（存檔 `found`，`SaveStore.note_found()` 存檔時補記）。物品圖示 `ui/item_icon.gd`（背包、市集、圖鑑共用）。
- 截圖 `--items`：主頁、背包・市集、物品圖鑑、森林探險。
- 原始字型在先前分頁的 scratchpad：`C:/Users/USER/AppData/Local/Temp/claude/a9ea97a9ca5bf409/2d3e0ea7-1b58-483d-b465-21e1fce2deb2/scratchpad/fonts_dl`（`python tools/build_fonts.py <這個路徑>`；會被清掉，不見了就從 google/fonts 重新下載 Noto Sans TC/JP/SC Bold）。

## 匯出 Android APK（給朋友試玩，2026-11-23 設定好）

- 工具：Godot 4.7.2 Android 匯出模板（`%APPDATA%/Godot/export_templates/4.7.2.stable`）、JDK 17（`D:/godot_dl/jdk/jdk-17.0.21.1+2`）、Android SDK（`%LOCALAPPDATA%/Android/Sdk`：platform-tools、build-tools 35、android-35）、除錯金鑰（`%APPDATA%/Godot/keystores/debug.keystore`，密碼 android）。路徑已寫進 Godot 4.7 的編輯器設定。
- 指令：`$GODOT --headless --path . --export-debug "Android Debug APK" build/slidebit-debug.apk`（約 72 MB，arm64／armv7，Android 7 以上）。
- 「Android Debug APK」預設不用 Gradle，所以 Target SDK 必須留空（填了會無法匯出）。
- 除錯 APK 只適合私下試玩；上架要用正式簽署金鑰和 AAB。

## 需要開發者本人處理

- 真人交易要伺服器（例如 Firebase）；防小號機制（帳號滿 7 天＋主線進度、綁 Google Play 遊戲帳號、每日次數與金額上限、價格上下限、新帳號延遲到帳、同裝置／同網路互相交易偵測、新取得物品冷卻期）都要在伺服器端做。
- 新兌換碼很短容易被猜，要當活動獎勵建議改長或加截止日。
- 手機版相簿分享要接外掛。
- KICKOFF 裡原本的待辦：Play Console、Billing、商家帳號、簽署金鑰、真機試玩。
