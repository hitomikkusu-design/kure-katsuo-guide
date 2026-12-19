import { LANGS, getLang, setLang, t, trArticle } from './i18n.js';
const navRoutes = ['home', 'wait', 'survey', 'katsuo', 'market', 'tower', 'rental'];
const routes = [...navRoutes, 'reserve', 'confirm', 'beauty'];

const routeMeta = {
  home: { label: 'ホーム', icon: '🏠', subtitle: '大正町市場で、待つ時間も旅の思い出に。' },
  wait: { label: '待ち時間', icon: '⏱️', subtitle: '今の待ち時間に合わせて、おすすめを選べます。' },
  survey: { label: 'アンケート', icon: '🎮', subtitle: '旅の声を、ゲーム感覚で気軽に残せます。' },
  katsuo: { label: '豆知識', icon: '🐟', subtitle: '食べる前に読む、久礼のカツオ小話。' },
  market: { label: '市場', icon: '🏮', subtitle: '市場の楽しみ方を短く紹介します。' },
  tower: { label: '防災', icon: '🌊', subtitle: '海のまちで知っておきたい防災の目印。' },
  rental: { label: '車いす', icon: '♿', subtitle: '車いすの貸し出し予約と返却タイマー。' },
  reserve: { label: '研修室', icon: '📅', subtitle: '2階研修室の空きを見て、その場で予約できます。' },
  confirm: { label: '予約確認', icon: '🔎', subtitle: '電話番号で予約の確認・取消ができます。' },
  beauty: { label: '商品アンケート', icon: '🌿', subtitle: '約3分・久礼のチチコ由来エラスチン商品の企画アンケートです。' },
};


const audioGuides = {
  home: {
    id: 'audio-home-intro',
    title: '月音香トークラジオ 第1回 ゲスト：西村雄正さん',
    duration: 'トークラジオ',
    description: '月音香トークラジオの第1回。ゲストに西村雄正さんをお迎えしてお届けします。',
    status: '公開中',
    sources: {
      mp3: 'https://files.yumenotane.jp/podcast/8-1-2_tsukineka_20260722.mp3',
      spotify: '',
      substack: '',
    },
  },
  homeUmehara: {
    id: 'audio-home-umehara',
    title: '月音香トークラジオ 第3回 ゲスト：梅原真さん',
    duration: 'トークラジオ',
    description: '月音香トークラジオの第3回。ゲストに梅原真さんをお迎えしてお届けします。',
    status: '公開中',
    sources: {
      mp3: 'audio/tsukineka-talk-umehara.mp3',
      spotify: '',
      substack: '',
    },
  },
  homeKiyooka: {
    id: 'audio-home-kiyooka',
    title: '月音香トークラジオ 第2回 ゲスト：どくれもん清岡夫妻',
    duration: 'トークラジオ',
    description: '月音香トークラジオの第2回。ゲストにどくれもんの清岡夫妻をお迎えしてお届けします。',
    status: '公開中',
    sources: {
      mp3: 'audio/tsukineka-talk-dokuremon-kiyooka.mp3',
      spotify: '',
      substack: '',
    },
  },
  wait: {
    id: 'audio-wait-plan',
    title: '待ち時間別おすすめ案内',
    duration: '約2分',
    description: '5分・10分・20分・30分以上の過ごし方を、歩きながら聞ける構成にします。',
    status: '準備中',
    sources: {
      mp3: '',
      spotify: '',
      substack: '',
    },
  },
  katsuo: {
    id: 'audio-katsuo-story',
    title: '久礼のカツオ豆知識 音声ガイド',
    duration: '約3分',
    description: '一本釣り、たたき、旬の違いを食事前に聞ける短い音声として追加予定です。',
    status: '準備中',
    sources: {
      mp3: '',
      spotify: '',
      substack: '',
    },
  },
  market: {
    id: 'audio-market-walk',
    title: '大正町市場 ミニ散策音声',
    duration: '約3分',
    description: '市場の雰囲気、楽しみ方、マナーを歩きながら聞ける音声にします。',
    status: '準備中',
    sources: {
      mp3: '',
      spotify: '',
      substack: '',
    },
  },
  tower: {
    id: 'audio-tower-safety',
    title: '防災タワーと避難の音声案内',
    duration: '約2分',
    description: '観光中にも確認しやすい避難の考え方を、落ち着いた音声で伝える想定です。',
    status: '準備中',
    sources: {
      mp3: '',
      spotify: '',
      substack: '',
    },
  },
};


const APP_URL = 'https://hitomikkusu-design.github.io/kure-katsuo-guide/';
const APP_QR_SRC = 'qr-kure-katsuo-guide.svg';
const SUBSTACK_URL = 'https://substack.com/@taishomachi';
const SURVEY_STORAGE_KEY = 'kure-katsuo-guide-survey-responses';
const BEAUTY_SURVEY_STORAGE_KEY = 'kure-katsuo-guide-beauty-survey-responses';
// アンケート・車いす・会議室予約・美容液アンケート、すべて同じApps Script
// （＝同じスプレッドシート「久礼大正町予約アプリ」）へ送信し、formType で振り分けます。
const SURVEY_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzLI-UOEdOpb5L8FWrrEBALXthbA7S7v2gbhqe7DYWTf73IgIgRCZFZLunUjP_ERf78nw/exec';

// Apps Script の e.postData.contents は 'text/plain' だと絵文字（サロゲートペア）を
// 正しく復元できず文字化けするため、送信前に percent-encode する（doPost 側で decodeURIComponent）。
function postJsonToAppsScript(url, payload) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: encodeURIComponent(JSON.stringify(payload)),
  });
}

// 美容液アンケートも同じApps Scriptへ（formType:'beautySurvey' で振り分け、専用シートに記録）。
const BEAUTY_SURVEY_ENDPOINT = SURVEY_ENDPOINT;

// フォーム表示ごとに1つ発行し、送信ペイロードに含める（サーバー側で二重送信を弾くための鍵）。
function generateUUID() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// 車いす予約は同じApps Scriptに送信し、formType で振り分けます。
const RENTAL_ENDPOINT = SURVEY_ENDPOINT;
const RENTAL_STORAGE_KEY = 'kure-katsuo-guide-rental-active';
const rentalDurations = [
  { label: 'テスト1分', minutes: 1 },
  { label: '30分', minutes: 30 },
  { label: '1時間', minutes: 60 },
  { label: '2時間', minutes: 120 },
  { label: '3時間', minutes: 180 },
];

// 2階研修室の予約も同じApps Scriptへ（formType:'reservation' で振り分け）。
const RESERVE_ENDPOINT = SURVEY_ENDPOINT;
const RESERVE_STORAGE_KEY = 'kure-katsuo-guide-reservations';
const ROOM_NAME = '2階研修室';
const RESERVE_OPEN_HOUR = 9; // 受付開始（時）
const RESERVE_CLOSE_HOUR = 20; // 受付終了（時）= 午後8時（ぜよぴあ規約）
const reserveDurations = [
  { label: '1時間', hours: 1 },
  { label: '2時間', hours: 2 },
  { label: '3時間', hours: 3 },
];

// 利用者区分と1時間あたりの料金（ぜよぴあ利用規約 令和8年5月版）。
const reserveCategories = [
  { id: 'kyoryokutai', label: '大正町協力隊', rate: 0 },
  { id: 'taishocho', label: '大正町の方', rate: 500 },
  { id: 'kyoryoku-other', label: 'その他協力隊・町内の方', rate: 500 },
  { id: 'gaibu', label: '町外の方', rate: 1000 },
];

// 振込先（前払い）。利用料が発生する区分では、予約完了画面でこの案内を表示します。
const BANK_INFO = {
  bankName: '高知信用金庫',
  branch: '久礼支店',
  type: '普通',
  number: '0191657',
  holder: '久礼お宮さん通り商店街組合',
  deadlineText: '利用日の前日まで',
  note: '振込手数料はご負担ください。入金確認をもって予約確定となります。当日予約は不可（事務局へお電話ください）。',
};

const surveyQuestions = [
  {
    id: 'origin',
    label: 'どっから来たがぜ？',
    shortLabel: '出発地',
    icon: '📍',
    prompt: 'どっから久礼に来たがぜ？',
    type: 'chips',
    options: ['高知県内', '四国から', '関西から', '中国地方から', '関東から', '九州から', '海外から'],
    placeholder: '市町村名や都道府県など',
    marketing: '来訪者エリアを把握して、PRする地域や交通案内づくりに活用できます。',
  },
  {
    id: 'reason',
    label: 'なんで久礼に来たがぞ？',
    shortLabel: '来訪理由',
    icon: '✨',
    prompt: '久礼に来ようと思ったきっかけは何がぞ？',
    type: 'chips',
    options: ['カツオを食べたい', '大正町市場に来たい', 'SNSで見た', '家族・友人のおすすめ', 'ドライブ・旅行中', '防災・まち歩きに関心', 'なんとなく気になった'],
    placeholder: 'きっかけをひとこと',
    marketing: '来訪動機を知ることで、刺さる発信テーマを見つけやすくなります。',
  },
  {
    id: 'food',
    label: 'なにを食べたがえ？まだかえ？',
    shortLabel: '食体験',
    icon: '🐟',
    prompt: '食べたもの、または今か今かと待ちゆうお店・メニューは？',
    type: 'chips',
    options: ['カツオのたたき', '刺身・丼', '定食', '市場で買い物', 'スイーツ・飲み物', 'これから決める'],
    placeholder: 'お店名・メニュー名など',
    marketing: '人気メニューや待ち時間中の関心を把握できます。',
  },
  {
    id: 'discovery',
    label: '久礼を何で知ったがぞ？',
    shortLabel: '認知経路',
    icon: '📣',
    prompt: '久礼やこのお店・市場を何で知ったがぞ？',
    type: 'chips',
    options: ['Instagram', 'X', 'TikTok', 'YouTube', 'Google検索・マップ', 'テレビ・雑誌', '観光サイト', '口コミ'],
    placeholder: '見た投稿・番組・サイトなど',
    marketing: 'マーケティングで重要な認知経路を測れます。',
  },
  {
    id: 'visitStyle',
    label: 'だれと来たがぞね？',
    shortLabel: '旅の形',
    icon: '👥',
    prompt: '今日はだれと来たがぞね？',
    type: 'chips',
    options: ['ひとり旅', '友人と', 'カップル・夫婦', '家族で', '団体・ツアー', '仕事・視察'],
    placeholder: '人数や旅のスタイルなど',
    marketing: '客層ごとの体験設計やキャンペーンづくりに役立ちます。',
  },
  {
    id: 'sentiment',
    label: '今日の久礼、どうやった？',
    shortLabel: '満足度',
    icon: '❤️',
    prompt: '今日の久礼、どうやった？気分を選んでや！',
    type: 'rating',
    options: ['😌 のんびり', '😋 おいしい', '😍 最高', '📸 シェアしたい', '🔁 また来たい'],
    placeholder: '感想をひとこと',
    marketing: '満足度やSNS投稿意向、再訪意向を軽く測れます。',
  },
  {
    id: 'request',
    label: 'もっとこんなんあったらえいに！',
    shortLabel: '要望',
    icon: '💡',
    prompt: 'もっとこんなんあったらえいに、ゆうことあるかえ？',
    type: 'chips',
    options: ['待ち時間が知りたい', '混雑予報がほしい', 'おすすめ順路がほしい', '駐車場情報がほしい', '子連れ情報がほしい', '多言語案内がほしい', 'クーポンがほしい'],
    placeholder: '要望や困ったことなど',
    marketing: '次に作るべき機能や改善テーマの優先順位を決めやすくなります。',
  },
];

const beautySurveyIntro = {
  eyebrow: 'ABOUT 3 MIN',
  title: 'カツオのまちのアップサイクルを応援しよう🐟',
  paragraphs: [
    'エラスチンは、体の「しなやかさ」をつくるタンパク質です。',
    '血管、心臓、肺、靭帯、皮膚——押しても引いても元に戻る組織には、必ずエラスチンが入っています。ゴムのような弾力を支えている線維です。',
    'エラスチンは20代をピークに体内でほとんど作られなくなります。コラーゲンと違い、一度失われると入れ替わりにくいことが知られています。',
    'この分野の研究は、日本の水産メーカーが積み重ねてきました。カツオ由来のエラスチンペプチドについては、ヒト試験で血管弾力と血管内皮機能への作用が報告され（機能性食品と薬理栄養 11, 97-108, 2017）、「血管のしなやかさの維持」「膝関節の動きのサポート」「肌の弾力の維持」の3つで機能性表示食品としての受理実績があります。複数の特許も取得されています。',
    'そして、その研究で使われてきたのが「魚の動脈球」——心臓から大動脈につながる、ゴムのように弾力のある部位です。',
    '高知・久礼では、この部位を「チチコ」と呼び、長らく漁師の家庭で煮付けにするか、捨ててきました。',
    '捨てられてきた部位に、これだけの研究の蓄積がある。それを久礼から商品にできないか——その可能性を確かめるために、みなさまのお考えをお聞かせください。（3分ほどで終わります）',
  ],
};

