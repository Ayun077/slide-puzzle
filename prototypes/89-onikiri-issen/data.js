(function () {
  const CONNECTORS = {
    crimson: { id: 'crimson', symbol: '◆', name: '赤', color: '#ff6f61' },
    azure:   { id: 'azure',   symbol: '▲', name: '蒼', color: '#64c2f7' },
    violet:  { id: 'violet',  symbol: '●', name: '紫', color: '#c48aff' },
    wild:    { id: 'wild',    symbol: '★', name: '極', color: '#ffe07d' }
  };

  const STARTER_SKILLS = [
    {
      id: 'kiri_strike',
      name: '一文字斬',
      ap: 1,
      dmg: 14,
      in: 'crimson',
      out: 'azure',
      hits: 1,
      aoe: false,
      armorBreak: false,
      lifesteal: 0,
      delayCd: 0,
      desc: '單體 14 傷'
    },
    {
      id: 'hayate_thrust',
      name: '疾風牙突',
      ap: 2,
      dmg: 18,
      in: 'azure',
      out: 'violet',
      hits: 2,
      aoe: false,
      armorBreak: false,
      lifesteal: 0,
      delayCd: 0,
      desc: '2 段 18 傷'
    },
    {
      id: 'yami_slash',
      name: '幽冥納刀',
      ap: 2,
      dmg: 20,
      in: 'violet',
      out: 'crimson',
      hits: 1,
      aoe: false,
      armorBreak: false,
      lifesteal: 4,
      delayCd: 0,
      desc: '20 傷・吸 4 血'
    }
  ];

  const DRAFT_SKILLS = [
    {
      id: 'rekka_cleave',
      name: '烈火斷鋼',
      ap: 2,
      dmg: 26,
      in: 'crimson',
      out: 'crimson',
      hits: 1,
      aoe: false,
      armorBreak: true,
      lifesteal: 0,
      delayCd: 0,
      desc: '26 傷・破甲'
    },
    {
      id: 'mikazuki_arc',
      name: '三日月掃',
      ap: 2,
      dmg: 20,
      in: 'azure',
      out: 'crimson',
      hits: 1,
      aoe: true,
      armorBreak: false,
      lifesteal: 0,
      delayCd: 0,
      desc: '全體 20 傷'
    },
    {
      id: 'shiden_flash',
      name: '紫電連閃',
      ap: 2,
      dmg: 24,
      in: 'violet',
      out: 'azure',
      hits: 3,
      aoe: false,
      armorBreak: false,
      lifesteal: 0,
      delayCd: 1,
      desc: '3 段 24 傷・延敵 1 回合'
    },
    {
      id: 'mujin_issen',
      name: '無盡居合',
      ap: 3,
      dmg: 34,
      in: 'wild',
      out: 'wild',
      hits: 1,
      aoe: false,
      armorBreak: true,
      lifesteal: 0,
      delayCd: 0,
      desc: '34 傷・萬用接頭・破甲'
    },
    {
      id: 'chizakura',
      name: '血櫻散華',
      ap: 2,
      dmg: 22,
      in: 'crimson',
      out: 'violet',
      hits: 2,
      aoe: true,
      armorBreak: false,
      lifesteal: 5,
      delayCd: 0,
      desc: '全體 22 傷・吸 5 血'
    },
    {
      id: 'kurogane_pierce',
      name: '黑鐵穿雲',
      ap: 2,
      dmg: 25,
      in: 'azure',
      out: 'wild',
      hits: 1,
      aoe: false,
      armorBreak: true,
      lifesteal: 0,
      delayCd: 0,
      desc: '25 傷・破甲・萬用尾'
    }
  ];

  const TALISMANS = [
    {
      id: 'soul_tsuba',
      name: '奪魂刀鐔',
      short: '奪魂',
      desc: '偷來的妖技傷害 +60%'
    },
    {
      id: 'mikiri_eye',
      name: '見切之眼',
      short: '見切眼',
      desc: '完美見切判定時間 +35ms'
    },
    {
      id: 'crimson_seal',
      name: '連閃朱印',
      short: '朱印',
      desc: '單波見切成功達 2 次，追加全體 25 斬擊'
    },
    {
      id: 'blood_moon',
      name: '血月護符',
      short: '血月',
      desc: '體力低於 40% 時，見切多回 8 血且判定 +40ms'
    },
    {
      id: 'mushin_saya',
      name: '無心刀鞘',
      short: '無心',
      desc: '最大氣力 +2（上限 8 點）'
    },
    {
      id: 'onikiri_core',
      name: '鬼切極意',
      short: '極意',
      desc: '打出 3 連以上奧義時，額外獲得 1 招隨機奪技'
    }
  ];

  const ENEMY_TEMPLATES = {
    lantern: {
      key: 'lantern',
      name: '提燈小鬼',
      role: '小妖',
      maxHp: 46,
      atk: 12,
      cd: 2,
      hits: 1,
      hasFeint: false,
      armor: false,
      ringSpeed: 0.92,
      color: '#ff944d',
      steal: {
        id: 'steal_onibi',
        name: '鬼火斬',
        ap: 0,
        dmg: 22,
        in: 'crimson',
        out: 'violet',
        hits: 1,
        aoe: false,
        armorBreak: false,
        lifesteal: 4,
        delayCd: 0,
        stolen: true,
        desc: '0 費奪技・22 傷吸 4 血'
      }
    },
    hone_onna: {
      key: 'hone_onna',
      name: '骨女',
      role: '妖靈',
      maxHp: 62,
      atk: 15,
      cd: 2,
      hits: 1,
      hasFeint: false,
      armor: false,
      ringSpeed: 1.08,
      color: '#d8d0e8',
      steal: {
        id: 'steal_bone_needle',
        name: '亂針連突',
        ap: 0,
        dmg: 24,
        in: 'azure',
        out: 'azure',
        hits: 2,
        aoe: false,
        armorBreak: true,
        lifesteal: 0,
        delayCd: 0,
        stolen: true,
        desc: '0 費奪技・2 段 24 傷破甲'
      }
    },
    kasha: {
      key: 'kasha',
      name: '火車鬼',
      role: '精英',
      maxHp: 96,
      atk: 20,
      cd: 2,
      hits: 1,
      hasFeint: true,
      armor: false,
      ringSpeed: 1.05,
      color: '#ff4b3a',
      steal: {
        id: 'steal_hellwheel',
        name: '業火輪斬',
        ap: 0,
        dmg: 28,
        in: 'wild',
        out: 'crimson',
        hits: 1,
        aoe: true,
        armorBreak: true,
        lifesteal: 0,
        delayCd: 0,
        stolen: true,
        desc: '0 費奪技・全體 28 傷破甲'
      }
    },
    armored_oni: {
      key: 'armored_oni',
      name: '鐵甲武者',
      role: '重甲',
      maxHp: 88,
      atk: 18,
      cd: 3,
      hits: 1,
      hasFeint: false,
      armor: true,
      ringSpeed: 0.88,
      color: '#7da0b8',
      steal: {
        id: 'steal_kabutowari',
        name: '兜割重斬',
        ap: 0,
        dmg: 32,
        in: 'crimson',
        out: 'wild',
        hits: 1,
        aoe: false,
        armorBreak: true,
        lifesteal: 0,
        delayCd: 1,
        stolen: true,
        desc: '0 費奪技・32 傷破甲延遲'
      }
    },
    raiju: {
      key: 'raiju',
      name: '雷獸',
      role: '迅妖',
      maxHp: 68,
      atk: 14,
      cd: 2,
      hits: 1,
      hasFeint: false,
      armor: false,
      ringSpeed: 1.24,
      color: '#5ec8ff',
      steal: {
        id: 'steal_raijin',
        name: '迅雷一閃',
        ap: 0,
        dmg: 25,
        in: 'wild',
        out: 'azure',
        hits: 1,
        aoe: false,
        armorBreak: false,
        lifesteal: 0,
        delayCd: 1,
        stolen: true,
        desc: '0 費奪技・25 傷・延敵 1 回合'
      }
    },
    futakuchi: {
      key: 'futakuchi',
      name: '雙面鬼',
      role: '連擊',
      maxHp: 86,
      atk: 13,
      cd: 2,
      hits: 2,
      hasFeint: false,
      armor: false,
      ringSpeed: 1.06,
      color: '#b76cff',
      steal: {
        id: 'steal_twin_cut',
        name: '雙影絕斬',
        ap: 0,
        dmg: 30,
        in: 'violet',
        out: 'wild',
        hits: 2,
        aoe: false,
        armorBreak: false,
        lifesteal: 6,
        delayCd: 0,
        stolen: true,
        desc: '0 費奪技・2 段 30 傷吸 6 血'
      }
    },
    tengu: {
      key: 'tengu',
      name: '大天狗',
      role: '精英',
      maxHp: 124,
      atk: 16,
      cd: 2,
      hits: 2,
      hasFeint: true,
      armor: false,
      ringSpeed: 1.15,
      color: '#e6b422',
      steal: {
        id: 'steal_storm_cut',
        name: '嵐切裂空',
        ap: 0,
        dmg: 32,
        in: 'wild',
        out: 'wild',
        hits: 1,
        aoe: true,
        armorBreak: false,
        lifesteal: 0,
        delayCd: 1,
        stolen: true,
        desc: '0 費奪技・全體 32 傷延遲'
      }
    },
    shuten: {
      key: 'shuten',
      name: '酒吞童子・鬼王',
      role: '鬼王',
      maxHp: 215,
      atk: 21,
      cd: 2,
      hits: 2,
      hasFeint: true,
      armor: false,
      isBoss: true,
      ringSpeed: 1.1,
      color: '#d93829',
      steal: {
        id: 'steal_oni_lord',
        name: '鬼王破滅斬',
        ap: 0,
        dmg: 44,
        in: 'wild',
        out: 'wild',
        hits: 1,
        aoe: true,
        armorBreak: true,
        lifesteal: 8,
        delayCd: 1,
        stolen: true,
        desc: '0 費極招・44 傷破盾延遲'
      }
    }
  };

  const WAVES = [
    { act: 1, actName: '第1幕・宵闇', enemies: [{ key: 'lantern', initCd: 2 }] },
    { act: 1, actName: '第1幕・宵闇', enemies: [{ key: 'hone_onna', initCd: 2 }, { key: 'lantern', initCd: 3 }] },
    { act: 1, actName: '第1幕・宵闇（精英）', enemies: [{ key: 'kasha', initCd: 2 }] },
    { act: 2, actName: '第2幕・逢魔', enemies: [{ key: 'armored_oni', initCd: 3 }, { key: 'raiju', initCd: 2 }] },
    { act: 2, actName: '第2幕・逢魔', enemies: [{ key: 'futakuchi', initCd: 2 }, { key: 'hone_onna', initCd: 3 }] },
    { act: 2, actName: '第2幕・逢魔（精英）', enemies: [{ key: 'tengu', initCd: 2 }] },
    { act: 3, actName: '第3幕・丑時', enemies: [{ key: 'armored_oni', initCd: 3 }, { key: 'kasha', initCd: 2 }] },
    { act: 3, actName: '第3幕・鬼王降臨', enemies: [{ key: 'shuten', initCd: 2 }] }
  ];

  const STORY_BEATS = {
    0: {
      actTitle: '第一幕・宵闇',
      speaker: '無名浪人・蒼刃',
      line: '「常夜血月不落，百鬼自鳥居湧出……這把《無銘鬼切》雖未開鋒，卻能把見切下來的妖氣吞進刀鞘。先拿這隻提燈小鬼試刀吧。」'
    },
    3: {
      actTitle: '第二幕・逢魔',
      speaker: '妖刀《無銘鬼切》低鳴',
      line: '「前面是逢魔荒原。鐵甲武者皮厚難傷，別硬砍——用連段奧義把牠打暈，或奪取牠的破甲重斬！」'
    },
    6: {
      actTitle: '第三幕・丑時',
      speaker: '無名浪人・蒼刃',
      line: '「丑時三刻已至，鬼門就在眼前。穿過這對護衛，就能斬斷血月背後的源頭。」'
    },
    7: {
      actTitle: '最終決戰・鬼王降臨',
      speaker: '酒吞童子・鬼王',
      line: '「哈哈哈哈！區區人類也敢獨闖鬼門？待我展開鬼氣護盾，看你接不接得住我的三連亂斬！」'
    }
  };

  const TUTORIAL_ENEMY = {
    key: 'lantern',
    name: '木樁提燈妖',
    role: '教學',
    maxHp: 75,
    atk: 8,
    cd: 2,
    hits: 1,
    hasFeint: false,
    armor: false,
    ringSpeed: 0.62,
    color: '#ff944d',
    steal: {
      id: 'steal_onibi',
      name: '鬼火斬',
      ap: 0,
      dmg: 28,
      in: 'violet',
      out: 'crimson',
      hits: 1,
      aoe: false,
      armorBreak: false,
      lifesteal: 4,
      delayCd: 0,
      stolen: true,
      desc: '0 費奪技・28 傷吸 4 血'
    }
  };

  window.OnikiriData = {
    CONNECTORS,
    STARTER_SKILLS,
    DRAFT_SKILLS,
    TALISMANS,
    ENEMY_TEMPLATES,
    WAVES,
    STORY_BEATS,
    TUTORIAL_ENEMY
  };
})();
