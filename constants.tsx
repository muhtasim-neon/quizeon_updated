
import { VocabItem, KanjiItem, GrammarItem } from './types';

export const HIRAGANA_BASIC: [string, string][] = [
  ['あ','a'],['い','i'],['う','u'],['え','e'],['お','o'],
  ['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko'],
  ['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so'],
  ['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to'],
  ['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no'],
  ['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho'],
  ['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo'],
  ['や','ya'],['ゆ','yu'],['よ','yo'],
  ['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro'],
  ['わ','wa'],['を','wo'],['ん','n']
];

export const HIRAGANA_DAKUTEN: [string, string][] = [
  ['が','ga'],['ぎ','gi'],['ぐ','gu'],['げ','ge'],['ご','go'],
  ['ざ','za'],['じ','ji'],['ず','zu'],['ぜ','ze'],['ぞ','zo'],
  ['だ','da'],['ぢ','ji'],['づ','zu'],['で','de'],['ど','do'],
  ['ば','ba'],['び','bi'],['ぶ','bu'],['べ','be'],['ぼ','bo'],
  ['ぱ','pa'],['ぴ','pi'],['ぷ','pu'],['ぺ','pe'],['ぽ','po']
];

export const HIRAGANA_YOUON: [string, string][] = [
  ['きゃ','kya'],['きゅ','kyu'],['きょ','kyo'],
  ['しゃ','sha'],['しゅ','shu'],['しょ','sho'],
  ['ちゃ','cha'],['ちゅ','chu'],['ちょ','cho'],
  ['にゃ','nya'],['にゅ','nyu'],['にょ','nyo']
];

export const KATAKANA_BASIC: [string, string][] = HIRAGANA_BASIC.map(([h, r]) => [String.fromCharCode(h.charCodeAt(0) + 0x60), r]);
export const KATAKANA_DAKUTEN: [string, string][] = HIRAGANA_DAKUTEN.map(([h, r]) => [String.fromCharCode(h.charCodeAt(0) + 0x60), r]);
export const KATAKANA_YOUON: [string, string][] = HIRAGANA_YOUON.map(([h, r]) => [h.split('').map(c => String.fromCharCode(c.charCodeAt(0) + 0x60)).join(''), r]);

export const VOCAB_DATA: { minna: Record<string, VocabItem[]>, category: Record<string, { name: string, words: VocabItem[] }> } = {
  minna: {
    "1": [
      { "ja": "わたし", "romaji": "watashi", "en": "I", "bn": "আমি" },
      { "ja": "あなた", "romaji": "anata", "en": "you", "bn": "আপনি" },
      { "ja": "あのひと", "romaji": "ano hito", "en": "that person", "bn": "ঐ ব্যক্তি" },
      { "ja": "せんせい", "romaji": "sensei", "en": "teacher", "bn": "শিক্ষক" },
      { "ja": "がくせい", "romaji": "gakusei", "en": "student", "bn": "ছাত্র" },
      { "ja": "かいしゃいん", "romaji": "kaishain", "en": "employee", "bn": "কর্মচারী" },
      { "ja": "いしゃ", "romaji": "isha", "en": "doctor", "bn": "ডাক্তার" },
      { "ja": "だいがく", "romaji": "daigaku", "en": "university", "bn": "বিশ্ববিদ্যালয়" },
      { "ja": "びょういん", "romaji": "byouin", "en": "hospital", "bn": "হাসপাতাল" }
    ],
    "2": [
      { "ja": "これ", "romaji": "kore", "en": "this", "bn": "এটি" },
      { "ja": "それ", "romaji": "sore", "en": "that", "bn": "ওটি" },
      { "ja": "あれ", "romaji": "are", "en": "that over there", "bn": "ঐটি" },
      { "ja": "ほん", "romaji": "hon", "en": "book", "bn": "বই" },
      { "ja": "じしょ", "romaji": "jisho", "en": "dictionary", "bn": "অভিধান" },
      { "ja": "ざっし", "romaji": "zasshi", "en": "magazine", "bn": "ম্যাগাজিন" },
      { "ja": "しんぶん", "romaji": "shinbun", "en": "newspaper", "bn": "সংবাদপত্র" }
    ]
  },
  category: {
    "1": {
      name: "Family (Kazoku)",
      words: [
        { ja: "かぞく", romaji: "kazoku", en: "family", bn: "পরিবার" },
        { ja: "ちち", romaji: "chichi", en: "father", bn: "বাবা" },
        { ja: "はは", romaji: "haha", en: "mother", bn: "মা" },
        { ja: "あに", romaji: "ani", en: "older brother", bn: "বড় ভাই" },
        { ja: "あね", romaji: "ane", en: "older sister", bn: "বড় বোন" }
      ]
    },
    "2": {
      name: "Food & Drinks",
      words: [
        { ja: "ごはん", romaji: "gohan", en: "meal/rice", bn: "ভাত" },
        { ja: "パン", romaji: "pan", en: "bread", bn: "পাউরুটি" },
        { ja: "たまご", romaji: "tamago", en: "egg", bn: "ডিম" },
        { ja: "おちゃ", romaji: "ocha", en: "green tea", bn: "চা" },
        { ja: "みず", romaji: "mizu", en: "water", bn: "জল" }
      ]
    }
  }
};

