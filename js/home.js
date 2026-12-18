/* T-Home launcher: home screen, dock, pages, edit, folders, windows, switcher, spotlight, lock */
(function(){
const {$,$$,esc}=TH;
const DEF_SET={theme:'light',wall:'w1',ic:76,cols:6,labels:true,pin:'',lock:false,h24:true,widgets:true,wx:{name:'東京',lat:35.68,lon:139.76},sec:false,acc:'#FF6B57',fz:1,motion:true,contrast:false,bold:false,dock:true,dots:true,spill:true,wblur:0,wdim:0,shape:'r',unit:'c',greet:true,name:'',sound:false,haptic:true,webTab:'new',startApp:'',autolock:0,swipeSpot:true,recent:true};
TH.set=Object.assign({},DEF_SET,TH.ls.get('settings',{}));
TH.saveSet=()=>{TH.ls.set('settings',TH.set);applySet()};
TH.WALLS={w1:'linear-gradient(160deg,#2E3B5C 0%,#1F2A44 55%,#3B2F4A 100%)',w2:'radial-gradient(circle at 20% 15%,#FF8C7C 0%,transparent 45%),radial-gradient(circle at 85% 80%,#FFB199 0%,transparent 40%),linear-gradient(160deg,#1F2A44,#2E3B5C)',
  w3:'linear-gradient(170deg,#F7F3EC 0%,#EFE8DC 50%,#FFD6CC 100%)',w4:'radial-gradient(ellipse at 30% 110%,#FF6B57 0%,transparent 55%),linear-gradient(180deg,#1F2A44 0%,#34446A 100%)',
  w5:'repeating-linear-gradient(135deg,#1F2A44 0 60px,#243152 60px 120px)',w6:'radial-gradient(circle at 70% 30%,#F7F3EC 0 6%,transparent 6.5%),radial-gradient(circle at 70% 30%,rgba(247,243,236,.15) 0 30%,transparent 31%),linear-gradient(180deg,#141B2D,#2E3B5C)'};
const hex2rgb=c=>{c=c.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16);return [n>>16&255,n>>8&255,n&255]};
TH.mix=(c,t,a)=>{const x=hex2rgb(c),y=hex2rgb(t);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*a).toString(16).padStart(2,'0')).join('')};
TH.accent=()=>TH.set.acc||'#FF6B57';
function applySet(){const s=TH.set,h=document.documentElement;const ac=s.acc||'#FF6B57';h.style.setProperty('--coral',ac);h.style.setProperty('--coral2',TH.mix(ac,'#ffffff',.22));h.style.setProperty('--accRGB',hex2rgb(ac).join(','));
  h.style.setProperty('--zoom',s.fz);h.style.setProperty('--icr',{r:.24,c:.5,s:.1,q:.32}[s.shape]||.24);
  h.dataset.motion=s.motion?'on':'off';h.dataset.contrast=s.contrast?'on':'off';h.dataset.bold=s.bold?'on':'off';h.dataset.dock=s.dock?'on':'off';h.dataset.dots=s.dots?'on':'off';h.dataset.spill=s.spill?'on':'off';
  const wl=$('#wall');if(wl)wl.style.filter=`blur(${s.wblur}px) brightness(${1-s.wdim/100})`;const dark=s.theme==='dark'||(s.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);h.dataset.theme=dark?'dark':'light';h.dataset.labels=s.labels?'on':'off';
  h.style.setProperty('--ic',s.ic+'px');h.style.setProperty('--cols',TH.cols());const w=$('#wall');if(s.wall==='photo'){TH.db.get('kv','wall').then(r=>{w.style.background=r?`center/cover url(${r.v})`:TH.WALLS.w1})}else w.style.background=TH.WALLS[s.wall]||TH.WALLS.w1;
  document.querySelector('meta[name=theme-color]')&&document.querySelector('meta[name=theme-color]').setAttribute('content',dark?'#141B2D':'#1F2A44')}