const beautySurveyQuestions = [
  {
    id: 'residence',
    shortLabel: 'お住まいの地域',
    icon: '📍',
    prompt: 'だいたい、どこの都道府県にお住まいですか？',
    note: '〈１つ選択・わかる範囲でOK〉',
    options: ['高知県', '四国（高知県外）', '関西', '中国地方', '九州', '中部・北陸', '関東', '東北・北海道', '海外', '回答しない'],
  },
  {
    id: 'ageGroup',
    shortLabel: '年代',
    icon: '🎂',
    prompt: '年代を教えてください。',
    note: '〈１つ選択〉',
    options: ['20代', '30代', '40代', '50代', '60代', '70代以上'],
  },
  {
    id: 'gender',
    shortLabel: '性別',
    icon: '🚻',
    prompt: '性別を教えてください。',
    note: '〈１つ選択〉',
    options: ['男性', '女性', '回答しない'],
  },
  {
    id: 'elasticityConcerns',
    shortLabel: '体のしなやかさで気になること',
    icon: '🧘',
    prompt: '体の「しなやかさ」で気になることはありますか？',
    type: 'multi',
    optional: true,
    note: '〈いくつでも〉',
    options: [
      '体が硬くなった、可動域が狭くなった',
      '階段や坂で息が上がるようになった',
      'ひざ・腰など関節のひっかかり',
      '健康診断の数値が気になり始めた',
      '疲れが抜けにくい',
      '見た目の年齢（肌のたるみ・ほうれい線）',
      '特にない',
    ],
  },
  {
    id: 'priorKnowledge',
    shortLabel: 'エラスチンの認知',
    icon: '📖',
    prompt: 'この説明を読む前、エラスチンについてご存じでしたか？',
    note: '〈１つ選択〉',
    options: ['血管や体の弾力に関わる成分だと知っていた', '名前は聞いたことがあった（肌の成分として）', '初めて知った'],
  },
  {
    id: 'trustFactors',
    shortLabel: '信頼できると感じた点',
    icon: '🔍',
    prompt: '次のうち、「信頼できる」と感じたものはどれですか？',
    type: 'multi',
    optional: true,
    note: '〈いくつでも〉',
    options: [
      'ヒト試験の論文が公開されていること',
      '機能性表示食品としての受理実績があること',
      '特許が取得されていること',
      '研究に使われてきた部位そのものを地元で扱っていること',
      '捨てられていた部位を活かすという考え方',
      'どれも特に感じない',
    ],
  },
  {
    id: 'interestShift',
    shortLabel: '説明を読んだ後の関心の変化',
    icon: '📈',
    prompt: '説明を読んで、この素材への関心はどう変わりましたか？',
    note: '〈１つ選択〉',
    options: ['とても上がった', '少し上がった', '変わらない', '下がった'],
  },
  {
    id: 'purchaseIntentFunctional',
    shortLabel: '機能性表示商品への購入意向',
    icon: '🩺',
    prompt: 'もし「血管のしなやかさの維持に役立つ」と機能性表示された商品があったら？',
    note: '〈１つ選択〉',
    options: ['ぜひ試したい', '価格しだいで試したい', '内容をもっと知ってから決めたい', '関心はない'],
  },
  {
    id: 'healthHabits',
    shortLabel: '健康のために続けていること',
    icon: '🏃',
    prompt: '健康のために現在つづけていることはありますか？',
    type: 'multi',
    optional: true,
    note: '〈いくつでも〉',
    options: ['サプリメント', '運動（週1回以上）', '食事の管理', '定期的な健康診断・人間ドック', '特にしていない'],
  },
  {
    id: 'preferredForm',
    shortLabel: '続けやすい形',
    icon: '🥄',
    prompt: '続けやすい形はどれですか？',
    note: '〈１つ選択〉',
    options: ['小さな粒・カプセル', '口の中で溶けるフィルム（水がいらない）', 'ドリンク', '普段の食事に混ぜる粉末', 'こだわらない'],
  },
  {
    id: 'monthlyBudget',
    shortLabel: '許容予算（月）',
    icon: '💰',
    prompt: '1か月分（30日）でいくらまでなら続けられますか？',
    note: '〈１つ選択〉',
    options: ['1,980円以下', '2,000〜2,980円', '3,000〜3,980円', '4,000〜5,980円', '6,000円以上でも納得できれば', '買うつもりはない'],
  },
  {
    id: 'trialSizeBudget',
    shortLabel: 'お試しサイズ許容価格',
    icon: '🧪',
    prompt: '2週間分のお試しサイズなら、いくらまで出せますか？',
    note: '〈１つ選択〉',
    options: ['980円', '1,480円', '1,980円', '2,980円', '買わない'],
  },
  {
    id: 'purchaseChannel',
    shortLabel: '買いたい場所',
    icon: '🛒',
    prompt: '買うとしたらどこで買いたいですか？',
    type: 'multi',
    optional: true,
    note: '〈いくつでも〉',
    options: ['Amazon・楽天などの通販', '公式サイトの定期便', 'ドラッグストア・薬局', '久礼大正町市場・道の駅などの店頭', '百貨店・ギフト売り場'],
  },
  {
    id: 'giftPurpose',
    shortLabel: '贈答用か自分用か',
    icon: '🎁',
    prompt: '自分用ですか、贈り物ですか？',
    note: '〈１つ選択〉',
    options: ['自分用', '家族や知人への贈り物', '両方'],
  },
  {
    id: 'wasteMaterialSupport',
    shortLabel: '未利用部位を使うことについて',
    icon: '🐟',
    prompt: '「捨てられていたカツオの部位を使う」という点について、どう感じますか？',
    note: '〈１つ選択〉',
    options: ['応援したい。それが理由で買うこともある', '好感は持つが、買う理由にはならない', '特に関心はない'],
  },
  {
    id: 'freeComment',
    shortLabel: '自由記入',
    icon: '✍️',
    prompt: 'そのほか、ご自由にお書きください。',
    type: 'text',
    multiline: true,
    optional: true,
    note: '〈自由記入・任意〉',
    placeholder: 'ご意見・ご感想など、思いついたことをそのまま書いてください',
  },
];

const waitGuides = [
  {
    minutes: '5分',
    title: '食べる前の小ネタを読む',
    description: '席に呼ばれる前に、久礼のカツオをもっと楽しむための豆知識を一つだけ。',
    actions: [{ label: 'カツオ豆知識へ', route: 'katsuo' }],
  },
  {
    minutes: '10分',
    title: '市場の見どころを確認',
    description: '大正町市場の雰囲気や楽しみ方を知って、短い待ち時間も散策気分に。',
    actions: [
      { label: '市場紹介を見る', route: 'market' },
      { label: '豆知識も読む', route: 'katsuo' },
    ],
  },
  {
    minutes: '20分',
    title: '久礼のまちを少し知る',
    description: 'カツオ、商店街、港町の暮らしを軽く予習。食事の時間がより印象的になります。',
    actions: [
      { label: 'カツオ豆知識へ', route: 'katsuo' },
      { label: '市場紹介へ', route: 'market' },
    ],
  },
  {
    minutes: '30分以上',
    title: '防災タワーまで意識を広げる',
    description: '海のそばの町を楽しむなら、防災の視点も大切。観光中に知っておきたい備えを紹介します。',
    actions: [
      { label: '防災タワー紹介へ', route: 'tower' },
      { label: '市場紹介へ', route: 'market' },
    ],
  },
];

const katsuoFacts = [
  {
    badge: '歴史',
    title: '400年続く一本釣りのまち',
    lead: '久礼でのカツオ一本釣りは、400年以上の歴史を持ちます。',
    body: '江戸時代から続くとされる久礼の一本釣り漁（土佐藩のカツオ節奨励が背景にあります）。竿一本で魚を引き上げるこの漁法は魚体を傷つけにくく、鮮度抜群の刺身が楽しめます。藁焼きたたきは家庭料理とも言えるほど高知の食卓に根付いており、高知の人々は楽しみながらたたきを振る舞います。今も現役の漁師たちが受け継ぐ、久礼の誇りです。',
  },
  {
    badge: '文化',
    title: '市場入口に並ぶ8体のお地蔵さん',
    lead: '大正町市場の入口には、8体のお地蔵さんが静かに並んでいます。',
    body: '女性と子供を守るお地蔵さんとして古くから信仰されてきた8体のお地蔵さん。妊娠したら安産を祈願しに来る女性も多く、子供の健やかな成長を願う地域の人々に大切にされてきました。お賽銭が100万円貯まった時、お地蔵さんを守る3人のおばあさんそれぞれの枕元に、ある夜お地蔵さんが立ち「屋根はいらん。子ども達に使ってあげなさい」と同じお告げをしたといいます。そこで久礼小学校と中学校に50万円ずつ寄付されました。寄付を伝えに3人のおばあさんが久礼小学校の坂を上ってきた時、大きな石の音がしました。何事かと校長先生が覗きに行くと、3人のおばあさんが入ってきたのです。校長先生はその音にひどく驚いたといいます。お地蔵さんも一緒についてきていたのかもしれません。地域の子供たちへの深い愛情が、今も語り継がれています。',
  },
  {
    badge: '文化',
    title: 'ふるさと海岸の青柳裕介 石像',
    lead: '久礼のふるさと海岸（久礼八幡宮前）には、青柳裕介さんの石像が建っています。',
    body: '「土佐の一本釣り」で久礼の漁師の暮らしとカツオ一本釣りの魂を全国に伝えた漫画家・青柳裕介さん。その功績をたたえ、海を見渡すふるさと海岸に石像（記念碑）が建てられました。久礼を訪れたらぜひ立ち寄ってみてください。',
  },
  {
    badge: '伝説',
    title: '双名島（土佐十景）',
    lead: '久礼湾に浮かぶ弁天島と観音島、2つ合わせて「双名島」と呼びます。',
    body: '昔、久礼の浦は台風のたびに大波が押し寄せる浦でした。見かねた鬼の親子が大きな岩を運んで島をつくり、「双名島」になったという伝説があります。鬼が金棒を刺したといわれる穴も実際に残っています。久礼の漁師たちにとって双名島は海の守り神として祀られ、漁に出るときは安全と大漁を祈願する大切な場所です。',
  },
  {
    badge: '由来',
    title: '「地蔵町商店街」から「大正町市場」へ',
    lead: '今の「大正町市場」は、もとは「地蔵町商店街」という名前でした。',
    body: '大正町市場の始まりは明治時代。漁師のおばあちゃんたちが魚を売り出したのがきっかけでした。大正4年、市場周辺で大火事が起き、230戸が焼失しました。そのとき、大正天皇から復興費として350円のお金が届けられました。町民はこれに深く感激し、それまでの「地蔵通り」を改めて「大正町」と命名。大正天皇への感謝の気持ちが、この市場の名前に今も刻まれています。',
  },
  {
    badge: '栄養',
    title: 'カツオは栄養が豊富な赤身魚',
    lead: '高タンパクで、鉄分やビタミンB群などの栄養素を含みます。',
    body: 'カツオは良質なタンパク質を多く含み、鉄分やビタミンB群などの栄養素も含む赤身魚です。季節によって脂ののりや味わいが変わり、たたきや刺身など、いろいろな食べ方で楽しめます。',
  },
  {
    badge: '部位',
    title: 'ハランボは脂のりが自慢の部位',
    lead: 'ハランボはカツオのお腹側、脂のりが豊かな部位です。',
    body: 'カツオの腹身「ハランボ」は、程よく脂がのった濃厚な旨味が特徴。市場で焼いた串を片手に歩ける久礼スタイルは、気軽に楽しめる名物です。串の大きさや量はお店によって異なります。',
  },
  {
    badge: '季節',
    title: 'メジカのシンコとは？',
    lead: 'メジカのシンコは、ソウダガツオ（主にマルソウダ）の生後1年未満の幼魚。久礼など水揚げ地でしか刺身で味わえない“幻の味”です。',
    body: '高知ではソウダガツオを、目と口が近いことから「メジカ（目近）」と呼び、その幼魚を「シンコ（新子）」と呼びます。旬は8月中旬〜9月下旬ごろのわずか1か月前後（漁や天候で前後します）。とても鮮度が落ちやすく「朝釣れたシンコは昼までに食え」と言われるほどで、産地以外ではほぼ刺身で流通しません。久礼では、皮を引いた刺身にブシュカン（仏手柑）を皮ごとすりおろして果汁を搾り、醤油でいただくのが定番。モチモチした弾力と濃厚な旨み、ブシュカンの爽やかな香りが絶品です。',
  },
];

const marketGuides = [
  {
    badge: '概要',
    title: '大正町市場とは',
    lead: '久礼の食と暮らしが近くに感じられる市場です。',
    body: '鮮魚、食事、買い物、地元の会話がぎゅっと集まる場所です。観光地でありながら、地域の日常にも触れられるのが魅力です。',
  },
  {
    badge: '過ごし方',
    title: '待ち時間は小さく一周',
    lead: '長く歩かなくても、市場の雰囲気を味わえます。',
    body: '店先を眺めたり、今日の魚を見たり、周辺の路地に目を向けたり。短い待ち時間でも、久礼らしさを発見できます。',
  },
  {
    badge: 'マナー',
    title: '市場を気持ちよく楽しむために',
    lead: '混雑時は譲り合いとお店への配慮を。',
    body: '通路では立ち止まりすぎず、写真撮影は周囲とお店の迷惑にならないようにしましょう。ゴミは決められた場所へ。',
  },
];

const towerGuides = [
  {
    badge: '防災',
    title: '八千代タワーと純平タワー',
    lead: '久礼には2つの防災タワーがあり、それぞれ愛称があります。',
    body: '「八千代タワー」と「純平タワー」は、久礼を舞台にした漫画「土佐の一本釣り」の登場人物に由来しています。この漫画を描いたのは漫画家・青柳裕介さん。主人公の小松純平とヒロインの八千代の名前が、地域の大切な防災施設に刻まれています。',
  },
  {
    badge: '観光客向け',
    title: '到着したら避難方向を確認',
    lead: '楽しむ前に、まず安全の目印を一つ覚えておきましょう。',
    body: '市場周辺では、避難場所や避難経路の表示を確認しておくと安心です。地震を感じたら、海を見に行かず、周囲の案内に従って避難してください。',
  },
  {
    badge: '注意',
    title: '正確な情報は公式案内で確認',
    lead: 'このガイドは観光中の気づきを助ける補助情報です。',
    body: '災害時の避難情報や施設情報は、自治体や現地表示などの公式情報を必ず確認してください。',
  },
];

function getRoute() {
  const route = window.location.hash.replace('#/', '') || 'home';
  return routes.includes(route) ? route : 'home';
}

