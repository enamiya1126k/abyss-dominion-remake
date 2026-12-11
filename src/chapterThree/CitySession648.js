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
    "facilities": [],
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
    "facilities": [],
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
        "台座の裏側に、何かを嵌めるような古い窪みがある。"
      ],
      [
        "painting",
        "古い祭壇画",
        "母神の足元に十の光が描かれている。その傍らの影だけ、後世に描き足されたようだ。"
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
        "同じ年の記録なのに、人間の歴史書と魔物の伝承で記述が異なる。"
      ],
      [
        "shelf",
        "背の低い本棚",
        "一冊だけ日付が記されていない。"
      ]
    ]
  },
  "weapon": {
    "name": "武器屋",
    "npc": [
      "鍛冶職人",
      "武器の既存スロットなら、腕のいい職人が加工できる。四枠までが限界だ。"
    ],
    "objects": [
      [
        "forge",
        "鍛冶台",
        "加工サービスは次工程。武器や資産はまだ変更されない。"
      ]
    ]
  },
  "armor": {
    "name": "防具屋",
    "npc": [
      "防具職人",
      "攻撃力だけじゃなく、生き残る力も大切だ。"
    ],
    "objects": [
      [
        "armor_rack",
        "鎧の陳列棚",
        "既存の防御・耐久系追加効果を加工する予定。現在は見学のみ。"
      ]
    ]
  },
  "accessory": {
    "name": "アクセサリー屋",
    "npc": [
      "宝飾職人",
      "小さな宝石でも、宿した力によって使い道が変わる。"
    ],
    "objects": [
      [
        "display",
        "宝飾品の陳列台",
        "既存の速度・探索・特殊効果を扱う予定。現在は見学のみ。"
      ]
    ]
  },
  "exchange": {
    "name": "両替所",
    "npc": [
      "両替商",
      "GOLDと魔晶石の両替を準備中です。"
    ],
    "objects": [
      [
        "rates",
        "両替の掲示板",
        "レートと交換上限は未設定。資産の増減は発生しない。"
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
      "海の街から届いた品もあるよ。"
    ],
    "objects": [
      [
        "cargo",
        "港の荷箱",
        "リヴェリアの港印が押されている。"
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
      "本来とは違う技能を学ぶこともできるんですよ。今は準備中です。"
    ],
    "objects": [
      [
        "training",
        "練習用の庭",
        "現在は見学のみ。魔物やスキルは預けられない。"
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
        "見覚えのある紋様が残る。サイラーンの名が書かれた記録と同じ印だ。"
      ]
    ]
  }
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
