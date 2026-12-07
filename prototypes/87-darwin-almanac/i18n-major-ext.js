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
            desc: "Three paying clients watch from below under umbrellas. Lightning flashes every 4 seconds as you grip a 1.8 kg copper ring.",
            caption: "Stormy summit · Three paying clients watching from the slope",
            choices: [
              "Even if it dents your reputation, move the session indoors at the inn",
              "Raise the copper ring and open the altar"
            ]
          },
          sr_2: {
            title: "The Last Fifteen Seconds",
            desc: "The rain thickens while your three clients wait under umbrellas downslope. One verse left—hold on 15 more seconds and the final payment is yours.",
            caption: "Stormy summit · Clients waiting for the finale",
            choices: [
              "It hurts to lose the balance, but call it done, drop the ring and head down",
              "Only 15 seconds left; hold it high and finish"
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
            desc: "3人の依頼人が傘を差し斜面下から見つめる。頭上では4秒おきに稲光、手には1.8kgの銅輪。",
            caption: "雷雨の山頂・斜面下で3人の依頼人が注視",
            choices: [
              "看板に傷がついても仕方ない、宿の室内で瞑想会に切り替える",
              "銅輪を雷雲へ掲げて儀式を始める"
            ]
          },
          sr_2: {
            title: "最後の十五秒",
            desc: "雨脚が強まり、三人の客は坂の下で傘を差して待っている。呪文は最後の一節だけ。あと15秒唱え切れば残金が手に入る。",
            caption: "雷雨の山頂・客が坂の下で締めを待つ",
            choices: [
              "残金は惜しいが終了を告げ、銅の輪を捨てて下山する",
              "あと15秒、両手で掲げて唱えきる"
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
            desc: "You hooked a 100 kg monster catfish! Your borrowed reel is nearly spooled, your palms bleed, and nobody is around.",
            caption: "Slick mudbank · Spool nearly empty on borrowed gear",
            choices: [
              "It breaks your heart, but cut the line and let it go",
              "Grip the line and brace hard"
            ]
          },
          gc_2: {
            title: "Coils Cutting Into Your Hands",
            desc: "The line bites your palms white and the catfish keeps running. A tree stands 2 meters away; your belt buckle is right there—two wraps would free both hands to reel.",
            caption: "Muddy bank · Only a few turns left on the reel",
            choices: [
              "Afraid it'll shake the hook, but whip the line around the tree anyway",
              "Wrap it twice round your belt to free your hands"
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
            desc: "100kg超の巨大ナマズが掛かった！借り物のリールは底を突き、掌は出血し周囲に誰もいない。",
            caption: "滑りやすい泥岸・借り物のリールが底を突く",
            choices: [
              "胸が痛むが諦め、糸を切って逃がす",
              "糸を掴み全体重を預けて耐える"
            ]
          },
          gc_2: {
            title: "掌に食い込むライン",
            desc: "糸が食い込んで手のひらが白くなる。大ナマズはまだ沖へ走っている。2メートル先に木が一本。目の前にはベルトのバックル、二巻きすれば両手で巻ける。",
            caption: "泥の岸辺・リールの糸は残りわずか",
            choices: [
              "外れるのが怖いが、糸を木の幹に巻きつける",
              "ベルトに2回巻き、両手を空けて巻き取る"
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
            desc: "Four drunk buddies jeer in the yard: 'Scared to wear your own bulletproof vest?' You just bragged it stops anything.",
            caption: "Backyard party · Four drunk friends egging you on",
            choices: [
              "Set pride aside and strap the vest on a watermelon to test",
              "Put on the vest and step up"
            ]
          },
          bp_2: {
            title: "Chambered and Aimed",
            desc: "Your friend brings out his big-bore hunting revolver and stands 1.5 m away while someone films. You bought the vest online; the tag lists a protection rating.",
            caption: "Friend aiming at your chest · Crowd filming",
            choices: [
              "Better called chicken: push the barrel aside to check the serial",
              "Puff out your chest: \"It's genuine! Shoot!\""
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
            desc: "酔った悪友4人が裏庭で煽る。「防弾ベストを自分で着ないとは偽物か？」大口を叩いた手前引けない。",
            caption: "裏庭パーティー・酔った友人4人の挑発",
            choices: [
              "面子は脇に置き、ベストをスイカに着せて試す",
              "自分で着込んで庭の中央に立つ"
            ]
          },
          bp_2: {
            title: "引き金を引く瞬間",
            desc: "友人が狩猟用の大口径リボルバーを持ち出し、1.5m先に立つ。誰かが録画中。ベストはネット通販品で、タグには防護等級が印字されている。",
            caption: "友人が胸に銃口を向ける・周囲が録画中",
            choices: [
              "腰抜けと笑われてもいい、銃口をどけて型番を確認すると言う",
              "胸を張って「本物だ！撃て！」"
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
            desc: "Thirty villagers pack the square after you collected fees promising invulnerability. Someone hands up a loaded shotgun demanding live proof.",
            caption: "Village square · Crowd demanding live-fire proof",
            choices: [
              "Brazen it out: say it only wards off colds and refund them",
              "Gulp the potion and step forward"
            ]
          },
          ip_2: {
            title: "Down the Barrel in Public",
            desc: "Thirty pairs of eyes are on you; your assistant holds the shotgun three meters away. The potion has left your chest pleasantly warm, and a spare wooden club lies on the table.",
            caption: "Thirty pairs of eyes · Assistant aiming shotgun",
            choices: [
              "Swallow your pride and say today is a stick-only test",
              "Spread your arms and shout: \"Fire!\""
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
            desc: "30人の村人が広場を埋め尽くす。金を集めて不死身を公言した手前、実弾入りの猟銃を突き出された。",
            caption: "村の広場・観衆が実弾での検証を要求",
            choices: [
              "開き直って「風邪にしか効かない」と言い直し、先に返金する",
              "秘薬を飲み干し広場の中央へ出る"
            ]
          },
          ip_2: {
            title: "衆人環視の銃口",
            desc: "30人の視線が集まる。助手が猟銃を構えて3m先に立つ。飲んだ薬で胸が温かい。横の机には予備の木の棒。",
            caption: "60の視線が集中・助手が猟銃を構えて照準",
            choices: [
              "腹をくくって言い直す、今日は棒だけだと",
              "両手を広げて「撃て！」と叫ぶ"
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
            desc: "Two bottles of wine down, your crush whispers to escape noisy roommates: 'Let's climb out the third-floor skylight onto the roof!'",
            caption: "Outside 3rd-floor roof · Date urging from the skylight",
            choices: [
              "Risk spoiling the mood and suggest the backyard lawn instead",
              "Push open the skylight onto the roof"
            ]
          },
          sf_2: {
            title: "Two Steps from the Ridge",
            desc: "Your date waits on the ridge with a raised glass, two steps away. The sky is perfectly clear, the roommates are still loud downstairs—going back now feels like a waste.",
            caption: "Third-floor roof · Your date raises a glass on the ridge",
            choices: [
              "Admit your legs are shaky and kill the mood by heading in",
              "Move slowly, stay low, and scoot over to clink glasses"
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
            desc: "ワインを2本空け、騒がしい同居人を避けて相手が囁く。「3階の天窓から屋根に出て飲もうよ！」",
            caption: "3階傾斜屋根の外・パートナーが天窓から手招き",
            choices: [
              "興ざめを恐れつつ切り出し、裏庭の芝生で飲むことにする",
              "ムードのまま天窓から屋根へ出る"
            ]
          },
          sf_2: {
            title: "棟まであと二歩",
            desc: "相手は棟の上でグラスを掲げて待っている。あと二歩。夜空は澄み、下ではルームメイトがまだ騒いでいる。今戻るのは少し惜しい。",
            caption: "三階の屋根・相手が棟でグラスを掲げて待つ",
            choices: [
              "足がすくむと認め、興ざめ覚悟で部屋に誘う",
              "ゆっくり腰を落として近づき乾杯する"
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
            desc: "Five minutes from home in a storm, a black power line blocks the flooded road. Cars behind you blare their horns impatiently.",
            caption: "Storm-flooded road · Cars honking behind you",
            choices: [
              "Anxious as you are, hit the hazards, reverse and take the long way",
              "Step out with boots and a stick"
            ]
          },
          dp_2: {
            title: "A Wet Stick in the Rain",
            desc: "The wire lies silent in the water: no sparks, no hum, and the streetlights are all dark, as if the whole area lost power long ago. You have a wet wooden stick and cotton gloves.",
            caption: "Driver behind watching · Holding a wet wooden stick",
            choices: [
              "Turn around anyway and take a 20-minute detour",
              "Gloves on, nudge the wire to the shoulder with the stick"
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
            desc: "嵐の夜、家まであと5分の冠水路面に黒い電線が横たわる。後続車がクラクションを鳴らし続ける。",
            caption: "嵐で冠水した路面・後続車がクラクションで催促",
            choices: [
              "焦る気持ちを抑え、ハザードをつけてバックし遠回りする",
              "長靴と木の棒でどかしに行く"
            ]
          },
          dp_2: {
            title: "雨の中の木の棒",
            desc: "電線は水たまりの中で静かに横たわり、火花も音もない。街灯も消えていて、一帯はとっくに停電しているようだ。手には濡れた木の棒と綿の軍手。",
            caption: "後続車の運転手が注視・濡れた木の棒を手に取る",
            choices: [
              "それでもUターンして20分遠回り",
              "軍手をはめ、棒で電線を路肩へ寄せる"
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
            desc: "Two drunk friends slap a .45 semi-auto pistol and 1 bullet on the table: 'One round, test your nerve—don't chicken out!'",
            caption: "Living room table · Two friends jeering around the pistol",
            choices: [
              "Better called gutless: empty the magazine and play with a water gun",
              "Load that single bullet into the magazine"
            ]
          },
          sm_2: {
            title: "Racking the Slide",
            desc: "You seat the magazine and rack the slide; everyone watches your right hand. The magazine holds seven, and you loaded just one.",
            caption: "Both friends holding their breath · Slide racked forward",
            choices: [
              "Better to lose face: fake a fumble and drop the magazine",
              "Just one round; grin and pull the trigger"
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
            desc: "酔った友人2人が.45口径セミオート拳銃と実弾1発を卓に叩きつける。「1発だけで度胸試しだ！」",
            caption: "リビングの丸テーブル・友人2人がテーブルを囲み挑発",
            choices: [
              "臆病と笑われてもいい、弾倉を空にして水鉄砲で遊ぶ",
              "負けずに1発をマガジンへ込める"
            ]
          },
          sm_2: {
            title: "スライドを引く",
            desc: "マガジンを差し込みスライドを引く。皆があなたの右手を見つめる。装弾数7発のマガジンに、入れたのは1発だけ。",
            caption: "友人2人が息を呑み注視・スライドが前進完了",
            choices: [
              "恥をかく方がましだ、手が滑ったふりで弾倉を抜く",
              "たった1発だ、笑って引き金を引く"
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
            desc: "You bought a rusty antique grenade, and two friends at the garage door mock it as a cement-filled dud. Stung, you want proof.",
            caption: "Garage workbench · Two friends claiming it's fake",
            choices: [
              "Still fuming, shove the hammer at your friend to swing first",
              "Grab a heavy hammer to crack it"
            ]
          },
          ag_2: {
            title: "Before the Hammer Falls",
            desc: "The grenade sits in the vise while your friends wait for you to embarrass yourself. Up close, the pin has rusted loose and the whole thing is brown with age, older-looking than a lump of concrete.",
            caption: "Body clamped in vise · Friends watching the raised hammer",
            choices: [
              "Swallow the insult, put the hammer down and test it tomorrow",
              "Fifty-year-old scrap; bring the hammer down hard"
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
            desc: "大金で買った錆びた手榴弾を友人2人が「セメント詰めの偽物」と笑う。頭にきて証明したくなった。",
            caption: "ガレージの作業台・友人2人が偽物だと疑う",
            choices: [
              "腹の虫が収まらず、ハンマーを友人に押しつけて先に叩かせる",
              "大ハンマーを握り叩き割ろうとする"
            ]
          },
          ag_2: {
            title: "ハンマーを振り下ろす前",
            desc: "手榴弾を万力に挟み、友人二人が恥をかくのを待っている。近くで見ると頂部のピンは錆びて緩み、全体が茶色く錆びてコンクリ片より古びて見える。",
            caption: "万力で固定された弾体・ハンマーの行方を見つめる友人",
            choices: [
              "悔しさを飲み込み、ハンマーを置いて明日に回す",
              "50年前の鉄くずだ、思い切り叩く"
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
            desc: "Four buddies roll cameras for your bridge jump, cheering your homemade 20-meter bungee cord. The deck measures 21 meters high.",
            caption: "21-meter iron bridge · Four buddies filming and cheering",
            choices: [
              "The margin feels too thin; shamelessly call a time-out",
              "Trust the tape and strap your ankles"
            ]
          },
          bs_2: {
            title: "Three Seconds Left on the Countdown",
            desc: "Behind you, four voices shout \"3, 2, 1!\" The cord is 20 m, the bridge 21 m, you weigh 75 kg, and the cord feels thick and stiff.",
            caption: "Bridge edge · Four friends counting down",
            choices: [
              "Brave the awkwardness, call time-out and drop a sandbag first",
              "The cord's this thick; jump on one"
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
            desc: "悪友4人が橋ジャンプを撮影中。足首の20m自作ゴムロープに歓声が上がる。橋の高さは実測21m。",
            caption: "21メートルの鉄橋・4人の悪友がカメラを回しカウントダウン",
            choices: [
              "高さの余裕がなさすぎる、恥を忍んで待ったをかける",
              "20は21より短いと足首に結ぶ"
            ]
          },
          bs_2: {
            title: "カウントダウン残り3秒",
            desc: "背後で4人が「3、2、1！」。ロープは20m、橋は21m、体重75kg。ロープは太くて硬い。",
            caption: "鉄橋の縁・四人が声を揃えてカウントダウン",
            choices: [
              "気まずさをこらえて待ったをかけ、まず砂袋を落とす",
              "こんなに太い、1で跳ぶ"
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
            desc: "Third jump today—double-fee students await your exit shot and airspace time is tight. You just strapped on a heavy camera battery pack.",
            caption: "3,200 m cabin · Paying student and instructor rushing exit",
            choices: [
              "Risk the shot and go two seconds late to check your gear",
              "Shoulder the camera and rush the door"
            ]
          },
          pc_2: {
            title: "One Second Before Exit",
            desc: "Wind roars into the cabin; the student already stands at the door waiting. Your back feels heavy and the straps are buckled. The instructor signals: hurry.",
            caption: "Outside cabin door · Instructor gesturing to jump",
            choices: [
              "Forget the veteran's pride; grab the instructor for a gear check",
              "Lock in the angle and leap out after them"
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
            desc: "今日3本目の飛行。倍額払った生徒が撮影を待ち時間も迫る。重いバッテリー袋を背負ったばかり。",
            caption: "高度3,200mの機内・受講生と教官が急かす",
            choices: [
              "撮り逃す覚悟で二秒遅らせ、先に装備を確かめる",
              "カメラを担いでドアへ急ぐ"
            ]
          },
          pc_2: {
            title: "飛び出す1秒前",
            desc: "機内に強風が吹き込み、受講生はもうドアの前で待っている。背中はずっしり重く、ストラップも締めた。教官が「急げ」と合図。",
            caption: "機体ドアの外・教官が合図して飛び出しを促す",
            choices: [
              "ベテランの面子は捨て、教官を呼び止めて相互点検する",
              "アングルを決め、そのまま機外へ飛ぶ"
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
            desc: "At 1 a.m. parched over a paper, your last dollar wedges a soda 2 cm above the chute. Pouring rain, all stores closed.",
            caption: "1 a.m. empty hallway · 400 kg vending machine",
            choices: [
              "That dollar stings, but shrug and walk away",
              "Grab both sides and rock it"
            ]
          },
          vs_2: {
            title: "Two Centimeters Short",
            desc: "You pull hard and the can rattles loose—one more tug should drop it. That was your last dollar tonight.",
            caption: "Empty hallway · The soda stuck just above the slot",
            choices: [
              "Write off the dollar and go back to the thesis parched",
              "One more; plant your feet and yank"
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
            desc: "深夜1時、最後の1ドルを入れた炭酸缶が出口の2cm上で引っかかった。外は大雨で店も閉まっている。",
            caption: "深夜1時の無人の廊下・400kgの自販機",
            choices: [
              "1ドルは惜しいが、肩をすくめて立ち去る",
              "両手で本体を掴んで揺さぶる"
            ]
          },
          vs_2: {
            title: "あと二センチ",
            desc: "力いっぱい手前に引くと、缶がガタッと緩んだ。もう一度引けば落ちそうだ。今夜最後の1ドルだった。",
            caption: "無人の廊下・ジュースが取り出し口の上で引っかかる",
            choices: [
              "1ドルは諦め、喉を渇かせたまま論文に戻る",
              "あと一回、足を踏ん張って引く"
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
            desc: "After a six-hour flight, sunset ends in two minutes. The wooden guardrail cuts across the bay while two tourists watch you.",
            caption: "45 m coastal cliff · Inside the wooden safety rail",
            choices: [
              "Reluctantly stay inside the fence and raise the selfie stick",
              "Step two paces past the guardrail"
            ]
          },
          cs_2: {
            title: "Just Half a Step Back",
            desc: "On the bare rock outside the fence, your shoulder blocks half the bay in the front camera. Two small steps back and it'll fill the frame. The rock underfoot is flat.",
            caption: "Bare rock past the fence · The sun is almost gone",
            choices: [
              "Ask a stranger to shoot it and settle for a plain frame",
              "Eyes on the screen, shuffle two steps back"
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
            desc: "6時間飛んで来た断崖で夕日はあと2分。木柵が絶景を遮り、柵内の観光客2人が見ている。",
            caption: "高さ45mの海岸断崖・木製の安全柵の内側",
            choices: [
              "未練はあるが柵の内側に残り、自撮り棒を高く掲げる",
              "柵を越えて2歩だけ岩場へ出る"
            ]
          },
          cs_2: {
            title: "あと半歩下がれば",
            desc: "柵の外の岩の上。インカメラでは肩が湾の大半を隠している。あと二歩下がれば全部入る。足元の岩は平らだ。",
            caption: "柵の外の岩場・夕日が沈みかけている",
            choices: [
              "見知らぬ観光客に頼み、平凡な構図で妥協する",
              "画面を見ながら二歩下がる"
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
            desc: "Rent is due tomorrow and you're 600 bucks short. Only the central concrete pillar holding up the factory roof still has thick rebar.",
            caption: "Abandoned factory · Tons of concrete roof on one pillar",
            choices: [
              "Knowing it won't cover rent, only gather the loose scraps",
              "Chip away the outer concrete first"
            ]
          },
          lp_2: {
            title: "One Cut from the Rent",
            desc: "Your hammer has exposed 8 thick rebars—saw them off and tomorrow's rent is covered. All you can think about is the 600 you're still short.",
            caption: "Abandoned factory · Eight thick rebars laid bare",
            choices: [
              "Something feels off; stop and go check the roof outside",
              "Ten seconds more; saw them through"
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
            desc: "明日の家賃に600元足りない。廃工場に残る太い鉄筋は、天井を支える中央の大柱の中だけだ。",
            caption: "廃工場・頭上の数十トンの屋根を1本の柱が支える",
            choices: [
              "家賃に足りないと分かっていても、床の鉄くずだけ拾う",
              "外側のコンクリートを砕いてみる"
            ]
          },
          lp_2: {
            title: "あと一挽きで家賃",
            desc: "ハンマーで太い鉄筋が8本むき出しになった。切れば明日の家賃になる。頭にあるのは足りない600元のことだけだ。",
            caption: "廃工場・太い鉄筋八本が目の前に",
            choices: [
              "どうも落ち着かない、手を止めて外から屋根を見る",
              "あと10秒、切り落とす"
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
            desc: "You welded a JATO rocket onto a 1967 Chevy. Two friends hold stopwatches on an 8 km desert road, betting you'll ignite it.",
            caption: "Empty desert highway · Two friends ready with stopwatches",
            choices: [
              "Hate to lose the bet, but pocket the ignition wire and just take photos",
              "Buckle up and wire the cockpit"
            ]
          },
          jr_2: {
            title: "One Last Glance at 100 km/h",
            desc: "You're at 100 km/h, the engine roaring, your friend at the finish with a stopwatch. The placard reads \"burns for 25 seconds once lit.\" Ahead lies 4.5 km of straight road.",
            caption: "100 km/h · Friends flashing headlights to start timing",
            choices: [
              "Pull the ignition wire, coast to the shoulder and eat the bet",
              "The road's long enough; hit the switch"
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
            desc: "JATOロケットをシボレーに溶接した。全長8kmの砂漠道路で友人2人が時計を構え点火を待つ。",
            caption: "無人の砂漠道路・友人2人がストップウォッチを構えて待機",
            choices: [
              "賭け金は惜しいが、点火線をしまって写真だけにする",
              "ベルトを締め運転席へ線を引く"
            ]
          },
          jr_2: {
            title: "時速100kmでの最後の一瞥",
            desc: "時速100km、エンジンが唸り、ゴールで友人がストップウォッチを構える。説明板には「点火後25秒燃焼」。前方は4.5kmの直線道路。",
            caption: "時速100km・後方で友人がパッシング計測合図",
            choices: [
              "点火線を抜いて路肩に停め、賭け金は諦める",
              "道は十分長い、スイッチを押す"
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