function navigate(route) {
  window.location.hash = route === 'home' ? '#/' : `#/${route}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function button(label, route, variant = 'primary') {
  return `<button class="button button--${variant}" data-route="${route}" type="button">${label}</button>`;
}

// ===== マスコット（大正町子さん & メジカのシンコ君） =====
const MASCOT_ALT = {
  machiko: '大正町子さん',
  shinko: 'メジカのシンコ君',
  'machiko-badge': '大正町子さん',
  'shinko-badge': 'メジカのシンコ君',
};
// マスコット画像は data URI で同梱（別リクエスト・SWキャッシュに依存せず必ず表示される）。
// 下の値はビルド/生成時に注入される。
const MASCOT_DATA = {
  "machiko": "data:image/png;base64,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",
  "shinko": "data:image/png;base64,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",
  "machiko-badge": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAAB4CAMAAAAOusbgAAABXFBMVEX////kVC/jVC/XUS/kUy7xVCnjVjbgUy7pb0zVa1CpcVWJeG+vhVveYCvfkWH4p3j7tpnvz7P84cb37tjn18yry99klqtUltORjo7NkG+SaVOwi27yxpXz3rfSz8zWxrXr6ej66NT6xqiwTC2eVB+JWkl3QRFRKBVySzbRrpORg3ZxZFeNMRU1GA4mEgscEA0YCwcnGhY4KSVXNilMQjdwVUlmRzlCLShKGAsNDBAsIB00IhyeNh0kDQUaFhdGMyz2r4mUSixuMBNZQzlUPDX82br73sGqallKODNSTU2qmY0yLzG2pZXLuawnJSb7+/o3NTdybm379edtNCb7m4GXm6TwkHCxrq3nNBiCf4BKPUFdWWjW5ez4vKPJmonpjyn7l3s4O0MuZp4OedkDOG8VGyUCY7oyiNQAaMcFb9ACSZEbICkoQ2A2W4oJLFECWrIAVagAc9j5UxuStdlSohTSAAAAAXRSTlMAQObYZgAAG0pJREFUaN7VWwlX2lq0vhYFBRTB1AIygwICCQkEMJEEZZAwhKEiWhxqC1bhXof2/6/19j4B1Hvb+3qnt9bbKMYpH9/e3x7OSfjll/9PtrCw8GZhQadb1OkW0P5vMHWLYEv6paVFzZb0i0sGHbyS/xJ0Ua/B6cljcXq8qNfDCwH6b/4j1CnM9438Yulfx9Yc/L8ZEl/S/Xs+X9AtLb1kqtcvL68YTSaT0WxcMa6srhieaevhD/8l2khWP8ddXl6zrFttGxvU27eb7zanZncsL+tfEF/656xfsgWiaw6H2ejccrk30NwbHjSve8O34Q9YZtjwD/p/Cr3wrCfdajC0HQqFdnZ2wuGI2RF1ucE0fDiwRndj4XjQ8Cy1fwC9AGKZwYbiOwiZSNBMkqYZhuVSad5sNm9twVOMz2RZOsnQdC4enLtc93dxdTOyhmAIWCIknJpJps0Rmk2wDLO3t8eQAzCaoVkhITDidlA/C/XfI/1mFlzDfi6RzyeTDAsmsCyzbXGICVFgNSNfJXIERstrFsuawTB1+N8gvTB3cjyXz9P0FAXPbbZYIqwGLCCugIeCyIpZThQ5i8VScBzM8/6vkp4pGegCWYAVaJYGGBHMYbGYk0JWlmWOEwGQ47KcnE2LXFpOpdKWApgjFZ8l919K6oWplg26Qw0WuUkCQqS5NHByCIk0MVnOiul0MZLORLhsqhSJZAoBV6FgMXNh3TTSf4HzwoxuPDeFJV4GRoDERSwW11pKjBQjzm0+FpHlCG82xpx8OrLNmyPOcqVSCSByappbSz8d6DezdAC6NOqGgYcoykU5LRcznNEVcBcynJN3mp1mM+I7oag4Mymj0WhOOcoVm81vCxSMYuRIr6X0TyIvLGq62gctszO6HFctFlMZPuJMOQJutysiQwEzOY3OSDoS48GKcpbn4VuXDYC9Xq91/SBtPDL8hYxe0MKri+eTM1iWk6vZInjS6DRGeFfF5nZvp51OZ4TPFNNiOlUCK4pcqcRnzDabLRpLC5yyFU3xzu2Zun8CVxstdLkprkDY8iXZaSRWdbjh3O7tDF9MF6vpoiinSyX4yCZSILCI1e+v1VnQgiA4zXKkmAka9D+VVQtaIwJceiYpOSvzfJY3Gk0QVj7i8vuBcaRYLCLRrIjPpZQMDwhF1Ob3pmMNN+X17qadGblaKh38nLY1xwTD9LRkcDJX4jLbcmYb4gi+zG6BcjZs1qIGLLNysQRHcjEiF1OgLJu/2aA2NsAnfu+uuZ6Cl7RPYqdf+Alcvbnh2SW4qlyV5Spf5UrFaqlaraZiW7ux2K63kS0BIOAi4WKpGjGn5XAEcMEQlpjbi/8kygdaVv0ZspbAum2rv+VTaJVVszJX5apZDkDhQ5YTaQETGzIa+VbDOfAlJLI5WgxnjAW3jaSSjTzBN+5YCmKRTWkN6084LxBdGQ6dro0WlWZELpttw2eWA66AUJVZmk53thqNjFjEb8O5bFYuRcwFd8DhALFD6UDUCkGGY7dTlqGizpB/nFRLRFn7osO90fXtKlAhoRpzqlyaAgvJdA3GHlsDClgWeELZMDocASwZNuJfDdgdcJX9BHk3EzFGaK76XvenDUNHCAcTTpe72+22KIXNchwraLiAzDExrw0l3cnwB2bHerlctpKolqdBJVxt5cJxwNtoNNy2DcrqshhpqHphw58ga40wmIu4LK4NRO5BBrMiRhcEBrjsrlsTTdntLpfdtmeraJBadNcL3o4MDTtd8/spW/kkzNIJ8eBPnK2N5PGdNWjlSLlrguoBsq5Ws20Ud2R3hlVG8VRstlfQ8yNXvwoNHLpaorMbtdkCEVqEyhf8IWXN0UunYbPLRRh76yCvKgBD54WGC6JFvRDg8kv//t6odFIoxmJpOk8XKfjeTGOg3uv03y+d2jy5dHp6CMDI11XEEg3dPlutclzEsQ6aJWDQ9MACPwTeZdKdGgy9tWqe3QXfNxJZRD4gBeyPztZ0d3p6Gt7a2Oj6veY0i1kkQz5xLGs8sZSBI3EolEMrBeDlVx6eH3rT9SLkkJ2i+tWkCGpsJlgondXS952tzRxA+FR0oJtlnChFlYNxCibK7JoFYdzgau9uURarfM0bwI4/g3vxAhqcmM+LCmv3UTUxGfPWGlwS4iWX3hu+p6/FGeH9sBdTKZ3ECSABsDTUr5LFSlK0Yt0VQTXJZD5RapQ1D1RmsFPwhsLk2YbvTG62qFgywW15uSSHeSF/j7JWK5FwLoaK9rVhmBWhegBprlrS2nvF7Y0xMHDKRSXDMUXrM+YLytCd8nnB0/JkOy1fU8zvuq3ppIhB5lLfoTyN8NLpfiJqA8ZNVYI+jMKC4BRLRiBXKe/WFKCq7Pb6HqppqnZsc74vU8tbz+eZM18/J3tavlii5rfKSRGTkssG/zgTaD0THJ1nnOBqj4K4MFOSnstntLbTkOm8EOu0E6LSozxNU/MF1+ci7RUT+STzIZtL9FqtWq5m88rJBBZcTiZRfiVsrTvsx3PQhiEZOm1JRD/L0NbSJX47U8AyXOmLiURHocGTRdnu81FeUpwrL+sWHCFwPpnPwd+2Wn056nenGRabWDYr7v8+l5Gv4TTHpvIsrI1gtSIgbjGN5ZI3ykYXSqsSy+djPE3n2Z6vL9tbrY3navnC114uj5bI5Xlfy1P02qxpqLulkginPsQ56EVj1ua7Q8m4hWMHg8skkStmUhiZorOYWiOlCs6YtQtAmIPgDaqeVot0IA36GRnEBX+TP8zlFAB2Wm3eYlhAYPAmF3y9oEJNLwU5c8GRZUWyGuLSReQLjPkivW0hs3KNzsc6+QTklx3HBHBkdxbYl+Jy8zlYbCUODw8BmKpB6vNhKEWlBE5TcaKl10kcdLiiriKtzXdyOpXWujCslbZdpMN3wMcKncgn8lynI9Ig2tbU1a8Y+3fD4Rx9GA8d8lAPApWKNxOGiGVhGcuwKUwf/ZsXhBeXjBaXy7oLC26UM+mD8AEeyCa2SdVy80muWQTGedQOnWD7xNevpEUsmoqHQqvBUBxk4LeWK1Y+DJpmAZhmSUbNdU3K5fKaxeXe6DNkjJax0GDqgcZkZtuN8nWnk0WPAnynwAnTXF4vof02yhkKrgZXQpFmq1sJwLAA5bKUJWswYTr4vagehuU17IVeAXUla12JwyOOY3g4n3XLJOb5c57gQrvN5RIxDPIfRI3yMoaMq6shk89fCYBFi6VUJsJAKaQ5UrDnQzZJYpg6AJhqQ+WARTA2B4CF0GSFZAZoeHkxl+B9HZANYoN2wjy62vYqkcsFN6kh5lVjyNmsXFxcBC7W+VRq22FmkXG2VNI978ss4OGy243N3wezJSzsiZHZI8vRbNWLlL27uZKvT+fChxDlcOjwMOZD4DljRC9HtS7t9ka91ov1C0S+3HLGLetGEuLZwkL3rK1l5IvAkojrjhKZonHwEGFUi/ptkFCgTo+nGj6MH+bCodD+oekZWKtgLzzuhsEMUNfJp/fAUYgxrMRgg3+/hEXjuUGcIHCr66mLdRS0BgysQdZVcRdwK5DI4VrLfngYAs2urKJoN170plfzHnAvBwLrYBf46TwoyJhMMIm0tSA/Z3Ghu+He7Xs7OHbI2hQNfs4CLleSeaublKgj5zkVix8A7Ko5GPF0K69gXymsAsgXGvJFeeu9CdaACZykuKxu3pTJ6sFJuWOMoEqchlrkMxlYm0CAscxmGzhtVSrWy2bLwx+srhqvVkM1f+WZ8HQNga73o+IQdwocuLjo5+gkzcFyCBclutlqhoTYIGZ4KOK4z4H1OQNWhQgzNEwfmaIcw5pZKVsDVn+Xch6EgkHjFlWuvODotnqj0UtHzXEZdc8YAzSqK1BpijjUo2CFbPVgacqYAOto6EgCw4hymwQXVijgluQehAXYR4o17AflADysFWvDbHY0K+UpS6BpjW4dHQSDuqBOp9s/NJLEQgPkAAGGEUolW1Pg0HkJIb04mGdwmwyqB0qKJFNWYDMRnFlg7cvz3ikHIIFxcwWgJFWImsvRrW1A1BNb0ev3jygNGV8m/Fmg4u8ncHzD3Sqgc6Cf5hPu8Szt0wLZdZBo0ok5VWCZ1Nb6egSkJcsZPhLzIuG5YOATgQG6Caj6l7Z/pOUXuiRQIcC7CVxri7gPJ1fJGKKbufogIQnAWUTa0L5wkBRw4yiawsFLhjgX7VErCoUggwUCWoy3gnPIFfK5f1l5RsanMsUnBKyHQKguc+G5q8nUI+B2IbwkUdBmASbJW8tWy8pRDsMMEx/Evdgkjj5eXy+gWsukalwG8UrB8snHk5NlAh9saoVsZuVKM5tHTqII/UdgtIUjqIsUzwNV27mrirhjydASvbdbLp8sW05WIglY08uwbCw2SISPEVlzNVaVyyCAEjs+/kiAvdNJbGaUCZoKqBrdySS5mn5arUlexVVBEDCJOGwiyJmp2SonFovlZDl4EEmlUhGzq6xJC1ExS4gnbc2jk5OTKe7HY/D2ETWtn5qBCoQ8Q/Z/88k9SWn6lqeMicsPYLFSzfDbvMgwZAeRZXb9tgIAX51Yll1WkLGVpAcpvgAc0CIIK6kVDffjMXleDl5Ss0mM/IGfUvJwNgmHxFKn72t1Z/teZJkYh8BnAHhbREzUIB3bsAWA8MlHy3JAS8tpYpKqAGLVlk7U0crM0cQwxNN+gX/hp0zTDTOWga4C5p8xJutiYKxWqwA9B2Zlr78MjNdOLGtr6+UZMsnMKV2ian9zZe5o+DgBT8+alY0EGEQDwlXrjOppEeBZjMngcwB1BYtVmiMBhqRjaehJgAxx/ni1fAKzEzzKkJc4zZSnfsaTU0cnx8eE7zHAH11Q8/EPHtYO4oJuP6h7HYLbN+lfplMwK6hQxaFMzTdO2UQNfesC4I8WF1k8kewoV17wxeXyxREBRtjjlUuKmrcMGIIGZGcScK+TOIi3mgP2VR7rdZDBqszhGMoSTeOTWKtgwUfvkh4xT8wXsADsu3QQxvh0dFF+xvU3quQKitD+UGfazVbL01HVwfa8cuFmj16BZT/HkQaBS2JWBXkx4q4bmxxKy+a3Oi78/sqzPbde6nJFA/54RAFhzfwgKwEXQ6paVyVJgdWHXZUGm5/eL74smSsmDms4qaakS8CCQmKTdLFmRTQsu9u5lIPyv8CdjQEVimpeYlKdXM5hyzaqkcbrYgDNJPdk+3nLo+y1N999Hu7Phy5Utb4xYGnoXBBpzVSSAjSdkPmtRtSx5UxBCc/xUc3T80FLy1fKT11AQaOoKWGYrRsKjWpm9zhlYOqfg6jUUWfz881NfXU+ZuIKTn/ZqzOChqeqoqqtoEgGAngC3E5jXwPohnW6UVp5zhkbNTU/yV0bVVNg5MDrUck6rDdaPo/HrnKbX25v7sZV/XwnlwxBwX5PRV+TC1fT62cMIzxfS5seJGllq+kHZP80zkRLfqhWASCOP6SapiKLDoY/ZpU+SupakqTJ5qe7m5vbYYRc5l+Y73DtX/d6VaQsENZ4BQ0vFrKvkcGg6qb43SZVmY5c04hXiB8ob9RUFOkEXoGM9ewmqJAte126/vW38afPd3e3tzf3OAdMp8w3OOnqGKHTU+oYZhEkDVJLMsL0Eh4xiWFpUtOg2OfzYpU31ZpN61xpILBmw8TXpWSSxshInXNSL3yb+frml8+34zvEBeDg0uuB3pBKJtuDwYd2tU0og5QAigBjwYMfSPADvGbK0FyVQ3A6IWYchfUCfKysbL/HpVZVgWUKSyfVDrq41+l0YvT1u08PD4+PtxpwffXFlhOp1pemOmYdKEzAzYg8TGfYo8HzgqCK4HhG2oOYxQals36zXzvD5VsytQadyQJtZOUQvHDW9DSjpn7TLgv282anzYzUyej+0+fbm5vxzS3azWNd9wKYBHm55bErKsPk95J7alqhWWUwuAbP10nc0c17sqnv8dSaHk+z7212JsAs89GCBu0zkmclztQEjzc8/vOOUFdHv/725dPd8PEJcIEwwb0dyy832d6QVZsfZd/v2e32vsfnM0EmDAYDpd1ug9TBs6xi98FpaxBZT99uupbYEZ18P8O1RJKsKjExL0V5Lj3dVo+7v/mMYhqji2/GDwT35mH8Ys022+W6aL2yXppJCvVrCDmLox/boVpdX7PZhw9wdX1Pkkb5XAZhC3jhdjtPSyNJMkEye5oU1IvrxydwL8b29u7h8YbgAnDw1baPtmx7DQylVVGTe3sQeFVRWDv8wAue9Ho8lLf2gQFciY4fGgvELAVzOIc/Evo+X5eifIgMcb15AB/f3aGnEfbhYfD6shsJst42BWza7R5Px+6BtWPvrNMBz9vVjq8FjoZf+ijv2a/XiCFJyfj+oaPgsriA8nb8cG/EjtgP+EfUBpyndv9IGANl8DT4GnAfnKQVPm+wkQZV0HA7nFzKwgxMip1GXeJqvq7fh7iQsPbhPTNC5L3cKSC7SJQj+/E8O1JH6BqICf5f5/7uiagKQvyAdB8ePulw/Hixf0smzeUu/k+H26WsjdRWlK9ro4p3IAygl8K5PLVYx96kPL+N2AkAj5K509P9DFAGTx+enuYldjJhyX918VTnyhi4QnTHYwR9BBvof3eDCFk/EXn1xS2ow+WjoxWz2CEOmLR7PiThq12PhsPxb/b+b6MRZCg7knL7p6fxmLW87treR2BVVSeSaa6S/v0jAt8MHwnq4/hRp1/83b7xjLJP4SmbP3CyXrY6cvDiPYoEciYNpjMaPt4+jMefemPAJe09d/r169e4aaPbzHyFlyCp16o6mjqKeO9+DH3hYajBjh8Hz51pZm/w/hy9tdUPN/x+68kFNP7jbYWzp+u9LjmHh0etPD09PXz5Nh4BxId6XU0g8OKO3dcJwcE+XZ8MBpJkn1P21IdYNIYPyBYeQf0fr9uTVF72dVIwZBxf2MrWk0KlskuzPVQUnEK5v326ReS7u8+PkjoZ9K8BePUrIr+3F/FAx9bbZ56OUj2fI9vvIcTDsQY71gj/7vYM0in0x1WTzX9x7K+UP+LVnmaKtvu6mJmD0Q2yfbp7evoMwIq9f96ztwnjr0uGxAF+Xc21e55zz2DSeK4Fyvju4X48NSJpw+8uhvxiIBmWuvT7A7DYPi6UK9bj4yjPdjxQDwajB+Lm28+f4ct4pJx5ur1Om0YPA2KKMP+aU6sDX7/NDHzP9e/+ZgzAj4hLJP3Ha7ka5WCTTC9W8LP14wXl92aTioeyS1CF7hD4yxf4MhYmAxhmJioTR8JLOxr+1SGr2vv25kD1PEdZGQ6njH8jy9M/EJ7uaBoKZLMDB7rCOu7S8ayk7KqQEIh88/AFPP55qJ55zhSPvc4kVpeullYPr4jHv+4zEPlJ54ydycv37t3Z6H4KfPCjy+bafL2CSxUySVpx08PKK3Zpb/h0hzUPGtznG/D1UO0MRiPF3hb4neWvS/HQ8tcreCztMHVFGdjtdcWH9ebdt/N3786v74eAOhwPTvU/uhVFu/Z0MlsZAbx1xVEFjDFoGcouFN2bGwjy3f1E6YHBsqBhCq2t7ixfQbmGUB8mYPKAMl9nPW/ffWu9/QbV6/xsD4HHv2rKWvgxsL4wxYX50XWQYuvSGMN7i8i3D5/eweFIuO70IG/qkwbFmyHClm63svw1FM9J0MMhCnv2t1/eAWrr/N2XuxG4ejgkKfyjO5204Wt5fb48Kpvo5N4YG9vdEwF+/PTu89PDSBpA84LRUOi3ouHDtXKg212/ikZ0h1K9Z/f0FWZwDrn87cu38y/vvn24B0dvE1zDLz8w7XrbsrVMNk0xzhnge4ud7Y44e/jpy9PT4wg8aodpuT5qtM7f6yobXb9/3dbYvzpgVHuv3+8M6v1vX95+e/cWSLd6UOExwKf6P7n9RUNeI8C4d1beHaEwxjd3ULHuHh/ub1FbIwXqhMfeaUuNVj9+vLFhs9i6Pt4QMLJtiHEfov/py5fzllbBqPr9gGwHLf3JLWXTG7lOytM9wUpNguQf3sPIBkXrYXz/6ctnEPV1p7Np2uzUJbOVX/F3N/xlf7e2v1ZxhFWU9XVdGLxFVJgampS3I+pOf9eG/2jarVz6E22NAIwlUiqHwwdAfhz++vYLiFpV+v2GUoX2tGKKr3fJvaFU5GuhVZCFAVTNZn9wDbhUY6vWvKC827jzByf95U9txhkpA7CTGQ1B03fjIU5u94N3d3c39yqMRudNDyy2QjtAmCDX4kvlbjnCxDweT68Xk/o+7yVfw5XUkV7/UzeTPXsbcN3RdDg8QdLA+WE82vx8+3QzUe0Q4oFHUdkiIdzd6FKZr8sb3YpRuoYg28/OJFPTSnVMzdpgelPCT9ytOL31ay1QwSBvhUOh0ePnp1ssAxNYeT09TIiCrvvXKpNbrviRb3c39PUjUDcnVPyd0pOE2K4iqO1RSqc3/BwuQSYTfoDcE1DcuQpNbp/uoNYPh0D96XHSHsCiCBtyfr+wQYC90BcD8HUtoQ46CjRNdW90P4IynTH83N1crzgvF8juLBu6CkE3frgfDjHcIOrJZDJS+r22mlvF+37dLnds/3TJ5XIHVg8n9clEPevA/Du+37vfNvysn1/FWY9XUV3cztVVeHR7ew+ckfE9zFvqQLlut1XR4iJmjp9+XYOva6fQGSfQnxSlDgWACy7+Ndzn+1/X1ivW7cTVVYgZ3o7v7yGnYIUrKb3+ef+s01YzABa1OLZS8fj+miNqWT3dz6sD+9vzfg8m0sFUVn/p3vbZLaHLFrc5v3O1epgaP97f32LdHKnX9r6v2dhsSxyfTsttvB01lUqn0+FcLgfrHfhtv99OzW46/okbFL+HvLi8Rh9eXe3s/HoLwGBjAPYA476iCoxab7fTSkwzJZ0W6aSg9ryeXuNodl/kX7/TefafhlAY5LWTeryHWfXz7XCiDvrw8FyryUn7em5tOG7XpT1B3LTbzX/7ZuNXpA2rV6s7IdDWu2+bN0OhrnSgO/VUdU96AUzA6xNJUmOOoF7/N8L7Ann+ulev4iHxfvPbJ+gTuIYYdEDTk+SkPkVWZpQnUi6imwV36e+/beHNM2lD/MPmp8dPv42k9ma614PFMwCr1+0pLFq9XS8939H9d+lOSc/9vWjQHw3O3vZG0CI6Ht+5XVWZSX1KWUHC6eLBy/eP/NO3Srx4Mwp01eWVVKrm6fl852fqhIHF4URtt4GpXIwEoSrP36Txr7w5ZMaajBGGRYNuZSUajW4VxUQiIWa2ndvGYHB18ZX9W2/FmUPPn5bgJRh0utVVw+rS6tJr1H/xXTi/vAr2LOaL3zPdf/B+rze672P9t6hT3j8GNyz8J+/v+h062AwPIq1783/zfrr5C/hH7+D7H6nJCNF33EvIAAAAAElFTkSuQmCC",
  "shinko-badge": "data:image/png;base64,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",
};
function mascotSrc(name) {
  return MASCOT_DATA[name] || `mascots/${name}.png`;
}
function mascot(name, cls = '', withAlt = false) {
  const alt = withAlt
    ? ` alt="${MASCOT_ALT[name] || ''}"`
    : ' alt="" aria-hidden="true"';
  return `<img class="mascot ${cls}" src="${mascotSrc(name)}"${alt} decoding="async" draggable="false" />`;
}
function heroMascot(name, variant = '') {
  return `<img class="mascot hero__mascot ${variant}" src="${mascotSrc(name)}" alt="" aria-hidden="true" decoding="async" draggable="false" />`;
}
function heroBadge(name) {
  return `<img class="mascot hero__badge" src="${mascotSrc(name)}" alt="" aria-hidden="true" decoding="async" draggable="false" />`;
}
function mascotFooter() {
  return `
    <div class="mascot-footer">
      <div class="mascot-footer__pair">
        <img class="mascot mf-girl" src="${mascotSrc('machiko')}" alt="大正町子さん" decoding="async" draggable="false" />
        <img class="mascot mf-fish" src="${mascotSrc('shinko')}" alt="メジカのシンコ君" decoding="async" draggable="false" />
      </div>
      <p class="mascot-footer__caption">大正町子さん と メジカのシンコ君 がご案内しました 🐟</p>
    </div>
  `;
}

function sectionTitle(eyebrow, title, description, badge = '') {
  const badgeImg = badge
    ? `<img class="mascot section-title__mascot" src="${mascotSrc(badge)}" alt="" aria-hidden="true" decoding="async" draggable="false" />`
    : '';
  return `
    <div class="section-title${badge ? ' section-title--mascot' : ''}">
      ${badgeImg}
      <p class="section-title__eyebrow">${eyebrow}</p>
      <h2>${t(title)}</h2>
      <p>${t(description)}</p>
    </div>
  `;
}

function waitCard(option) {
  return `
    <article class="wait-card">
      <div>
        <span class="wait-card__minutes">${option.minutes}</span>
        <h3>${option.title}</h3>
        <p>${option.description}</p>
      </div>
      <div class="wait-card__actions">
        ${option.actions.map((action) => button(action.label, action.route, 'secondary')).join('')}
      </div>
    </article>
  `;
}

function guideCard(source) {
  const article = trArticle(source);
  return `
    <article class="guide-card">
      <span class="badge">${article.badge}</span>
      <h3>${article.title}</h3>
      <p class="guide-card__lead">${article.lead}</p>
      <p>${article.body}</p>
    </article>
  `;
}

function infoCard(title, body, tone = 'sea') {
  return `
    <section class="info-card info-card--${tone}">
      <h3>${t(title)}</h3>
      <p>${t(body)}</p>
    </section>
  `;
}

function appQrCard(placement = 'page') {
  return `
    <section class="app-qr-card app-qr-card--${placement}" aria-labelledby="app-qr-card-title" data-pr3-feature="app-qr">
      <div class="app-qr-card__body">
        <div>
          <p class="app-qr-card__eyebrow">KURE KATSUO GUIDE QR</p>
          <h3 id="app-qr-card-title">このアプリを開くQRコード</h3>
          <p>このQRはアプリの公開URLを開きます。アプリの中身を更新してもURLが同じなら、印刷済みのQRコードはそのまま使えます。</p>
          <p class="app-qr-card__url">${APP_URL}</p>
        </div>
        <img class="app-qr-card__qr" src="${APP_QR_SRC}" alt="鰹の国、久礼。を開くQRコード" width="148" height="148" loading="lazy" />
      </div>
      <div class="app-qr-card__actions">
        <a class="button button--app" href="${APP_URL}" target="_blank" rel="noopener noreferrer">アプリを開く</a>
        <a class="button button--substack" href="${SUBSTACK_URL}" target="_blank" rel="noopener noreferrer">Substackを開く</a>
      </div>
    </section>
  `;
}

function substackLinkCard(placement = 'page') {
  return `
    <section class="substack-link-card substack-link-card--${placement}" aria-labelledby="substack-link-title" data-pr3-feature="substack-link">
      <p class="substack-link-card__eyebrow">TAISHOMACHI SUBSTACK</p>
      <h3 id="substack-link-title">大正町市場のSubstackはこちら</h3>
      <p>大正町市場・久礼の発信は、表示中のURLまたは下のボタンからSubstackで開けます。</p>
      <p class="substack-link-card__url" aria-label="Substack URL">${SUBSTACK_URL}</p>
      <a class="button button--substack" href="${SUBSTACK_URL}" target="_blank" rel="noopener noreferrer">Substackを開く</a>
    </section>
  `;
}

function hasAudioSource(guide) {
  return Boolean(guide.sources.mp3 || guide.sources.spotify || guide.sources.substack);
}

function audioEmbed(guide) {
  if (guide.sources.mp3) {
    return `<audio class="audio-embed" controls preload="none" src="${guide.sources.mp3}"></audio>`;
  }

  if (guide.sources.spotify) {
    return `
      <iframe
        class="audio-embed audio-embed--frame"
        title="${guide.title} Spotify埋め込み"
        src="${guide.sources.spotify}"
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      ></iframe>
    `;
  }

  if (guide.sources.substack) {
    return `
      <iframe
        class="audio-embed audio-embed--frame"
        title="${guide.title} Substack音声埋め込み"
        src="${guide.sources.substack}"
        loading="lazy"
      ></iframe>
    `;
  }

  return `
    <div class="audio-placeholder" aria-label="音声ガイド準備中">
      <span aria-hidden="true">🎧</span>
      <p>MP3 / Spotify / Substack のURLを設定すると、ここにプレーヤーを表示できます。</p>
    </div>
  `;
}

function audioGuideCard(route, placement = 'page') {
  const guide = audioGuides[route];
  const playable = hasAudioSource(guide);

  return `
    <section class="audio-guide audio-guide--${placement}" aria-labelledby="${guide.id}-title">
      <div class="audio-guide__header">
        <span class="audio-guide__icon" aria-hidden="true">▶︎</span>
        <div>
          <p class="audio-guide__eyebrow">${playable ? '音声ガイド' : '将来の重要機能：音声ガイド'}</p>
          <h3 id="${guide.id}-title">${guide.title}</h3>
        </div>
      </div>
      <p>${guide.description}</p>
      <div class="audio-guide__meta">
        <span>${guide.duration}</span>
        <span>${guide.status}</span>
      </div>
      ${
        playable
          ? ''
          : `<button class="audio-play-button" data-audio-id="${guide.id}" aria-disabled="true" type="button">音声準備中（再生ボタン枠）</button>
      <details class="audio-guide__details">
        <summary>埋め込み対応の設計を見る</summary>
        <ul>
          <li>MP3: <code>sources.mp3</code> に音声ファイルURLを設定</li>
          <li>Spotify: <code>sources.spotify</code> に埋め込みURLを設定</li>
          <li>Substack: <code>sources.substack</code> に音声投稿の埋め込みURLを設定</li>
        </ul>
      </details>`
      }
      ${audioEmbed(guide)}
    </section>
  `;
}


function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getStoredSurveyResponses() {
  try {
    return JSON.parse(window.localStorage.getItem(SURVEY_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveSurveyResponse(response) {
  const responses = getStoredSurveyResponses();
  responses.unshift(response);
  window.localStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(responses.slice(0, 20)));
}

function surveyQuestionCard(question, index) {
  const optionClass = question.type === 'rating' ? 'survey-options survey-options--emoji' : 'survey-options';

  return `
    <fieldset class="survey-question" data-survey-question="${question.id}">
      <legend>
        <span class="survey-question__number">${index + 1}</span>
        <span class="survey-question__icon" aria-hidden="true">${question.icon}</span>
        <span>${question.prompt}</span>
      </legend>
      <div class="${optionClass}">
        ${question.options
          .map(
            (option) => `
              <label class="survey-chip">
                <input type="checkbox" name="${question.id}" value="${option}" />
                <span>${option}</span>
              </label>
            `,
          )
          .join('')}
      </div>
      <label class="survey-free-text">
        <span>${question.label}をひとこと追加</span>
        <input name="${question.id}Text" type="text" maxlength="80" placeholder="${question.placeholder}" />
      </label>
      <p class="survey-marketing-note">${question.marketing}</p>
    </fieldset>
  `;
}

function surveyPage() {
  const savedCount = getStoredSurveyResponses().length;
  const submissionId = generateUUID();

  return `
    <div class="stack">
      <section class="survey-hero">
        ${heroBadge('shinko-badge')}
        <p class="hero__eyebrow">KURE VOICE QUEST</p>
        <h2>久礼のこと、教えてや！</h2>
        <p>タップするだけで約1分！答えたら「旅メモカード」ができるき、ぜひやってみてや。</p>
        <div class="survey-stats" aria-label="アンケートの特徴">
          <span>🎮 7クエスト</span>
          <span>⭐ 最大700pt</span>
          <span>📱 端末に保存</span>
        </div>
      </section>

      <form class="survey-form" id="survey-form">
        <input type="hidden" name="submissionId" value="${submissionId}" />
        <div class="survey-progress" aria-live="polite">
          <div>
            <span class="survey-progress__label">達成度</span>
            <strong id="survey-progress-text">0 / ${surveyQuestions.length} クエスト</strong>
          </div>
          <div class="survey-progress__track" aria-hidden="true"><span id="survey-progress-bar"></span></div>
        </div>

        ${surveyQuestions.map(surveyQuestionCard).join('')}

        <label class="survey-free-text survey-free-text--textarea">
          <span>自由コメント・感想</span>
          <textarea name="comment" maxlength="240" rows="4" placeholder="久礼のこと、なんでも書いてや！良かったこと、困ったこと、また来たい理由でも何でも。"></textarea>
        </label>

        <label class="survey-consent">
          <input type="checkbox" name="shareable" />
          <span>個人が特定されない形で、観光改善やPRのヒントとして活用してOK</span>
        </label>

        <button class="button button--primary survey-submit" type="submit">旅メモカードを作るぜよ！</button>
      </form>

      <section class="survey-share-card" id="survey-share-card" aria-live="polite">
        <p class="survey-share-card__eyebrow">YOUR KURE CARD</p>
        <h3>まだ旅メモはありません</h3>
        <p>アンケートに答えると、ここにSNS投稿風のカードが表示されます。</p>
        <div class="survey-share-card__tags">
          <span>#久礼</span><span>#大正町市場</span><span>#カツオ待ち</span>
        </div>
      </section>

      ${appQrCard('survey')}
      ${substackLinkCard('survey')}
    </div>
  `;
}

function collectSurveyAnswer(form, question) {
  const checked = [...form.querySelectorAll(`input[name="${question.id}"]:checked`)].map((input) => input.value);
  const text = form.elements[`${question.id}Text`]?.value.trim();
  return {
    label: question.shortLabel,
    values: checked,
    text,
  };
}

function getSurveyCompletion(response) {
  return response.answers.filter((answer) => answer.values.length || answer.text).length;
}

function renderSurveyProgress() {
  const form = document.querySelector('#survey-form');
  const progressText = document.querySelector('#survey-progress-text');
  const progressBar = document.querySelector('#survey-progress-bar');
  if (!form || !progressText || !progressBar) return;

  const response = { answers: surveyQuestions.map((question) => collectSurveyAnswer(form, question)) };
  const completed = getSurveyCompletion(response);
  const percent = Math.round((completed / surveyQuestions.length) * 100);
  progressText.textContent = `${completed} / ${surveyQuestions.length} クエスト・${completed * 100}pt`;
  progressBar.style.width = `${percent}%`;
}

function renderSurveyShareCard(response) {
  const card = document.querySelector('#survey-share-card');
  if (!card) return;

  const completed = getSurveyCompletion(response);
  const picked = response.answers
    .filter((answer) => answer.values.length || answer.text)
    .slice(0, 5)
    .map((answer) => {
      const value = [...answer.values, answer.text].filter(Boolean).slice(0, 2).join(' / ');
      return `<span>${escapeHtml(answer.label)}: ${escapeHtml(value)}</span>`;
    })
    .join('');
  const comment = response.comment ? escapeHtml(response.comment) : '久礼の旅メモを残しました。';
  const title = completed >= surveyQuestions.length ? '全クエスト達成！久礼マスター' : `${completed}クエスト達成！久礼旅メモ`;

  card.innerHTML = `
    <p class="survey-share-card__eyebrow">YOUR KURE CARD</p>
    <h3>${title}</h3>
    <p>${comment}</p>
    <div class="survey-share-card__score"><span>⭐ ${completed * 100}pt</span><span>🎁 ${response.shareable ? '改善に活用OK' : '端末内メモ'}</span></div>
    <div class="survey-share-card__tags">${picked}<span>#久礼</span><span>#大正町市場</span></div>
  `;
}

function setupSurveyInteractions() {
  const form = document.querySelector('#survey-form');
  if (!form) return;

  let isSubmitting = false;

  form.addEventListener('input', renderSurveyProgress);
  form.addEventListener('change', renderSurveyProgress);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    isSubmitting = true;

    const submitButton = form.querySelector('.survey-submit');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = '送信済み';
    }

    const response = {
      submissionId: form.elements.submissionId?.value || generateUUID(),
      id: `survey-${Date.now()}`,
      createdAt: new Date().toISOString(),
      answers: surveyQuestions.map((question) => collectSurveyAnswer(form, question)),
      comment: form.elements.comment.value.trim(),
      shareable: form.elements.shareable.checked,
    };

    saveSurveyResponse(response);
    renderSurveyShareCard(response);

    // 通信の完了を待たずに完了扱いにする（端末内保存は同期済み。Apps Scriptの
    // 応答待ちでボタンが固まって見え、連打の原因になっていたため）。
    // 通信できなくても、回答は端末内に保存済みなので送信完了として扱う。
    if (SURVEY_ENDPOINT) {
      postJsonToAppsScript(SURVEY_ENDPOINT, response).catch(() => {});
    }

    window.alert('旅メモカードを作成しました。回答はこの端末に保存されています。');
  });
  renderSurveyProgress();
}

function getStoredBeautySurveyResponses() {
  try {
    return JSON.parse(window.localStorage.getItem(BEAUTY_SURVEY_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveBeautySurveyResponse(response) {
  const responses = getStoredBeautySurveyResponses();
  responses.unshift(response);
  window.localStorage.setItem(BEAUTY_SURVEY_STORAGE_KEY, JSON.stringify(responses.slice(0, 20)));
}

function beautySurveyQuestionCard(question, index) {
  if (question.type === 'text') {
    const field = question.multiline
      ? `<textarea name="${question.id}" rows="3" maxlength="600" placeholder="${question.placeholder || ''}" ${question.optional ? '' : 'required'}></textarea>`
      : `<input type="text" name="${question.id}" maxlength="120" placeholder="${question.placeholder || ''}" ${question.optional ? '' : 'required'} />`;
    return `
      <fieldset class="survey-question" data-beauty-survey-question="${question.id}">
        <legend>
          <span class="survey-question__number">${index + 1}</span>
          <span class="survey-question__icon" aria-hidden="true">${question.icon}</span>
          <span>${question.prompt}</span>
        </legend>
        ${question.note ? `<p class="survey-marketing-note">${question.note}</p>` : ''}
        <label class="survey-free-text${question.multiline ? ' survey-free-text--textarea' : ''}">
          <span>回答</span>
          ${field}
        </label>
      </fieldset>
    `;
  }

  const inputType = question.type === 'multi' ? 'checkbox' : 'radio';
  const required = question.type === 'multi' || question.optional ? '' : 'required';

  return `
    <fieldset class="survey-question" data-beauty-survey-question="${question.id}">
      <legend>
        <span class="survey-question__number">${index + 1}</span>
        <span class="survey-question__icon" aria-hidden="true">${question.icon}</span>
        <span>${question.prompt}</span>
      </legend>
      ${question.note ? `<p class="survey-marketing-note">${question.note}</p>` : ''}
      <div class="survey-options">
        ${question.options
          .map(
            (option) => `
              <label class="survey-chip">
                <input type="${inputType}" name="${question.id}" value="${option}" ${required} />
                <span>${option}</span>
              </label>
            `,
          )
          .join('')}
      </div>
      ${
        question.other
          ? `<label class="survey-free-text">
              <span>その他・ひとこと（任意）</span>
              <input type="text" name="${question.id}__other" placeholder="自由にご記入ください" />
            </label>`
          : ''
      }
    </fieldset>
  `;
}

function beautySurveyPage() {
  const submissionId = generateUUID();

  return `
    <div class="stack">
      <section class="survey-hero">
        <p class="hero__eyebrow">${beautySurveyIntro.eyebrow}</p>
        <h2>${beautySurveyIntro.title}</h2>
        ${beautySurveyIntro.paragraphs.map((p) => `<p>${p}</p>`).join('')}
      </section>

      <form class="survey-form" id="beauty-survey-form" novalidate>
        <input type="hidden" name="submissionId" value="${submissionId}" />

        ${beautySurveyQuestions.map(beautySurveyQuestionCard).join('')}

        <button class="button button--primary survey-submit" type="submit">回答を送る</button>
      </form>

      <section class="survey-share-card" id="beauty-survey-thanks" aria-live="polite" hidden>
        <p class="survey-share-card__eyebrow">THANK YOU</p>
        <h3>ご協力ありがとうございます。</h3>
        <p>いただいた声を、商品づくりに活かしていきます。</p>
      </section>

      <section class="survey-hero" id="beauty-monitor-step" aria-live="polite" hidden>
        <p class="hero__eyebrow">最後に1つだけ</p>
        <h2>発売前のモニター・先行案内をお送りしてもよろしいですか。</h2>
        <p>試作品のモニターは、無償でお送りします。</p>
        <form id="beauty-monitor-form">
          <label class="survey-free-text">
            <span>お名前（任意）</span>
            <input type="text" name="monitorName" maxlength="60" placeholder="例：山田 太郎" />
          </label>
          <label class="survey-free-text">
            <span>メールアドレス（任意）</span>
            <input type="email" name="monitorEmail" placeholder="example@example.com" />
          </label>
          <div class="hero__actions">
            <button class="button button--primary" type="submit">送る</button>
          </div>
          <button class="beauty-monitor-skip" type="button" id="beauty-monitor-skip">今回はやめておく</button>
        </form>
      </section>

      <section class="survey-share-card" id="beauty-survey-final" aria-live="polite" hidden>
        <p class="survey-share-card__eyebrow">ALL DONE</p>
        <h3>ありがとうございました！</h3>
        <p>回答は久礼の商品づくりのヒントとして活用させていただきます。</p>
      </section>
    </div>
  `;
}

function collectBeautySurveyAnswer(form, question) {
  let value = '';

  if (question.type === 'multi') {
    value = Array.from(form.querySelectorAll(`input[name="${question.id}"]:checked`))
      .map((input) => input.value)
      .join(' / ');
  } else {
    value = form.elements[question.id]?.value || '';
  }

  const other = form.elements[`${question.id}__other`]?.value.trim();
  if (other) value = value ? `${value} / ${other}` : other;

  return { label: question.shortLabel, value };
}

function showBeautySurveyThanks() {
  document.querySelector('#beauty-survey-form')?.setAttribute('hidden', '');
  document.querySelector('#beauty-survey-thanks')?.removeAttribute('hidden');
  document.querySelector('#beauty-monitor-step')?.removeAttribute('hidden');
  document.querySelector('#beauty-survey-thanks')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showBeautySurveyFinal() {
  document.querySelector('#beauty-monitor-step')?.setAttribute('hidden', '');
  document.querySelector('#beauty-survey-final')?.removeAttribute('hidden');
  document.querySelector('#beauty-survey-final')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setupBeautyMonitorForm(mainSubmissionId) {
  const form = document.querySelector('#beauty-monitor-form');
  const skipButton = document.querySelector('#beauty-monitor-skip');
  if (!form) return;

  let isSubmitting = false;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    isSubmitting = true;

    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = '送信済み';
    }

    const payload = {
      formType: 'beautyMonitorSignup',
      submissionId: generateUUID(),
      relatedSubmissionId: mainSubmissionId,
      createdAt: new Date().toISOString(),
      name: form.elements.monitorName?.value.trim() || '',
      email: form.elements.monitorEmail?.value.trim() || '',
    };

    // 通信の完了を待たずに完了画面へ進む（応答待ちでボタンが固まって見え、
    // 連打の原因になっていたため）。通信できなくても送信は完了扱いとする。
    if (BEAUTY_SURVEY_ENDPOINT) {
      postJsonToAppsScript(BEAUTY_SURVEY_ENDPOINT, payload).catch(() => {});
    }

    showBeautySurveyFinal();
  });

  skipButton?.addEventListener('click', () => {
    showBeautySurveyFinal();
  });
}

function setupBeautySurveyInteractions() {
  const form = document.querySelector('#beauty-survey-form');
  if (!form) return;

  const submissionId = form.elements.submissionId?.value || generateUUID();
  let isSubmitting = false;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    // ブラウザ標準のrequired検証だけだと、未回答の設問があった時にボタンの
    // 見た目が一切変わらず「押しても反応しない」ように見えてしまう
    // （実際は何も送信されていない）。ここで明示的にチェックし、
    // 未回答の設問までスクロールしてわかりやすく知らせる。
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      const invalidFieldset = firstInvalid?.closest('.survey-question');
      form.querySelectorAll('.survey-question--invalid').forEach((el) => el.classList.remove('survey-question--invalid'));
      if (invalidFieldset) {
        invalidFieldset.classList.add('survey-question--invalid');
        invalidFieldset.scrollIntoView({ behavior: 'smooth', block: 'center' });
        invalidFieldset.querySelectorAll('input, textarea').forEach((el) => {
          el.addEventListener('change', () => invalidFieldset.classList.remove('survey-question--invalid'), { once: true });
        });
      }
      window.alert('回答していない設問があります。赤く囲まれた設問までスクロールしました。');
      return;
    }

    isSubmitting = true;

    const submitButton = form.querySelector('.survey-submit');
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = '送信済み';
    }

    const response = {
      formType: 'beautySurvey',
      submissionId,
      id: `beauty-${Date.now()}`,
      createdAt: new Date().toISOString(),
      answers: beautySurveyQuestions.map((question) => collectBeautySurveyAnswer(form, question)),
    };

    saveBeautySurveyResponse(response);

    // 通信の完了を待たずに完了画面へ進む（端末内保存は同期済み。Apps Scriptの
    // 応答待ちでボタンが固まって見え、連打の原因になっていたため）。
    // 通信できなくても、回答は端末内に保存済みなので送信完了として扱う。
    if (BEAUTY_SURVEY_ENDPOINT) {
      postJsonToAppsScript(BEAUTY_SURVEY_ENDPOINT, response).catch(() => {});
    }

    showBeautySurveyThanks();
    setupBeautyMonitorForm(submissionId);
  });
}

function getActiveRental() {
  try {
    return JSON.parse(window.localStorage.getItem(RENTAL_STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveActiveRental(rental) {
  if (rental) {
    window.localStorage.setItem(RENTAL_STORAGE_KEY, JSON.stringify(rental));
  } else {
    window.localStorage.removeItem(RENTAL_STORAGE_KEY);
  }
}

function formatClock(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function rentalPage() {
  const active = getActiveRental();

  const durationButtons = rentalDurations
    .map(
      (d, i) => `
        <label class="rental-duration">
          <input type="radio" name="duration" value="${d.minutes}" ${i === 1 ? 'checked' : ''} />
          <span>${d.label}</span>
        </label>
      `,
    )
    .join('');

  const wcDurationButtons = reserveDurations
    .map(
      (d, i) => `
        <label class="reserve-duration">
          <input type="radio" name="duration" value="${d.hours}" ${i === 0 ? 'checked' : ''} />
          <span>${d.label}</span>
        </label>
      `,
    )
    .join('');

  return `
    <div class="stack">
      <section class="hero">
        ${heroBadge('machiko-badge')}
        <p class="hero__eyebrow">WHEELCHAIR RENTAL</p>
        <h2>車いす貸し出し予約</h2>
        <p>お名前・電話番号・ご住所と利用時間を入力してください。返却予定の時間になると、このスマホがアラームでお知らせします。</p>
        <p class="rental-deadline">⚠️ 最終返却時刻は16時半です。ご予約は16時までとなります。</p>
      </section>

      <section class="rental-active" id="rental-active" aria-live="polite">
        ${active ? '' : '<p class="rental-active__empty">現在、利用中の予約はありません。</p>'}
      </section>

      <form class="rental-form" id="rental-form">
        <label class="rental-field">
          <span>お名前 <em>必須</em></span>
          <input name="name" type="text" maxlength="40" required placeholder="例：山田 太郎" />
        </label>
        <label class="rental-field">
          <span>電話番号 <em>必須</em></span>
          <input name="phone" type="tel" maxlength="20" required placeholder="例：090-1234-5678" inputmode="tel" />
        </label>
        <label class="rental-field">
          <span>ご住所</span>
          <input name="address" type="text" maxlength="80" placeholder="例：高知県中土佐町久礼…" />
        </label>
        <fieldset class="rental-field rental-field--duration">
          <legend>利用時間</legend>
          <div class="rental-duration-grid">${durationButtons}</div>
        </fieldset>
        <button class="button button--primary" type="submit">予約して返却タイマーを開始</button>
      </form>

      <div class="section-title" style="padding:0 4px">
        <h2 style="font-size:1.25rem">事前予約（日時指定）</h2>
        <p>後日の利用を、日時を指定して先に押さえられます。車いすは1台のため、重なる時間帯は予約できません（無料）。</p>
      </div>

      <section class="reserve-availability" aria-labelledby="wc-availability-title">
        <h3 id="wc-availability-title">空き状況</h3>
        <p class="slot-legend">
          <span><i class="is-free"></i>空き</span>
          <span><i class="is-busy"></i>予約済み</span>
        </p>
        <div class="slot-grid" id="wc-slot-grid">
          <p class="reserve-loading">日付を選ぶと空き状況を表示します。</p>
        </div>
      </section>

      <form class="reserve-form" id="wc-reserve-form">
        <label class="reserve-field">
          <span>利用日 <em>必須</em></span>
          <input name="date" type="date" required min="${tomorrowISODate()}" value="${tomorrowISODate()}" />
        </label>
        <div class="reserve-row">
          <label class="reserve-field">
            <span>開始時間 <em>必須</em></span>
            <select name="startTime" required>${reserveStartOptions()}</select>
          </label>
          <fieldset class="reserve-field">
            <legend>利用時間</legend>
            <div class="reserve-duration-grid">${wcDurationButtons}</div>
          </fieldset>
        </div>
        <label class="reserve-field">
          <span>お名前 <em>必須</em></span>
          <input name="name" type="text" maxlength="40" required placeholder="例：山田 太郎" />
        </label>
        <label class="reserve-field">
          <span>電話番号 <em>必須</em></span>
          <input name="phone" type="tel" maxlength="20" required placeholder="090-1234-5678" inputmode="tel" />
        </label>
        <label class="reserve-field">
          <span>ご住所 <em>必須</em></span>
          <input name="address" type="text" maxlength="80" required placeholder="例：高知県中土佐町久礼…" />
        </label>
        <button class="button button--primary" id="wc-reserve-submit" type="submit">空きを確認して事前予約する</button>
      </form>

      <section id="wc-reserve-result" aria-live="polite"></section>
      <section id="my-wc-reservations"></section>

      ${infoCard('返却のお知らせについて', '返却予定時刻になると、このスマホで音とバイブでお知らせします。確実にお知らせするため、画面を開いたままにするか、ホーム画面に追加したアプリでご利用ください。お知らせを許可すると、より気づきやすくなります。', 'sun')}
      ${infoCard('お店からの呼び出しについて', 'ご予約はお店の名簿にも記録されます。返却時間を過ぎた場合、お店のスタッフからお電話でご連絡することがあります。')}
    </div>
  `;
}

function renderRentalActive() {
  const box = document.querySelector('#rental-active');
  if (!box) return;
  const active = getActiveRental();
  if (!active) {
    box.innerHTML = '<p class="rental-active__empty">現在、利用中の予約はありません。</p>';
    return;
  }

  const now = Date.now();
  const remainMs = active.endAt - now;
  const overdue = remainMs <= 0;
  const absRemain = Math.abs(remainMs);
  const h = Math.floor(absRemain / 3600000);
  const m = Math.floor((absRemain % 3600000) / 60000);
  const s = Math.floor((absRemain % 60000) / 1000);
  const timeText = `${h > 0 ? `${h}時間` : ''}${m}分${String(s).padStart(2, '0')}秒`;

  box.innerHTML = `
    <div class="rental-card ${overdue ? 'rental-card--overdue' : ''}">
      <p class="rental-card__eyebrow">${overdue ? '⏰ 返却時間です' : '♿ 利用中'}</p>
      <h3>${escapeHtml(active.name)} さん</h3>
      <p class="rental-card__time">${overdue ? '返却予定を過ぎています' : '返却まで'} <strong>${timeText}</strong></p>
      <p class="rental-card__return">返却予定時刻：${active.endClock}</p>
      <button class="button button--secondary" id="rental-finish" type="button">返却して終了する</button>
    </div>
  `;
}

let rentalTimerId = null;
let rentalAlarmFired = false;
let rentalAudioCtx = null;

function fireRentalAlarm(rental) {
  if (rentalAlarmFired) return;
  rentalAlarmFired = true;

  if ('vibrate' in navigator) {
    navigator.vibrate([400, 200, 400, 200, 600]);
  }

  try {
    const ctx = rentalAudioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    [0, 0.6, 1.2].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + delay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.45);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.5);
    });
  } catch {
    /* 音が出せない環境では無視 */
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('車いすの返却時間です', {
      body: `${rental.name} さん、ご利用ありがとうございました。お近くのスタッフまで返却をお願いします。`,
    });
  }

  window.alert('車いすの返却時間になりました。お近くのスタッフまで返却をお願いします。');
}

function startRentalTimer() {
  if (rentalTimerId) {
    clearInterval(rentalTimerId);
    rentalTimerId = null;
  }
  const active = getActiveRental();
  if (!active) return;

  rentalAlarmFired = false;
  renderRentalActive();

  rentalTimerId = setInterval(() => {
    const current = getActiveRental();
    if (!current) {
      clearInterval(rentalTimerId);
      rentalTimerId = null;
      return;
    }
    renderRentalActive();
    if (Date.now() >= current.endAt) {
      fireRentalAlarm(current);
    }
  }, 1000);
}

function setupRentalInteractions() {
  const form = document.querySelector('#rental-form');

  // 既存の予約があればタイマーを再開（ページ再表示時も継続）
  if (getActiveRental()) {
    startRentalTimer();
  }

  document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'rental-finish') {
      saveActiveRental(null);
      rentalAlarmFired = false;
      if (rentalTimerId) {
        clearInterval(rentalTimerId);
        rentalTimerId = null;
      }
      renderRentalActive();
    }
  });

  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const address = form.elements.address.value.trim();
    const minutes = Number(form.elements.duration.value);

    if (!name || !phone) {
      window.alert('お名前と電話番号を入力してください。');
      return;
    }

    // 受付は16時まで（最終返却時刻16時半）
    const cutoff = new Date();
    cutoff.setHours(16, 0, 0, 0);
    if (Date.now() > cutoff.getTime()) {
      window.alert('本日のご予約受付は終了しました（最終返却16時半／受付は16時まで）。');
      return;
    }

    // 通知許可をリクエスト（任意）
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        /* 拒否されても続行 */
      }
    }

    // iOSはユーザー操作中にAudioContextを作る必要があるため、ここで初期化
    try {
      if (!rentalAudioCtx) {
        rentalAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (rentalAudioCtx.state === 'suspended') rentalAudioCtx.resume();
    } catch { /* 非対応端末は無視 */ }

    const startAt = Date.now();
    const endAt = startAt + minutes * 60000;
    const endDate = new Date(endAt);

    const rental = {
      id: `rental-${startAt}`,
      name,
      phone,
      address,
      minutes,
      startAt,
      endAt,
      endClock: formatClock(endDate),
      createdAt: new Date(startAt).toISOString(),
    };

    saveActiveRental(rental);
    startRentalTimer();
    form.reset();

    if (RENTAL_ENDPOINT) {
      postJsonToAppsScript(RENTAL_ENDPOINT, { formType: 'rental', ...rental }).catch(() => {
        /* 送信失敗してもローカルのタイマーは動く */
      });
    }

    window.alert(`予約しました。返却予定は ${rental.endClock} です。時間になるとこのスマホでお知らせします。`);
  });
}

// ===== 2階会議室の予約（Googleカレンダー連携・ダブルブッキング防止） =====

function getStoredReservations() {
  try {
    return JSON.parse(window.localStorage.getItem(RESERVE_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveReservation(reservation) {
  const list = getStoredReservations();
  list.unshift(reservation);
  window.localStorage.setItem(RESERVE_STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
}

function removeStoredReservation(eventId) {
  const list = getStoredReservations().filter((r) => r.eventId !== eventId);
  window.localStorage.setItem(RESERVE_STORAGE_KEY, JSON.stringify(list));
}

// この端末で予約した内容を一覧表示し、取消ボタンを付ける（前日まで取消可）。
function renderMyReservations(resource, containerSelector) {
  const box = document.querySelector(containerSelector);
  if (!box) return;
  const today = todayISODate();
  const mine = getStoredReservations().filter(
    (r) => (r.resource || 'room') === resource && r.eventId && r.date >= today,
  );

  if (mine.length === 0) {
    box.innerHTML = '';
    return;
  }

  box.innerHTML = `
    <div class="my-reservations">
      <h3>この端末で予約した内容</h3>
      ${mine
        .map(
          (r) => `
            <div class="my-reservation">
              <div class="my-reservation__info">
                <strong>${escapeHtml(r.date)}　${escapeHtml(r.startTime)}〜${escapeHtml(r.endTime)}</strong>
                <span>${escapeHtml(r.name)} さま${r.amount ? `／${escapeHtml(r.amount)}` : ''}</span>
              </div>
              ${
                r.date > today
                  ? `<button class="button button--secondary my-reservation__cancel" data-cancel-event="${escapeHtml(r.eventId)}" data-resource="${resource}" type="button">取り消す</button>`
                  : '<span class="my-reservation__today">当日分は事務局へ</span>'
              }
            </div>
          `,
        )
        .join('')}
      <p class="my-reservations__note">取消は利用日の前日まで可能です。当日の取消・変更は事務局へご連絡ください。</p>
    </div>
  `;

  box.querySelectorAll('[data-cancel-event]').forEach((btn) => {
    btn.addEventListener('click', () => requestCancel(btn.dataset.cancelEvent, btn.dataset.resource));
  });
}

async function requestCancel(eventId, resource) {
  const target = getStoredReservations().find((r) => r.eventId === eventId);
  if (!target) return;
  if (!window.confirm(`この予約を取り消しますか？\n${target.date} ${target.startTime}〜${target.endTime}`)) return;

  try {
    if (RESERVE_ENDPOINT) {
      const res = await postJsonToAppsScript(RESERVE_ENDPOINT, {
        formType: 'cancel',
        eventId,
        resource,
        date: target.date,
        startTime: target.startTime,
        endTime: target.endTime,
        name: target.name,
        phone: target.phone,
      });
      const data = await res.json();
      if (!data.ok) {
        window.alert('取り消しに失敗しました。お手数ですが事務局へご連絡ください。');
        return;
      }
    }

    removeStoredReservation(eventId);
    window.alert('予約を取り消しました。');

    if (resource === 'wheelchair') {
      renderMyReservations('wheelchair', '#my-wc-reservations');
      const wcForm = document.querySelector('#wc-reserve-form');
      if (wcForm) renderReserveAvailability(wcForm.elements.date.value, 'wheelchair', '#wc-slot-grid');
    } else {
      renderMyReservations('room', '#my-room-reservations');
      const rForm = document.querySelector('#reserve-form');
      if (rForm) renderReserveAvailability(rForm.elements.date.value, 'room', '#slot-grid');
    }
  } catch {
    window.alert('通信エラーで取り消せませんでした。事務局へご連絡ください。');
  }
}

function reservePad(n) {
  return String(n).padStart(2, '0');
}

function todayISODate() {
  const d = new Date();
  return `${d.getFullYear()}-${reservePad(d.getMonth() + 1)}-${reservePad(d.getDate())}`;
}

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function reserveOverlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

function buildReserveDateTime(dateStr, hhmm) {
  return new Date(`${dateStr}T${hhmm}:00`);
}

function reserveStartOptions() {
  const options = [];
  for (let h = RESERVE_OPEN_HOUR; h < RESERVE_CLOSE_HOUR; h += 1) {
    options.push(`<option value="${reservePad(h)}:00">${reservePad(h)}:00</option>`);
  }
  return options.join('');
}

// 当日予約は不可のため、最短は翌日。
function tomorrowISODate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${reservePad(d.getMonth() + 1)}-${reservePad(d.getDate())}`;
}

