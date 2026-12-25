import { ArrowRight, Check, Play } from 'lucide-react';
import { CATEGORIES } from '../data/vocabulary';
import type { CategoryFilter, PlayerStats, QuizDirection } from '../types/quiz';

interface TitleScreenProps {
  selectedCategory: CategoryFilter;
  direction: QuizDirection;
  stats: PlayerStats;
  onSelectCategory: (category: CategoryFilter) => void;
  onSelectDirection: (direction: QuizDirection) => void;
  onStartGame: () => void;
}

export function TitleScreen({
  selectedCategory,
  direction,
  stats,
  onSelectCategory,
  onSelectDirection,
  onStartGame,
}: TitleScreenProps) {
  const accuracy =
    stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Hero Column */}
        <section className="flex flex-col justify-center animate-card-enter lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500">
            <span>สำหรับนักเรียนมัธยมศึกษา</span>
            <span aria-hidden="true">·</span>
            <span>เล่นได้ทันทีในเบราว์เซอร์</span>
          </div>

          <h1
            className="font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            จำคำศัพท์อังกฤษได้ไวขึ้น ผ่านควิซจับเวลา 10 ข้อ
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            ฝึกจับคู่ความหมายพร้อมเสียงอ่านจริง เก็บคะแนนตามความเร็วและคอมโบต่อเนื่อง
            จบแล้วสรุปเฉลยคำที่พลาดให้ทบทวนได้ทันที
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onStartGame}
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-150 hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              เริ่มเล่นเกม
            </button>
          </div>

          {/* Unboxed key rules strip */}
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-slate-200 pt-6 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-slate-500">จำนวนต่อรอบ</dt>
              <dd className="font-mono-num mt-1 text-lg font-semibold text-slate-900">10 ข้อ</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">เวลาต่อข้อ</dt>
              <dd className="font-mono-num mt-1 text-lg font-semibold text-slate-900">15 วินาที</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">โบนัสความเร็ว</dt>
              <dd className="font-mono-num mt-1 text-lg font-semibold text-slate-900">+100 คะแนน</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">ตัวคูณคอมโบ</dt>
              <dd className="font-mono-num mt-1 text-lg font-semibold text-blue-600">สูงสุด ×2.0</dd>
            </div>
          </dl>
        </section>

        {/* Right Setup Card Column */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs animate-card-enter sm:p-6 lg:col-span-5">
          <div>
            {/* Direction segmented control */}
            <div>
              <label className="block text-sm font-semibold text-slate-900">รูปแบบคำถาม</label>
              <div
                role="tablist"
                aria-label="รูปแบบคำถาม"
                className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={direction === 'en-to-th'}
                  onClick={() => onSelectDirection('en-to-th')}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    direction === 'en-to-th'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  อังกฤษ
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ไทย
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={direction === 'th-to-en'}
                  onClick={() => onSelectDirection('th-to-en')}
                  className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    direction === 'th-to-en'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ไทย
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  อังกฤษ
                </button>
              </div>
            </div>

            {/* Category list */}
            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-900">เลือกหมวดคำศัพท์</span>
                <span className="text-xs text-slate-500">สุ่มไม่ซ้ำในรอบ</span>
              </div>

              <div className="mt-2.5 divide-y divide-slate-100 border-y border-slate-100">
                {CATEGORIES.map((category) => {
                  const isSelected = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => onSelectCategory(category.id)}
                      className={`flex min-h-[52px] w-full items-center justify-between gap-3 px-2 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                        isSelected ? 'text-blue-700' : 'text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-sm ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                          {category.label}
                        </div>
                        <div className="text-xs text-slate-500">{category.description}</div>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Local personal best footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-slate-500">
            <span>
              สถิติสูงสุด{' '}
              <strong className="font-mono-num text-sm font-semibold text-slate-900">
                {stats.bestScore.toLocaleString()}
              </strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>
              คอมโบสูงสุด{' '}
              <strong className="font-mono-num text-sm font-semibold text-slate-900">
                {stats.bestCombo}
              </strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>
              แม่นยำ{' '}
              <strong className="font-mono-num text-sm font-semibold text-slate-900">
                {stats.totalAnswered > 0 ? `${accuracy}%` : '—'}
              </strong>
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
