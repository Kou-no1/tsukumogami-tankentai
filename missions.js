(function () {
"use strict";
const TOOLS = [
  {
    "id": "kama",
    "chapter": 1,
    "name": "羽釜（はがま）",
    "now": "炊飯器",
    "desc": "羽釜は、かまどなどに乗せて火を使い、ごはんを炊く道具。周囲のつばが釜を支える。",
    "change": "火加減を見守る手間が減り、電気でごはんを炊けるようになった。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail02.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "かまど",
        "fact": "かまどは釜を支え、下から熱を伝える場所。火加減を人が見守った。"
      },
      {
        "label": "丸いつば",
        "fact": "釜のまわりのつばをかまどに掛け、釜が落ちないように支えた。"
      }
    ]
  },
  {
    "id": "wash",
    "chapter": 1,
    "name": "洗濯板（せんたくいた）",
    "now": "洗濯機",
    "desc": "洗濯板は水や石けんを使い、衣服を板にこすりつけて洗う道具。人の力で洗濯していた。",
    "change": "洗う、すすぐ、脱水する作業を機械が行うようになった。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail01.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "たらい",
        "fact": "水をため、衣服をぬらしたり、すすいだりする容器。"
      },
      {
        "label": "ギザギザの板",
        "fact": "凹凸のある板にぬれた布をこすりつけ、汚れを落とす工夫。"
      }
    ]
  },
  {
    "id": "hibachi",
    "chapter": 1,
    "name": "火鉢（ひばち）",
    "now": "電気ストーブ",
    "desc": "火鉢は灰を入れ、その上で炭を燃やして暖をとる道具。湯を沸かすこともあった。",
    "change": "炭をおこす手間が少なくなった。今も燃焼器具の換気などは大切。",
    "source": "https://www.pref.nara.lg.jp/n050/55204.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "白い灰",
        "fact": "灰を入れた火鉢では、炭を支えながら周りを暖めることができた。"
      },
      {
        "label": "炭のかけら",
        "fact": "炭が燃えると熱が出る。実物の炭火は一酸化炭素や火傷の危険がある。"
      }
    ]
  },
  {
    "id": "andon",
    "chapter": 1,
    "name": "行灯（あんどん）",
    "now": "LED照明",
    "desc": "行灯は油皿の芯に火をともし、紙で囲んだ照明。電気が広まる前に使われた。",
    "change": "油や火を使わず、スイッチで明かりをつけられるようになった。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail03.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "紙の覆い",
        "fact": "紙の覆いは光をやわらかく広げ、炎を直接見えにくくする。燃えないわけではない。"
      },
      {
        "label": "油皿",
        "fact": "油皿と芯が明かりのもと。模型では火を使わず観察する。"
      }
    ]
  },
  {
    "id": "iron",
    "chapter": 1,
    "name": "炭火アイロン（すみびアイロン）",
    "now": "電気アイロン",
    "desc": "炭火アイロンは内部に熱い炭を入れ、金属の底を熱して衣服のしわをのばす道具。",
    "change": "電気で温度を調整しやすくなり、炭を準備する必要がなくなった。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail01.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "炭を入れるふた",
        "fact": "ふたの内側に炭を入れる型があった。模型では熱くしない。"
      },
      {
        "label": "平らな底",
        "fact": "平らな金属の底から布に熱を伝え、しわを伸ばした。"
      }
    ]
  },
  {
    "id": "senba",
    "chapter": 2,
    "name": "千歯こき（せんばこき）",
    "now": "コンバイン",
    "desc": "千歯こきは、長い歯の間に稲の穂を通し、もみをこき落とす脱穀の道具。",
    "change": "現在は刈り取りと脱穀を機械で続けて行えることが多く、手作業の負担が減った。",
    "source": "https://www.city.nasukarasuyama.lg.jp/digital-museum/folklore-materials/production/page003804.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "鉄の歯",
        "fact": "並んだ歯の間に稲の穂を通し、もみを落とす。刃物のように扱わない。"
      },
      {
        "label": "稲の穂",
        "fact": "穂についたもみを外す仕事を脱穀という。もみすりとは別の作業。"
      }
    ]
  },
  {
    "id": "tomi",
    "chapter": 2,
    "name": "唐箕（とうみ）",
    "now": "穀物選別機",
    "desc": "唐箕はハンドルで風を起こし、重さなどの違いを利用して、もみや穀物から軽いくずを分ける道具。",
    "change": "動力を使う選別機で、より多くの穀物を処理できるようになった。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail09.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "ハンドル",
        "fact": "ハンドルを回して羽根を動かし、風を起こす。"
      },
      {
        "label": "もみとわらくず",
        "fact": "風で運ばれ方の違うもみと軽いくずなどを分ける。"
      }
    ]
  },
  {
    "id": "mill",
    "chapter": 2,
    "name": "石臼（いしうす）",
    "now": "製粉機",
    "desc": "ひき臼の一種である石臼は、上の石を回し、上下の石の間で穀物をすりつぶして粉にする道具。",
    "change": "機械を使うと多くの穀物を効率よく粉にできる。石臼も今なお使われることがある。",
    "source": "https://www.town.mizumaki.lg.jp/museum/040/020/040/190/793.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "重なった石",
        "fact": "上の石を回すと、上下の石の間で穀物がすりつぶされる。"
      },
      {
        "label": "粉",
        "fact": "石の間から出る粉が、すりつぶされた結果。"
      }
    ]
  },
  {
    "id": "hoe",
    "chapter": 2,
    "name": "鍬（くわ）",
    "now": "耕うん機",
    "desc": "鍬は柄の先の刃で土を掘り起こしたり、草を取ったりする農具。用途に応じて形が異なる。",
    "change": "鍬は今も使われる。広い畑では機械を用いて効率よく土をたがやせる。",
    "source": "https://www.pref.hiroshima.lg.jp/site/rekimin/fudoki-haru.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "柄と鉄の刃",
        "fact": "長い柄で刃を動かし、土を掘り起こす。形は用途で異なる。"
      },
      {
        "label": "掘り返した土",
        "fact": "土をほぐすと作物を育てる準備に役立つ。"
      }
    ]
  },
  {
    "id": "basket",
    "chapter": 2,
    "name": "背負いかご（せおいかご）",
    "now": "軽トラック",
    "desc": "背負いかごは肩ひもで背負い、農作物や薪などを運ぶ道具。地域や用途によって形や材料が異なる。",
    "change": "車や運搬機も使われ、重い荷物や多くの作物を運びやすくなった。",
    "source": "https://www.city.nasukarasuyama.lg.jp/digital-museum/folklore-materials/production/page003805.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "編んだかご",
        "fact": "編んだ容器に作物などを入れる。材料や編み方は地域で異なる。"
      },
      {
        "label": "肩ひも",
        "fact": "肩ひもで荷物を背負うと、両手を使いやすくなる。"
      }
    ]
  },
  {
    "id": "thresh",
    "chapter": 2,
    "name": "足踏み脱穀機（あしふみだっこくき）",
    "now": "動力脱穀機",
    "desc": "足踏み脱穀機は足でペダルを踏んで歯の付いた胴を回し、稲の穂からもみを落とす道具。",
    "change": "足踏み脱穀機は千歯こきより効率よく脱穀できる工夫だった。現在は動力を使った機械が広く使われる。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail09.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "足踏み板",
        "fact": "足で踏む動きを回転に変える。"
      },
      {
        "label": "回転する歯",
        "fact": "回転する歯で稲の穂からもみを落とす。実物の回転部には触れない。"
      }
    ]
  },
  {
    "id": "slate",
    "chapter": 3,
    "name": "石板（せきばん）",
    "now": "ノートと鉛筆",
    "desc": "明治時代の小学校などで使われた石板は、木枠に入れた平らな石の板。石筆で文字や計算を書き、消して繰り返し使えた。",
    "change": "鉛筆や紙のノートが普及すると、書いた学習の記録を残しやすくなった。タブレットでも文字を書いたり消したりできる。",
    "source": "https://www.bunka.pref.mie.lg.jp/MieMu/83001046688.htm",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "黒い石の板",
        "fact": "平らな板に石筆で書き、消して繰り返し使える。"
      },
      {
        "label": "石筆",
        "fact": "石筆は石板に文字や計算を書くための道具。"
      }
    ]
  },
  {
    "id": "abacus",
    "chapter": 3,
    "name": "そろばん",
    "now": "電卓",
    "desc": "そろばんは、棒に通した玉を動かし、位ごとに数を表して計算する道具。昔の学校や商店などで使われ、現在も学習や計算に使われる。",
    "change": "電卓などの普及で計算を機械に任せやすくなった。そろばんは数の仕組みや計算を学ぶ道具としても使われている。",
    "source": "https://kanazawa-museum.jp/minzoku/teachers/data_detail07.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "並んだ棒",
        "fact": "棒に通した玉が上下に動き、並びで位を表す。"
      },
      {
        "label": "動く玉",
        "fact": "玉の位置で数を表し、動かして計算する。"
      }
    ]
  },
  {
    "id": "brush",
    "chapter": 3,
    "name": "筆とすずり（ふでとすずり）",
    "now": "ペンとインク",
    "desc": "すずりは水を使って固形の墨をすり、墨液を作る道具。筆に墨を含ませ、紙などに文字や絵を書いた。",
    "change": "あらかじめ作られた墨液や鉛筆、ペンなども使われるようになった。書写などでは今も筆とすずりを使う。",
    "source": "https://online.bunka.go.jp/heritages/detail/477020",
    "sourceNote": "この参考資料は陶製の硯です。絵とは材質や時代が異なりますが、墨をすって筆に付ける役割を確かめられます。",
    "parts": [
      {
        "label": "石のくぼみ",
        "fact": "すずりの面ですった墨を水と混ぜ、くぼみにためる。"
      },
      {
        "label": "筆と墨",
        "fact": "筆に墨液を含ませ、線や文字を書く。"
      }
    ]
  },
  {
    "id": "randoseru",
    "chapter": 3,
    "name": "昔のランドセル（むかしのランドセル）",
    "now": "現代のランドセル",
    "desc": "ランドセルは教科書などの学用品を入れて背負うかばん。昔は高価で、風呂敷や肩掛けかばんを使う子どもも多かった。",
    "change": "素材、重さ、色、形にさまざまな工夫が生まれ、通学かばんの選択肢も増えている。",
    "source": "https://kanazawa-museum.jp/minzoku/teachers/data_detail07.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "革のかばん",
        "fact": "学用品を入れるかばん。昔の通学かばんにはほかの形もあった。"
      },
      {
        "label": "肩ひも",
        "fact": "肩ひもで背負うことで、両手を空けて運ぶ工夫。"
      }
    ]
  },
  {
    "id": "kendama",
    "chapter": 3,
    "name": "けん玉（けんだま）",
    "now": "けん玉",
    "desc": "けん玉は、ひもでつないだ玉を皿に乗せたり、玉の穴をけん先に合わせたりして遊ぶ道具。動きやタイミングを工夫して技に挑戦する。",
    "change": "昔から親しまれた遊びが今にも受け継がれ、競技用のけん玉などもある。",
    "source": "https://www.mlit.go.jp/tagengo-db/R2-00333.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "皿とけん先",
        "fact": "皿は玉を受ける場所。けん先は玉の穴を合わせる別の技に使う。"
      },
      {
        "label": "ひものついた玉",
        "fact": "ひもでつながった玉の動きや位置を見て、受けるタイミングを考える。"
      }
    ]
  },
  {
    "id": "otedama",
    "chapter": 3,
    "name": "お手玉（おてだま）",
    "now": "お手玉",
    "desc": "お手玉は、布の小さな袋に小豆などの粒を入れた遊び道具。袋を投げて受け取るなど、いろいろな遊び方がある。",
    "change": "身近な材料を使って作る昔の遊びが、地域や家庭、学校の活動などに受け継がれている。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail06.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "布の袋",
        "fact": "布を縫った袋で中の粒を包む。"
      },
      {
        "label": "中に入った粒",
        "fact": "小豆などの粒を入れると重さや感触が生まれ、投げ受けして遊べる。中身は外から見えない。"
      }
    ]
  },
  {
    "id": "phone",
    "chapter": 4,
    "name": "黒電話（くろでんわ）",
    "now": "スマートフォン",
    "desc": "ダイヤル式の黒電話は、指を数字の穴に入れてダイヤルを回し、番号を一つずつ入力して電話をかける道具。受話器で相手と話した。",
    "change": "ボタンや画面で番号を入力できるようになった。携帯電話などでは外出先でも電話をかけられる。",
    "source": "https://online.bunka.go.jp/heritages/detail/274016",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "受話器",
        "fact": "受話器は相手の声を聞き、自分の声を伝えるために使う。"
      },
      {
        "label": "回るダイヤル",
        "fact": "数字を選んでダイヤルを回し、番号を一つずつ入力する。模型から発信はしない。"
      }
    ]
  },
  {
    "id": "tv",
    "chapter": 4,
    "name": "白黒テレビ（しろくろテレビ）",
    "now": "薄型テレビ",
    "desc": "白黒テレビは放送を受信し、映像を白・黒・灰色などの明るさの違いで映し出した。テレビが広まり始めたころは、店先や近所の家に集まって見る人もいた。",
    "change": "カラー放送や薄型テレビが普及し、映像を色つきで楽しめるようになった。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail03.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "丸みのある画面",
        "fact": "白・黒・灰色など、明るさの違いで映像を表した。"
      },
      {
        "label": "チャンネルのつまみ",
        "fact": "つまみで見る放送のチャンネルを選んだ型がある。"
      }
    ]
  },
  {
    "id": "gramophone",
    "chapter": 4,
    "name": "蓄音機（ちくおんき）",
    "now": "デジタル音楽再生機",
    "desc": "昔の機械式蓄音機では、回るレコードのみぞを針でたどり、振動を音にして聞いた。手でぜんまいを巻くものなどがあった。",
    "change": "電気を使う再生機やデジタルの音楽が広まり、いろいろな方法で音を聞けるようになった。レコードも今なお使われる。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail03.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "レコードのみぞ",
        "fact": "レコードのみぞに音の振動に対応する細かな形が記録されている。"
      },
      {
        "label": "針とらっぱ",
        "fact": "針がみぞをたどる振動を、らっぱなどで音として聞く型があった。"
      }
    ]
  },
  {
    "id": "chabudai",
    "chapter": 4,
    "name": "ちゃぶ台（ちゃぶだい）",
    "now": "ダイニングテーブルといす",
    "desc": "ちゃぶ台は床や畳に座って使う低い食卓。折りたたみ式のものもあり、食事が終わるとしまって部屋を広く使う工夫があった。",
    "change": "椅子に座る食卓も普及した。家族の人数や住まいによって、今もいろいろな食卓が使われている。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail02.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "丸い低い台",
        "fact": "床に座る暮らしに合わせた低い食卓。丸い形は一例。"
      },
      {
        "label": "折りたたみの脚",
        "fact": "折りたたみ式では、食後にしまって部屋を広く使えた。"
      }
    ]
  },
  {
    "id": "icebox",
    "chapter": 4,
    "name": "氷冷蔵庫（こおりれいぞうこ）",
    "now": "電気冷蔵庫",
    "desc": "氷冷蔵庫は氷の力で食べ物を冷やす道具。上の段に氷を入れ、その下で食べ物を冷やすものがあった。氷屋から氷を買い、補充した。",
    "change": "電気冷蔵庫が普及し、氷を買って補充する手間が減り、温度を保ちやすくなった。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail02.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "氷の入る段",
        "fact": "上段に氷を入れて冷やす型があった。氷は補充が必要だった。"
      },
      {
        "label": "食べ物の棚",
        "fact": "下の棚は冷やしたい食べ物を置く場所。実際の温度は模型では測れない。"
      }
    ]
  },
  {
    "id": "radio",
    "chapter": 4,
    "name": "ラジオ",
    "now": "小型ラジオ",
    "desc": "ラジオは放送局からの電波を受信し、ニュース、音楽、物語などの音声を聞く道具。家庭で大切な情報や楽しみを届ける役割を担った。",
    "change": "小型のラジオやインターネットの音声配信が広まった。今もラジオ放送は情報や音楽を届けている。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail03.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "スピーカー",
        "fact": "受信した放送の音声をスピーカーから聞く。"
      },
      {
        "label": "選局の目盛り",
        "fact": "選局の目盛りは受信したい放送を選ぶための目安。"
      }
    ]
  },
  {
    "id": "sewing",
    "chapter": 4,
    "name": "足踏みミシン（あしぶみミシン）",
    "now": "電動ミシン",
    "desc": "足踏みミシンは足でペダルを動かし、車輪やベルトを通じて針などを動かして布をぬう道具。家庭や仕立て屋で服などを作るために使われた。",
    "change": "電気で動かすミシンが普及し、足で機械を動かす手間が減った。足踏みミシンも今なお使われることがある。",
    "source": "https://www.kanazawa-museum.jp/minzoku/teachers/data_detail01.html",
    "sourceNote": "参考資料は道具や生活分野を調べるための案内です。",
    "parts": [
      {
        "label": "針と糸",
        "fact": "針と糸を使って布をぬい合わせる。実物の針には触れない。"
      },
      {
        "label": "足踏み板",
        "fact": "足踏み板の動きが車輪などに伝わり、針を動かす型があった。"
      }
    ]
  }
];
const MISSIONS = [
  {
    "id": "clothes",
    "title": "衣服を大切にする工夫",
    "tools": [
      "wash",
      "iron"
    ],
    "question": "洗濯板と炭火アイロンは、どんな違う仕事に役立った？",
    "choices": [
      "どちらも布を切る",
      "洗濯板は汚れを落とし、アイロンはしわを伸ばす",
      "どちらも同じ方法で乾かす"
    ],
    "correct": 1,
    "reason": "洗濯板はこすって汚れを落とす。炭火アイロンは熱と平らな底でしわを伸ばす。どちらも衣服を整える仕事に役立った。",
    "prompt": "見つけた形や動きを一つずつ使い、衣服を大切にする工夫を説明しよう。"
  },
  {
    "id": "rice",
    "title": "お米が食卓に届くまで",
    "tools": [
      "senba",
      "thresh",
      "tomi"
    ],
    "question": "千歯こき・足踏み脱穀機と唐箕の仕事をくらべると？",
    "choices": [
      "前の二つは穂からもみを落とし、唐箕は風でくずなどを分ける",
      "三つとも米を炊く",
      "三つとも土を耕す"
    ],
    "correct": 0,
    "reason": "脱穀する道具と風で選別する道具は、役割が違う。足踏み脱穀機は足の動きを回転に変える工夫もある。",
    "prompt": "人の力や風の使い方に注目して、道具の役割の違いを説明しよう。"
  },
  {
    "id": "sound",
    "title": "声や音を届ける工夫",
    "tools": [
      "phone",
      "radio",
      "gramophone"
    ],
    "question": "黒電話・ラジオ・蓄音機の違いは？",
    "choices": [
      "すべて放送局の映像を見る",
      "すべて同じ相手と会話する",
      "電話は会話、ラジオは放送の受信、蓄音機は記録された音を聞く"
    ],
    "correct": 2,
    "reason": "声をやり取りする、放送を聞く、記録した音を聞くという違う働きがある。現代の機器では複数の働きが一つにまとまることもある。",
    "prompt": "どの部分が音を伝える仕事に役立ったか、二つ以上の道具を使って説明しよう。"
  },
  {
    "id": "food",
    "title": "あたためる・冷やす知恵",
    "tools": [
      "kama",
      "icebox"
    ],
    "question": "羽釜と氷冷蔵庫の役割は？",
    "choices": [
      "羽釜は氷で冷やし、氷冷蔵庫は火で炊く",
      "羽釜は熱で米を炊き、氷冷蔵庫は氷で食べ物を冷やす",
      "どちらも食べ物を運ぶだけ"
    ],
    "correct": 1,
    "reason": "羽釜は熱を伝えて調理し、氷冷蔵庫は氷で冷やす。電気を使う道具が普及する前にも、それぞれの目的に合った工夫があった。",
    "prompt": "熱を伝える工夫と、冷やすための工夫の違いを説明しよう。"
  },
  {
    "id": "school",
    "title": "書く・計算する昔の学校",
    "tools": [
      "slate",
      "abacus"
    ],
    "question": "石板とそろばんはどんな違う働きがある？",
    "choices": [
      "石板は文字や計算を書き消しし、そろばんは玉で数を表して計算する",
      "どちらもテレビを見る",
      "どちらも荷物を運ぶ"
    ],
    "correct": 0,
    "reason": "石板には文字や計算を書ける。そろばんは玉の位置で数を表し、計算する道具。今も形や方法を変えて同じ仕事が続いている。",
    "prompt": "繰り返し学ぶための工夫を、二つの道具から見つけて説明しよう。"
  },
  {
    "id": "field",
    "title": "畑の仕事と運ぶ工夫",
    "tools": [
      "hoe",
      "basket"
    ],
    "question": "鍬と背負いかごは、どんな仕事を助ける？",
    "choices": [
      "どちらも放送を聞く",
      "どちらも米をすりつぶす",
      "鍬は土を掘り起こし、背負いかごは荷物を運ぶ"
    ],
    "correct": 2,
    "reason": "柄と刃は土を動かすため、容器と肩ひもは荷物を運ぶための工夫。今も用途や場所に合わせて人の手や機械を使い分ける。",
    "prompt": "形と使い方のつながりを、鍬と背負いかごの両方について説明しよう。"
  }
];
const QUESTS = Object.freeze({
  "clothes": {
    "speaker": "wash",
    "request": "昔の人は、服をきれいにするためにどんな工夫をしていたのかな？ 洗う仕事と、しわをのばす仕事の違いを見つけてほしいな。",
    "done": "衣服を大切にする工夫を、二つの道具から考えたんだね。説明をだれかに聞いてもらおう！",
    "name": "ゴシゴシ坊"
  },
  "rice": {
    "speaker": "senba",
    "request": "稲の穂からもみを取る仕事と、風で分ける仕事。どんな違いがあるか、三つの道具を調べてほしいな。",
    "done": "脱穀と選別の違いを調べた記録ができたね。お米のくらしの知恵を伝えよう！",
    "name": "せんば鬼"
  },
  "sound": {
    "speaker": "phone",
    "request": "声を伝える道具、放送を聞く道具、記録した音を聞く道具。どう違うのか、一緒に調べてみよう。",
    "done": "声や音を届ける道具の違いをまとめたね。昔と今の音のくらしを話してみよう！",
    "name": "もしもし丸"
  },
  "food": {
    "speaker": "kama",
    "request": "食べ物をあたためる道具と、冷やす道具があるぞ。形や熱の伝わり方に注目して調べてみておくれ。",
    "done": "あたためる工夫と冷やす工夫を説明にしたんじゃな。見つけたことを大切にするのじゃ！",
    "name": "かまじい"
  },
  "school": {
    "speaker": "slate",
    "request": "昔の学校では、どうやって文字を書いたり計算したりしていたのかな。二つの道具の働きを調べてみよう。",
    "done": "学ぶための昔の工夫をまとめたんじゃな。今の学びとくらべて話してみよう！",
    "name": "せきばん先生"
  },
  "field": {
    "speaker": "hoe",
    "request": "畑の土をたがやす仕事と、荷物を運ぶ仕事。道具の形がどんな役に立ったのか、見つけてほしいな。",
    "done": "畑の仕事を助ける二つの工夫をまとめたね。身近な道具にも目を向けてみよう！",
    "name": "くわ之助"
  }
});
const KEY="tsukumogami:missions:session:v1", MAX_RAW=65536, LIMIT=180;
const byTool=new Map(TOOLS.map(t=>[t.id,t])), byMission=new Map(MISSIONS.map(m=>[m.id,m]));
const CHAPTERS=["古民家","農村","夜の学校","昭和の商店街"];
const SOURCES=["資料館・博物館","本・地域の資料","家の人などへの聞き取り（許可を得て）","実物を大人と観察","まだ調べていない"];
const FIELDS=[["same","昔と今で同じ仕事は？"],["change","形・使い方・くらしの何が変わった？"],["evidence","何を見て、そう考えた？（資料名や見つけたこと）"],["question","まだ分からないこと・次に調べたいこと"]];
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const cleanText=v=>typeof v==="string"?v.slice(0,LIMIT):"";
const empty=()=>({version:1,parts:{},missions:{},research:{}});
function normalize(v){
 const out=empty();if(!object(v)||v.version!==1)return out;
 for(const t of TOOLS){const p=object(v.parts)&&v.parts[t.id];if(Array.isArray(p)){const a=[...new Set(p.filter(n=>n===0||n===1))].sort();if(a.length)out.parts[t.id]=a}
  const d=object(v.research)&&v.research[t.id];if(object(d)){const rec={source:SOURCES.includes(d.source)?d.source:""};for(const [k] of FIELDS)rec[k]=cleanText(d[k]);out.research[t.id]=rec}}
 for(const m of MISSIONS){const d=object(v.missions)&&v.missions[m.id];if(object(d)){const claim=Number.isInteger(d.claim)&&d.claim>=0&&d.claim<m.choices.length?d.claim:null,note=cleanText(d.note);out.missions[m.id]={claim,note,finished:d.finished===true&&claim===m.correct&&!!note.trim()}}}
 return out;
}
function createStore(storage){
 let memory=empty(),available=!!storage;
 function refresh(){if(!available)return;try{const raw=storage.getItem(KEY);if(raw===null){memory=empty();return}
   if(raw.length>MAX_RAW){available=false;return}
   const value=JSON.parse(raw);if(!object(value)||value.version!==1||!object(value.parts)||!object(value.missions)||!object(value.research)){available=false;return}
   memory=normalize(value);
 }catch{available=false}}
 function commit(fn){fn(memory);memory=normalize(memory);if(available)try{storage.setItem(KEY,JSON.stringify(memory))}catch{available=false}}
 function reset(){memory=empty();if(available)try{storage.removeItem(KEY)}catch{available=false}}
 refresh();return {read:()=>normalize(memory),commit,refresh,reset,available:()=>available};
}
// A recommendation only: existing completion rules and storage are unchanged.
function nextMissionStep(m,record,readEvidence){
 const missing=m.tools.find(id=>!readEvidence(id).ready);
 if(record.finished)return {kind:"finished"};
 if(missing)return {kind:"investigate",tool:missing};
 if(record.claim!==m.correct)return {kind:"compare"};
 if(!record.note.trim())return {kind:"explain"};
 return {kind:"finish"};
}
if(typeof module!=="undefined"&&module.exports){module.exports={TOOLS,MISSIONS,QUESTS,normalize,createStore,KEY,SOURCES,FIELDS,nextMissionStep};return}
let storage;try{storage=window.sessionStorage}catch{}
const store=createStore(storage), root=document.getElementById("missions-app"), storageStatus=document.getElementById("mission-storage");
const query=new URLSearchParams(location.search);
const mode=["parts","research","teacher"].includes(query.get("mode"))?query.get("mode"):"mission";
const course=["first-tools","grade3-life-tools","tool-research"].includes(query.get("course"))?query.get("course"):"";
const n=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const section=(title,cls="m-panel")=>{const s=n("section",undefined,cls);s.append(n("h2",title));return s};
const origin=byMission.get(query.get("mission"));
function url(mode,id,key="tool"){const q=new URLSearchParams();if(mode!=="mission"){q.set("mode",mode);if(origin)q.set("mission",origin.id)}if(id)q.set(key,id);if(course)q.set("course",course);return "./missions.html"+(q.toString()?"?"+q.toString():"")}
function action(page,id){const q=new URLSearchParams({tool:id});if(course)q.set("course",course);if(origin)q.set("mission",origin.id);if(page==="compare"){page="hands-on";q.set("step","compare")}return "./"+page+".html?"+q.toString()}
function backToMission(id){return origin?url("mission",origin.id,"mission")+(origin.tools.includes(id)?"#mission-tool-"+id:""):url("mission")}
function returnAction(id){const a=link(origin?"← "+origin.title+"にもどる":"総合ミッションへ",backToMission(id),origin?"m-primary m-return":"m-link");a.id="mission-return";return a}
function restoreReturnFocus(m){const prefix="#mission-tool-",hash=location.hash;if(!hash.startsWith(prefix))return;const id=hash.slice(prefix.length);if(!m.tools.includes(id))return;const card=document.getElementById("mission-tool-"+id);if(card)requestAnimationFrame(()=>{card.focus({preventScroll:true});card.scrollIntoView({block:"start"})})}
function link(text,href,cls="m-link"){const a=n("a",text,cls);a.href=href;return a}
function button(text,fn,cls="m-button"){const b=n("button",text,cls);b.type="button";b.addEventListener("click",fn);return b}
function picture(t){const f=n("figure",undefined,"m-picture"),im=n("img"),fallback=n("span",t.name+"の絵を表示できません","m-fallback");im.alt=t.name+"の学習用イラスト";im.src="./assets/tool-"+t.id+".webp";im.decoding="async";im.addEventListener("error",()=>{im.hidden=true;fallback.hidden=false},{once:true});fallback.hidden=true;f.append(im,fallback);return f}
function external(t){const a=link("道具の参考資料（通信が必要）",t.source);a.target="_blank";a.rel="noopener noreferrer";return a}
function storageNote(){storageStatus.textContent=store.available()?"同じタブで新しいミッション・部位発見・探究ノートだけを保存します。名前や住所は書かないでね。":"このタブでは新しい記録を保存できません。この画面で学習を続け、必要なら印刷してください。元の記録は上書きしません。"}
function save(fn){store.commit(fn);storageNote()}
function evidence(id){let p={};try{p=window.TsukuLearning?.progress(id)||{}}catch{}const count=store.read().parts[id]?.length||0;
 return {count,observed:!!p.observed,operated:!!p.operated,compared:!!p.compared,ready:count>0||!!(p.observed||p.operated||p.compared)}}