function reservePage() {
  const durationButtons = reserveDurations
    .map(
      (d, i) => `
        <label class="reserve-duration">
          <input type="radio" name="duration" value="${d.hours}" ${i === 0 ? 'checked' : ''} />
          <span>${d.label}</span>
        </label>
      `,
    )
    .join('');

  const categoryButtons = reserveCategories
    .map(
      (c) => `
        <label class="reserve-duration reserve-category">
          <input type="radio" name="category" value="${c.id}" />
          <span>${c.label}<small>${c.rate === 0 ? '無料' : `${c.rate.toLocaleString()}円/時`}</small></span>
        </label>
      `,
    )
    .join('');

  return `
    <div class="stack">
      <section class="hero hero--with-mascot">
        <p class="hero__eyebrow">2階研修室</p>
        <h2>${ROOM_NAME}の予約</h2>
        <p>日付と時間を選ぶと空き状況を確認して予約できます。料金は利用者区分と時間で自動計算、お支払いは<strong>銀行振込（前払い）</strong>です。</p>
        <p class="reserve-deadline">⏰ 受付 ${RESERVE_OPEN_HOUR}:00〜${RESERVE_CLOSE_HOUR}:00／当日予約は不可（要連絡）</p>
        ${heroMascot('machiko', 'hero__mascot--point')}
      </section>

      <section class="reserve-availability" aria-labelledby="availability-title">
        <h3 id="availability-title">空き状況</h3>
        <p class="slot-legend">
          <span><i class="is-free"></i>空き</span>
          <span><i class="is-busy"></i>予約済み</span>
        </p>
        <div class="slot-grid" id="slot-grid">
          <p class="reserve-loading">日付を選ぶと空き状況を表示します。</p>
        </div>
      </section>

      <form class="reserve-form" id="reserve-form">
        <label class="reserve-field">
          <span>利用日 <em>必須</em></span>
          <input name="date" type="date" required min="${tomorrowISODate()}" value="${tomorrowISODate()}" />
        </label>
        <div class="reserve-row">
          <label class="reserve-field">
            <span>開始時間 <em>必須</em></span>
            <select name="startTime" required>${reserveStartOptions()}</select>
          </label>
          <fieldset class="reserve-field">
            <legend>利用時間</legend>
            <div class="reserve-duration-grid">${durationButtons}</div>
          </fieldset>
        </div>
        <fieldset class="reserve-field">
          <legend>利用者区分 <em>必須</em></legend>
          <div class="reserve-category-grid">${categoryButtons}</div>
        </fieldset>
        <div class="reserve-fee" id="reserve-fee" aria-live="polite">
          <span class="reserve-fee__label">利用料（前払い）</span>
          <strong id="reserve-fee-amount">区分を選択してください</strong>
          <small id="reserve-fee-detail"></small>
        </div>
        <label class="reserve-field">
          <span>お名前・ご担当者 <em>必須</em></span>
          <input name="name" type="text" maxlength="40" required placeholder="例：山田 太郎" />
        </label>
        <label class="reserve-field">
          <span>団体・部署名</span>
          <input name="org" type="text" maxlength="60" placeholder="例：〇〇サークル" />
        </label>
        <div class="reserve-row">
          <label class="reserve-field">
            <span>電話番号 <em>必須</em></span>
            <input name="phone" type="tel" maxlength="20" required placeholder="090-1234-5678" inputmode="tel" />
          </label>
          <label class="reserve-field">
            <span>人数</span>
            <input name="headcount" type="number" min="1" max="100" placeholder="例：6" inputmode="numeric" />
          </label>
        </div>
        <label class="reserve-field">
          <span>利用目的</span>
          <textarea name="purpose" maxlength="120" placeholder="例：定例ミーティング"></textarea>
        </label>
        <button class="button button--primary" id="reserve-submit" type="submit">空きを確認して予約する</button>
      </form>

      <section id="reserve-result" aria-live="polite"></section>
      <section id="my-room-reservations"></section>

      ${infoCard('お支払い（銀行振込・前払い）', `ご予約後、画面に表示される金額を${BANK_INFO.deadlineText}にお振込みください。振込手数料はご負担をお願いします。入金確認をもって予約確定となります。`, 'sun')}
      ${infoCard('ダブルブッキングの防止について', '予約時にサーバー側（Google Apps Script）でカレンダーを再確認し、同じ時間帯にすでに予約があれば登録せずお知らせします。複数の人が同時に予約しても二重予約になりません。')}
    </div>
  `;
}

