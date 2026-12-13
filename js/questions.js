(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.BigFiveData = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * 5つの性格特性 (OCEAN) メタデータ
   */
  const TRAITS = {
    O: {
      key: 'O',
      name: '開放性',
      enName: 'Openness to Experience',
      shortLabel: '開放性 (O)',
      color: '#6366f1',
      softColor: 'rgba(99, 102, 241, 0.14)',
      tagline: '知的好奇心・想像力・新しい経験への柔軟さ',
      description:
        '新しいアイデア、芸術、価値観、未知の体験に対してどれだけ心を開いているかを表します。',
      bands: {
        high: {
          label: '高い（探究心・独創的）',
          summary:
            '知的好奇心が非常に旺盛で、抽象的な概念や新しい視点を楽しむ傾向があります。既存の枠にとらわれない発想力や豊かな感受性が強みです。',
          strengths: ['独自のアイデアを生み出す創造力', '変化や未知の状況への柔軟な適応', '多様な価値観や文化への深い関心'],
          tips: 'アイデアが広がりすぎて収束しにくいときは、まず1つだけ形にする期限を決めると成果につながりやすくなります。',
          workStyle: '企画・研究・クリエイティブ領域、裁量の大きいプロジェクトで力を発揮しやすい傾向があります。'
        },
        moderate: {
          label: '中程度（バランス型）',
          summary:
            '新しい発想や体験への関心をもちつつも、現実的な実用性や実績のある方法も大切にできるバランス型です。',
          strengths: ['革新性と安定性のバランス感覚', '目的に応じた柔軟な思考の切り替え', '抽象と具体をつなぐ橋渡し役'],
          tips: '安定を重視したい場面と、あえて新しいやり方を試したい場面を意識的に分けると、さらに幅が広がります。',
          workStyle: '改善提案と日常業務の両立が求められる環境で安定したパフォーマンスを発揮します。'
        },
        low: {
          label: '低い（実践的・堅実）',
          summary:
            '抽象論よりも具体的で確実な事実や経験を重視する現実派です。慣れ親しんだ手順や伝統を大切にし、地に足のついた判断をします。',
          strengths: ['実務的・具体的な問題解決力', '一貫性がありブレにくい判断軸', '確立されたノウハウを着実に運用する力'],
          tips: '普段選ばないジャンルの本や体験を少しだけ取り入れると、堅実さに新しい視点が加わります。',
          workStyle: '明確な基準や手順がある業務、品質や安全性を守る専門職で高い信頼を得やすい傾向があります。'
        }
      }
    },
    C: {
      key: 'C',
      name: '誠実性',
      enName: 'Conscientiousness',
      shortLabel: '誠実性 (C)',
      color: '#0d9488',
      softColor: 'rgba(13, 148, 136, 0.14)',
      tagline: '計画性・自己規律・責任感・目標達成力',
      description:
        '目標に向かって計画を立て、衝動を抑えながら粘り強く物事をやり遂げる傾向を表します。',
      bands: {
        high: {
          label: '高い（計画的・自己規律）',
          summary:
            '準備や整理整頓を大切にし、決めたことを最後までやり抜く強い責任感と自制心を備えています。周囲からの信頼が厚いタイプです。',
          strengths: ['高い目標達成力と時間管理能力', '細部への配慮とミスの少なさ', '長期的な計画をコツコツ継続する力'],
          tips: '完璧を求めすぎて疲れたり、予定外の変化にストレスを感じたりするときは、「7割できていれば合格」と余白を残すのがおすすめです。',
          workStyle: 'プロジェクト管理、品質保証、長期的な専門スキル構築が求められる場面で強みが光ります。'
        },
        moderate: {
          label: '中程度（柔軟な実行型）',
          summary:
            '必要なときには計画的かつ誠実に取り組める一方、状況に応じて肩の力を抜いたり予定を柔軟に変更したりもできるタイプです。',
          strengths: ['規律と柔軟性の程よいバランス', '優先順位に応じた力の入れどころの見極め', '過度な完璧主義に陥りにくい姿勢'],
          tips: '重要なタスクだけはチェックリストや締め切りを明確にすると、持ち前の柔軟さを保ったまま達成率をさらに高められます。',
          workStyle: 'ルーティンと突発対応が混在する業務でも無理なく適応できます。'
        },
        low: {
          label: '低い（自由・即興的）',
          summary:
            '細かい計画やルールに縛られるより、その場の流れや直感を活かして行動することを好むタイプです。急な方向転換にも軽やかに動けます。',
          strengths: ['型にはまらない俊敏さと即興対応力', '過度なプレッシャーを抱えにくい気楽さ', '変化の激しい状況での身軽さ'],
          tips: '大切な約束や締切だけは「リマインダー」や「小さな5分タスク」に分解して仕組み化すると、自由さを保ちながら抜け漏れを防げます。',
          workStyle: '固定手順が少ない環境や、スピード感・アイデア出しが重視される場面で持ち味を発揮します。'
        }
      }
    },
    E: {
      key: 'E',
      name: '外向性',
      enName: 'Extraversion',
      shortLabel: '外向性 (E)',
      color: '#ea580c',
      softColor: 'rgba(234, 88, 12, 0.14)',
      tagline: '社交性・活動性・積極性・エネルギーの向き',
      description:
        '他者との交流や外部からの刺激によってエネルギーを得やすく、積極的に外へ働きかける傾向を表します。',
      bands: {
        high: {
          label: '高い（社交的・エネルギッシュ）',
          summary:
            '人と関わることで活力が湧き、初対面の場やグループの中でも自然に会話を広げたりリードしたりできるタイプです。',
          strengths: ['場の空気を明るくする発信力', 'ネットワークを広げるコミュニケーション力', 'まず行動に移す推進力'],
          tips: '予定を詰め込みすぎて自分の思考整理の時間が減らないよう、意識的に静かな振り返り時間を確保するとバランスが整います。',
          workStyle: 'チーム協働、折衝・営業、コミュニティ運営など人との接点が多い役割で輝きやすい傾向があります。'
        },
        moderate: {
          label: '中程度（両向型・状況適応）',
          summary:
            '人との交流も一人の時間もどちらも心地よく楽しめる「両向性（アンビバート）」の傾向があります。相手や場に合わせて立ち回れます。',
          strengths: ['大人数でも一人作業でも適応できる柔軟さ', '聞き役と話し役の自然な切り替え', '対人エネルギーのセルフマネジメント'],
          tips: '自分が疲れやすい社交パターンと充電できる時間配分を把握しておくと、パフォーマンスが安定します。',
          workStyle: '個人集中とチーム連携の両方が求められるハイブリッドな環境と好相性です。'
        },
        low: {
          label: '低い（内向的・思慮深い）',
          summary:
            '大人数の賑やかな場よりも、一人の時間や少人数の深い対話からエネルギーを回復するタイプです。よく考えてから発言する落ち着きがあります。',
          strengths: ['深い集中力と粘り強い思考力', '相手の話を丁寧に聴く傾聴姿勢', '少人数での信頼関係の構築'],
          tips: '会議では事前に論点をメモしておくと、落ち着いた洞察をタイミングよく共有しやすくなります。内向性は静かな強みです。',
          workStyle: '集中して深く掘り下げる専門業務や、1対1の丁寧なコミュニケーションが活きる場に適しています。'
        }
      }
    },
    A: {
      key: 'A',
      name: '協調性',
      enName: 'Agreeableness',
      shortLabel: '協調性 (A)',
      color: '#e11d48',
      softColor: 'rgba(225, 29, 72, 0.13)',
      tagline: '共感力・思いやり・信頼感・調和の重視',
      description:
        '他者の感情や立場を思いやり、協力や調和を大切にして温かく接する傾向を表します。',
      bands: {
        high: {
          label: '高い（共感的・協力的）',
          summary:
            '周囲の気持ちに敏感で、相手の立場に寄り添いながらサポートや調整を行える優しさと誠意を備えています。',
          strengths: ['高い共感力と安心感を与える態度', '対立を和らげる調整力とチームワーク', '人を信頼し助ける利他的な行動'],
          tips: '周囲を優先しすぎて自分の負担を抱え込みやすいため、必要な場面では「できないこと」を丁寧に伝える境界線も大切です。',
          workStyle: 'チーム支援、育成・メンタリング、顧客対応や合意形成が大切な領域で高く評価されます。'
        },
        moderate: {
          label: '中程度（協調と率直の調和）',
          summary:
            '相手への思いやりを大切にしつつも、必要な場面では自分の意見や反対意見を率直に伝えられる健全なバランスを備えています。',
          strengths: ['優しさと主張のバランス感覚', '情に流されすぎない公正な視点', '状況に応じた協力と交渉の使い分け'],
          tips: '意見がぶつかる場面では「相手の意図への共感」＋「事実ベースの提案」をセットにするとさらに説得力が増します。',
          workStyle: '合意形成と意思決定の双方が求められるリーダーや調整役にも向いています。'
        },
        low: {
          label: '低い（独立的・率直・分析的）',
          summary:
            '周囲に同調することよりも、事実や論理、自分の信念に基づいて率直に判断することを重視するタイプです。厳しい交渉でも動じにくい強さがあります。',
          strengths: ['同調圧力に流されない客観性', '耳の痛い真実や改善点を伝える率直さ', '競争的な場面でのタフな交渉力'],
          tips: '正論がそのまま強すぎると感じられそうなときは、冒頭に相手の努力への一言を添えるだけで受け取られ方が大きく変わります。',
          workStyle: '監査・評価、戦略立案、独立した専門判断が求められる役割で貴重な視点を提供できます。'
        }
      }
    },
    N: {
      key: 'N',
      name: '神経症傾向',
      enName: 'Neuroticism',
      shortLabel: '繊細さ / 神経症傾向 (N)',
      color: '#475569',
      softColor: 'rgba(71, 85, 105, 0.14)',
      tagline: '感情の揺れやすさ・リスク察知・ストレス感受性',
      description:
        '不安や緊張、気分の変化をどれだけ感じやすいかを表します。低いほど情緒が安定し、高いほど繊細で危機察知に敏感な傾向があります。',
      bands: {
        high: {
          label: '高い（感受性豊か・慎重）',
          summary:
            '周囲の変化やリスク、感情の機微にとても敏感なタイプです。心配や緊張を感じやすい反面、危険や問題をいち早く察知する慎重さがあります。',
          strengths: ['リスクやミスを未然に防ぐ危機察知力', '他者の微妙なサインに気づく繊細な感受性', '入念な事前準備をする慎重さ'],
          tips: '不安が膨らんだときは「事実」と「想像の心配」を紙に書き分けてみると心が落ち着きやすくなります。睡眠と休息のルーティンも効果的です。',
          workStyle: 'リスク管理、品質チェック、丁寧な事前準備や共感的な配慮が活きる場面で強みに変わります。'
        },
        moderate: {
          label: '中程度（適度な緊張感と回復力）',
          summary:
            'プレッシャーを感じる場面では適度に緊張して慎重になりますが、過度に引きずりすぎず日常へ戻れる標準的な安定感があります。',
          strengths: ['危機意識と心の回復力のバランス', '自分のストレスサインに気づきやすい感覚', '状況に応じた慎重さと落ち着き'],
          tips: '自分なりのストレス解消法を2〜3個ストックしておくと、忙しい時期でも安定した状態を保ちやすくなります。',
          workStyle: '幅広い環境に適応しやすく、適度な責任感と落ち着きを両立できます。'
        },
        low: {
          label: '低い（情緒安定・ストレス耐性高）',
          summary:
            '予期せぬトラブルやプレッシャー下でも感情が大きく揺れにくく、冷静さと楽観性を保てるタイプです。高いストレス耐性を備えています。',
          strengths: ['緊急時や批判に動じないメンタルの安定感', '失敗からの切り替えの早さ', '周囲に安心感を与える落ち着いた態度'],
          tips: '自分が平気なことでも他の人は強く負担を感じている場合があるため、周囲のペースや不安にも目を向けると信頼がいっそう深まります。',
          workStyle: '意思決定の重圧がかかる役割や、変化・トラブル対応が多い現場で頼りにされやすい傾向があります。'
        }
      }
    }
  };

  const TRAIT_ORDER = ['O', 'C', 'E', 'A', 'N'];

  /**
   * 5段階リッカート尺度
   */
  const LIKERT_OPTIONS = [
    { value: 1, label: '全く当てはまらない', short: '1' },
    { value: 2, label: 'あまり当てはまらない', short: '2' },
    { value: 3, label: 'どちらともいえない', short: '3' },
    { value: 4, label: 'やや当てはまる', short: '4' },
    { value: 5, label: '非常に当てはまる', short: '5' }
  ];

  /**
   * IPIP-50 に準拠したバランスの取れた50問 (各特性 順転5問・逆転5問)
   * quick: true はクイック診断20問 (各特性 順転2問・逆転2問) に含まれる項目
   * 出題順は O -> C -> E -> A -> N のサイクルで分散させている
   */
  const QUESTIONS = [
    // Cycle 1 (quick)
    { id: 'O1', trait: 'O', reverse: false, quick: true, text: '新しいアイデアや未知の分野について考えるのが好きだ。' },
    { id: 'C1', trait: 'C', reverse: false, quick: true, text: '仕事や課題は、事前に計画を立てて着実に進める方だ。' },
    { id: 'E1', trait: 'E', reverse: false, quick: true, text: '集まりやパーティーでは、自分から雰囲気を盛り上げることが多い。' },
    { id: 'A1', trait: 'A', reverse: false, quick: true, text: '他人の気持ちに共感し、寄り添うことができる方だ。' },
    { id: 'N1', trait: 'N', reverse: false, quick: true, text: '些細なことでもストレスや不安を感じやすい方だ。' },

    // Cycle 2 (quick)
    { id: 'O2', trait: 'O', reverse: true, quick: true, text: '抽象的な議論や哲学的な話題にはあまり興味がわかない。' },
    { id: 'C2', trait: 'C', reverse: true, quick: true, text: '身の回りの物を元の場所に戻し忘れたり、散らかしたままにすることがある。' },
    { id: 'E2', trait: 'E', reverse: true, quick: true, text: '初対面の人が多い場では、あまり自分から話しかけず控えめにしている。' },
    { id: 'A2', trait: 'A', reverse: true, quick: true, text: '他人の悩み事や個人的な問題には、あまり関心を持たない方だ。' },
    { id: 'N2', trait: 'N', reverse: true, quick: true, text: '普段の生活では、たいていリラックスして穏やかに過ごしている。' },

    // Cycle 3 (quick)
    { id: 'O3', trait: 'O', reverse: false, quick: true, text: '豊かな想像力を持っており、いろいろな発想が浮かぶ。' },
    { id: 'C3', trait: 'C', reverse: false, quick: true, text: '細部まで気を配り、ミスがないように丁寧に仕上げる。' },
    { id: 'E3', trait: 'E', reverse: false, quick: true, text: '初めて会う人とも気軽に会話を始めることができる。' },
    { id: 'A3', trait: 'A', reverse: false, quick: true, text: '困っている人がいると、自然と手を差し伸べたくなる。' },
    { id: 'N3', trait: 'N', reverse: false, quick: true, text: '将来のことや失敗の可能性について、あれこれ心配しやすい。' },

    // Cycle 4 (quick)
    { id: 'O4', trait: 'O', reverse: true, quick: true, text: '新しいやり方を試すより、慣れ親しんだ方法を守る方が安心する。' },
    { id: 'C4', trait: 'C', reverse: true, quick: true, text: 'やらなければならないことを、つい後回しにしてしまうことが多い。' },
    { id: 'E4', trait: 'E', reverse: true, quick: true, text: '大勢で過ごすよりも、一人で静かに過ごす時間の方が好きだ。' },
    { id: 'A4', trait: 'A', reverse: true, quick: true, text: '人の気持ちに配慮するより、自分の率直な意見を優先する方だ。' },
    { id: 'N4', trait: 'N', reverse: true, quick: true, text: '嫌なことがあっても、あまり長く引きずらずに気持ちを立て直せる。' },

    // Cycle 5 (full only)
    { id: 'O5', trait: 'O', reverse: false, quick: false, text: '絵画や音楽、文学などの芸術表現に心を動かされやすい。' },
    { id: 'C5', trait: 'C', reverse: false, quick: false, text: '決めたスケジュールや締切は、できる限りきちんと守る。' },
    { id: 'E5', trait: 'E', reverse: false, quick: false, text: '人と話したり交流したりすることで、元気や活力が湧いてくる。' },
    { id: 'A5', trait: 'A', reverse: false, quick: false, text: '人は基本的に善意を持って行動するものだと信じている。' },
    { id: 'N5', trait: 'N', reverse: false, quick: false, text: '一日のうちで、気分が良くなったり落ち込んだりと浮き沈みが激しい。' },

    // Cycle 6 (full only)
    { id: 'O6', trait: 'O', reverse: true, quick: false, text: '想像力を膨らませたり空想にふけったりすることはあまりない。' },
    { id: 'C6', trait: 'C', reverse: true, quick: false, text: '気が乗らない作業は、途中で投げ出したり雑に済ませたりしがちだ。' },
    { id: 'E6', trait: 'E', reverse: true, quick: false, text: 'グループの場では、自分から話すより聞き役に回ることがほとんどだ。' },
    { id: 'A6', trait: 'A', reverse: true, quick: false, text: '相手の言動にイラッとしたとき、厳しい態度や言葉が出やすい。' },
    { id: 'N6', trait: 'N', reverse: true, quick: false, text: 'プレッシャーのかかる場面でも、あまり動揺せず冷静でいられる。' },

    // Cycle 7 (full only)
    { id: 'O7', trait: 'O', reverse: false, quick: false, text: '物事を新しい角度から見直し、従来の常識を問い直すのが得意だ。' },
    { id: 'C7', trait: 'C', reverse: false, quick: false, text: '長期的な目標に向かって、コツコツと努力を続けることができる。' },
    { id: 'E7', trait: 'E', reverse: false, quick: false, text: '自分の考えや意見を、人前でもはっきりと伝える方だ。' },
    { id: 'A7', trait: 'A', reverse: false, quick: false, text: '周囲の人を安心させたり、場の空気を和らげたりするのが得意だ。' },
    { id: 'N7', trait: 'N', reverse: false, quick: false, text: '予期しないトラブルが起きると、強い焦りや動揺を感じやすい。' },

    // Cycle 8 (full only)
    { id: 'O8', trait: 'O', reverse: true, quick: false, text: '芸術作品やデザインの美しさには、あまり強い関心を抱かない。' },
    { id: 'C8', trait: 'C', reverse: true, quick: false, text: 'あまり先のことを考えず、その場の気分や成り行きで行動することが多い。' },
    { id: 'E8', trait: 'E', reverse: true, quick: false, text: '目立つ立場に立つことは、できるだけ避けたいと思う。' },
    { id: 'A8', trait: 'A', reverse: true, quick: false, text: 'チームで合わせるより、自分のペースややり方を貫くことを優先する。' },
    { id: 'N8', trait: 'N', reverse: true, quick: false, text: '滅多なことでは落ち込んだり、不安に押しつぶされたりしない。' },

    // Cycle 9 (full only)
    { id: 'O9', trait: 'O', reverse: false, quick: false, text: '言葉の表現が豊かで、物事のニュアンスを深く味わうのが好きだ。' },
    { id: 'C9', trait: 'C', reverse: false, quick: false, text: '何かを始める前に、必要な準備や段取りを整えておきたい。' },
    { id: 'E9', trait: 'E', reverse: false, quick: false, text: '活気のある賑やかな環境に身を置くと心地よく感じる。' },
    { id: 'A9', trait: 'A', reverse: false, quick: false, text: '異なる意見を持つ相手の立場も理解しようと努める。' },
    { id: 'N9', trait: 'N', reverse: false, quick: false, text: '自分の言動を振り返って、「悪く思われたのではないか」と気にしやすい。' },

    // Cycle 10 (full only)
    { id: 'O10', trait: 'O', reverse: true, quick: false, text: '自分の価値観や考え方を大きく変えるような体験はあまり求めない。' },
    { id: 'C10', trait: 'C', reverse: true, quick: false, text: '大切な約束ややるべきことをうっかり忘れてしまうことがある。' },
    { id: 'E10', trait: 'E', reverse: true, quick: false, text: '会話の輪の中心になるのは苦手で、端の方で静かに見ていることが多い。' },
    { id: 'A10', trait: 'A', reverse: true, quick: false, text: '他人のミスや欠点に対して、どちらかといえば厳しい目を向けがちだ。' },
    { id: 'N10', trait: 'N', reverse: true, quick: false, text: '予測できない状況に直面しても、落ち着いて対処できる自信がある。' }
  ];

  return {
    TRAITS,
    TRAIT_ORDER,
    LIKERT_OPTIONS,
    QUESTIONS
  };
});
