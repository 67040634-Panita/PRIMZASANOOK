import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../data/vocabulary';
import type { AnswerRecord, PlayerStats, VocabItem } from '../types/quiz';
import { getSummaryVerdict } from '../utils/quizLogic';
import { canSpeakEnglish, speakEnglishWord } from '../utils/sound';

interface SummaryScreenProps {
  records: AnswerRecord[];
  score: number;
  maxComboInRound: number;
  isNewBest: boolean;
  isReviewMode: boolean;
  stats: PlayerStats;
  onPlayAgain: () => void;
  onPracticeWrong: (words: VocabItem[]) => void;
  onGoHome: () => void;
}

export function SummaryScreen({
  records,
  score,
  maxComboInRound,
  isNewBest,
  isReviewMode,
  stats,
  onPlayAgain,
  onPracticeWrong,
  onGoHome,
}: SummaryScreenProps) {
  const wrongRecords = records.filter((r) => !r.isCorrect);
  const correctCount = records.length - wrongRecords.length;
  const accuracy = records.length > 0 ? Math.round((correctCount / records.length) * 100) : 0;
  const avgResponse =
    records.length > 0
      ? records.reduce((sum, r) => sum + r.responseTime, 0) / records.length
      : 0;

  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'all'>(
    wrongRecords.length > 0 ? 'wrong' : 'all'
  );

  const verdict = getSummaryVerdict(correctCount, records.length);
  const displayedRecords = reviewFilter === 'wrong' ? wrongRecords : records;
  const speechSupported = canSpeakEnglish();

  // SVG accuracy ring math
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (accuracy / 100) * circumference;

  const ringColor =
    accuracy >= 80 ? '#059669' : accuracy >= 60 ? '#2563EB' : '#D97706';

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Score Overview Card */}
        <section className="animate-card-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:sticky lg:top-20 lg:col-span-5">
          <div className="flex flex-col items-center text-center">
            {isNewBest && (
              <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                สถิติคะแนนสูงสุดใหม่
              </div>
            )}

            {/* SVG Accuracy Ring */}
            <div className="relative h-28 w-28">
              <svg
                className="h-full w-full -rotate-90"
                viewBox="0 0 100 100"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-num text-2xl font-bold text-slate-900">
                  {correctCount}/{records.length}
                </span>
                <span className="text-xs text-slate-500 tabular-nums">{accuracy}%</span>
              </div>
            </div>

            <h1 className="font-display mt-4 text-2xl font-bold text-slate-900">
              {verdict.title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {verdict.message}
            </p>
          </div>

          {/* Score Breakdown List */}
          <dl className="mt-6 divide-y divide-slate-100 border-y border-slate-100 text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-slate-600">
                {isReviewMode ? 'คะแนนรอบทบทวน' : 'คะแนนรวมรอบนี้'}
              </dt>
              <dd className="font-mono-num text-lg font-bold text-blue-600">
                {score.toLocaleString()}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-slate-600">สถิติสูงสุดของคุณ</dt>
              <dd className="font-mono-num font-semibold text-slate-900">
                {stats.bestScore.toLocaleString()}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-slate-600">คอมโบสูงสุดในรอบนี้</dt>
              <dd className="font-mono-num font-semibold text-slate-900">
                {maxComboInRound} ข้อติด
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-slate-600">เวลาตอบเฉลี่ยต่อข้อ</dt>
              <dd className="font-mono-num font-semibold text-slate-900">
                {avgResponse.toFixed(1)} วินาที
              </dd>
            </div>
          </dl>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              เริ่มเกมใหม่
            </button>

            {wrongRecords.length > 0 && (
              <button
                type="button"
                onClick={() => onPracticeWrong(wrongRecords.map((r) => r.question.vocab))}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                ฝึกเฉพาะคำที่ตอบผิด ({wrongRecords.length} คำ)
              </button>
            )}

            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              กลับหน้าหลักเพื่อเปลี่ยนหมวด
            </button>
          </div>
        </section>

        {/* Right Review Section */}
        <section className="animate-card-enter rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">เฉลยและทบทวนคำศัพท์</h2>
              <p className="text-xs text-slate-500">
                {wrongRecords.length > 0
                  ? `มีคำศัพท์ที่ควรทบทวน ${wrongRecords.length} คำจากทั้งหมด ${records.length} ข้อ`
                  : 'คุณตอบถูกครบทุกข้อในรอบนี้'}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="กรองคำศัพท์เฉลย"
              className="inline-flex shrink-0 rounded-lg bg-slate-100 p-1 self-start sm:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={reviewFilter === 'wrong'}
                onClick={() => setReviewFilter('wrong')}
                className={`min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  reviewFilter === 'wrong'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ตอบผิด ({wrongRecords.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={reviewFilter === 'all'}
                onClick={() => setReviewFilter('all')}
                className={`min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  reviewFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ทั้งหมด ({records.length})
              </button>
            </div>
          </div>

          {displayedRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden="true" />
              <p className="mt-3 text-base font-semibold text-slate-900">
                ไม่มีข้อที่ตอบผิดเลย
              </p>
              <p className="mt-1 text-sm text-slate-500">
                กดแท็บ “ทั้งหมด” เพื่อทบทวนคำศัพท์และตัวอย่างประโยคในรอบนี้ได้
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {displayedRecords.map((record) => {
                const { vocab, options, direction } = record.question;
                const selectedOption = record.selectedId
                  ? options.find((opt) => opt.id === record.selectedId)
                  : null;
                const isEnToTh = direction === 'en-to-th';

                return (
                  <li key={vocab.id + '-' + record.question.index} className="py-4 first:pt-4 last:pb-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-display text-lg font-bold text-slate-900">
                            {vocab.word}
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            {vocab.phonetic}
                          </span>
                          <span className="text-xs text-slate-400">
                            {vocab.pos} · {CATEGORY_LABELS[vocab.category]}
                          </span>
                        </div>
                        <div className="mt-1 text-base font-semibold text-slate-800">
                          {vocab.meaning}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {speechSupported && (
                          <button
                            type="button"
                            onClick={() => speakEnglishWord(vocab.word)}
                            aria-label={`ฟังเสียงคำว่า ${vocab.word}`}
                            title={`ฟังเสียงคำว่า ${vocab.word}`}
                            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Answer comparison line */}
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                      {record.isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          ตอบถูก · +{record.earnedScore.toLocaleString()} คะแนน
                        </span>
                      ) : record.selectedId === null ? (
                        <span className="inline-flex items-center gap-1 font-medium text-rose-700">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          หมดเวลา (ใช้ไปครบ 15 วินาที)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-rose-700">
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          คุณเลือก:{' '}
                          <span className="line-through">
                            {selectedOption
                              ? isEnToTh
                                ? selectedOption.meaning
                                : selectedOption.word
                              : '—'}
                          </span>
                        </span>
                      )}

                      {!record.isCorrect && (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          เฉลย: {isEnToTh ? vocab.meaning : vocab.word}
                        </span>
                      )}
                    </div>

                    {/* Example sentence */}
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <span className="font-medium text-slate-700">{vocab.example}</span>
                      <span className="text-slate-400"> — </span>
                      <span>{vocab.exampleTh}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
