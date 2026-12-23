'use client';
import {useEffect} from 'react';
import Link from 'next/link';
import {core,questions,topics} from '@/lib/review';
export function ChapterReview({chapter}:{chapter:number}){
 useEffect(()=>{if(!chapter)return;const list=topics.filter(t=>t.chapter===chapter);function remember(){const active=list.filter(t=>(document.getElementById(t.anchor)?.getBoundingClientRect().top??Infinity)<160).pop()||list[0];try{if(active)localStorage.setItem('dgem502.read',active.key)}catch{}}
 remember();window.addEventListener('scroll',remember,{passive:true});return ()=>window.removeEventListener('scroll',remember)},[chapter]);
 if(!chapter)return <p>共 {questions.length} 题 · {[5,4,3,2,1].map(n=>`${n}★ ${questions.filter(q=>q.stars===n).length} 题`).join('　')}</p>;
 const list=topics.filter(t=>t.chapter===chapter);
 return <section className="chapter-tools not-prose"><div className="actions"><Link className="primary" href={`/practice?chapter=${chapter}&stars=5`}>练本章 {core.filter(q=>q.chapter===chapter).length} 道五星题</Link><Link className="secondary" href={`/formulas?chapter=${chapter}`}>核心公式</Link><Link className="secondary" href={list[list.length-1].href}>考前速览 ↓</Link></div>
 <details><summary>按知识点选题</summary>{list.filter(t=>t.ids.length).map(t=><div className="mistake" key={t.key}><Link href={t.href}>{t.key} {t.title}</Link><Link href={`/practice?ids=${t.ids.join(',')}`}>练 {t.ids.length} 题 →</Link></div>)}</details></section>
}