async function fetchReserveBusy(dateStr, resource = 'room') {
  if (!RESERVE_ENDPOINT) {
    return getStoredReservations()
      .filter((r) => r.date === dateStr && (r.resource || 'room') === resource)
      .map((r) => ({ start: timeToMinutes(r.startTime), end: timeToMinutes(r.endTime) }));
  }
  const res = await fetch(`${RESERVE_ENDPOINT}?action=reservations&date=${encodeURIComponent(dateStr)}&resource=${encodeURIComponent(resource)}`, { method: 'GET' });
  const data = await res.json();
  return (data.busy || []).map((ev) => {
    const start = new Date(ev.start);
    const end = new Date(ev.end);
    return { start: start.getHours() * 60 + start.getMinutes(), end: end.getHours() * 60 + end.getMinutes() };
  });
}

async function renderReserveAvailability(dateStr, resource = 'room', gridSelector = '#slot-grid') {
  const grid = document.querySelector(gridSelector);
  if (!grid) return;
  grid.innerHTML = '<p class="reserve-loading">空き状況を確認しています…</p>';

  let busy = [];
  try {
    busy = await fetchReserveBusy(dateStr, resource);
  } catch {
    grid.innerHTML = '<p class="reserve-loading">空き状況を取得できませんでした。予約時にもう一度確認します。</p>';
    grid.dataset.busy = '';
    return;
  }

  const cells = [];
  for (let h = RESERVE_OPEN_HOUR; h < RESERVE_CLOSE_HOUR; h += 1) {
    const slotStart = h * 60;
    const slotEnd = (h + 1) * 60;
    const isBusy = busy.some((b) => reserveOverlaps(slotStart, slotEnd, b.start, b.end));
    cells.push(`
      <div class="slot slot--${isBusy ? 'busy' : 'free'}">
        <span>${reservePad(h)}:00–${reservePad(h + 1)}:00</span>
        <span class="slot__tag">${isBusy ? '予約済' : '空き'}</span>
      </div>
    `);
  }
  grid.innerHTML = cells.join('');
  grid.dataset.busy = JSON.stringify(busy);
}

