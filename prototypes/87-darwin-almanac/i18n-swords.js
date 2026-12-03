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
            title: "The Seized Hubcap in the Dark",
            desc: "Your tire blew out in the middle of nowhere, there is no hammer in the trunk, and the rusted hubcap refuses to budge. Your passenger sighs impatiently and points at your holstered sidearm: \"Just whack it twice with that chunky grip. Stop wasting time!\"",
            caption: "Dark country road / Rusted wheel cover stuck fast",
            choices: [
              "Holster the gun and ask your passenger: \"Don't you have steel-toe hiking boots in the back? Let's kick it\"",
              "Draw the pistol to check its heft, grabbing the barrel to size up the grip angle"
            ]
          },
          "step2": {
            title: "A Barrel Aimed at Your Ribs",
            desc: "You grip the cold barrel, planning to slam the metal butt into the hubcap. As you crouch to line up the swing, you realize the dark muzzle is pointed straight at your own chest while your friend yells from the car: \"Hit it harder!\"",
            caption: "Crouched by the wheel / Grip raised for a heavy swing",
            choices: [
              "Stare at the muzzle aimed at your ribs and snap out of it: \"Paying a tow truck is cheaper than a chest tube\"",
              "Your finger isn't even on the trigger—clench your jaw and smash it against the rim"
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
            title: "Gripped the barrel to hammer the rim with a loaded pistol, firing into yourself",
            outcome: "You grabbed the barrel with both hands and swung the metal grip down on the stuck hubcap. The shock of the very first strike tripped the firing pin, sending a point-blank round straight through your chest while your passenger watched in stunned silence.",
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
            title: "漆黒の路肩と固着したホイール",
            desc: "人里離れた夜道でパンクしたのに、車にハンマーがない。錆びついたホイールキャップはびくともしない。助手席の友人がしびれを切らして腰の拳銃を指さす。「そのゴツいグリップで二度ほど叩けば外れるだろ、時間を無駄にするなよ！」",
            caption: "郊外の夜道・ホイールカバーが錆びついて外れない",
            choices: [
              "銃をホルスターに戻し、友人に聞き返す。「お前のトレッキングブーツ借りて蹴る方がマシだろ」",
              "銃を抜いてサイズ感を確かめ、銃身を握ってグリップの角度を合わせてみる"
            ]
          },
          "step2": {
            title: "胸元を向く銃口",
            desc: "冷たい銃身を握りしめ、金属製のグリップ底部をホイールに叩きつける構えをとる。しゃがみ込んで角度を調整した瞬間、黒い銃口がまっすぐ自分の胸を向いていることに気づく。車内からは「思い切り叩け！」と声が飛ぶ。",
            caption: "タイヤの前でしゃがみ・グリップを振り上げる",
            choices: [
              "自分の肋骨を睨む銃口を見て正気に戻る。「レッカー代の方が手術代より安上がりだ」",
              "どうせ引き金に指は触れていない、歯を食いしばってホイールへ振り下ろす"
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
            title: "銃身を握って実弾入り拳銃で叩き、暴発して自分を撃った",
            outcome: "両手で銃身を握り、金属グリップを固着したホイールキャップへ力任せに叩きつけた。最初の一撃の激しい振動が撃針を直撃し、至近距離から放たれた弾丸が胸を貫通。助手席の友人は呆然と立ち尽くした。",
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
            title: "The Overgrown Front Hedge",
            desc: "Your chest-high hedge is a jungle, and hiring a landscaper costs a fortune. Your neighbor leans over the fence with a bright idea: he and his kid once hoisted a running push mower up sideways and trimmed theirs in ten minutes flat.",
            caption: "Front lawn / Wheeled lawnmower engine roaring",
            choices: [
              "Tease your neighbor: \"Genius technique! Today's stage is all yours—I'll go rent a real hedge trimmer\"",
              "Pull the starter cord anyway and call a buddy over to test if you can lift one side each"
            ]
          },
          "step2": {
            title: "Chest-High Gyroscopic Fury",
            desc: "Together you hoist the 28-kilogram machine to waist height. The steel blade spinning at 3,000 RPM slices the air with a low shriek, and a fierce gyroscopic torque begins yanking your wrists straight toward the bushes.",
            caption: "Mower airborne / Spinning steel blade inches from the hedge",
            choices: [
              "Feel the 3,000-RPM monster slipping, yell \"Abort!\" and let go so it can murder the flowerpots instead",
              "Lock your grip on the metal frame and shove the spinning deck across the top of the hedge"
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
            title: "Lifted a running lawnmower to trim a hedge; lost balance and got cut",
            outcome: "To save on a gardener's bill, you and your friend hoisted the running mower to hedge height. The moment the blade bit into a thick branch, violent kickback pitched the machine inward, sending the steel edge straight into a major artery.",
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
            title: "伸び放題の前庭の生垣",
            desc: "胸の高さまで伸びた生垣を植木屋に頼むと高くつく。塀越しに隣人が得意げに知恵を授けてきた。「この前、息子と二人でエンジンかけたままの芝刈り機を持ち上げて横に薙ぎ払ったら、10分で終わったぞ！」",
            caption: "前庭の芝生・手押し式芝刈り機のエンジンが唸る",
            choices: [
              "隣人を軽くあしらう。「すごい裏技ですね！今日はお譲りします、自分はホムセンで専用機を借りてきますよ」",
              "とりあえずエンジンをかけ、友人を呼んで左右から持ち上げられるか試してみる"
            ]
          },
          "step2": {
            title: "胸の高さで暴れるジャイロ力",
            desc: "二人で28キロの機体を腰の高さまで持ち上げる。底面で毎分3000回転する鋼鉄の刃が低い風切り音を立て、強烈なジャイロの遠心力があなたの手首を茂みの方へ引きずり込もうとしている。",
            caption: "機体が宙に浮き・回転刃が枝葉に迫る",
            choices: [
              "3000回転の暴走を感じて「離せ！」と叫び、手を放して植木鉢の犠牲で済ませる",
              "鉄フレームを握りしめて前に押し出し、底面の刃で生垣の天辺を刈り払う"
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
            title: "稼働中の芝刈り機を持ち上げて生垣を刈り、バランスを崩して反撃された",
            outcome: "造園業者の工賃を浮かせるため、二人で稼働中の芝刈り機を生垣の高さまで掲げた。太い枝に刃が噛んだ瞬間の激しいキックバックで機体が内側に滑り落ち、高速回転する鋼刃が動脈を切り裂いた。",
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
            title: "Entering the Gorge Viaduct",
            desc: "The scenic train sweeps onto a dramatic canyon curve. Passengers ahead pop open the upper window sashes and dangle their phones outside. Your travel buddy nudges you: \"This angle only lasts ten seconds—lean out a bit and get me with the locomotive!\"",
            caption: "Scenic train / Front-row passengers sliding windows open",
            choices: [
              "Shield the glare with your jacket and shoot through the glass: \"It's called a cinematic cold-tone filter\"",
              "Slide the transom open and poke your camera—and just a sliver of forehead—out to focus"
            ]
          },
          "step2": {
            title: "Gale-Force Wind Outside the Frame",
            desc: "Hundred-kilometer-an-hour wind slams into your eyes, drowning everything in the roar of steel wheels. Your friend yells from inside, \"Stick your head out further so we see your face and the curve!\" Nobody notices the row of overhead-catenary steel gantries rushing up along the bend.",
            caption: "Wind rushing in / Trackside signal gantries flashing past",
            choices: [
              "Spot the dark steel silhouette and snap back inside like a startled gopher: \"Just practicing wind-dodging\"",
              "Lean your whole head and shoulders out the window and flash a grin for the shutter"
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
            title: "Leaned out of a speeding scenic train for a photo and struck a trackside gantry",
            outcome: "Calling back to your friend to hit record, you leaned your entire head out into the rushing wind to frame the shot. As the train rounded the bridge switch, a steel signal pillar less than fifteen centimeters from the coach wall met your skull in a tenth of a second.",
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
            title: "渓谷の鉄橋へ差し掛かる車両",
            desc: "観光列車が壮大な渓谷の大カーブに進入し、前方の乗客たちが上部の窓を開けてスマホを突き出し始めた。同行者が肩を叩く。「このアングル今だけだぞ、ちょっと顔を出して先頭車両と一緒に撮ってくれ！」",
            caption: "観光列車・前方の乗客が次々と窓を開ける",
            choices: [
              "上着で反射を遮り窓ガラス越しに撮る。「これぞ映画風クールトーンフィルターってやつだ」",
              "小窓を開けてカメラとおでこだけを少し外に出し、ピントを合わせてみる"
            ]
          },
          "step2": {
            title: "轟音が吹き荒れる車窓の外",
            desc: "時速100キロ近い強風が目を打ち、耳元にはレールの轟音しか響かない。車内から「もっと顔を出さないとカーブと一緒に写らないぞ！」と声が飛ぶ。カーブの先に電化用の鉄柱が並んでいることに誰も気づいていない。",
            caption: "強風が吹き込み・線路脇の架線柱が次々迫る",
            choices: [
              "鉄柱の黒い影を捉えた瞬間モグラのように車内へ引っ込む。「今の、風圧回避って技だ」",
              "頭と肩をまるごと窓の外へ乗り出して笑顔を作り、シャッターを待つ"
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
            title: "高速観光列車の窓から顔を出して撮影し、線路脇の架線柱に激突した",
            outcome: "同行者に動画を撮るよう叫び、風を切って頭ごと窓の外へ乗り出した。列車が橋梁の分岐器を高速で通過した瞬間、車体から15センチも離れていない鋼鉄の信号柱が0.1秒で正面から激突した。",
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
            title: "The Stalled, Stuffy Cab",
            desc: "The elevator jolts to a halt halfway between the 5th and 6th floors. Coworkers rushing to a presentation pry the doors open a half-meter gap. Two have already scrambled onto the 5th-floor hallway and reach back in: \"Don't wait for the fire department—crawl out!\"",
            caption: "Office elevator / Pried doors revealing half a hallway",
            choices: [
              "Sit cross-legged and post a selfie to the company chat: \"Carry on without me, VIP seating on Floor 5.5\"",
              "It's only half a body height and the outer door is wedged open—lean half out to see if you can step across"
            ]
          },
          "step2": {
            title: "The Gap Between Sill and Ceiling",
            desc: "The hallway carpet is right there—just brace your hands on the floor and drag your legs clear. As you lift one foot over the threshold, a faint relay click echoes from the machine room overhead.",
            caption: "Halfway out / Overhead control box humming faintly",
            choices: [
              "Hear that \"click\" upstairs and yank both legs back in: \"I am not taste-testing a guillotine!\"",
              "It's still dead quiet—brace your palms on the hallway carpet and haul yourself out"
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
            title: "Tried to crawl out of a stalled elevator between floors and was crushed on restart",
            outcome: "With the bright hallway right in front of you, missing the big meeting felt worse than waiting. Just as your torso cleared the carpet and your waist straddled the threshold, the safety circuit reset and the cab shot upward.",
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
            title: "蒸し暑く停止したエレベーター内",
            desc: "エレベーターがガクンと揺れて5階と6階の間で止まった。プレゼンに急ぐ同僚たちが扉を50センチほどこじ開け、すでに二人が5階の廊下へ這い上がって手を伸ばしてくる。「消防を待ってる暇はない、早く這い出せ！」",
            caption: "オフィスビル・こじ開けられた扉の先に廊下が見える",
            choices: [
              "あぐらをかいて社内チャットに実況する。「お先にどうぞ、こちらは5.5階VIP席で観戦中です」",
              "あと半身分の段差で外扉も固定済みだ。上半身を出してそのまま跨げるか確かめる"
            ]
          },
          "step2": {
            title: "敷居と天井の狭間",
            desc: "廊下のカーペットは目の前だ。両手で床を突っ張って腰と脚を引きずり出せば脱出できる。片足を敷居にかけたまさにその時、頭上の制御室から微かなリレーの「カチッ」という音が響いた。",
            caption: "半身を乗り出した瞬間・頭上の制御盤から微かな唸り音",
            choices: [
              "制御室の「カチッ」に反応して即座に足を引っ込める。「ギロチンの試食係はごめんだ！」",
              "まだ動いていない今のうちに、両手で廊下の床を押して全身を外へ這い出す"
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
            title: "階間で停止したエレベーターから強引に這い出し、再起動したかごに挟まれた",
            outcome: "明るく広い廊下を前に、大事な会議に遅れるわけにはいかないと思ってしまった。上半身が廊下に出て腰が敷居に挟まった瞬間、保護回路が予期せず再起動し、かごが猛スピードで上昇した。",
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
            title: "A Gust Across the Tarmac",
            desc: "A sudden crosswind snatches your uniform cap and drops it inside the red safety line, two meters ahead of a jet engine. A coworker points frantically: \"The supervisor's coming for roll call! The engine just spooled up—grab it quick!\"",
            caption: "Airport apron / Airliner idling just beyond the red safety line",
            choices: [
              "Salute the limited-edition cap from behind the red line: \"Enjoy your turbine cruise, I'll buy a new one\"",
              "Crouch low and step just across the painted line to test how strong the draft feels"
            ]
          },
          "step2": {
            title: "The Intake Suction Cone",
            desc: "Your cap is an arm's reach away, yet the air suddenly feels thick and violent. An unseen force tugs at your jacket hem while the engine's low-frequency roar rattles your eardrums.",
            caption: "Inside the red line / Unseen airflow yanking at your collar",
            choices: [
              "Feel your collar get tugged, drop flat and seal-crawl backward over the line: \"Just checking tarmac temps\"",
              "Take half a step closer, snatch the cap off the asphalt, and sprint back"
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
            title: "Crossed the safety line to grab a hat and was ingested by the jet intake",
            outcome: "You figured a quick dash and grab wouldn't delay ground ops. The moment you bent down and reached out, the idling jet's intake vortex lifted you clean off the tarmac and pulled you straight into the titanium fan blades.",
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
            title: "突風が吹き抜ける駐機場",
            desc: "不意の横風で作業帽が飛ばされ、ジェットエンジン斜め前方2メートルの安全レッドラインの内側に落ちた。隣の同僚が指を差して叫ぶ。「もうすぐ上司が点呼に来るぞ！エンジンがアイドリングのうちにさっさと拾ってこい！」",
            caption: "駐機場・赤い警戒線の向こうで旅客機がエンジン始動中",
            choices: [
              "レッドラインの外から限定キャップに敬礼する。「タービンでの良い旅を、明日新しいのを買うよ」",
              "身を屈めてラインの縁を少しだけ跨ぎ、風圧がどれほどか様子を見てみる"
            ]
          },
          "step2": {
            title: "吸気口前方の気流コーン",
            desc: "帽子まであと腕一本分の距離だが、空気が急に重く激しくなった。上着の裾が見えない吸引力に前へ引っ張られ、エンジンの低周波の轟音で鼓膜が痛む。",
            caption: "レッドライン内側・襟元が見えない気流に引かれる",
            choices: [
              "襟が引かれた瞬間「アザラシ這い」でライン外へ撤退する。「いや、今日の路面熱いなって」",
              "あと半歩だけ踏み込んで帽子を掴み、すぐさま走り戻る"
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
            title: "ジェット機吸気口の前でラインを越えて帽子を拾い、吸い込まれた",
            outcome: "屈んでサッと掴んで戻れば作業の邪魔にならないと思った。腰を曲げて手を伸ばした瞬間、アイドリング中の吸気流があなたを地面から引き剥がし、高速回転するチタン合金ファンブレードの中へ一瞬で巻き込んだ。",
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
            title: "The Thick Oak Limb",
            desc: "A heavy oak branch blocks the roof skylight, and the homeowner below is rushing you to wrap up before dark. Straddling the limb up in the canopy, you notice it's super ergonomic to saw inward toward the trunk without shifting your seat.",
            caption: "Six meters up / Straddling the thick limb with a chainsaw",
            choices: [
              "Realize you're reenacting a Saturday-morning cartoon and climb down for a ladder: \"Almost became a physics meme\"",
              "Fire up the chainsaw right where you're sitting and cut an initial notch on the trunk side"
            ]
          },
          "step2": {
            title: "The Crack of Splitting Timber",
            desc: "The bar is two-thirds through the wood, sawdust flying, when your helper on the ground looks up and yells: \"Hey—aren't you sitting on the part that's gonna fall?!\" At that exact second, a sharp crack rings out deep inside the branch.",
            caption: "Cut past halfway / Helper shouting a warning from below",
            choices: [
              "Hear the wood split, ditch the saw, and go full \"koala death-hug\" on the main trunk",
              "You're almost through—power through the last inch and jump clear when it drops"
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
            title: "Sawed off the branch you were sitting on from the outer side and plummeted",
            outcome: "Straddling the thick oak limb, you focused proudly on your clean kerf toward the trunk. When the last centimeter of wood fiber snapped, you and two hundred kilograms of oak plunged straight onto the stone patio.",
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
            title: "樫の木の太い横枝",
            desc: "屋根の日当たりを遮る太い枝を切り落とす仕事で、下から家主が日没前に終わらせろと急かす。樹冠に登って枝に跨がると、姿勢を変えずに幹側へ向かって鋸を入れるのが一番楽だと気づいた。",
            caption: "地上6メートルの樹上・チェーンソーを持って枝に跨がる",
            choices: [
              "自分がアニメのコントを演じかけていることに気づき、降りて長梯子をかける。「物理の教材になるとこだった」",
              "枝に跨がったままチェーンソーを始動し、まず内側に受け口を切り込んでみる"
            ]
          },
          "step2": {
            title: "木質繊維が裂ける音",
            desc: "刃が3分の2ほど食い込み木屑が舞う中、下の助手が見上げて叫んだ。「おい、お前が座ってるのって落ちる方の枝じゃないか！？」ほぼ同時に、木の芯から乾いた破断音が響いた。",
            caption: "切り込みが半分を超え・下から注意の声が上がる",
            choices: [
              "木が裂ける音を聞いた瞬間ソーを放り投げ、「主幹にコアラ抱きつき」を発動する",
              "もうすぐ切り終わるから一気に切断して、落ちる瞬間に飛び退く"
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
            title: "自分が跨がっている側の枝を根元から切り落とし、枝ごと墜落した",
            outcome: "太い樫の枝に跨がり、幹側の切り口を鮮やかに進む刃に見惚れていた。最後の1センチがパキッと折れた瞬間、あなたは200キロの枝と一緒に下の石畳へ垂直落下した。",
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
            title: "The Parts-Strewn Garage Lot",
            desc: "Your coworkers pulled an unexploded airbag out of a junked sedan, piled cardboard and blankets over it on the lot, and waved battery jumper cables: \"Whoever dares ride the zero-second ejector seat gets free midnight snacks on us!\"",
            caption: "Auto shop lot / Live airbag module wired to jumper leads",
            choices: [
              "Unplug the battery leads and smirk: \"That thing hits ten times harder than an M-80. Whoever wants to kiss the roof goes first\"",
              "Walk over to inspect the wiring and padding thickness before committing"
            ]
          },
          "step2": {
            title: "Before Touching the Terminal",
            desc: "Everyone slaps the wooden crate urging you to sit cross-legged on top. Someone switches their phone to slow-mo while the bare copper lead hovers two centimeters from the positive battery post.",
            caption: "Under the tin roof / Coworker poised to touch wire to battery",
            choices: [
              "Have a sudden flash of genius and haul a 20-kg scrap tire onto the crate: \"Let the tire go first for science!\"",
              "Sit cross-legged on the crate, hug your knees, and yell to the camera: \"Hit it!\""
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
            title: "Sat on a dismantled car airbag as an ejector seat and was blasted into the rafters",
            outcome: "To cheers and rolling cameras, you sat cross-legged on the crate-mounted airbag and yelled \"Three, two, one—juice it!\" Expanding at over 300 km/h, the blast hurled you into the steel ceiling beams, shattering spine and organs alike.",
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
            title: "部品が山積みの整備工場",
            desc: "同僚たちが廃車から未作動のエアバッグを取り外し、空き地に段ボールと布団を敷いてバッテリーケーブルを振り回している。「ゼロ秒射出シートを体験する勇気がある奴がいたら、今夜の夜食は全員でおごりだ！」",
            caption: "工場の空き地・外されたエアバッグに配線が繋がれている",
            choices: [
              "バッテリー線を抜いて言い返す。「これ爆竹の10倍は威力あるぞ。屋根まで飛びたい奴から先に座れよ」",
              "とりあえず座る前に、配線と布団の厚みをチェックしに近づく"
            ]
          },
          "step2": {
            title: "プラス極に繋ぐ直前",
            desc: "みんなが木箱を叩いて早くあぐらをかけと急かし、スマホをスローモーション撮影にセットした者もいる。銅線を持つ指先はバッテリーのプラス端子まであと2センチだ。",
            caption: "トタン屋根の下・同僚が電線を端子に当てようとしている",
            choices: [
              "急に閃いて20キロの廃タイヤを身代わりに置く。「まずはタイヤ先生に宇宙を見せてもらおう！」",
              "木箱の上にあぐらをかいて膝を抱え、カメラに向かって叫ぶ。「通電しろ！」"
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
            title: "自動車用エアバッグを射出座布団にして遊び、通電の衝撃で致命傷を負った",
            outcome: "同僚の歓声とカメラの前で木箱の上にあぐらをかき、「3、2、1、通電！」と叫んだ。時速300キロ超で炸裂したエアバッグがあなたを天井の鉄骨まで弾き飛ばし、脊椎と内臓に壊滅的な損傷を与えた。",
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
            title: "The Inter-Car Coupling",
            desc: "The night view from the elevated track is unreal. Your friend holds up an action cam, daring you to climb the maintenance ladder at the end of the car for some \"train surfing\"—\"Upload this and it hits a million views overnight.\"",
            caption: "Elevated track / Maintenance ladder leading up to the roof",
            choices: [
              "Suction-cup the camera inside the window on time-lapse: \"There's A/C in here, why eat roof grit?\"",
              "Grab the iron rungs and climb up two steps just to test the wind on top"
            ]
          },
          "step2": {
            title: "Wind-Whipped Steel Roof",
            desc: "You haul yourself onto the slick roof channel as a wall of wind slams your chest. Behind you on the ladder, your friend shouts: \"Stand up and spread your arms for the shot!\" Ahead in the dark, a solid black bar spans across the tracks.",
            caption: "Atop the train / Dark overpass shadow looming ahead",
            choices: [
              "Spot the overpass shadow and instantly go \"flat-gecko mode\" in the roof groove, pretending to be sheet metal",
              "Stand tall while there's still room, throw your arms wide, and laugh at the lens"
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
            title: "Surfed atop a moving freight/metro car and slammed into an overpass",
            outcome: "Arms spread wide on the roof of a speeding train, you grinned into the camera while the slipstream drowned out your friend's screams behind you. When the train shot under a low concrete overpass, everything went black in an instant.",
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
            title: "車両と車両の連結部",
            desc: "夜の高架線は眺めが最高だ。友人がアクションカメラを構え、車両後端の点検梯子から屋根に登って「トレインサーフィン」を撮ろうと唆す。「上げれば絶対100万再生いくって！」",
            caption: "高架軌道・車両後端の梯子が屋根へと続いている",
            choices: [
              "カメラを車内の窓に貼り付けてタイムラプスを回す。「中こんなに涼しいのに、わざわざ風砂を浴びに行くかよ」",
              "点検梯子を掴んで二段だけ登り、屋根上の風向きを確かめてみる"
            ]
          },
          "step2": {
            title: "強風が叩きつける鋼鉄の屋根",
            desc: "滑りやすい屋根の溝に這い上がると、壁のような強風が胸に押し寄せる。後ろで梯子に掴まった友人が「早く立って両手を広げてカメラ目線！」と叫ぶ中、前方の闇に線路を跨ぐ黒い影が現れた。",
            caption: "屋根の上・前方に黒々とした跨線橋の影が迫る",
            choices: [
              "跨線橋の影を見た瞬間「地面張り付きヤモリモード」で溝に伏せ、鉄板になりきる",
              "まだ距離があるうちに両手を広げて立ち上がり、カメラに向かって笑う"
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
            title: "走行中の貨物・地下鉄の屋根に登ってサーフィンし、跨線橋に激突した",
            outcome: "疾走する列車の屋根で両手を広げてカメラに笑いかけたが、向かい風の轟音で後ろの友人の悲鳴は聞こえなかった。列車が低いコンクリート跨線橋の下へ突入した瞬間、すべてが一瞬で闇に閉ざされた。",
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
            title: "The Roaring Feed Hopper",
            desc: "A thick branch jams in the chipper's intake chute. The foreman checks his watch and barks: \"Grab that rebar and poke it down! Shutting off and restarting wastes too much time—two more truckloads are waiting!\"",
            caption: "Work yard / Thick limb jammed in the chipper chute",
            choices: [
              "Hand the rebar to the loudest foreman: \"Nature calls—why don't you poke it first while I hit the restroom?\"",
              "Pick up the long rebar, stand at the edge of the hopper, and try nudging the branch"
            ]
          },
          "step2": {
            title: "Terrifying Torque on the Tip",
            desc: "You shove the rebar an inch deeper. Suddenly—CLANG! Metal screams against metal as the drum blades bite the tip of the rod, sending a violent yank straight down the steel into your palms and sleeves.",
            caption: "Hopper mouth / Sparks flying as blades bite the rebar",
            choices: [
              "Drop the bar like a hot potato the instant it catches: \"Bon appétit, eat the iron too!\"",
              "Grip the rebar with both hands and haul back hard so you don't wreck the machine"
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
            title: "Shoved a steel bar into a running woodchipper to clear a jam and got pulled in",
            outcome: "With the branch wedged tight, you gripped the iron bar and jammed it hard down the chute. The high-speed drum bit the rod and your cuff in the same instant, yanking you into the hopper before you could even blink.",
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
            title: "轟音を立てる投入口",
            desc: "木の枝がウッドチッパーの投入口に詰まって進まない。現場監督が腕時計を見て急かす。「横の鉄筋で突っ込んでやれ！エンジン切って再始動してたら時間がもったいない、後ろにまだ2台分待ってるんだぞ！」",
            caption: "作業場・チッパーの投入口に太い枝が詰まっている",
            choices: [
              "一番急かしてきた監督に鉄筋を渡す。「ちょっとトイレ行ってくるんで、先にこれで突いてみてもらえます？」",
              "長い鉄筋を拾って投入口の縁に立ち、枝を少しだけ突いてみる"
            ]
          },
          "step2": {
            title: "先端に噛みつく恐怖のトルク",
            desc: "鉄筋を少し押し込んだ瞬間、「ガキン！」と金属が擦れる悲鳴が上がり、回転ドラムの刃が鉄筋の先端を噛んだ。凄まじい引き込み力が鉄の棒を伝って手のひらと袖口に直撃する。",
            caption: "投入口の縁・刃が火花を散らして鉄筋を噛む",
            choices: [
              "噛まれた瞬間、焼き芋に触ったように十指をパッと開く。「この鉄はおまけで食っとけ！」",
              "機械を壊して弁償にならないよう、両手で鉄筋を死ぬ気で引き戻そうとする"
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
            title: "稼働中の粉砕機に鉄筋を突っ込んで詰まりを直そうとし、棒ごと引き込まれた",
            outcome: "詰まった枝を押し込もうと、手近な鉄棒で力いっぱい奥を突いた。高速回転するドラムは一瞬で鉄棒とあなたの袖口を同時に噛み、瞬きする間もなく強烈なトルクで投入口へと引きずり込んだ。",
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
            title: "A Suddenly Silent Lane",
            desc: "You squeeze the trigger and hear only a dull click—no recoil, no muzzle flash. Your buddy lifts an earmuff and cracks a joke: \"Dud round? Shine your phone flashlight down the barrel and see if there's a bullet in there.\"",
            caption: "Outdoor range / Dead click after pulling the trigger",
            choices: [
              "Throw it back at your buddy: \"Sure, you stand in front of the muzzle with the light and I'll hold the grip\"",
              "Angle the firearm slightly sideways to inspect the ejection port for a jam"
            ]
          },
          "step2": {
            title: "Before the Dark Muzzle",
            desc: "The ejection port looks clear. Instinctively, you start tilting the barrel upward so your right eye can catch the sunlight straight down the bore—your hand still wrapped around the grip.",
            caption: "At the firing line / Starting to turn the muzzle toward your face",
            choices: [
              "Get a weird chill right before leaning in and drop the muzzle toward the dirt—two seconds later a round blasts the mud",
              "Bring your right eye two inches over the muzzle to peer down the rifling"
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
            title: "Put your eye up to the muzzle to check for a jam right as the hangfire went off",
            outcome: "When the trigger only clicked, you frowned, turned the firearm around, and put your right eye to the muzzle to peer inside. At the exact instant your gaze met the dark rifling, the delayed primer ignited.",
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
            title: "突然沈黙した射座",
            desc: "引き金を引いたのに「カチッ」と鈍い音がしただけで、リコイルも発砲音もない。隣の友人がイヤーマフを外して冗談を言う。「不発か？懐中電灯で銃口の中を照らして弾が入ってるか見てみろよ」",
            caption: "屋外射撃場・引き金を引いても発射されない",
            choices: [
              "煽ってきた友人に言い返す。「ライトで照らしたいならお前が銃口の前に立て、俺が後ろで押さえてやる」",
              "とりあえず銃を少し横に向けて、排莢口に異常がないか確認する"
            ]
          },
          "step2": {
            title: "黒々とした銃口の先で",
            desc: "排莢口には何も詰まっていない。無意識に銃身を少し持ち上げ、右目で銃口から光を透かして中が空かどうか覗き込みそうになる。手はまだグリップにかかったままだ。",
            caption: "射座の前・銃口を顔の方へ向けようとしている",
            choices: [
              "覗き込む直前に嫌な予感がして銃口を地面へ下げる——2秒後、足元の土に弾が炸裂した",
              "銃口の上5センチほどに右目を近づけ、ライフリングの奥を覗き込む"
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
            title: "弾詰まりを確認しようと銃口に目を近づけた瞬間、遅発で撃発した",
            outcome: "引き金を引いても音がせず、眉をひそめて銃をひっくり返し、右目を銃口に近づけて中を覗き込んだ。黒い銃身の奥に視線が合ったその瞬間、遅れてきた雷管が発射薬に点火した。",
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
            title: "The Rowdy Third-Floor Dorm",
            desc: "Your roommates are arguing over whether an umbrella actually slows a fall like in cartoons. They slap cash onto the desk—whoever floats down from the third floor with this big black umbrella keeps the pot. A crowd is already filming below.",
            caption: "Third-floor sill / Crowd below aiming phone cameras upward",
            choices: [
              "Stick the open umbrella out into the breeze first: it flips inside-out instantly. \"Test complete—this model doesn't fly\"",
              "Pop the big black umbrella open, step onto the sill, and eyeball the lawn below"
            ]
          },
          "step2": {
            title: "One Leg Over the Sill",
            desc: "With one foot already dangling out the window, it hits you that nine meters below is mostly hard concrete walkway, with only a tiny patch of grass. Down below, your roommates are chanting on a megaphone: \"Three! Two! One!\"",
            caption: "Nine meters up / Concrete pavers right beside the tiny lawn",
            choices: [
              "Take one look at the concrete, calmly pull your leg back in: \"Wrong wind direction today, maybe tomorrow\"",
              "Grip the handle tight, shout \"Tally-ho!\", and leap gracefully off the third floor"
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
            title: "Jumped from the third floor using an umbrella as a chute; it inverted instantly",
            outcome: "Gripping the handle with both hands, you yelled \"Watch me glide!\" and stepped off the third-floor sill. Less than half a second into the drop, rushing air snapped the thin aluminum ribs inside-out into a funnel, delivering you to the concrete at full speed.",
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
            title: "盛り上がる3階寮の窓際",
            desc: "アニメのように傘を差して飛び降りれば減速できるかで寮生たちが揉め始め、テーブルに現金を積んだ。「この大きな黒傘で3階からフワッと降りられた奴に賞金やる！」下にはすでに撮影待機の人だかりができている。",
            caption: "3階の窓枠・下の寮生たちがスマホを構えて見上げる",
            choices: [
              "まず傘だけを窓の外の風に当ててみる：骨が一瞬で裏返り、「実測の結果、本機は飛行不可」と笑う",
              "大きな黒傘を広げ、窓枠に足をかけて下の芝生の位置を確かめる"
            ]
          },
          "step2": {
            title: "片足を窓の外へ踏み出す瞬間",
            desc: "片足を窓枠の外に出したところで、9メートル下の地面の大半は硬いコンクリートの歩道で、芝生はほんの一角しかないと気づいた。下では寮生がメガホンで「3、2、1！」とカウントダウンしている。",
            caption: "地上9メートルの窓縁・芝生のすぐ横は硬いコンクリート",
            choices: [
              "コンクリートを一目見て落ち着いて足を引っ込める。「今日は風向きが悪いな、また今度飛ぶわ」",
              "傘の柄を両手で握りしめ、掛け声とともに3階から格好良く飛び降りる"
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
            title: "普通の雨傘をパラシュート代わりに3階から飛び降り、傘が裏返って墜落した",
            outcome: "両手で柄を握りしめ「紳士に見えるか！」と叫んで3階から飛び出した。落下開始0.5秒も経たないうちに下からの空気が細いアルミ骨をラッパ状にひっくり返し、減速ゼロのまま1階のコンクリートへ叩きつけられた。",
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
            title: "The Straight Downhill Stretch",
            desc: "The straight descent ahead has killer views. Back at the rest stop, your riding buddies teased you for riding too stiffly and dared everyone to take turns riding no-handed—arms out wide—for a \"free-spirit\" reel.",
            caption: "Mountain road / Sportbike entering a fast downhill straight",
            choices: [
              "Finish the ride normally, then crop the handlebars out in post: \"Look Ma, no hands! (Allegedly)\"",
              "Take your left hand off the bar on the straightaway and test your balance with your core"
            ]
          },
          "step2": {
            title: "The Moment the Bars Twitch",
            desc: "You hover your right hand a few inches off the throttle as momentum carries you forward, helmet cam blinking red. Your front tire rolls over a small asphalt patch—and the handlebars give a sharp little wiggle.",
            caption: "90 km/h / Front tire hitting a road seam and wobbling",
            choices: [
              "Grab the grips back the instant it shimmies: \"That's called testing front-end limits, amateurs\"",
              "Clamp the tank with your knees, throw both arms wide, and hold it for five more seconds"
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
            title: "Let go of both handlebars to film a stunt and slammed into the guardrail",
            outcome: "Chasing that cinematic no-hands shot at 90 km/h into a downhill approach, you threw both arms wide. The front tire clipped a tar seam, snapping the bars into a violent tank-slapper that launched you straight into the steel guardrail.",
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
            title: "峠の下り直線区間",
            desc: "目の前に絶景の直線下り坂が広がる。さっき休憩所で仲間に「お前は走りが硬すぎる」と笑われ、順番に両手を放して腕を広げた「風になる」ショート動画を撮ろうと約束したばかりだ。",
            caption: "山道・バイクが高速で下りの直線に進入する",
            choices: [
              "普通に走り切ったあと編集でハンドル部分をトリミングする。「ほら！全編手放し運転（嘘）」",
              "直線に入ったところでまず左手を離し、腰のバランスだけで維持できるか試してみる"
            ]
          },
          "step2": {
            title: "ハンドルが震え始めた瞬間",
            desc: "右手もグリップから数センチ浮かせ、慣性でバイクが突き進む。ヘルメットの録画ランプが赤く点滅中だ。前輪がアスファルトの補修跡を踏んだ瞬間、ハンドルにわずかな左右のブレが走った。",
            caption: "時速90キロ・前輪が路面の継ぎ目を踏んで微振動する",
            choices: [
              "車体が震えた瞬間、電光石火でグリップを握り直す。「今のはフロントの限界テストだ、わかるか」",
              "太ももでタンクを挟み込み、両手を大きく広げてあと5秒だけ粘る"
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
            title: "バイクで両手放し動画を撮影中に制御を失い、ガードレールに激突大破した",
            outcome: "完璧な「手放しライディング」を撮るため、時速90キロの下り坂で両手を大きく広げた。前輪が路面の継ぎ目を踏んだ瞬間、ハンドルが激しく左右に暴れて車体が吹っ飛び、外側の鋼製ガードレールに激突した。",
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
            title: "The Screaming Centrifuge",
            desc: "A critical three-day sample just finished its run, only for the control panel to freeze with the safety lid locked shut. Your sweating colleague grabs a flathead screwdriver: \"The latch is probably jammed—let's pry it open while the cells are still fresh!\"",
            caption: "Inside the lab / Centrifuge still whining at high RPM",
            choices: [
              "Block your colleague: \"It's spinning at 14,000 RPM like a grenade. Put on body armor before you pry that\"",
              "The whine is fading—it's just a stuck latch sensor. Nudge the lid open gently with a flathead screwdriver"
            ]
          },
          "step2": {
            title: "High-Frequency Hammering Inside",
            desc: "The moment the flathead tip touches the metal seam, a numb high-frequency buzz shoots up the shaft—the 14,000-RPM rotor inside hasn't stopped at all. Worse, it sounds slightly off-balance, knocking against the drum.",
            caption: "Lid seam / Abnormal high-frequency vibration humming through steel",
            choices: [
              "Hear the rotor knocking like a trapped monster and drop the tool: \"We can grow new samples tomorrow!\"",
              "While the latch feels loose, lean both hands into the screwdriver and pop the safety lock"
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
            title: "Pried open a spinning centrifuge lid and was shredded by flying rotor shrapnel",
            outcome: "Desperate to rescue the samples, you jammed the crowbar in and snapped the heavy safety latch. As the lid flew open, the unbalanced metal rotor and tube rack disintegrated into supersonic shrapnel straight into your chest and head.",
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
            title: "甲高い音を立てる遠心分離機",
            desc: "3日かけた重要サンプルの遠心が終わったはずなのに、操作パネルがフリーズして安全蓋が開かない。冷や汗だくの同僚がマイナスドライバーを掴んだ。「ロックが引っかかってるだけだ、鮮度が落ちる前にこじ開けよう！」",
            caption: "実験室内・遠心分離機が高周波の空転を続けている",
            choices: [
              "ドライバーを持つ同僚を止める。「中では1万4000回転が弾丸みたいに回ってるぞ、防弾チョッキ着てからにしろ」",
              "回転音も落ち着いてきた、ただのラッチセンサー不良だ。マイナスドライバーで軽く蓋を浮かせる"
            ]
          },
          "step2": {
            title: "外殻の内側から響く高周波の打撃",
            desc: "ドライバーの先を金属の隙間に差し込んだ瞬間、鉄の軸を通して手が痺れるほどの高周波振動が伝わってきた——中の1万4000回転の金属ローターは全く止まっておらず、偏心して内壁を叩き始めている。",
            caption: "蓋の隙間・金属ボディから異常な高周波振動が伝わる",
            choices: [
              "中からドアをノックするような轟音が聞こえ、即座に手を引く。「サンプルなんて明日また培養すればいい！」",
              "ラッチが緩んでいる今のうちに、両手でドライバーを押し込んで安全ロックをこじ開ける"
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
            title: "高速回転中の遠心分離機の蓋をこじ開け、飛び散ったローター片で致命傷を負った",
            outcome: "サンプルを救おうと焦り、鉄の棒で重い安全蓋を力任せにこじ開けた。蓋が跳ね上がった瞬間、バランスを崩した高速金属ローターと試験管ラックが弾丸のような破片と化し、あなたの胸と頭部へ四方八方に飛び散った。",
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
            title: "A Sudden Gust on the Meadow",
            desc: "Freshly inflated and heated without passengers yet, the balloon catches a rogue gust that yanks one ground anchor loose. The giant envelope surges upward like a runaway beast. The crew chief screams: \"Grab the tether and haul it down—don't let it fly off!\"",
            caption: "Meadow launch site / Balloon breaking loose and surging upward",
            choices: [
              "Feel your heels lift, throw your hands up, and let go: \"Ladies and gentlemen, the balloon is touring the world solo!\"",
              "Plant your boots in the grass, grip the thick hemp tether, and use your weight to pull it down"
            ]
          },
          "step2": {
            title: "The Taut, Creaking Hemp Line",
            desc: "Lift surges past two hundred kilograms, hoisting your tiptoes inches off the turf. To keep the rope from slipping through your palms, someone yells to wrap a loop around your wrist for better leverage.",
            caption: "Feet leaving the grass / Hemp coil tightening around your wrist",
            choices: [
              "Get lifted half a meter off the lawn, fling the loop off, and belly-flop back to earth: \"I don't have a boarding pass!\"",
              "Wrap the thick rope three tight turns around your right wrist and lean back with everything you've got"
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
            title: "Wrapped the runaway balloon tether around your wrist and was dragged skyward",
            outcome: "Determined not to lose a million-dollar balloon, you wrapped the hemp rope three tight turns around your right wrist and dug in your heels. The next thermal lifted the envelope into the clouds, cinching the loop tighter as it hauled you two hundred meters high before your grip gave out.",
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
            title: "突風が吹いた草原",
            desc: "加熱・膨張を終えたばかりの無人の熱気球が、不意の突風で片側のアンカーを引きちぎり、暴れ馬のように猛烈な勢いで浮き上がり始めた。責任者が喉を枯らして叫ぶ。「牽引ロープを掴んで引き戻せ、飛ばされるな！」",
            caption: "草原の離陸場・熱気球がアンカーを振り切って急上昇する",
            choices: [
              "足が浮きそうな気配で即座にバンザイして離す。「皆様、熱気球は一人で世界一周へ旅立ちました！」",
              "草地に足を踏ん張って太い麻ロープを握りしめ、体重をかけて引き下げようとする"
            ]
          },
          "step2": {
            title: "張り詰めて軋む麻ロープ",
            desc: "熱気球の浮力は一瞬で200キロを超え、つま先が芝生から数センチ浮き上がった。手が滑らないよう、誰かが手首にロープを一巻きした方が力を入れやすいと叫んでいる。",
            caption: "両足が浮きかけ・ロープの輪が手首に食い込み始める",
            choices: [
              "地上50センチまで浮いた瞬間、必死に輪を振り払って草地へ落ちる。「まだ搭乗券買ってないんで降ります！」",
              "太い麻ロープを右手首にしっかり三重に巻き付け、死ぬ気で後ろへ体重をかける"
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
            title: "暴走する熱気球のロープを手首に巻き付けて引き止めようとし、上空百メートルへ吊り上げられた",
            outcome: "高価な熱気球を逃すまいと右手首に麻ロープを三重に巻き付け、地面を蹴って踏ん張った。しかし次の熱上昇気流が気球を一気に雲へと押し上げ、手首を締め付けたままあなたを高度200メートルまで引きずり上げた末に力尽きて落下させた。",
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
