// Chapter III city preview: no source save, economy, server or storage references.
// This module is loaded only after the existing GM authorizer succeeds.
function deepFreeze(value){if(value&&typeof value==="object"&&!Object.isFrozen(value)){Object.values(value).forEach(deepFreeze);Object.freeze(value)}return value}
export const CITY_DISTRICTS648=deepFreeze([
  {
    "id": "park",
    "name": "北西公園",
    "x": 0,
    "y": 0,
    "facilities": [
      "風化した石像",
      "遊び場"
    ],
    "neighbors": {
      "east": "church",
      "south": "weapon"
    }
  },
  {
    "id": "church",
    "name": "教会前",
    "x": 1,
    "y": 0,
    "facilities": [
      "教会"
    ],
    "neighbors": {
      "east": "north_gate",
      "south": "armor",
      "west": "park"
    }
  },
  {
    "id": "north_gate",
    "name": "北門",
    "x": 2,
    "y": 0,
    "facilities": [],
    "neighbors": {
      "east": "library",
      "south": "north_avenue",
      "west": "church"
    }
  },
  {
    "id": "library",
    "name": "図書館前",
    "x": 3,
    "y": 0,
    "facilities": [
      "図書館"
    ],
    "neighbors": {
      "east": "cemetery",
      "south": "accessory",
      "west": "north_gate"
    }
  },
  {
    "id": "cemetery",
    "name": "墓地",
    "x": 4,
    "y": 0,
    "facilities": [
      "古い墓碑"
    ],
    "neighbors": {
      "south": "exchange",
      "west": "library"
    }
  },
  {
    "id": "weapon",
    "name": "武器商通り",
    "x": 0,
    "y": 1,
    "facilities": [
      "武器屋"
    ],
    "neighbors": {
      "north": "park",
      "east": "armor",
      "south": "west_gate"
    }
  },
  {
    "id": "armor",
    "name": "防具商通り",
    "x": 1,
    "y": 1,
    "facilities": [
      "防具屋"
    ],
    "neighbors": {
      "north": "church",
      "east": "north_avenue",
      "south": "west_market",
      "west": "weapon"
    }
  },
  {
    "id": "north_avenue",
    "name": "北大通り",
    "x": 2,
    "y": 1,
    "facilities": ["旅人案内所"],
    "neighbors": {
      "north": "north_gate",
      "east": "accessory",
      "south": "plaza",
      "west": "armor"
    }
  },
  {
    "id": "accessory",
    "name": "宝飾商通り",
    "x": 3,
    "y": 1,
    "facilities": [
      "アクセサリー屋"
    ],
    "neighbors": {
      "north": "library",
      "east": "exchange",
      "south": "east_market",
      "west": "north_avenue"
    }
  },
  {
    "id": "exchange",
    "name": "両替商通り",
    "x": 4,
    "y": 1,
    "facilities": [
      "両替所"
    ],
    "neighbors": {
      "north": "cemetery",
      "south": "east_gate",
      "west": "accessory"
    }
  },
  {
    "id": "west_gate",
    "name": "西門",
    "x": 0,
    "y": 2,
    "facilities": [],
    "neighbors": {
      "north": "weapon",
      "east": "west_market",
      "south": "residence_w"
    }
  },
  {
    "id": "west_market",
    "name": "西商店街",
    "x": 1,
    "y": 2,
    "facilities": [
      "パン屋"
    ],
    "neighbors": {
      "north": "armor",
      "east": "plaza",
      "south": "inn",
      "west": "west_gate"
    }
  },
  {
    "id": "plaza",
    "name": "中央広場",
    "x": 2,
    "y": 2,
    "facilities": [
      "噴水"
    ],
    "neighbors": {
      "north": "north_avenue",
      "east": "east_market",
      "south": "south_avenue",
      "west": "west_market"
    }
  },
  {
    "id": "east_market",
    "name": "東商店街",
    "x": 3,
    "y": 2,
    "facilities": [
      "雑貨屋"
    ],
    "neighbors": {
      "north": "accessory",
      "east": "east_gate",
      "south": "tavern",
      "west": "plaza"
    }
  },
  {
    "id": "east_gate",
    "name": "東門",
    "x": 4,
    "y": 2,
    "facilities": [],
    "neighbors": {
      "north": "exchange",
      "south": "residence_e",
      "west": "east_market"
    }
  },
  {
    "id": "residence_w",
    "name": "西住宅街",
    "x": 0,
    "y": 3,
    "facilities": [
      "民家"
    ],
    "neighbors": {
      "north": "west_gate",
      "east": "inn",
      "south": "nursery"
    }
  },
  {
    "id": "inn",
    "name": "宿屋通り",
    "x": 1,
    "y": 3,
    "facilities": [
      "宿屋"
    ],
    "neighbors": {
      "north": "west_market",
      "east": "south_avenue",
      "south": "garden",
      "west": "residence_w"
    }
  },
  {
    "id": "south_avenue",
    "name": "南大通り",
    "x": 2,
    "y": 3,
    "facilities": ["衛兵詰所"],
    "neighbors": {
      "north": "plaza",
      "east": "tavern",
      "south": "south_gate",
      "west": "inn"
    }
  },
  {
    "id": "tavern",
    "name": "酒場通り",
    "x": 3,
    "y": 3,
    "facilities": [
      "酒場"
    ],
    "neighbors": {
      "north": "east_market",
      "east": "residence_e",
      "south": "memorial",
      "west": "south_avenue"
    }
  },
  {
    "id": "residence_e",
    "name": "東住宅街",
    "x": 4,
    "y": 3,
    "facilities": [
      "民家"
    ],
    "neighbors": {
      "north": "east_gate",
      "south": "old_road",
      "west": "tavern"
    }
  },
  {
    "id": "nursery",
    "name": "育て屋前",
    "x": 0,
    "y": 4,
    "facilities": [
      "育て屋"
    ],
    "neighbors": {
      "north": "residence_w",
      "east": "garden"
    }
  },
  {
    "id": "garden",
    "name": "南庭園",
    "x": 1,
    "y": 4,
    "facilities": [],
    "neighbors": {
      "north": "inn",
      "east": "south_gate",
      "west": "nursery"
    }
  },
  {
    "id": "south_gate",
    "name": "南門",
    "x": 2,
    "y": 4,
    "facilities": [],
    "neighbors": {
      "north": "south_avenue",
      "east": "memorial",
      "west": "garden"
    }
  },
  {
    "id": "memorial",
    "name": "旧記念館前",
    "x": 3,
    "y": 4,
    "facilities": [
      "旧記念館"
    ],
    "neighbors": {
      "north": "tavern",
      "east": "old_road",
      "west": "south_gate"
    }
  },
  {
    "id": "old_road",
    "name": "旧街道口",
    "x": 4,
    "y": 4,
    "facilities": [],
    "neighbors": {
      "north": "residence_e",
      "west": "memorial"
    }
  }
]);
export const CITY_ROUTES648=deepFreeze([
  {
    "id": "forest_road",
    "from": "aurecia",
    "gate": "west_gate",
    "to": "filnea",
    "guardian": {
      "id": "elvard",
      "name": "森護神エルヴァード",
      "trial": "森林の安全を脅かさない力か見極める",
      "role": "再生・毒・持久戦"
    },
    "bidirectional": true,
    "unlock": {
      "type": "guardian_trial_cleared",
      "guardianId": "elvard"
    }
  },
  {
    "id": "harbor_road",
    "from": "aurecia",
    "gate": "east_gate",
    "to": "riveria",
    "guardian": {
      "id": "nerevas",
      "name": "蒼海竜ネレヴァス",
      "trial": "海賊同様の危険集団ではないことを確認",
      "role": "水属性・速度低下"
    },
    "bidirectional": true,
    "unlock": {
      "type": "guardian_trial_cleared",
      "guardianId": "nerevas"
    }
  },
  {
    "id": "mine_road",
    "from": "aurecia",
    "gate": "south_gate",
    "to": "granbel",
    "guardian": {
      "id": "gladios",
      "name": "鋼殻機兵グラディオス",
      "trial": "旧時代の通行審査命令",
      "role": "防御・反撃"
    },
    "bidirectional": true,
    "unlock": {
      "type": "guardian_trial_cleared",
      "guardianId": "gladios"
    }
  },
  {
    "id": "trade_road",
    "from": "aurecia",
    "gate": "old_road",
    "to": "mercadia",
    "guardian": {
      "id": "velx",
      "name": "契約魔ヴェルクス",
      "trial": "力を悪用しない契約者か確認",
      "role": "強化奪取・妨害"
    },
    "bidirectional": true,
    "unlock": {
      "type": "guardian_trial_cleared",
      "guardianId": "velx"
    }
  },
  {
    "id": "historic_road",
    "from": "aurecia",
    "gate": "north_gate",
    "to": "valdia",
    "guardian": {
      "id": "alzeon",
      "name": "忘却の聖騎士アルゼオン",
      "trial": "旧魔王軍と似た魔力の意図を確認",
      "role": "強化解除・連撃"
    },
    "bidirectional": true,
    "unlock": {
      "type": "guardian_trial_cleared",
      "guardianId": "alzeon"
    }
  }
]);
export const CITY_DETAIL648=deepFreeze({
  "park": {
    "desc": "樹々の間から陽光がこぼれ、子供たちの笑い声が響く。",
    "npc": [
      "公園の子供",
      "勇者様のお友達？ 木の根元で何かきらきらしてたよ！"
    ],
    "objects": [
      [
        "stone",
        "風化した石像",
        "名を刻んだ部分だけ削られている。リオネルはしばらく黙って像を見つめた。"
      ],
      [
        "root",
        "木の根元",
        "木の根の間に、小さな銀の首飾りが落ちている。"
      ]
    ]
  },
  "church": {
    "desc": "白い石造りの教会。鐘の音が街に響く。",
    "npc": [
      "信徒",
      "母なる神の恵みが、あなた方にもありますように。"
    ]
  },
  "north_gate": {
    "desc": "古い石壁に沿って街道が北へ伸びている。",
    "npc": [
      "衛兵",
      "この先は古王都です。守護者の許可が必要ですよ。"
    ]
  },
  "library": {
    "desc": "書物を抱えた人が行き交う静かな通り。",
    "npc": [
      "読書好きの少年",
      "昔の歴史と今の歴史、書いてあることが違うんだ。"
    ]
  },
  "cemetery": {
    "desc": "花が手向けられた墓碑が並ぶ。",
    "npc": [
      "墓守",
      "昔の戦いで亡くなったのは、人間だけではありません。"
    ],
    "objects": [
      [
        "grave",
        "古い墓碑",
        "人間名と魔物名が同じ石に並んでいる。年代は判読できない。"
      ]
    ]
  },
  "weapon": {
    "desc": "槌の音と鉄の匂いがする職人街。",
    "npc": [
      "見習い鍛冶師",
      "剣に刻む力のことなら親方に聞いてくれ。"
    ]
  },
  "armor": {
    "desc": "磨かれた鎧と盾が店先に並んでいる。",
    "npc": [
      "旅人",
      "守りを整えておくと遠出も安心だよ。"
    ]
  },
  "north_avenue": {
    "desc": "北門へ続く石畳の大通り。",
    "npc": [
      "荷運びの魔物",
      "勇者様、久しぶり！ 今日はずいぶん賑やかだね。"
    ]
  },
  "accessory": {
    "desc": "宝飾品が陽光を反射している。",
    "npc": [
      "宝飾商の客",
      "小さな指輪にも、いろんな力が宿るんだって。"
    ]
  },
  "exchange": {
    "desc": "硬貨を数える音が聞こえる。",
    "npc": [
      "商人",
      "街ごとに得意な品が違う。旅の前に資金を確認しよう。"
    ]
  },
  "west_gate": {
    "desc": "緑深い森林へ向かう街道。",
    "npc": [
      "門の衛兵",
      "森の守護者は、昔からこの道を守っています。"
    ]
  },
  "west_market": {
    "desc": "焼きたてのパンの香りと明るい掛け声。",
    "npc": [
      "買い物客",
      "魔物のパン屋さん、今日も人気ね！"
    ]
  },
  "plaza": {
    "desc": "噴水を囲む広場。人間と魔物が行き交い、穏やかな一日が始まる。",
    "npc": [
      "広場の市民",
      "勇者様！ お帰りなさい。そちらのお仲間も、どうぞごゆっくり！"
    ],
    "objects": [
      [
        "fountain",
        "噴水",
        "水面に、雲のない空が映っている。"
      ]
    ]
  },
  "east_market": {
    "desc": "布や薬草、小物が並ぶ商店街。",
    "npc": [
      "行商人",
      "港から仕入れた品もあるよ。最近は海賊の噂が多くてね。"
    ]
  },
  "east_gate": {
    "desc": "海風の吹く東の街道。",
    "npc": [
      "衛兵",
      "港に行くなら蒼海竜の試練を受けてください。"
    ]
  },
  "residence_w": {
    "desc": "鉢植えと洗濯物のある住宅街。",
    "npc": [
      "老婦人",
      "大切な首飾りを公園で落としてしまったようなの。"
    ]
  },
  "inn": {
    "desc": "旅人たちが宿を探している。",
    "npc": [
      "宿屋の客",
      "日が昇っているうちに、いろんな街を見て回りたいな。"
    ]
  },
  "south_avenue": {
    "desc": "鉱山方面へ続く緩やかな坂道。",
    "npc": [
      "鉱夫",
      "グランベルの鉄は丈夫だ。古い技術も残ってるぞ。"
    ]
  },
  "tavern": {
    "desc": "楽しげな話し声が店の外まで漏れてくる。",
    "npc": [
      "旅の魔物",
      "ここの人は昔から俺たちにも親切なんだ。"
    ]
  },
  "residence_e": {
    "desc": "花壇が整えられた落ち着いた通り。",
    "npc": [
      "母親",
      "勇者様と一緒なら安心です。子供にも冒険のお話をしてあげて。"
    ]
  },
  "nursery": {
    "desc": "小さな魔物が庭で元気に走り回っている。",
    "npc": [
      "育て屋の助手",
      "魔物の得意なことを伸ばすのが私たちの仕事です。"
    ]
  },
  "garden": {
    "desc": "木漏れ日が差し込む静かな庭園。",
    "npc": [
      "庭師の魔物",
      "昔はこんなふうに昼の庭を眺められるなんて思わなかったよ。"
    ]
  },
  "south_gate": {
    "desc": "遠くに鉱山の山並みが見える。",
    "npc": [
      "衛兵",
      "鋼殻機兵は古い命令に従っている。気をつけて。"
    ]
  },
  "memorial": {
    "desc": "古い戦いの記録を収めた小さな記念館。",
    "npc": [
      "学芸員",
      "古い絵画には、まだ名前の分からない人物もいるんです。"
    ]
  },
  "old_road": {
    "desc": "古い敷石の先に交易路が続く。",
    "npc": [
      "衛兵",
      "契約魔の試練を通った者だけが市場への道を使えます。"
    ]
  }
});
export const CITY_INTERIORS648=deepFreeze({
  "church": {
    "name": "教会",
    "npc": [
      "司祭",
      "十神を見守る母なる神イオネアに、今日も祈りを捧げています。"
    ],
    "objects": [
      [
        "altar",
        "母神像の台座",
        "台座の裏側に、何かを嵌めるような古い窪みがある。縁には半円の溝が刻まれている。"
      ],
      [
        "painting",
        "古い祭壇画",
        "母神の足元に十の光が描かれている。その傍らの影だけ、後世に描き足されたようだ。額縁の隅に、二つの半円が重なる小さな印がある。"
      ]
    ]
  },
  "library": {
    "name": "図書館",
    "npc": [
      "司書",
      "旧魔王軍に関する文献は、古王都にも残っています。"
    ],
    "objects": [
      [
        "chronicle",
        "古い年代記",
        "同じ年の記録なのに、人間の歴史書と魔物の伝承で記述が異なる。余白には二つの半円が重なる印と『祈りの記録』という注釈が残る。"
      ],
      [
        "shelf",
        "背の低い本棚",
        "一冊だけ日付が記されていない。写本には異なる言語の文が並び、書き手はその意味を比較していたらしい。"
      ]
    ]
  },
  "weapon": {
    "name": "武器屋",
    "npc": [
      "鍛冶職人",
      "武器に新たな刻印を加えよう。既存の効果を残して四枠まで加工できる。"
    ],
    "objects": [
      [
        "forge",
        "鍛冶台",
        "刻印工房の鍛冶台。武器の空き枠に攻撃・属性などの効果を刻める。"
      ]
    ]
  },
  "armor": {
    "name": "防具屋",
    "npc": [
      "防具職人",
      "攻撃力だけじゃなく、生き残る力も大切だ。防具に守護の刻印を加えよう。"
    ],
    "objects": [
      [
        "armor_rack",
        "鎧の陳列棚",
        "防具の空き枠に防御・耐久系の効果を刻める。"
      ]
    ]
  },
  "accessory": {
    "name": "アクセサリー屋",
    "npc": [
      "宝飾職人",
      "小さな宝石でも、宿した力によって使い道が変わる。お望みの刻印を選んでくれ。"
    ],
    "objects": [
      [
        "display",
        "宝飾品の陳列台",
        "宝飾工房では速度・探索・魔力系の効果を追加できる。"
      ]
    ]
  },
  "exchange": {
    "name": "両替所",
    "npc": [
      "両替商",
      "GOLDと魔晶石をお取り替えします。買値と売値は掲示板でご確認ください。"
    ],
    "objects": [
      [
        "rates",
        "両替の掲示板",
        "魔晶石の購入は1個100万G、売却は1個50万G。試遊中の合計100個まで。"
      ]
    ]
  },
  "west_market": {
    "name": "パン屋",
    "npc": [
      "魔物のパン職人",
      "勇者様もお仲間も、焼きたてが食べたくなったら来てくれよ！"
    ],
    "objects": [
      [
        "oven",
        "石窯",
        "人間の見習いと魔物の親方が一緒にパンを焼いている。"
      ]
    ]
  },
  "east_market": {
    "name": "雑貨屋",
    "npc": [
      "雑貨商",
      "旅の支度ならここへ。薬草・捕獲結晶・深淵の鍵を取り揃えているよ。"
    ],
    "objects": [
      [
        "cargo",
        "港の荷箱",
        "リヴェリアの港印が押された荷箱。中には旅の道具が詰まっている。"
      ]
    ]
  },
  "residence_w": {
    "name": "西住宅街の民家",
    "npc": [
      "家人",
      "外にいる祖母が大事な首飾りを探しているみたい。"
    ],
    "objects": []
  },
  "residence_e": {
    "name": "東住宅街の民家",
    "npc": [
      "住民",
      "魔物の友達が庭を手伝ってくれてるんですよ。"
    ],
    "objects": []
  },
  "inn": {
    "name": "宿屋",
    "npc": [
      "宿主",
      "旅人ならどなたでも歓迎ですよ。"
    ],
    "objects": [
      [
        "guestbook",
        "宿帳",
        "人間も魔物も同じ帳面に名前を書いている。"
      ]
    ]
  },
  "tavern": {
    "name": "酒場",
    "npc": [
      "店主",
      "港で海賊が出るって話を聞いた。船乗りたちが心配してるよ。"
    ],
    "objects": [
      [
        "notice",
        "古い掲示板",
        "港湾都市からの警告が貼られている。"
      ]
    ]
  },
  "nursery": {
    "name": "育て屋",
    "npc": [
      "育て屋の主人",
      "まずは今持っている技能を磨きましょう。熟練度の訓練をお引き受けしますよ。"
    ],
    "objects": [
      [
        "training",
        "練習用の庭",
        "習得済みの固有スキルを訓練し、熟練EXPを増やせる。新しい技能の習得は準備中。"
      ]
    ]
  },
  "memorial": {
    "name": "旧記念館",
    "npc": [
      "学芸員",
      "古い戦争の記録は、一部が失われているんです。"
    ],
    "objects": [
      [
        "portrait",
        "名前のない肖像画",
        "リオネルが足を止めた。『……この絵が、ここに。』"
      ],
      [
        "record",
        "古い軍旗の断片",
        "見覚えのある紋様が残る。サイラーンの名が書かれた記録と同じ印だ。保管札には年代記の余白と似た二つの半円が描かれている。"
      ]
    ]
  },
  "north_avenue": {
    "name": "旅人案内所",
    "npc": [
      "案内係 ミレイ",
      "初めての方も、何度目かの旅人も歓迎です。北は図書館と教会、西は武器と防具、東は宝飾品と両替。南へ進めば宿や酒場がありますよ。"
    ],
    "objects": [
      [
        "notice",
        "街の案内板",
        "北大通りの両側に武器・防具・宝飾・両替の店が並ぶ。中央広場を南へ進むと宿屋・酒場・育て屋・旧記念館。街道の先はまだ通行できない。"
      ],
      [
        "guestbook",
        "旅人の手記",
        "『南の旧記念館には、見落としていた歴史の断片があるらしい。』 その下に、道に迷った旅人の感謝の言葉が続いている。"
      ]
    ]
  },
  "south_avenue": {
    "name": "衛兵詰所",
    "npc": [
      "詰所長 バルト",
      "この街の警備は人間と魔物で分担している。四つの門と旧街道口にはそれぞれ守護者がいる。出発する前に、街の人々の話を聞いておくといい。"
    ],
    "objects": [
      [
        "notice",
        "巡回予定表",
        "北門・東門・南門・西門・旧街道口の見回りが記録されている。どの街道も現在は守護者が見張っている。"
      ],
      [
        "armor_rack",
        "衛兵の予備装備",
        "人間用と魔物用、寸法の異なる鎧が同じ棚に並ぶ。いずれも衛兵の備品で、持ち出すことはできない。"
      ]
    ]
  }
});

