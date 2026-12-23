/** 史上名案的英文與日文 */
I18N.registerCases({
  "x01_lawyer": {
    "en": {
      "location": "United States · A Hotel Room",
      "tarot": {
        "prophecy": "\"Those most eager to convince others convince themselves first.\""
      },
      "nodes": {
        "step1": {
          "title": "On the Way Back from Test Firing",
          "desc": "You are a defense lawyer, trying to clear a man accused of a shooting. You believe the victim shot himself while drawing his gun, and this afternoon you went out to test it. On the way back your companion says: 'There are three shots left in your pistol. Fire them off first.'",
          "caption": "Outside town · Just done test firing",
          "choices": [
            "Listen to your companion and fire them off",
            "After all these years of carrying a gun, just leave them"
          ]
        },
        "step2": {
          "title": "Two Pistols on the Table",
          "desc": "That night your colleagues come to hear the plan. Two pistols lie side by side: the victim's, which is empty, and yours. Someone asks: 'So how did he manage to hit himself?'",
          "caption": "Hotel room · Colleagues around the table",
          "choices": [
            "Just mime it with your fingers",
            "Pick one up and draw it from your pocket the way he did"
          ]
        }
      },
      "endings": {
        "#242": {
          "title": "Empty",
          "outcome": "You fire three shots into the grass. The demonstration goes well. Your colleagues only feel it lacks drama.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Took his companion’s advice and fired off the bullets first."
          },
          "fact": "Took his companion’s advice and fired off the bullets first.",
          "science": "Before you demonstrate with something, make sure it cannot work."
        },
        "#243": {
          "title": "Fingers",
          "outcome": "You make a gun with your fingers and do the sound yourself. Everyone understands. Someone claps.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Left the pistols on the table and used his hands."
          },
          "fact": "Left the pistols on the table and used his hands.",
          "science": "Fingers do not go off."
        },
        "#244": {
          "title": "A Successful Demonstration",
          "outcome": "He put the pistol in his pocket and drew it the way the victim had. It caught on his clothes and fired. He said he had picked up the wrong one.",
          "sync": {
            "label": "100% Historical Sync",
            "note": "His companion had warned him three shots were left. He said he had carried pistols too long to be afraid. That night the two guns lay side by side, and he picked up his own. He died the next day. His client was later acquitted."
          },
          "fact": "His companion had warned him three shots were left. He said he had carried pistols too long to be afraid. That night the two guns lay side by side, and he picked up his own. He died the next day. His client was later acquitted.",
          "science": "A gun really can go off when it snags on clothing. That was exactly what he was trying to prove."
        }
      }
    },
    "ja": {
      "location": "アメリカ・宿の一室",
      "tarot": {
        "prophecy": "「人を説き伏せたい者は、まず己を説き伏せてしまう。」"
      },
      "nodes": {
        "step1": {
          "title": "試し撃ちの帰り道",
          "desc": "あなたは弁護士。発砲殺人で訴えられた男を救いたい。死者は銃を抜くときに自分を撃ったのだと信じ、午後は郊外で試し撃ちをした。帰り道、連れが言う。「まだ三発残ってるぞ。先に撃っておけよ」",
          "caption": "町外れ・試し撃ちを終えて",
          "choices": [
            "連れの言うとおり、先に撃ってしまう",
            "銃は長年持ち歩いてきた。そのままでいい"
          ]
        },
        "step2": {
          "title": "机の上の二丁",
          "desc": "夜、同僚たちが計画を聞きに来た。机には拳銃が二丁並んでいる。死者の銃は空で、もう一丁はあなたのだ。同僚が聞く。「で、どうやって自分を撃ったんだ？」",
          "caption": "宿の一室・机を囲む同僚たち",
          "choices": [
            "指でまねるだけにする",
            "一丁取って、彼のようにポケットから抜く"
          ]
        }
      },
      "endings": {
        "#242": {
          "title": "空",
          "outcome": "草むらに三発撃った。夜の実演はうまくいった。同僚は少し迫力が足りないと思っただけだった。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "連れの忠告を聞き、先に弾を撃っておいた。"
          },
          "fact": "連れの忠告を聞き、先に弾を撃っておいた。",
          "science": "実演に使う物は、まず使えないことを確かめる。"
        },
        "#243": {
          "title": "指",
          "outcome": "指で銃の形を作り、口で音をつけた。みんな分かってくれて、拍手まで起きた。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "机の銃には触らず、手ぶりで説明した。"
          },
          "fact": "机の銃には触らず、手ぶりで説明した。",
          "science": "指は暴発しない。"
        },
        "#244": {
          "title": "実演成功",
          "outcome": "彼は銃をポケットに入れ、死者のように抜いた。服に引っかかり、銃が鳴った。彼は「違うほうを取った」と言った。",
          "sync": {
            "label": "歴史同期率 100%",
            "note": "連れは三発残っていると忠告していた。彼は長年持ち歩いているから怖くないと答えた。夜、二丁は机に並び、彼が取ったのは自分の銃だった。翌日亡くなり、依頼人は後に無罪となった。"
          },
          "fact": "連れは三発残っていると忠告していた。彼は長年持ち歩いているから怖くないと答えた。夜、二丁は机に並び、彼が取ったのは自分の銃だった。翌日亡くなり、依頼人は後に無罪となった。",
          "science": "服に引っかかった銃は本当に暴発する。彼が証明したかったのは、まさにそれだった。"
        }
      }
    }
  },
  "x02_general": {
    "en": {
      "location": "United States · The Front Line",
      "tarot": {
        "prophecy": "\"The fuller the claim, the less room there is to take it back.\""
      },
      "nodes": {
        "step1": {
          "title": "Beside the Guns",
          "desc": "You are a general. This morning your aide pointed at the guns up front: 'Every officer who stood there has been hit. Don't go near them today.' At noon the line beside the guns is crooked and blocking the road.",
          "caption": "Front line · Guns lined up at the crossroads",
          "choices": [
            "Listen to your aide and stay away",
            "The enemy is so far off; go fix it and come right back"
          ]
        },
        "step2": {
          "title": "A Whistle Overhead",
          "desc": "You are standing by the guns. Someone far away is shooting, and bullets whistle past. The soldiers duck at every sound and the line falls apart again.",
          "caption": "By the guns · Soldiers duck at every whistle",
          "choices": [
            "Get everyone down first, then sort out the line",
            "Laugh at them: they couldn’t hit an elephant from there"
          ]
        }
      },
      "endings": {
        "#245": {
          "title": "Crooked",
          "outcome": "The line stays crooked all day. That night you get three reports saying so.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Listened to his aide and stayed away from the guns."
          },
          "fact": "Listened to his aide and stayed away from the guns.",
          "science": "A crooked line still holds people."
        },
        "#246": {
          "title": "Lined Up Lying Down",
          "outcome": "The soldiers form the line lying down. It is very straight, just rather short.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Had everyone take cover and crouched down himself."
          },
          "fact": "Had everyone take cover and crouched down himself.",
          "science": "Lying down makes you a much smaller target."
        },
        "#247": {
          "title": "An Elephant",
          "outcome": "He laughed and said: “Why are you dodging? They couldn’t hit an elephant at this distance.” The soldiers laughed too. A moment later came another whistle.",
          "sync": {
            "label": "100% Historical Sync",
            "note": "That morning his aide had told him to keep away from those guns. He joked: who commands this corps, you or I? Later he forgot and walked over to fix the line. People call it his last sentence, but he said a few more things after it."
          },
          "fact": "That morning his aide had told him to keep away from those guns. He joked: who commands this corps, you or I? Later he forgot and walked over to fix the line. People call it his last sentence, but he said a few more things after it.",
          "science": "The other side had long-range rifles, rare at the time, that could hit a man at nine hundred meters."
        }
      }
    },
    "ja": {
      "location": "アメリカ・前線の陣地",
      "tarot": {
        "prophecy": "「言い切った言葉ほど、引っ込める場所がない。」"
      },
      "nodes": {
        "step1": {
          "title": "大砲のそば",
          "desc": "あなたは将軍。朝、副官が前方の大砲を指して言った。「あそこに立った将校はみんな撃たれました。今日は近づかないでください」昼、大砲のそばの隊列が曲がって道をふさいでいる。",
          "caption": "前線の陣地・十字路に並ぶ大砲",
          "choices": [
            "副官の言うとおり、今日は近づかない",
            "敵はあんなに遠い。直してすぐ戻る"
          ]
        },
        "step2": {
          "title": "ヒュッという音",
          "desc": "あなたは大砲のそばに立っている。遠くから撃たれ、弾がヒュッと飛んでいく。兵士は音のたびに首をすくめ、隊列がまた乱れた。",
          "caption": "大砲のそば・音のたびに首をすくめる兵士",
          "choices": [
            "まず全員を伏せさせ、それから並べ直す",
            "笑ってやる。「この距離じゃ象にも当たらんよ」"
          ]
        }
      },
      "endings": {
        "#245": {
          "title": "曲がったまま",
          "outcome": "隊列は一日じゅう曲がっていた。夜、曲がっているという報告が三通届いた。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "副官の忠告を聞き、大砲に近づかなかった。"
          },
          "fact": "副官の忠告を聞き、大砲に近づかなかった。",
          "science": "隊列が少し曲がっていても、人は並んでいられる。"
        },
        "#246": {
          "title": "伏せて整列",
          "outcome": "兵士は伏せたまま整列した。とてもまっすぐで、少し低いだけだった。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "全員を先に隠れさせ、自分もしゃがんだ。"
          },
          "fact": "全員を先に隠れさせ、自分もしゃがんだ。",
          "science": "伏せれば的はずっと小さくなる。"
        },
        "#247": {
          "title": "象",
          "outcome": "彼は笑って言った。「何をすくんでる。この距離じゃ象にも当たらんよ」兵士も笑った。しばらくして、またヒュッと鳴った。",
          "sync": {
            "label": "歴史同期率 100%",
            "note": "朝、副官はあの大砲に近づくなと言っていた。彼は「この軍を指揮しているのは誰だ」と冗談で返した。後でそれを忘れ、隊列を直しに歩いていった。最期の一言と言われるが、実はその後も少し話している。"
          },
          "fact": "朝、副官はあの大砲に近づくなと言っていた。彼は「この軍を指揮しているのは誰だ」と冗談で返した。後でそれを忘れ、隊列を直しに歩いていった。最期の一言と言われるが、実はその後も少し話している。",
          "science": "相手は当時珍しい長距離用の小銃を持ち、九百メートル先の人に当てられた。"
        }
      }
    }
  },
  "x03_channel": {
    "en": {
      "location": "Europe · A Channel Shore",
      "tarot": {
        "prophecy": "\"Once someone gets there first, every day feels late.\""
      },
      "nodes": {
        "step1": {
          "title": "Someone Else Got There First",
          "desc": "You are one of the first people ever to fly, and next you want to cross the Channel. Five months ago, someone else did it. A hot-air balloon needs a lot of fuel; a hydrogen balloon is hard to keep level. You want to leave soon.",
          "caption": "Channel shore · Both kinds of balloon ready",
          "choices": [
            "No rush; send up a small one first",
            "Use both: hang a hot-air balloon under the hydrogen one"
          ]
        },
        "step2": {
          "title": "The Wind Is Finally Right",
          "desc": "You have tried several times and never got away. Early this morning the wind finally turned. A nobleman runs up and wants to come along.",
          "caption": "The shore at dawn · The wind has just turned",
          "choices": [
            "Take your own advice: if it’s too dangerous, stay down",
            "Tell him it’s too dangerous, and go up anyway"
          ]
        }
      },
      "endings": {
        "#248": {
          "title": "The Small One",
          "outcome": "The small balloon falls into the sea halfway. You watch from the shore. Your shoes get wet.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Sent up a balloon with nobody in it first."
          },
          "fact": "Sent up a balloon with nobody in it first.",
          "science": "A test flight is there so that nobody is aboard for the failure."
        },
        "#249": {
          "title": "Persuaded",
          "outcome": "You tell the nobleman it is too dangerous. When you finish, you climb down too.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "While talking someone else out of it, he talked himself out of it."
          },
          "fact": "While talking someone else out of it, he talked himself out of it.",
          "science": "Reasons that work on others usually work on you."
        },
        "#250": {
          "title": "Too Dangerous",
          "outcome": "He told the nobleman not to come, it was too dangerous. The nobleman listened and stayed on shore. He and his companion went up. Soon the wind blew them back over land, and the balloon came down.",
          "sync": {
            "label": "100% Historical Sync",
            "note": "The two of them are the first recorded deaths in an air crash. People at the time said the balloon caught fire in midair; the exact cause was never settled."
          },
          "fact": "The two of them are the first recorded deaths in an air crash. People at the time said the balloon caught fire in midair; the exact cause was never settled.",
          "science": "Hydrogen burns, and a hot-air balloon carries a fire right underneath. Combined balloons today use helium, which does not burn."
        }
      }
    },
    "ja": {
      "location": "ヨーロッパ・海峡の岸辺",
      "tarot": {
        "prophecy": "「先を越されてからは、毎日が遅刻のように思える。」"
      },
      "nodes": {
        "step1": {
          "title": "先を越された",
          "desc": "あなたは空を飛んだ最初の人々の一人。次の目標は海峡横断。五か月前、別の人が先に渡ってしまった。熱気球は薪が大量に要り、水素気球は高さを保ちにくい。早く出発したい。",
          "caption": "海峡の岸辺・二種類の気球がそろう",
          "choices": [
            "急がず、まず小さいのを飛ばしてみる",
            "両方使う。水素気球の下に熱気球をつるす"
          ]
        },
        "step2": {
          "title": "ようやく風が合った",
          "desc": "何度も試したが、飛び立てなかった。今朝早く、ようやく風向きが合った。貴族が駆け寄り、一緒に乗りたいと言う。",
          "caption": "夜明けの岸辺・風向きが変わった",
          "choices": [
            "自分の言葉に従う。危ないなら乗らない",
            "危険すぎると言い聞かせ、自分は乗る"
          ]
        }
      },
      "endings": {
        "#248": {
          "title": "小さいほう",
          "outcome": "小さな気球は途中で海に落ちた。あなたは岸で見ていた。靴が濡れた。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "まず人の乗らない気球を飛ばした。"
          },
          "fact": "まず人の乗らない気球を飛ばした。",
          "science": "試験飛行の役目は、失敗の回に誰も乗っていないこと。"
        },
        "#249": {
          "title": "説得",
          "outcome": "危険すぎると貴族に言った。言い終えると、あなたも降りた。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "人を止めるうちに、自分も止めた。"
          },
          "fact": "人を止めるうちに、自分も止めた。",
          "science": "人を止める理由は、たいてい自分にも効く。"
        },
        "#250": {
          "title": "危険すぎる",
          "outcome": "彼は危険すぎると貴族を止めた。貴族は従って岸に残り、彼と相棒は昇っていった。やがて風が二人を陸の上へ押し戻し、気球は落ちた。",
          "sync": {
            "label": "歴史同期率 100%",
            "note": "二人は記録に残る最初の航空事故の死者となった。当時の人は空中で火がついたと語ったが、確かな原因は今も分かっていない。"
          },
          "fact": "二人は記録に残る最初の航空事故の死者となった。当時の人は空中で火がついたと語ったが、確かな原因は今も分かっていない。",
          "science": "水素は火で燃える。熱気球の下にはちょうど火がある。今の複合気球は燃えないヘリウムを使う。"
        }
      }
    }
  },
  "x04_king": {
    "en": {
      "location": "Northern Europe · A Royal Palace",
      "tarot": {
        "prophecy": "\"Once 'just one more' has been said, there are usually several.\""
      },
      "nodes": {
        "step1": {
          "title": "Dinner Before the Fast",
          "desc": "You are a king. Tomorrow the fast begins, and there will be nothing good to eat for weeks. On the table: lobster, caviar, sauerkraut, smoked fish and champagne.",
          "caption": "Palace dining hall · The night before the fast",
          "choices": [
            "Leave half for everyone else",
            "All of it; tomorrow there will be none"
          ]
        },
        "step2": {
          "title": "The Favorite Dessert",
          "desc": "You are already very full. Then a servant brings your favorite dessert: cream buns in hot milk. The kitchen has made a lot of them.",
          "caption": "Palace dining hall · Dessert is served",
          "choices": [
            "Just one",
            "Say it’s the last one, then say it again"
          ]
        }
      },
      "endings": {
        "#251": {
          "title": "Handed Down",
          "outcome": "You give the lobster to the servants. That night the kitchen calls you a good king for the first time.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Ate half the dinner and shared the rest."
          },
          "fact": "Ate half the dinner and shared the rest.",
          "science": "Food you give away will not spoil, and it will not be in your stomach either."
        },
        "#252": {
          "title": "One",
          "outcome": "You eat one, stand up and leave. The servant looks at the rest and cannot decide whether to clear them or cry.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Had just one dessert."
          },
          "fact": "Had just one dessert.",
          "science": "These buns are still eaten before the fast today. Most people have one."
        },
        "#253": {
          "title": "The Fourteenth",
          "outcome": "Legend says he ate fourteen. A few hours after dinner he was dead. Ever since, he has been called the king who ate himself to death.",
          "sync": {
            "label": "100% Historical Sync",
            "note": "His doctors recorded a stroke, and the royal archives do not say how many he ate. The overeating comes from a count’s diary. Fourteen is a number that was passed around later."
          },
          "fact": "His doctors recorded a stroke, and the royal archives do not say how many he ate. The overeating comes from a count’s diary. Fourteen is a number that was passed around later.",
          "science": "His stomach and his health were already poor. Whether that dinner had anything to do with it, nobody can say."
        }
      }
    },
    "ja": {
      "location": "北欧・王宮",
      "tarot": {
        "prophecy": "「『これで最後』と言ってから、たいてい何度もある。」"
      },
      "nodes": {
        "step1": {
          "title": "断食前の晩餐",
          "desc": "あなたは王。明日から断食で、何週間もごちそうは食べられない。食卓にはロブスター、キャビア、酢漬けキャベツ、燻製の魚、シャンパン。",
          "caption": "王宮の食堂・断食の前の晩",
          "choices": [
            "半分はみんなに残す",
            "全部食べる。明日はもうない"
          ]
        },
        "step2": {
          "title": "大好きなデザート",
          "desc": "もう満腹だ。そこへ召使いが大好物を運んできた。熱い牛乳に浸したクリームパン。厨房はたくさん作っている。",
          "caption": "王宮の食堂・デザートの時間",
          "choices": [
            "一つだけにする",
            "これで最後と言い、食べたらまた言う"
          ]
        }
      },
      "endings": {
        "#251": {
          "title": "おすそわけ",
          "outcome": "ロブスターを召使いに分けた。その晩、厨房は初めてあなたを良い王と呼んだ。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "晩餐は半分だけ食べ、残りを分けた。"
          },
          "fact": "晩餐は半分だけ食べ、残りを分けた。",
          "science": "分けた物は腐らず、腹にも残らない。"
        },
        "#252": {
          "title": "一つ",
          "outcome": "一つ食べて席を立った。召使いは残りを見て、片づけるべきか泣くべきか迷った。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "デザートは一つだけにした。"
          },
          "fact": "デザートは一つだけにした。",
          "science": "このパンは今も断食の前に食べる。たいていの人は一つだ。"
        },
        "#253": {
          "title": "十四個目",
          "outcome": "伝説では十四個食べたという。晩餐の数時間後、彼は亡くなった。以来「食べすぎて死んだ王」と呼ばれている。",
          "sync": {
            "label": "歴史同期率 100%",
            "note": "医師の記録では死因は脳卒中で、王室の文書に食べた数はない。食べすぎの話は、ある伯爵の日記から来ている。十四という数は後に広まったもの。"
          },
          "fact": "医師の記録では死因は脳卒中で、王室の文書に食べた数はない。食べすぎの話は、ある伯爵の日記から来ている。十四という数は後に広まったもの。",
          "science": "もともと胃腸も体も弱かった。あの晩餐が関係したかどうかは、誰にも分からない。"
        }
      }
    }
  },
  "x05_niagara_barrel": {
    "en": {
      "location": "North America · A Great Waterfall",
      "tarot": {
        "prophecy": "\"The wheel keeps turning. It does not wait for anyone to sit down.\""
      },
      "nodes": {
        "step1": {
          "title": "The Barrel That Keeps Rolling",
          "desc": "You cut hair for a living and do diving shows on your days off. Now you plan to ride a barrel over a 50-meter waterfall. The barrel is ready, but in the water it will not stop rolling.",
          "caption": "Above the falls · The barrel is finished",
          "choices": [
            "The barrel is not right yet; take it back and fix it",
            "Tie an anvil to my feet so my head stays on top"
          ]
        },
        "step2": {
          "title": "Everyone Has Come to Watch",
          "desc": "You roll the barrel to the river above the falls. A man who has already ridden one over tells you to send it down empty first. The crowd on the bank is waiting.",
          "caption": "Above the falls · A crowd on the bank",
          "choices": [
            "Send it down empty and see where it ends up",
            "No need to test it; climb in, close the lid and go"
          ]
        }
      },
      "endings": {
        "#254": {
          "title": "A Different Barrel",
          "outcome": "You give the anvil back to the blacksmith. He says nobody has ever taken it swimming before.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Did not tie the anvil to his feet."
          },
          "fact": "Did not tie the anvil to his feet.",
          "science": "A heavy weight tied to your body keeps pulling you down once you are in the water."
        },
        "#255": {
          "title": "Twelve Planks",
          "outcome": "The empty barrel comes back as twelve planks. You look at them for a long time. The next day you go back to cutting hair.",
          "sync": {
            "label": "Historical Divergence: Safe Exit",
            "note": "Sent the barrel down empty first."
          },
          "fact": "Sent the barrel down empty first.",
          "science": "Test it empty, and the barrel is the only thing you lose."
        },
        "#256": {
          "title": "The Anvil Went First",
          "outcome": "He tied an anvil to his feet, refused to test the barrel empty, closed the lid and went. When the barrel hit the water, the anvil went through the bottom and took him with it.",
          "sync": {
            "label": "100% Historical Sync",
            "note": "In 1920, an English barber rode an oak barrel over Niagara Falls. A man who had done it before urged him to send it down empty first. He refused. Only pieces of the barrel and one of his arms were found."
          },
          "fact": "In 1920, an English barber rode an oak barrel over Niagara Falls. A man who had done it before urged him to send it down empty first. He refused. Only pieces of the barrel and one of his arms were found.",
          "science": "The barrel slowed when it hit the water. The anvil inside kept falling at the same speed, and the bottom could not hold it."
        }
      }
    },
    "ja": {
      "location": "北米・大きな滝",
      "tarot": {
        "prophecy": "「輪は回り続ける。座るまで待ってはくれない。」"
      },
      "nodes": {
        "step1": {
          "title": "転がり続ける樽",
          "desc": "ふだんは床屋、休みの日は飛び込みの見世物をしている。今度は樽に入り、高さ五十メートルの滝を下るつもりだ。樽はできたが、水に浮かべるとずっと転がる。",
          "caption": "滝の上流・樽が完成",
          "choices": [
            "樽はまだだめだ。持ち帰って直す",
            "足に金床を縛れば、頭はずっと上になる"
          ]
        },
        "step2": {
          "title": "岸は見物人でいっぱい",
          "desc": "樽を滝の上流まで運んだ。樽で下ったことのある男が来て、まず空の樽を流してみろと言う。岸の人たちは待っている。",
          "caption": "滝の上流・岸は人でいっぱい",
          "choices": [
            "先に空の樽を流して、どうなるか見る",
            "試さなくていい。入ってふたをして出発"
          ]
        }
      },
      "endings": {
        "#254": {
          "title": "別の樽",
          "outcome": "金床を鍛冶屋に返した。これを持って泳ごうとした人は初めてだと言われた。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "金床を足に縛らなかった。"
          },
          "fact": "金床を足に縛らなかった。",
          "science": "体に縛った重りは、水に落ちたあとも人を下へ引っぱる。"
        },
        "#255": {
          "title": "十二枚の板",
          "outcome": "空の樽は十二枚の板になって戻ってきた。長いこと眺めて、次の日は床屋に戻った。",
          "sync": {
            "label": "歴史の分岐・安全終結",
            "note": "先に空の樽を流した。"
          },
          "fact": "先に空の樽を流した。",
          "science": "空で試せば、壊れるのは樽だけで済む。"
        },
        "#256": {
          "title": "金床が先に行った",
          "outcome": "彼は金床を足に縛り、空の樽で試すのを断り、ふたをして出発した。樽が水面に落ちたとき、金床が底を突き抜け、彼も連れていった。",
          "sync": {
            "label": "歴史同期率 100%",
            "note": "1920年、イギリスの床屋がオークの樽でナイアガラの滝を下った。経験者は先に空の樽で試すよう勧めたが、断った。見つかったのは樽の破片と片腕だけだった。"
          },
          "fact": "1920年、イギリスの床屋がオークの樽でナイアガラの滝を下った。経験者は先に空の樽で試すよう勧めたが、断った。見つかったのは樽の破片と片腕だけだった。",
          "science": "樽は水面で速度が落ちたが、中の金床は同じ速さで落ち続け、底板では止められなかった。"
        }
      }
    }
  }
});