function reserveResultCard(ok, title, message, detail = '') {
  return `
    <div class="reserve-result reserve-result--${ok ? 'ok' : 'ng'}">
      <p class="reserve-result__eyebrow">${ok ? '✅ 予約を受け付けました' : '⚠️ ご予約できませんでした'}</p>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
      ${detail ? `<p class="reserve-result__detail">${escapeHtml(detail)}</p>` : ''}
    </div>
  `;
}

// 予約完了カード（無料区分は振込案内なし、有料区分は振込先を表示）。
function reserveSuccessCard(reservation) {
  const isFree = reservation.amountValue === 0;
  const who = reservation.org ? `${reservation.name}（${reservation.org}）さま` : `${reservation.name} さま`;

  let payBlock;
  if (isFree) {
    payBlock = `<p class="reserve-result__detail">区分「${escapeHtml(reservation.category)}」は利用無料です。お振込みは不要です。</p>`;
  } else if (BANK_INFO.bankName) {
    payBlock = `
      <div class="reserve-pay">
        <p class="reserve-pay__amount">お振込金額　<strong>${escapeHtml(reservation.amountValue.toLocaleString())}円</strong></p>
        <dl class="reserve-pay__bank">
          <div><dt>振込先</dt><dd>${escapeHtml(BANK_INFO.bankName)} ${escapeHtml(BANK_INFO.branch)}</dd></div>
          <div><dt>種別・口座</dt><dd>${escapeHtml(BANK_INFO.type)} ${escapeHtml(BANK_INFO.number)}</dd></div>
          <div><dt>名義</dt><dd>${escapeHtml(BANK_INFO.holder)}</dd></div>
          <div><dt>振込期限</dt><dd>${escapeHtml(BANK_INFO.deadlineText)}</dd></div>
        </dl>
        <p class="reserve-pay__note">${escapeHtml(BANK_INFO.note)}</p>
      </div>`;
  } else {
    payBlock = `<p class="reserve-result__detail">お振込先は事務局よりご案内します。</p>`;
  }

  return `
    <div class="reserve-result reserve-result--ok">
      ${mascot('shinko', 'mascot-cheer')}
      <p class="reserve-result__eyebrow">✅ ご予約を受け付けました（仮予約）</p>
      <h3>${escapeHtml(reservation.date)}　${escapeHtml(reservation.startTime)}〜${escapeHtml(reservation.endTime)}</h3>
      <p>${escapeHtml(ROOM_NAME)}／${escapeHtml(who)}</p>
      ${payBlock}
    </div>
  `;
}

