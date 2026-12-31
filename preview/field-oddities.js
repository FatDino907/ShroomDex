/* Shared Interesting Oddities for ShroomDex, FloraDex and AvianDex.
   Every app reads kind="odd" rows from all three apps and writes edits back to the original row.
   Each app keeps its own local store, so logging without signing in stays local to that app. */
(function(){
"use strict";
const script=document.currentScript;
const APP=script.dataset.app;
const NAMES={shroomdex:"ShroomDex",floradex:"FloraDex",aviandex:"AvianDex"};
const API=window.FieldSync.odd;
const CAT={"hairice":["Hair ice","ice","uncommon"],"frostflower":["Frost flowers","ice","rare"],"hoarfrost":["Hoar frost","ice","common"],"needleice":["Needle ice","ice","common"],"icelens":["Ice lenses","ice","uncommon"],"bubbles":["Frozen bubbles","ice","uncommon"],"usnea":["Old man’s beard (Usnea)","plant","common"],"alectoria":["Beard lichen (witch’s hair)","plant","common"],"lobaria":["Lungwort (Lobaria)","plant","uncommon"],"peltigera":["Dog lichen (Peltigera)","plant","common"],"pixie":["Pixie cups (Cladonia)","plant","common"],"gall":["Gall","plant","common"],"broom":["Witch’s broom","plant","uncommon"],"burl":["Burl","plant","uncommon"],"nurselog":["Nurse log","plant","common"],"sundew":["Sundew","plant","uncommon"],"beartrack":["Bear tracks","animal","common"],"deertrack":["Deer tracks","animal","common"],"scat":["Scat","animal","common"],"clawtree":["Bear-clawed tree","animal","uncommon"],"beaver":["Beaver chews","animal","common"],"midden":["Squirrel midden","animal","common"],"sapsucker":["Sapsucker wells","animal","uncommon"],"nest":["Bird nest","animal","common"],"pellet":["Owl pellet","animal","rare"],"slugtrail":["Slug trails","animal","common"],"banded":["Banded rock","geo","common"],"quartz":["Quartz vein","geo","common"],"erratic":["Glacial erratic","geo","uncommon"],"garnet":["Garnet","geo","rare"],"concretion":["Concretion","geo","rare"],"fairy":["Fairy house","human","uncommon"],"trinket":["Trail trinket","human","common"],"cannery":["Cannery relic","human","uncommon"],"logging":["Logging relic","human","uncommon"],"buoy":["Buoy or net float","human","common"],"seaglass":["Sea glass","beach","common"],"glassfloat":["Japanese glass float","beach","rare"],"shell":["Interesting shell","beach","common"],"driftwood":["Driftwood","beach","common"],"other":["Other oddity","other","common"]};
const CATS={fungus:"Fungus",plant:"Plant",bird:"Bird",animal:"Animal",rock:"Rock",other:"Other"};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isData=s=>typeof s==="string"&&/^data:image\//i.test(s);
const keyOf=(a,id)=>a+"|"+id;
const tOf=r=>Date.parse(r.client_updated_at)||0;
const uid=()=>Date.now()+"-"+Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
const today=()=>dateOf(Date.now());
function dateOf(t){const d=new Date(t||Date.now());return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function fmt(s){if(!s)return "";const d=new Date(s+"T12:00:00");return isNaN(d)?s:d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});}
const validLoc=(lat,lon)=>lat!=null&&lon!=null&&lat!==""&&lon!==""&&Number.isFinite(+lat)&&Number.isFinite(+lon)&&Math.abs(+lat)<=90&&Math.abs(+lon)<=180;

let dbp=null;
function db(){if(!dbp)dbp=new Promise((res,rej)=>{const r=indexedDB.open("sh-field-oddities-"+APP,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("kv"))r.result.createObjectStore("kv");};r.onsuccess=()=>res(r.result);r.onerror=()=>{dbp=null;rej(r.error);};});return dbp;}
async function get(k){const d=await db();return new Promise((res,rej)=>{const q=d.transaction("kv").objectStore("kv").get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}
/* fn is synchronous: it receives the whole database as a Map and edits it within one transaction. */
async function trans(fn){const d=await db();return new Promise((res,rej)=>{
 const t=d.transaction("kv","readwrite"),s=t.objectStore("kv"),m=new Map();let result,failure;
 const kr=s.getAllKeys(),vr=s.getAll();
 vr.onsuccess=()=>{try{
   kr.result.forEach((k,i)=>m.set(k,vr.result[i]));
   const io={get:k=>m.get(k),put:(k,v)=>{m.set(k,v);s.put(v,k);},del:k=>{m.delete(k);s.delete(k);},entries:()=>Array.from(m.entries())};
   result=fn(io);
 }catch(e){failure=e;try{t.abort();}catch(_){} }};
 t.oncomplete=()=>res(result);t.onerror=()=>rej(failure||t.error||new Error("Could not save this oddity."));t.onabort=()=>rej(failure||t.error||new Error("Could not save this oddity on this device."));
});}
async function all(){const d=await db();return new Promise((res,rej)=>{
 const t=d.transaction("kv"),s=t.objectStore("kv"),kr=s.getAllKeys(),vr=s.getAll();let out={records:new Map(),meta:{}};
 t.oncomplete=()=>{kr.result.forEach((k,i)=>{if(String(k).startsWith("r:"))out.records.set(String(k).slice(2),vr.result[i]);else out.meta[k]=vr.result[i];});res(out);};
 t.onerror=()=>rej(t.error);
});}
async function change(k,fn){
 const d=await db();
 return new Promise((res,rej)=>{
  const t=d.transaction("kv","readwrite"),s=t.objectStore("kv"),q=s.get("r:"+k);let result,failure;
  q.onsuccess=()=>{try{result=fn(q.result);if(result!==undefined)s.put(result,"r:"+k);}catch(e){failure=e;try{t.abort();}catch(_){} }};
  t.oncomplete=()=>res(result);t.onerror=()=>rej(failure||t.error);t.onabort=()=>rej(failure||t.error||new Error("Could not save this oddity on this device."));
 });
}

function split(f){
 const data=Object.assign({},f),photos={};
 if(isData(data.p)){photos.p=data.p;delete data.p;}
 if(Array.isArray(data.x)){
  data.x=data.x.map((x,i)=>{
   if(isData(x)){photos["x"+i]=x;return null;}
   if(x&&typeof x==="object"&&isData(x.p)){photos["x"+i]=x.p;const y=Object.assign({},x);delete y.p;return y;}
   return x;
  });
 }
 return {data,photos};
}
function photoItems(r){
 if(!r)return [];
 const d=r.data||{},p=r.photos||{},out=[];
 const add=(v,extra)=>{if(typeof v==="string"&&(isData(v)||/^https:\/\//i.test(v)))out.push({src:v,extra:extra||null});};
 add(p.p||d.p);
 if(Array.isArray(d.x))d.x.forEach((x,i)=>{const ph=p["x"+i];if(ph)add(ph,x&&typeof x==="object"?x:null);else if(typeof x==="string")add(x);else if(x&&x.p)add(x.p,x);});
 else Object.keys(p).filter(k=>/^x\d+$/.test(k)).sort((a,b)=>+a.slice(1)-+b.slice(1)).forEach(k=>add(p[k]));
 return out;
}
function view(r){
 const d=r.data||{},c=CAT[d.o];
 const legacyCat=c?({ice:d.o==="hairice"?"fungus":"other",plant:"plant",animal:["nest","pellet","sapsucker"].includes(d.o)?"bird":"animal",geo:"rock",human:"other",beach:"other"}[c[1]]||"other"):"";
 return {
  title:d.title||(d.o==="other"?(d.nm||"Other oddity"):(c?c[0]:(d.nm||"Oddity"))),
  note:d.note!=null?d.note:(d.notes||""),
  date:d.date||dateOf(d.t),
  category:d.category!=null?d.category:legacyCat,
  source:d.sourceApp||r.app,
  lat:d.lat,lon:d.lon
 };
}
function legacyRecords(list){
 const out=[],seen={};
 (list||[]).forEach((f,idx)=>{
  if(!f||typeof f!=="object")return;
  let id=f.t?f.t+":"+(f.o||""):"legacy-"+idx;
  if(seen[id]){seen[id]++;id=id+"#"+seen[id];}else seen[id]=1;
  out.push({id,f});
 });
 return out;
}
function shroomState(){return new Promise((res,rej)=>{
 try{
  const r=indexedDB.open("ff",1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("kv"))r.result.createObjectStore("kv");};
  r.onerror=()=>rej(r.error);
  r.onsuccess=()=>{const d=r.result;try{const q=d.transaction("kv").objectStore("kv").get("st");q.onsuccess=()=>{d.close();res(q.result);};q.onerror=()=>{d.close();rej(q.error);};}catch(e){d.close();rej(e);}};
 }catch(e){rej(e);}
});}
async function migrate(){
 if(APP!=="shroomdex"||await get("meta:migrated"))return;
 let saved=await shroomState();
 if(!saved){try{const p=localStorage.getItem("ff-proto");if(p)saved=JSON.parse(p);}catch(e){}}
 const old=(await API.mGet("shroomdex:meta"))||{};
 const previous=Object.assign({},old.legacyOdd||{},old.recs||{});
 const records=[];
 for(const {id,f} of legacyRecords(saved&&saved.odd)){
  const s=split(f),m=previous["odd|"+id],k=keyOf("shroomdex",id);
  const h=API.hash(API.stable(s.data)+"|"+API.stable(s.photos));
  let u=Number(f.t)||Date.now(),dirty=true,initial=!m;
  if(m&&!m.d){u=m.u||u;dirty=m.h!==h;if(dirty)u=Math.max(Date.now(),u+1);}
  else if(m&&m.d){u=Date.now();dirty=true;}
  records.push({key:k,app:"shroomdex",id,data:s.data,photos:s.photos,paths:{},u,dirty,deleted:false,initial,rev:uid()});
 }
 for(const [mk,m] of Object.entries(previous)){
  if(!mk.startsWith("odd|")||!m||!m.d)continue;
  const id=mk.slice(4),k=keyOf("shroomdex",id);
  if(!records.some(r=>r.key===k))records.push({key:k,app:"shroomdex",id,data:{},photos:{},paths:{},u:m.u||Date.now(),dirty:true,deleted:true,rev:uid()});
 }
 await trans(io=>{
  if(io.get("meta:migrated"))return;
  records.forEach(r=>{if(!io.get("r:"+r.key))io.put("r:"+r.key,r);});
  if(old.owner)io.put("meta:owner",old.owner);
  io.put("meta:migrated",true);
 });
}
let cache=new Map(),message="",messageError=false;
async function refresh(){const a=await all();cache=a.records;render();drawMaps();return a;}
const ready=(async()=>{await migrate();const a=await all();cache=a.records;})();
ready.catch(e=>{console.warn("Oddities could not load",e);});

function active(){return Array.from(cache.values()).filter(r=>r&&!r.deleted).sort((a,b)=>{
 const x=view(a).date.localeCompare(view(b).date);return -x||((b.data&&b.data.t)||0)-((a.data&&a.data.t)||0);
});}

/* ---------- sync ---------- */
let running=null,again=false,timer=null;
async function ownerCheck(s){
 if(!s.user_id){const u=await API.authed("/auth/v1/user",{});if(!u||!u.id)throw new Error("Your sign-in is missing its account ID.");s.user_id=u.id;}
 const user=s.user_id,owner=await get("meta:owner");
 const main=window.__fieldSync&&window.__fieldSync._meta&&window.__fieldSync._meta();
 if(main&&main.owner&&main.owner!==user)throw new Error("Oddities weren't synced because this device's finds belong to a different login.");
 if(owner&&owner!==user){
   if(!(main&&main.owner===user&&main.oddityTransfer===user))throw new Error("Oddities weren't synced because this device's oddities belong to a different login.");
 }
 if(!owner){
  for(const a of Object.keys(NAMES)){
   const m=await API.mGet(a+":meta");
   if(m&&m.owner&&m.owner!==user&&!(main&&main.owner===user&&main.oddityTransfer===user))throw new Error("Oddities weren't synced because this device's finds belong to a different login.");
  }
 }
 return user;
}
function sameSession(user){const s=API.readSession();if(!s||s.user_id!==user)throw new Error("Your login changed during sync. Your oddities are saved on this device.");}
async function fetchRemote(){
 const out=[];
 for(let from=0;;from+=1000){
  const rows=await API.authed("/rest/v1/field_records?kind=eq.odd&select=app,kind,record_id,payload,photo_paths,deleted,client_updated_at&order=app,record_id",{headers:{Range:from+"-"+(from+999),"Range-Unit":"items"}});
  (rows||[]).forEach(r=>{if(NAMES[r.app])out.push(r);});
  if(!rows||rows.length<1000)break;
 }
 return out;
}
async function download(path){
 const b=await API.authed("/storage/v1/object/field-photos/"+path.split("/").map(encodeURIComponent).join("/"),{rawBlob:true,timeoutMs:30000});
 return API.blobToDataURL(b);
}
const rev=r=>r?r.rev:null;

async function doSync(){
 await ready;
 const s=API.readSession();if(!s)return;
 const user=await ownerCheck(s);
 if(navigator.onLine===false){message="Offline: oddities are saved here and will sync when you're back online.";messageError=false;renderStatus();return;}
 message="Syncing oddities…";messageError=false;renderStatus();
 const start=await all(),remote=await fetchRemote(),R=new Map();
 remote.forEach(r=>R.set(keyOf(r.app,r.record_id),r));
 const incoming=[];
 for(const [k,rr] of R){
  const l=start.records.get(k),rt=tOf(rr);
  if(!l){
    incoming.push(rr);continue;
  }
  if(l.initial){
    // First migration of a local-only legacy copy follows the existing first-sync rule.
    const paths=rr.photo_paths||{};
    const hasPhotos=Object.keys(paths).every(f=>!paths[f]||l.photos&&l.photos[f]);
    if(!rr.deleted&&API.stable(l.data)===API.stable(rr.payload||{})&&hasPhotos){
      await change(k,cur=>{if(rev(cur)!==rev(l))return undefined;return Object.assign({},cur,{paths,u:rt,dirty:false,initial:false,rev:uid()});});
      continue;
    }
    if(rt>=l.u||rr.deleted&&rt>=l.u){incoming.push(rr);continue;}
    continue;
  }
  if(l.dirty){
    if(rt>l.u)incoming.push(rr);
    continue;
  }
  if(rt!==l.u||!!rr.deleted!==!!l.deleted){
    // A clean local record has no pending changes; adopt the account's current copy.
    incoming.push(rr);
  }
 }
 for(let i=0;i<incoming.length;i+=12){
  const slice=incoming.slice(i,i+12);
  if(incoming.length>1){message="Downloading oddities "+Math.min(i+slice.length,incoming.length)+" of "+incoming.length+"…";renderStatus();}
  const prepared=await API.mapLimit(slice,6,async rr=>{
   const k=keyOf(rr.app,rr.record_id),l=start.records.get(k),photos={},paths=rr.deleted?{}:(rr.photo_paths||{});
   if(!rr.deleted)for(const f of Object.keys(paths)){
    if(!paths[f])continue;
    if(l&&!l.deleted&&l.paths&&l.paths[f]===paths[f]&&l.photos&&l.photos[f])photos[f]=l.photos[f];
    else photos[f]=await download(paths[f]);
   }
   return {key:k,app:rr.app,id:rr.record_id,data:rr.deleted?{}:(rr.payload||{}),photos,paths,u:tOf(rr),dirty:false,deleted:!!rr.deleted,rev:uid()};
  });
  sameSession(user);
  for(const n of prepared)await change(n.key,cur=>rev(cur)===rev(start.records.get(n.key))?n:undefined);
  await transOwner(user);
  await refresh();
 }
 const current=await all(),up=[];
 for(const [k,l] of current.records){
  if(!l.dirty){
   if(l.deleted||R.has(k))continue;
   // Sync only merges: a clean record missing from the account is uploaded again.
  }
  const rr=R.get(k);
  if(l.deleted&&!rr){
   // Keep a deletion marker so another device cannot bring this oddity back.
  }
  sameSession(user);
  const paths={};
  if(!l.deleted){
   for(const f of Object.keys(l.photos||{})){
    const ph=l.photos[f];if(!isData(ph))continue;
    if(l.paths&&l.paths[f]){paths[f]=l.paths[f];continue;}
    const blob=API.dataURLtoBlob(ph);
    const ext=blob.type==="image/png"?"png":blob.type==="image/webp"?"webp":"jpg";
    const hp=API.hash(ph).replace(/[^A-Za-z0-9]/g,"_");
    const path=user+"/"+l.app+"/odd/"+API.safeName(l.id)+"/"+API.safeName(f)+"-"+hp+"."+ext;
    await API.authed("/storage/v1/object/field-photos/"+path.split("/").map(encodeURIComponent).join("/"),{method:"POST",body:blob,headers:{"content-type":blob.type,"x-upsert":"true"}});
    paths[f]=path;
   }
  }
  if(!l.deleted&&rr&&!rr.deleted&&l.dirty&&tOf(rr)>l.u)continue;
  up.push({l,row:{user_id:user,app:l.app,kind:"odd",record_id:l.id,payload:l.deleted?null:l.data,photo_paths:l.deleted?null:paths,deleted:!!l.deleted,client_updated_at:new Date(l.u||Date.now()).toISOString()}});
 }
 for(let i=0;i<up.length;i+=50){
  sameSession(user);
  const batch=up.slice(i,i+50);
  await API.authed("/rest/v1/field_records?on_conflict=user_id,app,kind,record_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(batch.map(x=>x.row))});
  for(const x of batch)await change(x.l.key,cur=>rev(cur)===rev(x.l)?Object.assign({},cur,{paths:x.row.photo_paths||{},dirty:false,initial:false,rev:uid()}):undefined);
 }
 await transOwner(user);
 message="Oddities synced.";messageError=false;
 await refresh();
}
async function transOwner(user){
 const d=await db();
 await new Promise((res,rej)=>{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(user,"meta:owner");t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});
}
function sync(){
 if(!API.readSession())return Promise.resolve();
 if(running){again=true;return running;}
 const run=async()=>{
  const go=()=>doSync();
  return navigator.locks&&navigator.locks.request?navigator.locks.request("sh-field-oddities-"+APP,go):go();
 };
 running=run().catch(e=>{message="Oddities didn't finish syncing: "+(e&&e.message||"unknown error")+" Your oddities are saved on this device.";messageError=true;throw e;}).finally(()=>{
  running=null;renderStatus();
  if(again){again=false;schedule(1200);}
 });
 return running;
}
function schedule(ms){clearTimeout(timer);if(API.readSession())timer=setTimeout(()=>sync().catch(()=>{}),ms==null?1200:ms);}
function quietSync(){return sync().catch(()=>{});}

async function saveRecord(existingKey,fields,items){
 await ready;
 const k=existingKey||keyOf(APP,"odd-"+uid());
 let saved;
 await change(k,cur=>{
  if(existingKey&&(!cur||cur.deleted))throw new Error("This oddity was deleted. Go back to the collection.");
  const now=Date.now(),sep=k.indexOf("|");
  const data=Object.assign({},cur?cur.data:null,{t:cur&&cur.data&&cur.data.t||now});
  if(!cur)data.sourceApp=APP;
  else if(!data.sourceApp)data.sourceApp=cur.app;
  data.title=fields.title;data.note=fields.note;data.date=fields.date;data.category=fields.category;
  data.lat=fields.lat;data.lon=fields.lon;
  if(data.o==="other")data.nm=fields.title;
  delete data.p;delete data.x;delete data.xCount;
  const photos={},paths={};
  const previousPhotos=cur&&cur.photos||{},previousPaths=cur&&cur.paths||{};
  const pathFor=src=>{for(const f of Object.keys(previousPhotos))if(previousPhotos[f]===src&&previousPaths[f])return previousPaths[f];return null;};
  items.forEach((it,i)=>{
   const f=i===0?"p":"x"+(i-1);
   if(isData(it.src)){photos[f]=it.src;const p=pathFor(it.src);if(p)paths[f]=p;}
   if(i===0){if(!isData(it.src))data.p=it.src;}
   else {data.x=data.x||[];const extra=it.extra?Object.assign({},it.extra):null;if(extra)delete extra.p;
     if(isData(it.src))data.x.push(extra);
     else if(extra)data.x.push(Object.assign(extra,{p:it.src}));
     else data.x.push(it.src);
   }
  });
  saved={key:k,app:cur?cur.app:k.slice(0,sep),id:cur?cur.id:k.slice(sep+1),data,photos,paths,u:Math.max(now,(cur&&cur.u||0)+1),dirty:true,deleted:false,rev:uid()};
  return saved;
 });
 await changed();return saved;
}
async function remove(k){
 await ready;
 await change(k,cur=>{if(!cur||cur.deleted)return undefined;return Object.assign({},cur,{data:{},photos:{},paths:{},u:Math.max(Date.now(),cur.u+1),dirty:true,deleted:true,initial:false,rev:uid()});});
 await changed();
}
let channel=null;
try{if(window.BroadcastChannel){channel=new BroadcastChannel("sh-field-oddities");channel.onmessage=e=>{
 const m=e.data||{};
 if(m.app===APP)ready.then(refresh).catch(()=>{});
 if(m.signedIn&&API.readSession())schedule(700);
};}}catch(e){}
async function changed(){await refresh();schedule();try{if(channel)channel.postMessage({app:APP,signedIn:!!API.readSession()});}catch(e){}}

/* Account switching uses the same backup-first rule as the other finds. */
async function account(action,user){
 await ready;
 if(running){try{await running;}catch(e){}}
 if(action==="switch"){
  const a=await all();
  const ok=await API.mSet(APP+":oddities-backup:"+Date.now(),{at:Date.now(),owner:a.meta["meta:owner"]||"",records:Array.from(a.records.values())});
  if(!ok)throw new Error("Could not save a backup copy of your oddities. Nothing was changed.");
  await trans(io=>{for(const [k] of io.entries())if(k.startsWith("r:"))io.del(k);io.put("meta:owner",user);io.put("meta:migrated",true);});
 }else if(action==="keepmine"){
  await trans(io=>io.put("meta:owner",user));
 }
 await refresh();
}

/* Backups exported by ShroomDex include the current shared collection. */
async function exportBackup(){await ready;return Array.from(cache.values());}
async function importBackup(v){
 await ready;
 if(Array.isArray(v.sharedOddities)){
  const list=v.sharedOddities.filter(r=>r&&NAMES[r.app]&&typeof r.id==="string"&&r.key===keyOf(r.app,r.id));
  await trans(io=>{for(const r of list){
   const cur=io.get("r:"+r.key);
   if(!cur||(r.u||0)>(cur.u||0))io.put("r:"+r.key,Object.assign({},r,{dirty:true,initial:false,rev:uid()}));
  }});
 }else if(Array.isArray(v.odd)){
  await trans(io=>{for(const {id,f} of legacyRecords(v.odd)){
   const k=keyOf("shroomdex",id);
   if(!io.get("r:"+k)){const s=split(f);io.put("r:"+k,{key:k,app:"shroomdex",id,data:s.data,photos:s.photos,paths:{},u:Number(f.t)||Date.now(),dirty:true,deleted:false,initial:true,rev:uid()});}
  }});
 }
 await changed();
}

/* ---------- maps ---------- */
let layer=null,layerMap=null,mapGetter=null;
function drawMaps(){
 if(!mapGetter)return;
 try{
  const info=mapGetter();if(!info||!info.map||!window.L)return;
  if(layerMap!==info.map){layerMap=info.map;layer=L.layerGroup().addTo(layerMap);}
  layer.clearLayers();
  if(!layerMap.hasLayer(layer))layer.addTo(layerMap);
  active().forEach(r=>{
   const v=view(r);if(!validLoc(v.lat,v.lon))return;
   const m=L.marker([+v.lat,+v.lon],{title:"Oddity: "+v.title,alt:"Oddity: "+v.title,bubblingMouseEvents:false,
    icon:L.divIcon({className:"fo-pin-wrap",html:'<span class="fo-pin" aria-hidden="true">✦</span>',iconSize:[24,24],iconAnchor:[12,12]})});
   m.on("click",()=>{if(info.placing&&info.placing())return;open(r.key);});
   layer.addLayer(m);
  });
 }catch(e){console.warn("Oddity map pins",e);}
}
function attachMap(map,placing){mapGetter=()=>({map,placing});drawMaps();}

/* ---------- interface ---------- */
const css=document.createElement("style");
css.textContent=`
.fo-entry{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;max-width:100%;min-height:56px;margin:10px 0;padding:10px 14px;box-sizing:border-box;text-align:left;border:1.2px solid var(--ink2,var(--line));border-radius:4px;background:var(--paper2,var(--panel));color:var(--ink);font:inherit;cursor:pointer;box-shadow:1px 2px 0 rgba(54,38,26,.14)}
#ach .fo-entry{max-width:420px;margin:10px auto 16px}
.fo-entry>span:first-child{min-width:0;display:flex;flex-direction:column;gap:2px}
.fo-entry b{font:400 1.3125rem/1.15 var(--fhead,Georgia,serif);color:var(--ink)}
.fo-entry small{font-size:0.78125rem;color:var(--mute)}
.fo-entry .fo-arrow{font-size:1.5625rem;color:var(--ink2,var(--ink))}
#fieldOddities{position:fixed;inset:0;z-index:10000;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;background:var(--bg);color:var(--ink);font:0.96875rem/1.5 var(--fbody,system-ui,sans-serif);padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(36px + env(safe-area-inset-bottom,0px));box-sizing:border-box;text-align:left}
#fieldOddities *,#fieldOddities *::before,#fieldOddities *::after{box-sizing:border-box}
#fieldOddities [hidden],.fo-entry[hidden]{display:none!important}
#fieldOddities .fo-page{max-width:980px;margin:0 auto;padding:16px;border:1.5px solid var(--ink);border-radius:4px;background:var(--panel);box-shadow:inset 0 0 0 5px var(--panel),inset 0 0 0 6px var(--line),2px 4px 0 rgba(30,20,10,.18)}
#fieldOddities h2{font:400 2rem/1.1 var(--fhead,Georgia,serif);margin:12px 0 8px;color:var(--ink);overflow-wrap:anywhere;text-align:left}
#fieldOddities h3{font:400 1.375rem var(--fhead,Georgia,serif);margin:16px 0 8px;color:var(--ink)}
#fieldOddities p{margin:8px 0;color:var(--ink)}
#fieldOddities .fo-muted,#fieldOddities .fo-status{color:var(--mute);font-size:0.84375rem}
#fieldOddities .fo-top,#fieldOddities .fo-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 12px}
#fieldOddities button{font:inherit;cursor:pointer;min-height:42px;padding:8px 14px;border-radius:24px;border:1.5px solid var(--pine);background:var(--panel);color:var(--ink);line-height:1.25;touch-action:manipulation}
#fieldOddities button.fo-primary{background:var(--pine);color:var(--panel);border-color:var(--pine);font-weight:600}
#fieldOddities button.fo-danger{color:var(--ink);border-color:var(--red,var(--ink))}
#fieldOddities button:disabled{opacity:.55;cursor:default}
#fieldOddities :focus-visible,.fo-entry:focus-visible{outline:3px solid var(--pine);outline-offset:2px}
#fieldOddities .fo-tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,180px);gap:8px;margin:14px 0}
#fieldOddities input,#fieldOddities textarea,#fieldOddities select{display:block;width:100%;min-width:0;min-height:44px;padding:9px 10px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);font:inherit;font-size:1rem;color-scheme:inherit}
#fieldOddities textarea{min-height:100px;resize:vertical}
#fieldOddities label.fo-label{display:block;margin:14px 0 0;font-weight:600;color:var(--ink)}
#fieldOddities label.fo-label>input,#fieldOddities label.fo-label>textarea,#fieldOddities label.fo-label>select{margin-top:5px;font-weight:400}
#fieldOddities fieldset{border:1px solid var(--line);border-radius:6px;margin:16px 0 0;padding:10px 12px 12px;min-width:0}
#fieldOddities legend{padding:0 5px;font-weight:600;color:var(--ink)}
#fieldOddities .fo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#fieldOddities button.fo-card{display:flex;flex-direction:column;align-items:stretch;min-width:0;padding:8px;border:1px solid var(--line);border-radius:5px;background:var(--paper2,var(--bg));text-align:left;color:var(--ink);white-space:normal;overflow:visible}
#fieldOddities .fo-thumb{width:100%;height:145px;padding:5px;margin-bottom:7px;background:var(--bg);display:flex;align-items:center;justify-content:center;border-radius:3px}
#fieldOddities .fo-thumb img{display:block;width:100%;height:100%;object-fit:contain;object-position:center}
#fieldOddities .fo-empty{font:400 1.875rem var(--fhead,Georgia,serif);color:var(--pine)}
#fieldOddities .fo-card b{font:400 1.25rem/1.15 var(--fhead,Georgia,serif);overflow-wrap:anywhere}
#fieldOddities .fo-card small{display:block;margin-top:4px;color:var(--mute);font-size:0.78125rem;overflow-wrap:anywhere}
#fieldOddities .fo-tag{display:inline-block;border:1px solid var(--line);border-radius:20px;padding:1px 10px;margin:2px 5px 2px 0;font-size:0.8125rem;color:var(--ink);overflow-wrap:anywhere}
#fieldOddities figure{margin:12px 0;padding:8px;background:var(--bg);border:1px solid var(--line);border-radius:4px}
#fieldOddities figure img{display:block;width:100%;height:auto;object-fit:contain}
#fieldOddities .fo-notes{white-space:pre-wrap;overflow-wrap:anywhere;margin:14px 0}
#fieldOddities dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin:14px 0}
#fieldOddities dt{font-weight:600}#fieldOddities dd{margin:0;overflow-wrap:anywhere}
#fieldOddities a{color:var(--ink);text-decoration:underline}
#fieldOddities .fo-previews{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
#fieldOddities .fo-preview{border:1px solid var(--line);padding:6px;border-radius:4px;background:var(--bg);min-width:0}
#fieldOddities .fo-preview img{display:block;width:100%;height:140px;object-fit:contain;padding:3px;margin-bottom:6px}
#fieldOddities .fo-preview button{width:100%;font-size:0.8125rem;padding:6px}
#fieldOddities .fo-coords{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
#fieldOddities .fo-choose{position:relative;width:100%;height:240px;margin:10px 0 0;border:1px solid var(--line);z-index:0}
#fieldOddities .fo-error{color:var(--ink);border-left:3px solid var(--red,var(--ink));padding:6px 10px;font-weight:600}
#fieldOddities .fo-picker{background:var(--bg)}
.fo-pin-wrap{background:none;border:0}
.fo-pin{display:flex;align-items:center;justify-content:center;width:22px;height:22px;border:2px solid #fff8ee;border-radius:5px;transform:rotate(45deg);background:#713b68;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.55);font-size:0.8125rem;line-height:1}
.fo-pin-wrap:focus .fo-pin{outline:3px solid #fff}
html[data-skin="forbidden"] #fieldOddities .fo-page{border-color:#b89361}
@media(min-width:700px){#fieldOddities{padding:24px}#fieldOddities .fo-page{padding:26px}#fieldOddities .fo-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}#fieldOddities .fo-thumb{height:190px}#fieldOddities .fo-previews{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:360px){#fieldOddities .fo-page{padding:12px}#fieldOddities .fo-tools{grid-template-columns:minmax(0,1fr)}}
`;
document.head.appendChild(css);

let root=null,mode="list",selected=null,draft=null,search="",filter="",returnFocus=null,oldOverflow="",picker=null;
const $=s=>root&&root.querySelector(s);
function catName(c){return CATS[c]||c||"";}
function entryHTML(){
 const n=active().length;
 return '<span><b>Interesting Oddities</b><small>'+(n?n+' saved · ':'')+'Unusual finds from your field guides</small></span><span class="fo-arrow" aria-hidden="true">›</span>';
}
function updateEntries(){document.querySelectorAll(".fo-entry").forEach(b=>{const h=entryHTML();if(b.innerHTML!==h)b.innerHTML=h;});}
function mountEntry(host,position){
 if(!host)return;
 let b=host.querySelector(":scope > .fo-entry");
 if(!b){b=document.createElement("button");b.type="button";b.className="fo-entry";b.id=host.id+"-oddities";b.setAttribute("aria-haspopup","dialog");
  if(position&&position.parentNode===host)position.insertAdjacentElement("afterend",b);else host.prepend(b);
 }
 b.onclick=()=>open();b.innerHTML=entryHTML();
}
function mountJournal(){
 const d=document.getElementById("ach");if(!d)return;
 const q=d.querySelector("#jquiz");
 if(q&&q.parentNode)mountEntry(q.parentNode,q);
}
function setupEntries(){
 if(APP==="shroomdex")mountJournal();
 else {const g=document.getElementById("v-guide");if(g)mountEntry(g);}
}
function renderStatus(){
 const el=$(".fo-status");if(!el)return;
 if(!API.readSession()){el.textContent="";el.hidden=true;return;}
 const pending=Array.from(cache.values()).some(r=>r.dirty);
 el.hidden=false;
 el.textContent=(message||"")+(pending&&!running&&!messageError?" Changes are saved on this device and waiting to sync.":"");
}
function destroyPicker(){if(picker){try{picker.remove();}catch(e){}picker=null;}}
function open(k){
 const fresh=!root;
 if(fresh){
  returnFocus=document.activeElement;oldOverflow=document.body.style.overflow;
  root=document.createElement("div");root.id="fieldOddities";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Interesting Oddities");
  document.body.appendChild(root);document.body.style.overflow="hidden";
  root.addEventListener("click",onClick);
  root.addEventListener("keydown",e=>{
   if(e.key==="Escape"){e.preventDefault();e.stopPropagation();back();return;}
   if(e.key==="Tab"){
    const els=Array.from(root.querySelectorAll('button:not(:disabled),input:not([hidden]),textarea,select,a[href],[tabindex="0"]')).filter(x=>x.getClientRects().length);
    if(!els.length)return;
    const first=els[0],last=els[els.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
   }
  });
 }
 draft=null;selected=k||null;mode=k?"detail":"list";render(true);
 ready.then(()=>refresh()).catch(()=>showError("Your oddities couldn't be loaded from this device."));
 if(API.readSession())quietSync();
}
function close(){
 if(!root)return;destroyPicker();root.remove();root=null;draft=null;document.body.style.overflow=oldOverflow;
 if(returnFocus&&returnFocus.isConnected){try{returnFocus.focus({preventScroll:true});}catch(e){}}
}
function back(){
 if(mode==="edit"){
  if(draft&&draft.changed&&!confirm("Discard the changes to this oddity?"))return;
  draft=null;mode=selected?"detail":"list";render(true);
 }else if(mode==="detail"){mode="list";selected=null;render(true);}
 else close();
}
function showError(t){const el=$(".fo-error");if(el){el.textContent=t;el.hidden=false;}else if(root){alert(t);}}
function thumb(r,v){const p=photoItems(r)[0];return '<span class="fo-thumb">'+(p?'<img src="'+esc(p.src)+'" alt="" loading="lazy">':'<span class="fo-empty" aria-hidden="true">✦</span>')+'</span>';}
function listCards(){
 const q=search.trim().toLowerCase();
 const list=active().filter(r=>{const v=view(r);if(filter&&v.category!==filter)return false;return !q||[v.title,v.note,catName(v.category),NAMES[v.source]].join(" ").toLowerCase().includes(q);});
 if(!list.length)return '<p class="fo-muted" style="grid-column:1/-1">'+(active().length?'No oddities match your search.':'No oddities yet. Save a strange growth, an unusual track, a bone, an odd rock, or anything else that catches your eye.')+'</p>';
 return list.map(r=>{const v=view(r);return '<button type="button" class="fo-card" data-open="'+esc(r.key)+'">'+thumb(r,v)+'<b>'+esc(v.title)+'</b><small>'+esc(fmt(v.date))+(v.category?' · '+esc(catName(v.category)):'')+'</small><small>Logged in '+esc(NAMES[v.source]||v.source)+'</small></button>';}).join("");
}
function render(resetScroll){
 updateEntries();
 if(!root)return;
 if(mode==="edit"&&!resetScroll){renderStatus();return;}
 const scroll=root.scrollTop,focus=document.activeElement,focusId=focus&&root.contains(focus)?focus.id:"";
 let selStart=null;try{if(focusId&&typeof focus.selectionStart==="number")selStart=focus.selectionStart;}catch(e){}
 destroyPicker();
 let h='<div class="fo-page">';
 if(mode==="list"){
  const cats=Array.from(new Set(Object.keys(CATS).concat(active().map(r=>view(r).category).filter(Boolean))));
  h+='<div class="fo-top"><button type="button" data-act="close">‹ Back to '+(APP==="shroomdex"?"Journal":NAMES[APP])+'</button></div><h2 tabindex="-1" id="foHeading">Interesting Oddities</h2><p class="fo-muted">A place for anything unusual you find in nature.</p><div class="fo-actions"><button type="button" class="fo-primary" data-act="new">+ Log an oddity</button></div>';
  h+='<p class="fo-status" role="status"></p><p class="fo-error" role="alert" hidden></p>';
  if(active().length)h+='<div class="fo-tools"><input id="foSearch" type="search" placeholder="Search…" aria-label="Search oddities" value="'+esc(search)+'"><select id="foFilter" aria-label="Filter by category"><option value="">All categories</option>'+cats.map(c=>'<option value="'+esc(c)+'"'+(filter===c?' selected':'')+'>'+esc(catName(c))+'</option>').join("")+'</select></div>';
  h+='<div class="fo-grid" id="foGrid">'+listCards()+'</div>';
 }else if(mode==="detail"){
  const r=cache.get(selected);
  h+='<div class="fo-top"><button type="button" data-act="list">‹ All oddities</button></div>';
  if(!r||r.deleted){h+='<h2 tabindex="-1" id="foHeading">Oddity removed</h2><p>This oddity is no longer in your collection.</p>';}
  else{
   const v=view(r),ps=photoItems(r);
   h+='<h2 tabindex="-1" id="foHeading">'+esc(v.title)+'</h2><div>'+(v.category?'<span class="fo-tag">'+esc(catName(v.category))+'</span>':'')+'</div>';
   h+=ps.map((p,i)=>'<figure><img src="'+esc(p.src)+'" alt="'+esc(v.title)+' — photo '+(i+1)+' of '+ps.length+'"></figure>').join("");
   h+='<dl><dt>Date</dt><dd>'+esc(fmt(v.date))+'</dd><dt>Logged in</dt><dd>'+esc(NAMES[v.source]||v.source)+'</dd><dt>Location</dt><dd>'+(validLoc(v.lat,v.lon)?'<a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/?mlat='+encodeURIComponent(v.lat)+'&amp;mlon='+encodeURIComponent(v.lon)+'#map=15/'+encodeURIComponent(v.lat)+'/'+encodeURIComponent(v.lon)+'">'+esc((+v.lat).toFixed(5))+', '+esc((+v.lon).toFixed(5))+'</a>':'No location added')+'</dd></dl>';
   if(v.note)h+='<h3>Notes</h3><p class="fo-notes">'+esc(v.note)+'</p>';
   h+='<p class="fo-status" role="status"></p><p class="fo-error" role="alert" hidden></p><div class="fo-actions"><button type="button" class="fo-primary" data-act="edit">Edit</button><button type="button" class="fo-danger" data-act="delete">Delete</button></div>';
  }
 }else{
  const d=draft;
  h+='<div class="fo-top"><button type="button" data-act="cancel">‹ Cancel</button></div><h2 tabindex="-1" id="foHeading">'+(selected?"Edit oddity":"Log an oddity")+'</h2><form id="foForm" novalidate>';
  h+='<fieldset><legend>Photos</legend><div class="fo-actions"><button type="button" data-act="camera">Take a photo</button><button type="button" data-act="upload">Upload photos</button></div><input id="foCamera" type="file" accept="image/*" capture="environment" hidden><input id="foUpload" type="file" accept="image/*" multiple hidden><div class="fo-previews" id="foPreviews"></div><p class="fo-muted" id="foPhotoStatus" role="status" hidden></p></fieldset>';
  h+='<label class="fo-label">Title<input id="foTitle" name="title" maxlength="120" required value="'+esc(d.title)+'" placeholder="What did you find?"></label>';
  h+='<label class="fo-label">Date<input id="foDate" type="date" required value="'+esc(d.date)+'"></label>';
  const custom=!!d.category&&!Object.prototype.hasOwnProperty.call(CATS,d.category);
  h+='<label class="fo-label">Category (optional)<select id="foCategory"><option value="">No category</option>'+Object.keys(CATS).map(c=>'<option value="'+c+'"'+(d.category===c?' selected':'')+'>'+CATS[c]+'</option>').join("")+'<option value="__custom"'+(custom?' selected':'')+'>Write my own category…</option></select></label><label class="fo-label" id="foCustomWrap"'+(custom?'':' hidden')+'>Your category<input id="foCustom" maxlength="60" value="'+esc(custom?d.category:"")+'"></label>';
  h+='<label class="fo-label">Notes<textarea id="foNotes" maxlength="5000" placeholder="What makes this find unusual?">'+esc(d.note)+'</textarea></label>';
  h+='<fieldset><legend>Location (optional)</legend><div class="fo-actions"><button type="button" data-act="locate">Use my current location</button>'+(window.L?'<button type="button" data-act="pick">Choose on map</button>':'')+'<button type="button" data-act="clearloc">Clear location</button></div><div class="fo-coords"><label>Latitude<input id="foLat" type="number" inputmode="decimal" step="any" min="-90" max="90" value="'+esc(d.lat==null?"":d.lat)+'"></label><label>Longitude<input id="foLon" type="number" inputmode="decimal" step="any" min="-180" max="180" value="'+esc(d.lon==null?"":d.lon)+'"></label></div><div id="foPicker" class="fo-choose" hidden></div><p class="fo-muted" id="foLocStatus" role="status" hidden></p></fieldset>';
  h+='<p class="fo-muted" style="margin-top:14px">Logged in '+esc(NAMES[d.source]||NAMES[APP])+'</p><p class="fo-error" role="alert" hidden></p><div class="fo-actions" style="margin-top:16px"><button type="submit" class="fo-primary" id="foSave">Save oddity</button><button type="button" data-act="cancel">Cancel</button></div></form>';
 }
 h+='</div>';
 root.innerHTML=h;
 if(mode==="list"){
  const s=$("#foSearch"),f=$("#foFilter");
  if(s)s.oninput=()=>{search=s.value;$("#foGrid").innerHTML=listCards();};
  if(f)f.onchange=()=>{filter=f.value;$("#foGrid").innerHTML=listCards();};
 }else if(mode==="edit")wireForm();
 renderStatus();
 root.scrollTop=resetScroll?0:scroll;
 if(resetScroll){const hd=$("#foHeading");if(hd)hd.focus({preventScroll:true});}
 else if(focusId){const el=document.getElementById(focusId);if(el){el.focus({preventScroll:true});if(selStart!=null){try{el.setSelectionRange(selStart,selStart);}catch(e){}}}}
}
function startEdit(k){
 const r=k?cache.get(k):null;
 if(k&&(!r||r.deleted))return;
 const v=r?view(r):{title:"",note:"",date:today(),category:"",lat:null,lon:null,source:APP};
 selected=k||null;
 draft=Object.assign({},v,{items:r?photoItems(r):[],changed:false,loading:false,saving:false});
 mode="edit";render(true);
}
function compress(file){return new Promise((res,rej)=>{
 const url=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{try{
  const scale=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));
  const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
  res(c.toDataURL("image/jpeg",.82));
 }catch(e){rej(e);}finally{URL.revokeObjectURL(url);}};
 im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Could not read that photo."));};
 im.src=url;
});}
function renderPreviews(){
 const box=$("#foPreviews");if(!box||!draft)return;
 box.innerHTML=draft.items.map((p,i)=>'<div class="fo-preview"><img src="'+esc(p.src)+'" alt="Photo '+(i+1)+'"><button type="button" data-remove="'+i+'" aria-label="Remove photo '+(i+1)+'">Remove photo</button></div>').join("");
 box.hidden=!draft.items.length;
}
function collect(){
 if(!draft||!$("#foForm"))return;
 const d=draft;
 d.title=$("#foTitle").value;d.date=$("#foDate").value;d.note=$("#foNotes").value;
 const c=$("#foCategory").value;d.category=c==="__custom"?$("#foCustom").value.trim():c;
 d.lat=$("#foLat").value;d.lon=$("#foLon").value;
}
function setLocation(lat,lon){
 if(!draft||!$("#foLat"))return;
 $("#foLat").value=lat==null?"":String(+Number(lat).toFixed(6));
 $("#foLon").value=lon==null?"":String(+Number(lon).toFixed(6));
 draft.changed=true;collect();updatePicker();
}
let pickMarker=null;
function updatePicker(){
 if(!picker||!draft)return;
 if(pickMarker){picker.removeLayer(pickMarker);pickMarker=null;}
 if(validLoc(draft.lat,draft.lon)){pickMarker=L.marker([+draft.lat,+draft.lon]).addTo(picker);}
}
function wireForm(){
 const d=draft,form=$("#foForm");
 form.addEventListener("input",()=>{d.changed=true;collect();});
 form.addEventListener("change",()=>{d.changed=true;collect();});
 $("#foCategory").addEventListener("change",()=>{const c=$("#foCategory").value==="__custom";$("#foCustomWrap").hidden=!c;if(c)$("#foCustom").focus();});
 for(const id of ["foCamera","foUpload"]){
  $("#"+id).onchange=async e=>{
   const files=Array.from(e.target.files||[]);e.target.value="";if(!files.length)return;
   d.loading=true;
   const st=$("#foPhotoStatus");st.hidden=false;st.textContent="Reading photos…";$("#foSave").disabled=true;
   let failed=0;
   // Serialize concurrent camera/upload selections by appending as each file finishes.
   d.pending=(d.pending||0)+1;
   for(const f of files){try{const src=await compress(f);d.items.push({src,extra:null});d.changed=true;}catch(err){failed++;}}
   d.pending--;d.loading=d.pending>0;
   if(draft!==d||!root)return;
   renderPreviews();
   st.hidden=!failed&&!d.loading;
   st.textContent=d.loading?"Reading photos…":failed?"Some photos couldn't be read. Try a JPEG or PNG image.":"";
   $("#foSave").disabled=d.loading||d.saving;
  };
 }
 form.onsubmit=async e=>{
  e.preventDefault();collect();
  if(d.loading||d.saving)return;
  const title=d.title.trim(),emptyLat=d.lat==null||String(d.lat).trim()==="",emptyLon=d.lon==null||String(d.lon).trim()==="";
  let err="";
  if(!d.items.length&&(!selected||(cache.get(selected)&&photoItems(cache.get(selected)).length)))err="Add at least one photo.";
  else if(!title)err="Give this oddity a title.";
  else if(!d.date)err="Choose the date you found it.";
  else if((!emptyLat||!emptyLon)&&! (validLoc(d.lat,d.lon)&&!emptyLat&&!emptyLon))err="Enter both a valid latitude and longitude, or clear the location.";
  if($("#foCategory").value==="__custom"&&!d.category)err="Write your category, or choose another option.";
  if(err){showError(err);return;}
  d.saving=true;$("#foSave").disabled=true;
  try{
   const saved=await saveRecord(selected,{title,note:d.note.trim(),date:d.date,category:d.category,lat:emptyLat?null:+d.lat,lon:emptyLon?null:+d.lon},d.items);
   selected=saved.key;draft=null;mode="detail";render(true);
  }catch(e2){d.saving=false;if(root){$("#foSave").disabled=false;showError(e2&&e2.message||"Could not save this oddity.");}}
 };
 renderPreviews();
}
async function onClick(e){
 const op=e.target.closest("[data-open]");
 if(op){selected=op.dataset.open;mode="detail";render(true);return;}
 const rm=e.target.closest("[data-remove]");
 if(rm&&draft){collect();draft.items.splice(+rm.dataset.remove,1);draft.changed=true;renderPreviews();return;}
 const b=e.target.closest("[data-act]");if(!b)return;
 const a=b.dataset.act;
 if(a==="close")close();
 else if(a==="list"){mode="list";selected=null;render(true);}
 else if(a==="cancel")back();
 else if(a==="new")startEdit(null);
 else if(a==="edit")startEdit(selected);
 else if(a==="delete"){
  const r=cache.get(selected);if(!r)return;
  if(!confirm('Delete "'+view(r).title+'"? This removes it from your Interesting Oddities'+(API.readSession()?' in all three field guides':'')+'.'))return;
  b.disabled=true;
  try{await remove(selected);selected=null;mode="list";render(true);}catch(err){b.disabled=false;showError("Could not delete this oddity.");}
 }else if(a==="camera"||a==="upload"){$(a==="camera"?"#foCamera":"#foUpload").click();}
 else if(a==="clearloc"){setLocation(null,null);const s=$("#foLocStatus");s.hidden=true;}
 else if(a==="locate"){
  const d=draft,s=$("#foLocStatus");s.hidden=false;
  if(!navigator.geolocation){s.textContent="Location isn't available on this device.";return;}
  s.textContent="Finding your location…";
  navigator.geolocation.getCurrentPosition(p=>{if(draft!==d||!root)return;setLocation(p.coords.latitude,p.coords.longitude);s.textContent="Current location added.";if(picker)picker.setView([p.coords.latitude,p.coords.longitude],15);},
   ()=>{if(draft===d&&root)s.textContent="Couldn't get your location. You can choose a spot on the map or enter coordinates.";},{enableHighAccuracy:true,timeout:12000});
 }else if(a==="pick"){
  collect();const box=$("#foPicker");
  if(picker){destroyPicker();box.hidden=true;return;}
  box.hidden=false;
  let center=[55.34,-131.64];
  if(validLoc(draft.lat,draft.lon))center=[+draft.lat,+draft.lon];
  else if(layerMap){const c=layerMap.getCenter();center=[c.lat,c.lng];}
  picker=L.map(box,{scrollWheelZoom:false}).setView(center,12);pickMarker=null;
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,maxNativeZoom:18,attribution:"Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community"}).addTo(picker);
  picker.on("click",ev=>setLocation(ev.latlng.lat,ev.latlng.lng));
  updatePicker();setTimeout(()=>picker&&picker.invalidateSize(),50);
  const s=$("#foLocStatus");s.hidden=false;s.textContent="Tap the map to place a pin.";
 }
}

setupEntries();
ready.then(()=>{updateEntries();drawMaps();}).catch(()=>{});
window.addEventListener("online",()=>schedule(300));
window.addEventListener("storage",e=>{if(e.key==="sh-field-guides-session"){renderStatus();if(API.readSession())schedule(800);}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){ready.then(refresh).catch(()=>{});if(API.readSession())schedule(600);}});
window.FieldOddities={ready,open,close,sync,quietSync,attachMap,mountJournal,account,exportBackup,importBackup,
 list:()=>active()};
})();
