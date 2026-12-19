/* ShroomDex on-device identification (v33; v35 adds the dex classifier head blended with the base model, see OD_MODEL.head).
   Runs a fungi classifier inside the browser. No API key, no cost, works offline once cached.
   Everything about the model lives in OD_MODEL below, so a different model can be swapped in
   by changing that one object (and its files in ml/). */
const OD_MODEL={
  id:'mlgraham-fungi-int8-341',          // change this when swapping models: saved fingerprints from another model are ignored
  name:'On-device fungi model (341 species and lichens)',
  dir:'../ml/',
  model:'../ml/fungi-int8.tflite',
  labels:'../ml/labels.txt',
  scripts:['../ml/tf-core.min.js','../ml/tf-backend-cpu.min.js','../ml/tf-tflite.min.js'],
  input:{size:160,crop:160/183,dtype:'int32'},   // validation crop: short side 183, centre crop 160
  outputs:{probs:'StatefulPartitionedCall_1:0',probDiv:256,embedding:'species_student_fungi_1/avg_pool_1/Mean',embZeroPoint:-128},
  topN:12,          // model guesses considered before mapping
  showN:5,          // guesses shown
  nn:{min:0.80,max:3},   // "matches your past finds": minimum cosine similarity, max matches shown
  fp:{db:'ff-od',store:'fp',max:3000},
  /* v35: dex classifier head on the model's 1280-value embedding, blended with the base model's own guesses.
     Includes an "other / not in your dex" class. Set enabled:false to go back to the v33 behaviour. */
  head:{enabled:true,weights:'ml/dex-head.bin',classes:'ml/dex-head.json',dim:1280,showN:5,extraBase:2}
};
/* Model label (Latin) -> dex id, for names that differ only by synonym or regional species split.
   Only used where the dex itself treats them as the same entry (see the dex "aka" names). */
const OD_SYN={'Lichenomphalia umbellifera':'lag','Gyromitra infula':'hfm','Armillaria ostoyae':'hon','Armillaria solidipes':'hon','Rozites caperata':'gyp','Hypomyces chrysospermus':'bee'};
/* Model labels for lichens that are kept in Interesting Oddities (oddity id). */
const OD_ODD_GENUS={Usnea:'usnea',Alectoria:'alectoria',Lobaria:'lobaria',Ricasolia:'lobaria',Peltigera:'peltigera',Cladonia:'pixie'};

const OD={model:null,labels:null,loading:null,map:null,fp:null,cache:new Map(),timing:{loadMs:null,lastInferMs:null,lastTotalMs:null}};

function odLoadScript(src){return new Promise((res,rej)=>{if(document.querySelector('script[data-od="'+src+'"]'))return res();const s=document.createElement('script');s.src=src;s.dataset.od=src;s.onload=()=>res();s.onerror=()=>rej(new Error('Could not load '+src));document.head.appendChild(s)})}
/* lazy: nothing is downloaded until the first identify */
OD.load=function(){if(OD.model)return Promise.resolve(OD.model);if(OD.loading)return OD.loading;
  OD.loading=(async()=>{const t0=performance.now();
    for(const s of OD_MODEL.scripts)await odLoadScript(s);
    tflite.setWasmPath(new URL(OD_MODEL.dir,location.href).href);
    const [m,txt]=await Promise.all([tflite.loadTFLiteModel(OD_MODEL.model),fetch(OD_MODEL.labels).then(r=>{if(!r.ok)throw new Error('labels '+r.status);return r.text()})]);
    OD.labels=txt.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);OD.model=m;
    if(OD_MODEL.head&&OD_MODEL.head.enabled){try{await OD.loadHead()}catch(e){console.warn('dex head not loaded, using base model mapping',e);OD.head=null}}OD.timing.loadMs=Math.round(performance.now()-t0);return m})();
  OD.loading.catch(()=>{OD.loading=null});return OD.loading};

async function odPixels(photo){const im=new Image();im.src=photo;await im.decode();
  const w=im.naturalWidth,h=im.naturalHeight,s=Math.min(w,h),cs=s*OD_MODEL.input.crop,n=OD_MODEL.input.size;
  const c=document.createElement('canvas');c.width=n;c.height=n;const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(im,(w-cs)/2,(h-cs)/2,cs,cs,0,0,n,n);const px=g.getImageData(0,0,n,n).data,a=new Int32Array(n*n*3);
  for(let i=0,j=0;i<px.length;i+=4){a[j++]=px[i];a[j++]=px[i+1];a[j++]=px[i+2]}return a}

