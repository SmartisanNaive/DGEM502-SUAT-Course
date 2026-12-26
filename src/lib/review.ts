import questions from '@/data/questions.json';
import sections from '@/data/sections.json';
export {questions, sections};
export type Question = (typeof questions)[number];
export const names = ['误差与算法稳定性','插值法','函数逼近与正交多项式','数值积分与数值微分','线性方程组直接解法','线性方程组迭代解法','非线性方程求根','特征值','常微分方程初值问题'];
export const byId = Object.fromEntries(questions.map(q=>[q.id,q]));
export const topics = sections.flatMap((list,i)=>list.map((s,j)=>({...s,chapter:i+1,key:`${i+1}.${j+1}`,href:`/docs/ch0${i+1}#${s.anchor}`})));
export const topicFor = Object.fromEntries(topics.flatMap(t=>t.ids.map(id=>[id,t] as const)));
export const core = questions.filter(q=>q.stars===5);
export const plan = [
 {date:'23', weekday:'三',title:'误差与有效数字',chapters:[1],note:'先做误差传播和消去误差，再用秦九韶算法算一道多项式。'},
 {date:'24', weekday:'四',title:'插值、逼近与求积',chapters:[2,3,4],note:'上午列差商表、写正规方程。下午练代数精度和求积余项。'},
 {date:'25', weekday:'五',title:'线性方程组',chapters:[5,6],note:'先手算 LU 分解和追赶法，再写出迭代矩阵，用谱半径判断收敛。'},
 {date:'26', weekday:'六',title:'求根、特征值与初值问题',chapters:[7,8,9],note:'比较二分法和 Newton 法，复习谱半径，最后手算改进 Euler 的预测和校正。'},
 {date:'27', weekday:'日',title:'90 分钟限时自测',chapters:[],note:'建议 13:30 开始，每章随机抽一道五星题。交卷后核对解答，晚上只重做错题。'},
 {date:'28', weekday:'一',title:'考前回忆与订正',chapters:[],note:'上午默写关键公式，回看错题的第一步。提前留出午餐和前往考场的时间。'},
];
export const examWindowStart=Date.parse('2026-12-23T00:00:00+08:00');
export const examStart=Date.parse('2026-12-28T13:30:00+08:00');
export const duration=90*60000;
const timelineDates=[
 {label:'12.23',time:examWindowStart,showLabel:true},
 {label:'12.24',time:Date.parse('2026-12-24T00:00:00+08:00'),showLabel:true},
 {label:'12.25',time:Date.parse('2026-12-25T00:00:00+08:00'),showLabel:true},
 {label:'12.26',time:Date.parse('2026-12-26T00:00:00+08:00'),showLabel:true},
 {label:'12.27',time:Date.parse('2026-12-27T00:00:00+08:00'),showLabel:true},
 {label:'12.28',time:Date.parse('2026-12-28T00:00:00+08:00'),showLabel:false},
 {label:'12.28 13:30',time:examStart,showLabel:true},
];
export function examTimeline(now:number){
 const span=examStart-examWindowStart;
 const progress=Math.max(0,Math.min(1,(now-examWindowStart)/span));
 const status=now<examStart?'upcoming':now<examStart+duration?'running':'ended';
 return {
  progress,
  percent:Math.round(progress*1000)/10,
  status,
  milestones:timelineDates.map(m=>({...m,position:((m.time-examWindowStart)/span)*100,passed:now>=m.time})),
 };
}
export function exam(now:number){
 const diff=examStart-now;
 const index=Math.max(0,Math.min(5,Math.floor((now-examWindowStart)/86400000)));
 const minutes=Math.ceil(diff/60000);
 return {index,started:diff<=0,label:diff<=-duration?'考试已结束':diff<=0?'考试进行中':`距开考 ${minutes>=1440?Math.floor(minutes/1440)+' 天 ':''}${Math.floor(minutes/60)%24} 小时 ${minutes%60} 分`};
}
export function practice(group:Question[]){return `/practice?ids=${group.map(q=>q.id).join(',')}`}
export function sample(group:Question[],n:number){const pool=[...group];return Array.from({length:Math.min(n,pool.length)},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);}