TH.applySet=applySet;
/* ---------- installed web apps & layout ---------- */
TH.webapps=TH.ls.get('webapps',[]);TH.saveWeb=()=>TH.ls.set('webapps',TH.webapps);
const BUILTIN_ORDER=['store','photos','camera','contacts','reminders','files','passwords','translate','voice','maps','weather','help','settings'];
let L=TH.ls.get('layout',null);
function defaultLayout(){return {pages:[['camera','contacts','files','passwords','translate','voice','maps','weather','help']],dock:['store','photos','reminders','settings'],folders:{}}}
if(!L)L=defaultLayout();
TH.layout=()=>L;
function saveLayout(){TH.ls.set('layout',L)}
TH.saveLayout=saveLayout;
TH.appById=id=>{if(TH.apps[id])return TH.apps[id];const w=TH.webapps.find(x=>x.id===id);if(w)return Object.assign({web:true,name:w.name},w);if(L.folders[id])return {id,folder:true,name:L.folders[id].name,apps:L.folders[id].apps};return null};
function normalize(){const all=new Set([...L.pages.flat(),...L.dock,...Object.values(L.folders).flatMap(f=>f.apps)]);
  // remove unknown
  const ok=id=>!!(TH.apps[id]||TH.webapps.find(w=>w.id===id)||L.folders[id]);L.pages=L.pages.map(p=>p.filter(ok));L.dock=L.dock.filter(ok);Object.values(L.folders).forEach(f=>f.apps=f.apps.filter(ok));
  // ensure every builtin present somewhere
  BUILTIN_ORDER.forEach(id=>{if(TH.apps[id]&&!all.has(id))addToPages(id)});
  // remove empty folders
  Object.keys(L.folders).forEach(k=>{if(!L.folders[k].apps.length){delete L.folders[k];L.pages=L.pages.map(p=>p.filter(x=>x!==k));L.dock=L.dock.filter(x=>x!==k)}});
  L.pages=L.pages.filter((p,i)=>p.length||i===0);if(!L.pages.length)L.pages=[[]];saveLayout()}
TH.cols=()=>Math.min(TH.set.cols,Math.max(4,Math.floor((innerWidth-40)/(TH.set.ic+22))));
function cap(i){const rows=Math.max(3,Math.floor(((innerHeight-(TH.set.ic+80)-170))/(TH.set.ic+60)));let c=rows*TH.cols();if(i===0&&TH.set.widgets)c-=12;return Math.max(TH.cols(),c)}
function addToPages(id){for(let i=0;i<L.pages.length;i++){if(L.pages[i].length<cap(i)){L.pages[i].push(id);return}}L.pages.push([id])}
TH.installWeb=w=>{if(!TH.webapps.find(x=>x.id===w.id))TH.webapps.push(w);TH.saveWeb();if(!L.pages.flat().includes(w.id)&&!L.dock.includes(w.id)&&!Object.values(L.folders).some(f=>f.apps.includes(w.id)))addToPages(w.id);saveLayout();render()};
TH.uninstall=id=>{TH.webapps=TH.webapps.filter(x=>x.id!==id);TH.saveWeb();L.pages=L.pages.map(p=>p.filter(x=>x!==id));L.dock=L.dock.filter(x=>x!==id);Object.values(L.folders).forEach(f=>f.apps=f.apps.filter(x=>x!==id));normalize();render()};
TH.isInstalled=id=>!!TH.webapps.find(x=>x.id===id);
/* ---------- icons ---------- */
const host=u=>{try{return new URL(u).hostname}catch(e){return ''}};
TH.iconHTML=(a,size)=>{if(!a)return '';const st=size?`style="width:${size}px;height:${size}px;border-radius:${size*.24}px"`:'';
  if(a.folder){const ap=a.apps.slice(0,4).map(id=>TH.appById(id)).filter(Boolean);return `<div class="ico c-cream" ${st} style="${size?`width:${size}px;height:${size}px;`:''}background:rgba(247,243,236,.55);backdrop-filter:blur(12px);padding:16%;display:grid;grid-template-columns:1fr 1fr;gap:8%">${ap.map(x=>`<div style="border-radius:22%;overflow:hidden;display:grid;place-items:center;aspect-ratio:1" class="ico c-${x.web?'web':x.color} mini">${x.web?webGlyph(x,true):I(x.icon)}</div>`).join('')}</div>`}
  if(a.web)return `<div class="ico c-web" ${st}>${webGlyph(a)}</div>`;
  return `<div class="ico c-${a.color}" ${st}>${I(a.icon)}</div>`};