/* returns {probs:Float32Array 0..1, emb:Float32Array (dequantised, not normalised)} */
OD.run=async function(photo){const hit=OD.cache.get(photo);if(hit)return hit;
  const t0=performance.now();await OD.load();const px=await odPixels(photo);
  const t1=performance.now();const inp=tf.tensor(px,[1,OD_MODEL.input.size,OD_MODEL.input.size,3],OD_MODEL.input.dtype);
  let out;try{out=OD.model.predict(inp)}finally{inp.dispose()}
  const O=OD_MODEL.outputs;let pt,et;
  if(out instanceof tf.Tensor){pt=out}else{pt=out[O.probs];et=O.embedding?out[O.embedding]:null}
  const probs=Float32Array.from(await pt.data(),v=>v/O.probDiv);
  const emb=et?Float32Array.from(await et.data(),v=>v-O.embZeroPoint):null;
  if(out instanceof tf.Tensor)out.dispose();else Object.values(out).forEach(t=>t.dispose());
  OD.timing.lastInferMs=Math.round(performance.now()-t1);OD.timing.lastTotalMs=Math.round(performance.now()-t0);
  const r={probs,emb};OD.cache.set(photo,r);if(OD.cache.size>12)OD.cache.delete(OD.cache.keys().next().value);return r};

/* ---------- mapping model labels to dex entries ---------- */
const odBinom=s=>{const m=String(s||'').trim().match(/^([A-Z][a-z]+)\s+([a-z-]+)/);return m?m[1]+' '+m[2]:null};
const odGenus=s=>{const m=String(s||'').trim().match(/^([A-Z][a-z]+)/);return m?m[1]:null};
function odBuildMap(){if(OD.map)return OD.map;const exact=new Map(),genus=new Map(),genusOnly=new Map();
  const add=(mp,k,id)=>{if(!k)return;if(!mp.has(k))mp.set(k,[]);if(!mp.get(k).includes(id))mp.get(k).push(id)};
  S.forEach(s=>{const l=String(s.l||'');const b=odBinom(l),g=odGenus(l);
    if(b)add(exact,b,s.id);else if(g&&!l.includes(','))add(genusOnly,g,s.id);
    add(genus,g,s.id);
    (s.a||[]).forEach(a=>{if(/\b(var|subsp|ssp|f)\./i.test(a))return;const ab=odBinom(a);if(ab){add(exact,ab,s.id);add(genus,odGenus(a),s.id)}})});
  Object.entries(OD_SYN).forEach(([lat,id])=>{if(byId(id))add(exact,lat,id)});
  return OD.map={exact,genus,genusOnly}}
/* -> {kind:'exact'|'genus'|'none', ids:[dex ids], latin, common, genus} */
OD.mapLabel=function(label){const M=odBuildMap();const latin=label.split(' (')[0].trim();const cm=(label.match(/\(([^)]*)\)/)||[])[1]||'';
  const b=odBinom(latin),g=odGenus(latin);
  if(b&&M.exact.has(b))return{kind:'exact',ids:M.exact.get(b).slice(),latin,common:cm,genus:g};
  if(g&&M.genusOnly.has(g))return{kind:'genus',ids:M.genusOnly.get(g).slice(),latin,common:cm,genus:g,genusEntry:true};
  if(g&&M.genus.has(g))return{kind:'genus',ids:M.genus.get(g).slice(),latin,common:cm,genus:g};
  return{kind:'none',ids:[],latin,common:cm,genus:g}};

