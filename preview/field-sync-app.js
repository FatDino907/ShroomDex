
/* ---- ShroomDex Preview adapter for the shared login (Preview only) ----
   Reads and writes the same "st" record the app already saves in IndexedDB "ff" (version 1, store "kv").
   It never changes that database's version, stores or record shapes. Sync bookkeeping is in "sh-field-sync". */
(function(){
  const APP = "shroomdex";
  const rawGet = ()=>new Promise((res)=>{ try{ const r=indexedDB.open("ff",1); r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); }; r.onsuccess=()=>{ const d=r.result; try{ const q=d.transaction("kv").objectStore("kv").get("st"); q.onsuccess=()=>{ d.close(); res(q.result); }; q.onerror=()=>{ d.close(); res(undefined); }; }catch(e){ d.close(); res(undefined); } }; r.onerror=()=>res(undefined); }catch(e){ res(undefined); } });
  const rawPut = (v)=>new Promise((res)=>{ try{ const r=indexedDB.open("ff",1); r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); }; r.onsuccess=()=>{ const d=r.result; const x=d.transaction("kv","readwrite"); x.objectStore("kv").put(v,"st"); x.oncomplete=()=>{ d.close(); res(true); }; x.onerror=()=>{ d.close(); res(false); }; }; r.onerror=()=>res(false); }catch(e){ res(false); } });
  // Read the saved copy without replacing objects that open ShroomDex popups still refer to.
  async function savedSt(){
    for(let i=0;i<5;i++){
      const v = await rawGet();
      if(v && typeof v==="object") return v;
      await new Promise(r=>setTimeout(r, 150));
    }
    if(typeof st==="object" && st){ st.got = st.got || {}; st.finds = st.finds || []; return st; }
    throw new Error("ShroomDex is still loading its saved finds. Sync will try again.");
  }
  async function loadSt(){
    const v = await savedSt();
    Object.keys(st).forEach(k=>{ if(!(k in v)) delete st[k]; });
    Object.assign(st, v);
    st.finds = st.finds || []; return st;
  }
  async function persist(){ progress(); if(!(await rawPut(st))) throw new Error("Could not save synced finds on this device."); }
  const isData = s => typeof s==="string" && s.startsWith("data:");
  function splitFind(f){
    const data = Object.assign({}, f); const photos = {};
    if(isData(data.p)){ photos.p = data.p; delete data.p; }
    if(Array.isArray(data.x)){
      data.x = data.x.map((x,i)=>{
        if(isData(x)){ photos["x"+i] = x; return null; }
        if(x && typeof x==="object" && isData(x.p)){ photos["x"+i] = x.p; const y = Object.assign({}, x); delete y.p; return y; }
        return x;
      });
    }
    return {data, photos};
  }
  function joinFind(data, photos){
    const f = Object.assign({}, data); photos = photos || {};
    if(photos.p) f.p = photos.p;
    if(Array.isArray(f.x)){
      f.x = f.x.map((x,i)=>{
        const ph = photos["x"+i];
        if(!ph) return x;
        if(x===null) return ph;
        return Object.assign({}, x, { p: ph });
      });
    } else if(typeof f.xCount==="number"){
      const n=f.xCount; delete f.xCount; const x=[]; for(let i=0;i<n;i++){ if(photos["x"+i]) x.push(photos["x"+i]); } if(x.length) f.x = x;
    }
    return f;
  }
  const fkey2 = f => f.t + ":" + f.id;
  // Change only the counts affected by synced finds, keeping species collected in other ways.
  const bump = (id, n)=>{ if(!id) return; st.got = st.got || {}; const v = (st.got[id]||0) + n; if(v>0) st.got[id]=v; else delete st.got[id]; };
  const adapter = {
    app: APP,
    sharedOddities: true,
    async readLocal(){
      const cur = await savedSt();
      const out = [], seen = {};
      (cur.finds||[]).forEach(f=>{ if(!f || !f.id || !f.t) return; let k = fkey2(f); if(seen[k]){ seen[k]++; k = k + "#" + seen[k]; } else seen[k]=1; const s = splitFind(f); out.push({ kind:"find", record_id:k, data:s.data, photos:s.photos, born: f.t }); });
      (cur.later||[]).forEach(f=>{ if(!f || !f.t) return; const s = splitFind(f); out.push({ kind:"later", record_id:String(f.t), data:s.data, photos:s.photos, born: f.t }); });
      try{ const look = localStorage.getItem("ff-look"); if(look) out.push({ kind:"setting", record_id:"look", data:{ value: JSON.parse(look) } }); }catch(e){}
      if(window.FieldTextSize) window.FieldTextSize.readLocal().forEach(r=>out.push(r));
      if(window.FieldFontStyle) window.FieldFontStyle.readLocal().forEach(r=>out.push(r));
      return out;
    },
    async applyRemote(changes){
      await loadSt();
      let findsChanged = false;
      changes.forEach(c=>{
        if(c.kind==="find"){
          const base = c.record_id.split("#")[0];
          const idx = []; (st.finds||[]).forEach((f,i)=>{ if(f && fkey2(f)===base) idx.push(i); });
          const n = c.record_id.includes("#") ? Number(c.record_id.split("#")[1]) - 1 : 0;
          const i = idx.length > n ? idx[n] : -1;
          if(c.deleted){ if(i>=0){ const old = st.finds.splice(i,1)[0]; bump(old.id, -1); findsChanged = true; } return; }
          const f = joinFind(c.data, c.photos);
          if(i>=0){ const old = st.finds[i]; if(old.id !== f.id){ bump(old.id,-1); bump(f.id,1); } st.finds[i] = f; }
          else { st.finds.push(f); bump(f.id,1); }
          findsChanged = true;
        } else if(c.kind==="later"){
          st.later = st.later || [];
          const i = st.later.findIndex(f=>f && String(f.t)===c.record_id);
          if(c.deleted){ if(i>=0) st.later.splice(i,1); return; }
          const f = joinFind(c.data, c.photos); if(i>=0) st.later[i] = f; else st.later.push(f);
        } else if(c.kind==="setting" && c.record_id==="text-size"){
          if(window.FieldTextSize) window.FieldTextSize.applyRemote(c);
        } else if(c.kind==="setting" && c.record_id==="font-style"){
          if(window.FieldFontStyle) window.FieldFontStyle.applyRemote(c);
        } else if(c.kind==="setting" && c.record_id==="look" && !c.deleted && c.data && c.data.value){
          try{ localStorage.setItem("ff-look", JSON.stringify(c.data.value)); if(typeof applyLook==="function") applyLook(getLook()); if(typeof drawSettingsThemes==="function" && document.getElementById("settings") && !document.getElementById("settings").hidden) drawSettingsThemes(); }catch(e){}
        }
      });
      await persist();
    },
    async snapshot(){ return await savedSt(); },
    openSettings(){ tab("s"); },
    async replaceAll(){
      await loadSt();
      st.finds = []; st.later = []; st.odd = []; st.got = {};
      await persist();
    },
    afterApply(){ try{ hud(); }catch(e){} try{ drawMap(); }catch(e){} try{ if(!document.getElementById("dex").hidden) drawDex(); }catch(e){} try{ if(typeof drawSettingsThemes==="function" && document.getElementById("settings") && !document.getElementById("settings").hidden) drawSettingsThemes(); }catch(e){} try{ if(typeof drawAch==="function" && document.getElementById("ach") && !document.getElementById("ach").hidden) drawAch(); }catch(e){} }
  };
  const css = document.createElement("style");
  css.textContent = "#fgsCard{max-width:520px;margin:18px auto 6px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--panel);text-align:left;color:var(--ink)}.fgs-h{margin:0 0 6px;font-size:1.0625rem;color:var(--rust)}.fgs-note{font-size:0.8125rem;margin:6px 0;color:var(--ink)}.fgs-small{font-size:0.75rem;color:var(--mute)}.fgs-notice{font-weight:bold}.fgs-l{display:block;margin:8px 0 2px;font-size:0.8125rem}.fgs-i{display:block;width:100%;box-sizing:border-box;margin-top:3px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}.fgs-brow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}#fgsCard .fgs-btn{font:inherit;font-size:0.875rem;padding:7px 14px;border-radius:999px;border:1.5px solid var(--rust);background:var(--rust);color:#fff8ee;text-decoration:none;cursor:pointer}#fgsCard .fgs-btn.alt{background:transparent;color:var(--rust)}#fgsCard .fgs-link{font:italic inherit;font-size:0.8125rem;background:none;border:0;text-decoration:underline;color:var(--ink2);cursor:pointer;padding:6px}.fgs-choice{margin-top:10px;padding:8px 10px;border:1px dashed var(--line);border-radius:10px}";
  document.head.appendChild(css);
  const sync = FieldSync.createSync(adapter);
  window.mountSettingsSync = function(){
    const host = document.getElementById("settings");
    const card = host && host.querySelector("#fgsCard");
    if(card) sync.mount(card, "shroom");
  };
  window.mountSettingsSync();
  sync.start();
  window.__fieldSync = sync;
})();
