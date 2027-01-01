// Saving on this device, in the browser's own database (IndexedDB). It answers the same few calls the boards already make,
// so nothing else in the app needs to know where entries live. Nothing is ever sent anywhere.
const PhoneDB=(()=>{
const NAME='world-2027',mem={},subs={};let idb=null,opening=null;
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const snap=c=>({docs:Object.entries(mem[c]||{}).map(([id,d])=>({id,data:()=>d})),metadata:{fromCache:false}});
const tell=c=>(subs[c]||[]).forEach(f=>f(snap(c)));
// a second tab or window of the app hears about changes made in this one
const chan='BroadcastChannel'in self?new BroadcastChannel(NAME):null;
if(chan)chan.onmessage=async()=>{await load();Object.keys(subs).forEach(tell)};
async function load(){const t=idb.transaction('docs'),s=t.objectStore('docs'),[k,v]=await Promise.all([req(s.getAllKeys()),req(s.getAll())]);for(const c in mem)delete mem[c];k.forEach((p,i)=>{const n=p.indexOf('/');(mem[p.slice(0,n)]||={})[p.slice(n+1)]=v[i]})}
const open=()=>opening||=(async()=>{const r=indexedDB.open(NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');idb=await req(r);idb.onversionchange=()=>idb.close();await load();navigator.storage?.persist?.().catch(()=>{});return api})();
// commit() hands the write over at once, so it finishes even if the app is closed in the same moment
const write=f=>new Promise((ok,no)=>{const t=idb.transaction('docs','readwrite',{durability:'relaxed'});f(t.objectStore('docs'));t.commit?.();t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(Object.assign(t.error||Error('not saved'),{code:t.error?.name=='QuotaExceededError'?'quota_exceeded':'failed'}))});
const api={
 collection:c=>({onSnapshot(f){(subs[c]||=[]).push(f);queueMicrotask(()=>f(snap(c)))}}),
 doc(p){const n=p.indexOf('/'),c=p.slice(0,n),id=p.slice(n+1);return{
  async set(v){await write(s=>s.put(v,p));(mem[c]||={})[id]=v;tell(c);chan?.postMessage(c)},
  async delete(){await write(s=>s.delete(p));if(mem[c])delete mem[c][id];tell(c);chan?.postMessage(c)}}},
 // used by Restore: everything goes in together, or nothing does
 async putAll(list){await write(s=>list.forEach(([p,v])=>s.put(v,p)));await load();Object.keys(subs).forEach(tell);chan?.postMessage('*')}};
return{open}})();
// reading a backup: only the app's own lists are accepted, and every entry must be a plain record
function readBackup(text){let o;try{o=JSON.parse(text)}catch{throw Error('That is not a complete backup. Copy all of it, from the first { to the last }.')}
 if(!o||typeof o!='object'||Array.isArray(o))throw Error('That does not look like a World 2027 backup.');const out=[];
 for(const c of COLS){const l=o[c];if(!l||typeof l!='object'||Array.isArray(l))continue;for(const[id,v]of Object.entries(l))if(id&&!id.includes('/')&&v&&typeof v=='object'&&!Array.isArray(v))out.push([c+'/'+id,v])}
 if(!out.length)throw Error('There are no entries in that backup.');return out}
if(typeof module!='undefined')module.exports={PhoneDB,readBackup};