/* ---------- fingerprints ("learn from my finds") in their own IndexedDB database ---------- */
const odDB=()=>new Promise((res,rej)=>{const r=indexedDB.open(OD_MODEL.fp.db,1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(OD_MODEL.fp.store))d.createObjectStore(OD_MODEL.fp.store,{keyPath:'k',autoIncrement:true})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
OD.fpAll=async function(){if(OD.fp)return OD.fp;try{const d=await odDB();OD.fp=await new Promise(r=>{const q=d.transaction(OD_MODEL.fp.store).objectStore(OD_MODEL.fp.store).getAll();q.onsuccess=()=>r(q.result||[]);q.onerror=()=>r([])})}catch(e){OD.fp=[]}return OD.fp};
OD.fpCount=async function(){return (await OD.fpAll()).filter(f=>f.m===OD_MODEL.id).length};
/* quantise an embedding to int8 to save space (cosine is unaffected in practice) */
function odPack(e){let mx=0;for(const v of e)if(v>mx)mx=v;const sc=mx>0?mx/127:1;const q=new Int8Array(e.length);for(let i=0;i<e.length;i++)q[i]=Math.max(-127,Math.min(127,Math.round(e[i]/sc)));return q}
function odCos(a,b){let d=0,na=0,nb=0;for(let i=0;i<a.length;i++){d+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i]}return na&&nb?d/Math.sqrt(na*nb):0}
/* small photo hash so re-saving the same photo replaces its old fingerprint */
function odHash(s){let h=5381;const step=Math.max(1,Math.floor(s.length/2000));for(let i=0;i<s.length;i+=step)h=((h*33)^s.charCodeAt(i))>>>0;return h.toString(36)+':'+s.length}
/* called when she confirms a species for a photo */
OD.remember=async function(photo,id,src,pct){try{if(!photo||!byId(id))return false;/* preview: 75% rule */if(!(typeof pct==='number'&&isFinite(pct)&&pct>=75))return false;const r=await OD.run(photo);if(!r.emb)return false;
  const all=await OD.fpAll(),ph=odHash(photo);const rec={id,m:OD_MODEL.id,t:Date.now(),src:src||'save',ph,v:odPack(r.emb),kind:'emb'};
  const d=await odDB();const old=all.filter(f=>f.ph===ph);
  await new Promise(res=>{const tx=d.transaction(OD_MODEL.fp.store,'readwrite'),os=tx.objectStore(OD_MODEL.fp.store);old.forEach(f=>os.delete(f.k));os.add(rec);tx.oncomplete=res;tx.onerror=res});
  OD.fp=null;const now=await OD.fpAll();
  if(now.length>OD_MODEL.fp.max){const drop=now.slice().sort((a,b)=>a.t-b.t).slice(0,now.length-OD_MODEL.fp.max);const d2=await odDB();await new Promise(res=>{const tx=d2.transaction(OD_MODEL.fp.store,'readwrite');drop.forEach(f=>tx.objectStore(OD_MODEL.fp.store).delete(f.k));tx.oncomplete=res;tx.onerror=res});OD.fp=null}
  return true}catch(e){console.warn('od remember',e);return false}};
OD.forgetPhoto=async function(photo){try{if(!photo)return;const ph=odHash(photo),all=await OD.fpAll(),old=all.filter(f=>f.ph===ph);if(!old.length)return;const d=await odDB();await new Promise(res=>{const tx=d.transaction(OD_MODEL.fp.store,'readwrite');old.forEach(f=>tx.objectStore(OD_MODEL.fp.store).delete(f.k));tx.oncomplete=res;tx.onerror=res});OD.fp=null}catch(e){}};
OD.nearest=async function(emb){if(!emb)return[];const all=(await OD.fpAll()).filter(f=>f.m===OD_MODEL.id&&f.v&&byId(f.id));const best=new Map();
  all.forEach(f=>{const c=odCos(emb,f.v);const b=best.get(f.id);if(!b||c>b.sim)best.set(f.id,{id:f.id,sim:c,n:0});best.get(f.id).n++});
  return [...best.values()].filter(x=>x.sim>=OD_MODEL.nn.min).sort((a,b)=>b.sim-a.sim).slice(0,OD_MODEL.nn.max)};

/* ---------- dex head (v35) ---------- */
function odF16(u16){const s=(u16&0x8000)?-1:1,e=(u16>>10)&0x1f,f=u16&0x3ff;if(e===0)return s*Math.pow(2,-14)*(f/1024);if(e===31)return f?NaN:s*Infinity;return s*Math.pow(2,e-15)*(1+f/1024)}
OD.loadHead=async function(){const H=OD_MODEL.head;
  const [buf,meta]=await Promise.all([fetch(H.weights).then(r=>{if(!r.ok)throw new Error('head '+r.status);return r.arrayBuffer()}),fetch(H.classes).then(r=>{if(!r.ok)throw new Error('head classes '+r.status);return r.json()})]);
  const cls=meta.classes,n=cls.length,dim=H.dim,u=new Uint16Array(buf);
  if(u.length!==n*dim+n)throw new Error('head size mismatch');
  const W=new Float32Array(n*dim),b=new Float32Array(n);
  for(let i=0;i<n*dim;i++)W[i]=odF16(u[i]);for(let i=0;i<n;i++)b[i]=odF16(u[n*dim+i]);
  OD.head={cls,n,dim,W,b,meta,other:cls.indexOf(meta.other)}};
/* blended scores: head log-probs (temperature T) + w * log(base model probability mapped onto the dex);
   w rises to w2 when the head is unsure (max prob < tau). A confident base-model match to a deadly species is always put first.
   returns {list:[{id,p}] dex only, sorted; unsure: true when "other / not in your dex" wins; pOther} */
OD.headScores=function(emb,probs){const h=OD.head;if(!h||!emb)return null;const M=h.meta;let norm=0;for(let i=0;i<h.dim;i++)norm+=emb[i]*emb[i];norm=Math.sqrt(norm)||1;
  const z=new Float64Array(h.n);let mx=-Infinity;
  for(let c=0;c<h.n;c++){let s=0,o=c*h.dim;for(let i=0;i<h.dim;i++)s+=h.W[o+i]*emb[i];s=(s/norm+h.b[c])/M.T;z[c]=s;if(s>mx)mx=s}
  let se=0;for(let c=0;c<h.n;c++)se+=Math.exp(z[c]-mx);const lse=mx+Math.log(se);let pm=0;
  for(let c=0;c<h.n;c++){z[c]-=lse;pm=Math.max(pm,Math.exp(z[c]))}
  const ww=pm<M.tau?M.w2:M.w,S=Float64Array.from(z);
  if(ww&&probs){const B=new Float64Array(h.n);
    for(let j=0;j<M.bmap.length;j++)for(const e of M.bmap[j])if(e.length===2)B[e[0]]+=probs[j];
    for(let j=0;j<M.bmap.length;j++)for(const e of M.bmap[j])if(e.length===3)B[e[0]]=Math.max(B[e[0]],probs[j]*e[1]);
    let bs=0;for(let c=0;c<h.n;c++)bs+=B[c];bs=Math.max(bs,1e-9);
    for(let c=0;c<h.n;c++)S[c]+=ww*Math.log(B[c]/bs+M.eps)}
  if(h.other>=0)S[h.other]+=M.otherBias;
  if(probs){let j=0;for(let i=1;i<probs.length;i++)if(probs[i]>probs[j])j=i;const e=M.bmap[j];
    if(e&&e.length===1&&e[0].length===2&&e[0][0]!==h.other&&M.deadly.includes(h.cls[e[0][0]])&&probs[j]>=M.deadlyP){let m2=-Infinity;for(const v of S)m2=Math.max(m2,v);S[e[0][0]]=m2+1}}
  let m3=-Infinity;for(const v of S)m3=Math.max(m3,v);let tot=0;const ex=Array.from(S,v=>{const x=Math.exp(v-m3);tot+=x;return x});
  const all=Array.from(S,(v,c)=>({id:h.cls[c],s:v,p:ex[c]/tot})).sort((a,b)=>b.s-a.s);
  return {all,list:all.filter(x=>x.id!==M.other&&byId(x.id)),unsure:all[0].id===M.other,pOther:h.other>=0?ex[h.other]/tot:0}};

/* ---------- identification ---------- */
OD.rank=function(probs){return Array.from(probs,(p,i)=>[i,p]).sort((a,b)=>b[1]-a[1]).slice(0,OD_MODEL.topN)}
/* mushroom identify: returns an array like Claude's (id, pct, why) with extra fields od/mk/genus/nn/past, plus .outside and .nn */
OD.identifyBase=async function(photo){const r=await OD.run(photo);const ranked=OD.rank(r.probs);const out=[],seen=new Set(),outside=[];
  for(const [i,p] of ranked){if(out.length>=OD_MODEL.showN)break;const lab=OD.labels[i]||'';const m=OD.mapLabel(lab);const pct=Math.round(p*100);
    const nm=m.latin+(m.common&&m.common.toLowerCase()!==m.latin.toLowerCase()?' ('+m.common+')':'');
    if(m.kind==='none'){if(p>=0.02&&outside.length<3)outside.push({name:nm,latin:m.latin,pct,genus:m.genus});continue}
    if(out.length&&p<0.01)continue;
    for(const id of m.ids.slice(0,m.kind==='genus'?3:2)){if(seen.has(id)||out.length>=OD_MODEL.showN+2)continue;seen.add(id);
      out.push({id,pct,mk:m.kind,genus:m.genus,ml:nm,why:m.kind==='exact'?'On-device model: '+nm:'close relative (genus '+m.genus+'): model says '+nm})}}
  const nn=await OD.nearest(r.emb);
  nn.forEach(x=>{const ex=out.find(o=>o.id===x.id);if(ex){ex.past=Math.round(x.sim*100)}else{seen.add(x.id);out.push({id:x.id,pct:null,mk:'past',past:Math.round(x.sim*100),nn:1,why:'matches your past finds ('+Math.round(x.sim*100)+'% similar)'})}});
  out.status=out.length?'ok':'not_in_dex';out.note='';out.raw=1;out.od=1;out.outside=outside;out.nn=nn;out.top=ranked.slice(0,5).map(([i,p])=>({label:OD.labels[i],pct:Math.round(p*100)}));
  return out};
/* mushroom identify (v35): head+base blend first, then up to extraBase of the base model's other dex guesses, past-find matches kept */
OD.identify=async function(photo){const base=await OD.identifyBase(photo);
  const r=await OD.run(photo);const hs=OD.head?OD.headScores(r.emb,r.probs):null;
  if(!hs||!hs.list.length)return base;
  const H=OD_MODEL.head,out=[],seen=new Set();
  hs.list.slice(0,H.showN).forEach(x=>{seen.add(x.id);out.push({id:x.id,pct:Math.round(x.p*100),mk:'head',why:'ShroomDex classifier (trained for your dex, blended with the base model)'})});
  const ex=base.filter(m=>!seen.has(m.id)&&(m.mk==='genus'||m.mk==='exact')).sort((a,b)=>(a.mk==='genus'?0:1)-(b.mk==='genus'?0:1));
  ex.slice(0,H.extraBase).forEach(m=>{seen.add(m.id);out.push(Object.assign({},m,{fromBase:1}))});
  base.filter(m=>m.mk==='past'&&!seen.has(m.id)).forEach(m=>{seen.add(m.id);out.push(m)});
  (base.nn||[]).forEach(x=>{const e=out.find(o=>o.id===x.id);if(e)e.past=Math.round(x.sim*100)});
  out.status='ok';out.note='';out.raw=1;out.od=1;out.outside=base.outside;out.nn=base.nn;out.top=base.top;out.head=1;out.unsure=hs.unsure;out.pOther=Math.round(hs.pOther*100);
  return out};
/* oddity identify: lichens map to oddity entries; fungi guesses are listed as a hint */
OD.identifyOdd=async function(photo){const r=await OD.run(photo);const ranked=OD.rank(r.probs);const out=[],seen=new Set(),fungi=[];let lichen=0,total=0;
  for(const [i,p] of ranked.slice(0,8)){const lab=OD.labels[i]||'';const latin=lab.split(' (')[0].trim();const g=odGenus(latin);const pct=Math.round(p*100);total+=p;
    const oid=OD_ODD_GENUS[g];
    if(oid&&typeof ODX!=='undefined'&&ODX[oid]){lichen+=p;if(!seen.has(oid)){seen.add(oid);out.push({id:oid,pct,why:'On-device model: '+lab+(latin.startsWith(g+' ')&&!['Cladonia'].includes(g)?'':'')})}}
    else if(fungi.length<3)fungi.push({label:lab,pct,map:OD.mapLabel(lab)})}
  out.status='ok';out.note='';out.raw=1;out.od=1;out.fungi=fungi;out.lichenShare=total?lichen/ranked.slice(0,8).reduce((a,x)=>a+x[1],0):0;return out};

/* ---------- display ---------- */
OD.candHtml=function(c){let h='<p class="pfh">On-device guesses <small class="mute">(runs on your phone, free)</small></p>';
  const dz=c.filter(m=>byId(m.id)&&byId(m.id).h==='deadly');
  if(!c.length)h+='<p class="idn">The on-device model did not find a close match in your dex.</p>';
  if(c.unsure)h+='<p class="idn"><b>Not sure / probably not in your dex.</b> The classifier thinks this looks most like something outside your dex (or not a mushroom). The closest dex matches are listed below, so compare carefully before saving.</p>';
  const row=(m,top)=>{const s=byId(m.id);if(!s)return'';let tag='';
    if(m.mk==='genus')tag='<br><small class="odtag"><b>close relative (genus '+esc(m.genus)+')</b>, not an exact ID · '+(m.genusEntry?'your dex lists this one as the whole genus · ':'')+'model says <i>'+esc(m.ml)+'</i></small>';
    else if(m.mk==='past')tag='<br><small class="odtag"><b>matches your past finds</b> · '+m.past+'% similar</small>';
    else if(m.fromBase)tag='<br><small>base model: '+esc(m.why)+'</small>';
    else tag='<br><small>'+esc(m.why)+'</small>';
    if(m.past!=null&&m.mk!=='past')tag+='<br><small class="odtag"><b>matches your past finds</b> · '+m.past+'% similar</small>';
    return '<button class="cand'+(top?' top':'')+'" data-id="'+m.id+'">'+art(s,'','')+'<span><b>'+esc(s.n)+'</b> '+(m.mk==='genus'?'':confB(m.pct))+'<br><small><i>'+esc(s.l)+'</i></small>'+tag+'</span></button>'};
  if(c.length){h+=row(c[0],true);if(c.length>1)h+='<p class="pfh">Other possibilities</p>'+c.slice(1).map(m=>row(m,false)).join('')}
  if(c.outside&&c.outside.length)h+='<p class="idn">Model guesses not in your dex: '+c.outside.map(o=>'<i>'+esc(o.name)+'</i>'+(o.pct?' '+o.pct+'%':'')).join(', ')+'</p>';
  if(dz.length)h+='<p class="lowc">⚠ Deadly lookalike among the candidates ('+dz.map(m=>esc(byId(m.id).n)).join(', ')+'). Double-check before eating anything.</p>';
  h+='<p class="lowc">⚠ On-device guesses are a best guess from a photo, never advice about what is safe to eat.</p>';
  return h};
OD.oddHtml=function(c){let h='<p class="pfh">On-device check <small class="mute">(runs on your phone, free)</small></p>';
  if(c.length)h+=c.map((m,i)=>'<button class="cand ocd'+(i?'':' top')+'" data-id="'+m.id+'">'+oIcon(m.id)+'<span><b>'+esc(ODX[m.id].n)+'</b> '+confB(m.pct)+'<br><small>'+esc(m.why)+'</small></span></button>').join('');
  if(c.fungi&&c.fungi.length){const f=c.fungi[0];const dz=byId(f.map.ids[0]);
    h+='<p class="'+(c.lichenShare<0.3?'idn':'mute sm')+'">'+(c.lichenShare<0.3?'This may be a mushroom or other fungus. ':'')+'On-device fungi model top guess: <i>'+esc(f.label.split(' (')[0])+'</i>'+(f.map.ids.length&&dz?' ('+(f.map.kind==='genus'?'close relative in your dex: ':'in your dex: ')+esc(f.map.ids.map(id=>byId(id).n).join(', '))+')':'')+'. If it is a mushroom, tap Cancel and choose Mushroom instead.</p>'}
  if(!c.length&&!(c.fungi&&c.fungi.length))h+='<p class="idn">No on-device guess. Pick below.</p>';
  return h};
OD.secondBtn=function(id,done){let key='';try{key=(localStorage.getItem('ff-key')||'').trim()}catch(e){}
  if(done)return'';
  return key?'<button class="btn alt od2" id="'+id+'">Get a second opinion</button><p class="mute sm">Optional. Sends the photo to Claude (about 2–3¢ of your Anthropic credit).</p>'
    :'<p class="mute sm">Second opinion (Claude) is off: no key saved. On-device guesses work without one.</p>'};
OD.hasKey=function(){try{return !!(localStorage.getItem('ff-key')||'').trim()}catch(e){return false}};
