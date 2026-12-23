'use client';
import {useEffect,useState} from 'react';
import {byId, type Question} from './review';
export type Grade='不会做'|'待巩固'|'独立完成'|'已掌握';
export type Round = {
  ids: string[];
  index: number;
  deadline?: number;
  submitted?: boolean;
  draft: Record<string, string>;
  grades: Record<string, Grade>;
  shown: Record<string, boolean>;
};
export type Progress = {
  grades: Record<string, Grade>;
  bookmarked: Record<string, boolean>;
  round?: Round;
};

// Only a new attempt can promote a previously solved question.
export function assess(previous: Grade | undefined, value: Grade): Grade {
  if (value === '独立完成' && (previous === '独立完成' || previous === '已掌握')) {
    return '已掌握';
  }
  return value;
}

export function submitMock(data: Progress, round: Round): Progress {
  const grades = { ...round.grades };
  for (const id of round.ids) {
    const q = byId[id];
    if (q.type !== 'choice') continue;
    grades[id] = assess(data.grades[id], round.draft[id] === q.answer ? '独立完成' : '不会做');
  }
  return {
    ...data,
    grades: { ...data.grades, ...grades },
    round: { ...round, submitted: true, index: 0, grades },
  };
}

const key = 'dgem502.review.v2';
function load(): Progress {
  const stored = localStorage.getItem(key);
  if (stored) {
    const data = JSON.parse(stored);
    if (data?.grades && data?.bookmarked) return data;
  }
  const old = JSON.parse(localStorage.getItem('na_dgem502_practice_v1') || '{}');
  const grades: Progress['grades'] = {};
  for (const id of Object.keys(byId)) {
    if (old?.wrong?.[id]) grades[id] = '不会做';
    else if (old?.mastered?.[id]) grades[id] = '已掌握';
  }
  return { grades, bookmarked: old?.bookmarked || {} };
}

export function useProgress() {
  const [data, setData] = useState<Progress>({ grades: {}, bookmarked: {} });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    function refresh() {
      try { setData(load()); } catch { setFailed(true); }
      setReady(true);
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  function save(next: Progress) {
    setData(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { setFailed(true); }
  }
  return { data, ready, save, failed };
}

export function needsReview(g?: Grade) {
  return g === '不会做' || g === '待巩固';
}
export function completed(data: Progress, q: Question) {
  return !!data.grades[q.id] && !needsReview(data.grades[q.id]);
}
export function useClock() {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
