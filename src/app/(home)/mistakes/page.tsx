'use client';
import Link from 'next/link';
import {useState} from 'react';
import {questions,topics,practice} from '@/lib/review';
import {useProgress,needsReview} from '@/lib/progress';
export default function Mistakes(){
 const {data,ready,failed}=useProgress();const [mode,set]=useState('待复习');
 const list=questions.filter(q=>mode==='收藏'?data.bookmarked[q.id]:mode==='待复习'?needsReview(data.grades[q.id]):data.grades[q.id]===mode);
 return <main className="review-shell compact"><h1>错题本</h1><p>按知识点订正。独立完成后，本题会移出待复习列表。</p>
 <div className="actions my-6">{['待复习','不会做','待巩固','收藏'].map(m=><button className="secondary" key={m} aria-pressed={mode===m} onClick={()=>set(m)}>{m}</button>)}{list.length>0&&<Link className="primary" href={practice(list)}>重练 {list.length} 题</Link>}</div>
 {failed&&<p>无法读取本地记录</p>}{ready&&!list.length&&<div className="paper">这里暂时没有题目。<Link href="/practice">去专项练习 →</Link></div>}
 {topics.map(t=>{const items=list.filter(q=>t.ids.includes(q.id));return items.length>0&&<section className="paper" key={t.key}><div className="section-heading"><Link href={t.href}>{t.key} {t.title} ↗</Link><Link href={practice(items)}>整组重练 →</Link></div>{items.map(q=><Link className="mistake" key={q.id} href={practice([q])}>{q.id}　{q.title}<small>{data.grades[q.id]||'未练习'}</small></Link>)}</section>})}</main>
}