// Authored city-only residents; stable IDs, appearance and first/repeat lines.
export const CITY_RESIDENTS659=deepFreeze({
 "outdoor": [
  {
   "district": "park",
   "id": "lino",
   "x": 6,
   "y": 11,
   "label": "花売り リノ",
   "species": "human",
   "role": "farmer",
   "variant": 0,
   "first": "こんにちは！　この花は人間界と魔界、両方の庭で育ったんです。",
   "repeat": "色の違う花も一緒に植えると、きれいですよ。"
  },
  {
   "district": "church",
   "id": "noa",
   "x": 16,
   "y": 12,
   "label": "巡礼者 ノア",
   "species": "human",
   "role": "priest",
   "variant": 1,
   "first": "イオネア様に感謝を伝えに来ました。\nここでは魔物の仲間も一緒に祈るんですよ。",
   "repeat": "祭壇の古い絵には、十の光が描かれています。"
  },
  {
   "district": "north_gate",
   "id": "bram",
   "x": 34,
   "y": 5,
   "label": "門番補佐 ブラム",
   "species": "beast",
   "role": "guard",
   "variant": 2,
   "first": "北門から先へはまだ出られない。旅の支度なら、この街で済ませておくといい。",
   "repeat": "北の街道は、昔の記録をたどる旅人が多いんだ。"
  },
  {
   "district": "library",
   "id": "fina",
   "x": 45,
   "y": 11,
   "label": "写本職人 フィナ",
   "species": "human",
   "role": "scholar",
   "variant": 3,
   "first": "古い書物を写すのが私の仕事です。言葉が違っても、同じ出来事を伝えていることがあるんですよ。",
   "repeat": "図書館では、人間と魔物の伝承を読み比べられます。"
  },
  {
   "district": "cemetery",
   "id": "garm",
   "x": 60,
   "y": 10,
   "label": "墓守 ガルム",
   "species": "horned",
   "role": "elder",
   "variant": 4,
   "first": "ここに眠る者には、人間も魔物もない。今は同じ花を供えるようになった。",
   "repeat": "戦いの記憶を忘れないことも、平和の仕事だよ。"
  },
  {
   "district": "weapon",
   "id": "nello",
   "x": 8,
   "y": 26,
   "label": "鍛冶見習い ネロ",
   "species": "human",
   "role": "smith",
   "variant": 5,
   "first": "師匠の金床は一日中鳴っています。いつか、どんな仲間にも合う武器を打てるようになりたいです。",
   "repeat": "武器の加工は奥の職人に相談してくださいね。"
  },
  {
   "district": "armor",
   "id": "doran",
   "x": 17,
   "y": 26,
   "label": "革職人 ドラン",
   "species": "lizard",
   "role": "smith",
   "variant": 6,
   "first": "鎧の採寸は難しいぞ。尻尾や角のある客には、形を変えて作らないとな！",
   "repeat": "守るための装備も、着心地が大切だ。"
  },
  {
   "district": "north_avenue",
   "id": "seren",
   "x": 33,
   "y": 23,
   "label": "旅芸人 セレン",
   "species": "human",
   "role": "musician",
   "variant": 7,
   "first": "広場までひと曲届けに行くところです。旅の話なら、酒場でもたくさん聞けますよ。",
   "repeat": "いつか五つの街道を巡って、歌を集めたいな。"
  },
  {
   "district": "accessory",
   "id": "miri",
   "x": 46,
   "y": 26,
   "label": "宝石商 ミリ",
   "species": "human",
   "role": "merchant",
   "variant": 8,
   "first": "ただ美しいだけじゃないんです。石の輝きには、持ち主の力を引き出すものもあるそうですよ。",
   "repeat": "宝飾品の店は、紫色の屋根と看板が目印です。"
  },
  {
   "district": "exchange",
   "id": "tol",
   "x": 59,
   "y": 26,
   "label": "帳簿係 トル",
   "species": "beast",
   "role": "scholar",
   "variant": 9,
   "first": "旅人が増えたおかげで、帳簿のページも増えたよ。両替所で働くのは大忙しさ。",
   "repeat": "両替するなら奥の両替商に声をかけてくれ。"
  },
  {
   "district": "west_gate",
   "id": "gilde",
   "x": 7,
   "y": 39,
   "label": "行商人 ギルデ",
   "species": "horned",
   "role": "merchant",
   "variant": 10,
   "first": "西の街道には森が広がっている。樹々の向こうから、珍しい品が届くんだ。",
   "repeat": "森へ向かう前に、宿屋で休んでいくのがおすすめだよ。"
  },
  {
   "district": "west_market",
   "id": "pino",
   "x": 18,
   "y": 38,
   "label": "買い物客 ピノ",
   "species": "human",
   "role": "resident",
   "variant": 11,
   "first": "魔物の親方が焼くパンが大好きなの。焼き上がると、この通りまでいい匂いがするのよ。",
   "repeat": "パン屋は西商店街の奥にあるわ。"
  },
  {
   "district": "plaza",
   "id": "elma",
   "x": 32,
   "y": 37,
   "label": "案内人 エルマ",
   "species": "human",
   "role": "traveler",
   "variant": 12,
   "first": "ようこそ、中央都市アウレシアへ！\n北は教会や図書館、南は宿屋や酒場があります。ゆっくり歩いてみてください。",
   "repeat": "東西の商店街にも、いろいろなお店がありますよ。"
  },
  {
   "district": "plaza",
   "id": "puru",
   "x": 40,
   "y": 33,
   "label": "ぷるる",
   "species": "slime",
   "role": "resident",
   "variant": 13,
   "first": "ぷるっ！　おかえり！\n噴水の水、きらきらしてて好き！",
   "repeat": "ぷるるは今日も広場で遊んでいるよ。"
  },
  {
   "district": "east_market",
   "id": "luca",
   "x": 54,
   "y": 38,
   "label": "運び屋 ルカ",
   "species": "lizard",
   "role": "worker",
   "variant": 14,
   "first": "港から届いた荷箱を運んでるんだ。海の街には、この辺りで見ない品がたくさんあるぞ。",
   "repeat": "荷物の印を見れば、どこの街から来たか分かるんだ。"
  },
  {
   "district": "east_gate",
   "id": "marin",
   "x": 63,
   "y": 37,
   "label": "船旅帰りの マリン",
   "species": "human",
   "role": "sailor",
   "variant": 15,
   "first": "リヴェリアの港から帰ってきたばかり。潮風が恋しくなるけど、ここの噴水も悪くないね。",
   "repeat": "海の噂なら、酒場にいる船乗りも詳しいはずだよ。"
  },
  {
   "district": "residence_w",
   "id": "toma",
   "x": 3,
   "y": 53,
   "label": "近所の子 トマ",
   "species": "human",
   "role": "child",
   "variant": 16,
   "first": "おばあちゃんが大事な首飾りを探してるんだ。公園のほうにも行ってみたのかな？",
   "repeat": "見つかるといいな。",
   "afterQuest": "おばあちゃん、すっごく喜んでたよ！"
  },
  {
   "district": "inn",
   "id": "rosa",
   "x": 16,
   "y": 53,
   "label": "旅人 ローザ",
   "species": "human",
   "role": "traveler",
   "variant": 17,
   "first": "この宿は魔物の旅人も泊めてくれるから安心ね。お互いの旅の話を聞くのも楽しみなの。",
   "repeat": "遠くへ行くなら、ちゃんと支度してね。"
  },
  {
   "district": "south_avenue",
   "id": "otto",
   "x": 39,
   "y": 47,
   "label": "石工 オット",
   "species": "horned",
   "role": "worker",
   "variant": 18,
   "first": "この石畳は、人間の石工と俺たちが一緒に直したものさ。歩きやすいだろう？",
   "repeat": "街を作る仕事なら、得意なことを持ち寄れるんだ。"
  },
  {
   "district": "tavern",
   "id": "mona",
   "x": 45,
   "y": 53,
   "label": "給仕 モナ",
   "species": "beast",
   "role": "tavern",
   "variant": 19,
   "first": "いらっしゃい！　酒場では旅の噂も聞けますよ。お連れの魔物さんも遠慮しないでね。",
   "repeat": "中でみんなが旅の話をしていますよ。"
  },
  {
   "district": "residence_e",
   "id": "yuri",
   "x": 68,
   "y": 54,
   "label": "庭師 ユリ",
   "species": "human",
   "role": "farmer",
   "variant": 20,
   "first": "隣の魔物さんが花の世話を手伝ってくれるの。寒い地方の植物にも詳しくて助かるわ。",
   "repeat": "南の庭園も、ぜひ見ていってね。"
  },
  {
   "district": "nursery",
   "id": "tito",
   "x": 3,
   "y": 68,
   "label": "育て屋見習い チト",
   "species": "beast",
   "role": "farmer",
   "variant": 21,
   "first": "仲間の得意なことを見つけるのが僕の仕事です。まだ勉強中だけど、一人ひとり違うんですよ。",
   "repeat": "育て屋の主人なら、技能のことをもっと知っています。"
  },
  {
   "district": "garden",
   "id": "nana",
   "x": 25,
   "y": 64,
   "label": "薬草摘み ナナ",
   "species": "human",
   "role": "farmer",
   "variant": 22,
   "first": "この庭には、旅の疲れを癒やす香りの草があるんです。摘まずに眺めるだけでもいい気分ですよ。",
   "repeat": "日なたと日陰、育つ草が違うのも面白いですね。"
  },
  {
   "district": "south_gate",
   "id": "rusk",
   "x": 33,
   "y": 65,
   "label": "鉱夫 ラスク",
   "species": "horned",
   "role": "worker",
   "variant": 23,
   "first": "南の街道では鉱石を運ぶ人をよく見かける。鍛冶屋の材料も、あちらから届くんだ。",
   "repeat": "街道はまだ整備中だ。準備ができたら行こう。"
  },
  {
   "district": "memorial",
   "id": "iris",
   "x": 44,
   "y": 67,
   "label": "歴史を学ぶ アイリス",
   "species": "human",
   "role": "scholar",
   "variant": 24,
   "first": "昔のことを知りたくて記念館に通っています。残されたものを見れば、少しずつ分かる気がして。",
   "repeat": "展示品の説明も、よく読んでみてください。",
   "afterArchive": "奥の記録を見つけたんですね。まだ知られていない歴史があるのかもしれません。"
  },
  {
   "district": "old_road",
   "id": "vein",
   "x": 62,
   "y": 65,
   "label": "隊商の護衛 ヴェイン",
   "species": "lizard",
   "role": "guard",
   "variant": 25,
   "first": "街道の安全を確かめるのが仕事だ。旅人の姿が戻ってきたのは、いいことだな。",
   "repeat": "出発できるようになったら、装備を整えてから来てくれ。"
  }
 ],
 "indoor": [
  {
   "district": "church",
   "id": "luna",
   "x": 4,
   "y": 9,
   "label": "祈りを捧げる ルナ",
   "species": "beast",
   "role": "priest",
   "variant": 26,
   "first": "私はここで祈ると心が落ち着くんです。人間の司祭さんも、いつも優しくしてくれます。",
   "repeat": "静かに祈る時間も、大切な旅のひとときです。"
  },
  {
   "district": "library",
   "id": "ciel",
   "x": 5,
   "y": 12,
   "label": "研究者 シエル",
   "species": "human",
   "role": "scholar",
   "variant": 27,
   "first": "魔物の伝承には、古い時代の手掛かりが残っています。人間の文献だけでは分からないことも多いんですよ。",
   "repeat": "古い年代記を調べるのが日課なんです。"
  },
  {
   "district": "weapon",
   "id": "boru",
   "x": 14,
   "y": 6,
   "label": "武器を選ぶ ボル",
   "species": "horned",
   "role": "worker",
   "variant": 28,
   "first": "この剣、いい重さだ。仲間を守るためにも、自分に合う一本を見つけたいな。",
   "repeat": "空き枠にどんな効果を刻むか迷ってしまうね。"
  },
  {
   "district": "armor",
   "id": "eira",
   "x": 4,
   "y": 6,
   "label": "仕立て職人 エイラ",
   "species": "human",
   "role": "smith",
   "variant": 29,
   "first": "防具は体に合ってこそ力を発揮します。魔物のお客様のために型紙を増やしているところです。",
   "repeat": "同じ鎧でも、着る仲間に合わせて調整したいですね。"
  },
  {
   "district": "accessory",
   "id": "rill",
   "x": 4,
   "y": 6,
   "label": "宝石細工師 リル",
   "species": "beast",
   "role": "merchant",
   "variant": 30,
   "first": "細工には集中力がいるんだ。小さな石でも、磨くと違う色が見えてくるよ。",
   "repeat": "この陳列台は、見ているだけでも飽きないよ。"
  },
  {
   "district": "exchange",
   "id": "cana",
   "x": 5,
   "y": 10,
   "label": "旅商人 カナ",
   "species": "human",
   "role": "merchant",
   "variant": 31,
   "first": "遠い街との取引が戻ったら、両替所にももっと人が来るでしょうね。",
   "repeat": "買値と売値が違うから、掲示板で確認するといいわ。"
  },
  {
   "district": "west_market",
   "id": "mina",
   "x": 14,
   "y": 6,
   "label": "パン職人見習い ミナ",
   "species": "human",
   "role": "baker",
   "variant": 32,
   "first": "親方は魔物なんですけど、パン作りはとっても上手なんです！\n私も同じくらいおいしく焼けるようになりたいな。",
   "repeat": "次の焼き上がりまで、もう少しです。"
  },
  {
   "district": "east_market",
   "id": "zack",
   "x": 14,
   "y": 11,
   "label": "荷ほどき係 ザック",
   "species": "lizard",
   "role": "worker",
   "variant": 33,
   "first": "港から来た荷箱を仕分けしてるよ。リヴェリアの印が付いた箱は、海を渡ってきたものさ。",
   "repeat": "店主の話だと、港にはまだ見たことのない商品があるらしい。"
  },
  {
   "district": "residence_w",
   "id": "sara",
   "x": 4,
   "y": 10,
   "label": "家族の サラ",
   "species": "human",
   "role": "resident",
   "variant": 34,
   "first": "祖母の首飾りには思い出が詰まっているんです。どうか見つかりますように。",
   "repeat": "祖母はよく北西の公園まで散歩に出かけます。",
   "afterQuest": "祖母の笑顔が戻りました。ありがとう！"
  },
  {
   "district": "residence_e",
   "id": "fenn",
   "x": 13,
   "y": 6,
   "label": "庭の友達 フェン",
   "species": "beast",
   "role": "farmer",
   "variant": 35,
   "first": "人間の友達の庭を手伝ってるんだ。僕の故郷の植物も植えてみたいな。",
   "repeat": "花が咲いたら、また見せたいな。"
  },
  {
   "district": "inn",
   "id": "kai",
   "x": 17,
   "y": 12,
   "label": "泊まり客 カイ",
   "species": "lizard",
   "role": "traveler",
   "variant": 36,
   "first": "久しぶりに柔らかい寝床だ。旅の途中は、こういう場所が本当にありがたい。",
   "repeat": "街の外へ出る準備ができるまで休んでいくよ。"
  },
  {
   "district": "tavern",
   "id": "glen",
   "x": 5,
   "y": 11,
   "label": "船乗り グレン",
   "species": "human",
   "role": "sailor",
   "variant": 37,
   "first": "海では最近、物騒な噂が増えたんだ。リヴェリアの仲間たちが無事だといいが。",
   "repeat": "港に行けるようになったら、また船を見に行きたいな。"
  },
  {
   "district": "tavern",
   "id": "mogg",
   "x": 15,
   "y": 11,
   "label": "旅の魔物 モグ",
   "species": "horned",
   "role": "traveler",
   "variant": 38,
   "first": "昔は人間の酒場に入るだけで驚かれたものさ。今は同じ席で笑い合える。いい時代だ。",
   "repeat": "また一緒に旅の話をしような。"
  },
  {
   "district": "tavern",
   "id": "lira",
   "x": 19,
   "y": 6,
   "label": "吟遊詩人 リラ",
   "species": "human",
   "role": "musician",
   "variant": 39,
   "first": "勇者と魔物が一緒に旅をする歌を作っているの。\nでも、まだ結末は書かないことにしたわ。",
   "repeat": "旅の続きは、あなたたちが教えてくれるんでしょう？"
  },
  {
   "district": "nursery",
   "id": "mumu",
   "x": 5,
   "y": 12,
   "label": "訓練好きの ムム",
   "species": "slime",
   "role": "resident",
   "variant": 40,
   "first": "ぷるぷる！　新しいことを覚えるの、だいすき！",
   "repeat": "ぼくもいつか、遠くへ冒険しにいくんだ。"
  },
  {
   "district": "memorial",
   "id": "nox",
   "x": 18,
   "y": 12,
   "label": "記録係 ノクス",
   "species": "horned",
   "role": "scholar",
   "variant": 41,
   "first": "この記念館に残る記録は、すべてがそろっているわけではない。展示を見て、自分の目で確かめてほしい。",
   "repeat": "肖像画には説明のないものもあるんだ。",
   "afterArchive": "奥の資料も読んだのか。失われた記録を考える手掛かりになるかもしれないな。"
  }
 ]
});
export function createCitySession648(){
 const byId=new Map(CITY_DISTRICTS648.map(d=>[d.id,d]));
 let districtId="plaza",inside=false,closed=false,quest="unseen";
 const visited=new Set([districtId]),entered=new Set(),clues=new Set();
 let message="勇者一行とともに、陽の光が降り注ぐ人間界の街へ到着した。";
 const current=()=>byId.get(districtId);
 const currentInterior=()=>CITY_INTERIORS648[districtId];
 const scene=()=>inside?currentInterior():CITY_DETAIL648[districtId];
 const snapshot=()=>({
  closed,districtId,districtName:current().name,inside,place:inside?currentInterior().name:current().name,
  desc:inside?"建物の中を見回す。":scene().desc,npc:[...scene().npc],
  objects:(scene().objects??[]).map(([id,label])=>({id,label})),
  neighbors:inside?{}:{...current().neighbors},entrance:!inside&&currentInterior()?currentInterior().name:null,
  gate:!inside?CITY_ROUTES648.find(r=>r.gate===districtId)??null:null,
  visited:[...visited],entered:[...entered],clues:[...clues],quest,message
 });
 const result=(ok)=>({ok,view:snapshot()});
 function act(type,value){
  if(closed)return result(false);
  const d=current(),s=scene();
  if(type==="move"){
   if(inside||!Object.hasOwn(d.neighbors,value)||!byId.has(d.neighbors[value]))return result(false);
   districtId=d.neighbors[value];visited.add(districtId);message=byId.get(districtId).name+"へ移動した。";return result(true);
  }
  if(type==="enter"){
   if(inside||!currentInterior()||value!==currentInterior().name)return result(false);
   inside=true;entered.add(districtId);message=currentInterior().name+"に入った。";return result(true);
  }
  if(type==="exit"){
   if(!inside)return result(false);inside=false;message=d.name+"に戻った。";return result(true);
  }
  if(type==="talk"){
   message=s.npc[0]+"「"+s.npc[1]+"」";
   if(districtId==="residence_w"&&!inside){
    if(quest==="found"){quest="complete";message="老婦人「まあ、私の首飾り！ ありがとう。本当に大切なものだったの。」 小話『大切な首飾り』完了。"}
    else if(quest==="complete")message="老婦人「この間は本当にありがとうね。」";
    else quest="accepted";
   }
   return result(true);
  }
  if(type==="inspect"){
   const object=(s.objects??[]).find(o=>o[0]===value);if(!object)return result(false);
   message=object[2];
   if(value==="root"){
    if(quest==="complete")message="木の根元には、もう何も落ちていない。";
    else if(quest==="found")message="首飾りはすでに拾っている。";
    else{quest="found";message+=" 首飾りを拾った。持ち主を探そう。"}
   }
   if(["stone","grave","altar","painting","chronicle","shelf","portrait","record"].includes(value))clues.add(districtId+":"+value);
   return result(true);
  }
  if(type==="gate"){
   const route=CITY_ROUTES648.find(r=>r.gate===districtId&&r.id===value);
   if(inside||!route)return result(false);
   message=route.guardian.name+"「"+route.guardian.trial+"。」 守護者戦と先の都市は次工程で実装予定。";return result(true);
  }
  if(type==="close"){closed=true;return result(true)}
  return result(false);
 }
 return Object.freeze({snapshot,act});
}
