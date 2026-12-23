// 《魔物保險公司》上一局留下來的事：結局頁留一張臉，下一局第一個上門的就是牠
// SORE：上一局被你拒絕的（text＝牠說的話）｜FOND：上一局你幫過的，答應就用 friends.js 的 HELP 效果
// 每位可能投保的魔物都要有一句；選項共用，寫在最下面
window.DESK_HOOKS = {
  SORE: {
    mimic: '「上次你沒賠我。我週末咬了一整晚的鑰匙圈，還是很氣。」',
    slime: '「上次你拒絕我們，全家開了會。八隻都投票要再來一次。」',
    boss: '「上次的事，本將軍想了一個週末。頭都想掉了，剛剛才裝回來。」',
    dragon: '「上次你說不賠。我把你的名字寫在小本本第一頁，還畫了圖。」',
    tavern: '「上次你不賠，我們就把那天的酒取名叫『窗口』。喝起來很苦。」',
    vampire: '「上次被你拒絕，我在棺材裡翻了兩天。棺材很窄，你知道的。」',
    treant: '「上次的事我還記得。樹記事情，都是一圈一圈記在身體裡。」',
    ghost: '「上次你不賠，我週末去你家坐了一下。你沒發現，我更難過了。」',
    trapper: '「上次你不賠，我氣到又挖了一個洞。然後自己掉進去了。」',
    gargoyle: '「上次你拒絕我，我瞪了你家屋頂兩天。鴿子都嚇得不敢來。」',
    box: '「上次你沒賠。我回家想了想，裝東西的時候都覺得悶悶的。」',
    skeleton: '「上次被你拒絕，我氣到散掉。今天是一塊一塊走過來的。」',
    mirror: '「上次你不賠，我這兩天照誰都是歪的。你要不要自己看看？」',
    fireslime: '「上次的事我本來消氣了，結果越想越燙，枕頭又燒掉一個。」',
    goblin: '「上次你沒賠我。我那天就想回來找你，走到今天才走到。」'
  },
  FOND: {
    mimic: '「上次你賠了我，蓋子現在很順。我想吐點東西謝你，你別嫌棄。」',
    slime: '「上次多虧你。今天我們全家都有空，有什麼要幫忙的？」',
    boss: '「上次你幫過本將軍。今天的班，我可以替你站到城門口。」',
    dragon: '「上次你對我不錯。我帶了幾枚金幣來，只是借你，我有編號。」',
    tavern: '「上次的事，謝啦。今天店裡客人多，要不要我幫你說幾句好話？」',
    vampire: '「上次承蒙關照。我有位朋友也想投保，他只能晚上來，可以嗎？」',
    treant: '「上次你幫了我，今年長出新葉子了。那條小路，我可以伸腳擋一下。」',
    ghost: '「上次謝謝你。你看起來很累，要不要我替你坐一下？椅子不會變熱。」',
    trapper: '「上次你幫我，我一直記得。鏟子我帶來了，你說挖哪裡就挖哪裡。」',
    gargoyle: '「上次謝謝你。我今天哪裡都不去，可以幫你盯著大門。」',
    box: '「上次你把我當客人，不是當箱子。我翻了翻箱底，好像有東西給你。」',
    skeleton: '「上次你幫我，骨頭都接好了。今天我放假，可以替你顧一下窗口。」',
    mirror: '「上次你很照顧我。今天有誰來照，我就跟他說你的好話。」',
    fireslime: '「上次你沒嫌我燙。勇者的地圖放在哪裡，我知道，要不要去打個噴嚏？」',
    goblin: '「上次謝謝你。後面那位要找主管對吧？我可以帶路，我很會帶路。」'
  },
  // 結局的後續：只管下一局的第一週，週五過完就沒了（那一週的新聞換成它）
  // fx 沿用每週新聞的效果，一個好處配一個壞處；寫法看 NEXT_FX。每個結局都要有一筆
  NEXT: {
    fired_g: { who: 'king', mood: 'sad', head: '魔王賣掉王座補金庫，魔物怕公司倒', fx: { upkeepExtra: -1, denyExtra: 1 } },
    fired_c: { who: 'mimic', mood: 'angry', head: '退保的魔物回來了，這次看得很仔細', fx: { incomeBonus: 1, denyExtra: 1 } },
    fired_t: { who: 'hero', mood: 'smug', head: '勇者翻過檔案櫃，記住了大家的地址', fx: { clauseBonus: 1, mondayT: 2 } },
    fired_quota: { who: 'king', mood: 'nervous', head: '城牆的洞先用木板釘住，比較省', fx: { upkeepExtra: -1, mondayT: 4 } },
    peace: { who: 'hero', mood: 'nervous', head: '勇者忙著寫報告，公會派新人來代班', fx: { raidOffset: -2, mondayT: 1 } },
    client: { who: 'hero', mood: 'happy', head: '勇者來繳保費，還帶朋友來看城堡', fx: { incomeBonus: 1, mondayT: 1 } },
    shield: { who: 'boss', mood: 'stern', head: '勇者怕了人牆，守城的魔物開始挑剔', fx: { raidOffset: -2, denyExtra: 1 } },
    dragon: { who: 'dragon', mood: 'smug', head: '勇者眉毛燒掉了，大家也想打八折', fx: { mondayT: -2, denyExtra: 1 } },
    sleepy: { who: 'ghost', mood: 'sleepy', head: '勇者睡到不出門，魔物覺得不用保險了', fx: { raidOffset: -2, denyExtra: 1 } },
    payout: { who: 'king', mood: 'proud', head: '新城的電梯大家都愛搭，勇者也是', fx: { incomeBonus: 1, raidOffset: 1 } },
    broke: { who: 'accountant', mood: 'nervous', head: '公司搬進倉庫，便宜但門關不緊', fx: { upkeepExtra: -1, mondayT: 2 } },
    flee: { who: 'slime', mood: 'proud', head: '九隻史萊姆都投保了，脾氣也有九份', fx: { incomeBonus: 1, denyExtra: 1 } },
    isekai: { who: 'isekai', mood: 'happy', head: '勇者還在考慮，業務員又跑去煩魔物了', fx: { mondayT: -2, denyExtra: 1 } },
    retire: { who: 'king', mood: 'happy', head: '魔王每天送麵包來，勇者聞到也來了', fx: { upkeepExtra: -1, mondayT: 2 } },
    loan: { who: 'imp', mood: 'smug', head: '小惡魔到處推銷保險，大家看到他就躲', fx: { incomeBonus: 1, denyExtra: 1 } },
    ipo: { who: 'slime', mood: 'shock', head: '史萊姆股票跌了一半，勇者很生氣', fx: { incomeBonus: 1, mondayT: 2 } }
  },
  NEXT_FX: {
    incomeBonus: '每天保費', upkeepExtra: '每天開銷', mondayT: '週一勇者', raidOffset: '突襲', clauseBonus: '藍章', payExtra: '理賠花費', denyExtra: '保戶流失'
  },
  soreL: { label: '規定還是一樣', after: '{0}點點頭，把這次也記下來了。字比上次用力。' },
  soreR: { label: '上次是我不好', after: '{0}當場跟你和好，走到門口又回頭看了你一眼。' },
  fondL: { label: '不用，你記得就好', after: '{0}說好，那這份情先留著。' }
};
