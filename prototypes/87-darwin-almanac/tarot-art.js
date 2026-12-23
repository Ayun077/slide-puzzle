/**
 * 達爾文檔案館 - 繁複金線版畫塔羅牌面 SVG 模組
 * 零 emoji，採用高密度鎏金雕版線條、網線陰影與古典捲草花邊 (viewBox="0 0 160 200")
 */
const TarotArt = (() => {
  const GOLD = "#e7c873";
  const GOLD_SOFT = "rgba(231, 200, 115, 0.42)";
  const GOLD_FAINT = "rgba(231, 200, 115, 0.2)";
  const GOLD_FILL = "rgba(231, 200, 115, 0.14)";
  const CRIMSON = "#e05252";

  function wrapSVG(inner, extraDefs = "") {
    return `<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <radialGradient id="tarotGlow" cx="50%" cy="46%" r="58%">
          <stop offset="0%" stop-color="rgba(231,200,115,0.22)"/>
          <stop offset="100%" stop-color="rgba(14,16,23,0)"/>
        </radialGradient>
        ${extraDefs}
      </defs>
      <!-- 外框與雙層雕版細線 -->
      <rect x="4" y="4" width="152" height="192" rx="6" stroke="${GOLD_SOFT}" stroke-width="1"/>
      <rect x="9" y="9" width="142" height="182" rx="4" stroke="${GOLD_FAINT}" stroke-width="0.7" stroke-dasharray="2 2.5"/>
      <rect x="13" y="13" width="134" height="174" rx="3" fill="url(#tarotGlow)" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
      <!-- 四角古典捲草花邊 -->
      <path d="M 13 28 Q 13 13 28 13 M 17 24 Q 17 17 24 17" stroke="${GOLD}" stroke-width="1"/>
      <path d="M 147 28 Q 147 13 132 13 M 143 24 Q 143 17 136 17" stroke="${GOLD}" stroke-width="1"/>
      <path d="M 13 172 Q 13 187 28 187 M 17 176 Q 17 183 24 183" stroke="${GOLD}" stroke-width="1"/>
      <path d="M 147 172 Q 147 187 132 187 M 143 176 Q 143 183 136 183" stroke="${GOLD}" stroke-width="1"/>
      <!-- 上下星芒徽章 -->
      <path d="M 80 8 L 82 13 L 87 15 L 82 17 L 80 22 L 78 17 L 73 15 L 78 13 Z" fill="${GOLD}" opacity="0.85"/>
      <path d="M 80 178 L 82 183 L 87 185 L 82 187 L 80 192 L 78 187 L 73 185 L 78 183 Z" fill="${GOLD}" opacity="0.85"/>
      ${inner}
    </svg>`;
  }

  function getCardBackSVG(roman = "I") {
    // 生成 12 個星盤刻度
    let ticks = "";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const x1 = (80 + Math.cos(a) * 43).toFixed(1);
      const y1 = (100 + Math.sin(a) * 43).toFixed(1);
      const x2 = (80 + Math.cos(a) * 49).toFixed(1);
      const y2 = (100 + Math.sin(a) * 49).toFixed(1);
      ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${GOLD}" stroke-width="0.9"/>`;
    }

    return `<svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <rect x="6" y="6" width="148" height="188" rx="6" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
      <rect x="11" y="11" width="138" height="178" rx="4" stroke="${GOLD_FAINT}" stroke-width="0.7" stroke-dasharray="2 2"/>
      <rect x="15" y="15" width="130" height="170" rx="3" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
      <!-- 四角菱紋與斜線 -->
      <path d="M 15 30 L 30 15 M 15 24 L 24 15 M 145 30 L 130 15 M 145 24 L 136 15" stroke="${GOLD}" stroke-width="0.9"/>
      <path d="M 15 170 L 30 185 M 15 176 L 24 185 M 145 170 L 130 185 M 145 176 L 136 185" stroke="${GOLD}" stroke-width="0.9"/>
      <!-- 交錯幾何方框 -->
      <rect x="44" y="64" width="72" height="72" stroke="${GOLD_FAINT}" stroke-width="0.8"/>
      <rect x="44" y="64" width="72" height="72" transform="rotate(45 80 100)" stroke="${GOLD_FAINT}" stroke-width="0.8"/>
      <!-- 天體星盤圓環與刻度 -->
      <circle cx="80" cy="100" r="24" stroke="${GOLD}" stroke-width="1.1"/>
      <g class="back-ring">
        <circle cx="80" cy="100" r="50" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <circle cx="80" cy="100" r="42" stroke="${GOLD}" stroke-width="0.9" stroke-dasharray="1.5 3"/>
        ${ticks}
      </g>
      <!-- 八角星芒 -->
      <path d="M 80 42 L 85 95 L 138 100 L 85 105 L 80 158 L 75 105 L 22 100 L 75 95 Z" stroke="${GOLD}" stroke-width="1" fill="${GOLD_FILL}"/>
      <path d="M 52 72 L 77 97 L 108 72 L 83 100 L 108 128 L 80 103 L 52 128 L 77 100 Z" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
      <circle cx="80" cy="100" r="10" fill="#0e1017" stroke="${GOLD}" stroke-width="1.3"/>
      <!-- 上下新月與星點 -->
      <path d="M 70 31 A 11 11 0 1 0 90 31 A 8.5 8.5 0 1 1 70 31 Z" fill="${GOLD}"/>
      <path d="M 70 169 A 11 11 0 1 1 90 169 A 8.5 8.5 0 1 0 70 169 Z" fill="${GOLD}"/>
      <circle cx="32" cy="52" r="1.4" fill="${GOLD}"/><circle cx="128" cy="52" r="1.4" fill="${GOLD}"/>
      <circle cx="32" cy="148" r="1.4" fill="${GOLD}"/><circle cx="128" cy="148" r="1.4" fill="${GOLD}"/>
      <text x="80" y="103.5" text-anchor="middle" fill="${GOLD}" font-family="Georgia, serif" font-size="9.5" font-weight="bold">${roman}</text>
    </svg>`;
  }

  const ART_MAP = {
    gas_station: () =>
      wrapSVG(`
        <!-- 星夜、新月與放射性星芒 -->
        <path d="M 114 33 A 12 12 0 1 0 132 49 A 9.5 9.5 0 1 1 114 33 Z" fill="${GOLD}"/>
        <path d="M 42 44 L 44 49 L 49 51 L 44 53 L 42 58 L 40 53 L 35 51 L 40 49 Z" fill="${GOLD}"/>
        <circle cx="66" cy="36" r="1.2" fill="${GOLD}"/><circle cx="92" cy="48" r="1" fill="${GOLD}"/>
        <!-- 復古加油機柱與刻線 -->
        <rect x="30" y="88" width="42" height="82" rx="4" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <rect x="35" y="94" width="32" height="22" rx="2" stroke="${GOLD}" stroke-width="1"/>
        <circle cx="44" cy="105" r="5" stroke="${GOLD}" stroke-width="0.9"/>
        <line x1="44" y1="105" x2="47" y2="102" stroke="${CRIMSON}" stroke-width="1.1"/>
        <line x1="53" y1="101" x2="63" y2="101" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <line x1="53" y1="106" x2="63" y2="106" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <line x1="53" y1="111" x2="61" y2="111" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <!-- 機身排線陰影 -->
        <path d="M 35 126 L 67 126 M 35 134 L 67 134 M 35 142 L 67 142 M 35 150 L 67 150 M 35 158 L 67 158" stroke="${GOLD_FAINT}" stroke-width="0.8"/>
        <!-- 雙層盤繞油管 -->
        <path d="M 72 114 Q 90 162 104 124" stroke="${GOLD}" stroke-width="2"/>
        <path d="M 72 118 Q 88 154 100 126" stroke="${GOLD_SOFT}" stroke-width="0.9" stroke-dasharray="2 2"/>
        <!-- 雕花黃銅打火機 -->
        <rect x="97" y="122" width="26" height="48" rx="3" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <line x1="97" y1="138" x2="123" y2="138" stroke="${GOLD}" stroke-width="1"/>
        <rect x="102" y="143" width="16" height="22" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <path d="M 102 148 L 118 160 M 118 148 L 102 160" stroke="${GOLD_FAINT}" stroke-width="0.8"/>
        <!-- 多層火焰與火花放射線 -->
        <path d="M 110 116 C 98 100 104 78 110 62 C 122 78 124 100 110 116 Z" stroke="${GOLD}" stroke-width="1.4" fill="rgba(224,82,82,0.35)"/>
        <path d="M 110 112 C 104 100 107 88 110 76 C 115 88 117 100 110 112 Z" stroke="${GOLD}" stroke-width="0.9" fill="${GOLD_FILL}"/>
        <path d="M 110 56 L 110 46 M 94 66 L 86 58 M 126 66 L 134 58 M 88 86 L 80 84 M 132 86 L 140 84" stroke="${GOLD}" stroke-width="1"/>
      `),

    glass_window: () =>
      wrapSVG(`
        <!-- 摩天大樓多層結構與窗格排線 -->
        <rect x="34" y="42" width="52" height="128" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <path d="M 48 42 L 48 170 M 62 42 L 62 170 M 76 42 L 76 170" stroke="${GOLD_FAINT}" stroke-width="0.7"/>
        <path d="M 34 62 L 86 62 M 34 82 L 86 82 M 34 102 L 86 102 M 34 122 L 86 122 M 34 142 L 86 142 M 34 162 L 86 162" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <!-- 大樓頂端尖塔與星辰 -->
        <path d="M 52 42 L 60 26 L 68 42" stroke="${GOLD}" stroke-width="1.2"/>
        <line x1="60" y1="26" x2="60" y2="18" stroke="${GOLD}" stroke-width="1"/>
        <!-- 24 樓整片脫落傾斜的窗框與反光斜線 -->
        <g transform="translate(110, 96) rotate(24)">
          <rect x="-20" y="-28" width="40" height="56" stroke="${GOLD}" stroke-width="1.6" fill="rgba(231,200,115,0.16)"/>
          <rect x="-16" y="-24" width="32" height="48" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
          <line x1="-16" y1="0" x2="16" y2="0" stroke="${GOLD}" stroke-width="1"/>
          <line x1="0" y1="-24" x2="0" y2="24" stroke="${GOLD}" stroke-width="1"/>
          <path d="M -12 -16 L -4 -8 M 4 -16 L 12 -8 M -12 8 L -4 16" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        </g>
        <!-- 震碎輻射線與墜落軌跡 -->
        <path d="M 86 78 Q 114 76 132 124" stroke="${CRIMSON}" stroke-width="1.4" stroke-dasharray="3 2.5"/>
        <path d="M 86 90 Q 108 94 124 136" stroke="${GOLD_SOFT}" stroke-width="0.9" stroke-dasharray="2 3"/>
        <path d="M 122 142 L 130 162 M 112 148 L 120 168 M 132 146 L 138 160" stroke="${GOLD}" stroke-width="1"/>
        <path d="M 118 38 L 120 44 L 126 46 L 120 48 L 118 54 L 116 48 L 110 46 L 116 44 Z" fill="${GOLD}"/>
      `),

    lawnchair_flight: () =>
      wrapSVG(`
        <!-- 木刻捲曲雲層與遠方客機剪影 -->
        <path d="M 22 154 Q 36 140 54 148 Q 74 132 96 148 Q 118 138 138 154" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
        <path d="M 28 162 Q 52 154 78 162 Q 106 154 132 162" stroke="${GOLD_FAINT}" stroke-width="0.9"/>
        <path d="M 116 42 L 132 42 L 126 38 L 122 42" stroke="${GOLD}" stroke-width="1.1"/>
        <path d="M 28 46 A 9 9 0 1 0 42 56 A 7 7 0 1 1 28 46 Z" fill="${GOLD}"/>
        <!-- 多層交疊的 45 顆氣象氣球群 -->
        <g stroke="${GOLD}" stroke-width="1.1">
          <circle cx="80" cy="38" r="11" fill="${GOLD_FILL}"/>
          <circle cx="62" cy="46" r="10" fill="${GOLD_FILL}"/>
          <circle cx="98" cy="46" r="10" fill="${GOLD_FILL}"/>
          <circle cx="48" cy="60" r="9.5" fill="rgba(224,82,82,0.22)"/>
          <circle cx="112" cy="60" r="9.5" fill="rgba(224,82,82,0.22)"/>
          <circle cx="70" cy="58" r="10.5" fill="${GOLD_FILL}"/>
          <circle cx="90" cy="58" r="10.5" fill="${GOLD_FILL}"/>
          <circle cx="58" cy="74" r="9" fill="${GOLD_FILL}"/>
          <circle cx="80" cy="72" r="9.5" fill="rgba(224,82,82,0.25)"/>
          <circle cx="102" cy="74" r="9" fill="${GOLD_FILL}"/>
        </g>
        <!-- 氣球反光弧線 -->
        <path d="M 76 33 A 6 6 0 0 1 84 33 M 58 42 A 5 5 0 0 1 65 42 M 94 42 A 5 5 0 0 1 101 42" stroke="${GOLD}" stroke-width="0.9"/>
        <!-- 交錯牽引繩束 -->
        <path d="M 80 49 L 80 120 M 62 56 L 78 120 M 98 56 L 82 120 M 48 70 L 76 120 M 112 70 L 84 120 M 58 83 L 77 120 M 102 83 L 83 120" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <!-- 折疊草坪椅細節 -->
        <path d="M 63 118 L 68 144 L 93 144 M 68 144 L 61 168 M 91 144 L 97 168 M 66 130 L 90 130 M 64 156 L 94 156" stroke="${GOLD}" stroke-width="1.6"/>
        <line x1="65" y1="124" x2="88" y2="124" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
      `),

    lemon_bank: () =>
      wrapSVG(`
        <!-- 放射光芒與全視監視器之眼 -->
        <path d="M 80 24 L 80 34 M 58 29 L 64 38 M 102 29 L 96 38 M 40 42 L 48 48 M 120 42 L 112 48" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <path d="M 38 56 Q 80 30 122 56 Q 80 82 38 56 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <circle cx="80" cy="56" r="11" stroke="${GOLD}" stroke-width="1.2"/>
        <circle cx="80" cy="56" r="5" stroke="${GOLD}" stroke-width="1"/>
        <circle cx="80" cy="56" r="2" fill="${CRIMSON}"/>
        <!-- 幾何掃描光束 -->
        <path d="M 80 80 L 44 134 M 80 80 L 116 134 M 80 80 L 62 134 M 80 80 L 98 134" stroke="${GOLD_FAINT}" stroke-width="0.9" stroke-dasharray="2.5 2.5"/>
        <!-- 植物版畫風格檸檬與葉脈 -->
        <ellipse cx="80" cy="116" rx="23" ry="15" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 55 116 Q 51 116 54 112 M 105 116 Q 109 116 106 112" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 80 101 Q 92 88 104 94 Q 94 104 80 101 Z" stroke="${GOLD}" stroke-width="1.1" fill="${GOLD_FILL}"/>
        <circle cx="70" cy="114" r="0.8" fill="${GOLD}"/><circle cx="76" cy="120" r="0.8" fill="${GOLD}"/><circle cx="86" cy="112" r="0.8" fill="${GOLD}"/><circle cx="91" cy="119" r="0.8" fill="${GOLD}"/>
        <!-- 空白拍立得與貼角 -->
        <rect x="60" y="140" width="40" height="36" rx="2" stroke="${GOLD}" stroke-width="1.3" fill="#0e1017"/>
        <rect x="65" y="145" width="30" height="22" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <path d="M 65 151 L 71 145 M 89 145 L 95 151" stroke="${GOLD}" stroke-width="0.9"/>
      `),

    desert_cactus: () =>
      wrapSVG(`
        <!-- 16 道光芒的沙漠烈日 -->
        <circle cx="80" cy="44" r="13" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/>
        <circle cx="80" cy="44" r="7" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <path d="M 80 24 L 80 18 M 80 64 L 80 70 M 60 44 L 54 44 M 100 44 L 106 44 M 66 30 L 61 25 M 94 30 L 99 25 M 66 58 L 61 63 M 94 58 L 99 63" stroke="${GOLD}" stroke-width="1"/>
        <!-- 遠景方山與沙丘層次 -->
        <path d="M 20 152 L 42 134 L 64 134 L 74 152 M 102 152 L 116 138 L 138 152" stroke="${GOLD_FAINT}" stroke-width="1"/>
        <!-- 帶直條稜線的巨人柱仙人掌 -->
        <path d="M 69 168 L 69 74 A 11 11 0 0 1 91 74 L 91 168 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <line x1="75" y1="68" x2="75" y2="168" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <line x1="80" y1="65" x2="80" y2="168" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <line x1="85" y1="68" x2="85" y2="168" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <!-- 左右側臂與稜線 -->
        <path d="M 69 112 L 48 112 A 8 8 0 0 1 40 104 L 40 82 A 7 7 0 0 1 54 82 L 54 99 L 69 99" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <line x1="47" y1="78" x2="47" y2="106" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <path d="M 91 124 L 112 124 A 8 8 0 0 0 120 116 L 120 92 A 7 7 0 0 0 106 92 L 106 111 L 91 111" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <line x1="113" y1="88" x2="113" y2="118" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <!-- 底部紅色閃電裂紋 -->
        <path d="M 68 142 L 83 149 L 72 157 L 91 165" stroke="${CRIMSON}" stroke-width="2"/>
        <path d="M 22 168 Q 80 160 138 168 M 28 175 Q 80 168 132 175" stroke="${GOLD_SOFT}" stroke-width="1"/>
      `),

    cinder_block: () =>
      wrapSVG(`
        <!-- 上方交叉雙頭扳手與應力線 -->
        <path d="M 60 44 L 100 70 M 100 44 L 60 70" stroke="${GOLD}" stroke-width="1.8"/>
        <circle cx="57" cy="42" r="5" stroke="${GOLD}" stroke-width="1.3"/><circle cx="103" cy="42" r="5" stroke="${GOLD}" stroke-width="1.3"/>
        <circle cx="57" cy="72" r="5" stroke="${GOLD}" stroke-width="1.3"/><circle cx="103" cy="72" r="5" stroke="${GOLD}" stroke-width="1.3"/>
        <!-- 復古轎車細節輪廓 -->
        <path d="M 32 114 L 46 90 L 106 90 L 124 114 L 132 114 L 132 132 L 28 132 L 28 114 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 48 112 L 54 95 L 100 95 L 112 112 Z" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <line x1="78" y1="95" x2="78" y2="112" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <circle cx="50" cy="134" r="10.5" stroke="${GOLD}" stroke-width="1.5" fill="#0e1017"/>
        <circle cx="50" cy="134" r="4" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <circle cx="110" cy="134" r="10.5" stroke="${GOLD}" stroke-width="1.5" fill="#0e1017"/>
        <circle cx="110" cy="134" r="4" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <!-- 空心磚與孔洞、碎裂紋 -->
        <rect x="37" y="148" width="26" height="20" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <rect x="41" y="153" width="7" height="10" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <rect x="52" y="153" width="7" height="10" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <rect x="97" y="148" width="26" height="20" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <rect x="101" y="153" width="7" height="10" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <rect x="112" y="153" width="7" height="10" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <path d="M 44 148 L 52 168 M 112 148 L 103 168" stroke="${CRIMSON}" stroke-width="1.5"/>
        <line x1="24" y1="168" x2="136" y2="168" stroke="${GOLD_SOFT}" stroke-width="1"/>
      `),

    postage_due: () =>
      wrapSVG(`
        <!-- 雙層迴旋退件軌道 -->
        <path d="M 38 76 A 44 44 0 1 1 122 76" stroke="${GOLD_SOFT}" stroke-width="1.2" stroke-dasharray="3.5 2.5"/>
        <path d="M 46 76 A 36 36 0 1 1 114 76" stroke="${GOLD_FAINT}" stroke-width="0.9"/>
        <path d="M 38 76 L 31 64 M 38 76 L 50 72" stroke="${GOLD}" stroke-width="1.4"/>
        <!-- 精裝信封與斜線陰影 -->
        <rect x="30" y="88" width="100" height="66" rx="3" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <rect x="34" y="92" width="92" height="58" stroke="${GOLD_FAINT}" stroke-width="0.7"/>
        <path d="M 30 88 L 80 124 L 130 88 M 30 154 L 66 116 M 130 154 L 94 116" stroke="${GOLD}" stroke-width="1.2"/>
        <!-- 郵票齒孔與風景線條 -->
        <rect x="104" y="95" width="18" height="22" stroke="${GOLD}" stroke-width="1" stroke-dasharray="1.8 1.8"/>
        <path d="M 107 112 L 113 103 L 119 112" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <!-- 紅蠟封印章與裂叉 -->
        <circle cx="80" cy="124" r="12" fill="rgba(224,82,82,0.42)" stroke="${GOLD}" stroke-width="1.3"/>
        <circle cx="80" cy="124" r="8" stroke="${GOLD_SOFT}" stroke-width="0.8"/>
        <path d="M 75 119 L 85 129 M 85 119 L 75 129" stroke="${GOLD}" stroke-width="1.3"/>
      `),

    frozen_lake: () =>
      wrapSVG(`
        <!-- 冬夜弦月、遠山與松林輪廓 -->
        <path d="M 40 44 A 12 12 0 1 0 58 60 A 9.5 9.5 0 1 1 40 44 Z" fill="${GOLD}"/>
        <circle cx="116" cy="42" r="1.4" fill="${GOLD}"/><circle cx="102" cy="34" r="1" fill="${GOLD}"/><circle cx="126" cy="54" r="1.1" fill="${GOLD}"/>
        <path d="M 20 128 L 52 98 L 82 128 M 68 128 L 104 102 L 138 128" stroke="${GOLD_FAINT}" stroke-width="1"/>
        <!-- 松樹剪影 -->
        <path d="M 28 128 L 33 110 L 38 128 M 42 128 L 46 114 L 50 128 M 114 128 L 119 112 L 124 128" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <!-- 遠處卡車輪廓 -->
        <path d="M 88 126 L 112 126 L 116 116 L 130 116 L 134 126 L 134 138 L 88 138 Z" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/>
        <circle cx="97" cy="140" r="5" stroke="${GOLD}" stroke-width="1.2" fill="#0e1017"/>
        <circle cx="124" cy="140" r="5" stroke="${GOLD}" stroke-width="1.2" fill="#0e1017"/>
        <!-- 奔跑黃金獵犬與冒煙炸藥 -->
        <path d="M 30 132 Q 24 124 27 118 M 34 136 L 62 136 L 71 124 L 80 126 L 76 138 L 72 152 M 40 136 L 35 152 M 48 136 L 52 150 M 64 136 L 67 150" stroke="${GOLD}" stroke-width="1.6"/>
        <line x1="78" y1="125" x2="90" y2="120" stroke="${CRIMSON}" stroke-width="2.4"/>
        <path d="M 92 119 L 96 114 M 92 119 L 98 121 M 92 119 L 90 113" stroke="${GOLD}" stroke-width="1"/>
        <!-- 冰面反光與裂紋 -->
        <path d="M 20 156 L 140 156 M 54 156 L 40 174 M 92 156 L 110 176 M 74 164 L 84 172" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
      `),

    storm_ritual: () =>
      wrapSVG(`
        <path d="M 32 54 Q 54 36 80 44 Q 106 36 128 54 Q 134 72 114 74 L 46 74 Q 26 72 32 54 Z" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/>
        <path d="M 86 74 L 74 96 L 86 98 L 72 122" stroke="${CRIMSON}" stroke-width="2"/>
        <circle cx="80" cy="126" r="14" stroke="${GOLD}" stroke-width="1.6"/>
        <line x1="80" y1="112" x2="80" y2="174" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 24 174 L 62 146 L 98 146 L 136 174" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
      `),

    giant_catfish: () =>
      wrapSVG(`
        <path d="M 22 142 Q 52 132 80 142 Q 108 152 138 142" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
        <path d="M 22 154 Q 52 144 80 154 Q 108 164 138 154" stroke="${GOLD_FAINT}" stroke-width="1"/>
        <path d="M 38 106 Q 62 82 104 94 Q 124 102 126 112 Q 116 124 92 126 Q 58 128 38 106 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 38 106 L 24 94 L 28 108 L 22 118 Z" stroke="${GOLD}" stroke-width="1.2"/>
        <path d="M 118 108 Q 130 116 134 124 M 114 114 Q 124 122 126 130" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <path d="M 110 92 Q 94 64 78 44" stroke="${CRIMSON}" stroke-width="1.4" stroke-dasharray="3 2"/>
        <circle cx="78" cy="42" r="5" stroke="${GOLD}" stroke-width="1.2"/>
      `),

    bulletproof_test: () =>
      wrapSVG(`
        <path d="M 52 44 L 64 44 L 68 58 L 92 58 L 96 44 L 108 44 L 116 74 L 108 88 L 108 150 L 52 150 L 52 88 L 44 74 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <rect x="62" y="78" width="36" height="54" stroke="${GOLD_SOFT}" stroke-width="1" stroke-dasharray="2 2"/>
        <circle cx="80" cy="102" r="14" stroke="${CRIMSON}" stroke-width="1.4"/>
        <circle cx="80" cy="102" r="5" stroke="${GOLD}" stroke-width="1.2"/>
        <path d="M 80 82 L 80 122 M 60 102 L 100 102" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <path d="M 28 102 L 48 102" stroke="${CRIMSON}" stroke-width="2" stroke-dasharray="3 2"/>
      `),

    invincible_potion: () =>
      wrapSVG(`
        <path d="M 70 42 L 90 42 L 87 64 Q 108 78 108 104 A 28 28 0 1 1 52 104 Q 52 78 73 64 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 56 106 Q 80 98 104 106" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
        <path d="M 80 30 L 80 18 M 68 28 L 62 20 M 92 28 L 98 20" stroke="${GOLD}" stroke-width="1.1"/>
        <path d="M 46 150 L 114 150" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <path d="M 32 104 L 48 104 M 112 104 L 128 104" stroke="${CRIMSON}" stroke-width="1.8" stroke-dasharray="3 2"/>
      `),

    starry_roof: () =>
      wrapSVG(`
        <circle cx="52" cy="52" r="1.6" fill="${GOLD}"/><circle cx="108" cy="46" r="1.8" fill="${GOLD}"/><circle cx="84" cy="36" r="1.4" fill="${GOLD}"/>
        <path d="M 118 42 A 10 10 0 1 0 130 56 A 8 8 0 1 1 118 42 Z" fill="${GOLD}"/>
        <path d="M 24 148 L 80 86 L 136 148" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <line x1="36" y1="136" x2="124" y2="136" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <line x1="48" y1="122" x2="112" y2="122" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <path d="M 122 132 Q 134 146 132 168" stroke="${CRIMSON}" stroke-width="1.5" stroke-dasharray="3 2"/>
      `),

    downed_powerline: () =>
      wrapSVG(`
        <path d="M 46 168 L 56 44 M 56 44 L 66 168 M 40 64 L 72 64 M 44 82 L 68 82" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 72 64 Q 100 116 134 152" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 116 144 L 126 136 L 122 150 L 136 144" stroke="${CRIMSON}" stroke-width="1.8"/>
        <line x1="24" y1="168" x2="136" y2="168" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
        <path d="M 96 168 Q 112 158 130 168" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
      `),

    semiauto_roulette: () =>
      wrapSVG(`
        <circle cx="80" cy="72" r="24" stroke="${GOLD_SOFT}" stroke-width="1.2" stroke-dasharray="3 3"/>
        <path d="M 42 86 L 116 86 L 116 102 L 74 102 L 66 142 L 46 142 L 54 102 L 42 102 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <circle cx="72" cy="108" r="5" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <path d="M 120 94 L 136 94" stroke="${CRIMSON}" stroke-width="2" stroke-dasharray="3 2"/>
        <text x="80" y="76" text-anchor="middle" fill="${CRIMSON}" font-size="11" font-family="serif" font-weight="700">100%</text>
      `),

    anvil_grenade: () =>
      wrapSVG(`
        <ellipse cx="80" cy="116" rx="22" ry="28" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 62 104 L 98 104 M 60 118 L 100 118 M 64 132 L 96 132 M 80 88 L 80 144" stroke="${GOLD_SOFT}" stroke-width="0.9"/>
        <rect x="72" y="78" width="16" height="10" stroke="${GOLD}" stroke-width="1.3"/>
        <circle cx="94" cy="80" r="6" stroke="${CRIMSON}" stroke-width="1.3"/>
        <path d="M 50 48 L 84 48 L 84 62 L 50 62 Z M 84 55 L 122 42" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 52 154 L 108 154" stroke="${GOLD_SOFT}" stroke-width="1"/>
      `),

    bungee_stretch: () =>
      wrapSVG(`
        <path d="M 24 62 L 136 62 M 34 62 L 34 86 M 126 62 L 126 86 M 34 74 L 126 74" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 80 62 Q 72 86 80 110 Q 88 134 80 156" stroke="${GOLD}" stroke-width="1.6"/>
        <circle cx="80" cy="160" r="6" stroke="${CRIMSON}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 24 168 L 136 168" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 104 68 L 104 162" stroke="${GOLD_FAINT}" stroke-width="0.9" stroke-dasharray="2 2"/>
      `),

    parachute_camera: () =>
      wrapSVG(`
        <rect x="54" y="48" width="44" height="30" rx="3" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <circle cx="76" cy="63" r="8" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 98 56 L 112 48 L 112 78 L 98 70 Z" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 62 118 Q 80 100 98 118" stroke="${GOLD_SOFT}" stroke-width="1.2" stroke-dasharray="3 2"/>
        <path d="M 80 120 L 80 162" stroke="${CRIMSON}" stroke-width="1.6" stroke-dasharray="3 3"/>
        <circle cx="80" cy="126" r="5" stroke="${GOLD}" stroke-width="1.3"/>
      `),

    vending_shake: () =>
      wrapSVG(`
        <g transform="rotate(-14 66 156)">
          <rect x="54" y="54" width="52" height="102" rx="3" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
          <rect x="62" y="64" width="36" height="44" stroke="${GOLD_SOFT}" stroke-width="1"/>
          <rect x="64" y="130" width="32" height="14" stroke="${GOLD}" stroke-width="1.1"/>
        </g>
        <path d="M 38 66 L 48 56 M 34 80 L 46 74" stroke="${CRIMSON}" stroke-width="1.4"/>
        <line x1="24" y1="164" x2="136" y2="164" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
      `),

    cliff_selfie: () =>
      wrapSVG(`
        <path d="M 24 128 L 88 128 L 96 172 L 24 172 Z" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <rect x="76" y="74" width="16" height="26" rx="2" stroke="${GOLD}" stroke-width="1.4"/>
        <line x1="68" y1="106" x2="84" y2="90" stroke="${GOLD}" stroke-width="1.4"/>
        <circle cx="64" cy="108" r="5" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 96 124 Q 116 130 124 166" stroke="${CRIMSON}" stroke-width="1.5" stroke-dasharray="3 2"/>
      `),

    last_pillar: () =>
      wrapSVG(`
        <rect x="26" y="42" width="108" height="20" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <rect x="70" y="62" width="20" height="94" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 66 106 L 94 114 M 68 118 L 92 110" stroke="${CRIMSON}" stroke-width="1.8"/>
        <path d="M 38 66 L 38 82 M 122 66 L 122 82" stroke="${GOLD_SOFT}" stroke-width="1" stroke-dasharray="2 2"/>
        <line x1="24" y1="158" x2="136" y2="158" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
      `),

    jato_rocket_car: () =>
      wrapSVG(`
        <path d="M 32 132 L 46 112 L 106 112 L 126 132 L 132 132 L 132 148 L 28 148 L 28 132 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <circle cx="50" cy="150" r="9" stroke="${GOLD}" stroke-width="1.4" fill="#0e1017"/>
        <circle cx="110" cy="150" r="9" stroke="${GOLD}" stroke-width="1.4" fill="#0e1017"/>
        <rect x="56" y="96" width="44" height="14" rx="4" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 56 103 L 22 95 L 34 103 L 20 111 Z" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.35)"/>
        <line x1="24" y1="164" x2="136" y2="164" stroke="${GOLD_SOFT}" stroke-width="1"/>
      `),

    w01_gas_leak: () =>
      wrapSVG(`
        <path d="M 30 92 L 104 92 L 104 128 L 128 128" stroke="${GOLD}" stroke-width="1.8"/>
        <circle cx="70" cy="92" r="9" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/>
        <path d="M 64 92 L 76 92" stroke="${GOLD}" stroke-width="1.2"/>
        <path d="M 94 134 Q 88 122 96 112 Q 104 122 94 134 Z" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.3)"/>
        <rect x="86" y="138" width="16" height="24" rx="2" stroke="${GOLD}" stroke-width="1.3"/>
      `),

    w02_head_firework: () =>
      wrapSVG(`
        <circle cx="80" cy="136" r="14" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <rect x="72" y="76" width="16" height="44" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 80 72 L 80 42 M 80 42 L 62 32 M 80 42 L 98 32 M 80 42 L 66 56 M 80 42 L 94 56" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 60 156 Q 80 150 100 156" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
      `),

    w04_uxo_anvil: () =>
      wrapSVG(`
        <path d="M 42 126 Q 42 104 72 104 L 116 104 L 126 116 L 116 128 L 72 128 Q 42 128 42 126 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 100 104 L 100 128 M 56 106 L 56 126" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <path d="M 62 56 L 94 56 L 94 70 L 62 70 Z M 94 63 L 128 48" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 76 82 L 82 96 M 88 86 L 80 96 M 70 90 L 80 96" stroke="${CRIMSON}" stroke-width="1.6"/>
      `),

    w05_microwave_can: () =>
      wrapSVG(`
        <rect x="30" y="66" width="100" height="72" rx="4" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <rect x="38" y="74" width="64" height="56" rx="2" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
        <rect x="56" y="88" width="28" height="32" rx="2" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 110 82 L 120 82 M 110 96 L 120 96 M 115 112 A 5 5 0 1 1 114.9 112" stroke="${GOLD}" stroke-width="1.2"/>
        <path d="M 48 80 L 60 92 M 92 80 L 80 92 M 70 72 L 70 84" stroke="${CRIMSON}" stroke-width="1.6"/>
      `),

    w08_bbq_gasoline: () =>
      wrapSVG(`
        <path d="M 42 122 L 118 122 L 104 146 L 56 146 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <line x1="60" y1="146" x2="52" y2="170" stroke="${GOLD}" stroke-width="1.4"/>
        <line x1="100" y1="146" x2="108" y2="170" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 102 52 L 126 52 L 126 84 L 102 84 Z" stroke="${GOLD}" stroke-width="1.4" transform="rotate(-32 114 68)"/>
        <path d="M 94 78 Q 84 96 80 120" stroke="${CRIMSON}" stroke-width="2" stroke-dasharray="3 2"/>
        <path d="M 66 122 Q 74 96 82 110 Q 90 92 96 122" stroke="${CRIMSON}" stroke-width="1.6"/>
      `),

    w09_dry_ice_bottle: () =>
      wrapSVG(`
        <path d="M 70 46 L 90 46 L 90 60 Q 106 72 106 102 L 106 148 Q 106 156 96 156 L 64 156 Q 54 156 54 148 L 54 102 Q 54 72 70 60 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 44 90 L 54 96 M 116 90 L 106 96 M 44 124 L 54 118 M 116 124 L 106 118" stroke="${CRIMSON}" stroke-width="1.5"/>
        <circle cx="72" cy="134" r="5" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <circle cx="88" cy="126" r="6" stroke="${GOLD_SOFT}" stroke-width="1"/>
      `),

    w10_bathtub_charger: () =>
      wrapSVG(`
        <path d="M 28 112 L 132 112 L 122 152 L 38 152 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 36 122 Q 80 116 124 122" stroke="${GOLD_SOFT}" stroke-width="1"/>
        <rect x="64" y="64" width="32" height="20" rx="2" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 80 84 L 80 112" stroke="${CRIMSON}" stroke-width="1.8" stroke-dasharray="3 2"/>
        <path d="M 68 130 L 76 122 L 72 136 L 84 126" stroke="${CRIMSON}" stroke-width="1.5"/>
      `),

    w11_pocket_firework: () =>
      wrapSVG(`
        <path d="M 42 56 L 118 56 L 112 158 L 86 158 L 80 104 L 74 158 L 48 158 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 54 74 Q 68 88 54 102" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
        <rect x="92" y="64" width="12" height="28" stroke="${GOLD}" stroke-width="1.3" transform="rotate(14 98 78)"/>
        <path d="M 104 54 L 114 44 M 108 62 L 122 58 M 96 48 L 98 36" stroke="${CRIMSON}" stroke-width="1.6"/>
      `),

    w12_hairdryer_fuel: () =>
      wrapSVG(`
        <path d="M 40 68 L 96 68 L 110 76 L 110 90 L 96 98 L 62 98 L 54 132 L 40 132 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 114 78 L 132 74 M 114 84 L 134 84 M 114 90 L 132 94" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 32 148 L 128 148" stroke="${GOLD}" stroke-width="1.8"/>
        <circle cx="116" cy="148" r="8" stroke="${CRIMSON}" stroke-width="1.4" stroke-dasharray="2 2"/>
      `),

    w13_paint_room: () =>
      wrapSVG(`
        <rect x="44" y="66" width="72" height="92" stroke="${GOLD_SOFT}" stroke-width="1.2" fill="${GOLD_FILL}"/>
        <rect x="56" y="106" width="22" height="28" stroke="${GOLD}" stroke-width="1.3"/>
        <rect x="84" y="106" width="22" height="28" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 80 78 Q 72 64 80 50 Q 88 64 80 78 Z" stroke="${CRIMSON}" stroke-width="1.7" fill="rgba(224,82,82,0.35)"/>
        <circle cx="80" cy="68" r="24" stroke="${GOLD_FAINT}" stroke-width="1" stroke-dasharray="3 3"/>
      `),

    w15_electric_fishing: () =>
      wrapSVG(`
        <path d="M 24 134 Q 52 126 80 134 Q 108 142 136 134" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
        <path d="M 24 148 Q 52 140 80 148 Q 108 156 136 148" stroke="${GOLD_FAINT}" stroke-width="1"/>
        <line x1="54" y1="54" x2="104" y2="128" stroke="${GOLD}" stroke-width="1.8"/>
        <circle cx="108" cy="134" r="10" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 70 84 L 62 100 L 72 102 L 62 120" stroke="${CRIMSON}" stroke-width="1.8"/>
      `),

    w16_frozen_tank: () =>
      wrapSVG(`
        <rect x="38" y="68" width="84" height="44" rx="5" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 50 68 L 56 60 L 66 60 L 66 68" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 56 154 Q 68 122 80 140 Q 90 116 104 154 Z" stroke="${CRIMSON}" stroke-width="1.7" fill="rgba(224,82,82,0.35)"/>
        <line x1="34" y1="156" x2="126" y2="156" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
      `),

    w17_storm_golf: () =>
      wrapSVG(`
        <path d="M 34 52 Q 56 38 80 46 Q 104 38 126 52 Q 130 68 110 70 L 50 70 Q 30 68 34 52 Z" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/>
        <path d="M 88 70 L 76 92 L 88 94 L 78 112" stroke="${CRIMSON}" stroke-width="1.8"/>
        <line x1="78" y1="112" x2="54" y2="158" stroke="${GOLD}" stroke-width="1.8"/>
        <path d="M 54 158 L 66 158 L 68 152" stroke="${GOLD}" stroke-width="2"/>
        <circle cx="102" cy="158" r="5" stroke="${GOLD}" stroke-width="1.2"/>
      `),

    w18_jet_bike: () =>
      wrapSVG(`
        <circle cx="50" cy="138" r="18" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="114" cy="138" r="18" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 50 138 L 76 110 L 104 110 L 114 138 M 76 110 L 82 138 L 50 138 M 104 110 L 100 94 L 112 94" stroke="${GOLD}" stroke-width="1.4"/>
        <rect x="34" y="100" width="26" height="10" rx="2" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/>
        <path d="M 34 105 L 14 99 L 22 105 L 14 111 Z" stroke="${CRIMSON}" stroke-width="1.5" fill="rgba(224,82,82,0.35)"/>
      `),

    // ====== Minor Arcana: 聖杯・水 (14 案) ======
    c01_zoo_fence: () =>
      wrapSVG(`
        <path d="M 28 70 L 28 166 M 56 70 L 56 166 M 108 70 L 108 166 M 136 70 L 136 166" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
        <path d="M 20 92 L 144 92 M 20 144 L 144 144" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="82" cy="108" r="24" stroke="${GOLD}" stroke-width="1.6" stroke-dasharray="4 3" fill="${GOLD_FILL}"/>
        <circle cx="82" cy="108" r="15" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="76" cy="105" r="2" fill="${CRIMSON}"/>
        <circle cx="88" cy="105" r="2" fill="${CRIMSON}"/>
        <path d="M 76 116 L 82 112 L 88 116" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 54 62 Q 70 74 82 86" stroke="${CRIMSON}" stroke-width="1.8"/>
      `),

    c02_alligator_swim: () =>
      wrapSVG(`
        <path d="M 20 124 Q 42 116 64 124 T 108 124 T 144 124" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
        <path d="M 24 144 Q 52 136 82 144 T 140 144" stroke="${GOLD_FAINT}" stroke-width="1.1"/>
        <path d="M 38 118 L 62 114 L 78 106 L 94 114 L 126 118" stroke="${GOLD}" stroke-width="1.7" fill="${GOLD_FILL}"/>
        <path d="M 70 112 L 74 108 L 78 112 M 96 116 L 100 112 L 104 116" stroke="${GOLD}" stroke-width="1.2"/>
        <circle cx="84" cy="109" r="2.2" fill="${CRIMSON}"/>
        <path d="M 48 64 L 116 64 L 108 86 L 56 86 Z" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/>
        <path d="M 82 86 L 82 102" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
      `),

    c03_rattlesnake_selfie: () =>
      wrapSVG(`
        <path d="M 52 152 Q 36 134 60 120 Q 98 102 68 82 Q 48 68 74 56 Q 94 48 92 64" stroke="${GOLD}" stroke-width="2" fill="none"/>
        <path d="M 92 64 L 102 60 L 96 70 Z" stroke="${CRIMSON}" stroke-width="1.5" fill="rgba(224,82,82,0.3)"/>
        <path d="M 102 62 L 112 58 M 102 62 L 110 66" stroke="${CRIMSON}" stroke-width="1.2"/>
        <ellipse cx="48" cy="154" rx="4" ry="3" stroke="${GOLD}" stroke-width="1.2"/>
        <ellipse cx="40" cy="156" rx="4" ry="3" stroke="${GOLD}" stroke-width="1.2"/>
        <ellipse cx="32" cy="156" rx="3.5" ry="2.5" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
        <rect x="114" y="96" width="22" height="38" rx="3" stroke="${GOLD_SOFT}" stroke-width="1.3" fill="${GOLD_FILL}"/>
      `),

    c04_train_chicken: () =>
      wrapSVG(`
        <path d="M 28 166 L 68 84 M 136 166 L 96 84" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 58 106 L 106 106 M 50 122 L 114 122 M 40 140 L 124 140 M 30 158 L 134 158" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
        <rect x="64" y="54" width="36" height="32" rx="4" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="82" cy="70" r="7" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.28)"/>
        <path d="M 82 114 L 82 132 M 74 120 L 90 120" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="82" cy="108" r="5" stroke="${GOLD}" stroke-width="1.4"/>
      `),

    c05_shallow_dive: () =>
      wrapSVG(`
        <path d="M 22 52 L 54 52 L 54 126 L 22 126" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 22 138 Q 52 130 82 138 T 142 138" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 78 156 L 98 142 L 122 146 L 134 162 Z" stroke="${CRIMSON}" stroke-width="1.5" fill="rgba(224,82,82,0.22)"/>
        <path d="M 72 68 Q 92 84 96 122" stroke="${GOLD_SOFT}" stroke-width="1.4" stroke-dasharray="4 3"/>
        <circle cx="70" cy="64" r="5" stroke="${GOLD}" stroke-width="1.3"/>
      `),

    c06_balcony_pool: () =>
      wrapSVG(`
        <path d="M 22 48 L 62 48 L 62 72 L 22 72" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 30 48 L 30 34 M 42 48 L 42 34 M 54 48 L 54 34 M 24 34 L 62 34" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
        <ellipse cx="106" cy="156" rx="28" ry="8" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <ellipse cx="106" cy="152" rx="24" ry="5" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
        <path d="M 64 46 Q 94 78 102 142" stroke="${CRIMSON}" stroke-width="1.5" stroke-dasharray="4 4"/>
      `),

    c07_septic_phone: () =>
      wrapSVG(`
        <ellipse cx="82" cy="68" rx="40" ry="12" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 42 68 L 42 152 Q 82 164 122 152 L 122 68" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
        <path d="M 72 78 L 72 146 M 92 78 L 92 146 M 72 96 L 92 96 M 72 116 L 92 116 M 72 136 L 92 136" stroke="${GOLD_FAINT}" stroke-width="1.2"/>
        <rect x="75" y="138" width="14" height="20" rx="2" stroke="${CRIMSON}" stroke-width="1.4" fill="rgba(224,82,82,0.25)"/>
        <path d="M 62 50 Q 68 42 62 34 M 82 48 Q 88 40 82 32 M 102 50 Q 108 42 102 34" stroke="${CRIMSON}" stroke-width="1.3"/>
      `),

    c08_antifreeze_drink: () =>
      wrapSVG(`
        <path d="M 70 42 L 94 42 L 94 56 L 106 72 L 106 154 Q 106 162 98 162 L 66 162 Q 58 162 58 154 L 58 72 L 70 56 Z" stroke="${GOLD}" stroke-width="1.7" fill="${GOLD_FILL}"/>
        <path d="M 58 104 Q 82 98 106 104 L 106 154 L 58 154 Z" stroke="${GOLD_SOFT}" stroke-width="1.3" fill="rgba(224,82,82,0.2)"/>
        <path d="M 72 120 L 92 140 M 92 120 L 72 140" stroke="${CRIMSON}" stroke-width="1.8"/>
        <circle cx="82" cy="84" r="4" stroke="${GOLD}" stroke-width="1.2"/>
      `),

    c09_stop_rolling_car: () =>
      wrapSVG(`
        <path d="M 18 118 L 146 156" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 38 112 L 52 86 L 94 94 L 108 118 L 108 134 L 38 118 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="52" cy="126" r="10" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="94" cy="138" r="10" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="122" cy="116" r="6" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 122 122 L 122 146 M 110 128 L 122 128" stroke="${CRIMSON}" stroke-width="1.8"/>
      `),

    c10_typhoon_wave: () =>
      wrapSVG(`
        <path d="M 22 148 Q 48 148 54 110 Q 62 60 104 54 Q 134 50 132 82 Q 128 96 112 92 Q 124 114 142 128" stroke="${GOLD}" stroke-width="1.8" fill="none"/>
        <path d="M 34 156 L 50 134 L 66 156 Z M 62 156 L 78 134 L 94 156 Z M 90 156 L 106 134 L 122 156 Z" stroke="${GOLD_SOFT}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <circle cx="78" cy="118" r="4.5" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 78 122 L 78 134" stroke="${CRIMSON}" stroke-width="1.6"/>
      `),

    c11_glacier_crevasse: () =>
      wrapSVG(`
        <path d="M 18 76 L 68 76 L 82 168 M 146 76 L 96 76 L 82 168" stroke="${GOLD}" stroke-width="1.7" fill="${GOLD_FILL}"/>
        <path d="M 62 76 Q 82 72 102 76" stroke="${CRIMSON}" stroke-width="1.5" stroke-dasharray="3 3"/>
        <path d="M 52 98 L 72 114 M 112 96 L 92 118 M 74 134 L 88 148" stroke="${GOLD_FAINT}" stroke-width="1.2"/>
        <path d="M 82 54 L 82 68 M 76 62 L 82 68 L 88 62" stroke="${CRIMSON}" stroke-width="1.4"/>
      `),

    c12_bison_selfie: () =>
      wrapSVG(`
        <path d="M 36 134 L 36 96 Q 48 64 84 68 Q 112 72 120 96 L 120 134" stroke="${GOLD}" stroke-width="1.8" fill="${GOLD_FILL}"/>
        <path d="M 110 78 Q 126 66 124 54 M 96 74 Q 108 60 102 50" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 46 134 L 46 156 M 62 134 L 62 156 M 98 134 L 98 156 M 114 134 L 114 156" stroke="${GOLD}" stroke-width="1.6"/>
        <circle cx="106" cy="96" r="2.2" fill="${CRIMSON}"/>
        <rect x="130" y="108" width="14" height="24" rx="2" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
      `),

    c13_winter_river_bet: () =>
      wrapSVG(`
        <path d="M 20 110 L 58 110 L 48 126 L 20 126 M 144 110 L 106 110 L 116 126 L 144 126" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 54 120 Q 82 114 110 120 M 46 138 Q 82 132 118 138" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
        <path d="M 82 48 L 82 92 M 63 59 L 101 81 M 101 59 L 63 81" stroke="${GOLD}" stroke-width="1.4"/>
        <circle cx="82" cy="126" r="6" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.22)"/>
      `),

    c15_scuba_tree: () =>
      wrapSVG(`
        <path d="M 82 34 L 82 50 M 38 40 L 126 40" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 82 50 L 72 82 M 82 50 L 92 82" stroke="${GOLD_SOFT}" stroke-width="1.1"/>
        <path d="M 64 82 L 100 82 L 94 116 L 70 116 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 82 126 L 62 162 L 102 162 Z" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
        <circle cx="82" cy="136" r="5" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 74 146 L 90 146 L 86 158 L 78 158 Z" stroke="${CRIMSON}" stroke-width="1.3"/>
      `),

    // ====== Minor Arcana: 寶劍・風 (14 案) ======
    s01_gun_hammer: () =>
      wrapSVG(`
        <path d="M 46 82 L 112 82 L 112 96 L 64 96 L 56 124 L 40 124 L 46 82 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="96" cy="138" r="22" stroke="${GOLD_SOFT}" stroke-width="1.5"/>
        <circle cx="96" cy="138" r="10" stroke="${GOLD_FAINT}" stroke-width="1.2"/>
        <path d="M 116 89 L 134 89" stroke="${CRIMSON}" stroke-width="1.8" stroke-dasharray="3 2"/>
        <path d="M 122 80 L 132 74 M 122 98 L 132 104" stroke="${CRIMSON}" stroke-width="1.3"/>
      `),

    s02_mower_hedge: () =>
      wrapSVG(`
        <path d="M 28 118 Q 40 94 64 98 Q 88 92 108 100 Q 130 96 138 122 L 138 158 L 28 158 Z" stroke="${GOLD_SOFT}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <rect x="48" y="64" width="66" height="18" rx="3" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="56" cy="84" r="7" stroke="${GOLD}" stroke-width="1.3"/>
        <circle cx="106" cy="84" r="7" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 52 88 L 110 88" stroke="${CRIMSON}" stroke-width="2" stroke-dasharray="5 3"/>
      `),

    s03_train_head_out: () =>
      wrapSVG(`
        <rect x="26" y="76" width="84" height="72" rx="4" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <rect x="44" y="90" width="44" height="28" rx="2" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
        <circle cx="118" cy="96" r="9" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.22)"/>
        <path d="M 136 42 L 136 164" stroke="${GOLD}" stroke-width="2.2"/>
        <path d="M 126 56 L 146 56" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
      `),

    s04_elevator_crawl: () =>
      wrapSVG(`
        <rect x="44" y="42" width="76" height="122" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
        <path d="M 44 108 L 120 108 M 44 58 L 120 58" stroke="${GOLD}" stroke-width="1.6"/>
        <rect x="52" y="58" width="60" height="50" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <path d="M 82 108 L 82 138 M 68 122 L 96 122" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 82 42 L 82 28 M 76 34 L 82 28 L 88 34" stroke="${CRIMSON}" stroke-width="1.4"/>
      `),

    s05_jet_intake_hat: () =>
      wrapSVG(`
        <circle cx="62" cy="94" r="32" stroke="${GOLD}" stroke-width="1.8" fill="${GOLD_FILL}"/>
        <circle cx="62" cy="94" r="10" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 62 62 L 62 84 M 62 104 L 62 126 M 30 94 L 52 94 M 72 94 L 94 94 M 40 72 L 55 87 M 69 101 L 84 116" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
        <path d="M 96 94 Q 124 88 136 116" stroke="${CRIMSON}" stroke-width="1.6" stroke-dasharray="4 3"/>
        <path d="M 116 144 Q 128 134 140 144 Z" stroke="${GOLD}" stroke-width="1.4" fill="${GOLD_FILL}"/>
      `),

    s06_saw_own_branch: () =>
      wrapSVG(`
        <path d="M 32 44 L 32 162 M 32 92 L 136 92" stroke="${GOLD}" stroke-width="2"/>
        <path d="M 74 84 L 74 102" stroke="${CRIMSON}" stroke-width="2"/>
        <circle cx="104" cy="70" r="7" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 104 77 L 104 92 M 92 84 L 114 84" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 104 114 L 104 146 M 98 138 L 104 146 L 110 138" stroke="${CRIMSON}" stroke-width="1.5"/>
      `),

    s07_airbag_seat: () =>
      wrapSVG(`
        <rect x="48" y="128" width="68" height="24" rx="3" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <ellipse cx="82" cy="98" rx="32" ry="22" stroke="${CRIMSON}" stroke-width="1.7" fill="rgba(224,82,82,0.22)"/>
        <path d="M 82 42 L 82 68 M 74 52 L 82 42 L 90 52" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 60 152 L 42 162 M 104 152 L 122 162" stroke="${GOLD_SOFT}" stroke-width="1.2"/>
      `),

    s09_train_surfing: () =>
      wrapSVG(`
        <rect x="34" y="114" width="96" height="44" rx="3" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="82" cy="84" r="6" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 82 90 L 82 114 M 66 98 L 98 98" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 18 58 L 146 58 L 146 72 L 18 72 Z" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.24)"/>
      `),

    s10_woodchipper_bar: () =>
      wrapSVG(`
        <path d="M 30 92 L 96 92 L 114 68 L 136 68 L 124 114 L 124 146 L 30 146 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="72" cy="118" r="14" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 72 104 L 72 132 M 58 118 L 86 118" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
        <path d="M 142 54 L 84 112" stroke="${CRIMSON}" stroke-width="2"/>
        <path d="M 122 84 L 106 100" stroke="${CRIMSON}" stroke-width="1.4" stroke-dasharray="3 2"/>
      `),

    s12_barrel_peek: () =>
      wrapSVG(`
        <circle cx="54" cy="98" r="24" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="54" cy="98" r="8" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 94 90 L 140 84 L 140 112 L 94 106 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <ellipse cx="94" cy="98" rx="5" ry="8" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 78 98 L 90 98" stroke="${CRIMSON}" stroke-width="1.4" stroke-dasharray="2 2"/>
      `),

    s13_umbrella_jump: () =>
      wrapSVG(`
        <path d="M 42 82 Q 82 48 122 82 Q 102 74 82 82 Q 62 74 42 82 Z" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.2)"/>
        <path d="M 82 64 L 82 118 Q 82 126 74 126" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 22 152 L 142 152" stroke="${GOLD_SOFT}" stroke-width="1.5"/>
        <path d="M 82 128 L 82 146 M 76 140 L 82 146 L 88 140" stroke="${CRIMSON}" stroke-width="1.4"/>
      `),

    s14_nohands_moto: () =>
      wrapSVG(`
        <circle cx="46" cy="138" r="18" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="118" cy="138" r="18" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 46 138 L 76 112 L 106 112 L 118 138 M 106 112 L 112 90" stroke="${GOLD}" stroke-width="1.5"/>
        <circle cx="78" cy="76" r="7" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 78 83 L 78 110 M 54 90 L 102 90" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 18 158 L 146 158" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
      `),

    s17_centrifuge_lid: () =>
      wrapSVG(`
        <path d="M 42 96 L 122 96 L 128 148 L 36 148 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 42 94 L 114 68" stroke="${CRIMSON}" stroke-width="1.8"/>
        <circle cx="82" cy="122" r="14" stroke="${GOLD_SOFT}" stroke-width="1.4" stroke-dasharray="4 3"/>
        <path d="M 82 78 L 68 50 M 82 78 L 96 50 M 82 78 L 82 42" stroke="${CRIMSON}" stroke-width="1.5" stroke-dasharray="3 3"/>
      `),

    s20_balloon_wrist: () =>
      wrapSVG(`
        <path d="M 52 54 Q 52 28 82 28 Q 112 28 112 54 Q 112 80 82 92 Q 52 80 52 54 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <rect x="74" y="98" width="16" height="12" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 82 110 Q 92 128 78 148" stroke="${CRIMSON}" stroke-width="1.6"/>
        <circle cx="78" cy="148" r="6" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 82 44 L 82 20 M 76 26 L 82 20 L 88 26" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
      `),

    // ====== Minor Arcana: 錢幣・土 (14 案) ======
    p01_copper_theft: () =>
      wrapSVG(`
        <path d="M 82 36 L 52 158 M 82 36 L 112 158 M 56 76 L 108 76 M 44 106 L 120 106" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 22 68 Q 52 82 82 68 T 142 68" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
        <path d="M 94 56 L 82 70 L 96 74 L 80 92" stroke="${CRIMSON}" stroke-width="1.8"/>
      `),

    p02_atm_drag: () =>
      wrapSVG(`
        <rect x="26" y="100" width="46" height="32" rx="3" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <circle cx="38" cy="136" r="8" stroke="${GOLD}" stroke-width="1.4"/>
        <circle cx="62" cy="136" r="8" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 72 122 L 104 128" stroke="${CRIMSON}" stroke-width="1.6" stroke-dasharray="4 3"/>
        <rect x="104" y="102" width="32" height="44" rx="2" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 112 114 L 128 114 M 112 122 L 122 122" stroke="${CRIMSON}" stroke-width="1.4"/>
      `),

    p03_vacuum_gas: () =>
      wrapSVG(`
        <rect x="34" y="108" width="46" height="34" rx="6" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="46" cy="144" r="6" stroke="${GOLD}" stroke-width="1.3"/>
        <circle cx="70" cy="144" r="6" stroke="${GOLD}" stroke-width="1.3"/>
        <path d="M 80 120 Q 108 116 112 86 L 128 72" stroke="${GOLD_SOFT}" stroke-width="1.6"/>
        <path d="M 52 94 L 57 78 L 62 94 L 48 84 L 66 84 Z" stroke="${CRIMSON}" stroke-width="1.4"/>
      `),

    p05_train_roof_fare: () =>
      wrapSVG(`
        <rect x="36" y="114" width="92" height="42" rx="3" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 18 54 L 146 54" stroke="${GOLD}" stroke-width="1.8"/>
        <path d="M 82 54 L 74 74 L 88 76 L 78 96" stroke="${CRIMSON}" stroke-width="1.8"/>
        <circle cx="82" cy="102" r="5" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 82 107 L 82 114" stroke="${GOLD}" stroke-width="1.5"/>
      `),

    p06_chimney_burglar: () =>
      wrapSVG(`
        <path d="M 50 48 L 64 156 M 114 48 L 100 156" stroke="${GOLD}" stroke-width="1.7"/>
        <path d="M 46 48 L 118 48" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
        <circle cx="82" cy="88" r="7" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 74 96 L 90 96 L 86 122 L 78 122 Z" stroke="${CRIMSON}" stroke-width="1.5" fill="rgba(224,82,82,0.22)"/>
        <path d="M 82 64 L 82 76 M 76 70 L 82 76 L 88 70" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
      `),

    p07_roof_sofa: () =>
      wrapSVG(`
        <path d="M 32 140 L 132 140 L 118 114 L 54 114 Z" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/>
        <circle cx="52" cy="144" r="9" stroke="${GOLD}" stroke-width="1.4"/>
        <circle cx="114" cy="144" r="9" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 56 110 L 56 84 L 108 84 L 108 110 Z" stroke="${CRIMSON}" stroke-width="1.6" fill="rgba(224,82,82,0.2)"/>
        <path d="M 36 72 Q 62 64 88 72" stroke="${GOLD_SOFT}" stroke-width="1.3" stroke-dasharray="4 3"/>
      `),

    p08_scrap_boat: () =>
      wrapSVG(`
        <path d="M 28 118 L 136 118 L 118 142 L 46 142 Z" stroke="${GOLD}" stroke-width="1.7" fill="${GOLD_FILL}"/>
        <path d="M 18 126 Q 50 118 82 126 T 146 126" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
        <rect x="52" y="96" width="22" height="22" stroke="${CRIMSON}" stroke-width="1.5"/>
        <rect x="78" y="88" width="24" height="30" stroke="${CRIMSON}" stroke-width="1.5"/>
        <circle cx="104" cy="108" r="9" stroke="${GOLD}" stroke-width="1.4"/>
      `),

    p10_tank_valve: () =>
      wrapSVG(`
        <rect x="40" y="56" width="84" height="92" rx="10" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <circle cx="82" cy="102" r="14" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M 82 88 L 82 116 M 68 102 L 96 102" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 98 96 Q 124 84 134 62 M 102 104 Q 130 100 142 84" stroke="${CRIMSON}" stroke-width="1.6" stroke-dasharray="3 3"/>
      `),

    p11_gas_bag: () =>
      wrapSVG(`
        <path d="M 58 64 Q 58 46 70 46 Q 74 46 74 64 M 90 64 Q 90 46 102 46 Q 106 46 106 64" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
        <path d="M 50 64 L 114 64 L 120 140 Q 82 152 44 140 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 48 112 Q 82 106 116 112 L 118 138 Q 82 148 46 138 Z" fill="rgba(224,82,82,0.22)"/>
        <path d="M 82 78 L 75 94 L 87 96 L 78 112" stroke="${CRIMSON}" stroke-width="1.6"/>
      `),

    p13_train_jump_fare: () =>
      wrapSVG(`
        <rect x="24" y="64" width="66" height="86" rx="3" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <rect x="50" y="78" width="28" height="48" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
        <circle cx="106" cy="96" r="6" stroke="${CRIMSON}" stroke-width="1.5"/>
        <path d="M 106 102 L 116 124 L 130 132" stroke="${CRIMSON}" stroke-width="1.6"/>
        <path d="M 20 156 L 146 156" stroke="${GOLD_SOFT}" stroke-width="1.4"/>
      `),

    p14_tide_park: () =>
      wrapSVG(`
        <path d="M 38 124 L 54 98 L 106 98 L 126 124 L 126 138 L 38 138 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 18 128 Q 48 118 82 128 T 146 128" stroke="${CRIMSON}" stroke-width="1.7"/>
        <path d="M 22 146 Q 52 136 82 146 T 142 146" stroke="${GOLD_SOFT}" stroke-width="1.3"/>
        <path d="M 108 58 A 14 14 0 1 0 124 74 A 11 11 0 1 1 108 58 Z" stroke="${GOLD}" stroke-width="1.3"/>
      `),

    p16_safe_bed: () =>
      wrapSVG(`
        <rect x="26" y="122" width="112" height="24" rx="3" stroke="${GOLD_SOFT}" stroke-width="1.4" fill="${GOLD_FILL}"/>
        <rect x="52" y="72" width="60" height="50" rx="3" stroke="${GOLD}" stroke-width="1.7" fill="${GOLD_FILL}"/>
        <circle cx="82" cy="97" r="10" stroke="${GOLD}" stroke-width="1.4"/>
        <path d="M 96 64 L 128 46" stroke="${CRIMSON}" stroke-width="2"/>
        <path d="M 88 76 L 76 64 M 96 76 L 106 62 M 92 84 L 108 80" stroke="${CRIMSON}" stroke-width="1.3"/>
      `),

    p19_drill_shell: () =>
      wrapSVG(`
        <path d="M 52 138 L 108 138 L 126 124 L 108 110 L 52 110 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/>
        <path d="M 48 64 L 84 64 L 84 82 L 66 82 L 60 102 L 48 102 Z" stroke="${GOLD}" stroke-width="1.5"/>
        <path d="M 84 73 L 102 108" stroke="${CRIMSON}" stroke-width="1.8"/>
        <path d="M 102 108 L 94 94 M 102 108 L 114 98 M 102 108 L 102 90" stroke="${CRIMSON}" stroke-width="1.3"/>
      `),
  };

  function getCardArtSVG(caseId) {
    const wood = window.WoodcutArt;
    // 有第一段版畫的案子，牌面就用那張：只畫動手前的樣子，不會先洩漏結局
    const scene = wood && wood.render(caseId, "step1", { tall: true });
    if (scene) return scene;
    const own = wood && wood.renderCard(caseId);
    if (own) return own;
    const fn = ART_MAP[caseId];
    if (!fn) return getCardBackSVG("?");
    return wood ? wood.inkify(fn()) : fn();
  }

  function getSuitPlaceholderSVG(suit) {
    const emblems = {
      wands: `<line x1="80" y1="48" x2="80" y2="152" stroke="${GOLD}" stroke-width="2.2"/><path d="M 80 48 Q 70 36 80 28 Q 90 36 80 48 Z" stroke="${GOLD}" stroke-width="1.3" fill="${GOLD_FILL}"/><path d="M 80 82 L 66 72 M 80 114 L 94 104" stroke="${GOLD_SOFT}" stroke-width="1.2"/>`,
      cups: `<path d="M 56 58 L 104 58 Q 104 104 80 112 Q 56 104 56 58 Z" stroke="${GOLD}" stroke-width="1.6" fill="${GOLD_FILL}"/><line x1="80" y1="112" x2="80" y2="146" stroke="${GOLD}" stroke-width="1.8"/><path d="M 62 146 L 98 146" stroke="${GOLD}" stroke-width="1.8"/>`,
      swords: `<line x1="80" y1="36" x2="80" y2="152" stroke="${GOLD}" stroke-width="2"/><path d="M 75 48 L 80 34 L 85 48" stroke="${GOLD}" stroke-width="1.3"/><path d="M 56 124 L 104 124" stroke="${GOLD}" stroke-width="1.8"/><circle cx="80" cy="154" r="4" stroke="${GOLD}" stroke-width="1.3"/>`,
      pentacles: `<circle cx="80" cy="100" r="34" stroke="${GOLD}" stroke-width="1.5" fill="${GOLD_FILL}"/><path d="M 80 68 L 99 126 L 49 90 L 111 90 L 61 126 Z" stroke="${GOLD}" stroke-width="1.3"/>`,
    };
    return wrapSVG(emblems[suit] || emblems.pentacles);
  }

  // === 全介面自繪金線 SVG 小圖示庫（取代所有系統 emoji） ===
  const UI_ICONS = {
    winner: `<path d="M4.5 2.5h7v3.5a3.5 3.5 0 0 1-7 0z"/><path d="M4.5 3.5H2.5v1.8A2 2 0 0 0 4.5 7.2M11.5 3.5h2v1.8a2 2 0 0 1-2 1.9"/><path d="M8 9.5v3.5M5.5 13h5"/>`,
    honorable: `<circle cx="8" cy="6.2" r="3.6"/><path d="M8 4.2l.6 1.2 1.3.2-.95.9.22 1.3L8 7.2l-1.17.6.22-1.3-.95-.9 1.3-.2z"/><path d="M5.8 9.2L4.5 14l3.5-1.5L11.5 14l-1.3-4.8"/>`,
    legend: `<path d="M10.8 2.8a5.2 5.2 0 1 0 2.4 9.5A4.4 4.4 0 0 1 10.8 2.8z"/><path d="M11.5 3.8v2.2M10.4 4.9h2.2"/>`,
    safe: `<path d="M8 2.2l4.8 1.8v4c0 3-2 4.9-4.8 5.8C5.2 12.9 3.2 11 3.2 8V4z"/><path d="M5.7 8l1.6 1.6 3.1-3.2"/>`,
    sync: `<circle cx="8" cy="8" r="5.2"/><circle cx="8" cy="8" r="2.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2"/>`,
    soundOn: `<path d="M3 6.2h2.6L9.2 3.4v9.2L5.6 9.8H3z"/><path d="M11.3 5.5a3.5 3.5 0 0 1 0 5M13 3.8a6 6 0 0 1 0 8.4"/>`,
    soundOff: `<path d="M3 6.2h2.6L9.2 3.4v9.2L5.6 9.8H3z"/><path d="M11.2 5.8l3.2 4.4M14.4 5.8l-3.2 4.4"/>`,
    book: `<path d="M2.2 3.5c2 0 4.2.5 5.8 1.5 1.6-1 3.8-1.5 5.8-1.5v9c-2 0-4.2.5-5.8 1.5-1.6-1-3.8-1.5-5.8-1.5z"/><path d="M8 5v9"/>`,
    scroll: `<path d="M4.2 2.5h7.6a1.4 1.4 0 0 1 1.4 1.4v8.2a1.4 1.4 0 0 1-1.4 1.4H4.2a1.4 1.4 0 0 1-1.4-1.4V3.9a1.4 1.4 0 0 1 1.4-1.4z"/><path d="M5.4 5.8h5.2M5.4 8.2h5.2M5.4 10.6h3.4"/>`,
    shuffle: `<path d="M2.5 5h3l4.5 6h3.5M11.8 3.2L13.8 5l-2 1.8"/><path d="M2.5 11h3l1.6-2.1M9.2 6.8L10 5h3.5M11.8 9.2l2 1.8-2 1.8"/>`,
    undo: `<path d="M5.5 5H10a3.5 3.5 0 1 1 0 7H6.5"/><path d="M7.2 2.8L4.8 5l2.4 2.2"/>`,
    cards: `<rect x="4.5" y="2.8" width="7" height="10.4" rx="1"/><path d="M2.5 4.8l-.8 7.5 2.8.4M13.5 4.8l.8 7.5-2.8.4"/>`,
    star: `<path d="M8 1.8l1.4 4.2L13.6 7.5l-4.2 1.5L8 13.2 6.6 9 2.4 7.5 6.6 6z"/>`,
  };

  function icon(name) {
    const inner = UI_ICONS[name] || UI_ICONS.star;
    return `<svg class="ui-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }

  // === 牌冊「未裁的版」：還沒收到的牌是一塊墨塊，只刻了花色與點數 ===
  const PAPER = "#ede1c6";
  const INK = "#1b140e";
  const PIPS = {
    // 剛砍下來的木棍：斜放、頂端看得到切口。葉子畫大了疊起來會變成藤蔓
    wands: `<g transform="rotate(24)"><path d="M-1.7 12.5-3.3-8.5Q-3.4-12.5 0-12.5 3.4-12.5 3.3-8.5L1.7 12.5Z" fill="${PAPER}"/><path d="M2-1.5 6.5-5 7.8-2.8 1.8 2.5ZM-2 3-6 .5-7 2.8-1.8 6.5Z" fill="${PAPER}"/><ellipse cy="-9.6" rx="1.7" ry="1.2" fill="${INK}"/></g>`,
    cups: `<path d="M-7-9H7Q7 1 1.6 2.5V7H5.5V10H-5.5V7H-1.6V2.5Q-7 1-7-9Z" fill="${PAPER}"/>`,
    swords: `<path d="M0-13 2.3-9V4H-2.3V-9Z" fill="${PAPER}"/><path d="M-6.5 5H6.5M0 5V12" stroke="${PAPER}" stroke-width="2.6"/>`,
    pentacles: `<circle r="8.6" fill="${PAPER}"/><circle r="5.6" fill="none" stroke="${INK}" stroke-width="1.4"/><path d="M0-3.6 1 -1 3.6 0 1 1 0 3.6-1 1-3.6 0-1-1Z" fill="${INK}"/>`,
  };
  // 數字牌的點位（80×100 的格子）與大小
  const PIP_SPOTS = [
    [[40, 50]],
    [[40, 28], [40, 72]],
    [[40, 22], [40, 50], [40, 78]],
    [[23, 28], [57, 28], [23, 72], [57, 72]],
    [[23, 26], [57, 26], [40, 50], [23, 74], [57, 74]],
    [[23, 22], [57, 22], [23, 50], [57, 50], [23, 78], [57, 78]],
    [[23, 20], [57, 20], [40, 35], [23, 50], [57, 50], [23, 80], [57, 80]],
    [[23, 20], [57, 20], [40, 35], [23, 50], [57, 50], [40, 65], [23, 80], [57, 80]],
    [[23, 17], [57, 17], [23, 39], [57, 39], [40, 50], [23, 61], [57, 61], [23, 83], [57, 83]],
    [[23, 17], [57, 17], [40, 28], [23, 39], [57, 39], [23, 61], [57, 61], [40, 72], [23, 83], [57, 83]],
  ];
  const PIP_SCALES = [2.7, 1.55, 1.2, 1.2, 1.1, 1.05, 0.95, 0.95, 0.82, 0.82];
  // 侍者的羽毛軟帽、騎士的頭盔、皇后的珍珠冠、國王的十字王冠
  const HEADGEAR = [
    `<path d="M-10 .8Q-14-6-7.5-9.5 0-13 6.5-9 12.5-5 9.5 .8Z" fill="${PAPER}"/><path d="M-12.5 2.6H12.5V6.4H-12.5Z" fill="${PAPER}"/><path d="M5.5 .5Q5-10 14.5-17 17.5-7 8.5 .5Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/><path d="M7.5-1.5Q9-8 13.5-13" stroke="${INK}" stroke-width="1" fill="none"/>`,
    `<path d="M-1.5-9Q-3-17.5 5-18.5 13.5-18.5 14.5-9 10-13.5 5.5-12.5 3-12 2.5-9Z" fill="${PAPER}"/><path d="M-9.5-3Q-9.5-11 0-11 9.5-11 9.5-3L8.5 3.5 0 8-8.5 3.5Z" fill="${PAPER}"/><path d="M-7.2-2.4H-1.2M1.2-2.4H7.2" stroke="${INK}" stroke-width="2.4"/><path d="M0 .5V8" stroke="${INK}" stroke-width="1.3"/><path d="M-5.6 1.6V3.6M-3 1.6V4.6M3 1.6V4.6M5.6 1.6V3.6" stroke="${INK}" stroke-width="1.2"/>`,
    `<path d="M-11.5 1-14-6.5-8.6-3.5-7.5-11-3.2-4 0-13.5 3.2-4 7.5-11 8.6-3.5 14-6.5 11.5 1Z" fill="${PAPER}"/><circle cx="-14.5" cy="-8.5" r="1.9" fill="${PAPER}"/><circle cx="-7.5" cy="-13" r="1.9" fill="${PAPER}"/><circle cx="0" cy="-15.5" r="1.9" fill="${PAPER}"/><circle cx="7.5" cy="-13" r="1.9" fill="${PAPER}"/><circle cx="14.5" cy="-8.5" r="1.9" fill="${PAPER}"/><path d="M-11.5 2.6H11.5V6.4H-11.5Z" fill="${PAPER}"/>`,
    `<path d="M-12 1Q-17.5-9-8-10-3-10.4 0-7.4 3-10.4 8-10 17.5-9 12 1Z" fill="${PAPER}"/><path d="M0-7V1M-7.5-8.5Q-10-3.5-6.5 1M7.5-8.5Q10-3.5 6.5 1" stroke="${INK}" stroke-width="1.5" fill="none"/><path d="M-1.2-18H1.2V-15.8H3.6V-13.4H1.2V-9H-1.2V-13.4H-3.6V-15.8H-1.2Z" fill="${PAPER}"/><path d="M-12 2.6H12V6.8H-12Z" fill="${PAPER}"/><path d="M0 3.2 2 4.7 0 6.2-2 4.7ZM-7 3.6 -5.6 4.7-7 5.8-8.4 4.7ZM7 3.6 8.4 4.7 7 5.8 5.6 4.7Z" fill="${INK}"/>`,
  ];

  // index 是這張牌在該花色裡的順序；rank 只有大阿爾克那會刻出來
  function getUncutBlockSVG(suit, index, rank) {
    const cuts = Array.from({ length: 13 }, (_, i) => {
      const y = 8 + i * 7;
      const left = 6 + ((i * 7 + index * 5) % 6);
      const right = 6 + ((i * 11 + index * 3) % 6);
      return `M5 ${y}h${left}M${75 - right} ${y}h${right}`;
    }).join("");
    let inner;
    if (!PIPS[suit]) {
      const rays = Array.from({ length: 16 }, (_, k) => `<path d="M0-21V-${k % 2 ? 28 : 32}" transform="rotate(${k * 22.5})" stroke="${PAPER}" stroke-width="2.4"/>`).join("");
      const size = rank.length > 4 ? 10 : rank.length > 2 ? 13 : 16;
      inner = `<g transform="translate(40 50)">${rays}<circle r="17.5" fill="${PAPER}"/><text y="${size * 0.34}" text-anchor="middle" font-family="Cinzel,serif" font-weight="700" font-size="${size}" fill="${INK}">${rank}</text></g>`;
    } else if (index < 10) {
      inner = PIP_SPOTS[index].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(${PIP_SCALES[index]})">${PIPS[suit]}</g>`).join("");
    } else {
      inner = `<g transform="translate(40 32) scale(1.25)">${HEADGEAR[index - 10]}</g><g transform="translate(40 66) scale(1.5)">${PIPS[suit]}</g>`;
    }
    return `<svg viewBox="0 0 80 100" aria-hidden="true"><rect width="80" height="100" fill="${INK}"/><path d="${cuts}" stroke="${PAPER}" stroke-width="1.3" opacity=".55"/>${inner}</svg>`;
  }

  return {
    getUncutBlockSVG,
    getCardBackSVG,
    getCardArtSVG,
    getSuitPlaceholderSVG,
    icon,
  };
})();
