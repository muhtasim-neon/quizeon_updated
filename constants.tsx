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
      { "ja": "わたしたち", "romaji": "watashitachi", "en": "we", "bn": "আমরা" },
      { "ja": "あなた", "romaji": "anata", "en": "you", "bn": "আপনি/তুমি" },
      { "ja": "あのひと", "romaji": "ano hito", "en": "that person", "bn": "ঐ ব্যক্তি" },
      { "ja": "あのかた", "romaji": "ano kata", "en": "that person (polite)", "bn": "ঐ ব্যক্তি (সম্মানসূচক)" },
      { "ja": "みなさん", "romaji": "minasan", "en": "everyone", "bn": "আপনারা সকলে/সুধীবৃন্দ" },
      { "ja": "せんせい", "romaji": "sensei", "en": "teacher", "bn": "শিক্ষক" },
      { "ja": "がくせい", "romaji": "gakusei", "en": "student", "bn": "ছাত্র/ছাত্রী" }
    ],
    "2": [
      { "ja": "これ", "romaji": "kore", "en": "this", "bn": "এটা" },
      { "ja": "それ", "romaji": "sore", "en": "that", "bn": "ওটা" },
      { "ja": "あれ", "romaji": "are", "en": "that over there", "bn": "ঐটা" },
      { "ja": "ほん", "romaji": "hon", "en": "book", "bn": "বই" },
      { "ja": "じしょ", "romaji": "jisho", "en": "dictionary", "bn": "অভিধান" }
    ],
    "3": [
      { "ja": "ここ", "romaji": "koko", "en": "here", "bn": "এখানে" },
      { "ja": "そこ", "romaji": "soko", "en": "there", "bn": "ওখানে" },
      { "ja": "あそこ", "romaji": "asoko", "en": "over there", "bn": "ঐখানে" },
      { "ja": "どこ", "romaji": "doko", "en": "where?", "bn": "কোথায়?" }
    ],
    "4": [
      { "ja": "おきます", "romaji": "okimasu", "en": "wake up", "bn": "ঘুম থেকে ওঠা" },
      { "ja": "ねます", "romaji": "nemasu", "en": "sleep", "bn": "ঘুমানো" },
      { "ja": "いま", "romaji": "ima", "en": "now", "bn": "এখন" }
    ],
    "5": [
      { "ja": "いきます", "romaji": "ikimasu", "en": "go", "bn": "যাওয়া" },
      { "ja": "きます", "romaji": "kimasu", "en": "come", "bn": "আসা" },
      { "ja": "かえります", "romaji": "kaerimasu", "en": "return", "bn": "ফিরে আসা" }
    ],
    "6": [
      { "ja": "たべます", "romaji": "tabemasu", "en": "eat", "bn": "খাওয়া" },
      { "ja": "のみます", "romaji": "nomimasu", "en": "drink", "bn": "পান করা" }
    ],
    "7": [
      { "ja": "きります", "romaji": "kirimasu", "en": "cut", "bn": "কাটা" },
      { "ja": "おくります", "romaji": "okurimasu", "en": "send", "bn": "পাঠানো" }
    ],
    "8": [
      { "ja": "ハンサム", "romaji": "hansamu", "en": "handsome", "bn": "সুদর্শন" },
      { "ja": "きれい", "romaji": "kirei", "en": "beautiful", "bn": "সুন্দর" }
    ],
    "9": [
      { "ja": "わかります", "romaji": "wakarimasu", "en": "understand", "bn": "বুঝা" },
      { "ja": "あります", "romaji": "arimasu", "en": "have/exist", "bn": "আছে" }
    ],
    "10": [
      { "ja": "います", "romaji": "imasu", "en": "exist (living)", "bn": "আছে" },
      { "ja": "いぬ", "romaji": "inu", "en": "dog", "bn": "কুকুর" }
    ],
    "11": [
      { "ja": "ひとつ", "romaji": "hitotsu", "en": "one", "bn": "একটি" },
      { "ja": "ふたつ", "romaji": "futatsu", "en": "two", "bn": "দুইটি" }
    ],
    "12": [
      { "ja": "あつい", "romaji": "atsui", "en": "hot", "bn": "গরম" },
      { "ja": "さむい", "romaji": "samui", "en": "cold", "bn": "ঠাণ্ডা" }
    ],
    "13": [
      { "ja": "あそびます", "romaji": "asobimasu", "en": "play", "bn": "খেলা করা" },
      { "ja": "およぎます", "romaji": "oyogimasu", "en": "swim", "bn": "সাঁতার কাটা" }
    ],
    "14": [
      { "ja": "つけます", "romaji": "tsukemasu", "en": "turn on", "bn": "জ্বালানো" },
      { "ja": "けします", "romaji": "keshimasu", "en": "turn off", "bn": "নিভানো" }
    ],
    "15": [
      { "ja": "たちます", "romaji": "tachimasu", "en": "stand", "bn": "দাঁড়ানো" },
      { "ja": "すわります", "romaji": "suwarimasu", "en": "sit", "bn": "বসা" }
    ],
    "16": [
      { "ja": "のります", "romaji": "norimasu", "en": "ride", "bn": "চড়া" },
      { "ja": "おりまず", "romaji": "orimasu", "en": "get off", "bn": "নামা" }
    ],
    "17": [
      { "ja": "おぼえます", "romaji": "oboemasu", "en": "memorize", "bn": "মনে রাখা" },
      { "ja": "わすれます", "romaji": "wasuremasu", "en": "forget", "bn": "ভুলে যাওয়া" }
    ],
    "18": [
      { "ja": "できます", "romaji": "dekimasu", "en": "can do", "bn": "পারা" },
      { "ja": "あらいます", "romaji": "araimasu", "en": "wash", "bn": "ধোয়া" }
    ],
    "19": [
      { "ja": "のぼります", "romaji": "noborimasu", "en": "climb", "bn": "উপরে ওঠা" },
      { "ja": "とまります", "romaji": "tomarimasu", "en": "stay", "bn": "থাকা" }
    ],
    "20": [
      { "ja": "いります", "romaji": "irimasu", "en": "need", "bn": "প্রয়োজন" },
      { "ja": "しらべます", "romaji": "shirabemasu", "en": "investigate", "bn": "খোঁজ নেওয়া" }
    ],
    "21": [
      { "ja": "おもいます", "romaji": "omoimasu", "en": "think", "bn": "মনে করা" },
      { "ja": "いいます", "romaji": "iimasu", "en": "say", "bn": "বলা" }
    ],
    "22": [
      { "ja": "きます", "romaji": "kimasu", "en": "wear (upper)", "bn": "পরিধান করা" },
      { "ja": "はきます", "romaji": "hakimasu", "en": "wear (lower)", "bn": "পরিধান করা" }
    ],
    "23": [
      { "ja": "ききます", "romaji": "kikimasu", "en": "ask", "bn": "জিজ্ঞাসা করা" },
      { "ja": "まわします", "romaji": "mawashimasu", "en": "turn", "bn": "ঘুরানো" }
    ],
    "24": [
      { "ja": "くれます", "romaji": "kuremasu", "en": "give me", "bn": "দেওয়া" },
      { "ja": "つれていきます", "romaji": "tsureteikimasu", "en": "take along", "bn": "সাথে নিয়ে যাওয়া" }
    ],
    "25": [
      { "ja": "かんがえます", "romaji": "kangaemasu", "en": "consider", "bn": "বিবেচনা করা" },
      { "ja": "つきます", "romaji": "tsukimasu", "en": "arrive", "bn": "পৌঁছানো" }
    ]
  },
  category: {
    "1": { 
      name: "People & Family", 
      words: [
        { ja: "わたし", romaji: "Watashi", en: "I / me", bn: "আমি" },
        { ja: "かぞく", romaji: "Kazoku", en: "family", bn: "পরিবার" },
        { ja: "ともだち", romaji: "Tomodachi", en: "friend", bn: "বন্ধু" }
      ]
    },
    "2": {
      name: "Occupations & Titles",
      words: [
        { "ja": "せんせい", "romaji": "Sensei", "en": "teacher", "bn": "শিক্ষক" },
        { "ja": "かいしゃいん", "romaji": "Kaishain", "en": "company employee", "bn": "চাকুরীরত ব্যক্তি" }
      ]
    },
    "3": {
      name: "Places & Buildings",
      words: [
        { "ja": "だいがく", "romaji": "Daigaku", "en": "university", "bn": "বিশ্ববিদ্যালয়" },
        { "ja": "びょういん", "romaji": "Byouin", "en": "hospital", "bn": "হাসপাতাল" }
      ]
    },
    "4": {
      name: "Time & Date",
      words: [
        { "ja": "いま", "romaji": "Ima", "en": "now", "bn": "এখন" },
        { "ja": "～じ", "romaji": "~ji", "en": "o'clock", "bn": "-টা বাজে" }
      ]
    },
    "5": { 
      name: "Special Proper Nouns", 
      words: [
        { "ja": "さくらだいがく", "romaji": "Sakura Daigaku", "en": "Sakura Univ.", "bn": "সাকুরা বিশ্ববিদ্যালয়" }
      ]
    },
    "6": {
      name: "Directions & Position",
      words: [
        { "ja": "ここ", "romaji": "koko", "en": "here", "bn": "এখানে" },
        { "ja": "みぎ", "romaji": "migi", "en": "right", "bn": "ডান" },
        { "ja": "ひだり", "romaji": "hidari", "en": "left", "bn": "বাম" }
      ]
    },
    "7": { 
      name: "Food & Drinks", 
      words: [
        { ja: "コーヒー", romaji: "Koohii", en: "coffee", bn: "কফি" },
        { ja: "ごはん", romaji: "Gohan", en: "meal", bn: "ভাত/খাবার" }
      ]
    },
    "8": {
      name: "Clothes",
      words: [
        { "ja": "ネクタイ", "romaji": "Nekutai", "en": "necktie", "bn": "নেকটাই" },
        { "ja": "シャツ", "romaji": "Shatsu", "en": "shirt", "bn": "শার্ট" }
      ]
    },
    "9": { 
      name: "Animals", 
      words: [
        { ja: "いぬ", romaji: "inu", en: "dog", bn: "কুকুর" },
        { ja: "ねこ", romaji: "neko", en: "cat", bn: "বিড়াল" }
      ]
    },
    "10": {
      name: "Question Words",
      words: [
        { "ja": "だれ", "romaji": "Dare", "en": "Who", "bn": "কে" },
        { "ja": "なん", "romaji": "Nan", "en": "What", "bn": "কী?" }
      ]
    },
    "11": { 
      name: "Objects: General", 
      words: [
        { ja: "かぎ", romaji: "kagi", en: "key", bn: "চাবি" },
        { ja: "とけい", romaji: "tokei", en: "clock", bn: "ঘড়ি" }
      ]
    },
    "12": { 
      name: "Objects: Technology", 
      words: [
        { ja: "テレビ", romaji: "Terebi", en: "TV", bn: "টেলিভিশন" },
        { ja: "カメラ", romaji: "Kamera", en: "camera", bn: "ক্যামেরা" }
      ]
    },
    "13": { 
      name: "Adjectives (な)", 
      words: [
        { "ja": "きれい", "romaji": "Kirei", "en": "beautiful", "bn": "সুন্দর" },
        { "ja": "しずか", "romaji": "Shizuka", "en": "quiet", "bn": "নীরব" }
      ]
    },
    "14": {
      name: "Adjectives (い)",
      words:[
        { "ja": "おおきい", "romaji": "Ookii", "en": "big", "bn": "বড়" },
        { "ja": "ちいさい", "romaji": "Chiisai", "en": "small", "bn": "ছোট" }
      ]
    },
    "15": {
      name: "Verbs: Movement",
      words: [
        { ja: "いきます", romaji: "Ikimasu", en: "go", bn: "যাওয়া" },
        { ja: "きます", romaji: "Kimasu", en: "come", bn: "আসা" }
      ]
    },
    "16": {
      name: "Adverbs",
      words: [
        { "ja": "とても", "romaji": "totemo", "en": "very", "bn": "খুব" },
        { "ja": "ちょっと", "romaji": "chotto", "en": "a bit", "bn": "সামান্য" }
      ]
    },
    "17": {
      name: "Language & Media",
      words: [
        { "ja": "えいご", "romaji": "eigo", "en": "English", "bn": "ইংরেজি" },
        { "ja": "にほんご", "romaji": "nihongo", "en": "Japanese", "bn": "জাপানী" }
      ]
    },
    "18": {
      name: "Particles",
      words: [
        { ja: "から", romaji: "kara", en: "from", bn: "থেকে" },
        { ja: "まで", romaji: "made", en: "until", bn: "পর্যন্ত" }
      ]
    },
    "19": { 
      name: "Weather",
      words: [
        { ja: "てんき", romaji: "tenki", en: "weather", bn: "আবহাওয়া" },
        { ja: "あめ", romaji: "ame", en: "rain", bn: "বৃষ্টি" }
      ]
    },
    "20": {
      name: "Transport",
      words: [
        { "ja": "でんしゃ", "romaji": "densha", "en": "train", "bn": "ট্রেন" },
        { "ja": "バス", "romaji": "basu", "en": "bus", "bn": "বাস" }
      ]
    },
    "21": {
      name: "Quantifiers",
      words: [
        { "ja": "ひとつ", "romaji": "hitotsu", "en": "one", "bn": "একটি" },
        { "ja": "ふたつ", "romaji": "futatsu", "en": "two", "bn": "দুইটি" }
      ]
    },
    "22": { 
      name: "Countries", 
      words: [
        { ja: "アメリカ", romaji: "Amerika", en: "USA", bn: "আমেরিকা" },
        { ja: "にほん", romaji: "Nihon", en: "Japan", bn: "জাপান" }
      ]
    },
    "23": { 
      name: "Health",
      words: [
        { ja: "かぜ", romaji: "kaze", en: "cold", bn: "সর্দি" },
        { ja: "くすり", romaji: "kusuri", en: "medicine", bn: "ঔষধ" }
      ]
    },
    "24": { 
      name: "Sports", 
      words: [
        { ja: "テニス", romaji: "Tenisu", en: "Tennis", bn: "টেনিস" },
        { ja: "サッカー", romaji: "Sakkā", en: "Football", bn: "ফুটবল" }
      ]
    },
    "25": {
      name: "Greetings",
      words: [
        { ja: "おはよう", romaji: "Ohayou", en: "Good morning", bn: "শুভ সকাল" },
        { ja: "こんにちは", romaji: "Konnichiwa", en: "Hello", bn: "হ্যালো" }
      ]
    },
    "26": { name: "Abstract Concepts", words: [{ ja: "いみ", romaji: "Imi", en: "meaning", bn: "অর্থ" }] },
    "27": { name: "Colors", words: [{ ja: "あかい", romaji: "akai", en: "red", bn: "লাল" }] },
    "28": { name: "Physical Activities", words: [{ ja: "およぎます", romaji: "oyogimasu", en: "to swim", bn: "সাঁতার কাটা" }] }
  }
};