function webGlyph(a,mini){if(a.icon)return `<img src="${a.icon}" alt="">`;const h=host(a.url);const letter=esc((a.name||'?').slice(0,1));
  return `<img class="fav" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&sz=128" alt="" onerror="this.outerHTML='<span class=&quot;let&quot; style=&quot;color:${a.color||'#1F2A44'}&quot;>${letter}</span>'">`}
TH.webGlyph=webGlyph;
/* ---------- render home ---------- */
let page=0,editing=false;const badges={};
TH.badge=(id,n)=>{badges[id]=n;const b=$(`.app[data-id="${id}"] .badge`);if(b){b.textContent=n;b.classList.toggle('hidden',!n)}};
function appTile(id){const a=TH.appById(id);if(!a)return '';const rm=a.web||a.folder;return `<button class="app ${rm?'rm':''}" data-id="${esc(id)}">${TH.iconHTML(a)}<span class="badge ${badges[id]?'':'hidden'}">${badges[id]||''}</span><span class="del">${I('minus')}</span><span class="lbl">${esc(a.name)}</span></button>`}
function widgets(){if(!TH.set.widgets)return '';return `<button class="wg" data-w="clock"><span class="h">${I('timer')}とけい</span><span class="big" id="wgT"></span><span class="sub" id="wgD"></span></button>
  <button class="wg" data-w="weather"><span class="h">${I('sun')}<span id="wgWn">天気</span></span><span class="big" id="wgWt">--°</span><span class="sub" id="wgWs">読み込み中…</span></button>
  <button class="wg" data-w="reminders"><span class="h">${I('checklist')}今日のリマインダー</span><ul id="wgR"><li>読み込み中…</li></ul></button>`}
function render(){const H=$('#home');H.classList.toggle('editing',editing);
  $('#strip').innerHTML=L.pages.map((p,i)=>`<div class="page" data-p="${i}">${i===0?widgets():''}${p.map(appTile).join('')}</div>`).join('');
  $('#dock').innerHTML=L.dock.map(appTile).join('');
  $('#dots').innerHTML=L.pages.length>1?L.pages.map((_,i)=>`<i class="${i===page?'on':''}"></i>`).join(''):'';
  page=Math.min(page,L.pages.length-1);$('#strip').style.transform=`translateX(${-page*100}%)`;
  $('#editbar').classList.toggle('hidden',!editing);
  $$('#home .app').forEach(wire);$$('#home .wg').forEach(w=>w.addEventListener('click',()=>{if(!editing)TH.open(w.dataset.w==='clock'?'weather':w.dataset.w)}));
  updateWidgets()}
TH.renderHome=render;
function wire(el){const id=el.dataset.id;
  el.addEventListener('click',e=>{if(e.target.closest('.del')&&editing){removeAsk(id);return}if(editing)return;const a=TH.appById(id);if(a&&a.folder)openFolder(id,el);else TH.open(id,el)});
  TH.longpress(el,e=>{if(editing){startDrag(el,e);return}iconMenu(id,el)});
  el.addEventListener('pointerdown',e=>{if(editing){el._dt=setTimeout(()=>startDrag(el,e),160)}});el.addEventListener('pointerup',()=>clearTimeout(el._dt));}
async function iconMenu(id,el){const a=TH.appById(id);const r=el.getBoundingClientRect();const items=[{t:'ホーム画面を編集',ic:'apps',v:'edit'}];
  if(!a.folder)items.push({t:'フォルダに入れる',ic:'folder',v:'folder'});if(a.web)items.push({t:'リンクをコピー',ic:'copy',v:'copy'},{t:'アプリの情報',ic:'info',v:'info'});if(a.folder)items.push({t:'名前を変える',ic:'edit',v:'ren'});if(a.web||a.folder)items.push({t:a.folder?'フォルダを解除':'アプリを削除',ic:'trash',v:'rm',red:true});
  const v=await TH.menu(r.left,r.bottom+8,items);if(v==='edit')setEdit(true);if(v==='rm')removeAsk(id);if(v==='copy'){await TH.copy(a.url);TH.toast('リンクをコピーしました')}if(v==='info')TH.open('store',null,{info:id});if(v==='folder')toFolder(id);
  if(v==='ren'){const n=await TH.prompt('フォルダの名前',a.name);if(n){L.folders[id].name=n;saveLayout();render()}}}
