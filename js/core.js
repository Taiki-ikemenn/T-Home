/* T-Home core: icons, storage, UI helpers */
const TH=window.TH={apps:{},ver:'1.1.0'};
/* ---------- icons (one line style: 24px grid, 1.8 stroke, round caps) ---------- */
const P={
 home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
 store:'<path d="M5 8h14l-1 11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
 photo:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>',
 contact:'<circle cx="12" cy="9" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 checklist:'<path d="M4 6.5l1.6 1.6L8.5 5"/><path d="M4 12.5l1.6 1.6L8.5 11"/><path d="M4 18.5l1.6 1.6 2.9-3.1"/><path d="M11.5 7h8.5M11.5 13h8.5M11.5 19h8.5"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 unlock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
 translate:'<path d="M4 5h9M8.5 3v2M6 5c.5 3 2.5 5.5 5 7M11 5c-.5 3-2.6 6-6 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
 pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
 cloud:'<path d="M7 18a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 10a4 4 0 0 1-.5 8z"/>',
 rain:'<path d="M7 15a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 7a4 4 0 0 1-.5 8z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
 snow:'<path d="M7 14a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 6a4 4 0 0 1-.5 8z"/><path d="M8 18h.01M12 19h.01M16 18h.01M10 21h.01M14 21h.01" stroke-width="2.6"/>',
 storm:'<path d="M7 14a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 6a4 4 0 0 1-.5 8z"/><path d="M12.5 13l-2.5 4h3.5l-2.5 4"/>',
 fog:'<path d="M4 9h16M3 13h18M5 17h14"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 minus:'<path d="M5 12h14"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 chev:'<path d="M9 5l7 7-7 7"/>',
 down:'<path d="M5 9l7 7 7-7"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 share:'<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
 dl:'<path d="M12 4v11M8 11l4 4 4-4"/><path d="M5 20h14"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10C19.5 15.4 12 20 12 20z"/>',
 star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
 msg:'<path d="M4 5h16v11H9l-5 4z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3"/>',
 play:'<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
 rec:'<circle cx="12" cy="12" r="7" fill="currentColor"/>',
 flip:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 timer:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
 grid:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>',
 bolt:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 eyeoff:'<path d="M3 3l18 18M10.5 6A10 10 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15 15 0 0 1-3 3.6M6.6 6.7A15 15 0 0 0 2.5 12S6 18.5 12 18.5a9.6 9.6 0 0 0 4.4-1"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/>',
 speaker:'<path d="M5 9h3l5-4v14l-5-4H5z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
 swap:'<path d="M7 4L4 7l3 3M4 7h13M17 20l3-3-3-3M20 17H7"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 loc:'<path d="M3 11l18-8-8 18-2-8z"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 wind:'<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3"/>',
 drop:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
 sunrise:'<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 4v5M9 7l3-3 3 3"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 16l5-5 5 5 3-3 5 5"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
 upload:'<path d="M12 16V5M8 9l4-4 4 4"/><path d="M5 20h14"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".8" fill="currentColor"/><circle cx="4" cy="12" r=".8" fill="currentColor"/><circle cx="4" cy="18" r=".8" fill="currentColor"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".7" fill="currentColor"/>',
 brush:'<path d="M14 4l6 6-8 8a3 3 0 0 1-4 0l-2-2a3 3 0 0 1 0-4z"/><path d="M4 20c2 0 3-1 3-3"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 apps:'<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
 sort:'<path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3"/>',
 sel:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9"/>',
 qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
};
window.I=(n,cls='')=>`<svg class="i ${cls}" viewBox="0 0 24 24">${P[n]||P.apps}</svg>`;
TH.icons=P;
/* ---------- tiny helpers ---------- */
TH.$=(s,r=document)=>r.querySelector(s);TH.$$=(s,r=document)=>[...r.querySelectorAll(s)];
TH.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
TH.uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
TH.pad=n=>String(n).padStart(2,'0');
TH.fmtDate=(t,o={})=>{const d=new Date(t),n=new Date();const same=d.toDateString()===n.toDateString();const y=new Date(n-864e5).toDateString()===d.toDateString();
  const hm=`${d.getHours()}:${TH.pad(d.getMinutes())}`;if(o.time&&same)return '今日 '+hm;if(o.time&&y)return '昨日 '+hm;return `${d.getFullYear()!==n.getFullYear()?d.getFullYear()+'年':''}${d.getMonth()+1}月${d.getDate()}日${o.time?' '+hm:''}`};
