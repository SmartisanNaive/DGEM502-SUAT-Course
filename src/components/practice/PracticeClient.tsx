'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  Eye,
  EyeOff,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  BookOpen,
  Star,
} from 'lucide-react';
import questionsData from '@/data/questions.json';
import { MathText } from '@/components/MathText';

export interface QuestionItem {
  id: string;
  chapter: number;
  number: number;
  title: string;
  section: string;
  stars: number;
  type: 'choice' | 'fill' | 'solve';
  prompt: string;
  options: { label: string; text: string }[];
  answer: string | null;
  solution: string;
}

interface ProgressState {
  mastered: Record<string, boolean>;
  wrong: Record<string, boolean>;
  bookmarked: Record<string, boolean>;
  choiceAnswers: Record<string, string>;
}

const STORAGE_KEY = 'na_dgem502_practice_v1';

const CHAPTER_NAMES: Record<number, string> = {
  1: '第1章 误差',
  2: '第2章 插值',
  3: '第3章 逼近',
  4: '第4章 积分',
  5: '第5章 直接法',
  6: '第6章 迭代法',
  7: '第7章 求根',
  8: '第8章 特征值',
  9: '第9章 ODE',
};

const emptyProgress: ProgressState = {
  mastered: {},
  wrong: {},
  bookmarked: {},
  choiceAnswers: {},
};

