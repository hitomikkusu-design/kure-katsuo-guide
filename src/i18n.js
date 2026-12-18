// 表示言語の切り替え（日本語が標準）。
// 対象：お地蔵さん・市場の由来のエピソード、防災ページ、画面の枠（ナビ・見出し）。
// 未翻訳の文言は日本語のまま表示される（t() は未登録なら元の文字列を返す）。

import { STR_MORE, ARTICLES_MORE } from './i18n-more.js';

export const LANGS = [
  { code: 'ja', label: '日本語', short: 'JA' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'zh-Hans', label: '简体中文', short: '简' },
  { code: 'zh-Hant', label: '繁體中文', short: '繁' },
];

const STORAGE_KEY = 'kure-guide-lang';
let current = 'ja';
try {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (LANGS.some((l) => l.code === saved)) current = saved;
} catch (e) {
  /* 保存できない環境では毎回日本語から始める */
}

export function getLang() {
  return current;
}

export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return;
  current = code;
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch (e) {
    /* 保存失敗は無視 */
  }
  document.documentElement.lang = code === 'ja' ? 'ja' : code;
}
document.documentElement.lang = current === 'ja' ? 'ja' : current;

// 文言辞書：キー＝日本語の原文
const STR = {
  // ナビ
  'ホーム': { en: 'Home', 'zh-Hans': '首页', 'zh-Hant': '首頁' },
  '待ち時間': { en: 'Waiting', 'zh-Hans': '等候时间', 'zh-Hant': '等候時間' },
  'アンケート': { en: 'Survey', 'zh-Hans': '问卷', 'zh-Hant': '問卷' },
  '豆知識': { en: 'Trivia', 'zh-Hans': '小知识', 'zh-Hant': '小知識' },
  '市場': { en: 'Market', 'zh-Hans': '市场', 'zh-Hant': '市場' },
  '防災': { en: 'Safety', 'zh-Hans': '防灾', 'zh-Hant': '防災' },
  '車いす': { en: 'Wheelchair', 'zh-Hans': '轮椅', 'zh-Hant': '輪椅' },
  // ヘッダー
  '高知県中土佐町 久礼': { en: 'Kure, Nakatosa Town, Kochi', 'zh-Hans': '高知县中土佐町 久礼', 'zh-Hant': '高知縣中土佐町 久禮' },
  'カツオ待ち時間ガイド': { en: 'Katsuo (Bonito) Waiting-Time Guide', 'zh-Hans': '鲣鱼等候时间指南', 'zh-Hant': '鰹魚等候時間指南' },
  '食べる前に読む、久礼のカツオ小話。': {
    en: 'Short stories about Kure and its katsuo, to read before you eat.',
    'zh-Hans': '用餐前读一读的久礼鲣鱼小故事。',
    'zh-Hant': '用餐前讀一讀的久禮鰹魚小故事。',
  },
  '海のまちで知っておきたい防災の目印。': {
    en: 'Safety landmarks worth knowing in a seaside town.',
    'zh-Hans': '海滨小镇里值得了解的防灾标志。',
    'zh-Hant': '海濱小鎮裡值得了解的防災標誌。',
  },
  // 豆知識ページ
  '久礼のカツオ豆知識': { en: 'Kure Katsuo Trivia', 'zh-Hans': '久礼鲣鱼小知识', 'zh-Hant': '久禮鰹魚小知識' },
  '食べる前に1分で読める、カツオと久礼の小さな話です。': {
    en: 'Small stories about katsuo and Kure, readable in a minute before you eat.',
    'zh-Hans': '用餐前一分钟就能读完的鲣鱼与久礼的小故事。',
    'zh-Hant': '用餐前一分鐘就能讀完的鰹魚與久禮的小故事。',
  },
  '※翻訳があるのは、お地蔵さんと市場の名前の由来の話です。その他の記事は日本語のみです。': {
    en: 'Note: only the Jizo and market-name stories are translated. The other articles are in Japanese only.',
    'zh-Hans': '※目前仅提供地藏菩萨与市场名称由来的翻译，其他文章仅有日文。',
    'zh-Hant': '※目前僅提供地藏菩薩與市場名稱由來的翻譯，其他文章僅有日文。',
  },
  // 防災ページ
  '防災タワー紹介': { en: 'Disaster Prevention Towers', 'zh-Hans': '防灾塔介绍', 'zh-Hant': '防災塔介紹' },
  '海のまちを楽しむために、観光中にも知っておきたい防災の視点をまとめました。': {
    en: 'Safety points worth knowing while you enjoy this seaside town.',
    'zh-Hans': '为了安心游览海滨小镇，整理了观光时也应了解的防灾要点。',
    'zh-Hant': '為了安心遊覽海濱小鎮，整理了觀光時也應了解的防災要點。',
  },
  '🚨 久礼の避難場所（一例）': {
    en: '🚨 Evacuation sites in Kure (examples)',
    'zh-Hans': '🚨 久礼的避难场所（示例）',
    'zh-Hant': '🚨 久禮的避難場所（示例）',
  },
  '地震を感じたらすぐ高台へ。下記はあくまで一例です。正確・最新の避難場所は、町の公式案内や現地表示で必ずご確認ください。': {
    en: 'If you feel an earthquake, move to high ground immediately. The sites below are only examples. Always confirm the accurate, up-to-date evacuation sites through the town’s official guidance or on-site signs.',
    'zh-Hans': '感到地震时请立即前往高处。以下仅为示例，准确、最新的避难场所请务必通过町的官方指引或现场标识确认。',
    'zh-Hant': '感到地震時請立即前往高處。以下僅為示例，準確、最新的避難場所請務必透過町的官方指引或現場標示確認。',
  },
  '純平タワー（避難タワー）': { en: 'Junpei Tower (evacuation tower)', 'zh-Hans': '纯平塔（避难塔）', 'zh-Hant': '純平塔（避難塔）' },
  '市場近くの防災タワー。すぐ登れます。': {
    en: 'A disaster-prevention tower near the market. You can climb it right away.',
    'zh-Hans': '市场附近的防灾塔，可以立即登上。',
    'zh-Hant': '市場附近的防災塔，可以立即登上。',
  },
  '八千代タワー（避難タワー）': { en: 'Yachiyo Tower (evacuation tower)', 'zh-Hans': '八千代塔（避难塔）', 'zh-Hant': '八千代塔（避難塔）' },
  'もう一つの防災タワー。': { en: 'The other disaster-prevention tower.', 'zh-Hans': '另一座防灾塔。', 'zh-Hant': '另一座防災塔。' },
  '久礼小学校': { en: 'Kure Elementary School', 'zh-Hans': '久礼小学', 'zh-Hant': '久禮小學' },
  '高台にある避難場所。': { en: 'An evacuation site on high ground.', 'zh-Hans': '位于高处的避难场所。', 'zh-Hant': '位於高處的避難場所。' },
  '中土佐町民交流会館': { en: 'Nakatosa Town Community Exchange Hall', 'zh-Hans': '中土佐町民交流会馆', 'zh-Hant': '中土佐町民交流會館' },
  '海抜約5〜6m。RC造2階建ての指定避難所。津波時は2階以上へ。': {
    en: 'About 5–6 m above sea level. A designated shelter, a 2-story reinforced-concrete building. In a tsunami, go to the 2nd floor or higher.',
    'zh-Hans': '海拔约5〜6米。钢筋混凝土2层的指定避难所。发生海啸时请前往2楼以上。',
    'zh-Hant': '海拔約5〜6公尺。鋼筋混凝土2層的指定避難所。發生海嘯時請前往2樓以上。',
  },
  '地図': { en: 'Map', 'zh-Hans': '地图', 'zh-Hant': '地圖' },
  '災害時のお願い': { en: 'Requests during a disaster', 'zh-Hans': '灾害时的请求', 'zh-Hant': '災害時的請求' },
  '地震を感じたら海の様子を見に行かず、現地表示・防災無線・自治体の公式案内に従ってください。': {
    en: 'If you feel an earthquake, do not go to check on the sea. Follow on-site signs, the disaster radio and official guidance from the local government.',
    'zh-Hans': '感到地震时，请不要去查看海面情况，请听从现场标识、防灾广播和地方政府的官方指引。',
    'zh-Hant': '感到地震時，請不要去查看海面情況，請聽從現場標示、防災廣播和地方政府的官方指引。',
  },
  '機械的な補助翻訳を含みます。緊急時は、現地の表示・防災無線・公式案内を最優先してください。': {
    en: 'This translation was prepared with machine assistance. In an emergency, always give priority to on-site signs, the disaster radio and official guidance.',
    'zh-Hans': '本翻译含有机器辅助翻译。紧急时请优先听从现场标识、防灾广播和官方指引。',
    'zh-Hant': '本翻譯含有機器輔助翻譯。緊急時請優先聽從現場標示、防災廣播和官方指引。',
  },
};

