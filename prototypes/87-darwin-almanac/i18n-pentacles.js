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
            desc: "The abandoned tower looks long dead, weeds waist-high around it. Your partner urges you to snip some copper to sell. Halfway up there's a faint hissing above, like insects.",
            caption: "High-voltage pylon · Ceramic insulators buzzing faintly overhead",
            choices: [
              "The wind's freezing; climb down for now",
              "Probably a dead line; cut one piece to test"
            ]
          },
          step2: {
            title: "Your Partner Shouts from Below",
            desc: "You straddle the crossarm and bring the cutters to the copper. The grips are wrapped in thick rubber, and your partner yells, \"They're insulated—cut!\" You've already climbed this high, you think.",
            caption: "Top of the pylon · Your partner keeping watch below",
            choices: [
              "Hate wasting the climb, but go down and come back another day",
              "Rubber-insulated handles; make the cut"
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
            desc: "廃墟の鉄塔はとうに送電停止に見える。雑草は腰まで。仲間が銅線を切って売れと急かす。中ほどまで登ると、上から虫の音のようなジジジという音。",
            caption: "高圧鉄塔・上部の磁器がいしから微かな唸り音",
            choices: [
              "夜風で手がかじかむ、いったん下りる",
              "廃線だろう、試しに一本切る"
            ]
          },
          step2: {
            title: "下で相棒が叫ぶ",
            desc: "腕金にまたがり、カッターを銅線に近づける。柄は分厚いゴム巻き。相棒が叫ぶ。「絶縁だって、切れ！」ここまで登ったんだ、と思う。",
            caption: "鉄塔の上・相棒が下で見張っている",
            choices: [
              "登り損は悔しいが、降りて日を改める",
              "柄はゴムで絶縁、一気に切る"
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
            desc: "You yanked the 400-kilo ATM out, but its dead weight whips the pickup's tail. Your partner yells to punch the gas.",
            caption: "Midnight street · ATM chained to the rear of a pickup truck",
            choices: [
              "The rear's fishtailing; cut the cable and give up",
              "Floor it into the alley and get out of here"
            ]
          },
          step2: {
            title: "The Alley on the Right",
            desc: "Police lights flash behind you; the ATM throws sparks as it drags. A right turn ahead leads into an alley; one hard drift and you'll block the cops.",
            caption: "Intersection · Police lights closing in behind",
            choices: [
              "Ditch the car and scatter; forget the ATM",
              "Brake-drift the turn and use the ATM as a blocker"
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
            desc: "400キロのATMに車体が左右へ振られる。相棒が「あと一踏みで路地だ！」と叫ぶ。",
            caption: "深夜の道路・ピックアップトラックの後部にワイヤーで繋がれたATM",
            choices: [
              "車体が振られすぎ、ワイヤーを切って諦める",
              "アクセル全開で路地へ引き込み、逃げる"
            ]
          },
          step2: {
            title: "右に曲がれば路地",
            desc: "後ろにパトカーの光。ATMは火花を散らして引きずられる。前の交差点を右へ曲がれば路地、ドリフトすればパトカーを塞げる。",
            caption: "交差点・後ろからパトカーの灯りが迫る",
            choices: [
              "車を捨てて散り散りに逃げる",
              "急ブレーキでドリフトし、ATMで塞ぐ"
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
            desc: "Too lazy for a gas station, you aim to siphon dozens of liters with a vacuum. The hose sits in the tank.",
            caption: "Dim carport · Vacuum hose aimed straight into a car fuel tank",
            choices: [
              "Skip the cord—suck the hose manually",
              "Motor's far back—pulse it one second"
            ]
          },
          step2: {
            title: "Ten Seconds from Full",
            desc: "The vacuum hums and you can see gasoline climbing the hose. Ten more seconds and it's full—you can't bear to stop now.",
            caption: "Garage · Gasoline climbing the hose",
            choices: [
              "Hate to stop, but pull the plug and air the place out",
              "It's flowing nicely; ten more seconds, then off"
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
            desc: "給油が面倒で廃車から掃除機で数十リットルのガソリンを吸う気だ。ホースを挿し電源を握る。",
            caption: "薄暗い車庫・車の給油口に差し込まれた掃除機のホース",
            choices: [
              "コードが面倒だ、口で吸って抜こう",
              "モーターは遠い、1秒だけ試運転だ"
            ]
          },
          step2: {
            title: "あと十秒で満タン",
            desc: "掃除機がうなり、ホースの中をガソリンが上っていくのが見える。あと十秒で満タン。今やめるのは惜しい。",
            caption: "車庫・ホースの中をガソリンが上っていく",
            choices: [
              "惜しいがプラグを抜き、換気する",
              "順調だ、あと10秒で満タンにして止める"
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
            desc: "You need to fix an oil leak fast. Your friend checks his watch and urges you to crawl under without jack stands.",
            caption: "Sloped driveway · Sedan held up by a single scissor jack",
            choices: [
              "Not risking it—borrow two jack stands",
              "Check the jack point and slide under"
            ]
          },
          step2: {
            title: "The Last Rusted Bolt",
            desc: "You slide under the car and lock the wrench on a rusted bolt—it takes your whole body to budge it. One more heave should break it free.",
            caption: "Under the car · Wrench locked on a rusted bolt",
            choices: [
              "Slide out to borrow jack stands; no finishing today",
              "One more pull and it's loose; heave on it"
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
            desc: "オイル漏れを急ぎ直したい。友人が腕時計を見て「5分で終わる、スタンドなしで潜れ」と急かす。",
            caption: "傾斜した車道・パンタグラフジャッキ1本だけで支えられた乗用車",
            choices: [
              "念のためジャッキスタンドを借りに行く",
              "受け皿を確認してそのまま下に潜る"
            ]
          },
          step2: {
            title: "最後の錆びたボルト",
            desc: "車の下に潜り、錆びたボルトにレンチをかける。全身の力でやっと動く程度だ。あとひと息で緩みそうだ。",
            caption: "車の下・レンチが錆びたボルトを噛んでいる",
            choices: [
              "這い出て馬を借りに行く、今日中には直らない",
              "あと少しで緩む、思い切り回す"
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
            desc: "Train fares sting, and your buddy brags he rides free on freight car roofs. By the fence gap, you eye the platform.",
            caption: "Electrified rail · 25,000-volt overhead catenary strung above the cars",
            choices: [
              "Pay the fare anyway; your budget takes a big hit",
              "Climb a few rungs of the rear ladder and peek"
            ]
          },
          step2: {
            title: "The Train About to Leave",
            desc: "You poke your head above the roof: it's dark up there, just a row of wires a meter or so overhead. Your companion says, \"Hurry up, it's leaving!\" Lying flat should keep you clear, you figure.",
            caption: "Roof edge · Your companion urging you up",
            choices: [
              "Climb back down and queue for a ticket",
              "It's leaving; get on the roof and lie in a groove"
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
            desc: "運賃が高く、旅仲間が貨物車の屋根でタダ乗りしろと誘う。金網の切れ目でホームを見つめて迷う。",
            caption: "電化鉄道・車体上空に張り巡らされた2万5000ボルトの架線",
            choices: [
              "高くても切符を買う、旅費が大きく減る",
              "車両後部のハシゴを数段登って覗く"
            ]
          },
          step2: {
            title: "発車間際の列車",
            desc: "屋根の上に頭を出す。真っ暗で、頭上一メートルほどに電線が一列あるだけ。連れが言う。「早く上がれ、発車するぞ！」寝そべれば当たらないだろう、と思う。",
            caption: "屋根の縁・連れが早く上がれと急かす",
            choices: [
              "ハシゴを下り、並んで切符を買う",
              "発車だ、屋根に上がって溝に寝そべる"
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
            desc: "Every ground-floor door and window is barred, leaving only the roof grease flue unlocked. You pry the cap open.",
            caption: "Midnight rooftop · Stainless steel exhaust cap pried open",
            choices: [
              "Grease is too thick—rob another place",
              "Lower my legs in to test the footing"
            ]
          },
          step2: {
            title: "One Meter Down",
            desc: "A meter down, the walls are slick with grease and your waist catches at a narrower spot. Raise your arms straight to slim your shoulders and the grease might carry you down.",
            caption: "Inside the metal flue · Walls slick with grease",
            choices: [
              "Stuck; call emergency services and eat the humiliation",
              "Arms straight up; let the grease slide you down"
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
            desc: "1階は防犯格子だらけで、無施錠は屋上の排気煙突だけ。蓋を開けると厨房へ滑り込めそうに見える。",
            caption: "深夜の屋上・こじ開けられたステンレス製ダクトの蓋",
            choices: [
              "油汚れが酷すぎる、今夜は別の店へ",
              "両足を入れて踏ん張れるか試す"
            ]
          },
          step2: {
            title: "一メートル下りた所",
            desc: "1m下りると内壁は油でぬるぬる、腰が細い所で引っかかる。両手を真上に伸ばして肩を細くすれば、油で滑り下りられそうだ。",
            caption: "金属煙突の中・内壁は油でぬるぬる",
            choices: [
              "動けない、恥を忍んで119番",
              "両手を伸ばし、油で下まで滑る"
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
            title: "Free If Gone in 30 Minutes",
            desc: "A leather two-seater is free if you haul it off within half an hour; a van costs 1,500. Your friend pats the car roof: \"Up top. We'll each hold it down. It's only 10 km.\"",
            caption: "Neighborhood curb · Two-seater sofa perched on a bare sedan roof",
            decoys: [{"label": "Jam half in the back seat, door open", "os": "Half inside beats balancing it on the roof."}, {"label": "Tie it to the bumper and drag it", "os": "Leather's tough. A little scuffing wipes right off."}],
            truthLabel: "Heave it up and creep out slowly",
            truthOs: "1,500 is three meals. What can go wrong at a crawl?",
            choices: [
              "Roof's too slick—hire a cargo van",
              "Heave it up and creep out slowly"
            ]
          },
          step2: {
            title: "Two More Exits",
            desc: "On the overpass at 60 km/h, gust after gust tries to lift the sofa, and your arms and your friend's are almost spent. Two more exits and you're home.",
            caption: "Elevated road · Two arms pinning the sofa down",
            decoys: [{"label": "Have your friend climb out and sit on it", "os": "A body on top is the heaviest weight there is."}, {"label": "Weave so the wind hits it from the side", "os": "It only lifts when the wind hits head-on."}],
            truthLabel: "Lean out further to pin it; tell them to speed up",
            truthOs: "Faster means sooner. Just two more minutes.",
            choices: [
              "It's a pain, but pull onto the shoulder and rethink",
              "Lean out further to pin it; tell them to speed up"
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
            title: "三十分以内なら無料",
            desc: "二人掛けの革ソファ、三十分以内に運び出せばタダ。軽トラを呼べば1500元。友人が車の屋根を叩く。「上に載せて、二人で手で押さえりゃいい。十キロだけだ」",
            caption: "路地裏・ルーフレールのない乗用車の屋根に載せられた二人掛けソファ",
            decoys: [{"label": "後部座席に半分押し込み、ドアを開けたまま徐行", "os": "半分でも中に入れば、屋根よりは安定する。"}, {"label": "車の後ろに縛って引きずる", "os": "革は丈夫だ。擦れても拭けば落ちる。"}],
            truthLabel: "屋根に載せて押さえ、低速で路地を出る",
            truthOs: "1500元あれば三食食える。ゆっくりなら何も起きない。",
            choices: [
              "屋根が滑る、素直に配送車を呼ぼう",
              "屋根に載せて低速で安定を確かめる"
            ]
          },
          step2: {
            title: "あと出口二つ",
            desc: "高架に乗って時速六十キロ。ソファは突風のたびに浮き上がり、あなたも友人も腕が限界に近い。あと出口二つで家に着く。",
            caption: "高架道路・二人が手を伸ばしてソファを押さえる",
            decoys: [{"label": "友人を窓から出して、ソファに座らせる", "os": "人が乗れば一番の重し、風じゃ動かない。"}, {"label": "左右に蛇行して、風を横から逃がす", "os": "正面から風を受けるから浮くんだ。角度を変えればいい。"}],
            truthLabel: "身を乗り出して押さえ、もっと飛ばせと言う",
            truthOs: "速く走れば早く着く。あと二分の辛抱だ。",
            choices: [
              "面倒でも路肩に停め、やり方を考え直す",
              "身を乗り出して押さえ、もっと飛ばせと言う"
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
            desc: "Free cast iron at the abandoned plant across the river is worth 5,000. Loaded up, the little aluminum boat sits very low, but the river is mirror-calm, and a motor is still on the bank.",
            caption: "Old harbor bank · Tiny boat loaded almost flush with the water",
            choices: [
              "Unload the big iron and earn half",
              "Stow it in the bow as ballast and push off to test"
            ]
          },
          step2: {
            title: "Halfway to the Far Bank",
            desc: "Ten-odd meters out, a small boat passes and kicks up a little wake; there's some water in the bottom now. You're halfway across.",
            caption: "Mid-river · Half the distance left",
            choices: [
              "Painful, but shove the iron overboard and row back empty",
              "Bail as you row and make it across in one go"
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
            desc: "対岸の廃工場に売れる鋳鉄がタダで転がっている。積み込むとアルミボートは深く沈むが、川面は鏡のように静か。岸にはまだモーターが残っている。",
            caption: "旧港の岸辺・水面ギリギリまで沈み込んだ小型ボート",
            choices: [
              "大きな鋳鉄を降ろし、儲けは半分",
              "船首に積んでバランスを取り、試しに漕ぎ出す"
            ]
          },
          step2: {
            title: "対岸まであと半分",
            desc: "十数m漕ぎ出すと、小型艇が通って小さな波が立ち、船底に少し水が入った。対岸まではあと半分。",
            caption: "川の真ん中・対岸まで残り半分",
            choices: [
              "断腸の思いで鉄くずを川に落とし、空の舟で戻る",
              "水をかき出しながら一気に対岸へ"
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
            desc: "On a tank at the old chemical plant sits a brass valve worth a couple thousand as scrap. You climb the ladder; your flashlight finds a faded yellow label, the writing illegible.",
            caption: "Derelict plant · Shiny brass valve bolted to a weathered tank",
            choices: [
              "Too rusted—grab loose scrap pipes instead",
              "Must be empty—loosen one bolt slightly"
            ]
          },
          step2: {
            title: "A Bolt Half a Turn Loose",
            desc: "Half a turn on the bolt and the seam hisses once, then stops. Probably just a little left in the tank; two more turns and it's off, you figure.",
            caption: "Ladder platform · The bolt half a turn loose",
            choices: [
              "Something feels wrong; climb down and wait for it to clear",
              "Just residue; pull your shirt over your face and finish"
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
            desc: "廃化学工場のタンクに真鍮のバルブ、売れば数千にはなる。ハシゴを登ると、懐中電灯が色あせた黄色いラベルを照らす。文字はもう読めない。",
            caption: "廃工場・錆びたタンクに輝く真鍮製の大型バルブ",
            choices: [
              "錆びて固い、転がる鉄パイプを拾おう",
              "中身は空のはず、まず半回転だけ緩める"
            ]
          },
          step2: {
            title: "半回転ゆるんだボルト",
            desc: "ボルトを半回転ゆるめると、継ぎ目が一度「シュッ」と鳴って止まった。槽に少し残っていただけだろう。あと二回転で外れる、と思う。",
            caption: "はしごの足場・ボルトは半回転ゆるんだ",
            choices: [
              "どうもおかしい、降りて散るのを待つ",
              "残りガスだけ、服で口鼻を覆って外す"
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
            desc: "Gas jumps tomorrow and you want twenty extra liters, but only have two grocery bags. Approved red cans cost extra nearby.",
            caption: "Self-serve station · Only thin supermarket plastic bags in hand",
            choices: [
              "Buy a proper red gas can",
              "Double-bag it in the trunk"
            ]
          },
          step2: {
            title: "Two Hundred Meters In",
            desc: "Two hundred meters on, there's a faint gas smell in the car. The bags are tied tight and look intact. Crack a window and it'll clear; out of habit you reach for your cigarettes.",
            caption: "On the road · The bag tied in the trunk",
            choices: [
              "It's a hassle, but pull over and open the doors to check the bags",
              "Window down to air it; light a smoke and drive on"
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
            desc: "明日の値上げ前に20リットル買いだめしたいが携行缶がない。あるのはレジ袋だけで売店の缶は有料だ。",
            caption: "セルフスタンド・手元にあるのはスーパーの薄いレジ袋だけ",
            choices: [
              "売店で正規の赤い携行缶を買う",
              "二重レジ袋に詰めてトランクへ"
            ]
          },
          step2: {
            title: "二百メートル走った所",
            desc: "200m走ると車内に少しガソリンの匂い。袋はきつく縛ってあり破れていない。窓を開ければ消えるだろう。癖でポケットのタバコに手が伸びる。",
            caption: "走行中・袋はトランクに縛ってある",
            choices: [
              "面倒でも路肩に停め、ドアを開けて袋を確かめる",
              "窓を開けて換気、タバコに火をつけて走る"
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
            desc: "You sneaked onto an express train and the inspector is next door. Your friend hisses to jump onto grass and dodge the fine.",
            caption: "Express train · Ticket inspector stepping in from the next car",
            choices: [
              "Accept the fine, three times the fare",
              "Unlatch the emergency door and check the slope"
            ]
          },
          step2: {
            title: "The Grassy Slope Outside",
            desc: "With the door half open, outside is a broad grass slope that looks softer than a mattress. Your friend: \"Bend your knees, cover your head and roll. That's how they do it in movies.\"",
            caption: "By the door · The conductor walking this way",
            choices: [
              "Close the door and buy a ticket from the inspector",
              "Knees bent, head covered, jump for the grass"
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
            desc: "無賃乗車の隣車両まで検札員が迫る。悪友が「草むらの斜面で飛び降りて罰金を逃れよう」と囁く。",
            caption: "快速列車内・前の車両から検札員が近づいてくる",
            choices: [
              "素直に罰金、運賃の3倍",
              "非常ドアのロックを外し、隙間から斜面を見る"
            ]
          },
          step2: {
            title: "ドアの外の草の斜面",
            desc: "ドアを半分開けると外は一面の草の斜面、マットレスより柔らかそうだ。悪友「膝を曲げて頭を守って転がるだけ、映画でもそう跳ぶ」",
            caption: "ドアのそば・車掌がこちらへ歩いてくる",
            choices: [
              "ドアを閉め、車掌に運賃を払う",
              "膝を曲げ頭を守り、草むらへ跳ぶ"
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
            desc: "The harbor lot costs a couple hundred, while this flat low-tide beach feels rock-hard. Your friend wants to spend the savings on beer.",
            caption: "Coastal beach · Smooth, wide, free low-tide sand flat",
            choices: [
              "Pay up and park on asphalt",
              "Park on the hard sand overnight"
            ]
          },
          step2: {
            title: "Water Halfway Up the Rims",
            desc: "3 a.m.: splashing outside wakes you. Water surrounds the wheels, but only halfway up the rims. Reversing should get you back to firm sand.",
            caption: "Midnight high tide · Freezing seawater halfway up the wheel rims",
            choices: [
              "Grab only wallet and phone, wade ashore and abandon the car",
              "Shut the door and reverse back out"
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
            desc: "駐車場は有料だが干潮の砂浜は広く硬く締まっている。友人は駐車代を浮かせてビールを買おうと笑う。",
            caption: "海岸の砂浜・平坦で広く無料の干潮砂地",
            choices: [
              "料金を払って舗装駐車場へ停める",
              "硬い干潮の砂浜に停めて寝よう"
            ]
          },
          step2: {
            title: "ホイールの半分まで",
            desc: "午前3時、外のザブザブという音で目覚める。タイヤの周りは水だが、まだホイールの半分ほど。バックすれば固い砂地へ戻れそうだ。",
            caption: "深夜の満潮・冷たい海水がホイールの半分まで浸水",
            choices: [
              "財布とスマホだけ掴んで岸へ歩く、車は捨てる",
              "ドアを閉め、バックで戻る"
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
            desc: "You bought a locked 50-kilo vintage safe and hate kneeling on hard floors, so you heave it onto your mattress with an angle grinder.",
            caption: "Bedroom mattress · 50-kilo antique safe resting on the duvet",
            choices: [
              "Haul it downstairs to a locksmith for a big fee",
              "Goggles on, start up, lightly cut the hinge first"
            ]
          },
          step2: {
            title: "A Few Millimeters from the Bolt",
            desc: "The grinding disc bites into the steel, only millimeters from the lock bolt, and something rattles inside. All you can think about is seeing what's in there.",
            caption: "On the bedroom bed · Millimeters from the bolt",
            choices: [
              "Rein yourself in, stop the grinder and clear the sheets and blankets",
              "Millimeters left; lay a towel down and keep cutting"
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
            desc: "鍵なし50キロの古い金庫を安く買った。床だと膝が痛むのでベッドに載せ、グラインダーで切る気だ。",
            caption: "寝室のベッド・掛け布団の上に置かれた50キロの古い金庫",
            choices: [
              "下へ運んで鍵屋へ、開錠代は高い",
              "ゴーグルを着け、まず蝶番を軽く切る"
            ]
          },
          step2: {
            title: "デッドボルトまであと数ミリ",
            desc: "砥石が鋼板に食い込む。デッドボルトまであと数ミリ、中で何かが鳴っている。早く中身を見たい、それしか頭にない。",
            caption: "寝室のベッドの上・ボルトまであと数ミリ",
            choices: [
              "はやる気持ちを抑えて止め、先に布団とシーツをどかす",
              "あと数ミリ、タオルを敷いて切り続ける"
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
            desc: "Plowing a furrow, you unearth a heavy rusted iron cylinder. Neighbors guess it holds wartime silver and urge you to drill it.",
            caption: "Farm workbench · Mud-caked metal cylinder clamped in a bench vise",
            choices: [
              "Leave it; call the police to take a look",
              "Clamp it in the vise and tap it to test thickness"
            ]
          },
          step2: {
            title: "Drill Bit Hovering Over the Brass Cap",
            desc: "The canister is badly rusted, with a threaded brass cap on top. Tapping gives a dull thud, as if it's packed full. A neighbor: \"The cap won't turn. Drilling through the brass is fastest.\"",
            caption: "Bench vise · High-speed drill bit aimed straight at the brass nose cap",
            choices: [
              "Hand it to the police and get called a coward",
              "Brass is softer; drill in through the cap"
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
            desc: "畑から重い円筒の鉄缶を掘り出した。近所連中が「戦時中の銀貨かも」と騒ぎ、ドリルで開けろと急かす。",
            caption: "農家の作業台・万力に挟まれた泥だらけの金属円筒",
            choices: [
              "触らず、警察に見てもらう",
              "万力に挟み、小槌で軽く叩いて厚さを確かめる"
            ]
          },
          step2: {
            title: "真鍮製のキャップにドリルを当てる直前",
            desc: "鉄缶はひどく錆び、上に真鍮のねじ蓋。叩くと鈍い音で、中はぎっしり詰まっているようだ。隣人「蓋は回らない。真鍮からドリルが早い」",
            caption: "万力の上・先端の真鍮キャップに向けられた高速電気ドリル",
            choices: [
              "警察に任せ、臆病者と言われる",
              "真鍮は柔らかい、蓋からドリルで穴を開ける"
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
