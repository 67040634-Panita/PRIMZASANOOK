import { useEffect, useRef } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../data/vocabulary';
import type { AnswerRecord, QuizQuestion } from '../types/quiz';
import { SECONDS_PER_QUESTION, getMultiplier } from '../utils/quizLogic';
import { canSpeakEnglish, speakEnglishWord } from '../utils/sound';

interface QuizScreenProps {
  question: QuizQuestion;
  totalQuestions: number;
  score: number;
  combo: number;
  timeRemaining: number;
  answerRecord: AnswerRecord | null;
  autoAdvance: boolean;
  isReviewMode: boolean;
  onSelectAnswer: (optionId: string) => void;
  onNextQuestion: () => void;
  onToggleAutoAdvance: () => void;
}

export function QuizScreen({
  question,
  totalQuestions,
  score,
  combo,
  timeRemaining,
  answerRecord,
  autoAdvance,
  isReviewMode,
  onSelectAnswer,
  onNextQuestion,
  onToggleAutoAdvance,
}: QuizScreenProps) {
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const speechSupported = canSpeakEnglish();

  const isAnswered = answerRecord !== null;
  const isLastQuestion = question.index + 1 >= totalQuestions;
  const isEnToTh = question.direction === 'en-to-th';

  const progressRatio = Math.max(0, Math.min(1, timeRemaining / SECONDS_PER_QUESTION));
  const secondsDisplay = Math.ceil(timeRemaining);
  const isUrgent = !isAnswered && timeRemaining <= 4;
  const isWarning = !isAnswered && timeRemaining > 4 && timeRemaining <= 7.5;
  const currentMultiplier = getMultiplier(combo);

  const timerColorClass = isAnswered
    ? answerRecord.isCorrect
      ? 'bg-emerald-600'
      : 'bg-rose-600'
    : isUrgent
      ? 'bg-rose-600'
      : isWarning
        ? 'bg-amber-500'
        : 'bg-blue-600';

  const timerTextClass = isAnswered
    ? 'text-slate-600'
    : isUrgent
      ? 'text-rose-600 font-semibold'
      : isWarning
        ? 'text-amber-700 font-semibold'
        : 'text-slate-700';

  useEffect(() => {
    if (isAnswered) {
      nextButtonRef.current?.focus({ preventScroll: true });
    }
  }, [isAnswered]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-8">
      {/* Unboxed HUD Row */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <span className="font-semibold text-slate-900 tabular-nums">
            ข้อ {question.index + 1} / {totalQuestions}
          </span>
          {isReviewMode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-blue-700">โหมดทบทวนคำที่ผิด</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-4 tabular-nums">
          <div className="flex items-center gap-1.5">
            <Flame
              className={`h-4 w-4 ${combo >= 2 ? 'text-amber-500' : 'text-slate-300'}`}
              aria-hidden="true"
            />
            <span className="text-slate-600">คอมโบ</span>
            <span
              key={combo}
              className={`font-mono-num font-semibold ${
                combo >= 2 ? 'animate-pop-subtle text-amber-700' : 'text-slate-900'
              }`}
            >
              {combo}
            </span>
            {currentMultiplier > 1 && (
              <span className="font-mono-num text-xs font-semibold text-blue-600">
                ×{currentMultiplier}
              </span>
            )}
          </div>

          <span className="text-slate-300" aria-hidden="true">
            |
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-600">คะแนน</span>
            <span
              key={score}
              className="font-mono-num animate-pop-subtle text-base font-semibold text-slate-900"
            >
              {score.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Countdown Timer Bar */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            {isEnToTh ? 'เลือกความหมายภาษาไทยที่ถูกต้อง' : 'เลือกคำศัพท์ภาษาอังกฤษที่ถูกต้อง'}
          </span>
          <span className={`font-mono-num inline-flex items-center gap-1 ${timerTextClass}`}>
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {isAnswered
              ? `ใช้ไป ${answerRecord.responseTime.toFixed(1)} วิ`
              : `${secondsDisplay} วินาที`}
          </span>
        </div>
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80"
          role="progressbar"
          aria-valuenow={Math.round(timeRemaining)}
          aria-valuemin={0}
          aria-valuemax={SECONDS_PER_QUESTION}
          aria-label="เวลาที่เหลือ"
        >
          <div
            className={`h-full w-full origin-left rounded-full transition-colors duration-150 ${timerColorClass}`}
            style={{
              transform: `scaleX(${progressRatio})`,
              willChange: 'transform',
            }}
          />
        </div>
      </div>

      {/* Question Card */}
      <section
        key={question.vocab.id + '-' + question.index}
        className={`animate-card-enter mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-10 ${
          answerRecord && !answerRecord.isCorrect ? 'animate-shake-soft' : ''
        }`}
      >
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500 sm:text-sm">
          <span>{CATEGORY_LABELS[question.vocab.category]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{question.vocab.pos}</span>
        </div>

        <h2
          className={`mt-4 font-bold tracking-tight text-slate-900 ${
            isEnToTh
              ? 'font-display text-4xl sm:text-5xl'
              : 'text-3xl leading-snug sm:text-4xl'
          }`}
          style={{ textWrap: 'balance' }}
        >
          {isEnToTh ? question.vocab.word : question.vocab.meaning}
        </h2>

        {isEnToTh && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3">
            <span className="font-mono text-sm text-slate-500">{question.vocab.phonetic}</span>
            {speechSupported && (
              <button
                type="button"
                onClick={() => speakEnglishWord(question.vocab.word)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                ฟังเสียงอ่าน
              </button>
            )}
          </div>
        )}
      </section>

      {/* 4 Multiple Choice Options */}
      <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2">
        {question.options.map((option, idx) => {
          const isCorrectOption = option.id === question.vocab.id;
          const isSelected = answerRecord?.selectedId === option.id;
          const labelText = isEnToTh ? option.meaning : option.word;
          const subText = !isEnToTh ? option.phonetic : null;

          let stateClass =
            'border-slate-200 bg-white text-slate-900 hover:border-blue-400 hover:bg-blue-50/40 active:scale-[0.99]';
          let indexClass = 'border-slate-200 bg-slate-50 text-slate-600';
          let statusLabel: string | null = null;
          let statusIcon: 'correct' | 'wrong' | null = null;

          if (isAnswered) {
            if (isCorrectOption) {
              stateClass = 'border-emerald-600 bg-emerald-50 text-emerald-950';
              indexClass = 'border-emerald-600 bg-emerald-600 text-white';
              statusLabel = answerRecord.isCorrect ? 'ถูกต้อง' : 'เฉลย';
              statusIcon = 'correct';
            } else if (isSelected) {
              stateClass = 'border-rose-500 bg-rose-50 text-rose-950';
              indexClass = 'border-rose-500 bg-rose-500 text-white';
              statusLabel = 'คุณเลือก';
              statusIcon = 'wrong';
            } else {
              stateClass = 'border-slate-200 bg-white/70 text-slate-400 opacity-60';
              indexClass = 'border-slate-200 bg-slate-50 text-slate-400';
            }
          }

          return (
            <button
              key={option.id}
              type="button"
              disabled={isAnswered}
              onClick={() => onSelectAnswer(option.id)}
              className={`flex min-h-[62px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-default sm:min-h-[68px] ${stateClass}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold transition-colors ${indexClass}`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div
                    className={`truncate text-base font-medium ${
                      !isEnToTh ? 'font-display font-semibold' : ''
                    }`}
                  >
                    {labelText}
                  </div>
                  {subText && (
                    <div className="truncate font-mono text-xs text-slate-500">{subText}</div>
                  )}
                </div>
              </div>

              {statusIcon === 'correct' && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {statusLabel}
                </span>
              )}
              {statusIcon === 'wrong' && (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-700 whitespace-nowrap">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  {statusLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback & Next Question Panel */}
      {isAnswered ? (
        <section
          aria-live="polite"
          className={`animate-card-enter mt-5 rounded-2xl border p-4 sm:p-5 ${
            answerRecord.isCorrect
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-rose-200 bg-rose-50/70'
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {answerRecord.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span className="text-base font-bold text-emerald-900">
                      ถูกต้อง! +{answerRecord.earnedScore.toLocaleString()} คะแนน
                    </span>
                  </>
                ) : answerRecord.selectedId === null ? (
                  <>
                    <Clock className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                    <span className="text-base font-bold text-rose-900">
                      หมดเวลา — คำตอบคือ {isEnToTh ? question.vocab.meaning : question.vocab.word}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                    <span className="text-base font-bold text-rose-900">
                      ไม่ถูกต้อง — คำตอบคือ {isEnToTh ? question.vocab.meaning : question.vocab.word}
                    </span>
                  </>
                )}
              </div>

              {answerRecord.isCorrect ? (
                <p className="mt-1 text-xs text-emerald-800 sm:text-sm tabular-nums">
                  พื้นฐาน {answerRecord.baseScore} + ความเร็ว {answerRecord.speedBonus}
                  {answerRecord.multiplier > 1 ? ` · คอมโบ ×${answerRecord.multiplier}` : ''}
                </p>
              ) : (
                <p className="mt-1.5 text-sm text-rose-900/90">
                  <span className="font-medium">{question.vocab.example}</span>
                  <span className="block text-xs text-rose-800/80 sm:mt-0.5">
                    {question.vocab.exampleTh}
                  </span>
                </p>
              )}

              {answerRecord.isCorrect && (
                <p className="mt-1.5 text-xs text-emerald-900/80">
                  {question.vocab.example} — {question.vocab.exampleTh}
                </p>
              )}
            </div>

            <button
              ref={nextButtonRef}
              type="button"
              onClick={onNextQuestion}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 whitespace-nowrap"
            >
              {isLastQuestion ? 'ดูสรุปผลคะแนน' : 'ข้อถัดไป'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Quiet bottom helper row */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6 text-xs text-slate-500">
        <span className="hidden sm:inline">คีย์ลัด: กด 1–4 เลือกคำตอบ · กด Enter ไปข้อถัดไป</span>
        <label className="ml-auto inline-flex min-h-[36px] cursor-pointer items-center gap-2 select-none">
          <input
            type="checkbox"
            checked={autoAdvance}
            onChange={onToggleAutoAdvance}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>ไปข้อถัดไปอัตโนมัติ (2 วินาที)</span>
        </label>
      </div>
    </main>
  );
}