// 利用者区分・利用時間から利用料を即時計算して表示する。
function updateReserveFee() {
  const form = document.querySelector('#reserve-form');
  const amountEl = document.querySelector('#reserve-fee-amount');
  const detailEl = document.querySelector('#reserve-fee-detail');
  if (!form || !amountEl) return;

  const hours = Number(form.elements.duration.value) || 0;
  const categoryId = form.elements.category ? form.elements.category.value : '';
  const category = reserveCategories.find((c) => c.id === categoryId);

  if (!category) {
    amountEl.textContent = '区分を選択してください';
    if (detailEl) detailEl.textContent = '';
    return;
  }

  const amount = category.rate * hours;
  amountEl.textContent = amount === 0 ? '無料' : `${amount.toLocaleString()} 円`;
  if (detailEl) {
    detailEl.textContent =
      category.rate === 0
        ? `${category.label}（無料）`
        : `${category.label}・${category.rate.toLocaleString()}円 × ${hours}時間`;
  }
}

async function submitReservation(form) {
  const date = form.elements.date.value;
  const startTime = form.elements.startTime.value;
  const hours = Number(form.elements.duration.value);
  const name = form.elements.name.value.trim();
  const org = form.elements.org.value.trim();
  const phone = form.elements.phone.value.trim();
  const headcount = form.elements.headcount.value.trim();
  const purpose = form.elements.purpose.value.trim();
  const categoryId = form.elements.category ? form.elements.category.value : '';

  if (!date || !startTime || !name || !phone) {
    window.alert('利用日・開始時間・お名前・電話番号を入力してください。');
    return null;
  }

  const category = reserveCategories.find((c) => c.id === categoryId);
  if (!category) {
    window.alert('利用者区分を選択してください。');
    return null;
  }

  const startMin = timeToMinutes(startTime);
  const endMin = startMin + hours * 60;
  if (endMin > RESERVE_CLOSE_HOUR * 60) {
    window.alert(`利用時間が受付終了（${RESERVE_CLOSE_HOUR}:00）を超えています。開始時間か利用時間を調整してください。`);
    return null;
  }

  const startDate = buildReserveDateTime(date, startTime);
  const endTime = `${reservePad(Math.floor(endMin / 60))}:${reservePad(endMin % 60)}`;
  const endDate = buildReserveDateTime(date, endTime);

  if (startDate.getTime() < Date.now()) {
    window.alert('過去の時間は予約できません。日付と時間をご確認ください。');
    return null;
  }

  // クライアント側の事前チェック（取得済みの空き状況と照合）
  const grid = document.querySelector('#slot-grid');
  if (grid && grid.dataset.busy) {
    try {
      const busy = JSON.parse(grid.dataset.busy);
      if (busy.some((b) => reserveOverlaps(startMin, endMin, b.start, b.end))) {
        return {
          ok: false,
          card: reserveResultCard(false, 'この時間はすでに予約があります', '別の時間帯を選んでください。', `${date} ${startTime}〜${endTime}`),
        };
      }
    } catch {
      /* 無視して送信時チェックに任せる */
    }
  }

  const amountValue = category.rate * hours;
  const amountText = amountValue === 0 ? `無料（${category.label}）` : `${amountValue.toLocaleString()}円（${category.label}）`;
  const paymentStatus = amountValue === 0 ? '不要' : '未入金';

  const reservation = {
    id: `reserve-${Date.now()}`,
    formType: 'reservation',
    resource: 'room',
    room: ROOM_NAME,
    date,
    startTime,
    endTime,
    hours,
    name,
    org,
    phone,
    headcount,
    purpose,
    category: category.label,
    amount: amountText,
    amountValue,
    paymentStatus,
    start: startDate.toISOString(),
    end: endDate.toISOString(),
    createdAt: new Date().toISOString(),
  };

  // 送信先が未設定の場合は端末内に仮記録（カレンダー連携はApps Script接続後に有効）
  if (!RESERVE_ENDPOINT) {
    saveReservation(reservation);
    return {
      ok: true,
      card: reserveResultCard(
        true,
        `${date} ${startTime}〜${endTime}`,
        `${ROOM_NAME}を仮予約として端末に記録しました。`,
        'Apps Scriptを接続すると、Googleカレンダーへ自動登録され二重予約も防止されます。',
      ),
    };
  }

  // サーバー側でカレンダーを確認し、空いていれば登録（ダブルブッキング防止の本判定）
  const res = await postJsonToAppsScript(RESERVE_ENDPOINT, reservation);
  const data = await res.json();

  if (data.ok) {
    saveReservation({ ...reservation, eventId: data.eventId });
    return { ok: true, card: reserveSuccessCard(reservation) };
  }

  if (data.reason === 'conflict') {
    return {
      ok: false,
      card: reserveResultCard(false, 'この時間はすでに予約があります', '空き状況を更新しました。別の時間帯を選んでください。', `${date} ${startTime}〜${endTime}`),
    };
  }

  return {
    ok: false,
    card: reserveResultCard(false, '予約処理でエラーが発生しました', 'お手数ですが、時間をおいて再度お試しください。', data.message || ''),
  };
}

function setupReserveInteractions() {
  const form = document.querySelector('#reserve-form');
  if (!form) return;

  const dateInput = form.elements.date;
  renderReserveAvailability(dateInput.value);
  dateInput.addEventListener('change', () => renderReserveAvailability(dateInput.value));

  form.addEventListener('change', updateReserveFee);
  form.addEventListener('input', updateReserveFee);
  updateReserveFee();
  renderMyReservations('room', '#my-room-reservations');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = document.querySelector('#reserve-submit');
    const resultBox = document.querySelector('#reserve-result');
    if (submit) {
      submit.setAttribute('aria-disabled', 'true');
      submit.textContent = '確認中…';
    }

    let outcome = null;
    try {
      outcome = await submitReservation(form);
    } catch {
      outcome = {
        ok: false,
        card: reserveResultCard(false, '通信エラー', 'ネットワークの状態をご確認のうえ、再度お試しください。'),
      };
    }

    if (submit) {
      submit.removeAttribute('aria-disabled');
      submit.textContent = '空きを確認して予約する';
    }

    if (outcome && resultBox) {
      resultBox.innerHTML = outcome.card;
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (outcome.ok) {
        form.reset();
        if (!dateInput.value) dateInput.value = tomorrowISODate();
        updateReserveFee();
      }
      renderReserveAvailability(dateInput.value);
      renderMyReservations('room', '#my-room-reservations');
    }
  });
}

// ===== 車いすの事前予約（1台・日時指定・ダブルブッキング防止） =====
async function submitWheelchairReserve(form) {
  const date = form.elements.date.value;
  const startTime = form.elements.startTime.value;
  const hours = Number(form.elements.duration.value);
  const name = form.elements.name.value.trim();
  const phone = form.elements.phone.value.trim();
  const address = form.elements.address.value.trim();

  if (!date || !startTime || !name || !phone || !address) {
    window.alert('利用日・開始時間・お名前・電話番号・ご住所を入力してください。');
    return null;
  }

  const startMin = timeToMinutes(startTime);
  const endMin = startMin + hours * 60;
  if (endMin > RESERVE_CLOSE_HOUR * 60) {
    window.alert(`利用時間が受付終了（${RESERVE_CLOSE_HOUR}:00）を超えています。開始時間か利用時間を調整してください。`);
    return null;
  }

  const startDate = buildReserveDateTime(date, startTime);
  const endTime = `${reservePad(Math.floor(endMin / 60))}:${reservePad(endMin % 60)}`;
  const endDate = buildReserveDateTime(date, endTime);

  if (startDate.getTime() < Date.now()) {
    window.alert('過去の時間は予約できません。日付と時間をご確認ください。');
    return null;
  }

  const grid = document.querySelector('#wc-slot-grid');
  if (grid && grid.dataset.busy) {
    try {
      const busy = JSON.parse(grid.dataset.busy);
      if (busy.some((b) => reserveOverlaps(startMin, endMin, b.start, b.end))) {
        return {
          ok: false,
          card: reserveResultCard(false, 'この時間はすでに予約があります', '車いすは1台のため、別の時間帯を選んでください。', `${date} ${startTime}〜${endTime}`),
        };
      }
    } catch {
      /* 無視して送信時チェックに任せる */
    }
  }

  const reservation = {
    id: `wc-${Date.now()}`,
    formType: 'reservation',
    resource: 'wheelchair',
    room: '車いす',
    date,
    startTime,
    endTime,
    hours,
    name,
    phone,
    address,
    start: startDate.toISOString(),
    end: endDate.toISOString(),
    createdAt: new Date().toISOString(),
  };

  if (!RESERVE_ENDPOINT) {
    saveReservation(reservation);
    return {
      ok: true,
      card: reserveResultCard(true, `${date} ${startTime}〜${endTime}`, '車いすを仮予約として端末に記録しました。'),
    };
  }

  const res = await postJsonToAppsScript(RESERVE_ENDPOINT, reservation);
  const data = await res.json();

  if (data.ok) {
    saveReservation({ ...reservation, eventId: data.eventId });
    return {
      ok: true,
      card: reserveResultCard(true, `${date} ${startTime}〜${endTime}`, `車いすを事前予約しました（${name} さま）。`, '当日はぜよぴあ1階・TVの下からご使用いただき、お時間までにぜよぴあTV下までお戻しください。（無料）'),
    };
  }

  if (data.reason === 'conflict') {
    return {
      ok: false,
      card: reserveResultCard(false, 'この時間はすでに予約があります', '空き状況を更新しました。別の時間帯を選んでください。', `${date} ${startTime}〜${endTime}`),
    };
  }

  return {
    ok: false,
    card: reserveResultCard(false, '予約処理でエラーが発生しました', 'お手数ですが、時間をおいて再度お試しください。', data.message || ''),
  };
}

function setupWheelchairReserve() {
  const form = document.querySelector('#wc-reserve-form');
  if (!form) return;

  const dateInput = form.elements.date;
  renderReserveAvailability(dateInput.value, 'wheelchair', '#wc-slot-grid');
  dateInput.addEventListener('change', () => renderReserveAvailability(dateInput.value, 'wheelchair', '#wc-slot-grid'));
  renderMyReservations('wheelchair', '#my-wc-reservations');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = document.querySelector('#wc-reserve-submit');
    const resultBox = document.querySelector('#wc-reserve-result');
    if (submit) {
      submit.setAttribute('aria-disabled', 'true');
      submit.textContent = '確認中…';
    }

    let outcome = null;
    try {
      outcome = await submitWheelchairReserve(form);
    } catch {
      outcome = {
        ok: false,
        card: reserveResultCard(false, '通信エラー', 'ネットワークの状態をご確認のうえ、再度お試しください。'),
      };
    }

    if (submit) {
      submit.removeAttribute('aria-disabled');
      submit.textContent = '空きを確認して事前予約する';
    }

    if (outcome && resultBox) {
      resultBox.innerHTML = outcome.card;
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (outcome.ok) {
        form.reset();
        if (!dateInput.value) dateInput.value = tomorrowISODate();
      }
      renderReserveAvailability(dateInput.value, 'wheelchair', '#wc-slot-grid');
      renderMyReservations('wheelchair', '#my-wc-reservations');
    }
  });
}

// ===== 予約確認（電話番号でどの端末からも） =====
function confirmPage() {
  return `
    <div class="stack">
      <section class="hero">
        ${heroBadge('shinko-badge')}
        <p class="hero__eyebrow">RESERVATION LOOKUP</p>
        <h2>予約の確認・取消</h2>
        <p>予約時に入力した電話番号を入れると、ご自分の予約（2階研修室・車いす）を確認できます。取り消しもここからできます。</p>
      </section>

      <form class="reserve-form" id="confirm-form">
        <label class="reserve-field">
          <span>電話番号 <em>必須</em></span>
          <input name="phone" type="tel" maxlength="20" required placeholder="予約時に入力した電話番号" inputmode="tel" />
        </label>
        <button class="button button--primary" id="confirm-submit" type="submit">予約を確認する</button>
      </form>

      <section id="confirm-result" aria-live="polite"></section>

      ${infoCard('確認について', '電話番号が一致する予約を表示します。当日分の取消・変更は事務局へご連絡ください。', 'sea')}
    </div>
  `;
}

