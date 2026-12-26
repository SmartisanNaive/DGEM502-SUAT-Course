'use client';

import Link from 'next/link';
import {useState, type ReactNode} from 'react';
import {ArrowRight, Clock3, RotateCcw, Shuffle, Star} from 'lucide-react';
import {PaperDisclosure} from '@/components/ui/PaperDisclosure';
import {core, names, questions, sample, type Question} from '@/lib/review';
import {needsReview, practiceCounts, roundSlot, savedRounds, type Progress, type Round} from '@/lib/progress';

const filters = {chapter:'全部题目', stars:'五星必刷', fresh:'未做题', review:'待巩固'};
type Filter = keyof typeof filters;

export function roundName(round: Round) {
  const [mode, number] = roundSlot(round).split('-');
  if (number && mode in filters) {
    return `第 ${number} 章 · ${names[Number(number)-1]}${mode==='chapter'?'':` · ${filters[mode as Filter]}`}`;
  }
  if (round.deadline) return round.submitted ? '自测回顾' : '限时自测';
  return mode==='stars' ? '五星必刷' : '自定义练习';
}

type Props = {
  data: Progress;
  start: (list: Question[], slot?: string) => void;
  resume: (round: Round) => void;
  children: ReactNode;
};

export function ChapterBank({data,start,resume,children}: Props) {
  const [filter,setFilter] = useState<Filter>('chapter');
  const rounds = savedRounds(data);
  const latest = rounds[0];
  const find = (slot:string) => rounds.find(r=>roundSlot(r)===slot);
  const counts = practiceCounts(data,questions);
  const other = rounds.slice(1).filter(r=>!roundSlot(r).startsWith('chapter-'));
  const choices = questions.filter(q=>{
    if(filter==='stars') return q.stars===5;
    if(filter==='fresh') return !data.grades[q.id];
    if(filter==='review') return needsReview(data.grades[q.id]);
    return true;
  });

  return <>
    <h1>章节刷题</h1>
    <p className="bank-counts"><span>共 {names.length} 章 · {questions.length} 题</span><span>已练习 {counts.practiced} 题</span><span>独立完成 {counts.solved} 题</span><span>待巩固 {counts.review} 题</span></p>
    {latest && <section className="paper bank-resume">
      <div><small>上次练习　·　第 {latest.index+1} / {latest.ids.length} 题</small><h2>{roundName(latest)}</h2></div>
      <button className="primary" onClick={()=>resume(latest)}>继续{latest.deadline?'自测':'刷题'} <ArrowRight size={16}/></button>
    </section>}
    {other.length>0 && <PaperDisclosure className="mb-4" title={`其他暂停的练习（${other.length}）`}>
      {other.map(r=><button className="block w-full py-1.5 text-left text-fd-primary hover:underline" key={roundSlot(r)} onClick={()=>resume(r)}>{roundName(r)} · 第 {r.index+1} / {r.ids.length} 题 →</button>)}
    </PaperDisclosure>}
    <div className="bank-shortcuts">
      <button onClick={()=>start(core,'stars')}><Star/>五星必刷 · {core.length}</button>
      <button onClick={()=>start(sample(questions,5))}><Shuffle/>随机练 5 题</button>
      <Link href="/mistakes"><RotateCcw/>错题重练 · {counts.review}</Link>
      <Link href="/practice?mock=1"><Clock3/>{find('mock')?'继续自测':'90 分钟自测'}</Link>
    </div>
    <div className="bank-tabs" role="group" aria-label="按章节筛选题目">
      {(Object.keys(filters) as Filter[]).map(key=><button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{filters[key]}</button>)}
    </div>
    <ol className="bank-list">
      {names.map((name,i)=>{
        const chapter=i+1;
        const slot=`${filter}-${chapter}`;
        const saved=find(slot);
        const list=choices.filter(q=>q.chapter===chapter);
        if(!list.length && !saved) return null;
        const {practiced,review}=practiceCounts(data,list);
        const action=saved?'继续刷题':practiced===list.length && filter!=='review'?'重新练习':'开始刷题';
        return <li key={chapter}>
          <button className="bank-row" onClick={()=>saved?resume(saved):start(list,slot)}>
            <span className="bank-number">{String(chapter).padStart(2,'0')}</span>
            <span className="bank-name">{name}</span>
            <span className="bank-progress">
              {filter==='fresh'||filter==='review' ? <small>{filters[filter]} {list.length} 题{saved && ` · 本轮第 ${saved.index+1} / ${saved.ids.length} 题`}</small> : <>
                <small>已练习 {practiced} / {list.length}{review>0 && `　待巩固 ${review}`}</small>
                <progress title={`已练习 ${practiced} 题，剩余 ${list.length-practiced} 题`} aria-label={`${name}已练习`} value={practiced} max={list.length}/>
              </>}
            </span>
            <span className="bank-action">{action}<ArrowRight size={16}/></span>
          </button>
        </li>;
      })}
    </ol>
    {!choices.length && !rounds.some(r=>roundSlot(r).startsWith(`${filter}-`)) && <p className="py-6">{filter==='fresh'?'所有题目都练过了。':'暂无待巩固的题目。'}</p>}
    <PaperDisclosure variant="card" className="mt-6" title="自定义练习">{children}</PaperDisclosure>
    <small>进度保存在当前浏览器；选择题自动判分，其余对照解析自评。</small>
  </>;
}
