(function (global) {
  "use strict";
  var DATA = {
    "c01_zoo_fence": {
      en: {
        location: "Predator Enclosure · Open-Air Lion Habitat",
        tarot: {
          prophecy: "\"Some barriers come in pairs because the first one only stops common sense.\"",
          upright: "Prudent Evasion",
          reversed: "Overflowing Hubris"
        },
        nodes: {
          step1: {
            title: "Between the Double Fences",
            desc: "Your friend jokes that whoever dares to pet that napping male lion drinks for free tonight. You have already hopped the first wooden rail and are standing in the grass buffer zone while everyone films your back.",
            caption: "Predator Rail · Friends filming from behind",
            choices: [
              "Switch to ultra-wide angle and reach into thin air for forced perspective: \"Quick, snap it! Looks totally real.\"",
              "Edge closer to the inner fence to find a more convincing petting angle"
            ]
          },
          step2: {
            title: "Edge of the Dry Moat",
            desc: "Pressed against the final wire mesh, you realize the lion is much closer than he looked. Amber eyes crack open a sliver while your friends yell from behind, \"Reach farther or it doesn't count!\"",
            caption: "Inner Fence · The lion's ear twitches slightly",
            choices: [
              "Back onto the walkway and switch to 10x telephoto: \"He just yawned—this macro shot is way cooler.\"",
              "While he is still drowsy, climb over the last rail and reach out"
            ]
          }
        },
        endings: {
          "#113": {
            title: "Retreat to the walkway, wearing the shame of a party pooper",
            outcome: "You aim your ultra-wide lens at empty air and nail the forced perspective, making it look like your palm rests right on the lion's mane. The photo pulls hundreds of likes before your friends even realize you never left the safe side.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Backed out under peer pressure, enduring jeers of 'you climbed over just to chicken out?'"
            },
            fact: "Backed out under peer pressure, enduring jeers of \"you climbed over just to chicken out?\"",
            science: "The gap between a zoo's double fences is not a buffer zone; it is the exact range where a predator locks onto you."
          },
          "#114": {
            title: "Shoot from behind the safety line, mourning the lost close-up",
            outcome: "You step back to the path and zoom in 10x just as the lion unleashes a massive yawn. The shot is dramatic enough to shut everyone up, and you walk out the zoo gates with all limbs accounted for.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Never crossed the second barrier, settling for a telephoto shot."
            },
            fact: "Never crossed the second barrier, settling for a telephoto shot.",
            science: "You can always crop and zoom a photo later; once you close certain distances, there is no second focus."
          },
          "#115": {
            title: "Vault into the predator zone for a pet, becoming a textbook specimen",
            outcome: "You barely plant your feet on the inner grass and raise your phone toward the supposedly sleeping lion. He was never asleep. It takes him under two seconds to clear the dry moat. Zoo officials later confirm the incident meets every Darwin Award criterion.",
            sync: {
              label: "Historical Sync 100%",
              note: "Ignored double fences and warning signs, vaulting into a predator exhibit to touch or feed the animal."
            },
            fact: "Ignored double fences and warning signs, vaulting into a predator exhibit to touch or feed the animal.",
            science: "An apex predator lounging in the sun is not inactive; it is simply waiting for lunch to walk into range."
          }
        }
      },
      ja: {
        location: "猛獣エリア・屋外ライオン放飼場",
        tarot: {
          prophecy: "「柵が二重にあるのは、最初の一枚が理性しか止められないからだ。」",
          upright: "慎重な回避",
          reversed: "溢れる慢心"
        },
        nodes: {
          step1: {
            title: "二重柵のあいだ",
            desc: "連れの友人が「あの居眠りしてるオスライオンに触れたら今夜は全額おごる」と煽ってくる。あなたはすでに最初の木製柵を乗り越え、緩衝地帯の芝生に立っている。背後ではスマホを構えた視線が刺さる。",
            caption: "猛獣エリアの柵・スマホを構えて見守る友人たち",
            choices: [
              "広角カメラで遠近法トリックを狙い、空中に手を伸ばす。「早く撮って！本物そっくりだから」",
              "内側の柵にもっと近づいて、触れているように見える角度を探す"
            ]
          },
          step2: {
            title: "空堀の縁",
            desc: "最後の金網に張り付いて初めて、ライオンが想像よりずっと近いと気づく。琥珀色の瞳がわずかに開き、後ろでは友人が「もっと手を伸ばさないと無効だぞ」と叫んでいる。",
            caption: "内側の柵際・ライオンの耳がぴくりと動く",
            choices: [
              "遊歩道に戻って10倍望遠に切り替える。「ちょうどあくびしたぞ、このアップの方が映える」",
              "まだうとうとしている隙に、最後の柵を越えて手を伸ばす"
            ]
          }
        },
        endings: {
          "#113": {
            title: "遊歩道へ引き返し、ノリが悪いと笑われる後ろ姿を残す",
            outcome: "空中に手を伸ばした広角ショットで完璧な遠近法トリックを決め、まるでライオンの頭に手を乗せているかのような写真を投稿。瞬く間に数百いいねを稼ぎ、友人たちは本気で触ったと勘違いした。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "周囲の視線の中で引き返し、「そこまで越えておいてビビったのか」というヤジに耐えた。"
            },
            fact: "周囲の視線の中で引き返し、「そこまで越えておいてビビったのか」というヤジに耐えた。",
            science: "動物園の二重柵のあいだは緩衝地帯ではない。捕食者の視界で最もロックオンされやすい距離だ。"
          },
          "#114": {
            title: "安全線の外から撮影を終え、超至近距離の未練を飲み込む",
            outcome: "遊歩道に戻り、10倍望遠でライオンのあくびを激写。迫力満点の一枚に友人も黙り込み、その夜あなたは五体満足で動物園の正門をくぐった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "第二の警戒線を越えず、望遠レンズだけで任務を完遂した。"
            },
            fact: "第二の警戒線を越えず、望遠レンズだけで任務を完遂した。",
            science: "写真は後からトリミングで拡大できるが、一度縮めた距離には二度目のピント合わせはない。"
          },
          "#115": {
            title: "猛獣エリアに侵入して手を伸ばし、公式記録の標本となる",
            outcome: "内側の芝生に足をついて、眠っているはずのライオンへスマホを向けた瞬間。彼は寝てなどいなかった。空堀を跳び越えるのに2秒とかからず、園側はのちにこの珍事がダーウィン賞の条件を満たすと認めた。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "二重柵と警告板を無視し、接触や給餌を試みて猛獣展示エリアに侵入。"
            },
            fact: "二重柵と警告板を無視し、接触や給餌を試みて猛獣展示エリアに侵入。",
            science: "日向ぼっこする頂点捕食者が動かないのは、獲物が自分で射程内に入ってくるのを待っているからだ。"
          }
        }
      }
    },
    "c02_alligator_swim": {
      en: {
        location: "Southern Wetlands · Riverside Boardwalk",
        tarot: {
          prophecy: "\"The calmer the mirror, the less it wants you to see what moves beneath.\"",
          upright: "Prudent Evasion",
          reversed: "Murky Reflection"
        },
        nodes: {
          step1: {
            title: "Sun-Baked Boardwalk",
            desc: "After a two-hour drive to this wild creek, the water looks cool and glassy—aside from a crooked wooden sign reading 'Beware of Alligators.' Sweating and irritable, your friend scoffs that the sign has been scaring tourists for a decade.",
            caption: "Wetland Bank · Crooked warning sign at the shore",
            choices: [
              "Snap a story of the sign: \"Whoever jumps in first gets free drinks from me all week.\"",
              "Wade into the shallows just to cool your feet—what's the worst that could happen?"
            ]
          },
          step2: {
            title: "Murky Shallows",
            desc: "The water feels heavenly, and you are already knee-deep. Your friend yells, \"You're wet anyway, swim to the shade across the bank!\" Just then, a ripple drifts past nearby like a submerged log.",
            caption: "Muddy Water · A dark silhouette a few meters out",
            choices: [
              "Yell \"That driftwood is swimming upstream!\" and sprint straight back onto the bank",
              "Laugh off \"what gators?\" and dive headfirst toward the middle of the river"
            ]
          }
        },
        endings: {
          "#116": {
            title: "Endure the heat on the boardwalk, laughing at your own caution",
            outcome: "You post a photo of the 'Beware of Alligators' sign and pass the drink dare to the loudest loudmouth in the group. Less than thirty minutes later, two alligators slide out of the reeds, and nobody mentions swimming again.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Withstood 37-degree heat and peer mockery, refusing to step into the murky water."
            },
            fact: "Withstood 37-degree heat and peer mockery, refusing to step into the murky water.",
            science: "Warning signs do not expire just because the water looks peaceful today."
          },
          "#117": {
            title: "Freeze at the edge of the shallows and scramble back ashore",
            outcome: "You shout \"That driftwood is swimming upstream!\" and bolt onto dry land, abandoning your flip-flops. Covered in mud and looking ridiculous, you at least keep both legs.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Spotted abnormal ripples as soon as the water hit your ankles and pulled back immediately."
            },
            fact: "Spotted abnormal ripples as soon as the water hit your ankles and pulled back immediately.",
            science: "An ambush predator's finest camouflage is making the whole river look completely harmless."
          },
          "#118": {
            title: "Ignore the 'Beware of Alligators' sign and dive in to cool off",
            outcome: "You call out \"There aren't even gators here!\" and plunge into the turbid current. The ambush predator waiting below knows this channel far better than you, leaving only a sun-bleached warning sign on the bank.",
            sync: {
              label: "Historical Sync 100%",
              note: "Treated the water hazard sign as legal boilerplate and swam straight for mid-river."
            },
            fact: "Treated the water hazard sign as legal boilerplate and swam straight for mid-river.",
            science: "The calmer and murkier a tropical river looks, the more teeth it usually hides underneath."
          }
        }
      },
      ja: {
        location: "南部湿地帯・川沿いの木道",
        tarot: {
          prophecy: "「水面が静かなほど、底で動くものを悟られたくないのだ。」",
          upright: "慎重な回避",
          reversed: "濁水の虚像"
        },
        nodes: {
          step1: {
            title: "焼けるような木道",
            desc: "2時間車を走らせてたどり着いた野川。水面は涼しげで穏やかだが、岸辺には「ワニ注意」の傾いた木製看板が立っている。暑さでイライラした友人は「10年前から観光客を脅かすためだけに置いてある看板だ」と笑う。",
            caption: "湿地の川辺・岸に立つ警告看板",
            choices: [
              "看板を撮ってストーリーに上げる。「この川に飛び込んだやつ、今週の飲み物おごってやる」",
              "とりあえず浅瀬で足だけ冷やそう。それくらい平気なはず"
            ]
          },
          step2: {
            title: "濁った浅瀬の縁",
            desc: "川の水は全身浸かりたくなるほど冷たく、気づけば膝まで入っている。岸から友人が「どうせ濡れたんだし対岸の木陰まで泳げよ」と煽る中、すぐ先の川面に流木のような波紋が横切った。",
            caption: "濁った川水・数メートル先に黒い影",
            choices: [
              "「流木が逆流して泳いでるぞ！」と叫んで、振り返らず岸へ飛び戻る",
              "「ワニなんているわけないだろ」と笑い飛ばし、川の中央へ飛び込む"
            ]
          }
        },
        endings: {
          "#116": {
            title: "暑さに耐えて木道に残り、川面を見て自嘲する",
            outcome: "「ワニ注意」の看板をSNSに載せ、飲み物おごりの賭けを一番威勢のいい友人に押し付けた。30分もしないうちに葦の茂みから2匹のワニが滑り込み、誰も泳ぐ話をしなくなった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "37度の猛暑と友人の嘲笑に耐え、濁水へ足を踏み入れない決断をした。"
            },
            fact: "37度の猛暑と友人の嘲笑に耐え、濁水へ足を踏み入れない決断をした。",
            science: "警告看板は、今日たまたま水面が穏やかに見えるからといって自動的に無効にはならない。"
          },
          "#117": {
            title: "浅瀬の縁で踏みとどまり、無様に岸へ這い上がる",
            outcome: "「流木が逆流して泳いでるぞ！」と叫ぶなりサンダルも捨てて岸へダッシュ。泥だらけで笑いものにはなったが、少なくとも両足は無事だ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "水が足首に触れた時点で水面の異常な波紋に気づき、即座に撤退した。"
            },
            fact: "水が足首に触れた時点で水面の異常な波紋に気づき、即座に撤退した。",
            science: "待ち伏せ型捕食者が最も得意とする擬態は、川全体を「何の危険もない場所」に見せることだ。"
          },
          "#118": {
            title: "「ワニ注意」の警告を無視して涼みに飛び込む",
            outcome: "岸に向かって「ここにはワニなんていない」と叫び、濁った川水へ真っ逆さまに飛び込んだ。水底で待ち構えていたハンターはあなたよりこの水路を熟知しており、岸には太陽に焼かれた木製看板だけが残った。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "水辺の警告板をただの免責事項と見なし、川の中央へ泳ぎ出た。"
            },
            fact: "水辺の警告板をただの免責事項と見なし、川の中央へ泳ぎ出た。",
            science: "穏やかで濁った熱帯の川ほど、その底には見えない歯列が潜んでいる。"
          }
        }
      }
    },
    "c03_rattlesnake_selfie": {
      en: {
        location: "Desert Campsite · Sunset Sand",
        tarot: {
          prophecy: "\"When applause keeps the beat for you, it drowns out a far older rhythm.\"",
          upright: "Prudent Evasion",
          reversed: "Reckless Revelry"
        },
        nodes: {
          step1: {
            title: "Bushes Beside Camp",
            desc: "Someone spots a wild rattlesnake coiled near the scrub. As the group's resident loudmouth, you get pushed to the front with a promise of a full case of beer if you take a selfie with it. Its tail is already buzzing a dry warning.",
            caption: "Sandy Camp · Crowd gathering with phones out",
            choices: [
              "Give a thumbs-up from two meters back in selfie mode: \"Two-meter social distancing—respecting wildlife.\"",
              "Pin the nearby weeds with a stick and crouch in for a tight close-up"
            ]
          },
          step2: {
            title: "The S-Curve Stance",
            desc: "Through your lens, the snake's neck has pulled into a sharp S-curve and its rattle sounds like an angry alarm clock. Someone yells, \"Pinch behind its head and give it a kiss for the story—just like in the movies!\"",
            caption: "Rattle accelerating · Body coiled into an S-strike",
            choices: [
              "See the S-coil and leap backward immediately, yelling \"It just tried to kiss me!\"",
              "Reach behind the snake's head, lean your lips in, and wait for the shutter"
            ]
          }
        },
        endings: {
          "#119": {
            title: "Pull back before reaching in, accepting the 'all talk' ribbing",
            outcome: "You snap a thumbs-up from two meters away and caption it 'Respecting wildlife with a 2m social distance.' You keep all your fingers and even score eco-friendly brownie points.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Heard the sustained rattle, stopped reaching in, and gave up on the zero-distance selfie."
            },
            fact: "Heard the sustained rattle, stopped reaching in, and gave up on the zero-distance selfie.",
            science: "A rattlesnake's tail is not stage percussion; it is your final eviction notice."
          },
          "#120": {
            title: "Step outside strike range and settle for a blurry silhouette",
            outcome: "The instant its neck curls into an S, you hurl yourself backward into the sand yelling, \"It tried to steal a kiss!\" A face full of dirt gets a huge laugh—and spares you a half-second fang strike.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Backed away immediately upon seeing the viper coil into an S-posture."
            },
            fact: "Backed away immediately upon seeing the viper coil into an S-posture.",
            science: "A snake's strike range often exceeds half its body length; misjudge forced perspective by ten centimeters and it is a direct hit."
          },
          "#121": {
            title: "Lean in to kiss a wild rattlesnake, bitten on the cheek and tongue",
            outcome: "Convinced you have a firm grip behind its head, you pucker up for the camera. The rattlesnake twists in your palm, sinks its fangs straight through your lower lip and neck, and the venom shuts down your breathing before the ambulance arrives.",
            sync: {
              label: "Historical Sync 100%",
              note: "Tried to bare-hand a wild viper and kiss it on camera under peer pressure."
            },
            fact: "Tried to bare-hand a wild viper and kiss it on camera under peer pressure.",
            science: "Wild venomous snakes do not follow your camera cues; their only instinct is counterattack."
          }
        }
      },
      ja: {
        location: "砂漠のキャンプ場・夕暮れの砂地",
        tarot: {
          prophecy: "「喝采が拍子をとるとき、別のリズムは聞こえなくなる。」",
          upright: "慎重な回避",
          reversed: "狂騒の失度"
        },
        nodes: {
          step1: {
            title: "キャンプ場脇の茂み",
            desc: "茂みのそばでとぐろを巻く野生のガラガラヘビが見つかった。普段から大口を叩くあなたは最前列に押し出され、「ツーショット自撮りができたらビール1ケースおごり」と囃し立てられる。尻尾はすでに乾いた警告音を鳴らしている。",
            caption: "砂地のキャンプ・スマホを構えて取り囲む仲間",
            choices: [
              "2メートル離れた位置から自撮りモードでサムズアップ。「野生動物へのリスペクト、ソーシャルディスタンスだ」",
              "木の枝で周囲の草を押さえ、しゃがみ込んで至近距離の画角を狙う"
            ]
          },
          step2: {
            title: "S字の警戒態勢",
            desc: "画面越しに見るヘビの首はくっきりとしたS字に縮み、尻尾の音は目覚まし時計のように急いている。横から誰かが「首の後ろを摘まんでキスしろよ、映画みたいにストーリー撮ろうぜ」と叫ぶ。",
            caption: "ガラガラ音が加速・胴体がS字に引き締まる",
            choices: [
              "S字に縮んだのを見た瞬間、後ろへ飛び退いて叫ぶ。「おい、あいつ今キスしようとしてきたぞ！」",
              "ヘビの頭の後ろを掴み、唇を近づけて友人のシャッターを待つ"
            ]
          }
        },
        endings: {
          "#119": {
            title: "手を引っ込め、「口だけかよ」のヤジを受け入れる",
            outcome: "2歩下がってサムズアップを決め、「野生動物への敬意・2メートル厳守」と投稿。指をすべて守ったうえに、なぜか環境保護派的好感度まで稼いだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "連続する尻尾の音を聞いて手を伸ばすのをやめ、ゼロ距離自撮りを諦めた。"
            },
            fact: "連続する尻尾の音を聞いて手を伸ばすのをやめ、ゼロ距離自撮りを諦めた。",
            science: "ガラガラヘビの尻尾は舞台の効果音ではない。退場を求める最終通告だ。"
          },
          "#120": {
            title: "攻撃射程の外へ退き、ピンボケの横顔だけで妥協する",
            outcome: "首がS字に縮んだ瞬間、砂地に後ろ向きにダイブして「あいつ俺にキスしようとした！」と絶叫。砂まみれの姿で爆笑をさらいつつ、0.5秒の毒牙をかわした。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "毒蛇が体をS字に構えたのを見て即座に後退した。"
            },
            fact: "毒蛇が体をS字に構えたのを見て即座に後退した。",
            science: "ヘビの攻撃射程は体長の半分を超えることも珍しくない。遠近法を10センチ見誤れば直撃だ。"
          },
          "#121": {
            title: "野生のガラガラヘビに顔を寄せてキスし、頬と舌を噛まれる",
            outcome: "頭の後ろを完璧に押さえたつもりで、カメラに向かって唇を突き出した。ガラガラヘビは手のひらの中で角度をねじり、下唇と首筋へ正確に毒牙を突き立てる。神経毒は病院へ着く前に呼吸を止めた。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "囃し立てられるまま、素手で毒蛇を掴んで顔面密着自撮りを試みた。"
            },
            fact: "囃し立てられるまま、素手で毒蛇を掴んで顔面密着自撮りを試みた。",
            science: "野生の毒蛇は人間の撮影リズムには付き合ってくれない。あるのは反撃の本能だけだ。"
          }
        }
      }
    },
    "c04_train_chicken": {
      en: {
        location: "Suburban Crossing · Single-Track Railway",
        tarot: {
          prophecy: "\"Liquor in the cup makes you think the world will yield; steel never swerves.\"",
          upright: "Prudent Evasion",
          reversed: "Blind Provocation"
        },
        nodes: {
          step1: {
            title: "Tracks in the Dark",
            desc: "Three rounds of beer in, someone suggests walking onto the roadside tracks to see who can stand between the rails the longest. Bills are slapped onto a wooden tie—winner takes all if they hold out until a train is within two hundred meters.",
            caption: "Midnight Rails · A faint rumble echoes in the distance",
            choices: [
              "Set an empty beer can on the rail: \"Let the tin can play chicken—whoever gets flattened first loses.\"",
              "Step onto the ties right down the centerline and wait for the headlight"
            ]
          },
          step2: {
            title: "Closing Headlight",
            desc: "A blinding white beam sweeps around the distant bend, and the air horn shakes the ties under your boots. Your friends have already bolted past the shoulder screaming at you to move, while you think two more seconds will look legendary.",
            caption: "Blinding headlight closing · Air horn deafening",
            choices: [
              "The instant the horn blasts, dive sideways into the ballast: \"Tactical dodge! Pot splits even!\"",
              "Grit your teeth, count the final three seconds, and trust your last-second sidestep"
            ]
          }
        },
        endings: {
          "#122": {
            title: "Bail off the ties with meters to spare, eating gravel",
            outcome: "The second the horn sounds, you launch yourself sideways into the gravel yelling, \"Tactical dodge! Call it a draw!\" The train's slipstream flips your jacket over your head—scraped knees, intact legs.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Heard the horn and rail vibration, abandoned the bet, and rolled clear of the track."
            },
            fact: "Heard the horn and rail vibration, abandoned the bet, and rolled clear of the track.",
            science: "A hundred-ton train measures its braking distance in hundreds of meters; there is no fair duel on the rails."
          },
          "#123": {
            title: "Step off the ballast before the train even arrives, mocked all night",
            outcome: "You place an empty beer can on the steel rail and declare it your champion. Minutes later, the train presses the aluminum into foil, instantly sobering up half the group.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Walked off the tracks before the countdown even started, refusing the dare."
            },
            fact: "Walked off the tracks before the countdown even started, refusing the dare.",
            science: "Alcohol widens the gap between courage and judgment, yet never adds a single mile per hour to your sprint."
          },
          "#124": {
            title: "Play drunk chicken with a train on the centerline, too slow to clear",
            outcome: "Staring into the swelling headlight, you tell yourself three more seconds will earn everyone's cheers. Booze slows your balance and first step; the aerodynamic wake yanks you inward, leaving only the shriek of iron brake shoes.",
            sync: {
              label: "Historical Sync 100%",
              note: "Driven by alcohol and a bet, held out until the final second before trying to sidestep."
            },
            fact: "Driven by alcohol and a bet, held out until the final second before trying to sidestep.",
            science: "Before thousands of tons of steel, human bravado cannot shave a single millisecond off the impact."
          }
        }
      },
      ja: {
        location: "郊外の踏切外・単線線路",
        tarot: {
          prophecy: "「杯の酒は世界が道を譲ると錯覚させるが、鋼鉄は決して曲がらない。」",
          upright: "慎重な回避",
          reversed: "盲目の挑発"
        },
        nodes: {
          step1: {
            title: "夜闇の線路",
            desc: "ビール3軒目を終えたあと、誰かが「線路の真ん中に一番長く立っていられるやつを決めよう」と言い出した。枕木の上に札束が置かれ、列車が200メートル以内に迫るまで粘って飛び退いたら総取りだという。",
            caption: "深夜の線路・遠くから微かな振動が伝わる",
            choices: [
              "空のビール缶をレールに置く。「俺の代わりに空き缶に度胸試しさせる。先に潰れた方の負けだ」",
              "枕木を踏みしめて線路のど真ん中に立ち、遠くのライトが点くのを待つ"
            ]
          },
          step2: {
            title: "迫りくるヘッドライト",
            desc: "遠くのカーブから眩しい白い光が差し込み、警笛が足元の枕木を震わせる。仲間はすでに路肩の外へ逃げて早く避けろと叫んでいるが、あなたはあと2秒粘った方が格好いいと思っている。",
            caption: "強烈なヘッドライトが接近・耳を劈く警笛",
            choices: [
              "汽笛が鳴った瞬間にバラストの砂利へ横っ飛びする。「これは戦術的回避、賭け金は引き分けだ！」",
              "歯を食いしばって最後の3秒を数え、ギリギリで横に交わせると信じる"
            ]
          }
        },
        endings: {
          "#122": {
            title: "残り数十メートルで枕木から飛び降り、砂利山に突っ込む",
            outcome: "汽笛が鳴った瞬間に砂利へ横っ飛びして「戦術的回避、引き分け！」と絶叫。列車の風圧で上着が頭までめくれ上がり、膝を擦りむいたが両足は無事だった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "警笛とレールの振動を聞いて意地を張り続けるのをやめ、建築限界の外へ転がり出た。"
            },
            fact: "警笛とレールの振動を聞いて意地を張り続けるのをやめ、建築限界の外へ転がり出た。",
            science: "時速100キロ超の列車の制動距離は数百メートル単位だ。線路上に「どちらが先に避けるか」の対等な勝負はない。"
          },
          "#123": {
            title: "先頭車両が見える前に路盤を降り、一晩中笑いものにされる",
            outcome: "空のビール缶をレールの中央に置き、「空き缶に度胸試しを代行させる」と宣言。数分後、列車がアルミ缶を紙切れのように押し潰したのを見て、仲間の酔いが一気に半分覚めた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "仲間のカウントダウンが始まる前に線路から退出し、度胸試しを拒否した。"
            },
            fact: "仲間のカウントダウンが始まる前に線路から退出し、度胸試しを拒否した。",
            science: "アルコールは勇気と判断力の落差を広げるだけで、逃げる速度を1ミリも速くしてはくれない。"
          },
          "#124": {
            title: "飲酒状態で線路中央に立ち列車と度胸試し、避けきれず衝突",
            outcome: "迫りくるヘッドライトを見つめ、「あと3秒耐えて飛び出せば全員の歓声を浴びられる」と思った。酒がバランスと初動を鈍らせ、風圧に車体側へ引き寄せられた現場には、ブレーキの金属音だけが残った。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "酒と賭けに突き動かされ、最後の1秒まで粘ってから横に避けようとした。"
            },
            fact: "酒と賭けに突き動かされ、最後の1秒まで粘ってから横に避けようとした。",
            science: "数千トンの鋼鉄の前では、人間の度胸など1ミリ秒の減速すら生み出せない。"
          }
        }
      }
    },
    "c05_shallow_dive": {
      en: {
        location: "Mountain Gorge · Waterfall Pool",
        tarot: {
          prophecy: "\"What the water hides is not always depth; sometimes it only conceals how hard the bottom is.\"",
          upright: "Prudent Evasion",
          reversed: "Unmeasured Depth"
        },
        nodes: {
          step1: {
            title: "High Rock Ledge by the Falls",
            desc: "Two hours of hiking brings you to a hidden waterfall. Afternoon storms left the plunge pool a deep, opaque jade. Several hikers in your group claim people cliff-dive here all the time and urge you to go first.",
            caption: "Nine-meter cliff · Opaque jade pool below",
            choices: [
              "Drop a heavy rock from the nine-meter ledge as a 'depth probe'—one dull thud tells you everything",
              "Walk to the edge of the nine-meter rock face to check the current"
            ]
          },
          step2: {
            title: "The Take-Off Lip",
            desc: "Looking down nine meters, the dark jade surface looks as smooth as polished stone, hiding the bottom completely. Below, someone raises a phone and starts counting down: \"Three, two, one!\"",
            caption: "Cliff lip · Friends below counting down on camera",
            choices: [
              "Take the gentle slope down instead, putting on a dead-serious face: \"Could be a monster down there.\"",
              "Take three running steps and swan-dive headfirst off the cliff"
            ]
          }
        },
        endings: {
          "#125": {
            title: "Test the depth first and scrap the dive",
            outcome: "You drop a hefty boulder from the nine-meter ledge as a makeshift sonar. It lands with a dull 'thunk'—hitting solid rock barely five feet below the surface. The entire group goes dead silent.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Probed the bottom to find waist-deep water and chose the stone steps instead."
            },
            fact: "Probed the bottom to find waist-deep water and chose the stone steps instead.",
            science: "Murky water you cannot see through does not mean it is deep; it usually just hides the boulders at the worst possible depth."
          },
          "#126": {
            title: "Skip the ten-meter leap and settle for wading waist-deep",
            outcome: "You casually hike down the side trail while lecturing everyone on underwater geology. Once you wade in, your feet immediately brush jagged concrete slabs washed down by last year's typhoon.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Noticed pale churned water while hesitating at the edge and took the gentle slope."
            },
            fact: "Noticed pale churned water while hesitating at the edge and took the gentle slope.",
            science: "Every blind dive is just using your cervical spine as a depth gauge."
          },
          "#127": {
            title: "Dive headfirst into an opaque waterfall pool, striking a hidden slab",
            outcome: "The pool looks deep and inviting as you take three running steps and launch cleanly into the air to cheers. Five feet beneath the surface sits a flat, silt-dusted boulder. Your neck snaps on impact, and you never resurface.",
            sync: {
              label: "Historical Sync 100%",
              note: "Ran and dove headfirst from height without checking water depth."
            },
            fact: "Ran and dove headfirst from height without checking water depth.",
            science: "The water's surface reflects the sky, not the depth of the floor."
          }
        }
      },
      ja: {
        location: "山間渓谷・滝壺の深淵",
        tarot: {
          prophecy: "「水色が隠すのは深さとは限らない。ただ硬さを静かに隠しているだけのこともある。」",
          upright: "慎重な回避",
          reversed: "未測の深淵"
        },
        nodes: {
          step1: {
            title: "滝横の高岩プラットフォーム",
            desc: "2時間の山道を登ってようやく秘境の滝にたどり着いた。ここ数日の夕立で滝壺は濃い青濁色をしている。同行の登山仲間は「ここは昔から飛び込みスポットだ」と盛り上がり、かっこよく飛び込んでみせろと煽る。",
            caption: "高さ9メートルの岩壁・眼下の滝壺は青く濁っている",
            choices: [
              "9メートルの高さから大きな石を「探査機」として落とす。鈍い音がすれば異常確定だ",
              "9メートルの岩壁の縁に立ち、まず下の水流の向きを見てみる"
            ]
          },
          step2: {
            title: "助走と踏み切りの縁",
            desc: "9メートルの高さから見下ろすと、深い青色の水面は静かな翡翠のようだが、水底の輪郭はまったく見えない。下ではすでに誰かがスマホを構えて「3、2、1」とカウントを始めている。",
            caption: "岩壁の縁・下で仲間がスマホを構えてカウントダウン",
            choices: [
              "脇の緩やかな斜面から歩いて入水し、「水底に怪物がいるかも」と真顔でみんなを止める",
              "3歩助走をつけて頭から岩壁を飛び出し、完璧な入水を決める"
            ]
          }
        },
        endings: {
          "#125": {
            title: "先に水深を測り、飛び込みを思いとどまる",
            outcome: "9メートルの岩壁から大きな石を探査機代わりに落としたところ、「ドン」という鈍い音が響いた。水面下わずか1.5メートルに硬い岩盤があったのだ。その場が一瞬で静まり返った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "水深が腰ほどしかないと確かめ、石段から降りることにした。"
            },
            fact: "水深が腰ほどしかないと確かめ、石段から降りることにした。",
            science: "濁って底が見えない水域は深いとは限らない。たいていは暗礁を絶妙な深さに隠しているだけだ。"
          },
          "#126": {
            title: "10メートルの岩壁からのダイブを諦め、半身だけ水に浸かる",
            outcome: "優雅に脇の斜面から水に入り、地質学者のように真顔でみんなを諭した。実際に浅瀬へ入ってみると、水底は昨年の台風で流れてきた鋭利なコンクリート塊だらけだった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "崖際で迷っているうちに水面の白濁に気づき、脇の緩斜面を選んだ。"
            },
            fact: "崖際で迷っているうちに水面の白濁に気づき、脇の緩斜面を選んだ。",
            science: "事前確認なしの飛び込みは毎回、自分の頚椎を測深棒にしているようなものだ。"
          },
          "#127": {
            title: "濁った滝壺へ頭から飛び込み、隠れた岩盤に激突",
            outcome: "水面は深く青い凪に見え、あなたは3歩助走して歓声の中で美しく飛び込んだ。ところが水面下1.5メートルには泥砂に隠れた平らな巨岩があり、脊椎を折って二度と浮かび上がらなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "水深を確認せず、高所から助走をつけて頭から飛び込んだ。"
            },
            fact: "水深を確認せず、高所から助走をつけて頭から飛び込んだ。",
            science: "水面が映しているのは空の色であって、水底の深さではない。"
          }
        }
      }
    },
    "c06_balcony_pool": {
      en: {
        location: "4th-Floor Apartment Balcony · Courtyard Kiddie Pool",
        tarot: {
          prophecy: "\"The price of treating peril like a childhood game is that gravity refuses to use your scale.\"",
          upright: "Prudent Evasion",
          reversed: "Misplaced Nostalgia"
        },
        nodes: {
          step1: {
            title: "Rowdy Fourth-Floor Balcony",
            desc: "Halfway through a rooftop party, someone fills a tiny inflatable pool in the courtyard below and swears whoever jumps into that blue ring from the fourth-floor balcony never pays for drinks again. Twenty people are already craning their necks below with phones out.",
            caption: "4th-Floor Balcony · Tiny inflatable pool in the courtyard",
            choices: [
              "Drop a watermelon first to test the trajectory: \"If the melon survives, I jump!\"",
              "Climb onto the outside ledge of the railing and line up the blue circle below"
            ]
          },
          step2: {
            title: "Twelve-Meter Vertical Drop",
            desc: "Once one foot is on the outer ledge, you realize that from twelve meters up, a two-meter inflatable pool looks the size of a coffee cup—surrounded entirely by unforgiving courtyard tile.",
            caption: "Twelve meters up · The blue pool shrinks to a dot",
            choices: [
              "Yell \"Hold on, grabbing my lucky swim trunks!\" mid-countdown and quietly take the stairs down",
              "Spread your arms and leap, trusting your mid-air balance to hit the splash"
            ]
          }
        },
        endings: {
          "#128": {
            title: "Pull your foot back inside and forfeit the party's insane bet",
            outcome: "You heave a big watermelon over the fourth-floor railing: \"If it survives, I jump!\" The melon misses the pool by half a meter and explodes into red pulp on the tiles, silencing all twenty onlookers.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Hit the brakes while friends set up their cameras, refusing to jump from the fourth floor."
            },
            fact: "Hit the brakes while friends set up their cameras, refusing to jump from the fourth floor.",
            science: "From four stories up, the target is always smaller than the margin of error on a human parabola."
          },
          "#129": {
            title: "Claim you are fetching a floatie and sneak down the stairwell",
            outcome: "Mid-countdown, you shout \"Gotta grab my cool trunks!\" then casually walk down four flights of stairs and plop into the shin-deep kiddie pool like nothing happened.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Felt the wind and height, backed out, and took the stairs to the ground floor."
            },
            fact: "Felt the wind and height, backed out, and took the stairs to the ground floor.",
            science: "Gravitational acceleration does not go easy on you just because someone parked an inflatable vinyl ring at the bottom."
          },
          "#130": {
            title: "Leap from a fourth-floor balcony toward a kiddie pool, missing the mark",
            outcome: "Arms wide, you soar off the balcony to become a party legend. Wind and a slight angle shift your arc by half a meter, slamming your head and chest straight onto the concrete courtyard tiles beside the pool.",
            sync: {
              label: "Historical Sync 100%",
              note: "Overestimated mid-air body control and jumped straight off the fourth floor."
            },
            fact: "Overestimated mid-air body control and jumped straight off the fourth floor.",
            science: "An inflatable pool cannot even cushion a fall from the second floor, let alone the fourth."
          }
        }
      },
      ja: {
        location: "マンション4階ベランダ・中庭のビニールプール",
        tarot: {
          prophecy: "「危険を子どもの遊びと勘違いした代償は、重力があなたの縮尺に合わせてくれないことだ。」",
          upright: "慎重な回避",
          reversed: "童心の錯置"
        },
        nodes: {
          step1: {
            title: "騒がしい4階のベランダ",
            desc: "パーティーの途中で誰かが中庭の小型ビニールプールに水を張り、「4階からあの青い輪の中に飛び込めたら一生酒代タダ」と言い出した。下ではすでに20人がスマホを構えて見上げている。",
            caption: "4階ベランダ・中庭に置かれた小さなビニールプール",
            choices: [
              "まずスイカを1玉落として放物線を試す。「スイカが割れなかったら跳んでやるよ！」",
              "ベランダの手すりの外側へ跨ぎ、真下の青い円に照準を合わせる"
            ]
          },
          step2: {
            title: "12メートルの垂直落差",
            desc: "手すりの外に片足を乗せて初めて気づく。高さ12メートルから見下ろすと、直径2メートルのプールはコーヒーカップほどにしか見えず、周囲は硬いタイル張りだ。",
            caption: "高さ12メートル・青いプールが豆粒に見える",
            choices: [
              "カウントダウン中に「かっこいい水着に着替えてくる！」と叫び、しれっと階段で1階へ降りる",
              "両手を広げて飛び出し、空中バランスで水しぶきの中に着水する"
            ]
          }
        },
        endings: {
          "#128": {
            title: "足をベランダへ戻し、狂ったパーティーの賭けを降りる",
            outcome: "大きなスイカを抱えて4階から落下実験。「割れなかったら跳ぶ！」と宣言した直後、スイカはプールを50センチ外れてタイルの上で赤い泥と化し、下の20人は一瞬で黙り込んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "友人が録画を始める直前でブレーキを踏み、4階からのダイブを拒否した。"
            },
            fact: "友人が録画を始める直前でブレーキを踏み、4階からのダイブを拒否した。",
            science: "4階の高さから見下ろすと、標的はつねに物理的な放物線の誤差よりも小さい。"
          },
          "#129": {
            title: "浮き輪を取ってくると誤魔化し、こっそり階段で下へ逃げる",
            outcome: "カウントダウン中に「かっこいい海パン履いてくる！」と叫び、そのまま階段で1階へ降りてすねまでの深さのビニールプールに座り込み、しらばっくれて命を拾った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "風と高度を肌で感じて直前で退き、階段で1階へ降りる道を選んだ。"
            },
            fact: "風と高度を肌で感じて直前で退き、階段で1階へ降りる道を選んだ。",
            science: "高さがもたらす重力加速度は、下にビニール製の空気クッションが置いてあるからといって手加減してくれない。"
          },
          "#130": {
            title: "4階ベランダから小型プールへダイブし、着地点を外す",
            outcome: "歓声の中で両手を広げて飛び出し、水しぶきに飛び込めば伝説になれると思った。風と踏み切り角度が50センチずれ、頭と胸がプール横のコンクリートタイルに直撃した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "空中で体を制御できると過信し、4階から直接飛び降りた。"
            },
            fact: "空中で体を制御できると過信し、4階から直接飛び降りた。",
            science: "ビニールプールの水深と緩衝力は、2階からの衝撃すら受け止められない。まして4階など論外だ。"
          }
        }
      }
    },
    "c07_septic_phone": {
      en: {
        location: "Old Alleyway · Underground Septic Manhole",
        tarot: {
          prophecy: "\"When you obsess over what fell, you breathe in air that makes you forget how to breathe.\"",
          upright: "Prudent Evasion",
          reversed: "Phantom in the Mist"
        },
        nodes: {
          step1: {
            title: "Open Manhole Rim",
            desc: "Your six-month-old phone—loaded with unbacked client files and photos—just slipped down an inspection hatch. You pry the lid open and shine a light down: the screen is still glowing faintly on the surface, right as a sharp rotten-egg stench hits your nose.",
            caption: "Underground Manhole · Pungent rot rising from below",
            choices: [
              "Nearly gag from the foul stench—too disgusting, just slide the manhole cover right back on",
              "The phone is right by the ladder—hold your breath, grab it in 10 seconds, and skip calling the fire department"
            ]
          },
          step2: {
            title: "Brink of the Oxygen-Free Shaft",
            desc: "A passing neighbor peers down and says he wouldn't go down there for anything. He tells you either to pay a vacuum truck to pump it dry, or just hold your breath and grab it in ten seconds.",
            caption: "Narrow Iron Ladder · Stifling, acrid air below",
            choices: [
              "Tie a magnet to a long string for 'septic claw-machine fishing'—if that fails, call a truck",
              "Take one deep breath, hold it tight, and scramble down the ladder for the phone"
            ]
          }
        },
        endings: {
          "#131": {
            title: "Stare into the pit and accept buying a new phone and rebuilding files",
            outcome: "You shut the manhole and declare your phone an honorary member of the biogas ecosystem, then buy a new one the next day. The data is gone, but hydrogen sulfide never gets a shot at your lungs.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Backed away immediately upon smelling foul gas and never climbed into the tank."
            },
            fact: "Backed away immediately upon smelling foul gas and never climbed into the tank.",
            science: "Phone data can be rebuilt with money; consciousness in an anoxic septic pit expires in seconds."
          },
          "#132": {
            title: "Wait by the manhole for a vacuum truck, paying a painful bill",
            outcome: "You try magnet-fishing like an underground claw machine, come up empty, and pay for a pro pump truck. The technician's gas detector screams the moment he lowers it in, making your neighbor break into a cold sweat.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Refused to climb into the confined tank and hired professionals instead."
            },
            fact: "Refused to climb into the confined tank and hired professionals instead.",
            science: "The real danger in a sealed septic tank is not filth; it is invisible gas that kills faster than drowning."
          },
          "#133": {
            title: "Climb into an anoxic septic pit for a phone, blacking out in two seconds",
            outcome: "Seeing your screen still glowing in the sludge, you figure one held breath will last ten seconds. Halfway down the ladder, concentrated hydrogen sulfide and zero oxygen cut off your brain. You slip silently into the pit, nearly taking your arriving relative down with you.",
            sync: {
              label: "Historical Sync 100%",
              note: "Climbed into an unventilated biogas tank on a single held breath."
            },
            fact: "Climbed into an unventilated biogas tank on a single held breath.",
            science: "Toxic gas in confined underground pits strips away muscle control before you can even shout for help."
          }
        }
      },
      ja: {
        location: "古い路地裏・地下浄化槽マンホール",
        tarot: {
          prophecy: "「失ったものに執着するとき、呼吸を忘れさせる空気を吸い込むことになる。」",
          upright: "慎重な回避",
          reversed: "霧中の幻影"
        },
        nodes: {
          step1: {
            title: "開けたマンホールの口",
            desc: "買って半年のスマホが点検口に落ちた。中にはバックアップなしの顧客データと写真が全部入っている。蓋を開けて照らすと水面で画面が微かに光っているが、同時に鼻を突く腐卵臭が吹き上がってきた。",
            caption: "地下マンホール・強烈な腐敗臭が立ち昇る",
            choices: [
              "鼻を突く悪臭に吐きそうになり、汚すぎてそのまま蓋を閉めて諦める",
              "スマホは梯子のすぐ横だ。息を止めて10秒で拾えば消防を呼ぶまでもない"
            ]
          },
          step2: {
            title: "無酸素井戸の縁",
            desc: "通りがかった近所の住人が覗き込み、「俺なら絶対降りないね」と言う。大金を払ってバキュームカーに吸い出してもらうか、一息止めて10秒で拾ってくるかの二択だと助言された。",
            caption: "狭い鉄梯子・底の空気は蒸し暑く鼻を刺す",
            choices: [
              "長い紐に磁石を結んで「地下UFOキャッチャー」を試す。ダメなら業者を呼ぶ",
              "大きく息を吸って止め、鉄梯子を一気に降りてスマホを拾う"
            ]
          }
        },
        endings: {
          "#131": {
            title: "深い穴を見つめ、新機種購入とデータ再構築の痛みを呑む",
            outcome: "マンホールの蓋を閉めて「メタンガス生態系への移籍」を宣言し、翌日には新しいスマホを購入。データは消えたが、硫化水素に呼吸を奪われることはなかった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "鼻を突く腐敗臭を感じて即座に退き、地下槽へ降りなかった。"
            },
            fact: "鼻を突く腐敗臭を感じて即座に退き、地下槽へ降りなかった。",
            science: "スマホのデータは金で作り直せるが、無酸素のガス槽での意識は数秒しか持たない。"
          },
          "#132": {
            title: "マンホールの外でバキュームカーを待ち、高い授業料を払う",
            outcome: "磁石付きの釣り糸で地下UFOキャッチャーを試みるも空振りし、観念して専門業者を呼んだ。作業員がガス検知器を下ろした瞬間に警報が鳴り響き、近所の住人も冷や汗をかいた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "狭い槽内へ自力で降りず、費用をかけて専門業者に処理を任せた。"
            },
            fact: "狭い槽内へ自力で降りず、費用をかけて専門業者に処理を任せた。",
            science: "密閉された浄化槽で見えないのは汚れではない。溺れるより速く命を奪う無色の毒ガスだ。"
          },
          "#133": {
            title: "スマホを拾うため無酸素の浄化槽へ降り、2秒で意識喪失",
            outcome: "泥水の中で光る画面を見て、息を止めれば10秒で戻れると思った。梯子を半分降りたところで高濃度の硫化水素と酸欠が脳への酸素供給を断ち、声も出せず底へ滑り落ち、助けに来た家族まで道連れにしかけた。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "換気もせず息止めだけで密閉されたメタンガス槽に降りた。"
            },
            fact: "換気もせず息止めだけで密閉されたメタンガス槽に降りた。",
            science: "地下の密閉槽に溜まる毒ガスは、助けを呼ぶ前に筋力を奪い去る。"
          }
        }
      }
    },
    "c08_antifreeze_drink": {
      en: {
        location: "Garage Workbench · Plastic Beverage Bottle",
        tarot: {
          prophecy: "\"The deadliest poison is never bitter; it tastes sweet enough that you hate to set the cup down.\"",
          upright: "Prudent Evasion",
          reversed: "Deceptive Nectar"
        },
        nodes: {
          step1: {
            title: "Stuffy Garage Workbench",
            desc: "Back from a ten-kilometer run, your throat feels like sandpaper. On the garage workbench sits a half-full bottle of crisp, clear blue-green liquid inside a sports drink bottle—looking like instant salvation.",
            caption: "Garage Workbench · Unlabeled bottle of blue-green liquid",
            choices: [
              "Catch a weird sweet smell, treat it as 'expired modern art,' dump it down the sink, and walk to the store",
              "Twist off the cap without thinking and take a small sip to wet your throat"
            ]
          },
          step2: {
            title: "Suspiciously Syrupy Sweetness",
            desc: "The liquid hits your tongue unexpectedly sweet, missing the usual salty citrus tang and leaving an oily slickness. A vague memory surfaces of decanting leftover car antifreeze into an empty bottle last week.",
            caption: "No fizz · Thick, strangely sweet mouthfeel",
            choices: [
              "Spit it out and rush to the ER with the bottle as evidence: \"Doc, I just kissed antifreeze.\"",
              "Probably just tastes sweeter warmed up—tilt your head back and chug the rest"
            ]
          }
        },
        endings: {
          "#134": {
            title: "Spit at the weird smell and dump the bottle, wasting a few bucks",
            outcome: "That eerie syrupy odor trips every alarm. You pour the whole bottle down the drain and walk two hundred meters to a convenience store instead of betting your kidneys on mystery blue juice.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Noticed the off-smell before swallowing, spit it out, and rinsed."
            },
            fact: "Noticed the off-smell before swallowing, spit it out, and rinsed.",
            science: "Industrial solvents poured into drink bottles never come with a warning label about how sweet they taste."
          },
          "#135": {
            title: "Sip, notice the anomaly, and rush to the ER for a miserable night",
            outcome: "You spit immediately and sprint to emergency with the original bottle: \"Doc, I just had a close encounter with antifreeze.\" Skipping guesswork, you get the antidote in time to save your kidneys.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Recognized the unnatural syrupy sweetness and rushed to the ER with the bottle."
            },
            fact: "Recognized the unnatural syrupy sweetness and rushed to the ER with the bottle.",
            science: "Ethylene glycol turns into lethal crystals only after your body metabolizes it; waiting half a day is often too late."
          },
          "#136": {
            title: "Chug blue automotive antifreeze thinking it was a sports drink",
            outcome: "With a runner's parched throat, you tilt your head back and gulp down most of the cool blue-green liquid, even thinking it tastes smoother and sweeter than usual. Hours later, nausea and acute kidney failure hit, and you never wake up.",
            sync: {
              label: "Historical Sync 100%",
              note: "Failed to verify the bottle's contents and downed ethylene glycol as hydration."
            },
            fact: "Failed to verify the bottle's contents and downed ethylene glycol as hydration.",
            science: "Antifreeze is dangerous precisely because it goes down as sweet as syrup."
          }
        }
      },
      ja: {
        location: "ガレージの作業台・ペットボトル飲料",
        tarot: {
          prophecy: "「最も危険な毒酒は決して苦くない。グラスを置きたくなくなるほど甘いものだ。」",
          upright: "慎重な回避",
          reversed: "偽りの甘露"
        },
        nodes: {
          step1: {
            title: "蒸し暑いガレージの作業台",
            desc: "10キロ走って帰宅し、喉が焼けつくように乾いている。ガレージの作業台に、スポーツドリンクのペットボトルに入った冷たそうな青緑色の液体が半分残っている。最高に喉を潤してくれそうだ。",
            caption: "ガレージの作業台・ラベルのない青緑色の液体",
            choices: [
              "変な甘い匂いに気づいて「賞味期限切れアート」として流しに捨て、コンビニへ本物を買いに行く",
              "深く考えずキャップを開け、まず一口だけ含んで喉を潤す"
            ]
          },
          step2: {
            title: "異常に甘い舌触り",
            desc: "口に含むと驚くほど甘いが、いつものスポーツドリンクの塩気や柑橘の香りはなく、わずかにぬめりがある。先週、余った車の不凍液を空のボトルに小分けした記憶がうっすら蘇る。",
            caption: "炭酸なし・とろみのある甘い口当たり",
            choices: [
              "吐き出して即座にその青水ボトルを証拠として救急へ駆け込む。「先生、不凍液と濃厚接触しました」",
              "ぬるくなって甘く感じるだけだろうと、上を向いて一気に飲み干す"
            ]
          }
        },
        endings: {
          "#134": {
            title: "異臭に気づいて吐き出し全量廃棄、飲み物代を無駄にする",
            outcome: "その不気味な甘ったるい匂いに即座に気づいて流しへ全量廃棄。謎の青い液体に自分の腎臓を賭けるくらいなら、200メートル歩いてコンビニで本物のドリンクを買う。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "飲み込む前に匂いの異常に気づき、吐き出してうがいをした。"
            },
            fact: "飲み込む前に匂いの異常に気づき、吐き出してうがいをした。",
            science: "飲料ボトルに詰め替えられた工業用溶剤は、自分がどれだけ甘いかラベルで警告してくれない。"
          },
          "#135": {
            title: "一口飲んで異変を察知し即受診、一晩中苦しい治療に耐える",
            outcome: "一口吐き出して原液ボトルごと救急外来へ駆け込み「先生、不凍液と濃厚接触しました」と申告。問診の手間を省いて解毒剤を間に合わせ、腎臓を守りきった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "不自然な甘さとぬめりに気づき、元のボトルを持ってすぐ救急へ走った。"
            },
            fact: "不自然な甘さとぬめりに気づき、元のボトルを持ってすぐ救急へ走った。",
            science: "エチレングリコールは体内で代謝されてから致死的な結晶に変わる。半日様子を見たら手遅れになることが多い。"
          },
          "#136": {
            title: "青い不凍液をスポーツドリンクと勘違いしてゴクゴク飲む",
            outcome: "激走後の乾ききった喉に、上を向いて冷たい青緑色の液体を大量に流し込み、いつもより甘くて飲みやすいとすら思った。数時間後に吐き気と腎不全が相次いで襲い、二度と目を覚まさなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "中身を確認せず、エチレングリコールを水分補給として一気飲みした。"
            },
            fact: "中身を確認せず、エチレングリコールを水分補給として一気飲みした。",
            science: "工業用不凍液が危険なのは、まさにシロップのように甘いからだ。"
          }
        }
      }
    },
    "c09_stop_rolling_car": {
      en: {
        location: "Apartment Driveway Slope · Concrete Wall",
        tarot: {
          prophecy: "\"You think you are guarding what you own, forgetting you stand in the path of something far heavier.\"",
          upright: "Prudent Evasion",
          reversed: "Vain Hubris"
        },
        nodes: {
          step1: {
            title: "Unbraked Tailgate",
            desc: "You just stepped out to grab something, and because the parking brake was not pulled tight, your SUV starts rolling backward down the driveway toward a brick wall. Your six-month-old bumper is about to kiss masonry while neighbors gasp.",
            caption: "Driveway Slope · SUV rolling steadily backward",
            choices: [
              "Hop onto the lawn: \"Insurance collects premiums all year—today they earn their keep.\"",
              "It's barely moving faster than walking speed—brace both hands against the tailgate to stop it"
            ]
          },
          step2: {
            title: "Between Bumper and Brick",
            desc: "One and a half tons of steel gathers speed down the slope, now barely two meters from the brick wall. You are too late to reach the driver's door—unless you step behind the tailgate and brace it with your body.",
            caption: "Picking up speed · Less than two meters to the wall",
            choices: [
              "Give up on playing human shield, jam a large rock under the rear tire, and dive clear",
              "Plant yourself between the tailgate and the wall, bracing hard with both hands and shoulders"
            ]
          }
        },
        endings: {
          "#137": {
            title: "Jump clear as the car slides into a ditch, eating the tow and repair bill",
            outcome: "You sidestep onto the grass and let your bumper negotiate with the flowerbed: \"Insurance finally gets to work today.\" The repair bill stings, but both legs remain unbroken.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Abandoned bare-hand stopping as the car accelerated and stepped aside."
            },
            fact: "Abandoned bare-hand stopping as the car accelerated and stepped aside.",
            science: "No pair of hands can cancel the momentum of a rolling car; sheet metal bends back, bones do not."
          },
          "#138": {
            title: "Avoid standing in front of the car, taking a rough tumble on asphalt to live",
            outcome: "You refuse to become a human wheel chock, shove a curb stone behind the rear tire, and roll clear. The car catches with minor scrapes, and you stay out from under the axle.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Got knocked down reaching for the door and rolled clear of the tire path."
            },
            fact: "Got knocked down reaching for the door and rolled clear of the tire path.",
            science: "As long as you are not standing on that straight line down the slope, every collision leaves you an exit."
          },
          "#139": {
            title: "Try to stop a rolling car with your body, crushed against the wall",
            outcome: "As the SUV rolls toward the concrete wall, your first thought is saving the bumper. You plant your shoulders against the tailgate and push with all your might. Fifteen hundred kilograms of steel does not slow an inch, pinning you flat between bumper and wall.",
            sync: {
              label: "Historical Sync 100%",
              note: "Attempted to brace a 1.5-ton rolling SUV with hands and shoulders."
            },
            fact: "Attempted to brace a 1.5-ton rolling SUV with hands and shoulders.",
            science: "Affection for a beloved car often makes people forget they are far softer than the bodywork."
          }
        }
      },
      ja: {
        location: "マンションの坂道車路・コンクリート壁前",
        tarot: {
          prophecy: "「所有物を守っているつもりで、もっと重いものの軌道上に立っていることを忘れている。」",
          upright: "慎重な回避",
          reversed: "虚妄の自負"
        },
        nodes: {
          step1: {
            title: "サイドブレーキの甘い車尾",
            desc: "車を停めて荷物を取りに降りた瞬間、サイドブレーキが甘かったせいでSUVが坂道に沿って後ろのレンガ壁へじわじわ後退し始めた。買って半年のバンパーがぶつかりそうになり、近所の住人も悲鳴を上げる。",
            caption: "マンション坂道・SUVがゆっくり後退中",
            choices: [
              "そのまま横の芝生へ避ける。「保険会社に毎年こんだけ払ってるんだ、今日こそ働いてもらおう」",
              "まだ歩く程度の速さだ。後ろから両手で踏ん張れば押し止められるはず"
            ]
          },
          step2: {
            title: "車尾とレンガ壁のあいだ",
            desc: "1.5トンの鉄の塊は坂道でどんどん加速し、後ろの壁まで残り2メートルを切った。今から運転席へ回り込むのは無理だ。車の後ろに回り込んで体で受け止めるしかない。",
            caption: "車速が上昇・壁まであと2メートル未満",
            choices: [
              "肉盾になるのを諦め、大石を拾って後輪の下に噛ませて飛び退く",
              "車尾と壁のあいだに立ち、両手と肩で死ぬ気で押し止める"
            ]
          }
        },
        endings: {
          "#137": {
            title: "坂道から飛び退き車が溝へ滑落、高額なレッカーと修理代を払う",
            outcome: "横の芝生へ避けてバンパーと花壇の交渉に任せることに。「保険会社に毎年払ってる分、今日こそ仕事してもらう」。修理代は痛いが両足は無事だ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "車体が加速した時点で素手での阻止を諦め、路肩へ退避した。"
            },
            fact: "車体が加速した時点で素手での阻止を諦め、路肩へ退避した。",
            science: "転がり落ちる車の運動エネルギーは両手で相殺できない。鉄板は板金できても骨は戻らない。"
          },
          "#138": {
            title: "車の正面には立たず、アスファルトに転がり落ちて命を拾う",
            outcome: "人間輪止めになるのをやめ、道端の大石を後輪の下に蹴り込んで転がり避けた。車は引っかかって軽い擦り傷で済み、タイヤに巻き込まれずに済んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "運転席のドアを開けようとして引き倒された勢いで、タイヤの進路から転がり出た。"
            },
            fact: "運転席のドアを開けようとして引き倒された勢いで、タイヤの進路から転がり出た。",
            science: "坂の下のその一直線上にさえ立っていなければ、どんな衝突にもまだ逃げ道がある。"
          },
          "#139": {
            title: "サイドブレーキを引かずに滑落する車を肉体で止めようとし、挟まれ死亡",
            outcome: "車がコンクリート壁へ向かって滑り出したとき、あなたの頭に浮かんだのは「バンパーを傷つけられない」だった。車の後ろに立って肩で必死に押し返そうとしたが、1.5トンの鋼鉄は1ミリも減速せず、壁と車尾のあいだに押し潰された。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "1.5トンの滑り落ちるSUVを両手と肩で受け止めようとした。"
            },
            fact: "1.5トンの滑り落ちるSUVを両手と肩で受け止めようとした。",
            science: "愛車への未練は、人間が車体よりずっと脆いという事実を簡単に忘れさせる。"
          }
        }
      }
    },
    "c10_typhoon_wave": {
      en: {
        location: "East Coast Breakwater · Tetrapod Crest",
        tarot: {
          prophecy: "\"Raise a cup where the surges meet, and the sea never saves you a seat.\"",
          upright: "Prudent Evasion",
          reversed: "Overflowing Surge"
        },
        nodes: {
          step1: {
            title: "Gale-Lashed Breakwater",
            desc: "Chasing viral 'Typhoon Frontline' footage, you and a friend rode forty minutes on scooters to the seawall. Coast guard loudspeakers are ordering everyone clear, yet your friend laughs and waves his phone: since you wore raincoats, might as well grab two seconds of spray.",
            caption: "Coastal Seawall · Spray flying over the crest",
            choices: [
              "Duck behind the inner concrete wall and poke a selfie stick over the top: \"Viewers only see the waves, not the wall.\"",
              "The waves are still way out from the seawall—step onto the first tetrapod for 5 seconds and hop back"
            ]
          },
          step2: {
            title: "Before the Black Wall Rises",
            desc: "Slick algae coats every tetrapod while the gale nearly knocks you off balance. Mist splashes your lens just as the horizon swells into a dark wave twice as tall as the rest, charging fast.",
            caption: "Tetrapod Crest · Abnormal black swell rising offshore",
            choices: [
              "The sea spray makes your phone screen too wet and slippery to hold—pocket it and retreat behind the inner concrete wall",
              "Hold the camera high with your back to the sea for two more seconds to catch the splash behind you"
            ]
          }
        },
        endings: {
          "#140": {
            title: "Retreat to the road behind the seawall, missing the money shot",
            outcome: "Safe behind the concrete barrier, you poke your selfie stick over the edge for dramatic wave footage. Online viewers see only roaring surf and never guess you were sheltered the whole time—an A-list stunt double of your own.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Left the tetrapod zone upon hearing coast guard warnings and crashing surf."
            },
            fact: "Left the tetrapod zone upon hearing coast guard warnings and crashing surf.",
            science: "Tetrapod gaps are engineered to absorb ocean energy, not to serve as your tripod."
          },
          "#141": {
            title: "Get snapped awake by spray on the first tetrapod and scramble ashore",
            outcome: "One cold blast of mist on your lens sends you crawling back to safety: \"Stream's over!\" Seconds later, a monster wave crests right over the spot where you were standing.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Felt the slick algae underfoot and saw the approaching swell, retreating immediately."
            },
            fact: "Felt the slick algae underfoot and saw the approaching swell, retreating immediately.",
            science: "During a typhoon, the deadliest waves are not the ones you see; they are the longer-period rogue surges stacking up behind them."
          },
          "#142": {
            title: "Pose on tetrapods during a typhoon for wave selfies, swept out to sea",
            outcome: "You shout \"This wave is insane!\" into the lens while a black wall of water twice the height of the seawall rises silently behind you. It slams down and sweeps you and your phone into the churning gaps between the tetrapods, never to surface again.",
            sync: {
              label: "Historical Sync 100%",
              note: "Ignored caution tape and swell alerts, climbing slick tetrapods to film with your back to the surf."
            },
            fact: "Ignored caution tape and swell alerts, climbing slick tetrapods to film with your back to the surf.",
            science: "Nature never trims wave height just to improve your framing."
          }
        }
      },
      ja: {
        location: "東海岸の防波堤・消波ブロック頂上",
        tarot: {
          prophecy: "「群れる波が集う場所で杯を掲げても、海は誰の席も空けてはおかない。」",
          upright: "慎重な回避",
          reversed: "満溢と決壊"
        },
        nodes: {
          step1: {
            title: "暴風雨の防波堤",
            desc: "「台風最前線」の迫力あるショート動画を撮るため、友人とバイクで40分かけて海辺の堤防へ乗り付けた。海上保安庁の広報が立ち入り禁止を叫んでいるが、友人は「せっかくカッパ着て来たんだし2秒だけ波しぶき撮ろうぜ」とスマホを構える。",
            caption: "海岸防波堤・波しぶきが堤防を越えて飛ぶ",
            choices: [
              "堤防内側のコンクリート壁の後ろに隠れ、自撮り棒だけ伸ばして撮る。「視聴者には波しか映らない」",
              "波打ち際までまだ距離がある。1段目の消波ブロックで5秒だけ撮ってすぐ戻ろう"
            ]
          },
          step2: {
            title: "黒い水の壁が立つ直前",
            desc: "消波ブロックの表面は濡れた海藻で滑りやすく、強風で立っているのもやっとだ。波霧がレンズを濡らした直後、水平線に普段の倍はありそうな黒い高波が盛り上がり、猛スピードで迫ってくる。",
            caption: "消波ブロック頂上・沖合の海面が異様に盛り上がる",
            choices: [
              "潮風でスマホ画面が濡れて滑りやすくなったので、諦めて内側のコンクリート壁の裏へ戻る",
              "海を背にカメラを高く掲げてあと2秒粘り、大波が砕ける瞬間とのツーショットを狙う"
            ]
          }
        },
        endings: {
          "#140": {
            title: "堤防内側の道路へ引き返し、激浪ショットを撮り逃す",
            outcome: "堤防のコンクリート壁の内側に隠れ、自撮り棒だけ外へ伸ばして大波を撮影。ネットに上げた動画は壮絶な波しぶきだけで、壁の後ろで安全に撮っていたとは誰も気づかず、一流の演技派となった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "広報放送と波の轟音を聞き、消波ブロック地帯から退避した。"
            },
            fact: "広報放送と波の轟音を聞き、消波ブロック地帯から退避した。",
            science: "消波ブロックの隙間は波のエネルギーを殺すための構造であり、カメラマンの三脚代わりではない。"
          },
          "#141": {
            title: "1段目に乗った直後に飛沫で我に返り、慌てて岸へ這い戻る",
            outcome: "レンズに飛沫がかかった瞬間に四つん這いで安全地帯へ戻り「今日の配信終了！」と宣言。その直後、越波した大波がさっきまで立っていた場所を丸ごと飲み込んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "足元の苔の滑りと高波の接近を感じ取り、即座に堤防の上へ撤退した。"
            },
            fact: "足元の苔の滑りと高波の接近を感じ取り、即座に堤防の上へ撤退した。",
            science: "台風時に最も恐ろしいのは目に見える波ではなく、周期が長く突然重なり合う一発大波だ。"
          },
          "#142": {
            title: "台風の中、消波ブロックの上で高波自撮りをし、深海へさらわれる",
            outcome: "カメラに向かって「この波ヤバすぎ！」と叫んだ背後で、堤防の倍以上の高さがある黒い水の壁が静かに立ち上がった。崩れ落ちた大波はあなたをスマホごと消波ブロックの深い隙間と乱流へ叩き込み、二度と浮かび上がることはなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "規制線と高波警報を無視し、滑りやすい消波ブロックの頂上で波に背を向けて自撮りした。"
            },
            fact: "規制線と高波警報を無視し、滑りやすい消波ブロックの頂上で波に背を向けて自撮りした。",
            science: "大自然はあなたの画角を映えさせるために波の高さを手加減してくれたりはしない。"
          }
        }
      }
    },
    "c11_glacier_crevasse": {
      en: {
        location: "Alpine Icefield · Glacier Crevasse Snow Bridge",
        tarot: {
          prophecy: "\"Beneath the calmest white snow often lies a blue deep enough to swallow echoes.\"",
          upright: "Prudent Evasion",
          reversed: "Naive Trust"
        },
        nodes: {
          step1: {
            title: "Edge of the Blue Ice Valley",
            desc: "Sunlight turns the opposite ice wall a dreamy sapphire blue. Your entire photography tour raves about the angle, though a crevasse half-hidden by fresh snow separates you from it. The guide is sorting ropes behind you, shouting at everyone not to cross the marker flags.",
            caption: "Alpine Icefield · Sapphire ice wall glinting across the gap",
            choices: [
              "Stay put and zoom in with your telephoto lens: \"A little saturation slider makes it just as blue.\"",
              "While the guide is busy, step up to the crevasse rim to test how firm the snow is"
            ]
          },
          step2: {
            title: "Atop the Suspended Snow Bridge",
            desc: "You test one cautious step outward. A small clump of snow around your crampon drops silently into nothingness—and takes far too long to make no sound at all. Solid ice on the far side is just one big stride away.",
            caption: "Snow Bridge Rim · Fresh snow settling softly underfoot",
            choices: [
              "Drop backward onto solid ice the instant the snow sinks: \"Just testing load capacity for everyone!\"",
              "Take one big stride across the snow bridge to the far bank, snap two shots, and hop back"
            ]
          }
        },
        endings: {
          "#143": {
            title: "Obey the guide and pack up, watching other groups shoot the view",
            outcome: "You raise your telephoto lens and shoot the sapphire ice wall from behind the flags: \"Post-processing makes it pop just as hard!\" You get the hero shot without stepping onto a hollow snow lid.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Stopped at the crevasse edge and respected the rope boundary."
            },
            fact: "Stopped at the crevasse edge and respected the rope boundary.",
            science: "Snow on a glacier is often a paper-thin roof suspended over empty air."
          },
          "#144": {
            title: "Snow gives way on step one—throw yourself backward to live",
            outcome: "The instant the crust dips, you hurl yourself backward onto solid glacial ice, joking that you were \"stress-testing the snow bridge.\" The guide chews you out, but you keep your life.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Felt the snow bridge shift and immediately threw weight back onto solid ice."
            },
            fact: "Felt the snow bridge shift and immediately threw weight back onto solid ice.",
            science: "You can never tell how much weight a snow bridge holds just by looking at it."
          },
          "#145": {
            title: "Cross a glacier crevasse solo for a photo; snow bridge collapses",
            outcome: "It looks barely a meter wide—just hop over, grab two frames, and hop back. Your right boot touches the seemingly solid far lip, and the entire suspended snow bridge shatters, dropping you thirty meters into a blue ice chasm.",
            sync: {
              label: "Historical Sync 100%",
              note: "Unroped, tried to step across a snow-camouflaged glacier crevasse."
            },
            fact: "Unroped, tried to step across a snow-camouflaged glacier crevasse.",
            science: "On a glacier, the smoothest patch of snow often sits right above the deepest drop."
          }
        }
      },
      ja: {
        location: "高山氷原・氷河クレバスの雪橋",
        tarot: {
          prophecy: "「最も穏やかな白雪の下には、反響さえ飲み込む青が隠れていることが多い。」",
          upright: "慎重な回避",
          reversed: "無垢な誤信"
        },
        nodes: {
          step1: {
            title: "青い氷壁の谷縁",
            desc: "向かいの氷壁が陽光を浴びて幻想的なコバルトブルーに透けている。写真ツアーの全員が絶好の構図だと絶賛するが、あいだには新雪で半ば隠れたクレバスがある。ガイドは後方でロープを整理しながら「目印の旗を越えるな」と叫んでいる。",
            caption: "高山氷原・対岸の青い氷壁が陽を反射する",
            choices: [
              "その場から望遠レンズで引き寄せて撮る。「現像ソフトで彩度を上げれば同じくらい青くなる」",
              "ガイドがこちらに来る前に、クレバスの縁まで歩いて雪の硬さを確かめる"
            ]
          },
          step2: {
            title: "宙吊りの雪橋の上",
            desc: "試しに一歩外へ踏み出した瞬間、アイゼンの周りの白雪が音もなくひと塊崩れ落ち、どれだけ待っても着地音が聞こえない。対岸の平らな氷面まではあと大股一歩だ。",
            caption: "雪橋の縁・足元の新雪がわずかに沈む",
            choices: [
              "雪が沈んだ瞬間に後ろの硬い氷へ倒れ込む。「今の、雪橋の耐荷重テストだから」",
              "大股で雪橋を跨いで対岸へ渡り、2枚だけサッと撮って戻る"
            ]
          }
        },
        endings: {
          "#143": {
            title: "ガイドに従いカメラを仕舞い、別グループの撮影を見送る",
            outcome: "望遠レンズを構えて対岸の青い氷壁をバッチリ撮影。「レタッチで明るさを上げれば同じ青さだ！」宙吊りの薄い雪橋を渡ることなく大作をものにした。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "雪橋の縁で足を止め、安全ロープの距離制限を守った。"
            },
            fact: "雪橋の縁で足を止め、安全ロープの距離制限を守った。",
            science: "氷河表面の積雪は、下に何もない宙吊りの薄い蓋であることが多い。"
          },
          "#144": {
            title: "一歩目で雪が沈み、即座に後ろへ倒れ込んで命を拾う",
            outcome: "足元の雪が沈んだ瞬間に後ろの硬い氷面へ倒れ込み、「みんなのために雪橋の耐荷重を測ってやった」と笑ってごまかした。ガイドには怒鳴り散らされたが命は助かった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "雪橋が緩んで沈む感触を察知し、素早く重心を硬い氷面へ戻した。"
            },
            fact: "雪橋が緩んで沈む感触を察知し、素早く重心を硬い氷面へ戻した。",
            science: "雪橋が耐えられる重さは、見た目だけで判断できるものではない。"
          },
          "#145": {
            title: "対岸の風景を撮るため単独でクレバスを跨ぎ、雪橋崩壊で滑落",
            outcome: "幅1メートルほどにしか見えず、渡って2枚撮ればすぐ戻れると思った。対岸のしっかりしていそうな雪縁に右足を乗せた瞬間、宙吊りの雪橋がまるごと砕け、30メートル下の青い氷の裂け目へ墜落した。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "安全ロープを着けず、雪に覆われて偽装された氷河のクレバスを跨ごうとした。"
            },
            fact: "安全ロープを着けず、雪に覆われて偽装された氷河のクレバスを跨ごうとした。",
            science: "氷河の上で最も平らに見える雪面の下には、たいてい最も深い裂け目が口を開けている。"
          }
        }
      }
    },
    "c12_bison_selfie": {
      en: {
        location: "National Park · Prairie Roadside",
        tarot: {
          prophecy: "\"Those who treat a wild beast as a backdrop forget that the backdrop can sprint.\"",
          upright: "Prudent Evasion",
          reversed: "Romantic Charge"
        },
        nodes: {
          step1: {
            title: "Car-Lined Prairie Shoulder",
            desc: "A massive American bison is grazing right beside the road. Several tourists ahead have already hopped out with selfie sticks, creeping closer, and your friends in the car urge you to grab a 'zero-distance' shot with the giant.",
            caption: "Park Prairie · Other tourists stepping out to film",
            choices: [
              "Roll the driver's window halfway down and prop your phone up: \"Steel doors for backup—best angle right here.\"",
              "Step out onto the grass and edge closer, keeping a polite ten meters away for a clearer shot"
            ]
          },
          step2: {
            title: "The Moment Grazing Stops",
            desc: "You are now under ten meters from the bison. The nine-hundred-kilogram beast suddenly stops chewing, turns its massive head straight at you, and stamps a front hoof twice into the dirt. Another tourist yells, \"Quick, turn around and give a thumbs-up!\"",
            caption: "Ten meters out · The bison lifts its head and stamps",
            choices: [
              "See the hoof stamp and initiate an immediate tactical sprint back to the car: \"That was its polite goodbye!\"",
              "Before it wanders off, quickly turn your back to the bison, crouch, and flash a thumbs-up selfie"
            ]
          }
        },
        endings: {
          "#146": {
            title: "Lock the car door and snap an ordinary photo through the window",
            outcome: "With the driver's window half-down and steel bodywork between you and nine hundred kilograms of muscle, you nail the selfie with both safety and framing intact.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Obeyed national park distance rules and stayed inside the vehicle."
            },
            fact: "Obeyed national park distance rules and stayed inside the vehicle.",
            science: "Bison look like oversized gentle cows, yet they sprint faster than Olympic track athletes."
          },
          "#147": {
            title: "Spot the bison glaring and sprint straight back into the car",
            outcome: "The instant its hoof stamps, you launch a tactical retreat and slam the car door shut: \"That was the bison's farewell gesture!\" A second later, it splinters a wooden post beside the road.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Noticed the bison stop grazing and turn toward you, retreating to the car immediately."
            },
            fact: "Noticed the bison stop grazing and turn toward you, retreating to the car immediately.",
            science: "A giant herbivore does not need to see you as food to charge; standing too close is reason enough."
          },
          "#148": {
            title: "Turn your back on a 900-kg wild bison for a selfie, gored and tossed",
            outcome: "To fit the whole bison in frame, you turn your back, crouch, and flash a cheerful thumbs-up. Its charge takes less than two seconds—nine hundred kilograms of muscle and horn launch you skyward, leaving you no chance to check if the selfie came out.",
            sync: {
              label: "Historical Sync 100%",
              note: "Entered the danger zone and turned your back to pose with a wild bison."
            },
            fact: "Entered the danger zone and turned your back to pose with a wild bison.",
            science: "In the wild, turning your back on a nine-hundred-kilogram bull is never read as a friendly gesture."
          }
        }
      },
      ja: {
        location: "国立公園・草原の路肩",
        tarot: {
          prophecy: "「野獣を背景パネル扱いする者は、背景のほうも全力で走れることを忘れている。」",
          upright: "慎重な回避",
          reversed: "無謀な突進"
        },
        nodes: {
          step1: {
            title: "車が並ぶ草原の路肩",
            desc: "巨大なアメリカバイソンが道端の草を食んでいる。前方ではすでに何人もの観光客が車を降り、自撮り棒を掲げてじりじり近づいている。車内の友人も「巨獣とゼロ距離の写真を撮ってこい」と急かす。",
            caption: "公園の草原・他の観光客も降りて撮影中",
            choices: [
              "運転席の窓を半分だけ開けてスマホを構える。「鉄板とドアが護衛してくれる、この角度が一番安定だ」",
              "車を降りて草原へ近づき、10メートルほど距離を保って綺麗に撮る"
            ]
          },
          step2: {
            title: "咀嚼が止まった瞬間",
            desc: "バイソンまで10メートルを切った。体重900キロの巨獣が突然草を食べるのをやめ、ゆっくり首を回してあなたを睨みつけ、前蹄で泥を二度強く踏み鳴らした。隣の観光客が「早く背中向けてサムズアップしろ！」と叫ぶ。",
            caption: "草原10メートル地点・バイソンが顔を上げて蹄を鳴らす",
            choices: [
              "蹄を鳴らしたのを見た瞬間、戦術的撤退を発動して車へ駆け戻りロック。「今のはお見送りの挨拶だ」",
              "去ってしまう前に、素早くバイソンに背を向けてしゃがみ込み、サムズアップ自撮りを決める"
            ]
          }
        },
        endings: {
          "#146": {
            title: "車のドアをロックし、窓越しに普通の写真を撮る",
            outcome: "運転席の窓を半分下げてスマホをセット。鋼鉄のドアに守られながら体重900キロのバイソンとツーショットを決め、安全性と映えを両立させた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "国立公園の安全距離規定を守り、車外へ出てバイソンに近づかなかった。"
            },
            fact: "国立公園の安全距離規定を守り、車外へ出てバイソンに近づかなかった。",
            science: "バイソンは大人しそうな巨大な牛に見えるが、そのダッシュ速度は五輪の短距離選手より速い。"
          },
          "#147": {
            title: "バイソンが顔を上げて睨むのを見て、すぐ車内へ逃げ戻る",
            outcome: "蹄を鳴らした瞬間に戦術的撤退を発動し、車に飛び込んでロック。「今のはバイソン流のお見送りだ！」その1秒後、バイソンは脇の木製杭をへし折った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "バイソンが草を食べるのをやめてこちらを向いたのに気づき、素早く車内へ退避した。"
            },
            fact: "バイソンが草を食べるのをやめてこちらを向いたのに気づき、素早く車内へ退避した。",
            science: "草食の巨獣はあなたをエサと見なさなくても攻撃してくる。ただ「近すぎる」と感じるだけで十分なのだ。"
          },
          "#148": {
            title: "体重900キロの野生バイソンに背を向けて自撮りし、跳ね飛ばされ重傷",
            outcome: "バイソンを全身フレームに収めようと背中を向けてしゃがみ込み、サムズアップまで決めた。突進にかかる時間は2秒足らず。900キロの筋肉と角があなたを宙へ跳ね飛ばし、自撮りが成功したか確認する機会は二度と訪れなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "警戒距離内に踏み込み、バイソンに背を向けてポーズをとった。"
            },
            fact: "警戒距離内に踏み込み、バイソンに背を向けてポーズをとった。",
            science: "野生動物の世界において、900キロの雄牛に背中を見せることは決して友好のサインではない。"
          }
        }
      }
    },
    "c13_winter_river_bet": {
      en: {
        location: "Northern Town · Sub-Zero Frozen Riverbank",
        tarot: {
          prophecy: "\"When the cup holds ice water, warm promises turn into frozen silence.\"",
          upright: "Prudent Evasion",
          reversed: "Swallowed by Frost"
        },
        nodes: {
          step1: {
            title: "Thin-Iced Riverbank",
            desc: "Flushed from a winter dinner party, everyone bets twenty thousand on whoever dares strip down and swim across this thirty-meter-wide icy river. You are already down to your underwear on the bank as freezing wind slices your skin like razors.",
            caption: "Winter Riverbank · Ice floes clinking in the dark",
            choices: [
              "Dip just one big toe in for a second and pull back: \"Lab tests confirm severe shrinkage—drinks are on me!\"",
              "While alcohol's surface warmth still lingers, wade into the shallows to acclimate"
            ]
          },
          step2: {
            title: "Cold Shock Clamping the Chest",
            desc: "The moment icy water hits your thighs, your heart clamps tight and your lungs feel locked in an iron vise, starving for air. A dozen glowing phones on the bank urge you to dive in and swim across.",
            caption: "Knee-deep in ice water · Chest seizing up",
            choices: [
              "Spin around the second it hits your knees yelling \"Piranhas down there!\" and scramble back onto the ice",
              "Take a deep breath, plunge into the black river, and thrash toward the far bank thirty meters away"
            ]
          }
        },
        endings: {
          "#149": {
            title: "Touch icy water, throw your parka back on, and forfeit the bet",
            outcome: "You dip one big toe in for a single second before pulling your down jacket back on: \"Scientific testing confirms critical shrinkage—I'm buying tonight's round!\" A small tab buys your body heat and dignity.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Walked to the river under drunken dares, felt the biting chill, and refused to swim."
            },
            fact: "Walked to the river under drunken dares, felt the biting chill, and refused to swim.",
            science: "Ice water steals core body heat twenty-five times faster than air; muscle lockup takes just two minutes."
          },
          "#150": {
            title: "Lose your breath three seconds in and scramble back ashore",
            outcome: "Cold shock hits your knees and triggers an involuntary gasp; you spin around yelling \"Piranhas!\" and scramble up the icy bank, ending the bet with an absurd excuse.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Triggered cold-shock gasping as soon as you stepped in and turned back at once."
            },
            fact: "Triggered cold-shock gasping as soon as you stepped in and turned back at once.",
            science: "Cold shock forces an involuntary inhale—which, in an icy river, means inhaling water straight into your lungs."
          },
          "#151": {
            title: "Bet on a midwinter naked river crossing, succumb to hypothermia mid-stream",
            outcome: "Shouting \"Five minutes tops!\" you plunge into the freezing current, feeling oddly warm for the first ten meters. Mid-river, cold shock and muscle cramps strike together. Your limbs lock solid, and you slip silently beneath the black water to your friends' panicked screams.",
            sync: {
              label: "Historical Sync 100%",
              note: "Overestimated stamina and alcohol's false warmth in winter, insisting on swimming across."
            },
            fact: "Overestimated stamina and alcohol's false warmth in winter, insisting on swimming across.",
            science: "The flush from alcohol is just dilated blood vessels playing tricks; in icy water, it makes you freeze even faster."
          }
        }
      },
      ja: {
        location: "北国の町・氷点下の結氷川岸",
        tarot: {
          prophecy: "「杯に満たされたのが氷水なら、優しい約束も凍りついた沈黙に変わるだけだ。」",
          upright: "慎重な回避",
          reversed: "寒淵の呑込"
        },
        nodes: {
          step1: {
            title: "薄氷の張る川岸",
            desc: "冬の飲み会で顔が火照るほど飲んだ勢いで、誰かが「パンツ一丁でこの幅30メートルの凍った川を泳ぎ切ったらテーブルの2万円総取り」と賭けを始めた。下着姿で岸に立つと、寒風が刃物のように肌を裂く。",
            caption: "冬夜の川岸・流氷がぶつかり合う音",
            choices: [
              "足の親指だけ1秒浸けてすぐ引っ込める。「実測の結果、著しい縮みを確認！今夜は俺のおごりだ！」",
              "酒による表面の暖かさが残っているうちに、浅瀬に入って体を慣らす"
            ]
          },
          step2: {
            title: "胸を締め付けるコールドショック",
            desc: "氷水が太ももまで浸かった瞬間、心臓がぎゅっと縮み、肺を鉄の輪で締め付けられたように息ができなくなる。岸では十数個のスマホが光り、早く向こう岸へ泳げと急かしている。",
            caption: "膝まで氷水・胸が苦しく呼吸が詰まる",
            choices: [
              "膝まで浸かった瞬間に振り返り「底にピラニアがいる！」と叫んで氷の岸へ這い上がる",
              "大きく息を吸って氷の川へ飛び込み、30メートル先の対岸へ必死に掻く"
            ]
          }
        },
        endings: {
          "#149": {
            title: "靴を脱いで氷水に触れた瞬間にダウンを着直し、賭けを降りる",
            outcome: "足の親指を1秒だけ氷水に浸けて即座にダウンジャケットを羽織り、「科学的実測により深刻な縮みを確認、今夜の酒代は俺が出す！」と宣言。小銭で体温と尊厳を守りきった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "酒席のノリで川岸まで行ったが、骨を刺す冷気を感じて入水を諦めた。"
            },
            fact: "酒席のノリで川岸まで行ったが、骨を刺す冷気を感じて入水を諦めた。",
            science: "氷水は空気の25倍の速さで深部体温を奪う。筋肉の硬直までわずか2分だ。"
          },
          "#150": {
            title: "入水3秒で呼吸できなくなり、無様に氷の岸へ這い戻る",
            outcome: "水が膝まで来た瞬間にコールドショックの喘ぎが起き、すぐさま「水底にピラニアがいる！」と叫んで岸へ這い上がった。荒唐無稽な言い訳で賭けを強制終了させた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "川に入った直後にコールドショックによる喘ぎ反応が起き、即座に引き返した。"
            },
            fact: "川に入った直後にコールドショックによる喘ぎ反応が起き、即座に引き返した。",
            science: "コールドショック反応は心の準備なしに強制吸気を起こさせる。氷の川ではそのまま水を吸い込むのと同じだ。"
          },
          "#151": {
            title: "真冬の賭けで裸のまま氷河を泳ぎ、川の中央で低体温により沈没",
            outcome: "「5分で渡り切る」と叫んで氷水に飛び込み、最初の10メートルは体が熱い気すらした。川の中央でコールドショックと筋肉の痙攣が同時に襲い、手足が水を掻けなくなり、岸の仲間の悲鳴の中で黒い水底へ静かに沈んだ。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "厳冬期に体力と酒による偽りの暖かさを過信し、対岸へ泳ぎ切ろうとした。"
            },
            fact: "厳冬期に体力と酒による偽りの暖かさを過信し、対岸へ泳ぎ切ろうとした。",
            science: "酒で体が火照るのは血管拡張による錯覚にすぎない。氷の川に入ればむしろさらに速く冷える。"
          }
        }
      }
    },
    "c15_scuba_tree": {
      en: {
        location: "California Lake · Over Charred Pine Canopy",
        tarot: {
          prophecy: "\"When fire borrows strength from water, even a visitor in the deep may be lifted to the clouds.\"",
          upright: "Prudent Evasion",
          reversed: "Absurd Deluge"
        },
        nodes: {
          step1: {
            title: "Smoke-Choked Cove Surface",
            desc: "A massive wildfire rages through the distant hills, shrouding the entire lake in gray-yellow smoke. You are gearing up for a scuba practice dive when a rhythmic, low-frequency thump of helicopter rotors vibrates across the water.",
            caption: "Wildfire Lake · Low rotor throb vibrating underwater",
            choices: [
              "Spot the chopper hauling a bucket low overhead and swim back to the rocks: \"Not volunteering as today's aerial ballast.\"",
              "Figure it is quieter and cooler underwater—bite your regulator and descend five meters"
            ]
          },
          step2: {
            title: "Giant Shadow Overhead",
            desc: "The surface above suddenly goes dark. A truck-sized orange firefighting bucket plunges through the splash, creating a violent vortex that sucks surrounding water and small fish straight toward its maw.",
            caption: "Five meters down · Sudden shadow and fierce suction overhead",
            choices: [
              "Ditch your weight belt a split-second before impact and dive deep: \"Keep the fins for firefighting!\"",
              "Freeze up, clutch your tank, and get swept whole inside the water bucket"
            ]
          }
        },
        endings: {
          "#152": {
            title: "Spot the low-hovering chopper, swim to the rocks, and cancel the dive",
            outcome: "Seeing the fire helicopter swoop in with a giant bucket dangling underneath, you swim straight back to shore and pack your gear: \"I am not becoming today's firefighting payload!\"",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Noticed surface disturbance and approaching fire aircraft, surfacing early to clear the area."
            },
            fact: "Noticed surface disturbance and approaching fire aircraft, surfacing early to clear the area.",
            science: "When an entire mountain range is on fire, every open lake nearby is a potential fire-crew refill station."
          },
          "#153": {
            title: "Dive deep a second before the bucket hits, losing gear to escape suction",
            outcome: "Just before the vortex swallows you, you dump your weight belt and kick toward the lakebed: \"Enjoy the free fins!\" Shedding gear saves your skin from the lethal intake.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Dumped gear and emergency-dived deeper just before the giant bucket closed in."
            },
            fact: "Dumped gear and emergency-dived deeper just before the giant bucket closed in.",
            science: "This enduring wildfire legend reminds us that some accidents are too absurd even for screenwriters."
          },
          "#154": {
            title: "Scooped up by a fire helicopter and dropped into burning treetops",
            outcome: "High above the smoke-choked canopy, firefighters release the bucket doors. Once the blaze is doused, crews find a diver in full wetsuit, tank, and fins perched in the charred pine branches—forever cementing the classic urban legend of absurd misfortune.",
            sync: {
              label: "Historical Sync 100%",
              note: "Dove inside an active firefighting water-pickup zone and got air-dropped onto a burning forest."
            },
            fact: "Dove inside an active firefighting water-pickup zone and got air-dropped onto a burning forest.",
            science: "[Urban Legend Special] Reality is often stranger than myth—though in truth, a fire bucket's intake is narrower than an adult's outstretched span."
          }
        }
      },
      ja: {
        location: "カリフォルニアの湖・焼け焦げた松林の上空",
        tarot: {
          prophecy: "「火が水から力を借りるとき、深淵の客さえ雲の上へ連れ去られることがある。」",
          upright: "慎重な回避",
          reversed: "荒唐無稽な水禍"
        },
        nodes: {
          step1: {
            title: "黒煙に覆われた湖面の入り江",
            desc: "遠くの山林で大規模な山火事が発生し、湖面全体が灰黄色の煙に包まれている。スキューバダイビングの練習を始めようとしたところ、水面上からヘリコプターの重低音ローター振動が断続的に響いてきた。",
            caption: "山火事の湖面・水中まで低いプロペラ振動が伝わる",
            choices: [
              "バケットを吊るして低空飛行するヘリを見てすぐ岩礁へ戻る。「今日の消火用おもりになる気はない」",
              "水中のほうが静かで涼しいはずだと、レギュレーターを咥えて水深5メートルへ潜る"
            ]
          },
          step2: {
            title: "頭上から迫る巨大な黒い影",
            desc: "頭上の水面がいきなり暗くなった。トラックほどもあるオレンジ色の消火用バケットが水しぶきを上げて湖に沈み込み、強烈な渦が周囲の水と小魚を吸い込んでいく。",
            caption: "水深5メートル・頭上が急に暗くなり強烈な吸引力が発生",
            choices: [
              "バケットが迫る1秒前に思い切ってウエイトを捨て、深場へ潜る。「フィンは消火に寄付してやる！」",
              "咄嗟に反応できずタンクを握りしめ、水流ごと取水バケットへ吸い込まれる"
            ]
          }
        },
        endings: {
          "#152": {
            title: "低空旋回するヘリを見て岩礁へ戻り、本日のダイビングを中止する",
            outcome: "巨大なバケットを吊り下げた消防ヘリが入り江に迫るのを見て、即座に岩礁へ泳ぎ戻り機材を片付けた。「今日の空中投下ウェイトになんてなってたまるか！」",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "水面の異変と消防機材の接近を察知し、早めに浮上して水域から撤退した。"
            },
            fact: "水面の異変と消防機材の接近を察知し、早めに浮上して水域から撤退した。",
            science: "山ひとつが丸ごと燃えているとき、近くの開けた湖面はすべて消火隊の給水ポイントになり得る。"
          },
          "#153": {
            title: "バケット接近の1秒前に深場へ潜り、ウエイトを失いつつ吸引を逃れる",
            outcome: "バケットの渦が頭上を覆う1秒前、迷わずウエイトを外して深い湖底へ潜り込んだ。「フィンは消火に持ってけ！」トカゲの尻尾切りで致命的な吸引力を逃れた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "巨大バケットが迫る直前に緊急潜降し、一部の装備を放棄した。"
            },
            fact: "巨大バケットが迫る直前に緊急潜降し、一部の装備を放棄した。",
            science: "古くから語り継がれるこの山火事の奇談は、脚本家すら書けないほど荒唐無稽な事故が現実に起こり得ることを思い出させる。"
          },
          "#154": {
            title: "山火事の消防ヘリに湖水ごと掬い上げられ、燃える樹冠へ空中投下",
            outcome: "消防隊員が煙の立ち込める樹冠の上空でバケットのゲートを開放。鎮火後、黒焦げの松の枝先からフル装備のダイビングスーツにタンクとフィンを背負った遺体が発見され、この都市伝説は不条理な事故の代名詞となった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "消火活動の給水エリアで潜水し、消火バケットに掬われて燃える森へ投下された。"
            },
            fact: "消火活動の給水エリアで潜水し、消火バケットに掬われて燃える森へ投下された。",
            science: "【都市伝説スペシャル】事実は小説より奇なりというが、実際の消火バケットの開口部は成人が腕を広げた幅より小さい。"
          }
        }
      }
    }
  };
  if (global.I18N && typeof global.I18N.registerCases === "function") {
    global.I18N.registerCases(DATA);
  }
})(window);