function evidenceText(e){const labels=[];if(e.count)labels.push("着目点 "+e.count+"/2");if(e.observed)labels.push("観察");if(e.operated)labels.push("操作");if(e.compared)labels.push("比較");return labels.length?"✓ "+labels.join("・"):"これから調べる"}
function selectTool(mode){const box=section("どの道具を調べる？");
 CHAPTERS.forEach((chapter,i)=>{const group=n("div",undefined,"m-chapter");group.append(n("h3",chapter));const grid=n("div",undefined,"m-grid");for(const t of TOOLS.filter(t=>t.chapter===i+1)){const a=link("",url(mode,t.id),"m-card");const count=store.read().parts[t.id]?.length||0;a.append(picture(t),n("strong",t.name));if(mode==="parts")a.append(n("small","発見 "+count+" / 2"));grid.append(a)}group.append(grid);box.append(group)});return box}
function toolLinks(t){const a=n("div",undefined,"m-actions");a.append(link("観察室で調べる",action("observe",t.id)),link("道具を動かす",action("hands-on",t.id),"m-primary"),link("昔と今の比較へ（体験後）",action("compare",t.id)));return a}
function renderParts(){
 const t=byTool.get(query.get("tool"));root.append(n("h1","道具の着目点を発見しよう"),n("p","絵と名前を見て、気になった部分や材料を選ぼう。表示される説明は、道具の工夫を考える手がかりです。"));
 if(!t){if(origin)root.append(returnAction());root.append(selectTool("parts"));return}
 const panel=section(t.name),head=n("div",undefined,"m-tool-layout"),copy=n("div");copy.append(n("p",t.desc),n("p","イラストは外観の学習用イメージ。内部や見えにくい部分も、名前と説明で調べます。","m-note"),external(t),n("p",t.sourceNote,"m-note"));head.append(picture(t),copy);panel.append(link("← ほかの道具をえらぶ",url("parts")),origin?returnAction(t.id):n("span"),head);
 const count=n("p","", "m-count");count.id="part-count";count.setAttribute("role","status");const bar=n("progress");bar.max=2;bar.setAttribute("aria-label","発見した着目点の数");
 const details=n("div",undefined,"m-part-grid"),buttons=[],facts=[];
 const refresh=()=>{const ids=store.read().parts[t.id]||[];count.textContent="発見 "+ids.length+" / 2";bar.value=ids.length;for(let i=0;i<2;i++){buttons[i].setAttribute("aria-pressed",String(ids.includes(i)));facts[i].hidden=!ids.includes(i)}};
 t.parts.forEach((p,i)=>{const card=n("div",undefined,"m-part-card"),fact=n("p",p.fact,"m-fact");fact.hidden=true;fact.id="part-fact-"+i;const b=button((i+1)+"　"+p.label,()=>{save(d=>{d.parts[t.id]=[...new Set([...(d.parts[t.id]||[]),i])]});refresh()});b.dataset.part=String(i);b.setAttribute("aria-controls",fact.id);buttons.push(b);facts.push(fact);card.append(b,fact);details.append(card)});
 panel.append(count,bar,details,toolLinks(t),link("この道具で地域探究ノートを書く",url("research",t.id),"m-primary"),link(origin?"調べたことをミッションへ持ち帰る →":"総合ミッションへ戻る",backToMission(t.id),origin?"m-primary":"m-link"));root.append(panel);refresh();
}
function recoveredSpirits(){
 try{const raw=localStorage.getItem("tsukumogami:v1");if(!raw||raw.length>262144)return new Set();const value=JSON.parse(raw);
  return new Set(Array.isArray(value?.collected)?value.collected.filter(id=>byTool.has(id)):[]);
 }catch{return new Set()}
}
function questIdentity(m){
 const q=QUESTS[m.id],known=!!q&&recoveredSpirits().has(q.speaker);
 return {q,known,name:known?q.name:"なぞの依頼主"};
}
function questPortrait(identity){
 const p=n("span",undefined,"m-quest-portrait");p.setAttribute("aria-hidden","true");
 const fallback=n("span","？","m-quest-placeholder");p.append(fallback);
 if(identity.known){const im=n("img");im.alt="";im.src="./assets/restored-"+identity.q.speaker+".webp";im.decoding="async";im.addEventListener("error",()=>{im.remove();fallback.hidden=false},{once:true});im.addEventListener("load",()=>{fallback.hidden=true},{once:true});p.append(im)}
 return p;
}
function questPanel(m){
 const panel=n("aside",undefined,"m-quest-panel");panel.id="quest-panel";panel.setAttribute("aria-label","妖怪からの依頼（創作）");
 const face=n("div",undefined,"m-quest-face"),copy=n("div",undefined,"m-quest-copy"),name=n("strong"),speech=n("p"),stamp=n("p",undefined,"m-quest-stamp");
 name.id="quest-speaker";speech.id="quest-speech";stamp.id="quest-stamp";copy.append(n("small","妖怪からの依頼・創作"),name,speech,stamp);panel.append(face,copy);
 let signature="";
 function draw(finished){
  const identity=questIdentity(m),key=String(identity.known)+":"+String(finished);if(signature===key)return;signature=key;panel.dataset.known=String(identity.known);panel.dataset.finished=String(finished);face.replaceChildren(questPortrait(identity));
  name.textContent=identity.name;
  speech.textContent=finished?(identity.known?identity.q.done:"調べたことを説明にまとめたね。ありがとう！ もっと昔の道具を調べてみよう。"):(identity.known?identity.q.request:"昔のくらしの道具には、どんな工夫がかくれているかな？ いっしょに調べてほしいな。");
  stamp.textContent=finished?"✓ 依頼の説明をまとめたよ":identity.known?"出会った仲間からの依頼":"妖怪にまだ出会っていなくても、依頼に挑戦できるよ。";
 }
 return {panel,draw};
}
function missionList(){
 const s=section("ミッションをえらぶ");const grid=n("div",undefined,"m-mission-grid");
 for(const m of MISSIONS){const a=link("",url("mission",m.id,"mission"),"m-card m-mission-card");a.dataset.mission=m.id;const art=n("div",undefined,"m-mission-art");for(const id of m.tools.slice(0,2))art.append(picture(byTool.get(id)));const rec=store.read().missions[m.id]||{claim:null,note:"",finished:false},done=rec.finished,checked=m.tools.filter(id=>evidence(id).ready).length;const started=checked>0||rec.claim!==null||!!rec.note.trim();const bar=n("progress");bar.max=m.tools.length;bar.value=checked;bar.setAttribute("aria-label",m.title+"で調べた道具");const identity=questIdentity(m),tag=n("span",undefined,"m-quest-list-tag");tag.append(questPortrait(identity),n("span",identity.known?identity.name+"からの依頼":"なぞの依頼"));a.append(art,tag,n("strong",m.title),n("small",done?"✓ 説明をまとめた記録あり":started?"つづきから調べる":m.tools.length+"つの道具をくらべよう"),bar,n("small","調べた道具 "+checked+" / "+m.tools.length));grid.append(a)}
 s.append(grid);return s;
}
function renderMission(){
 root.append(n("h1","くらしの工夫ミッション"),n("p","ちがう道具の形や働きをくらべて、自分のことばで工夫を伝えよう。時間制限はありません。"));
 const m=byMission.get(query.get("mission"));
 if(!m){root.append(missionList());return}
 document.body.classList.add("m-mission-detail");const s=section(m.title);s.append(link("← ミッションをえらび直す",url("mission")));const overview=n("p",undefined,"m-count");overview.id="mission-evidence-count";overview.setAttribute("role","status");const bar=n("progress");bar.max=m.tools.length;bar.setAttribute("aria-label","調べた道具の数");const quest=questPanel(m);s.append(quest.panel,overview,bar);
 const guide=n("div",undefined,"m-next-guide m-no-print"),guideTitle=n("h3","つぎは何をする？"),guideText=n("p"),guideSteps=n("ol",undefined,"m-step-list");
 guideText.id="mission-next-label";guideText.setAttribute("role","status");
 const stages=["道具を調べる","はたらきをくらべる","自分の説明をまとめる"].map((text,i)=>{const item=n("li",(i+1)+"　"+text);guideSteps.append(item);return item});
 let nextTarget=null;
 const go=button("つぎの活動へ",()=>{if(nextTarget){nextTarget.focus({preventScroll:true});nextTarget.scrollIntoView({block:"center"})}},"m-primary");
 go.id="mission-next";guide.append(guideTitle,guideSteps,guideText,go);s.append(guide);
 const step1=n("h3","1　道具を調べる"),grid=n("div",undefined,"m-mission-grid");
 const statuses=[];for(const id of m.tools){const t=byTool.get(id),card=n("article",undefined,"m-evidence-card"),status=n("p",evidenceText(evidence(id)),"m-evidence");status.dataset.evidence=id;statuses.push(status);card.id="mission-tool-"+id;card.tabIndex=-1;card.setAttribute("aria-label",t.name+"の調べた記録");card.append(picture(t),n("h4",t.name),status,link("着目点を発見する",url("parts",id),"m-primary"),link("動かして確かめる",action("hands-on",id)),link("観察室・資料へ",action("observe",id)));grid.append(card)}
 s.append(step1,n("p","それぞれの道具で、着目点の発見・観察・操作のいずれかを一つ試そう。前に取り組んだ記録も使えます。"),grid,n("h3","2　はたらきをくらべる"),n("p",m.question));
 const answers=n("div",undefined,"m-answer-grid"),feedback=n("p",undefined,"m-feedback");feedback.id="mission-feedback";feedback.setAttribute("role","status");
 const notes=n("textarea");notes.id="mission-note";notes.maxLength=LIMIT;notes.rows=5;notes.placeholder="わたしが見つけた工夫は…";const label=n("label",m.prompt);label.htmlFor=notes.id;
 const count=n("p",undefined,"m-note");const status=n("p",undefined,"m-finish-status");status.id="mission-finish-status";status.setAttribute("role","status");
 const printCopy=n("div",undefined,"m-print-only m-mission-print"),printText=n("p"),printClaim=n("p"),printState=n("p"),printEvidence=n("ul");
 printCopy.append(n("p","まなびたね ｜ つくもがみ探検隊"),n("h1",m.title),printState,n("h2","調べた道具と記録"),printEvidence,n("h2","はたらきをくらべる"),n("p",m.question),printClaim,n("h2","わたしの説明"),n("p",m.prompt),printText,n("p","見つけたことを自分の言葉で説明しよう。説明の質は自分や先生と見直します。"));
 const finish=button("ミッションの説明を完成させる",()=>{if(!ready())return;save(d=>{d.missions[m.id].finished=true});update()},"m-primary");finish.id="mission-finish";
 const print=button("説明を印刷する",()=>window.print(),"m-button");const buttons=[];
 const help=n("details",undefined,"m-writing-help m-no-print");
 help.append(n("summary","書き方のヒント（必要なとき）"),n("p","「○○の道具では、＿＿を見つけた。△△の道具では、＿＿を見つけた。二つをくらべると、＿＿という工夫がある。」"),n("p","絵や操作で見つけたことを、自分のことばで入れよう。答えは一つではありません。","m-note"));
 function record(){return store.read().missions[m.id]||{claim:null,note:"",finished:false}}
 function ready(){const d=record();return m.tools.every(id=>evidence(id).ready)&&d.claim===m.correct&&!!d.note.trim()}
 function update(){
  const d=record();buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(d.claim===i)));
  feedback.textContent=d.claim===null?"":d.claim===m.correct?"✓ "+m.reason:"ちがいをもう一度見つけよう。道具の働きに注目してね。";
  count.textContent=notes.value.length+" / "+LIMIT+"文字";finish.disabled=!ready()||d.finished;
  status.textContent=d.finished?"✓ 説明をまとめたよ！ 内容を自分で見直してみよう。":ready()?"説明を完成にできます。":"各道具の発見・観察・操作、正しい選択、自分の説明がそろうと完成できます。";
  const checked=m.tools.filter(id=>evidence(id).ready).length;overview.textContent="調べた道具 "+checked+" / "+m.tools.length;bar.value=checked;quest.draw(d.finished);
  const next=nextMissionStep(m,d,evidence),doneStages=[checked===m.tools.length,d.claim===m.correct,d.finished],current=next.kind==="investigate"?0:next.kind==="compare"?1:next.kind==="finished"?-1:2;
  stages.forEach((el,i)=>{el.dataset.state=doneStages[i]?"done":i===current?"current":"pending";el.textContent=(doneStages[i]?"✓ ":i===current?"▶ ":"○ ")+(i+1)+"　"+["道具を調べる","はたらきをくらべる","自分の説明をまとめる"][i];if(i===current)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current")});
  if(next.kind==="investigate"){guideText.textContent=byTool.get(next.tool).name+"を調べよう。";go.textContent="この道具を調べる";nextTarget=document.getElementById("mission-tool-"+next.tool)?.querySelector(".m-primary")}
  else if(next.kind==="compare"){guideText.textContent="調べた道具の働きをくらべよう。";go.textContent="くらべる問題へ";nextTarget=buttons[0]}
  else if(next.kind==="explain"){guideText.textContent="見つけた工夫を自分のことばで書こう。";go.textContent="説明を書く";nextTarget=notes}
  else if(next.kind==="finish"){guideText.textContent="説明を読み返して、完成させよう。";go.textContent="完成ボタンへ";nextTarget=finish}
  else{guideText.textContent="説明をまとめたよ。必要なら作品を印刷しよう。";go.textContent="印刷ボタンへ";nextTarget=print}
  statuses.forEach((el,i)=>{el.textContent=evidenceText(evidence(m.tools[i]))});printText.textContent=d.note||"（ここに説明を書こう）";
  printEvidence.replaceChildren(...m.tools.map(id=>n("li",byTool.get(id).name+"： "+evidenceText(evidence(id)))));
  printState.textContent=d.finished?"説明をまとめた記録あり":"途中の記録（下書き）";
  printClaim.textContent=d.claim===null?"選んだ答え：まだ選んでいない":"選んだ答え： "+m.choices[d.claim]+(d.claim===m.correct?"（正解）":"（もう一度考えよう）");
 }
 m.choices.forEach((c,i)=>{const b=button(c,()=>{save(d=>{const old=d.missions[m.id]||{claim:null,note:"",finished:false};d.missions[m.id]={...old,claim:i,finished:old.claim===i&&old.finished}});update()});b.dataset.claim=String(i);buttons.push(b);answers.append(b)});
 notes.value=record().note;notes.addEventListener("input",()=>{save(d=>{const old=d.missions[m.id]||{claim:null,note:"",finished:false};d.missions[m.id]={...old,note:notes.value,finished:old.note===notes.value&&old.finished}});update()});
 s.append(answers,feedback,n("h3","3　見つけた工夫を説明する"),label,help,notes,count,finish,status,printCopy,print,link("地域探究ノートへ",url("research",m.tools[0]),"m-link"));root.append(s);update();restoreReturnFocus(m);
}
function renderResearch(){
 root.append(n("h1","昔と今のくらし探究ノート"),n("p","アプリの説明だけで終わらせず、身近な資料や実物から確かめよう。今も使われる道具や、家庭・地域による違いも大切にしよう。"));
 const t=byTool.get(query.get("tool"));if(!t){if(origin)root.append(returnAction());root.append(selectTool("research"));return}
 const s=section(t.name+"と今のくらし");s.append(link("← 道具をえらび直す",url("research")));if(origin)s.append(returnAction(t.id));const head=n("div",undefined,"m-tool-layout"),copy=n("div");copy.append(n("h3","昔の道具"),n("p",t.desc),n("h3","今の例："+t.now),n("p",t.change),external(t),n("p",t.sourceNote,"m-note"));head.append(picture(t),copy);s.append(head,toolLinks(t));
 s.append(n("h3","何を使って確かめる？"),n("p","聞き取りは相手の許可を得て、名前・住所・連絡先などを書かない。実物の火・刃・回転部・電気には触れず、大人と安全に調べよう。","m-note"));
 const get=()=>store.read().research[t.id]||{source:"",same:"",change:"",evidence:"",question:""};
 const group=n("div",undefined,"m-answer-grid");group.setAttribute("aria-label","調べ方");const controls=[];const printable=n("div",undefined,"m-print-only m-research-print"),sourcePrint=n("p");printable.append(n("h3","探究の記録"),sourcePrint);const mirrors=new Map();
 const update=()=>{const v=get();controls.forEach((b,i)=>b.setAttribute("aria-pressed",String(v.source===SOURCES[i])));sourcePrint.textContent="調べ方："+(v.source||"（未選択）");for(const [k,el] of mirrors)el.textContent=v[k]||"＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿"};
 SOURCES.forEach((source,i)=>{const b=button(source,()=>{save(d=>{d.research[t.id]={...get(),source}});update()});b.dataset.source=String(i);controls.push(b);group.append(b)});s.append(group);
 for(const [k,title] of FIELDS){const wrap=n("div",undefined,"m-field"),label=n("label",title),input=n("textarea");input.id="research-"+k;input.rows=4;input.maxLength=LIMIT;input.value=get()[k];label.htmlFor=input.id;input.addEventListener("input",()=>{save(d=>{d.research[t.id]={...get(),[k]:input.value}});update()});wrap.append(label,input);s.append(wrap);const mirror=n("p");mirrors.set(k,mirror);printable.append(n("h4",title),mirror)}
 s.append(n("p","資料の名前と分かったことを残そう。確かめていないことは、まだ分からないと書いて大丈夫。","m-note"),printable,button("探究ノートを印刷する",()=>window.print(),"m-primary"),link(origin?"総合ミッションにもどる →":"総合ミッションへ",backToMission(t.id)));root.append(s);update();
}
function renderTeacher(){
 root.append(n("h1","先生・保護者向け授業パック"),n("p","小3社会の生活の道具・くらしの変化を中心とした補助教材です。学年は目安です。地域の具体的な歴史は地域資料などで補ってください。"));
 const tools=n("div",undefined,"m-actions m-no-print");tools.append(button("A4で3枚を印刷する",()=>window.print(),"m-primary"),link("既存の授業見本", "./docs/lesson-pack-sample.html"),link("総合ミッションへ",url("mission")));root.append(tools);
 const pack=n("div",undefined,"m-teacher-pack");
 const p1=section("1　先生用｜45分の授業案","m-print-sheet");
 p1.append(n("p","めあて：昔の道具の形や働きを観察し、今との共通点や変化を、見つけた根拠を使って説明する。"),n("h3","授業の流れ（目安）"));
 const schedule=[["5分","導入","イラストを見て何のための道具か予想する。"],["10分","観察","部位の発見・観察室から一つの根拠を見つける。"],["15分","操作・比較","同じ仕事をする道具、違う仕事の道具を動かして比較する。"],["10分","表現","ワークに共通点・変化・根拠をまとめる。"],["5分","共有","考えを交流し、地域資料で確かめたい問いを残す。"]];
 const table=n("table");const body=n("tbody");for(const row of schedule){const tr=n("tr");row.forEach((x,i)=>tr.append(n(i===0?"th":"td",x)));body.append(tr)}table.append(body);p1.append(table,n("h3","見取りと支援"),n("p","形と働きの関係、比較の根拠、相手に伝わる説明を観察する。早さ・収集数・端末操作の得意不得意だけで評価しない。口頭説明・指さし・共同記入も可。"),n("p","端末共用時は各画面の記録消去を個別に確認する。火・刃・古い電気器具・回転部を実際に扱う体験は求めない。"),n("p","関連：小学校学習指導要領（平成29年告示）解説 社会編 第3学年 内容(4)「市の様子の移り変わり」の一部。交通・人口・公共施設等を扱う単元全体の代替ではない。"),link("文部科学省・社会編", "https://www.mext.go.jp/content/20230308-mxt_kyoiku02-100002607_003.pdf#page=48"));
 const p2=section("2　児童用｜道具のひみつ発見ワーク","m-print-sheet");
 p2.append(n("p","めあて：形や動きと仕事をつないで、昔と今の工夫を考えよう。"));
 for(const title of ["調べた道具（2つ）","見つけた形や動き・工夫","昔と今で同じところ","昔と今で変わったところ","どうしてそう考えた？（絵・動き・資料）","もっと調べたいこと"]){p2.append(n("h3",title),n("div",undefined,"m-writing-lines"))}
 const p3=section("3　家庭用｜小さな地域探究","m-print-sheet");
 p3.append(n("p","10〜15分の活動例。ゲームをクリアすることより、道具の工夫を話す時間を大切にします。"),n("h3","いっしょに調べよう"),n("p","① 道具を一つ選ぶ。② 昔と今の同じ役割・違いを見つける。③ 本や資料館、許可を得た聞き取りなどで確かめる。④ 分かったことを自分の言葉で伝える。"),n("h3","声かけの例"),n("p","「この形は何のためかな？」「今も同じ仕事をしているかな？」「何を見て分かったのかな？」「昔の方法が今も役立つときは？」"),n("h3","調べた道具と、見つけた工夫"),n("div",undefined,"m-writing-lines m-tall"),n("h3","次に調べたいこと"),n("div",undefined,"m-writing-lines m-tall"),n("p","人や家庭によって道具の使い方は異なります。聞き取りの強制、氏名・住所などの記録、危険な実物の操作は不要です。絵は学習用イラスト、妖怪の名前と物語は創作です。"),n("p","まなびたね ｜ つくもがみ探検隊"));
 pack.append(p1,p2,p3);root.append(pack);document.body.classList.add("m-teacher-mode");
}
function resetControls(){
 const d=n("details",undefined,"m-panel m-no-print"),summary=n("summary","共用端末の新しい記録を確認・消去する");d.append(summary,n("p","消去するのは今回のミッション・着目点・探究ノートだけ。妖怪の探索記録、観察・仕事体験・展示、操作・比較の記録には触れません。"));
 const confirm=n("div");confirm.hidden=true;const open=button("新しい記録の消去を確認する",()=>{confirm.hidden=false;cancel.focus()});const cancel=button("消さない",()=>{confirm.hidden=true;open.focus()});const clear=button("新しい記録だけ消す",()=>{store.reset();render();root.querySelector("h1")?.focus()});clear.id="mission-reset-confirm";confirm.append(n("p","このタブの新しい記録を消します。よろしいですか？"),cancel,clear);d.append(open,confirm);root.append(d);
}
function render(){root.replaceChildren();document.body.classList.remove("m-teacher-mode","m-mission-detail");if(mode==="parts")renderParts();else if(mode==="research")renderResearch();else if(mode==="teacher")renderTeacher();else renderMission();const h=root.querySelector("h1");if(h)h.tabIndex=-1;if(mode!=="teacher")resetControls();storageNote()}
render();window.addEventListener("pageshow",e=>{if(e.persisted){store.refresh();window.TsukuLearning?.refresh();render()}});
})();