TH.fmtSize=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':b<1073741824?(b/1048576).toFixed(1)+' MB':(b/1073741824).toFixed(2)+' GB';
TH.fmtDur=s=>{s=Math.max(0,Math.floor(s));return `${Math.floor(s/60)}:${TH.pad(s%60)}`};
TH.WD='日月火水木金土';
/* ---------- storage: localStorage for small settings, IndexedDB for blobs & lists ---------- */
TH.ls={get(k,d){try{const v=localStorage.getItem('th_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('th_'+k,JSON.stringify(v))}catch(e){TH.toast('保存できませんでした（容量がいっぱいかも）')}}};
TH.db=(()=>{let dbp=null;const STORES=['kv','photos','files','memos','contacts','reminders','places'];
  const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open('thome',2);r.onupgradeneeded=()=>{STORES.forEach(s=>{if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:'id'})})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
  const tx=async(s,m,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction(s,m);const st=t.objectStore(s);const out=fn(st);t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out);t.onerror=()=>rej(t.error)})};
  return {all:s=>tx(s,'readonly',st=>st.getAll()),get:(s,id)=>tx(s,'readonly',st=>st.get(id)),put:(s,v)=>tx(s,'readwrite',st=>st.put(v)),del:(s,id)=>tx(s,'readwrite',st=>st.delete(id)),clear:s=>tx(s,'readwrite',st=>st.clear()),STORES}})();
/* ---------- UI: toast, sheet, dialog, menu, prompt ---------- */
TH.toast=(msg,ic='check',ms=2200)=>{let t=TH.$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.innerHTML=`${I(ic)}<span>${msg}</span>`;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),ms)};
function ovl(){return TH.$('#ovl')}
function scrim(onclick){const s=document.createElement('div');s.className='scrim';ovl().appendChild(s);requestAnimationFrame(()=>s.classList.add('on'));if(onclick)s.addEventListener('click',onclick);return s}
TH.sheet=(title,html,o={})=>{const sc=scrim(()=>close());const el=document.createElement('div');el.className='sheet';el.innerHTML=`<div class="grab"></div><div class="sh">${o.left||'<span style="width:60px"></span>'}<h2>${TH.esc(title)}</h2>${o.right||`<button class="ib" data-x>${I('x')}</button>`}</div><div class="sb">${html}</div>`;
  if(o.tall)el.style.height='88%';ovl().appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));let closed=false;
  function close(v){if(closed)return;closed=true;el.classList.remove('on');sc.classList.remove('on');setTimeout(()=>{el.remove();sc.remove()},320);o.onClose&&o.onClose(v)}
  el.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>close()));
  let sy=null;el.querySelector('.grab').parentNode.querySelector('.sh').addEventListener('pointerdown',e=>{sy=e.clientY});addEventListener('pointerup',e=>{if(sy!=null&&e.clientY-sy>80)close();sy=null},{once:false});
  return {el,body:el.querySelector('.sb'),close}};
TH.dialog=(title,text,btns=[{t:'OK',v:true}])=>new Promise(res=>{const sc=scrim();const el=document.createElement('div');el.className='dlg';
  el.innerHTML=`<h3>${title}</h3>${text?`<p>${text}</p>`:''}<div class="bb">${btns.map((b,i)=>`<button class="btn ${b.cls||(i===btns.length-1?'':'sub')}" data-i="${i}">${b.t}</button>`).join('')}</div>`;ovl().appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));
  el.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{el.classList.remove('on');sc.classList.remove('on');setTimeout(()=>{el.remove();sc.remove()},220);res(btns[+b.dataset.i].v)}))});
