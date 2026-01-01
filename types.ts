
export type AppView = 
  | 'dashboard' 
  | 'learning' 
  | 'practice' 
  | 'mistakes' 
  | 'documents' 
  | 'progress' 
  | 'sensei' 
  | 'reading' 
  | 'writing' 
  | 'vocab-quiz' 
  | 'kanji-quiz' 
  | 'scramble-game' 
  | 'word-hunter' 
  | 'sound-detective'
  | 'kana-game'
  | 'flashcard-game'
  | 'commute-challenge'
  | 'conversation-simulator'
  | 'audio-memory-match'
  | 'kanji-stroke-pro'
  | 'kanji-puzzle'
  | 'kanji-detective'
  | 'quiz-league'
  | 'speed-read'
  | 'particle-ninja'
  | 'conjugation-dojo'
  | 'song-lyrics'
  | 'memory-palace'
  | 'pattern-recognition'
  | 'synonym-game'
  | 'antonym-game';

export type MasteryLevel = '白' | '青' | '赤' | '金' | '黒';

export interface QuizConfig {
  type: 'vocab' | 'kanji';
  vocabSource?: 'minna' | 'category';
  lesson?: string;
}

export interface VocabItem {
  ja: string;
  romaji: string;
  en: string;
  bn: string;
  lesson?: number;
  category?: string;
  imageUrl?: string;
  source?: string;
}

export interface KanjiItem {
  kanji: string;
  jp: string;
  romaji: string;
  bn: string;
  type: string;
}

export interface GrammarItem {
  rule: string;
  explanation: string;
  examples: Array<{
    ja: string;
    romaji: string;
    meaning: string;
  }>;
}

export interface StudyDocument {
  id: string;
  name: string;
  category: string;
  description: string;
  type: string;
  size: number;
  uploadDate: string;
  data: string; // Base64
}

export interface Story {
  title: string;
  content: string[];
  romaji: string[];
  translationEn: string[];
  translationBn: string[];
  questions: Array<{
    q: string;
    options: string[];
    answer: string;
  }>;
}