async function removeAsk(id){const a=TH.appById(id);if(a.folder){if(await TH.confirm('フォルダを解除しますか？','中のアプリはホーム画面にもどります','解除')){const ap=L.folders[id].apps;L.pages=L.pages.map(p=>{const i=p.indexOf(id);if(i>=0)p.splice(i,1,...ap);return p});L.dock=L.dock.filter(x=>x!==id);delete L.folders[id];normalize();render()}return}
  if(await TH.confirm(`「${esc(a.name)}」を削除しますか？`,'ホーム画面からなくなります。アプリストアからまた入れられます。','削除',true)){TH.uninstall(id);TH.toast('削除しました','trash')}}
async function toFolder(id){const fs=Object.entries(L.folders);const items=fs.map(([k,f])=>({t:f.name,ic:'folder',v:k}));items.push({t:'新しいフォルダ',ic:'plus',v:'__new'});const v=await TH.menu(innerWidth/2-120,innerHeight/3,items);if(!v)return;
  let fid=v;if(v==='__new'){const n=await TH.prompt('新しいフォルダ','','フォルダの名前');if(!n)return;fid='f_'+TH.uid();L.folders[fid]={name:n,apps:[]};const pi=L.pages.findIndex(p=>p.includes(id));if(pi>=0){L.pages[pi].splice(L.pages[pi].indexOf(id),0,fid)}else addToPages(fid)}
  L.pages=L.pages.map(p=>p.filter(x=>x!==id));L.dock=L.dock.filter(x=>x!==id);L.folders[fid].apps.push(id);normalize();render();TH.toast(`「${esc(L.folders[fid].name)}」に入れました`,'folder')}
function openFolder(fid,el){const f=L.folders[fid];const sh=TH.sheet(f.name,`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:22px 8px;padding:10px 0 20px">${f.apps.map(id=>{const a=TH.appById(id);return a?`<button class="app" data-id="${id}" style="--ic:72px">${TH.iconHTML(a)}<span class="lbl" style="color:var(--tx);text-shadow:none">${esc(a.name)}</span></button>`:''}).join('')}</div>
  <div class="gt">長押しでフォルダから出せます</div>`);sh.body.querySelectorAll('.app').forEach(b=>{b.addEventListener('click',()=>{if(b._lp)return;sh.close();TH.open(b.dataset.id)});TH.longpress(b,()=>{f.apps=f.apps.filter(x=>x!==b.dataset.id);addToPages(b.dataset.id);normalize();sh.close();render();TH.toast('フォルダから出しました')})})}
function setEdit(on){editing=on;render()}
TH.setEdit=setEdit;
/* ---------- drag to reorder ---------- */
let drag=null;
function startDrag(el,e){if(drag)return;navigator.vibrate&&navigator.vibrate(10);const id=el.dataset.id;const g=document.createElement('div');g.className='ghost';g.innerHTML=TH.iconHTML(TH.appById(id));document.body.appendChild(g);el.classList.add('dragging');drag={id,el,g,edgeT:null};move(e)}
function move(e){if(!drag)return;drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';
  const edge=e.clientX<40?-1:e.clientX>innerWidth-40?1:0;if(edge&&!drag.edgeT){drag.edgeT=setTimeout(()=>{drag&&(drag.edgeT=null);const np=page+edge;if(np>=0){if(np>=L.pages.length)L.pages.push([]);page=np;$('#strip').style.transform=`translateX(${-page*100}%)`;$('#dots').innerHTML=L.pages.map((_,i)=>`<i class="${i===page?'on':''}"></i>`).join('')}},650)}else if(!edge&&drag.edgeT){clearTimeout(drag.edgeT);drag.edgeT=null}}
