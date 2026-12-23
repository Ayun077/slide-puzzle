/**
 * 整副牌：哪一案配哪張牌，只寫在這裡。要換牌就改這張表，順序就是牌的順序。
 * 對照的理由在 docs/games/達爾文牌冊-牌義對照表.md。
 * 花色照當事人為什麼做分：權杖＝急、聖杯＝情、寶劍＝理、錢幣＝捨不得。
 * 案子代號的開頭（w、c、s、p）是做的時候的編號，跟現在的花色無關，存檔會用到，不要改。
 * 要在所有 cases 檔之後載入。
 */
const DECK_SUITS = [{ key: "major" }, { key: "wands" }, { key: "cups" }, { key: "swords" }, { key: "pentacles" }];

const DECK_CASES = {
  major: [
    "lawnchair_flight", // 愚者
    "lemon_bank", // 魔術師
    "storm_ritual", // 女祭司
    "giant_catfish", // 皇后
    "bulletproof_test", // 皇帝
    "invincible_potion", // 教皇
    "starry_roof", // 戀人
    "jato_rocket_car", // 戰車
    "c01_zoo_fence", // 力量
    "w13_paint_room", // 隱者
    "semiauto_roulette", // 命運之輪
    "postage_due", // 正義
    "bungee_stretch", // 倒吊人
    "parachute_camera", // 死神
    "c08_antifreeze_drink", // 節制
    "vending_shake", // 惡魔
    "glass_window", // 高塔
    "s09_train_surfing", // 星星
    "frozen_lake", // 月亮
    "desert_cactus", // 太陽
    "p19_drill_shell", // 審判
    "w17_storm_golf", // 世界
  ],
  wands: [
    "w01_gas_leak", // 權杖王牌
    "c11_glacier_crevasse", // 權杖二
    "w09_dry_ice_bottle", // 權杖三
    "w08_bbq_gasoline", // 權杖四
    "s14_nohands_moto", // 權杖五
    "w02_head_firework", // 權杖六
    "c09_stop_rolling_car", // 權杖七
    "downed_powerline", // 權杖八
    "w16_frozen_tank", // 權杖九
    "w11_pocket_firework", // 權杖十
    "s17_centrifuge_lid", // 權杖侍者
    "w18_jet_bike", // 權杖騎士
    "s20_balloon_wrist", // 權杖皇后
    "s10_woodchipper_bar", // 權杖國王
  ],
  cups: [
    "c10_typhoon_wave", // 聖杯王牌
    "c02_alligator_swim", // 聖杯二
    "c04_train_chicken", // 聖杯三
    "c03_rattlesnake_selfie", // 聖杯四
    "c07_septic_phone", // 聖杯五
    "c06_balcony_pool", // 聖杯六
    "c05_shallow_dive", // 聖杯七
    "c15_scuba_tree", // 聖杯八
    "cliff_selfie", // 聖杯九
    "s03_train_head_out", // 聖杯十
    "s13_umbrella_jump", // 聖杯侍者
    "c12_bison_selfie", // 聖杯騎士
    "c13_winter_river_bet", // 聖杯皇后
    "s07_airbag_seat", // 聖杯國王
  ],
  swords: [
    "s01_gun_hammer", // 寶劍王牌
    "s05_jet_intake_hat", // 寶劍二
    "anvil_grenade", // 寶劍三
    "w10_bathtub_charger", // 寶劍四
    "p02_atm_drag", // 寶劍五
    "p13_train_jump_fare", // 寶劍六
    "p06_chimney_burglar", // 寶劍七
    "s04_elevator_crawl", // 寶劍八
    "gas_station", // 寶劍九
    "s06_saw_own_branch", // 寶劍十
    "s12_barrel_peek", // 寶劍侍者
    "w05_microwave_can", // 寶劍騎士
    "w12_hairdryer_fuel", // 寶劍皇后
    "s02_mower_hedge", // 寶劍國王
  ],
  pentacles: [
    "p01_copper_theft", // 錢幣王牌
    "p08_scrap_boat", // 錢幣二
    "last_pillar", // 錢幣三
    "p16_safe_bed", // 錢幣四
    "p05_train_roof_fare", // 錢幣五
    "p07_roof_sofa", // 錢幣六
    "p03_vacuum_gas", // 錢幣七
    "p20_tailor_coat", // 錢幣八
    "p14_tide_park", // 錢幣九
    "p11_gas_bag", // 錢幣十
    "w15_electric_fishing", // 錢幣侍者
    "p10_tank_valve", // 錢幣騎士
    "cinder_block", // 錢幣皇后
    "w04_uxo_anvil", // 錢幣國王
  ],
};

const MAJOR_NAMES_ZH = "愚者 魔術師 女祭司 皇后 皇帝 教皇 戀人 戰車 力量 隱者 命運之輪 正義 倒吊人 死神 節制 惡魔 高塔 星星 月亮 太陽 審判 世界".split(" ");
const MAJOR_ROMANS = "0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI".split(" ");
const MINOR_NAMES_ZH = "王牌 二 三 四 五 六 七 八 九 十 侍者 騎士 皇后 國王".split(" ");
const MINOR_ROMANS = "A II III IV V VI VII VIII IX X 侍者 騎士 皇后 國王".split(" ");
const SUIT_ZH = { wands: "權杖", cups: "聖杯", swords: "寶劍", pentacles: "錢幣" };

const TAROT_DECK = DECK_SUITS.flatMap(({ key: suit }) =>
  DECK_CASES[suit].map((caseId, i) => {
    const isMajor = suit === "major";
    const card = {
      suit,
      roman: isMajor ? MAJOR_ROMANS[i] : MINOR_ROMANS[i],
      name: isMajor ? MAJOR_NAMES_ZH[i] : SUIT_ZH[suit] + MINOR_NAMES_ZH[i],
      caseId,
    };
    const caseObj = CASES.find((c) => c.id === caseId);
    Object.assign(caseObj.tarot, { suit, roman: card.roman, name: card.name });
    return card;
  })
);