export const KANJI_DATA: KanjiItem[] = [
  { kanji: "一", jp: "イチ", romaji: "ichi", bn: "এক", type: "numbers" },
  { kanji: "二", jp: "ニ", romaji: "ni", bn: "দুই", type: "numbers" },
  { kanji: "三", jp: "サン", romaji: "san", bn: "তিন", type: "numbers" },
  { kanji: "山", jp: "サン, やま", romaji: "yama", bn: "পাহাড়", type: "natures" },
  { kanji: "川", jp: "セン, かわ", romaji: "kawa", bn: "নদী", type: "natures" },
  { kanji: "人", jp: "ジン, ひと", romaji: "hito", bn: "মানুষ", type: "people" }
];

export const GRAMMAR_DATA: Record<string, GrammarItem[]> = {
  "1": [
    { rule: "N1 は N2 です", explanation: "Equates N1 to N2.", examples: [{ ja: "わたしは学生です", romaji: "Watashi wa gakusei desu", meaning: "I am a student" }] }
  ]
};

export const SYNONYM_DATA = [
  { word: "せんせい", synonym: "きょうし", romaji: "sensei / kyoushi", en: "Teacher / Instructor", bn: "শিক্ষক / প্রশিক্ষক" },
  { word: "くるま", synonym: "じどうしゃ", romaji: "kuruma / jidousha", en: "Car / Automobile", bn: "গাড়ি" },
  { word: "ともだち", synonym: "ゆうじん", romaji: "tomodachi / yuujin", en: "Friend", bn: "বন্ধু" },
  { word: "おてあらい", synonym: "トイレ", romaji: "otearai / toire", en: "Toilet", bn: "টয়লেট" },
  { word: "おかね", synonym: "げんきん", romaji: "okane / genkin", en: "Money / Cash", bn: "টাকা" },
  { word: "やさしい", synonym: "かんたん", romaji: "yasashii / kantan", en: "Easy", bn: "সহজ" },
  { word: "べんきょうする", synonym: "がくしゅうする", romaji: "benkyou / gakushuu", en: "To Study", bn: "অধ্যয়ন করা" },
  { word: "もらう", synonym: "うけとる", romaji: "morau / uketoru", en: "To Receive", bn: "গ্রহণ করা" },
  { word: "さびしい", synonym: "こどくな", romaji: "sabishii / kodoku", en: "Lonely", bn: "একাকী" },
  { word: "さよなら", synonym: "しつれいします", romaji: "sayonara / shitsureishimasu", en: "Goodbye", bn: "বিদায়" },
  { word: "たべる", synonym: "しょくじする", romaji: "taberu / shokujisuru", en: "To Eat", bn: "খাওয়া" },
  { word: "いう", synonym: "はなす", romaji: "iu / hanasu", en: "To Say / Talk", bn: "বলা" }
];