addEventListener('pointermove',move);
addEventListener('pointerup',e=>{if(!drag)return;const {id,g}=drag;clearTimeout(drag.edgeT);g.remove();drag=null;
  g.style.display='none';const t=document.elementFromPoint(e.clientX,e.clientY);const tgt=t&&t.closest('.app');const inDock=t&&t.closest('#dock');
  // remove from old spot
  const from=L.dock.includes(id)?'dock':'page';L.pages=L.pages.map(p=>p.filter(x=>x!==id));L.dock=L.dock.filter(x=>x!==id);
  if(tgt&&tgt.dataset.id!==id){const tid=tgt.dataset.id;const r=tgt.getBoundingClientRect();const after=e.clientX>r.left+r.width/2;
    if(inDock){const i=L.dock.indexOf(tid);L.dock.splice(i+(after?1:0),0,id)}else{const pi=L.pages.findIndex(p=>p.includes(tid));const i=L.pages[pi].indexOf(tid);L.pages[pi].splice(i+(after?1:0),0,id)}}
  else if(inDock&&L.dock.length<7)L.dock.push(id);else{if(!L.pages[page])L.pages[page]=[];L.pages[page].push(id)}
  if(L.dock.length>7){const x=L.dock.pop();addToPages(x)}
  // overflow
  L.pages.forEach((p,i)=>{while(p.length>cap(i)){const x=p.pop();if(!L.pages[i+1])L.pages.push([]);L.pages[i+1].unshift(x)}});normalize();render()});
/* ---------- page swipe & spotlight pull ---------- */
function wirePages(){const pg=$('#pages');let sx=null,sy=null,dx=0,mode=null;
  pg.addEventListener('pointerdown',e=>{if(drag||e.target.closest('.app,.wg')&&editing)return;sx=e.clientX;sy=e.clientY;dx=0;mode=null});
  pg.addEventListener('pointermove',e=>{if(sx==null||drag)return;const mx=e.clientX-sx,my=e.clientY-sy;if(!mode&&Math.hypot(mx,my)>12)mode=Math.abs(mx)>Math.abs(my)?'h':'v';if(mode==='h'){dx=mx;$('#strip').style.transition='none';$('#strip').style.transform=`translateX(calc(${-page*100}% + ${dx}px))`}});
  const end=e=>{if(sx==null)return;const my=e.clientY-sy;$('#strip').style.transition='';if(mode==='h'){if(dx<-60&&page<L.pages.length-1)page++;else if(dx>60&&page>0)page--;$('#strip').style.transform=`translateX(${-page*100}%)`;$('#dots').innerHTML=L.pages.length>1?L.pages.map((_,i)=>`<i class="${i===page?'on':''}"></i>`).join(''):''}
    else if(mode==='v'&&my>80&&!editing&&TH.set.swipeSpot)TH.spot();sx=null;mode=null};pg.addEventListener('pointerup',end);pg.addEventListener('pointercancel',end);
  pg.addEventListener('click',e=>{if(editing&&!e.target.closest('.app'))setEdit(false)})}
