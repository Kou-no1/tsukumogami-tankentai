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
// rc.76–77: illustrated clues and fictional conversations. These activities never write a save key.
const MYSTERIES=Object.freeze([["kama",["hibachi","kama","icebox"],"ごはんを炊くとき、かまどにのせて使ったのはどれ？","ふちの丸いつばに注目しよう。"],["wash",["wash","iron","slate"],"水や石けんで衣服をこすって洗う道具はどれ？","板の表面にギザギザがあるよ。"],["hibachi",["andon","chabudai","hibachi"],"灰と炭を使って暖をとる道具はどれ？","灰を入れる器に注目しよう。"],["andon",["iron","andon","radio"],"油皿の火を紙で囲んで、部屋を明るくした道具はどれ？","紙の覆いがあるよ。"],["iron",["icebox","sewing","iron"],"熱くした平らな底で衣服のしわをのばした道具はどれ？","炭を入れられる金属の道具だよ。"],["senba",["senba","tomi","basket"],"並んだ歯の間に稲の穂を通して、もみを落とす道具はどれ？","長い歯に注目しよう。"],["tomi",["mill","tomi","hoe"],"風を起こして軽いくずなどを分ける道具はどれ？","ハンドルで風を起こすよ。"],["mill",["hoe","senba","mill"],"上下の石の間で穀物をすりつぶして粉にする道具はどれ？","重なった丸い石を回すよ。"],["hoe",["tomi","hoe","thresh"],"柄の先の刃で土を掘り起こしたり草を取ったりするのはどれ？","長い柄と刃に注目しよう。"],["basket",["basket","randoseru","chabudai"],"編んだかごを背負って、農作物や薪などを運ぶ道具はどれ？","肩ひもと編んだ部分があるよ。"],["thresh",["senba","mill","thresh"],"足の動きで歯の付いた胴を回し、穂からもみを落とす道具はどれ？","足踏み板に注目しよう。"],["slate",["brush","slate","wash"],"石筆で文字を書き、消して繰り返し使えた学習道具はどれ？","平らな石の板があるよ。"],["abacus",["abacus","slate","phone"],"棒に通した玉を動かして数を表す道具はどれ？","玉の位置が数を表すよ。"],["brush",["slate","abacus","brush"],"水で墨をすって、文字や絵を書くための道具の組み合わせはどれ？","筆と石のくぼみに注目しよう。"],["randoseru",["basket","randoseru","otedama"],"教科書などを入れて背負う学校のかばんはどれ？","ふたと肩ひもがあるよ。"],["kendama",["kendama","abacus","otedama"],"ひもでつながった玉を皿に乗せる遊び道具はどれ？","皿とけん先があるよ。"],["otedama",["kendama","brush","otedama"],"粒を入れた小さな布の袋を投げたり受け取ったりする遊び道具はどれ？","布の袋に注目しよう。"],["phone",["radio","phone","tv"],"離れた相手と声をやり取りするために、ダイヤルを回して使った道具はどれ？","受話器と数字の穴があるよ。"],["tv",["tv","gramophone","radio"],"放送の映像を白・黒・灰色などの明るさの違いで映した道具はどれ？","映像が映る画面に注目しよう。"],["gramophone",["phone","tv","gramophone"],"レコードのみぞを針でたどり、記録された音を聞く道具はどれ？","回るレコードと針があるよ。"],["chabudai",["icebox","chabudai","kama"],"床や畳に座って食事をするときに使う低い食卓はどれ？","折りたたみ式の脚を持つものもあるよ。"],["icebox",["icebox","hibachi","kama"],"氷の力で食べ物を冷やした道具はどれ？","氷と食べ物を入れる場所があるよ。"],["radio",["gramophone","tv","radio"],"放送局からの電波を受信して、音声の放送を聞く道具はどれ？","選局の目盛りやスピーカーに注目しよう。"],["sewing",["thresh","sewing","iron"],"足でペダルを動かし、針を動かして布をぬう道具はどれ？","糸や針、足踏み板があるよ。"]].map(([answer,choices,clue,hint])=>Object.freeze({answer,choices:Object.freeze(choices),clue,hint})));
const STORIES=Object.freeze({"clothes":{"prompt":"「衣服を大切にする工夫を、今のくらしにも見つけられるかな？」","choices":["洗うときの工夫を考える","しわをのばすときの工夫を考える"],"replies":["汚れを落とす仕事は今もあるね。水の使い方や洗う動きに目を向けてみよう。","しわをのばす仕事も続いているね。平らな底や熱の使い方をくらべてみよう。"]},"rice":{"prompt":"「お米のための道具は、どうしていくつもあるのかな？」","choices":["穂からもみを取る仕事","軽いくずなどを分ける仕事"],"replies":["同じ脱穀でも、千歯こきと足踏み脱穀機では力の使い方がちがうね。","唐箕は風を使う工夫があるよ。脱穀の仕事とは何がちがうか見てみよう。"]},"sound":{"prompt":"「音が聞こえる道具でも、みんな同じ仕事をしているのかな？」","choices":["相手と話す道具を考える","放送や記録された音を考える"],"replies":["電話では声をやり取りするね。相手と話すための工夫を見てみよう。","ラジオは放送、蓄音機は記録された音。どうやって聞くかをくらべよう。"]},"food":{"prompt":"「食べ物をあたためることと冷やすこと。どんな工夫があるかな？」","choices":["熱を伝える工夫","氷で冷やす工夫"],"replies":["羽釜が熱を受け取る仕組みを調べよう。実物の火は使わなくて大丈夫だよ。","氷冷蔵庫の氷の場所と食べ物の棚に注目してみよう。"]},"school":{"prompt":"「昔の学校では、何度も書いたり計算したりする工夫があったんだよ。」","choices":["文字を書いて消す","玉を動かして数を表す"],"replies":["石板は書いて消すことができたね。どんな材料が使われたかを見よう。","そろばんは玉の位置で数を表すね。今も使われる道具だよ。"]},"field":{"prompt":"「畑で働くとき、道具の形はどんな仕事に役立つのかな？」","choices":["土を動かす仕事","荷物を運ぶ仕事"],"replies":["鍬の柄と刃にはそれぞれ役割があるね。形と仕事のつながりを見つけよう。","背負いかごの肩ひもと容器に注目しよう。人の体と道具の関係を考えてみよう。"]}});
// Optional additional rooms: unlocks are derived, no new save fields.
const CHAMBERS=Object.freeze([{"id":"clothes-room","chapter":1,"title":"布の記憶の小部屋","scene":"map","tools":["wash","iron"],"powers":["ぴかぴか泡","熱の見ぬき"],"first":0,"clue":"古い布に汚れが残っている。汚れを落とす工夫につながる力はどっち？","question":"洗濯板を使うときに役立つのは、どの形の工夫？","options":["板のギザギザ","ダイヤルの穴","そろばんの玉"],"correct":0,"explanation":"ギザギザの板に布をこすって汚れを落とす。衣服を整えるもう一つの道具が炭火アイロンだよ。"},{"id":"wind-room","chapter":2,"title":"風の記憶の小部屋","scene":"map-farm","tools":["senba","tomi"],"powers":["稲穂の記憶","風のしるべ"],"first":1,"clue":"もみと軽いくずが混ざっている。分ける仕組みを考えるために、どの力を使う？","question":"唐箕で軽いくずなどを分けるために利用するものは？","options":["火の熱","風","氷の冷たさ"],"correct":1,"explanation":"唐箕はハンドルで風を起こして、もみなどと軽いくずを分ける。千歯こきは穂からもみを落とす別の仕事をするよ。"},{"id":"number-room","chapter":3,"title":"数の記憶の小部屋","scene":"map-school","tools":["slate","abacus"],"powers":["白い文字の記憶","数のひらめき"],"first":1,"clue":"数を位ごとに表したい。玉を動かす工夫を思い出せる力はどっち？","question":"そろばんで玉を動かすとき、数を表すために大切なのは？","options":["玉の色だけ","板の大きさだけ","玉の位置と位"],"correct":2,"explanation":"そろばんは玉の位置と位で数を表す。石板では文字や計算を書いて消す工夫があったね。"},{"id":"voice-room","chapter":4,"title":"声の記憶の小部屋","scene":"map-town","tools":["phone","radio"],"powers":["つながる声","電波のしるべ"],"first":0,"clue":"遠くにいる相手と声をやり取りしたい。どの力が役立つかな？","question":"黒電話とラジオの違いとして正しいのは？","options":["どちらも記録した音だけを聞く","黒電話は会話、ラジオは放送を聞く","どちらも映像を見る"],"correct":1,"explanation":"黒電話は声をやり取りし、ラジオは放送を受信して音を聞く。どちらも離れた場所とつながる工夫だけれど、役割が違うね。"}].map(c=>Object.freeze(c)));
function chamberReady(room,found){return room.tools.every(id=>found.has(id))}
function chamberRoute(room,found){
 const missing=room.tools.filter(id=>!found.has(id));
 if(!missing.length)return {missing:0,target:null,prerequisite:false};
 const earlier=TOOLS.find(t=>t.chapter<room.chapter&&!found.has(t.id));
 return {missing:missing.length,target:earlier?.id||missing[0],prerequisite:!!earlier};
}
function finaleRoute(found){const t=TOOLS.find(t=>!found.has(t.id));return t?{kind:"explore",tool:t.id,chapter:t.chapter}:{kind:"festival"}}

