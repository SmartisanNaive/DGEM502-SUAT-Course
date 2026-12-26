import { expect, test } from 'bun:test';
import { core, duration, exam, examTimeline, plan, questions, topics } from '../src/lib/review';
import { submitMock } from '../src/lib/progress';

test('北京时间跨日、开考和交卷边界', () => {
  const at = time => exam(Date.parse(`2026-12-${time}+08:00`));
  expect(at('23T23:59:59').index).toBe(0);
  expect(at('24T00:00:00').index).toBe(1);
  expect(at('28T13:29:59').started).toBe(false);
  expect(at('28T13:30:00').label).toBe('考试进行中');
  expect(at('28T14:59:59').label).toBe('考试进行中');
  expect(at('28T15:00:00').label).toBe('考试已结束');
  expect(duration).toBe(5400000);
});

test('考前时间轴进度条边界与里程碑', () => {
  const timelineAt = time => examTimeline(Date.parse(`2026-12-${time}+08:00`));
  expect(timelineAt('22T23:59:59').progress).toBe(0);
  expect(timelineAt('23T00:00:00').percent).toBe(0);
  expect(timelineAt('25T18:45:00').percent).toBe(50);
  expect(timelineAt('28T13:30:00')).toMatchObject({ progress: 1, percent: 100, status: 'running' });
  expect(timelineAt('28T15:00:00').status).toBe('ended');
  expect(timelineAt('24T12:00:00').milestones.filter(m => m.passed).map(m => m.label)).toEqual(['12.23', '12.24']);
});

test('前四天覆盖全部五星题且不重复', () => {
  const sets = plan.map(day => core.filter(q => day.chapters.includes(q.chapter)));
  expect(sets.map(group => group.length)).toEqual([4, 12, 12, 11, 0, 0]);
  expect(sets.flat().map(q => q.id)).toEqual(core.map(q => q.id));
});

test('每题都有唯一的同章讲义链接', () => {
  expect(topics.flatMap(t => t.ids).sort()).toEqual(questions.map(q => q.id).sort());
  for (const topic of topics) {
    expect(topic.ids.every(id => id.startsWith(`${topic.chapter}.`))).toBe(true);
  }
});

// Run after `bun run build` to verify actual Fumadocs heading slugs.
test.skipIf(!await Bun.file('out/docs/ch01.html').exists())('导出讲义包含每个小节锚点', async () => {
  for (const chapter of new Set(topics.map(t => t.chapter))) {
    const html = await Bun.file(`out/docs/ch0${chapter}.html`).text();
    for (const topic of topics.filter(t => t.chapter === chapter)) {
      expect(html.includes(`id="${topic.anchor}"`)).toBe(true);
    }
  }
});

test('交卷后只批改选择题，第二次独立完成可标记掌握', () => {
  const data = { grades: { '1.2': '独立完成' }, bookmarked: {} };
  const round = { ids: ['1.2', '1.3', '1.4'], draft: { '1.2': 'C' }, grades: {}, shown: {}, index: 2 };
  const result = submitMock(data, round);
  expect(result.grades).toEqual({ '1.2': '已掌握', '1.3': '不会做' });
  expect(result.round.submitted).toBe(true);
  expect(result.round.index).toBe(0);
});

import { activateRound, finishRound, practiceCounts, roundSlot, savedRounds } from '../src/lib/progress';

test('旧版整章存档切章和自测后可恢复，结束一章只清除本章草稿', () => {
  const chapter = n => ({ids: questions.filter(q=>q.chapter===n).map(q=>q.id), index: 2, draft: {}, grades: {}, shown: {}});
  const first = {...chapter(1), draft: {'1.1':'推导'}, shown: {'1.1':true}};
  const second = {...chapter(2), index: 5};
  const mock = {...chapter(1), deadline: 123456};
  const original = {grades: {'1.1':'不会做'}, bookmarked: {'2.1':true}, round:first};
  const switched = activateRound(activateRound(original,second),mock);
  expect(savedRounds(switched).map(roundSlot)).toEqual(['mock','chapter-2','chapter-1']);
  const resumed = activateRound(switched,switched.paused[1]);
  expect(resumed.round).toMatchObject(first);
  const finished = finishRound(resumed);
  expect(finished.round.deadline).toBe(mock.deadline);
  expect(finished.paused).toHaveLength(1);
  expect(finished.paused[0].index).toBe(5);
  expect(finished.grades).toEqual(original.grades);
  expect(finished.bookmarked).toEqual(original.bookmarked);
  expect(roundSlot({...first,ids:['1.1']})).toBe('custom');
});

test('答错与待巩固计入已练习，草稿和未作答不计入', () => {
  const data = {grades:{'1.1':'不会做','1.2':'待巩固','1.3':'独立完成','1.4':'已掌握'},bookmarked:{},round:{draft:{'1.5':'草稿'}}};
  expect(practiceCounts(data,questions)).toEqual({practiced:4,review:2,solved:2});
});
