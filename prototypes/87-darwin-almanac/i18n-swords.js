(function (global) {
  "use strict";
  var DATA = {
    "s01_gun_hammer": {
      en: {
        location: "Suburban Shoulder / Flat Tire",
        tarot: {
          prophecy: "\"Those who treat a blade like a club often forget there is still a spark sleeping inside.\"",
          upright: "Prudent Avoidance",
          reversed: "Misplaced Edge"
        },
        nodes: {
          "step1": {
            title: "Flat Tire, No Hammer",
            ask: "What did they hit the hubcap with?",
            decoys: ["The boots: kick it until it gives up", "The spare: let tires settle tire business"],
            truthLabel: "The gun: held by the barrel, it's hammer-shaped",
            desc: "A flat tire in the middle of nowhere, at night, and the hubcap is jammed. There's no hammer in the car, just a handgun, a pair of hiking boots and the spare tire.",
            caption: "Dark country road / Rusted wheel cover stuck fast",
            choices: [
              "Hammering with a gun feels wrong; borrow a hiking boot and kick it",
              "Draw the pistol and grip the barrel"
            ]
          },
          "step2": {
            title: "A Slightly Awkward Angle",
            ask: "What did they do before swinging?",
            decoys: ["Shoot the wheel once to loosen it up", "Close their eyes, in case of metal chips"],
            truthLabel: "Check the safety's on, then hit it hard",
            desc: "They crouch by the wheel with both hands around the barrel and line up the grip. It's still loaded, and the muzzle happens to point at them.",
            caption: "Crouched by the wheel / Grip raised for a heavy swing",
            choices: [
              "Forget it; pay for a night tow truck",
              "Safety on, finger clear; strike the rim"
            ]
          }
        },
        endings: {
          "#155": {
            title: "Holstered the pistol and hunted for a rock in the roadside weeds",
            outcome: "You put the gun away and borrowed your friend's hiking boots instead. You nearly tore the sole off kicking, then finally pried it open with a roadside rock—zero bullets through the sternum.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Refused to use a loaded handgun as a hammer on the roadside, enduring your friend's impatience."
            },
            fact: "Refused to use a loaded handgun as a hammer on the roadside, enduring your friend's impatience.",
            science: "No matter how much a firearm resembles a heavy chunk of iron, its internal mechanism was never built for blunt-force impact."
          },
          "#156": {
            title: "Backed away and called a tow truck, eating the late-night fee",
            outcome: "Staring down your own barrel brought instant clarity: \"Roadside assistance is a bargain.\" You paid a hefty night-dispatch fee and saved yourself a thoracic surgery bill.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Stopped immediately upon noticing the barrel aimed at your own chest."
            },
            fact: "Stopped immediately upon noticing the barrel aimed at your own chest.",
            science: "When you swing a pistol by the barrel, the only direction the muzzle can point is right back at the swinger."
          },
          "#157": {
            title: "The Hubcap Stayed On",
            outcome: "The gun went off on the first swing and the bullet went through their chest. The hubcap never budged.",
            sync: {
              label: "100% Historical Sync",
              note: "Reversed a loaded handgun to use as a hammer against a hard wheel rim or window."
            },
            fact: "Reversed a loaded handgun to use as a hammer against a hard wheel rim or window.",
            science: "All it takes is one millisecond of inertial misalignment for a hammer to remember it is actually a gun."
          }
        }
      },
      ja: {
        location: "郊外の路肩・パンクした車輪の横",
        tarot: {
          prophecy: "「刃物を鈍器として扱う者は、その中にまだ火種が眠っていることを忘れがちだ。」",
          upright: "慎重な回避",
          reversed: "錯置された刃"
        },
        nodes: {
          "step1": {
            title: "荒野でパンク、金づちなし",
            ask: "何でホイールカバーを叩いた？",
            decoys: ["登山靴。降参するまで蹴り続ける", "スペアタイヤ。タイヤの事はタイヤに任せる"],
            truthLabel: "拳銃。銃身を握れば形は金づちだ",
            desc: "夜中の荒野でパンク。ホイールカバーが固まって外れない。車に金づちはなく、あるのは拳銃、登山靴、スペアタイヤだけ。",
            caption: "郊外の夜道・ホイールカバーが錆びついて外れない",
            choices: [
              "銃で叩くのはまずい気がする、登山靴を借りて蹴る",
              "銃を抜いて銃身を握り締める"
            ]
          },
          "step2": {
            title: "ちょっと変な角度",
            ask: "叩く前に何をした？",
            decoys: ["先に一発撃ち、ホイールを緩めた", "鉄くずが入らないよう目を閉じた"],
            truthLabel: "安全装置を確かめ、思いきり叩いた",
            desc: "タイヤの前にしゃがみ、両手で銃身を握って狙いを定めた。弾は入ったままで、銃口はちょうど自分を向いている。",
            caption: "タイヤの前でしゃがみ・グリップを振り上げる",
            choices: [
              "諦めて夜間レッカーを呼ぶ",
              "安全装置オンで引き金にも触れていない、叩く"
            ]
          }
        },
        endings: {
          "#155": {
            title: "銃をしまい、暗闇の草むらで石ころを探して代用した",
            outcome: "銃をホルスターに戻し、友人の登山靴を借りて蹴り続けた。靴底が剥がれかけても開かず、最後は道端の石で叩き外したが、少なくとも胸を弾丸が貫通することはなかった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "立ち往生した路肩で拳銃をハンマー代わりに使うのを諦め、友人の愚痴に耐えた。"
            },
            fact: "立ち往生した路肩で拳銃をハンマー代わりに使うのを諦め、友人の愚痴に耐えた。",
            science: "どれほど重い鉄塊に見えても、実弾銃器の内部構造は衝撃に耐えるようには作られていない。"
          },
          "#156": {
            title: "車に戻ってロードサービスを呼び、高額な深夜料金を支払った",
            outcome: "肋骨を向く銃口を見つめて我に返り、「プロのレッカーに頼む方がコスパがいい」と撤退。高額な深夜出張費で済ませ、外科手術の請求書を回避した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "銃口が自分の胸を向いているのに気づいて即座に手を引いた。"
            },
            fact: "銃口が自分の胸を向いているのに気づいて即座に手を引いた。",
            science: "グリップで物を叩こうと銃身を握れば、銃口が向く先はほぼ確実に自分自身になる。"
          },
          "#157": {
            title: "ホイールカバーは無事",
            outcome: "最初の一撃で銃が暴発し、弾が胸を貫いた。ホイールカバーは外れなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "装填済みの拳銃を逆手に持ち、ハンマーとして硬いホイールや窓を強打した。"
            },
            fact: "装填済みの拳銃を逆手に持ち、ハンマーとして硬いホイールや窓を強打した。",
            science: "撃発機構はほんの一瞬の慣性ズレだけで、ハンマーを再び拳銃へと戻してしまう。"
          }
        }
      }
    },
    "s02_mower_hedge": {
      en: {
        location: "Front Yard / Tall Shrub Hedge",
        tarot: {
          prophecy: "\"Twin blades lifted off the earth grow restless, seeking the nearest pivot—usually you.\"",
          upright: "Prudent Avoidance",
          reversed: "Unbalanced Blade"
        },
        nodes: {
          "step1": {
            title: "The Mower and the Hedge",
            ask: "What was the money-saving idea?",
            decoys: ["Flatten the hedge until it counts as lawn", "Drive the mower off the roof onto the hedge"],
            truthLabel: "Lift the mower; a hedge is just taller lawn",
            desc: "The front hedge is chest-high, and a gardener wants 3,000 to trim it. They don't own hedge clippers. They do own a lawn mower.",
            caption: "Front lawn / Wheeled lawnmower engine roaring",
            choices: [
              "Shut it off and rent a trimmer",
              "Start the engine and test-lift together"
            ]
          },
          "step2": {
            title: "The Mower Leaves the Ground",
            ask: "How did they start trimming?",
            decoys: ["Let go on three and let it fall to work", "Raise it overhead and lower it on top"],
            truthLabel: "Swing it across the hedge; one pass will do",
            desc: "With a neighbor on the other side, they lift the running mower to waist height. It's heavier than expected and keeps tipping to one side.",
            caption: "By the hedge · Two people hoisting the mower",
            choices: [
              "Arms giving out; call stop, let go and step back",
              "Grip tight and sweep across the hedge top"
            ]
          }
        },
        endings: {
          "#158": {
            title: "Shut off the mower and rented a real hedge trimmer at the hardware store",
            outcome: "You killed the engine, rolled the mower back to the shed, and told your neighbor to enjoy the spotlight while you bought iced drinks and rented an actual hedge trimmer. Out a few bucks, all ten fingers intact.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Rejected the neighbor's \"money-saving hack\" and kept the wheeled mower on the ground."
            },
            fact: "Rejected the neighbor's \"money-saving hack\" and kept the wheeled mower on the ground.",
            science: "A push mower's weight and rotational torque rely on four wheels planted on turf; lift it off the ground and it becomes an angry horizontal fan."
          },
          "#159": {
            title: "Felt the deck violently twist at waist height and bailed out immediately",
            outcome: "The second the spinning steel started pulling out of your grip, you yelled \"She's loose!\" and jumped clear. The mower pulverized half a row of flowerpots before stalling. Pots are replaceable; arteries aren't.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Noticed the gyroscopic pull dragging you into the hedge and let go at once."
            },
            fact: "Noticed the gyroscopic pull dragging you into the hedge and let go at once.",
            science: "A high-speed steel blade in midair behaves like a gyroscope, fighting every angle change with more force than human wrists can hold."
          },
          "#160": {
            title: "Three Thousand Saved",
            outcome: "The blade caught a thick branch and the mower flipped onto them. The hedge was half done. They could not be saved.",
            sync: {
              label: "100% Historical Sync",
              note: "Hoisted a running wheeled lawnmower to chest height and swung it sideways."
            },
            fact: "Hoisted a running wheeled lawnmower to chest height and swung it sideways.",
            science: "Never invite a spinning blade designed for ankle height up to a level with your ribs."
          }
        }
      },
      ja: {
        location: "自宅の前庭・背の高い生垣",
        tarot: {
          prophecy: "「地面を離れた双刃は大人しくしていない。最も近い支点を探し始める。」",
          upright: "慎重な回避",
          reversed: "均衡を失った刃"
        },
        nodes: {
          "step1": {
            title: "芝刈り機と生け垣",
            ask: "どんな節約術を思いついた？",
            decoys: ["生け垣を全部倒す。そうすれば芝生になる", "屋根から芝刈り機で生け垣へ走り下りる"],
            truthLabel: "芝刈り機を持ち上げる。生け垣は高い芝生だ",
            desc: "前庭の生け垣が胸の高さまで伸びた。業者に頼めば三千元。刈り込みばさみはなく、あるのは芝刈り機だけ。",
            caption: "前庭の芝生・手押し式芝刈り機のエンジンが唸る",
            choices: [
              "止めて専用トリマーを借りに行く",
              "エンジンをかけ二人で持ち上げる"
            ]
          },
          "step2": {
            title: "芝刈り機、宙に浮く",
            ask: "どうやって刈り始めた？",
            decoys: ["三つ数えて手を放し、落ちながら刈らせる", "頭上に掲げ、上からゆっくりかぶせる"],
            truthLabel: "抱えたまま生け垣を横に払う。一回で済む",
            desc: "隣人と両側から、動いている芝刈り機を腰まで持ち上げた。思ったより重く、片側へ傾いてばかりいる。",
            caption: "生け垣の前・二人がかりで芝刈り機を持ち上げる",
            choices: [
              "腕がもたない、止めろと叫んで手を離し下がる",
              "しっかり握り、生け垣の上を払う"
            ]
          }
        },
        endings: {
          "#158": {
            title: "芝刈り機を止め、ホームセンターで正規のヘッジトリマーを借りた",
            outcome: "エンジンを切って倉庫に戻し、「今日のお立ち台はお任せします」と隣人に言い残して正規のバリカンを借りに行った。レンタル料はかかったが、指は10本とも無事だ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "隣人の「節約術」を断り、車輪付き芝刈り機を地面から持ち上げなかった。"
            },
            fact: "隣人の「節約術」を断り、車輪付き芝刈り機を地面から持ち上げなかった。",
            science: "手押し式芝刈り機の重量と回転トルクは4つの車輪で支える前提であり、宙に浮かせば制御不能の凶器になる。"
          },
          "#159": {
            title: "腰の高さで機体が振られた瞬間、即座に手を放して飛び退いた",
            outcome: "鋼鉄の刃が手から滑りそうな気配を感じた瞬間、「暴走だ！」と叫んで手を放し飛び退いた。芝刈り機は植木鉢を半列粉砕して停止したが、鉢は買い直せても命は買い直せない。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "高速回転刃のジャイロ効果で引き込まれそうになり、即座に手を放した。"
            },
            fact: "高速回転刃のジャイロ効果で引き込まれそうになり、即座に手を放した。",
            science: "空中で高速回転する刃はジャイロスコープのように姿勢変化に逆らい、人間の腕力では抑えきれない。"
          },
          "#160": {
            title: "三千元の節約",
            outcome: "刃が太い枝に引っかかり、機械ごと体の上へ倒れてきた。生け垣は半分だけ。助からなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "エンジンを切らないまま車輪付き芝刈り機を胸の高さで横に振った。"
            },
            fact: "エンジンを切らないまま車輪付き芝刈り機を胸の高さで横に振った。",
            science: "本来地面を這うはずの回転刃を、決して自分の胸や腹と同じ高さに上げてはいけない。"
          }
        }
      }
    },
    "s03_train_head_out": {
      en: {
        location: "Mountain Railway / Express Scenic Train",
        tarot: {
          prophecy: "\"He who hands his eyes to the wind always misses the steel waiting beside his ear.\"",
          upright: "Prudent Avoidance",
          reversed: "Severed in the Wind"
        },
        nodes: {
          "step1": {
            title: "The Canyon Outside",
            ask: "How did they deal with the reflection?",
            decoys: ["Swing the camera out the window on a belt", "Hang outside while a friend holds their feet"],
            truthLabel: "Open the vent; put head and camera outside",
            desc: "A sightseeing train enters a canyon and the whole car is taking photos. At this seat there's a pane of glass in the way, and every shot has a reflection.",
            caption: "Scenic train / Front-row passengers sliding windows open",
            choices: [
              "Not leaning out: shade the glare with a jacket and shoot through the glass",
              "Open the sash and lean slightly"
            ]
          },
          "step2": {
            title: "Missing the Back Half",
            ask: "How did they fit the whole train in?",
            decoys: ["Climb out and take a few steps back", "Toss the camera to someone in the next car"],
            truthLabel: "Lean out to the shoulders and look back",
            desc: "Strong wind, great view. The engine and the canyon are in the frame. Only the back half of the train is missing.",
            caption: "At the vent window · Your companion holding up a phone",
            choices: [
              "Reluctantly pull back and shoot through the window",
              "Lean your shoulders out too for the whole train"
            ]
          }
        },
        endings: {
          "#161": {
            title: "Kept your head inside and shot through the glass, glare and all",
            outcome: "You cupped your jacket around the lens against the double-pane glass and snapped the shot, calling it a \"moody indie film filter.\" Zero windburn, zero blunt-force trauma.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Closed the window after hearing the conductor's warning and the wind howl."
            },
            fact: "Closed the window after hearing the conductor's warning and the wind howl.",
            science: "In a 100 km/h slipstream, you will never hear an approaching steel tower or signal post over the wind."
          },
          "#162": {
            title: "Yanked your head back a split second before the signal gantry, drenched in cold sweat",
            outcome: "Catching a dark steel pillar in your peripheral vision, you dropped back into your seat like a prairie dog. You joked it off as \"aerodynamic reflex training,\" though the canyon kept your hat.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Ducked instantly upon spotting an overhead gantry hugging the side of the coach."
            },
            fact: "Ducked instantly upon spotting an overhead gantry hugging the side of the coach.",
            science: "Railway clearance gauges are calculated for the width of the carriage, never for an extra twenty centimeters of skull."
          },
          "#163": {
            title: "The Signal Post Didn't Move",
            outcome: "They turned back to call to a friend. A signal post stood fifteen centimeters from the train, and they never saw it. They died at the scene.",
            sync: {
              label: "100% Historical Sync",
              note: "Extended head and upper torso out of a moving train window for a photo."
            },
            fact: "Extended head and upper torso out of a moving train window for a photo.",
            science: "Those \"Do Not Lean Out\" stickers aren't decorative—every centimeter outside the glass belongs to steel clearance."
          }
        }
      },
      ja: {
        location: "山岳鉄道・高速観光列車",
        tarot: {
          prophecy: "「風に視線を委ねる者は、耳元に迫る鉄の気配をいつも見落とす。」",
          upright: "慎重な回避",
          reversed: "逆風の一閃"
        },
        nodes: {
          "step1": {
            title: "窓の外の渓谷",
            ask: "反射をどうやって解決した？",
            decoys: ["カメラをベルトに結び、窓の外で振り回す", "友人に足を持たせ、窓の外にぶら下がる"],
            truthLabel: "小窓を開け、頭とカメラを外へ出した",
            desc: "観光列車が渓谷に入り、車両中が写真を撮っている。この席はガラス越しで、どの写真にも反射が写り込む。",
            caption: "観光列車・前方の乗客が次々と窓を開ける",
            choices: [
              "顔は出したくない、上着で反射を遮って窓越しに撮る",
              "窓を開けてカメラとおでこを出す"
            ]
          },
          "step2": {
            title: "後ろ半分が足りない",
            ask: "どうやって列車全体を入れた？",
            decoys: ["窓枠を踏んで外に立ち、数歩下がった", "後ろの車両の人へカメラを投げて託した"],
            truthLabel: "肩まで乗り出し、後ろを向いて撮った",
            desc: "風は強く、眺めは最高。先頭車両と渓谷は入った。足りないのは列車の後ろ半分だけ。",
            caption: "小窓のそば・連れがスマホを構えて待つ",
            choices: [
              "未練を残して身を引っ込め、窓越しに撮る",
              "肩まで乗り出して編成全体を撮る"
            ]
          }
        },
        endings: {
          "#161": {
            title: "車内に頭を引っ込めてガラス越しに撮影し、映り込みを受け入れた",
            outcome: "上着で背後の反射を隠し、複層ガラスにレンズを密着させてシャッターを切った。「インディーズ映画風の質感だ」と笑い飛ばし、安全な傑作を手に入れた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "車掌の警告と風切り音を聞いて窓を閉め、乗り出すのをやめた。"
            },
            fact: "車掌の警告と風切り音を聞いて窓を閉め、乗り出すのをやめた。",
            science: "時速100キロの風圧の中では、迫りくる鉄塔や信号柱の音を聞き取ることは不可能だ。"
          },
          "#162": {
            title: "信号柱が掠める一秒前に急いで引っ込み、全身に冷や汗をかいた",
            outcome: "視界の端に鉄柱の黒い影が映った瞬間、モグラのように座席へ引っ込んだ。「風圧回避アクションだ」と強がったが、帽子は渓谷への記念品になった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "車体に迫る架線柱を視界の端に捉え、瞬時に身を屈めた。"
            },
            fact: "車体に迫る架線柱を視界の端に捉え、瞬時に身を屈めた。",
            science: "鉄道の建築限界は車両の幅を基準に設計されており、外に飛び出した20センチの頭部の余裕などない。"
          },
          "#163": {
            title: "信号柱はよけなかった",
            outcome: "振り返って友人に声をかけた。線路脇の信号柱は車体からわずか十五センチ。気づかなかった。その場で死亡。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "高速走行中の列車から頭部と上半身を窓外へ乗り出して撮影した。"
            },
            fact: "高速走行中の列車から頭部と上半身を窓外へ乗り出して撮影した。",
            science: "窓の「身を乗り出すな」という警告ステッカーは飾りではなく、その数センチ先は鉄の領域だ。"
          }
        }
      }
    },
    "s04_elevator_crawl": {
      en: {
        location: "Office Tower / Shaft Between Floors 5 & 6",
        tarot: {
          prophecy: "\"A beast that looks asleep may only be catching its breath before the next lunge.\"",
          upright: "Prudent Avoidance",
          reversed: "Stalled Trap"
        },
        nodes: {
          "step1": {
            title: "Stuck at Five and a Half",
            ask: "What did the third one do first?",
            decoys: ["Jump hard to bounce it up to six", "Climb on the roof and pull the cable"],
            truthLabel: "Put their head out; if it fits, the rest will",
            desc: "The elevator is stuck between floors, its doors pried half a meter open. Two coworkers have already climbed out. The fire crew is on its way, and there's a meeting soon.",
            caption: "Office elevator / Pried doors revealing half a hallway",
            choices: [
              "Not daring that gap: sit cross-legged and wait for the firefighters",
              "Peek halfway out toward the carpet"
            ]
          },
          "step2": {
            title: "The Carpet Is Right There",
            ask: "How did they leave the elevator?",
            decoys: ["Back out rear first, to duck in if needed", "Lie across the doorway to hold the door"],
            truthLabel: "Crawl out; a broken elevator can't move",
            desc: "The hallway carpet is right in front of them. The meeting is starting, and nobody wants to be the last one stuck inside.",
            caption: "Half-open elevator doors · The hallway right ahead",
            choices: [
              "Sit back down alone and stew until the firefighters come",
              "The first two were fine; push off and crawl out"
            ]
          }
        },
        endings: {
          "#164": {
            title: "Pressed the emergency call button and waited for firefighters in stuffy peace",
            outcome: "You sat cross-legged and live-blogged from Floor 5.5 in the work chat: \"Enjoy the slide deck, I'm the VIP guest here.\" Seventy minutes of guilt-free paid downtime later, firefighters safely rescued you.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Refused to climb out of a half-stalled elevator even with the hallway in plain sight."
            },
            fact: "Refused to climb out of a half-stalled elevator even with the hallway in plain sight.",
            science: "Until an elevator is completely locked out and de-energized, a half-open doorway is the biggest pair of scissors in the building."
          },
          "#165": {
            title: "Heard the motor hum as you raised a leg and snapped back inside",
            outcome: "The instant that relay clicked overhead, you yanked your legs back into the cab: \"No way am I auditioning for a guillotine!\" One second later, the car lurched upward by half a floor.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Sensed cab vibration and cable noise, retreating immediately to safety."
            },
            fact: "Sensed cab vibration and cable noise, retreating immediately to safety.",
            science: "The classic fatal elevator accident happens at the exact moment power returns while a passenger is half-in, half-out."
          },
          "#166": {
            title: "The Elevator Was Fixed",
            outcome: "They were halfway out when the power came back and the car started up. The meeting was one person short.",
            sync: {
              label: "100% Historical Sync",
              note: "Climbed through a half-suspended elevator gap without confirmed power lockout."
            },
            fact: "Climbed through a half-suspended elevator gap without confirmed power lockout.",
            science: "Being stuck inside an elevator will never suffocate you; crawling across the floor gap will."
          }
        }
      },
      ja: {
        location: "オフィスビル・5階と6階の間の昇降路",
        tarot: {
          prophecy: "「静止して見える巨獣も、ただ次の跳躍のために息を吸い直しているだけかもしれない。」",
          upright: "慎重な回避",
          reversed: "停滞の罠"
        },
        nodes: {
          "step1": {
            title: "五階半で止まった",
            ask: "まず何をした？",
            decoys: ["中で思いきり跳ね、六階まで上げようとした", "天井に登り、自分でロープを引いた"],
            truthLabel: "隙間に頭を出す。頭が通れば体も通る",
            desc: "エレベーターが階の途中で停止し、扉は五十センチこじ開けられている。同僚二人はもう脱出した。消防隊は向かっている途中で、このあと会議がある。",
            caption: "オフィスビル・こじ開けられた扉の先に廊下が見える",
            choices: [
              "あの隙間をくぐる気になれない、あぐらをかいて消防を待つ",
              "半身だけ出して跨げるか確かめる"
            ]
          },
          "step2": {
            title: "目の前のじゅうたん",
            ask: "どうやって外へ出た？",
            decoys: ["お尻から出る。何かあれば引っ込めやすい", "入口に横たわり、ついでに扉を押さえる"],
            truthLabel: "床に手をついて這い出す。壊れた物は動かない",
            desc: "廊下のじゅうたんは目の前。会議の時間だ。最後まで閉じ込められた一人にはなりたくない。",
            caption: "半開きの扉・廊下はすぐそこ",
            choices: [
              "ひとり座り直し、蒸し暑い中で消防を待つ",
              "前の二人は無事、手をついて這い出る"
            ]
          }
        },
        endings: {
          "#164": {
            title: "非常通話ボタンを押し、蒸し暑さと遅刻を受け入れて消防隊を待った",
            outcome: "かご内に座り込んで社内グループに「5.5階VIP観客席」と投稿。堂々と70分のサボりを満喫したあと、消防隊に安全に救出された。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "扉の隙間に廊下が見えていても、宙吊りのエレベーターから這い出さなかった。"
            },
            fact: "扉の隙間に廊下が見えていても、宙吊りのエレベーターから這い出さなかった。",
            science: "完全に電源遮断・ロックされるまで、半開きのエレベーター扉はビル内で最も危険な巨大なハサミだ。"
          },
          "#165": {
            title: "足を出す直前にモーターの唸り音を聞き、即座にかご内へ引っ込んだ",
            outcome: "頭上のリレーが鳴った瞬間、両足を引っ込めて叫んだ。「断頭台の試食になんてなるか！」その一秒後、かごは勢いよく半階分急上昇した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "かごの微振動とワイヤーの音を察知し、即座に安全圏へ退避した。"
            },
            fact: "かごの微振動とワイヤーの音を察知し、即座に安全圏へ退避した。",
            science: "故障エレベーターの死亡事故で最も多いのは、体が半分外に出た瞬間に電源が復旧するパターンだ。"
          },
          "#166": {
            title: "エレベーターは直った",
            outcome: "半分まで這い出たところで、突然動き出して上へ昇った。会議は一人足りなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "電源遮断を確認せず、宙吊りのエレベーター扉の隙間から這い出して脱出しようとした。"
            },
            fact: "電源遮断を確認せず、宙吊りのエレベーター扉の隙間から這い出して脱出しようとした。",
            science: "エレベーターに閉じ込められて窒息することはないが、階の隙間を跨げば命はない。"
          }
        }
      }
    },
    "s05_jet_intake_hat": {
      en: {
        location: "Airfield Apron / Jet Safety Red Line",
        tarot: {
          prophecy: "\"Once invisible wind coils into a vortex, it no longer tells feathers from bone.\"",
          upright: "Prudent Avoidance",
          reversed: "Invisible Vortex"
        },
        nodes: {
          "step1": {
            title: "The Hat and the Engine",
            ask: "How did they go after the cap?",
            decoys: ["Throw a wrench to pin the cap down", "Cast their jacket like a fishing net"],
            truthLabel: "Cross the line crouched; wind hits tall people",
            desc: "On the tarmac, a gust blows a worker's cap over the red line. It lands two meters from a running jet engine. The supervisor is about to take roll call.",
            caption: "Airport apron / Airliner idling just beyond the red safety line",
            choices: [
              "Accept the roll-call trouble: forget the cap and buy a new one tomorrow",
              "Crouch low and test the draft"
            ]
          },
          "step2": {
            title: "One Arm Away",
            ask: "How did they cover the last step?",
            decoys: ["Sit and hook it with a foot", "Stand at the intake to shield the cap"],
            truthLabel: "Dash in, grab, run; the engine can't react",
            desc: "The cap is an arm's length off, and the engine sounds the same as before. They look back. No supervisor yet.",
            caption: "By the red line · The cap just out of reach",
            choices: [
              "Crawl back behind the line and take the scolding",
              "One more step; grab it and run"
            ]
          }
        },
        endings: {
          "#167": {
            title: "Watched the cap get shredded in the turbine and kept your spot behind the line",
            outcome: "You gave your prized cap a crisp farewell salute from outside the red line: \"Bon voyage through the compressor blades!\" One lost hat beats becoming FOD.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Respected the safety boundary and refused to approach an idling jet engine for personal gear."
            },
            fact: "Respected the safety boundary and refused to approach an idling jet engine for personal gear.",
            science: "Even at ground idle, a jet engine's suction zone extends far wider than the intake lip looks."
          },
          "#168": {
            title: "Felt the airflow yank your collar and army-crawled back behind the line",
            outcome: "The instant the invisible vacuum grabbed your jacket, you dropped into a panicked seal-crawl back outside the red line: \"Asphalt's pretty warm today!\" Embarrassing, yes. Pureed, no.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Dropped your center of gravity and retreated the moment suction tugged at your clothes."
            },
            fact: "Dropped your center of gravity and retreated the moment suction tugged at your clothes.",
            science: "Once inside a turbofan's intake cone, shoe traction against asphalt stands zero chance."
          },
          "#169": {
            title: "One Short at Roll Call",
            outcome: "The moment they bent down, their feet left the ground. The engine took the cap and its owner. They died at the scene.",
            sync: {
              label: "100% Historical Sync",
              note: "Ignored the painted safety line and entered the intake hazard zone of a running jet engine."
            },
            fact: "Ignored the painted safety line and entered the intake hazard zone of a running jet engine.",
            science: "Suction in front of a jet intake has no polite warning ramp—cross that line and you lose the strength to turn back."
          }
        }
      },
      ja: {
        location: "軍民共用空港・駐機場安全レッドライン",
        tarot: {
          prophecy: "「目に見えぬ風も一度渦を巻けば、羽毛と骨肉の区別をつけなくなる。」",
          upright: "慎重な回避",
          reversed: "見えざる渦"
        },
        nodes: {
          "step1": {
            title: "帽子がエンジンの前へ",
            ask: "どうやって取りに行った？",
            decoys: ["レンチを投げ、まず帽子を押さえる", "上着を投網にして、帽子をすくい取る"],
            truthLabel: "身を低くして赤線を越える。風は高い所だけ",
            desc: "駐機場で、風が作業帽を赤線の向こうへ飛ばした。落ちたのは、動いているジェットエンジンの二メートル前。もうすぐ上司の点呼だ。",
            caption: "駐機場・赤い警戒線の向こうで旅客機がエンジン始動中",
            choices: [
              "点呼で叱られても仕方ない、帽子は諦めて明日買い直す",
              "身を屈めて赤線を跨ぎ風圧をみる"
            ]
          },
          "step2": {
            title: "あと腕一本",
            ask: "最後の一歩をどうした？",
            decoys: ["座って足で引っかける。足なら吸われにくい", "吸気口の前に立ち、帽子の風よけになる"],
            truthLabel: "駆け寄って取って逃げる。エンジンより速く",
            desc: "帽子まで腕一本。エンジン音はさっきと同じだ。振り返ると、上司はまだ来ていない。",
            caption: "駐機場の赤線際・帽子は腕一本先",
            choices: [
              "伏せて赤線の外へ戻り、叱られる",
              "あと一歩、またいで掴んで走る"
            ]
          }
        },
        endings: {
          "#167": {
            title: "帽子が吸い込まれて粉砕されるのを見送り、安全ラインを守った",
            outcome: "気流に消えた限定帽を安全ラインの外から見送り、「タービンでよい旅を」と敬礼。帽子一つで自分がミンチにならずに済んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "安全ラインの外を厳守し、私物を拾うためにエンジンへ近づかなかった。"
            },
            fact: "安全ラインの外を厳守し、私物を拾うためにエンジンへ近づかなかった。",
            science: "地上アイドリング時でもジェットエンジンの吸気範囲は、見た目より何倍も広い。"
          },
          "#168": {
            title: "ラインを跨いだ瞬間に襟を引っ張られ、即座に伏せて這い戻った",
            outcome: "見えない吸引力に襟を掴まれた瞬間、アザラシのように腹ばいでライン外へ退却。「今日のエプロンは温かいな」と誤魔化し、無様に生き延びた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "服を引っ張る強い吸気を感じて即座に重心を落とし、後方へ退避した。"
            },
            fact: "服を引っ張る強い吸気を感じて即座に重心を落とし、後方へ退避した。",
            science: "ターボファンの気流コーンに入れば、人間の靴底の摩擦力などアスファルトに全く歯が立たない。"
          },
          "#169": {
            title: "点呼に一人足りない",
            outcome: "かがんだ瞬間、体が地面から浮いた。帽子と一緒にエンジンへ吸い込まれ、その場で死亡。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "路面の安全警戒線を無視し、稼働中のジェットエンジン吸気危険区域に立ち入った。"
            },
            fact: "路面の安全警戒線を無視し、稼働中のジェットエンジン吸気危険区域に立ち入った。",
            science: "吸気口前方の吸引力に段階的な猶予はない。線を越えた瞬間に引き返す力は残っていない。"
          }
        }
      }
    },
    "s06_saw_own_branch": {
      en: {
        location: "Backyard / Six-Meter-Tall Old Oak",
        tarot: {
          prophecy: "\"Before you sever your link to the root, check which side of the cut you are sitting on.\"",
          upright: "Prudent Avoidance",
          reversed: "Cutting Off Retreat"
        },
        nodes: {
          "step1": {
            title: "The Branch Blocking the Sun",
            ask: "How did they go about cutting it?",
            decoys: ["Jump on the far end until it snaps", "Tie themselves to the branch; safety first"],
            truthLabel: "Sit on it and saw between them and the trunk",
            desc: "A homeowner hires someone to cut an oak branch that blocks the light. It's six meters up. They've brought a chainsaw.",
            caption: "Six meters up / Straddling the thick limb with a chainsaw",
            choices: [
              "Climb down and set up a long ladder, an hour lost",
              "Start the saw and notch the inner side"
            ]
          },
          "step2": {
            title: "One Third to Go",
            ask: "How did they handle the last third?",
            decoys: ["Scoot outward and let their weight help", "Ask the owner to stand below and catch"],
            truthLabel: "Finish in one go; then they can come down",
            desc: "The saw is two thirds of the way through. Down below, the homeowner checks their watch. \"Nearly done?\"",
            caption: "Up the tree · The homeowner checking his watch",
            choices: [
              "Knowing it'll take longer, stop the saw and hug the trunk to think",
              "Nearly through; finish it in one go"
            ]
          }
        },
        endings: {
          "#170": {
            title: "Abandoned the lazy tree-perch cut and climbed down for a long ladder",
            outcome: "Two centimeters into the bark, it hit you that you were starring in a Looney Tunes bit. You killed the saw and fetched a ladder: \"Almost became a live-action gravity demo.\"",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Realized you were straddling the drop side of the limb and stopped cutting at once."
            },
            fact: "Realized you were straddling the drop side of the limb and stopped cutting at once.",
            science: "Before starting a saw in the canopy, always check whether your seat is attached to the trunk or to thin air."
          },
          "#171": {
            title: "Ditched the saw and hugged the main trunk as the branch cracked",
            outcome: "At the first splintering snap, you tossed the chainsaw onto the lawn and latched onto the main trunk like a terrified koala. The saw broke; your spine didn't.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Dropped the chainsaw and clung to the inner trunk the moment the wood cracked."
            },
            fact: "Dropped the chainsaw and clung to the inner trunk the moment the wood cracked.",
            science: "Slapstick cartoon gags look funny on screen; in real life, six meters of gravitational acceleration awaits below."
          },
          "#172": {
            title: "They Did Come Down",
            outcome: "It was a clean cut. The branch fell six meters onto the stone patio with its passenger still on it. They died at the scene.",
            sync: {
              label: "100% Historical Sync",
              note: "Misjudged the fulcrum and sawed inward from the unsupported outer end of the branch."
            },
            fact: "Misjudged the fulcrum and sawed inward from the unsupported outer end of the branch.",
            science: "No matter how sharp your chainsaw is, gravity always sides with the outer half of the cut."
          }
        }
      },
      ja: {
        location: "民家の庭・高さ6メートルの古い樫の木",
        tarot: {
          prophecy: "「根との繋がりを断ち切る前に、自分が線のどちら側に立っているか確かめよ。」",
          upright: "慎重な回避",
          reversed: "退路の遮断"
        },
        nodes: {
          "step1": {
            title: "日差しを遮る枝",
            ask: "どうやって枝を切った？",
            decoys: ["枝の先で跳び続け、折れるのを待った", "まず体を枝にしっかり縛る。安全第一"],
            truthLabel: "枝に座り、自分と幹の間を切った",
            desc: "日当たりを遮る樫の枝を切ってほしいと頼まれた。高さは六メートル。チェーンソーを持ってきた。",
            caption: "地上6メートルの樹上・チェーンソーを持って枝に跨がる",
            choices: [
              "木を降りて長梯子を立てる、1時間ロス",
              "チェーンソーを始動、内側に受け口を切る"
            ]
          },
          "step2": {
            title: "残り三分の一",
            ask: "残り三分の一をどうした？",
            decoys: ["外側へ座り直し、体重で折るのを手伝う", "家主に真下へ立ってもらい、受け止めさせる"],
            truthLabel: "一気に切る。切り終われば下りられる",
            desc: "チェーンソーは三分の二まで進んだ。下で家主が時計を見る。「もう終わりそう？」",
            caption: "木の上・下で家主が時計を見ている",
            choices: [
              "長引くと分かっていても、鋸を止め幹に抱きついて考える",
              "もう切れる、一気に切り落とす"
            ]
          }
        },
        endings: {
          "#170": {
            title: "楽な樹上作業を諦め、大人しく降りて長梯子を借りてきた",
            outcome: "2センチほど切ったところでカートゥーンアニメの定番ネタだと気づき、慌ててエンジンを止めて梯子を取りに行った。「ニュートン力学の生教材になるところだった。」",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "切り落とされる側の枝に自分が座っていることに気づき、即座に作業を中止した。"
            },
            fact: "切り落とされる側の枝に自分が座っていることに気づき、即座に作業を中止した。",
            science: "樹上で作業する前には、自分の尻が幹に繋がっているか空中に繋がっているかを必ず確認すること。"
          },
          "#171": {
            title: "枝が裂ける音と同時に主幹へ抱きつき、腕の擦り傷だけで生還した",
            outcome: "木が裂ける音を聞いた瞬間チェーンソーを芝生へ投げ捨て、主幹にコアラのごとくしがみついた。チェーンソーは壊れたが、自分はしっかり木の上に残った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "木が裂ける音を聞いて即座に鋸を手放し、内側の幹にしがみついた。"
            },
            fact: "木が裂ける音を聞いて即座に鋸を手放し、内側の幹にしがみついた。",
            science: "アニメでお馴染みのギャグ展開も、現実では6メートル分の重力加速度が待っている。"
          },
          "#172": {
            title: "本当に下りられた",
            outcome: "切り口は見事だった。枝に乗ったまま六メートル下の石畳へ落ち、その場で死亡。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "力学の支点を見誤り、宙に浮いた外側に跨がったまま幹側の枝を切り落とした。"
            },
            fact: "力学の支点を見誤り、宙に浮いた外側に跨がったまま幹側の枝を切り落とした。",
            science: "チェーンソーがどれほど鋭くても、重力は常に切り口の外側に味方する。"
          }
        }
      }
    },
    "s07_airbag_seat": {
      en: {
        location: "Auto Shop Lot / Scrap Parts Corner",
        tarot: {
          prophecy: "\"Treating an explosive built to save you as a toy is just lighting your own fuse.\"",
          upright: "Prudent Avoidance",
          reversed: "Hidden Powder"
        },
        nodes: {
          "step1": {
            title: "The Airbag Dare",
            desc: "Garage workers pull an airbag from a junked car and wire it up. Switch on the power and it pops open. The bet: \"Test how strong it is and dinner's on us!\"",
            caption: "Auto shop lot / Live airbag module wired to jumper leads",
            ask: "Before saying yes, what did one worker do?",
            decoys: ["Touch the wires to see if the power's fresh", "Put an ear to it and ask if it's ready"],
            truthLabel: "Give it a pat and declare it a pillow",
            choices: [
              "Not trading your life for a late snack: pull the battery lead first",
              "Check the wiring and blanket thickness"
            ]
          },
          "step2": {
            title: "Ready to Switch On",
            desc: "Three blankets are stacked under the airbag. A coworker holds the wire, waiting for the word. Every phone is recording.",
            caption: "Under the tin roof / Coworker poised to touch wire to battery",
            ask: "When the power came on, what were they doing?",
            decoys: ["Leaning in to take its portrait up close", "Holding it down for an arm-wrestling match"],
            truthLabel: "Sitting on it cross-legged, like a magic carpet",
            choices: [
              "Be the buzzkill and test-fire it on a scrap tire first",
              "Airbags protect people; sit down on it"
            ]
          }
        },
        endings: {
          "#173": {
            title: "Resisted the peer pressure and tossed the airbag into hazardous scrap",
            outcome: "You pulled the battery clamp and told the crew: \"If you want to launch through the corrugated tin, be my guest.\" You missed out on free tacos, and the garage kept its roof.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Recognized that an airbag inflator packs real explosive force and aborted the prank."
            },
            fact: "Recognized that an airbag inflator packs real explosive force and aborted the prank.",
            science: "Airbags don't inflate with an air pump—they detonate solid propellant in thirty milliseconds."
          },
          "#174": {
            title: "Tested it with an old tire instead and watched it punch through the roof",
            outcome: "You swapped yourself out for a 20-kilo scrap tire. One deafening blast later, the tire punched clean through the shop's corrugated tin roof. All four hecklers went dead silent.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Decided at the last second to put a scrap tire on the module before powering it."
            },
            fact: "Decided at the last second to put a scrap tire on the module before powering it.",
            science: "Anything that can rocket a twenty-kilogram tire three stories skyward is not something your tailbone can negotiate with."
          },
          "#175": {
            title: "Dinner Never Came",
            outcome: "The power came on. The airbag burst open at over 300 km/h and launched them into the steel ceiling beam. The injuries were fatal.",
            sync: {
              label: "100% Historical Sync",
              note: "Sat directly atop an unsecured automotive airbag module and triggered it."
            },
            fact: "Sat directly atop an unsecured automotive airbag module and triggered it.",
            science: "An airbag saves lives inside a car only because the steering column and seatbelt share the violence of its blast."
          }
        }
      },
      ja: {
        location: "自動車整備工場の空き地・廃車部品置き場",
        tarot: {
          prophecy: "「身を守るための爆薬を玩具にするとき、それは自ら導火線に火をつけるに等しい。」",
          upright: "慎重な回避",
          reversed: "秘められた火薬"
        },
        nodes: {
          "step1": {
            title: "エアバッグの度胸試し",
            desc: "整備工場の従業員が、廃車から外したエアバッグに電線をつないだ。電気を流せば一気に開く。同僚が言う。「威力を体で試せたら夜食はおごり！」",
            caption: "工場の空き地・外されたエアバッグに配線が繋がれている",
            ask: "引き受ける前に、まず何をした？",
            decoys: ["電線に触り、電気が新鮮か確かめた", "耳を当てて、準備はいいかと聞いた"],
            truthLabel: "近づいて撫で、これは枕だと判定した",
            choices: [
              "夜食のために命は張らない、まずバッテリー線を抜く",
              "まず配線と布団の厚みを確かめる"
            ]
          },
          "step2": {
            title: "通電の準備",
            desc: "エアバッグの下には布団が三枚。同僚は電線を手に合図を待ち、全員がスマホで撮影中だ。",
            caption: "トタン屋根の下・同僚が電線を端子に当てようとしている",
            ask: "通電の瞬間、何をしていた？",
            decoys: ["顔を寄せて、エアバッグの肖像を撮影", "両手で押さえ、エアバッグと力比べ"],
            truthLabel: "上であぐら。空飛ぶじゅうたんの離陸待ち",
            choices: [
              "水を差して、まず廃タイヤで試し撃ちする",
              "人を守る装置だ、座ってみる"
            ]
          }
        },
        endings: {
          "#173": {
            title: "周りの煽りを耐え抜き、外したエアバッグをそのまま廃棄処分にした",
            outcome: "端子を外して「屋根を突き破りたい人からどうぞ」と一蹴。夜食のタダ飯は逃したが、整備工場の屋根は無事に保たれた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "火薬インフレータの威力が爆薬並みだと気づき、悪ふざけの実験を中止した。"
            },
            fact: "火薬インフレータの威力が爆薬並みだと気づき、悪ふざけの実験を中止した。",
            science: "エアバッグは空気入れで膨らむのではなく、固体火薬を1000分の30秒で爆発させて展開する。"
          },
          "#174": {
            title: "代わりに古タイヤを載せて実験し、吹っ飛んだ高さを見て青ざめた",
            outcome: "急遽20キロの廃タイヤを身代わりにして通電したところ、轟音とともにタイヤがトタン屋根を突き破って飛翔。煽っていた同僚4人は一瞬で静まり返った。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "直前で人間の代わりに廃タイヤを載せて通電することにした。"
            },
            fact: "直前で人間の代わりに廃タイヤを載せて通電することにした。",
            science: "20キロのタイヤを3階建ての高さまで吹き飛ばす威力を、尻で受け止められるはずがない。"
          },
          "#175": {
            title: "夜食にはありつけなかった",
            outcome: "通電した瞬間、エアバッグは時速三百キロ超で開き、体を天井の鉄骨まで打ち上げた。助からなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "固定されていない自動車用エアバッグモジュールの上に直接座って通電起爆した。"
            },
            fact: "固定されていない自動車用エアバッグモジュールの上に直接座って通電起爆した。",
            science: "車内のエアバッグが命を救えるのは、ステアリングとシートベルトがその爆発力を分担しているからだ。"
          }
        }
      }
    },
    "s09_train_surfing": {
      en: {
        location: "Elevated Rail / Express Train Roof",
        tarot: {
          prophecy: "\"Not seeing a ceiling above you does not mean the sky hasn't hung a low doorframe.\"",
          upright: "Prudent Avoidance",
          reversed: "No Escape Overhead"
        },
        nodes: {
          "step1": {
            title: "A Million-View Video",
            ask: "What did the star of the video do first?",
            decoys: ["Ride the coupling like a rocking horse", "Hang out the door so the wind does their hair"],
            truthLabel: "Climb up and poke their head over the roof",
            desc: "On an elevated train at night, a friend pulls out an action camera and promises a million views. Between two cars, a ladder leads up to the roof.",
            caption: "Elevated track / Maintenance ladder leading up to the roof",
            choices: [
              "Not gambling on this video: stick the camera inside the window",
              "Climb two rungs to test wind"
            ]
          },
          "step2": {
            title: "Steadier Than It Looks",
            ask: "What did they do for the camera?",
            decoys: ["Run forward to see who's faster, them or it", "Raise a hand to high-five the bridge"],
            truthLabel: "Arms wide, back to the front; it's far away",
            desc: "They're on the roof. It's windy, but they can stand. The friend is filming from behind, and far ahead there's a bridge.",
            caption: "On the roof · Your buddy holding up a phone",
            choices: [
              "Better laughed at: stay flat in the groove and film",
              "The bridge is far; stand up, arms wide, for a clip"
            ]
          }
        },
        endings: {
          "#176": {
            title: "Stayed in the air-conditioned coach and skipped the \"urban surfing\" stunt",
            outcome: "You stuck the action cam to the inside of the window for a clean time-lapse: \"Free A/C beats eating bugs at eighty clicks.\" Same skyline, zero concussions.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Spotted low tunnel clearance lights and abandoned the roof-climb idea."
            },
            fact: "Spotted low tunnel clearance lights and abandoned the roof-climb idea.",
            science: "High-voltage catenary wires often hang less than a meter above a train roof—you don't even need a bridge to enter the arc zone."
          },
          "#177": {
            title: "Flattened yourself against the steel roof as the overpass roared inches above",
            outcome: "Seeing the dark overpass loom, you went full pancake in the roof trough. Steel beams cleared your spine by five centimeters; you bailed at the very next station.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Sensed the speed and looming shadow, hugging the roof steel flat."
            },
            fact: "Sensed the speed and looming shadow, hugging the roof steel flat.",
            science: "Standing on an 80 km/h train roof means fighting not only the wind, but every single overpass on the line."
          },
          "#178": {
            title: "The Bridge Was on Time",
            outcome: "They were laughing at the camera and didn't catch what the friend was shouting. The bridge arrived, a little lower than they were tall. They died at the scene.",
            sync: {
              label: "100% Historical Sync",
              note: "Stood atop a speeding train roof for footage without watching overhead clearance."
            },
            fact: "Stood atop a speeding train roof for footage without watching overhead clearance.",
            science: "Tunnels and overpasses are built for the height of the train, never for someone standing on top of it."
          }
        }
      },
      ja: {
        location: "高架鉄道・高速列車の屋根上",
        tarot: {
          prophecy: "「頭上の境界が見えないからといって、空が低い鴨居を設けていないわけではない。」",
          upright: "慎重な回避",
          reversed: "逃げ場なき天網"
        },
        nodes: {
          "step1": {
            title: "百万再生の動画",
            ask: "まず何をした？",
            decoys: ["連結器にまたがり、木馬のように揺れた", "ドアを開けてぶら下がり、風で髪を整えた"],
            truthLabel: "はしごを登り、屋根から頭を出してみた",
            desc: "夜の高架列車で、友人がアクションカメラを取り出した。百万再生の動画を撮ろうと言う。車両の間には屋根へ続くはしごがある。",
            caption: "高架軌道・車両後端の梯子が屋根へと続いている",
            choices: [
              "この動画に賭ける気はない、カメラを窓の内側に貼って撮る",
              "梯子を二段登って風を確かめる"
            ]
          },
          "step2": {
            title: "思ったより安定した屋根",
            ask: "どんなポーズを取った？",
            decoys: ["屋根の上を走り、列車と速さを競う", "右手を上げて待ち、橋とハイタッチする"],
            truthLabel: "前に背を向けて両手を広げる。橋はまだ遠い",
            desc: "屋根に上がった。風は強いが立てる。後ろで友人がカメラを構え、はるか前方には橋が見える。",
            caption: "屋根の上・仲間がスマホを構える",
            choices: [
              "笑われてもいい、溝に伏せたまま撮る",
              "橋はまだ遠い、立って両手を広げて撮る"
            ]
          }
        },
        endings: {
          "#176": {
            title: "冷房の効いた車内に留まり、屋根上での「都市サーフィン」を諦めた",
            outcome: "窓の内側にカメラを固定してタイムラプス撮影。「涼しい顔して高架の夜景を撮れるのに、屋根で砂を食う必要はない。」安全に動画を仕上げた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "トンネル入口の低い警告灯を見て、屋根に登る考えを捨てた。"
            },
            fact: "トンネル入口の低い警告灯を見て、屋根に登る考えを捨てた。",
            science: "電車の屋根と高圧架線の距離は1メートル未満のことも多く、橋にぶつかる前に感電アーク圏内に入る。"
          },
          "#177": {
            title: "屋根に登った直後に跨線橋が迫るのを察知し、必死に伏せて九死に一生を得た",
            outcome: "跨線橋の影が迫った瞬間、ヤモリのように溝へ張り付いて背中と鉄骨の隙間5センチをやり過ごした。次の駅で即座に下車した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "風速の速さと前方の影に気づき、即座に屋根の鉄板へ身を伏せた。"
            },
            fact: "風速の速さと前方の影に気づき、即座に屋根の鉄板へ身を伏せた。",
            science: "時速80キロの列車屋根に立つということは、風圧だけでなく沿線すべての跨線橋を敵に回すことだ。"
          },
          "#178": {
            title: "橋は時間どおりに来た",
            outcome: "カメラに向かって大笑いし、友人の叫び声は聞こえなかった。来た橋は、立った背丈より少し低かった。その場で死亡。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "高速走行中の列車屋根に立ち上がり、前方の高さ制限構造物を見落とした。"
            },
            fact: "高速走行中の列車屋根に立ち上がり、前方の高さ制限構造物を見落とした。",
            science: "トンネルも跨線橋も車両の高さ分しか余裕を見ておらず、屋根の上に立つ人間のスペースなど存在しない。"
          }
        }
      }
    },
    "s10_woodchipper_bar": {
      en: {
        location: "Logging Yard / Heavy Diesel Woodchipper",
        tarot: {
          prophecy: "\"Anything poked into a toothed throat becomes the handle that drags you in.\"",
          upright: "Prudent Avoidance",
          reversed: "Bitten Back"
        },
        nodes: {
          "step1": {
            title: "The Chipper Is Jammed",
            ask: "How did the worker clear the branch?",
            decoys: ["Feed in a thicker one to push it through", "Stand on the hopper and stomp it down"],
            truthLabel: "Poke it with rebar; it's longer than an arm",
            desc: "A thick branch is stuck in the mouth of a wood chipper, and the drum is still turning. The foreman says not to switch it off. Restarting takes twenty minutes.",
            caption: "Work yard / Thick limb jammed in the chipper chute",
            choices: [
              "Not doing it yourself: hand the rebar to the foreman",
              "Nudge the branch with the rebar"
            ]
          },
          "step2": {
            title: "It Moved a Little",
            ask: "What did the worker do next?",
            decoys: ["Tie it to a wrist so the machine can't steal it", "Put their head in to see the branch's side"],
            truthLabel: "Shove it all the way; pull back if it sticks",
            desc: "The rebar hits the branch, and the branch shifts. The foreman shouts: \"Yes! Just like that!\"",
            caption: "At the feed chute · The foreman watching",
            choices: [
              "Shut it down anyway and get called slow",
              "One harder push; if it catches, pull back"
            ]
          }
        },
        endings: {
          "#179": {
            title: "Ignored the rush, killed the master switch, and waited fifteen minutes for spin-down",
            outcome: "You handed the rebar to the foreman and excused yourself to the restroom. In the end, everyone shut off the engine and waited for a full stop before clearing the jam.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Followed lockout protocol and waited for complete power-off before clearing the hopper."
            },
            fact: "Followed lockout protocol and waited for complete power-off before clearing the hopper.",
            science: "A woodchipper devours hardwood in a tenth of a second; it cannot tell steel rebar from a human forearm."
          },
          "#180": {
            title: "Let go the instant the blades grabbed the rebar, watching it turn to shrapnel",
            outcome: "The split second the teeth bit the rod, you threw your hands open and fell backward: \"Enjoy the iron dessert!\" The chipper chewed up the bar and stalled—both hands still attached.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Released the rebar immediately when the drum caught it instead of playing tug-of-war."
            },
            fact: "Released the rebar immediately when the drum caught it instead of playing tug-of-war.",
            science: "Never poke any handheld tool into a spinning hopper—the machine has a hundred times your torque."
          },
          "#181": {
            title: "The Jam Was Cleared",
            outcome: "The drum caught the rebar, and then a sleeve. The machine was off for a lot longer than twenty minutes. The worker died at the scene.",
            sync: {
              label: "100% Historical Sync",
              note: "Poked a long steel bar into a running woodchipper hopper without shutting down the engine."
            },
            fact: "Poked a long steel bar into a running woodchipper hopper without shutting down the engine.",
            science: "To an industrial woodchipper, the tighter you grip your tool, the better a tow rope it makes."
          }
        }
      },
      ja: {
        location: "伐採現場の空き地・大型ディーゼル粉砕機",
        tarot: {
          prophecy: "「鋭い牙の喉に差し込まれたものは何であれ、お前を引きずり込む取っ手に変わる。」",
          upright: "慎重な回避",
          reversed: "牙の逆襲"
        },
        nodes: {
          "step1": {
            title: "木材粉砕機が詰まった",
            ask: "どうやって枝を取り除いた？",
            decoys: ["もっと太い枝を入れて、前の枝を押し込む", "投入口に乗って、足で踏み込む"],
            truthLabel: "長い鉄筋でつつく。腕より長いから安全だ",
            desc: "太い枝が粉砕機の投入口に引っかかり、ドラムはまだ回っている。現場監督は止めるなと言う。再起動に二十分かかるからだ。",
            caption: "作業場・チッパーの投入口に太い枝が詰まっている",
            choices: [
              "自分ではやりたくない、鉄筋を親方に渡す",
              "鉄筋を拾い投入口の縁で突いてみる"
            ]
          },
          "step2": {
            title: "少し動いた気がする",
            ask: "次にどうした？",
            decoys: ["鉄筋を手首に縛る。機械に取られないように", "頭を入れてのぞき、枝の言い分を聞く"],
            truthLabel: "奥まで強く押す。詰まったら抜けばいい",
            desc: "鉄筋が枝に当たり、枝が少し動いた。横で監督が叫ぶ。「そう！その調子！」",
            caption: "投入口のそば・親方が横で見ている",
            choices: [
              "それでも止めて再始動、遅いと怒られる",
              "もう一押し、引っかかったら抜く"
            ]
          }
        },
        endings: {
          "#179": {
            title: "15分待って刃が止まる手間を惜しまず、まず主電源を切った",
            outcome: "一番急かす監督に鉄筋を押し付けてトイレへ避難し、結局は主電源を落として回転が完全に止まってから詰まりを取り除いた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "機械の安全規定を守り、完全に電源を遮断・ロックしてから投入口を清掃した。"
            },
            fact: "機械の安全規定を守り、完全に電源を遮断・ロックしてから投入口を清掃した。",
            science: "チッパーが硬木を噛み砕くのにかかる時間は0.1秒。鉄筋と人間の腕の区別などつくはずもない。"
          },
          "#180": {
            title: "鉄筋が巻き込まれた瞬間に手を放して退き、棒だけが鉄屑になった",
            outcome: "刃が鉄筋を噛んだ瞬間に手を放して後ろへ尻餅をついた。「鉄分補給にどうぞ！」機械は鉄筋を噛み砕いて停止したが、両手は無事だった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "刃が鉄筋の先端を噛んだ際、機械と綱引きをせず即座に手を放した。"
            },
            fact: "刃が鉄筋の先端を噛んだ際、機械と綱引きをせず即座に手を放した。",
            science: "回転中の投入口に手持ちの道具を入れてはいけない。機械のトルクは人間の100倍ある。"
          },
          "#181": {
            title: "枝は片づいた",
            outcome: "ドラムは鉄筋をくわえ、続いて袖もくわえた。機械が止まったのは二十分どころではなかった。その場で死亡。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "エンジンを止めずに長い鉄棒を高速粉砕機の投入口へ差し込んで詰まりを解消しようとした。"
            },
            fact: "エンジンを止めずに長い鉄棒を高速粉砕機の投入口へ差し込んで詰まりを解消しようとした。",
            science: "産業用粉砕機にとって、あなたが強く握りしめる道具ほど、あなたを引き込む便利なロープになる。"
          }
        }
      }
    },
    "s12_barrel_peek": {
      en: {
        location: "Outdoor Shooting Range / Firing Line",
        tarot: {
          prophecy: "\"The longest two seconds on earth exist solely to test how you judge silence.\"",
          upright: "Prudent Avoidance",
          reversed: "Two Seconds Late"
        },
        nodes: {
          "step1": {
            title: "Nothing Came Out",
            ask: "How did they check it first?",
            decoys: ["Pull five more times, in case it didn't hear", "Slap it on the table, like fixing an old TV"],
            truthLabel: "Turn it around to look for a jam in the side",
            desc: "At the shooting range, someone pulls the trigger. There's a dull click, and no bullet.",
            caption: "Outdoor range / Dead click after pulling the trigger",
            choices: [
              "Something feels off; tell your friend to look down it himself",
              "Angle the gun to check ejection"
            ]
          },
          "step2": {
            title: "Silent for Several Seconds",
            ask: "How did they check the barrel?",
            decoys: ["Blow into it; if it whistles, it's clear", "Stick in a pinky and feel around"],
            truthLabel: "Put an eye to the muzzle and look in",
            desc: "Nothing's stuck in the side, and the gun has been quiet for several seconds. A friend says: \"Maybe the barrel's blocked?\"",
            caption: "At the firing line · A friend offering advice",
            choices: [
              "Hold your patience: lay it muzzle-down on the bench for a minute",
              "Look down the muzzle to see if it's blocked"
            ]
          }
        },
        endings: {
          "#182": {
            title: "Kept the muzzle pointed downrange at the dirt for thirty seconds without peeking",
            outcome: "You told your buddy to hold the flashlight himself if he was so curious, kept the gun aimed safely into the berm for a full minute, then cleared the chamber.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Followed misfire protocol and kept the barrel pointed in a safe direction."
            },
            fact: "Followed misfire protocol and kept the barrel pointed in a safe direction.",
            science: "A \"hangfire\" by definition means the primer takes a few extra seconds after the trigger pull to ignite the powder."
          },
          "#183": {
            title: "Remembered hangfire warnings just before peeking and swung the barrel away",
            outcome: "Right before leaning in, your gut screamed and you angled the muzzle into the dirt. Two seconds later—BANG—a round tore into the mud inches from your boots.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Recalled hangfire risk just before looking down the bore and pointed it at the ground."
            },
            fact: "Recalled hangfire risk just before looking down the bore and pointed it at the ground.",
            science: "Many misfires aren't dead—they're just burning two seconds slower than you expected."
          },
          "#184": {
            title: "The Barrel Was Clear",
            outcome: "The round was only a few seconds late. It came out just as they looked in. They died at the scene.",
            sync: {
              label: "100% Historical Sync",
              note: "Failed to wait after a misfire and pointed the muzzle directly at your own face to inspect."
            },
            fact: "Failed to wait after a misfire and pointed the muzzle directly at your own face to inspect.",
            science: "The one rule of a gun barrel is simple: never point it at anything you aren't prepared to erase."
          }
        }
      },
      ja: {
        location: "屋外射撃場・射撃ライン",
        tarot: {
          prophecy: "「最も長い二秒間は、お前が静寂をどう見誤るかを試すために用意されている。」",
          upright: "慎重な回避",
          reversed: "遅れてきた一点"
        },
        nodes: {
          "step1": {
            title: "弾が出てこない",
            ask: "まずどうやって調べた？",
            decoys: ["あと五回引く。聞こえなかったのかもしれない", "机に二回叩きつける。家電はこれで直る"],
            truthLabel: "銃を回して横を見る。何か詰まっていないか",
            desc: "射撃場で引き金を引いた。鈍い音がしただけで、弾が出ない。",
            caption: "屋外射撃場・引き金を引いても発射されない",
            choices: [
              "どうもおかしい、のぞくなら自分でやれと友人に言い返す",
              "銃を横に向けて排莢口を確認する"
            ]
          },
          "step2": {
            title: "数秒間の静けさ",
            ask: "どうやって銃身を確かめた？",
            decoys: ["銃口に息を吹く。音が鳴れば通っている", "小指を入れて、何かあるか探ってみた"],
            truthLabel: "銃口に目を当てて、中をのぞいた",
            desc: "横には何も詰まっておらず、銃は数秒間静かなままだ。友人が言う。「銃身が詰まってるんじゃない？」",
            caption: "射座の前・友人が横から口を出す",
            choices: [
              "はやる気を抑え、銃口を下に台へ置いて一分待つ",
              "銃口から中が詰まっていないか覗く"
            ]
          }
        },
        endings: {
          "#182": {
            title: "銃口を何もない土手へ向けたまま30秒待ち、決して覗き込まなかった",
            outcome: "「照らしたいなら自分で前に立て」と友人を黙らせ、土嚢に向かってきっちり1分待ってから安全に排莢して引き上げた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "射撃の安全規則を守り、不発時も銃口を安全な方向へ向け続けた。"
            },
            fact: "射撃の安全規則を守り、不発時も銃口を安全な方向へ向け続けた。",
            science: "「遅発（ハングファイア）」とは、引き金を引いて数秒後に弾薬が本格的に点火する現象を指す。"
          },
          "#183": {
            title: "覗き込む寸前に警告を思い出し、慌てて銃口を逸らした",
            outcome: "顔を寄せる直前に嫌な予感がして銃口を地面へ向けた——2秒後「ズドン！」と足元数センチの土が吹き飛び、間一髪で頭を撃ち抜かれずに済んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "銃腔を覗き込む直前に遅発リスクを思い出し、銃口を地面へ向けた。"
            },
            fact: "銃腔を覗き込む直前に遅発リスクを思い出し、銃口を地面へ向けた。",
            science: "多くの不発弾は壊れているのではなく、あなたが思っているより2秒だけゆっくり燃えているだけだ。"
          },
          "#184": {
            title: "銃身は詰まっていなかった",
            outcome: "弾は数秒遅れていただけ。目を当てたちょうどその時に出てきた。その場で死亡。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "不発発生時に規定時間待たず、銃口を直接自分の顔に向けて確認した。"
            },
            fact: "不発発生時に規定時間待たず、銃口を直接自分の顔に向けて確認した。",
            science: "銃口を絶対に向けてはならない場所は、あなたが破壊したくないものすべてだ。"
          }
        }
      }
    },
    "s13_umbrella_jump": {
      en: {
        location: "3rd-Floor Dorm Window / Courtyard Lawn",
        tarot: {
          prophecy: "\"The romance of riding the wind belongs to feathers, not nylon and thin aluminum ribs.\"",
          upright: "Prudent Avoidance",
          reversed: "Blind Faith in Air"
        },
        nodes: {
          "step1": {
            title: "The Black Umbrella",
            ask: "After saying yes, what came first?",
            decoys: ["Borrow a second one, for balance", "Drop the umbrella first to see if it's hurt"],
            truthLabel: "Look down from the third floor at the gasping crowd",
            desc: "In a dorm, roommates put up 2,000: it goes to whoever jumps from the third floor with this big black umbrella. A crowd waits below with phones out.",
            caption: "Third-floor sill / Crowd below aiming phone cameras upward",
            choices: [
              "Test the umbrella in the breeze",
              "Step onto the sill with umbrella"
            ]
          },
          "step2": {
            title: "It Does Feel Floaty",
            ask: "How did they jump?",
            decoys: ["With a run-up; every takeoff needs a runway", "Closed, opening it midair like a parachute"],
            truthLabel: "Both hands on the handle, like a gentleman",
            desc: "A gust lifts the umbrella a little, and flying suddenly seems possible. Below, someone starts the countdown on a megaphone.",
            caption: "Third-floor sill · A megaphone countdown below",
            choices: [
              "Against the countdown below, blame a bent rib and pull your leg in",
              "The wind's lifting it; grip tight and jump"
            ]
          }
        },
        endings: {
          "#185": {
            title: "Held the umbrella into the wind, watched the ribs invert, and canceled the jump",
            outcome: "You poked the umbrella out the window to test the draft; the ribs snapped inside-out like a wilted tulip. You folded it back in: \"Flight canceled due to structural failure.\"",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Felt the wind flip the umbrella at the sill and called off the jump."
            },
            fact: "Felt the wind flip the umbrella at the sill and called off the jump.",
            science: "A parachute spans tens of square meters; a one-meter umbrella won't shave ten percent off your impact speed."
          },
          "#186": {
            title: "Woke up mid-stride on the sill and scrambled awkwardly back inside",
            outcome: "One glance down at the unforgiving concrete cured your curiosity. You pulled your leg back inside: \"Tailwind's off today.\" Intact femurs beat looking like Mary Poppins.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Realized the true drop to the concrete and climbed back into the dorm."
            },
            fact: "Realized the true drop to the concrete and climbed back into the dorm.",
            science: "Fairy tales never calculate terminal velocity; real-world concrete always does."
          },
          "#187": {
            title: "The Umbrella Bloomed",
            outcome: "\"Do I look like a gentleman?\" Then they jumped from the third floor, umbrella up. Half a second later it turned inside out. They could not be saved.",
            sync: {
              label: "100% Historical Sync",
              note: "Overestimated an everyday umbrella's drag and frame strength and jumped from three stories up."
            },
            fact: "Overestimated an everyday umbrella's drag and frame strength and jumped from three stories up.",
            science: "An umbrella is engineered to shed rain, not absorb the kinetic energy of a falling adult."
          }
        }
      },
      ja: {
        location: "大学寮3階・窓枠と中庭の芝生",
        tarot: {
          prophecy: "「風に乗って飛ぶロマンは鳥の羽のものだ、布地と細いアルミ骨のものではない。」",
          upright: "慎重な回避",
          reversed: "気流への盲信"
        },
        nodes: {
          "step1": {
            title: "三階の黒い傘",
            ask: "引き受けて、まず何をした？",
            decoys: ["もう一本借りる。左右にあれば釣り合う", "先に傘だけ落とし、けがをしないか見た"],
            truthLabel: "三階から、どよめく人だかりを見下ろした",
            desc: "学生寮で、ルームメイトが二千元を出し合った。この大きな黒い傘を差して三階から飛んだ者がもらえる。下には撮影待ちの人だかり。",
            caption: "3階の窓枠・下の寮生たちがスマホを構えて見上げる",
            choices: [
              "まず窓から傘を出して風を試す",
              "傘を広げて窓枠に立ち下を見る"
            ]
          },
          "step2": {
            title: "本当に浮きそうな傘",
            ask: "どうやって飛んだ？",
            decoys: ["部屋の入口から助走。離陸には滑走路がいる", "飛んでから開く。落下傘はそういうものだ"],
            truthLabel: "両手で柄を握り、紳士のように飛んだ",
            desc: "風が傘をふわりと持ち上げ、本当に飛べる気がした。下では拡声器のカウントダウンが始まる。",
            caption: "三階の窓枠・下で拡声器がカウントダウン",
            choices: [
              "下のカウントダウンに逆らい、骨が曲がったと言って足を戻す",
              "風が傘を持ち上げた、握って跳ぶ"
            ]
          }
        },
        endings: {
          "#185": {
            title: "傘を広げただけで風に骨をひっくり返され、即座に飛び降り実験を中止した",
            outcome: "窓から傘を突き出して風を受けさせた瞬間、骨がラッパのように裏返った。「実測により飛行不能と判明」と傘を畳み、タダで物理の授業をしてやった。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "3階の窓際で風力を確かめ、傘では到底支えられないと悟って中止した。"
            },
            fact: "3階の窓際で風力を確かめ、傘では到底支えられないと悟って中止した。",
            science: "パラシュートの面積は数十平方メートルある。1平方メートル未満の傘では1割の減速すら無理だ。"
          },
          "#186": {
            title: "片足を窓枠に出した瞬間に我に返り、無様に部屋へ這い戻った",
            outcome: "真下の硬いコンクリートを見て正気に戻り、そっと足を引っ込めた。「今日の風は気難しいな。」紳士を気取るより足の骨が無事な方が大事だ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "3階下のコンクリートまでの距離を自覚し、跳躍を中止して部屋へ戻った。"
            },
            fact: "3階下のコンクリートまでの距離を自覚し、跳躍を中止して部屋へ戻った。",
            science: "童話の傘飛行では終端速度を計算する必要はないが、現実のコンクリートは容赦なく計算する。"
          },
          "#187": {
            title: "傘が花開いた",
            outcome: "「紳士に見える？」と叫び、傘を差して三階から飛んだ。半秒もしないうちに傘は裏返った。助からなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "日用品の雨傘の空気抵抗と骨組み強度を過信し、3階から飛び降りた。"
            },
            fact: "日用品の雨傘の空気抵抗と骨組み強度を過信し、3階から飛び降りた。",
            science: "普通の雨傘は雨を防ぐための道具であり、大人の自由落下エネルギーを受け止める設計にはなっていない。"
          }
        }
      }
    },
    "s14_nohands_moto": {
      en: {
        location: "Mountain Highway / Downhill Guardrail",
        tarot: {
          prophecy: "\"The rider who drops the reins looks freest—until the front tire meets its first pebble.\"",
          upright: "Prudent Avoidance",
          reversed: "Unbridled Speed"
        },
        nodes: {
          "step1": {
            title: "Longest Ride Wins",
            ask: "How did they begin?",
            decoys: ["Stand on the seat first, for a better angle", "Close their eyes first, to feel the road"],
            truthLabel: "Left hand off first; one at a time is prudent",
            desc: "On a straight downhill mountain road, some bikers film a contest: who can ride longest with no hands? At ninety kilometers an hour, it's the next rider's turn.",
            caption: "Mountain road / Sportbike entering a fast downhill straight",
            choices: [
              "Better uncool: keep both hands on the bars the whole way",
              "Lift left hand on the straightaway"
            ]
          },
          "step2": {
            title: "The Bike Rides Itself",
            ask: "How did they make the video cooler?",
            decoys: ["Make a heart overhead for the friends behind", "Turn and wave; the bike can watch the road"],
            truthLabel: "Arms wide, five more seconds; it knows the way",
            desc: "Left hand off, and the bike is steady. So the right hand comes off too. Behind, a friend gives a thumbs up.",
            caption: "Ninety km/h · A friend giving a thumbs-up behind",
            choices: [
              "Hands back on the bars and get teased",
              "It self-corrected; hold it five more seconds"
            ]
          }
        },
        endings: {
          "#188": {
            title: "Rode the mountain road like a boring adult and uploaded unremarkable footage",
            outcome: "You kept both hands glued to the bars all the way down, then zoomed in during editing to crop out the triple clamp. Same likes, zero road rash.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Refused the group's no-hands motorcycle stunt challenge."
            },
            fact: "Refused the group's no-hands motorcycle stunt challenge.",
            science: "Two-wheeled stability relies on micro-inputs at the bars; one stray pebble can trigger a violent tank-slapper."
          },
          "#189": {
            title: "Bars wobbled after three seconds; grabbed the brakes and low-sided into the rail",
            outcome: "The instant the front wheel hopped over a reflector and started shaking, you snatched the bars and tapped the brakes. The fairings got shredded against the guardrail, but you walked away with scrapes.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Grabbed the bars and slowed down at the first sign of speed wobble, escaping with minor scrapes."
            },
            fact: "Grabbed the bars and slowed down at the first sign of speed wobble, escaping with minor scrapes.",
            science: "A cool 10-second clip is never worth an irreversible death wobble."
          },
          "#190": {
            title: "The Bike Didn't Know the Way",
            outcome: "The front wheel hit a seam in the road and the bars began to thrash. Bike and rider hit the guardrail. They died at the scene. The video came out sharp.",
            sync: {
              label: "100% Historical Sync",
              note: "Released both handlebars at high speed to pose for a video."
            },
            fact: "Released both handlebars at high speed to pose for a video.",
            science: "The asphalt does not flatten itself out to match your video editing rhythm."
          }
        }
      },
      ja: {
        location: "山間部の県道・直線下り坂のガードレール",
        tarot: {
          prophecy: "「手綱を放した騎士は最も自由に見えるが、それは前輪が最初の小石に出会うまでだ。」",
          upright: "慎重な回避",
          reversed: "手綱なき暴走"
        },
        nodes: {
          "step1": {
            title: "一番長い人が一番かっこいい",
            ask: "どうやって始めた？",
            decoys: ["まずシートに立つ。高いほうが映える", "まず目を閉じ、心で道を感じる"],
            truthLabel: "まず左手を放す。一本ずつが慎重なやり方",
            desc: "まっすぐな下りの山道で、バイク仲間が動画を撮っている。手放しで一番長く走った者の勝ち。時速九十キロ、次の番が来た。",
            caption: "山道・バイクが高速で下りの直線に進入する",
            choices: [
              "格好悪くていい、ハンドルを握ったまま走り切る",
              "まず左手を離し腰でバランスを取る"
            ]
          },
          "step2": {
            title: "バイクは勝手に走る",
            ask: "どうやってもっとかっこよくした？",
            decoys: ["頭上でハートを作り、後ろの仲間に捧げる", "振り返ってカメラに手を振る。前はバイク任せ"],
            truthLabel: "両手を広げてあと五秒。バイクが道を知っている",
            desc: "左手を放してもバイクは安定している。右手も放した。後ろで仲間が親指を立てる。",
            caption: "時速九十キロ・後ろで友人が親指を立てる",
            choices: [
              "ハンドルに手を戻し、早いと笑われる",
              "揺れても戻った、あと5秒粘る"
            ]
          }
        },
        endings: {
          "#188": {
            title: "大人しくハンドルを握って走り切り、見どころのない凡庸な動画を提出した",
            outcome: "両手でしっかりハンドルを握って下り切り、帰宅後の編集でハンドルが映らないようズーム拡大した。編集技術で同じだけ「いいね」は稼げる。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "仲間の両手放しパフォーマンス対決を断った。"
            },
            fact: "仲間の両手放しパフォーマンス対決を断った。",
            science: "二輪車の安定は細かな舵角修正と重心移動に依存しており、小石一つで激しいシミー現象（デスウォブル）が起きる。"
          },
          "#189": {
            title: "3秒でハンドルが暴れ出し、急いでブレーキを握ってガードレールに擦り転倒した",
            outcome: "キャッツアイを踏んでハンドルが暴れた瞬間、即座に握り直して減速した。「今のは限界テストだ」と強がったが、カウルは削れても体は擦り傷だけで済んだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "ハンドルのブレの予兆で緊急に握り直して減速し、軽傷の転倒で済んだ。"
            },
            fact: "ハンドルのブレの予兆で緊急に握り直して減速し、軽傷の転倒で済んだ。",
            science: "格好いいショート動画の代償が、制御不能なデスウォブルであってはならない。"
          },
          "#190": {
            title: "バイクは道を知らなかった",
            outcome: "前輪が路面の継ぎ目を踏み、ハンドルが暴れ出した。バイクごとガードレールに激突し、その場で死亡。動画は鮮明だった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "高速走行中にバイクのハンドルから両手を離してポーズをとった。"
            },
            fact: "高速走行中にバイクのハンドルから両手を離してポーズをとった。",
            science: "路面はあなたの動画編集のテンポに合わせて完全に平らになってくれるわけではない。"
          }
        }
      }
    },
    "s17_centrifuge_lid": {
      en: {
        location: "Biotech Lab / High-Speed Centrifuge Room",
        tarot: {
          prophecy: "\"Those too impatient to wait for a storm to pass often pry open the very door holding it in.\"",
          upright: "Prudent Avoidance",
          reversed: "Shattered Containment"
        },
        nodes: {
          "step1": {
            title: "The Centrifuge Won't Open",
            ask: "How did the researcher go after the samples?",
            decoys: ["Hug the machine until it calms down", "Tip it over so the samples slide to the lid"],
            truthLabel: "Nudge the lid with a screwdriver, gently",
            desc: "A lab centrifuge has finished its run, and three days of samples are inside. But the panel has crashed, the lid is locked, and it's still spinning.",
            caption: "Inside the lab / Centrifuge still whining at high RPM",
            choices: [
              "Anxious about the samples, but go make coffee and let it stop",
              "Nudge the lid with the flathead"
            ]
          },
          "step2": {
            title: "The Lid Is Loose",
            ask: "What did the researcher do next?",
            decoys: ["Reach in and brake it by hand", "Jam the screwdriver in as a hint to stop"],
            truthLabel: "Pry it open now; it's nearly stopped",
            desc: "The screwdriver slides in and the lid gives a little. The machine is quieter than before. A coworker says: \"It must be about to stop, right?\"",
            caption: "Lab · A colleague offering advice",
            choices: [
              "Worried about the samples, but wait ten more minutes",
              "It's nearly stopped; pry the latch open now"
            ]
          }
        },
        endings: {
          "#191": {
            title: "Let the alarm beep for ten minutes, waited for full spin-down, and called maintenance",
            outcome: "You stopped your colleague with the screwdriver: \"Feel free to pry 14,000 RPM once you're wearing a bomb suit.\" You waited until the tachometer hit zero and filed a repair ticket.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Obeyed lab centrifuge safety rules and refused to force the interlock."
            },
            fact: "Obeyed lab centrifuge safety rules and refused to force the interlock.",
            science: "A metal rotor spinning above ten thousand RPM packs enough kinetic energy to punch straight through cinderblock walls."
          },
          "#192": {
            title: "Heard a jet-engine whine inside, dropped the screwdriver, and cleared the room",
            outcome: "Hearing the rotor hammering inside, you dropped the screwdriver, hit the main breaker outside, and bolted: \"Samples grow back; I'd rather not add a skylight to the wall!\"",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Detected violent vibration and high-pitched whine, aborting the forced opening."
            },
            fact: "Detected violent vibration and high-pitched whine, aborting the forced opening.",
            science: "A jammed safety interlock isn't a bug—it is an armored shell actively saving your face."
          },
          "#193": {
            title: "The Samples Came Out",
            outcome: "The lid sprang open with the rotor still at high speed, and the pieces flew out like bullets. The researcher could not be saved.",
            sync: {
              label: "100% Historical Sync",
              note: "Forced the safety lock of a 10,000+ RPM centrifuge before it spun down."
            },
            fact: "Forced the safety lock of a 10,000+ RPM centrifuge before it spun down.",
            science: "You didn't pry open a plastic lid—you unbolted the blast door on a kinetic grenade."
          }
        }
      },
      ja: {
        location: "バイオ研究室・高速遠心分離機室",
        tarot: {
          prophecy: "「嵐が収まるのを待てぬ者は、しばしばその嵐を閉じ込めていた扉ごとこじ開けてしまう。」",
          upright: "慎重な回避",
          reversed: "破殻の怒り"
        },
        nodes: {
          "step1": {
            title: "開かない遠心分離機",
            ask: "どうやって試料を取り出そうとした？",
            decoys: ["機械に抱きつき、体重で落ち着かせる", "機械を横に倒し、試料を扉まで滑らせる"],
            truthLabel: "ドライバーでふたをつつく。優しくなら平気",
            desc: "実験室の遠心分離機が作業を終えた。中には三日かけた試料。だが操作盤が固まり、ふたはロックされたまま、まだ回っている。",
            caption: "実験室内・遠心分離機が高周波の空転を続けている",
            choices: [
              "試料が気がかりでも我慢し、コーヒーを淹れて止まるのを待つ",
              "ドライバーで軽く蓋を浮かせる"
            ]
          },
          "step2": {
            title: "ふたが緩んだ",
            ask: "次にどうした？",
            decoys: ["手を入れて押さえ、手のひらでブレーキ", "ドライバーを差し込み、止まれと伝える"],
            truthLabel: "今のうちに一気にこじ開ける。もう止まるはず",
            desc: "ドライバーが隙間に入り、ふたが少し緩んだ。音はさっきより小さい。同僚が言う。「もう止まるんじゃない？」",
            caption: "実験室・同僚が横から口を出す",
            choices: [
              "試料が心配でも、あと十分待つ",
              "止まりかけだ、緩んだ今こじ開ける"
            ]
          }
        },
        endings: {
          "#191": {
            title: "アラームが10分鳴り続けても蓋を開けず、完全停止を待って修理を呼んだ",
            outcome: "「防弾チョッキを着てからこじ開けろ」と同僚を制止し、回転計が完全にゼロになるまで待ってから安全に修理を依頼した。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "高速遠心分離機の安全規定を守り、強引なロック解除を拒否した。"
            },
            fact: "高速遠心分離機の安全規定を守り、強引なロック解除を拒否した。",
            science: "毎分1万回転を超える金属ローターが持つ運動エネルギーは、コンクリート壁を容易に貫通する。"
          },
          "#192": {
            title: "ジェットエンジンのような高周波音を聞き、ドライバーを置いて退室した",
            outcome: "中からモンスターが叩くような音を聞いた瞬間、ドライバーを捨てて部屋のブレーカーを落とした。「壁に大穴を開けるよりサンプルを作り直す方がマシだ！」",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "激しい振動と高周波の唸りを察知し、強引なこじ開けを中止した。"
            },
            fact: "激しい振動と高周波の唸りを察知し、強引なこじ開けを中止した。",
            science: "安全インターロックが開かないのは故障ではない。分厚い金属外殻であなたの顔を守っているのだ。"
          },
          "#193": {
            title: "試料は自分から出てきた",
            outcome: "ふたが跳ね上がった。中のローターはまだ高速で回っていて、破片が弾丸のように飛び出した。助からなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "万回転の遠心分離機が減速・停止する前に安全ロックを破壊して蓋を開けた。"
            },
            fact: "万回転の遠心分離機が減速・停止する前に安全ロックを破壊して蓋を開けた。",
            science: "あなたがこじ開けたのはプラスチックの蓋ではなく、運動エネルギー爆弾を閉じ込めていた防爆扉だ。"
          }
        }
      }
    },
    "s20_balloon_wrist": {
      en: {
        location: "Open Meadow / Hot Air Balloon Launch",
        tarot: {
          prophecy: "\"Whoever thinks their body weight can anchor a storm soon becomes the storm's pendulum.\"",
          upright: "Prudent Avoidance",
          reversed: "Carried by the Wind"
        },
        nodes: {
          "step1": {
            title: "The Balloon Is Leaving",
            ask: "How did one helper hold it?",
            decoys: ["Jump on the basket; one more person is heavier", "Bite the rope, keeping both hands free to wave"],
            truthLabel: "Grab the rope and lean back; trust the weight",
            desc: "In a meadow, wind tears an empty hot-air balloon off its anchor. It drifts up, trailing its rope. The owner yells: \"Somebody hold it!\"",
            caption: "Meadow launch site / Balloon breaking loose and surging upward",
            choices: [
              "Let go before your heels lift",
              "Plant your boots and haul down"
            ]
          },
          "step2": {
            title: "Tiptoes Off the Ground",
            ask: "How did they get a better grip?",
            decoys: ["Climb the rope to negotiate up close", "Have the owner hug their legs for weight"],
            truthLabel: "Wrap it three times around a wrist; no slipping",
            desc: "The balloon slows, but the rope keeps slipping through their hands, and now and then their toes leave the grass.",
            caption: "Launch field · The crew chief shouting to hold on",
            choices: [
              "Steel yourself, let go of the rope and watch the balloon leave",
              "Wrap your wrist as told and anchor with your weight"
            ]
          }
        },
        endings: {
          "#194": {
            title: "Let go of the tether and watched an empty balloon drift away, eating the damage bill",
            outcome: "The second your boots started floating, you surrendered: \"Bon voyage, balloon!\" Losing an expensive envelope hurts, but it beats becoming human ballast.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Let go immediately upon seeing the balloon gain sudden, overwhelming lift."
            },
            fact: "Let go immediately upon seeing the balloon gain sudden, overwhelming lift.",
            science: "Hundreds of kilograms of thermal lift cannot be out-wrestled by hand—letting go is the only ticket back to the ground."
          },
          "#195": {
            title: "Yanked your hand free before the loop cinched tight and tumbled back to the grass",
            outcome: "Half a meter airborne, you violently shook the coil off your wrist and hit the turf hard: \"Forgot my passport anyway!\" A sprained wrist beat a two-hundred-meter free fall.",
            sync: {
              label: "Timeline Diverged (Safe)",
              note: "Shook off the wrist loop the moment the rope began rising and cinching tight."
            },
            fact: "Shook off the wrist loop the moment the rope began rising and cinching tight.",
            science: "Never wrap any part of your body in a line attached to something heading skyward."
          },
          "#196": {
            title: "They Never Let Go",
            outcome: "With the next gust, the balloon took them up two hundred meters. Then the rope came loose. They could not be saved.",
            sync: {
              label: "100% Historical Sync",
              note: "Wrapped a runaway hot air balloon tether around your wrist to anchor it, resulting in a fatal high-altitude fall."
            },
            fact: "Wrapped a runaway hot air balloon tether around your wrist to anchor it, resulting in a fatal high-altitude fall.",
            science: "The moment you tie your body weight to a rising hot air balloon, you forfeit the choice of when to let go."
          }
        }
      },
      ja: {
        location: "郊外の草原・熱気球離陸場",
        tarot: {
          prophecy: "「自分の体重で嵐を引き留められると思う者は、やがて嵐の振り子になる。」",
          upright: "慎重な回避",
          reversed: "逆風への反撃"
        },
        nodes: {
          "step1": {
            title: "熱気球が逃げた",
            ask: "どうやって押さえた？",
            decoys: ["かごに飛びつく。一人増えれば重くなる", "ロープを歯でくわえ、両手で助けを呼ぶ"],
            truthLabel: "ロープをつかんで後ろへ引く。体重には自信あり",
            desc: "草原で、無人の熱気球が風で地面の杭から外れ、ロープを引きずって浮かび始めた。責任者が叫ぶ。「誰か押さえて！」",
            caption: "草原の離陸場・熱気球がアンカーを振り切って急上昇する",
            choices: [
              "足が浮きそうだ、諦めて手を離す",
              "草地に踏ん張り体重で引き下げる"
            ]
          },
          "step2": {
            title: "ときどき浮くつま先",
            ask: "どうやってしっかりつかんだ？",
            decoys: ["ロープを登る。近いほうが話し合いやすい", "責任者に足へ抱きついてもらい、重くなる"],
            truthLabel: "手首に三回巻く。これで手を放さずに済む",
            desc: "気球は遅くなったが、ロープは手から滑り続け、つま先がときどき草から離れる。",
            caption: "離陸場・責任者が踏ん張れと叫ぶ",
            choices: [
              "腹を決めて綱を放し、気球を行かせる",
              "指示どおり手首に巻き、体重で引く"
            ]
          }
        },
        endings: {
          "#194": {
            title: "手元のロープを放して無人熱気球を飛ばし、多額の賠償責任を負った",
            outcome: "足が地面から引き剥がされかけた瞬間、潔くバンザイして手を離した。「気球くん、よい旅を！」数千万円の気球が飛んでいっても、自分が一緒に上空へ行くよりマシだ。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "熱気球が強烈な浮力を得て上昇するのを見て、迷わず手を放した。"
            },
            fact: "熱気球が強烈な浮力を得て上昇するのを見て、迷わず手を放した。",
            science: "数百キロの浮力を持つ熱気球を人力で止めることはできない。手を放すことだけが地上に残る唯一の方法だ。"
          },
          "#195": {
            title: "ロープが締まり切る前に無理やり手を抜いて草地へ落ち、手首の捻挫で助かった",
            outcome: "50センチ浮き上がった瞬間に手首の輪を振りほどき、草地へ叩きつけられた。「飛行機恐怖症なんだ！」足首を捻挫した代わりに200メートルの自由落下を免れた。",
            sync: {
              label: "歴史分岐（安全結末）",
              note: "ロープが上昇して締まり始めたのに気づき、即座に手首から振り払った。"
            },
            fact: "ロープが上昇して締まり始めたのに気づき、即座に手首から振り払った。",
            science: "上空へ向かって動くロープを掴むときは、決して体のどの部位にも巻き付けてはいけない。"
          },
          "#196": {
            title: "本当に手を放さなかった",
            outcome: "次の風で、気球は体ごと二百メートルの高さへ昇った。その後、ロープがほどけた。助からなかった。",
            sync: {
              label: "歴史シンクロ率 100%",
              note: "制御不能の熱気球の牽引ロープを手首に巻いて体重で止めようとし、上空へ吊り上げられて墜落した。"
            },
            fact: "制御不能の熱気球の牽引ロープを手首に巻いて体重で止めようとし、上空へ吊り上げられて墜落した。",
            science: "上昇する熱気球に自分の体重を結びつけた瞬間、いつ手を放すかを自分で決める権利は失われる。"
          }
        }
      }
    }
  };
  if (global.I18N && typeof global.I18N.registerCases === "function") {
    global.I18N.registerCases(DATA);
  }
})(window);