// rc.95: visually checked 512 × 512 tool illustrations; null = not visible / not verified.
const PART_HOTSPOTS=Object.freeze({"kama":[null,[260,344]],"wash":[null,[250,257]],"hibachi":[[145,177],[288,159]],"andon":[[211,162],[254,373]],"iron":[[265,244],null],"senba":[[247,121],null],"tomi":[[444,298],null],"mill":[[222,273],null],"hoe":[[135,414],null],"basket":[[365,235],[205,325]],"thresh":[[202,411],[246,174]],"slate":[[232,251],[429,298]],"abacus":[[252,169],[342,296]],"brush":[[153,248],[329,264]],"randoseru":[[172,247],[449,249]],"kendama":[[99,142],[368,353]],"otedama":[[139,207],null],"phone":[[254,94],[228,257]],"tv":[[200,194],[353,139]],"gramophone":[[233,288],[199,140]],"chabudai":[[194,249],null],"icebox":[[233,137],[235,340]],"radio":[[220,182],[231,283]],"sewing":[[232,119],[250,377]]});
const PART_ART_REVISIONS=Object.freeze({"kama":"a423ca95d316ee07b2128b73b85ab85c6b591d62","wash":"d8e22db1e2daefb5bebd769613793b3c92eaa33b","hibachi":"c2604b19aa4ee3f8847637c4c56b2f5d7f251ff7","andon":"cf054c89cf9c11eb419e759166030ba22d226f69","iron":"e0be22ba6f87a9c8330256ce1108238bb1140016","senba":"319c44ea6b783d3f1516f35ea531d2e4b6464dde","tomi":"77a8775210f14331a5dd3d5413a827cd153b7b1c","mill":"978a358198cd3afd3a0c2a61af7c0ed548e4f987","hoe":"eb249a3e7ecba1fa4b7419074c04a6e5081b6f1a","basket":"fc33cb996b05bd03814aaab7189482e9d3eae4bc","thresh":"fb7423473dc47290104e82d140755dd6c557b007","slate":"84e6b19e1740628492451f8db62332f025948d51","abacus":"978ac2aadebd156b6df5b29eba8e74d0351e7842","brush":"6e5c628894a964a63858c9dd914d39857cc49127","randoseru":"4bfe33dab18b3f4a52840367b8a5b75e547b426f","kendama":"3ee5bb85e863dcad1122706578e0e682ab638de5","otedama":"12b68f50943781bff4af5fc39a3b46bb5a1e56f3","phone":"436f7fc35af2eb6c81b16bb814febaf291e8979c","tv":"31592c2b224ceba8513284ee58122f74be7e30c0","gramophone":"2fbc4b379477b95cb1d913d25a94d53470da1f20","chabudai":"2429d40ebd502de1505aabdd6bd9110392ef537b","icebox":"33611edc7bf595bc9f3961be9c9f3632072738c3","radio":"3075ca4b0d991224445adcd39385a11e5f6b3152","sewing":"a0f1baff527143d1e76a08c1c0b6219241da76d0"});
// rc.97: teaching and atlas previews reuse the reviewed learning text and existing illustrations.
const LESSON_PLANS=Object.freeze({"clothes":{"goal":"洗濯板と炭火アイロンの形・働きから、衣服を整える仕事の違いと今も続く工夫を説明する。","intro":"ギザギザの板と平らな底の絵を見せ、何の仕事に役立つか予想させる。","look":"板の凹凸・アイロンの平らな底を観察。絵では見えない部位は説明も読む。","operate":"洗濯板のこする動きと炭火アイロンの観察模型を試し、洗う仕事としわをのばす仕事をくらべる。","question":"衣服を整えるという共通点があるのに、どうして形が違うの？","example":"洗濯板のギザギザは布をこすって汚れを落とすため。アイロンの平らな底は熱を伝え、しわをのばすため。仕事に合わせて形が工夫されている。","extension":"今の洗濯機やアイロンで、同じ仕事と変わった動きを探す。"},"rice":{"goal":"千歯こき・足踏み脱穀機・唐箕をくらべ、脱穀と選別の違い、力の伝え方の工夫を説明する。","intro":"稲の穂、もみ、軽いくずを言葉や絵で区別する。脱穀と選別は別の作業だと予想する。","look":"千歯こきの歯、足踏み板、唐箕のハンドルを調べる。","operate":"穂からもみを落とす模型2種と、風で分ける模型を順に体験する。","question":"同じ仕事をする道具はどれ？ 唐箕はどんな別の仕事をする？","example":"千歯こきと足踏み脱穀機はもみを穂から取る道具。唐箕は風で軽いくずなどを分ける。目的に合わせて歯や回転、風を使った。","extension":"地域の資料館で、米づくりに使われた道具と作業の順を調べる。"},"sound":{"goal":"黒電話・ラジオ・蓄音機の働きから、会話・放送・記録された音の違いを説明する。","intro":"だれかと話す、番組を聞く、記録した音を聞く、の3つの場面を考える。","look":"受話器、選局の目盛り、レコードのみぞと針を調べる。","operate":"ダイヤル、選局、蓄音機の模型を使う。電話は発信せず、番組・音は実際には再生しない。","question":"音を聞く道具はどれも同じ仕組み？ だれの音をどのように聞く？","example":"電話は相手と声をやり取りし、ラジオは放送を受信し、蓄音機はレコードに記録された音を聞く。今は一つの機器に複数の役割があることもある。","extension":"今の身近な機器で会話・放送・記録のどの働きがあるか調べる。"},"food":{"goal":"羽釜と氷冷蔵庫の役割の違いを、熱を伝える工夫・冷やす工夫から説明する。","intro":"食べ物をあたためる場合と冷やす場合に、どんな道具が必要か考える。","look":"羽釜のつば、氷を入れる段、食べ物の棚を観察する。","operate":"羽釜の安全な観察模型と氷冷蔵庫の模型を使い、目的の違いを確認する。","question":"あたためる道具と冷やす道具は、何を使ってどんな仕事をした？","example":"羽釜は熱を伝えてごはんを炊く。氷冷蔵庫は氷の力で食べ物を冷やす。どちらも食べ物に関わるが、目的と仕組みが違う。","extension":"炊飯器や電気冷蔵庫などの今の道具で同じ役割を探す。"},"school":{"goal":"石板とそろばんから、書いて消すことと玉で数を表すことの違いを説明する。","intro":"今の教室で文字を書いたり計算したりするときの道具を挙げる。","look":"石板の平らな板と石筆、そろばんの棒と玉を観察する。","operate":"石板に書いて消す模型と、そろばんで数を表す模型を試す。速さは競わない。","question":"どちらも学ぶための道具だけれど、どんな場面に役立つ？","example":"石板は文字などを書いて消して練習できる。そろばんは玉の位置で数を表して計算する。今も考えを表すために様々な道具を使う。","extension":"ノート・電卓・タブレットなどを、書く・計算する・記録する役割でくらべる。"},"field":{"goal":"鍬と背負いかごの形から、土を動かす仕事と荷物を運ぶ仕事の違いを説明する。","intro":"畑で育てたものが家に届くまでに、どんな仕事があるか予想する。","look":"鍬の長い柄と刃、かごの容器と肩ひもに注目する。","operate":"土をたがやす模型、荷物を入れて運ぶ模型で、それぞれの形と仕事をつなぐ。","question":"柄や刃、肩ひもは、それぞれどんな動きを助ける？","example":"鍬は柄と刃で土を掘り起こす。背負いかごは荷物を入れ、肩ひもで背負って運ぶ。仕事に応じて人の力を使いやすい形が工夫された。","extension":"今の農具や運搬の道具について、地域の資料を安全に調べる。"}});
const ATLAS_MODERN=Object.freeze({"kama":"炊飯器","wash":"縦型洗濯機","hibachi":"電気ストーブ","andon":"LED照明","iron":"電気アイロン","senba":"コンバイン","tomi":"穀物選別機","mill":"製粉機","hoe":"耕うん機","basket":"軽トラック","thresh":"動力脱穀機","slate":"ノートと鉛筆","brush":"ペンとインク","randoseru":"現代のランドセル","kendama":"けん玉（現在の一例）","otedama":"お手玉（現在の一例）","phone":"スマートフォン","tv":"薄型テレビ","gramophone":"携帯型デジタル音楽プレーヤー","chabudai":"ダイニングテーブルといす","icebox":"電気冷蔵庫","radio":"小型ラジオ","sewing":"電動ミシン"});
function lessonThemes(id){return MISSIONS.filter(m=>!Object.prototype.hasOwnProperty.call(LESSON_PLANS,id)||m.id===id)}
function atlasTools(group){return TOOLS.filter(t=>!["1","2","3","4"].includes(group)||String(t.chapter)===group)}
function atlasPages(group){const items=atlasTools(group),pages=[];for(let i=0;i<items.length;i+=2)pages.push(items.slice(i,i+2));return pages}
// rc.97–98: additional read-only scenarios and themed print specimens.
const JOURNEYS=Object.freeze([
  {
    "id": "school-day",
    "title": "学校へ行く支度をしよう",
    "intro": "家で衣服を整え、学用品を持って、学校で計算をする場面をつなごう。",
    "steps": [
      {
        "scene": "家で服の汚れを落とす",
        "goal": "水を使い、服を手でこすって汚れを落とす道具は？",
        "choices": [
          "wash",
          "iron",
          "andon"
        ],
        "answer": "wash",
        "reasons": [
          "板のギザギザで布をこする",
          "玉の位置で数を表す",
          "電波を受信する"
        ],
        "correct": 0,
        "why": "洗濯板のギザギザは布をこすって洗う工夫。アイロンはしわをのばす別の仕事だね。"
      },
      {
        "scene": "学用品を運ぶ",
        "goal": "教科書やノートをまとめ、背負って学校に行くための道具の一例は？",
        "choices": [
          "chabudai",
          "randoseru",
          "tomi"
        ],
        "answer": "randoseru",
        "reasons": [
          "火の熱を使う",
          "肩ひもで背負って両手を使いやすくする",
          "布をすりつぶす"
        ],
        "correct": 1,
        "why": "学用品をまとめて背負うことができる。昔は風呂敷や肩掛けかばんを使う子どももいたよ。"
      },
      {
        "scene": "学校で計算する",
        "goal": "玉を動かして位ごとに数を表す道具は？",
        "choices": [
          "brush",
          "slate",
          "abacus"
        ],
        "answer": "abacus",
        "reasons": [
          "紙に墨で文字を書く",
          "板をこすって洗う",
          "玉の位置と位を使う"
        ],
        "correct": 2,
        "why": "そろばんは玉と位で数を表して計算する。現在も使われているよ。"
      }
    ],
    "reflect": "家や学校で必要な仕事は、今の道具にもどのように受け継がれているかな？"
  },
  {
    "id": "farm-table",
    "title": "畑から食卓へ、仕事をつなごう",
    "intro": "畑の土を整える、収穫物を運ぶ、食卓を用意する。異なる仕事をする道具をつなごう。",
    "steps": [
      {
        "scene": "畑の準備",
        "goal": "固まった土を掘り起こしてたがやす道具は？",
        "choices": [
          "mill",
          "hoe",
          "senba"
        ],
        "answer": "hoe",
        "reasons": [
          "柄と刃で土を動かす",
          "風で軽いくずを分ける",
          "氷で食べ物を冷やす"
        ],
        "correct": 0,
        "why": "鍬は柄の先の刃で土を掘り起こす農具。用途によって形も異なるよ。"
      },
      {
        "scene": "収穫物を家に運ぶ",
        "goal": "収穫した野菜などを入れて背負う道具の一例は？",
        "choices": [
          "kama",
          "tomi",
          "basket"
        ],
        "answer": "basket",
        "reasons": [
          "炭の熱を金属に伝える",
          "容器と肩ひもで荷物をまとめて運ぶ",
          "石の間で穀物をすりつぶす"
        ],
        "correct": 1,
        "why": "背負いかごは荷物をまとめて背負う工夫。地域や用途によって材料や形も違うね。"
      },
      {
        "scene": "食事をする場所をつくる",
        "goal": "床や畳に座って食事をするときに使う低い食卓は？",
        "choices": [
          "chabudai",
          "icebox",
          "randoseru"
        ],
        "answer": "chabudai",
        "reasons": [
          "番号を入れて電話する",
          "足で布をぬう",
          "低い台を囲み、折りたたみ式ならしまえる"
        ],
        "correct": 2,
        "why": "ちゃぶ台は低い食卓。折りたたみ式のものもあり、一つの部屋を広く使う工夫があったよ。"
      }
    ],
    "reflect": "畑から食卓まで、どの仕事も大切だね。今はどんな道具や機械を使うだろう？"
  },
  {
    "id": "messages",
    "title": "記録して、声や情報を届けよう",
    "intro": "文字で残す、離れた人と話す、放送を聞く。情報の伝え方の違いを考えよう。",
    "steps": [
      {
        "scene": "紙に文字を残す",
        "goal": "固形の墨を水ですって墨液をつくり、紙に文字を書く道具は？",
        "choices": [
          "abacus",
          "brush",
          "radio"
        ],
        "answer": "brush",
        "reasons": [
          "すずりで墨をすり、筆に含ませる",
          "円盤を回して電話する",
          "氷を補充する"
        ],
        "correct": 0,
        "why": "すずりで墨液を作り、筆で紙に文字を書く。文字で記録を残すことができるね。"
      },
      {
        "scene": "離れた人と話す",
        "goal": "数字の穴に指を入れて回し、相手と声をやり取りする道具は？",
        "choices": [
          "phone",
          "gramophone",
          "tv"
        ],
        "answer": "phone",
        "reasons": [
          "レコードのみぞをたどる",
          "ダイヤルで番号を入れ、受話器で話す",
          "映像を明るさの違いで映す"
        ],
        "correct": 1,
        "why": "黒電話は番号を入力し、相手と会話する道具。放送を聞くだけの道具とは違うね。"
      },
      {
        "scene": "みんなに向けた音声の放送を聞く",
        "goal": "放送局からの電波を受信してニュースや音声を聞く道具は？",
        "choices": [
          "andon",
          "slate",
          "radio"
        ],
        "answer": "radio",
        "reasons": [
          "紙で火の光をやわらげる",
          "文字を消して繰り返し使う",
          "放送の電波を受信して音声を聞く"
        ],
        "correct": 2,
        "why": "ラジオは放送を受け取って音声を聞く道具。現代の機器では複数の働きが一つになることもあるよ。"
      }
    ],
    "reflect": "文字・会話・放送のそれぞれの役割を、今の道具に置き換えて考えてみよう。"
  }
]);
const THEMED_SAMPLES=Object.freeze({
  "rice": {
    "title": "お米が食卓に届くまで",
    "mission": "rice",
    "tools": [
      "senba",
      "thresh",
      "tomi"
    ],
    "goal": "脱穀と選別の役割を区別し、人の力や風の働きを説明する。",
    "intro": "農村で使われた道具を通して、食事につながる仕事を学ぶ。脱穀・選別・もみすり・精米は別の仕事。",
    "questions": [
      "千歯こきの歯と足踏み脱穀機の胴は、何をする部分？",
      "唐箕が使う風は何をするため？",
      "今も必要な仕事と、変わった方法は？"
    ],
    "fields": [
      "脱穀の二つの道具で気づいた工夫",
      "唐箕で分ける工夫",
      "それぞれの仕事の違いと今の例",
      "何を見てそう考えた？"
    ],
    "home": [
      "地域のお米づくりについて、資料・家の人などから分かったこと",
      "昔と今で同じ仕事・変わった方法",
      "まだ確かめたいこと"
    ],
    "safety": "実物の歯・回転部・農機には触れない。画面の模型は実際の作業量や速度を示すものではない。",
    "voices": "「お米になるまでにどんな別の仕事がある？」「風や足の力は何に役立つ？」"
  },
  "sound": {
    "title": "声や音を届ける工夫",
    "mission": "sound",
    "tools": [
      "phone",
      "radio",
      "gramophone"
    ],
    "goal": "会話・放送の受信・記録された音の再生を区別し、道具の形と働きを説明する。",
    "intro": "音を届ける異なる方法を考える。使われ方や普及時期は地域や家庭によって異なる。",
    "questions": [
      "黒電話のダイヤルと受話器は何をする部分？",
      "ラジオと蓄音機では音を聞くしくみがどう違う？",
      "今は複数の働きを一つの機器でできるかな？"
    ],
    "fields": [
      "黒電話で見つけた会話の工夫",
      "ラジオと蓄音機で見つけた音の工夫",
      "三つの仕事の違いと今の例",
      "何を見てそう考えた？"
    ],
    "home": [
      "家にある音や情報の道具（名前・電話番号は書かない）",
      "昔と今で同じ役割・変わった方法",
      "まだ確かめたいこと"
    ],
    "safety": "古い電気器具の通電や分解、蓄音機の針や回転部の操作は不要。電話番号など個人情報は書かない。",
    "voices": "「話す、放送を聞く、録音を聞くはどう違う？」「今は何を使う？」"
  }
});
// rc.121: numbering matches the existing physical 27-card set; no paid print files are included.
const CARD_SET=Object.freeze([
  {
    "id": "kama",
    "name": "かまじい",
    "tool": "羽釜（はがま）",
    "chapter": 1,
    "number": "M-01",
    "clue": "丸い釜のまわりにつばがあり、かまどなどに乗せて米を炊くよ。",
    "rare": false
  },
  {
    "id": "wash",
    "name": "ゴシゴシ坊",
    "tool": "洗濯板（せんたくいた）",
    "chapter": 1,
    "number": "M-02",
    "clue": "板のギザギザに衣服をこすりつけ、汚れを落とすよ。",
    "rare": false
  },
  {
    "id": "hibachi",
    "name": "ひばち丸",
    "tool": "火鉢（ひばち）",
    "chapter": 1,
    "number": "M-03",
    "clue": "器の中の灰の上で炭を燃やし、近くで暖をとったよ。",
    "rare": false
  },
  {
    "id": "andon",
    "name": "あかり童子",
    "tool": "行灯（あんどん）",
    "chapter": 1,
    "number": "M-04",
    "clue": "油皿の芯の火を紙で囲み、暗い部屋を照らしたよ。",
    "rare": false
  },
  {
    "id": "iron",
    "name": "スミアツ鬼",
    "tool": "炭火アイロン（すみびアイロン）",
    "chapter": 1,
    "number": "M-05",
    "clue": "中の炭で平らな金属の底を熱し、衣服のしわをのばしたよ。",
    "rare": false
  },
  {
    "id": "senba",
    "name": "せんば鬼",
    "tool": "千歯こき（せんばこき）",
    "chapter": 2,
    "number": "M-06",
    "clue": "長い歯の間に稲の穂を通し、もみを取る農具だよ。",
    "rare": false
  },
  {
    "id": "tomi",
    "name": "かぜ丸",
    "tool": "唐箕（とうみ）",
    "chapter": 2,
    "number": "M-07",
    "clue": "ハンドルで風を起こし、穀物から軽いくずを分けるよ。",
    "rare": false
  },
  {
    "id": "mill",
    "name": "ぐるぐる坊",
    "tool": "石臼（いしうす）",
    "chapter": 2,
    "number": "M-08",
    "clue": "上下の石の間で穀物をすりつぶして粉にするよ。",
    "rare": false
  },
  {
    "id": "hoe",
    "name": "くわ之助",
    "tool": "鍬（くわ）",
    "chapter": 2,
    "number": "M-09",
    "clue": "長い柄の先に刃があり、土を掘り起こす農具だよ。",
    "rare": false
  },
  {
    "id": "basket",
    "name": "かご童子",
    "tool": "背負いかご（せおいかご）",
    "chapter": 2,
    "number": "M-10",
    "clue": "容器に荷物を入れ、肩ひもで背負って運ぶよ。",
    "rare": false
  },
  {
    "id": "thresh",
    "name": "ふみふみ太郎",
    "tool": "足踏み脱穀機（あしふみだっこくき）",
    "chapter": 2,
    "number": "M-11",
    "clue": "足でペダルを踏み、歯のついた胴を回してもみを取るよ。",
    "rare": false
  },
  {
    "id": "slate",
    "name": "せきばん先生",
    "tool": "石板（せきばん）",
    "chapter": 3,
    "number": "M-12",
    "clue": "木の枠のある平らな石の板に石筆で書き、消して使ったよ。",
    "rare": false
  },
  {
    "id": "abacus",
    "name": "ぱちぱち丸",
    "tool": "そろばん",
    "chapter": 3,
    "number": "M-13",
    "clue": "棒に通した玉の位置で数を表し、計算するよ。",
    "rare": false
  },
  {
    "id": "brush",
    "name": "すみ筆童子",
    "tool": "筆とすずり（ふでとすずり）",
    "chapter": 3,
    "number": "M-14",
    "clue": "固形の墨を水ですり、毛の先に墨を含ませて文字を書くよ。",
    "rare": false
  },
  {
    "id": "randoseru",
    "name": "らん太",
    "tool": "昔のランドセル（むかしのランドセル）",
    "chapter": 3,
    "number": "M-15",
    "clue": "教科書などを入れ、肩ひもで背負って学校へ行くかばんだよ。",
    "rare": false
  },
  {
    "id": "kendama",
    "name": "けん玉小僧",
    "tool": "けん玉（けんだま）",
    "chapter": 3,
    "number": "M-16",
    "clue": "ひもでつないだ玉を皿に乗せたり、穴をけん先に合わせたりするよ。",
    "rare": false
  },
  {
    "id": "otedama",
    "name": "ぽんぽん姫",
    "tool": "お手玉（おてだま）",
    "chapter": 3,
    "number": "M-17",
    "clue": "布の小さな袋に小豆などを入れ、投げて受け取って遊ぶよ。",
    "rare": false
  },
  {
    "id": "phone",
    "name": "もしもし丸",
    "tool": "黒電話（くろでんわ）",
    "chapter": 4,
    "number": "M-18",
    "clue": "数字の穴に指を入れてダイヤルを回し、受話器で会話するよ。",
    "rare": false
  },
  {
    "id": "tv",
    "name": "テレビ仙人",
    "tool": "白黒テレビ（しろくろテレビ）",
    "chapter": 4,
    "number": "M-19",
    "clue": "放送を受信し、白・黒・灰色の明るさで映像を映したよ。",
    "rare": false
  },
  {
    "id": "gramophone",
    "name": "らっぱ博士",
    "tool": "蓄音機（ちくおんき）",
    "chapter": 4,
    "number": "M-20",
    "clue": "回るレコードのみぞを針でたどり、音を聞く道具だよ。",
    "rare": false
  },
  {
    "id": "chabudai",
    "name": "ちゃぶ之助",
    "tool": "ちゃぶ台（ちゃぶだい）",
    "chapter": 4,
    "number": "M-21",
    "clue": "床や畳に座って囲む低い食卓。折りたたみ式のものもあるよ。",
    "rare": false
  },
  {
    "id": "icebox",
    "name": "ひえひえ坊",
    "tool": "氷冷蔵庫（こおりれいぞうこ）",
    "chapter": 4,
    "number": "M-22",
    "clue": "氷を入れ、その冷たさで食べ物を冷やしたよ。",
    "rare": false
  },
  {
    "id": "radio",
    "name": "でんぱ童子",
    "tool": "ラジオ",
    "chapter": 4,
    "number": "M-23",
    "clue": "放送局の電波を受信し、ニュースや音楽などの音声を聞くよ。",
    "rare": false
  },
  {
    "id": "sewing",
    "name": "カタカタ姫",
    "tool": "足踏みミシン（あしぶみミシン）",
    "chapter": 4,
    "number": "M-24",
    "clue": "足でペダルを動かし、針などを動かして布をぬうよ。",
    "rare": false
  },
  {
    "id": "kasa",
    "name": "かさ小僧",
    "tool": "番傘（ばんがさ）",
    "chapter": 1,
    "friend": "andon",
    "number": "R-25",
    "clue": "竹の骨に和紙をはり、油などで水を通しにくくして雨をよけたよ。",
    "rare": true
  },
  {
    "id": "tsurube",
    "name": "つるべ丸",
    "tool": "釣瓶（つるべ）",
    "chapter": 2,
    "friend": "basket",
    "number": "R-26",
    "clue": "縄などにつるした桶を井戸に下ろし、水をくみ上げたよ。",
    "rare": true
  },
  {
    "id": "bell",
    "name": "かねじい",
    "tool": "学校の鐘（がっこうのかね）",
    "chapter": 3,
    "friend": "andon",
    "complete": true,
    "number": "R-27",
    "clue": "学校で音を鳴らし、授業の始まりや終わりなどを知らせることがあったよ。",
    "rare": true
  }
]);
const CARD_TASKS=Object.freeze([
  {
    "id": "T-01",
    "title": "服をきれいに整える",
    "hint": "洗う仕事・しわをのばす仕事・布をぬう仕事から考えよう。",
    "ids": [
      "wash",
      "iron",
      "sewing"
    ]
  },
  {
    "id": "T-02",
    "title": "お米を作る",
    "hint": "穂からもみを取ることと、軽いくずを分けることを区別しよう。",
    "ids": [
      "senba",
      "thresh",
      "tomi"
    ]
  },
  {
    "id": "T-03",
    "title": "畑から家へ運ぶ",
    "hint": "土を整える道具と、荷物を運ぶ道具の仕事をつなげよう。",
    "ids": [
      "hoe",
      "basket"
    ]
  },
  {
    "id": "T-04",
    "title": "食事を用意する",
    "hint": "炊く・冷やす・食べる場所を用意するという仕事を考えよう。",
    "ids": [
      "kama",
      "icebox",
      "chabudai"
    ]
  },
  {
    "id": "T-05",
    "title": "暗い場所を照らす・暖をとる",
    "hint": "光と熱の役割の違いを説明しよう。",
    "ids": [
      "andon",
      "hibachi"
    ]
  },
  {
    "id": "T-06",
    "title": "学校で文字や数を学ぶ",
    "hint": "書いて消す道具、墨で書く道具、玉で計算する道具があるね。",
    "ids": [
      "slate",
      "brush",
      "abacus"
    ]
  },
  {
    "id": "T-07",
    "title": "学校へ行く支度をする",
    "hint": "学用品をまとめて運ぶことや、服を整えることを考えよう。",
    "ids": [
      "randoseru",
      "wash",
      "iron"
    ]
  },
  {
    "id": "T-08",
    "title": "昔の遊びを楽しむ",
    "hint": "投げる、受け取る、タイミングを考える遊びを選ぼう。",
    "ids": [
      "kendama",
      "otedama"
    ]
  },
  {
    "id": "T-09",
    "title": "遠くの声や情報を届ける",
    "hint": "会話・放送・記録した音の再生は、どこが違うかな？",
    "ids": [
      "phone",
      "radio",
      "gramophone"
    ]
  },
  {
    "id": "T-10",
    "title": "家族で楽しむ時間をつくる",
    "hint": "食卓を囲む、映像を見る、音楽を聞くなどの場面を考えよう。",
    "ids": [
      "chabudai",
      "tv",
      "radio"
    ]
  },
  {
    "id": "T-11",
    "title": "回転を利用して仕事をする",
    "hint": "同じ回転でも、何をするために回すのか説明しよう。",
    "ids": [
      "mill",
      "tomi",
      "thresh",
      "sewing"
    ]
  },
  {
    "id": "T-12",
    "title": "雨の日の外出を考える",
    "hint": "雨をよける工夫、荷物を運ぶ工夫を比べよう。",
    "ids": [
      "kasa",
      "basket",
      "randoseru"
    ]
  },
  {
    "id": "T-13",
    "title": "水とくらしを考える",
    "hint": "水を手に入れること、水を使って洗うことをつなげよう。",
    "ids": [
      "tsurube",
      "wash",
      "kama"
    ]
  },
  {
    "id": "T-14",
    "title": "時間や合図・知らせを届ける",
    "hint": "学校での合図、放送、離れた人との会話の違いを考えよう。",
    "ids": [
      "bell",
      "radio",
      "phone"
    ]
  },
  {
    "id": "T-15",
    "title": "食べ物を加工する",
    "hint": "粉にする道具、もみを取る道具、軽いくずを分ける道具を比べよう。",
    "ids": [
      "mill",
      "senba",
      "tomi"
    ]
  }
]);
// rc.125: fictional work scenarios, not a claim that every tool coexisted.
const CARD_COOP=Object.freeze([
 {id:"clothes",title:"服をきれいに整えよう",story:"よごれた服を洗い、ほつれを直して、しわをのばしたい。",pool:["wash","iron","sewing","slate","basket"],jobs:[
  {label:"よごれを落とす",ids:["wash"],hint:"水とギザギザの板を使う。"},
  {label:"ほつれをぬう",ids:["sewing"],hint:"針で布をぬう。"},
  {label:"しわをのばす",ids:["iron"],hint:"熱した平らな底を使う。"}]},
 {id:"rice",title:"お米の仕事をつなごう",story:"とった稲の穂からもみを取り、軽いくずを分けよう。精米した米は別に用意して、ごはんを炊くよ。",pool:["senba","thresh","tomi","kama","mill","hoe"],jobs:[
  {label:"穂からもみを取る",ids:["senba","thresh"],hint:"歯を使って穂からもみを取る。"},
  {label:"軽いくずを分ける",ids:["tomi"],hint:"風の力を使う。"},
  {label:"用意した米を炊く",ids:["kama"],hint:"釜を火にかける。"}]},
 {id:"school",title:"学校の学びを支えよう",story:"学用品を運んで、書いて消せる板で練習し、玉を動かして計算したい。",pool:["randoseru","slate","abacus","kendama","brush"],jobs:[
  {label:"学用品を背負う",ids:["randoseru"],hint:"肩ひもがあるかばん。"},
  {label:"板に書いて消す",ids:["slate"],hint:"石筆で書く板。"},
  {label:"玉を動かして計算する",ids:["abacus"],hint:"棒に通した玉が並ぶ。"}]},
 {id:"farm",title:"畑の仕事を助けよう",story:"畑の土を掘り起こし、収穫した荷物を背負って家へ運びたい。",pool:["hoe","basket","tomi","mill","wash"],jobs:[
  {label:"土を掘り起こす",ids:["hoe"],hint:"長い柄の先に刃がついている。"},
  {label:"荷物を背負って運ぶ",ids:["basket"],hint:"荷物を入れるかごと肩ひも。"}]},
 {id:"meal",title:"家族の食事を用意しよう",story:"米を炊いて、食べ物を冷やしておき、みんなで食卓を囲もう。",pool:["kama","icebox","chabudai","hibachi","iron"],jobs:[
  {label:"米を炊く",ids:["kama"],hint:"火で釜を温める。"},
  {label:"氷で食べ物を冷やす",ids:["icebox"],hint:"電気ではなく氷の冷たさを使う。"},
  {label:"座って囲む食卓",ids:["chabudai"],hint:"床に座って使う低い台。"}]},
 {id:"sound",title:"声と音を届けよう",story:"離れた人と話し、放送の音声を聞き、記録された音を再生したい。",pool:["phone","radio","gramophone","tv","abacus"],jobs:[
  {label:"離れた人と会話する",ids:["phone"],hint:"受話器で話す。"},
  {label:"放送の音声を聞く",ids:["radio"],hint:"音声の放送を受信する。"},
  {label:"レコードの音を再生する",ids:["gramophone"],hint:"みぞを針でたどる。"}]}
]);
function coopCheck(mission,selection){
 if(!mission||!Array.isArray(selection)||selection.length!==mission.jobs.length||new Set(selection).size!==selection.length)return {ready:false,correct:[]};
 if(!selection.every(id=>mission.pool.includes(id)))return {ready:false,correct:[]};
 return {ready:true,correct:mission.jobs.map((job,i)=>job.ids.includes(selection[i]))};
}
// Keep invalid or unreadable records distinct from an empty adventure; never write from card play.
function readCardCollection(raw){
 const empty=status=>({status,found:new Set()});
 if(raw===null)return empty("missing");
 if(typeof raw!=="string")return empty("invalid");
 if(raw.length>262144)return empty("oversize");
 try{
  const v=JSON.parse(raw);
  if(v&&typeof v==="object"&&Object.prototype.hasOwnProperty.call(v,"version")&&v.version!==1)return empty("unsupported");
  if(!v||typeof v!=="object"||!Array.isArray(v.collected))return empty("invalid");
  const found=new Set(CARD_SET.filter(c=>!c.rare&&v.collected.includes(c.id)).map(c=>c.id));
  const regular=CARD_SET.filter(c=>!c.rare);
  for(const c of CARD_SET.filter(c=>c.rare)){
   const allowed=found.has(c.friend)&&regular.filter(t=>t.chapter<c.chapter||c.complete&&t.chapter===c.chapter).every(t=>found.has(t.id));
   if(allowed&&Array.isArray(v.rareOpened)&&v.rareOpened.includes(c.id)&&Array.isArray(v.rareFound)&&v.rareFound.includes(c.id))found.add(c.id);
  }
  return {status:"ok",found};
 }catch{return empty("invalid")}
}
function cardCollection(raw){return readCardCollection(raw).found}
// Sales information is build-time configuration, never supplied by URL or storage.
const CARD_SALES=Object.freeze({
 state:"preparing",creator:null,articleUrl:null,priceYen:null,productSha256:null,
 checks:Object.freeze({releaseVerified:false,rightsApproved:false,termsApproved:false,articleVerified:false,downloadVerified:false,ownerApproved:false})
});
const CARD_PRODUCT_SHA256="d1a299679795c0e5399fe1ea206a11a2449dc7b47b721809f69ac589d69b568e";
function cardSaleOffer(config=CARD_SALES){
 if(!config||config.state!=="approved"||config.productSha256!==CARD_PRODUCT_SHA256)return null;
 const checks=config.checks;
 if(!checks||!["releaseVerified","rightsApproved","termsApproved","articleVerified","downloadVerified","ownerApproved"].every(k=>checks[k]===true))return null;
 if(typeof config.creator!=="string"||!/^[A-Za-z0-9_]{1,40}$/.test(config.creator)||!Number.isSafeInteger(config.priceYen)||config.priceYen<1)return null;
 if(typeof config.articleUrl!=="string")return null;
 try{
  const u=new URL(config.articleUrl);
  if(u.origin!=="https://note.com"||u.username||u.password||u.port||u.search||u.hash)return null;
  const m=u.pathname.match(/^\/([A-Za-z0-9_]{1,40})\/n\/(n[0-9a-f]{12})$/);
  if(!m||m[1]!==config.creator||u.href!==config.articleUrl)return null;
  return {url:u.href,priceYen:config.priceYen};
 }catch{return null}
}
function drawCards(items,count,random=Math.random){
 const shuffled=items.slice();
 for(let i=shuffled.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
 }
 return shuffled.slice(0,count);
}
function cardRound(kind,raw,random=Math.random){
 const items=kind==="quiz"?CARD_SET:kind==="team"?CARD_TASKS:[];
 const total=Math.ceil(items.length/5);
 if(raw==="shuffle"&&items.length)return {group:"shuffle",total,items:drawCards(items,5,random)};
 const valid=typeof raw==="string"&&/^[1-9][0-9]?$/.test(raw)?Number(raw):1;
 const group=valid<=total?valid:1;
 return {group,total,items:items.slice((group-1)*5,group*5)};
}
const KEY="tsukumogami:missions:session:v1", MAX_RAW=65536, LIMIT=180;
const byTool=new Map(TOOLS.map(t=>[t.id,t])), byMission=new Map(MISSIONS.map(m=>[m.id,m]));
const CHAPTERS=["古民家","農村","夜の学校","昭和の商店街"];
function mysteryQuestions(group){return MYSTERIES.filter(q=>!["1","2","3","4"].includes(group)||String(byTool.get(q.answer).chapter)===group)}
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
if(typeof module!=="undefined"&&module.exports){module.exports={TOOLS,MISSIONS,JOURNEYS,CARD_SET,CARD_TASKS,cardCollection,readCardCollection,cardRound,drawCards,CARD_COOP,coopCheck,CARD_SALES,CARD_PRODUCT_SHA256,cardSaleOffer,THEMED_SAMPLES,LESSON_PLANS,ATLAS_MODERN,lessonThemes,atlasTools,atlasPages,PART_HOTSPOTS,PART_ART_REVISIONS,QUESTS,MYSTERIES,STORIES,CHAMBERS,chamberReady,chamberRoute,finaleRoute,mysteryQuestions,normalize,createStore,KEY,SOURCES,FIELDS,nextMissionStep};return}
let storage;try{storage=window.sessionStorage}catch{}
const store=createStore(storage), root=document.getElementById("missions-app"), storageStatus=document.getElementById("mission-storage");
const query=new URLSearchParams(location.search);
const WORKSHOP_RELEASE="1.0.0-rc.132";
const mode=["parts","research","teacher","mystery","stories","showcase","chambers","afterstory","sample","lessonpack","atlas","journeys","classroom","offline","cardplay","cardguide"].includes(query.get("mode"))?query.get("mode"):"mission";
const course=["first-tools","grade3-life-tools","tool-research"].includes(query.get("course"))?query.get("course"):"";
const n=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const section=(title,cls="m-panel")=>{const s=n("section",undefined,cls);s.append(n("h2",title));return s};
const origin=byMission.get(query.get("mission"));
function url(mode,id,key="tool"){const q=new URLSearchParams();if(mode!=="mission"){q.set("mode",mode);if(origin)q.set("mission",origin.id)}if(id)q.set(key,id);if(course)q.set("course",course);const album=window.TsukuLearning?.albumContext();if(album&&["parts","research"].includes(mode))q.set("album",album);return "./missions.html"+(q.toString()?"?"+q.toString():"")}
function action(page,id){const q=new URLSearchParams({tool:id});if(course)q.set("course",course);if(origin)q.set("mission",origin.id);const album=window.TsukuLearning?.albumContext();if(album)q.set("album",album);if(page==="compare"){page="hands-on";q.set("step","compare")}return "./"+page+".html?"+q.toString()}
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
 const panel=section(t.name),head=n("div",undefined,"m-tool-layout"),copy=n("div");copy.append(n("p",t.desc),n("p","イラストは外観の学習用イメージ。内部や見えにくい部分も、名前と説明で調べます。","m-note"),external(t),n("p",t.sourceNote,"m-note"));const figure=picture(t),im=figure.querySelector("img"),visual=n("div",undefined,"m-part-visual"),markers=[];
 figure.classList.add("m-part-picture");let freeSearch=false,availableArt=false;const searchMessage=n("p","", "m-note");searchMessage.id="part-search-message";searchMessage.setAttribute("role","status");const searchToggle=button("目印なしで探す",()=>{freeSearch=!freeSearch;searchToggle.setAttribute("aria-pressed",String(freeSearch));searchToggle.textContent=freeSearch?"目印を表示する":"目印なしで探す";searchMessage.textContent=freeSearch?"絵の気になる場所をタップしよう。困ったら目印を表示できるよ。":"番号をタップして調べよう。";showMarkers()});searchToggle.id="part-search-toggle";searchToggle.hidden=true;searchToggle.setAttribute("aria-pressed","false");visual.append(figure,searchToggle,searchMessage,n("p","絵の番号をタップして工夫を発見しよう。絵にない部分は下の説明ボタンで調べられるよ。","m-note"));head.append(visual,copy);panel.append(link("← ほかの道具をえらぶ",url("parts")),origin?returnAction(t.id):n("span"),head);
 const count=n("p","", "m-count");count.id="part-count";count.setAttribute("role","status");const bar=n("progress");bar.max=2;bar.setAttribute("aria-label","発見した着目点の数");
 const details=n("div",undefined,"m-part-grid"),buttons=[],facts=[];
 const refresh=()=>{const ids=store.read().parts[t.id]||[];count.textContent="発見 "+ids.length+" / 2";bar.value=ids.length;for(let i=0;i<2;i++){buttons[i].setAttribute("aria-pressed",String(ids.includes(i)));facts[i].hidden=!ids.includes(i)}for(const [i,b] of markers){const found=ids.includes(i);b.setAttribute("aria-pressed",String(found));b.textContent=found?"✓":String(i+1);b.hidden=!availableArt||freeSearch&&!found}};
 const discover=i=>{const current=store.read().parts[t.id]||[];if(!current.includes(i))save(d=>{d.parts[t.id]=[...new Set([...(d.parts[t.id]||[]),i])]});refresh()};
 const coords=PART_HOTSPOTS[t.id]||[];
 coords.forEach((point,i)=>{if(!point)return;const b=button(String(i+1),()=>{discover(i);facts[i].tabIndex=-1;facts[i].focus({preventScroll:true});facts[i].scrollIntoView({block:"nearest"})},"m-part-hotspot");b.dataset.partHotspot=String(i);b.setAttribute("aria-label",t.parts[i].label+"を調べる（絵の"+(i+1)+"）");b.setAttribute("aria-controls","part-fact-"+i);b.style.left=(point[0]/512*100)+"%";b.style.top=(point[1]/512*100)+"%";b.hidden=true;markers.push([i,b]);figure.append(b)});
 // Only expose positions when this illustration is available and has the reviewed square geometry.
 const showMarkers=()=>{availableArt=im.complete&&im.naturalWidth===512&&im.naturalHeight===512&&!im.hidden;searchToggle.hidden=!availableArt||markers.length===0;figure.dataset.freeSearch=String(freeSearch&&availableArt);const ids=store.read().parts[t.id]||[];for(const [i,b] of markers)b.hidden=!availableArt||freeSearch&&!ids.includes(i)};
 im.addEventListener("load",showMarkers);im.addEventListener("error",()=>{freeSearch=false;showMarkers()});showMarkers();
 im.addEventListener("click",e=>{if(!freeSearch||!availableArt)return;const r=im.getBoundingClientRect();if(!r.width||!r.height)return;const ids=store.read().parts[t.id]||[];let best=null,dist=Infinity;
  coords.forEach((p,i)=>{if(!p||ids.includes(i))return;const d=Math.hypot(e.clientX-r.left-p[0]/512*r.width,e.clientY-r.top-p[1]/512*r.height);if(d<=Math.max(24,Math.min(r.width,r.height)*.095)&&d<dist){best=i;dist=d}});
  if(best===null){searchMessage.textContent="ここでは新しい工夫は見つからなかったよ。ほかの場所も見てみよう。";return}discover(best);searchMessage.textContent="✓ "+t.parts[best].label+"を発見！ 下の説明も読んでみよう。";
 });
 t.parts.forEach((p,i)=>{const card=n("div",undefined,"m-part-card"),fact=n("p",p.fact,"m-fact");fact.hidden=true;fact.id="part-fact-"+i;const b=button((i+1)+"　"+p.label,()=>discover(i));b.dataset.part=String(i);b.setAttribute("aria-controls",fact.id);buttons.push(b);facts.push(fact);card.append(b,fact);details.append(card)});
 panel.append(count,bar,details,toolLinks(t),link("この道具で地域探究ノートを書く",url("research",t.id),"m-primary"),link(origin?"調べたことをミッションへ持ち帰る →":"総合ミッションへ戻る",backToMission(t.id),origin?"m-primary":"m-link"));root.append(panel);refresh();
}
function adventureSnapshot(){
 const empty={found:new Set(),festival:false,reflections:0};try{const raw=localStorage.getItem("tsukumogami:v1");if(!raw||raw.length>262144)return empty;const value=JSON.parse(raw);
  const found=new Set(Array.isArray(value?.collected)?value.collected.filter(id=>byTool.has(id)):[]);
  const reflections=Array.isArray(value?.festivalReflections)?value.festivalReflections:[];
  const reflectionCount=[1,2,3,4].filter(id=>reflections.includes(id)).length;
  return {found,reflections:reflectionCount,festival:found.size===TOOLS.length&&value.festivalComplete===true&&reflectionCount===4};
 }catch{return empty}
}
function recoveredSpirits(){return adventureSnapshot().found}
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
// The new screens are optional and read-only with respect to all existing progress.
function mysteryUrl(group){const q=new URLSearchParams({mode:"mystery"});if(["1","2","3","4"].includes(group))q.set("group",group);if(course)q.set("course",course);return "./missions.html?"+q.toString()}
const mysteryGroup=["1","2","3","4"].includes(query.get("group"))?query.get("group"):"all";
let mysteryRound={index:0,solved:false,complete:false};
function renderMystery(){
 root.append(n("h1","道具のなぞとき"),n("p","ヒントを読んで、昔の道具の絵をえらぼう。まちがえても何度でも挑戦できるよ。"));
 const chooser=section("どこを探検する？","m-panel m-no-print"),choices=n("div",undefined,"m-filter");
 ["all","1","2","3","4"].forEach((id,i)=>{const a=link(i===0?"全部の道具":CHAPTERS[i-1],mysteryUrl(id));if(id===mysteryGroup)a.setAttribute("aria-current","page");choices.append(a)});
 chooser.append(choices,n("p","場所をえらび直したり、ページを読み直したりすると、このなぞときは最初からになります。妖怪や学習の記録は変わりません。","m-note"));root.append(chooser);
 const questions=mysteryQuestions(mysteryGroup),panel=n("section",undefined,"m-panel m-mystery-panel");root.append(panel);
 function draw(focus=false){
  panel.replaceChildren();
  const title=n("h2",mysteryRound.complete?"なぞときを終えたよ！":"なぞ "+(mysteryRound.index+1)+" / "+questions.length);title.id="mystery-progress";title.tabIndex=-1;
  const bar=n("progress");bar.max=questions.length;bar.value=mysteryRound.complete?questions.length:mysteryRound.index+Number(mysteryRound.solved);bar.setAttribute("aria-label","解いたなぞの数");panel.append(title,bar);
  if(mysteryRound.complete){panel.append(n("p","道具の形と仕事をたくさんつなげられたね。次は気になった道具を動かしたり、妖怪の依頼を調べたりしてみよう。"),link("総合ミッションへ",url("mission"),"m-primary"),link("妖怪と話す",url("stories")),button("もう一度なぞとき",()=>{mysteryRound={index:0,solved:false,complete:false};draw(true)}));if(focus)title.focus();return}
  const q=questions[mysteryRound.index],t=byTool.get(q.answer),prompt=n("p",q.clue,"m-mystery-clue"),grid=n("div",undefined,"m-mystery-choices"),feedback=n("p",undefined,"m-feedback");feedback.id="mystery-feedback";feedback.setAttribute("role","status");
  const hint=n("details",undefined,"m-writing-help"),summary=n("summary","ヒントを見る");hint.append(summary,n("p",q.hint));panel.append(prompt,grid,hint,feedback);
  const actions=n("div",undefined,"m-actions"),inspect=link("この道具の着目点を調べる",url("parts",t.id)),next=button(mysteryRound.index===questions.length-1?"なぞときを終える":"つぎのなぞへ",()=>{if(!mysteryRound.solved)return;if(mysteryRound.index+1===questions.length)mysteryRound.complete=true;else{mysteryRound.index++;mysteryRound.solved=false}draw(true)},"m-primary");next.id="mystery-next";actions.append(inspect,next);panel.append(actions);
  const cards=[];
  function solved(){feedback.textContent="✓ "+t.name+"！ "+t.desc;for(const b of cards){b.disabled=true;b.setAttribute("aria-pressed",String(b.dataset.mysteryChoice===q.answer));if(b.dataset.mysteryChoice===q.answer)b.classList.add("m-mystery-correct")}bar.value=mysteryRound.index+1;actions.hidden=false}
  actions.hidden=!mysteryRound.solved;
  for(const id of q.choices){const other=byTool.get(id),b=button("",()=>{if(mysteryRound.solved)return;if(id!==q.answer){feedback.textContent="もう一度考えてみよう。どんな仕事をする道具かな？";return}mysteryRound.solved=true;solved();next.focus()},"m-card m-mystery-choice");b.dataset.mysteryChoice=id;b.setAttribute("aria-pressed","false");b.append(picture(other),n("strong",other.name));cards.push(b);grid.append(b)}
  if(mysteryRound.solved)solved();if(focus)title.focus();
 }
 draw();
}
function renderStories(){
 root.append(n("h1","妖怪たちの小さなお話"),n("p","道具の工夫を考えるための創作のお話です。どちらの考え方を選んでも大丈夫。"));
 if(!origin){const panel=section("だれかの話を聞いてみよう"),grid=n("div",undefined,"m-mission-grid");for(const m of MISSIONS){const identity=questIdentity(m),a=link("",url("stories",m.id,"mission"),"m-card");a.dataset.story=m.id;a.append(questPortrait(identity),picture(byTool.get(m.tools[0])),n("strong",m.title),n("small",identity.known?identity.name:"なぞの話し手"));grid.append(a)}panel.append(grid);root.append(panel);return}
 const m=origin,story=STORIES[m.id],identity=questIdentity(m),panel=section(m.title),speaker=n("div",undefined,"m-quest-panel"),copy=n("div",undefined,"m-quest-copy"),name=n("strong",identity.name);name.id="story-speaker";
 copy.append(n("small","創作のお話"),name,n("p",story.prompt));speaker.append(questPortrait(identity),copy);
 const options=n("div",undefined,"m-answer-grid"),reply=n("p",undefined,"m-fact");reply.id="story-reply";reply.setAttribute("role","status");reply.hidden=true;const buttons=[];
 story.choices.forEach((choice,i)=>{const b=button(choice,()=>{buttons.forEach((other,j)=>other.setAttribute("aria-pressed",String(i===j)));reply.textContent=story.replies[i];reply.hidden=false});b.dataset.storyChoice=String(i);b.setAttribute("aria-pressed","false");buttons.push(b);options.append(b)});
 panel.append(link("← ほかのお話へ","./missions.html?mode=stories"+(course?"&course="+encodeURIComponent(course):"")),speaker,options,reply,n("p","もっと知りたくなったら、本物の道具の形や働きを観察しよう。","m-note"),link("このテーマを調べる",url("mission",m.id,"mission"),"m-primary"));root.append(panel);
}
let showcaseFilter="all";
function renderShowcase(){
 root.append(n("h1","わたしの小さな博物館"),n("p","このタブで調べた道具と、まとめた作品を見直そう。ここを開くだけでは学習記録は増えません。"));
 const collection=store.read(),found=recoveredSpirits(),ready=TOOLS.filter(t=>evidence(t.id).ready),finished=MISSIONS.filter(m=>collection.missions[m.id]?.finished);
 let draft={selected:null,notes:{},explained:[]};try{draft=window.TsukuLearning?.getDraft()||draft}catch{}
 const summary=section("探検の記録"),stats=n("div",undefined,"m-showcase-stats");
 [["出会った通常妖怪",found.size+" / 24"],["調べた道具",ready.length+" / 24"],["まとめたミッション",finished.length+" / 6"],["完成した道具の展示",draft.explained.length+"件"]].forEach(([label,value])=>{const cell=n("div",undefined,"m-stat");cell.append(n("small",label),n("strong",value));stats.append(cell)});
 summary.append(stats,n("p","妖怪の発見は従来の探索記録、その他は同じタブの活動記録をもとに表示します。","m-note"));root.append(summary);
 const work=section("わたしの展示作品");if(!finished.length&&!MISSIONS.some(m=>collection.missions[m.id]?.note.trim()))work.append(n("p","まだミッションの説明はありません。道具を一つずつ調べて作品をつくろう。"),link("ミッションをえらぶ",url("mission"),"m-primary"));
 const projects=n("div",undefined,"m-mission-grid");for(const m of MISSIONS){const rec=collection.missions[m.id];if(!rec?.note.trim())continue;const a=link("",url("mission",m.id,"mission"),"m-card m-work-card");a.dataset.showcaseMission=m.id;a.append(picture(byTool.get(m.tools[0])),n("strong",m.title),n("small",rec.finished?"✓ 説明をまとめた記録あり":"途中の記録（下書き）"),n("p",rec.note),n("small","説明を見直す・印刷する →"));projects.append(a)}
 work.append(projects,link("道具の展示をつくる・見直す","./worksheet.html?mode=museum"+(course?"&course="+encodeURIComponent(course):""),"m-primary"));
 if(draft.selected?.length){const exhibition=n("div",undefined,"m-mission-grid");for(const id of draft.selected){if(!byTool.has(id))continue;const t=byTool.get(id),a=link("","./worksheet.html?mode=museum&tool="+encodeURIComponent(id)+(course?"&course="+encodeURIComponent(course):""),"m-card m-work-card");a.dataset.showcaseExhibit=id;a.append(picture(t),n("strong",t.name),n("small",draft.explained.includes(id)?"✓ 展示をまとめた記録あり":"展示の下書き"),n("p",draft.notes[id]||"説明を考えよう"));exhibition.append(a)}work.append(exhibition)}
 root.append(work);
 const shelf=section("道具の調査棚"),filters=n("div",undefined,"m-filter"),count=n("p",undefined,"m-count"),grid=n("div",undefined,"m-grid");count.id="showcase-count";count.setAttribute("role","status");const filterButtons=[];
 function draw(){grid.replaceChildren();const list=TOOLS.filter(t=>showcaseFilter==="all"||(showcaseFilter==="ready"?evidence(t.id).ready:!evidence(t.id).ready));count.textContent=list.length+"件の道具";filterButtons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.shelfFilter===showcaseFilter)));for(const t of list){const a=link("",url("parts",t.id),"m-card");a.dataset.showcaseTool=t.id;a.append(picture(t),n("strong",t.name),n("small",evidenceText(evidence(t.id))),n("small",CHAPTERS[t.chapter-1]));grid.append(a)}if(!list.length)grid.append(n("p","この条件の道具はありません。"))}
 [["all","すべて"],["ready","調べた道具"],["todo","これから調べる"]].forEach(([id,label])=>{const b=button(label,()=>{showcaseFilter=id;draw()});b.dataset.shelfFilter=id;filterButtons.push(b);filters.append(b)});shelf.append(filters,count,grid);root.append(shelf);draw();
}
// Additional fictional rooms are page-only and do not change the original adventure.
const chamberProgress=new Map();
function chapterPicture(c){const fig=n("figure",undefined,"m-chamber-art"),im=n("img");im.alt="";im.src="./assets/"+c.scene+".webp";im.decoding="async";im.addEventListener("error",()=>{fig.classList.add("m-chamber-missing");im.hidden=true},{once:true});fig.append(im);return fig}
function adventureLink(kind,id,from){
 const q=new URLSearchParams();
 if(kind==="explore"&&byTool.has(id))q.set("explore",id);
 else if(kind==="festival")q.set("festival","1");
 if(CHAMBERS.some(c=>c.id===from)||from==="afterstory")q.set("from",from);
 if(course)q.set("course",course);
 return "./index.html?"+q.toString();
}
function chamberGuide(room,found){
 const plan=chamberRoute(room,found),box=n("div",undefined,"m-chamber-guide"),status=n("p","必要な仲間 "+(room.tools.length-plan.missing)+" / "+room.tools.length,"m-count");status.id="chamber-unlock-count";
 const meter=n("progress");meter.max=room.tools.length;meter.value=room.tools.length-plan.missing;meter.setAttribute("aria-label","必要な仲間との出会い");
 box.append(status,meter);
 const slots=n("div",undefined,"m-chamber-companions");
 for(const id of room.tools){const known=found.has(id),slot=n("div",undefined,"m-chamber-companion");slot.dataset.chamberCompanion=known?"found":"unknown";slot.append(questPortrait({known,q:{speaker:id}}),n("strong",known?byTool.get(id).name+"の仲間":"まだ出会っていない仲間"),n("small",known?"✓ 出会ったよ":"冒険で探そう"));slots.append(slot)}
 box.append(slots);
 if(plan.missing){const t=byTool.get(plan.target),a=link(plan.prerequisite?CHAPTERS[t.chapter-1]+"の冒険を続ける →":"必要な仲間の探索場所へ →",adventureLink("explore",plan.target,room.id),"m-primary");a.id="chamber-explore-next";box.append(n("p",plan.prerequisite?"まず前の章の記憶をそろえよう。元の冒険の章解放ルールは変わりません。":"次の探索場所から、必要な仲間の記憶を探そう。姿と名前は出会うまでひみつ。"),a)}
 return box;
}
function renderChambers(){
 root.append(n("h1","仲間の力・記憶の小部屋"),n("p","出会った仲間の力を使って、四つの小部屋のなぞを解こう。通常の探索や完全収集とは別の、創作の追加冒険です。ページを読み直すと、この小部屋の進み具合は最初からになります。"));
 const found=recoveredSpirits(),room=CHAMBERS.find(c=>c.id===query.get("room"));
 if(!room){const panel=section("小部屋をえらぶ"),grid=n("div",undefined,"m-mission-grid");for(const c of CHAMBERS){const ready=chamberReady(c,found),a=link("",url("chambers",c.id,"room"),"m-card");a.dataset.chamber=c.id;a.dataset.unlocked=String(ready);a.append(chapterPicture(c),n("strong",ready?c.title:"なぞの小部屋"),n("small",CHAPTERS[c.chapter-1]),n("small",ready?"仲間がそろったよ →":"必要な仲間 "+(2-chamberRoute(c,found).missing)+" / 2"));grid.append(a)}panel.append(grid,link("元の冒険へ戻る","./index.html","m-primary"));root.append(panel);return}
 const panel=section(chamberReady(room,found)?room.title:"まだ開いていない小部屋");panel.append(link("← 小部屋をえらび直す","./missions.html?mode=chambers"+(course?"&course="+encodeURIComponent(course):"")));
 if(!chamberReady(room,found)){panel.append(chapterPicture(room),chamberGuide(room,found),link("元の冒険へ戻る","./index.html"));root.append(panel);return}
 panel.append(chapterPicture(room),chamberGuide(room,found));const task=n("div",undefined,"m-chamber-task");panel.append(task);root.append(panel);let stage=chamberProgress.get(room.id)||0;
 function draw(focus=false){task.replaceChildren();const title=n("h3",stage===2?"✓ 小部屋の記憶を見つけたよ！":stage===0?"1　仲間の力を選ぶ":"2　道具の工夫を考える");title.id="chamber-stage";title.tabIndex=-1;task.append(title);const meter=n("progress");meter.max=2;meter.value=stage;meter.setAttribute("aria-label","小部屋で解いた段階");task.append(meter);
  if(stage===2){task.append(n("p",room.explanation),n("p","この小部屋のなぞときはページ内の達成です。妖怪や学習の記録は増えません。","m-note"),link("道具を動かして確かめる",action("hands-on",room.tools[room.first]),"m-primary"),link("ほかの小部屋へ","./missions.html?mode=chambers"),button("もう一度",()=>{stage=0;chamberProgress.set(room.id,0);draw(true)}));if(focus)title.focus();return}
  const feedback=n("p",undefined,"m-feedback");feedback.id="chamber-feedback";feedback.setAttribute("role","status");const grid=n("div",undefined,"m-answer-grid");
  const expectedStage=stage;const answer=i=>{if(stage!==expectedStage)return;if(i!==(stage===0?room.first:room.correct)){feedback.textContent="もう一度考えよう。道具がどんな仕事をするか思い出してね。";return}stage++;chamberProgress.set(room.id,stage);draw(true)};
  task.append(n("p",stage===0?room.clue:room.question,"m-mystery-clue"),grid,feedback);
  if(stage===0){room.tools.forEach((id,i)=>{const b=button("",()=>answer(i),"m-card m-chamber-power");b.dataset.chamberChoice=String(i);b.append(questPortrait({known:true,q:{speaker:id}}),n("strong",room.powers[i]),n("small",byTool.get(id).name+"の仲間の力"));grid.append(b)})}
  else room.options.forEach((label,i)=>{const b=button(label,()=>answer(i));b.dataset.chamberChoice=String(i);grid.append(b)});
  if(focus)title.focus()
 }
 draw();
}
function renderAfterstory(){
 root.append(n("h1","祭りのあとに届いた手紙"),n("p","終章のあとに楽しむ創作のお話。道具の記憶を今のくらしへつなげよう。"));
 const snap=adventureSnapshot(),panel=section(snap.festival?"四つの章から届いた手紙":"記憶の祭りのあとで");
 if(!snap.festival){
  const route=finaleRoute(snap.found),guide=n("div",undefined,"m-chamber-guide");
  const totals=[["通常妖怪",snap.found.size,TOOLS.length],["終章の振り返り",snap.reflections,4]];
  totals.forEach(([label,value,max])=>{const p=n("p",label+" "+value+" / "+max,"m-count"),bar=n("progress");bar.value=value;bar.max=max;bar.setAttribute("aria-label",label+"の進み具合");guide.append(p,bar)});
  const next=link(route.kind==="explore"?CHAPTERS[route.chapter-1]+"の探索へ →":"記憶の祭りへ →",adventureLink(route.kind,route.tool,"afterstory"),"m-primary");next.id="afterstory-next";
  panel.append(n("p","四つの章を探検し、記憶の祭りを終えると手紙が読めるよ。"),guide,next,link("元の冒険へ戻る","./index.html"));root.append(panel);return
 }
 const letters=[["clothes","古民家から","服をきれいにする仕事には、今もいろいろな工夫があるよ。家の中で同じ仕事をする道具を見つけてね。"],["rice","農村から","穂からもみを取る仕事、分ける仕事、運ぶ仕事。ごはんの前にはたくさんの工夫がつながっているよ。"],["school","学校から","書いたり計算したりする方法は変わっても、考えたことを表す工夫は続いているよ。"],["sound","商店街から","声や音を届ける道具は、今も形を変えてくらしの中にいるよ。どんな違いがあるか探してみてね。"]];
 const grid=n("div",undefined,"m-mission-grid");for(const [id,title,text] of letters){const m=byMission.get(id),identity=questIdentity(m),card=n("article",undefined,"m-card m-letter");card.dataset.afterstory=id;card.append(questPortrait(identity),n("h3",title),n("p",identity.name+"からの創作の手紙"),n("p",text),link("このテーマを調べる",url("mission",id,"mission"),"m-primary"));grid.append(card)}panel.append(grid,link("記憶の小部屋へ",url("chambers")),link("作品を博物館で見直す",url("showcase")));root.append(panel);
}
// The scenarios are fictional task chains, not a single historical day or a new save format.
let journeyRun={index:0,chosen:false,explained:false,complete:false};
function renderJourneys(){
 root.append(n("h1","章をこえて・くらしの仕事をつなぐ"),n("p","三つの場面に合う道具と、その工夫を考えよう。昔の道具を組み合わせた創作の場面です。時代や地域が同じだったことを示すものではありません。時間制限はなく、進行はこのページ内だけです。"));
 const j=JOURNEYS.find(item=>item.id===query.get("journey"));
 if(!j){const panel=section("どの仕事をつなぐ？"),grid=n("div",undefined,"m-mission-grid");
  for(const journey of JOURNEYS){const a=link("",url("journeys",journey.id,"journey"),"m-card");a.dataset.journey=journey.id;const art=n("div",undefined,"m-journey-art");for(const step of journey.steps)art.append(picture(byTool.get(step.answer)));a.append(art,n("strong",journey.title),n("small",journey.intro),n("small","3場面・道具と理由を考える →"));grid.append(a)}panel.append(grid);root.append(panel);return}
 const panel=section(j.title),task=n("div",undefined,"m-journey-task");panel.append(link("← 特別ミッションをえらび直す",url("journeys")),n("p",j.intro),task);root.append(panel);
 function draw(focus=false){
  task.replaceChildren();const state=journeyRun,title=n("h3",state.complete?"✓ くらしの仕事をつなげたよ！":"場面 "+(state.index+1)+" / "+j.steps.length+"　"+j.steps[state.index].scene);title.id="journey-stage";title.tabIndex=-1;
  const bar=n("progress");bar.max=j.steps.length;bar.value=state.complete?j.steps.length:state.index+Number(state.explained);bar.setAttribute("aria-label","理由まで考えた場面の数");task.append(title,bar);
  const chain=n("div",undefined,"m-journey-chain");j.steps.forEach((step,i)=>{const cell=n("div",undefined,"m-journey-cell"),solved=state.complete||i<state.index||i===state.index&&state.explained;cell.dataset.stage=solved?"done":i===state.index?"current":"todo";cell.append(n("small","場面 "+(i+1)),n("strong",solved?byTool.get(step.answer).name:step.scene),n("small",solved?"✓ 工夫を考えた":"これから調べる"));chain.append(cell)});task.append(chain);
  if(state.complete){task.append(n("p",j.reflect,"m-fact"),n("p","もっと知りたい道具は、着目点の発見や操作模型で調べよう。","m-note"));const grid=n("div",undefined,"m-mission-grid");for(const step of j.steps){const tool=byTool.get(step.answer),card=n("article",undefined,"m-evidence-card");card.append(picture(tool),n("h4",tool.name),link("着目点を調べる",url("parts",tool.id)),link("操作体験へ",action("hands-on",tool.id)));grid.append(card)}task.append(grid,button("もう一度挑戦",()=>{journeyRun={index:0,chosen:false,explained:false,complete:false};draw(true)}),link("別の特別ミッションへ",url("journeys")));if(focus)title.focus();return}
  const step=j.steps[state.index],grid=n("div",undefined,"m-mystery-choices"),reasonGrid=n("div",undefined,"m-answer-grid"),feedback=n("p",undefined,"m-feedback");feedback.id="journey-feedback";feedback.setAttribute("role","status");
  const reasonHeading=n("h4","2　どんな工夫が役立つ？");reasonHeading.id="journey-reason-heading";reasonHeading.tabIndex=-1;
  const explanation=n("div",undefined,"m-journey-reasons");explanation.hidden=!state.chosen;explanation.append(reasonHeading,reasonGrid);
  const next=button(state.index===j.steps.length-1?"振り返りへ":"次の場面へ",()=>{if(!journeyRun.explained)return;if(journeyRun.index===j.steps.length-1)journeyRun.complete=true;else journeyRun={index:journeyRun.index+1,chosen:false,explained:false,complete:false};draw(true)},"m-primary");next.id="journey-next";next.hidden=!state.explained;
  const options=[],reasonButtons=[];
  step.choices.forEach(id=>{const t=byTool.get(id),b=button("",()=>{if(journeyRun.chosen)return;if(id!==step.answer){feedback.textContent="もう一度考えよう。どんな仕事をする場面だったかな？";return}journeyRun.chosen=true;draw(false);document.getElementById("journey-reason-heading")?.focus()},"m-card m-mystery-choice");b.dataset.journeyTool=id;b.disabled=state.chosen;b.setAttribute("aria-pressed",String(state.chosen&&id===step.answer));if(state.chosen&&id===step.answer)b.classList.add("m-mystery-correct");b.append(picture(t),n("strong",t.name));options.push(b);grid.append(b)});
  step.reasons.forEach((text,i)=>{const b=button(text,()=>{if(!journeyRun.chosen||journeyRun.explained)return;if(i!==step.correct){feedback.textContent="もう一度。道具の形と働きをつなげて考えよう。";return}journeyRun.explained=true;draw(false);document.getElementById("journey-next")?.focus()});b.dataset.journeyReason=String(i);b.disabled=state.explained;b.setAttribute("aria-pressed",String(state.explained&&i===step.correct));reasonButtons.push(b);reasonGrid.append(b)});
  if(state.explained)feedback.textContent="✓ "+step.why;else if(state.chosen)feedback.textContent="✓ 道具を選べたね。次は理由を考えよう。";
  task.append(n("h4","1　場面に合う道具を選ぶ"),n("p",step.goal,"m-mystery-clue"),grid,explanation,feedback,next);if(focus)title.focus()
 }
 draw();
}
function sampleUrl(id){const q=new URLSearchParams({mode:"sample"});if(id&&id!=="clothes"&&Object.prototype.hasOwnProperty.call(THEMED_SAMPLES,id))q.set("theme",id);if(course)q.set("course",course);return "./missions.html?"+q.toString()}
function sampleChoices(active){
 const s=section("教材のテーマをえらぶ","m-panel m-no-print"),grid=n("div",undefined,"m-mission-grid");
 const data=[["clothes","衣服の工夫",["wash","iron"]],...Object.entries(THEMED_SAMPLES).map(([id,t])=>[id,t.title,t.tools])];
 for(const [id,title,ids] of data){const a=link("",sampleUrl(id),"m-card");a.dataset.sampleTheme=id;if(id===active)a.setAttribute("aria-current","page");const art=n("div",undefined,"m-journey-art");for(const tool of ids)art.append(picture(byTool.get(tool)));a.append(art,n("strong",title),n("small","先生・児童・家庭用 3枚"));grid.append(a)}s.append(grid);return s;
}
function renderThemedSample(id,theme){
 document.body.classList.add("m-teacher-mode");
 root.append(n("h1","授業・家庭教材の見本（試作）"),n("p","販売中の商品ではありません。無料教材は従来どおり使えます。"),sampleChoices(id));
 const controls=n("div",undefined,"m-actions m-no-print");controls.append(preparedPrintButton("A4で3枚を印刷する"),link("先生・保護者向けへ",url("teacher")),link("このテーマのミッションへ",url("mission",theme.mission,"mission")),link("6テーマの授業実践パック",url("lessonpack")),link("昔と今の比較図鑑",url("atlas")));root.append(controls);
 const pack=n("div",undefined,"m-teacher-pack m-sample-pack m-themed-sample"),p1=section("1　先生用｜"+theme.title,"m-print-sheet"),p2=section("2　児童用｜"+theme.title,"m-print-sheet"),p3=section("3　家庭用｜"+theme.title,"m-print-sheet");
 function images(parent){const row=n("div",undefined,"m-sample-pair m-sample-three");for(const id of theme.tools){const t=byTool.get(id),cell=n("div",undefined,"m-sample-tool");cell.append(picture(t),n("strong",t.name));row.append(cell)}parent.append(row)}
 function lines(parent,title){parent.append(n("h3",title),n("div",undefined,"m-writing-lines"))}
 p1.append(n("p","まなびたね ｜ つくもがみ探検隊　授業支援見本"),n("p","小3社会「市の様子の移り変わり」の生活の道具に関する補助教材。単元全体の代わりではありません。"),n("p","めあて： "+theme.goal));images(p1);
 p1.append(n("h3","45分の展開例"),n("p","5分：道具を予想。10分：形・材料の観察。15分：操作模型と比較。10分：根拠を使った説明。5分：考えを交流。"),n("h3","発問の例"));const q=n("ul");for(const text of theme.questions)q.append(n("li",text));p1.append(q,n("p","見取り：形と役割の関係、共通点・違い、説明の根拠。口頭や指さし、ペア記入も可。速さや収集数で評価しない。"),n("p",theme.safety),n("p","絵は学習用イラスト。参考資料はアプリ内の道具の出典案内を参照。"));
 p2.append(n("p","めあて："+theme.goal));images(p2);for(const field of theme.fields)lines(p2,field);p2.append(n("p","絵・口頭・文章で自分の考えを伝えよう。"));
 p3.append(n("p","10〜15分の親子探究。"+theme.intro),n("p","資料や聞き取りは相手の許可を得て行う。名前・住所・連絡先などは書かない。家に道具がなければ本や資料館で調べよう。"),n("h3","声かけの例"),n("p",theme.voices));for(const field of theme.home)lines(p3,field);
 p3.append(n("h3","おうちの人へ"),n("p",theme.safety+" 家庭・地域で使い方は異なります。聞き取りを強制しないでください。"),n("p","まなびたね ｜ 教材見本・販売前の試作"));
 pack.append(p1,p2,p3);root.append(pack);
}
function renderSample(){
 const selected=query.get("theme");if(Object.prototype.hasOwnProperty.call(THEMED_SAMPLES,selected)){renderThemedSample(selected,THEMED_SAMPLES[selected]);return}
 document.body.classList.add("m-teacher-mode");root.append(n("h1","授業・家庭教材の見本（試作）"),n("p","販売中の商品ではありません。授業や家庭での使い方を確認するための印刷見本です。無料教材は従来どおり使えます。"),sampleChoices("clothes"));
 const controls=n("div",undefined,"m-actions m-no-print");controls.append(preparedPrintButton("A4で3枚を印刷する"),link("先生・保護者向けへ",url("teacher")),link("衣服のミッションへ",url("mission","clothes","mission")),link("6テーマの授業実践パック",url("lessonpack")),link("昔と今の比較図鑑",url("atlas")));root.append(controls);
 const pack=n("div",undefined,"m-teacher-pack m-sample-pack"),p1=section("1　先生用｜衣服の工夫を考える授業","m-print-sheet"),p2=section("2　児童用｜道具の調査カード","m-print-sheet"),p3=section("3　家庭用｜くらしの小さな聞き取り","m-print-sheet");
 function pair(parent){const row=n("div",undefined,"m-sample-pair");for(const id of ["wash","iron"]){const t=byTool.get(id),cell=n("div",undefined,"m-sample-tool");cell.append(picture(t),n("strong",t.name));row.append(cell)}parent.append(row)}
 function lines(parent,title){parent.append(n("h3",title),n("div",undefined,"m-writing-lines"))}
 p1.append(n("p","まなびたね ｜ つくもがみ探検隊　授業支援見本"),n("p","小3社会「市の様子の移り変わり」の生活の道具に関する補助教材。単元全体を代替しません。"));pair(p1);
 p1.append(n("h3","45分の展開例"),n("p","5分：絵を見て何の道具か予想。10分：形や材料に注目。15分：操作模型と昔・今の比較。10分：根拠を使った説明。5分：共有と次の問い。"),n("h3","発問と見取り"),n("p","「ギザギザと平らな底は何のため？」「二つの道具の仕事はどこが違う？」「今も続いている仕事は？」"),n("p","見取りの観点例：形と役割を結びつけているか、同じ点と違う点を説明できるか、根拠を示せるか。口頭・指さし・ペア記入も可。操作の速さだけで判断しない。"),n("p","絵は学習用イラスト。実物の炭火・熱い金属の操作は求めません。出典はアプリ内の道具の参考資料を参照。"));
 p2.append(n("p","めあて：昔の道具の形と仕事をつなげて考えよう。"));pair(p2);for(const title of ["洗濯板で見つけた形や工夫","炭火アイロンで見つけた形や工夫","今の道具と同じ仕事・変わったところ","何を見てそう考えた？"])lines(p2,title);
 p2.append(n("p","見つけたことを自分の言葉で書こう。絵や口頭で伝えてもよいよ。"));
 p3.append(n("p","10〜15分の活動例。名前・住所・連絡先は書かない。聞き取りは相手の許可を得る。家に昔の道具がなければ本や資料館で調べよう。"),n("h3","声かけの例"),n("p","「昔と今で同じ仕事は何？」「どんな形が役に立ったのかな？」「家庭や地域によって違うところはあるかな？」"));
 for(const title of ["調べた資料・見つけたこと","今も続いている工夫","まだ分からないこと・次に確かめたいこと"])lines(p3,title);
 p3.append(n("h3","おうちの人へ"),n("p","実物の火・刃・古い電気器具・回転部に触れる必要はありません。地域や時代で使い方は異なります。聞き取りを強制せず、安全に調べましょう。"),n("p","まなびたね ｜ 教材見本・販売前の試作"));
 pack.append(p1,p2,p3);root.append(pack);
}
// Printable previews never call save(), mark(), or any completion API.
function previewLink(mode,parameter,value){const q=new URLSearchParams({mode});if(value)q.set(parameter,value);const activeCourse=course||(query.get("mode")==="classroom"?"grade3-life-tools":"");if(activeCourse)q.set("course",activeCourse);return "./missions.html?"+q.toString()}
// rc.116: only inspect images inside the selected printable sheets, not the menu.
function printImageState(){
 const images=[...root.querySelectorAll(".m-print-sheet img")];
 return {total:images.length,pending:images.filter(im=>!im.complete).length,missing:images.filter(im=>im.complete&&(!im.naturalWidth||im.hidden)).length}
}
function preparedPrintButton(label){
 const b=button(label,()=>{const state=printImageState();if(!state.pending&&!state.missing)window.print()},"m-primary");
 b.dataset.preparedPrint="true";return b
}
function initPrintReadiness(){
 const print=root.querySelector("[data-prepared-print]");if(!print)return;
 const status=n("p",undefined,"m-print-readiness"),info=n("p","印刷画面で用紙をA4に設定し、余白・ページ数・文字の切れを確認してください。紙やプリンターによって見え方は異なります。","m-note m-no-print");
 status.id="print-readiness";status.setAttribute("role","status");status.classList.add("m-no-print");
 const fallback=button("絵が欠けた状態で印刷する",()=>{const s=printImageState();if(!s.pending&&s.missing)window.print()});
 fallback.id="print-without-images";fallback.classList.add("m-no-print");fallback.hidden=true;
 print.after(status,info,fallback);
 function refresh(){
  const s=printImageState();print.disabled=!!(s.pending||s.missing);fallback.hidden=!!s.pending||!s.missing;
  if(s.pending){status.dataset.state="loading";status.textContent="印刷用の絵を読み込み中："+(s.total-s.pending-s.missing)+" / "+s.total+"。"}
  else if(s.missing){status.dataset.state="missing";status.textContent=s.missing+"か所の絵を表示できません。通信やオフライン準備を確認して再読み込みしてください。絵が欠けたまま印刷する場合は別のボタンを選んでください。"}
  else{status.dataset.state="ready";status.textContent=s.total?"印刷用の絵を確認しました（"+s.total+"か所）。A4で印刷できます。":"印刷用のページを表示しました。A4で印刷できます。"}
 }
 for(const im of root.querySelectorAll(".m-print-sheet img")){im.loading="eager";im.addEventListener("load",refresh);im.addEventListener("error",refresh)}
 refresh();
}
function previewControls(mode,count){
 const tools=n("div",undefined,"m-actions m-no-print");const print=preparedPrintButton("A4 "+count+"ページを印刷する");print.id="preview-print";tools.append(print,link("先生・保護者へ",previewLink("teacher")),link(mode==="atlas"?"授業実践パックへ":"比較図鑑へ",previewLink(mode==="atlas"?"lessonpack":"atlas")));return tools
}
function previewSheet(title,kind,index,total){
 const page=section(title,"m-print-sheet m-product-sheet "+kind);page.dataset.previewPage=String(index+1);page.append(n("p","まなびたね ｜ つくもがみ探検隊　教材見本　"+(index+1)+" / "+total,"m-product-running"));return page
}
function previewSource(t){
 const box=n("div",undefined,"m-product-source");box.append(n("span","参考資料："),link(t.source,t.source,"m-source-url"),n("p",t.sourceNote));return box
}
function lessonImages(m){const row=n("div",undefined,"m-product-tools");for(const id of m.tools){const t=byTool.get(id),cell=n("div",undefined,"m-product-tool");cell.append(picture(t),n("strong",t.name));row.append(cell)}return row}
function renderLessonPack(){
 document.body.classList.add("m-teacher-mode");const selected=Object.prototype.hasOwnProperty.call(LESSON_PLANS,query.get("theme"))?query.get("theme"):"",themes=lessonThemes(selected),total=themes.length*2;
 root.append(n("h1","6テーマの授業実践パック"),n("p","小3社会の生活の道具・くらしの変化を中心とした補助教材。先生用の45分案と児童用ワークを組み合わせた、販売前の印刷見本です。"));
 const picker=section("使いたい授業をえらぶ","m-panel m-no-print"),choices=n("div",undefined,"m-filter");for(const m of [{id:"",title:"全6テーマ"},...MISSIONS]){const a=link(m.title,previewLink("lessonpack","theme",m.id));if(m.id===selected)a.setAttribute("aria-current","page");choices.append(a)}picker.append(choices,n("p","選んだテーマだけを印刷できます。児童の名前や記録はこの画面に入力しません。","m-note"));root.append(picker,previewControls("lessonpack",total));
 const pack=n("div",undefined,"m-teacher-pack m-product-pack");
 for(const m of themes){const v=LESSON_PLANS[m.id],i=pack.children.length,teacher=previewSheet("先生用｜"+m.title,"m-lesson-teacher",i,total),child=previewSheet("児童用｜"+m.title,"m-lesson-child",i+1,total);teacher.dataset.lessonPage=m.id+"-teacher";child.dataset.lessonPage=m.id+"-child";
  teacher.append(n("p","めあて："+v.goal,"m-product-goal"),lessonImages(m),n("h3","45分の展開例"));
  const table=n("table"),tbody=n("tbody");for(const [time,activity,detail] of [["5分","導入",v.intro],["10分","観察",v.look],["15分","操作・比較",v.operate],["10分","まとめ",v.question+" 自分のことばで説明する。"],["5分","交流・発展",v.extension]]){const tr=n("tr");for(const [j,text] of [time,activity,detail].entries()){const td=n(j===0?"th":"td",text);if(j===0)td.scope="row";tr.append(td)}tbody.append(tr)}table.append(tbody);
  teacher.append(table,n("h3","説明の例（唯一の正解ではありません）"),n("p",v.example),n("p","見取り：形や動きと仕事を結びつける、共通点と相違点を伝える、絵・模型・資料の根拠を示す。口頭、指さし、ペアでの記入も可。"),n("p","火・刃・回転部・古い電気器具の実操作は求めません。絵は学習用イラスト。地域や時代によって使用方法は異なります。"),link("このテーマの総合ミッションを開く",url("mission",m.id,"mission"),"m-product-online m-no-print"));
  child.append(n("p","めあて：道具の形と仕事をつなげて考えよう。","m-product-goal"),lessonImages(m),n("h3","1　どんな仕事をする道具かな？"));
  const work=n("div",undefined,"m-lesson-work");for(const id of m.tools){const item=n("div",undefined,"m-lesson-write");item.append(n("strong",byTool.get(id).name),n("div",undefined,"m-writing-lines"));work.append(item)}child.append(work,n("h3","2　くらべて考えよう"),n("p",v.question),n("div",undefined,"m-writing-lines m-lesson-lines"),n("h3","3　どんな絵・動き・資料から分かった？"),n("div",undefined,"m-writing-lines m-lesson-lines"),n("h3","4　もっと調べたいこと"),n("div",undefined,"m-writing-lines"),n("p","絵やことばで書こう。友だちに説明してもよいよ。"));
  pack.append(teacher,child)
 }
 root.append(pack);
}
function atlasImage(t,era){
 if(era==="old")return picture(t);
 const label=ATLAS_MODERN[t.id];if(!label){const f=n("figure",undefined,"m-picture m-atlas-text");f.append(n("strong","電卓"),n("small","画像なし・操作模型で比較"));return f}
 const f=n("figure",undefined,"m-picture"),im=n("img"),fallback=n("span",label+"の絵を表示できません","m-fallback");im.alt=label+"の学習用イラスト";im.src="./assets/modern-"+t.id+".webp";im.decoding="async";im.addEventListener("error",()=>{im.hidden=true;fallback.hidden=false},{once:true});fallback.hidden=true;f.append(im,fallback);return f
}
function atlasCard(t){
 const card=n("article",undefined,"m-atlas-card");card.dataset.atlasTool=t.id;const heading=n("div",undefined,"m-atlas-heading");heading.append(n("h3",t.name),n("small",CHAPTERS[t.chapter-1]));card.append(heading);
 const row=n("div",undefined,"m-atlas-row"),images=n("div",undefined,"m-atlas-images");
 for(const [era,title,label] of [["old","昔の道具",t.name],["now","今の一例",ATLAS_MODERN[t.id]||t.now]]){const cell=n("div",undefined,"m-atlas-image");cell.dataset.atlasEra=era;cell.append(n("strong",title),atlasImage(t,era),n("span",label));images.append(cell)}
 const text=n("div",undefined,"m-atlas-copy");text.append(n("h4","仕事・使い方"),n("p",t.desc),n("h4","形の工夫に注目"),n("p",t.parts.map(x=>x.label).join(" ・ ")),n("h4","今とのくらべ方"),n("p",t.change));row.append(images,text);card.append(row,previewSource(t),link("着目点を発見する",url("parts",t.id),"m-product-online m-no-print"));return card
}
function renderAtlas(){
 document.body.classList.add("m-teacher-mode");const group=["1","2","3","4"].includes(query.get("group"))?query.get("group"):"",pages=atlasPages(group);
 root.append(n("h1","昔と今の道具 比較図鑑"),n("p","昔の道具24種類と今の道具の一例をくらべる、販売前の編集・印刷見本です。絵は既存の学習用イラストで、実物写真や厳密な構造図ではありません。"));
 const picker=section("調べたい章をえらぶ","m-panel m-no-print"),choices=n("div",undefined,"m-filter");for(const [j,title] of ["全24道具",...CHAPTERS].entries()){const id=j?String(j):"",a=link(title,previewLink("atlas","group",id));if(group===id)a.setAttribute("aria-current","page");choices.append(a)}picker.append(choices,n("p","昔の道具が今も使われることがあります。今の例は一つの比較例で、すべての地域で同じように置き換わったという意味ではありません。","m-note"));root.append(picker,previewControls("atlas",pages.length));
 const pack=n("div",undefined,"m-teacher-pack m-product-pack");pages.forEach((items,i)=>{const sheet=previewSheet("昔と今の道具｜比較プレート","m-atlas-sheet",i,pages.length);sheet.append(n("p","今の道具は一例。昔の道具も今なお使われることがあります。絵は学習用イラスト。","m-atlas-disclaimer"));for(const t of items)sheet.append(atlasCard(t));pack.append(sheet)});root.append(pack);
}
function cardPlayUrl(activity,group){
 const q=new URLSearchParams({mode:"cardplay"});if(["collection","quiz","team","duel","coop","classroom"].includes(activity))q.set("play",activity);
 if(group==="shuffle"||Number.isInteger(group)&&group>0)q.set("round",String(group));if(course)q.set("course",course);
 return "./missions.html?"+q.toString();
}
function renderCardDuel(){
 const panel=section("ふたりで妖怪対戦");
 panel.append(n("p","親子や友達と1台の端末で遊ぼう。27問から10問を選び、Aさん・Bさんが交互に5問ずつ答えるよ。"),n("p","紙のカードがあれば正体をかくして選ぼう。なくても声で答えられるよ。答えを開いて二人で確認しよう。時間制限はありません。点数はこの画面だけで、保存されません。","m-note"));
 const task=n("div",undefined,"m-cardplay-task");panel.append(task);root.append(panel);
 const names=["Aさん","Bさん"];
 let items=[],scores=[0,0],turns=[0,0],index=0,first=0,phase="setup";
 function start(){
  items=drawCards(CARD_SET,10);scores=[0,0];turns=[0,0];index=0;phase="question";draw(true);
 }
 function draw(focus=false){
  task.replaceChildren();
  const player=(first+index)%2;
  const title=n("h3",phase==="setup"?"どちらから始める？":phase==="done"?"✓ ふたりで10問に挑戦したね！":(index+1)+" / 10　"+names[player]+"の番");
  title.id="cardduel-stage";title.tabIndex=-1;task.append(title);
  if(phase==="setup"){
   const choices=n("div",undefined,"m-cardplay-judge");
   names.forEach((name,i)=>{const b=button(name+"から始める",()=>{if(phase!=="setup")return;first=i;start()},"m-primary");b.dataset.cardduelStart=String(i);choices.append(b)});
   task.append(choices);if(focus)title.focus();return
  }
  const scoreGrid=n("div",undefined,"m-cardduel-scores");
  names.forEach((name,i)=>{const box=n("div",undefined,"m-cardduel-score");box.dataset.cardduelPlayer=String(i);if(phase!=="done"&&player===i)box.dataset.active="true";box.append(n("strong",name),n("span",scores[i]+" / 5 点"),n("small","答え合わせ "+turns[i]+" / 5 問"));scoreGrid.append(box)});
  const progress=n("progress");progress.max=10;progress.value=turns[0]+turns[1];progress.setAttribute("aria-label","答え合わせした問題数");task.append(scoreGrid,progress);
  if(phase==="done"){
   const result=n("p",scores[0]===scores[1]?"引き分け！ 二人ともおつかれさま。":names[scores[0]>scores[1]?0:1]+"が今回の勝ち！ 二人ともおつかれさま。","m-cardplay-answer");result.id="cardduel-result";task.append(result,n("p","知らなかった道具も、次の探検で調べてみよう。","m-note"));
   const again=button("もう一度遊ぶ",()=>{if(phase!=="done")return;phase="setup";draw(true)},"m-primary");again.id="cardduel-again";task.append(again,link("記憶コレクションへ",cardPlayUrl("collection")));
   if(focus)title.focus();return
  }
  const item=items[index];const prompt=n("p",item.clue,"m-cardplay-prompt");task.append(prompt,n("p",names[player]+"が道具の名前を答えよう。相手は答え合わせを手伝ってね。","m-note"));
  if(phase==="question"){
   const reveal=button("答えを見る",()=>{if(phase!=="question")return;phase="answer";draw(true)},"m-primary");reveal.id="cardduel-reveal";task.append(reveal);
  }else{
   const answer=n("div",undefined,"m-cardplay-answer");answer.id="cardduel-answer";answer.append(n("h4","正体"),n("p",item.tool),n("small","カード番号："+item.number));task.append(answer);
   if(phase==="answer"){
    const judge=n("div",undefined,"m-cardplay-judge");
    for(const [id,label,point] of [["yes","正体が分かった",1],["pass","次に覚えよう",0]]){
     const b=button(label,()=>{if(phase!=="answer")return;scores[player]+=point;turns[player]++;phase="judged";draw(true)});b.dataset.cardduelJudge=id;judge.append(b);
    }
    task.append(judge);
   }else{
    const next=button(index===items.length-1?"結果を見る":names[1-player]+"に交代 →",()=>{if(phase!=="judged")return;if(index===items.length-1){phase="done"}else{index++;phase="question"}draw(true)},"m-primary");next.id="cardduel-next";task.append(next);
   }
  }
  if(focus)title.focus();
 }
 draw();
}
function renderCardCoop(){
 const panel=section("みんなで協力ミッション");
 panel.append(n("p","2〜4人でも、ひとりでも遊べるよ。仕事を分担して、どの道具が役立つか話し合おう。紙の妖怪カードがあれば同じ番号のカードを机に並べてね。"),n("p","この遊びでは道具の名前と絵を使います。場面は学習用の創作で、同じ時代・地域にすべての道具があったという意味ではありません。実物で火・刃・機械を使う活動ではありません。","m-note"));
 const task=n("div",undefined,"m-cardplay-task");panel.append(task);root.append(panel);
 let index=0,active=0,selected=[],hinted=[],checked=null,phase="setup";
 function init(){
  const m=CARD_COOP[index];active=0;selected=m.jobs.map(()=>null);hinted=m.jobs.map(()=>false);checked=null;phase="select";draw("heading");
 }
 function draw(focus){
  task.replaceChildren();
  const m=CARD_COOP[index];
  const title=n("h3",phase==="setup"?"6つのくらしを助けよう":phase==="done"?"✓ 6つの協力ミッションを達成！":(index+1)+" / "+CARD_COOP.length+"　"+m.title);title.id="cardcoop-stage";title.tabIndex=-1;task.append(title);
  const progress=n("progress");progress.max=CARD_COOP.length;progress.value=phase==="done"?CARD_COOP.length:index+(phase==="solved"?1:0);progress.setAttribute("aria-label","解決したミッション数");task.append(progress);
  if(phase==="setup"){
   task.append(n("p","仕事ごとに道具を1枚選び、どうして役立つかを仲間に説明しよう。間違えても何度でも選び直せるよ。"));
   const start=button("協力ミッションを始める",()=>{if(phase!=="setup")return;index=0;init()},"m-primary");start.id="cardcoop-start";task.append(start);
  }else if(phase==="done"){
   task.append(n("p","道具の形や働きについて、みんなで説明できたかな？","m-note"));
   const again=button("もう一度遊ぶ",()=>{if(phase!=="done")return;index=0;phase="setup";draw("heading")},"m-primary");again.id="cardcoop-again";task.append(again,link("記憶コレクションへ",cardPlayUrl("collection")));
  }else{
   task.append(n("p",m.story,"m-cardplay-prompt"));
   const roles=n("div",undefined,"m-cardcoop-roles");roles.setAttribute("role","group");roles.setAttribute("aria-label","担当する仕事");
   m.jobs.forEach((job,i)=>{
    const chosen=CARD_SET.find(c=>c.id===selected[i]),b=button("",()=>{if(phase!=="select")return;active=i;draw("role")},"m-cardcoop-role");
    b.dataset.cardcoopRole=String(i);b.setAttribute("aria-pressed",String(i===active));b.disabled=phase==="solved";
    b.append(n("strong",(i+1)+"．"+job.label),n("span",chosen?chosen.number+" "+chosen.tool:"道具を選ぶ"),n("small",checked?checked[i]?"✓ 仕事に合っている":"もう一度考えよう":i===active&&phase==="select"?"選択中":""));
    roles.append(b)
   });task.append(roles);
   if(phase==="solved"){
    const result=n("div",undefined,"m-cardplay-answer");result.id="cardcoop-result";result.append(n("h4","✓ みんなで解決！"),n("p","選んだ道具がどんな働きをするか、順番に説明しよう。"));
    m.jobs.forEach((job,i)=>{const card=CARD_SET.find(c=>c.id===selected[i]);result.append(n("p",job.label+"： "+card.tool+" — "+card.clue))});task.append(result);
    const next=button(index===CARD_COOP.length-1?"振り返りへ":"次のミッションへ →",()=>{if(phase!=="solved")return;if(index===CARD_COOP.length-1){phase="done";draw("heading")}else{index++;init()}},"m-primary");next.id="cardcoop-next";task.append(next);
   }else{
    task.append(n("p","選択中の仕事： "+m.jobs[active].label,"m-count"));
    const choices=n("div",undefined,"m-cardcoop-choices");choices.setAttribute("role","group");choices.setAttribute("aria-label","道具カード");
    for(const id of m.pool){
     const c=CARD_SET.find(x=>x.id===id),owner=selected.indexOf(id),b=button("",()=>{if(phase!=="select")return;if(selected.includes(id)&&selected[active]!==id)return;selected[active]=selected[active]===id?null:id;checked=null;draw("card:"+id)},"m-cardcoop-choice");
     b.dataset.cardcoopChoice=id;b.setAttribute("aria-pressed",String(owner===active));b.disabled=owner!==-1&&owner!==active;
     const img=n("img");img.src="./assets/tool-"+id+".webp";img.alt="";img.decoding="async";img.addEventListener("error",()=>{img.hidden=true},{once:true});
     b.append(img,n("small",c.number),n("strong",c.tool),n("span",owner===active?"✓ 選択済み":owner!==-1?"仕事 "+(owner+1)+" で使用中":""));choices.append(b);
    }task.append(choices);
    const hint=button(hinted[active]?"ヒントをとじる":"ヒントを見る",()=>{if(phase!=="select")return;hinted[active]=!hinted[active];draw("hint")});hint.id="cardcoop-hint";hint.setAttribute("aria-expanded",String(hinted[active]));task.append(hint);
    if(hinted[active]){const h=n("p",m.jobs[active].hint,"m-note");h.id="cardcoop-hint-text";task.append(h)}
    const status=n("p",checked?"もう一度考えよう。仕事に合ったカードに選び直してね。":"道具を選んだ仕事 "+selected.filter(Boolean).length+" / "+m.jobs.length,"m-note");status.id="cardcoop-status";status.setAttribute("role","status");task.append(status);
    const check=button("みんなで答え合わせ",()=>{if(phase!=="select")return;const result=coopCheck(m,selected);if(!result.ready)return;checked=result.correct;if(checked.every(Boolean))phase="solved";draw("heading")},"m-primary");check.id="cardcoop-check";check.disabled=selected.some(id=>!id);task.append(check);
   }
  }
  if(focus){
   const target=focus==="role"?task.querySelector('[data-cardcoop-role="'+active+'"]'):focus==="hint"?task.querySelector("#cardcoop-hint"):focus.startsWith("card:")?task.querySelector('[data-cardcoop-choice="'+focus.slice(5)+'"]'):title;
   (target||title).focus();
  }
 }
 draw();
}
// rc.126: teacher-led display; no student inputs, scoring or synchronization.
function renderCardClassroom(){
 const panel=section("先生のカード授業","m-panel m-cardclass");
 panel.append(n("p","小3社会の生活の道具を扱う補助教材。グループで道具を選び、形や働きを根拠に理由を発表しよう。紙カードがなくても使えます。","m-cardclass-intro"));
 const controls=n("div",undefined,"m-cardclass-controls"),project=button("投影表示にする",()=>{
  projected=!projected;document.body.classList.toggle("m-cardclass-project",projected);project.textContent=projected?"通常表示に戻る":"投影表示にする";project.setAttribute("aria-pressed",String(projected));
 });project.id="cardclass-project";project.setAttribute("aria-pressed","false");controls.append(project);panel.append(controls);
 const chooser=n("div",undefined,"m-cardclass-scenes");chooser.setAttribute("role","group");chooser.setAttribute("aria-label","授業のテーマ");panel.append(chooser);
 const task=n("div",undefined,"m-cardclass-board");panel.append(task);
 panel.append(n("p","授業の目安：1場面につき予想・話し合い・答え合わせで5〜8分。時間制限や得点は設けません。場面は学習用の創作です。実物の火・刃・機械の操作は行いません。氏名・回答・発表の記録を収集しません。","m-note"),link("授業スタート画面へ",classroomUrl()),link("授業前のオフライン準備",url("offline")));
 root.append(panel);
 let index=0,stage="think",showCards=false,projected=false;
 function select(i){
  if(!Number.isInteger(i)||i<0||i>=CARD_COOP.length)return;
  index=i;stage="think";showCards=false;draw("heading");
 }
 const sceneButtons=CARD_COOP.map((m,i)=>{
  const b=button((i+1)+"．"+m.title,()=>select(i));b.dataset.cardclassScene=m.id;chooser.append(b);return b;
 });
 function draw(focus){
  task.replaceChildren();const m=CARD_COOP[index];
  sceneButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(index===i)));
  const title=n("h3",(index+1)+" / "+CARD_COOP.length+"　"+m.title);title.id="cardclass-stage";title.tabIndex=-1;task.append(title);
  const phases=n("div",undefined,"m-cardclass-phases");phases.setAttribute("aria-label","授業の進め方");
  for(const [id,label] of [["think","1 予想する"],["share","2 理由を発表する"],["answer","3 答え合わせ"]]){
   const chip=n("span",label);chip.dataset.cardclassPhase=id;if(id===stage)chip.setAttribute("aria-current","step");phases.append(chip)
  }task.append(phases,n("p",m.story,"m-cardclass-prompt"));
  const jobs=n("ol",undefined,"m-cardclass-jobs");
  m.jobs.forEach((job,i)=>{const li=n("li",job.label);li.dataset.cardclassJob=String(i);jobs.append(li)});task.append(jobs);
  if(stage==="think"){
   task.append(n("p","グループで相談し、仕事ごとに道具を1つ選ぼう。紙カードを使う人は番号を確かめよう。","m-cardclass-instruction"));
  }else if(stage==="share"){
   task.append(n("p","「わたしたちは〇〇を選びました。理由は、形や働きが△△だからです。」","m-cardclass-instruction"),n("p","違う考えも聞こう。昔と今の道具は、どんなところが似ているかな？","m-cardclass-instruction"));
  }
  if(stage!=="answer"){
   const toggle=button(showCards?"候補カードをかくす":"候補カードを見る（紙カードがないとき）",()=>{if(stage==="answer")return;showCards=!showCards;draw("cards")});toggle.id="cardclass-cards";toggle.setAttribute("aria-expanded",String(showCards));task.append(toggle);
   if(showCards){
    const grid=n("div",undefined,"m-cardclass-candidates");grid.id="cardclass-candidates";
    for(const id of m.pool){
     const c=CARD_SET.find(x=>x.id===id),item=n("article",undefined,"m-cardclass-candidate");item.dataset.cardclassCandidate=id;
     item.append(picture(byTool.get(id)),n("small",c.number),n("strong",c.tool));grid.append(item)
    }task.append(grid);
   }
   const next=button(stage==="think"?"理由を発表する →":"答え合わせを表示する →",()=>{if(stage==="answer")return;stage=stage==="think"?"share":"answer";showCards=false;draw("heading")},"m-primary");next.id="cardclass-advance";task.append(next);
  }else{
   const answer=n("section",undefined,"m-cardclass-answer");answer.id="cardclass-answer";answer.append(n("h4","道具と働きの例"));
   for(const [i,job] of m.jobs.entries()){
    const row=n("div",undefined,"m-cardclass-answer-job");row.dataset.cardclassAnswerJob=String(i);row.append(n("strong",job.label));
    for(const id of job.ids){
     const c=CARD_SET.find(x=>x.id===id);row.append(n("p",c.number+" "+c.tool+" — "+c.clue))
    }answer.append(row)
   }answer.append(n("p","ほかの道具を選んだグループの理由も聞こう。道具がどの仕事に役立つか、形や働きから説明できたかな？"));task.append(answer);
   const again=button("答えをかくしてもう一度考える",()=>select(index));again.id="cardclass-rethink";task.append(again);
  }
  const navigation=n("div",undefined,"m-cardclass-controls");
  const prev=button("← 前の場面",()=>select(index-1));prev.id="cardclass-prev";prev.disabled=index===0;
  const next=button("次の場面 →",()=>select(index+1));next.id="cardclass-next";next.disabled=index===CARD_COOP.length-1;
  navigation.append(prev,next);task.append(navigation);
  if(focus)(focus==="cards"?task.querySelector("#cardclass-cards")||title:title).focus();
 }
 draw();
}
function renderCardPlay(){
 root.append(n("h1","妖怪カードで遊ぼう"),n("p","集めた妖怪の記憶を見直したり、道具のなぞや仕事のミッションに挑戦したりしよう。印刷カードがあれば一緒に使えます。カードを持っていなくても、無料で遊べるよ。"));
 const nav=n("nav",undefined,"m-cardplay-nav");nav.setAttribute("aria-label","遊び方");
 const kind=["collection","quiz","team","duel","coop","classroom"].includes(query.get("play"))?query.get("play"):"collection";
 for(const [id,label,detail] of [["collection","記憶コレクション","27体の発見番号"],["quiz","くらしの記憶クイズ","1〜5問ずつ交代"],["team","仲間の力でミッション","道具を選んで説明"],["duel","ふたりで妖怪対戦","交互に5問ずつ"],["coop","みんなで協力ミッション","仕事ごとにカードを選ぶ"],["classroom","先生のカード授業","大型モニターで話し合う"]]){
  const a=link("",cardPlayUrl(id),"m-card");a.dataset.cardplay=id;if(kind===id)a.setAttribute("aria-current","page");a.append(n("strong",label),n("small",detail));nav.append(a)
 }
 root.append(nav);
 if(kind==="collection"){
  let record={status:"unavailable",found:new Set()};try{record=readCardCollection(localStorage.getItem("tsukumogami:v1"))}catch{}
  const found=record.found,panel=section("記憶コレクション");
  if(!["ok","missing"].includes(record.status)){
   const count=n("p","発見数を確認できません","m-count");count.id="cardplay-count";
   const messages={unavailable:"端末の保存機能にアクセスできません。",oversize:"大きすぎる記録のため、読み込めません。",unsupported:"この版では読み取れない記録があります。",invalid:"以前の記録を読み取れませんでした。"};
   const warning=n("p",messages[record.status]+" 元の記録は変更していません。未発見と決めつけず、発見数やカードの状態は表示しません。","m-note");warning.id="cardplay-record-warning";warning.setAttribute("role","status");
   const retry=button("記録をもう一度確認する",()=>location.reload(),"m-primary");retry.id="cardplay-record-retry";
   panel.append(count,warning,retry,n("p","ほかのカード遊びはそのまま使えます。探検隊の設定から元の記録の保存方法を確認できます。","m-note"),link("探検隊へ","./index.html"));root.append(panel);return
  }
  const count=n("p",found.size+" / 27 体 発見","m-count");count.id="cardplay-count";const progress=n("progress");progress.max=27;progress.value=found.size;progress.setAttribute("aria-label","発見した妖怪の数");panel.append(count,progress,n("p","M-01〜M-24は通常妖怪、R-25〜R-27は特別レア。紙のカードにある番号と合わせて探してみよう。表示はゲームの発見記録で、印刷・所持の記録ではないよ。","m-note"));
  for(const [id,title] of [[1,CHAPTERS[0]],[2,CHAPTERS[1]],[3,CHAPTERS[2]],[4,CHAPTERS[3]],[0,"特別レア"]]){
   const items=CARD_SET.filter(c=>id===0?c.rare:!c.rare&&c.chapter===id),grid=n("div",undefined,"m-cardplay-grid");panel.append(n("h3",title+"　"+items.filter(c=>found.has(c.id)).length+" / "+items.length));
   for(const c of items){const seen=found.has(c.id),tile=n("article",undefined,"m-cardplay-tile");tile.dataset.cardNumber=c.number;tile.dataset.found=String(seen);
    tile.append(n("small",c.number),n("strong",seen?c.name:"？"),n("span",seen?"✓ 発見したよ":"まだ出会っていない"));
    if(seen&&!c.rare)tile.append(link("記憶を読む →","./index.html?album="+encodeURIComponent(c.id)));
    grid.append(tile)
   }
   panel.append(grid)
  }
  panel.append(link("冒険へ出る","./index.html","m-primary"),n("p","レア妖怪は隠し通路で出会えるよ。未発見の名前と姿は表示しません。","m-note"));root.append(panel);return
 }
 if(kind==="duel"){renderCardDuel();return}
 if(kind==="coop"){renderCardCoop();return}
 if(kind==="classroom"){renderCardClassroom();return}
 const round=cardRound(kind,query.get("round")),quiz=kind==="quiz",panel=section(quiz?"くらしの記憶クイズ":"仲間の力でミッション"),picker=n("div",undefined,"m-cardplay-rounds");
 for(let j=1;j<=round.total;j++){const a=link("セット "+j,cardPlayUrl(kind,j));a.dataset.cardplaySet=String(j);if(round.group===j)a.setAttribute("aria-current","page");picker.append(a)}
 const randomLink=link("おまかせ5問",cardPlayUrl(kind,"shuffle"));randomLink.dataset.cardplaySet="shuffle";if(round.group==="shuffle")randomLink.setAttribute("aria-current","page");picker.append(randomLink);
 panel.append(n("p",quiz?"出題する人と答える人を決めよう。印刷カードを使うときは正体をかくしてね。答えを見ずに考えてから、答え合わせをしよう。":"手元のカードから仕事に役立つ道具を選び、理由を話そう。カードがなければ知っている道具を思い出そう。答えの例は一つの考え方だよ。"),picker,n("p",round.group==="shuffle"?"全"+(quiz?CARD_SET.length:CARD_TASKS.length)+"問から重複しない5問を出題。終わったら新しい組み合わせを選べるよ。":"セット番号で順番に学ぶか、おまかせ5問を選ぼう。","m-note"),n("p","点数は自分たちで確認する目安。速さを競う必要はなく、点数や選択は保存されません。","m-note"));
 const task=n("div",undefined,"m-cardplay-task");panel.append(task);root.append(panel);
 let index=0,score=0,revealed=false,judged=false,complete=false,reviewing=false;
 let originalItems=round.items.slice(),activeItems=originalItems.slice(),missed=[];
 function startRound(items,review=false){
  if(!items.length)return;
  activeItems=items.slice();missed=[];index=0;score=0;revealed=false;judged=false;complete=false;reviewing=review;draw(true);
 }
 function draw(focus=false){
  task.replaceChildren();const title=n("h3",complete?"✓ セットを楽しんだね！":(index+1)+" / "+activeItems.length+"　"+(reviewing?"復習：":"")+(quiz?"道具の正体は？":"どの道具が役立つ？"));title.id="cardplay-stage";title.tabIndex=-1;
  const progress=n("progress");progress.max=activeItems.length;progress.value=complete?activeItems.length:index+Number(judged);progress.setAttribute("aria-label","振り返った問題数");task.append(title,progress);
  const scoreLabel=n("p","自分たちで確認した点 "+score+" / "+activeItems.length,"m-count");scoreLabel.id="cardplay-score";task.append(scoreLabel);
  if(complete){
   const summary=n("p",missed.length?"もう一度考えたい問題： "+missed.length+" 問":"今回の問題はすべて振り返れたね！","m-note");summary.id="cardplay-review-summary";task.append(summary);
   if(missed.length){const review=button("もう一度学ぶ（"+missed.length+"問）",()=>startRound(missed,true),"m-primary");review.id="cardplay-review";task.append(review)}
   task.append(n("p","出題役・答える役を交代して、次は別のセットにも挑戦しよう。"),button("同じセットをもう一度",()=>startRound(originalItems),"m-primary"));
   if(round.group==="shuffle"){
    const again=button("新しく5問を選ぶ",()=>{originalItems=cardRound(kind,"shuffle").items;startRound(originalItems)},"m-primary");again.id="cardplay-reshuffle";task.append(again);
   }else if(round.group<round.total)task.append(link("次のセットへ →",cardPlayUrl(kind,round.group+1),"m-primary"));
   if(focus)title.focus();return
  }
  const item=activeItems[index];task.append(n("p",quiz?item.clue:item.title,"m-cardplay-prompt"),n("p",quiz?"道具の名前を声に出して答えよう。":"役立つ道具と、その理由を声に出して説明しよう。","m-note"));
  if(!revealed){const reveal=button(quiz?"答えを見る":"組み合わせの例を見る",()=>{revealed=true;draw(true)},"m-primary");reveal.id="cardplay-reveal";task.append(reveal)}
  else{
   const result=n("div",undefined,"m-cardplay-answer");result.id="cardplay-answer";
   result.append(n("h4",quiz?"正体":"考え方の例"));
   if(quiz)result.append(n("p",item.tool),n("small","カード番号："+item.number));else result.append(n("p",item.hint),n("p",item.ids.map(id=>CARD_SET.find(c=>c.id===id).tool).join(" ・ ")),n("small","ほかの道具でも、理由が説明できれば大丈夫。"));
   task.append(result);
   if(!judged){const group=n("div",undefined,"m-cardplay-judge");
    for(const [id,label,point] of [["yes",quiz?"正体が分かった":"理由を説明できた",1],["pass","もう一度学ぼう",0]]){const b=button(label,()=>{if(judged)return;score+=point;if(!point)missed.push(item);judged=true;draw(true)});b.dataset.cardplayJudge=id;group.append(b)}task.append(group)
   }else{const next=button(index+1===activeItems.length?"振り返りへ":"次の問題へ →",()=>{if(!judged)return;if(index+1===activeItems.length)complete=true;else{index++;revealed=false;judged=false}draw(true)},"m-primary");next.id="cardplay-next";task.append(next)}
  }
  if(focus)title.focus()
 }
 draw();
}
function workshopEntries(){const s=section("もっと探検する","m-panel m-no-print"),grid=n("div",undefined,"m-mission-grid");for(const [mode,title,description,id] of [["cardplay","妖怪カードで遊ぶ","発見番号・道具当て・仲間の力でミッション。","wash"],["journeys","章をこえる特別ミッション","場面に合う道具と理由を選び、くらしの仕事をつなごう。","basket"],["mystery","道具のなぞとき","絵とヒントで道具を見つけよう。","abacus"],["stories","妖怪たちの小さなお話","創作の会話から調べたいことを考えよう。","kama"],["showcase","わたしの小さな博物館","調査の記録と作品を見直そう。","wash"],["chambers","記憶の小部屋","仲間の力を使って、別のなぞを解こう。","andon"],["afterstory","祭りのあとに","終章のあとの手紙を読もう。","phone"]]){const a=link("",url(mode),"m-card");a.append(picture(byTool.get(id)),n("strong",title),n("small",description));grid.append(a)}s.append(grid);return s}
function missionList(){
 const s=section("ミッションをえらぶ");const grid=n("div",undefined,"m-mission-grid");
 for(const m of MISSIONS){const a=link("",url("mission",m.id,"mission"),"m-card m-mission-card");a.dataset.mission=m.id;const art=n("div",undefined,"m-mission-art");for(const id of m.tools.slice(0,2))art.append(picture(byTool.get(id)));const rec=store.read().missions[m.id]||{claim:null,note:"",finished:false},done=rec.finished,checked=m.tools.filter(id=>evidence(id).ready).length;const started=checked>0||rec.claim!==null||!!rec.note.trim();const bar=n("progress");bar.max=m.tools.length;bar.value=checked;bar.setAttribute("aria-label",m.title+"で調べた道具");const identity=questIdentity(m),tag=n("span",undefined,"m-quest-list-tag");tag.append(questPortrait(identity),n("span",identity.known?identity.name+"からの依頼":"なぞの依頼"));a.append(art,tag,n("strong",m.title),n("small",done?"✓ 説明をまとめた記録あり":started?"つづきから調べる":m.tools.length+"つの道具をくらべよう"),bar,n("small","調べた道具 "+checked+" / "+m.tools.length));grid.append(a)}
 s.append(grid);return s;
}
function renderMission(){
 root.append(n("h1","くらしの工夫ミッション"),n("p","ちがう道具の形や働きをくらべて、自分のことばで工夫を伝えよう。時間制限はありません。"));
 const m=byMission.get(query.get("mission"));
 if(!m){root.append(missionList(),workshopEntries());return}
 document.body.classList.add("m-mission-detail");const s=section(m.title);s.append(link("← ミッションをえらび直す",url("mission")));const overview=n("p",undefined,"m-count");overview.id="mission-evidence-count";overview.setAttribute("role","status");const bar=n("progress");bar.max=m.tools.length;bar.setAttribute("aria-label","調べた道具の数");const quest=questPanel(m);s.append(quest.panel,link("このテーマの妖怪と話す",url("stories",m.id,"mission"),"m-link m-no-print"),overview,bar);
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
 s.append(answers,feedback,n("h3","3　見つけた工夫を説明する"),label,help,notes,count,finish,status,printCopy,print,link("地域探究ノートへ",url("research",m.tools[0]),"m-link"),link("作品を博物館で見直す",url("showcase"),"m-link m-no-print"));root.append(s);update();restoreReturnFocus(m);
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
function classroomUrl(id,stage){
 const q=new URLSearchParams({mode:"classroom"});if(byMission.has(id))q.set("theme",id);if(["intro","observe","operate","explain","share"].includes(stage))q.set("stage",stage);
 q.set("course",course||"grade3-life-tools");return "./missions.html?"+q.toString()
}
function classroomStudentLink(id){const q=new URLSearchParams({mission:id,course:course||"grade3-life-tools"});return "./missions.html?"+q.toString()}
function renderClassroom(){
 root.append(n("h1","先生の授業スタート画面"),n("p","小3社会の生活の道具を扱う補助教材。授業の進み具合に合わせて、見せたい場面を選べます。児童の記録や名前を集める機能ではありません。"));
 const m=byMission.get(query.get("theme"));
 if(!m){const picker=section("授業テーマをえらぶ"),grid=n("div",undefined,"m-mission-grid");
  for(const item of MISSIONS){const a=link("",classroomUrl(item.id,"intro"),"m-card m-classroom-card");a.dataset.classroomTheme=item.id;a.append(picture(byTool.get(item.tools[0])),n("strong",item.title),n("small",LESSON_PLANS[item.id].goal),n("small","45分の展開と児童用リンク →"));grid.append(a)}
  picker.append(grid,link("妖怪カードで授業をする",cardPlayUrl("classroom"),"m-primary"),link("紙の妖怪カード活用ガイド",url("cardguide")),link("先生・保護者向け教材へ",url("teacher")));root.append(picker);return}
 const plan=LESSON_PLANS[m.id],selected=["intro","observe","operate","explain","share"].includes(query.get("stage"))?query.get("stage"):"intro";
 const stages=[["intro","5分","予想する",plan.intro],["observe","10分","形を観察する",plan.look],["operate","15分","動かしてくらべる",plan.operate],["explain","10分","考えを説明する",plan.question],["share","5分","交流・発展",plan.extension]];
 const panel=section(m.title),tabs=n("div",undefined,"m-classroom-stages");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","授業の場面");
 for(const [id,time,label] of stages){const a=link("",classroomUrl(m.id,id),"m-card");a.dataset.classroomStage=id;if(id===selected)a.setAttribute("aria-current","step");a.append(n("small",time),n("strong",label));tabs.append(a)}
 panel.append(link("← テーマをえらび直す",classroomUrl()),n("p","めあて："+plan.goal,"m-classroom-goal"),tabs,n("p","時間は目安です。時間制限や児童のクリア条件ではありません。","m-note"));
 const current=stages.find(s=>s[0]===selected),focus=section(current[2],"m-classroom-focus");focus.id="classroom-focus";focus.append(n("p",current[3],"m-classroom-prompt"));
 if(selected==="intro"||selected==="observe"||selected==="operate"){
  const tools=n("div",undefined,"m-mission-grid");for(const id of m.tools){const t=byTool.get(id),card=n("article",undefined,"m-evidence-card");card.append(picture(t),n("h3",t.name));
   if(selected==="observe")card.append(link("絵の着目点を調べる",classroomStudentLink(m.id).replace("./missions.html?","./missions.html?mode=parts&tool="+encodeURIComponent(id)+"&"),"m-primary"));
   if(selected==="operate"){const q=new URLSearchParams({tool:id,mission:m.id,course:course||"grade3-life-tools"});card.append(link("操作模型へ","./hands-on.html?"+q.toString(),"m-primary"))}
   tools.append(card)}focus.append(tools)
 }
 if(selected==="explain"||selected==="share"){focus.append(link("児童のミッションへ",classroomStudentLink(m.id),"m-primary"));
  if(selected==="explain"){const help=n("details",undefined,"m-writing-help");help.append(n("summary","先生用の説明例（必要なときだけ）"),n("p",plan.example));focus.append(help)}
  if(selected==="share")focus.append(link("作品の博物館へ",url("showcase")),n("p","このタブの作品だけを見直せます。ほかの児童の端末の記録は表示されません。","m-note"))
 }
 const nextIndex=stages.findIndex(s=>s[0]===selected)+1;
 if(nextIndex<stages.length)focus.append(link("次の場面："+stages[nextIndex][2]+" →",classroomUrl(m.id,stages[nextIndex][0]),"m-primary"));
 panel.append(focus);root.append(panel);
 const sharing=section("児童に配るリンクと印刷教材"),student=classroomStudentLink(m.id),field=n("input"),label=n("label","このテーマの児童用URL"),feedback=n("p",undefined,"m-note");
 field.id="classroom-student-url";field.type="url";field.readOnly=true;field.value=new URL(student,location.href).href;label.htmlFor=field.id;feedback.id="classroom-copy-status";feedback.setAttribute("role","status");
 const copyButton=button("児童用URLをコピー",async()=>{try{if(!navigator.clipboard?.writeText)throw Error("clipboard unavailable");await navigator.clipboard.writeText(field.value);feedback.textContent="URLをコピーしました。"}catch{field.focus();field.select();feedback.textContent="URLを選択しました。端末のコピー操作を使ってください。"}});copyButton.id="classroom-copy";
 const printLink=link("このテーマの授業案・ワーク（A4 2枚）",previewLink("lessonpack","theme",m.id),"m-primary");printLink.id="classroom-print";
 sharing.append(n("p","URLには教材のテーマと学び方だけが入ります。氏名・学習記録・端末IDは含めません。"),label,field,copyButton,feedback,printLink,link("授業前のオフライン準備",url("offline")),link("全24道具の比較図鑑",previewLink("atlas")),n("p","共有端末では妖怪の記録は端末内、学習の記録は同じタブ内に残る場合があります。利用者を交代するときは教員が各画面の記録を確認してください。自動消去や他端末同期はありません。","m-note"));root.append(sharing);
}
// The teacher can prepare offline materials from a directly shared workshop URL.
const offlineRequest=(worker,type,progress=()=>{},timeout=120000)=>new Promise((resolve,reject)=>{
 const channel=new MessageChannel();let timer;
 const close=()=>{clearTimeout(timer);channel.port1.close()};
 const fail=()=>{close();reject(Error("worker response timeout"))};
 const arm=()=>{clearTimeout(timer);timer=setTimeout(fail,timeout)};
 arm();
 channel.port1.onmessage=e=>{if(type==="PREPARE_OFFLINE"&&e.data?.kind==="progress"){arm();progress(e.data);return}close();resolve(e.data)};
 try{worker.postMessage({type},[channel.port2])}catch(error){close();reject(error)}
});
function renderOffline(){
 root.append(n("h1","授業前のオフライン準備"),n("p","インターネットにつながっているうちに、この端末で教材と絵を準備しておこう。妖怪や学習の記録を消したり、ほかの端末に送ったりしません。"));
 const panel=section("この端末の準備状況"),state=n("p","準備状況を確認できます。","m-count"),info=n("p",undefined,"m-note"),bar=n("progress");state.id="workshop-offline-status";state.setAttribute("role","status");info.id="workshop-offline-detail";bar.id="workshop-offline-progress";bar.max=136;bar.value=0;bar.setAttribute("aria-label","準備できたイラストの枚数");
 let busy=false;
 const supported=window.isSecureContext&&"serviceWorker" in navigator;
 const homeSettings=link("探検隊へ（設定から更新する）","./index.html","m-link");
 const check=button("準備状況を確認する",()=>run(false)),prepare=button("教材と絵を準備する",()=>run(true),"m-primary");check.id="workshop-offline-check";prepare.id="workshop-offline-prepare";
 function updateProgress(value){
  const cached=Number.isInteger(value?.cached)&&value.cached>=0?value.cached:0,total=Number.isInteger(value?.total)&&value.total>0?value.total:136;
  bar.max=total;bar.value=Math.min(cached,total);
  info.textContent="画像 "+Math.min(cached,total)+" / "+total+" 枚";
 }
 function present(value,registration){
  updateProgress(value);
  if(!value||typeof value.shellReady!=="boolean"){state.textContent="準備状況を確認できませんでした。もう一度ためしてね。";return}
  const release=typeof value.release==="string"?value.release:"不明";
  info.textContent+=" ・ 教材 "+(value.shellReady?"準備済み":"未準備")+" ・ 保存版 "+release;
  if(Number.isInteger(value.invalid)&&value.invalid>0)info.textContent+=" ・ 再取得が必要な画像 "+value.invalid+" 枚";
  if(registration?.waiting||release!==WORKSHOP_RELEASE){state.textContent="教材の更新を確認してね。探検隊の設定から更新して、もう一度準備状況を確認しよう。";return}
  state.textContent=value.ok&&value.shellReady&&value.cached===136&&value.total===136?"✓ 教材と136枚の絵の準備ができました。":"まだ準備できていない教材・絵があります。通信できる場所で準備してね。"
 }
 async function run(doPrepare){
  if(!supported||busy)return;busy=true;check.disabled=true;prepare.disabled=true;
  state.textContent=doPrepare?"教材の準備状況を確認中…":"準備状況を確認中…";
  try{
   const scope=new URL("./",location.href).href;
   let registration=await navigator.serviceWorker.getRegistration(scope);
   // Never message a parent-site worker; a directly shared learning link has its own scope.
   if(registration?.scope!==scope)registration=undefined;
   if(doPrepare&&!registration){registration=await navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"})}
   if(!registration){state.textContent="まだオフライン準備をしていません。通信できる場所で準備ボタンを押してね。";return}
   if(registration.scope!==scope)throw Error("unexpected worker scope");
   if(doPrepare&&registration.active?.state!=="activated"){
    const deadline=Date.now()+45000;
    while(registration.active?.state!=="activated"&&Date.now()<deadline){
     if(!registration.installing&&!registration.waiting&&!registration.active)throw Error("worker unavailable");
     await new Promise(resolve=>setTimeout(resolve,200));
    }
   }
   const worker=registration.active;
   if(!worker||worker.state!=="activated"){state.textContent="教材を準備中です。通信状態を確認し、もう一度ためしてね。";return}
   const before=await offlineRequest(worker,"STATUS",()=>{},30000);present(before,registration);
   if(!doPrepare||registration.waiting||before?.release!==WORKSHOP_RELEASE)return;
   state.textContent="教材と絵を準備しています…";
   await offlineRequest(worker,"PREPARE_OFFLINE",value=>{updateProgress(value);state.textContent="教材と絵を準備しています…"});
   const after=await offlineRequest(worker,"STATUS",()=>{},30000);present(after,registration)
  }catch{state.textContent="準備を確認できませんでした。通信・空き容量を確認し、もう一度ためしてね。"}finally{busy=false;check.disabled=false;prepare.disabled=false}
 }
 if(!supported){check.disabled=true;prepare.disabled=true;state.textContent="この環境ではオフライン準備を利用できません。HTTPSに対応したブラウザで開いてください。"}
 panel.append(state,bar,info,n("p","動画・外部の資料サイトはオフライン準備の対象外です。端末の空き容量やブラウザの設定によって保存できないことがあります。","m-note"),check,prepare,homeSettings);
 root.append(panel);const routes=section("準備した教材を使う");routes.append(link("授業スタート画面へ",classroomUrl(),"m-primary"),link("授業実践パックへ",url("lessonpack")),link("比較図鑑へ",url("atlas")),link("旧授業見本へ","./docs/lesson-pack-sample.html"),link("総合ミッションへ",url("mission")));root.append(routes);
}
// Teacher-only in purpose, not authenticated; no purchases or data entry.
function resourceGuide(){
 const s=section("授業・家庭で使う教材見本","m-panel m-no-print m-resource-guide"),grid=n("div",undefined,"m-mission-grid");
 const offers=[
  {name:"授業実践パック",tag:"先生・学級向け",desc:"45分の展開・発問・見取り・児童用ワーク。テーマ別に2ページ、全6テーマで12ページ。",ids:["wash","senba","phone"],href:previewLink("lessonpack"),cta:"6テーマの見本を開く"},
  {name:"昔と今の道具比較図鑑",tag:"調べ学習・発表向け",desc:"24道具の仕事、形と働き、現代の道具の一例と参考資料。A4 12ページ、章別にも選べます。",ids:["slate","icebox","radio"],href:previewLink("atlas"),cta:"比較プレートを開く"},
  {name:"親子の探究見本",tag:"家庭・短い活動向け",desc:"衣服・米づくり・音の3テーマ。各3枚に先生用、児童用、家庭の聞き取りを収録。",ids:["wash","tomi","gramophone"],href:sampleUrl("clothes"),cta:"3テーマの見本を開く"}
 ];
 for(const o of offers){const card=n("article",undefined,"m-card m-resource-card"),art=n("div",undefined,"m-journey-art");card.dataset.resource=o.name;for(const id of o.ids)art.append(picture(byTool.get(id)));card.append(n("small",o.tag),art,n("h3",o.name),n("p",o.desc),link(o.cta,o.href,"m-primary"));grid.append(card)}
 s.append(n("p","無料のゲームと印刷教材は今までどおり使えます。以下は販売前の編集・印刷見本であり、購入や会員登録は必要ありません。"),grid,n("p","アプリで使う既存の学習用イラストです。高精細原本の新規制作、印刷適性・利用権・資料内容の最終確認は別途必要です。","m-note"));return s
}
// rc.127: adult-facing guide only. No sales URL, paid assets, purchase state or payment flow.
function cardGuideEntry(){
 const panel=section("妖怪カードで、紙とアプリをつなぐ","m-panel m-no-print m-cardguide");
 panel.append(n("p","先生・保護者向け。カード教材の準備方法と、無料アプリでの家庭・学級の遊び方を紹介します。"),link("紙の妖怪カード活用ガイド",url("cardguide"),"m-primary"));
 return panel;
}
function renderCardGuide(){
 root.append(n("h1","紙の妖怪カード活用ガイド"),n("p","先生・保護者向け。昔の道具の形や働きを、紙のカードと無料アプリで学ぶ方法です。紙カードがなくても全てのカード遊びを楽しめます。"));
 const info=section("カード教材について","m-panel m-cardguide");
 const offer=cardSaleOffer();
 const status=n("p",offer?"紙の妖怪カード教材の案内はnoteに掲載しています。購入は任意で、無料アプリの利用には必要ありません。":"カード教材は販売準備段階です。この画面から購入・ダウンロードはできません。","m-cardguide-status");status.id="cardguide-status";info.append(status);
 const facts=n("div",undefined,"m-cardguide-facts");
 for(const [label,value] of [["通常妖怪","24種"],["特別レア","3種"],["カードの公称仕上がり","63 × 88 mm"]]){
  const item=n("div",undefined,"m-cardguide-fact");item.append(n("small",label),n("strong",value));facts.append(item)
 }info.append(facts,n("p","カード番号 M-01〜M-24・R-25〜R-27 は、無料アプリの記憶コレクションと対応しています。発見記録はカードの所有や購入を示すものではありません。"),n("p","妖怪の名前・物語・絵は学習用の創作です。伝承の妖怪図鑑や実物写真とは異なります。","m-note"));root.append(info);
 const prepare=section("紙カードが手元にあるとき","m-panel m-cardguide");
 const steps=n("ol",undefined,"m-cardguide-steps");
 for(const copy of ["入手した教材の説明書・利用条件を確認する。","6ページ構成の候補版は、A4・実際のサイズ（100%）で2〜4ページのカード面を片面印刷する。裏面が必要な場合は5ページを3部印刷し、切り取った表面と貼り合わせる。まず1枚試し刷りして寸法を確認する。","切る作業は大人が見守り、カード番号を確認して整理する。","アプリの記憶コレクションや答え合わせに出る番号を、手元のカードと照合する。"]){steps.append(n("li",copy))}
 prepare.append(steps,n("p","6ページ構成の候補版には説明書、カード面3ページ、任意の共通裏面、収集チェック表が含まれます。自動両面印刷用ではありません。配布時の正式な説明書を優先してください。印刷機・用紙によって色や寸法は変わります。未確定の販売用PDFや利用許諾はここでは配布しません。","m-note"));root.append(prepare);
 const play=section("使い方を選ぶ（無料）","m-panel m-cardguide"),grid=n("div",undefined,"m-mission-grid");
 const routes=[
  ["collection","コレクションを見直す","見つけた妖怪の番号を紙のカードと照合。","wash",null],
  ["quiz","くらしの記憶クイズ","全27問・おまかせ5問・復習。手がかりから道具を当てる。","kama","shuffle"],
  ["duel","ふたりで対戦","交互に5問ずつ答える。時間制限なし。","abacus",null],
  ["team","仲間の力でミッション","15題の仕事。道具を選んで理由を説明する。","basket",null],
  ["coop","みんなで協力ミッション","6場面17の仕事に適した道具を分担して選ぶ。","senba",null],
  ["classroom","先生のカード授業","先生が投影し、予想・理由発表・答え合わせを進める。","radio",null]
 ];
 for(const [id,title,desc,tool,group] of routes){
  const card=link("",cardPlayUrl(id,group),"m-card");card.dataset.cardguideActivity=id;card.append(picture(byTool.get(tool)),n("strong",title),n("small",desc));grid.append(card)
 }play.append(grid);root.append(play);
 const faq=section("教材を選ぶ前に・よくある質問","m-panel m-cardguide");faq.id="cardguide-faq";
 const questions=[
  ["紙カードを買わないと遊べませんか？","いいえ。6つのカード活動は無料で、紙カードがなくても遊べます。紙教材は手に取って並べたり、友達に見せたりするための別教材です。"],
  ["届く教材は何ですか？","販売候補はA4全6ページのPDFです。説明書1ページ、固定の27枚のカード面3ページ、任意の共通裏面1ページ、収集チェック表1ページです。印刷されたカードの郵送品ではありません。"],
  ["裏面は自動両面印刷できますか？","自動両面印刷用ではありません。裏面が必要なら別に印刷し、切った表面と貼り合わせます。試し刷りで寸法を確認してください。"],
  ["購入で妖怪が解放されますか？","いいえ。紙のカードの所有・購入とゲームの発見記録は別です。課金による解放や購入認証はありません。"],
  ["学級で配ることはできますか？","担当学級内での活用を想定していますが、最終的な複製・配布の範囲は正式な販売時の利用条件を確認してください。校内共有や再配布を自由に認めるものではありません。"]
 ];
 for(const [q,a] of questions){const d=n("details",undefined,"m-note");d.append(n("summary",q),n("p",a));faq.append(d)}
 root.append(faq);
 if(offer){
  const sale=section("大人向け・紙教材の販売案内","m-panel m-cardguide m-no-print");sale.id="cardguide-sale";
  const a=link("noteの商品案内を開く",offer.url,"m-primary");a.id="cardguide-sale-link";a.referrerPolicy="no-referrer";a.rel="noreferrer";
  sale.append(n("p","販売価格： "+offer.priceYen+"円。最新の価格、利用条件、問い合わせ先、添付ファイルはnoteの記事でご確認ください。"),a,n("p","外部サービスのnoteへ移動します。アプリは購入認証・決済・学習情報の送信を行いません。","m-note"));root.append(sale);
 }
 const support=section("授業と家庭の準備","m-panel m-cardguide");
 support.append(n("p","学級では1グループで相談し、役割を分担して説明する活動がおすすめです。家庭では気になった道具を1つ調べるだけでも十分です。紙カード・端末の数や児童の収集数で学習を制限しません。"),link("無料の授業実践パック見本",previewLink("lessonpack"),"m-primary"),link("無料の昔と今の比較図鑑",previewLink("atlas")),link("授業前のオフライン準備",url("offline")),link("先生・保護者向け教材へ",url("teacher")),n("p",offer?"氏名・購入情報・学習記録はアプリから送信しません。販売条件はnoteの記事をご確認ください。":"氏名・購入情報・学習記録は送信しません。販売価格・販売先・利用条件は正式な案内が確認できてから別途掲載します。","m-note"));root.append(support);
}
function renderTeacher(){
 root.append(n("h1","先生・保護者向け授業パック"),n("p","小3社会の生活の道具・くらしの変化を中心とした補助教材です。学年は目安です。地域の具体的な歴史は地域資料などで補ってください。"));
 const tools=n("div",undefined,"m-actions m-no-print");tools.append(link("授業スタート画面へ",classroomUrl(),"m-primary"),link("妖怪カードで授業をする",cardPlayUrl("classroom"),"m-primary"),link("授業前のオフライン準備",url("offline")),preparedPrintButton("A4で3枚を印刷する"),link("既存の授業見本", "./docs/lesson-pack-sample.html"),link("新しい印刷教材の試作",url("sample")),link("6テーマの授業実践パック",url("lessonpack"),"m-primary"),link("昔と今の比較図鑑",url("atlas")),link("総合ミッションへ",url("mission")));root.append(tools);
 const routes=section("授業・家庭の活動をえらぶ","m-panel m-no-print");
 const plans=n("div",undefined,"m-mission-grid");
 for(const [title,description,href] of [["5分の導入","絵となぞから一つの道具を予想する。",mysteryUrl("all")],["15分の探究","道具を観察し、動かして比較する。",url("mission")],["仕事をつなぐ探究","複数の章の道具を、仕事の場面と理由で結びつける。",url("journeys")],["まとめ・交流","実際の説明や展示作品を見ながら話す。",url("showcase")]]){const a=link("",href,"m-card");a.append(n("strong",title),n("small",description));plans.append(a)}
 routes.append(plans,n("h3","授業テーマから直接始める"));const themes=n("div",undefined,"m-mission-grid");for(const m of MISSIONS){const a=link("",url("mission",m.id,"mission"),"m-card");a.dataset.lessonTheme=m.id;a.append(picture(byTool.get(m.tools[0])),n("strong",m.title),n("small","観察・操作・比較・説明 →"));themes.append(a)}routes.append(themes,n("p","時間は活動の目安です。全員のクリアを求めず、口頭説明やペアでの観察でも取り組めます。下の印刷3枚は従来のままです。","m-note"));root.append(routes,cardGuideEntry(),resourceGuide());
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
function render(){root.replaceChildren();document.body.classList.remove("m-teacher-mode","m-mission-detail","m-cardclass-project");if(mode==="parts")renderParts();else if(mode==="research")renderResearch();else if(mode==="teacher")renderTeacher();else if(mode==="mystery")renderMystery();else if(mode==="stories")renderStories();else if(mode==="showcase")renderShowcase();else if(mode==="chambers")renderChambers();else if(mode==="afterstory")renderAfterstory();else if(mode==="sample")renderSample();else if(mode==="lessonpack")renderLessonPack();else if(mode==="atlas")renderAtlas();else if(mode==="journeys")renderJourneys();else if(mode==="classroom")renderClassroom();else if(mode==="offline")renderOffline();else if(mode==="cardplay")renderCardPlay();else if(mode==="cardguide")renderCardGuide();else renderMission();const h=root.querySelector("h1");if(h)h.tabIndex=-1;const albumBack=window.TsukuLearning?.albumReturn();if(albumBack&&["parts","research"].includes(mode)){const a=link("← 記憶のアルバムにもどる",albumBack,"m-primary m-no-print m-return");a.id="workshop-album-return";h?.after(a)}if(["mission","parts","research"].includes(mode))resetControls();if(["teacher","sample","lessonpack","atlas"].includes(mode))initPrintReadiness();storageNote();if(["mystery","stories","showcase","chambers","afterstory","sample","lessonpack","atlas","journeys","classroom","offline","cardplay","cardguide"].includes(mode))storageStatus.textContent="この画面では、妖怪や学習の保存記録を書き換えません。なぞとき・小部屋・特別ミッション・カード遊びはページ内の活動です。"}
function initWorkshopNav(){
 const toggle=document.getElementById("workshop-nav-toggle"),more=document.getElementById("workshop-more");
 if(!toggle||!more)return;
 toggle.hidden=false;more.hidden=true;toggle.setAttribute("aria-expanded","false");
 const links=[...document.querySelectorAll(".m-header nav a[data-workshop-mode]")];let active="";
 for(const a of links){if(course){const href=new URL(a.getAttribute("href"),location.href);href.searchParams.set("course",course);a.href="./missions.html"+href.search}if(a.dataset.workshopMode===mode){a.setAttribute("aria-current","page");if(more.contains(a))active=a.textContent}}
 const setOpen=value=>{more.hidden=!value;toggle.setAttribute("aria-expanded",String(value));toggle.textContent=value?"メニューを閉じる −":"ほかの学び方 ＋"+(active?"（現在："+active+"）":"")};
 toggle.addEventListener("click",()=>setOpen(more.hidden));
 more.addEventListener("keydown",e=>{if(e.key==="Escape"){setOpen(false);toggle.focus()}});
 setOpen(false);
}
initWorkshopNav();render();window.addEventListener("pageshow",e=>{if(e.persisted){store.refresh();window.TsukuLearning?.refresh();render()}});

})();