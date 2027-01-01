// World 2027, Ember: what today is made of, and reading a day out of one sentence. No screens in here.
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'].map(n=>({n,s:n.slice(0,3)}));
const AREA={body:'Body',mind:'Mind',work:'Work',people:'People'},XTRA={task:10,set:2,supp:2,read:5,touch:10,journal:10,book:100};
const sumsX=(R,t)=>{const q=sums(R,t),n=(c,f=()=>1)=>Object.values(R[c]).filter(f).length,L=c=>Object.entries(R[c]).map(([id,d])=>({...d,id})),ord=(a,b)=>num(a.order)-num(b.order);
 q.xp+=n('tasks',x=>D8.ok(x.done))*XTRA.task+Object.values(R.setlog).reduce((a,x)=>a+num(x.n),0)*XTRA.set+n('supplog')*XTRA.supp+n('readlog')*XTRA.read+n('touch')*XTRA.touch+n('journal',x=>x.text)*XTRA.journal+n('books',x=>D8.ok(x.done))*XTRA.book;
 q.level=1+Math.floor(q.xp/RULES.perLevel);q.into=q.xp%RULES.perLevel;
 for(const c of['tasks','moves','supps','books','people'])q[c]=L(c).sort(ord);
 q.day=R.days[t]||{};q.goalMl=num(R.settings.main?.water)||2000;
 for(const p of q.people){const ds=Object.values(R.touch).filter(x=>x.who==p.id&&D8.ok(x.day)).sort((a,b)=>a.day<b.day?1:-1);p.last=ds[0];p.now=R.touch[p.id+'_'+t];p.gap=ds[0]?D8.gap(ds[0].day,t):null;p.due=!p.now&&(p.gap==null||p.gap>=(Number(p.every)||14));p.next=D8.ok(p.bday)?nextDate(p.bday,t):''}
 q.routines=[...new Set(q.moves.map(m=>m.routine).filter(Boolean))];
 for(const m of q.moves){m.sets=num(m.sets)||3;m.did=Math.min(m.sets,num(R.setlog[m.id+'_'+t]?.n))}
 q.plan=q.moves.filter(m=>m.routine==q.day.routine);
 for(const s of q.supps)s.on=!!R.supplog[s.id+'_'+t];
 q.reading=q.books.filter(b=>!D8.ok(b.done));
 q.parts=today(R,q);q.pct=mean(Object.values(q.parts).flat());return q};
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function nextDate(b,t){const md=b.slice(5),y=+t.slice(0,4),mk=Y=>{const[m,d]=md.split('-').map(Number);return D8.ymd(new Date(Y,m-1,d,12))};return mk(y)>=t?mk(y):mk(y+1)}
// every thing that counts today is a number from 0 to 1, filed under one of four areas
function today(R,q){const t=q.today,P={body:[],mind:[],work:[],people:[]},put=(a,v)=>(P[a]||P.mind).push(v),hit=(x,d)=>x.done==t?1:!D8.ok(x.done)&&D8.ok(d)&&d<=t?0:null,add=(a,v)=>v!=null&&put(a,v);
 q.tasks.forEach(x=>add(x.area||'mind',hit(x,x.day)));q.jobs.forEach(x=>add('work',hit(x,x.star?t:x.due)));q.steps.forEach(x=>x.auto||add('work',hit(x,x.star?t:'')));q.life.forEach(x=>add(x.kind=='birthday'?'people':'mind',hit(x,x.star?t:x.when)));
 // a three-times-a-week habit only counts on a day it was done, or when there are no spare days left
 const mo=D8.monday(t),left=7-D8.gap(mo,t);q.habits.filter(x=>!D8.ok(x.to)).forEach(x=>{const on=q.ticked(x.id,t),need=num(x.per)-q.week(x.id,mo);if(on||need>=left)put(x.area||'mind',on?1:0)});
 q.supps.forEach(x=>put('body',x.on?1:0));if(q.plan.length)put('body',q.plan.reduce((a,m)=>a+m.did,0)/q.plan.reduce((a,m)=>a+m.sets,0));if(Object.values(R.days).some(d=>num(d.water)>0))put('body',Math.min(1,num(q.day.water)/q.goalMl));
 if(q.reading.length||q.books.some(b=>b.done==t))put('mind',q.books.some(b=>R.readlog[b.id+'_'+t])?1:0);if(Object.keys(R.journal).length)put('mind',R.journal[t]?.text?1:0);
 q.people.forEach(p=>{if(p.now)put('people',1);else if(p.due)put('people',0)});return P}
