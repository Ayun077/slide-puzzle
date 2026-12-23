// 《魔物保險公司》魔物之間的牽連：你對 A 做的決定，隔天會讓 B 找上門
// on：觸發點「故事線.節點.L／R」（L＝左邊選項、R＝右邊選項，可以有好幾個）
// who：找上門的魔物｜by：事情的起因（牌上會畫出牠的臉）
// like／hate：這樣處理之後，誰記你一份情、誰記你一筆帳（名冊上看得到，決戰時會算）
// then：這個選項還會再牽連到下一張（填 links 的 id）
window.DESK_LINKS = [
  { id: 'oilBox', on: ['mimic.start.R'], who: 'box', by: 'mimic', mood: 'sad',
    text: '「咪咪的蓋子上了油，開關都沒聲音。勇者分不出哪個會咬人，現在看到箱子就先砍。我今天被砍了六刀。」',
    left: { label: '叫咪咪別上油', fx: { c: -1, t: -1 }, like: ['box'], hate: ['mimic'], after: '咪咪把油擦掉了。勇者一聽到嘎嘎聲就繞路走，可是咪咪一個星期不跟你說話。' },
    right: { label: '賠箱子木板', fx: { g: -1, c: 1 }, like: ['box'], after: '箱子換上新木板。牠跟咪咪約好，以後有人來，咪咪先咳一聲。' } },

  { id: 'lockedWine', on: ['mimic.start.L'], who: 'tavern', by: 'mimic', mood: 'nervous',
    text: '「咪咪把自己鎖起來了，可是我的酒錢寄放在牠肚子裡。酒商下午就要來收錢。」',
    left: { label: '去勸咪咪開門', fx: { c: 1, t: 1 }, like: ['mimic', 'tavern'], after: '你隔著蓋子道歉了半小時，咪咪才開。排隊等開寶箱的冒險者也跟著回來了。' },
    right: { label: '公司先墊', fx: { g: -2, c: 1 }, like: ['tavern'], after: '酒錢墊上了。隔天咪咪自己打開，把錢還給酒館。酒館忘了還給你。' } },

  { id: 'turf', on: ['slime.start.R'], who: 'treant', by: 'slime', mood: 'sad',
    text: '「史萊姆家的新草皮，是從我腳邊挖走的。我的根露在外面，晚上很冷。」',
    left: { label: '叫史萊姆還一半', fx: { c: -1 }, like: ['treant'], hate: ['slime'], after: '史萊姆一家連夜把草皮切成兩半。兩邊都覺得自己拿到比較小的那塊。' },
    right: { label: '買土幫你蓋上', fx: { g: -1, t: -1 }, like: ['treant'], after: '新土裡混了荊棘的種子。隔天來踩草皮的勇者，一個個抱著腳回去。' } },

  { id: 'bones', on: ['slime.split.R'], who: 'skeleton', by: 'slime', mood: 'smug',
    text: '「史萊姆分成八隻，就領八份。那我把骨頭拆開，一共兩百零六塊。請問要排哪個窗口？」',
    left: { label: '拼回去再來', stamp: 'deny', fx: { c: -1 }, hate: ['skeleton'], after: '牠拼了一個下午，最後多出一根，放在你桌上就走了。' },
    right: { label: '算你兩份', fx: { g: -2, c: 1 }, like: ['skeleton'], after: '上半身領一份，下半身領一份。現在兩邊在吵房租誰付。' } },

  { id: 'throne', on: ['boss.start.R'], who: 'skeleton', by: 'boss', mood: 'nervous',
    text: '「將軍的新王座要四個人抬。昨天勇者進來的時候，我們四個都在抬椅子。」',
    left: { label: '請將軍自己抬', fx: { c: -1, t: -1 }, like: ['skeleton'], hate: ['boss'], after: '將軍自己抬了一次，決定椅子放在門口就好。小兵們總算有空站崗。' },
    right: { label: '付錢找人搬', fx: { g: -1, c: 1 }, like: ['skeleton', 'boss'], then: 'mover', after: '小兵拿了錢，去找全城力氣最大的石像鬼。' } },

  { id: 'mover', on: [], who: 'gargoyle', by: 'skeleton', mood: 'angry',
    text: '「小兵說搬個椅子就好，沒說要爬七層樓。我的翅膀扭到了，現在只能往左飛。」',
    left: { label: '那是你們的約定', stamp: 'deny', fx: { c: -1 }, hate: ['gargoyle'], after: '石像鬼往左飛了三圈，才離開你的窗口。' },
    right: { label: '賠你看醫生', fx: { g: -1, t: -1 }, like: ['gargoyle'], after: '翅膀治好了。牠試飛的時候掉了幾塊石頭，剛好砸在一隊勇者前面。' } },

  { id: 'photoWall', on: ['boss.start.L'], who: 'mirror', by: 'boss', mood: 'angry',
    text: '「將軍把他被打爛的房間照貼滿整面牆，就在我對面。勇者打完都來我這裡，比對自己哪個角度最帥。」',
    left: { label: '請將軍撕掉', fx: { c: -1, t: -1 }, like: ['mirror'], hate: ['boss'], after: '將軍撕照片的時候，撕得很慢。勇者沒得比，拍完就回家了。' },
    right: { label: '幫鏡子做個簾子', fx: { g: -1, c: 1 }, like: ['mirror'], after: '簾子做好了。鏡子說拉上以後，總算可以睡午覺。' } },

  { id: 'lease', on: ['dragon.threat.L'], who: 'ghost', by: 'dragon', mood: 'sad',
    text: '「巴洛斯燒掉的檔案裡，有我的租約。房東說拿不出租約，月底就要搬。」',
    left: { label: '帶你去找巴洛斯', fx: { c: -1, t: -1 }, like: ['ghost'], after: '巴洛斯沒道歉，但讓她借住在金山旁邊。來偷金幣的勇者看到她，掉頭就跑。別的保戶聽說要找龍討公道，怕得退保。' },
    right: { label: '公司補一份', fx: { g: -1, c: 1 }, like: ['ghost'], after: '你照著記憶重寫了一份。房東看完說：「原來的房租沒這麼便宜。」但還是蓋了章。' } },

  { id: 'threeCoins', on: ['dragon.start.R'], who: 'mimic', by: 'dragon', mood: 'angry',
    text: '「你賠給巴洛斯的那三枚金幣，是公司寄放在我肚子裡的。有人先問過我嗎？」',
    left: { label: '那是公司的錢', stamp: 'deny', fx: { c: -1 }, hate: ['mimic'], after: '咪咪把蓋子關上，說以後公司寄放的東西，要拿請先敲門。' },
    right: { label: '補三枚，跟你道歉', fx: { g: -2, c: 1 }, like: ['mimic'], after: '咪咪數了兩遍，把蓋子開了一條縫：「下次先問。」' } },

  { id: 'noise', on: ['tavern.start.R', 'tavern.promo.R'], who: 'boss', by: 'tavern', mood: 'sleepy',
    text: '「酒館開到半夜，勇者喝醉了懶得回村，就睡我房間。睡醒看到我，順手又打了一次。」',
    left: { label: '叫酒館早點關', fx: { c: -1, t: -1 }, like: ['boss'], hate: ['tavern'], after: '酒館改成十點關門。將軍睡得很好，哥布林把你的畫像貼在飛鏢靶上。' },
    right: { label: '賠將軍一副鎖', fx: { g: -1, c: 1 }, like: ['boss'], after: '新鎖很牢，勇者打不開，就睡在走廊上。將軍每天早上跨過他們去上班。' } },

  { id: 'pigeons', on: ['vampire.start.R'], who: 'gargoyle', by: 'vampire', mood: 'sad',
    text: '「伯爵換了遮光簾，住他窗台的鴿子全搬到我頭上。牠們說我這裡採光好。」',
    left: { label: '請伯爵留條縫', fx: { c: -1, t: -1 }, like: ['gargoyle'], hate: ['vampire'], after: '鴿子搬回去一半。石像鬼頭一輕，又能專心盯著勇者了。伯爵的腳趾曬傷了。' },
    right: { label: '買飼料引開', fx: { g: -1, c: 1 }, like: ['gargoyle'], after: '鴿子搬去新手村的廣場。石像鬼說不想牠們，但每天都問牠們吃飽沒。' } },

  { id: 'garlicBread', on: ['vampire.garlic.R'], who: 'slime', by: 'vampire', mood: 'nervous',
    text: '「清潔隊送的蒜香麵包，我們全家吃了三天。伯爵在走廊遇到我們，直接昏過去了。」',
    left: { label: '先別吃了', fx: { g: -1, c: 1 }, like: ['vampire'], after: '你送伯爵回棺材休息，買水果跟史萊姆換麵包。史萊姆變成了草莓口味。' },
    right: { label: '繼續吃沒關係', fx: { c: -1, t: -1 }, like: ['slime'], hate: ['vampire'], after: '整條走廊都是蒜味，勇者聞到就不想進來。伯爵寫信說要搬家。' } },

  { id: 'signpost', on: ['treant.start.L'], who: 'goblin', by: 'treant', mood: 'nervous',
    text: '「老橡身上的字，有一行是『魔王城往左』。我照著走，走進了新手村的澡堂。」',
    left: { label: '花錢把它磨掉', fx: { g: -1, t: -1 }, like: ['treant'], after: '路標磨掉了。勇者在樹下討論了一個下午，最後決定回家。' },
    right: { label: '改成「往右」', fx: { c: -1, t: -2 }, hate: ['goblin'], after: '往右是沼澤。走進去的有九個勇者，還有一個哥布林。' } },

  { id: 'upstairs', on: ['ghost.start.R'], who: 'vampire', by: 'ghost', mood: 'angry',
    text: '「幽靈小姐搬到我樓上。她半夜下樓不走樓梯，直接穿過天花板，每次都穿過我的棺材。」',
    left: { label: '請她走樓梯', fx: { c: -1, g: 1 }, like: ['vampire'], hate: ['ghost'], after: '她改走樓梯了，每一階都嘎嘎響。伯爵補繳了拖欠的保費，然後說還是穿牆比較安靜。' },
    right: { label: '幫你的棺材換位置', fx: { g: -1, c: 1 }, like: ['vampire', 'ghost'], after: '棺材往旁邊挪了兩步。幽靈小姐經過時會說聲「打擾了」，伯爵說「不會」。' } },

  { id: 'elevator', on: ['trapper.start.L'], who: 'dragon', by: 'trapper', mood: 'angry',
    text: '「陷阱工匠那個洞，出口在我的金山上面。今天有十二個勇者掉在我肚子上。」',
    left: { label: '叫工匠把洞封了', fx: { g: -1, c: 1 }, like: ['dragon'], after: '洞封好了。巴洛斯請工匠吃飯，工匠不敢不吃。' },
    right: { label: '請你張嘴等著', fx: { c: -1, t: -2 }, hate: ['trapper'], after: '第二天起，沒有勇者敢跳那個洞了。工匠說他的作品被當成餐桌，很受傷。' } },

  { id: 'portrait', on: ['mirror.beauty.R'], who: 'vampire', by: 'mirror', mood: 'sad',
    text: '「大家都說魔鏡的美顏館照起來很好看。我排了兩小時，鏡子裡還是沒有人。」',
    left: { label: '入場費退給你', fx: { g: -1, c: 1 }, like: ['vampire'], after: '伯爵收下錢，又去排了一次。他說排隊的時候有人跟他聊天。' },
    right: { label: '請小兵畫一張', fx: { c: 1, t: 1 }, like: ['vampire', 'skeleton'], after: '骷髏小兵畫得很像。伯爵高興地掛在城門口，勇者就照著畫像找上門了。' } },

  { id: 'bridge', on: ['fireslime.start.L', 'fireslime.start.R'], who: 'trapper', by: 'fireslime', mood: 'nervous',
    text: '「火焰史萊姆燒了木橋，勇者全改走我的陷阱區。一個月份的陷阱，一個早上就踩完了。」',
    left: { label: '先把橋修好', fx: { g: -1, c: 1, t: 1 }, like: ['trapper', 'fireslime'], after: '橋修好了，火焰史萊姆站在橋頭道歉，憋著不敢打噴嚏。勇者又有兩條路可以走了。' },
    right: { label: '補陷阱的材料費', fx: { g: -2, t: -2 }, like: ['trapper'], after: '工匠三天沒睡，補滿了整條路。勇者走到一半，決定先回家換褲子。' } },

  { id: 'coop', on: ['gargoyle.start.R'], who: 'treant', by: 'gargoyle', mood: 'sleepy',
    text: '「石像鬼裝了防鳥刺，鴿子全搬到我身上。牠們每天早上五點就開始開會。」',
    left: { label: '請石像鬼拆掉', fx: { c: -1, t: -1 }, like: ['treant'], hate: ['gargoyle'], after: '鴿子回到石像鬼頭上。勇者抬頭看鴿子，沒看到地上的坑。' },
    right: { label: '蓋一間鴿舍', fx: { g: -2, c: 1 }, like: ['treant', 'gargoyle'], after: '鴿舍蓋在兩邊中間。石像鬼每天都去看，說只是順路。' } },

  { id: 'dark', on: ['goblin.map.R'], who: 'slime', by: 'goblin', mood: 'angry',
    text: '「哥布林說要熄燈，走廊就全黑了。我們家老二昨天被踩了十一次。」',
    left: { label: '把火把點回去', fx: { c: 1, t: 1 }, like: ['slime'], after: '走廊亮了。史萊姆沒再被踩，勇者也看得到路了。' },
    right: { label: '請火焰史萊姆站崗', fx: { c: -1, t: -1 }, like: ['fireslime'], after: '牠站得很認真。半夜打了一個噴嚏，走廊又暗了，還少了一扇門。' } },

  { id: 'teeth', on: ['box.upgrade.R'], who: 'mimic', by: 'box', mood: 'angry',
    text: '「聽說普通的箱子裝了假牙，也在咬人，而且只收半價。我的客人都跑去牠那邊了。」',
    left: { label: '各做各的生意', fx: { c: -1, g: 1 }, hate: ['mimic'], after: '咪咪也降價了。兩個箱子從早咬到晚，營業稅倒是多收了一些。' },
    right: { label: '讓牠當你徒弟', fx: { g: -1, t: -1 }, like: ['mimic', 'box'], after: '咪咪教了牠三天。現在牠們輪班，勇者猜不到今天是誰會咬。' } },

  { id: 'sameClient', on: ['hero.insure.R'], who: 'mimic', by: 'hero', mood: 'nervous',
    text: '「勇者也是保戶了？他昨天還來撬我的蓋子。這樣算誰要賠誰？」',
    left: { label: '叫勇者來道歉', fx: { c: 1, t: 1 }, like: ['mimic'], after: '他道歉了，手還卡在咪咪嘴裡。公會的朋友全趕來幫忙拔。' },
    right: { label: '賠你一個新鎖', fx: { g: -2, c: 1 }, like: ['mimic'], after: '新鎖很好。勇者下次來的時候，先敲了門。' } },

  // ---- 2026-12-19 第二批：把原本「沒有下文」的決定也接上 ----
  { id: 'cement', on: ['slime.start.L'], who: 'trapper', by: 'slime', mood: 'angry',
    text: '「史萊姆家灌的水泥，流進我三個陷阱裡，全部變成平地。勇者在上面溜滑板，還比讚。」',
    left: { label: '叫史萊姆來挖開', fx: { c: -1, t: -1 }, like: ['trapper'], hate: ['slime'], after: '史萊姆一家用身體慢慢磨，磨了一夜。洞是挖開了，牠們也瘦了一圈。' },
    right: { label: '賠三個新陷阱', fx: { g: -1, c: 1 }, like: ['trapper'], after: '新陷阱挖在水泥旁邊。溜滑板的勇者一個接一個滑了進去。' } },

  { id: 'onlyOne', on: ['slime.split.L'], who: 'fireslime', by: 'slime', mood: 'sad',
    text: '「史萊姆家八個人分一份錢，吵了整晚。老三離家出走，現在住我家。我家很熱，牠一直變小。」',
    left: { label: '勸老三回家', fx: { c: 1, t: 1 }, like: ['slime', 'fireslime'], after: '你抱著老三走回去。全家都在門口等，勇者也趁沒人看門的時候逛了一圈。' },
    right: { label: '買冰塊給老三', fx: { g: -1, c: 1 }, like: ['fireslime'], after: '老三住得很舒服，決定再住一個月。火焰史萊姆開始感冒了。' } },

  { id: 'dragonList', on: ['dragon.start.L'], who: 'mirror', by: 'dragon', mood: 'nervous',
    text: '「巴洛斯每天來問我，全城最小氣的是誰。我不能說謊，所以答了你。牠問了五次，很開心。」',
    left: { label: '請你改口', fx: { c: -1 }, hate: ['mirror'], after: '魔鏡說辦不到，牠一輩子只會說實話。牠現在連你的黑眼圈也一起講。' },
    right: { label: '送巴洛斯一枚金幣', fx: { g: -1, c: 1 }, like: ['dragon', 'mirror'], after: '隔天巴洛斯又來問。魔鏡說，現在最小氣的是會計。' } },

  { id: 'noBarrel', on: ['tavern.start.L'], who: 'goblin', by: 'tavern', mood: 'sad',
    text: '「酒館把角落的酒桶搬走了。我都靠那些酒桶認路，現在從廁所出來就不知道在哪裡。」',
    left: { label: '請酒館搬回來', fx: { c: 1, t: 1 }, like: ['goblin'], hate: ['tavern'], after: '酒桶回來了，哥布林也回來了。勇者看到角落有桶子，又開始試喝。' },
    right: { label: '在地上畫箭頭', fx: { g: -1, t: -1 }, like: ['goblin'], after: '哥布林順利找到座位。勇者跟著箭頭走，一路走進廁所。' } },

  { id: 'sunscreen', on: ['vampire.start.L'], who: 'ghost', by: 'vampire', mood: 'nervous',
    text: '「伯爵躲進我住的衣櫃裡，全身塗滿防曬油。我的床單現在都是椰子味。」',
    left: { label: '請伯爵搬出去', fx: { c: -1, t: -1 }, like: ['ghost'], hate: ['vampire'], after: '伯爵改在走廊上撐傘。勇者被一個全身發亮的人影嚇得往回跑。' },
    right: { label: '賠你新床單', fx: { g: -1, c: 1 }, like: ['ghost', 'vampire'], after: '幽靈小姐選了花的。伯爵問能不能也買一條，他想當窗簾。' } },

  { id: 'stillBad', on: ['vampire.garlic.L'], who: 'boss', by: 'vampire', mood: 'angry',
    text: '「伯爵的護城河沒人清，風把蒜味吹進我的王座廳。本將軍沒有鼻子，都聞得到。」',
    left: { label: '派小兵去清', fx: { c: 1, t: 1 }, like: ['boss', 'vampire'], hate: ['skeleton'], after: '小兵清了一整天，骨頭縫裡都是蒜。門口沒人站崗，勇者逛了進來。' },
    right: { label: '買香草來蓋味道', fx: { g: -1, c: 1 }, like: ['boss'], after: '現在王座廳聞起來像一鍋湯。有三位客人進來問今天有沒有位子。' } },

  { id: 'freshWall', on: ['treant.start.R'], who: 'gargoyle', by: 'treant', mood: 'stern',
    text: '「你把老橡刨乾淨了。勇者沒地方刻字，改刻在我腳上。昨晚我沒動，忍了四個字。」',
    left: { label: '下次你可以動', fx: { c: 1, t: -1 }, hate: ['treant'], after: '石像鬼轉頭看了那個勇者一眼。對方丟下刻刀跑了，老橡說早知道牠也動一下。' },
    right: { label: '賠你磨腳', fx: { g: -1, c: 1 }, like: ['gargoyle'], after: '石像鬼的腳現在全城最亮。經過的魔物都會停下來照一照。' } },

  { id: 'coldDesk', on: ['ghost.start.L'], who: 'treant', by: 'ghost', mood: 'sad',
    text: '「幽靈小姐沒地方住，晚上在我的樹枝上哭。我的葉子掉了一半，鳥也都失眠了。」',
    left: { label: '請她小聲一點', fx: { c: -1, t: -1 }, hate: ['ghost'], after: '她改成用氣音哭。勇者半夜聽到，說這座森林不能走。' },
    right: { label: '幫她蓋間樹屋', fx: { g: -1, c: 1 }, like: ['ghost', 'treant'], after: '幽靈小姐搬進樹屋。她其實不需要門，但老橡還是幫她做了一扇。' } },

  { id: 'noMoreLift', on: ['trapper.start.R'], who: 'dragon', by: 'trapper', mood: 'angry',
    text: '「洞填平以後，勇者改走我的門口。他們在我的金山上吃便當，飯粒掉進金幣裡了。」',
    left: { label: '請你噴個火', fx: { c: 1, t: 1 }, like: ['dragon'], after: '便當熱了。勇者很感動，回去跟大家說這裡服務很好。' },
    right: { label: '付清潔費', fx: { g: -1, t: -1 }, like: ['dragon'], after: '巴洛斯自己一枚一枚擦。勇者看牠擦得那麼認真，不好意思再來。' } },

  { id: 'fatMirror', on: ['mirror.start.L'], who: 'slime', by: 'mirror', mood: 'sad',
    text: '「魔鏡把每個人都照胖十公斤。老三看完就不吃飯了。牠本來就只有一公斤。」',
    left: { label: '叫魔鏡照回來', fx: { c: 1, t: 1 }, like: ['slime'], hate: ['mirror'], after: '老三吃了兩碗。勇者照完也覺得自己瘦了，又有精神出門打怪。' },
    right: { label: '請老三吃點心', fx: { g: -1, c: 1 }, like: ['slime'], after: '老三吃完長了半公斤，全家很高興。牠再去照鏡子，說鏡子很準。' } },

  { id: 'pigeonHat', on: ['gargoyle.start.L'], who: 'skeleton', by: 'gargoyle', mood: 'nervous',
    text: '「石像鬼動了一下，鴿子全嚇到我們這裡來。現在我的肋骨裡住了兩隻，我不敢彎腰。」',
    left: { label: '請石像鬼帶回去', fx: { c: -1, t: -1 }, like: ['skeleton'], hate: ['gargoyle'], after: '石像鬼頂著三個巢回到屋頂，臉色很難看。勇者以為那是新的警報器。' },
    right: { label: '買鳥屋', fx: { g: -1, c: 1 }, like: ['skeleton', 'gargoyle'], after: '鴿子搬進鳥屋。小兵說肋骨空空的，有點不習慣。' } },

  { id: 'lanternBill', on: ['goblin.map.L'], who: 'fireslime', by: 'goblin', mood: 'happy',
    text: '「哥布林提燈籠迷路，燈油用完了，就把我裝進燈籠裡。我昨天看到好多地方！可以領加班費嗎？」',
    left: { label: '這不算上班', stamp: 'deny', fx: { c: -1 }, hate: ['fireslime'], after: '火焰史萊姆說好，然後在燈籠裡睡著了。哥布林在黑暗中繞到天亮。' },
    right: { label: '給你加班費', fx: { g: -1, c: 1, t: -1 }, like: ['fireslime', 'goblin'], after: '牠們每晚一起巡邏。勇者看到一團火在走廊上亂晃，以為有三十個守衛。' } }
];
