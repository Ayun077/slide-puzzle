/* ==========================================================================
 * Darwin Codex — Wands Suit (Fire) i18n Data (en / ja)
 * ========================================================================== */

(function (global) {
  "use strict";

  var DATA = {
    "w01_gas_leak": {
      en: {
        location: "Home · Pitch-Black Kitchen",
        tarot: {
          prophecy: "\"In the dark where fumes gather, a tiny spark of curiosity wakes the sleeping flame.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w01_1": {
            title: "Midnight Odor in the Kitchen",
            desc: "A midnight power outage leaves your kitchen pitch-black, and a thick smell of gas drifts up from under the sink. Your flashlight is in the car trunk—a three-minute round trip—while a lighter sits right in your pocket.",
            caption: "Blackout kitchen · Heavy gas odor",
            choices: [
              "Crank your phone screen to 100% brightness as a makeshift torch, open a window, and shut the main valve",
              "Reach under the sink in the dark to locate the leak first"
            ]
          },
          "w01_2": {
            title: "The Gas Hose in the Dark",
            desc: "Inside the cabinet you can't see your own hand, and a faint hissing leak is inches away. Surely flicking a flame for just two seconds to inspect the hose fitting won't hurt.",
            caption: "Pitch-black cabinet · Faint hissing leak nearby",
            choices: [
              "Take a blind flash photo under the sink with your phone and zoom in on the gallery",
              "Just two seconds to check the fitting—flick the lighter wheel"
            ]
          }
        },
        endings: {
          "#71": {
            title: "Valve Shut, Windows Open",
            outcome: "Skipping both the dark trek to the garage and the lighter, you cranked your phone screen to 100%, illuminated the sink, cracked a window, and shut the main valve. Your eyes nearly watered from the dim glare, but the kitchen stayed firmly attached to the house.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You endured the inconvenience, ventilated the room, and avoided open flames."
            },
            fact: "The deadliest impulse when smelling gas is flipping a light switch or striking a flame 'just to look'—any electrical arc can detonate the room.",
            science: "Physics / Chemistry: When LPG or natural gas reaches a 5%–15% concentration in air, even a microscopic spark triggers a room-wide flash explosion."
          },
          "#72": {
            title: "Yep, It Was Leaking",
            outcome: "The lighter wheel had barely clicked a spark before the accumulated gas turned the kitchen into a fireball, blowing the entire window frame—and you—straight out into the yard.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same call as the real-life subjects: checking a gas leak with a lighter."
            },
            fact: "Real-world archives repeatedly record people running a lit lighter along gas pipes to see where a little flame pops up.",
            science: "Gas Diffusion: In a still kitchen, gas pools low or inside cabinets. Testing for leaks with an open flame is lighting a match inside a powder keg."
          },
          "#73": {
            title: "Retreat at First Whiff",
            outcome: "Right before flicking the lighter, you thought better of it and snapped a blind flash photo under the sink. Zooming in revealed a rubber hose chewed half through by mice.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You stopped your thumb before the lighter sparked."
            },
            fact: "The pungent odorant added to household gas is literally your final warning siren.",
            science: "Safety Rule: When you smell gas, strictly forbid all open flames and electrical switches."
          }
        }
      },
      ja: {
        location: "自宅・真っ暗なキッチン",
        tarot: {
          prophecy: "「臭気立ち込める暗がりでは、ほんの小さな好奇心が眠れる炎を呼び覚ます。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w01_1": {
            title: "深夜のキッチンに漂う異臭",
            desc: "深夜の停電でキッチンは真っ暗。シンク下から濃厚なガス臭が漂っている。懐中電灯は車の中で往復3分かかるが、ポケットにはちょうどライターがある。",
            caption: "停電中の暗い台所・濃いガス臭が充満",
            choices: [
              "スマホ画面の輝度を最大にして簡易ライトにし、まず窓を開けて元栓を閉める",
              "とりあえずシンク下に手を伸ばし、漏れ箇所を探ってみる"
            ]
          },
          "w01_2": {
            title: "暗闇のガスホース",
            desc: "戸棚の中は一寸先も見えない闇で、シューッという漏洩音がすぐ手元から聞こえる。継ぎ目を2秒だけ照らすくらいなら大丈夫だろう、とつい思ってしまう。",
            caption: "真っ暗な戸棚内・すぐ近くで微かなガス漏れ音",
            choices: [
              "スマホのフラッシュでシンク下を「ブラインド撮影」し、写真を拡大して確認する",
              "2秒だけ継ぎ目の緩みを見るだけ――ライターのヤスリを弾く"
            ]
          }
        },
        endings: {
          "#71": {
            title: "手探りで閉栓と換気",
            outcome: "車庫へ走るのもライターを出すのもやめ、スマホ画面を輝度100%にしてシンクを照らし、窓を開けて元栓を閉めた。暗い画面で目はチカチカしたが、少なくとも台所が空を飛ぶことはなかった。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "不便をこらえて先に換気し、火気を使わなかった。"
            },
            fact: "ガス臭を感じた際の最も致命的な衝動は「電気をつける・火をつけて確認する」ことで、スイッチの微弱な火花でも一瞬で爆発する。",
            science: "物理・化学：LPガスや都市ガスが空気と5%〜15%の濃度で混合すると、極小の火花や裸火でも空間爆発を起こす。"
          },
          "#72": {
            title: "確かに漏れていた",
            outcome: "ライターが「カチッ」と火花を散らした瞬間、充満していたガスが一気に火球となり、窓ガラスごと住人を庭先まで吹き飛ばした。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事例と同じ決断――ライターでガス漏れを確認した。"
            },
            fact: "過去のアーカイブには「ガス管に沿ってライターの火を動かし、どこから小さな炎が出るか探した」実例が何度も記録されている。",
            science: "気体拡散：無風の台所ではガスが低い場所や戸棚内に滞留し、裸火での点検は火薬庫で点火するに等しい。"
          },
          "#73": {
            title: "濃臭に気づき即撤退",
            outcome: "ライターを押す寸前で踏みとどまり、スマホのフラッシュでシンク下を撮影して拡大すると、ゴムホースがネズミに噛み千切られかけていた。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "ライターを点ける直前で手を止めた。"
            },
            fact: "ガスにわざと混ぜられた悪臭成分こそが、最後の警報装置である。",
            science: "安全則：ガス臭がしたら裸火も電気スイッチも厳禁。"
          }
        }
      }
    },

    "w02_head_firework": {
      en: {
        location: "USA · Maine Backyard Party",
        tarot: {
          prophecy: "\"The roar of a cheering crowd often makes you forget to leave the heavy load on solid ground.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w02_1": {
            title: "Peak Buzz at the Fourth of July",
            desc: "Half a case of beer down, six friends are heckling on the lawn that the last fireworks were weak. You're holding a reloadable mortar tube; when you jokingly balance it on your head, the whole yard erupts.",
            caption: "Backyard party · Six tipsy friends cheering you on",
            choices: [
              "Turn the dare back on them: \"Whoever wears this helmet first, I'll double the beer!\"",
              "The vibe is electric—perch the tube on top of your head and strike a pose"
            ]
          },
          "w02_2": {
            title: "Fuse by Your Temple",
            desc: "Phones are already recording, and someone hands you a windproof lighter yelling, \"Do it if you've got the guts!\" The mortar base rests squarely on your skull, the fuse inches from your ear.",
            caption: "Phones recording · Fuse inches from your ear",
            choices: [
              "Pull it off your head and jam it into a sand bucket: \"Ground fountain show—just as explosive!\"",
              "Fireworks shoot upward anyway! Reach up and light the fuse on your head"
            ]
          }
        },
        endings: {
          "#74": {
            title: "Back to the Ground Rack",
            outcome: "You clapped the 'rocket helmet' onto the loudest heckler's head and told him to go first. Nobody wanted the honor, so everyone laughed and planted the mortar safely in a sand bucket.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You ignored the jeers and put the firework back on the ground."
            },
            fact: "Large mortar tubes rely on recoil against a solid base to launch the shell skyward—never substitute a human skull for that base.",
            science: "Newton's Third Law: The upward thrust launching the shell slams downward onto the tube base with equal and opposite force."
          },
          "#75": {
            title: "The Mortar Crown",
            outcome: "Amid cheers and clapping, you held the lit mortar tube steady atop your head for a heroic pose. Half a second later, the lift charge ignited and drove the recoil straight down.",
            sync: {
              label: "100% Historical Sync",
              note: "You reenacted the exact move from the 2015 Maine party incident."
            },
            fact: "A 22-year-old man drinking at a July 4th party in Maine lit a reloadable mortar tube on top of his head to entertain friends and died instantly from massive head trauma.",
            science: "Recoil & Blast Pressure: Expanding propellant gases inside the tube simultaneously hurl the shell upward and hammer the base downward."
          },
          "#76": {
            title: "Stopped Before the Spark",
            outcome: "Grinning, you lifted the tube off your head, buried it in a sand bucket, and switched your phone to slow-mo. The skyward blast still got a roaring cheer—and your skull stayed in one piece.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You returned the tube to the ground before lighting the fuse."
            },
            fact: "Putting the mortar back on the ground before the fuse caught saved your life.",
            science: "Firework Safety: Any aerial mortar must be braced firmly on level ground."
          }
        }
      },
      ja: {
        location: "アメリカ・メイン州の裏庭パーティー",
        tarot: {
          prophecy: "「喝采を浴びる中心に立つ者は、重さを大地に預けることを忘れがちだ。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w02_1": {
            title: "ほろ酔いパーティーの最高潮",
            desc: "独立記念日でビール半ケースを空け、芝生に集まった6人の仲間が「さっきの花火は地味だ」と煽ってくる。大型の打ち上げ筒を冗談で頭に乗せると、会場は一気に沸き上がった。",
            caption: "裏庭パーティー・6人の酔客が拍手で煽る",
            choices: [
              "煽ってきた仲間にやり返す：「このヘルメット被って点けたら酒を倍おごるぞ！」",
              "この盛り上がりだ、とりあえず頭に乗せてキメ顔を作ってみる"
            ]
          },
          "w02_2": {
            title: "耳元すぐそばの導火線",
            desc: "仲間はスマホで撮影を始め、防風ライターまで差し出して「度胸があるなら本当に点けろよ！」と笑う。筒の底が頭頂に押し当てられ、導火線はこめかみの数センチ横だ。",
            caption: "スマホ録画中・導火線は耳元数センチ",
            choices: [
              "筒を頭から降ろして砂バケツに突き刺し、「地上噴水ショーに変更だ」と笑う",
              "どうせ花火は上に飛ぶんだ！手を伸ばして頭上の導火線に点火する"
            ]
          }
        },
        endings: {
          "#74": {
            title: "地面の発射台へ戻す",
            outcome: "一番うるさく煽っていた相棒の頭にその「ロケット兜」を被せて「まずお手本を」と促すと、途端に誰も名乗り出ず、結局みんなで笑いながら砂バケツに筒を差し込んで安全に点火した。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "周囲のブーイングを押し切って花火を地面に戻した。"
            },
            fact: "大型の打ち上げ筒は底部の反作用で火薬玉を押し上げる構造であり、人間の頭蓋骨を台座にしてはならない。",
            science: "ニュートンの第三法則：花火玉を上方へ噴き上げる反作用は、同じ力で発射筒の底を真下へ叩きつける。"
          },
          "#75": {
            title: "頭上の迫撃砲",
            outcome: "歓声と拍手の中、点火した打ち上げ筒を頭頂に構えてキメた――半秒後、発射薬に火がつき、猛烈な反動が真下へ向けて炸裂した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "2015年メイン州のパーティー当事者と完全に同じ行動をとった。"
            },
            fact: "2015年7月4日、米国メイン州で飲酒中の22歳男性が仲間を笑わせようと大型打ち上げ花火の筒を頭頂に乗せて点火し、即死した。",
            science: "反動と爆圧：筒内で瞬間膨張した高圧ガスは、玉を上へ飛ばすと同時に筒底を強烈に下へ叩き落とす。"
          },
          "#76": {
            title: "点火寸前で手を引く",
            outcome: "笑いながら筒を頭から降ろして砂バケツに差し、スマホをスロー撮影に構えた。夜空に弾けた花火に拍手が湧き、何より頭蓋骨は無事だった。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "導火線に火がつく前に地面へ戻した。"
            },
            fact: "点火直前に地面へ戻したことで命拾いした。",
            science: "花火の安全：打ち上げ系花火は必ず安定した地面に固定すること。"
          }
        }
      }
    },

    "w04_uxo_anvil": {
      en: {
        location: "Suburbs · Scrap Metal Shed",
        tarot: {
          prophecy: "\"Those who covet the warmth of scrap brass forget the old fury sleeping inside a silent shell.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w04_1": {
            title: "Heavy Brass in the Shed",
            desc: "You dug up a rusted 105mm WWII artillery shell on the riverbank—the brass casing alone is worth three days' pay. Rent is due today, and two coworkers crowd the workbench to see how you'll strip it.",
            caption: "Scrap shed · Coworkers watching the 105mm shell",
            choices: [
              "Slide the shell to a coworker: \"Looks antique—you tap it twice to test it first\"",
              "After decades underwater it's just solid scrap—clamp it on the bench to dismantle"
            ]
          },
          "w04_2": {
            title: "Sparks and Serial Numbers",
            desc: "Angle grinder and hammer in hand, you buff off a patch of rust and reveal crisp military serial numbers and an intact brass fuze ring. A coworker urges, \"Hurry up and cut—the scrapyard's closing!\"",
            caption: "Grinder near the fuze seam · Coworker rushing you",
            choices: [
              "Snap a photo of the serial number to check auction prices online: \"Could be worth way more intact!\"",
              "Who cares, 50-year-old powder is damp anyway—cut and hammer right into it!"
            ]
          }
        },
        endings: {
          "#77": {
            title: "Called the Bomb Squad Intact",
            outcome: "You smiled and handed the hammer to the coworker who kept rushing you: \"Finder's share—you get first swing.\" His grin vanished, and together you called the EOD unit. No extra cash, but all fingers accounted for.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You gave up the scrap brass and handed it to ordnance disposal."
            },
            fact: "In post-war regions, scavengers still die every year trying to saw open unexploded shells for copper and brass.",
            science: "Ordnance Chemistry: Percussion primers and degraded explosives become hyper-sensitive to mechanical vibration and friction heat."
          },
          "#78": {
            title: "One Last Piece of Brass",
            outcome: "Three days' wages wrapped around a 105mm casing was too tempting. You struck the fuze seam with the grinder and hammer—at the very first spark, the entire shed vanished in a blast.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the same fatal call as real-world scrap cases: cutting open live ordnance."
            },
            fact: "Multiple documented cases involve people using salvaged WWII shells as anvils or slicing into them with grinders for scrap metal.",
            science: "Heat & Shock: Hundreds of degrees of friction heat and hammer shockwaves directly detonate aged primers and main charges."
          },
          "#79": {
            title: "Stopped Before the Cut",
            outcome: "Thinking an intact shell might fetch more from collectors than scrap dealers, you unplugged the grinder and looked up the markings—only to discover it was a live 105mm HE shell. You backed out and dialed 911.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You stopped before cutting into the casing."
            },
            fact: "Recognizing the intact fuze assembly stopped you in time.",
            science: "Safety Rule: Treat any unidentified military ordnance as live high explosives."
          }
        }
      },
      ja: {
        location: "郊外・廃金属作業小屋",
        tarot: {
          prophecy: "「銅と鉄の余熱に目が眩む者は、黙した外殻の奥に眠る往年の怒りを見落とす。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w04_1": {
            title: "作業小屋の重い真鍮殻",
            desc: "川原で錆びついた第二次大戦の105mm砲弾を拾った。真鍮の薬莢だけでも日当3日分になる。ちょうど家賃の催促が来ており、同僚2人が作業台を囲んで解体を見守っている。",
            caption: "スクラップ小屋・同僚が105mm旧砲弾を囲む",
            choices: [
              "砲弾を同僚に押し出す：「骨董品っぽいな、お前から二発ほど叩いて鑑定してみろよ」",
              "何十年も水に浸かっていたんだ、ただの鉄塊だろ――作業台に固定して解体準備をする"
            ]
          },
          "w04_2": {
            title: "火花と製造番号",
            desc: "ハンマーと電動グラインダーを手に錆を少し削ると、鮮明な軍用シリアル番号と無傷の信管リングが現れた。同僚が「早く切れよ、買い取り所が閉まるぞ」と急かす。",
            caption: "信管の継ぎ目に迫るグラインダー・同僚の催促",
            choices: [
              "スマホで番号を撮ってオークション相場を調べる：「本物の骨董なら壊したら大損だろ」",
              "知るか、50年前の火薬なんか湿気てる――そのまま叩き切る！"
            ]
          }
        },
        endings: {
          "#77": {
            title: "そのまま通報して回収依頼",
            outcome: "一番急かしていた同僚に笑顔でハンマーを渡し、「見つけた縁だ、最初の一撃は譲るよ」と言うと相手は真顔になり、結局2人で爆発物処理班を呼んだ。臨時収入はないが両手は残った。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "銅の換金を諦め、専門機関に処理を任せた。"
            },
            fact: "戦災地域では今も毎年、真鍮や銅を売るために不発弾を解体しようとして命を落とす事故が絶えない。",
            science: "火工品の性質：衝撃信管と経年劣化した爆薬は、機械的振動や摩擦熱で極めて容易に起爆する。"
          },
          "#78": {
            title: "最後の貴金属",
            outcome: "日当3日分の真鍮に目が眩み、グラインダーとハンマーで弾頭の継ぎ目に切り込んだ――最初の火花が散った瞬間、作業小屋ごと吹き飛んだ。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事例と同じ選択――旧砲弾を強引に切断解体した。"
            },
            fact: "拾った第二次大戦の不発弾を金床代わりにしたり、銅を取るため直接切断したりして爆発させた実例が多数記録されている。",
            science: "高温と衝撃：グラインダーの数百度の摩擦熱と打撃の衝撃波が信管と炸薬を直接起爆させる。"
          },
          "#79": {
            title: "異常に気づき即時中断",
            outcome: "丸ごとの方が高く売れるかもと思い直し、グラインダーのプラグを抜いて検索すると――紛れもない105mm榴弾の不発弾だった。慌てて外へ出て通報した。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "切断に取りかかる直前で手を止めた。"
            },
            fact: "完全な信管構造を見抜いて即座に中止した。",
            science: "安全原則：正体不明の軍用金属物は高性能爆薬とみなすべきである。"
          }
        }
      }
    },

    "w05_microwave_can": {
      en: {
        location: "Office · Breakroom",
        tarot: {
          prophecy: "\"Heat trapped in a sealed chamber has nowhere to go—until it blows the door wide open.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w05_1": {
            title: "Two Minutes Until the Meeting",
            desc: "Your boss walks into the conference room in two minutes. You're dizzy with hunger, holding a sealed aluminum-lidded soup can. There's no can opener in sight, and every ceramic bowl in the sink is filthy.",
            caption: "Office breakroom · Two minutes to briefing",
            choices: [
              "Skip the soup and pour two scorching black coffees from the dispenser to survive the meeting",
              "It's just a foil-sealed lid—40 seconds on medium power should warm it right up"
            ]
          },
          "w05_2": {
            title: "Crackling Inside the Oven",
            desc: "Seconds after the turntable starts, sharp 'pop-pop' arcing echoes from inside, and blue sparks dance around the metal rim—yet the soup still needs 40 more seconds.",
            caption: "Blue sparks and popping inside the microwave",
            choices: [
              "Slam Cancel the instant you see blue light: \"This microwave is filming a sci-fi flick, abort!\"",
              "Just 40 more seconds and it's hot—stand by the door and wait out the timer"
            ]
          }
        },
        endings: {
          "#80": {
            title: "Washed One Extra Bowl",
            outcome: "You ditched the metal soup can and carried two steaming black coffees into the boardroom. Your stomach grumbled a bit, but at least the breakroom microwave didn't launch itself behind you.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You skipped microwaving the sealed metal can."
            },
            fact: "Water turning to steam inside a sealed container expands over 1,600 times in volume, turning a tin can into a pressure bomb in seconds.",
            science: "Thermodynamics & Electromagnetism: Metal reflects microwaves to cause electrical arcing, while sealed liquid builds explosive steam pressure."
          },
          "#81": {
            title: "Sixty-Second Kitchen Bomb",
            outcome: "Too rushed to open the can or wash a bowl, you shoved the sealed aluminum-lidded tin straight into the microwave for two minutes. At the 50-second mark, steam and arcing blew the oven door clean off.",
            sync: {
              label: "100% Historical Sync",
              note: "You fell for the same shortcut as real-world cases: microwaving a sealed can."
            },
            fact: "Countless people in a hurry have microwaved sealed cans, foil-capped drinks, or even lava lamps, blasting oven doors off and suffering severe scalds.",
            science: "Steam Explosion: Once boiling vapor pressure exceeds the seam's structural limit, the can ruptures and sprays superheated liquid."
          },
          "#82": {
            title: "Hit Cancel at the Blue Flash",
            outcome: "The moment a violet-blue arc flickered behind the glass, you slapped Stop and rescued the blistering can with tongs. Lunch stayed cold, and the company avoided a charred renovation bill.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You hit Cancel the instant sparks appeared."
            },
            fact: "Aborting the cycle immediately prevented a pressurized rupture.",
            science: "Common Sense: Neither metal nor hermetically sealed containers belong in a microwave."
          }
        }
      },
      ja: {
        location: "オフィス・給湯室",
        tarot: {
          prophecy: "「密室に閉じ込められた熱波は行き場を失い、やがて扉ごと吹き飛ばす。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w05_1": {
            title: "会議開始まで残り2分",
            desc: "2分後には上司が会議室に入ってくる。空腹で目が回りそうだが、手にあるのは密封されたアルミ蓋のスープ缶だけ。缶切りは見当たらず、流し台の陶器ボウルは全部汚れている。",
            caption: "会社の給湯室・会議開始まであと2分",
            choices: [
              "給湯機で濃いめのブラックコーヒーを2杯淹れて会議室へ持ち込み、空腹を誤魔化す",
              "アルミ箔の蓋が付いているだけだ。中火で40秒ほど温めるだけなら問題ないはず"
            ]
          },
          "w05_2": {
            title: "庫内のバチバチ音",
            desc: "レンジを回して数秒もしないうちに庫内から「バチバチ」と不穏な放電音が響き、金属蓋の縁に青い閃光が走った。だがスープが温まるまであと40秒かかる。",
            caption: "電子レンジ庫内に青い光と放電音",
            choices: [
              "青い光を見た瞬間に取り消しボタンを叩く：「レンジがSF映画を撮り始めた、撤収！」",
              "あと40秒耐えれば温まる――扉の前でカウントダウンを見守る"
            ]
          }
        },
        endings: {
          "#80": {
            title: "ボウルを一つ洗う手間",
            outcome: "缶詰を温めるのは諦め、熱いブラックコーヒーを2杯抱えて会議室へ向かった。会議中にお腹は少し鳴ったが、少なくとも背後で給湯室のレンジが爆発することはなかった。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "密封缶の加熱を諦めて安全な選択をとった。"
            },
            fact: "密閉容器内の水分が水蒸気に変わると体積は1,600倍以上に膨張し、数十秒で容器が高圧爆弾と化す。",
            science: "熱力学と電磁気：金属はマイクロ波を反射してアーク放電を起こし、完全密閉された液体は瞬時に高圧蒸気破裂を招く。"
          },
          "#81": {
            title: "1分間の給湯室爆破",
            outcome: "急いでいて缶を開けるのもボウルを洗うのも面倒になり、未開封の密封缶をそのままレンジに入れて2分に設定――50秒が過ぎた瞬間、内部の蒸気と放電でレンジの扉が吹き飛んだ。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事例と同じ横着の盲点――密封缶をそのままレンジにかけた。"
            },
            fact: "急いでいる際や無知から密封缶詰やアルミ蓋付き飲料、果てはラバランプを電子レンジに入れて扉を吹き飛ばし、大やけどを負う事例が多発している。",
            science: "高圧蒸気爆発：沸騰蒸気の圧力が缶の耐圧限界を超えると、高温の液体を撒き散らしながら破裂する。"
          },
          "#82": {
            title: "青い閃光で即キャンセル",
            outcome: "ガラス越しに青紫の火花が閃いた瞬間、停止ボタンを叩いて熱い缶をトングで取り出した。昼飯は冷たいままだが、会社に焦げ跡の修繕費は発生しなかった。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "火花が出た瞬間に加熱を中止した。"
            },
            fact: "即座に加熱を中断したことで高温破裂を防いだ。",
            science: "基本常識：金属と完全密閉容器はどちらも電子レンジ厳禁。"
          }
        }
      }
    },

    "w08_bbq_gasoline": {
      en: {
        location: "Suburbs · Camping BBQ Pit",
        tarot: {
          prophecy: "\"Impatience to wake dying embers invites a wall of flame climbing straight back up the stream.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w08_1": {
            title: "Charcoal That Won't Catch",
            desc: "Night has fallen, and eight starving relatives are waving plates of raw meat at the grill. The charcoal only smolders with thin smoke—and sitting in your trunk is a can of 95-octane lawnmower gasoline.",
            caption: "Nighttime BBQ · Eight hungry guests staring at dead coals",
            choices: [
              "Run an extension cord and blast the coals with a hairdryer on turbo heat—red-hot in ten seconds",
              "Grab the gas can from the trunk and carry it over to the grill"
            ]
          },
          "w08_2": {
            title: "Dull Red Beneath the Ash",
            desc: "You unscrew the gas can cap and sharp fumes hit your nose. The charcoal looks black on top, with just a faint red glow underneath. A friend chuckles, \"Wait, you're not actually pouring that straight on, right?\"",
            caption: "Gas cap off · Heavy vapor drifting toward embers",
            choices: [
              "Screw the cap back on, snatch the bag of potato chips from the heckler, and toss them in as kindling",
              "There's barely a spark, just smoke—tip the can and pour straight onto the coals"
            ]
          }
        },
        endings: {
          "#83": {
            title: "Fanned It the Slow Way",
            outcome: "Skipping the gasoline, you dragged out an extension cord and aimed a hairdryer at the charcoal. Ten seconds of forced air turned the coals glowing crimson, earning you a round of 'Life Hack King' cheers.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You endured eight hungry guests and lit the coals without accelerant."
            },
            fact: "One of the leading causes of severe BBQ burns is pouring liquid gasoline onto faintly glowing charcoal.",
            science: "Flashback Effect: Gasoline vaporizes instantly; as you pour, the flame races up the vapor trail straight back into the can, exploding it in your hands."
          },
          "#84": {
            title: "Flashback in the Can",
            outcome: "The coals looked like nothing more than a few dying specks, so you tipped the lawnmower gas can straight over the grill. Fire shot up the liquid stream and detonated the can in your grip.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same mistake as real BBQ burn cases: pouring gasoline on coals."
            },
            fact: "Countless real cases prove that even an invisible ember is enough to ignite gasoline vapor and blow up the entire fuel container.",
            science: "Flash Point: Gasoline's flash point is -43°C (-45°F); at ambient temperature it sheds dense flammable vapors that instantly flash back."
          },
          "#85": {
            title: "Switched to Proper Firestarters",
            outcome: "The sharp fumes snapped you out of it. You capped the gas can and tossed a handful of greasy potato chips onto the coals instead—they blazed up steadily, starting the grill without launching anyone into orbit.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You put down the gas can and used a safe solid starter."
            },
            fact: "Solid firestarters burn steadily without flash-vaporizing back into a container.",
            science: "Safety Rule: Never use volatile gasoline as a barbecue accelerant."
          }
        }
      },
      ja: {
        location: "郊外・キャンプ場BBQエリア",
        tarot: {
          prophecy: "「残り火を急いで呼び覚まそうとする焦りは、流れを逆流して迫る猛火を招く。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w08_1": {
            title: "なかなか点かない炭",
            desc: "あたりは真っ暗、空腹の親戚や友人8人が肉の皿を抱えてコンロを睨んでいる。炭はくすぶって煙が出るばかり。すぐ横のトランクには芝刈り機用の無鉛ガソリンタンクが積まれている。",
            caption: "夜のBBQ場・腹を空かせた8人が炭を凝視",
            choices: [
              "延長コードとドライヤーを引っ張り出して炭に「ターボ送風」し、10秒で真っ赤にする",
              "トランクからガソリンタンクを持ち出し、コンロのそばへ運ぶ"
            ]
          },
          "w08_2": {
            title: "灰の下のほのかな赤み",
            desc: "ガソリンタンクの蓋をひねると強烈な揮発臭が鼻を突く。炭の表面は黒っぽいが、底の方にわずかな赤みが覗いている。友人が「おい、まさか本当にそのまま注ぐ気か？」と笑う。",
            caption: "タンク開栓・濃いガソリン蒸気が炭火へ向かう",
            choices: [
              "蓋を閉め直し、煽っていた友人の手からポテトチップスを奪って着火剤代わりに放り込む",
              "炎なんか出てない、ただの煙だ――タンクを傾けて炭へ直接注ぐ"
            ]
          }
        },
        endings: {
          "#83": {
            title: "地道に扇いで着火待ち",
            outcome: "ガソリンを諦め、部屋から延長コードとドライヤーを引いて炭に強風を当てた。ターボ送風10秒で炭は真っ赤に燃え上がり、「生活の知恵王」と拍手喝采を浴びた。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "空腹の8人の視線に耐え、安全に炭をおこした。"
            },
            fact: "BBQの重傷事故で最も多い原因が、わずかな火種が残る炭へ液体ガソリンを直接注ぐ行為である。",
            science: "バックファイア現象：ガソリンは極めて揮発しやすく、注いだ瞬間に蒸気が液柱を「逆流してタンク内へ燃え戻り」、タンクごと爆発する。"
          },
          "#84": {
            title: "タンク内の逆火爆発",
            outcome: "わずかな赤い点しか残っていないように見えた炭へ、芝刈り機用のガソリンタンクを直接傾けた――炎はガソリンの流れを伝って一瞬で手元のタンクへ駆け上り、炸裂した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実際のBBQ事故当事者と同じ決断――ガソリンを直接助燃剤に使った。"
            },
            fact: "目に見えない高温の残り火がひとかけらでもあるだけで、ガソリン蒸気は瞬時に引火してポリタンクや携行缶を爆発させる。",
            science: "引火点：ガソリンの引火点は氷点下43度と低く、常温でも大量の可燃性蒸気を放出し、火種に触れた瞬間に逆火する。"
          },
          "#85": {
            title: "コンビニで着火剤を購入",
            outcome: "鼻を刺すガソリン臭で我に返り、蓋を閉めて油たっぷりのポテトチップスを炭に放り込んで火をつけた。ポテチは勢いよく燃え上がり、8人を吹き飛ばさずに火おこし成功。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "ガソリンタンクを置き、安全な着火方法に切り替えた。"
            },
            fact: "専用の固形着火剤は燃焼が安定しており、気化して逆火することがない。",
            science: "安全原則：揮発性の高いガソリンをBBQの火おこしに絶対に使わないこと。"
          }
        }
      }
    },

    "w09_dry_ice_bottle": {
      en: {
        location: "USA · Suburban Backyard Lot",
        tarot: {
          prophecy: "\"A delayed silence is no victory—it is a storm quietly swelling behind thin walls.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w09_1": {
            title: "\"Science Fireworks\" for the Party",
            desc: "After buying ice cream, you have a big bag of dry ice left. Three friends saw a viral video claiming dry ice and warm water sealed in a thick 2-liter soda bottle booms like a cannon, and they're waiting for a show.",
            caption: "Suburban lot · Three friends awaiting a dry ice bomb",
            choices: [
              "Leave the cap off and stretch a party balloon over the neck for an 'auto-inflating balloon show'",
              "Stuff dry ice and warm water into the bottle, crank the cap tight, and toss it into the yard"
            ]
          },
          "w09_2": {
            title: "Five Minutes of Eerie Silence",
            desc: "The bottle swells on the grass into a rock-hard white sphere, yet five full minutes pass with no bang. Your friends start jeering that you didn't tighten the cap. You're standing 20 meters away.",
            caption: "Swollen white bottle · Five minutes of silence",
            choices: [
              "Too lazy to walk over and bend down—stand back and chuck a stone from afar to poke it",
              "Did it really leak? Walk over, pick up the bottle, and give it a shake"
            ]
          }
        },
        endings: {
          "#86": {
            title: "Kept Distance Until It Blew",
            outcome: "You held back a friend from walking over and hurled a rock from ten meters away. The stone hadn't even grazed the plastic before the bottle detonated on its own, blasting a crater in the lawn and silencing the hecklers.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You refused to approach the silent, swollen bottle."
            },
            fact: "Dry ice sublimation builds pressure at an unpredictable rate; approaching a whitened, rigid plastic bottle is Russian roulette.",
            science: "Sublimation Expansion: Solid CO2 expands ~800x in volume as gas; thick PET bottles can hold several atmospheres before shattering violently."
          },
          "#87": {
            title: "The Second You Picked It Up",
            outcome: "Five minutes after sealing dry ice and warm water in the 2-liter bottle, nothing happened. Your friends laughed that it was a dud, so you walked up, grabbed the taut bottle, and shook it—and it exploded in your palm.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact fatal move of real dry-ice bomb cases: picking up the 'dud'."
            },
            fact: "Most dry-ice bomb injuries happen the moment someone assumes the stunt failed and walks over to pick up the pressurized bottle.",
            science: "Material Stress: A PET wall already at critical pressure only needs body heat from your hand or a slight jiggle to shatter instantaneously."
          },
          "#88": {
            title: "Unsealed Show, Smoke Only",
            outcome: "Instead of screwing on the cap, you slipped a party balloon over the bottle neck. It swelled comically in front of everyone and popped with a crisp bang—plenty of shock value, zero shrapnel.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You never sealed the dry ice inside a rigid container."
            },
            fact: "As long as the container isn't sealed, sublimating CO2 vents harmlessly.",
            science: "Pressure Relief: Open systems cannot accumulate explosive gas pressure."
          }
        }
      },
      ja: {
        location: "アメリカ・郊外の空き地",
        tarot: {
          prophecy: "「遅れて訪れる静寂は勝利ではない。音もなく膨張を続ける嵐の前触れだ。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w09_1": {
            title: "パーティーの「科学花火」",
            desc: "アイスの保冷用ドライアイスが大量に余った。ネット動画を見た友人3人が、2リットルの厚手ペットボトルにドライアイスとぬるま湯を入れて密閉すると爆竹みたいに大音響で鳴ると煽ってくる。",
            caption: "郊外の空き地・ドライアイス爆弾を待つ3人の友人",
            choices: [
              "蓋は閉めず、飲み口に風船を被せて「自動風船膨らましショー」を演じる",
              "ドライアイスとぬるま湯をボトルに詰め、蓋をきつく締めて空き地の中央へ投げる"
            ]
          },
          "w09_2": {
            title: "5分間の不気味な沈黙",
            desc: "芝生の上でボトルは白くパンパンの球体のように膨れ上がったが、丸5分経っても爆発しない。友人は「締め方が甘くてガスが漏れてるんだろ」と笑い出す。ボトルまでは約20メートル。",
            caption: "白く膨張したペットボトル・5分間音沙汰なし",
            choices: [
              "歩いて行って屈むのも面倒なので、その場から石を投げて遠くからつついてみる",
              "本当に漏れてるのか？歩み寄ってボトルを拾い上げ、振って確かめる"
            ]
          }
        },
        endings: {
          "#86": {
            title: "距離を保って様子見",
            outcome: "見に行こうとした友人を制し、10メートル離れた場所から石を投げつけた。石がかするより早くボトルは自爆して芝生に穴を穿ち、さっきまで笑っていた連中は一瞬で黙り込んだ。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "鳴らないからといってボトルに近づかなかった。"
            },
            fact: "ドライアイスの昇華による圧力上昇は爆発時刻が予測不能であり、白く硬直したボトルへの接近は極めて危険。",
            science: "昇華膨張：固体二酸化炭素が気化すると体積は約800倍に膨らみ、厚手ペットボトルは数気圧に達してから破裂する。"
          },
          "#87": {
            title: "近づいて拾ったその瞬間",
            outcome: "ドライアイスとぬるま湯を閉じ込めて5分、何の音もしない。友人に失敗作と笑われ、歩み寄ってパンパンのボトルを拾い上げて揺すった――その手のひらの中で炸裂した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事例と同じ行動――不発と思われたドライアイス爆弾を拾い上げた。"
            },
            fact: "「ドライアイス爆弾」による負傷の大半は、実験失敗と思い込んで膨張したボトルを手で拾い上げた瞬間に起きている。",
            science: "材料応力：限界圧力に達したプラスチック壁は、手の体温やわずかな振動だけで一瞬で脆性破壊を起こす。"
          },
          "#88": {
            title: "蓋は開けたまま白煙だけ観賞",
            outcome: "キャップを締めず、代わりにパーティー用の風船を口に被せた。みんなの目の前で風船はどんどん膨らみ、最後に「パン！」と心地よく割れて場は大盛り上がり。破片ゼロ。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "ドライアイスを密閉容器に閉じ込めなかった。"
            },
            fact: "容器を密閉しなければ、二酸化炭素ガスは自由に逃げていく。",
            science: "圧力解放：開放空間では危険な気体圧力が蓄積しない。"
          }
        }
      }
    },

    "w10_bathtub_charger": {
      en: {
        location: "Apartment · Home Bathroom",
        tarot: {
          prophecy: "\"When you trail a fragile lifeline into the water, you unlatch the gate to the deep.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w10_1": {
            title: "Urgent Work Ping in the Tub",
            desc: "You've just sunk into a steaming bathtub to wash off overtime fatigue when your boss pings an urgent message—and your battery flashes 2% in red. The nearest outlet is outside the door, reachable only with an old power strip.",
            caption: "Bathroom · Hot tub and a phone at 2% battery",
            choices: [
              "Turn on voice-to-text and speaker readout so your hands never even leave the water",
              "The charging cable only carries 5V DC and the power strip sits on a dry stool—unplug right after replying"
            ]
          },
          "w10_2": {
            title: "Wet Fingers and the Power Strip",
            desc: "The power strip sits on the stool edge less than 10 cm from the water. You plug in the cable with dripping wrists; one tug could yank the whole strip into the tub. Then you remember a power bank in your drawer.",
            caption: "Power strip <10 cm from water · Wet hands",
            choices: [
              "Toss the phone across the room to charge by the wall and play music with a waterproof remote",
              "Just hold steady and don't yank the cord—lean back and type your reply while charging"
            ]
          }
        },
        endings: {
          "#89": {
            title: "Charge First, Soak Later",
            outcome: "You switched on voice dictation to reply hands-free and kicked that sketchy power strip well away from the tub. Your bath went uninterrupted, and your phone survived until you dried off.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You refused to bring a live mains power strip next to the bathtub."
            },
            fact: "High bathroom humidity and mineral-rich tap water make bathtubs the deadliest place for household extension cords.",
            science: "Electricity: A phone cable carries 5V, but if the power strip itself slips into the water, it dumps 110V/220V mains current straight into the tub."
          },
          "#90": {
            title: "The Slipping Power Strip",
            outcome: "Work chat was blowing up and your battery hit 2%, so you balanced the extension strip on a stool beside the tub and kept typing. One wet slip later, phone and power strip plunged into the hot water together.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the same fatal call as real-world victims: charging from a power strip by the tub."
            },
            fact: "In real bathtub electrocutions, the killer isn't the 5V phone plug—it's the 110V/220V extension strip or faulty adapter pulled into the water.",
            science: "Conductive Path: Tap water conducts electricity via dissolved minerals; without a GFCI breaker, lethal current flows continuously through the body."
          },
          "#91": {
            title: "Unplugged Mains, Used Power Bank",
            outcome: "Staring at the power strip inches from the water gave you chills. You yanked the wall plug, tossed the phone onto a dry towel to play music, and enjoyed your soak in peace.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You ditched the wall-connected extension cord for battery power."
            },
            fact: "Disconnecting from mains outlets eliminates lethal high-voltage AC hazards.",
            science: "Voltage Difference: Isolated 5V DC from a portable power bank cannot deliver a fatal shock in a bathtub."
          }
        }
      },
      ja: {
        location: "マンション・自宅の浴室",
        tarot: {
          prophecy: "「頼りない繋がりを水際まで引き込んだとき、深淵へ続く水門が開かれる。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w10_1": {
            title: "入浴中の緊急業務メッセージ",
            desc: "残業の疲れを癒そうと熱い湯船に浸かった矢先、上司から急ぎの連絡が入った。しかし画面右上の電池残量は赤い2%。ドア外のコンセントは遠く、旧式の延長コードを引くしかない。",
            caption: "自宅浴室・湯船とバッテリー2%のスマホ",
            choices: [
              "スマホの読み上げ機能と音声入力を使い、水から手を出さずに返信する",
              "充電ケーブルはわずか5V直流で延長コードも乾いた踏み台の上だ。返信したらすぐ抜けばいい"
            ]
          },
          "w10_2": {
            title: "濡れた指と電源タップ",
            desc: "延長タップは水面から10センチも離れていない踏み台の縁にある。濡れた手首で充電ケーブルを差し込み、少し引っ張ればタップごと湯船に滑り落ちそうだ。引き出しにモバイルバッテリーがあった気もする。",
            caption: "水面まで10cm未満のタップ・濡れた手",
            choices: [
              "スマホは遠い壁際で充電させ、リモコンで音楽を流して充電完了を待つ",
              "線を引っ張らないよう気をつければいい――湯船に浸かったまま充電して返信を打つ"
            ]
          }
        },
        endings: {
          "#89": {
            title: "充電してから入浴",
            outcome: "音声入力でさっと返信を済ませ、危険な延長コードは浴槽から遠くへ蹴り飛ばした。入浴も中断せず、スマホも上がるまでしっかり持ちこたえた。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "商用電源に繋がった延長コードを浴槽のそばへ持ち込まなかった。"
            },
            fact: "高湿度の浴室と水道水は極めて電気を通しやすく、家庭用延長コードにとって最も致命的な環境である。",
            science: "電気学：スマホ充電器の先端は5Vでも、「延長コードのタップごと」湯船に落ちれば100V/200Vの商用電流が直接浴槽へ流れ込む。"
          },
          "#90": {
            title: "湯船に滑り落ちたタップ",
            outcome: "仕事グループから急ぎの連絡が飛び交い、電池は残り2%。浴槽の縁の踏み台に延長タップを置いて浸かりながら打ち込んだ瞬間、手が滑り、スマホとタップが一緒に熱湯へダイブした。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事故当事者と同じ決断――浴槽の縁に延長タップを置いて充電した。"
            },
            fact: "浴室での感電死亡事故の多くは、5Vのケーブル先端ではなく、湯船に引き込まれた100V/200Vの延長タップや破損したACアダプタが命を奪っている。",
            science: "導電経路：水道水はミネラルを含み電気を通すうえ、漏電遮断器のない古い浴室では電流が人体を流れ続ける。"
          },
          "#91": {
            title: "コンセントを抜きモバイル電源へ",
            outcome: "水面から10センチ足らずのタップを見て背筋が凍り、壁のプラグを引っこ抜いてスマホを遠くに置き、音楽を流しながら穏やかに湯船を満喫した。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "延長コードを諦め、壁コンセントに繋がらない電源へ切り替えた。"
            },
            fact: "商用電源に繋がなければ致死性の高圧交流感電は防げる。",
            science: "電圧差：電池駆動の5V直流電力が湯船の人体に致命的な感電を起こすことはない。"
          }
        }
      }
    },

    "w11_pocket_firework": {
      en: {
        location: "USA · New Year's Eve Lot",
        tarot: {
          prophecy: "\"The rush you thought had burned out is quietly counting down against your hip.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w11_1": {
            title: "The $20 Dud That Wouldn't Pop",
            desc: "For New Year's Eve you bought an imported aerial shell for your finale. Five seconds after lighting it, nothing happens—no visible spark on the fuse. Your friends yell that they're moving to the next spot and tell you to hurry.",
            caption: "NYE lot · Friends rushing to the next spot",
            choices: [
              "Grab the dud with long BBQ tongs, dump it in a drainage ditch, and strike a 'bomb squad' pose",
              "Looks dead—walk up and grab it so you can try relighting it at the next stop"
            ]
          },
          "w11_2": {
            title: "Hands Too Full for a Bag",
            desc: "Friends are jogging ahead. One hand holds a drink, the other holds your lighter. You have no bag—and the right pocket of your jeans is wide open.",
            caption: "Hands full · About to slip it into your jeans pocket",
            choices: [
              "Use a long stick from afar to flick the dud into a sand pit: \"Who knows if it's playing dead\"",
              "It's been out forever, totally fine—shove it into your jeans pocket and catch up"
            ]
          }
        },
        endings: {
          "#92": {
            title: "Drowned in a Bucket",
            outcome: "You picked up the silent firework with BBQ tongs and dropped it straight into a water-filled ditch, having a friend snap your pro EOD pose. You lost twenty bucks, but kept everything in your pockets intact.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You used tongs to soak the dud in water."
            },
            fact: "Any lit firework that fails to detonate may still be smoldering inside; standard procedure is to wait 15 minutes, then douse it thoroughly.",
            science: "Smoldering Delay: Damp or kinked black-powder fuses can burn invisibly without smoke, reigniting the main charge tens of seconds later."
          },
          "#93": {
            title: "Delayed Fuse in the Pocket",
            outcome: "Five seconds after lighting, nothing popped. Unwilling to leave an expensive shell behind as everyone walked off, you slipped it into your right jeans pocket. Ten seconds later, your pocket detonated.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact mistake of real-world cases: pocketing a recently lit dud."
            },
            fact: "Real records document people pocketing a firework they thought had fizzled out, only for the smoldering fuse to ignite the charge inside their pants.",
            science: "Re-ignition: No visible flame doesn't mean the fuse is dead; an enclosed, warm pocket insulates and feeds the ember."
          },
          "#94": {
            title: "Waited Twenty Minutes Outside",
            outcome: "Something felt off, so instead of grabbing it by hand you poked it into a sand pit with a branch. Ten seconds later the 'dud' hissed and spat sparks in the sand—leaving your friends staring pale-faced at your pocket.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You didn't pick up the seemingly dead firework."
            },
            fact: "Refusing to pick it up immediately saved your leg and your life.",
            science: "Delayed Ignition: Never approach a misfired firework for at least 15 minutes."
          }
        }
      },
      ja: {
        location: "アメリカ・年越し花火の空き地",
        tarot: {
          prophecy: "「消えたと思い込んだ急流は、衣のすぐ裏で静かに秒読みを続けている。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w11_1": {
            title: "鳴らない高価な大玉",
            desc: "大晦日の締めにと奮発した輸入打ち上げ花火に点火したが、5秒待ってもウンともスンとも言わず、導火線にも火が見えない。仲間は次の場所へ移動するぞと急かしてくる。",
            caption: "年越しの空き地・仲間が次の場所へ移動を急かす",
            choices: [
              "長いBBQトングで不発玉を挟んで側溝に放り込み、「爆弾処理班」のポーズを決める",
              "消えたみたいだ、次の場所で点け直せるか拾いに行こう"
            ]
          },
          "w11_2": {
            title: "塞がった両手とポケット",
            desc: "先を行く仲間が早く来いと叫んでいる。片手には飲み物、もう片手にはライター。袋もなく、ジーンズの右ポケットだけがちょうど空いている。",
            caption: "両手が塞がり・ズボンのポケットへ入れようとしている",
            choices: [
              "長い木の枝で遠くから砂場へ転がし込む：「死んだフリしてるだけかもしれないだろ」",
              "こんなに経って鳴らないなら大丈夫――ジーンズのポケットに突っ込んで追いかける"
            ]
          }
        },
        endings: {
          "#92": {
            title: "水バケツに完全に沈める",
            outcome: "BBQトングで鳴らない花火を挟んで水溜まりの溝へ投げ込み、仲間にプロの爆発物処理班風写真を撮ってもらった。花火代は水に流れたが、股間の大事なものも無傷で済んだ。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "トングを使って不発弾を水に浸した。"
            },
            fact: "点火後に鳴らない花火（不発弾）は内部でくすぶり続けている恐れがあり、15分待ってから大量の水に浸すのが鉄則である。",
            science: "くすぶり遅延：黒色火薬の導火線は湿気や折れで無煙の極低速燃焼に移行し、数十秒後に主薬へ再着火することがある。"
          },
          "#93": {
            title: "ポケットの中の時限導火線",
            outcome: "点火して5秒反応なし。みんなが移動し始める中、高かった大玉を地面に捨てるのが惜しくてジーンズの右ポケットに突っ込んで歩き出した――10秒後、ポケットが炸裂した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事例と完全に同じ行動――点けたばかりで鳴らない花火をポケットに入れた。"
            },
            fact: "点火した花火が消えたと思い込み、後で点けようとズボンのポケットにしまって爆発させた実例が記録されている。",
            science: "再燃：外から火が見えなくても消火したとは限らず、衣類のポケットの密閉と摩擦がむしろ保温・助燃環境を作ってしまう。"
          },
          "#94": {
            title: "空き地で20分待機",
            outcome: "嫌な予感がして手で掴むのをやめ、枝で砂場へ押しやった。すると十数秒後に「不発玉」が砂の中でシューッと火花を噴き上げ、仲間はあなたのポケットを見て青ざめた。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "消えたように見えた花火を拾い上げなかった。"
            },
            fact: "すぐ拾いに行かなかったことが太ももと命を救った。",
            science: "遅延発火：不発花火には最低15分間近づいてはならない。"
          }
        }
      }
    },

    "w12_hairdryer_fuel": {
      en: {
        location: "Northern USA · Freezing Garage",
        tarot: {
          prophecy: "\"You dodged the naked flame you could see, only to feed invisible heat into the fumes.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w12_1": {
            title: "Dead Engine on a Workday Morning",
            desc: "It's -18°C outside, you have a make-or-break meeting in 30 minutes, and your fuel line is frozen solid. A tow truck takes an hour and costs $90—then you spot a heavy-duty hairdryer in the garage corner.",
            caption: "Freezing garage -18°C · Fuel vapor seeping at fitting",
            choices: [
              "Snap a photo of your frost-crusted car for the team chat and work remotely from a warm room",
              "A hairdryer has no open flame—just warm air—way safer than a torch. Try 20 seconds"
            ]
          },
          "w12_2": {
            title: "Fumes Drawn Into the Intake",
            desc: "The moment you aim the dryer at the weeping fuel fitting, sharp gasoline fumes get sucked straight into the rear intake—and you suddenly picture the glowing-red heating coils inside.",
            caption: "Hairdryer by weeping fuel line · Red-hot coils inside",
            choices: [
              "Too much hassle dragging an extension cord for a hairdryer—go inside, boil a kettle, and wrap it with a hot wet towel",
              "There's no open flame, just hot air—crank it to max and hold it there for one minute"
            ]
          }
        },
        endings: {
          "#95": {
            title: "Bit the Bullet and Called a Tow",
            outcome: "You sent a tragic photo of your ice-encrusted car to the office chat, got instant approval to work from home, and booked a tow. No torched garage, plus a whole day by the heater.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You chose to thaw the car indoors instead of baking a fuel line."
            },
            fact: "Using electric heaters on weeping fuel lines in freezing weather feeds volatile gasoline vapors straight onto glowing coils.",
            science: "Ignition Source: Standard hairdryers and heat guns contain exposed red-hot heating elements and brushed motor sparks."
          },
          "#96": {
            title: "Embrace of the Red-Hot Coils",
            outcome: "Just one more minute of heat and you'd make the meeting! You pressed the hairdryer on full blast right against the weeping fuel fitting—fumes sucked into the intake, and the hood erupted in flame.",
            sync: {
              label: "100% Historical Sync",
              note: "You fell for the same winter myth as real drivers: 'flameless' means safe."
            },
            fact: "Winter archives record drivers who knew not to use a lighter on frozen fuel lines, yet mistakenly believed an electric hairdryer had no ignition source.",
            science: "Electrical Ignition: Hairdryer coils reach hundreds of degrees Celsius while motor brushes spit sparks—more than enough to ignite gas vapor."
          },
          "#97": {
            title: "Unplugged and Used Hot Towels",
            outcome: "You yanked the dryer plug before pressing the switch, boiled a kettle, and wrapped the frozen line in steaming wet towels. Your hands turned beet-red from the cold, but no glowing coil met the fumes.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You killed the hairdryer the moment you smelled gasoline."
            },
            fact: "Shutting off the electric heater at the first whiff of fuel prevented a flash fire.",
            science: "Spark-Free Thawing: Warm wet cloths carry zero electrical arcs or exposed glowing filaments."
          }
        }
      },
      ja: {
        location: "アメリカ北部・極寒のガレージ",
        tarot: {
          prophecy: "「目に見える炎は避けたつもりが、見えぬ灼熱を気息の中へ招き入れてしまった。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w12_1": {
            title: "出勤日の朝にかからないエンジン",
            desc: "外は氷点下18度。30分後に絶対遅刻できない重要会議があるのに、車の燃料パイプが凍結してエンジンがかからない。レッカーは1時間待ちで90ドル。ガレージの隅に強力なドライヤーがある。",
            caption: "極寒の車庫 -18°C・燃料管の継ぎ目から油気",
            choices: [
              "霜だらけの車の写真を撮って会社のチャットに送り、暖かい部屋でリモートワークにする",
              "ドライヤーなら裸火はなく温風だけだ。火で炙るより安全なのでまず20秒当ててみる"
            ]
          },
          "w12_2": {
            title: "吸気口に吸い込まれるガソリン臭",
            desc: "滲む燃料パイプにドライヤーを近づけた途端、濃いガソリン臭が吸気口へ吸い込まれた。その瞬間、ドライヤー内部で赤熱している電熱線の存在が頭をよぎる。",
            caption: "油漏れの管にドライヤー・内部で電熱線が赤熱",
            choices: [
              "ドライヤー用に延長コードを引くのも面倒なので、家でお湯を沸かして濡れタオルで温める",
              "火が出てるわけじゃない、ただの温風だ――最大風量で1分間当て続ける"
            ]
          }
        },
        endings: {
          "#95": {
            title: "諦めてレッカーで屋内へ",
            outcome: "氷漬けの愛車の写真を社内グループに投稿し、堂々と在宅勤務の許可をもらってレッカーを呼んだ。ガレージを燃やさず、一日中暖房の効いた部屋で過ごせた。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "ドライヤーで燃料管を炙るのをやめ、屋内での自然解凍を選んだ。"
            },
            fact: "低温下で燃料が滲むパイプを高温の電熱器で直接温めると、揮発したガソリン蒸気が赤熱した電熱線に触れやすい。",
            science: "着火機構：一般的なドライヤーやヒートガンは内部に露出した赤熱電熱線とモーターのブラシ火花を持ち、立派な着火源となる。"
          },
          "#96": {
            title: "赤熱電熱線の抱擁",
            outcome: "あと1分温めれば間に合う！最大温風にしたドライヤーをガソリンが滲む継ぎ目に押し当てた――油気が吸気口に吸い込まれた瞬間、ボンネットから火柱が噴き上がった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在のオーナーと同じ誤算――ドライヤーなら裸火がないから安全と思い込んだ。"
            },
            fact: "冬の事例では、凍結した燃料管にライターは厳禁と知りつつ「コンセント式のドライヤーなら火が出ない」と誤解して火災を起こすケースが多い。",
            science: "電気機器の着火源：ドライヤー内部の電熱コイルは数百度に達し、モーター回転時にブラシ火花も飛ぶため、油気を容易に引火させる。"
          },
          "#97": {
            title: "コードを抜き蒸しタオルで解凍",
            outcome: "スイッチを入れる前にプラグを抜き、家でお湯を沸かして濡らした厚手タオルで凍結パイプを包んだ。手は真っ赤に凍えたが、滲んだ油気に電熱線の火花が触れることはなかった。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "ガソリン臭に気づいて即座にドライヤーを止めた。"
            },
            fact: "油臭を嗅いだ瞬間に電熱器を止めたことで閃燃を防いだ。",
            science: "無火花解凍：お湯で濡らした布にはアーク放電も高温の露出線もない。"
          }
        }
      }
    },

    "w13_paint_room": {
      en: {
        location: "Europe · Basement Storage Room",
        tarot: {
          prophecy: "\"Unseen fumes have already filled the room behind the door, waiting for one tiny light to call roll.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w13_1": {
            title: "Storage Room with a Dead Bulb",
            desc: "The painter upstairs is waiting to mix colors and sends you down to grab the 'Ivory White Primer.' The basement bulb is blown, dozens of paint and thinner cans crowd the shelves, and fetching a flashlight upstairs takes two minutes.",
            caption: "Windowless basement · Dead bulb and heavy thinner fumes",
            choices: [
              "Holler up the stairs for the painter to shine a flashlight through the doorway while you play reflector",
              "Step into the pitch-black storage room and try to locate the white paint can"
            ]
          },
          "w13_2": {
            title: "A Row of Identical Cans",
            desc: "Your fingers brush seven or eight identical metal cans, their labels swallowed by total darkness. The lighter in your pocket is right at your fingertips—two seconds of flame would read the label.",
            caption: "Pitch black · Paint can labels unreadable",
            choices: [
              "Forget reading them here—grab two cans and bolt out under the hallway fluorescent light",
              "Just two seconds of light to read the text, then blow it out—flick the lighter"
            ]
          }
        },
        endings: {
          "#98": {
            title: "Fetched a Phone Torch Upstairs",
            outcome: "You yelled down the hall for the painter to beam his flashlight from the stairwell. By the sliver of bounced light you made out the label and grabbed the right can without striking a spark.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You took the extra two minutes to get proper light."
            },
            fact: "Paints, toluene, and turpentine continuously off-gas flammable vapors in unventilated basements, making them ten times deadlier than normal rooms.",
            science: "Volatile Solvents: Solvent vapors are heavier than air and pool near the basement floor in explosive concentrations."
          },
          "#99": {
            title: "Basement Fireball",
            outcome: "Too lazy to climb back upstairs for a flashlight, you flicked your pocket lighter 'just for three seconds to find the white paint.' The instant the flame appeared, the entire room's solvent vapor detonated.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact call of real-world cases: lighting a flame to see in a paint room."
            },
            fact: "Real archives document homeowners and workers entering dark basements packed with paint and thinner, striking a match or lighter rather than fetching a torch.",
            science: "Confined Flash Explosion: Unventilated thinner and spray-can fumes accumulate until a single spark triggers a catastrophic blast."
          },
          "#100": {
            title: "Carried Cans Out by Touch",
            outcome: "Holding your breath, you hauled cans out one by one under the hallway fluorescent tube to check the labels. You had to return the wrong one, but the flammable fumes stayed undisturbed.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You resisted lighting a flame and carried the cans out blind."
            },
            fact: "Recognizing heavy solvent fumes and refusing to strike a flame saved the whole building.",
            science: "Olfactory Warning: Sharp chemical odors mean explosive vapors are already suspended in the air."
          }
        }
      },
      ja: {
        location: "ヨーロッパ・地下倉庫",
        tarot: {
          prophecy: "「声なき気配はすでに扉の向こうを満たし、ただ一点の微光が名を呼ぶのを待っている。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w13_1": {
            title: "電球の切れた物置",
            desc: "上の階で塗装職人が調色を待っており、「アイボリーホワイトの下塗り材」を取ってくるよう頼まれた。地下倉庫は電球が切れて真っ暗、棚には数十缶の塗料とシンナーが並び、2階へ懐中電灯を取りに戻ると2分かかる。",
            caption: "窓のない地下倉庫・電球切れと強い溶剤臭",
            choices: [
              "上の職人に叫んで階段口から懐中電灯を照らしてもらい、反射光で探す",
              "真っ暗な倉庫へ入り、白いペンキ缶がどの段にあるか探してみる"
            ]
          },
          "w13_2": {
            title: "棚に並んだ一列の鉄缶",
            desc: "同じ大きさの鉄缶が7、8個並んでいるのに、闇に呑まれてラベルが読めない。ポケットのライターが指先に触れる。2秒だけ火を点ければ文字が見えるはずだ。",
            caption: "一寸先も見えない闇・鉄缶のラベルが判別不能",
            choices: [
              "どれでもいい、とりあえず2缶抱えて廊下の蛍光灯の下へ飛び出す",
              "2秒だけ火を点けて文字を読んだらすぐ吹き消そう――ライターを弾く"
            ]
          }
        },
        endings: {
          "#98": {
            title: "上の階へライトを取りに戻る",
            outcome: "廊下に向かって叫び、職人に階段口からライトを照らしてもらった。扉の隙間から差し込むわずかな光でラベルを読み取り、火を点けずに目当ての缶を運び出した。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "2分の手間を惜しまず安全な照明を使った。"
            },
            fact: "塗料やトルエン、テレピン油などの溶剤は密閉された地下室で絶えず可燃性ガスを揮発させ、通常の部屋の10倍危険になる。",
            science: "揮発性有機溶剤：溶剤蒸気は空気より重く、地下室の床付近に沈殿して高濃度の可燃層を形成する。"
          },
          "#99": {
            title: "地下室の火球",
            outcome: "電球が切れたくらいで2階へ戻るのが面倒になり、「3秒だけ照らして白い缶を探す」とポケットのライターを点けた――火が灯った瞬間、密室の溶剤蒸気が一斉に爆燃した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事例と同じ決断――密閉された塗料倉庫で照明代わりに火を点けた。"
            },
            fact: "塗料やシンナーが詰まった暗い地下室で探し物をする際、懐中電灯を取りに戻るのが面倒でライターやマッチを点けて爆発させた実例がある。",
            science: "密閉空間爆燃：換気の悪い空間に溜まった溶剤蒸気は、裸火に触れると壊滅的な閃爆を引き起こす。"
          },
          "#100": {
            title: "手触りだけで缶を抱えて脱出",
            outcome: "息を止めて片手ずつ缶を抱え、廊下の蛍光灯の下へ出てラベルを確認した。ハズレの缶を戻す一往復は増えたが、倉庫の可燃性ガスは無事だった。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "火を点けるのを我慢し、手探りで塗料缶を運び出した。"
            },
            fact: "濃い溶剤臭に気づいて点火を踏みとどまり、建物全体を守った。",
            science: "臭気の警告：鼻を刺す溶剤臭は空気中に大量の可燃蒸気が漂っている証拠である。"
          }
        }
      }
    },

    "w15_electric_fishing": {
      en: {
        location: "Suburbs · Dawn Creek",
        tarot: {
          prophecy: "\"You tried to tame the current with lightning, forgetting you stand in the very same pool.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w15_1": {
            title: "Last Haul Before Dawn Market",
            desc: "The morning market opens in 30 minutes—no fish, no paycheck. Shouldering your homemade 220V step-up electro-fishing pack, you reach the creek only to realize you left your insulated waders at home and are wearing ordinary sandals.",
            caption: "Dawn creek · Wearing a homemade 220V stunner pack",
            choices: [
              "Disconnect the stunner wires and lash a wire mesh to a bamboo pole as a pure manual net",
              "The market won't wait—roll up your pants and wade into the shallows to test the depth"
            ]
          },
          "w15_2": {
            title: "Hot, Frayed Wiring",
            desc: "Your sandals soak through instantly, and you feel the taped wire along your lower back growing loose and warm. Two meters ahead, a school of fish darts across a shallow pool.",
            caption: "Sandals soaked · Warm, fraying wire at your waist",
            choices: [
              "Feeling the heat at your waist, fling the whole pack onto the bank and scoop startled fish by hand net",
              "That school is getting away! Squeeze the high-voltage trigger on the handle"
            ]
          }
        },
        endings: {
          "#101": {
            title: "Unplugged and Waded Ashore",
            outcome: "Looking at a 220V rig held together with electrical tape gave you the creeps. You pulled the battery leads and waded in with just a dip net—catching two tiny minnows and one old slipper, with both legs un-fried.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You refused to wade in with a sketchy homemade rig."
            },
            fact: "Illegal DIY electro-fishers lack overload or ground-fault protection; one slip or frayed wire electrocutes the operator first.",
            science: "Water Electric Field: High-voltage AC creates a steep voltage gradient in water; stepping in sends current straight up one leg, through the heart, and down the other."
          },
          "#102": {
            title: "You Became the Catch",
            outcome: "Sunrise was closing in and you needed fish for the market! Standing in soaked sandals, you hit the switch—the frayed 220V lead shorted straight into the creek, locking your legs and dropping you face-first.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact fatal mistake of real cases: wading in sandals to flip the switch."
            },
            fact: "Every year, people using homemade electro-fishing rigs skip insulated boots to save time, get stunned by their own frayed wiring, and drown.",
            science: "Water Conductivity: Immersed skin loses over 90% of its electrical resistance; even low currents trigger ventricular fibrillation and drowning."
          },
          "#103": {
            title: "Switched to a Hand Net",
            outcome: "The instant you felt the wire warm up behind your waist, you slung the DIY shock pack onto the grassy bank and scooped up a few startled fish with a plain net. Walked away unscathed.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You aborted and stepped ashore before hitting the switch."
            },
            fact: "Backing out once your feet got wet saved your life.",
            science: "Shock Prevention: Moisture completely defeats flimsy makeshift insulation."
          }
        }
      },
      ja: {
        location: "郊外・夜明けの渓流",
        tarot: {
          prophecy: "「電流で川を従えようとした者は、自分も同じ水に立っていることを忘れていた。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w15_1": {
            title: "夜明け前の最後のひと網",
            desc: "あと30分で朝市が開く。今日魚が獲れなければ収入ゼロだ。自作の220V昇圧電気漁リュックを背負って川辺へ着いたが、絶縁長靴を家に忘れ、足元は普通のサンダルだけだった。",
            caption: "早朝の渓流・自作220V昇圧リュックを背負う",
            choices: [
              "電気配線を外し、竹竿に金網を縛って「純物理タモ網」として川に入る",
              "朝市は待ってくれない――ズボンの裾を捲って浅瀬へ踏み込み、深さを確かめる"
            ]
          },
          "w15_2": {
            title: "発熱して剥き出しの配線",
            desc: "サンダルはたちまち水浸しになり、腰の後ろでリュック端の絶縁テープが緩んで熱を持っているのが分かる。2メートル先の水溜まりでは魚群が泳いでいる。",
            caption: "サンダル水没・腰元の配線が緩み発熱",
            choices: [
              "腰の熱さに気づいた瞬間にリュックごと岸へ放り投げ、タモ網だけで魚を掬う",
              "目の前の群れが逃げてしまう！手元の高圧スイッチを押し込む"
            ]
          }
        },
        endings: {
          "#101": {
            title: "断線を確認し即電源オフ",
            outcome: "テープぐるぐる巻きの220V装置を見て急に怖くなり、電源線を引っこ抜いてタモ網だけで水に入った。獲れたのは小魚2匹と古サンダル片方だけだったが、両足は痺れずに済んだ。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "危険な自作装置での入水を諦めた。"
            },
            fact: "違法な自作電気漁器には過負荷保護も漏電遮断もなく、足を滑らせたり被覆が破れたりすれば真っ先に操作者が感電する。",
            science: "水中電場：高圧交流電流は水中に強い電位勾配を作り、両足で水に入ると足間の電位差で電流が心臓を直撃する。"
          },
          "#102": {
            title: "自分が獲物になった日",
            outcome: "夜が明けて朝市に間に合わなくなる！濡れたサンダルのまま川に踏み込んでスイッチを押した――腰の剥き出し高圧線が川水と導通し、両足が瞬時に麻痺して水中に崩れ落ちた。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の事例と同じ決断――普通の履物のまま川に入りスイッチを入れた。"
            },
            fact: "各地で毎年、自作電気漁器を急いで使った男性が絶縁長靴を履かず、あるいは被覆破損により自分の装置で感電し溺死する事故が起きている。",
            science: "水体の導電：水中に浸かると皮膚の電気抵抗は10分の1以下に激減し、ごく微弱な電流でも心室細動と溺水を招く。"
          },
          "#103": {
            title: "普通の手網で漁を再開",
            outcome: "腰の配線が熱いと感じた瞬間に自作リュックを岸の草むらへ放り投げ、普通の網だけで驚いて跳ねた小魚を何匹か掬って無事に帰宅した。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "スイッチを押す前に岸へ引き返した。"
            },
            fact: "足が濡れた時点で即座に撤退し、命を繋いだ。",
            science: "感電予防：水濡れは貧弱な簡易絶縁を完全に無力化する。"
          }
        }
      }
    },

    "w16_frozen_tank": {
      en: {
        location: "Arctic Highway · -20°C",
        tarot: {
          prophecy: "\"When you coax a frozen iron box with open fire, warmth is not the first thing to wake.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w16_1": {
            title: "Stranded on a Deserted Highway",
            desc: "At -20°C in the dead of night, your truck dies on a lonely highway—both fuel lines and tank appear frozen. Zero cell bars, hours before another car might pass, and your fingers and toes are going numb.",
            caption: "-20°C snowy highway · Truck stalled dead",
            choices: [
              "Layer up in every coat you have and flag down a ride: \"Hitchhiking is warmer than roasting a gas tank\"",
              "Stack some dry kindling to light a small warming fire—and thaw the frozen truck at the same time"
            ]
          },
          "w16_2": {
            title: "Right Beneath the Fuel Tank",
            desc: "With the dry wood stacked, you figure sliding the little fire directly under the fuel tank by the rear wheel to 'warm it up gently' might get the engine turning so you can drive back to town.",
            caption: "Kindling stacked right under fuel tank · Ready to light",
            choices: [
              "Kick the woodpile ten meters out into the snow to warm your hands: \"Let the tow truck handle the tank\"",
              "Just two minutes to thaw the diesel line, then kick it out! Light the newspaper under the chassis"
            ]
          }
        },
        endings: {
          "#104": {
            title: "Hitched a Ride for Antifreeze",
            outcome: "Shivering at -20°C with a runny nose, you still ditched the tank-roasting plan and waved down a passing semi. You rode warmly into town and came back with antifreeze and a tow strap.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You braved the cold to flag a ride instead of lighting a fire under the tank."
            },
            fact: "In extreme cold snaps, some veteran drivers still believe 'a small fire under the chassis' thaws fuel—usually turning the truck into charred scrap.",
            science: "Heat & Vaporization: Open flame under a metal tank rapidly expands trapped air and fuel vapors while igniting any weeping residue."
          },
          "#105": {
            title: "Campfire at Minus Twenty",
            outcome: "Afraid you'd freeze waiting in the dark, you lit dry wood and cardboard right under the truck's fuel tank to 'preheat it a bit.' The first tongue of flame licked the tank bottom, and the truck erupted into a fireball.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact fatal call of real winter drivers: building a fire under the fuel tank."
            },
            fact: "The Darwin archives record multiple drivers who lit fires directly under frozen fuel tanks or diesel lines to thaw them, detonating their vehicles.",
            science: "Thermal Rupture: Metal tanks conduct heat fast; even if liquid fuel is slushy, the headspace is packed with explosive vapor."
          },
          "#106": {
            title: "Built the Fire 10m Away",
            outcome: "Right before striking the match, the sight of the fuel tank overhead gave you second thoughts. You kicked the whole woodpile ten meters away to wait for rescue—saving both yourself and the truck.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You moved the campfire ten meters clear of the vehicle."
            },
            fact: "Building a fire for warmth is fine—just never directly beneath a fuel tank.",
            science: "Safe Clearance: Keeping open flames well clear of fuel containers eliminates ignition risk."
          }
        }
      },
      ja: {
        location: "極寒のハイウェイ・氷点下20度",
        tarot: {
          prophecy: "「厳寒の鉄箱を烈火で溶かそうとすれば、最初に目を覚ますのは温もりではない。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w16_1": {
            title: "荒野のハイウェイで立ち往生",
            desc: "氷点下20度の寒夜、人里離れた道路でトラックがエンストし、燃料管もタンクも凍りついたようだ。携帯は圏外、次の車がいつ通るかも分からず、手足の感覚が失われつつある。",
            caption: "氷点下20度の雪夜道・トラックが完全停止",
            choices: [
              "厚着をすべて着込んで道端でヒッチハイクする：「タンクを炙るよりヒッチハイクの方が暖かい」",
              "とりあえず乾いた薪を運んで火を熾し、ついでに凍った車体も温めてみる"
            ]
          },
          "w16_2": {
            title: "燃料タンクの真下という場所",
            desc: "薪を積み上げながら、後輪脇の燃料タンクの真下で「少しだけ炙って温めれば」エンジンがかかって街へ帰れるのではないかと考え始めた。",
            caption: "車底の燃料タンク真下に薪を配置・点火寸前",
            choices: [
              "薪の山を10メートル先の空き地へ蹴り飛ばして手を温める：「タンクはレッカー車に任せよう」",
              "2分だけ軽油パイプを溶かしたらすぐ消す！新聞紙に火を点けて車底へ押し込む"
            ]
          }
        },
        endings: {
          "#104": {
            title: "ヒッチハイクで街へ戻り不凍液を購入",
            outcome: "氷点下20度の道端で鼻水を垂らしながらもタンクを炙る誘惑を断ち、通りかかった大型トラックを止めて暖かい運転席で街へ戻り、不凍液と牽引ロープを買ってきた。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "寒風に耐えてヒッチハイクし、タンクの下で火を焚かなかった。"
            },
            fact: "極寒地では「車の下で小さな火を焚けばエンジンオイルや燃料が溶ける」と誤信し、愛車を廃車にするベテランドライバーが後を絶たない。",
            science: "伝熱と気化：金属製タンクを裸火で熱すると内部の残留空気と燃料蒸気が急膨張し、周囲に滲んだ油気にも引火する。"
          },
          "#105": {
            title: "氷点下二十度のキャンプファイヤー",
            outcome: "このまま待てば凍死すると思い込み、トラックの燃料タンクの真下で薪と段ボールを燃やして「軽く予熱」を始めた――炎の先端がタンク底を舐めた瞬間、車体ごと轟音とともに火球と化した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在のドライバーと同じ決断――燃料タンクの下で予熱の火を焚いた。"
            },
            fact: "ダーウィン・アーカイブには、凍った燃料タンクや軽油管を溶かそうとして車の下で焚き火をし、車両を爆発させた寒波事例が複数収録されている。",
            science: "熱膨張爆発：金属タンクは熱伝導が速く、内部の液体が凍結・高粘度化していても上部空間は高濃度の可燃蒸気で満たされており、加熱即爆発となる。"
          },
          "#106": {
            title: "10メートル離れて暖をとる",
            outcome: "点火する直前、真上の燃料タンクを見てさすがにまずいと思い直し、薪の山を10メートル先の空き地へ蹴り飛ばして焚き火をしながら救援を待った。自分もトラックも無事だった。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "焚き火を車両から10メートル以上離した。"
            },
            fact: "暖をとるために火を熾すのは構わないが、燃料タンクの下は論外である。",
            science: "安全距離：燃料容器から十分離れて火を焚けば引火リスクは避けられる。"
          }
        }
      }
    },

    "w17_storm_golf": {
      en: {
        location: "Open Golf Course · 18th Hole",
        tarot: {
          prophecy: "\"On an empty plain's final wager, raised metal knows the sky's temper best.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w17_1": {
            title: "Sirens One Shot Shy of a Record",
            desc: "On the 18th hole, one last shot breaks your personal best and wins $500 off four buddies. Suddenly the lightning siren wails, black clouds drop low, and your friends pack up and sprint for the shelter.",
            caption: "Open green · Friends sprinting off as sirens blare",
            choices: [
              "Declare it 'a draw called by Mother Nature,' bag your clubs, and order hot coffee at the clubhouse",
              "Only ten seconds left for the final swing! Wave them off: \"I'll jog over right after this shot!\""
            ]
          },
          "w17_2": {
            title: "Tingling Scalp and Titanium Shaft",
            desc: "You plant your feet and raise your 1.2-meter titanium driver high—when your scalp suddenly tingles and the clubhead hums softly. From the distant shelter, your friends wave frantically for you to drop it.",
            caption: "Metal club raised · Static tingling on your scalp",
            choices: [
              "Hurl the metal club three meters away, drop low, and sprint hunched over to the lightning shelter",
              "It isn't even raining yet—quit yelling! Swing down hard on that little white ball"
            ]
          }
        },
        endings: {
          "#107": {
            title: "Sprinted Back to the Clubhouse",
            outcome: "Record and wager be damned—you saw the lightning beacon flashing, packed your clubs, and sprinted to the clubhouse for a hot coffee, watching that tingling flagstick from behind thick glass.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You walked away from the final hole and took shelter."
            },
            fact: "Golf courses rank among the most frequent sites for sports lightning strikes, because a golfer holding a metal club is the tallest point on a flat lawn.",
            science: "Point Discharge: Raising a conductive club overhead turns a golfer into a walking lightning rod."
          },
          "#108": {
            title: "Lightning on the 18th",
            outcome: "Your buddies yelled from the shelter, yet you insisted on finishing the bet. The instant you hoisted that titanium driver high over the open green, a bolt from the sky struck straight down.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact fatal call of real course victims: playing through the siren."
            },
            fact: "Multiple golf-course strikes occurred when players ignored storm sirens to finish the last hole or raised a club in celebration.",
            science: "Field Concentration: On flat turf, a raised metal shaft sharply distorts the electric field and shortens the stepped leader's path."
          },
          "#109": {
            title: "Dropped the Club at First Tingle",
            outcome: "The second your hair stood on end, you flung your pricey driver into a bunker and bolted low into the shelter. Ten minutes later the storm passed and you retrieved your club—shaken, not fried.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You ditched the metal club the moment you felt static."
            },
            fact: "Dropping metal and getting low the instant air feels charged saves lives.",
            science: "Electrostatic Induction: Seconds before a strike, intense electric fields make body hair stand up."
          }
        }
      },
      ja: {
        location: "開けたゴルフ場・最終ホール",
        tarot: {
          prophecy: "「平坦な野原の最終決戦で、高く掲げられた金属は誰よりも空の気性を知っている。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w17_1": {
            title: "記録更新目前の雷鳴警報",
            desc: "最終18番ホール、あと一打で自己ベスト更新かつ仲間4人との500ドルの賭けに勝てる。その時ゴルフ場に雷雨警報が鳴り響き、黒雲が垂れ込め、仲間は全員クラブを片付けて避難小屋へ走り出した。",
            caption: "開けたグリーン・仲間が避難し警報が鳴り響く",
            choices: [
              "「この勝負はお天道様の引き分け判定だ」と笑い、クラブをしまってクラブハウスでコーヒーを飲む",
              "あと一打、10秒で終わる！「これ打ったらすぐ行く」と手を振って合図する"
            ]
          },
          "w17_2": {
            title: "頭皮が逆立つ金属クラブ",
            desc: "スタンスを決め、1.2メートルのチタン製クラブを高く振り上げた瞬間、頭皮がピリピリし、ヘッドから微かな唸り音が聞こえた。遠くの避難小屋から仲間が「捨てろ！」と手を振って叫んでいる。",
            caption: "頭上に掲げた金属クラブ・空気が帯電し頭皮が逆立つ",
            choices: [
              "即座に金属クラブを3メートル先へ放り投げ、頭を抱えて低く縮こまりながら避難小屋へ走る",
              "まだ雨も降ってないのにうるさい！白いボールへ向けて渾身の一打を振り下ろす"
            ]
          }
        },
        endings: {
          "#107": {
            title: "クラブを納めてクラブハウスへ避難",
            outcome: "記録更新と賭けを目前にしながらも、点滅する落雷警報を見て潔くクラブをしまい、クラブハウスへ駆け込んで熱いコーヒーを頼み、窓越しにピリピリしたピンフラッグを眺めた。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "最終ホールの勝負を諦めてクラブハウスへ避難した。"
            },
            fact: "ゴルフ場はスポーツ中の落雷事故が最も多い場所の一つである。周囲が開けた芝生では人間と金属クラブがそのまま最高点になるからだ。",
            science: "先端放電：スイングで金属ヘッドを頭上に掲げると、人体と地面を繋ぐ移動式避雷針が完成する。"
          },
          "#108": {
            title: "最終ホールの落雷",
            outcome: "避難小屋から仲間が叫ぶ中、賭けに勝つためどうしても打ち切ると踏みとどまった。開けたグリーンでチタン製ドライバーを高く振り上げた瞬間、空から一条の雷が真っ直ぐ落ちた。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在のゴルフ場落雷事故と同じ決断――警報を無視して最終ホールを打ち切ろうとした。"
            },
            fact: "多くのゴルフ場落雷事故は、最終ホールを打ち終えようとしたり、ガッツポーズでクラブを掲げたりして雷雨警報を無視した際に起きている。",
            science: "電場集中：平坦で開けた芝生上で掲げられた導電性金属棒は周囲の電場を強く歪め、落雷の先駆放電の到達距離を大幅に縮める。"
          },
          "#109": {
            title: "帯電を感じて即クラブを放棄",
            outcome: "髪の毛が逆立つ気配を感じた瞬間、高価なクラブをバンカーへ放り投げ、低い姿勢で避難小屋へ飛び込んだ。10分後に雷雨が過ぎてクラブを回収し、肝を冷やしただけで済んだ。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "頭皮の異変を感じて即座にクラブを手放した。"
            },
            fact: "空気の帯電を感じたら即座に金属を手放し、姿勢を低くすることで命が助かる。",
            science: "静電誘導：落雷の数秒前には周囲の電場が極端に強まり、体毛が逆立つ前兆現象が起きる。"
          }
        }
      }
    },

    "w18_jet_bike": {
      en: {
        location: "Europe · Country Garage Straightaway",
        tarot: {
          prophecy: "\"Before gifting a featherweight steed the fury of a gale, ask whether it knows how to stop.\"",
          upright: "Prudent Escape",
          reversed: "Archived in Infamy"
        },
        nodes: {
          "w18_1": {
            title: "Maiden Flight Before the Crew",
            desc: "You spent all weekend welding two high-pressure gas jet canisters onto a standard mountain bike's rear rack. Three cycling buddies stand outside the garage with cameras rolling for the 'Jet Bike' maiden run.",
            caption: "Garage straightaway · Three buddies filming and cheering",
            choices: [
              "'Good things are meant to be shared'—offer the maiden ride to the loudest heckler first",
              "Straddle the saddle, grip the handlebars, and get ready to star in your own viral clip"
            ]
          },
          "w18_2": {
            title: "Out-of-Reach Shutoff Valve",
            desc: "Perched on the saddle about to ignite, you glance back and realize both gas shutoff valves sit behind you on the rear rack—with both hands on the handlebars, you can't reach them to kill the thrust.",
            caption: "Hands on handlebars · Fuel shutoff valves behind you",
            choices: [
              "Call a halt and rig a long steel wire 'remote kill cord' to the handlebars before testing",
              "A few seconds of fuel will burn out on its own—crack the valves, light up, and blast off!"
            ]
          }
        },
        endings: {
          "#110": {
            title: "Static Stand Test First",
            outcome: "You clapped the loudest cheerleader on the shoulder: \"You ride first, I'll shoot in 4K.\" He instantly suggested strapping the bike to a stationary stand to test thrust instead—saving both of your hides.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You resisted the hype and ran a static test before riding."
            },
            fact: "Any DIY powered vehicle without upgraded frame rigidity and disc brakes becomes virtually uncontrollable at speed.",
            science: "Kinetic Energy Squared: Doubling speed quadruples braking distance; standard rim brakes fade to smoke above 60 km/h."
          },
          "#111": {
            title: "The Brakeless Jet Bicycle",
            outcome: "With cameras rolling, you straddled the twin-torch mountain bike, cracked the valves, and lit up. Instant thrust rocketed you past 70 km/h—and at the first bend, the stock rubber brake pads melted into white smoke.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the same call as the real-life tinkerer: test-riding without upgrading brakes."
            },
            fact: "A Darwin Honorable Mention records a man who strapped jet thrusters to a stock bicycle rack, accelerated out of control, and slammed into a wall.",
            science: "Structural & Braking Mismatch: Ordinary bicycle frame resonance limits and tire grip are nowhere near jet-propulsion speeds."
          },
          "#112": {
            title: "No Ride Without a Kill Switch",
            outcome: "Realizing you couldn't reach the shutoff valves while gripping the bars, you dismounted and spent half an hour rigging a handlebar kill cable and beefier brakes. Your video went up late, not into a wall.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "You refused to ride once you saw the shutoff was out of reach."
            },
            fact: "Lacking an accessible emergency shutoff is a cardinal sin in DIY vehicles.",
            science: "Control Redundancy: Any powered craft must let the pilot cut thrust with one hand from the controls."
          }
        }
      },
      ja: {
        location: "ヨーロッパ・田舎ガレージ前の直線道路",
        tarot: {
          prophecy: "「軽やかな乗り物に狂風の力を与える前に、まず自らの止まり方を知っているか問うてみよ。」",
          upright: "慎重な回避",
          reversed: "逆位置で名を残す"
        },
        nodes: {
          "w18_1": {
            title: "仲間が見守る処女飛行",
            desc: "週末を丸ごと費やし、普通のマウンテンバイクの荷台に高圧ガス噴射缶を2本溶接した。3人の自転車仲間がガレージ前でカメラを構えて喝采し、「ジェット自転車」の初走行を待ち構えている。",
            caption: "ガレージ前の直線・3人の仲間が撮影と歓声",
            choices: [
              "「良いものは分かち合うべきだ」――一番うるさい仲間に初乗りの座を譲る",
              "サドルに跨がりハンドルを握って、自分で格好いい動画を撮る準備をする"
            ]
          },
          "w18_2": {
            title: "手の届かない消火バルブ",
            desc: "跨がって点火する直前に振り返って気づいた。ガス噴射ノズルの元栓バルブがすべて後ろの荷台に付いており、両手でハンドルを握ったままでは走行中に火を止める手が届かない。",
            caption: "ハンドルを握る両手・消火バルブは背後の荷台",
            choices: [
              "一旦中止し、長いワイヤーでハンドル脇まで「遠隔消火プルコード」を引いてから試す",
              "数秒噴射すれば燃料が切れて勝手に止まるだろ――バルブを開いて点火、発進！"
            ]
          }
        },
        endings: {
          "#110": {
            title: "まず固定スタンドで空転テスト",
            outcome: "一番煽っていた仲間の肩を叩き、「お前が先に乗れ、俺が4Kで撮ってやる」と笑うと、途端に「まずは固定スタンドに載せて推力だけ測ろう」と言い出し、2人とも九死に一生を得た。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "煽りに乗らず、実走前に静的テストを選んだ。"
            },
            fact: "フレーム剛性やディスクブレーキを強化しないまま自作動力車に乗れば、走行後の減速はほぼ不可能になる。",
            science: "運動エネルギーの二乗：速度が2倍になれば制動距離は4倍になり、通常のVブレーキは時速60km以上で急速にフェード現象を起こす。"
          },
          "#111": {
            title: "ブレーキの効かないジェット自転車",
            outcome: "3人の仲間がカメラを回して喝采する中、ガスバーナーを積んだマウンテンバイクに跨がりバルブを開いて点火した。強烈な推力で時速70kmを突破し、カーブで純正ゴムブレーキは白煙を上げて焼き切れた。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "実在の発明家と同じ選択――ブレーキを強化せずそのまま公道テストに出た。"
            },
            fact: "ダーウィン賞名誉ノミネート事例では、自転車の荷台にジェット推進器を括り付けて試走した男性が加速後に止まれず壁に激突し重傷を負った。",
            science: "構造と制動の破綻：一般自転車のフレーム共振限界とタイヤのグリップ力はジェット推進速度に全く耐えられない。"
          },
          "#112": {
            title: "緊急停止弁なしでは乗らない",
            outcome: "ハンドルを握ったまま背後の消火バルブに手が届かないと気づき、すぐ降りて30分かけて緊急ワイヤーとブレーキを増設してから試走した。動画編集は遅れたが塀に突っ込まずに済んだ。",
            sync: {
              label: "歴史分岐（安全結案）",
              note: "消火バルブに手が届かないと悟って試走を中止した。"
            },
            fact: "緊急停止スイッチに手が届かない構造は自作乗り物の大タブーである。",
            science: "制御の冗長性：動力付き車両は運転姿勢のまま片手で動力を遮断できなければならない。"
          }
        }
      }
    }
  };

  if (global.I18N && typeof global.I18N.registerCases === "function") {
    global.I18N.registerCases(DATA);
  }
})(window);