// "Deck by 9, gym at 6 and dinner with Dad at 7:30" becomes three to-dos
const WD=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
function readDay(text,t){const TM=/\b(?:(?:at|by|@|around|from)\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)\b|\b(?:at|by|@|around|from)\s*(\d{1,2})(?:[:.](\d{2}))?\b|\b(\d{1,2}):(\d{2})\b|\b(?:at\s+)?(noon|midday)\b/i,out=[];let d=t;
 const parts=String(text).split(/[;\n]+|,(?!\d)|\.\s+|\b(?:and\s+)?then\b/i).flatMap(s=>{const r=[];let rest=s;for(;;){const m=[...rest.matchAll(/\s(?:and|&)\s/gi)].find(m=>TM.test(rest.slice(0,m.index))&&TM.test(rest.slice(m.index+m[0].length)));if(!m)break;r.push(rest.slice(0,m.index));rest=rest.slice(m.index+m[0].length)}return[...r,rest]});
 for(let s of parts){s=s.trim().replace(/^and\s+/i,'');if(!s)continue;const late=/\b(tonight|evening|dinner|drinks|cinema|film|party)\b/i.test(s);
  const dm=s.match(/\b(?:on\s+)?(today|tomorrow|(?:next\s+)?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday))\b/i);if(dm){const w=dm[1].toLowerCase();if(w=='today')d=t;else if(w=='tomorrow')d=D8.add(t,1);else{const nx=/^next/.test(w),i=WD.indexOf(w.replace(/^next\s+/,'')),g=(i-D8.of(t).getDay()+7)%7;d=D8.add(t,g+(nx&&D8.monday(D8.add(t,g))==D8.monday(t)?7:0))}s=s.replace(dm[0],' ')}
  let time='';const m=s.match(TM);if(m){let hr=m[8]?12:+(m[1]??m[4]??m[6]),mi=+(m[2]??m[5]??m[7]??0),ap=(m[3]||'').toLowerCase();if(ap=='pm'&&hr<12)hr+=12;else if(ap=='am'&&hr==12)hr=0;else if(!ap&&m[4]&&hr<12&&(hr<7||late))hr+=12;if(hr<24&&mi<60){time=D8.pad(hr)+':'+D8.pad(mi);s=s.replace(m[0],' ')}}
  s=s.replace(/\btonight\b/i,' ').replace(/\s+/g,' ').replace(/^(?:i\s+(?:need|have|want)\s+to|i'?ll|i'?m going to)\s+/i,'').replace(/\s+(?:at|by|on)$/i,'').trim();if(!s)continue;
  out.push({title:(s[0].toUpperCase()+s.slice(1)).slice(0,200),day:d,time,area:guess(s),done:''})}return out.slice(0,20)}
const guess=s=>/\b(gym|run|walk|swim|yoga|stretch|workout|train|sleep|bed|doctor|dentist|physio|push day|pull day|leg day|cycle|cook|water|vitamins?)\b/i.test(s)?'body':/\b(call|ring|text|visit|dinner|lunch|coffee|drinks|birthday|mum|mam|mom|dad|party|meet up|date night)\b/i.test(s)?'people':/\b(email|invoice|deck|proposal|client|edit|deliver|meeting|send|finish|shoot|export|render|draft|report|quote|work|upload|post|thumbnail)\b/i.test(s)?'work':'mind';
if(typeof module!='undefined')module.exports={sumsX,readDay,nextDate,guess};