export const ANTONYM_DATA = [
  { word: "たかい", antonym: "やすい", romaji: "takai / yasui", en: "Expensive / Cheap", bn: "দামি / সস্তা" },
  { word: "たかい", antonym: "ひくい", romaji: "takai / hikui", en: "High / Low", bn: "উঁচু / নিচু" },
  { word: "あつい", antonym: "さむい", romaji: "atsui / samui", en: "Hot / Cold (Weather)", bn: "গরম / ঠান্ডা (আবহাওয়া)" },
  { word: "あつい", antonym: "つめたい", romaji: "atsui / tsumetai", en: "Hot / Cold (Touch)", bn: "গরম / ঠান্ডা (স্পর্শ)" },
  { word: "あかるい", antonym: "くらい", romaji: "akarui / kurai", en: "Bright / Dark", bn: "উজ্জ্বল / অন্ধকার" },
  { word: "おおきい", antonym: "ちいさい", romaji: "ookii / chiisai", en: "Big / Small", bn: "বড় / ছোট" },
  { word: "あたらしい", antonym: "ふるい", romaji: "atarashii / furui", en: "New / Old", bn: "নতুন / পুরাতন" },
  { word: "ちかい", antonym: "とおい", romaji: "chikai / tooi", en: "Near / Far", bn: "কাছে / দূরে" },
  { word: "おもい", antonym: "かるい", romaji: "omoi / karui", en: "Heavy / Light", bn: "ভারী / হালকা" },
  { word: "つよい", antonym: "よわい", romaji: "tsuyoi / yowai", en: "Strong / Weak", bn: "শক্তিশালী / দুর্বল" },
  { word: "ひろい", antonym: "せまい", romaji: "hiroi / semai", en: "Wide / Narrow", bn: "প্রশস্ত / সরু" },
  { word: "おそい", antonym: "はやい", romaji: "osoi / hayai", en: "Slow / Fast", bn: "ধীর / দ্রুত" },
  { word: "むずかしい", antonym: "やさしい", romaji: "muzukashii / yasashii", en: "Hard / Easy", bn: "কঠিন / সহজ" },
  { word: "うしろ", antonym: "まえ", romaji: "ushiro / mae", en: "Back / Front", bn: "পিছনে / সামনে" }
];

export const COUNTING_DATA = {
  "General": [
    { ja: "ひとつ", romaji: "hitotsu", bn: "১টি" },
    { ja: "ふたつ", romaji: "futatsu", bn: "২টি" },
    { ja: "みっつ", romaji: "mittsu", bn: "৩টি" },
    { ja: "よっつ", romaji: "yottsu", bn: "৪টি" },
    { ja: "いつつ", romaji: "itsutsu", bn: "৫টি" }
  ],
  "People": [
    { ja: "ひとり", romaji: "hitori", bn: "১ জন" },
    { ja: "ふたり", romaji: "futari", bn: "২ জন" },
    { ja: "さんにん", romaji: "sannin", bn: "৩ জন" }
  ]
};

export const LISTENING_DATA = [
  { situation: "Greetings", ja: "おはよう", romaji: "ohayou", bn: "শুভ সকাল" }
];