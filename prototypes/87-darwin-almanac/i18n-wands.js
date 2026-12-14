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
            desc: "A midnight blackout fills the dark kitchen with thick gas fumes. Your flashlight is in the car; a lighter sits in your pocket.",
            caption: "Blackout kitchen · Heavy gas odor",
            choices: [
              "Resist hunting for the leak; feel your way to open the windows first",
              "Reach under the sink to feel the leak"
            ]
          },
          "w01_2": {
            title: "The Gas Hose in the Dark",
            desc: "It's pitch black inside the cabinet; the hiss is right by your hand. Two seconds of lighter flame and you'd see which fitting is loose.",
            caption: "Pitch-dark cabinet · Only a lighter within reach",
            choices: [
              "It's a hassle, but use your phone's flashlight instead",
              "Two seconds on the fitting, then out"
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
            desc: "深夜の停電で台所は真っ暗、シンク下からガス臭。懐中電灯は車で3分だがポケットにライターがある。",
            caption: "停電中の暗い台所・濃いガス臭が充満",
            choices: [
              "漏れ箇所を探したい気持ちを抑え、手探りでまず窓を開ける",
              "シンク下に手を伸ばして漏れを探す"
            ]
          },
          "w01_2": {
            title: "暗闇のガスホース",
            desc: "棚の中は真っ暗、シューという音はすぐ手元。ライターを2秒つければ、どこが緩んでいるか分かる。",
            caption: "真っ暗な戸棚の中・手元にはライターだけ",
            choices: [
              "面倒でもスマホのライトで照らす",
              "2秒だけ継ぎ目を照らして消す"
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
            desc: "Half a case of beer in, six friends heckle the weak fireworks. You balance a mortar tube on your head and the lawn erupts.",
            caption: "Backyard party · Six tipsy friends cheering you on",
            choices: [
              "Not falling for it: plop the tube back on the loudest heckler's head",
              "Ride the hype and balance it up top"
            ]
          },
          "w02_2": {
            title: "Everyone Waits for the Spark",
            desc: "Friends are filming as they hand you the lighter. The tube sits steady on your head; the label says \"fires upward,\" and the fuse is by your ear.",
            caption: "Backyard party · Six phones recording you",
            choices: [
              "Kill the mood and plant the tube back in the sand bucket",
              "It fires upward; light the fuse"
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
            desc: "ビール半箱を空け、仲間6人が花火が地味だと煽る。大型の打ち上げ筒を頭に乗せると歓声が湧いた。",
            caption: "裏庭パーティー・6人の酔客が拍手で煽る",
            choices: [
              "その手には乗らない、筒をはやし立てた奴の頭に載せ返す",
              "ノリに乗って頭上に乗せポーズを決める"
            ]
          },
          "w02_2": {
            title: "全員が点火を待つ",
            desc: "友人が録画しながらライターを渡す。筒は頭の上で安定し、説明には「上方へ発射」。導火線は耳のすぐ横。",
            caption: "裏庭パーティー・六台のスマホが撮影中",
            choices: [
              "場をしらけさせ、筒を砂バケツに戻して地面に置く",
              "上に飛ぶんだ、導火線に火をつける"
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
            title: "Three Days' Pay in Brass",
            desc: "You dug up a rusted 105mm shell—the brass casing alone is worth three days' wages. Rent is overdue, and two coworkers are crouched nearby waiting for their cut.",
            caption: "Scrap shed · Coworkers watching the 105mm shell",
            decoys: [{"label": "Toss it on the fire so the rust knocks off", "os": "Burnt rust flakes right off. Saves a whole afternoon."}, {"label": "Slam it on the concrete to crack it open", "os": "Once the casing cracks, no tools needed."}],
            truthLabel: "Decades in the mud made it scrap—clamp it up",
            truthOs: "Buried this long? If it were going to blow, it already would have.",
            choices: [
              "Uneasy about it, push the shell over for a coworker to hit first",
              "Decades underwater made it scrap—clamp it up"
            ]
          },
          "w04_2": {
            title: "The Serial Number",
            desc: "The grinder throws rust everywhere, and underneath: shining brass and a crisp military serial. The nose parts are all there. A coworker urges: \"Cut it—the scrapyard's closing.\"",
            caption: "Scrap shed · Coworkers urging you to cut",
            decoys: [{"label": "Hammer the nose parts off to sell", "os": "Those nose parts are brass too. Sell it all."}, {"label": "Vise it and twist the nose section off", "os": "Two pieces weigh in separately. Better price."}],
            truthLabel: "Decades old, it's damp by now—cut it open",
            truthOs: "Damp powder is basically mud. Worst case, some smoke.",
            choices: [
              "Photograph the serial to check prices; three days' pay can wait",
              "Decades old, it's damp by now; cut it open"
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
            title: "三日分の真鍮",
            desc: "錆びた105mm砲弾を掘り出した。真鍮の薬莢だけで三日分の日当になる。家賃の催促は来ているし、同僚二人が分け前を待ってしゃがんでいる。",
            caption: "スクラップ小屋・同僚が105mm旧砲弾を囲む",
            decoys: [{"label": "焚き火で炙って、錆を落としやすくする", "os": "焼いた錆は叩けば落ちる。午後がまるごと浮く。"}, {"label": "戸口のコンクリートに叩きつけて割る", "os": "殻が割れれば工具もいらない。"}],
            truthLabel: "何十年も泥の中、もう鉄くずだ。作業台に固定",
            truthOs: "何十年も埋まってたんだ、爆発するならとっくにしてる。",
            choices: [
              "どうも気味が悪い、砲弾を同僚に回して先に叩かせる",
              "何十年も水没の鉄塊だ、台に固定する"
            ]
          },
          "w04_2": {
            title: "削り出た製造番号",
            desc: "グラインダーで錆を飛ばすと、ぴかぴかの真鍮と鮮明な軍の製造番号が出てきた。頭部の部品も全部そろっている。同僚が急かす。「早く切れ、買取所が閉まるぞ」",
            caption: "くず鉄小屋・同僚が早く切れと急かす",
            decoys: [{"label": "ハンマーで頭部の部品を叩き外して売る", "os": "頭の部品も真鍮だ。まとめて売らなきゃ損。"}, {"label": "万力に挟んで、頭部をねじり取る", "os": "二つに分けて量れば、値段も交渉しやすい。"}],
            truthLabel: "何十年も経って湿気てる、そのまま切る",
            truthOs: "湿った火薬なんて泥と同じ。せいぜい煙が出るくらい。",
            choices: [
              "刻印を撮って相場を調べる、三日分の稼ぎはお預け",
              "何十年も経って湿気ている、切り開く"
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
            desc: "Your boss arrives in two minutes and you're starving, holding a sealed aluminum-lid soup can with no opener and no clean bowls.",
            caption: "Office breakroom · Two minutes to briefing",
            choices: [
              "Accept going hungry and brew two black coffees instead",
              "Just a foil lid—microwave for 40 seconds"
            ]
          },
          "w05_2": {
            title: "Forty Seconds Left",
            desc: "The microwave hums; the soup needs 40 more seconds. Dizzy with hunger, all you can think of is one hot mouthful before the meeting.",
            caption: "Office breakroom · 40 seconds to go",
            choices: [
              "Stop it, skip lunch and go in hungry",
              "It's only 40 seconds; wait for the ding"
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
            desc: "2分後に上司が会議室へ来る。空腹で目が回るが手元にはアルミ蓋のスープ缶だけ、缶切りもない。",
            caption: "会社の給湯室・会議開始まであと2分",
            choices: [
              "空腹は我慢して、濃いブラックコーヒー二杯でしのぐ",
              "ただのアルミ蓋だ、40秒温めてみよう"
            ]
          },
          "w05_2": {
            title: "あと四十秒",
            desc: "レンジが回っている。スープが温まるまであと40秒。空腹でふらつき、会議の前に温かいひと口を、としか考えられない。",
            caption: "会社の給湯室・スープまであと40秒",
            choices: [
              "止めて昼抜き、空腹のまま会議へ",
              "たった40秒、チンと鳴るまで待つ"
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
            desc: "Night falls as eight hungry relatives wave meat at the grill. The coals only smolder; a can of 95-octane gas sits in your trunk.",
            caption: "Nighttime BBQ · Eight hungry guests staring at dead coals",
            choices: [
              "Risk being called slow and just blast the charcoal with a hairdryer",
              "Fetch the gas can from your trunk"
            ]
          },
          "w08_2": {
            title: "Dull Red Beneath the Ash",
            desc: "You unscrew the gas can. A dull red glows under the black charcoal—it looks one nudge from catching. Eight people hold raw meat and stare; a friend laughs, \"You're not actually going to pour it, are you?\"",
            caption: "Night barbecue · Eight people holding raw meat",
            choices: [
              "Cap the can, toss in chips instead and let everyone starve a while",
              "Just a splash; tip the can over the coals"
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
            desc: "真っ暗な中、腹ペコの親戚8人がコンロを睨む。炭は煙ばかり。トランクには芝刈り用ガソリンがある。",
            caption: "夜のBBQ場・腹を空かせた8人が炭を凝視",
            choices: [
              "遅いと言われても、ドライヤーで炭を吹くだけにする",
              "トランクからガソリン缶を運んでくる"
            ]
          },
          "w08_2": {
            title: "灰の下のほのかな赤み",
            desc: "ガソリン缶の蓋を開ける。黒い炭の下にかすかな赤。あとひと押しで燃えそうだ。八人が生肉を手にこちらを見ている。友人が笑う。「まさか本当にかけないよな？」",
            caption: "夜のバーベキュー場・八人が生肉を手に火を待つ",
            choices: [
              "缶に蓋をしてポテチを投げ込み、皆をもうしばらく待たせる",
              "ほんの少しだけ、缶を炭に傾ける"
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
            desc: "You have leftover dry ice. Three friends dare you to seal it with warm water in a 2L bottle for a loud cannon boom.",
            caption: "Suburban lot · Three friends awaiting a dry ice bomb",
            choices: [
              "Wary of trouble, leave the cap off and fit a balloon instead",
              "Seal ice and water inside, toss it out"
            ]
          },
          "w09_2": {
            title: "Five Minutes of Nothing",
            desc: "The bottle has swollen into a hard white ball, yet five minutes pass without a sound. A friend 20 m away laughs: \"You didn't screw it tight. It leaked.\"",
            caption: "Swollen white bottle · Five minutes of silence",
            choices: [
              "Better called a coward: stay put and throw rocks at it",
              "Walk over, pick it up and give it a shake"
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
            desc: "ドライアイスが余った。友人3人が2Lペットボトルにぬるま湯と密閉すると爆竹並みに鳴ると煽る。",
            caption: "郊外の空き地・ドライアイス爆弾を待つ3人の友人",
            choices: [
              "事故が怖くて蓋は閉めず、興ざめ覚悟で風船をかぶせる",
              "湯と詰め蓋を締め空き地へ放り投げる"
            ]
          },
          "w09_2": {
            title: "五分経っても何も起きない",
            desc: "ボトルはカチカチの白い球に膨らんだが、5分待っても何も起きない。20m先の友人「ちゃんと締めてないから漏れたんだろ」",
            caption: "白く膨張したペットボトル・5分間音沙汰なし",
            choices: [
              "臆病と笑われてもいい、その場から石を投げて試す",
              "近づいて拾い、振ってみる"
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
            desc: "Just as you sink into a hot bath, your boss pings urgently—and your phone hits 2%. Only an old power strip reaches from outside.",
            caption: "Bathroom · Hot tub and a phone at 2% battery",
            choices: [
              "Even if the battery might die, skip the cord and reply by voice",
              "Run the strip onto a dry stool"
            ]
          },
          "w10_2": {
            title: "The Boss's Second Message",
            desc: "The power strip sits on a stool by the tub, less than 10 cm above the water. Plugged in, the phone starts charging. Your boss sends another message.",
            caption: "Home bathroom · The phone starts charging",
            choices: [
              "Climb out of the hot water, dry off and reply from the hallway",
              "Careful not to tug the cord; reply while soaking"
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
            desc: "熱い湯船に浸かった矢先、上司から急ぎの連絡。電池は2%。外から旧式の延長コードを引くしかない。",
            caption: "自宅浴室・湯船とバッテリー2%のスマホ",
            choices: [
              "電池が持たないかもしれないが線は引かず、音声入力で返信する",
              "乾いた踏み台に延長コードを置く"
            ]
          },
          "w10_2": {
            title: "上司からの二通目",
            desc: "電源タップは浴槽脇の腰掛けの上、水面から10cmもない。つなぐと充電が始まった。上司からまたメッセージ。",
            caption: "自宅の浴室・スマホの充電が始まる",
            choices: [
              "湯船から出て体を拭き、ドアの外で返信する",
              "コードを引っ張らないよう、浸かったまま返信"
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
            desc: "You light an aerial shell for New Year's, wait five seconds, and get nothing—no spark on the fuse. Friends yell to move spots.",
            caption: "NYE lot · Friends rushing to the next spot",
            choices: [
              "Two hundred wasted hurts, but tong it into the ditch",
              "Looks dead—grab it to relight later"
            ]
          },
          "w11_2": {
            title: "Hands Too Full for a Bag",
            desc: "A good while has passed; the fuse shows no smoke or glow. Friends ahead urge you on. Both your hands are full, and your right jeans pocket is empty.",
            caption: "New Year's lot · Friends calling you to hurry",
            choices: [
              "Put everything down, find a stick to flick it away and make them wait",
              "Looks dead; pocket it and catch up"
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
            desc: "大晦日に打ち上げ花火へ点火するも5秒待って無反応、導火線も消えた。仲間は次の場所へ行くと急かす。",
            caption: "年越しの空き地・仲間が次の場所へ移動を急かす",
            choices: [
              "二百元は惜しいが、長いトングで側溝に落とす",
              "消えたようだ、拾って次で点け直そう"
            ]
          },
          "w11_2": {
            title: "塞がった両手とポケット",
            desc: "しばらく経ったが、導火線は煙も火も見えない。前で友人が急かす。両手はふさがり、ジーンズの右ポケットは空いている。",
            caption: "年越しの空き地・友人が前で急かしている",
            choices: [
              "荷物を置いて枝を探し、皆を待たせて弾き飛ばす",
              "消えたようだ、ポケットに入れて追いかける"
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
            desc: "At -18°C, your fuel line freezes 30 minutes before a big meeting. A tow takes an hour and $90; a hairdryer sits nearby.",
            caption: "Freezing garage -18°C · Fuel vapor seeping at fitting",
            choices: [
              "Risk looking lazy: send a photo of the frost and join remotely",
              "Blast it 20 seconds with the hairdryer"
            ]
          },
          "w12_2": {
            title: "The Line Is Almost Thawed",
            desc: "A while with the hairdryer close to the fuel line and the frost starts to melt. A few more minutes should clear it; all you want is to make that meeting.",
            caption: "Freezing garage · The frost begins to melt",
            choices: [
              "Accept being late; go boil water for hot towels",
              "No flame, just hot air; crank it to max"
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
            desc: "氷点下18度で燃料管凍結、30分後に会議。レッカーは90ドルだが隅にドライヤーがある。",
            caption: "極寒の車庫 -18°C・燃料管の継ぎ目から油気",
            choices: [
              "怠けと思われても霜の写真を送り、リモート参加に切り替える",
              "ドライヤーの温風を20秒当ててみる"
            ]
          },
          "w12_2": {
            title: "もうすぐ溶ける燃料管",
            desc: "ドライヤーを燃料管に近づけてしばらく当てると、霜が溶け始めた。あと数分で通りそうだ。とにかく会議に間に合わせたい。",
            caption: "寒波の車庫・霜が溶け始める",
            choices: [
              "遅刻は覚悟して、家で湯を沸かし蒸しタオルを当てる",
              "火じゃなく温風だ、最大にして当て続ける"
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
            desc: "The painter upstairs wants 'Ivory White Primer.' The basement bulb is blown amidst thinner cans; fetching a flashlight takes two minutes.",
            caption: "Windowless basement · Dead bulb and heavy thinner fumes",
            choices: [
              "Brave the scolding and ask the boss to shine a flashlight down",
              "Step into the dark room to look"
            ]
          },
          "w13_2": {
            title: "A Row of Identical Cans",
            desc: "Seven or eight identical cans line the shelf, labels unreadable in the dark. With the boss waiting impatiently upstairs, two seconds of your lighter would show the words.",
            caption: "Pitch black · Paint can labels unreadable",
            choices: [
              "Better to be called slow: carry two cans to the hallway light to check",
              "Two seconds to read, then blow it out"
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
            desc: "上の職人が下塗り材を急かす。地下倉庫は電球切れで真っ暗、塗料とシンナーが並ぶが2階まで2分だ。",
            caption: "窓のない地下倉庫・電球切れと強い溶剤臭",
            choices: [
              "叱られるのを覚悟で、親方に懐中電灯で照らしてもらう",
              "真っ暗な倉庫に入り白い缶を探してみる"
            ]
          },
          "w13_2": {
            title: "棚に並んだ一列の鉄缶",
            desc: "棚には同じ形の缶が七、八個。暗くてラベルが読めない。上で急かす親方の顔が浮かぶ。ポケットのライターを2秒つければ字が読める。",
            caption: "一寸先も見えない闇・鉄缶のラベルが判別不能",
            choices: [
              "遅いと言われてもいい、二缶抱えて廊下の灯りで選ぶ",
              "2秒だけつけて読み、すぐ消す"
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
            desc: "Market opens in 30 minutes—no fish, no pay. Shouldering your homemade 220V stunner pack at the creek, you realize you're wearing sandals.",
            caption: "Dawn creek · Wearing a homemade 220V stunner pack",
            choices: [
              "Knowing you'll earn less, strip the wires and net by hand",
              "Market won't wait—wade in and test depth"
            ]
          },
          "w15_2": {
            title: "A School in the Pool",
            desc: "Your sandals are soaked through. A school of fish sits in the pool two meters ahead; the morning market opens soon, and no fish means no income.",
            caption: "Dawn stream · Fish just two meters away",
            choices: [
              "Go ashore to check the gear first, even if the fish scatter",
              "The fish are right there; hit the switch"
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
            desc: "30分後に朝市が開く。自作220V電気漁リュックで川へ着いたが、絶縁長靴を忘れ足元はサンダルだ。",
            caption: "早朝の渓流・自作220V昇圧リュックを背負う",
            choices: [
              "稼ぎが減ると分かっていても、電線を外して手網ですくう",
              "時間がない、浅瀬へ踏み込み深さを測る"
            ]
          },
          "w15_2": {
            title: "淀みの魚群",
            desc: "サンダルは水に浸かってびしょ濡れ。2メートル先の淀みにちょうど魚の群れ。朝市はもうすぐ、魚がなければ稼ぎもない。",
            caption: "早朝の渓流・魚群は二メートル先",
            choices: [
              "先に岸で装備を確かめる、魚が逃げても仕方ない",
              "魚はすぐそこ、スイッチを押す"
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
            desc: "At -20°C in the dead of night, your truck's fuel tank freezes on a lonely highway. Zero cell bars, and your fingers are numb.",
            caption: "-20°C snowy highway · Truck stalled dead",
            choices: [
              "Hate to leave the truck, but go flag down a ride",
              "Stack dry wood to light a warming fire"
            ]
          },
          "w16_2": {
            title: "Right Beneath the Fuel Tank",
            desc: "The firewood is stacked and will catch at once. The tank sits above the rear wheel; move the fire right under it for two minutes and the fuel should thaw enough to start.",
            caption: "Snowy night road · The firewood is stacked",
            choices: [
              "Keep the fire 10 meters off and let the truck stay frozen till dawn",
              "Two minutes and out; move the fire under the tank"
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
            desc: "氷点下20度の荒野でトラックの燃料タンクが凍結した。携帯は圏外、手足も凍え感覚がない。",
            caption: "氷点下20度の雪夜道・トラックが完全停止",
            choices: [
              "車を置いていくのは惜しいが、道端でヒッチハイクする",
              "乾いた薪で火を熾し車体も温める"
            ]
          },
          "w16_2": {
            title: "燃料タンクの真下という場所",
            desc: "薪を組み、火はすぐつく。燃料タンクは後輪の上。火を真下に移して2分あぶれば、燃料が溶けてエンジンがかかりそうだ。",
            caption: "雪の夜道・薪はもう組んである",
            choices: [
              "焚き火は10メートル先のまま、車は朝まで凍らせておく",
              "2分で消す、火をタンクの下へ移す"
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
            desc: "One last shot on the 18th wins $500 and a record. Lightning sirens wail as your buddies pack up and sprint for shelter.",
            caption: "Open green · Friends sprinting off as sirens blare",
            choices: [
              "One stroke from the record, yet bag the clubs and run for the clubhouse",
              "Finish this last ten-second shot first"
            ]
          },
          "w17_2": {
            title: "Alone on the Green",
            desc: "No rain yet, and the thunder still sounds far off. The ball sits one stroke from the cup—the record and the $500 are right there—while your friends wave at you from the shelter.",
            caption: "Open green · Friends watching from the shelter",
            choices: [
              "Hate to do it, but drop the club and run for the shelter",
              "Ten seconds—play this stroke, then go"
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
            desc: "最終18番、あと一打で新記録と500ドルだ。雷雨警報が鳴り仲間は避難小屋へ走り出した。",
            caption: "開けたグリーン・仲間が避難し警報が鳴り響く",
            choices: [
              "記録まであと一打だが、クラブをしまってクラブハウスへ走る",
              "最後の一打だけ打って行く"
            ]
          },
          "w17_2": {
            title: "ひとりきりのグリーン",
            desc: "雨はまだ降らず、雷もまだ遠い。ボールはカップまであと一打。記録も500ドルも目の前だ。仲間が小屋から手を振っている。",
            caption: "開けたグリーン・小屋から見守る仲間",
            choices: [
              "惜しいがクラブを置き、小屋へ走る",
              "十秒で済む、この一打だけ打っていく"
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
            desc: "You weld two gas jet canisters onto a mountain bike's rear rack. Three buddies roll cameras outside for the Jet Bike maiden run.",
            caption: "Garage straightaway · Three buddies filming and cheering",
            choices: [
              "Resist the itch and give the maiden run to the loudest buddy",
              "Hop on and star in your own clip"
            ]
          },
          "w18_2": {
            title: "Three Cameras Rolling",
            desc: "The main valve is welded on the rear rack; once lit, it runs until the fuel is spent. All three cameras are rolling, and a long downhill lies ahead.",
            caption: "Road outside the garage · A long downhill ahead",
            choices: [
              "Resist the itch, call cut and rig a shutoff cord first",
              "It stops when the fuel's gone; open it up and go"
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
            desc: "自転車の荷台に高圧ガス噴射缶を2本溶接した。仲間3人がカメラを構え、初走行の瞬間を待っている。",
            caption: "ガレージ前の直線・3人の仲間が撮影と歓声",
            choices: [
              "はやる気持ちを抑え、一番騒いでいる仲間に初走行を譲る",
              "自分で跨がり格好いい動画を撮る"
            ]
          },
          "w18_2": {
            title: "三台のカメラが回っている",
            desc: "噴射缶の元栓は後ろの荷台に溶接。点火すれば燃料が尽きるまで止まらない。カメラ3台が回り、前方は長い下り坂。",
            caption: "車庫前の直線・先は長い下り坂",
            choices: [
              "はやる気持ちを抑えて中止し、先に停止用の引き紐を付ける",
              "燃料が尽きれば止まる、元栓を開けて点火"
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
