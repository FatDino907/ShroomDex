/* ===== Strawberry Hills shared login + sync (Dec 29, 2026) =====
   One email + password for FloraDex, AvianDex and ShroomDex Preview.
   The session lives in localStorage "sh-field-guides-session", shared by all three apps on fatdino907.github.io.
   Sync bookkeeping lives in its own IndexedDB database "sh-field-sync" (never in the apps' own stores).
   Rules: sync only merges. It never clears local finds because the account is empty, and never clears the
   account because the device is empty. Edits: newest wins. Deletions travel as deleted markers.
   API keys are never uploaded. */
(function(){
"use strict";
const SB_URL = "https://qsitchhtxkctpzqifdqk.supabase.co";
const SB_KEY = "sb_publishable_cR8Bc_R-6JM3YWYNED215Q_KgbH6TWM";
const SESS_KEY = "sh-field-guides-session";
const META_DB = "sh-field-sync";
const BUCKET = "field-photos";

/* ---------- small IndexedDB kv (separate database) ---------- */
function mdb(){ return new Promise((res,rej)=>{ const r=indexedDB.open(META_DB,1); r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains("kv")) r.result.createObjectStore("kv"); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function mGet(k){ try{ const d=await mdb(); return await new Promise(r=>{ const q=d.transaction("kv").objectStore("kv").get(k); q.onsuccess=()=>r(q.result); q.onerror=()=>r(undefined); }); }catch(e){ return undefined; } }
async function mSet(k,v){ try{ const d=await mdb(); return await new Promise(r=>{ const x=d.transaction("kv","readwrite"); x.objectStore("kv").put(v,k); x.oncomplete=()=>r(true); x.onerror=()=>r(false); }); }catch(e){ return false; } }

/* ---------- session (shared across the three apps) ---------- */
function readSession(){ try{ const s=JSON.parse(localStorage.getItem(SESS_KEY)||"null"); return s && s.access_token ? s : null; }catch(e){ return null; } }
function writeSession(s){ try{ if(s) localStorage.setItem(SESS_KEY, JSON.stringify(s)); else localStorage.removeItem(SESS_KEY); }catch(e){} }
function sessionFromAuth(j, email){
  if(!j || !j.access_token) return null;
  const u = j.user || {};
  return { access_token:j.access_token, refresh_token:j.refresh_token||"", expires_at: j.expires_at ? j.expires_at*1000 : Date.now()+((j.expires_in||3600)*1000), email: u.email || email || "", user_id: u.id || "" };
}
function friendly(msg, status){
  const m = String(msg||"");
  if(/invalid login credentials/i.test(m)) return "That email or password didn't match. Try again, or use Forgot password.";
  if(/email not confirmed/i.test(m)) return "Please open the confirmation email first, then sign in.";
  if(/already registered|already exists/i.test(m)) return "That email already has a login. Use Sign in instead.";
  if(/password should be at least/i.test(m)) return m.replace(/^./, c=>c.toUpperCase());
  if(/signups not allowed|signup.*disabled/i.test(m)) return "New logins are turned off for this project. If you already made yours, use Sign in.";
  if(/rate limit|too many/i.test(m) || status===429) return "Too many tries or emails for now. Please wait a little and try again.";
  if(/unable to validate email|invalid.*email/i.test(m)) return "That email address doesn't look right.";
  if(status===540 || /project is paused|paused/i.test(m)) return "The login service is paused. Your finds are safe on this device; sync will catch up once it is turned back on.";
  return m || ("Something went wrong" + (status ? " (HTTP "+status+")" : "") + ".");
}
class NetErr extends Error {}
async function sbFetch(path, opts){
  opts = opts || {};
  const headers = Object.assign({ apikey: SB_KEY }, opts.headers||{});
  if(opts.body && !(opts.body instanceof Blob) && !headers["content-type"]) headers["content-type"] = "application/json";
  if(!headers.authorization) headers.authorization = "Bearer " + SB_KEY;
  const ctl = typeof AbortController==="function" ? new AbortController() : null;
  const tm = ctl ? setTimeout(()=>ctl.abort(), opts.timeoutMs || 25000) : null;
  let r;
  try{
    r = await fetch(SB_URL + path, Object.assign({}, opts, { headers, signal: ctl ? ctl.signal : opts.signal }));
    if(opts.rawBlob){
      if(!r.ok){ const e=new Error("Could not download a photo (HTTP "+r.status+")."); e.status=r.status; throw e; }
      return await r.blob();
    }
    if(opts.raw) return r;
    const txt = await r.text();
    let j=null; try{ j = txt ? JSON.parse(txt) : null; }catch(e){ j=null; }
    if(!r.ok){ const msg = j && (j.msg || j.error_description || j.message || j.error || j.error_code) || ""; const er = new Error(friendly(msg, r.status)); er.status=r.status; er.code = j && (j.error_code || j.code); throw er; }
    return j;
  }catch(e){
    if(e && e.name==="AbortError") throw new NetErr("Sync timed out while talking to the server. Your finds are safe on this device — tap Sync now to continue.");
    if(e instanceof NetErr || e.status) throw e;
    throw new NetErr(navigator.onLine===false ? "You're offline. Changes are saved on this device and will sync when you're back online." : "Could not reach the login service. It may be paused or unreachable. Your finds are safe on this device.");
  }finally{
    if(tm) clearTimeout(tm);
  }
}
let refreshing = null;
async function freshSession(){
  let s = readSession(); if(!s) return null;
  if(s.expires_at && s.expires_at - Date.now() > 90000) return s;
  if(!s.refresh_token) return s;
  if(!refreshing){
    const run = async ()=>{
      // Another of the three apps may have refreshed already (refresh tokens rotate).
      const cur = readSession(); if(!cur) return null;
      if(cur.expires_at && cur.expires_at - Date.now() > 90000) return cur;
      try{
        const j = await sbFetch("/auth/v1/token?grant_type=refresh_token", { method:"POST", body: JSON.stringify({ refresh_token: cur.refresh_token }) });
        const ns = sessionFromAuth(j, cur.email); if(ns){ writeSession(ns); return ns; }
        return cur;
      }catch(e){
        if(e instanceof NetErr) throw e;
        const again = readSession();
        if(again && again.refresh_token !== cur.refresh_token) return again;
        if(e.status===400 || e.status===401 || e.status===403){ writeSession(null); const er=new Error("Your sign-in expired. Please sign in again. Your finds are still on this device."); er.signedOut=true; throw er; }
        throw e;
      }
    };
    refreshing = (navigator.locks && navigator.locks.request) ? navigator.locks.request("sh-field-guides-refresh", run) : run();
    refreshing = refreshing.finally(()=>{ refreshing=null; });
  }
  return refreshing;
}
async function authed(path, opts){
  opts = Object.assign({}, opts||{});
  let s = await freshSession();
  if(!s){ const e=new Error("Please sign in first."); e.signedOut=true; throw e; }
  const go = ss => sbFetch(path, Object.assign({}, opts, { headers: Object.assign({}, opts.headers||{}, { authorization: "Bearer " + ss.access_token }) }));
  try{ return await go(s); }
  catch(e){
    if(e.status===401){ const cur=readSession(); if(cur){ cur.expires_at = 0; writeSession(cur); } s = await freshSession(); if(s) return go(s); }
    throw e;
  }
}

/* ---------- helpers ---------- */
function stable(v){ if(v===null || typeof v!=="object") return JSON.stringify(v===undefined?null:v); if(Array.isArray(v)) return "["+v.map(stable).join(",")+"]"; return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+stable(v[k])).join(",")+"}"; }
function hash(str){ let h1=0x811c9dc5, h2=0x01000193 ^ 0x5bd1e995; for(let i=0;i<str.length;i++){ const c=str.charCodeAt(i); h1=Math.imul(h1 ^ c, 16777619)>>>0; h2=Math.imul(h2 ^ c, 2246822519)>>>0; } return h1.toString(36)+"."+h2.toString(36)+"."+str.length; }
function dataURLtoBlob(d){ const m=/^data:([^;,]+)?(;base64)?,(.*)$/s.exec(d||""); if(!m) return null; const type=m[1]||"image/jpeg"; if(m[2]){ const bin=atob(m[3]); const a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return new Blob([a],{type}); } return new Blob([decodeURIComponent(m[3])],{type}); }
function blobToDataURL(b){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(r.error); r.readAsDataURL(b); }); }
function safeName(s){ return String(s).replace(/[^A-Za-z0-9._-]/g, c=>"_"+c.charCodeAt(0).toString(16)); }
function fmtTime(t){ try{ return new Date(t).toLocaleString([], {month:"short", day:"numeric", hour:"numeric", minute:"2-digit"}); }catch(e){ return ""; } }
const rk = r => r.kind + "|" + r.record_id;
async function mapLimit(items, limit, fn){
  const out = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async ()=>{
    while(i < items.length){ const idx = i++; out[idx] = await fn(items[idx], idx); }
  });
  await Promise.all(workers);
  return out;
}

