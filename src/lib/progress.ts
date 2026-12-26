'use client';
import {useEffect,useState} from 'react';
import {byId, questions, type Question} from './review';
export type Grade='不会做'|'待巩固'|'独立完成'|'已掌握';
export type Round = {
  slot?: string;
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
  paused?: Round[];
};

// Older saves contain one unlabelled round. Match only complete chapter lists.
export function roundSlot(round: Round) {
  if (round.slot) return round.slot;
  if (round.deadline) return 'mock';
  const chapter = byId[round.ids[0]]?.chapter;
  const ids = questions.filter(q => q.chapter === chapter).map(q => q.id);
  return chapter && ids.join(',') === round.ids.join(',') ? `chapter-${chapter}` : 'custom';
}

export function savedRounds(data: Progress) {
  return data.round ? [data.round, ...(data.paused ?? [])] : data.paused ?? [];
}

export function activateRound(data: Progress, round: Round): Progress {
  const slot = roundSlot(round);
  const paused = savedRounds(data).filter(item => roundSlot(item) !== slot);
  return {...data, round: {...round, slot}, paused};
}

export function finishRound(data: Progress): Progress {
  const [round, ...paused] = data.paused ?? [];
  return {...data, round, paused};
}

export function practiceCounts(data: Progress, list: Question[]) {
  const practiced = list.filter(q => data.grades[q.id]).length;
  const review = list.filter(q => needsReview(data.grades[q.id])).length;
  return {practiced, review, solved: practiced - review};
}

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
    if (q?.type !== 'choice') continue;
    grades[id] = assess(data.grades[id], round.draft[id] === q.answer ? '独立完成' : '不会做');
  }
  return {
    ...data,
    grades: { ...data.grades, ...grades },
    round: { ...round, submitted: true, index: 0, grades },
  };
}

const key = 'dgem502.review.v2';
const readKey = 'dgem502.read';

function parseStored(raw: string | null) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function load(): Progress {
  const data = parseStored(localStorage.getItem(key));
  if (data?.grades && data?.bookmarked) return data;
  const old = parseStored(localStorage.getItem('na_dgem502_practice_v1'));
  const grades: Progress['grades'] = {};
  for (const id of Object.keys(byId)) {
    if (old?.wrong?.[id]) grades[id] = '不会做';
    else if (old?.mastered?.[id]) grades[id] = '已掌握';
  }
  return { grades, bookmarked: old?.bookmarked || {} };
}

export function getLastReadTopic() {
  try {
    return localStorage.getItem(readKey) || '';
  } catch {
    return '';
  }
}

export function setLastReadTopic(topicKey: string) {
  try {
    localStorage.setItem(readKey, topicKey);
  } catch {}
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
