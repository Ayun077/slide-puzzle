(function (global) {
  "use strict";
  var DATA = {
    "storm_ritual": {
      en: {
        location: "Eastern Europe · Mountain Summit",
        tarot: {
          prophecy: "\"Those who whisper petitions to storm clouds are rarely ready for the sky's reply.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          sr_1: {
            title: "Paid Ritual in a Thunderstorm",
            desc: "Three paying clients stand under umbrellas down the slope, watching your every move—this is your only big booking all month. Heavy storm clouds press overhead, the air reeks of ozone, lightning flashes every 4 seconds, and you are gripping a 1.8 kg solid copper ring and iron staff.",
            caption: "Stormy summit · Three paying clients watching from the slope",
            choices: [
              "Upgrade the ritual on the spot to an 'Indoor Mindfulness Energy Session' and lead everyone back to the guesthouse for hot tea",
              "They hiked up in the rain—raise the copper ring toward the storm clouds and open the altar"
            ]
          },
          sr_2: {
            title: "Precursor to an Arc",
            desc: "Seconds after raising the staff, the clients gasp from below—the tip of the copper ring is humming with a faint blue crackle, and the hairs on your arms stand straight up. Just 15 more seconds of chanting and the balance is yours.",
            caption: "Copper tip sizzling with static · Clients gasping in awe",
            choices: [
              "Hurl the copper ring into the bushes and shout 'The energy is grounded! Everyone evacuate!'",
              "They think the spirits are answering! Grit your teeth and hold the staff high for the final 15 seconds"
            ]
          }
        },
        endings: {
          "#29": {
            title: "Rescheduled Indoor Divination",
            outcome: "Thinking fast, you declare the celestial currents 'too turbulent for outdoor channeling,' ushering all three clients back to the guesthouse to collect fees over hot tea. Half an hour later, lightning blasts the summit—and nobody dares question your wisdom.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You chose to wait out the storm instead of standing on high ground waving metal ritual gear."
            },
            fact: "In practice, whenever the flash-to-bang interval drops below 30 seconds outdoors, heading immediately into a grounded building is the only safe move.",
            science: "Atmospheric Electricity: Cloud-to-ground lightning seeks the highest, lowest-resistance pointed conductor; a human holding metal on a ridge drastically spikes coronal discharge risk."
          },
          "#30": {
            title: "The Price of Peak Reception",
            outcome: "As you hoist the copper staff with both hands and chant the final line, a crisp blue arc threads straight through the iron ring above your head, sending you directly to the ER and the annual archives.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as the real-world subject—raising metal ritual gear on a stormy hilltop."
            },
            fact: "In multiple documented cases, practitioners convinced that thunderstorms amplify 'spiritual resonance' climbed to high ground with metal rings or staffs and took a direct strike.",
            science: "Physics / Electricity: When dry air's dielectric breakdown occurs, elevated metal does not 'attract blessings'—it simply becomes the shortest path to ground."
          },
          "#31": {
            title: "Hasty Retreat Downhill",
            outcome: "You shout 'Ritual complete! The energy has been safely channeled into the mountain—run!' tossing the copper ring into the brush and sprinting downhill. Ten minutes later, lightning chars the stone altar, leaving your three clients in awe of your foresight.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "At the last moment, you decided to ditch the gear and head down the mountain."
            },
            fact: "Stowing metal gear in a pack and rapidly dropping elevation dramatically reduces your odds of becoming a lightning rod.",
            science: "Lightning Safety: Leaving exposed ridges and open summits works infinitely better than any spoken incantation."
          }
        }
      },
      ja: {
        location: "東欧・山頂の高台",
        tarot: {
          prophecy: "「黒雲に囁きかける者は、蒼穹の返答に耐えられるとは限らない。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          sr_1: {
            title: "雷雨の夜の有料儀式",
            desc: "手付金を払った3人の依頼人が傘を差して斜面の下からこちらを見つめている。今月唯一の大口案件だ。頭上には厚い雨雲が垂れ込め、空気は濃いオゾン臭に満ち、4秒おきに稲光が走る。あなたの手には1.8kgの純銅の輪と鉄の杖がある。",
            caption: "雷雨の山頂・斜面下で3人の依頼人が注視",
            choices: [
              "その場で「本日は屋内瞑想エネルギー誘導コースに変更」と宣言し、全員を民宿へ連れ帰って温かいお茶を出す",
              "依頼人も雨の中を登ってきたのだ。銅の輪を雷雲へ向けて掲げ、儀式を始める"
            ]
          },
          sr_2: {
            title: "放電の前兆",
            desc: "杖を掲げて数秒後、斜面の下から依頼人たちの歓声が上がる——銅の輪の先端がジジッと青白く光り、腕の産毛が逆立っている。あと15秒だけ最後の祝詞を唱えきれば残金が手に入る。",
            caption: "銅の輪の先端が帯電して鳴る・驚嘆する依頼人たち",
            choices: [
              "銅の輪を茂みへ放り投げ「儀式完了！力は地中へ逃がした、全員下山！」と叫ぶ",
              "神が応えたと思われている！歯を食いしばって両手で高く掲げ、最後の15秒を耐えきる"
            ]
          }
        },
        endings: {
          "#29": {
            title: "屋内占いに日程変更",
            outcome: "とっさの機転で「本日の天象は荒れすぎているため、屋内の静心誘導に切り替える」と宣言し、3人の依頼人を民宿へ案内して熱いお茶を飲みながら集金した。30分後、山頂に落雷が轟き、誰もあなたの判断に文句を言わなくなった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "あなたは雷雨を避け、高台で金属製の法具を掲げる当事者と同じ愚を犯さなかった。"
            },
            fact: "屋外で稲光と雷鳴の間隔が30秒未満になったら、避雷設備のある建物内へ直ちに避難するのが唯一の安全策である。",
            science: "大気電気学：対地雷は最も電気抵抗が低く標高の高い先端導体を選ぶ。高台で金属法具を持つ人体は先端放電の標的になる。"
          },
          "#30": {
            title: "頂上感応の代償",
            outcome: "両手で銅の杖を高く掲げて最後の祈りを唱えた瞬間、一筋の青い電弧が頭上の鉄輪を正確に貫き、あなたを救命室と年間アーカイブへ直送した。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の当事者と全く同じ決断——雷雨の高台で金属製の法具を掲げてしまった。"
            },
            fact: "複数の実例で、雷雨が「儀式の感応」を高めると信じた当事者が金属製の法具や護身輪を持って高台に立ち、直撃を受けている。",
            science: "物理・電気学：空気の絶縁が破壊される際、高所の金属は「祝福」ではなく、電流の最短経路を呼び寄せる。"
          },
          "#31": {
            title: "慌てて下山",
            outcome: "「儀式完了！エネルギーは安全に山体へ誘導された、急いで下山を！」と叫び、銅の輪を草むらへ捨てて先頭で駆け下りた。10分後、石壇が落雷で黒焦げになり、3人の依頼人はあなたの神算鬼謀に感嘆した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "土壇場で法具を手放し、山を下りる決断をした。"
            },
            fact: "金属製品をバッグにしまい速やかに標高を下げることで、先端放電の標的になる確率を大きく減らせる。",
            science: "避雷の常識：見晴らしの良い山頂や高台から離れることは、どんな祈祷よりも効果的である。"
          }
        }
      }
    },

    "giant_catfish": {
      en: {
        location: "Europe · Danube River Basin",
        tarot: {
          prophecy: "\"The bounty offered by deep waters is sometimes harder to release than pride on the shore.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          gc_1: {
            title: "A Record-Breaking Monster on the Hook",
            desc: "Four straight weekends of waiting finally paid off: you've hooked a record-shattering Wels catfish over 100 kg! Your friend's borrowed top-shelf carbon reel—worth nearly a grand—is down to its last wraps of line, your palms are bleeding, and nobody else is on the bank.",
            caption: "Slick mudbank · Spool nearly empty on borrowed gear",
            choices: [
              "Shout 'Clearly a record, but I'm releasing it for ecological sustainability!' and slice the line",
              "If the line snaps you get nothing—grip the main line and brace with your whole body weight"
            ]
          },
          gc_2: {
            title: "Coils Cutting Into Your Hands",
            desc: "The braided line is slicing bloody grooves into your palms while your boots slide down the mud toward the water. Reaching the tree trunk 2 meters away means letting go with one hand and losing the fish; your belt buckle is right there—two quick wraps would free both hands for the rod.",
            caption: "Boots slipping · Less than 1 meter from the rapids",
            choices: [
              "When the fish lunges deep, whip the line around the nearby tree trunk: 'Let the old oak arm-wrestle it!'",
              "Wrap the line twice around your waist to free your hands and dig your heels into the mud"
            ]
          }
        },
        endings: {
          "#32": {
            title: "Cut the Line, Keep Your Life",
            outcome: "With a straight face, you announce your commitment to 'sustainable river ecology' and snip the main line with a pocketknife. Your friend grumbles about missing the trophy photo, which beats becoming catfish food at the bottom of the Danube.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You refused to tie yourself to the line just to save the catch."
            },
            fact: "Experienced anglers encountering fish beyond their tackle's rating intentionally loosen the drag or cut the line to avoid being dragged into fast currents.",
            science: "Mechanics: The burst thrust of a 100+ kg river fish easily exceeds the static friction of an adult standing on wet mud."
          },
          "#33": {
            title: "Tug-of-War with the River God",
            outcome: "You wrap the line three times around your waist to anchor it with your bodyweight. The giant catfish whips its tail in one violent surge, yanking you straight into the icy current like live bait.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as the 2006 Danube angler—tying the line around your waist to muscle it in."
            },
            fact: "In the documented case, an angler unwilling to lose a hooked giant catfish wrapped heavy nylon line around his waist or wrist and was hauled into deep water.",
            science: "Fluid Dynamics & Mechanics: Once you lose footing in water, you cannot counter a fish's tail thrust, and tight line coils around a waist are nearly impossible to untie underwater."
          },
          "#34": {
            title: "Anchored to a Shore Tree",
            outcome: "You loop the line around a thick riverside tree trunk and step back, letting ancient timber duel the river monster. The line snaps with a sharp crack—no trophy dinner, but both legs are still on dry land.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You handed the load to a tree trunk instead of your own waist."
            },
            fact: "Transferring the anchor point to a sturdy tree instead of your own body preserves your safety.",
            science: "Safety Rule: Never secure a rope or line bearing unpredictable external force to the human body."
          }
        }
      },
      ja: {
        location: "ヨーロッパ・ドナウ川流域",
        tarot: {
          prophecy: "「深淵が差し出す豊穣は、岸辺の執着よりも手放しがたいことがある。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          gc_1: {
            title: "記録破りの大物がヒット",
            desc: "4週連続で通い詰め、ついに100kg超えの記録級ヨーロッパオオナマズを掛けた！友人から借りた最高級カーボンリールはスプールが底を突き、掌は血が滲み、岸辺には誰もいない。",
            caption: "滑りやすい泥岸・借り物のリールが底を突く",
            choices: [
              "「生態系保全のためリリースする！」と叫んでラインをナイフで切断する",
              "切れたら全てが水の泡だ。ラインを掴み、全身の体重を預けて耐えきる"
            ]
          },
          gc_2: {
            title: "掌に食い込むライン",
            desc: "PEラインが掌に血の溝を刻み、靴底が泥の上を水際へ向かって滑っていく。2m先の幹に手を伸ばせば片手が離れて魚に逃げられるが、目の前のベルトに2回巻きつければ両手で竿を操作できる。",
            caption: "靴底が滑る・急流まであと1メートル未満",
            choices: [
              "魚が深場へ突っ込んだ隙にラインを大木へ巻きつける。「あとはこの老木と勝負しろ！」",
              "腰にラインを2周巻いて両手を空け、泥に踏ん張って強引に引き上げる"
            ]
          }
        },
        endings: {
          "#32": {
            title: "糸を切り命を拾う",
            outcome: "真顔で「生態系の持続可能性を尊重する」と宣言し、小刀でメインラインを断ち切った。友人は大物を見逃したとぼやいたが、自分が川底の魚の餌になるよりははるかにマシだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "釣果を惜しんで自分の体にロープを結びつけることはしなかった。"
            },
            fact: "熟練の釣り人は仕掛けの限界を超える大物が掛かった際、急流へ引きずり込まれないようドラグを緩めるか意図的に糸を切る。",
            science: "力学：100kg級の魚が水中で生む爆発的牽引力は、濡れた泥岸に立つ成人の静止摩擦力をはるかに上回る。"
          },
          "#33": {
            title: "川の神との綱引き",
            outcome: "体重で押さえ込もうと腰にラインを3周巻いた瞬間、巨魚が尾を打ち鳴らして急潜行し、あなたは生き餌さながら冷たい急流へ真っ逆さまに引きずり込まれた。",
            sync: {
              label: "歴史同期率 100%",
              note: "2006年のドナウ川の釣り人と全く同じ選択——腰に糸を巻いて力比べをしてしまった。"
            },
            fact: "実在の記録では、掛かった巨大ナマズを逃したくない釣り人が太いナイロン糸を腰や手首に巻きつけ、深みに引き込まれて溺れかけた。",
            science: "流体と力学：水中で足場を失えば魚の瞬間的な推進力に対抗できず、水に濡れて食い込んだ細い糸は解くことも困難になる。"
          },
          "#34": {
            title: "岸辺の大木に託す",
            outcome: "とっさにラインを岸の太い幹に巻きつけて半歩下がり、大木と巨大ナマズの直接対決に委ねた。糸は乾いた音を立てて破断。魚は逃したが、少なくとも両足は泥岸の上に残った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "自分の腰ではなく、大木の幹に張力を預けた。"
            },
            fact: "固定点を自分の体ではなく岸の樹木へ移したことで、人身の安全が確保された。",
            science: "安全原則：未知の外力がかかるロープや糸を人体に固定してはならない。"
          }
        }
      }
    },

    "bulletproof_test": {
      en: {
        location: "USA · Backyard Patio",
        tarot: {
          prophecy: "\"Boasting of crown and armor before a crowd usually tests where the seams give way.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          bp_1: {
            title: "Backyard Peer Pressure",
            desc: "Four drunk buddies are jeering in the backyard: 'You dropped five hundred bucks on a used bulletproof vest and won't even put it on—did you buy a fake?' You just bragged that it stops anything, and your pride is on the grill.",
            caption: "Backyard party · Four drunk friends egging you on",
            choices: [
              "Take off the vest and strap it onto the giant watermelon on the table: 'Let the melon star in a slow-mo demo!'",
              "Shut them up by strapping the vest tight over your own chest and stepping into the yard"
            ]
          },
          bp_2: {
            title: "Chambered and Aimed",
            desc: "Your buddy grins and levels the gun at your chest while someone else films on a phone. At two paces away, you vaguely remember the inner tag rating it for small calibers only—but backing out now means getting roasted for life.",
            caption: "Friend aiming at your chest · Crowd filming",
            choices: [
              "Push the barrel aside with mock professionalism: 'Hold on, let me verify if this is the limited-edition serial number first'",
              "Puff out your chest: 'What's to fear? It's genuine—shoot right here!'"
            ]
          }
        },
        endings: {
          "#35": {
            title: "Watermelon Ballistics Lab",
            outcome: "Smiling, you strap the vest over the table's prize watermelon and tell your friend to fire. One gunshot later, the melon explodes into red pulp—turns out the vest couldn't stop live rounds, sobering up all four hecklers on the spot.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You used an inanimate target instead of your own ribcage."
            },
            fact: "Legitimate ballistic testing is only ever conducted on inert mannequins or calibrated clay backing to measure backface deformation.",
            science: "Ballistics: Even when a vest stops a bullet, kinetic energy transfers through the backing and can cause severe internal blunt-force trauma."
          },
          "#36": {
            title: "Forgot It Was Soft Armor",
            outcome: "Cheered on by the crowd, you puff out your chest and yell 'Fire!' Unfortunately, your friend is holding a rifle or high-velocity round that punches straight through soft body armor.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as real-world victims—wearing the vest yourself for a live-fire demo."
            },
            fact: "Multiple real Darwin-style incidents involve people showing off a newly bought vest (or mere tactical padding) and telling a friend to shoot them in the chest.",
            science: "Armor Ratings: Level IIIA soft armor stops handgun rounds, not pointed rifle projectiles or high-velocity penetrators."
          },
          "#37": {
            title: "Read the Tag, Stopped the Show",
            outcome: "You solemnly call a timeout to inspect the 'collector's serial number,' flip open the inner pocket, and discover there is no ceramic trauma plate inside at all. Your buddies take one look and quietly lock the gun back in the safe.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You checked the spec label before anyone pulled the trigger."
            },
            fact: "Body armor carries strict threat-level ratings and expiration dates.",
            science: "Materials Science: Kevlar fibers degrade significantly from moisture or after roughly 5 years of service."
          }
        }
      },
      ja: {
        location: "アメリカ・自宅の裏庭",
        tarot: {
          prophecy: "「衆目の前で王冠と鎧を誇示する者は、まずその限界を試される。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          bp_1: {
            title: "裏庭パーティーの挑発",
            desc: "酔っ払った4人の悪友が裏庭で囃し立てる。「500ドルも払って中古の防弾ベストを買ったのに、自分で着る度胸もないのか？偽物掴まされたんだろ！」さっき「絶対に弾を止める」と大口を叩いたばかりで、引くに引けない。",
            caption: "裏庭パーティー・酔った友人4人の挑発",
            choices: [
              "ベストを脱いでテーブルの大玉スイカに着せる。「スイカ君にスローモーション実演をやってもらおう！」",
              "連中の口を黙らせるため、自分でベストをしっかり着込んで庭の中央に立つ"
            ]
          },
          bp_2: {
            title: "引き金を引く瞬間",
            desc: "友人がニヤニヤしながら銃口をあなたの胸へ向け、別の誰かがスマホで録画している。距離はわずか2歩。内側のタグに「小口径のみ対応」と書いてあった気もするが、ここで止めれば一生笑いものだ。",
            caption: "友人が胸に銃口を向ける・周囲が録画中",
            choices: [
              "銃口を軽く逸らし、玄人ぶって「待て、限定モデルのシリアル番号か先に確認させろ」と止める",
              "胸を張って「何をビビってる、本物だぞ。ここへ撃て！」と叫ぶ"
            ]
          }
        },
        endings: {
          "#35": {
            title: "スイカ実弾テストのほうが確実",
            outcome: "笑顔でベストをテーブルの大スイカに被せて撃ってもらうと、銃声一発でスイカは真っ赤なシャーベット状に砕け散った。実弾を防げない代物だったと判明し、囃し立てていた4人の酔いも一瞬で醒めた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "自分の胸ではなく、無生物の的をテストに選んだ。"
            },
            fact: "正規の防弾試験は必ずマネキンや専用の粘土（バッキング材）を用いて凹み深度（鈍的外傷）を測定する。",
            science: "弾道学：仮に弾丸が貫通しなくても、衝撃の運動エネルギーは裏面に伝わり深刻な内臓打撲を引き起こす。"
          },
          "#36": {
            title: "ソフトアーマーだと忘れていた",
            outcome: "喝采の中で胸を張って「撃て！」と叫んだが、友人が構えていたのはソフトアーマーを貫通するライフル／高速弾だった。その場に崩れ落ちる。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の当事者と全く同じ決断——自分で着て友人に実弾を撃たせてしまった。"
            },
            fact: "買ったばかりの防弾ベスト（あるいは単なる保護具）を自慢しようとして、親族や友人に自分の胸を撃たせる事故は実際に何度も起きている。",
            science: "防弾規格：レベルIIIAのソフトアーマーは拳銃弾向けであり、尖頭ライフル弾や近距離の高エネルギー弾は防げない。"
          },
          "#37": {
            title: "タグを読んで中止",
            outcome: "真顔で「限定シリアル番号の鑑定をする」と制止して内ポケットをめくると、セラミック防弾プレートがそもそも入っていなかった。それを見た友人たちは無言で銃を金庫にしまい込んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "引き金が引かれる前に仕様タグを確認した。"
            },
            fact: "防弾装備には明確な防護等級の限界と使用期限が存在する。",
            science: "材料科学：ケブラー繊維は湿気や5年以上の経年劣化で防護性能が大きく低下する。"
          }
        }
      }
    },

    "invincible_potion": {
      en: {
        location: "Africa / South Asia · Village Square",
        tarot: {
          prophecy: "\"Once a vow is hoisted onto a public altar, stepping back becomes the hardest ritual of all.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          ip_1: {
            title: "Eyes of the Faithful in the Square",
            desc: "Over thirty villagers pack the square staring at you. Yesterday you collected herbal fees from every household and swore to demonstrate 'invulnerability to blades and bullets' today. Someone hands up a loaded shotgun and demands live proof—or an immediate refund.",
            caption: "Village square · Crowd demanding live-fire proof",
            choices: [
              "Lift the bowl with a wise smile: 'The spirits just updated the terms—this batch only blocks colds, not lead! Refunds for everyone!'",
              "Refunding means losing all credibility—gulp down the potion and stride to the center of the square"
            ]
          },
          ip_2: {
            title: "Down the Barrel in Public",
            desc: "Thirty pairs of eyes lock onto the center of the square. Your assistant levels the loaded shotgun 3 meters away, waiting for your cue while the crowd holds its breath. A wooden stick sits on the side table, though switching to a stick now will expose you instantly.",
            caption: "Thirty pairs of eyes · Assistant aiming shotgun",
            choices: [
              "Strike a grandmaster pose: 'Gunfire disturbs the mountain gods—today we demonstrate Iron Palm against this wooden staff!'",
              "To make every single doubter believe, throw open your arms and shout: 'Shoot!'"
            ]
          }
        },
        endings: {
          "#38": {
            title: "Strictly Symbolic Blessings",
            outcome: "You solemnly announce that 'the deities patched the policy—this elixir currently covers internal wellness only,' refund the cash, and pack your bags. Your reputation is toast, yet your chest remains refreshingly hole-free.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You refused to test faith against live ammunition."
            },
            fact: "Keeping traditional rituals strictly symbolic and psychological prevents needless tragedy.",
            science: "Basic Physics: No ingested herb or liquid alters the tensile strength of human skin and bone against metal projectiles."
          },
          "#39": {
            title: "Herbs Don't Stop Lead",
            outcome: "You drain the secret concoction, spread your arms wide, and nod to your assistant. One thunderous blast later, the myth evaporates on the spot.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as the real-world subjects—testing yourself with live rounds."
            },
            fact: "Multiple Darwin Award cases involve sellers or shamans of 'bulletproof potions' ordering assistants or customers to shoot them to prove efficacy.",
            science: "Physiology: Plant extracts cannot harden human skin or soft tissue into ballistic armor."
          },
          "#40": {
            title: "Switched to a Wooden Stick",
            outcome: "Your stunned assistant lowers the shotgun, grabs the wooden stick, and whacks you twice. You wince in pain and get laughed out of the square, yet nobody has to dig buckshot out of your ribs.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "At the last second, you swapped out the lethal weapon."
            },
            fact: "Calling off the live-fire test at the eleventh hour saved your life.",
            science: "Common Sense: Kinetic energy does not vanish out of respect for confidence."
          }
        }
      },
      ja: {
        location: "アフリカ／南アジア・村の広場",
        tarot: {
          prophecy: "「衆人によって祭壇へ押し上げられた誓いは、一歩引くことこそが最も難しい儀式となる。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          ip_1: {
            title: "広場に集まる信者たちの視線",
            desc: "30人以上の村人が広場を埋め尽くしてこちらを見つめている。昨日すでに各戸から薬草代を集め、今日「刀も銃弾も通さぬ体」を実演すると公言してしまった。群衆から実弾入りの猟銃が差し出され、今すぐ証明しなければ返金して追い出すと迫られる。",
            caption: "村の広場・観衆が実弾での検証を要求",
            choices: [
              "椀を掲げて笑い「神霊が今朝規約を改定し、この薬は風邪予防専用になった！全額返金する！」と宣言する",
              "返金すれば村に居場所がなくなる。秘薬を一気に飲み干し、広場の中央へ歩み出る"
            ]
          },
          ip_2: {
            title: "衆人環視の銃口",
            desc: "30組の目が広場の中央に釘付けになっている。助手が実弾入りの猟銃を3m先で構え、合図を待っている。脇の机には木の棒もあるが、ここで棒にすり替えれば詐欺師だと即座にバレる。",
            caption: "60の視線が集中・助手が猟銃を構えて照準",
            choices: [
              "達人の構えを取り「銃声は山の神を驚かせるため、本日は鉄砂掌による木棒砕きを披露する！」と切り替える",
              "全員を心服させるため、両腕を広げて「撃て！」と叫ぶ"
            ]
          }
        },
        endings: {
          "#38": {
            title: "象徴的な祝福に留める",
            outcome: "「神託の仕様変更により、当霊薬は銃創以外の内科的加護のみ対象となった」と厳粛に発表し、素直に返金して荷物をまとめて撤収した。看板は傷ついたが、胸に穴は一つも空いていない。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "信仰を実弾で検証することを拒否した。"
            },
            fact: "現実において、伝統儀式を象徴や心理的慰撫の領域に留めておけば悲劇は起きない。",
            science: "基礎物理：いかなる経口薬草も液体も、金属弾丸に対する皮膚や骨の引張強度を変えることはできない。"
          },
          "#39": {
            title: "薬草は鉛弾を止められない",
            outcome: "秘伝の薬を飲み干して両腕を広げ、助手に引き金を引くよう合図した。轟音の後、神話はその場で粉々に砕け散った。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の事例の当事者と全く同じ決断——実弾で自分の体を試してしまった。"
            },
            fact: "複数のダーウィン賞実例で、「防弾の秘薬」を売る者や祈祷師が効能を証明しようと助手や客に自分を撃たせている。",
            science: "生理学：人間の皮膚や軟部組織が植物抽出液によって防弾硬化することはない。"
          },
          "#40": {
            title: "空砲や木棒に変更",
            outcome: "呆気にとられた助手が猟銃を下ろし、木棒を拾ってあなたを二度叩いた。痛みで顔を歪め村人から笑いものにされたが、少なくとも胸に鉛玉は入っていない。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "土壇場で致死性の武器を取り替えた。"
            },
            fact: "土壇場で実弾テストを取り下げたことが命を救った。",
            science: "常識的判断：物理的な運動エネルギーは信念の強さでは消滅しない。"
          }
        }
      }
    },

    "starry_roof": {
      en: {
        location: "UK · Sloped Apartment Roof",
        tarot: {
          prophecy: "\"Intoxicated by starlight and dizzying intimacy, they forgot the silent dew.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          sf_1: {
            title: "Tipsy Stargazing Proposal",
            desc: "You and your crush just polished off two bottles of wine while noisy roommates linger in the living room below. They lean in and whisper: 'Don't want to run into them—let's climb out the third-floor skylight onto the roof for one last drink!'",
            caption: "Outside 3rd-floor roof · Date urging from the skylight",
            choices: [
              "Laugh it off: 'Roof wind ruins my hair—let's set up a VIP blanket lounge on the backyard lawn instead!'",
              "The mood is too good to kill—push open the skylight and climb onto the roof together"
            ]
          },
          sf_2: {
            title: "Cold Dew on the Tiles",
            desc: "Your date is already perched near the ridge raising a glass, but your fingers brush an icy sheen of night dew coating the tiles less than two steps from the eaves. Backing out now for fear of heights feels like a total buzzkill.",
            caption: "Dew-slicked roof tiles · Date raising a glass near the slope",
            choices: [
              "Feel the slick dew and call an immediate audible: 'Did someone wax these tiles? Let's go watch the ceiling projector indoors!'",
              "Move slowly and stay low—slide over carefully to clink glasses under the stars"
            ]
          }
        },
        endings: {
          "#41": {
            title: "Blanket on the Lawn",
            outcome: "Using silver-tongued charm, you rebrand avoiding your roommates as 'free lawn seating,' spreading a jacket on the backyard grass to stargaze and drink—romantic, cozy, and completely free of third-story gravity.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You stayed off the unguarded sloped roof."
            },
            fact: "Alcohol sharply impairs balance and spatial judgment; staying on ground level is always the safest call.",
            science: "Ergonomics: Alcohol suppresses cerebellar balance control, causing people to underestimate roof pitch and edge distance."
          },
          "#42": {
            title: "Nocturne on a Slippery Slope",
            outcome: "Shifting positions mid-sip on 35-degree dew-slicked tiles, one foot slips out from under you and sends you sliding straight off the three-story eaves.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as the real-world couple—staying on an unguarded sloped roof after drinking."
            },
            fact: "Darwin archives record multiple couples climbing onto sloped apartment roofs after parties or drinks, only to slide off due to night dew and pitch.",
            science: "Friction & Balance: Overnight cooling condenses thin dew on roof tiles, causing shoe-sole or barefoot friction to plummet."
          },
          "#43": {
            title: "Felt the Dew, Climbed Back In",
            outcome: "One touch of the freezing dew on the tiles and you crack a joke: 'Looks like heaven wants us back by the radiator.' You pull your date safely back through the skylight.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You climbed back indoors before your feet could slip."
            },
            fact: "Recognizing slick surfaces and retreating immediately prevented a fatal fall.",
            science: "Risk Awareness: Unguarded heights and alcohol are a lethal combination."
          }
        }
      },
      ja: {
        location: "イギリス・アパートの傾斜屋根",
        tarot: {
          prophecy: "「星夜と高所の親密さに酔いしれ、音もなく降りる夜露を忘れた。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          sf_1: {
            title: "ほろ酔い後の星空観賞の誘い",
            desc: "いい雰囲気の相手とワインを2本空けたところ。階下のリビングではルームメイトがまだ騒いでいる。相手が寄り添って囁く。「ルームメイトに見つかりたくないから、3階の天窓から屋根に出て最後の1杯を飲もうよ！」",
            caption: "3階傾斜屋根の外・パートナーが天窓から手招き",
            choices: [
              "「屋根は風が強くて髪が乱れるよ。裏庭の芝生で露天VIP席を作ろう」と笑って誘う",
              "せっかくのムードを壊したくない。一緒に天窓を押し開けて屋根へ這い出る"
            ]
          },
          sf_2: {
            title: "冷たい瓦の夜露",
            desc: "相手はすでに棟の近くでグラスを掲げて待っているが、瓦の表面には冷たく濡れた夜露が薄く結露しており、軒先まであと2歩もない。今さら高い所が怖いと言い出すのは興醒めだ。",
            caption: "夜露で濡れて滑る瓦・斜面の先でグラスを掲げる相手",
            choices: [
              "濡れた瓦に触れた瞬間「誰がこの瓦にワックス塗ったんだ？部屋でプラネタリウム投影して飲もう！」と引き返す",
              "ゆっくり低く腰を下ろして進めば大丈夫なはず。寄り添って乾杯しに行く"
            ]
          }
        },
        endings: {
          "#41": {
            title: "芝生に毛布を敷いて星を見る",
            outcome: "巧みな話術でルームメイトの視線を「入場料無料」と丸め込み、相手を連れて裏庭の芝生に上着を敷いて星を眺めながら飲み直した。ロマンチックで、3階からの重力加速度とも無縁だ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "柵のない傾斜屋根には登らなかった。"
            },
            fact: "飲酒後は平衡感覚と空間認識が大きく低下するため、地上に留まるのが最も安全な選択である。",
            science: "人間工学：アルコールは小脳の平衡中枢を抑制し、傾斜角度や端までの距離を甘く見積もらせる。"
          },
          "#42": {
            title: "滑り落ちる傾斜屋根の夜想曲",
            outcome: "35度の濡れた瓦の上で飲みながら体勢を変えた瞬間、片足が滑り、そのまま3階建ての軒先から真っ逆さまに滑り落ちた。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在のカップルと全く同じ決断——飲酒後に柵のない傾斜屋根に留まってしまった。"
            },
            fact: "ダーウィン賞の記録には、パーティーや飲酒後にアパートの傾斜屋根へ登ったカップルが夜露と勾配で足を滑らせ転落した例が複数ある。",
            science: "摩擦と平衡：夜間の冷却で瓦に薄い夜露が結露すると、靴底や素足の摩擦係数が急激に低下する。"
          },
          "#43": {
            title: "滑りに気づきすぐ窓内へ戻る",
            outcome: "瓦一面の冷たい夜露に触れた途端、「どうやら天が暖かい部屋で飲めと言っているらしい」と冗談を飛ばし、相手を引いて天窓の中へ安全に戻った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "足を滑らせる前に室内へ戻った。"
            },
            fact: "周囲の滑りやすさを察知して即座に撤退したことで、転落リスクを回避できた。",
            science: "リスク認識：柵のない高所とアルコールの組み合わせは極めて危険である。"
          }
        }
      }
    },

    "downed_powerline": {
      en: {
        location: "After a Storm · Suburban Road",
        tarot: {
          prophecy: "\"An unseen current resting across the road has never surrendered its teeth.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          dp_1: {
            title: "Thick Black Cable Blocking the Road",
            desc: "Rushing to pick up family after a night shift during a storm, just 5 minutes from home, a thick black power line lies across the flooded road. Two cars behind you are blaring their horns while the utility hotline stays busy.",
            caption: "Storm-flooded road · Cars honking behind you",
            choices: [
              "Flip on your hazards, back out to the intersection, and take the detour—too lazy to get rained on moving a weird wire",
              "Rubber boots plus a dry wooden pole give plenty of insulation, and there are no sparks—just nudge it aside"
            ]
          },
          dp_2: {
            title: "A Wet Stick in the Rain",
            desc: "The driver behind you is leaning out his window watching. You grab a rain-soaked branch from the roadside and have thick cotton work gloves in the car; the cable sits silently in the puddle, surely dead by now.",
            caption: "Driver behind watching · Holding a wet wooden stick",
            choices: [
              "Throw it in reverse and take the long detour: 'Arriving late beats making the evening news'",
              "'Wood plus gloves equals double insulation!' Reach out with the stick to nudge the wire onto the shoulder"
            ]
          }
        },
        endings: {
          "#44": {
            title: "Set Cones and Wait for the Utility Crew",
            outcome: "You put on your hazards and gesture for the impatient drivers behind you to pass. One marches up ready to move the cable himself, spots blue-white sparks spitting in the puddle, and quietly retreats to his driver's seat to wait in line.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You resisted the urge to rush and left isolation to utility crews."
            },
            fact: "With downed high-voltage lines, staying at least 10 meters back and calling the power company is the only standard protocol.",
            science: "Electricity / Step Voltage: A downed live wire creates an electrical potential gradient across wet ground—approaching without touching it can still electrocute via step voltage."
          },
          "#45": {
            title: "Wet Wood Conducts Too",
            outcome: "Slipping on cotton gloves, you grab the rain-soaked branch and poke the cable. High-voltage current rockets straight through the wet wood fibers into both arms.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as real-world victims—stepping up to move a live downed line yourself."
            },
            fact: "Nearly every storm season brings cases of drivers trying to move downed power lines by hand, with umbrellas, or with tree branches.",
            science: "Dielectric Breakdown: High voltage punches effortlessly through work gloves, rubber soles, and wet wood; only certified hot-stick fiberglass poles insulate safely."
          },
          "#46": {
            title: "Backed Up and Took the Detour",
            outcome: "Ignoring the honking behind you, you make a smooth U-turn and take the long way around. You're forty minutes late and get an earful, but at least you didn't challenge 7,200 volts with a soggy stick.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You detoured rather than gambling on whether the line was dead."
            },
            fact: "Driving an extra detour to stay clear of unknown downed wires is always the cheapest trade.",
            science: "Electrical Safety: You cannot tell by sight whether a downed line is energized or waiting to auto-reclose."
          }
        }
      },
      ja: {
        location: "嵐の後・郊外の道路",
        tarot: {
          prophecy: "「道半ばで眠っているように見える暗流は、その牙を収めたことなどない。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          dp_1: {
            title: "進路を塞ぐ黒い太線",
            desc: "嵐の夜、夜勤の家族を迎えに急ぐ途中、家まであと5分のところで冠水した路面に横たわる黒い電線に進路を塞がれた。後続車2台がクラクションを鳴らし続け、電力会社の緊急ダイヤルは話し中だ。",
            caption: "嵐で冠水した路面・後続車がクラクションで催促",
            choices: [
              "ハザードを点けて交差点までバックし遠回りする。雨に濡れてまで変な線をどかす気になれない",
              "ゴム長靴と太い木の棒なら絶縁は十分だし火花も出ていない。降りて道端へどかそう"
            ]
          },
          dp_2: {
            title: "雨の中の木の棒",
            desc: "後ろの車の運転手が窓から顔を出してこちらを見ている。道端で雨に濡れた木の棒を拾い、車内には厚手の軍手もある。電線は水たまりに静かに横たわっており、とっくに遮断されているように見える。",
            caption: "後続車の運転手が注視・濡れた木の棒を手に取る",
            choices: [
              "即座にバックして別ルートへ迂回する。「遅刻するほうが夜のニュースに出るよりマシだ」",
              "「木と軍手の二重絶縁なら平気！」棒を伸ばして電線を路肩へ押しやる"
            ]
          }
        },
        endings: {
          "#44": {
            title: "三角コーンを置いて電力会社を待つ",
            outcome: "ハザードを点けて後続車に先に行くよう合図すると、イライラして降りてきた後続車の運転手が水たまりから青白い火花が散るのを見た瞬間、無言で運転席へ戻って大人しく列に並んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "急ぐ衝動を抑え、通電遮断を専門業者に任せた。"
            },
            fact: "切れた高圧電線に遭遇した場合、最低10メートル以上の距離を保ち電力会社へ通報するのが唯一の標準対応である。",
            science: "電気学・歩幅電圧：垂れ下がった高圧線の周囲の地面には電位勾配が生じるため、電線に触れなくても近づくだけで感電することがある。"
          },
          "#45": {
            title: "濡れた枝も電気を通す",
            outcome: "軍手をはめ、雨水を吸った木の棒を掴んで電線を突いた瞬間、電流が濡れた木繊維を伝って両腕を貫いた。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の事例の当事者と全く同じ選択——活線状態の電線を自ら動かそうとしてしまった。"
            },
            fact: "毎年のように嵐の後、急いでいるあまり素手や傘、木の枝で路上の切断電線をどけようとして高圧感電する事故が起きている。",
            science: "絶縁破壊：高電圧は一般の軍手やゴム靴、水分を含んだ植物繊維を容易に貫通する。絶縁できるのは専門の絶縁操作棒のみである。"
          },
          "#46": {
            title: "バックして別ルートへ迂回",
            outcome: "後続車のクラクションを無視して優雅にUターンし迂回した。40分遅れて小言を言われたが、少なくとも濡れた木の棒で7,200ボルトに挑まずに済んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "通電しているか賭けに出ず、迂回を選んだ。"
            },
            fact: "少し遠回りをして正体不明の電線から離れるのは、常に最も割の良い取引である。",
            science: "電力安全：切れた電線が通電中か、あるいは自動再閉路で再び通電するかを目視で判断することは不可能である。"
          }
        }
      }
    },

    "semiauto_roulette": {
      en: {
        location: "USA · Houston Apartment",
        tarot: {
          prophecy: "\"You think the wheel is still spinning, yet the pointer stopped at certainty long ago.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          sm_1: {
            title: "A .45 Pistol on the Table",
            desc: "Two buzzed friends slap a black .45 semi-automatic pistol and a single cartridge onto the coffee table, jeering: 'Just one bullet—we take turns testing our nerve. Don't chicken out if you call yourself tough.'",
            caption: "Living room table · Two friends jeering around the pistol",
            choices: [
              "Empty the mag and grin: 'Real men don't use real guns for roulette—let's load water pistols with hot sauce!'",
              "Refuse to back down—press that single cartridge into the magazine and slap it into the grip"
            ]
          },
          sm_2: {
            title: "Racking the Slide",
            desc: "You seat the magazine and rack the slide back while both friends hold their breath watching your right hand. The mag holds six rounds and you only loaded one—so surely you've got five-in-six odds, right?",
            caption: "Both friends holding their breath · Slide racked forward",
            choices: [
              "Freeze right after racking the slide: 'Wait a second—this isn't a revolver!' Dump the round immediately",
              "One round can't be that unlucky—grin, raise the pistol, and squeeze the trigger"
            ]
          }
        },
        endings: {
          "#47": {
            title: "Ejected the Mag and Locked the Case",
            outcome: "A split-second before pulling the trigger, it hits you: racking a semi-auto slide chambers a round 100% of the time! You hastily clear the weapon and lock it away; once your buddies grasp the mechanics, everyone breaks into a cold sweat.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You realized a semi-auto has no empty chambers to spin."
            },
            fact: "Russian roulette relies on a revolving cylinder; substituting a magazine-fed semi-automatic pistol guarantees a chambered round.",
            science: "Mechanics: Every cycle of a semi-auto slide strips the top cartridge from the magazine straight into the chamber—zero randomness involved."
          },
          "#48": {
            title: "Roulette Without Empty Chambers",
            outcome: "You load one cartridge into the magazine, seat it, and rack the slide, banking on one-in-six odds. The very first pull fires with 100% certainty.",
            sync: {
              label: "100% Historical Sync",
              note: "You fell into the exact same mechanical blind spot as the 2000 Houston victim."
            },
            fact: "A 19-year-old tried to play Russian roulette with friends using a magazine-fed semi-automatic pistol, chambering the single round as soon as he racked the slide.",
            science: "Probability & Mechanics: A box magazine operates nothing like a revolver cylinder; playing a game of chance on a deterministic mechanism yields only one outcome."
          },
          "#49": {
            title: "Switched to Dice and Shots",
            outcome: "You lock the semi-auto straight back in the safe and suggest hot-sauce poker instead—keeping the party energy alive without anyone shooting themselves.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You refused to bring a real firearm to the game table."
            },
            fact: "Under no circumstances should a real firearm ever be used as a party prop.",
            science: "Four Rules of Gun Safety: Always treat every firearm as if it were loaded."
          }
        }
      },
      ja: {
        location: "アメリカ・ヒューストンのアパート",
        tarot: {
          prophecy: "「盤はまだ回っていると思わせながら、針はとうに確定の目へ止まっている。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          sm_1: {
            title: "テーブル上の.45口径拳銃",
            desc: "酔ってハイになった2人の友人が、黒い.45口径セミオート拳銃と実弾1発をテーブルに叩きつけて煽ってくる。「弾は1発だけだ。順番に度胸試ししようぜ、ビビったら男じゃないぞ」",
            caption: "リビングの丸テーブル・友人2人がテーブルを囲み挑発",
            choices: [
              "弾倉を空にして笑い飛ばす。「本物の男はロシアンルーレットに実銃なんか使わない。水鉄砲にタバスコを入れて勝負だ！」",
              "負けず嫌いに火がつき、その1発をマガジンに込めてグリップへ押し込む"
            ]
          },
          sm_2: {
            title: "スライドを引く",
            desc: "マガジンを差し込み、そのままスライドを引いた。2人の友人が息を呑んであなたの右手を見つめている。マガジンは6発入りで今は1発しか入れていないのだから、まだ6分の5で助かるはず……だよな？",
            caption: "友人2人が息を呑み注視・スライドが前進完了",
            choices: [
              "スライドを引いた瞬間にハッと気づく。「待て、これリボルバーじゃない！」即座に弾を全て抜き取る",
              "1発だけならそうそう当たらないだろう。笑って銃を構え、引き金を引く"
            ]
          }
        },
        endings: {
          "#47": {
            title: "弾倉を抜き銃ケースにしまう",
            outcome: "引き金を引く直前、セミオート拳銃はスライドを引けば100%装填されると気づいて凍りついた！慌てて排莢して銃をしまい、仕組みを理解した友人たちも全員冷や汗まみれになった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "セミオート拳銃にランダムな空薬室がないことを見抜いた。"
            },
            fact: "ロシアンルーレットの確率前提は「回転式弾倉のリボルバー」であり、マガジン給弾のセミオート拳銃に替えれば即座に必中となる。",
            science: "機械構造：セミオート拳銃はスライドを引くたびにマガジン最上段の弾を強制的に薬室へ送り込むため、「空撃ちの確率」は存在しない。"
          },
          "#48": {
            title: "空スロットのないルーレット",
            outcome: "1発だけマガジンに込めて本体に差し込み、スライドを引いて6分の1の賭けに出たつもりだったが、最初の1発目で100%発射された。",
            sync: {
              label: "歴史同期率 100%",
              note: "2000年のヒューストンの当事者と全く同じ機械的盲点に陥った。"
            },
            fact: "19歳の当事者が友人とロシアンルーレットをしようとして自動装填式のセミオート拳銃を使い、スライドを引いた時点で実弾が薬室に入ってしまった。",
            science: "確率と機械：マガジン給弾と回転式弾倉は原理が全く異なり、確率ゲームを決定論的な機械に当てはめれば結果は一つしかない。"
          },
          "#49": {
            title: "サイコロやルーレット飲みに変更",
            outcome: "セミオート拳銃をそのまま金庫へ戻して施錠し、代わりにライターかタバスコ・ポーカーで勝負しようと提案した。場の空気を守りつつ誰も自分を撃たずに済んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "実銃をゲームのテーブルに持ち込むことを拒否した。"
            },
            fact: "いかなる状況でも実銃をパーティーの余興道具にしてはならない。",
            science: "銃器安全の四原則：銃は常に実弾が装填されているものとして扱え。"
          }
        }
      }
    },

    "anvil_grenade": {
      en: {
        location: "USA · Garage Workbench",
        tarot: {
          prophecy: "\"Years may coat a relic in thick dust, yet never declare the sleeper extinguished.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          ag_1: {
            title: "Dispute Over an Antique Grenade",
            desc: "You paid top dollar at an auction for a rusty antique hand grenade, only for two friends at the garage door to mock you: 'You got scammed—it's filled with cement, just an empty shell.' Stung, you want to prove it's authentic yet totally harmless.",
            caption: "Garage workbench · Two friends claiming it's fake",
            choices: [
              "Grin and hand the hammer to the loudest heckler: 'Fifty-fifty split on the auction value—you take the first swing!'",
              "'I'll crack it open and show you how solid it is!' Grab the heavy hammer"
            ]
          },
          ag_2: {
            title: "Before the Hammer Falls",
            desc: "The grenade is clamped tight in the bench vise while your two friends wait at the door to watch you eat crow. As you raise the hammer to crack the base plug, you notice the top fuze pin is already half-rusted loose.",
            caption: "Body clamped in vise · Friends watching the raised hammer",
            choices: [
              "Spot the loose rusted pin and calmly set the hammer down: 'Bad feng shui for metalwork today—let's grab late-night tacos'",
              "Fifty years of rust means dead scrap—swing down hard and prove them wrong"
            ]
          }
        },
        endings: {
          "#50": {
            title: "Cordoned Off and Called the Police",
            outcome: "You hand the hammer to the loudest skeptic and offer him the first swing for half the finder's fee. He instantly pulls back and suggests calling the cops instead; the bomb squad later confirms it was a live high-explosive grenade.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You didn't use a hammer to 'prove' it was a dud."
            },
            fact: "Many decades-old rusted munitions actually become more unstable over time as sealed explosives degrade.",
            science: "Chemistry / Explosives: Older TNT or picric acid formulations can crystallize over decades, growing far more shock- and friction-sensitive than new ordnance."
          },
          "#51": {
            title: "Definitely Not a Dud",
            outcome: "Your friends tell you to stop, you laugh 'It's just forty-year-old scrap iron,' and bring the hammer down hard—proving the grenade is in remarkably vigorous health.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as the real-world subject—whacking unexploded ordnance with a hammer to prove it was a dud."
            },
            fact: "Darwin archives record multiple people hammering fuzes on found munitions in garages or living rooms to prove to friends they were harmless.",
            science: "Material Aging: Military explosives sealed inside metal casings stay active for decades; exterior rust says nothing about interior stability."
          },
          "#52": {
            title: "Spotted the Fuze Pin and Walked Away",
            outcome: "The instant you see the loose pin, you set the hammer down, herd your friends out of the garage, and call 911. Two hours later, the bomb squad gingerly hauls away a live grenade, and nobody ever utters the word 'anvil' again.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You stopped before the hammer struck."
            },
            fact: "Stopping in time and calling authorities saved the entire house from leveling.",
            science: "Safety Protocol: Around suspected UXO, follow the rule: don't touch, don't move, don't strike."
          }
        }
      },
      ja: {
        location: "アメリカ・ガレージの作業台",
        tarot: {
          prophecy: "「歳月がどれほど厚く埃を積もらせようと、眠れる者の消滅を宣告したことはない。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          ag_1: {
            title: "古い手榴弾をめぐる口論",
            desc: "オークションで大金を叩いて錆びた骨董品の手榴弾を買い込んだのに、ガレージの入口で友人2人が「騙されたな、中身はセメントが詰まった空殻だぞ」と笑う。頭にきたあなたは、本物でありながら完全に安全だと証明したくなった。",
            caption: "ガレージの作業台・友人2人が偽物だと疑う",
            choices: [
              "笑って一番口うるさい友人にハンマーを押し付ける。「見つけたもん勝ちの山分けだ、最初の一撃はお前に譲るよ」",
              "「叩き割って中身を見せてやる！」と大きなハンマーを手に取る"
            ]
          },
          ag_2: {
            title: "ハンマーを振り下ろす前",
            desc: "手榴弾を万力に挟み込み、入口の友人2人があなたの恥を拝もうと待っている。底蓋を叩き割ろうとハンマーを振り上げた時、上部の信管ピンが錆びて半分抜けかかっているのが目に入った。",
            caption: "万力で固定された弾体・ハンマーの行方を見つめる友人",
            choices: [
              "上部のピンがわずかに緩んでいるのを見て静かにハンマーを下ろす。「今日は鍛冶に不向きな日だ、先に夜食を食べに行こう」",
              "50年も経った鉄屑が動くわけがない。思い切り叩きつけて証明してやる"
            ]
          }
        },
        endings: {
          "#50": {
            title: "その場で警戒し警察へ通報",
            outcome: "さっき一番大きく笑っていた友人にハンマーを渡し「見た者同士で山分けだ、最初の一撃で儲けろ」と言うと、友人は即座に手を引っ込めて警察に鑑定を頼むべきだと言い出した。後に爆発物処理班が本物の高性能榴弾だったと確認した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "不発弾だと「証明」するためにハンマーを振るわなかった。"
            },
            fact: "数十年錆びついた旧軍用弾薬の多くは、内部の密封された火薬が経年劣化でかえって不安定になっている。",
            science: "化学・爆発物：古い黄色火薬やピクリン酸は経年で結晶が析出し、新品より衝撃や摩擦に対して過敏になることがある。"
          },
          "#51": {
            title: "本当に不発弾ではなかった",
            outcome: "友人が止めるのも聞かず「何十年も前の鉄屑だぞ」と笑いながらハンマーを思い切り叩きつけ、中身が極めて健康であることを証明してしまった。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の当事者と全く同じ決断——不発弾だと証明するため自らハンマーで叩いてしまった。"
            },
            fact: "拾った不発弾が「とっくに壊れている」と家族や友人に証明するため、居間やガレージで信管をハンマーで叩いた事例はダーウィン賞に複数記録されている。",
            science: "材料劣化：金属殻に封入された軍用爆薬は何十年も活性を保つ。外側の錆は内部の無力化を意味しない。"
          },
          "#52": {
            title: "信管構造に気づき手を引く",
            outcome: "ピンの緩みを見た瞬間にハンマーを置き、友人を引っ張ってガレージを出て通報した。2時間後、処理班が慎重に本物の手榴弾を運び出し、以後誰も「金床」という言葉を口にしなくなった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "ハンマーが落ちる直前に手を止めた。"
            },
            fact: "即座に手を止めて通報したことで、家ごと吹き飛ぶ事態を免れた。",
            science: "安全則：不発弾の疑いがある物を発見したら「触らない・動かさない・叩かない」を徹底すべきである。"
          }
        }
      }
    },

    "bungee_stretch": {
      en: {
        location: "USA · Virginia Iron Bridge",
        tarot: {
          prophecy: "\"The margin looks exact before the leap, yet wind always steals an inch.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          bs_1: {
            title: "Cameras Rolling on the Bridge",
            desc: "You and four buddies spent all day prepping an 'unlicensed extreme bridge jump' video. Tripods are rolling, everyone cheers your homemade 20-meter bungee cord, and the bridge deck measures a crisp 21 meters above the ground.",
            caption: "21-meter iron bridge · Four buddies filming and cheering",
            choices: [
              "Point at the 21 m bridge and 20 m cord and do grade-school math: 'If this thing stretches at all, my skull meets the riverbed!'",
              "Tape measure says 20 is less than 21—strap the loop to your ankles and step onto the ledge"
            ]
          },
          bs_2: {
            title: "Three Seconds Left on the Countdown",
            desc: "Four voices roar '3, 2, 1!' behind you as the red camera light blinks. As wind whips past your ankles, a sudden thought intrudes: when this cord catches 75 kg of falling human, could it stretch more than 1 meter?",
            caption: "Crowd counting down · Cord elongation unaccounted for",
            choices: [
              "Hit the brakes a split-second before jumping: 'Wait—did anyone factor in stretch? Toss a sandbag first!'",
              "A cord this thick won't stretch that much—leap straight off on 'one'!"
            ]
          }
        },
        endings: {
          "#53": {
            title: "Called Off After Testing Stretch",
            outcome: "Right before leaping, you demand a sandbag test. Everyone watches in stunned silence as the cord stretches far enough to smash the sandbag into the ground—realizing you nearly became permanent bridge decor.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You accounted for dynamic cord elongation before jumping."
            },
            fact: "Commercial bungee operations calculate spring constants, maximum elongation by bodyweight, and clearance margins above water.",
            science: "Mechanics / Hooke's Law: At the bottom of a drop, dynamic tension reaches 2.5 to 3 times static bodyweight, stretching cords far beyond their resting length."
          },
          "#54": {
            title: "Exact Fit at Rest",
            outcome: "You measured a 21-meter bridge with a tape, cut a 20-meter elastic cord, tied it to your ankles, and jumped—forgetting that bungee cords stretch.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same physics blunder as the real-world jumper—ignoring cord stretch."
            },
            fact: "A 22-year-old rigged a DIY bungee jump with cord length nearly equal to the bridge height, overlooking several meters of gravitational stretch.",
            science: "Physics Math: Stretched cord length exceeding bridge height equals direct impact with the ground or shallow riverbed below."
          },
          "#55": {
            title: "Went to a Licensed Venue Instead",
            outcome: "You tie a 60 kg sack of rocks to the cord and drop it over the side as a demo. The elastic stretches straight down and pulverizes the sack on the dry riverbed, silencing all four buddies as they pack up and go home.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You walked away from an uncertified DIY bungee rig."
            },
            fact: "Licensed venues use redundant harnesses and weight-graded cords no DIY knot can match.",
            science: "Engineering Safety: Extreme sports require redundant fail-safes and regular fatigue inspections."
          }
        }
      },
      ja: {
        location: "アメリカ・バージニア州の鉄橋",
        tarot: {
          prophecy: "「目の前の寸法はちょうど良く見えても、風の中の余裕は常に一線足りない。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          bs_1: {
            title: "友人がカメラを構える橋の上",
            desc: "悪友4人と丸一日かけて準備した「無許可エクストリーム橋ジャンプ」の撮影。カメラは回り始め、みんながあなたの足首の20m自作ゴムロープを指して歓声を上げている。橋の高さは実測ちょうど21mだ。",
            caption: "21メートルの鉄橋・4人の悪友がカメラを回しカウントダウン",
            choices: [
              "21mの鉄橋と20mのロープを指差し小学校の算数を始める。「これもし伸びたら、俺の頭が川底に刺さるんじゃないか？」",
              "メジャーで測って20は21より短いんだから問題ない。足首に輪を通して欄干の端に立つ"
            ]
          },
          bs_2: {
            title: "カウントダウン残り3秒",
            desc: "背後で4人が「3、2、1！」と叫び、カメラの録画ランプが赤く光る。足首を風が掠めた瞬間、ふと頭をよぎった。このゴムロープが75kgの落下荷重を受け止めた時、1m以上伸びたりしないだろうか？",
            caption: "全員のカウントダウン・ゴムの伸びは未計算",
            choices: [
              "跳ぶ1秒前に急ブレーキをかける。「誰か伸び率を計算に入れたか？まず土嚢袋で試し跳びさせろ！」",
              "こんなに太いロープがそこまで伸びるわけがない。1の合図でそのまま飛び降りる"
            ]
          }
        },
        endings: {
          "#53": {
            title: "伸び率に気づきジャンプ中止",
            outcome: "跳ぶ直前にストップをかけて土嚢を落としてみると、ゴムがびよんと伸びきって土嚢が川底へ激突して砕け散った。全員が一瞬で黙り込み、自分がこの鉄橋の装飾品になるところだったと悟った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "飛び降りる前にロープの動的な伸びを計算に入れた。"
            },
            fact: "正規のバンジージャンプでは体重に応じた弾性係数、最大伸長長、水面上の安全余裕を精密に計算する。",
            science: "力学・フックの法則：最下点でゴムにかかる張力は静止体重の2.5〜3倍に達し、伸び量は静止時の測定をはるかに超える。"
          },
          "#54": {
            title: "静止時の長さはぴったり",
            outcome: "メジャーで21mの橋の高さを測り、20mのゴムロープを切って足首に結んで飛び降りた——ゴムが伸びることをすっかり忘れて。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の当事者と全く同じ物理的盲点——ロープの伸びを計算に入れなかった。"
            },
            fact: "22歳の当事者が自作バンジーで橋の高さに近い長さのゴムを用意し、重力加速度で数メートル余計に伸びる点を見落とした。",
            science: "物理計算：伸びた後の全長が橋の高さを上回れば、下の地面や浅瀬への直接衝突と同義になる。"
          },
          "#55": {
            title: "合法の営業施設へ行く",
            outcome: "その場で60kgの石袋をロープに結んで試しに落として見せたところ、ゴムが伸びて石袋が乾いた川底に叩きつけられ粉砕した。4人の悪友は即座に口を閉じて撤収した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "保証のない自作バンジーを諦めた。"
            },
            fact: "専門施設には二重の保護装置と体重別ロープがあり、DIYの結び目とは比較にならない。",
            science: "工学安全：エクストリームスポーツには冗長設計と定期的な疲労検査が不可欠である。"
          }
        }
      }
    },

    "parachute_camera": {
      en: {
        location: "USA · Skies Over North Carolina",
        tarot: {
          prophecy: "\"When your gaze is fixed on others taking flight, your own wings are easiest to leave behind.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          pc_1: {
            title: "Commemorative Shoot for Paying Students",
            desc: "It's already your third jump of the day. This double-fee student and instructor are counting on a flawless exit shot, and plane fuel and airspace minutes are ticking away. You've just strapped on your heavy camera battery pack and are dialing in focus.",
            caption: "3,200 m cabin · Paying student and instructor rushing exit",
            choices: [
              "Tug your chest strap out of habit to adjust the camera angle—let the student jump first and take two seconds to check your gear",
              "The door is already open and airspace time is money—shoulder the camera and move to the exit"
            ]
          },
          pc_2: {
            title: "One Second Before Exit",
            desc: "Gale-force wind roars into the cabin as the student and instructor hang outside giving the launch sign over howling engines. The heavy battery pack on your back tricks your muscle memory into feeling geared up, though nobody has done a buddy check.",
            caption: "Outside cabin door · Instructor gesturing to jump",
            choices: [
              "Grab the instructor beside you: 'Hey buddy, tap my rig before we jump—make sure it looks sharp!'",
              "Skip the check to nail the framing, raise the camera, and leap out right behind the student"
            ]
          }
        },
        endings: {
          "#56": {
            title: "One Extra Glance Behind You at the Door",
            outcome: "You ask the instructor to pat your rig for luck before jumping. His palm slaps straight onto your thin shirt—silence swallows the cabin as they haul you back into your seat.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You completed a final buddy gear check before leaving the aircraft."
            },
            fact: "Standard skydiving protocol requires every jumper to undergo a mutual check of main rig, reserve, and chest strap before the door opens.",
            science: "Human Factors: Focusing intensely on a secondary task (like operating a camera) creates 'inattentional blindness' toward routine safety gear."
          },
          "#57": {
            title: "Camera in Focus, Parachute on the Plane",
            outcome: "Locked onto the viewfinder, you dive out right behind the student—until the wind screams past your ears and your hand grabs empty air where your ripcord should be.",
            sync: {
              label: "100% Historical Sync",
              note: "You repeated the exact fatal oversight of the veteran 1988 skydiving cameraman."
            },
            fact: "Experienced skydiving photographer Ivan McGuire jumped on his third load of the day so focused on his helmet camera and battery pack that he forgot to wear a parachute.",
            science: "Cognitive Psychology: The similar weight of a camera battery pack gave his body the tactile illusion of wearing a rig, triggering automated exit habits."
          },
          "#58": {
            title: "Checked Gear Before Jumping",
            outcome: "At the final second before launch, you realize you're wearing camera straps instead of a parachute harness. You wave goodbye from inside the cabin—losing the shoot fee, yet landing intact on the runway.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You refused to rush out the door just for the shot."
            },
            fact: "Not rushing those few seconds at the door gives you one more chance to catch a fatal mistake.",
            science: "Operational Safety: No high-risk activity should ever skip its checklist under time pressure."
          }
        }
      },
      ja: {
        location: "アメリカ・ノースカロライナ州上空",
        tarot: {
          prophecy: "「他者の飛翔を見つめるあまり、自らの翼を置き忘れることがある。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          pc_1: {
            title: "有料受講生の記念撮影",
            desc: "今日はすでに3本目のフライトだ。倍額を払った受講生とインストラクターが完璧な飛び出し映像を待っており、燃料と空域の時間も1秒たりとも無駄にできない。重い撮影用バッテリーバッグを背負い、ピント合わせに追われている。",
            caption: "高度3,200mの機内・受講生と教官が急かす",
            choices: [
              "跳ぶ前に癖でチェストストラップを引いてカメラ角度を整え、生徒を先に出して2秒だけ装備を確かめる",
              "ドアはもう開いているし空域の時間を無駄にできない。カメラを担いでドア際へ向かう"
            ]
          },
          pc_2: {
            title: "飛び出す1秒前",
            desc: "暴風が機内に吹き込み、受講生と教官はドアの外にぶら下がって出発の合図を送っている。バッテリーバッグの重さが「装備済み」だと体に錯覚させているが、飛び出し前の相互チェックはまだしていない。",
            caption: "機体ドアの外・教官が合図して飛び出しを促す",
            choices: [
              "隣の教官を呼び止める。「相棒、跳ぶ前に俺のパラシュートバッグがカッコよく背負えてるか叩いて確認してくれ！」",
              "チェックを省いてアングルを合わせ、カメラを構えて受講生の後を追いそのまま飛び出す"
            ]
          }
        },
        endings: {
          "#56": {
            title: "機体ドアで後ろを一度確認",
            outcome: "跳ぶ前に背中のパラシュートが格好いいか叩いてくれと教官に頼むと、教官の手は薄いシャツを直に叩いた——機内は一瞬で静まり返り、あなたは座席へ引き戻された。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "機外へ飛び出す前に最後の装備相互確認を済ませた。"
            },
            fact: "正規のタンデムや編隊スカイダイビングでは、ドアが開く前に全員でメイン傘・予備傘・チェストストラップを相互確認する規定がある。",
            science: "人間工学：別の作業（カメラ操作など）に集中していると、日常的なルーチン装備に対する「不注意による見落とし」が起きやすい。"
          },
          "#57": {
            title: "ピントは合ったが傘は機内",
            outcome: "ファインダーに全神経を集中させ、受講生を追って機外へ飛び出した——風切り音が轟く中、胸元の開傘リングを掴もうとして空を掴むまでは。",
            sync: {
              label: "歴史同期率 100%",
              note: "1988年のベテランカメラマンと全く同じ致命的ミスを犯してしまった。"
            },
            fact: "熟練のスカイダイビング・カメラマンだったアイヴァン・マグワイアは、その日3本目の跳躍でカメラとバッテリーの点検に気を取られ、パラシュートを背負い忘れたまま飛び出した。",
            science: "認知心理学：パラシュートに近い重さのバッテリーバッグが「背負っている」という身体錯覚を与え、自動化された降下手順を作動させてしまった。"
          },
          "#58": {
            title: "機内で機材を整えてから跳ぶ",
            outcome: "飛び出す最後の瞬間にカメラの肩紐しか背負っていないと気づき、機内から受講生へ手を振って見送った。撮影料は失ったが、少なくとも無傷で滑走路へ生還した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "撮影を追って慌てて飛び出すことをしなかった。"
            },
            fact: "飛び出しの数秒を急がないだけで、異常に気づくチャンスが一度増える。",
            science: "作業安全：いかなる高リスク競技でも時間的プレッシャーの中でチェックリストを省略してはならない。"
          }
        }
      }
    },

    "vending_shake": {
      en: {
        location: "USA · Dormitory Hallway",
        tarot: {
          prophecy: "\"A tiny pinch of spite is enough to wake a shadow far heavier than you think.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          vs_1: {
            title: "Your Last Dollar Got Jammed",
            desc: "At 1 a.m. cramming a paper and parched, you feed your last dollar coin into the dorm hallway vending machine—and the soda can wedges two centimeters above the chute. It's pouring outside and every store is closed.",
            caption: "1 a.m. empty hallway · 400 kg vending machine",
            choices: [
              "Bow politely to the vending machine: '400-kilo iron brother, consider that dollar my treat'",
              "It's right at the chute—one good shake should drop it. Grab both sides and rock the cabinet"
            ]
          },
          vs_2: {
            title: "Center of Gravity Past the Tipping Point",
            desc: "You grip the top front lip and haul forward. The cans inside rattle loose—one last yank should drop your soda—while 400 kg of steel simultaneously leans straight toward your chest.",
            caption: "Cans rattling loose · 400 kg cabinet pitching forward",
            choices: [
              "Feel it tilt past ten degrees, let go instantly, and leap backward: 'This soda is way too heavy for my budget!'",
              "Hear the can about to drop—plant your feet and give one final hard yank"
            ]
          }
        },
        endings: {
          "#59": {
            title: "Not Worth Betting Your Life on a Buck",
            outcome: "You give up wrestling the 400 kg steel beast, deciding tap water in your dorm beats gambling with a vending machine's center of gravity over one dollar.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You didn't wrestle a 400 kg iron cabinet for loose change."
            },
            fact: "U.S. Consumer Product Safety Commission data showed far more deaths and injuries from rocking vending machines than most people realize.",
            science: "Center of Gravity & Torque: A fully stocked soda machine has a very high center of mass; once rocked past its critical angle, it topples instantaneously."
          },
          "#60": {
            title: "Free Soda From Above",
            outcome: "Gripping the top edge with both hands, you yank forward to shake loose the jammed can—and all 400 kg of vending machine slam straight down on top of you.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as real-world victims—rocking a heavy vending machine forward."
            },
            fact: "Multiple documented incidents in the 1980s–90s involved people violently rocking large soda machines until the cabinets tipped forward and crushed them.",
            science: "Torque Physics: Upper racks of full cans and internal compressors put the center of mass high and forward; once past the fulcrum, no human can push it back."
          },
          "#61": {
            title: "Gave Up After a Gentle Shove",
            outcome: "The instant the machine lurches toward you, you let go and dive clear. Four hundred kilograms of steel smash the hallway tiles to rubble—you owe repairs, but you aren't sleeping underneath it.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You refused to keep pulling a top-heavy steel cabinet."
            },
            fact: "Knowing when to quit is the simplest survival rule.",
            science: "Risk Control: Never apply heavy horizontal pulling force to unanchored tall furniture or machinery."
          }
        }
      },
      ja: {
        location: "アメリカ・学生寮の廊下",
        tarot: {
          prophecy: "「わずかな未練が、想像よりもはるかに重い影を呼び覚ます。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          vs_1: {
            title: "最後の1ドル硬貨が詰まった",
            desc: "深夜1時、レポートに追われて喉がカラカラになり、ポケット最後の1ドル硬貨を寮の廊下の自販機に入れたところ、炭酸缶が取り出し口の2cm上で斜めに引っかかった。外は大雨でコンビニも全部閉まっている。",
            caption: "深夜1時の無人の廊下・400kgの自販機",
            choices: [
              "自販機に深々とお辞儀して別れを告げる。「400kgの鉄の兄貴、この1ドルはおごりってことで」",
              "すぐそこに見えているんだ、揺らせば落ちるはず。両手で本体を掴んで揺さぶる"
            ]
          },
          vs_2: {
            title: "重心が臨界点を超える",
            desc: "自販機の上端前縁を掴んで手前へ強く引くと、中の缶がガタッと動いた。あと一引きで落ちてきそうだが、同時に400kgの鉄の塊もあなたの胸元へ向かって前傾し始めている。",
            caption: "缶が動く音・400kgの筐体が手前に傾く",
            choices: [
              "10度以上傾いた瞬間に手を離して後ろへ飛び退く。「この炭酸、俺には重すぎて飲めないや！」",
              "もうすぐ落ちる音が聞こえた！両足で踏ん張って最後の一引きを食らわせる"
            ]
          }
        },
        endings: {
          "#59": {
            title: "1ドルのために命を賭ける価値はない",
            outcome: "400kgの鋼鉄の巨獣との綱引きを諦め、1ドルのために機体の重心と賭けをするくらいなら部屋に戻って水道水を飲むほうがマシだと引き下がった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "数十円の小銭のために400kgの鉄箱と格闘しなかった。"
            },
            fact: "米国消費者製品安全委員会の統計では、自販機を揺さぶったことによる死傷者は多くの人の想像を上回っている。",
            science: "重心とモーメント：飲料缶がぎっしり詰まった自販機は重心が極めて高く、臨界傾斜角を超えて前後に揺らすと一瞬で転倒する。"
          },
          "#60": {
            title: "空から降ってきた無料コーラ",
            outcome: "両手で機体上部を掴んで手前へ力任せに引き寄せ、詰まった缶を落とそうとした瞬間、400kgの自販機が丸ごと正面から覆いかぶさってきた。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の事例の当事者と全く同じ決断——自販機を手前へ強く揺さぶってしまった。"
            },
            fact: "1980〜90年代の複数の記録では、大型飲料自販機を前後に激しく揺らした当事者が、前傾した機体の下敷きになっている。",
            science: "物理モーメント：内部のコンプレッサーと満杯の缶により重心は上方かつ前方に偏っており、支点を超えれば素手で押し戻すことは不可能である。"
          },
          "#61": {
            title: "軽く押して落ちなければ諦める",
            outcome: "機械がこちらへ傾きかけた瞬間にパッと手を離して飛び退いた。400kgの鉄箱が轟音とともに廊下のタイルを砕いたが、修理代を払うだけで済み、その下で眠ることにはならなかった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "重心の高い鉄箱を無理に引っ張り続けなかった。"
            },
            fact: "引き際を見極めることが最も簡単な保身術である。",
            science: "リスク管理：床に固定されていない重量家具や大型機器に大きな水平引張力を加えてはならない。"
          }
        }
      }
    },

    "cliff_selfie": {
      en: {
        location: "Coastal Scenic Cliff",
        tarot: {
          prophecy: "\"Chasing distant embers and twilight, every backward step draws nearer to the void.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          cs_1: {
            title: "Two Minutes of Sunset Left",
            desc: "You flew six hours to reach this coastal cliff, and the sun drops below the horizon in two minutes. The trail's wooden guardrail slices right across the best bay angle, while two other tourists inside the rail watch what you'll do.",
            caption: "45 m coastal cliff · Inside the wooden safety rail",
            choices: [
              "Stay inside the rail and hoist your selfie stick high: 'Editing apps erase photobombers—they can erase a wooden rail in one tap!'",
              "Didn't fly this far for regrets—step two paces past the guardrail onto the bare rock"
            ]
          },
          cs_2: {
            title: "Just Half a Step Back",
            desc: "On the front camera, your shoulder blocks half the bay behind you—just two tiny steps back will fit the whole coastline in frame. Tourists inside the rail are watching.",
            caption: "Past the wooden rail on bare rock · Back to a 45 m drop",
            choices: [
              "Sit back down on a solid boulder and ask a tourist inside the rail to shoot: 'Help me get a forced-perspective cliff shot!'",
              "Keep your eyes glued to the screen and shuffle back two tiny steps to nail the full panorama"
            ]
          }
        },
        endings: {
          "#62": {
            title: "Timer Burst From Inside the Rail",
            outcome: "Staying safely behind the guardrail, you extend your selfie stick high and use AI object-removal to wipe out the wood rail—posting a flawless sunset panorama and making your dinner reservation on time.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You stayed inside the safety barrier to take your photo."
            },
            fact: "Hundreds of 'cliff selfie' fatalities worldwide over the past decade occurred while people stepped backward along unguarded ledges.",
            science: "Spatial Perception: Staring at a phone screen hijacks visual and vestibular attention, wiping out awareness of the drop behind your heels."
          },
          "#63": {
            title: "One Final Perfect Frame",
            outcome: "Eyes locked on the screen to fit the entire bay in frame, you shuffle backward step by tiny step—until your left heel finds nothing but empty air.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same move as real-world victims—walking backward toward a cliff edge while watching your phone."
            },
            fact: "Studies show tourists die every year after crossing warning barriers and stepping off cliffs while framing selfies on their screens.",
            science: "Perceptual Blind Spot: A phone lens's field of view differs completely from peripheral vision, making backward steps without tactile landmarks extremely lethal."
          },
          "#64": {
            title: "Asked a Fellow Traveler to Shoot",
            outcome: "You wisely ditch the backward cliff selfie, step back onto solid rock, and ask a nearby tourist to frame a clever forced-perspective shot—safer and a far better photo.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You stopped moving and asked someone else to press the shutter."
            },
            fact: "Asking someone to take your picture gives better framing without blind backward steps.",
            science: "Safety Awareness: Always keep your eyes on your footing when moving near heights."
          }
        }
      },
      ja: {
        location: "海岸の観光断崖",
        tarot: {
          prophecy: "「遠くの星火と残照を追うとき、一歩後ろへ退くごとに虚空へと近づく。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          cs_1: {
            title: "残り2分の夕陽",
            desc: "6時間も飛行機に乗ってこの海岸の断崖まで来たのに、太陽はあと2分で水平線に沈む。遊歩道の木製柵が絶好の湾のアングルを半分遮っており、柵の中にいる2人の観光客があなたの行動を見ている。",
            caption: "高さ45mの海岸断崖・木製の安全柵の内側",
            choices: [
              "木柵の内側から自撮り棒を柵の上へ高く伸ばす。「画像編集アプリの消しゴム機能なら木柵だって一瞬で消せる！」",
              "せっかく遠くまで来たのに後悔はしたくない。柵を越えて2歩だけ裸岩の上へ出る"
            ]
          },
          cs_2: {
            title: "あと半歩下がれば",
            desc: "インカメラに切り替えてスマホを高く構えると、自分の肩が背後の湾を半分隠している。あと2小股だけ後ろへ下がれば海全体がフレームに収まる。柵内の観光客もちょうどこちらを見ている。",
            caption: "木柵の外の裸岩の上・背後は45mの絶壁",
            choices: [
              "頑丈な大岩に座り直し、柵内の観光客にカメラを頼む。「崖っぷちにいる風のトリック写真を撮ってもらえませんか！」",
              "画面の構図だけを見つめ、全体が入るよう後ろへ2歩小刻みに下がる"
            ]
          }
        },
        endings: {
          "#62": {
            title: "柵の内側でタイマー連写",
            outcome: "柵の内側に留まったまま自撮り棒を高く掲げ、AI消しゴムで木柵を一瞬で消去した。完璧な夕焼けの絶景写真を投稿し、レストランの夕食にも定刻通り間に合った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "安全柵の内側に留まって撮影を終えた。"
            },
            fact: "ここ10年で世界中で数百件もの「自撮り転落事故」が起きており、多くは柵のない岩場で後ろ向きに下がりながら構図を合わせた際に発生している。",
            science: "空間認識：スマホ画面を凝視すると視覚と前庭覚の注意が奪われ、背後の崖縁までの距離感が完全に失われる。"
          },
          "#63": {
            title: "最後の完璧な構図",
            outcome: "湾全体を入れようと画面を睨みつけながら小刻みに後ろへ下がっていった——左足が突然、何もない宙を踏み抜くまでは。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の事故当事者と全く同じ行動——スマホを見つめながら崖を背にして後退してしまった。"
            },
            fact: "研究によると、独特の角度で撮ろうとして立入禁止線を越え、スマホ画面を見ながら崖から踏み外す観光客が毎年後を絶たない。",
            science: "知覚の盲点：スマホカメラの画角は人間の周辺視野と異なるため、触覚的な目印がない場所での後退歩行は極めて危険である。"
          },
          "#64": {
            title: "隣の旅人にシャッターを頼む",
            outcome: "45mの断崖を背にした自撮りをきっぱり諦め、岩の上へ戻って隣の観光客に遠近法で撮ってもらった。安全かつ自然なベストショットが手に入った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "その場に留まり、他人に撮影を頼んだ。"
            },
            fact: "他人に撮ってもらえば構図も良くなり、危険な後退歩行をせずに済む。",
            science: "安全意識：高所で移動する際は常に足元を目視すべきである。"
          }
        }
      }
    },

    "last_pillar": {
      en: {
        location: "Eastern Europe · Abandoned Factory",
        tarot: {
          prophecy: "\"Before you claim the very last scrap of gain, the judgment overhead has already set.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          lp_1: {
            title: "Scrap Iron Before Rent Day",
            desc: "Rent is due tomorrow and you're still short 600 bucks. Every loose piece of thick rebar in this abandoned factory has already been picked clean—except for the massive steel bars encased inside the sole central pillar holding up the concrete roof.",
            caption: "Abandoned factory · Tons of concrete roof on one pillar",
            choices: [
              "Stick to loose scrap lying on the floor: 'That pillar looks like this building's last shred of dignity—leave it alone'",
              "The rebar inside could fetch a grand—walk over and chip away the outer concrete first"
            ]
          },
          lp_2: {
            title: "A Sharp Crack and Falling Dust",
            desc: "Your sledgehammer strips away the outer concrete, exposing 8 thick steel bars—just cut these last few and you can cash out and head home. Then a puff of dust drifts down from overhead, followed by a faint 'snap' deep inside the ceiling.",
            caption: "Outer concrete stripped · Faint crack echoing overhead",
            choices: [
              "Hear concrete cracking overhead, donate your tools to the ruins on the spot, and sprint a 100-meter dash out the door",
              "Just old dust settling—power through the last 10 seconds to saw the rebar before dark"
            ]
          }
        },
        endings: {
          "#65": {
            title: "Left the Main Pillar, Scraped the Walls",
            outcome: "Staring at that lone pillar holding up dozens of tons of concrete slab gives you the chills. You stick to loose scrap on the floor; rent is still a bit tight, yet the roof stays firmly above your head.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You didn't saw through the last column holding up the ceiling."
            },
            fact: "Professional demolition removes structures top-down or installs temporary steel shoring before touching primary load-bearing columns.",
            science: "Structural Mechanics: Losing the final vertical support concentrates the entire slab's dead load, triggering instantaneous brittle collapse."
          },
          "#66": {
            title: "Sure Is Thick Rebar",
            outcome: "Figuring the low side walls can hold a bit longer, you smash away the concrete around the final load-bearing pillar. Half a second after sawing through the rebar, the entire roof slab slams down.",
            sync: {
              label: "100% Historical Sync",
              note: "You made the exact same choice as the real-world subject—removing the final pillar without shoring."
            },
            fact: "In real documented cases, scavengers stripping abandoned buildings for rebar or timber stood directly under the roof and hacked through the last supporting column.",
            science: "Mechanics: Destroying the sole vertical compression path brings dozens of tons of roof down in fractions of a second, leaving zero time to escape."
          },
          "#67": {
            title: "Sprinted Out at the First Crack",
            outcome: "Tools abandoned in mid-air, you bolt out the factory gates at Olympic speed. Three seconds later, dozens of tons of concrete roof thunder down, swallowing your former spot in a cloud of dust.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You ran clear of the building before the ceiling gave way."
            },
            fact: "Staying alert to structural groans and cracking sounds saved your life.",
            science: "Material Warning: Concrete emits audible micro-fracture cracks just prior to catastrophic compressive failure."
          }
        }
      },
      ja: {
        location: "東欧・廃工場",
        tarot: {
          prophecy: "「最後のひと欠片の望みを奪い取る前に、頭上の裁きはすでに形を成している。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          lp_1: {
            title: "家賃期限前の鉄屑拾い",
            desc: "明日は家賃の支払日なのにまだ600元足りない。この廃工場の太い鉄筋は同業者にほぼ拾い尽くされ、残っているのはホールのど真ん中でコンクリートの屋根を支えている大柱の中に埋まった極太の鉄筋だけだ。",
            caption: "廃工場・頭上の数十トンの屋根を1本の柱が支える",
            choices: [
              "床に散らばっている端材だけを拾う。「あの柱はこのビル最後の尊厳に見える、触らないでおこう」",
              "この柱の鉄筋なら1000元になる。近づいて外側のコンクリートを叩き割ってみる"
            ]
          },
          lp_2: {
            title: "乾いた亀裂音と粉塵",
            desc: "大ハンマーで外側のコンクリートを砕き、8本の太い鉄筋を露出させた。あとこれを切り落とせば換金して帰れる。その時、頭上からひと掴みの埃が落ち、コンクリート内部から微かな「パキッ」という音が響いた。",
            caption: "外側のコンクリート剥落・頭上から微かな亀裂音",
            choices: [
              "頭上のコンクリートが鳴ったのを聞き、工具をその場に残して100m走の勢いで大門へ逃げ出す",
              "古い埃が落ちただけだろう。暗くなる前に最後の10秒で鉄筋を焼き切る"
            ]
          }
        },
        endings: {
          "#65": {
            title: "主柱を残し側壁の端材を取る",
            outcome: "数十トンのコンクリート天井をたった1本で支える孤高の柱を見上げて背筋が寒くなり、大人しく床に落ちている鉄屑だけを運んだ。家賃はまだ少し足りないが、屋根は落ちてこなかった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "天井を支える最後の柱を切断しなかった。"
            },
            fact: "専門の解体工事では上から順に解体するか、仮設の鋼製支柱を設置してから主要耐力部材を撤去する。",
            science: "構造力学：最後の垂直支持を失うと、天井スラブ全体の重力が一点に集中し、脆性破壊による瞬時の崩壊が起きる。"
          },
          "#66": {
            title: "この鉄筋、実に太いな",
            outcome: "周囲の低い壁がまだ少し支えてくれるだろうと思い込み、最後の耐力柱のコンクリートをハンマーで砕いた。鉄筋を切断して0.5秒後、天井スラブ全体が轟音とともに覆いかぶさった。",
            sync: {
              label: "歴史同期率 100%",
              note: "実在の当事者と全く同じ決断——支えのないまま最後の柱を撤去してしまった。"
            },
            fact: "廃屋から鉄筋や木材を盗み出して売ろうとした当事者が、天井の真下に立ったまま最後の耐力柱を叩き割り切断した実例がある。",
            science: "力学原理：唯一の垂直圧縮経路を破壊すれば、数十トンの屋根は1秒未満で垂直落下し、逃げる時間は一切ない。"
          },
          "#67": {
            title: "亀裂音を聞いて即座に脱出",
            outcome: "工具をその場に放り捨て、100m走のダッシュで廃工場の大門を飛び出した。3秒後、数十トンのコンクリート屋根が轟音とともに崩落し、さっきまで立っていた場所を埃が飲み込んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "天井が崩れ落ちる前に建物の外へ走り出た。"
            },
            fact: "構造の異音に警戒心を持っていたことで九死に一生を得た。",
            science: "材料の警告：コンクリートは圧縮破壊を起こす直前に微細亀裂が生じる音を立てる。"
          }
        }
      }
    },

    "jato_rocket_car": {
      en: {
        location: "USA · Arizona Desert Highway",
        tarot: {
          prophecy: "\"An endless horizon opens ahead, yet no one left a brake for this sprint.\"",
          upright: "Prudent Restraint",
          reversed: "Reversed · Infamy"
        },
        nodes: {
          jr_1: {
            title: "Roadside Bet on a Desert Highway",
            desc: "You spent a month welding a military JATO booster rocket onto the roof of a 1967 Chevy. Two friends with stopwatches drove two hours out to this empty 8 km desert straightaway; the bet says if you dare ignite it, you win the whole crew's respect and the pot.",
            caption: "Empty desert highway · Two friends ready with stopwatches",
            choices: [
              "Pocket the ignition wire and grin: 'Snap all the IG stories you want with the JATO Chevy—my grand buys the cleanup fee!'",
              "Buckle your seatbelt tight and run the ignition leads straight into the driver's seat"
            ]
          },
          jr_2: {
            title: "One Last Glance at 100 km/h",
            desc: "You're already cruising at 100 km/h as your friends flash their headlights from behind to start the clock. Your eyes catch the rocket stencil: '25-second continuous burn—cannot be shut down mid-flight,' while your street tires top out at 190 km/h.",
            caption: "100 km/h · Friends flashing headlights to start timing",
            choices: [
              "Touch the switch and suddenly think 'Wait, I never upgraded the brakes...' Yank the wire and pull over!",
              "4.5 km of straightaway is plenty—stand on the brakes if needed and hit ignition!"
            ]
          }
        },
        endings: {
          "#68": {
            title: "Kept It as Garage Decor",
            outcome: "You coolly write off the thousand-dollar bet as 'studio rental fees,' let the crew snap cinematic stills beside the rocket Chevy, then unbolt the thruster and drive home in one piece.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You refused to ignite a military rocket on a passenger sedan."
            },
            fact: "The JATO Rocket Car is the most famous urban legend in Darwin Award history, tested multiple times by MythBusters.",
            science: "Aerodynamics: Without wings or vertical stabilizers, airflow under a sedan above 300 km/h generates lift and sends the car tumbling."
          },
          "#69": {
            title: "Desert Legend at 480 km/h",
            outcome: "With an empty ribbon of desert asphalt ahead, you flip the switch. A blinding blue-white plume blasts your '67 Chevy toward the sound barrier, lifting the tires off the road straight into the canyon wall.",
            sync: {
              label: "Classic Urban Legend Ending",
              note: "You personally reenacted the internet's most famous 'Rocket Chevy' folklore!"
            },
            fact: "Circulated in the early internet era, the tale claimed a man bolted an Air Force JATO unit to his Chevy and launched into a cliffside. Police and MythBusters later confirmed it was fiction.",
            science: "Physical Reality: Solid-fuel rockets cannot be throttled or shut off once ignited, and ordinary street tires disintegrate from centrifugal force above 250 km/h."
          },
          "#70": {
            title: "Aborted Upon Realizing There's No Off Switch",
            outcome: "At the final second, it sinks in that drum brakes on a '67 sedan cannot stop a military thruster. You yank the ignition wire and coast to the shoulder—losing the bet, keeping the car and your pulse.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "You cut the ignition wire the moment you realized you couldn't brake."
            },
            fact: "Realizing a booster has no throttle switch let reason defeat the need for speed.",
            science: "Propulsion Systems: Solid-propellant rockets have no shutoff valve—ignition means full thrust until burnout."
          }
        }
      },
      ja: {
        location: "アメリカ・アリゾナ州の砂漠道路",
        tarot: {
          prophecy: "「目の前に果てしない彼方が開けていても、この疾走にブレーキを残した者はいない。」",
          upright: "慎重回避",
          reversed: "逆位置・名を残す"
        },
        nodes: {
          jr_1: {
            title: "砂漠道路脇の仲間内の賭け",
            desc: "1ヶ月かけて軍用JATO補助ロケットを1967年式シボレーの屋根に溶接した。ストップウォッチを持った友人2人が2時間かけてこの全長8kmの無人砂漠道路まで同行してくれた。点火して疾走すれば、チーム全員の敬意と賭け金が手に入る。",
            caption: "無人の砂漠道路・友人2人がストップウォッチを構えて待機",
            choices: [
              "点火ケーブルをポケットにしまい「JATOロケットはインスタ撮影用に使ってくれ、1000ドルは清掃費ってことで！」と笑う",
              "シートベルトをきつく締め、点火用の電線を運転席の中まで引き込んで握りしめる"
            ]
          },
          jr_2: {
            title: "時速100kmでの最後の一瞥",
            desc: "すでに時速100kmまで加速し、後方の友人がパッシングで計測開始を合図してくる。ふとロケットの銘板が目に入った。「点火後25秒間連続燃焼・途中停止不可」——一方、この車の普通タイヤの限界速度は190km/hだ。",
            caption: "時速100km・後方で友人がパッシング計測合図",
            choices: [
              "点火線に触れた瞬間「そういえばブレーキを改造してなかったな…」と気づき、線を抜いて路肩に停める！",
              "直線の4.5kmもあれば十分だ。ブレーキを踏み込めば止まれるはず——スイッチを押す！"
            ]
          }
        },
        endings: {
          "#68": {
            title: "ガレージのコレクションに留める",
            outcome: "1000ドルを「静的スタジオ撮影の場代」として潔く諦め、仲間に映画さながらのスチール写真を数枚撮らせたあと、ロケットを外して普通に運転して帰った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "一般乗用車に軍用ロケットを点火することはしなかった。"
            },
            fact: "JATOロケットカーはダーウィン賞史上最も有名な都市伝説であり、『怪しい伝説』でも物理的限界が何度も検証された。",
            science: "空気力学：航空機の翼や尾翼を持たない一般乗用車は、時速300kmを超えると車体下の気流で揚力が発生し制御不能や横転に至る。"
          },
          "#69": {
            title: "時速480kmの砂漠伝説",
            outcome: "まっすぐ伸びる無人の砂漠道路を前に点火スイッチを押した。巨大な青白い噴煙が一瞬で1967年式シボレーを音速の縁まで押し上げ、タイヤが地面を離れて前方の岩壁へ突っ込んだ。",
            sync: {
              label: "都市伝説の古典的結末",
              note: "ネット史上最も有名な「ロケット・シボレー」伝説の現場を自ら再現した！"
            },
            fact: "インターネット初期に広まった物語で、軍用離陸補助ロケットをシボレーに括りつけた男が砂漠道路で離陸し岩壁に激突したとされる。後に警察と『怪しい伝説』により架空の都市伝説と確認された。",
            science: "物理的現実：固体燃料ロケットは一度点火すると途中で消せず、通常のタイヤは時速250kmを超えると遠心力でバーストし崩壊する。"
          },
          "#70": {
            title: "途中消火不可と気づき断念",
            outcome: "最後の瞬間にこの普通車のブレーキではロケット推進器を止められないと正気に戻り、即座に点火線を抜いて惰性で路肩へ停車した。賭けには負けたが、愛車と命は無事だった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "ブレーキが効かないと悟り、即座に点火線を切断した。"
            },
            fact: "推進器にスロットルオフ機能がないと理解したことで、理性がスピード感に勝利した。",
            science: "推進システム：固体ロケットには調整バルブがなく、点火すれば燃料が尽きるまで全力で燃焼し続ける。"
          }
        }
      }
    }
  };
  if (global.I18N && typeof global.I18N.registerCases === "function") {
    global.I18N.registerCases(DATA);
  }
})(window);