/* ---------- the sync engine ---------- */
function createSync(ad){
  const APP = ad.app;
  const MK = APP + ":meta";
  let meta = null, running = null, queued = false, timer = null, ui = null, linkMode = null, activeStatus = "";

  async function loadMeta(){ if(!meta){ meta = (await mGet(MK)) || {}; meta.recs = meta.recs || {}; } return meta; }
  async function saveMeta(){ if(meta) await mSet(MK, meta); }

  function status(text, kind){
    activeStatus = text || "";
    if(meta){ meta.status = activeStatus; meta.statusKind = kind||""; }
    const el = ui && ui.host && ui.host.querySelector("#fgsStatus");
    if(el && running && activeStatus){ el.textContent = baseStatus(); return; }
    if(ui) ui.render();
  }
  function baseStatus(){
    const s = readSession();
    if(!s) return "Not signed in. Your finds stay on this device.";
    if(meta && meta.owner && meta.owner !== s.user_id) return "Signed in as "+(s.email||"another account")+". This device's finds belong to "+(meta.ownerEmail||"a different login")+", so nothing is synced or mixed. Sign out to keep using them here, or choose below.";
    if(activeStatus) return "Signed in as "+(s.email||"you")+". "+activeStatus;
    if(navigator.onLine===false) return "Signed in as "+(s.email||"you")+". Offline: changes are saved here and will sync when you're back online.";
    if(meta && meta.lastError) return "Signed in as "+(s.email||"you")+". Last sync didn't finish: "+meta.lastError + (meta.lastSync ? " Last good sync "+fmtTime(meta.lastSync)+"." : "");
    if(meta && meta.pending) return "Signed in as "+(s.email||"you")+". Changes are waiting to sync." + (meta.lastSync ? " Last synced "+fmtTime(meta.lastSync)+"." : "");
    if(meta && meta.lastSync){
      if(Date.now() - meta.lastSync < 60000) return "Signed in as "+(s.email||"you")+". Synced just now.";
      return "Signed in as "+(s.email||"you")+". Last synced "+fmtTime(meta.lastSync)+".";
    }
    return "Signed in as "+(s.email||"you")+". Not synced yet.";
  }

  async function uploadPhoto(uid, kind, id, field, dataUrl){
    const blob = dataURLtoBlob(dataUrl); if(!blob) return null;
    const ext = blob.type==="image/png" ? "png" : blob.type==="image/webp" ? "webp" : "jpg";
    const path = uid + "/" + APP + "/" + kind + "/" + safeName(id) + "/" + safeName(field) + "." + ext;
    await authed("/storage/v1/object/" + BUCKET + "/" + path.split("/").map(encodeURIComponent).join("/"), { method:"POST", body: blob, headers: { "content-type": blob.type, "x-upsert": "true" } });
    return path;
  }
  async function downloadPhoto(path){
    const b = await authed("/storage/v1/object/" + BUCKET + "/" + path.split("/").map(encodeURIComponent).join("/"), { rawBlob:true, timeoutMs:30000 });
    return blobToDataURL(b);
  }
  async function fetchRemote(){
    const out = []; let from = 0;
    for(;;){
      const rows = await authed("/rest/v1/field_records?app=eq."+APP+"&select=kind,record_id,payload,photo_paths,deleted,client_updated_at&order=kind,record_id", { headers: { Range: from+"-"+(from+999), "Range-Unit":"items" } });
      (rows||[]).forEach(r=>out.push(r));
      if(!rows || rows.length < 1000) break;
      from += 1000;
    }
    return ad.sharedOddities ? out.filter(r=>r.kind!=="odd") : out;
  }
  async function pushRows(rows){
    for(let i=0;i<rows.length;i+=50){
      await authed("/rest/v1/field_records?on_conflict=user_id,app,kind,record_id", { method:"POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows.slice(i, i+50)) });
    }
  }

  async function doSync(reason){
    await loadMeta();
    const s0 = readSession();
    if(!s0){ if(ui) ui.render(); return; }
    // If another app on this device belongs to a different login, don't mix that device's data into this one.
    if(!meta.owner){
      for(const other of ["floradex","aviandex","shroomdex"]){
        if(other===APP) continue;
        const om = await mGet(other+":meta");
        if(om && om.owner && om.owner !== s0.user_id){ meta.owner = om.owner; meta.ownerEmail = om.ownerEmail || ""; await saveMeta(); break; }
      }
    }
    if(meta.owner && meta.owner !== s0.user_id){ if(ui) ui.render(); return; }
    if(navigator.onLine===false){ meta.pending = true; await saveMeta(); if(ui) ui.render(); return; }
    activeStatus = "Syncing…";
    if(ui) ui.render();
    let uid = s0.user_id;
    try{
      if(!uid){
        const u = await authed("/auth/v1/user", {});
        if(u && u.id){ uid = u.id; s0.user_id = uid; if(u.email) s0.email = u.email; writeSession(s0); }
        else throw new Error("Your sign-in is missing its account ID. Please sign out and sign in again.");
      }
      if(ad.sharedOddities && window.FieldOddities){ try{ await window.FieldOddities.ready; }catch(e){} }
      const local = await ad.readLocal();
      const L = new Map(); local.forEach(r=>L.set(rk(r), r));
      const now = Date.now();
      if(ad.sharedOddities){
        meta.legacyOdd = meta.legacyOdd || {};
        for(const k of Object.keys(meta.recs)){
          if(k.startsWith("odd|")){ meta.legacyOdd[k] = meta.recs[k]; delete meta.recs[k]; }
        }
        local.splice(0,local.length,...local.filter(r=>r.kind!=="odd"));
        L.clear(); local.forEach(r=>L.set(rk(r),r));
      }
      // 1. Detect local changes and deletions since the last sync.
      for(const [k, r] of L){
        const h = hash(stable(r.data) + "|" + stable(r.photos||{}));
        const m = meta.recs[k];
        if(!m) meta.recs[k] = { h, u: r.born || now, d:false };
        else if(m.d){ meta.recs[k] = { h, u: now, d:false }; }           // re-created or restored from a backup
        else if(m.h !== h){ m.h = h; m.u = now; }
      }
      for(const k of Object.keys(meta.recs)){
        const m = meta.recs[k];
        if(!m.d && !L.has(k)){ m.d = true; m.u = now; }
      }
      // 2. Download the account's rows for this app.
      const remote = await fetchRemote();
      const R = new Map(); remote.forEach(r=>R.set(r.kind+"|"+r.record_id, r));
      const tOf = r => Date.parse(r.client_updated_at) || 0;
      const apply = [];
      const firstBind = !meta.owner;
      for(const [k, rr] of R){
        const m = meta.recs[k];
        const loc = L.get(k);
        if(rr.deleted){
          if(loc && (!m || tOf(rr) > m.u)) apply.push({ kind: rr.kind, record_id: rr.record_id, deleted: true, u: tOf(rr) });
          continue;
        }
        if(m && m.d && m.u >= tOf(rr)) continue;           // local deletion is newer
        if(!loc || !m || tOf(rr) > m.u){
          if(loc && m && tOf(rr) === m.u) continue;
          if(loc && m && stable(loc.data) === stable(rr.payload) ) { /* same content */ }
          apply.push({ kind: rr.kind, record_id: rr.record_id, payload: rr.payload || {}, photo_paths: rr.photo_paths || {}, u: tOf(rr), remote: rr });
        }
      }
      // Download photos in concurrent batches and save incrementally so progress is visible and resumable.
      const BATCH = 12;
      let appliedTotal = 0;
      for(let start = 0; start < apply.length; start += BATCH){
        const slice = apply.slice(start, start + BATCH);
        if(apply.length > 1) status("Downloading " + Math.min(start + slice.length, apply.length) + " of " + apply.length + "…");
        const batchReady = await mapLimit(slice, 6, async (a)=>{
          if(a.deleted) return a;
          const photos = {};
          const paths = a.photo_paths || {};
          const keys = Object.keys(paths).filter(f => paths[f]);
          for(const f of keys){ photos[f] = await downloadPhoto(paths[f]); }
          return { kind:a.kind, record_id:a.record_id, data:a.payload, photos, u:a.u };
        });
        if(batchReady.length){
          await ad.applyRemote(batchReady);
          for(const a of batchReady){
            const k = a.kind+"|"+a.record_id;
            if(a.deleted) meta.recs[k] = { h:"", u:a.u, d:true };
            else meta.recs[k] = { h: hash(stable(a.data) + "|" + stable(a.photos||{})), u:a.u, d:false };
          }
          meta.owner = uid; meta.ownerEmail = s0.email || meta.ownerEmail || "";
          await saveMeta();
          appliedTotal += batchReady.length;
          if(ad.afterApply) ad.afterApply();
        }
      }
      // 3. Upload local records and deletions the account doesn't have, or that are newer here.
      const after = await ad.readLocal();
      const A = new Map(); after.forEach(r=>A.set(rk(r), r));
      const up = [];
      for(const [k, r] of A){
        const m = meta.recs[k] || { u: now, d:false };
        const rr = R.get(k);
        const need = !rr || rr.deleted || m.u > tOf(rr) || (rr && !rr.deleted && missingPhotos(r, rr));
        if(!need) continue;
        const paths = {};
        const photos = r.photos || {};
        for(const f of Object.keys(photos)){ if(typeof photos[f]==="string" && photos[f].startsWith("data:")) paths[f] = await uploadPhoto(uid, r.kind, r.record_id, f, photos[f]); }
        up.push({ app: APP, kind: r.kind, record_id: r.record_id, payload: r.data, photo_paths: paths, deleted: false, client_updated_at: new Date(m.u).toISOString() });
      }
      for(const k of Object.keys(meta.recs)){
        const m = meta.recs[k]; if(!m.d) continue;
        const rr = R.get(k);
        if(rr && rr.deleted && tOf(rr) >= m.u) continue;
        if(!rr && false) continue;
        if(rr && !rr.deleted && tOf(rr) > m.u) continue;
        if(!rr) { /* deleted before it ever reached the account: nothing to mark, unless another device has it */ }
        const [kind, ...rest] = k.split("|");
        up.push({ app: APP, kind, record_id: rest.join("|"), payload: null, photo_paths: null, deleted: true, client_updated_at: new Date(m.u).toISOString() });
      }
      if(up.length){
        status("Uploading " + up.length + " " + (up.length===1 ? "change" : "changes") + "…");
        await pushRows(up);
      }
      meta.owner = uid; meta.ownerEmail = s0.email || meta.ownerEmail || "";
      meta.lastSync = Date.now(); meta.lastError = ""; meta.pending = false;
      activeStatus = "";
      await saveMeta();
      if(appliedTotal && ad.afterApply) ad.afterApply();
      if(ui) ui.render();
      return { applied: appliedTotal, uploaded: up.length, firstBind };
    }catch(e){
      activeStatus = "";
      meta.lastError = (e && e.message) || "unknown error"; meta.pending = true;
      await saveMeta(); if(ui) ui.render();
      return { error: meta.lastError };
    }
  }
  function missingPhotos(r, rr){
    const photos = r.photos || {}, paths = rr.photo_paths || {};
    return Object.keys(photos).some(f => typeof photos[f]==="string" && photos[f].startsWith("data:") && !paths[f]);
  }
  function sync(reason){
    if(running){ queued = true; if(ui) ui.render(); return running; }
    let p;
    const run = async()=>{
      const result = await doSync(reason);
      if(ad.sharedOddities && window.FieldOddities && readSession()){
        try{ await window.FieldOddities.sync(); }
        catch(e){
          const msg = "Oddities: " + (e && e.message || "sync didn't finish");
          if(meta){ if(!meta.lastError) meta.lastError = msg; meta.pending = true; await saveMeta(); }
          return result && result.error ? result : { error:msg };
        }
      }
      return result;
    };
    p = run().finally(()=>{ if(running === p) running = null; activeStatus = ""; if(ui) ui.render(); if(queued){ queued = false; schedule(1500); } });
    running = p;
    if(ui) ui.render();
    return running;
  }
  function schedule(ms){ clearTimeout(timer); timer = setTimeout(()=>{ if(readSession()) sync("change"); }, ms==null ? 4000 : ms); }
  async function markPending(){ await loadMeta(); if(readSession()){ meta.pending = true; await saveMeta(); } schedule(); }

  /* ---------- returning links (confirm email, reset password) ---------- */
  async function handleLinks(){
    const h = new URLSearchParams((location.hash||"").replace(/^#/, ""));
    const q = new URLSearchParams(location.search||"");
    const err = h.get("error_description") || q.get("error_description");
    const clean = ()=>{ try{ history.replaceState(null, "", location.pathname); }catch(e){} };
    if(err){ clean(); await loadMeta(); meta.notice = friendly(err); showAccount(); return; }
    if(h.get("access_token")){
      const s = sessionFromAuth({ access_token:h.get("access_token"), refresh_token:h.get("refresh_token"), expires_in:Number(h.get("expires_in")||3600) }, "");
      const type = h.get("type") || "";
      clean();
      if(s && !s.user_id){ try{ const u = await sbFetch("/auth/v1/user", { headers:{ authorization:"Bearer "+s.access_token } }); s.user_id = u.id; s.email = u.email || ""; }catch(e){} }
      await loadMeta();
      if(!s || !s.user_id){ meta.notice = "The email link opened, but signing in couldn't finish. Please sign in with your email and password."; showAccount(); return; }
      writeSession(s);
      await loadMeta();
      if(type==="recovery"){ linkMode = "recovery"; meta.notice = "Choose a new password for your login."; }
      else meta.notice = type==="signup" ? "Email confirmed. You're signed in." : "You're signed in.";
      showAccount();
      if(type!=="recovery") sync("link");
      return;
    }
    const code = q.get("code");
    if(code){
      clean();
      await loadMeta();
      meta.notice = "That email link opened, but it couldn't finish signing in here. Please sign in with your email and password.";
      showAccount();
    }
  }
  // Email links return here. This opens the login section only when returning from such a link.
  function showAccount(){ try{ if(ad.openSettings) ad.openSettings(); }catch(e){} if(ui){ ui.render(); ui.open(); } }

  /* ---------- UI ---------- */
  function mount(host, style){
    if(!host) return;
    ui = { host, style: style||"journal" };
    ui.open = ()=>{ try{ host.scrollIntoView({behavior:"smooth", block:"center"}); }catch(e){} };
    ui.render = renderUI;
    renderUI();
  }
  let mode = "signin"; // signin | create | forgot | newpass
  let busy = false;
  function renderUI(){
    if(!ui) return;
    const s = readSession();
    const host = ui.host;
    const conflict = s && meta && meta.owner && meta.owner !== s.user_id;
    const notice = meta && meta.notice ? '<p class="fgs-note fgs-notice" role="status">'+esc(meta.notice)+'</p>' : "";
    let html = '<h4 class="fgs-h">Login &amp; sync (optional)</h4>';
    html += '<p class="fgs-note" id="fgsStatus" role="status">'+esc(baseStatus())+'</p>' + notice;
    if(linkMode==="recovery" && s){
      html += '<label class="fgs-l">New password<input class="fgs-i" id="fgsNewPass" type="password" autocomplete="new-password"></label><div class="fgs-brow"><button type="button" class="fgs-btn" data-a="setpass">Save new password</button></div>';
    } else if(s){
      html += '<div class="fgs-brow"><button type="button" class="fgs-btn" data-a="sync"'+(running?' disabled':'')+'>'+(running?'Syncing…':'Sync now')+'</button><button type="button" class="fgs-btn alt" data-a="signout">Sign out</button></div>';
      if(conflict){
        html += '<div class="fgs-choice"><p class="fgs-note">Which finds should this device use with '+esc(s.email||"this account")+'?</p><div class="fgs-brow"><button type="button" class="fgs-btn alt" data-a="keepmine">Add this device\'s finds to this account</button><button type="button" class="fgs-btn alt" data-a="switch">Use only this account\'s finds here</button></div><p class="fgs-note">"Use only this account\'s finds here" first saves a backup copy of this device\'s finds on this device.</p></div>';
      }
    } else {
      const tabs = '<div class="fgs-brow fgs-tabs"><button type="button" class="fgs-btn'+(mode==="signin"?"":" alt")+'" data-a="mode-signin">Sign in</button><button type="button" class="fgs-btn'+(mode==="create"?"":" alt")+'" data-a="mode-create">Create login</button></div>';
      html += tabs;
      if(mode==="forgot"){
        html += '<label class="fgs-l">Email<input class="fgs-i" id="fgsEmail" type="email" autocomplete="email" inputmode="email"></label><div class="fgs-brow"><button type="button" class="fgs-btn" data-a="forgot">Email me a reset link</button><button type="button" class="fgs-btn alt" data-a="mode-signin">Back</button></div>';
      } else {
        html += '<label class="fgs-l">Email<input class="fgs-i" id="fgsEmail" type="email" autocomplete="email" inputmode="email"></label>'
          + '<label class="fgs-l">Password<input class="fgs-i" id="fgsPass" type="password" autocomplete="'+(mode==="create"?"new-password":"current-password")+'"></label>'
          + '<div class="fgs-brow"><button type="button" class="fgs-btn" data-a="'+(mode==="create"?"create":"signin")+'">'+(mode==="create"?"Create login":"Sign in")+'</button>'
          + (mode==="signin" ? '<button type="button" class="fgs-link" data-a="mode-forgot">Forgot password</button>' : '') + '</div>';
      }
    }
    html += '<p class="fgs-note fgs-small">One login works for FloraDex, AvianDex and ShroomDex. Signing in on this device signs you in to all three. Your finds, photos and non-secret settings sync; your API keys (Gemini, Anthropic or any other) never leave this device. Signing out keeps the finds on this device.</p>';
    // keep typed values
    const em = host.querySelector("#fgsEmail"), pw = host.querySelector("#fgsPass");
    const ev = em ? em.value : "", pv = pw ? pw.value : "";
    host.innerHTML = html;
    if(host.querySelector("#fgsEmail")) host.querySelector("#fgsEmail").value = ev;
    if(host.querySelector("#fgsPass")) host.querySelector("#fgsPass").value = pv;
    host.querySelectorAll("[data-a]").forEach(b=>b.onclick = ()=>action(b.dataset.a));
  }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function setNotice(t){ if(meta) meta.notice = t || ""; renderUI(); }
  async function action(a){
    if(busy) return;
    await loadMeta();
    if(a.startsWith("mode-")){ mode = a.slice(5); meta.notice=""; renderUI(); return; }
    const emailEl = ui.host.querySelector("#fgsEmail"), passEl = ui.host.querySelector("#fgsPass");
    const email = emailEl ? emailEl.value.trim() : "", pass = passEl ? passEl.value : "";
    const work = async ()=>{
      if(a==="signin" || a==="create"){
        if(!email || !pass) throw new Error("Enter your email and password.");
        if(a==="create"){
          const redirect = location.origin + location.pathname;
          const j = await sbFetch("/auth/v1/signup?redirect_to="+encodeURIComponent(redirect), { method:"POST", body: JSON.stringify({ email, password: pass }) });
          const s = sessionFromAuth(j, email);
          if(!s){ meta.notice = "Login created. Open the confirmation email we sent to "+email+", then come back and sign in."; mode="signin"; return; }
          writeSession(s); meta.notice = "Login created. You're signed in.";
        } else {
          const j = await sbFetch("/auth/v1/token?grant_type=password", { method:"POST", body: JSON.stringify({ email, password: pass }) });
          const s = sessionFromAuth(j, email); if(!s) throw new Error("Sign-in didn't finish. Try again.");
          writeSession(s); meta.notice = "";
        }
        renderUI();
        await sync("signin");
      } else if(a==="forgot"){
        if(!email) throw new Error("Enter your email first.");
        const redirect = location.origin + location.pathname;
        await sbFetch("/auth/v1/recover?redirect_to="+encodeURIComponent(redirect), { method:"POST", body: JSON.stringify({ email }) });
        meta.notice = "If that email has a login, a reset link is on its way. Open it on this device.";
      } else if(a==="setpass"){
        const np = ui.host.querySelector("#fgsNewPass").value;
        if(!np || np.length < 6) throw new Error("Use at least 6 characters.");
        await authed("/auth/v1/user", { method:"PUT", body: JSON.stringify({ password: np }) });
        linkMode = null; meta.notice = "New password saved.";
        await sync("recovery");
      } else if(a==="sync"){
        meta.notice = ""; await sync("manual");
      } else if(a==="signout"){
        const s = readSession();
        try{ if(s) await authed("/auth/v1/logout?scope=local", { method:"POST" }); }catch(e){}
        writeSession(null); meta.notice = "Signed out. The finds on this device were kept.";
      } else if(a==="keepmine"){
        const s = readSession(); if(!s) return;
        if(ad.sharedOddities && window.FieldOddities) await window.FieldOddities.account("keepmine", s.user_id);
        meta.owner = s.user_id; meta.ownerEmail = s.email || ""; meta.notice = "This device's finds will be added to "+(s.email||"this account")+".";
        await saveMeta(); await sync("keepmine");
      } else if(a==="switch"){
        const s = readSession(); if(!s) return;
        if(!confirm("Use only "+(s.email||"this account")+"'s finds on this device? A backup copy of the finds now on this device is saved here first.")) return;
        const local = await ad.readLocal();
        const backed = await mSet(APP + ":device-backup:" + Date.now(), { at: Date.now(), owner: meta.owner, ownerEmail: meta.ownerEmail, records: ad.snapshot ? await ad.snapshot() : local });
        if(!backed) throw new Error("Could not save a backup copy on this device. Nothing was changed.");
        if(ad.sharedOddities && window.FieldOddities) await window.FieldOddities.account("switch", s.user_id);
        await ad.replaceAll([]);
        meta.recs = {}; meta.owner = s.user_id; meta.ownerEmail = s.email || ""; meta.notice = "Switched to "+(s.email||"this account")+". The previous finds are backed up on this device.";
        await saveMeta(); if(ad.afterApply) ad.afterApply(); await sync("switch");
      }
    };
    busy = true;
    try{ await work(); }
    catch(e){ meta.notice = (e && e.message) || "Something went wrong."; }
    busy = false;
    await saveMeta(); renderUI();
  }

  async function start(){
    await loadMeta();
    await handleLinks();
    renderUI();
    window.addEventListener("online", ()=>{ if(readSession()) sync("online"); else renderUI(); });
    window.addEventListener("offline", ()=>renderUI());
    window.addEventListener("storage", e=>{ if(e.key===SESS_KEY){ renderUI(); if(readSession()) schedule(800); } });
    document.addEventListener("visibilitychange", ()=>{ if(!document.hidden && readSession()) schedule(500); });
    // Watch for local changes without touching how the app saves.
    let lastSig = null;
    setInterval(async ()=>{
      try{
        if(!readSession()){ lastSig = null; return; }
        const recs = await ad.readLocal();
        const sig = hash(recs.map(r=>rk(r)+":"+hash(stable(r.data)+"|"+stable(r.photos||{}))).sort().join(";"));
        if(lastSig===null){ lastSig = sig; return; }
        if(sig !== lastSig){ lastSig = sig; markPending(); }
      }catch(e){}
    }, 5000);
    if(readSession()) sync("start");
  }
  return { start, sync, mount, _meta: ()=>meta };
}

window.FieldSync = { createSync, readSession, SB_URL, odd:{ authed, readSession, mGet, mSet, stable, hash, dataURLtoBlob, blobToDataURL, safeName, mapLimit } };
})();
