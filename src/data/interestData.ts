import type { InterestNode } from "../types";

export const baseCategories: InterestNode[] = [
  // --- ルートノード (isRoot: true) ---
  { name: "コンテンツ", nameEn: "Entertainment", isRoot: true },
  { name: "音楽", nameEn: "Music", parents: ["コンテンツ"] },
  { name: "プログラミング", nameEn: "Programming", isRoot: true },
  { name: "読書", nameEn: "Reading", isRoot: true },
  { name: "ゲーム", nameEn: "Games", parents: ["コンテンツ"] },
  { name: "SNS", nameEn: "Social Media", isRoot: true },
  { name: "ことば", nameEn: "Words", isRoot: true },
  { name: "インターネット", nameEn: "Internet Culture", isRoot: true },
  { name: "学問", nameEn: "Academics", isRoot: true },
  { name: "生物", nameEn: "Animals", isRoot: true },
  { name: "アニメ・漫画", nameEn: "Anime & Manga", parents: ["コンテンツ"] },
  // { name: "ソフトウェア探索 (?)", isRoot: true },
  { name: "アート", nameEn: "Art", isRoot: true },

  // --- 音楽の配下 ---
  { name: "音声合成", nameEn: "Vocal Synths", parents: ["音楽"] },
  { name: "サイハテ", nameEn: "Saihate", url: "https://www.nicovideo.jp/watch/sm2053548", parents: ["音声合成"] },
  { name: "淡々、回想", nameEn: "Tantan, Kaisou", parents: ["音声合成"] },
  { name: "潮汐", nameEn: "Chouseki", url: "https://www.youtube.com/watch?v=A_AcFKluuAk", parents: ["音声合成"] },
  { name: "平沢進", nameEn: "Susumu Hirasawa", parents: ["音楽"] },
  { name: "ライブにも行く", nameEn: "I go to\nconcerts too", parents: ["平沢進", "青葉市子"] },
  { name: "青葉市子", nameEn: "Ichiko Aoba", parents: ["音楽"] },
  { name: "AURORA", parents: ["音楽"] },
  { name: "シューゲイザー", nameEn: "Shoegaze", parents: ["音楽"] },
  { name: "Lo-fi", parents: ["音楽"] },
  { name: "Nujabes", parents: ["Lo-fi"] },
  { name: "8bit", parents: ["音楽"] },
  { name: "City Pop", parents: ["音楽"] },
  { name: "東方Project", nameEn: "Touhou Project", parents: ["音楽"] },
  { name: "Hip-Hop", parents: ["音楽", "韻"] },
  { name: "鎮座\nDOPENESS", nameEn: "Chinza\nDOPENESS", parents: ["Hip-Hop"] },

  // --- プログラミングの配下 ---
  { name: "クリエイティブ\nコーディング", nameEn: "Creative\nCoding", parents: ["プログラミング", "アート", "Rules-based"] },
  { name: "Processing\np5.js", parents: ["クリエイティブ\nコーディング"] },
  { name: "GLSL", parents: ["クリエイティブ\nコーディング"] },
  { name: "フラクタル", nameEn: "Fractals", parents: ["クリエイティブ\nコーディング", "数学", "貝"] },
  { name: "Web", parents: ["プログラミング"] },
  { name: "JavaScript", parents: ["Web"] },
  { name: "TypeScript", parents: ["Web"] },
  { name: "Python", parents: ["プログラミング"] },
  { name: "Astro", parents: ["Web"] },
  { name: "Webデザイン", nameEn: "Web Design", parents: ["Web", "アート"] },
  { name: "UX", parents: ["認知心理学", "Webデザイン"] },
  { name: "SNS bot", nameEn: "Social Media\nBots", parents: ["プログラミング", "SNS"] },

  // --- 読書の配下 ---
  { name: "SF", nameEn: "Sci-Fi", parents: ["読書"] },
  { name: "ファンタジー", nameEn: "Fantasy", parents: ["読書"] },
  { name: "ミステリー", nameEn: "Mystery", parents: ["読書"] },
  { name: "青柳碧人", nameEn: "Aito Aoyagi", parents: ["ミステリー"] },
  { name: "浜村渚の\n計算ノート", nameEn: "Hamamura Nagisa\nno Keisan Note", parents: ["青柳碧人", "数学"] },
  { name: "芦沢央", nameEn: "Yo Ashizawa", parents: ["ミステリー"] },

  // --- ゲームの配下 ---
  { name: "将棋", nameEn: "Shogi", parents: ["ゲーム"] },
  { name: "ADV", nameEn: "Adventure\nGames", parents: ["ゲーム"] },
  { name: "ファミレスを\n享受せよ", nameEn: "Enjoy the Diner", url: "https://store.steampowered.com/app/2336980/_/", parents: ["ADV"] },

  // --- SNSの配下 ---
  { name: "X", url: "https://x.com/nullhodo", parents: ["SNS", "インターネット"] },
  { name: "Bluesky", url: "https://bsky.app/profile/nullhodo.com", parents: ["SNS"] },
  { name: "fedibird", parents: ["SNS"] },
  { name: "GitHub", url: "https://github.com/nullhodo", parents: ["SNS"] },
  { name: "YouTube", url: "https://www.youtube.com/@nullhodo/", parents: ["SNS"] },

  // --- ことばの配下 ---
  { name: "言語", nameEn: "Languages", parents: ["ことば"] },
  { name: "日本語", nameEn: "Japanese", parents: ["言語"] },
  { name: "文字", nameEn: "Characters", parents: ["ことば"] },
  { name: "漢字", nameEn: "Kanji", parents: ["文字"] },
  { name: "部首", nameEn: "Kanji Radicals", parents: ["漢字"] },
  { name: "旧字体", nameEn: "Old Kanji Forms", parents: ["漢字"] },
  { name: "西夏文字", nameEn: "Tangut Script", parents: ["文字"] },
  { name: "Unicode", parents: ["文字"] },
  { name: "アンビグラム", nameEn: "Ambigrams", parents: ["文字"] },
  { name: "フォント", nameEn: "Fonts", parents: ["文字"] },
  { name: "カリグラフィー", nameEn: "Calligraphy", parents: ["文字", "アート"] },
  { name: "英語", nameEn: "English", parents: ["言語"] },
  { name: "韓国語", nameEn: "Korean", parents: ["言語"] },
  { name: "韻", nameEn: "Rhyme", parents: ["ことば"] },

  // --- インターネットの配下 ---
  { name: "ニコニコ動画", nameEn: "Niconico", parents: ["インターネット"] },
  { name: "オモコロ", nameEn: "Omocoro", parents: ["インターネット"] },

  // --- 学問の配下 ---
  { name: "心理学", nameEn: "Psychology", parents: ["学問"] },
  { name: "教育心理学", nameEn: "Educational\nPsychology", parents: ["心理学"] },
  { name: "発達心理学", nameEn: "Developmental\nPsychology", parents: ["心理学"] },
  { name: "認知心理学", nameEn: "Cognitive\nPsychology", parents: ["心理学"] },
  { name: "統計学\nデータサイエンス", nameEn: "Statistics\nData Science", parents: ["学問"] },
  { name: "言語学", nameEn: "Linguistics", parents: ["学問", "ことば"] },
  { name: "数学", nameEn: "Mathematics", parents: ["学問"] },
  { name: "法学", nameEn: "Law", parents: ["学問", "ことば"] },
  { name: "Rules-based", parents: ["法学", "プログラミング"] },

  // --- 生物の配下 ---
  { name: "魚", nameEn: "Fish", parents: ["生物"] },
  { name: "貝", nameEn: "Shells", parents: ["生物"] },
  { name: "両生類", nameEn: "Amphibians", parents: ["生物"] },
  { name: "爬虫類", nameEn: "Reptiles", parents: ["生物"] },

  // --- アニメ・漫画の配下 ---
  { name: "蟲師", nameEn: "Mushishi", parents: ["アニメ・漫画"] },
  { name: "灰羽連盟", nameEn: "Haibane Renmei", parents: ["アニメ・漫画"] },
  { name: "宇宙よりも遠い場所", nameEn: "A Place Further\nthan the Universe", parents: ["アニメ・漫画"] },

  // --- ソフトウェア探索の配下 ---
  // { name: "Web Browser", parents: ["ソフトウェア探索 (?)"] },
  // { name: "Vivaldi", parents: ["Web Browser"] },

  // --- アートの配下 ---
  { name: "折り紙", nameEn: "Origami", parents: ["アート", "数学"] },
  { name: "映像", nameEn: "Video", parents: ["アート"] },
  { name: "モーション\nグラフィックス", nameEn: "Motion\nGraphics", parents: ["映像"] },
];
