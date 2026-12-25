import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { QuizScreen } from './components/QuizScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { TitleScreen } from './components/TitleScreen';
import type {
  AnswerRecord,
  CategoryFilter,
  GameState,
  PlayerStats,
  QuizDirection,
  QuizQuestion,
  VocabItem,
} from './types/quiz';
import {
  SECONDS_PER_QUESTION,
  buildQuizRound,
  calculateScore,
  loadPlayerStats,
  savePlayerStats,
} from './utils/quizLogic';
import {
  playCorrectSound,
  playFinishSound,
  playTickSound,
  playWrongSound,
} from './utils/sound';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [direction, setDirection] = useState<QuizDirection>('en-to-th');
  const [stats, setStats] = useState<PlayerStats>(() => loadPlayerStats());

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxComboInRound, setMaxComboInRound] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<AnswerRecord | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(SECONDS_PER_QUESTION);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);

  const questionStartTimeRef = useRef<number>(0);
  const lastTickSecondRef = useRef<number>(SECONDS_PER_QUESTION);
  const answeredRef = useRef<boolean>(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const updateStats = useCallback((updater: (prev: PlayerStats) => PlayerStats) => {
    setStats((prev) => {
      const next = updater(prev);
      savePlayerStats(next);
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    updateStats((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, [updateStats]);

  const handleToggleAutoAdvance = useCallback(() => {
    updateStats((prev) => ({ ...prev, autoAdvance: !prev.autoAdvance }));
  }, [updateStats]);

  const startRound = useCallback(
    (customWords?: VocabItem[]) => {
      clearAutoAdvance();
      const roundQuestions = buildQuizRound(selectedCategory, direction, customWords);
      setQuestions(roundQuestions);
      setCurrentIndex(0);
      setScore(0);
      setCombo(0);
      setMaxComboInRound(0);
      setRecords([]);
      setCurrentAnswer(null);
      setTimeRemaining(SECONDS_PER_QUESTION);
      setIsReviewMode(Boolean(customWords && customWords.length > 0));
      setIsNewBest(false);
      answeredRef.current = false;
      lastTickSecondRef.current = SECONDS_PER_QUESTION;
      questionStartTimeRef.current = performance.now();
      setGameState('PLAYING');
    },
    [clearAutoAdvance, direction, selectedCategory]
  );

  const handleGoHome = useCallback(() => {
    clearAutoAdvance();
    setGameState('TITLE_MENU');
    setCurrentAnswer(null);
    answeredRef.current = false;
  }, [clearAutoAdvance]);

  const finishAnswer = useCallback(
    (selectedId: string | null) => {
      if (answeredRef.current) return;
      const currentQuestion = questions[currentIndex];
      if (!currentQuestion) return;

      answeredRef.current = true;
      const elapsed = Math.min(
        SECONDS_PER_QUESTION,
        Math.max(0.1, (performance.now() - questionStartTimeRef.current) / 1000)
      );
      const remaining = selectedId === null ? 0 : Math.max(0, SECONDS_PER_QUESTION - elapsed);
      const isCorrect = selectedId === currentQuestion.vocab.id;
      const breakdown = calculateScore(isCorrect, remaining, combo);

      const record: AnswerRecord = {
        question: currentQuestion,
        selectedId,
        isCorrect,
        timeRemaining: remaining,
        responseTime: selectedId === null ? SECONDS_PER_QUESTION : elapsed,
        comboAfter: breakdown.newCombo,
        multiplier: breakdown.multiplier,
        baseScore: breakdown.baseScore,
        speedBonus: breakdown.speedBonus,
        earnedScore: breakdown.earnedScore,
      };

      setTimeRemaining(remaining);
      setCurrentAnswer(record);
      setScore((prev) => prev + breakdown.earnedScore);
      setCombo(breakdown.newCombo);
      setMaxComboInRound((prev) => Math.max(prev, breakdown.newCombo));
      setRecords((prev) => [...prev, record]);

      if (isCorrect) {
        playCorrectSound(breakdown.newCombo, stats.soundEnabled);
      } else {
        playWrongSound(stats.soundEnabled);
      }
    },
    [combo, currentIndex, questions, stats.soundEnabled]
  );

  const handleNextQuestion = useCallback(() => {
    clearAutoAdvance();
    const nextIndex = currentIndex + 1;

    if (nextIndex >= questions.length) {
      const correctCount = records.filter((r) => r.isCorrect).length;
      const accuracy = records.length > 0 ? correctCount / records.length : 0;
      playFinishSound(accuracy, stats.soundEnabled);

      const achievedNewBest = !isReviewMode && score > stats.bestScore;
      setIsNewBest(achievedNewBest);

      updateStats((prev) => ({
        ...prev,
        bestScore: !isReviewMode ? Math.max(prev.bestScore, score) : prev.bestScore,
        bestCombo: Math.max(prev.bestCombo, maxComboInRound),
        totalRounds: prev.totalRounds + 1,
        totalCorrect: prev.totalCorrect + correctCount,
        totalAnswered: prev.totalAnswered + records.length,
      }));

      setGameState('ROUND_SUMMARY');
      return;
    }

    setCurrentIndex(nextIndex);
    setCurrentAnswer(null);
    setTimeRemaining(SECONDS_PER_QUESTION);
    answeredRef.current = false;
    lastTickSecondRef.current = SECONDS_PER_QUESTION;
    questionStartTimeRef.current = performance.now();
  }, [
    clearAutoAdvance,
    currentIndex,
    isReviewMode,
    maxComboInRound,
    questions.length,
    records,
    score,
    stats.bestScore,
    stats.soundEnabled,
    updateStats,
  ]);

  // High-precision countdown loop using requestAnimationFrame
  useEffect(() => {
    if (gameState !== 'PLAYING' || currentAnswer !== null) return;

    let rafId = 0;

    const tick = (now: number) => {
      if (answeredRef.current) return;
      const elapsedSec = (now - questionStartTimeRef.current) / 1000;
      const remaining = Math.max(0, SECONDS_PER_QUESTION - elapsedSec);
      setTimeRemaining(remaining);

      const wholeSeconds = Math.ceil(remaining);
      if (wholeSeconds <= 3 && wholeSeconds >= 1 && wholeSeconds < lastTickSecondRef.current) {
        lastTickSecondRef.current = wholeSeconds;
        playTickSound(stats.soundEnabled);
      }

      if (remaining <= 0) {
        finishAnswer(null);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [gameState, currentIndex, currentAnswer, finishAnswer, stats.soundEnabled]);

  // Optional auto-advance after answering
  useEffect(() => {
    if (gameState !== 'PLAYING' || currentAnswer === null || !stats.autoAdvance) {
      return;
    }
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      handleNextQuestion();
    }, 2000);

    return () => {
      clearAutoAdvance();
    };
  }, [gameState, currentAnswer, stats.autoAdvance, handleNextQuestion, clearAutoAdvance]);

  // Keyboard shortcuts (1-4 to pick, Enter/Space for next)
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const currentQuestion = questions[currentIndex];
    if (!currentQuestion) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (currentAnswer === null) {
        const keyIndex = Number(event.key) - 1;
        if (keyIndex >= 0 && keyIndex < 4 && currentQuestion.options[keyIndex]) {
          event.preventDefault();
          finishAnswer(currentQuestion.options[keyIndex].id);
        }
      } else if (event.key === 'Enter' || event.key === ' ') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag === 'BUTTON' || activeTag === 'INPUT') return;
        event.preventDefault();
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, questions, currentIndex, currentAnswer, finishAnswer, handleNextQuestion]);

  const currentQuestion = questions[currentIndex];

  return (
    <div className="flex min-h-[100svh] flex-col bg-[#f6f8fb] text-slate-900">
      <Header
        gameState={gameState}
        soundEnabled={stats.soundEnabled}
        onToggleSound={handleToggleSound}
        onGoHome={handleGoHome}
      />

      {gameState === 'TITLE_MENU' && (
        <TitleScreen
          selectedCategory={selectedCategory}
          direction={direction}
          stats={stats}
          onSelectCategory={setSelectedCategory}
          onSelectDirection={setDirection}
          onStartGame={() => startRound()}
        />
      )}

      {gameState === 'PLAYING' && currentQuestion && (
        <QuizScreen
          question={currentQuestion}
          totalQuestions={questions.length}
          score={score}
          combo={combo}
          timeRemaining={timeRemaining}
          answerRecord={currentAnswer}
          autoAdvance={stats.autoAdvance}
          isReviewMode={isReviewMode}
          onSelectAnswer={(optionId) => finishAnswer(optionId)}
          onNextQuestion={handleNextQuestion}
          onToggleAutoAdvance={handleToggleAutoAdvance}
        />
      )}

      {gameState === 'ROUND_SUMMARY' && (
        <SummaryScreen
          records={records}
          score={score}
          maxComboInRound={maxComboInRound}
          isNewBest={isNewBest}
          isReviewMode={isReviewMode}
          stats={stats}
          onPlayAgain={() => startRound()}
          onPracticeWrong={(words) => startRound(words)}
          onGoHome={handleGoHome}
        />
      )}
    </div>
  );
}
