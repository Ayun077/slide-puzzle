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
            title: "The Lion Bet",
            desc: "A lion is asleep behind two fences at the zoo. Friends make a bet: \"Touch it and tonight's on us!\" One visitor has already climbed the first fence.",
            caption: "Predator Rail · Friends filming from behind",
            ask: "At the second fence, what did they do first?",
            decoys: ["Poke its rear with a stick to check it's real", "Toss a pebble to ask if now's a good time"],
            truthLabel: "Press up to the fence; it's asleep, it won't mind",
            choices: [
              "Not actually going in: step back and fake the touch with perspective",
              "You're past one fence; get closer for the real thing"
            ]
          },
          step2: {
            title: "The Last Fence",
            desc: "The lion is still asleep, under three meters away, with one fence in between. Friends call out: \"Just one touch!\"",
            caption: "Inner Fence · Every phone is recording",
            ask: "How did they plan to touch the lion?",
            decoys: ["Sneak up behind; unseen means it doesn't count", "Roar like a lioness so it comes to be petted"],
            truthLabel: "Hop over for one quick pat, like a big cat",
            choices: [
              "Admit defeat, back to the path for one zoom shot",
              "You're this close; hop over, one touch and back"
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
            title: "The Lion Wasn't Asleep",
            outcome: "They cleared the fence, found their footing and raised a phone. The lion was on them in under two seconds. They died at the scene.",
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
            title: "ライオンに触る賭け",
            desc: "動物園で、ライオンが二重の柵の奥で眠っている。友人たちは「触れたら今夜は全部おごる！」と賭けを持ちかけた。この客はもう一つ目の柵を越えている。",
            caption: "猛獣エリアの柵・スマホを構えて見守る友人たち",
            ask: "二つ目の金網の前で、まず何をした？",
            decoys: ["枝でお尻をつつき、本物か確かめた", "小石を投げ、今お時間いいか聞いてみた"],
            truthLabel: "金網に張りついて接写。寝てるから気にしない",
            choices: [
              "本当に入る気はない、柵の外に戻って遠近法で触ったふりをする",
              "もう一つ越えた、金網に寄って本物を撮る"
            ]
          },
          step2: {
            title: "最後の金網",
            desc: "ライオンはまだ眠っている。距離は三メートル足らず、間にあるのは金網一枚。友人が後ろから急かす。「一回触るだけ！」",
            caption: "内側の柵際・全員のスマホが録画中",
            ask: "どうやって触ろうとした？",
            decoys: ["後ろから忍び寄る。見られなければセーフ", "メスの鳴きまねで、向こうから来させる"],
            truthLabel: "越えてひと撫でして帰る。大きい猫と同じ",
            choices: [
              "負けを認めて遊歩道へ戻り、望遠で一枚",
              "ここまで来た、越えて一度触って戻る"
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
            title: "ライオンは寝ていなかった",
            outcome: "金網を越え、スマホを構えたその瞬間、ライオンは二秒足らずで目の前にいた。その場で死亡。",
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
            title: "The River With a Sign",
            ask: "After seeing the sign, what did one of them do first?",
            decoys: ["Toss in potato chips; a gator would come get them", "Pull up the sign, so there's no more warning"],
            truthLabel: "Soak their feet; gators surely don't eat feet",
            desc: "On a scorching day, friends drive two hours to a river. A sign on the bank says \"Beware of Alligators.\" One of them laughs: \"That's been there ten years. It's just to scare people!\"",
            caption: "Wetland Bank · Crooked warning sign at the shore",
            choices: [
              "Choose to believe the sign: take a photo and stay out of the water",
              "Wade into the shallows to cool off"
            ]
          },
          step2: {
            title: "Waving From the Far Bank",
            ask: "How did they try to get across?",
            decoys: ["Hug a log and float, pretending to be wood", "Walk along the riverbed; that's not swimming"],
            truthLabel: "Dive in and swim; the friend was fine, after all",
            desc: "The water is knee-deep and pleasantly cool. A friend has already swum to the shade on the far bank and is waving.",
            caption: "River shallows · Friends waving from the far shade",
            choices: [
              "Climb out alone and bake in the sun until they swim back",
              "Your friend made it fine; swim across to join"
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
            title: "The Sign Was Still Good",
            outcome: "They shouted \"There aren't even gators here!\" and dove in. One was already waiting under the murky water. They died at the scene.",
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
            title: "警告看板のある川",
            ask: "看板を見て、まず何をした？",
            decoys: ["ポテチを投げる。いるなら取りに来るはず", "看板を抜いた。これで警告はなくなった"],
            truthLabel: "浅瀬で足湯。ワニは足なんて食べないはず",
            desc: "猛暑の日、友人たちが二時間かけて川へ遊びに来た。岸には「ワニ注意」の看板。一人が笑う。「十年前からあるよ。ただの脅しだって！」",
            caption: "湿地の川辺・岸に立つ警告看板",
            choices: [
              "あの看板を信じることにして、写真だけ撮り水には入らない",
              "とりあえず浅瀬で足だけ冷やす"
            ]
          },
          step2: {
            title: "対岸で手を振る友人",
            ask: "どうやって対岸へ渡ろうとした？",
            decoys: ["流木に抱きつき、自分も木のふりをする", "川底を歩いて渡る。歩きは水泳に入らない"],
            truthLabel: "飛び込んで泳ぐ。友人が無事なら自分も無事",
            desc: "水は膝まで、ひんやりと気持ちいい。友人はもう対岸の木陰まで泳ぎ着き、こちらに手を振っている。",
            caption: "川の浅瀬・対岸の木陰で友人が手を振る",
            choices: [
              "ひとり岸に上がり、日なたで皆の帰りを待つ",
              "友人も渡れた、後を追って対岸へ泳ぐ"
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
            title: "看板は期限切れではなかった",
            outcome: "「ワニなんていないよ」と叫んで川へ飛び込んだ。濁った水の下で、ワニはもう待っていた。その場で死亡。",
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
            title: "Selfie With a Rattlesnake",
            ask: "How did they take the first shot?",
            decoys: ["Lift it on a stick to find its best angle", "Lie down for a staring contest; first blink loses"],
            truthLabel: "Crouch beside it like they're teammates",
            desc: "A wild rattlesnake is coiled under a bush by the campsite. The other campers egg someone on: \"Get a selfie with it and we'll buy you a case of beer!\"",
            caption: "Sandy Camp · Crowd gathering with phones out",
            choices: [
              "Thumbs-up selfie from two meters, and get mocked",
              "It seems to be sunbathing; crouch in closer"
            ]
          },
          step2: {
            title: "One More, But Bolder",
            ask: "What pose did they end up with?",
            decoys: ["Wear it as a scarf; the night was chilly", "Dangle it by the tail to measure its height"],
            truthLabel: "Hold its head and kiss it; it didn't say no",
            desc: "The snake is half a meter away, its tail buzzing. Another tip from the crowd: \"Grab it behind the head and it can't bite. That's how they do it in videos!\"",
            caption: "On the sand · Everyone waiting for this one photo",
            choices: [
              "Claim a dead battery and walk back to camp to laughter",
              "Pinch behind the head like in the videos"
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
            title: "The Snake Didn't Pose",
            outcome: "They held its head and leaned in, waiting for the shutter. The snake twisted in their grip and bit them in the face. They died in hospital.",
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
            title: "ガラガラヘビと自撮り",
            ask: "最初はどうやって撮った？",
            decoys: ["枝で持ち上げ、蛇の映える角度を探した", "腹ばいでにらめっこ。先に瞬きしたら負け"],
            truthLabel: "隣にしゃがみ、チームメイトの距離感で",
            desc: "キャンプ場の茂みの下で、野生のガラガラヘビがとぐろを巻いている。仲間がはやし立てる。「一緒に自撮りできたらビール一箱おごる！」",
            caption: "砂地のキャンプ・スマホを構えて取り囲む仲間",
            choices: [
              "2m離れて自撮り、腰抜けと笑われる",
              "日向ぼっこ中みたいだ、しゃがんで寄る"
            ]
          },
          step2: {
            title: "もっと派手な一枚",
            ask: "最後はどんなポーズを取った？",
            decoys: ["首に巻いた。夜はちょっと冷えるから", "尾を持って逆さに。ついでに身長も測る"],
            truthLabel: "頭をつまんでキス。嫌とは言われていない",
            desc: "蛇までは五十センチ足らず。尾がジャラジャラ鳴っている。仲間が言う。「頭の後ろをつかめば噛まれない。動画で見た！」",
            caption: "砂地の上・全員がこの一枚を待っている",
            choices: [
              "電池切れと嘘をつき、笑われながらキャンプへ戻る",
              "動画のとおり頭の後ろをつまんで撮る"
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
            title: "蛇はカメラを見なかった",
            outcome: "頭をつまみ、顔を寄せてシャッターを待った。蛇は手の中で身をよじり、顔に噛みついた。病院で死亡。",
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
            title: "The Bet on the Tracks",
            ask: "How did one of them wait for the train?",
            decoys: ["Lie on the ties; there's room under a train", "Sit facing away; can't see it, can't fear it"],
            truthLabel: "Stand mid-track so the train knows who's boss",
            desc: "After three rounds of beer, friends by a railway bet 5,000: when the train comes, whoever jumps away last takes the money.",
            caption: "Midnight Rails · A faint rumble echoes in the distance",
            choices: [
              "Better to lose the money: put an empty beer can on the rail instead",
              "Stand center-track and wait for headlights"
            ]
          },
          step2: {
            title: "Headlight Ahead",
            ask: "When did they plan to jump?",
            decoys: ["After seeing the driver's face; it's only polite", "By sound, eyes shut, like a bat"],
            truthLabel: "At 200 meters; their eye is best after beer",
            desc: "A headlight comes around the bend and the horn sounds once. A friend counts the seconds: \"Plenty of time! Hold on!\"",
            caption: "On the tracks · Friends counting seconds from the shoulder",
            choices: [
              "Step off now and forfeit the whole pot",
              "The light's still tiny; hold till the 200m marker"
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
            title: "One Step Late",
            outcome: "Three more seconds and the money was theirs. But after the beer, their legs were slow, and the train got there first. They died at the scene.",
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
            title: "線路の上の賭け",
            ask: "どうやって列車を待った？",
            decoys: ["枕木に寝る。列車の下には隙間があるはず", "背を向けて座る。見えなければ怖くない"],
            truthLabel: "線路の真ん中に立ち、列車に顔を覚えさせる",
            desc: "ビールを三杯ずつ空けた友人たちが、線路脇で五千元を賭けた。列車が来たとき、最後まで逃げなかった者の勝ちだ。",
            caption: "深夜の線路・遠くから微かな振動が伝わる",
            choices: [
              "金は負けでいい、空き缶を線路に置いて代役にする",
              "線路の中央に立って待つ"
            ]
          },
          step2: {
            title: "ヘッドライト",
            ask: "いつ逃げるつもりだった？",
            decoys: ["運転士の顔が見えてから。それが礼儀", "目を閉じて音で判断。気分はコウモリ"],
            truthLabel: "残り二百メートルで。酔った目測は正確だ",
            desc: "カーブの向こうにライトが光り、汽笛が一度鳴った。友人が横で秒を数える。「まだ早い！もうちょい粘れ！」",
            caption: "線路の上・友人が路肩で秒を数える",
            choices: [
              "今すぐ降りて、賭け金を全部失う",
              "ライトはまだ小さい、200m標識まで粘る"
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
            title: "一歩だけ遅かった",
            outcome: "あと三秒粘れば勝ちだった。だが酒の回った足は動かず、列車のほうが先に着いた。その場で死亡。",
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
            title: "The Pool Below the Falls",
            ask: "What did they do first?",
            decoys: ["Stand atop the falls and let the water decide", "Post a friend in the pool to catch them"],
            truthLabel: "Climb nine meters up; height shows commitment",
            desc: "After a two-hour climb, hikers reach a waterfall. The pool below is a deep blue-green. The group urges one of them on: \"People dive here every summer. Show us!\"",
            caption: "Nine-meter cliff · Opaque jade pool below",
            choices: [
              "Not betting on the depth: drop a big rock first and listen",
              "Climb to the 9m ledge for a look"
            ]
          },
          step2: {
            title: "Three, Two, One",
            ask: "How did they jump?",
            decoys: ["Backflip onto their back for a free massage", "Cannonball, to empty the whole pool"],
            truthLabel: "Three steps and head first, like a professional",
            desc: "They stand at the edge of the ledge. Below, seven friends hold up their phones and start the countdown.",
            caption: "Cliff lip · Friends below counting down on camera",
            choices: [
              "Take the gentle slope in and get booed for a minute",
              "Three-step run-up; headfirst hurts less"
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
            title: "There Was a Rock",
            outcome: "The dive looked perfect. A meter and a half below the surface lay a huge rock covered in silt. They never came back up.",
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
            title: "滝の下の深い淵",
            ask: "まず何をした？",
            decoys: ["滝の上に立ち、飛ぶ時は水に任せる", "仲間を淵に立たせ、受け止める係にした"],
            truthLabel: "九メートルの岩棚へ。高さは誠意である",
            desc: "二時間登った仲間たちが滝に着いた。滝つぼは深い青緑色。皆がけしかける。「夏はみんなここで飛び込むらしいぞ。手本を見せて！」",
            caption: "高さ9メートルの岩壁・眼下の滝壺は青く濁っている",
            choices: [
              "深さに賭ける気はない、まず大きな石を落として音を聞く",
              "9mの岩棚に登って下を見る"
            ]
          },
          step2: {
            title: "三、二、一",
            ask: "どんな姿勢で飛んだ？",
            decoys: ["バク宙で背中から。無料のマッサージ", "膝を抱えて砲弾に。淵の水を全部飛ばす"],
            truthLabel: "三歩助走で頭から。そのほうがプロっぽい",
            desc: "岩棚の端に立った。下では仲間七人がスマホを構え、カウントダウンを始める。",
            caption: "岩壁の縁・下で仲間がスマホを構えてカウントダウン",
            choices: [
              "緩い斜面から入水し、1分間ブーイング",
              "助走3歩、頭から入る方が痛くない"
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
            title: "淵の中には岩があった",
            outcome: "見事なフォームで飛び込んだ。水面下一メートル半に、泥をかぶった大岩が横たわっていた。二度と浮かんでこなかった。",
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
            title: "Fourth Floor to Pool",
            ask: "After saying yes, what did one guest do first?",
            decoys: ["Tie on a bedsheet; now it's a parachute", "Go up to the roof; four floors isn't cool enough"],
            truthLabel: "Climb the railing and aim, like a basketball",
            desc: "Midway through an apartment party, someone sets up an inflatable pool in the courtyard. The bet: \"Jump in from the fourth floor and you'll never pay for drinks again!\"",
            caption: "4th-Floor Balcony · Tiny inflatable pool in the courtyard",
            choices: [
              "Not sure at all: drop a watermelon first to test it",
              "Climb outside the railing and aim"
            ]
          },
          step2: {
            title: "Aim for the Circle",
            ask: "How did they jump?",
            decoys: ["Wear a swim ring first; safety matters", "Take a run-up, in case they fall short"],
            truthLabel: "Arms wide at the middle; the water will catch them",
            desc: "The pool is two meters wide and twelve meters down. Someone below shouts: \"The water's a meter deep! Just hit the middle!\"",
            caption: "Fourth-floor balcony · Friends counting down below",
            choices: [
              "Better laughed at: say you need swim trunks and take the stairs",
              "Aim dead center and leap, arms spread"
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
            title: "Half a Meter Off",
            outcome: "They jumped to a roar of cheers and missed by half a meter. Not the pool, but the concrete beside it. They died at the scene.",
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
            title: "四階からプールへ",
            ask: "引き受けて、まず何をした？",
            decoys: ["シーツを背負った。これで落下傘もある", "屋上まで登る。四階では格好がつかない"],
            truthLabel: "手すりの外で狙う。自分はバスケットボール",
            desc: "マンションのパーティーの最中、誰かが中庭にビニールプールを置いた。「四階から飛び込めたら、一生飲み代はタダ！」",
            caption: "4階ベランダ・中庭に置かれた小さなビニールプール",
            choices: [
              "自信がない、まずスイカを落として試す",
              "手すりの外へ跨ぎ円に照準を合わせる"
            ]
          },
          step2: {
            title: "あの丸を狙え",
            ask: "どうやって飛んだ？",
            decoys: ["浮き輪をつけてから飛ぶ。安全対策は万全", "助走をつける。飛距離が足りないと困る"],
            truthLabel: "両手を広げて真ん中へ。水が受け止めてくれる",
            desc: "プールの直径は二メートル。足元から十二メートル下にある。下から声が飛ぶ。「水深一メートルある！真ん中を狙え！」",
            caption: "四階のベランダ・下で友人が声を揃えて数える",
            choices: [
              "笑われてもいい、水着に着替えると言って階段で降りる",
              "真ん中を狙い、両手を広げて跳ぶ"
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
            title: "五十センチのずれ",
            outcome: "歓声の中で飛び降り、着地点が五十センチずれた。落ちたのはプールではなく、横のコンクリートだった。その場で死亡。",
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
            title: "Phone in the Septic Tank",
            ask: "How did they decide to get it back?",
            decoys: ["Have family lower them in by the ankles", "Fill it with a hose until the phone floats up"],
            truthLabel: "Climb down for it, like a trip to the basement",
            desc: "Their new phone slips down the hatch of a septic tank. Nothing on it is backed up. Looking down the hole, they can see the screen still glowing.",
            caption: "Underground Manhole · Pungent rot rising from below",
            choices: [
              "It reeks; close the lid and write it off",
              "The ladder's right there; climb down and grab it"
            ]
          },
          step2: {
            title: "Three Thousand to Wait",
            ask: "How did they prepare to go down?",
            decoys: ["Use a perfumed towel to fight smell with smell", "Wear a plastic bag; bring their own fresh air"],
            truthLabel: "Hold one deep breath; ten seconds, tops",
            desc: "A neighbor says a pump truck costs 3,000 and can't come until tomorrow. The phone is right at the foot of the ladder. They don't want to wait.",
            caption: "Narrow ladder · The phone screen still glowing",
            choices: [
              "Fish with a magnet; pay for the truck if it fails",
              "Deep breath, hold it, climb down and grab it"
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
            title: "One Breath Wasn't Enough",
            outcome: "Halfway down the ladder, the gas in the tank knocked them out and they fell to the bottom. The relatives who rushed in to help nearly died too.",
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
            title: "浄化槽に落ちたスマホ",
            ask: "どうやって取り戻すことにした？",
            decoys: ["家族に足首を持たせ、逆さに下ろしてもらう", "ホースで水を足し、スマホが浮くのを待つ"],
            truthLabel: "はしごで下りる。地下室に行くようなもの",
            desc: "新しいスマホが浄化槽の点検口に落ちた。データのバックアップはない。穴をのぞくと、画面はまだ光っている。",
            caption: "地下マンホール・強烈な腐敗臭が立ち昇る",
            choices: [
              "臭すぎる、蓋を閉めて諦める",
              "すぐ横にハシゴ、下りて拾う"
            ]
          },
          step2: {
            title: "業者を呼べば三千元",
            ask: "下りる前に、どう準備した？",
            decoys: ["香水タオルで鼻を覆う。匂いには匂いを", "頭にビニール袋。新鮮な空気を持参する"],
            truthLabel: "大きく息を吸って止める。十秒で終わる",
            desc: "隣人によると、汲み取り車は三千元、しかも来るのは明日。スマホははしごのすぐ下にある。待つ気にはなれない。",
            caption: "狭い鉄はしご・スマホの画面はまだ光っている",
            choices: [
              "磁石で釣り、ダメなら業者を呼ぶ",
              "大きく息を吸って止め、下りて拾う"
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
            title: "一息では足りなかった",
            outcome: "はしごの途中で、槽にたまった毒ガスに意識を奪われ、底へ落ちた。助けに来た家族も命を落としかけた。",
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
            title: "Blue Drink in the Garage",
            ask: "What did they do first?",
            decoys: ["Add ice first; cold things are clean", "Stir in salt for homemade electrolytes"],
            truthLabel: "Take a sip; same bottle, same drink",
            desc: "They've just run ten kilometers and are dying of thirst. On the garage table is half a bottle of blue-green liquid, in the sports drink bottle they always buy.",
            caption: "Garage Workbench · Unlabeled bottle of blue-green liquid",
            choices: [
              "Not sure whose it is; dump it and buy one",
              "Twist it open and take a small sip"
            ]
          },
          step2: {
            title: "Tastes a Little Different",
            ask: "What did they do next?",
            decoys: ["Must be concentrate: add water, drink double", "Must be a new flavor: finish it, look for more"],
            truthLabel: "Sugar must have settled: shake and finish it",
            desc: "It's very sweet and a bit slippery, not quite like usual. But they're still thirsty.",
            caption: "Garage shelf · A half-empty bottle",
            choices: [
              "Overreact, spit it out and pay for an ER trip",
              "Probably settled sugar; shake it and finish it"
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
            title: "That Wasn't a Drink",
            outcome: "The bottle held car antifreeze. Hours later the vomiting began, then their kidneys failed. They could not be saved.",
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
            title: "車庫の青い飲み物",
            ask: "まず何をした？",
            decoys: ["氷をたっぷり。冷やせば消毒したのと同じ", "塩をひとさじ。手作り電解質水の完成"],
            truthLabel: "まず一口。ボトルが同じなら中身も同じ",
            desc: "十キロ走り終えて、喉がからからだ。車庫の机に青緑色の液体が半分残っている。いつも飲むスポーツドリンクのボトルだ。",
            caption: "ガレージの作業台・ラベルのない青緑色の液体",
            choices: [
              "誰のか不明、捨ててコンビニで買う",
              "キャップを開けて一口だけ飲む"
            ]
          },
          step2: {
            title: "いつもと少し違う味",
            ask: "次にどうした？",
            decoys: ["濃縮タイプだ。水で倍に増やして飲んだ", "新しい味だ。飲み干して売り場を探した"],
            truthLabel: "糖が沈んだだけ。よく振って全部飲んだ",
            desc: "とても甘く、口当たりはぬるっとしている。いつもと少し違う。でも、まだ喉は渇いている。",
            caption: "車庫の棚・半分残った瓶",
            choices: [
              "大げさと承知で吐き出し、金を払って救急へ行く",
              "砂糖が沈んだだけ、振って飲み干す"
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
            title: "あれは飲み物ではなかった",
            outcome: "中身は車の不凍液だった。数時間後に嘔吐が始まり、やがて腎不全に。助からなかった。",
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
            title: "The New Car Is Rolling",
            ask: "What was their first reaction?",
            decoys: ["Offer a foot as a temporary wheel chock", "Sit on the hood and hold it down by weight"],
            truthLabel: "Push back by hand: one person versus 1.5 tons",
            desc: "They've just stepped out and forgotten the handbrake. The new car, a ton and a half, rolls slowly back down the slope. Five meters behind it is a wall.",
            caption: "Driveway Slope · SUV rolling steadily backward",
            choices: [
              "It hurts to watch the new car go, but jump to the grass and let insurance handle it",
              "It's slow; brace the rear with both hands"
            ]
          },
          step2: {
            title: "Back to the Wall",
            ask: "The car kept coming. What did they do?",
            decoys: ["Sit and use both feet; legs beat arms", "Hang a jacket on the wall to save the paint"],
            truthLabel: "Shoulder it at the wall; bumpers are expensive",
            desc: "They push against the rear of the car, but their shoes keep sliding and it won't stop. The wall is two meters behind them.",
            caption: "Sloped driveway · The new car rolling back",
            choices: [
              "Let go to grab a rock and accept the dent if it hits",
              "Plant yourself by the wall and shoulder it to a stop"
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
            title: "The Car Did Stop",
            outcome: "All they could think about was the bumper. The car never slowed, and it pinned them against the wall. They died at the scene.",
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
            title: "新車が勝手に下がる",
            ask: "とっさにどうした？",
            decoys: ["足をタイヤの下へ。臨時の輪止めになる", "ボンネットに座り、体重で押さえ込む"],
            truthLabel: "後ろから両手で押す。一人対一・五トン",
            desc: "車を降りたばかりで、サイドブレーキを忘れた。一・五トンの新車が坂をゆっくり下がっていく。五メートル後ろは壁だ。",
            caption: "マンション坂道・SUVがゆっくり後退中",
            choices: [
              "新車は惜しいが芝生へ避け、保険に任せる",
              "まだ遅い、車の後ろを両手で押さえる"
            ]
          },
          step2: {
            title: "背中はもう壁",
            ask: "止まらない車に、どうした？",
            decoys: ["座って両足で支える。腕より脚が強い", "壁に上着を当てる。塗装に傷がつくから"],
            truthLabel: "壁際で肩を当てる。バンパーは高いのだ",
            desc: "車の後ろを押さえても、靴底は滑り続け、車は止まらない。背後二メートルには壁がある。",
            caption: "坂の車道・新車が後ろへ滑っていく",
            choices: [
              "手を離して石を探す、新車がぶつかっても諦める",
              "塀の前で踏ん張り、肩で止める"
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
            title: "車は止まった、体を挟んで",
            outcome: "頭にあったのはバンパーのことだけ。一・五トンの車は減速せず、壁との間に体を挟んだ。その場で死亡。",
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
            title: "Filming the Typhoon",
            ask: "To film the big waves, where did one of them stand?",
            decoys: ["Up a lamppost, trusting the wind to hold them", "On the lowest step, to meet the waves in person"],
            truthLabel: "On the blocks past the wall: front row seats",
            desc: "At the edge of a powerful typhoon, two friends ride forty minutes to a seawall to film the waves. The coast guard tells everyone to leave. \"Two seconds and we're gone!\"",
            caption: "Coastal Seawall · Spray flying over the crest",
            choices: [
              "The broadcast spooks you: hide behind the wall and poke out a selfie stick",
              "Step onto the first tetrapod for 5s"
            ]
          },
          step2: {
            title: "The Sea Goes Quiet",
            ask: "What did they do with the lull?",
            decoys: ["Hop further out; if waves won't come, go to them", "Sit and soak their feet, shoes included"],
            truthLabel: "Film with their back to it; the sea's on a break",
            desc: "The waves break well short, and only spray reaches their feet. Then, suddenly, the sea goes calm.",
            caption: "Atop the breakwater · Camera still rolling",
            choices: [
              "Wrap without the big shot and retreat behind the wall",
              "Use the calm: back to the sea, two more seconds"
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
            title: "The Big One Was Behind Them",
            outcome: "\"These waves are insane!\" they yelled at the camera. Behind them rose a wave twice the height of the seawall. It swept them out, and they never surfaced.",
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
            title: "台風の波を撮りに",
            ask: "大波を撮るため、どこに立った？",
            decoys: ["街灯の柱の上。支えるのは台風に任せる", "階段の一番下。波と直接話し合う距離"],
            truthLabel: "堤防の外の消波ブロック。最前列の特等席",
            desc: "強い台風の外側。友人と二人、バイクで四十分かけて防波堤へ波を撮りに来た。海上保安の放送が退去を呼びかける。「二秒だけ撮ったら帰ろう！」",
            caption: "海岸防波堤・波しぶきが堤防を越えて飛ぶ",
            choices: [
              "放送を聞いて気味が悪い、壁の裏から自撮り棒だけ出して撮る",
              "1段目の消波ブロックで5秒だけ撮る"
            ]
          },
          step2: {
            title: "急に静かになった海",
            ask: "その隙に何をした？",
            decoys: ["沖へもう一つ跳ぶ。来ないならこちらから", "座って足を海へ。ついでに靴も洗う"],
            truthLabel: "背を向けて二秒追加。波は休憩中のはず",
            desc: "波は十数メートル先で砕け、しぶきが足元にかかるだけ。やがて、海がふっと静かになった。",
            caption: "消波ブロックの上・カメラはまだ回っている",
            choices: [
              "大波を撮れないまま切り上げ、壁の裏へ下がる",
              "凪いだ隙に、海を背にあと2秒撮る"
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
            title: "大波は背中にいた",
            outcome: "カメラに向かって「この波やばい！」と叫んだ。その背後で、堤防の倍の高さの波が立ち上がり、体をさらった。二度と浮かばなかった。",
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
            title: "Blue Ice Across the Glacier",
            ask: "What did they do first?",
            decoys: ["Throw the pack over first; now they have to go", "Jump on the snow twice to ask if it can hold"],
            truthLabel: "Go look alone; it'd be rude to bother the guide",
            desc: "On a glacier hike, one tourist falls for a wall of vivid blue ice on the other side. Between them lies flat fresh snow. The guide is busy with another group.",
            caption: "Alpine Icefield · Sapphire ice wall glinting across the gap",
            choices: [
              "Not daring to step on it: zoom in from where you stand",
              "While the guide's busy, walk to the edge for a look"
            ]
          },
          step2: {
            title: "Just One Big Step",
            ask: "How did they cross?",
            decoys: ["Run and jump; the way back is a later problem", "Sit and slide, as if it were a playground"],
            truthLabel: "Take one big step; they trust their legs",
            desc: "The snow looks as solid as the ground underfoot, and the far side is one big step away. Two photos, then straight back.",
            caption: "Pure white snow · The team waiting behind you",
            choices: [
              "Walk back to the team empty-handed and skip the photo",
              "The snow feels solid; take one big stride across"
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
            title: "Nothing Under the Snow",
            outcome: "They stepped onto the far edge and the snow gave way. Below was a crevasse thirty meters deep. They weren't wearing a rope.",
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
            title: "氷河の向こうの青い氷",
            ask: "まず何をした？",
            decoys: ["先にリュックを投げる。もう行くしかない", "雪の上で二回跳ね、耐えられるか聞いた"],
            truthLabel: "一人で端まで行く。忙しいガイドに悪いから",
            desc: "氷河ハイキング中、対岸の真っ青な氷壁に目を奪われた。間には平らな新雪。ガイドは別の団体にかかりきりだ。",
            caption: "高山氷原・対岸の青い氷壁が陽を反射する",
            choices: [
              "踏み出す勇気はない、その場から望遠で撮る",
              "ガイドが忙しい隙に雪面の縁まで行く"
            ]
          },
          step2: {
            title: "あと大きく一歩",
            ask: "どうやって渡った？",
            decoys: ["助走して跳ぶ。帰り方はあとで考える", "座って滑る。氷河は大きな滑り台"],
            truthLabel: "大きく一歩。自分の脚の長さを信じている",
            desc: "雪は足元と同じくらい固そうに見える。向こう側までは大きく一歩。二枚撮ったらすぐ戻るつもりだ。",
            caption: "真っ白な雪面・後ろで隊が待っている",
            choices: [
              "手ぶらで隊に戻り、写真は諦める",
              "雪はしっかりしている、大股で渡る"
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
            title: "雪の下は空っぽだった",
            outcome: "向こう側の雪を踏んだ瞬間、雪面ごと崩れた。下は深さ三十メートルの氷の裂け目。命綱はつけていなかった。",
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
            title: "The Bison by the Road",
            ask: "What did they do after getting out?",
            decoys: ["Pick grass to feed it, in the middle of a prairie", "Clap and shout at it to smile"],
            truthLabel: "Walk up to ten meters, to look like old friends",
            desc: "In a national park, a 900-kilo bison is grazing beside the road. Tourists have stopped to watch, and friends in the car tell one of them to go get a photo.",
            caption: "Park Prairie · Other tourists stepping out to film",
            choices: [
              "Not risking it outside: lower the window halfway and shoot",
              "Get out and walk to ten meters for a clear shot"
            ]
          },
          step2: {
            title: "A Photo Together",
            ask: "How did they take the photo?",
            decoys: ["Put an arm around it like an old classmate", "Tug its tail so it turns around"],
            truthLabel: "Crouch with their back to it; it'll hold the pose",
            desc: "The bison glances up, then lowers its head again. A tourist says: \"It's just shooing flies. Quick, thumbs up!\"",
            caption: "On the prairie · A tourist urging a thumbs-up",
            choices: [
              "Admit your knees are weak and return to the car photo-less",
              "It's busy grazing; turn your back for a selfie"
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
            title: "The Bison Got in the Shot",
            outcome: "They crouched, fixed the angle and gave a thumbs up. In under two seconds, 900 kilos of bison threw them into the air. The injuries were fatal.",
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
            title: "道端の大きなバイソン",
            ask: "車を降りて何をした？",
            decoys: ["草をむしって差し入れる。ここは草原だが", "手を叩いて「はい、笑って」と叫ぶ"],
            truthLabel: "十メートルまで近づく。親しそうに見えるから",
            desc: "国立公園の草原で、九百キロのバイソンが草を食べている。観光客が車を止めて見物し、友人も「降りて撮りなよ」と急かす。",
            caption: "公園の草原・他の観光客も降りて撮影中",
            choices: [
              "車を降りる気はない、窓を半分下げて撮る",
              "降りて草地を歩き、10m手前で撮る"
            ]
          },
          step2: {
            title: "一緒に写りたい",
            ask: "どうやって一緒に撮った？",
            decoys: ["横で肩を組む。まるで昔の同級生", "後ろから尾を引き、こっちを向いてもらう"],
            truthLabel: "背を向けて自撮り。動かないと信じている",
            desc: "バイソンは顔を上げてこちらを見て、また頭を下げた。横の観光客が言う。「ハエを払ってるだけだよ。早くピースして！」",
            caption: "草原の上・隣の観光客がポーズを急かす",
            choices: [
              "足が震えると認め、撮れないまま車へ戻る",
              "草に夢中だ、背を向けてしゃがんで自撮り"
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
            title: "バイソンが画面に突っ込んだ",
            outcome: "しゃがんで角度を直し、親指を立てた。二秒もしないうちに、九百キロの体が背中から突き上げた。助からなかった。",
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
            title: "A Bet at Ten Below",
            ask: "How did they get in?",
            decoys: ["Down half a bottle more; fill the tank first", "Rub down with snow so the river feels warm"],
            truthLabel: "Walk right in; the beer is their heating",
            desc: "On a winter night, friends who've been drinking stand by a river skinned with ice. Swim its thirty meters and win 20,000. One of them strips to their underwear.",
            caption: "Winter Riverbank · Ice floes clinking in the dark",
            choices: [
              "Dip one toe and immediately bail out",
              "Wade into shallows while feeling warm"
            ]
          },
          step2: {
            title: "Thigh-Deep in Ice Water",
            ask: "What did they do next?",
            decoys: ["Go under the ice; it must be a shortcut", "Stand still until the river gets used to them"],
            truthLabel: "Dive in and swim, like a bath not yet warm",
            desc: "They can't stop gasping and their heart is racing. Friends on the bank shout: \"It's always like that at first! You'll warm up once you swim!\"",
            caption: "Icy riverbank · Friends cheering from shore",
            choices: [
              "Claim a cramp, climb out and pay up",
              "Swimming warms you up; plunge in for the far bank"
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
            title: "Halfway Across",
            outcome: "For the first ten meters they even felt warm. In the middle of the river their arms and legs stopped working, and they went under.",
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
            title: "氷点下十度の賭け",
            ask: "どうやって水に入った？",
            decoys: ["もう半分あおって飛ぶ。出発前に満タン", "雪で体をこする。川が温かく感じるように"],
            truthLabel: "そのまま歩いて入る。酒が暖房代わり",
            desc: "冬の夜中、酒の入った仲間たちが薄氷の張る川岸で賭けをした。幅三十メートルを泳ぎ切れば二万元。一人が下着姿になった。",
            caption: "冬夜の川岸・流氷がぶつかり合う音",
            choices: [
              "親指だけ浸けてすぐ引き返す",
              "酒の暖かさで浅瀬へ入ってみる"
            ]
          },
          step2: {
            title: "氷水は太ももまで",
            ask: "次にどうした？",
            decoys: ["薄氷の下に潜る。きっと近道になる", "じっと立つ。川が自分に慣れるのを待つ"],
            truthLabel: "飛び込んで泳ぐ。まだ沸いていない風呂だ",
            desc: "息が荒く、心臓が激しく打つ。岸の仲間が叫ぶ。「最初はみんなそうだ！泳げば温まる！」",
            caption: "凍る川岸・岸で友人が声援を送る",
            choices: [
              "足がつったと言って上がり、負けを払う",
              "泳げば温まる、飛び込んで対岸へ"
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
            title: "半分で止まった",
            outcome: "最初の十メートルは体が熱いとさえ感じた。川の真ん中で手足が急に動かなくなり、そのまま沈んだ。",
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
            title: "The Lake by the Fire",
            ask: "In the legend, what did they do?",
            decoys: ["Float mid-lake and enjoy it like a movie", "Wave at the helicopter to ask for a lift"],
            truthLabel: "Dive anyway; there's no smoke underwater",
            desc: "A forest fire burns on the hills. Smoke drifts over the lake and a helicopter circles nearby. One diver has their gear on, ready to practice.",
            caption: "Wildfire Lake · Low rotor throb vibrating underwater",
            choices: [
              "The smoke stings; pack up and swim back to shore",
              "The air's better down there; descend to five meters"
            ]
          },
          step2: {
            title: "The Light Goes Dim",
            ask: "How did they react?",
            decoys: ["Grab the thing above; finders keepers", "Shine a flashlight up to signal right of way"],
            truthLabel: "Ride the current up like a free elevator",
            desc: "It's quiet underwater. The light above suddenly dims, and the current begins to pull them gently upward.",
            caption: "Five meters down · Everything is quiet",
            choices: [
              "Hate to lose them, but ditch the weights and dive deeper",
              "Ride the current up to see what's going on"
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
            title: "Airlifted to the Fire",
            outcome: "A firefighting helicopter came to fill its bucket, scooped them up and dropped them on the flames. This is a long-running urban legend, not a real accident.",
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
            title: "山火事のそばの湖",
            ask: "言い伝えでは、どうした？",
            decoys: ["湖の真ん中に浮かび、野外映画として鑑賞", "ヘリに手を振り、ついでに乗せてと頼む"],
            truthLabel: "予定どおり潜る。水の中に煙はない",
            desc: "遠くの山で森林火災が起き、湖面に煙が漂い、近くをヘリが旋回している。ダイビング装備を着けて、これから練習だ。",
            caption: "山火事の湖面・水中まで低いプロペラ振動が伝わる",
            choices: [
              "煙がきつい、片付けて岸へ泳ぐ",
              "水中の方がマシ、5mまで潜る"
            ]
          },
          step2: {
            title: "頭上が急に暗くなる",
            ask: "どう反応した？",
            decoys: ["上の何かをつかむ。早い者勝ち", "ライトで照らし、対向車に合図を送る"],
            truthLabel: "流れに乗って上へ。無料のエレベーターだ",
            desc: "水の中は静かだ。頭上の光が急に陰り、水の流れが体をゆっくり上へ引き始めた。",
            caption: "水深五メートル・辺りは静か",
            choices: [
              "惜しいがウエイトを外し、深みへ逃げる",
              "流れに乗って浮上し、様子を見る"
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
            title: "消火活動に運ばれた",
            outcome: "消防ヘリが湖の水をくみに来て、体ごとすくい上げ、火の中へ落とした。これは長く語られてきた都市伝説で、実際の事故ではない。",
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