export function PracticeClient() {
  const allQuestions = questionsData as QuestionItem[];

  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');
  const [starFilter, setStarFilter] = useState<'all' | '5' | '4+' | '3-'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'choice' | 'fill' | 'solve'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unseen' | 'wrong' | 'mastered' | 'bookmarked'>('all');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [scratchInput, setScratchInput] = useState('');
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [hydrated, setHydrated] = useState(false);

  // Read URL params & localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setProgress({ ...emptyProgress, ...JSON.parse(saved) });
      }
    } catch {
      // ignore storage errors
    }

    const params = new URLSearchParams(window.location.search);
    const ch = params.get('chapter');
    if (ch && Number(ch) >= 1 && Number(ch) <= 9) {
      setChapterFilter(Number(ch));
    }
    const st = params.get('stars');
    if (st === '5') setStarFilter('5');

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress, hydrated]);

  const filtered = useMemo(() => {
    return allQuestions.filter((q) => {
      if (chapterFilter !== 'all' && q.chapter !== chapterFilter) return false;
      if (starFilter === '5' && q.stars !== 5) return false;
      if (starFilter === '4+' && q.stars < 4) return false;
      if (starFilter === '3-' && q.stars >= 4) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (statusFilter === 'mastered' && !progress.mastered[q.id]) return false;
      if (statusFilter === 'wrong' && !progress.wrong[q.id]) return false;
      if (statusFilter === 'bookmarked' && !progress.bookmarked[q.id]) return false;
      if (
        statusFilter === 'unseen' &&
        (progress.mastered[q.id] || progress.wrong[q.id])
      ) {
        return false;
      }
      return true;
    });
  }, [allQuestions, chapterFilter, starFilter, typeFilter, statusFilter, progress]);

  const safeIdx = Math.min(currentIdx, Math.max(0, filtered.length - 1));
  const currentQ = filtered[safeIdx];

  const selectQuestion = (idx: number) => {
    setCurrentIdx(idx);
    setShowSolution(false);
    setScratchInput('');
  };

  const handleChoiceClick = (q: QuestionItem, label: string) => {
    const isCorrect = label === q.answer;
    setProgress((prev) => ({
      ...prev,
      choiceAnswers: { ...prev.choiceAnswers, [q.id]: label },
      mastered: isCorrect
        ? { ...prev.mastered, [q.id]: true }
        : { ...prev.mastered, [q.id]: false },
      wrong: !isCorrect
        ? { ...prev.wrong, [q.id]: true }
        : { ...prev.wrong, [q.id]: false },
    }));
    setShowSolution(true);
  };

  const toggleMastered = (id: string) => {
    setProgress((prev) => {
      const nextVal = !prev.mastered[id];
      return {
        ...prev,
        mastered: { ...prev.mastered, [id]: nextVal },
        wrong: nextVal ? { ...prev.wrong, [id]: false } : prev.wrong,
      };
    });
  };

  const toggleWrong = (id: string) => {
    setProgress((prev) => {
      const nextVal = !prev.wrong[id];
      return {
        ...prev,
        wrong: { ...prev.wrong, [id]: nextVal },
        mastered: nextVal ? { ...prev.mastered, [id]: false } : prev.mastered,
      };
    });
  };

  const toggleBookmark = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarked: { ...prev.bookmarked, [id]: !prev.bookmarked[id] },
    }));
  };

  const pickRandom = () => {
    if (filtered.length <= 1) return;
    const next = Math.floor(Math.random() * filtered.length);
    selectQuestion(next);
  };

  const resetProgress = () => {
    setProgress(emptyProgress);
    localStorage.removeItem(STORAGE_KEY);
  };

  const masteredCount = Object.values(progress.mastered).filter(Boolean).length;
  const wrongCount = Object.values(progress.wrong).filter(Boolean).length;
  const fiveStarTotal = allQuestions.filter((q) => q.stars === 5).length;
  const fiveStarMastered = allQuestions.filter(
    (q) => q.stars === 5 && progress.mastered[q.id]
  ).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      {/* Header & Progress */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fd-foreground">
            数值分析分类题库 · 在线刷题
          </h1>
          <p className="mt-1 text-sm text-fd-muted-foreground">
            共 {allQuestions.length} 题（5★ 必刷 {fiveStarTotal} 题），所有刷题进度自动保存在本地浏览器。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={pickRandom}
            className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border bg-fd-card px-3 py-1.5 text-xs font-medium hover:bg-fd-accent transition-colors"
          >
            <Shuffle className="h-3.5 w-3.5" />
            随机一题
          </button>
          <button
            type="button"
            onClick={resetProgress}
            className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border bg-fd-card px-3 py-1.5 text-xs font-medium text-fd-muted-foreground hover:text-red-500 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置记录
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-fd-border bg-fd-card p-3.5">
          <div className="text-xs text-fd-muted-foreground">总掌握进度</div>
          <div className="mt-1 text-lg font-bold">
            {masteredCount} <span className="text-xs font-normal text-fd-muted-foreground">/ {allQuestions.length}</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-fd-muted">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${(masteredCount / allQuestions.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-fd-border bg-fd-card p-3.5">
          <div className="text-xs text-fd-muted-foreground">5★ 必刷进度</div>
          <div className="mt-1 text-lg font-bold text-amber-500">
            {fiveStarMastered} <span className="text-xs font-normal text-fd-muted-foreground">/ {fiveStarTotal}</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-fd-muted">
            <div
              className="h-full bg-amber-500 transition-all"
              style={{ width: `${(fiveStarMastered / fiveStarTotal) * 100}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-fd-border bg-fd-card p-3.5">
          <div className="text-xs text-fd-muted-foreground">错题本</div>
          <div className="mt-1 text-lg font-bold text-red-500">{wrongCount} 题</div>
          <button
            type="button"
            onClick={() => {
              setStatusFilter(statusFilter === 'wrong' ? 'all' : 'wrong');
              selectQuestion(0);
            }}
            className="mt-1 text-xs text-fd-primary hover:underline"
          >
            {statusFilter === 'wrong' ? '查看全部题目' : '只刷错题本 →'}
          </button>
        </div>
        <div className="rounded-xl border border-fd-border bg-fd-card p-3.5">
          <div className="text-xs text-fd-muted-foreground">当前筛选结果</div>
          <div className="mt-1 text-lg font-bold">{filtered.length} 题</div>
          <div className="mt-1 text-xs text-fd-muted-foreground">
            {filtered.length > 0 ? `正在第 ${safeIdx + 1} 题` : '无匹配题目'}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-3 rounded-xl border border-fd-border bg-fd-card p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-fd-muted-foreground">章节：</span>
          <button
            type="button"
            onClick={() => {
              setChapterFilter('all');
              selectQuestion(0);
            }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              chapterFilter === 'all'
                ? 'bg-fd-primary text-fd-primary-foreground'
                : 'bg-fd-muted/60 text-fd-muted-foreground hover:text-fd-foreground'
            }`}
          >
            全部
          </button>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                setChapterFilter(ch);
                selectQuestion(0);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                chapterFilter === ch
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'bg-fd-muted/60 text-fd-muted-foreground hover:text-fd-foreground'
              }`}
            >
              {CHAPTER_NAMES[ch]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 border-t border-fd-border/60 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-fd-muted-foreground font-medium">星级：</span>
            {([
              ['all', '全部'],
              ['5', '5★ 必刷'],
              ['4+', '4★+ 核心'],
              ['3-', '3★ 及以下'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setStarFilter(val);
                  selectQuestion(0);
                }}
                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                  starFilter === val
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40'
                    : 'text-fd-muted-foreground hover:bg-fd-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-fd-muted-foreground font-medium">题型：</span>
            {([
              ['all', '全部'],
              ['choice', '选择'],
              ['fill', '填空'],
              ['solve', '计算/证明'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTypeFilter(val);
                  selectQuestion(0);
                }}
                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                  typeFilter === val
                    ? 'bg-fd-primary/15 text-fd-primary border border-fd-primary/30'
                    : 'text-fd-muted-foreground hover:bg-fd-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-fd-muted-foreground font-medium">状态：</span>
            {([
              ['all', '全部'],
              ['unseen', '未做'],
              ['wrong', '错题本'],
              ['mastered', '已掌握'],
              ['bookmarked', '收藏'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setStatusFilter(val);
                  selectQuestion(0);
                }}
                className={`rounded-md px-2 py-1 font-medium transition-colors ${
                  statusFilter === val
                    ? 'bg-fd-primary/15 text-fd-primary border border-fd-primary/30'
                    : 'text-fd-muted-foreground hover:bg-fd-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main layout: Question card + Navigator */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-fd-border bg-fd-card p-12 text-center">
          <p className="text-sm text-fd-muted-foreground">当前筛选条件下没有题目。</p>
          <button
            type="button"
            onClick={() => {
              setChapterFilter('all');
              setStarFilter('all');
              setTypeFilter('all');
              setStatusFilter('all');
            }}
            className="mt-3 rounded-lg bg-fd-primary px-4 py-2 text-xs font-semibold text-fd-primary-foreground"
          >
            重置筛选条件
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Question Card */}
          <div className="lg:col-span-3 space-y-4">
            <div className="rounded-xl border border-fd-border bg-fd-card p-6 shadow-sm">
              {/* Top Meta */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-fd-primary/10 px-2.5 py-0.5 text-xs font-bold text-fd-primary">
                    题 {currentQ.id}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    {'★'.repeat(currentQ.stars)}
                    {'☆'.repeat(5 - currentQ.stars)}
                  </span>
                  <span className="rounded-md border border-fd-border px-2 py-0.5 text-xs text-fd-muted-foreground">
                    {currentQ.type === 'choice'
                      ? '选择题'
                      : currentQ.type === 'fill'
                      ? '填空题'
                      : '计算 / 证明'}
                  </span>
                  {currentQ.section && (
                    <span className="text-xs text-fd-muted-foreground">
                      {currentQ.section}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/docs/ch0${currentQ.chapter}`}
                    className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground hover:text-fd-primary transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    第 {currentQ.chapter} 章讲义
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(currentQ.id)}
                    className={`rounded-md p-1.5 transition-colors ${
                      progress.bookmarked[currentQ.id]
                        ? 'text-amber-500 bg-amber-500/10'
                        : 'text-fd-muted-foreground hover:bg-fd-muted'
                    }`}
                    title="收藏本题"
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Title & Prompt */}
              <h2 className="mb-3 text-lg font-semibold text-fd-foreground">
                {currentQ.title}
              </h2>

              <div className="text-sm text-fd-foreground/95">
                <MathText text={currentQ.prompt} />
              </div>

              {/* Interactive Choice Options */}
              {currentQ.type === 'choice' && currentQ.options.length > 0 && (
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentQ.options.map((opt) => {
                    const userPicked = progress.choiceAnswers[currentQ.id];
                    const isPicked = userPicked === opt.label;
                    const isCorrect = currentQ.answer === opt.label;
                    const revealed = Boolean(userPicked) || showSolution;

                    let cardCls =
                      'border-fd-border bg-fd-background hover:border-fd-primary/60 hover:bg-fd-accent/40';
                    if (revealed) {
                      if (isCorrect) {
                        cardCls =
                          'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                      } else if (isPicked && !isCorrect) {
                        cardCls =
                          'border-red-500 bg-red-500/10 text-red-700 dark:text-red-300';
                      }
                    }

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => handleChoiceClick(currentQ, opt.label)}
                        className={`flex items-start gap-2.5 rounded-lg border p-3 text-left text-sm transition-all ${cardCls}`}
                      >
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
                          {opt.label}
                        </span>
                        <MathText text={opt.text} className="text-sm" />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Scratchpad for fill/solve */}
              {currentQ.type !== 'choice' && (
                <div className="mt-5">
                  <textarea
                    value={scratchInput}
                    onChange={(e) => setScratchInput(e.target.value)}
                    placeholder="可在此草稿框记录你的推导思路或答案，再点击下方核对参考解答..."
                    rows={3}
                    className="w-full rounded-lg border border-fd-border bg-fd-background p-3 text-sm text-fd-foreground placeholder:text-fd-muted-foreground focus:outline-none focus:ring-2 focus:ring-fd-primary/30"
                  />
                </div>
              )}

              {/* Action Bar */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-fd-border">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSolution((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3.5 py-2 text-xs font-semibold text-fd-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    {showSolution ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        隐藏参考解答
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        查看参考解答
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMastered(currentQ.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      progress.mastered[currentQ.id]
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-muted'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {progress.mastered[currentQ.id] ? '已掌握' : '标记掌握'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWrong(currentQ.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      progress.wrong[currentQ.id]
                        ? 'border-red-500 bg-red-500/15 text-red-600 dark:text-red-400'
                        : 'border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-muted'
                    }`}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {progress.wrong[currentQ.id] ? '已在错题本' : '加入错题本'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeIdx <= 0}
                    onClick={() => selectQuestion(safeIdx - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-xs font-medium disabled:opacity-40 hover:bg-fd-muted transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    上一题
                  </button>
                  <button
                    type="button"
                    disabled={safeIdx >= filtered.length - 1}
                    onClick={() => selectQuestion(safeIdx + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-xs font-medium disabled:opacity-40 hover:bg-fd-muted transition-colors"
                  >
                    下一题
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Solution Drawer */}
              {showSolution && (
                <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <Star className="h-3.5 w-3.5" />
                    参考解答
                    {currentQ.answer && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5">
                        正确答案：{currentQ.answer}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-fd-foreground/95">
                    <MathText text={currentQ.solution} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Question Navigator Sidebar */}
          <div className="rounded-xl border border-fd-border bg-fd-card p-4 h-fit">
            <div className="mb-3 flex items-center justify-between text-xs font-semibold">
              <span>题目导航 ({filtered.length})</span>
              <span className="text-fd-muted-foreground">
                {safeIdx + 1} / {filtered.length}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5 max-h-[420px] overflow-y-auto p-1">
              {filtered.map((q, idx) => {
                const isCurrent = idx === safeIdx;
                const isMastered = progress.mastered[q.id];
                const isWrong = progress.wrong[q.id];

                let btnCls = 'border-fd-border bg-fd-background text-fd-foreground hover:bg-fd-muted';
                if (isMastered) {
                  btnCls = 'border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
                } else if (isWrong) {
                  btnCls = 'border-red-600/40 bg-red-500/10 text-red-700 dark:text-red-400';
                }
                if (isCurrent) {
                  btnCls += ' ring-2 ring-fd-primary ring-offset-1 ring-offset-fd-card font-bold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectQuestion(idx)}
                    aria-label={`题 ${q.id} ${q.title}`}
                    className={`rounded-md border py-1.5 text-[11px] font-mono transition-all ${btnCls}`}
                  >
                    {q.id}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