/* ---------- widgets ---------- */
TH.timeStr=(d=new Date(),sec)=>{let h=d.getHours(),pre='';if(!TH.set.h24){pre=h<12?'午前 ':'午後 ';h=h%12||12}return pre+h+':'+TH.pad(d.getMinutes())+(sec?':'+TH.pad(d.getSeconds()):'')};
TH.dateStr=(d=new Date())=>`${d.getMonth()+1}月${d.getDate()}日（${TH.WD[d.getDay()]}）`;
let wx=null,wxT=0;
TH.wxCodes=c=>c===0?['はれ','sun']:c<=2?['はれ時々くもり','sun']:c===3?['くもり','cloud']:c<=48?['きり','fog']:c<=57?['きりさめ','rain']:c<=67?['雨','rain']:c<=77?['雪','snow']:c<=82?['にわか雨','rain']:c<=86?['にわか雪','snow']:['かみなり','storm'];
TH.greeting=()=>{const h=new Date().getHours();const g=h<4?'こんばんは':h<11?'おはよう':h<17?'こんにちは':'こんばんは';return g+(TH.set.name?`、${TH.set.name}`:'')};
async function updateWidgets(){const t=$('#wgT');if(t){t.textContent=TH.timeStr(new Date(),TH.set.sec);$('#wgD').innerHTML=TH.esc(TH.dateStr())+(TH.set.greet?`<br><b style="color:var(--coral)">${TH.esc(TH.greeting())}</b>`:'')}
  if($('#wgR')){try{const rs=(await TH.db.all('reminders')).filter(r=>!r.done&&r.due&&new Date(r.due)<=new Date(new Date().setHours(23,59,59)));$('#wgR').innerHTML=rs.length?rs.slice(0,4).map(r=>`<li>${esc(r.title)}</li>`).join(''):'<li style="opacity:.6">今日の予定はありません</li>';TH.badge('reminders',rs.length)}catch(e){}}
  if($('#wgWt')){if(!wx||Date.now()-wxT>30*60e3){wxT=Date.now();try{const {lat,lon,name}=TH.set.wx;const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1${TH.set.unit==='f'?'&temperature_unit=fahrenheit':''}`);const j=await r.json();wx={n:name,t:Math.round(j.current.temperature_2m),c:j.current.weather_code,hi:Math.round(j.daily.temperature_2m_max[0]),lo:Math.round(j.daily.temperature_2m_min[0])}}catch(e){wx=wx||null}}
    if(wx){$('#wgWn').textContent=wx.n;$('#wgWt').textContent=wx.t+'°';$('#wgWs').textContent=`${TH.wxCodes(wx.c)[0]}　最高${wx.hi}° 最低${wx.lo}°`}else $('#wgWs').textContent='天気を読み込めませんでした'}}
TH.updateWidgets=updateWidgets;
/* ---------- app windows ---------- */
const wins={};let order=[];TH.current=null;
TH.open=(id,fromEl,arg)=>{const a=TH.appById(id);if(!a)return;if(a.web){recent(id);TH.openURL(a.url);return}
  closeSpot();closeSw();let w=wins[id];
  if(!w){w=document.createElement('div');w.className='win opening';w.dataset.app=id;$('#apps').appendChild(w);wins[id]=w;
    const body=document.createElement('div');body.style.cssText='flex:1;display:flex;flex-direction:column;min-height:0';w.appendChild(body);
    const hb=document.createElement('div');hb.className='homebar';w.appendChild(hb);wireHomebar(hb);
    try{a.open(body,{arg,close:()=>TH.goHome()})}catch(e){body.innerHTML=`<div class="empty">${I('info')}<b>このアプリを開けませんでした</b><small>${esc(e.message)}</small></div>`;console.error(e)}
    if(order.length>=5){const old=order.shift();destroy(old)}}
  else{w.classList.remove('bg');w.classList.add('opening');if(arg&&a.onArg)a.onArg(arg)}
  if(fromEl){const r=fromEl.getBoundingClientRect();w.style.transformOrigin=`${r.left+r.width/2}px ${r.top+r.height/2}px`}else w.style.transformOrigin='50% 60%';
  requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.remove('opening')));
  Object.entries(wins).forEach(([k,x])=>{if(k!==id&&!x.classList.contains('bg'))hide(k)});
  order=order.filter(x=>x!==id);order.push(id);TH.current=id;a.onShow&&a.onShow(w);recent(id)};
function hide(id){const w=wins[id];if(!w)return;w.classList.add('bg');const a=TH.apps[id];a&&a.onHide&&a.onHide(w)}
function destroy(id){const w=wins[id];if(!w)return;const a=TH.apps[id];a&&a.onHide&&a.onHide(w);a&&a.onClose&&a.onClose(w);w.remove();delete wins[id];order=order.filter(x=>x!==id)}
TH.goHome=()=>{const id=TH.current;if(!id)return;const w=wins[id];TH.current=null;if(!w)return;w.classList.add('closing');const a=TH.apps[id];a&&a.onHide&&a.onHide(w);setTimeout(()=>{w.classList.remove('closing');w.classList.add('bg')},330);updateWidgets()};
TH.closeApp=id=>destroy(id);
function recent(id){const r=TH.ls.get('recent',[]).filter(x=>x!==id);r.unshift(id);TH.ls.set('recent',r.slice(0,12))}
function wireHomebar(hb){let sy=null,t=null;hb.addEventListener('pointerdown',e=>{sy=e.clientY;t=setTimeout(()=>{t=null;sy=null;TH.switcher()},500)});hb.addEventListener('pointerup',e=>{if(t){clearTimeout(t);t=null;if(sy!=null&&sy-e.clientY>120)TH.switcher();else TH.goHome()}sy=null})}
/* ---------- app switcher ---------- */
TH.switcher=()=>{const s=$('#sw');const ids=order.slice().reverse();if(!ids.length){TH.goHome();return}
  s.innerHTML=ids.map(id=>{const a=TH.apps[id];return `<div class="cd" data-id="${id}"><div class="pv">${TH.iconHTML(a)}</div><span>${esc(a.name)}</span></div>`}).join('')+`<div style="flex:none;width:8vw"></div>`;s.classList.add('on');
  s.querySelectorAll('.cd').forEach(c=>{let sy=null;c.addEventListener('pointerdown',e=>{sy=e.clientY});c.addEventListener('pointerup',e=>{const dy=sy!=null?e.clientY-sy:0;sy=null;if(dy<-80){c.classList.add('gone');setTimeout(()=>{destroy(c.dataset.id);c.remove();if(!s.querySelector('.cd'))closeSw()},300);if(TH.current===c.dataset.id)TH.current=null}else{closeSw();TH.open(c.dataset.id)}})});
  s.onclick=e=>{if(e.target===s){closeSw();if(TH.current)TH.goHome()}}};
function closeSw(){$('#sw').classList.remove('on')}
/* ---------- spotlight ---------- */
TH.spot=()=>{const s=$('#spot');s.classList.add('on');const inp=$('#spotq');inp.value='';search('');setTimeout(()=>inp.focus(),200)};
function closeSpot(){$('#spot').classList.remove('on');$('#spotq').blur()}
async function search(q){const res=$('#spotres');q=q.trim().toLowerCase();const out=[];
  const apps=[...Object.values(TH.apps),...TH.webapps.map(w=>TH.appById(w.id))];
  if(!q){const rec=(TH.set.recent?TH.ls.get('recent',[]):[]).map(TH.appById).filter(Boolean).slice(0,8);res.innerHTML=`<div class="gt" style="color:#fff">さいきん使ったアプリ</div><div style="display:flex;gap:18px;flex-wrap:wrap;padding:6px 4px">${rec.map(a=>`<button class="app" data-open="${a.id}" style="--ic:64px">${TH.iconHTML(a)}<span class="lbl">${esc(a.name)}</span></button>`).join('')||'<span style="color:#fff;opacity:.7">まだありません</span>'}</div>`;wireRes();return}
  apps.filter(a=>a.name.toLowerCase().includes(q)).forEach(a=>out.push({g:'アプリ',ic:TH.iconHTML(a,36),t:a.name,s:a.web?host(a.url):'標準アプリ',fn:()=>TH.open(a.id)}));
  try{(await TH.db.all('contacts')).filter(c=>((c.last||'')+(c.first||'')+(c.yomi||'')+(c.phone||[]).join('')).toLowerCase().includes(q)).slice(0,5).forEach(c=>out.push({g:'連絡先',ic:`<span class="ri">${I('contact')}</span>`,t:(c.last||'')+' '+(c.first||''),s:(c.phones&&c.phones[0]&&c.phones[0].v)||'',fn:()=>TH.open('contacts',null,{id:c.id})}))}catch(e){}
  try{(await TH.db.all('reminders')).filter(r=>r.title.toLowerCase().includes(q)).slice(0,5).forEach(r=>out.push({g:'リマインダー',ic:`<span class="ri c">${I('checklist')}</span>`,t:r.title,s:r.due?TH.fmtDate(r.due,{time:true}):'',fn:()=>TH.open('reminders')}))}catch(e){}
  try{(await TH.db.all('files')).filter(f=>f.name.toLowerCase().includes(q)).slice(0,5).forEach(f=>out.push({g:'ファイル',ic:`<span class="ri k">${I(f.dir?'folder':'file')}</span>`,t:f.name,s:f.dir?'フォルダ':TH.fmtSize(f.size||0),fn:()=>TH.open('files',null,{id:f.id})}))}catch(e){}
  out.push({g:'Web',ic:`<span class="ri">${I('globe')}</span>`,t:`「${q}」をWebで検索`,s:'google.com',fn:()=>TH.openURL('https://www.google.com/search?q='+encodeURIComponent(q))});
  let g='';res.innerHTML=out.map((o,i)=>{const h=o.g!==g?`${g?'</div>':''}<div class="gt" style="color:#fff">${o.g}</div><div class="group">`:'';g=o.g;return h+`<button class="row" data-i="${i}">${o.ic}<span class="t"><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span></button>`}).join('')+'</div>';
  res.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{closeSpot();out[+b.dataset.i].fn()}));wireRes()}
function wireRes(){$$('#spotres [data-open]').forEach(b=>b.addEventListener('click',()=>{closeSpot();TH.open(b.dataset.open)}))}
/* ---------- lock ---------- */
let pinBuf='';
TH.lock=()=>{const l=$('#lock');l.classList.remove('gone');l.innerHTML=`<div class="ld" id="lkD"></div><div class="lt" id="lkT"></div><div id="lkPad" class="hidden" style="display:flex;flex-direction:column;align-items:center"><div style="font-weight:700;margin-top:30px">パスコードを入力</div><div class="pin">${'<i></i>'.repeat(4)}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-k="${k}">${k}</button>`).join('')}</div></div><div class="hint" id="lkH">${I('lock')} 上にスワイプかタップでひらく</div>`;
  const tick=()=>{if($('#lkT')){$('#lkT').textContent=TH.timeStr().replace(/^午[前後] /,'');$('#lkD').textContent=TH.dateStr()}};tick();
  const showPad=()=>{if(!TH.set.pin){unlock();return}$('#lkPad').classList.remove('hidden');$('#lkH').classList.add('hidden');$('#lkT').style.fontSize='64px';pinBuf='';dots()};
  const dots=()=>$$('#lock .pin i').forEach((d,i)=>d.classList.toggle('on',i<pinBuf.length));
  l.onclick=e=>{const k=e.target.closest('[data-k]');if(k){const v=k.dataset.k;if(v==='⌫')pinBuf=pinBuf.slice(0,-1);else if(pinBuf.length<4)pinBuf+=v;dots();if(pinBuf.length===4){if(pinBuf===TH.set.pin)unlock();else{$('#lock .pin').classList.add('shake');setTimeout(()=>{$('#lock .pin')&&$('#lock .pin').classList.remove('shake');pinBuf='';dots()},420)}}return}if($('#lkPad').classList.contains('hidden'))showPad()}};
function unlock(){$('#lock').classList.add('gone');updateWidgets()}
/* ---------- boot ---------- */
TH.boot=()=>{applySet();normalize();render();wirePages();
  $('#spotq').addEventListener('input',e=>search(e.target.value));$('#spot').addEventListener('click',e=>{if(e.target.id==='spot')closeSpot()});$('#spotx').addEventListener('click',closeSpot);
  $('#editDone').addEventListener('click',()=>setEdit(false));$('#editAdd').addEventListener('click',()=>{setEdit(false);TH.open('store')});$('#searchPill').addEventListener('click',()=>TH.spot());
  setInterval(()=>{const t=$('#stT');if(t)t.textContent=TH.timeStr();const d=$('#stD');if(d)d.textContent=TH.dateStr();if($('#wgT')){$('#wgT').textContent=TH.timeStr(new Date(),TH.set.sec);}if($('#lkT')&&!$('#lock').classList.contains('gone'))$('#lkT').textContent=TH.timeStr().replace(/^午[前後] /,'')},1000);
  setInterval(updateWidgets,60000);addEventListener('resize',()=>{document.documentElement.style.setProperty('--cols',TH.cols());normalize();render()});
  addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key===' '){e.preventDefault();TH.spot()}if(e.key==='Escape'){if($('#spot').classList.contains('on'))closeSpot();else if(TH.current)TH.goHome()}});
  if(TH.set.lock||TH.set.pin)TH.lock();else $('#lock').classList.add('gone');
  let hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();if(TH.set.pin&&TH.set.autolock===0)TH.lock()}else{if(TH.set.pin&&TH.set.autolock>0&&Date.now()-hidAt>=TH.set.autolock*60e3)TH.lock();updateWidgets()}});
  if(TH.set.startApp&&TH.apps[TH.set.startApp])setTimeout(()=>TH.open(TH.set.startApp),500);
  let actx=null;document.addEventListener('pointerdown',e=>{if(!TH.set.sound||!e.target.closest('button'))return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=1500;g.gain.setValueAtTime(.06,actx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+.04);o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+.05)}catch(_){}},true);
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
  TH.reminderTick&&TH.reminderTick()};
})();
