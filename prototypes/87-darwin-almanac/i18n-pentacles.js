(function (global) {
  "use strict";
  var DATA = {
    "p01_copper_theft": {
      en: {
        location: "Suburban Wasteland · Mid-Section of a High-Voltage Pylon",
        tarot: {
          prophecy: "\"Before reaching for the metallic fruit up high, listen to see if the night wind is humming with current.\"",
          upright: "Prudent Survival",
          reversed: "Greedy Electroshock"
        },
        nodes: {
          step1: {
            title: "Steel Lattice in the Damp Night",
            desc: "This transmission line heading toward the old industrial zone looks deserted and dead. Your accomplice hisses from below, urging you to climb up and snip off a couple of lengths—scrap copper prices are sky-high right now, and one haul pays several months' rent. Halfway up, however, you hear a faint sizzling sound above.",
            caption: "High-voltage pylon · Ceramic insulators buzzing faintly overhead",
            choices: [
              "Hear the insulators still singing, joke 'Looks like the pylon is working overtime—let's come back tomorrow,' and climb down",
              "This looks like an abandoned spare line, and the cutters have thick rubber grips—snip a test piece"
            ]
          },
          step2: {
            title: "Corona Glow Ten Centimeters Away",
            desc: "Straddling the freezing steel crossarm, you raise the heavy bolt cutters slowly toward the arm-thick copper line. At about ten centimeters out, a thin blue-violet arc snaps through the damp night air with a sharp crackle.",
            caption: "Pylon top · Blue-violet arc leaping between cutters and copper wire",
            choices: [
              "See the blue-violet arc jump ten centimeters out, instantly 'surrender the shears' into the bushes, and scramble down",
              "Figure the rubber grips will save you, grit your teeth, and clamp down hard on the copper cable"
            ]
          }
        },
        endings: {
          "#197": {
            title: "Heard the Ceramic Insulators Buzzing and Climbed Straight Back Down",
            outcome: "Hearing the insulators still humming, you joke 'The pylon is pulling overtime—we'll try tomorrow,' and climb back down through your partner's grumbling. Copper pays well, sure, but human barbecue pays nothing.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Confirmed the high-voltage line was still live, abandoned the theft, and retreated empty-handed."
            },
            fact: "Confirmed the high-voltage line was still live, abandoned the theft, and retreated empty-handed.",
            science: "An ungrounded high-voltage pylon out in the middle of a field can still carry tens of thousands of volts, no matter how abandoned it looks."
          },
          "#198": {
            title: "Saw the Arc Stretch Toward the Cutters and Dropped Everything to Flee",
            outcome: "The instant a blue-violet arc leaps across ten centimeters of air, you decisively donate your bolt cutters to the weeds below and sprint down the ladder. New cutters are cheap; not being charbroiled is priceless.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Noticed the electrical arc crackling, aborted the cut, and descended the pylon ladder immediately."
            },
            fact: "Noticed the electrical arc crackling, aborted the cut, and descended the pylon ladder immediately.",
            science: "High voltage doesn't wait for you to touch the copper—once you close the air gap enough to ionize it, the arc comes to you."
          },
          "#199": {
            title: "Climbed a Pylon at Midnight to Steal Live Copper and Was Vaporized by an Arc",
            outcome: "Bracing your boots on the steel frame, you clamp the heavy iron cutters onto the arm-thick cable. In the microsecond the jaws bite through the sheath, tens of thousands of volts erupt into a blinding blue-white fireball that swallows the tower top and blacks out the entire neighborhood.",
            sync: {
              label: "100% Historical Sync",
              note: "Assumed the high-voltage transmission line was de-energized and cut a live conductor with metal shears."
            },
            fact: "Assumed the high-voltage transmission line was de-energized and cut a live conductor with metal shears.",
            science: "The scrap price of one kilogram of copper will never buy back the air gap once an arc jumps across it."
          }
        }
      },
      ja: {
        location: "郊外の荒野・高圧鉄塔の中腹",
        tarot: {
          prophecy: "「高みの金属の果実へ手を伸ばす前に、夜風に電流の囁きが混じっていないか耳を澄ませよ。」",
          upright: "慎重回避",
          reversed: "強欲感電"
        },
        nodes: {
          step1: {
            title: "湿った夜気の中の鉄塔骨組み",
            desc: "旧工業地帯へ続くこの送電線は寂れて廃線のように見える。下で共犯者が「銅の買取価格が高騰中だ、一発で数ヶ月分の給料になるぞ」と小声で急かす。だが中腹まで登ったところで、頭上から微かなジジッという音が聞こえた。",
            caption: "高圧鉄塔・上部の磁器がいしから微かな唸り音",
            choices: [
              "がいしがまだ歌っているのを聞き、「鉄塔も残業中らしい、出直そう」と笑って降りる",
              "これは使われていない予備線のようだ。カッターの柄も厚いゴム絶縁だし試しに1本切ってみよう"
            ]
          },
          step2: {
            title: "10センチ先のコロナ放電",
            desc: "冷たい鉄骨に跨がり、腕ほどもある太い銅線へ大型カッターをじわじわ近づける。残り10センチほどまで迫った瞬間、湿った夜気の中に鋭いパチパチ音とともに青紫色の細いアーク放電が走った。",
            caption: "鉄塔頂部・カッターを銅線に近づけると青紫のアークが走る",
            choices: [
              "10センチ先から飛んだ青紫の火花を見た瞬間「カッターを放棄して降伏」、工具を茂みに投げ捨てて猛スピードで降りる",
              "ゴム製グリップを信じて歯を食いしばり、銅線めがけて一気に握り切る"
            ]
          }
        },
        endings: {
          "#197": {
            title: "磁器がいしの唸り音を聞いて即座に鉄塔を降りた",
            outcome: "がいしがまだ元気に唸っているのを聞き、「鉄塔も残業中か、また明日な」と軽口を叩きながら仲間の愚痴を背に地上へ生還。銅は高く売れるが、丸焼きになっては元も子もない。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "高圧送電線が通電中であると確認し、窃盗を諦めて手ぶらで撤収した。"
            },
            fact: "高圧送電線が通電中であると確認し、窃盗を諦めて手ぶらで撤収した。",
            science: "接地されていない高圧鉄塔は、どんなに野原の真ん中で寂れて見えても常に数万ボルトが流れている。"
          },
          "#198": {
            title: "カッターを近づけた瞬間にアークが伸び、工具を捨てて逃走した",
            outcome: "10センチ先から青紫の火花が飛んだ瞬間、潔く「工具を奉納」して下の草むらへ放り投げ、ハシゴを駆け降りた。カッターは買い直せばいいが、黒焦げにならずに済んだだけで大儲けだ。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "アーク放電の異音に気づいて切断を中止し、速やかに鉄塔のハシゴを降りた。"
            },
            fact: "アーク放電の異音に気づいて切断を中止し、速やかに鉄塔のハシゴを降りた。",
            science: "高圧電流は銅線に触れるのを待ってはくれない。空気の絶縁が破れる距離まで近づけば向こうから飛びかかってくる。"
          },
          "#199": {
            title: "深夜に高圧鉄塔へ登って活線の銅線を切断し、アーク放電で感電墜落",
            outcome: "鉄骨に足を踏ん張り、腕ほどの銅線に大型鉄製カッターを力いっぱい食い込ませる。刃が被覆を噛み破ったそのマイクロ秒、数万ボルトの高圧電流が眩い青白い火球となって塔頂を呑み込み、近隣一帯が同時に停電の闇へ沈んだ。",
            sync: {
              label: "歴史同期率 100%",
              note: "高圧送電線が停電していると誤認し、塔頂で活線状態の電線を鉄製カッターで直接切断した。"
            },
            fact: "高圧送電線が停電していると誤認し、塔頂で活線状態の電線を鉄製カッターで直接切断した。",
            science: "廃銅1キロの買取価格で、安全距離を踏み越えたあとの一閃を買い戻すことは永遠にできない。"
          }
        }
      }
    },
    "p02_atm_drag": {
      en: {
        location: "Late-Night Corner · Asphalt Outside a Convenience Store",
        tarot: {
          prophecy: "\"Whoever sprints while dragging heavy greed will eventually be overtaken by the weight behind them on the turn.\"",
          upright: "Prudent Survival",
          reversed: "Runaway Pendulum"
        },
        nodes: {
          step1: {
            title: "Steel Machine Dragged Out the Door",
            desc: "You used a steel cable to yank this 400-plus-kilo ATM straight out of the convenience store entrance, but the dead weight is whipping the pickup truck's tail side to side as the undercarriage screeches against the asphalt. Your partner yells from the passenger seat: 'One more punch on the gas and we'll drag it into the alley!'",
            caption: "Midnight street · ATM chained to the rear of a pickup truck",
            choices: [
              "Notice the 400-kilo ATM dragging the rear like a ship's anchor, cut the cable immediately: 'The bank can keep its cash!'",
              "Floor the gas pedal and keep dragging the machine toward the main avenue to clear the scene fast"
            ]
          },
          step2: {
            title: "Inertia at the Hard-Braking Intersection",
            desc: "Red and blue police lights flash at the corner behind you. You bury the accelerator toward the crossroads to make a hard right. The half-ton steel ATM behind you swings like a medieval flail, slamming violently into the side of your truck bed.",
            caption: "Intersection · Half-ton steel box whipping outward from centrifugal force",
            choices: [
              "After the ATM dents your own truck bed, bail out immediately: 'That cash machine wants us dead more than the cops do—run!'",
              "Ignore the swinging tail, slam the brakes to drift the corner, and shake off the pursuit"
            ]
          }
        },
        endings: {
          "#200": {
            title: "Felt the Truck Tail Pull Sideways and Cut the Cable to Ditch the Loot",
            outcome: "Seeing the 400-kilo ATM steer your pickup like a dropped anchor, you hop out and sever the cable: 'Let the bank keep its own money!' You speed away empty-handed, at least keeping all four wheels on the road.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Realized the half-ton machine was making the vehicle uncontrollable and abandoned the loot to flee."
            },
            fact: "Realized the half-ton machine was making the vehicle uncontrollable and abandoned the loot to flee.",
            science: "Dragging a multi-hundred-kilogram steel safe across asphalt generates momentum and rebound forces no ordinary pickup can tame."
          },
          "#201": {
            title: "ATM Whipped Into the Truck Bed and Wrecked It, Prompting an Immediate Bailout",
            outcome: "Once the ATM caves in your own tailgate, you lock the brakes and bolt: 'That machine is trying harder to kill us than the police!' You lost the getaway truck and got zero cash, but avoided getting flattened in the cab.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Stopped and fled on foot as soon as the swinging ATM smashed the rear of the truck, avoiding a rollover."
            },
            fact: "Stopped and fled on foot as soon as the swinging ATM smashed the rear of the truck, avoiding a rollover.",
            science: "Tying a heavy object to your bumper at high speed is just bolting an out-of-control wrecking ball to your own car."
          },
          "#202": {
            title: "Towed a Stolen ATM Behind a Pickup, Then Slammed the Brakes and Got Crushed in the Cab",
            outcome: "Police sirens wail from the block behind. You floor it to shake the chase and stomp the brakes at the intersection for a sharp right turn. The half-ton steel ATM never got the memo—riding pure inertia on a taut steel cable, it rockets straight through the rear cab window.",
            sync: {
              label: "100% Historical Sync",
              note: "Towed a heavy ATM at high speed behind a pickup truck and braked/turned sharply at an intersection."
            },
            fact: "Towed a heavy ATM at high speed behind a pickup truck and braked/turned sharply at an intersection.",
            science: "A tow cable can pull a heavy mass forward, but it has never once been able to hit the brakes for it."
          }
        }
      },
      ja: {
        location: "深夜の街角・コンビニ前のアスファルト",
        tarot: {
          prophecy: "「重い欲を引きずって走る者は、曲がり角で必ず後ろの重みに追いつかれる。」",
          upright: "慎重回避",
          reversed: "暴走鉄球"
        },
        nodes: {
          step1: {
            title: "店先から引きずり出された鋼鉄の筐体",
            desc: "ワイヤーロープでこの400キロ超のATMをコンビニの入り口から力ずくで引き剥がしたものの、死ぬほど重い鉄塊にトラックの後部が左右へ振り回され、車底が路面を削る耳障りな音が響く。助手席の相棒が「もうひと踏みで路地に引き込めるぞ！」と叫ぶ。",
            caption: "深夜の道路・ピックアップトラックの後部にワイヤーで繋がれたATM",
            choices: [
              "400キロのATMが船の錨のように車体を引っ張っているのに気づき、即座にロープを切る「この金は銀行に預けっぱなしにしておこう！」",
              "アクセルをベタ踏みして大通り方面へ引きずり続け、一刻も早く現場を離脱する"
            ]
          },
          step2: {
            title: "交差点での急ブレーキと慣性の瞬間",
            desc: "後方の角からパトカーの赤色灯が迫る。追跡を振り切ろうとアクセル全開で交差点へ突っ込み、右折態勢に入る。背後で引きずられていた半トンの鋼鉄ATMが巨大なモーニングスターのように左右へ振れ、荷台の縁を派手にへこませた。",
            caption: "交差点・遠心力で振り回される半トンの鋼鉄ボックス",
            choices: [
              "後ろのATMに荷台を叩き壊された瞬間、車を乗り捨てて逃げる「パトカーよりこのATMの方が俺たちを殺しにかかってる、逃げろ！」",
              "後方の暴れっぷりを無視して急ブレーキでドリフト右折し、追跡を一気に振り切る"
            ]
          }
        },
        endings: {
          "#200": {
            title: "トラックの尻が鎖に引かれて振られるのを見て即座にロープを切断し逃走",
            outcome: "400キロのATMが錨のように車尾を振り回しているのを悟り、降りてワイヤーを切断。「この金は銀行にくれてやる！」とアクセルを踏んで逃走し、少なくとも自分の車がひっくり返るのだけは防いだ。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "半トン近い筐体で車両が制御不能になりかけているのに気づき、盗品を放棄して逃走した。"
            },
            fact: "半トン近い筐体で車両が制御不能になりかけているのに気づき、盗品を放棄して逃走した。",
            science: "数百キロの鋼鉄製金庫を舗装路で引きずった際に生じる慣性と反発力は、普通のトラックで抑え込める代物ではない。"
          },
          "#201": {
            title: "暴走したATMが自車の荷台を粉砕し、慌てて車を捨てて逃げた",
            outcome: "ATMが荷台をへこませた瞬間、急停車して車を乗り捨てる。「パトカーよりこいつの方が殺意が高い、ずらかれ！」金は奪えず犯行車両まで失ったが、運転席で押し潰されるのだけは免れた。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "筐体が振られて後部を破損させた直後に停車して逃走し、横転事故を回避した。"
            },
            fact: "筐体が振られて後部を破損させた直後に停車して逃走し、横転事故を回避した。",
            science: "車の後ろに重量物を結んで高速で曲がるのは、自分の車に制御不能の鉄球を装備するのと同義である。"
          },
          "#202": {
            title: "盗んだATMをトラックの後ろで引きずり、急ブレーキで運転席へ飛び込ませた",
            outcome: "後方の角でサイレンが鳴り響き、振り切ろうとアクセルを底まで踏み込んで交差点で右折の急ブレーキをかける。だが半トンの鋼鉄ATMは減速せず、ピンと張ったワイヤーと慣性のまま後部ガラスを突き破って運転席へ直撃した。",
            sync: {
              label: "歴史同期率 100%",
              note: "トラックで大型ATMを高速牽引し、交差点で急ブレーキ・急旋回を行った。"
            },
            fact: "トラックで大型ATMを高速牽引し、交差点で急ブレーキ・急旋回を行った。",
            science: "牽引ロープは重い物を前へ引っ張ることはできても、代わりにブレーキを踏んでくれることはない。"
          }
        }
      }
    },
    "p03_vacuum_gas": {
      en: {
        location: "Apartment Carport · Late-Night Parking Bay",
        tarot: {
          prophecy: "\"Putting wind and fire inside the same sealed canister only takes a blink of a spin.\"",
          upright: "Prudent Survival",
          reversed: "Motor Spark Ignition"
        },
        nodes: {
          step1: {
            title: "Vacuum Cleaner on an Extension Cord",
            desc: "Your tank is dry and you're too lazy to hit a gas station, so you plan to use this big household vacuum to suck out dozens of liters of fuel from the abandoned van next door. The vacuum hose is already shoved down the filler neck, and your hand is hovering over the power switch.",
            caption: "Dim carport · Vacuum hose aimed straight into a car fuel tank",
            choices: [
              "Unplug the vacuum and use the hose as a 'caveman siphon': 'I'd rather swallow a mouthful of gas than become a human rocket'",
              "The vacuum motor is way at the back away from the filler neck—pulse the switch for 1 second to test suction"
            ]
          },
          step2: {
            title: "Chilled Fuel Mist Shooting Out the Exhaust",
            desc: "You flip the power switch. The vacuum lets out a high-pitched whine and its exhaust port immediately blasts a freezing, pungent mist of atomized gasoline—the air instantly smells like the entire carport is marinating in fuel.",
            caption: "Roaring vacuum · Dense gasoline vapor pouring out the exhaust vent",
            choices: [
              "Smell the thick gas mist blasting from the exhaust and kick the extension cord away: 'This vacuum is about to achieve liftoff!'",
              "Hang on for just ten more seconds while suction is strong, fill half the canister, and shut it right off"
            ]
          }
        },
        endings: {
          "#203": {
            title: "Pulled Your Hand Back from the Outlet and Used a Plain Hose to Siphon by Hand",
            outcome: "You unplug the vacuum and switch to a 'caveman siphon' hose: 'Better a mouthful of unleaded than becoming a human missile.' Your breath smells like a refinery, but the alley stays intact.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Realized the motor spark hazard, unplugged the vacuum, and abandoned electric fuel siphoning."
            },
            fact: "Realized the motor spark hazard, unplugged the vacuum, and abandoned electric fuel siphoning.",
            science: "Brushed household motors are full of hot electric sparks inside while running—a match made in heaven for gasoline vapor."
          },
          "#204": {
            title: "Flipped the Switch, Smelled Heavy Fuel Vapor, and Cut Power Immediately",
            outcome: "The second thick fuel mist blasts out the exhaust, you kick the extension cord clear and sprint: 'This vacuum is cleared for takeoff!' Half a second slower and the whole carport would have turned into a fireball.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Detected thick fuel mist venting from the vacuum exhaust and cut power to evacuate immediately."
            },
            fact: "Detected thick fuel mist venting from the vacuum exhaust and cut power to evacuate immediately.",
            science: "What goes into the dust bin isn't just liquid gasoline—it's flammable vapor capable of filling an entire room in seconds."
          },
          "#205": {
            title: "Used a Household Vacuum to Siphon Gasoline and Detonated the Vapor with Motor Sparks",
            outcome: "Shoving the hose deep into the filler neck, you happily hit the red power button and watch fuel slosh through the clear tube. Under three seconds later, sparks inside the vacuum motor ignite the rich gasoline vapor, detonating the entire machine in your arms.",
            sync: {
              label: "100% Historical Sync",
              note: "Used a non-explosion-proof household electric vacuum cleaner to extract volatile gasoline."
            },
            fact: "Used a non-explosion-proof household electric vacuum cleaner to extract volatile gasoline.",
            science: "The moment a household vacuum pulls fuel vapor into its motor cooling duct, it becomes a ticking fuel-air bomb."
          }
        }
      },
      ja: {
        location: "集合住宅のカーポート・深夜の駐車スペース",
        tarot: {
          prophecy: "「風と火を同じ密閉容器に閉じ込めれば、ほんの一瞬の回転で事足りる。」",
          upright: "慎重回避",
          reversed: "火花引火"
        },
        nodes: {
          step1: {
            title: "延長コードに繋がれた掃除機",
            desc: "ガス欠なのにスタンドへ行くのが面倒で、隣の放置バンから家庭用の大型掃除機で数十リットルのガソリンを吸い出そうと考えた。すでにホースは給油口の奥まで突っ込み、手は電源プラグを握っている。",
            caption: "薄暗い車庫・車の給油口に差し込まれた掃除機のホース",
            choices: [
              "プラグを抜いてホースを「原始人のサイフォン」に転用する「人間ロケットになるくらいならガソリンを一杯飲む方がマシだ」",
              "掃除機のモーターは後部にあって給油口から遠い。1秒だけスイッチを入れて吸引力を確かめてみる"
            ]
          },
          step2: {
            title: "排気口から噴き出す冷たい油霧",
            desc: "電源スイッチを押すと掃除機が甲高い唸りを上げ、排気口から鼻を刺す冷たいガソリンの霧が一気に噴き出した。周囲の空気は一瞬でガソリン漬けになったかのような濃さだ。",
            caption: "轟音を立てる掃除機・本体の排気口から濃いガソリンミストが噴出",
            choices: [
              "排気口から噴き出す濃い油霧の匂いを嗅いで延長コードを蹴り飛ばす「この掃除機、もうすぐ離陸するぞ！」",
              "吸引力が強い今のうちにあと10秒だけ粘って半分吸い、すぐスイッチを切る"
            ]
          }
        },
        endings: {
          "#203": {
            title: "コンセントに伸ばした手を引っ込め、昔ながらの透明ホースで手動サイフォンに切り替えた",
            outcome: "掃除機のプラグを抜いて「原始人のサイフォン」に変更。「人間ロケットよりガソリンうがいの方がマシ」と口の中を消毒する羽目になったが、路地は無事だった。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "モーター火花のリスクに思い至り、掃除機のプラグを抜いて電動抜き取りを中止した。"
            },
            fact: "モーター火花のリスクに思い至り、掃除機のプラグを抜いて電動抜き取りを中止した。",
            science: "家庭用の整流子モーターは回転中ずっと内部で高温の電気火花を散らしており、ガソリン蒸気とは最悪の組み合わせである。"
          },
          "#204": {
            title: "スイッチを押した途端に濃い油気を感じ取り、即座に電源を切って飛び退いた",
            outcome: "排気口から濃いガソリンミストが噴き出した瞬間、延長コードを蹴り飛ばして猛ダッシュ。「この掃除機、飛ぶぞ！」あと半秒遅ければ車庫ごと火の海だった。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "掃除機の排気口から濃い油霧が噴出しているのに気づき、即座に電源を落として避難した。"
            },
            fact: "掃除機の排気口から濃い油霧が噴出しているのに気づき、即座に電源を落として避難した。",
            science: "集塵タンクに流れ込むのは液体のガソリンだけでなく、部屋中を一瞬で満たす可燃性ガスそのものである。"
          },
          "#205": {
            title: "家庭用掃除機で車のガソリンを盗もうとし、モーターの火花で気化ガスが大爆発",
            outcome: "ホースを給油口の奥深くへ差し込み、満足げに赤い電源ボタンを押して透明ホースを流れるガソリンを眺める。3秒も経たないうちに掃除機モーター内部の電気火花が高濃度ガソリン蒸気に引火し、抱えたままの機械が火球となって炸裂した。",
            sync: {
              label: "歴史同期率 100%",
              note: "非防爆の家庭用電気掃除機を使い、揮発性の高いガソリンを吸引した。"
            },
            fact: "非防爆の家庭用電気掃除機を使い、揮発性の高いガソリンを吸引した。",
            science: "家庭用掃除機がモーターの冷却風路へ油気を吸い込んだ瞬間、それはカウントダウンを始めた気化爆弾になる。"
          }
        }
      }
    },
    "p04_car_jack": {
      en: {
        location: "Home Driveway · Slightly Sloped Pavement",
        tarot: {
          prophecy: "\"When you entrust your life to a single pivot, every tiny wobble is your final warning.\"",
          upright: "Prudent Survival",
          reversed: "Single-Arm Support"
        },
        nodes: {
          step1: {
            title: "Driveway with Half a Front End Jacked Up",
            desc: "You're in a rush to fix an oil leak before heading out. Your friend leans against the door checking his watch: 'Tightening two bolts takes five minutes tops—just slide under and knock it out. Who's got time to borrow jack stands?'",
            caption: "Sloped driveway · Sedan held up by a single scissor jack",
            choices: [
              "Shove your friend into the driver's seat to hold the brake while you run for two jack stands: 'I'm not lending my ribcage to a skinny screw rod'",
              "Crouch down to check whether the jack saddle is squarely on the frame rail, getting ready to crawl under"
            ]
          },
          step2: {
            title: "Metallic Scrape Coming from Underneath",
            desc: "Your head and shoulders are already slid under the bumper, wrench in hand, ready to break loose the rusted bolt. As you heave on it, the jack base overhead seems to let out a faint, gritty 'crunch' and shift slightly on the asphalt.",
            caption: "Underbody shadow · Faint sliding creak from the jack base",
            choices: [
              "Hear that gritty creak from the jack, donate your wrench to the driveway, and rocket yourself out with a desperate heel-kick",
              "Figure it's just the suspension settling, clench your jaw, and put more muscle into locking that bolt down"
            ]
          }
        },
        endings: {
          "#206": {
            title: "Took the Extra Trip to Borrow Solid Jack Stands and Wheel Chocks Before Crawling Under",
            outcome: "You plant your friend on the brake pedal and jog over to the neighbor's for two solid jack stands: 'My ribcage isn't rated for a skinny scissor screw.' Twenty extra minutes saved your entire torso.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Refused to rely on a single emergency trunk jack and added proper jack stands before working."
            },
            fact: "Refused to rely on a single emergency trunk jack and added proper jack stands before working.",
            science: "A trunk jack is designed solely for an emergency tire change—never for resting your chest beneath a ton and a half of steel."
          },
          "#207": {
            title: "Heard Metal Twisting as Your Shoulders Entered and Rolled Clear Outside the Tires",
            outcome: "The instant the jack crunches sideways on the asphalt, you abandon the wrench and kick yourself out past the front tire like a sliding base-runner. One second later, the chassis pancakes your toolbox.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Heard the jack base tilting with a scrape, immediately aborted the repair, and scrambled clear."
            },
            fact: "Heard the jack base tilting with a scrape, immediately aborted the repair, and scrambled clear.",
            science: "Without a second solid support stand, a tilting jack usually gives you about half a second of warning."
          },
          "#208": {
            title: "Crawled Under a Car Held Only by a Trunk Jack Without Stands and Was Crushed",
            outcome: "To silence an undercarriage rattle, you crank up the front end with the flimsy scissor jack from the trunk and crawl right under to torque the bolt. As you pull, the body shudders, the narrow jack folds sideways, and 1.4 tons of engine bay drops straight onto your chest.",
            sync: {
              label: "100% Historical Sync",
              note: "Entered beneath a vehicle supported solely by a factory emergency jack with no jack stands or wheel chocks."
            },
            fact: "Entered beneath a vehicle supported solely by a factory emergency jack with no jack stands or wheel chocks.",
            science: "Never bet your life on a single jack standing on asphalt by friction alone."
          }
        }
      },
      ja: {
        location: "自宅の車庫前・わずかに傾斜した路面",
        tarot: {
          prophecy: "「たった一つの支点に命を預けるとき、どれほど微かな揺れも最後の警告となる。」",
          upright: "慎重回避",
          reversed: "一本足支え"
        },
        nodes: {
          step1: {
            title: "片側の前輪だけ浮いた傾斜路",
            desc: "オイル漏れを急いで直して出かけたい。ドアに寄りかかって腕時計を見た友人が急かす。「ボルト2本締めるだけなら5分もかからないだろ、このまま潜ってサッと済ませようぜ。ジャッキスタンドなんか借りに行く暇ないって」",
            caption: "傾斜した車道・パンタグラフジャッキ1本だけで支えられた乗用車",
            choices: [
              "友人を運転席に押し込んでブレーキを踏ませ、自分はリジッドラックを2脚借りに行く「この細いネジ棒に胸板を貸すつもりはない」",
              "ジャッキの受け皿がフレームにしっかり当たっているかしゃがんで確認し、潜り込む準備をする"
            ]
          },
          step2: {
            title: "車底から響いた金属の擦れる音",
            desc: "すでに頭と両肩をバンパーの下へ滑り込ませ、レンチを握って錆びたボルトを回そうとしている。力を込めて引いた瞬間、頭上のジャッキの台座がアスファルトの上で「ギシッ」とわずかに傾いたような音を立てた。",
            caption: "車体の影・ジャッキの台座から微かな滑りの異音",
            choices: [
              "ジャッキのギシッという傾き音を聞いた瞬間、レンチを車底に奉納して両足で地面を蹴り、極限スライディングで脱出する",
              "どうせサスペンションが軋んだだけだろうと歯を食いしばり、もうひと踏ん張りしてボルトを締め切る"
            ]
          }
        },
        endings: {
          "#206": {
            title: "面倒でもひと手間かけて頑丈なリジッドラックと輪止めを借りてから潜った",
            outcome: "友人にブレーキペダルを踏ませたまま近所からリジッドラックを2脚拝借。「こんな細いネジ棒に胸郭を預けてたまるか」と20分余計にかけたおかげで、肋骨を全部守った。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "車載ジャッキ1本だけで車重を支えるのを拒み、リジッドラックを揃えてから作業した。"
            },
            fact: "車載ジャッキ1本だけで車重を支えるのを拒み、リジッドラックを揃えてから作業した。",
            science: "車載ジャッキは緊急時のタイヤ交換専用であり、1トン半の鉄塊の下に胸を入れるための道具ではない。"
          },
          "#207": {
            title: "肩を入れた途端に金属の歪む音が聞こえ、一瞬でタイヤの外へ転がり出た",
            outcome: "アスファルトの上でジャッキがギシッと傾いた瞬間、レンチを捨てて両足で地面を蹴り、タイヤの外へスライディング脱出。1秒後、車体が工具箱をぺちゃんこに押し潰した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "ジャッキ台座が傾いて異音がしたのに気づき、即座に修理を中止して退避した。"
            },
            fact: "ジャッキ台座が傾いて異音がしたのに気づき、即座に修理を中止して退避した。",
            science: "第二の頑丈な支えがない限り、ジャッキが傾いてからの猶予は往々にして0.5秒しかない。"
          },
          "#208": {
            title: "スタンドなしで車載ジャッキだけで車を持ち上げて潜り、外れて圧死",
            outcome: "下回りの異音を消そうと、トランクのひ弱なパンタグラフジャッキだけで車首を持ち上げて潜り込み、ボルトを力いっぱい回す。力を入れた瞬間に車体がわずかに揺れ、細いジャッキが横倒しになって1.4トンのエンジンルームが胸を直撃した。",
            sync: {
              label: "歴史同期率 100%",
              note: "安全スタンドや輪止めを置かず、車載ジャッキのみで支えた車体の下へ直接潜り込んだ。"
            },
            fact: "安全スタンドや輪止めを置かず、車載ジャッキのみで支えた車体の下へ直接潜り込んだ。",
            science: "アスファルトとの摩擦力だけで立っている1本のジャッキに、自分の命を預けてはならない。"
          }
        }
      }
    },
    "p05_train_roof_fare": {
      en: {
        location: "Intercity Rail Freight Yard · Electrified Train Roof",
        tarot: {
          prophecy: "\"The invisible wires above your head are far less forgiving than the ticket gates on the platform.\"",
          upright: "Prudent Survival",
          reversed: "Invisible Sky Net"
        },
        nodes: {
          step1: {
            title: "Maintenance Ladder by the Freight Fence",
            desc: "The intercity ticket price stings so badly that your newly met travel buddy brags he rides for free all the time by climbing the rear freight ladder onto the roof. Standing by a gap in the chain-link fence looking toward the platform, you debate climbing up to save a few bucks.",
            caption: "Electrified rail · 25,000-volt overhead catenary strung above the cars",
            choices: [
              "Glance up at the 25,000-volt overhead wire: 'Buying a standing-room ticket beats becoming human rotisserie any day'",
              "Grab the ladder at the end of the car and climb a few rungs to peek at the roof height"
            ]
          },
          step2: {
            title: "Hair Standing on End at the Roofline",
            desc: "The moment your head clears the roof edge, every fine hair on your cheeks and forearms stands straight up, and the high-voltage cable a little over a meter above you is hissing like a pressure cooker.",
            caption: "Roof edge · Overhead power line crackling with a sharp hiss",
            choices: [
              "Feel every arm hair snap to attention and climb straight back down: 'Even my goosebumps are telling me not to go up there'",
              "Step quickly onto the steel roof before departure and find a recess near the middle to lie flat"
            ]
          }
        },
        endings: {
          "#209": {
            title: "Swallowed Your Pride, Walked Back to the Ticket Machine, and Paid the Fare",
            outcome: "You take one look at the 25,000-volt catenary overhead: 'Paying for an insulated standing ticket is way cheaper than turning into roast chicken.' You walk back to the station like a normal passenger.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Saw the dense web of high-voltage cables above the train roof and decided to buy a ticket on the platform."
            },
            fact: "Saw the dense web of high-voltage cables above the train roof and decided to buy a ticket on the platform.",
            science: "The overhead catenary on electrified railways doesn't require contact—get close enough and 25,000 volts punches straight through the air."
          },
          "#210": {
            title: "Heard the Power Line Hissing at the Roofline and Scrambled Back Down",
            outcome: "As your head pops past the roofline and every hair on your arm stands at attention, you reverse down the ladder: 'When your arm hair votes no, listen!' You hop back over the fence soaked in cold sweat.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Felt tingling hair and heard high-voltage corona hiss above, immediately descending the ladder."
            },
            fact: "Felt tingling hair and heard high-voltage corona hiss above, immediately descending the ladder.",
            science: "When your body hair stands up near an electrified railway, the air around you is moments away from breaking down under 25,000 volts."
          },
          "#211": {
            title: "Climbed Onto an Electrified Train Roof to Dodge Fare and Was Struck by High Voltage",
            outcome: "Convinced that staying low would earn you a free ride, you hoist yourself onto the roof to find a hollow to lie in. As you step forward, your shoulder enters within a meter of the catenary, and a 25,000-volt arc strikes down out of thin air.",
            sync: {
              label: "100% Historical Sync",
              note: "Climbed onto the roof of an electrified train to evade fare, entering the flashover zone of the overhead wire."
            },
            fact: "Climbed onto the roof of an electrified train to evade fare, entering the flashover zone of the overhead wire.",
            science: "That train ticket doesn't just buy a seat—it buys the steel roof separating you from 25,000 volts."
          }
        }
      },
      ja: {
        location: "都市間鉄道の貨物駅・電化区間の列車屋根",
        tarot: {
          prophecy: "「頭上の見えざる電線は、ホームの改札機よりもずっと容赦がない。」",
          upright: "慎重回避",
          reversed: "無形の電網"
        },
        nodes: {
          step1: {
            title: "貨物ヤードの柵脇にある点検ハシゴ",
            desc: "都市間列車の運賃が痛すぎる。知り合ったばかりの旅仲間は「貨物車の後ろのハシゴから屋根に登ればタダ乗りし放題だ」と自慢する。金網の切れ目からホームの方を眺めながら、数千円を浮かすために登るべきか迷っている。",
            caption: "電化鉄道・車体上空に張り巡らされた2万5000ボルトの架線",
            choices: [
              "頭上の2万5000ボルトの架線を一瞥して「立ち席券を買った方が人間ローストチキンになるより遥かに安上がりだ」と引き返す",
              "車両後端のハシゴを掴んで数段登り、屋根の高さを覗いてみる"
            ]
          },
          step2: {
            title: "産毛が逆立つ屋根の縁",
            desc: "屋根の縁から頭がひょっこり出た途端、頬や腕の産毛が一本残らず逆立った。1メートル強しか離れていない頭上の高圧架線から、圧力鍋のような細かいジジジという音が鳴り響いている。",
            caption: "屋根の縁・頭上の高圧線から耳を刺すようなジーという放電音",
            choices: [
              "腕の産毛が総立ちで敬礼したのを感じて即座に元のハシゴを降りる「毛まで俺に登るなと止めている」",
              "発車前に素早く屋根の鋼板へ乗り移り、車両中ほどの窪みに伏せる"
            ]
          }
        },
        endings: {
          "#209": {
            title: "大人しく券売機へ戻って切符を買い、数百円をケチるのを諦めた",
            outcome: "2万5000ボルトの高圧架線を仰ぎ見て、「絶縁付きの立ち席を買った方が焼き鳥になるよりずっとお得だ」と素直に改札を通った。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "屋根上に張り巡らされた高圧電線を見て、ホームで切符を買って乗ることに決めた。"
            },
            fact: "屋根上に張り巡らされた高圧電線を見て、ホームで切符を買って乗ることに決めた。",
            science: "電化鉄道の高圧架線は直接触れる必要すらない。近づくだけで空気を突き破って放電してくる。"
          },
          "#210": {
            title: "屋根から顔を出した途端に高圧線のジジッという音を聞き、慌てて降りた",
            outcome: "屋根の縁から顔を出した瞬間に腕の産毛が総立ちになり、即座にハシゴを逆戻り。「産毛まで全力で反対している」と冷や汗だくで柵の外へ逃げ出した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "髪の逆立ちと上空の高圧コロナ放電音を察知し、即座にハシゴを降りて退避した。"
            },
            fact: "髪の逆立ちと上空の高圧コロナ放電音を察知し、即座にハシゴを降りて退避した。",
            science: "電化鉄道のそばで体毛が逆立つとき、それは周囲の空気が2万5000ボルトに打ち抜かれる寸前のサインである。"
          },
          "#211": {
            title: "無賃乗車のため高速電化列車の屋根に登り、高圧架線に感電死",
            outcome: "低く伏せていればタダ乗りできると思い込み、無事に屋根へ這い上がって寝そべる場所を探す。立ち上がって歩いた際、肩が架線から1メートル圏内に入り、2万5000ボルトのアークが宙を裂いて直撃した。",
            sync: {
              label: "歴史同期率 100%",
              note: "検札を逃れるため電化列車の屋根に登り、高圧架線の放電距離内へ進入した。"
            },
            fact: "検札を逃れるため電化列車の屋根に登り、高圧架線の放電距離内へ進入した。",
            science: "電車の切符代に含まれているのは座席だけではなく、2万5000ボルトを頭上の外に隔ててくれる鋼鉄の屋根も含まれている。"
          }
        }
      }
    },
    "p06_chimney_burglar": {
      en: {
        location: "Diner Rooftop · Metal Kitchen Exhaust Flue",
        tarot: {
          prophecy: "\"Those who only think about sliding down often forget whether they can climb back up.\"",
          upright: "Prudent Survival",
          reversed: "Narrow Gate Lockout"
        },
        nodes: {
          step1: {
            title: "Rooftop Exhaust Hood of a Closed Diner",
            desc: "Every ground-floor door and window has security bars, leaving only this kitchen grease flue unlocked on the roof. You pry off the cap and peer down into the pitch-black shaft—looks like you can slide straight into the kitchen, empty the register, and walk out the front.",
            caption: "Midnight rooftop · Stainless steel exhaust cap pried open",
            choices: [
              "Touch the interior grease thick enough to stir-fry in and put the lid back on: 'Better rob a cleaner place tonight'",
              "Lower your legs into the flue opening to test if you can brace your feet on the way down"
            ]
          },
          step2: {
            title: "Waist Wedged at the First Taper",
            desc: "Barely a meter down, the metal walls are so slick with caked-on grease that your shoes find zero traction, and your hips instantly wedge into the first tapered reducer. Maybe if you raise both arms overhead and squeeze, you'll slide all the way to the bottom.",
            caption: "Inside metal flue · Greasy slick walls narrowing downward",
            choices: [
              "Stuck fast at the waist, start yelling for 911 at the top of your lungs: 'Getting arrested beats suffocating in a grease trap!'",
              "Take a deep breath, stretch your arms straight up, shrug your shoulders in, and let gravity drop you to the first floor"
            ]
          }
        },
        endings: {
          "#212": {
            title: "Saw the Metal Duct Was Too Narrow for Shoulders and Left the Way You Came",
            outcome: "One swipe at the stir-fry-grade grease coating the inside and you pop the lid back on: 'Even cat burglars have standards—picking another target.' You retreat smelling faintly of old fries.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Tested the exhaust flue width, realized you could never fit through, and aborted the break-in."
            },
            fact: "Tested the exhaust flue width, realized you could never fit through, and aborted the break-in.",
            science: "A commercial kitchen exhaust flue is not Santa's spacious brick chimney—it is full of narrowing reducers and grease."
          },
          "#213": {
            title: "Wedged Halfway In and Screamed for Passersby to Call Firefighters",
            outcome: "Pinned at the first taper, you bellow for 911 until someone hears you: 'Prison food beats dying in a vent!' Firefighters saw the duct open, pull you out, and hand you straight to the police.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Got wedged at the sheet-metal taper after sliding one meter and called for rescue so firefighters could cut you free."
            },
            fact: "Got wedged at the sheet-metal taper after sliding one meter and called for rescue so firefighters could cut you free.",
            science: "Gravity drops you into a funnel-shaped metal duct in two seconds; climbing back up one centimeter without tools is impossible."
          },
          "#214": {
            title: "Slid Down a Restaurant Chimney to Burgle It, Got Wedged, and Suffocated Unheard",
            outcome: "Taking a deep breath and squeezing your shoulders together, you slide down the slick grease deep into the diner's exhaust shaft. At the second-floor elbow, the diameter narrows abruptly, compressing your ribs until you can no longer inhale—discovered only when the morning cook fires up the stove.",
            sync: {
              label: "100% Historical Sync",
              note: "Climbed alone at night into a narrow commercial kitchen exhaust duct, wedged tight, and suffocated."
            },
            fact: "Climbed alone at night into a narrow commercial kitchen exhaust duct, wedged tight, and suffocated.",
            science: "In a metal flue that narrows as you descend, every exhale lets you slip one centimeter deeper into a tighter trap."
          }
        }
      },
      ja: {
        location: "アメリカンダイナーの屋上・金属製排気ダクト",
        tarot: {
          prophecy: "「下へ滑り降りることだけを考える者は、上へ這い戻れるかを忘れがちだ。」",
          upright: "慎重回避",
          reversed: "狭門自縛"
        },
        nodes: {
          step1: {
            title: "閉店後のレストラン屋上の換気フード",
            desc: "1階の扉も窓も防犯格子で固められており、鍵がかかっていないのは屋上の排気煙突だけ。蓋をこじ開けて真っ暗な中を覗き込むと、このまま厨房へ滑り落ちてレジを漁り、表口から逃げられそうに見える。",
            caption: "深夜の屋上・こじ開けられたステンレス製ダクトの蓋",
            choices: [
              "野菜炒めが作れそうなほど分厚い油汚れに触れて蓋を戻す「今夜は別の店を狙った方がよさそうだ」",
              "まず両足を煙突の口へ入れ、足で突っ張りながら降りられるか試してみる"
            ]
          },
          step2: {
            title: "最初の絞り込みに挟まった腰",
            desc: "1メートルも降りないうちに、内壁のこってりした油汚れで靴が全く踏ん張れず、腰が最初の絞り込み部分にガッチリ挟まった。両手を頭の上へ伸ばして無理やり押し込めば下まで滑り落ちられそうにも思える。",
            caption: "金属ダクト内・油で滑りやすく下へ向かって細くなる管壁",
            choices: [
              "最初の絞り込みに腰を挟まれて動けなくなり、大声で119番を叫ぶ「油まみれで窒息するより逮捕される方がマシだ！」",
              "大きく息を吸って両腕を真っ直ぐ上げ、肩をすぼめて重力任せに1階まで一気に滑り降りる"
            ]
          }
        },
        endings: {
          "#212": {
            title: "鉄管が狭すぎて肩が通らないと悟り、侵入を諦めて引き返した",
            outcome: "内壁の炒め物ができそうな油汚れを撫でてそっと蓋を閉める。「怪盗だって職場環境は選ぶんだ、今夜は別の店にしよう」と油臭い体で撤収した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "排気ダクトの幅を確かめて到底通れないと悟り、侵入を中止した。"
            },
            fact: "排気ダクトの幅を確かめて到底通れないと悟り、侵入を中止した。",
            science: "業務用厨房の排気ダクトはサンタクロースが入るレンガ造りの暖炉ではなく、絞り管と油汚れの塊である。"
          },
          "#213": {
            title: "半身が挟まって動けなくなり、通行人に119番通報を頼んで救助された",
            outcome: "最初の絞り込みで完全に動けなくなり、喉を嗄らして救助を要請。「ダクトの中で干からびるよりブタ箱の方がマシだ！」消防隊がダクトを切り開いて救出し、そのまま警察へ引き渡した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "1メートル滑っただけで絞り板金に挟まり、すぐ助けを呼んで消防隊に切断救出してもらった。"
            },
            fact: "1メートル滑っただけで絞り板金に挟まり、すぐ助けを呼んで消防隊に切断救出してもらった。",
            science: "漏斗状の金属ダクトへ重力で滑り込むのは2秒だが、道具なしで1センチでも這い上がることは不可能である。"
          },
          "#214": {
            title: "盗みに入ろうとレストランの煙突を滑り降りて挟まり、誰にも気づかれず窒息死",
            outcome: "大きく息を吸って肩をすぼめ、ぬるぬるの油壁に沿ってレストランの煙突の奥深くへ滑り落ちる。2階の曲がり角で管径が急激に狭まり、肋骨が圧迫されて息を吸うことすらできなくなった。翌朝、早番のコックがコンロに火をつけた時になってようやく異変が発覚した。",
            sync: {
              label: "歴史同期率 100%",
              note: "夜間に単独で狭い業務用厨房の排気ダクトへ侵入し、引っかかって身動きが取れず窒息した。"
            },
            fact: "夜間に単独で狭い業務用厨房の排気ダクトへ侵入し、引っかかって身動きが取れず窒息した。",
            science: "下へ行くほど細くなる金属煙突では、息を吐くたびに体が1センチずつ奥へ沈み込んでいく。"
          }
        }
      }
    },
    "p07_roof_sofa": {
      en: {
        location: "Expressway On-Ramp · Sedan Roof",
        tarot: {
          prophecy: "\"Anyone who mounts a sail on their car roof soon learns just how gusty the highway is.\"",
          upright: "Prudent Survival",
          reversed: "Penny-Wise Airlift"
        },
        nodes: {
          step1: {
            title: "Free Secondhand Sofa at the Curb",
            desc: "The seller says this nearly new leather loveseat is free if you haul it off within thirty minutes, and hiring a moving van costs a small fortune. Your friend grins: just heave it onto the sedan roof, each of you reaches an arm out the side windows to pin the armrests, and it's only ten kilometers home.",
            caption: "Neighborhood curb · Two-seater sofa perched on a bare sedan roof",
            choices: [
              "Pat the slick, rackless roof metal and immediately book a cargo van: 'Wrecking a car over a delivery fee is terrible math'",
              "Heave the sofa onto the roof, hold it down, and creep out of the alley at low speed to test the balance"
            ]
          },
          step2: {
            title: "Crosswind Hitting the Elevated On-Ramp",
            desc: "As the car merges onto the expressway ramp accelerating toward 70 km/h, a sharp crosswind catches the sofa like a giant kite, lifting it off the roof and nearly yanking your outstretched arm out of its socket.",
            caption: "Expressway ramp · Roof sofa drifting sideways under wind pressure",
            choices: [
              "The second the crosswind lifts the sofa, yell 'Pull over! We are not selling magic carpets—get it down!'",
              "Lean half a shoulder out the window to pin the sofa base and shout at the driver to speed up and get home faster"
            ]
          }
        },
        endings: {
          "#215": {
            title: "Saw No Roof Rack, Gave Up on Hauling It Yourself, and Hired a Delivery Van",
            outcome: "One pat on the slick, rackless roof and you tap open a delivery app: 'Saving a delivery fee by totaling the hood is peak bad accounting.' Money well spent.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Realized a smooth car roof couldn't secure a two-seater sofa and paid for a cargo van instead."
            },
            fact: "Realized a smooth car roof couldn't secure a two-seater sofa and paid for a cargo van instead.",
            science: "Whatever you save on movers will never cover the pileup caused by a sofa launching off your roof on the highway."
          },
          "#216": {
            title: "Felt the Sofa Shift at 30 km/h and Pulled Over Immediately to Unload",
            outcome: "The instant the wind lifts a corner of the couch, you yell 'Pull over! This isn't Aladdin!' You get to the shoulder and unload before the sofa earns its pilot's license.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Felt the roof sofa shifting in the wind and immediately pulled over to unload and call for proper transport."
            },
            fact: "Felt the roof sofa shifting in the wind and immediately pulled over to unload and call for proper transport.",
            science: "A two-square-meter sofa strapped loosely to a car roof is just a kite waiting for a headwind."
          },
          "#217": {
            title: "Held a Sofa on a Car Roof by Hand to Save Moving Costs and Was Flung Into Traffic",
            outcome: "Determined to beat sunset and skip the delivery fee, you lean out the window gripping the sofa edge and urge the driver onto the expressway. Past 70 km/h, the airflow rips the entire couch—and you with it—straight off the roof into the fast lane.",
            sync: {
              label: "100% Historical Sync",
              note: "Placed an unsecured sofa on a car roof and drove at high speed with passengers holding it by hand."
            },
            fact: "Placed an unsecured sofa on a car roof and drove at high speed with passengers holding it by hand.",
            science: "Against 70 km/h wind pressure, human arm strength couldn't hold down a throw pillow, let alone a loveseat."
          }
        }
      },
      ja: {
        location: "バイパスのランプウェイ・乗用車のルーフ",
        tarot: {
          prophecy: "「車の屋根に帆を張る者は、道路にどれほど突風が吹いているかを思い知ることになる。」",
          upright: "慎重回避",
          reversed: "小銭の代償"
        },
        nodes: {
          step1: {
            title: "団地前のタダ同然の中古ソファ",
            desc: "売り主は「30分以内に引き取るならこの美品の革張りソファをタダでやる」と言い、軽トラを頼むと数千円はかかる。友人は「乗用車の屋根に載せて左右の窓から腕を出して肘掛けを押さえれば、家まで10キロなんてすぐだ」と笑う。",
            caption: "路地裏・ルーフレールのない乗用車の屋根に載せられた二人掛けソファ",
            choices: [
              "ツルツルの屋根を撫でて即座に配送車を呼ぶ「数千円をケチって車を大破させるのは割に合わない」",
              "とりあえずソファを屋根に載せて押さえ、路地を低速で走って安定するか試してみる"
            ]
          },
          step2: {
            title: "高架ランプで正面から受ける横風",
            desc: "高架の合流路に入り時速70キロへ加速しようとした瞬間、強い横風が吹き抜けてソファ全体が巨大な凧のようにふわっと浮き上がり、窓から伸ばした腕が脱臼しそうになる。",
            caption: "高架ランプ・風圧で左右にふらつく屋根上のソファ",
            choices: [
              "ソファが風で浮いた瞬間に「停まれ！空飛ぶ絨毯を売ってるんじゃない、降ろせ！」と叫ぶ",
              "窓から半身を乗り出してソファの底を死守し、早く家に着くようスピードを上げろと叫ぶ"
            ]
          }
        },
        endings: {
          "#215": {
            title: "屋根にキャリアがないのを見て無理載せを諦め、配送業者を手配した",
            outcome: "キャリアのないツルツルの鉄板を撫で回し、すぐさま配送アプリを開く。「数千円ケチってボンネットを潰すのは計算が合わない」と金で安全を買った。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "滑らかな車の屋根では二人掛けソファを固定できないと悟り、有料の軽トラックを呼んだ。"
            },
            fact: "滑らかな車の屋根では二人掛けソファを固定できないと悟り、有料の軽トラックを呼んだ。",
            science: "浮かせた引っ越し代で、高速道路に飛び出したソファが引き起こす玉突き事故の賠償金を払うことは永遠にできない。"
          },
          "#216": {
            title: "時速30キロでソファが傾き始めたのを感じ、慌てて路肩に停めて降ろした",
            outcome: "横風でソファが浮き上がったその秒で「停まれ！魔法の絨毯ごっこは終わりだ！」と叫び、バイパスで離陸する前に路肩へ寄せて無事荷降ろしした。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "風圧で屋根上のソファがふらつくのを感じ、即座に路肩へ停車して応援を呼んだ。"
            },
            fact: "風圧で屋根上のソファがふらつくのを感じ、即座に路肩へ停車して応援を呼んだ。",
            science: "屋根の上に載せた面積2平方メートル超のソファは、向かい風を待つだけの巨大な凧である。"
          },
          "#217": {
            title: "運送費を浮かそうと車の屋根にソファを載せて手で押さえ、吹き飛んで横転",
            outcome: "日没前に運賃を浮かそうと、窓から身を乗り出してソファの縁を必死に押さえつけながらバイパスへ突入する。時速70キロを超えた瞬間、強烈な気流がソファごと体を屋根から剥ぎ取り、追い越し車線へと叩きつけた。",
            sync: {
              label: "歴史同期率 100%",
              note: "確実な固定をせず屋根に大型ソファを載せ、同乗者が手で押さえたまま高速走行した。"
            },
            fact: "確実な固定をせず屋根に大型ソファを載せ、同乗者が手で押さえたまま高速走行した。",
            science: "時速70キロの風圧の前では、人間の腕力など枕ひとつ押さえ込むことすらできない。"
          }
        }
      }
    },
    "p08_scrap_boat": {
      en: {
        location: "Old Harbor Canal · Unpowered Aluminum Dinghy",
        tarot: {
          prophecy: "\"Water never cares how much the treasure on your back is worth—it only counts the weight.\"",
          upright: "Prudent Survival",
          reversed: "Overloaded Hull"
        },
        nodes: {
          step1: {
            title: "Abandoned Pier Stacked with Scrap Iron",
            desc: "At the derelict factory across the canal, you found a free motherlode of heavy cast-iron gears and thick steel pipe—easily worth a small fortune at the scrapyard. After hauling half a ton into your tiny aluminum boat, the gunwale sits just six centimeters above the waterline, and the heaviest motors are still on the dock.",
            caption: "Old harbor bank · Tiny boat loaded almost flush with the water",
            choices: [
              "Eye that six-centimeter freeboard and kick the heavy cast iron back onto the dock: 'Making less beats learning to scuba dive'",
              "Tuck the last heavy gears into the bow for ballast and paddle off the pier to test the balance"
            ]
          },
          step2: {
            title: "First Small Wake Over the Gunwale",
            desc: "Wobbling ten meters out from shore, a tiny wake from a passing skiff washes effortlessly over your near-submerged gunwale. Freezing canal water immediately floods around your ankles.",
            caption: "Mid-channel · A minor wave pouring straight into the hull",
            choices: [
              "The second water spills in, shove every scrap chunk overboard: 'River gods, please accept this generous offering of pig iron!'",
              "Hug the iron gears tight and scoop water out with your bare hands, determined to tough it out to the far bank"
            ]
          }
        },
        endings: {
          "#218": {
            title: "Saw the Waterline Kissing the Gunwale and Unloaded the Extra Steel Back Ashore",
            outcome: "Staring at six centimeters of freeboard, you reluctantly boot the heaviest blocks back onto the pier: 'Half the profit beats zero oxygen.' You make two dry trips and cash in safely.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Recognized the small boat was at its load limit, resisted greed, and ferried the scrap in two trips."
            },
            fact: "Recognized the small boat was at its load limit, resisted greed, and ferried the scrap in two trips.",
            science: "A boat's buoyancy does not grant bonus capacity just because the scrap iron was free."
          },
          "#219": {
            title: "Dumped All the Scrap the Moment the Stern Took Water and Swam Back to the Shallows",
            outcome: "As river water pours over the rim, you frantically heave the iron overboard: 'Consider this scrap metal a tax-deductible donation to the river!' Abandoning ship, you swim sheepishly back to the shallows.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Decisively ditched the cargo and abandoned ship when waves crested the gunwale, swimming ashore."
            },
            fact: "Decisively ditched the cargo and abandoned ship when waves crested the gunwale, swimming ashore.",
            science: "Once a boat packed with dense metal starts taking on water, going from floating to the riverbed rarely takes ten seconds."
          },
          "#220": {
            title: "Overloaded a Small Boat with Free Scrap Iron, Capsized Mid-Channel, and Drowned",
            outcome: "To save yourself a second trip, you wedge the final heavy cast-iron gears into the hull and lean on the teetering pile to keep trim. Mid-channel, a gentle side wake tips the balance—the dinghy rolls and drags you straight down into the silt with hundreds of kilos of iron.",
            sync: {
              label: "100% Historical Sync",
              note: "Severely overloaded a small boat with scrap metal, causing it to capsize and sink mid-river."
            },
            fact: "Severely overloaded a small boat with scrap metal, causing it to capsize and sink mid-river.",
            science: "Try to carry every ounce of free weight in one go, and that weight will gladly carry you to the bottom."
          }
        }
      },
      ja: {
        location: "旧港の運河・無動力の小型アルミボート",
        tarot: {
          prophecy: "「水は背負った宝の値段など気にしない。ただ重さだけを正確に計算する。」",
          upright: "慎重回避",
          reversed: "過積載沈没"
        },
        nodes: {
          step1: {
            title: "廃鉄が山積みの廃埠頭",
            desc: "対岸の廃工場でタダの鋳鉄ギアや肉厚の鋼管を大量に発見。スクラップ屋に売れば数万円にはなる。アルミボートに半日かけて積み込んだ結果、喫水はすでに水面すれすれの残り6センチ。岸にはまだ一番重いモーター類が残っている。",
            caption: "旧港の岸辺・水面ギリギリまで沈み込んだ小型ボート",
            choices: [
              "水面まであと6センチの船縁を見て、重い鋳鉄を岸へ蹴り戻す「儲けが減っても素潜りするよりはマシだ」",
              "最後の鋳鉄塊を船首に押し込んでバランスを取り、まずは岸を離れて安定を確かめる"
            ]
          },
          step2: {
            title: "船縁を越えた最初のさざ波",
            desc: "岸から十数メートルほどふらふら漕ぎ出したところで、近くを通った小舟の小さな引き波が水面とほぼ同じ高さの船縁をあっさり乗り越え、冷たい川の水が一気に足元へ流れ込んだ。",
            caption: "運河の中央・わずかな波がそのまま船内へ流入",
            choices: [
              "水が入った瞬間に鉄塊を片っ端から川へ突き落とす「龍神様、この廃鉄一式は私からの奉納品です！」",
              "鋳鉄を抱え込んだまま手で船底の水を掻き出し、意地でも対岸まで漕ぎ切ろうとする"
            ]
          }
        },
        endings: {
          "#218": {
            title: "喫水線が船縁に迫っているのを見て、拾いすぎた鋼板をすべて岸へ降ろした",
            outcome: "水面まで残り6センチの喫水を見て、泣く泣く大型鋳鉄を岸辺へ蹴り戻す。「儲けを減らして潜水回避」と2往復に分けて無事に帰港した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "ボートの積載限界を悟って欲張らず、複数回に分けて運搬することにした。"
            },
            fact: "ボートの積載限界を悟って欲張らず、複数回に分けて運搬することにした。",
            science: "タダで拾ってきた鉄だからといって、船の浮力が自動的に数百キロおまけしてくれるわけではない。"
          },
          "#219": {
            title: "船尾が浸水し始めた瞬間にすべての廃鉄を捨て、浅瀬へ泳ぎ着いた",
            outcome: "水が船内に流れ込んだ瞬間、鉄屑を狂ったように川へ放り投げる。「龍神様、この金物は献上品でございます！」荷を捨てて飛び込み、命からがら浅瀬へ泳ぎ着いた。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "波が船縁を越えた時点で即座に荷を捨てて脱出し、岸まで泳ぎ切った。"
            },
            fact: "波が船縁を越えた時点で即座に荷を捨てて脱出し、岸まで泳ぎ切った。",
            science: "重金属を満載した小舟がひとたび浸水を始めれば、沈底まで10秒とかからない。"
          },
          "#220": {
            title: "タダの廃鉄を小舟に詰め込みすぎて沈没し、脱出できず溺死",
            outcome: "もう一往復する手間を惜しみ、最後の重い鋳鉄ギアまで船内に押し込んで鉄の山を手で押さえながらバランスを取る。川の中央で横波を受けた瞬間、船体は一気に転覆し、数百キロの廃鉄ごと深いヘドロの底へ引きずり込まれた。",
            sync: {
              label: "歴史同期率 100%",
              note: "廃金属を大幅に過積載した小型ボートが川の中央で転覆・沈没した。"
            },
            fact: "廃金属を大幅に過積載した小型ボートが川の中央で転覆・沈没した。",
            science: "タダの重さを一度に全部持ち帰ろうとすれば、最後にはその重さに川の底へ連れて行かれる。"
          }
        }
      }
    },
    "p10_tank_valve": {
      en: {
        location: "Abandoned Chemical Plant · Outdoor Old Storage Tank",
        tarot: {
          prophecy: "\"The brightest piece of metal in an abandoned yard is often guarding a sleeping breath.\"",
          upright: "Prudent Survival",
          reversed: "Sealed Poison"
        },
        nodes: {
          step1: {
            title: "Overgrown Tank Yard of a Dead Factory",
            desc: "This shuttered chemical plant is completely deserted, and the base of a huge iron tank sports several chunky brass valves worth a tidy sum at the scrapyard. Wrench in hand, you climb the steel ladder and sweep your flashlight past a faded yellow hazard placard on the drum.",
            caption: "Derelict plant · Shiny brass valve bolted to a weathered tank",
            choices: [
              "Spot the yellow skull placard in the flashlight beam and holster your wrench: 'Leaving this brass prize for braver lungs'",
              "Figure a plant closed this long must be bone-dry, and test a bolt with half a turn of the wrench"
            ]
          },
          step2: {
            title: "Pungent Mist Hissing from the Flange Gap",
            desc: "Half a turn loose, the flange joint suddenly lets out a sharp pressurized hiss. A lung-searing plume of yellowish-green acid vapor blasts straight into your face, bringing instant tears to your eyes.",
            caption: "Ladder platform · Pale yellow gas hissing sharply from the valve seam",
            choices: [
              "Hold your breath at the first yellow-green hiss, drop the wrench, and sprint out the gate: 'Definitely not scrap metal!'",
              "Pull your T-shirt collar over your nose and mouth and crank the last two bolts off to take the valve"
            ]
          }
        },
        endings: {
          "#221": {
            title: "Spotted the Corroded Skull Hazard Label and Climbed Down Empty-Handed",
            outcome: "Once your beam hits the yellow skull placard, you quietly tuck the wrench back in your belt: 'Let someone with spare lungs claim that brass.' You hop the fence empty-handed.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Identified the residual chemical warning placard on the tank and abandoned stealing the brass valve."
            },
            fact: "Identified the residual chemical warning placard on the tank and abandoned stealing the brass valve.",
            science: "The deadliest things in an abandoned plant are the forgotten tanks that nobody bothered to depressurize."
          },
          "#222": {
            title: "Caught a Whiff of Acrid Chlorine Gas, Held Your Breath, and Sprinted Down the Ladder",
            outcome: "The instant yellowish-green vapor hisses out the seam, you hold your breath, ditch the wrench, and set a personal best to the front gate: 'Not scrap, definitely not scrap!' Three seconds faster than asphyxiation.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Detected residual pressurized gas leaking from the pipe and fled upwind immediately."
            },
            fact: "Detected residual pressurized gas leaking from the pipe and fled upwind immediately.",
            science: "Toxic gas sealed inside metal piping doesn't evaporate just because the factory went bankrupt."
          },
          "#223": {
            title: "Unbolted a Pressurized Tank Valve at a Derelict Plant and Was Overcome by Toxic Gas",
            outcome: "Thinking of the cash value of that heavy brass valve, you put all your weight into unscrewing the last rusted bolts. Under residual pressure, the valve body blows clean off—and a dense cloud of chlorine and hydrogen sulfide engulfs the entire ladder platform.",
            sync: {
              label: "100% Historical Sync",
              note: "Forcibly unbolted a brass valve on a pressurized derelict chemical tank, releasing a lethal gas jet."
            },
            fact: "Forcibly unbolted a brass valve on a pressurized derelict chemical tank, releasing a lethal gas jet.",
            science: "You thought you were unbolting scrap brass; you were actually removing the last cork holding back poison."
          }
        }
      },
      ja: {
        location: "廃業した化学工場・屋外の老朽貯蔵タンク",
        tarot: {
          prophecy: "「荒れ果てた庭で最も輝く金属は、しばしば眠れる毒息の番人である。」",
          upright: "慎重回避",
          reversed: "封じられた毒"
        },
        nodes: {
          step1: {
            title: "雑草に埋もれた化学工場のタンク群",
            desc: "何年も前に倒産した古い化学工場には誰もおらず、巨大タンクの底部には立派な真鍮製バルブがいくつも付いている。外してスクラップ屋に売れば数万円にはなる。レンチを手に鉄梯子を登ると、懐中電灯がタンク胴体の色褪せた黄色い危険標識を照らした。",
            caption: "廃工場・錆びたタンクに輝く真鍮製の大型バルブ",
            choices: [
              "懐中電灯がドクロの黄色標識を照らした瞬間、そっとレンチを腰に差す「この銅バルブは毒に強い勇者に譲ろう」",
              "こんなに長く閉鎖されているのだから中身は空だろうと踏み、まずレンチでボルトを半回転だけ緩めて様子を見る"
            ]
          },
          step2: {
            title: "フランジの隙間から噴き出す刺激臭の霧",
            desc: "ボルトを半回転緩めた途端、接合部から「シューッ」と高圧のガス漏れ音が響き、鼻と喉を焼く黄緑色の酸性の霧が顔面へ吹き付けて、一瞬で涙が止まらなくなる。",
            caption: "鉄梯子の踊り場・バルブの隙間からシューッと噴き出す淡黄色の刺激性ガス",
            choices: [
              "黄緑の酸霧が噴き出した瞬間に息を止め、レンチを投げ捨てて正門へ全力疾走する「これはスクラップじゃない！」",
              "Tシャツを引っ張り上げて口鼻を覆い、最後のボルト2本を一気に外してバルブを奪い取る"
            ]
          }
        },
        endings: {
          "#221": {
            title: "懐中電灯に浮かんだ腐食した猛毒ドクロ標識を見て、即座にレンチを収めて撤退した",
            outcome: "タンクのドクロ標識を照らし出した瞬間、黙ってレンチをベルトに戻す。「この真鍮は毒耐性のある勇者に任せた」と手ぶらで塀を乗り越えて撤収した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "タンクに残る化学物質の警告標識を識別し、真鍮バルブの窃取を断念した。"
            },
            fact: "タンクに残る化学物質の警告標識を識別し、真鍮バルブの窃取を断念した。",
            science: "廃工場で最も危険なのは、誰も管理しなくなったまま中に圧力を封じ込めた古い貯蔵タンクである。"
          },
          "#222": {
            title: "鼻を刺す塩素の酸臭を嗅いだ瞬間、息を止めて鉄梯子を飛び降り猛ダッシュした",
            outcome: "フランジの隙間から黄緑の霧が噴き出した瞬間に息を止め、レンチを捨てて正門へ100メートル走。「スクラップどころの騒ぎじゃない！」3秒早く逃げたおかげで窒息を免れた。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "配管内に残留高圧ガスが漏れているのを察知し、即座に風上へ逃走した。"
            },
            fact: "配管内に残留高圧ガスが漏れているのを察知し、即座に風上へ逃走した。",
            science: "密閉された金属配管の中の毒ガスは、工場が倒産したからといって勝手に揮発して消えてはくれない。"
          },
          "#223": {
            title: "廃工場の放置タンクからバルブを盗み出そうとして高圧毒ガスを浴び、その場で窒息死",
            outcome: "ずっしり重い真鍮バルブの換金額を思い浮かべ、渾身の力で最後の錆びたボルトを回し切る。残留圧力に押し出されたバルブ本体が吹き飛び、濃厚な塩素と硫化水素のガス塊が鉄梯子の踊り場を一瞬で飲み込んだ。",
            sync: {
              label: "歴史同期率 100%",
              note: "廃業化学工場の加圧された貯蔵タンクから真鍮バルブを強引に取り外し、猛毒ガスを噴出させた。"
            },
            fact: "廃業化学工場の加圧された貯蔵タンクから真鍮バルブを強引に取り外し、猛毒ガスを噴出させた。",
            science: "自分が外したのはただの廃金属だと思っていたかもしれないが、実際には毒ガスを閉じ込めていた最後の栓だった。"
          }
        }
      }
    },
    "p11_gas_bag": {
      en: {
        location: "Self-Serve Gas Station · Pre-Hike Bargain Night",
        tarot: {
          prophecy: "\"Whoever packs fire into thin plastic just to shave a few cents won't survive a single bump.\"",
          upright: "Prudent Survival",
          reversed: "Flame in a Grocery Bag"
        },
        nodes: {
          step1: {
            title: "Beside the Midnight Self-Serve Pump",
            desc: "Gas prices jump sharply tomorrow, so after topping off your car you want to hoard another twenty liters. Rummaging through the trunk turns up no jerrycan—only two flimsy white grocery bags from your last supermarket run. The station shop sells approved red cans right next door, though.",
            caption: "Self-serve station · Only thin supermarket plastic bags in hand",
            choices: [
              "Sigh at the flimsy grocery bags and walk inside to buy a proper red gas can: 'Can't exactly haul bombs in produce bags'",
              "Double-thick shopping bags knotted tight won't leak—it's only a 5-minute drive home to your jerrycan"
            ]
          },
          step2: {
            title: "Heavy Gasoline Fumes Filling the Cabin",
            desc: "Two hundred meters down the road, dizzying gasoline vapor pours through the AC vents. Glancing in the rearview, you suspect the bags in the trunk are already weeping fuel onto the carpet—and your hand drifts out of habit toward your lighter.",
            caption: "On the road · Pungent fuel fumes and sloshing from the trunk",
            choices: [
              "Pull over immediately at the smell, kill the engine, throw every door open, and bury the lighter deep in your pocket",
              "Crack the driver's window for a breeze, light up a smoke out of habit, and keep driving onto the overpass"
            ]
          }
        },
        endings: {
          "#224": {
            title: "Bought an Approved Red Gas Can at the Station Instead of Pinching Pennies",
            outcome: "Taking one look at the paper-thin grocery bags, you sigh and buy a certified red jerrycan: 'No way I'm taking grocery-bag bombs onto the highway.'",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Heeded the warning and refused to fill thin plastic shopping bags with gasoline."
            },
            fact: "Heeded the warning and refused to fill thin plastic shopping bags with gasoline.",
            science: "Gasoline is a powerful organic solvent—it can soften, dissolve, or leak right through thin grocery plastic in minutes."
          },
          "#225": {
            title: "Noticed the Bags Leaking, Pulled Over Immediately, and Kept the Lighter Pocketed",
            outcome: "As soon as the cabin fills with fumes, you pull over, kill the ignition, fling every door open, and banish your lighter to your pocket: 'Ruined trunk carpet beats a flaming car.'",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Pulled over before vapor reached explosive concentration, opened all doors to ventilate, and safely disposed of the bags."
            },
            fact: "Pulled over before vapor reached explosive concentration, opened all doors to ventilate, and safely disposed of the bags.",
            science: "A trunk battery, taillight wiring, or a single static spark is more than enough to ignite a cabin full of gas vapor."
          },
          "#226": {
            title: "Filled Thin Grocery Bags with Gasoline in the Trunk and Blew Up the Car via Static",
            outcome: "Determined to beat tomorrow's price hike, you stack four filled supermarket bags in the trunk and head onto the overpass. Vapor from the weeping, chafed bags saturates the interior—and the instant you hit a power window switch or flick a lighter, the sedan erupts into a rolling fireball.",
            sync: {
              label: "100% Historical Sync",
              note: "Carried large quantities of gasoline in thin plastic bags inside a closed trunk, igniting via leakage and static spark."
            },
            fact: "Carried large quantities of gasoline in thin plastic bags inside a closed trunk, igniting via leakage and static spark.",
            science: "Using uncertified shopping bags as a fuel tank turns your own car into a rolling fuel-air bomb waiting for a spark."
          }
        }
      },
      ja: {
        location: "セルフガソリンスタンド・値上げ前夜の駆け込み給油",
        tarot: {
          prophecy: "「わずかな差額のために薄袋へ火を詰める者は、車の揺れすら耐えられない。」",
          upright: "慎重回避",
          reversed: "薄袋の火種"
        },
        nodes: {
          step1: {
            title: "深夜のセルフ給油機の前",
            desc: "明晩からガソリンが大幅値上げされる。愛車を満タンにしたあと、さらに20リットル買いだめしたいが、トランクを探しても携行缶がなく、あるのは買い物帰りの薄い白いレジ袋だけ。売店に行けば正規の赤い携行缶が売っているが、小銭を払うのが惜しい。",
            caption: "セルフスタンド・手元にあるのはスーパーの薄いレジ袋だけ",
            choices: [
              "ペラペラの白いレジ袋を見てため息をつき、正規の赤い携行缶を買いに行く「まさか買い物袋で爆弾を運ぶわけにはいかない」",
              "厚手のレジ袋を二重にして固く結べば漏れない。家まで車で5分、着いたら携行缶に移せばいい"
            ]
          },
          step2: {
            title: "車室内に充満する強烈なガソリン臭",
            desc: "200メートルほど走っただけで、エアコンの風に乗って頭がクラクラするほどのガソリン蒸気が車内へ流れ込んできた。バックミラー越しにもトランクの袋が破れてカーペットに滲み出している気配があり、しかも手は癖でライターへ伸びている。",
            caption: "走行中の道路・トランクから漂う強烈な油気と水音",
            choices: [
              "車内のガソリン臭に気づいた瞬間に路肩へ停めてエンジンを切り、全ドアを開けて換気し、タバコとライターをポケットの奥へしまう",
              "運転席の窓を少し開けて風を通し、いつもの癖でタバコに火をつけてそのまま高架橋へ上る"
            ]
          }
        },
        endings: {
          "#224": {
            title: "スタンド横で正規の赤い防爆携行缶を購入し、小銭をケチるのをやめた",
            outcome: "薄いスーパーのレジ袋を見て深くため息をつき、正規の赤い携行缶を購入。「買い物袋に爆弾を詰めて高架橋を走るわけにはいかないからな」",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "店員の制止を受け入れ、薄いレジ袋でガソリンを持ち帰るのを断念した。"
            },
            fact: "店員の制止を受け入れ、薄いレジ袋でガソリンを持ち帰るのを断念した。",
            science: "ガソリンは極めて強力な有機溶剤であり、普通の薄いポリ袋など数分で溶かし破ってトランク中を水浸しにする。"
          },
          "#225": {
            title: "袋の底から漏れているのに気づいて即座に路肩へ停車し、喫煙も窓開けも控えた",
            outcome: "車内の強烈なガソリン臭に気づいた瞬間に路肩へ停めてエンジン停止、ドアを全開にして飛び出しライターを遠くへ。「カーペットが臭くなる方が車ごと火球になるよりマシだ」",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "油気が車内に充満する前に素早く停車して全ドアを開放・換気し、適切に処理した。"
            },
            fact: "油気が車内に充満する前に素早く停車して全ドアを開放・換気し、適切に処理した。",
            science: "トランク内のバッテリーやテールランプの配線、あるいはわずかな静電気の火花ひとつで、車室内のガソリン蒸気は一斉に引火する。"
          },
          "#226": {
            title: "スーパーの薄いレジ袋にガソリンを詰めてトランクへ積み、静電気で車両ごと爆破",
            outcome: "値上げ前に20リットルでも安く買いだめしようと、スーパーのレジ袋4つにガソリンを並々詰めてトランクへ並べ、高架橋へ駆け上がる。擦れて破れた袋から漏れた蒸気が車室を満たし、パワーウィンドウかライターに触れたその瞬間、車は橋の上で走る火球と化した。",
            sync: {
              label: "歴史同期率 100%",
              note: "薄いポリ袋に大量のガソリンを入れて密閉トランクに積み走行し、漏洩と静電気で発火した。"
            },
            fact: "薄いポリ袋に大量のガソリンを入れて密閉トランクに積み走行し、漏洩と静電気で発火した。",
            science: "漏洩防止認証のないレジ袋を燃料タンク代わりにするのは、静電気ひとつで点火する燃料缶の中に自ら座るようなものである。"
          }
        }
      }
    },
    "p13_train_jump_fare": {
      en: {
        location: "Suburban Express Train · Manual Emergency Door",
        tarot: {
          prophecy: "\"Whoever refuses to pay the station for a ticket often ends up paying the gravel bed with every bone.\"",
          upright: "Prudent Survival",
          reversed: "Hasty Bailout"
        },
        nodes: {
          step1: {
            title: "Aisle Leading to the Vestibule Door",
            desc: "You boarded the regional express without a cent, and the ticket inspector has already reached the doorway of the next car. Your equally broke friend drags you into the vestibule and hisses: 'We're passing a soft grassy slope soon—pull the manual release and jump before he checks us, and we dodge the fine!'",
            caption: "Express train · Ticket inspector stepping in from the next car",
            choices: [
              "Crack the door, glance at the gravel blurring past at 80 km/h, and salute the conductor: 'I'll take the fine, sir!'",
              "Pop the emergency release and slide the door open a crack to check the airflow and grass outside"
            ]
          },
          step2: {
            title: "Gale-Force Wind on the Door Steps",
            desc: "Halfway open, the 80 km/h slipstream slaps your face like a brick wall, and the trackside ballast blurs into a solid gray river. Behind you, the inspector spots the open door and shouts 'Don't jump!' while your buddy urges you to leap.",
            caption: "Door open · 80 km/h wind blasting straight into your face",
            choices: [
              "Get slapped awake by the gale the second the door opens, slide it shut, and raise both hands: 'Officer, write me up!'",
              "Bend your knees, tuck your head, and leap forward hoping to roll cleanly into the brush"
            ]
          }
        },
        endings: {
          "#227": {
            title: "Glanced at the Blurring Gravel Outside the Door and Paid the Conductor Instead",
            outcome: "One peek at the ballast zipping by at 80 km/h and you salute the conductor: 'That fine is the best bargain of my life—keeping both legs intact!'",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Saw the ground rushing past at 80 km/h and abandoned the idea of jumping off to evade fare."
            },
            fact: "Saw the ground rushing past at 80 km/h and abandoned the idea of jumping off to evade fare.",
            science: "A fare-evasion fine can be paid in installments; 80 km/h ground friction erases your luck in under a second."
          },
          "#228": {
            title: "Sobered Up Instantly by the Blast of Wind and Chose Arrest Over Jumping",
            outcome: "The 80 km/h wind slaps the bad idea straight out of your head. You slam the door shut with both hands up: 'Ticket me, please!' Physics turned you into a model citizen in one second.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Felt the real force of high-speed airflow upon opening the door and immediately closed it and returned inside."
            },
            fact: "Felt the real force of high-speed airflow upon opening the door and immediately closed it and returned inside.",
            science: "From inside a cozy train car, the countryside looks gentle—right up until you stick your foot out the door."
          },
          "#229": {
            title: "Jumped from an 80 km/h Train to Dodge a Ticket Check and Struck a Platform Pillar",
            outcome: "Seeing the inspector close in, you yank the emergency handle, flash your friend a thumbs-up, and leap off the vestibule steps at 80 km/h. Human legs cannot outrun 22 meters per second of forward momentum—you slam like a cannonball into a concrete trackside footing.",
            sync: {
              label: "100% Historical Sync",
              note: "Forced open a moving express train's door and jumped out at high speed to evade fare inspection."
            },
            fact: "Forced open a moving express train's door and jumped out at high speed to evade fare inspection.",
            science: "No matter how fast you pump your legs on landing, your body still carries every bit of the train's 80 km/h inertia."
          }
        }
      },
      ja: {
        location: "郊外快速列車の車内・手動非常ドア",
        tarot: {
          prophecy: "「駅へ切符代を払いたがらない者は、結局は全身の骨で砕石に支払うことになる。」",
          upright: "慎重回避",
          reversed: "無謀飛び降り"
        },
        nodes: {
          step1: {
            title: "乗降ドアへ続く通路",
            desc: "無一文で快速列車にこっそり乗り込んだところ、検札員がすでに隣の車両のドアまで来ている。同じく無賃乗車の友人が慌ててデッキへ引き込み、「もうすぐ柔らかい草むらの斜面を通るから、検札前に手動ドアを開けて飛び降りよう、罰金を払わずに済むぞ！」と囁く。",
            caption: "快速列車内・前の車両から検札員が近づいてくる",
            choices: [
              "ドアを開けて時速80キロで流れる砕石を一瞥し、車掌へ敬礼する「この罰金、謹んでお支払いします！」",
              "非常コックを引いてドアを少しだけ押し開け、外気の流れと草斜面を覗いてみる"
            ]
          },
          step2: {
            title: "暴風が顔面を叩くドアのステップ",
            desc: "ドアを半分開けた途端、時速80キロの暴風が壁のように顔面へ叩きつけられ、眼下の線路の砂利が灰色の滝のように流れ去る。後ろの検札員が異変に気づいて「跳ぶな！」と叫ぶ中、悪友が早く跳べと急かす。",
            caption: "開いたドア・時速80キロの暴風が正面から吹き荒れる",
            choices: [
              "ドアを開けた瞬間に暴風で一発ビンタされて目が覚め、素直にドアを閉めて両手を上げる「係員さん、精算お願いします！」",
              "両膝を軽く曲げて頭を抱え、前方へ飛び出して草むらへ華麗に転がり込む"
            ]
          }
        },
        endings: {
          "#227": {
            title: "ドアの隙間から飛び去る砕石をひと目見て、大人しく車掌へ精算を申し出た",
            outcome: "ドアの隙間から時速80キロの砕石を見下ろし、車掌に向かって敬礼。「この罰金、両足が揃ったままなら格安です！」と潔く補填した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "時速80キロで流れる地面の速度を見て、飛び降りてキセルを逃れる考えを捨てた。"
            },
            fact: "時速80キロで流れる地面の速度を見て、飛び降りてキセルを逃れる考えを捨てた。",
            science: "無賃乗車の罰金は分割ででも返せるが、時速80キロの地面との摩擦は1秒ですべての運を削り取る。"
          },
          "#228": {
            title: "風圧を顔に受けて一瞬で目が覚め、飛び降りるより警察行きを選んだ",
            outcome: "ドアを開けた瞬間に時速80キロの暴風から張り手を食らって覚醒。大人しくドアを閉めて両手を挙げ、「切符を買います！」と風圧のおかげで1秒で更生した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "ドアを開けた瞬間の高速気流が想像を絶する強さだったため、即座に閉めて席へ戻った。"
            },
            fact: "ドアを開けた瞬間の高速気流が想像を絶する強さだったため、即座に閉めて席へ戻った。",
            science: "車内から景色を眺めていると電車は優しく走っているように見える。ステップから足を外へ出すその瞬間までは。"
          },
          "#229": {
            title: "検札を逃れるため時速80キロの列車から飛び降り、ホームの柱に激突死",
            outcome: "検札員が迫るのを見て歯を食いしばり、非常コックを外して悪友へ合図を送り、時速80キロの列車ステップから前へ飛び出した。人間の両足が秒速22メートルの水平速度に追いつけるはずもなく、砲弾のように線路脇のコンクリート基礎へ叩きつけられた。",
            sync: {
              label: "歴史同期率 100%",
              note: "高速走行中の列車のドアを強引にこじ開け、検札を逃れるために飛び降りた。"
            },
            fact: "高速走行中の列車のドアを強引にこじ開け、検札を逃れるために飛び降りた。",
            science: "着地の瞬間にどれほど必死に足を動かしても、体には時速80キロの列車の慣性がそのまま残っている。"
          }
        }
      }
    },
    "p14_tide_park": {
      en: {
        location: "Coastal Bay Beach · Low-Tide Intertidal Flat",
        tarot: {
          prophecy: "\"Twice a day the ocean reclaims the land it lends, and it never sends a courtesy reminder.\"",
          upright: "Prudent Survival",
          reversed: "Tide-Blind Greed"
        },
        nodes: {
          step1: {
            title: "Wide Low-Tide Beach at Sunset",
            desc: "The harbor overnight lot charges a couple hundred bucks, while this exposed low-tide beach is wide, flat, and packed hard enough that your tires don't slip at all—there are even a few other cars with camp lights on. Your friend laughs that saving the parking fee buys two extra six-packs.",
            caption: "Coastal beach · Smooth, wide, free low-tide sand flat",
            choices: [
              "Point at the high seaweed wrack line and laugh: 'The ocean collects its overnight parking fee right here twice a day—let's pay the lot'",
              "Low-tide sand is packed hard as asphalt and the water is hundreds of meters out—two hours is plenty safe"
            ]
          },
          step2: {
            title: "Waves Slapping the Rocker Panels at 3 AM",
            desc: "At three in the morning, a freezing wave slaps the car door and jolts you out of a boozy sleep. Your tires are already sunk deep in tide-softened wet sand, and seawater is creeping inch by inch toward the tailpipe.",
            caption: "Midnight high tide · Freezing seawater halfway up the wheel rims",
            choices: [
              "Jolt awake to waves slapping the door, grab your wallet and phone, and wade ashore: 'Poseidon can borrow the car tonight'",
              "Lock the doors and mash the gas pedal trying to reverse out of the wet sand—no way you're losing this car"
            ]
          }
        },
        endings: {
          "#230": {
            title: "Checked the Seaweed Tide Line on the Sand and Paid the Overnight Lot Fee",
            outcome: "Pointing up at the wet seaweed wrack line, you grin: 'The ocean charges way steeper towing fees than the harbor lot.' You pay the parking fee and avoid buying a new car.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Noticed the wet sand and seaweed wrack height and decided against overnight parking on an unmanned beach."
            },
            fact: "Noticed the wet sand and seaweed wrack height and decided against overnight parking on an unmanned beach.",
            science: "The only reason a beach looks that flat and wide is because the ocean comes up twice a day to iron it smooth."
          },
          "#231": {
            title: "Tires Bogged in Wet Sand, Grabbed Your ID, and Waded Back to the Seawall",
            outcome: "Woken by cold surf knocking on your door, you snatch your wallet and phone and splash ashore: 'The sea king can take it for a spin tonight.' Watching your car flood hurts, but you're breathing.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Abandoned the vehicle and retreated to high ground as soon as incoming tidewater reached the wheels."
            },
            fact: "Abandoned the vehicle and retreated to high ground as soon as incoming tidewater reached the wheels.",
            science: "To dodge a cheap overnight parking fee, you end up shopping for a brand-new car."
          },
          "#232": {
            title: "Parked on a Low-Tide Beach to Save Fees, Slept Drunk Inside, and Drowned at High Tide",
            outcome: "After a few beers, you recline the seat on the beach and drift off, picturing a front-row sunrise. Silent incoming swells lift the tide past the doors and stall the exhaust; water pressure pins the electric doors shut and shorts the windows, until low tide reveals a seaweed-draped roof.",
            sync: {
              label: "100% Historical Sync",
              note: "Parked overnight in the intertidal zone and slept inside the vehicle, trapped by rising water pressure at high tide."
            },
            fact: "Parked overnight in the intertidal zone and slept inside the vehicle, trapped by rising water pressure at high tide.",
            science: "The rising tide never knocks on your window to wake you up—it just turns your sedan into an underwater iron coffin, inch by inch."
          }
        }
      },
      ja: {
        location: "湾岸の砂浜・干潮時の潮間帯",
        tarot: {
          prophecy: "「海は貸し出した土地を毎日二度取り戻す。事前の督促状など一度も送らずに。」",
          upright: "慎重回避",
          reversed: "潮忘れの欲"
        },
        nodes: {
          step1: {
            title: "夕暮れの広大な干潮砂浜",
            desc: "港の夜間駐車場は千円近く取るのに、干潮後のこの砂浜は広くて硬く締まっており、タイヤも全く滑らない。周囲にはランタンを灯した車も数台見える。友人は「駐車代を浮かせた分でビールをもう2パック買えるな」と笑う。",
            caption: "海岸の砂浜・平坦で広く無料の干潮砂地",
            choices: [
              "上の方にある海藻の満潮ラインを指差して笑う「海は毎日ここで駐車料金を徴収してるんだ、やっぱり駐車場に停めよう」",
              "干潮の砂浜はアスファルト並みに硬く、波打ち際まで数百メートルある。2時間くらい平気だ"
            ]
          },
          step2: {
            title: "午前3時、車底を叩く波しぶき",
            desc: "午前3時、ドアを叩く冷たい波の音でほろ酔いの眠りから叩き起こされる。タイヤはすでに満ち潮でふやけた濡れ砂に深く沈み込み、海水が一寸刻みでマフラーの高さまで迫っていた。",
            caption: "深夜の満潮・冷たい海水がホイールの半分まで浸水",
            choices: [
              "ドアを叩く波で飛び起き、財布とスマホだけ掴んで車を捨て、岸へ渡り切る「車は今夜だけ海の龍王にお貸ししよう」",
              "ドアを閉め切ってアクセルをベタ踏みし、泥砂からバックで脱出しようと粘る「この車を失うわけにはいかない」"
            ]
          }
        },
        endings: {
          "#230": {
            title: "砂浜の満潮ラインの痕跡を見て、大人しく駐車料金を支払った",
            outcome: "砂浜の高い位置に残る濡れた海藻のラインを指差し、「海は毎日ここでレッカー代を回収してるんだ、駐車場にしよう」とわずかな駐車代で新車購入を回避した。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "湿った砂と海藻ラインの高さに気づき、無人の砂浜への駐車を思いとどまった。"
            },
            fact: "湿った砂と海藻ラインの高さに気づき、無人の砂浜への駐車を思いとどまった。",
            science: "砂浜があれほど平らで広く見えるのは、毎日二度も海が満ちて綺麗に均しているからである。"
          },
          "#231": {
            title: "タイヤが濡れ砂に埋まって動かなくなり、貴重品だけ持って防波堤へ逃げた",
            outcome: "夜中に冷たい波がドアを叩く音で目が覚め、財布とスマホだけ掴んで浅瀬へ脱出。「今夜は海神様に試乗してもらおう」と愛車が水没するのを眺めつつ命だけは守った。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "満ち潮の海水がタイヤの下へ流れ込んだ時点で素早く車を放棄し、高台へ避難した。"
            },
            fact: "満ち潮の海水がタイヤの下へ流れ込んだ時点で素早く車を放棄し、高台へ避難した。",
            science: "わずかな駐車代を惜しんだ結果、数十万・数百万の新車を買う羽目になる。"
          },
          "#232": {
            title: "駐車代を浮かすため干潮の砂浜に停めて車中泊し、満潮の海水に呑まれて水死",
            outcome: "ビールを数本空けたあと、砂浜の車内でシートを倒し「明日の朝は車から日の出を見よう」と熟睡する。深夜の満ち潮が音もなく海面を押し上げ、マフラーが浸水してエンスト。水圧が電動ドアを押し付け、パワーウィンドウも沈黙した。干潮後に人々が見つけたのは、海藻に覆われた車の屋根だけだった。",
            sync: {
              label: "歴史同期率 100%",
              note: "夜間に潮間帯の砂浜へ車を停めて車内で熟睡し、満潮時にドアが開かず脱出不能となった。"
            },
            fact: "夜間に潮間帯の砂浜へ車を停めて車内で熟睡し、満潮時にドアが開かず脱出不能となった。",
            science: "満ち潮は車の窓をノックして起こしてはくれない。ただ一寸ずつ、車ごと海底の鉄の棺桶へと変えていくだけだ。"
          }
        }
      }
    },
    "p16_safe_bed": {
      en: {
        location: "Residential Bedroom · Queen Spring Mattress",
        tarot: {
          prophecy: "\"Carrying an unknown iron box into the softest nest, only to wake it with white-hot teeth.\"",
          upright: "Prudent Survival",
          reversed: "Pillow-Side Treasure Hunt"
        },
        nodes: {
          step1: {
            title: "Heavy Iron Box on the Master Bed",
            desc: "You scored a locked vintage steel safe cheap at a flea market, daydreaming of jewelry and gold coins inside. Kneeling on the hard floor hurts and makes a racket, so you heave the 50-kilo safe right onto your queen mattress and plug in an angle grinder to slice it open yourself.",
            caption: "Bedroom mattress · 50-kilo antique safe resting on the duvet",
            choices: [
              "Look at the mattress, then at the angle grinder: 'Bedtime sparks sound a little too romantic—let's haul this to the yard for a locksmith'",
              "Slip on safety goggles, thumb the grinder switch, and score a light test groove along the door hinge"
            ]
          },
          step2: {
            title: "First Shower of Sparks on the Comforter",
            desc: "The high-RPM cutting disc bites into steel and sprays a fan of orange sparks; the bedsheet edge immediately sends up a sharp whiff of charred cotton. From deep inside the safe comes a faint clink of metal canisters—yet the locking bolt is only millimeters from snapping.",
            caption: "Over the mattress · Angle grinder throwing bright orange sparks",
            choices: [
              "Yank the cord the instant the sheet smokes and smother it with a blanket: 'Turns out beds are not metal shops!'",
              "Dampen a towel beside it and keep grinding full-tilt until the door pops open"
            ]
          }
        },
        endings: {
          "#233": {
            title: "Aborted Grinding on the Mattress and Called a Master Locksmith Instead",
            outcome: "Glancing between the plush mattress and the spinning disc, you wise up: 'Fireworks in bed belong in movies, not sheet-metal work.' When a locksmith finally opens it, it's empty—at least your bedroom didn't go into orbit.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Recognized the fire risk of sparks on bedding, stopped, and hired a professional locksmith."
            },
            fact: "Recognized the fire risk of sparks on bedding, stopped, and hired a professional locksmith.",
            science: "Besides rusted receipts, mystery secondhand safes sometimes hold old ammunition the previous owner forgot to mention."
          },
          "#234": {
            title: "Smelled Scorched Cotton on the First Spark and Unplugged the Grinder to Put It Out",
            outcome: "The instant the sheet smokes, you yank the plug and smother the embers: 'Okay, zero welding in the bedroom!' A couple of blistered fingers beat detonating whatever old ammo was rattling inside.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Immediately cut power, extinguished the smoldering mattress edge, and abandoned cutting."
            },
            fact: "Immediately cut power, extinguished the smoldering mattress edge, and abandoned cutting.",
            science: "There is a very good reason every metal-cutting manual forbids working on top of a spring mattress."
          },
          "#235": {
            title: "Used an Angle Grinder on a Mystery Safe on Top of a Bed and Detonated Hidden Ammo",
            outcome: "Straddling your queen bed, you drive the screaming angle grinder along the safe's seam in a blizzard of sparks. White-hot slag drops straight through the cut—igniting a full box of shotgun shells and spare black powder left by the previous owner, turning the entire bed into an exploding inferno.",
            sync: {
              label: "100% Historical Sync",
              note: "Used an angle grinder on a sealed secondhand safe with unknown contents directly atop a bedroom mattress."
            },
            fact: "Used an angle grinder on a sealed secondhand safe with unknown contents directly atop a bedroom mattress.",
            science: "Never haul a mystery sealed steel box onto the bed you sleep in and attack it with a power saw."
          }
        }
      },
      ja: {
        location: "民家の寝室・ダブルサイズのスプリングマットレス",
        tarot: {
          prophecy: "「正体不明の鉄箱を最も柔らかな巣穴へ運び込み、最も灼熱の歯車で目覚めさせる。」",
          upright: "慎重回避",
          reversed: "枕元の宝探し"
        },
        nodes: {
          step1: {
            title: "寝室の大型ベッドに載せた重い鉄箱",
            desc: "フリーマーケットで暗証番号不明の古い鉄製金庫を安く買い、中には金銀財宝が詰まっているはずだと胸を躍らせる。床で叩くと騒音がうるさく膝も痛いので、50キロの鉄箱をダブルベッドのマットレスへ運び上げ、ディスクグラインダーを繋いで自力で切り開くことにした。",
            caption: "寝室のベッド・掛け布団の上に置かれた50キロの古い金庫",
            choices: [
              "マットレスとグラインダーを見比べて「ベッドの上の火花はロマンチックすぎる、庭へ運んで鍵屋を呼ぼう」と思い直す",
              "保護メガネをかけてスイッチを入れ、まずは蝶番の部分を軽くひと筋削ってみる"
            ]
          },
          step2: {
            title: "掛け布団に飛び散った最初の火花",
            desc: "高速回転する砥石が鋼板に食い込んだ瞬間、扇状の火花が噴き出し、シーツの端から即座に焦げ臭い煙が立ち上った。金庫の奥からは金属缶が擦れるような妙な音が微かに響いているが、カンヌキまであと数ミリで切れそうだ。",
            caption: "ベッドの上・グラインダーが撒き散らすオレンジ色の火花",
            choices: [
              "シーツが煙を上げた瞬間にコンセントを抜き、布団で叩いて消火する「やっぱりベッドの上で鉄工所ごっこは無理だ！」",
              "横にタオルを押し当ててガードしながら全力で切り続け、一気に扉をこじ開ける"
            ]
          }
        },
        endings: {
          "#233": {
            title: "寝室のベッド上でグラインダーを使うのを諦め、プロの鍵師に開錠を頼んだ",
            outcome: "ふかふかのマットレスとグラインダーを見比べ、「ベッドの火花は映画だけにしておこう」と庭で鍵屋を呼んだ。中身は空っぽだったが、少なくとも寝室を吹き飛ばさずに済んだ。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "ベッドの可燃性寝具と電鋸の火花リスクに気づいて手を止め、鍵屋を探した。"
            },
            fact: "ベッドの可燃性寝具と電鋸の火花リスクに気づいて手を止め、鍵屋を探した。",
            science: "出所不明の古い金庫には錆びた領収書だけでなく、前の持ち主が入れ忘れた実弾や火薬が残っていることがある。"
          },
          "#234": {
            title: "火花が出た瞬間にシーツの焦げる匂いに気づき、すぐプラグを抜いて消火した",
            outcome: "シーツが煙を出した瞬間にプラグを引き抜き、掛け布団で火を叩き消す。「ベッドで鍛冶屋は禁物だな！」軽い火傷で済み、中の古い弾薬を起爆させずに済んだ。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "最初の火花でマットレスの縁が焦げた瞬間に電源を落とし、消火して作業を中止した。"
            },
            fact: "最初の火花でマットレスの縁が焦げた瞬間に電源を落とし、消火して作業を中止した。",
            science: "あらゆる金属切断作業のマニュアルで「寝室のベッドの上で作業するな」と禁じられているのにはちゃんとした理由がある。"
          },
          "#235": {
            title: "中古金庫をベッドに載せて電動グラインダーで切断し、内部の古い弾薬を引火爆発させた",
            outcome: "ダブルベッドに跨がり、高速グラインダーを握りしめて中古金庫の側壁へ火花を散らしながら切り込む。灼熱の鉄屑が隙間から箱底へ落ちた瞬間――前の持ち主が置き忘れた猟銃の散弾と予備の黒色火薬に引火し、ベッドごと轟音とともに火の海へ沈んだ。",
            sync: {
              label: "歴史同期率 100%",
              note: "寝室のマットレスの上で、中身不明の密閉中古金庫をディスクグラインダーで切断した。"
            },
            fact: "寝室のマットレスの上で、中身不明の密閉中古金庫をディスクグラインダーで切断した。",
            science: "中に何が入っているか分からない密閉鉄箱を、自分が寝るベッドの上へ載せて電動カッターで切り開いてはならない。"
          }
        }
      }
    },
    "p19_drill_shell": {
      en: {
        location: "Eastern European Farmyard · Bench Vise",
        tarot: {
          prophecy: "\"Some ironware sleeping in the soil for decades welcomes a drill bit even less than gold coins do.\"",
          upright: "Prudent Survival",
          reversed: "Plowed-Up Thunder"
        },
        nodes: {
          step1: {
            title: "Heavy Iron Lump Plowed Up in the Field",
            desc: "While spring-plowing a deep furrow, you unearth a hefty cylindrical iron canister. Neighbors gather around, speculating it might hold wartime silver coins or buried jewelry, and urge you to drill a peephole with the shop drill on your workbench.",
            caption: "Farm workbench · Mud-caked metal cylinder clamped in a bench vise",
            choices: [
              "Brush off the mud, spot stabilizing fins, and back away with both hands raised: 'Since when do coin jars look like unexploded artillery?!'",
              "Carry the canister into the yard, clamp it in the bench vise, and tap it lightly with a small hammer to gauge thickness"
            ]
          },
          step2: {
            title: "Drill Bit Hovering Over the Brass Cap",
            desc: "Though the iron body is badly rusted, the tip reveals a threaded brass nose cap made of a completely different metal. Your neighbor excitedly holds the vise handle steady, urging you to lean into the drill and see what's inside.",
            caption: "Bench vise · High-speed drill bit aimed straight at the brass nose cap",
            choices: [
              "Realize that thick cast-iron casing looks suspiciously like an artillery shell and shut off the drill: 'Let the bomb squad get rich instead'",
              "Lean both hands onto the drill trigger and bore full-speed into the brass cap"
            ]
          }
        },
        endings: {
          "#236": {
            title: "Brushed Off Mud, Spotted Fins and Fuze Threads, and Called Police from Afar",
            outcome: "Wiping away the dirt reveals odd brass threads and tail fins. You throw both hands up and backpedal: 'Pretty sure gold coins don't come with stabilizing fins!' The bomb squad ropes off the field for the day.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Recognized the cylinder's artillery-shell features and halted all digging and tapping."
            },
            fact: "Recognized the cylinder's artillery-shell features and halted all digging and tapping.",
            science: "In farmland that once saw war, ninety-nine percent of sealed metal cylinders dug from the dirt are not treasure jars."
          },
          "#237": {
            title: "Tapped It Twice, Felt Something Off, and Quit Before Drilling",
            outcome: "Eyeing that thick cast-iron wall, you switch off the hand drill: 'I'll leave this lottery ticket for the EOD team.' The neighbors tease you for walking away from fortune—at least your yard is still in one piece.",
            sync: {
              label: "Historical Divergence: Safe Exit",
              note: "Sensed the weight and construction were wrong, abandoned destructive opening, and cleared the area."
            },
            fact: "Sensed the weight and construction were wrong, abandoned destructive opening, and cleared the area.",
            science: "A metal fuze rusted for half a century still keeps every bit of its factory-fresh temper around vibration and heat."
          },
          "#238": {
            title: "Drilled Into a Mystery Metal Cylinder Dug from a Field and Detonated an Old Shell",
            outcome: "Clamping the rusted cylinder tightly in the vise and picturing antique coins spilling out, you jam the spinning drill bit straight into the nose cone. The instant friction and heat breach the fuze housing, a seventy-year-old high-explosive artillery shell wakes up.",
            sync: {
              label: "100% Historical Sync",
              note: "Mistook a plowed-up wartime UXO for a buried treasure canister and drilled directly into it at high speed."
            },
            fact: "Mistook a plowed-up wartime UXO for a buried treasure canister and drilled directly into it at high speed.",
            science: "If an iron canister sits buried for seventy years without rusting through, whatever is inside welcomes a drill bit far less than gold."
          }
        }
      },
      ja: {
        location: "東欧の農家の庭先・万力付き作業台",
        tarot: {
          prophecy: "「土の中で数十年眠り続けた鉄器の中には、金貨以上にドリルの挨拶を嫌うものがある。」",
          upright: "慎重回避",
          reversed: "耕起の雷鳴"
        },
        nodes: {
          step1: {
            title: "畑を耕して掘り出した重い鉄の塊",
            desc: "春の耕起で深い溝からずっしり重い円筒形の鉄缶を掘り当てた。野次馬の近所連中が集まり、「戦時中に地主が埋めた銀貨や金細工が入っているかも」と囃し立て、作業台の大型電気ドリルで穴を開けて中身を見てみろと急かす。",
            caption: "農家の作業台・万力に挟まれた泥だらけの金属円筒",
            choices: [
              "泥を払って尾翼が見えた瞬間、両手を上げて後ずさる「この金貨缶、どう見ても不発砲弾にしか見えないんだが！」",
              "鉄缶を庭へ運んで作業台の万力に固定し、まずは小さな金槌で軽く叩いて厚みを確かめる"
            ]
          },
          step2: {
            title: "真鍮製のキャップにドリルを当てる直前",
            desc: "鉄の表面はひどく錆びているが、先端には本体と材質の違う真鍮製のネジ蓋が覗いている。隣人が興奮して万力のハンドルを押さえ、「早くドリルを押し込んで中身を見せろ」と急き立てる。",
            caption: "万力の上・先端の真鍮キャップに向けられた高速電気ドリル",
            choices: [
              "この分厚い鋳鉄の殻を見れば見るほど砲弾に思えてきて、ドリルを止める「一攫千金のチャンスは爆発物処理班に譲ろう」",
              "両手で電気ドリルを力いっぱい押し込み、真鍮のキャップへ全速力で穴を開ける"
            ]
          }
        },
        endings: {
          "#236": {
            title: "泥を拭って尾翼と信管のネジ山を見つけた瞬間に手を止め、離れて通報した",
            outcome: "泥を落とした途端に奇妙な真鍮のネジ山と尾翼が現れ、両手を挙げて後退。「金貨の壺に安定翼なんて付いているわけがない！」と爆発物処理班を呼び、畑を一日封鎖してもらった。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "円筒の外観が旧式砲弾の特徴に一致すると見抜き、掘り出しと打撃を中止した。"
            },
            fact: "円筒の外観が旧式砲弾の特徴に一致すると見抜き、掘り出しと打撃を中止した。",
            science: "かつて戦火を経験した農地では、土の下から出てくる密閉円筒の9割9分は金貨の壺ではない。"
          },
          "#237": {
            title: "軽く二度叩いて異様な重さと小銭の音のなさに気づき、即座に手を引いた",
            outcome: "分厚い鋳鉄の殻を見てやはり砲弾にしか見えず、手持ちドリルを停止。「お宝発掘の権利は処理班に進呈しよう」と近所に笑われつつも、庭を吹き飛ばさずに済んだ。",
            sync: {
              label: "歴史分岐（安全生還）",
              note: "重さと構造に違和感を覚え、強引な破壊を諦めて退避した。"
            },
            fact: "重さと構造に違和感を覚え、強引な破壊を諦めて退避した。",
            science: "半世紀も錆びついた金属製の信管であっても、振動と熱に対する気難しさは工場出荷当時のまま保たれている。"
          },
          "#238": {
            title: "畑から掘り出した謎の金属円筒をドリルで穿孔し、旧砲弾をその場で起爆",
            outcome: "錆びた金属円筒を作業台の万力にがっちり挟み、穴から溢れ出す金貨や骨董品を思い描きながら、高速回転する電気ドリルを円筒の先端へ力いっぱい押し込む。ドリルの摩擦熱が信管の外殻を破った瞬間、70年間眠っていた戦時中の榴弾が完全に目を覚ました。",
            sync: {
              label: "歴史同期率 100%",
              note: "農地から掘り出した戦時中の不発弾を宝の缶と誤認し、高速電気ドリルで直接穴を開けた。"
            },
            fact: "農地から掘り出した戦時中の不発弾を宝の缶と誤認し、高速電気ドリルで直接穴を開けた。",
            science: "謎の鉄缶が土の中で70年も錆び抜けずに残っているなら、中身はたいてい金貨よりもずっとドリルを歓迎しない代物である。"
          }
        }
      }
    }
  };
  if (global.I18N && typeof global.I18N.registerCases === "function") {
    global.I18N.registerCases(DATA);
  }
})(window);