// 記事の翻訳：キー＝日本語のタイトル
const ARTICLES = {
  '市場入口に並ぶ8体のお地蔵さん': {
    en: {
      badge: 'Culture',
      title: 'The Eight Jizo Statues at the Market Entrance',
      lead: 'Eight Jizo statues stand quietly at the entrance of Taishomachi Market.',
      body: 'For generations, these eight Jizo statues have been worshipped as protectors of women and children. Many women come to pray for an easy childbirth once they are expecting, and local people cherish the statues out of a wish for their children to grow up healthy. When the offerings had grown to one million yen, Jizo appeared one night at the bedside of each of the three elderly women who look after the statues and told them the same thing: “We don’t need a roof. Use the money for the children.” So 500,000 yen was donated to each of the local elementary school and junior high school. As the three women climbed the slope to Kure Elementary School to tell them about the donation, a loud sound like a big stone was heard. The principal went to see what was happening, and in came the three women. The principal is said to have been greatly startled by the sound. Perhaps Jizo had come along with them. The town’s deep love for its children is still passed down today.',
    },
    'zh-Hans': {
      badge: '文化',
      title: '市场入口的八尊地藏菩萨',
      lead: '大正町市场的入口处，八尊地藏菩萨静静地排列着。',
      body: '这八尊地藏菩萨自古以来被信奉为守护妇女和儿童的神明。许多孕妇会来此祈求平安生产，当地人也怀着祝愿孩子健康成长的心愿，一直珍视着它们。据说当香火钱攒到一百万日元时，一天夜里，地藏菩萨出现在守护地藏的三位老奶奶各自的枕边，说了同样的话：“不需要屋顶，请把钱用在孩子们身上。”于是，分别向久礼的小学和中学各捐赠了五十万日元。三位老奶奶上坡来到久礼小学传达捐赠之事时，传来了一声巨大的石头声响。校长出去察看，只见三位老奶奶走了进来。据说校长被那声音吓了一大跳。也许地藏菩萨也一同跟来了。对本地孩子们的深切爱意，至今仍被人们代代相传。',
    },
    'zh-Hant': {
      badge: '文化',
      title: '市場入口的八尊地藏菩薩',
      lead: '大正町市場的入口處，八尊地藏菩薩靜靜地排列著。',
      body: '這八尊地藏菩薩自古以來被信奉為守護婦女和兒童的神明。許多孕婦會來此祈求平安生產，當地人也懷著祝願孩子健康成長的心願，一直珍視著它們。據說當香油錢攢到一百萬日圓時，一天夜裡，地藏菩薩出現在守護地藏的三位老奶奶各自的枕邊，說了同樣的話：「不需要屋頂，請把錢用在孩子們身上。」於是，分別向久禮的小學和中學各捐贈了五十萬日圓。三位老奶奶上坡來到久禮小學傳達捐贈之事時，傳來了一聲巨大的石頭聲響。校長出去察看，只見三位老奶奶走了進來。據說校長被那聲音嚇了一大跳。也許地藏菩薩也一同跟來了。對本地孩子們的深切愛意，至今仍被人們代代相傳。',
    },
  },
  '「地蔵町商店街」から「大正町市場」へ': {
    en: {
      badge: 'Origin',
      title: 'From “Jizomachi Shopping Street” to “Taishomachi Market”',
      lead: 'Today’s “Taishomachi Market” was originally called “Jizomachi Shopping Street.”',
      body: 'The market began in the Meiji era, when elderly fisherwomen started selling fish. In the 4th year of Taisho (1915), a great fire broke out around the market and destroyed 230 homes. At that time, Emperor Taisho sent 350 yen in reconstruction aid. Deeply moved, the townspeople renamed the former “Jizo-dori” (Jizo Street) “Taisho-machi.” Their gratitude to the Emperor is still carved into the market’s name today.',
    },
    'zh-Hans': {
      badge: '由来',
      title: '从“地藏町商店街”到“大正町市场”',
      lead: '如今的“大正町市场”，原本叫作“地藏町商店街”。',
      body: '大正町市场始于明治时代，起因是渔家的老奶奶们开始卖鱼。大正4年（1915年），市场周边发生大火，230户房屋被烧毁。当时，大正天皇送来了350日元作为复兴经费。町民深受感动，将原来的“地藏通”改名为“大正町”。对大正天皇的感激之情，至今仍铭刻在这座市场的名字里。',
    },
    'zh-Hant': {
      badge: '由來',
      title: '從「地藏町商店街」到「大正町市場」',
      lead: '如今的「大正町市場」，原本叫作「地藏町商店街」。',
      body: '大正町市場始於明治時代，起因是漁家的老奶奶們開始賣魚。大正4年（1915年），市場周邊發生大火，230戶房屋被燒毀。當時，大正天皇送來了350日圓作為復興經費。町民深受感動，將原來的「地藏通」改名為「大正町」。對大正天皇的感激之情，至今仍銘刻在這座市場的名字裡。',
    },
  },
  '八千代タワーと純平タワー': {
    en: {
      badge: 'Disaster prevention',
      title: 'Yachiyo Tower and Junpei Tower',
      lead: 'Kure has two disaster-prevention towers, each with a nickname.',
      body: '“Yachiyo Tower” and “Junpei Tower” are named after characters in the manga “Tosa no Ipponzuri,” which is set in Kure. The manga was drawn by Yusuke Aoyagi. The names of the hero, Junpei Komatsu, and the heroine, Yachiyo, are carved into these important disaster-prevention facilities of the community.',
    },
    'zh-Hans': {
      badge: '防灾',
      title: '八千代塔与纯平塔',
      lead: '久礼有两座防灾塔，各自有着昵称。',
      body: '“八千代塔”和“纯平塔”的名字，来自以久礼为舞台的漫画《土佐の一本釣り》中的人物。这部漫画的作者是漫画家青柳裕介。主人公小松纯平和女主角八千代的名字，被镌刻在当地重要的防灾设施上。',
    },
    'zh-Hant': {
      badge: '防災',
      title: '八千代塔與純平塔',
      lead: '久禮有兩座防災塔，各自有著暱稱。',
      body: '「八千代塔」和「純平塔」的名字，來自以久禮為舞台的漫畫《土佐の一本釣り》中的人物。這部漫畫的作者是漫畫家青柳裕介。主角小松純平和女主角八千代的名字，被鐫刻在當地重要的防災設施上。',
    },
  },
  '到着したら避難方向を確認': {
    en: {
      badge: 'For visitors',
      title: 'Check the evacuation direction when you arrive',
      lead: 'Before you start enjoying yourself, first remember one landmark for safety.',
      body: 'Around the market, check the signs showing evacuation sites and evacuation routes so that you feel secure. If you feel an earthquake, do not go to look at the sea; follow the local guidance signs and evacuate.',
    },
    'zh-Hans': {
      badge: '给游客',
      title: '到达后请先确认避难方向',
      lead: '在尽情游玩之前，请先记住一个安全的标记。',
      body: '在市场周边，事先确认避难场所和避难路线的标识会更安心。感到地震时，请不要去查看海面，而应听从周围的指引立即避难。',
    },
    'zh-Hant': {
      badge: '給遊客',
      title: '抵達後請先確認避難方向',
      lead: '在盡情遊玩之前，請先記住一個安全的標記。',
      body: '在市場周邊，事先確認避難場所和避難路線的標示會更安心。感到地震時，請不要去查看海面，而應聽從周圍的指引立即避難。',
    },
  },
  '正確な情報は公式案内で確認': {
    en: {
      badge: 'Notice',
      title: 'Check official guidance for accurate information',
      lead: 'This guide is only supplementary information to help you notice things while sightseeing.',
      body: 'For evacuation information and facility information during a disaster, always check official information, such as that from the local government and on-site signs.',
    },
    'zh-Hans': {
      badge: '注意',
      title: '准确的信息请以官方指引为准',
      lead: '本指南只是帮助您在观光途中留意事项的辅助信息。',
      body: '灾害时的避难信息和设施信息，请务必确认地方政府或现场标识等官方信息。',
    },
    'zh-Hant': {
      badge: '注意',
      title: '準確的資訊請以官方指引為準',
      lead: '本指南只是幫助您在觀光途中留意事項的輔助資訊。',
      body: '災害時的避難資訊和設施資訊，請務必確認地方政府或現場標示等官方資訊。',
    },
  },
};

Object.assign(STR, STR_MORE);
Object.assign(ARTICLES, ARTICLES_MORE);

export function t(ja) {
  if (current === 'ja') return ja;
  const entry = STR[ja];
  return (entry && entry[current]) || ja;
}

export function trArticle(article) {
  if (current === 'ja') return article;
  const tr = ARTICLES[article.title];
  return tr && tr[current] ? tr[current] : article;
}

// 翻訳済みの記事の一覧に翻訳があるか（ページ内の注記の出し分け用）
export function hasArticleTranslation(article) {
  return current !== 'ja' && Boolean(ARTICLES[article.title] && ARTICLES[article.title][current]);
}
