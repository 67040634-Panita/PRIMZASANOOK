export type VocabCategory = 'daily' | 'school' | 'work' | 'feelings';

export type CategoryFilter = 'all' | VocabCategory;

export type QuizDirection = 'en-to-th' | 'th-to-en';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

export type PartOfSpeech = 'n.' | 'v.' | 'adj.' | 'adv.';

export interface VocabItem {
  id: string;
  word: string;
  phonetic: string;
  pos: PartOfSpeech;
  meaning: string;
  category: VocabCategory;
  example: string;
  exampleTh: string;
}

export interface QuizQuestion {
  index: number;
  vocab: VocabItem;
  options: VocabItem[];
  direction: QuizDirection;
}

export interface AnswerRecord {
  question: QuizQuestion;
  selectedId: string | null; // null = timeout
  isCorrect: boolean;
  timeRemaining: number; // seconds left when answered
  responseTime: number; // seconds used
  comboAfter: number;
  multiplier: number;
  baseScore: number;
  speedBonus: number;
  earnedScore: number;
}

export interface ScoreBreakdown {
  baseScore: number;
  speedBonus: number;
  multiplier: number;
  earnedScore: number;
  newCombo: number;
}

export interface PlayerStats {
  bestScore: number;
  bestCombo: number;
  totalRounds: number;
  totalCorrect: number;
  totalAnswered: number;
  soundEnabled: boolean;
  autoAdvance: boolean;
}

export interface CategoryMeta {
  id: CategoryFilter;
  label: string;
  description: string;
}