export const KANJI_DATA: KanjiItem[] = [
  { kanji: "一", jp: "イチ", romaji: "ichi", bn: "এক", type: "number" },
  { kanji: "二", jp: "ニ", romaji: "ni", bn: "দুই", type: "number" },
  { kanji: "三", jp: "サン", romaji: "san", bn: "তিন", type: "number" },
  { kanji: "四", jp: "ヨン", romaji: "yon", bn: "চার", type: "number" },
  { kanji: "五", jp: "ゴ", romaji: "go", bn: "পাঁচ", type: "number" },
  { kanji: "山", jp: "サン, やま", romaji: "yama", bn: "পাহাড়", type: "nature" },
  { kanji: "川", jp: "セン, かわ", romaji: "kawa", bn: "নদী", type: "nature" },
  { kanji: "人", jp: "ジン, ひと", romaji: "hito", bn: "মানুষ", type: "people" },
  { kanji: "日", jp: "ニチ, ひ", romaji: "hi", bn: "দিন/সূর্য", type: "time" },
  { kanji: "月", jp: "ゲツ, つき", romaji: "tsuki", bn: "মাস/চাঁদ", type: "time" }
];

export const GRAMMAR_DATA: Record<string, GrammarItem[]> = {
  "1": [
    { rule: "N1 は N2 です", explanation: "Topic marker 'wa'. Equates N1 to N2.", examples: [{ ja: "わたしは学生です", romaji: "Watashi wa gakusei desu", meaning: "I am a student" }] },
    { rule: "N1 は N2 じゃありません", explanation: "Negative form of 'desu'.", examples: [{ ja: "わたしは医者じゃありません", romaji: "Watashi wa isha ja arimasen", meaning: "I am not a doctor" }] }
  ]
};

export const SYNONYM_DATA = [
  { word: "せんせい", synonym: "きょうし", romaji: "sensei / kyoushi", en: "Teacher / Instructor", bn: "শিক্ষক / প্রশিক্ষক" },
  { word: "くるま", synonym: "じどうしゃ", romaji: "kuruma / jidousha", en: "Car / Automobile", bn: "গাড়ি" }
];

export const ANTONYM_DATA = [
  { word: "おおきい", antonym: "ちいさい", romaji: "ookii / chiisai", en: "Big / Small", bn: "বড় / ছোট" },
  { word: "たかい", antonym: "やすい", romaji: "takai / yasui", en: "Expensive / Cheap", bn: "দামি / সস্তা" }
];

export const COUNTING_DATA = {
  "General": [
    { ja: "ひとつ", romaji: "hitotsu", bn: "১টি" },
    { ja: "ふたつ", romaji: "futatsu", bn: "২টি" },
    { ja: "みっつ", romaji: "mittsu", bn: "৩টি" }
  ],
  "People": [
    { ja: "ひとり", romaji: "hitori", bn: "১ জন" },
    { ja: "ふたり", romaji: "futari", bn: "২ জন" },
    { ja: "さんにん", romaji: "sannin", bn: "৩ জন" }
  ]
};

export const LISTENING_DATA = [
  { situation: "Greetings", ja: "おはよう ございます", romaji: "ohayou gozaimasu", bn: "শুভ সকাল" },
  { situation: "Classroom", ja: "きいて ください", romaji: "kiite kudasai", bn: "দয়া করে শুনুন" }
];
