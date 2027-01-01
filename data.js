// World 2027, Ember: saved records and the sums made from them. No screens in here, so it can be tested alone.
const RULES={job:50,step:60,habit:10,life:30,invoice:20,perLevel:500,slots:{w:5,g:4,h:6,l:3}};
const COLS=['jobs','invoices','goals','steps','habits','habitlog','life','reviews','settings','tasks','moves','setlog','supps','supplog','books','readlog','people','touch','journal','days'];
const D8={
 pad:n=>String(n).padStart(2,'0'),
 ymd:d=>`${d.getFullYear()}-${D8.pad(d.getMonth()+1)}-${D8.pad(d.getDate())}`,           // local day, never UTC
 of:s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)},                // noon, so clock changes can't shift the day
 ok:s=>typeof s=='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&D8.ymd(D8.of(s))==s,
 add:(s,n)=>{const d=D8.of(s);d.setDate(d.getDate()+n);return D8.ymd(d)},
 monday:s=>D8.add(s,-((D8.of(s).getDay()+6)%7)),
 month:s=>s<'2027-01-01'?0:s>'2027-12-31'?11:+s.slice(5,7)-1,                              // early ticks count for January
 days:m=>new Date(2027,m+1,0).getDate(),
 first:m=>`2027-${D8.pad(m+1)}-01`,
 gap:(a,b)=>Math.round((D8.of(b)-D8.of(a))/864e5),
 week:s=>{const t=D8.of(D8.add(D8.monday(s),3)),y=t.getFullYear();return`${y}-W${D8.pad(1+Math.floor(D8.gap(`${y}-01-01`,D8.ymd(t))/7))}`},
 say:(s,o={weekday:'short',day:'numeric',month:'short'})=>D8.of(s).toLocaleDateString('en-IE',o).replace(',','')
};
const num=x=>typeof x=='number'&&isFinite(x)?x:0;
// everything the screens need, worked out from the raw records and today's date
function sums(R,today){
 const L=c=>Object.entries(R[c]||{}).map(([id,d])=>({...d,id})),done=x=>D8.ok(x.done),jobs=L('jobs'),steps=L('steps'),life=L('life'),habits=L('habits'),log=L('habitlog').filter(x=>D8.ok(x.day)),inv=L('invoices');
 const paid=inv.filter(x=>D8.ok(x.paid)&&x.paid<='2027-12-31').sort((a,b)=>a.paid<b.paid?-1:1);let run=0;const cum=paid.map(x=>[x.paid,run+=num(x.amount)]);
 for(const s of steps)if(num(s.amount)>0){const h=cum.find(c=>c[1]>=s.amount);s.auto=true;s.done=h?h[0]:''}          // income steps tick themselves
 const mon=()=>Array(12).fill(0),W=mon(),G=mon(),F=mon(),T=mon();jobs.filter(done).forEach(x=>W[D8.month(x.done)]++);steps.filter(done).forEach(x=>G[D8.month(x.done)]++);life.filter(done).forEach(x=>F[D8.month(x.done)]++);log.forEach(x=>T[D8.month(x.day)]++);
 // a habit added after the 7th counts towards the next month's total, so adding one never dims a light
 const aim=mon().map((_,m)=>{const a=D8.first(m),lim=D8.first(m).slice(0,8)+'07',act=habits.filter(h=>!(D8.ok(h.to)&&h.to<a)),on=act.filter(h=>!D8.ok(h.from)||h.from<=lim),use=on.length?on:act;return Math.max(1,Math.round(use.reduce((s,h)=>s+num(h.per),0)*D8.days(m)/7))});
 const S=RULES.slots,H=T.map((t,m)=>Math.min(S.h,Math.floor(S.h*t/aim[m]+1e-9))),lights=W.map((w,m)=>[Math.min(S.w,w),Math.min(S.g,G[m]),H[m],Math.min(S.l,F[m])]),n=a=>a.reduce((x,y)=>x+y,0);
 const xp=n(W)*RULES.job+n(G)*RULES.step+log.length*RULES.habit+n(F)*RULES.life+paid.length*RULES.invoice;
 const months=mon();paid.forEach(x=>months[D8.month(x.paid)]+=num(x.amount));const open=inv.filter(x=>!D8.ok(x.paid)),late=open.filter(x=>D8.ok(x.due)&&x.due<today),target=num(R.settings?.main?.target);
 const m=D8.month(today),ticks=new Set(log.map(x=>x.habit+'_'+x.day));
 return{today,m,jobs,steps,life,habits,invoices:inv,goals:L('goals').sort((a,b)=>num(a.order)-num(b.order)),raw:{W,G,T,F},aim,lights,xp,level:1+Math.floor(xp/RULES.perLevel),into:xp%RULES.perLevel,
  nextHabit:H[m]>=S.h?0:Math.max(1,Math.ceil((H[m]+1)*aim[m]/S.h-1e-9)-T[m]),
  money:{paid:run,months,open:n(open.map(x=>num(x.amount))),late:n(late.map(x=>num(x.amount))),lateN:late.length,openN:open.length,target,pace:target*Math.min(365,Math.max(0,D8.gap('2027-01-01',today)+1))/365},
  ticked:(h,d)=>ticks.has(h+'_'+d),week:(h,mo)=>{let c=0;for(let i=0;i<7;i++)c+=ticks.has(h+'_'+D8.add(mo,i));return c}};
}
// whole weeks in a row that hit the target. This week helps once it's hit, and never breaks the run while it's still going
function streak(q,h){const per=num(h.per)||1;let mo=D8.monday(q.today),c=q.week(h.id,mo)>=per?1:0;for(let i=0;i<60;i++){mo=D8.add(mo,-7);if(q.week(h.id,mo)>=per)c++;else break}return c}
const goalOf=(q,g)=>{const s=q.steps.filter(x=>x.goal==g.id).sort((a,b)=>num(a.order)-num(b.order)),d=s.filter(x=>D8.ok(x.done)).length;return{s,d,n:s.length,next:s.find(x=>!D8.ok(x.done))}};
/* ---- saving: one record per item, shown at once, written one at a time per record ---- */
function makeStore(onChange,onProblem){
 const R=Object.fromEntries(COLS.map(c=>[c,{}])),server=Object.fromEntries(COLS.map(c=>[c,{}])),busy={},sure=new Set();let db=null,state='loading';const clean=o=>JSON.parse(JSON.stringify(o)),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const sorted=o=>Object.keys(o).sort().map(k=>[k,Object.entries(o[k]).sort((a,b)=>a[0]<b[0]?-1:1)]);const set=s=>{if(s!=state){state=s;onChange('state')}};
 const push=async(c,id)=>{const k=c+'/'+id;if(busy[k]){busy[k]=2;return}do{busy[k]=1;const v=R[c][id]?clean(R[c][id]):null,go=()=>v?db.doc(k).set(v):db.doc(k).delete();try{try{await go()}catch(e){if(e&&e.code=='unavailable'){await wait(500+Math.random()*900);await go()}else throw e}if(v)server[c][id]=v;else delete server[c][id]}catch(e){if(busy[k]!=2){if(server[c][id])R[c][id]=server[c][id];else delete R[c][id];delete busy[k];onChange('data');onProblem(e?.code=='quota_exceeded'?'Storage is full, so that was not saved.':'That was not saved. Check your connection and try again.');return}}}while(busy[k]==2);delete busy[k]};
 return{R,get state(){return state},
  save(c,id,v){if(state!='ready')return false;R[c][id]=clean(v);push(c,id);onChange('data');return true},
  remove(c,id){if(state!='ready')return false;delete R[c][id];push(c,id);onChange('data');return true},
  id:()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),
  async open(use){const t=setTimeout(()=>{if(state=='loading')set('slow')},10000);try{db=await use('db')}catch{db=null}if(!db){clearTimeout(t);set('none');return}
   for(const c of COLS)db.collection(c).onSnapshot(s=>{const seen={};for(const d of s.docs)seen[d.id]=d.data();if(!s.metadata.fromCache){sure.add(c);server[c]={...seen}}const mine={};for(const id in R[c])if(busy[c+'/'+id])mine[id]=R[c][id];for(const id in seen)if(!busy[c+'/'+id])mine[id]=seen[id];const same=JSON.stringify(sorted(mine))==JSON.stringify(sorted(R[c]));R[c]=mine;if(sure.size==COLS.length&&state!='ready'&&state!='lost'){clearTimeout(t);state='ready';onChange('state')}else if(same)return;onChange('data')},()=>{clearTimeout(t);set('lost')})}}}
if(typeof module!='undefined')module.exports={RULES,COLS,D8,sums,streak,goalOf,makeStore};
