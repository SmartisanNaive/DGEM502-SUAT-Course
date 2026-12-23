'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {MathText} from '@/components/MathText';
import {questions,names,byId,core,topicFor,duration,sample,type Question} from '@/lib/review';
import {useProgress,useClock,needsReview,assess,submitMock,type Round,type Grade} from '@/lib/progress';

export function PracticeClient(){const params=useSearchParams();return <Practice key={params.toString()} query={params.toString()}/>}
const types:Record<string,string>={choice:'选择',fill:'填空',solve:'计算 / 证明'};
function Practice({query}:{query:string}){
 const params=new URLSearchParams(query);const {data,save,ready,failed}=useProgress();const now=useClock();
 const [chapter,setChapter]=useState(params.get('chapter')||'');const [star,setStar]=useState(params.get('stars')||'');const [type,setType]=useState('');const [status,setStatus]=useState('');
 const [active,setActive]=useState(params.has('resume'));const [summary,setSummary]=useState<Round>();
 const [mock,setMock]=useState(params.has('mock'));
 const [subset,setSubset]=useState(params.get('ids')?.split(','));
 // Freeze the current round by question ID, even if the status filter changes.
 const round=active?data.round:undefined;
 const seconds=round?.deadline&&now?Math.max(0,Math.ceil((round.deadline-now)/1000)):undefined;
 const testing=!!round?.deadline&&!round.submitted&&seconds!==0;
 function update(r:Round){save({...data,round:r})}
 useEffect(()=>{if(round?.deadline&&!round.submitted&&seconds===0)save(submitMock(data,round))},[seconds,round]);
 function start(list:Question[],timed=false){
 if(!list.length)return;
 if(data.round&&!window.confirm('开始新练习将替换上次未结束的题单和草稿，已记录的评价与收藏会保留。继续吗？'))return;
 update({ids:list.map(q=>q.id),index:0,deadline:timed?Date.now()+duration:undefined,grades:{},draft:{},shown:{}});setActive(true);setSummary(undefined);window.scrollTo(0,0);
 }
 function menu(){setActive(false);setSummary(undefined);setMock(false);setSubset(undefined);window.scrollTo(0,0)}
 const filtered = questions.filter(q => {
   if (subset && !subset.includes(q.id)) return false;
   if (chapter && q.chapter !== Number(chapter)) return false;
   if (star === '4+' && q.stars < 4) return false;
   if (star === '3-' && q.stars > 3) return false;
   if (Number(star) && q.stars !== Number(star)) return false;
   if (type && q.type !== type) return false;
   if (status === '未做') return !data.grades[q.id];
   if (status === '收藏') return data.bookmarked[q.id];
   if (status === '错题') return needsReview(data.grades[q.id]);
   return !status || data.grades[q.id] === status;
 });
 if(!ready)return <main className="review-shell">读取练习记录…</main>;
 const warning=failed&&<p role="alert">本地存储不可用，离开页面可能丢失本次进度。</p>;
 if(summary){const retry=summary.ids.filter(id=>!summary.grades[id]||needsReview(summary.grades[id]));return <main className="review-shell compact">{warning}<h1>本轮回顾</h1><p>共 {summary.ids.length} 题，独立完成 {summary.ids.length-retry.length} 题，待巩固或未评价 {retry.length} 题。</p><div className="actions my-6">{retry.length>0&&<button className="primary" onClick={()=>start(retry.map(id=>byId[id]))}>重练剩余题目</button>}<button className="secondary" onClick={menu}>选择新练习</button><Link href="/">返回计划</Link></div>{summary.ids.map(id=><div className="mistake" key={id}><Link href={topicFor[id].href}>{id}　{byId[id].title} ↗</Link><small>{summary.grades[id]||'未评价'}</small></div>)}</main>}
 if(!round)return <main className="review-shell compact">{warning}<h1>专项练习</h1><p>练习记录保存在当前浏览器。选择题自动判分，填空、计算与证明题请对照解析自评。</p>
 {data.round&&<button className="secondary my-4" onClick={()=>setActive(true)}>继续上次{data.round.deadline?'自测':'练习'} · 第 {data.round.index+1} / {data.round.ids.length} 题 →</button>}
 <section className="paper mt-6"><h2>{mock?'90 分钟限时自测':subset?'本组练习':'自定义练习'}</h2>
 {mock?<><p>从每章五星题中随机抽取 1 题，共 9 题。开始后计时，离开页面也不停表。交卷或到时后可查看答案并自评。</p><button className="primary mt-4" onClick={()=>start(names.map((_,i)=>sample(core.filter(q=>q.chapter===i+1),1)[0]),true)}>开始计时</button></>:<>
 {!subset&&<div className="filters">{[
 ['章节',chapter,setChapter,names.map((name,i)=>[String(i+1),`${i+1} ${name}`])],['星级',star,setStar,[['5','五星必刷'],['4+','四星及以上'],['3-','三星及以下']]],['题型',type,setType,Object.entries(types)],['状态',status,setStatus,['未做','错题','待巩固','独立完成','已掌握','收藏'].map(v=>[v,v])]
 ].map(([label,value,set,options])=><label key={String(label)}>{String(label)}<select value={String(value)} onChange={e=>(set as (v:string)=>void)(e.target.value)}><option value="">全部</option>{(options as string[][]).map(([v,text])=><option key={v} value={v}>{text}</option>)}</select></label>)}</div>}
 {subset&&<p>{filtered.map(q=>q.id).join('　')}</p>}
 <div className="actions mt-5"><button disabled={!filtered.length} className="primary" onClick={()=>start(filtered)}>{filtered.length?`开始练习 · ${filtered.length} 题`:'没有匹配的题目'}</button><button disabled={!filtered.length} className="secondary" onClick={()=>start(sample(filtered,5))}>随机抽 {Math.min(5,filtered.length)} 题</button></div></>}
 {(subset||mock)&&<button className="mt-5" onClick={menu}>← 自定义练习</button>}</section>
 <div className="actions"><Link className="secondary" href="/practice?stars=5">五星必刷 · {core.length}</Link><Link className="secondary" href="/mistakes">错题重练</Link><Link className="secondary" href="/practice?mock=1">90 分钟自测</Link></div></main>;
 const r=round;const {ids,index}=r;const id=ids[index];const q=byId[id];const topic=topicFor[id];const draft=r.draft[id]||'';const shown=!testing&&(r.submitted||r.shown[id]);
 function go(i:number){update({...r,index:i});window.scrollTo(0,0)}
 function grade(value:Grade,answer=draft){
 const result = r.grades[id] ? value : assess(data.grades[id], value);
 save({...data,grades:{...data.grades,[id]:result},round:{...r,grades:{...r.grades,[id]:result},shown:{...r.shown,[id]:true},draft:{...r.draft,[id]:answer}}})
 }
 function answer(value:string){if(q.type==='choice'&&!testing)grade(q.answer===value?'独立完成':'不会做',value);else update({...r,draft:{...r.draft,[id]:value}})}
 function submit(){if(!confirm('交卷后不能修改答案，确定交卷吗？'))return;
 save(submitMock(data,r));window.scrollTo(0,0)}
 function finish(){if(ids.some(k=>!r.grades[k])&&!confirm('还有未评价的题，结束后将清除本轮草稿。确定结束吗？'))return;
 save({...data,round:undefined});setSummary(r);setActive(false);window.scrollTo(0,0)}
 return <main className="review-shell compact">{warning}<div className="exam-line"><button onClick={menu}>{testing?'← 返回（计时继续）':'← 暂停并返回'}</button><strong>{testing&&seconds!==undefined?`剩余 ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`:r.submitted?'已交卷 · 核对答案':'专注练习'}　{index+1} / {ids.length}</strong><button onClick={()=>save({...data,bookmarked:{...data.bookmarked,[id]:!data.bookmarked[id]}})}>{data.bookmarked[id]?'★ 已收藏':'☆ 收藏'}</button></div>
 <article className="paper question" key={id}><small>{types[q.type]}　·　{q.stars} ★　·　第 {q.chapter} 章</small><h2>{id}　{q.title}</h2><MathText text={q.prompt}/>
 {q.type==='choice'?<div className="choices">{q.options.map(o=><button disabled={!!shown} key={o.label} aria-pressed={draft===o.label} onClick={()=>answer(o.label)}>{o.label}<MathText text={o.text}/></button>)}</div>:<textarea aria-label="我的草稿" placeholder="在这里写下关键步骤或答案，也可以在纸上作答。" value={draft} readOnly={!!r.submitted} onChange={e=>answer(e.target.value)}/>}
 {!testing&&(!shown?<button className="secondary" onClick={()=>update({...r,shown:{...r.shown,[id]:true}})}>查看参考解答</button>:<section className="solution"><h3>{q.answer?`${draft?draft===q.answer?'回答正确':'回答错误':'未作答'} · 正确答案 ${q.answer}`:'参考解答'}</h3><MathText text={q.solution}/><Link className="block my-5" href={topic.href}>回看讲义 · {topic.key} {topic.title} ↗</Link>
 <div className="actions">{(['不会做','待巩固','独立完成'] as const).map(g=><button className="secondary" key={g} disabled={(g==='独立完成'&&!!q.answer&&draft!==q.answer)||r.grades[id]===g||(g==='独立完成'&&r.grades[id]==='已掌握')} aria-pressed={r.grades[id]===g||(g==='独立完成'&&r.grades[id]==='已掌握')} onClick={()=>grade(g)}>{g==='独立完成'&&r.grades[id]==='已掌握'?'已掌握':g}</button>)}</div></section>)}
 </article><div className="actions"><button className="secondary" disabled={!index} onClick={()=>go(index-1)}>上一题</button>{index<ids.length-1&&<button className="primary" onClick={()=>go(index+1)}>下一题 →</button>}<button className="secondary ml-auto" onClick={testing?submit:finish}>{testing?'交卷':'结束并回顾'}</button></div>
 <details className="mt-6"><summary>题目导航 · {testing?'已填写':'已评价'} {Object.values(testing?r.draft:r.grades).filter(Boolean).length} / {ids.length}</summary><div className="actions mt-3">{ids.map((k,i)=><button className="secondary" aria-pressed={index===i} key={k} onClick={()=>go(i)}>{k} {testing?r.draft[k]?'✓':'':r.grades[k]}</button>)}</div></details></main>
}