async function doConfirmLookup(phone) {
  const box = document.querySelector('#confirm-result');
  const submit = document.querySelector('#confirm-submit');
  if (!box) return;
  box.innerHTML = '<p class="reserve-loading">確認しています…</p>';
  if (submit) {
    submit.setAttribute('aria-disabled', 'true');
    submit.textContent = '確認中…';
  }

  let reservations = [];
  try {
    if (RESERVE_ENDPOINT) {
      const res = await fetch(`${RESERVE_ENDPOINT}?action=lookup&phone=${encodeURIComponent(phone)}`, { method: 'GET' });
      const data = await res.json();
      reservations = data.reservations || [];
    }
  } catch {
    box.innerHTML = '<div class="my-reservations"><p class="my-reservations__note">確認できませんでした。通信の状態をご確認のうえ、再度お試しください。</p></div>';
    if (submit) {
      submit.removeAttribute('aria-disabled');
      submit.textContent = '予約を確認する';
    }
    return;
  }

  if (submit) {
    submit.removeAttribute('aria-disabled');
    submit.textContent = '予約を確認する';
  }
  renderConfirmResults(reservations, phone);
}

function renderConfirmResults(reservations, phone) {
  const box = document.querySelector('#confirm-result');
  if (!box) return;

  if (!reservations.length) {
    box.innerHTML = '<div class="my-reservations"><p class="my-reservations__note">この電話番号のご予約は見つかりませんでした。</p></div>';
    return;
  }

  const today = todayISODate();
  const items = reservations
    .map((r) => {
      const s = new Date(r.start);
      const e = new Date(r.end);
      const date = `${s.getFullYear()}-${reservePad(s.getMonth() + 1)}-${reservePad(s.getDate())}`;
      const startTime = `${reservePad(s.getHours())}:${reservePad(s.getMinutes())}`;
      const endTime = `${reservePad(e.getHours())}:${reservePad(e.getMinutes())}`;
      const label = r.resource === 'wheelchair' ? '車いす' : '2階研修室';
      const name = (r.title || '').replace(/^【[^】]*】/, '');
      const payload = { eventId: r.eventId, resource: r.resource, date, startTime, endTime, name, phone };
      return `
        <div class="my-reservation">
          <div class="my-reservation__info">
            <strong>${escapeHtml(date)}　${escapeHtml(startTime)}〜${escapeHtml(endTime)}</strong>
            <span>${escapeHtml(label)}／${escapeHtml(name)} さま</span>
          </div>
          ${
            date > today
              ? `<button class="button button--secondary my-reservation__cancel" data-confirm-cancel="${escapeHtml(JSON.stringify(payload))}" type="button">取り消す</button>`
              : '<span class="my-reservation__today">当日分は事務局へ</span>'
          }
        </div>
      `;
    })
    .join('');

  box.innerHTML = `
    <div class="my-reservations">
      <h3>ご予約内容</h3>
      ${items}
      <p class="my-reservations__note">取消は利用日の前日まで可能です。当日の取消・変更は事務局へご連絡ください。</p>
    </div>
  `;

  box.querySelectorAll('[data-confirm-cancel]').forEach((btn) => {
    btn.addEventListener('click', () => cancelFromConfirm(JSON.parse(btn.dataset.confirmCancel), phone));
  });
}

async function cancelFromConfirm(payload, phone) {
  if (!window.confirm(`この予約を取り消しますか？\n${payload.date} ${payload.startTime}〜${payload.endTime}`)) return;
  try {
    const res = await postJsonToAppsScript(RESERVE_ENDPOINT, { formType: 'cancel', ...payload });
    const data = await res.json();
    if (!data.ok) {
      window.alert('取り消しに失敗しました。お手数ですが事務局へご連絡ください。');
      return;
    }
    removeStoredReservation(payload.eventId);
    window.alert('予約を取り消しました。');
    doConfirmLookup(phone);
  } catch {
    window.alert('通信エラーで取り消せませんでした。事務局へご連絡ください。');
  }
}

function setupConfirmInteractions() {
  const form = document.querySelector('#confirm-form');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const phone = form.elements.phone.value.trim();
    if (!phone) return;
    await doConfirmLookup(phone);
  });
}

function homePage() {
  return `
    <div class="stack">
      <section class="hero hero--with-mascot">
        <p class="hero__eyebrow">スマホ専用PWA</p>
        <h2>待っている時間も、久礼を楽しむ時間に。</h2>
        <p>カツオを待つあいだに、久礼のこと、大正町市場のこと、海のまちの防災のことを少しだけ知ってみませんか。</p>
        <div class="hero__actions">
          ${button('待ち時間を選ぶ', 'wait')}
          ${button('豆知識を読む', 'katsuo', 'ghost')}
          ${button('旅の声を投稿する', 'survey', 'secondary')}
        </div>
        ${heroMascot('machiko', 'hero__mascot--point')}
      </section>

      <button class="survey-game-banner" data-route="survey" type="button">
        <span class="survey-game-banner__icon">🎮</span>
        <div class="survey-game-banner__body">
          <strong>久礼クエスト、挑戦してみる？</strong>
          <span>タップするだけ・約1分・旅メモカードが完成するき！</span>
        </div>
        <span class="survey-game-banner__arrow">›</span>
      </button>

      <button class="survey-game-banner reserve-banner" data-route="reserve" type="button">
        <span class="survey-game-banner__icon">📅</span>
        <div class="survey-game-banner__body">
          <strong>2階研修室、予約できます</strong>
          <span>空きを見て予約・料金自動計算・振込前払い</span>
        </div>
        <span class="survey-game-banner__arrow">›</span>
      </button>

      <button class="survey-game-banner beauty-banner" data-route="beauty" type="button">
        <span class="survey-game-banner__icon">🌿</span>
        <div class="survey-game-banner__body">
          <strong>鰹の「チチコ」が、商品に？</strong>
          <span>約3分・久礼のチチコ由来エラスチンの企画アンケート</span>
        </div>
        <span class="survey-game-banner__arrow">›</span>
      </button>

      ${sectionTitle('WAIT TIME', '待ち時間から選ぶ', '今の待ち時間に近いカードを選んでください。')}
      <div class="wait-grid compact">${waitGuides.slice(0, 2).map(waitCard).join('')}</div>
      ${button('すべての待ち時間を見る', 'wait', 'secondary')}

      <div class="quick-menu" aria-label="ガイドメニュー">
        <button data-route="reserve" type="button"><span>📅</span>2階研修室の予約</button>
        <button data-route="confirm" type="button"><span>🔎</span>予約の確認・取消</button>
        <button data-route="survey" type="button"><span>🎮</span>旅の声アンケート</button>
        <button data-route="beauty" type="button"><span>🌿</span>商品アンケート</button>
        <button data-route="katsuo" type="button"><span>🐟</span>カツオ豆知識</button>
        <button data-route="market" type="button"><span>🏮</span>大正町市場紹介</button>
        <button data-route="tower" type="button"><span>🌊</span>防災タワー紹介</button>
        <button data-route="rental" type="button"><span>♿</span>車いす貸し出し予約</button>
        <a class="quick-menu__link" href="tower-warrior.html"><span>🕹️</span>Tower Warrior</a>
      </div>

      ${audioGuideCard('home', 'home')}
      ${audioGuideCard('homeKiyooka', 'home')}
      ${audioGuideCard('homeUmehara', 'home')}
      ${appQrCard('home')}
      ${substackLinkCard('home')}
      ${infoCard('オフラインでも開ける準備', '一度読み込むと、基本情報は通信が不安定な場所でも見返しやすいPWAとして動作します。', 'sun')}
      ${mascotFooter()}
    </div>
  `;
}

function waitPage() {
  return `
    <div class="stack">
      ${sectionTitle('WAIT GUIDE', '待ち時間ガイド', '5分から30分以上まで、待ち時間に合わせておすすめの過ごし方を選べます。', 'machiko-badge')}
      <div class="wait-grid">${waitGuides.map(waitCard).join('')}</div>
      ${audioGuideCard('wait')}
      ${infoCard('迷ったら10分コース', 'まずは市場紹介を読んでから、気になったらカツオ豆知識へ。食事の前後どちらでも楽しめます。')}
    </div>
  `;
}

function translationNote(ja) {
  return getLang() === 'ja' ? '' : `<p class="translation-note">${t(ja)}</p>`;
}

function langSwitch() {
  const current = getLang();
  return `
    <nav class="lang-switch" aria-label="Language / 言語">
      ${LANGS.map(
        (lang) =>
          `<button type="button" data-lang="${lang.code}" lang="${lang.code === 'ja' ? 'ja' : lang.code}" ${current === lang.code ? 'aria-current="true"' : ''}>${lang.label}</button>`,
      ).join('')}
    </nav>
  `;
}

function articlePage(route, eyebrow, title, description, articles, extra, badge = '') {
  return `
    <div class="stack">
      ${sectionTitle(eyebrow, title, description, badge)}
      <div class="article-list">${articles.map(guideCard).join('')}</div>
      ${audioGuideCard(route)}
      ${extra}
    </div>
  `;
}

function pageFor(route) {
  if (route === 'wait') return waitPage();
  if (route === 'survey') return surveyPage();
  if (route === 'rental') return rentalPage();
  if (route === 'reserve') return reservePage();
  if (route === 'confirm') return confirmPage();
  if (route === 'beauty') return beautySurveyPage();
  if (route === 'katsuo') {
    return articlePage(
      'katsuo',
      'KATSUO',
      '久礼のカツオ豆知識',
      '食べる前に1分で読める、カツオと久礼の小さな話です。',
      katsuoFacts,
      infoCard('食べる時の楽しみ方', '香り、食感、薬味、季節感に注目すると、同じ一皿でもより豊かに味わえます。', 'sun') +
        translationNote('※翻訳があるのは、お地蔵さんと市場の名前の由来の話です。その他の記事は日本語のみです。'),
      'shinko-badge',
    );
  }
  if (route === 'market') {
    return articlePage(
      'market',
      'MARKET',
      '大正町市場紹介',
      'カツオを待つ間に、市場の雰囲気や楽しみ方を軽く予習できます。',
      marketGuides,
      infoCard('待ち時間のおすすめ', '席を離れる場合は、呼び出し方法や戻る目安をお店で確認してから散策しましょう。'),
      'machiko-badge',
    );
  }
  if (route === 'tower') {
    const evacuationCard = `
      <section class="evacuation-card">
        <h3>${t('🚨 久礼の避難場所（一例）')}</h3>
        <p class="evacuation-card__note">${t('地震を感じたらすぐ高台へ。下記はあくまで一例です。正確・最新の避難場所は、町の公式案内や現地表示で必ずご確認ください。')}</p>
        <ul class="evacuation-list">
          <li class="evacuation-item">
            <span class="evacuation-item__icon">🗼</span>
            <div class="evacuation-item__body">
              <strong>${t('純平タワー（避難タワー）')}</strong>
              <span>${t('市場近くの防災タワー。すぐ登れます。')}</span>
            </div>
            <a class="evacuation-item__map" href="https://maps.app.goo.gl/fu8v87739dH3YpoK9" target="_blank" rel="noopener">${t('地図')}</a>
          </li>
          <li class="evacuation-item">
            <span class="evacuation-item__icon">🗼</span>
            <div class="evacuation-item__body">
              <strong>${t('八千代タワー（避難タワー）')}</strong>
              <span>${t('もう一つの防災タワー。')}</span>
            </div>
            <a class="evacuation-item__map" href="https://maps.app.goo.gl/Lrp8y635wbLYcwra9" target="_blank" rel="noopener">${t('地図')}</a>
          </li>
          <li class="evacuation-item">
            <span class="evacuation-item__icon">🏫</span>
            <div class="evacuation-item__body">
              <strong>${t('久礼小学校')}</strong>
              <span>${t('高台にある避難場所。')}</span>
            </div>
            <a class="evacuation-item__map" href="https://maps.app.goo.gl/eU6YH7uDq2HuMZ6E6" target="_blank" rel="noopener">${t('地図')}</a>
          </li>
          <li class="evacuation-item">
            <span class="evacuation-item__icon">🏛️</span>
            <div class="evacuation-item__body">
              <strong>${t('中土佐町民交流会館')}</strong>
              <span>${t('海抜約5〜6m。RC造2階建ての指定避難所。津波時は2階以上へ。')}</span>
            </div>
            <a class="evacuation-item__map" href="https://maps.app.goo.gl/EvAHWMeksnKiWUDh8" target="_blank" rel="noopener">${t('地図')}</a>
          </li>
        </ul>
      </section>
    `;
    return articlePage(
      'tower',
      'SAFETY',
      '防災タワー紹介',
      '海のまちを楽しむために、観光中にも知っておきたい防災の視点をまとめました。',
      towerGuides,
      evacuationCard +
        infoCard('災害時のお願い', '地震を感じたら海の様子を見に行かず、現地表示・防災無線・自治体の公式案内に従ってください。', 'safety') +
        translationNote('機械的な補助翻訳を含みます。緊急時は、現地の表示・防災無線・公式案内を最優先してください。'),
      'shinko-badge',
    );
  }
  return homePage();
}

function appHeader(route) {
  return `
    <header class="app-header">
      <div class="app-header__mark" aria-hidden="true">鰹</div>
      <div>
        <p>${t('高知県中土佐町 久礼')}</p>
        <h1>${t('カツオ待ち時間ガイド')}</h1>
        <span>${t(routeMeta[route].subtitle)}</span>
      </div>
      ${mascot('shinko', 'app-header__mascot')}
    </header>
  `;
}

function bottomNav(currentRoute) {
  return `
    <nav class="bottom-nav" aria-label="主要メニュー">
      ${navRoutes
        .map(
          (route) => `
            <button class="bottom-nav__item" data-route="${route}" type="button" ${currentRoute === route ? 'aria-current="page"' : ''}>
              <span aria-hidden="true">${routeMeta[route].icon}</span>
              <strong>${t(routeMeta[route].label)}</strong>
            </button>
          `,
        )
        .join('')}
    </nav>
  `;
}

function render() {
  const route = getRoute();
  document.querySelector('#root').innerHTML = `
    <div class="app-shell">
      <div class="phone-frame">
        ${appHeader(route)}
        ${langSwitch()}
        <main class="page-container">${pageFor(route)}</main>
        ${bottomNav(route)}
      </div>
    </div>
  `;

  document.querySelectorAll('[data-route]').forEach((element) => {
    element.addEventListener('click', () => navigate(element.dataset.route));
  });

  document.querySelectorAll('[data-lang]').forEach((element) => {
    element.addEventListener('click', () => {
      setLang(element.dataset.lang);
      render();
    });
  });

  setupSurveyInteractions();
  setupBeautySurveyInteractions();
  setupRentalInteractions();
  setupReserveInteractions();
  setupWheelchairReserve();
  setupConfirmInteractions();

  document.querySelectorAll('[data-audio-id]').forEach((element) => {
    element.addEventListener('click', () => {
      if (element.getAttribute('aria-disabled') === 'true') {
        window.alert('音声ガイドは準備中です。将来、MP3・Spotify・Substack音声をここから再生できます。');
      }
    });
  });
}

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((registration) => {
      // register()だけだとブラウザ側の判断で更新チェックが後回しにされ、
      // 新しいデプロイがあっても古いService Workerが居座り続けることがある。
      // 毎回明示的にupdate()を呼び、確実にチェックさせる。
      registration.update();
    });
  });

  // 新しいService Workerが有効化されたら、表示中のページを自動で読み込み直す。
  // これが無いと、SW自体は更新されてもタブ内のJSは古いまま動き続け、
  // ユーザーがアイコン削除やプライベートブラウズを試さない限り、見た目は
  // いつまでも古いバージョンから変わらない（「普通のSafariだと古いまま」
  // という不具合の根本原因）。
  let reloadingForUpdate = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadingForUpdate) return;
    reloadingForUpdate = true;
    window.location.reload();
  });
}
