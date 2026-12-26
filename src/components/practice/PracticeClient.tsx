'use client';
import {useEffect,useState,useRef} from 'react';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {MathText} from '@/components/MathText';
import {StudyAvatar, type StudyMood} from '@/components/StudyAvatar';
import {PaperSelect} from '@/components/ui/PaperSelect';
import {PaperDisclosure} from '@/components/ui/PaperDisclosure';
import {Spoiler} from '@/components/ui/SpoilerText';
import {questions,names,byId,core,topicFor,duration,sample,type Question} from '@/lib/review';
import {ChapterBank,roundName} from './ChapterBank';
import {activateRound,finishRound,roundSlot,savedRounds,useProgress,useClock,needsReview,assess,submitMock,type Round,type Grade} from '@/lib/progress';

function moodForGrade(grade?: Grade): StudyMood {
  if (grade === '已掌握') return 'mastered';
  if (grade === '独立完成') return 'correct';
  if (grade === '待巩固') return 'review';
  if (grade === '不会做') return 'wrong';
  return 'idle';
}

export function PracticeClient(){
  const query=useSearchParams().toString();
  const progress=useProgress();
  if(!progress.ready) return <main className="review-shell">读取练习记录…</main>;
  return <Practice key={query} query={query} progress={progress}/>;
}
const types:Record<string,string>={choice:'选择',fill:'填空',solve:'计算 / 证明'};
function Practice({query,progress}:{query:string;progress:ReturnType<typeof useProgress>}){
 const params=new URLSearchParams(query);
 const {data,save,failed}=progress;
 const now=useClock();
 const [chapter,setChapter]=useState(params.get('chapter')||'');
 const [star,setStar]=useState(params.get('stars')||'');
 const [type,setType]=useState('');
 const [status,setStatus]=useState('');
 const [summary,setSummary]=useState<Round>();
 const mock=params.has('mock');
 const subset=params.get('ids')?.split(',');
 const rounds=savedRounds(data);
 const find=(slot:string)=>rounds.find(r=>roundSlot(r)===slot);
 const linkedChapter=Number(params.get('chapter'));
 const linkedStars=params.get('stars');
 const direct=!subset && !mock && !params.has('session') && (!linkedStars || linkedStars==='5') && names[linkedChapter-1];
 const target=params.get('session') || (direct?`${linkedStars?'stars':'chapter'}-${linkedChapter}`:
   params.has('resume') && data.round?roundSlot(data.round):mock && find('mock')?'mock':'');
 const round=target && data.round && roundSlot(data.round)===target ? data.round : undefined;
 const activeViewKey = round ? `${roundSlot(round)}:${round.index}:${round.ids[round.index]}` : '';
 const [solutionRevealed, setSolutionRevealed] = useState(false);
 useEffect(() => {
   setSolutionRevealed(false);
 }, [activeViewKey]);
 const seconds=round?.deadline&&now?Math.max(0,Math.ceil((round.deadline-now)/1000)):undefined;
 const testing=!!round?.deadline&&!round.submitted;
 function update(r:Round){save({...data,round:r})}
 useEffect(()=>{if(round?.deadline&&!round.submitted&&seconds===0)save(submitMock(data,round))},[seconds,round]);

 function resume(r:Round){
   save(activateRound(data,r));
   setSummary(undefined);
   window.history.pushState(null,'',`/practice?session=${roundSlot(r)}`);
   window.scrollTo(0,0);
 }
 function start(list:Question[],slot='custom'){
   const saved=find(slot);
   if(saved && slot!=='custom') return resume(saved);
   if(!list.length)return;
   if(saved && !window.confirm('将覆盖上次自定义练习的进度，是否继续？'))return;
   resume(makeRound(list,slot));
 }
 function makeRound(list:Question[],slot:string):Round {
   return {slot,ids:list.map(q=>q.id),index:0,deadline:slot==='mock'?Date.now()+duration:undefined,grades:{},draft:{},shown:{}};
 }
 function menu(){
   setSummary(undefined);
   window.history.replaceState(null,'','/practice');
   window.scrollTo(0,0);
 }
 // Enter a chapter from the lecture, or restore a paused round on browser navigation.
 const entered=useRef(false);
 useEffect(()=>{
   if(entered.current || !target) return;
   entered.current=true;
   if(round) return;
   const saved=find(target);
   if(saved) save(activateRound(data,saved));
   else if(direct){
     const list=(linkedStars?core:questions).filter(q=>q.chapter===linkedChapter);
     if(list.length) save(activateRound(data,makeRound(list,target)));
   }
 },[target]);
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
 const warning=failed&&<p role="alert">本地存储不可用，离开页面可能丢失本次进度。</p>;
 if(summary){
   const retry=summary.ids.filter(id=>!summary.grades[id]||needsReview(summary.grades[id]));
   const slot=roundSlot(summary);
   const number=slot.startsWith('chapter-')?Number(slot.split('-')[1]):0;
   return <main className="review-shell compact">{warning}
     <div className="flex items-center gap-4">
       <StudyAvatar mood={retry.length===0?'allDone':'idle'} triggerKey={summary.ids.join(',')} size={54} ariaLabel={retry.length===0?'本轮全部独立完成':'本轮回顾'}/>
       <div><h1>本轮回顾</h1><p>{roundName(summary)} · 共 {summary.ids.length} 题，独立完成 {summary.ids.length-retry.length} 题，待巩固或未评价 {retry.length} 题。</p></div>
     </div>
     <div className="actions my-6">
       {retry.length>0&&<button className="primary" onClick={()=>start(retry.map(id=>byId[id]))}>重练剩余题目</button>}
       {!!number && <button className="secondary" onClick={()=>start(summary.ids.map(id=>byId[id]),slot)}>重刷本章</button>}
       {!!number && number<names.length && <button className="primary" onClick={()=>start(questions.filter(q=>q.chapter===number+1),`chapter-${number+1}`)}>下一章 · {names[number]} →</button>}
       <button className="secondary" onClick={menu}>返回题库</button><Link href="/">返回计划</Link>
     </div>
     {summary.ids.map(id=><div className="mistake" key={id}><Link href={topicFor[id].href}>{id}　{byId[id].title} ↗</Link><small>{summary.grades[id]||'未评价'}</small></div>)}
   </main>;
 }
 if(!round){
   const chapterOptions=[
     {value:'',label:'全部章节'},
     ...names.map((name,i)=>({value:String(i+1),label:`${String(i+1).padStart(2,'0')} · ${name}`})),
   ];
   const chipGroups:[string,string,(v:string)=>void,[string,string][]][]=[
     ['星级',star,setStar,[['','全部'],['5','五星必刷'],['4+','四星及以上'],['3-','三星及以下']]],
     ['题型',type,setType,[['','全部'],...Object.entries(types)]],
     ['状态',status,setStatus,[['','全部'],...(['未做','错题','待巩固','独立完成','已掌握','收藏'].map(v=>[v,v] as [string,string]))]],
   ];
   const hasFilter=Boolean(chapter||star||type||status);
   const form=<>
 {!subset&&<div className="filters">
   <div className="filter-row">
     <span className="filter-label" id="filter-chapter-label">章节</span>
     <div className="filter-chapter-bar">
       <PaperSelect
         ariaLabel="按章节筛选"
         value={chapter}
         onChange={setChapter}
         options={chapterOptions}
       />
       {hasFilter&&<button type="button" className="filter-reset" onClick={()=>{setChapter('');setStar('');setType('');setStatus('')}}>重置筛选</button>}
     </div>
   </div>
   {chipGroups.map(([label,value,set,options])=>(
     <div className="filter-row" key={label}>
       <span className="filter-label">{label}</span>
       <div className="filter-chips" role="group" aria-label={`按${label}筛选`}>
         {options.map(([v,text])=>(
           <button
             key={v||'all'}
             type="button"
             className="filter-chip"
             aria-pressed={value===v}
             onClick={()=>set(v)}
           >{text}</button>
         ))}
       </div>
     </div>
   ))}
 </div>}
 {subset&&<p>{filtered.map(q=>q.id).join('　')}</p>}
 <div className="actions mt-5"><button disabled={!filtered.length} className="primary" onClick={()=>start(filtered)}>{filtered.length?`开始练习 · ${filtered.length} 题`:'没有匹配的题目'}</button><button disabled={!filtered.length} className="secondary" onClick={()=>start(sample(filtered,5))}>随机抽 {Math.min(5,filtered.length)} 题</button></div>
   </>;
   if(mock || subset || params.has('stars') || params.has('chapter')) return <main className="review-shell compact">
     {warning}<button onClick={menu}>← 返回题库</button>
     <section className="paper mt-6"><h2>{mock?'90 分钟限时自测':subset?'本组练习':'自定义练习'}</h2>
     {mock?<><p>从每章五星题中随机抽取 1 题，共 9 题。开始后计时，离开页面也不停表。交卷或到时后可查看答案并自评。</p>
       <button className="primary mt-4" onClick={()=>start(names.map((_,i)=>sample(core.filter(q=>q.chapter===i+1),1)[0]),'mock')}>开始计时</button></>:form}
     </section></main>;
   return <main className="review-shell bank">{warning}<ChapterBank data={data} start={start} resume={resume}>{form}</ChapterBank></main>;
 }
  const r = round;
  const { ids, index } = r;
  const id = ids[index];
  const q = byId[id];
  const topic = topicFor[id];
  const draft = r.draft[id] || '';
  const shown = !testing && (r.submitted || r.shown[id]);

  function go(i: number) {
    setSolutionRevealed(false);
    update({ ...r, index: i });
    window.scrollTo(0, 0);
  }
  function grade(value: Grade, answer = draft) {
    setSolutionRevealed(true);
    const result = r.grades[id] ? value : assess(data.grades[id], value);
    save({
      ...data,
      grades: { ...data.grades, [id]: result },
      round: {
        ...r,
        grades: { ...r.grades, [id]: result },
        shown: { ...r.shown, [id]: true },
        draft: { ...r.draft, [id]: answer },
      },
    });
  }
  function answer(value: string) {
    if (q.type === 'choice' && !testing) {
      grade(q.answer === value ? '独立完成' : '不会做', value);
    } else {
      update({ ...r, draft: { ...r.draft, [id]: value } });
    }
  }
  function submit() {
    if (!confirm('交卷后不能修改答案，确定交卷吗？')) return;
    save(submitMock(data, r));
    window.scrollTo(0, 0);
  }
  function finish() {
    if (ids.some(k => !r.grades[k]) && !confirm('还有未评价的题，确定结束本轮练习吗？')) return;
    save(finishRound(data));
    setSummary(r);
    window.scrollTo(0, 0);
  }

  return (
    <main className="review-shell compact">
      {warning}
      <div className="exam-line">
        <button onClick={menu}>{testing ? '← 返回（计时继续）' : '← 返回题库'}</button>
        <strong>
          {testing && seconds !== undefined
            ? `剩余 ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
            : r.submitted
              ? '已交卷 · 核对答案'
              : roundName(r)}
          　{index + 1} / {ids.length}
        </strong>
        <button onClick={() => save({ ...data, bookmarked: { ...data.bookmarked, [id]: !data.bookmarked[id] } })}>
          {data.bookmarked[id] ? '★ 已收藏' : '☆ 收藏'}
        </button>
      </div>

      <article className="paper question" key={id}>
        <small>{types[q.type]}　·　{q.stars} ★　·　第 {q.chapter} 章</small>
        <h2>{id}　{q.title}</h2>
        <MathText text={q.prompt} />
        {q.type === 'choice' ? (
          <div className="choices">
            {q.options.map(o => (
              <button
                disabled={!!shown}
                key={o.label}
                aria-pressed={draft === o.label}
                onClick={() => answer(o.label)}
              >
                {o.label}
                <MathText text={o.text} />
              </button>
            ))}
          </div>
        ) : testing ? (
          <div className="my-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="secondary"
              aria-pressed={Boolean(draft)}
              onClick={() => answer(draft ? '' : 'done')}
            >
              {draft ? '✓ 已在草稿纸上作答' : '标记为已作答'}
            </button>
            <small>限时自测请先在草稿纸上演算，交卷后核对参考解答。</small>
          </div>
        ) : null}

        {!testing && (!shown || !q.answer) && (
          <PaperDisclosure className="my-3" title="查看提示">
            本题考查「{topic.title}」。<Link href={topic.href}>回看相关讲义 ↗</Link>
          </PaperDisclosure>
        )}

        {!testing && (q.answer && !shown ? (
          <button className="secondary" onClick={() => update({ ...r, shown: { ...r.shown, [id]: true } })}>
            查看参考解答
          </button>
        ) : (
          <section className="solution">
            <div className="mb-3 flex items-center gap-3">
              <StudyAvatar
                mood={moodForGrade(r.grades[id])}
                triggerKey={`${id}:${r.grades[id] || ((q.answer ? shown : solutionRevealed) ? 'shown' : 'hidden')}`}
                size={36}
                ariaLabel={r.grades[id] || '参考解答'}
              />
              <h3 className="!mb-0">
                {q.answer
                  ? `${draft ? (draft === q.answer ? '回答正确' : '回答错误') : '未作答'} · 正确答案 ${q.answer}`
                  : (
                    <>
                      参考解答
                      {!solutionRevealed && <small className="ml-2 text-xs font-normal">点击文字揭晓</small>}
                    </>
                  )}
              </h3>
            </div>
            {q.answer ? (
              <MathText text={q.solution} />
            ) : (
              <Spoiler
                key={`${id}:${index}`}
                block
                revealed={solutionRevealed}
                label="参考解答已隐藏，点击揭晓"
                onRevealedChange={setSolutionRevealed}
              >
                <MathText text={q.solution} />
              </Spoiler>
            )}
            <Link className="mt-4 mb-5 block" href={topic.href}>
              回看讲义 · {topic.key} {topic.title} ↗
            </Link>
            <div className="actions">
              {(['不会做', '待巩固', '独立完成'] as const).map(g => {
                const mastered = g === '独立完成' && r.grades[id] === '已掌握';
                const active = r.grades[id] === g || mastered;
                return (
                  <button
                    className="secondary"
                    key={g}
                    disabled={(g === '独立完成' && !!q.answer && draft !== q.answer) || active}
                    aria-pressed={active}
                    onClick={() => grade(g)}
                  >
                    {mastered ? '已掌握' : g}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </article>

      <div className="actions">
        <button className="secondary" disabled={!index} onClick={() => go(index - 1)}>上一题</button>
        {index < ids.length - 1 && (
          <button className="primary" onClick={() => go(index + 1)}>下一题 →</button>
        )}
        <button
          className={index === ids.length - 1 ? 'primary ml-auto' : 'secondary ml-auto'}
          onClick={testing ? submit : finish}
        >
          {testing ? '交卷' : '结束并回顾'}
        </button>
      </div>

      <PaperDisclosure
        variant="card"
        className="answer-sheet"
        title={`答题卡 · ${testing ? '已作答' : '已评价'} ${ids.filter(k => (testing ? r.draft[k] : r.grades[k])).length} / ${ids.length}`}
      >
        <div className="actions">
          {ids.map((k, i) => {
            const g = r.grades[k];
            const state = testing
              ? r.draft[k] ? '已作答' : '未答'
              : g
                ? needsReview(g) ? '待巩固' : '正确'
                : '未做';
            const mark =
              state === '正确' || state === '已作答'
                ? ' ✓'
                : state === '待巩固'
                  ? ' !'
                  : '';
            return (
              <button
                key={k}
                data-state={state}
                aria-current={index === i ? 'step' : undefined}
                title={`${k} ${byId[k].title} · ${state}`}
                aria-label={`第 ${i + 1} 题 ${state}`}
                onClick={() => go(i)}
              >
                {i + 1}{mark}
              </button>
            );
          })}
        </div>
        <small>{testing ? '✓ 已作答' : '✓ 独立完成　! 待巩固'}</small>
      </PaperDisclosure>
    </main>
  );
}