TH.confirm=(title,text,ok='OK',danger)=>TH.dialog(title,text,[{t:'キャンセル',v:false},{t:ok,v:true,cls:danger?'danger':''}]);
TH.prompt=(title,val='',ph='',type='text')=>new Promise(res=>{const sc=scrim();const el=document.createElement('div');el.className='dlg';el.innerHTML=`<h3>${title}</h3><input class="inp" type="${type}" placeholder="${TH.esc(ph)}" value="${TH.esc(val)}" style="margin:6px 0 16px"><div class="bb"><button class="btn sub" data-n>キャンセル</button><button class="btn" data-y>OK</button></div>`;
  ovl().appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));const inp=el.querySelector('input');setTimeout(()=>inp.focus(),250);const done=v=>{el.classList.remove('on');sc.classList.remove('on');setTimeout(()=>{el.remove();sc.remove()},220);res(v)};
  el.querySelector('[data-y]').addEventListener('click',()=>done(inp.value));el.querySelector('[data-n]').addEventListener('click',()=>done(null));inp.addEventListener('keydown',e=>{if(e.key==='Enter')done(inp.value)})});
TH.menu=(x,y,items)=>new Promise(res=>{const sc=scrim(()=>done(null));sc.style.background='rgba(20,26,45,.15)';const el=document.createElement('div');el.className='menu';el.innerHTML=items.map((it,i)=>`<button data-i="${i}" class="${it.red?'red':''}"><span>${it.t}</span>${I(it.ic||'chev')}</button>`).join('');ovl().appendChild(el);
  const w=240,h=items.length*52;el.style.left=Math.max(10,Math.min(innerWidth-w-10,x))+'px';el.style.top=Math.max(10,Math.min(innerHeight-h-20,y))+'px';requestAnimationFrame(()=>el.classList.add('on'));
  function done(v){el.classList.remove('on');sc.remove();setTimeout(()=>el.remove(),200);res(v)}el.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>done(items[+b.dataset.i].v)))});
/* long press helper */
TH.longpress=(el,fn,ms=480)=>{let t=null,sx=0,sy=0;el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;t=setTimeout(()=>{t=null;el._lp=true;if(TH.set&&TH.set.haptic&&navigator.vibrate)navigator.vibrate(12);fn(e)},ms)});const cancel=()=>{clearTimeout(t);t=null};el.addEventListener('pointerup',cancel);el.addEventListener('pointerleave',cancel);el.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)cancel()});el.addEventListener('click',e=>{if(el._lp){e.stopPropagation();e.preventDefault();el._lp=false}},true);el.addEventListener('contextmenu',e=>e.preventDefault())};
/* files */
TH.pick=(accept,multi)=>new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept=accept||'';i.multiple=!!multi;i.onchange=()=>res([...i.files]);i.click()});
TH.imgToData=(file,max=1600,q=.86)=>new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',q))};img.onerror=rej;img.src=u});
TH.dataToBlob=d=>{const [h,b]=d.split(',');const m=h.match(/:(.*?);/)[1];const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:m})};
TH.download=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)};
TH.share=async(blob,name,text)=>{try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name,text});return true}}catch(e){if(e.name==='AbortError')return false}TH.download(blob,name);return true};
TH.copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(_){}a.remove();return true}};
/* app header helper */
TH.head=(title,{back,right=''}={})=>`<div class="ah">${back?`<button class="back" data-back>${I('back')}${TH.esc(back)}</button>`:''}<h1>${TH.esc(title)}</h1>${right}</div>`;
/* app registry */
TH.reg=(id,def)=>{TH.apps[id]=Object.assign({id,builtin:true},def)};
/* open external link (universal link → native app if installed) */
TH.openURL=url=>{if(TH.set&&TH.set.webTab==='same'){location.href=url;return}const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};
