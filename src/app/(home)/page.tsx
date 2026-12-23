'use client';
import Link from 'next/link';
import {useState,useEffect} from 'react';
import {ArrowRight,Clock3,BookOpen,RotateCcw,SquareRadical} from 'lucide-react';
import {plan,exam,names,core,questions,practice,topics} from '@/lib/review';
import {useClock,useProgress,completed,needsReview} from '@/lib/progress';
export default function Home(){
 const {data,failed,ready}=useProgress();const now=useClock();const current=now?exam(now):null;
 const [chosen,choose]=useState<number>();const [reading,setReading]=useState('');
 useEffect(()=>{try{setReading(localStorage.getItem('dgem502.read')||'')}catch{}},[]);
 const last=topics.find(t=>t.key===reading);
 const index=chosen??current?.index??0;const day=plan[index];
 const group=core.filter(q=>day.chapters.includes(q.chapter));const left=group.filter(q=>!completed(data,q));
 const wrong=questions.filter(q=>needsReview(data.grades[q.id]));
 const finished=current?.started && chosen===undefined;
 return <main className="review-shell">
 <div className="exam-line"><span>DGEM502　/　2026 秋季学期</span><span><Clock3 size={16}/> 12 月 28 日（周一）13:30 – 15:00 · 北京时间</span></div>
 <section className="study-sheet">
 <div className="days">{plan.map((d,i)=><button key={d.date} aria-pressed={index===i} onClick={()=>choose(i)}><small>{i===current?.index?'今天':`周${d.weekday}`}</small><strong>12.{d.date}</strong></button>)}</div>
 <div className="sheet-body"><div><p className="eyebrow">{current?.label||'数值分析期末考试'}　/　{finished?'自由复习':`第 ${index+1} 天`}</p>
 <h1>{finished?'数值分析复习记录':day.title}</h1><p>{finished?'讲义、公式和练习记录已保留，可随时回顾。':day.note}</p>
 <div className="actions mt-6">{ready&&current&&(finished||index===5?<Link className="primary" href="/formulas?quiz=1">回忆核心公式 <ArrowRight size={16}/></Link>:index===4?<Link className="primary" href="/practice?mock=1">准备限时自测 <ArrowRight size={16}/></Link>:<Link className="primary" href={practice(left.length?left:group)}>{left.length?`练习剩余 ${left.length} 道五星题`:'再练本组五星题'} <ArrowRight size={16}/></Link>)}
 {day.chapters.map(c=><Link className="secondary" key={c} href={`/docs/ch0${c}`}>第 {c} 章讲义</Link>)}{!day.chapters.length&&<Link className="secondary" href="/mistakes">回看错题</Link>}</div></div>
 <aside><h2>{data.round||last?'接着上次复习':'复习进度'}</h2>{data.round&&<Link href="/practice?resume=1">{data.round.deadline?'限时自测':'继续练习'} · 第 {data.round.index+1} / {data.round.ids.length} 题 →</Link>}{last&&<Link href={last.href}><BookOpen size={16}/> {last.key} {last.title}</Link>}<Link href="/practice?stars=5">☆ 五星题已完成 {core.filter(q=>completed(data,q)).length} / {core.length}</Link><Link href="/mistakes"><RotateCcw size={16}/> 待订正与巩固 · {wrong.length} 题</Link><Link href="/formulas"><SquareRadical size={16}/> 公式速查与默写</Link></aside></div>
 </section>
 {failed&&<p role="alert">浏览器无法读取本地记录。</p>}
 <div className="section-heading"><h2>按章复习</h2><Link href="/practice">自定义练习 →</Link></div>
 {names.map((name,i)=>{const set=questions.filter(q=>q.chapter===i+1);return <div key={name} className="chapter-row"><Link href={`/docs/ch0${i+1}`}><span>0{i+1}</span>{name}</Link><small>已完成 {set.filter(q=>completed(data,q)).length} / {set.length}</small><Link href={`/formulas?chapter=${i+1}`}>公式</Link><Link href={`/practice?chapter=${i+1}`}>练习 →</Link></div>})}
 </main>
}
