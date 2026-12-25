import { VOCABULARY_BANK } from '../data/vocabulary';
import type {
  CategoryFilter,
  PlayerStats,
  QuizDirection,
  QuizQuestion,
  ScoreBreakdown,
  VocabItem,
} from '../types/quiz';

export const QUESTIONS_PER_ROUND = 10;
export const SECONDS_PER_QUESTION = 15;
export const BASE_SCORE_PER_QUESTION = 100;
export const MAX_SPEED_BONUS = 100;

const STATS_STORAGE_KEY = 'vocabsprint_stats_v1';

export const DEFAULT_STATS: PlayerStats = {
  bestScore: 0,
  bestCombo: 0,
  totalRounds: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  soundEnabled: true,
  autoAdvance: false,
};

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getMultiplier(combo: number): number {
  if (combo >= 7) return 2.0;
  if (combo >= 5) return 1.5;
  if (combo >= 3) return 1.25;
  return 1.0;
}

export function calculateScore(
  isCorrect: boolean,
  timeRemaining: number,
  currentCombo: number
): ScoreBreakdown {
  if (!isCorrect) {
    return {
      baseScore: 0,
      speedBonus: 0,
      multiplier: 1.0,
      earnedScore: 0,
      newCombo: 0,
    };
  }

  const clampedTime = Math.max(0, Math.min(SECONDS_PER_QUESTION, timeRemaining));
  const speedBonus = Math.round((clampedTime / SECONDS_PER_QUESTION) * MAX_SPEED_BONUS);
  const newCombo = currentCombo + 1;
  const multiplier = getMultiplier(newCombo);
  const earnedScore = Math.round((BASE_SCORE_PER_QUESTION + speedBonus) * multiplier);

  return {
    baseScore: BASE_SCORE_PER_QUESTION,
    speedBonus,
    multiplier,
    earnedScore,
    newCombo,
  };
}

function pickDistractors(target: VocabItem, pool: VocabItem[]): VocabItem[] {
  const samePosSameCat = shuffle(
    pool.filter((v) => v.id !== target.id && v.pos === target.pos && v.category === target.category)
  );
  const samePosOtherCat = shuffle(
    pool.filter((v) => v.id !== target.id && v.pos === target.pos && v.category !== target.category)
  );
  const sameCatOtherPos = shuffle(
    pool.filter((v) => v.id !== target.id && v.pos !== target.pos && v.category === target.category)
  );
  const others = shuffle(pool.filter((v) => v.id !== target.id));

  const chosen: VocabItem[] = [];
  const usedIds = new Set<string>([target.id]);
  const usedMeanings = new Set<string>([target.meaning]);

  const candidates = [...samePosSameCat, ...samePosOtherCat, ...sameCatOtherPos, ...others];
  for (const item of candidates) {
    if (chosen.length >= 3) break;
    if (usedIds.has(item.id) || usedMeanings.has(item.meaning)) continue;
    usedIds.add(item.id);
    usedMeanings.add(item.meaning);
    chosen.push(item);
  }

  return chosen;
}

export function buildQuizRound(
  category: CategoryFilter,
  direction: QuizDirection,
  customWords?: VocabItem[]
): QuizQuestion[] {
  const sourcePool =
    customWords && customWords.length > 0
      ? shuffle(customWords).slice(0, QUESTIONS_PER_ROUND)
      : shuffle(
          category === 'all'
            ? VOCABULARY_BANK
            : VOCABULARY_BANK.filter((item) => item.category === category)
        ).slice(0, QUESTIONS_PER_ROUND);

  return sourcePool.map((vocab, index) => {
    const distractors = pickDistractors(vocab, VOCABULARY_BANK);
    const options = shuffle([vocab, ...distractors]);
    return {
      index,
      vocab,
      options,
      direction,
    };
  });
}

export function getSummaryVerdict(correctCount: number, totalCount: number): {
  title: string;
  message: string;
} {
  if (totalCount === 0) {
    return { title: 'จบเกมแล้ว', message: 'เริ่มรอบใหม่เพื่อฝึกคำศัพท์กันต่อ' };
  }
  const ratio = correctCount / totalCount;
  if (ratio === 1) {
    return {
      title: 'ยอดเยี่ยมไร้ที่ติ',
      message: 'ตอบถูกครบทุกข้อ แม่นคำศัพท์มาก!',
    };
  }
  if (ratio >= 0.8) {
    return {
      title: 'เก่งมากเลย',
      message: 'จำคำศัพท์ได้แม่นยำ ลองดูข้อที่พลาดเพื่อเก็บให้ครบ',
    };
  }
  if (ratio >= 0.6) {
    return {
      title: 'ทำได้ดีมาก',
      message: 'อีกนิดเดียวจะครบแล้ว ทบทวนคำที่ผิดด้านล่างได้เลย',
    };
  }
  return {
    title: 'ฝึกอีกนิดจำได้แน่นอน',
    message: 'ลองอ่านเฉลยด้านล่างแล้วกดเล่นอีกครั้งเพื่อเพิ่มคะแนน',
  };
}

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
      totalRounds: typeof parsed.totalRounds === 'number' ? parsed.totalRounds : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      autoAdvance: typeof parsed.autoAdvance === 'boolean' ? parsed.autoAdvance : false,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function savePlayerStats(stats: PlayerStats): void {
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
