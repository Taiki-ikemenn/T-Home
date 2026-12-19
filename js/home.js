/* T-Home launcher: home screen, dock, pages, edit, folders, windows, switcher, spotlight, lock */
(function(){
const {$,$$,esc}=TH;
const DEF_SET={theme:'light',wall:'w1',ic:76,cols:6,labels:true,pin:'',lock:false,h24:true,widgets:true,wx:{name:'東京',lat:35.68,lon:139.76},sec:false,acc:'#FF6B57',fz:1,motion:true,contrast:false,bold:false,dock:true,dots:true,spill:true,wblur:0,wdim:0,shape:'r',unit:'c',greet:true,name:'',sound:false,haptic:true,webTab:'new',startApp:'',autolock:0,swipeSpot:true,recent:true,st:{inApp:true,time:true,date:true,wx:true,rem:true,net:true,apps:true,bat:true,cloud:true,timer:true},standby:0,focus:false,wake:false,ccSwipe:true,wsize:'auto',useScheme:true,pack:true};
TH.set=Object.assign({},DEF_SET,TH.ls.get('settings',{}));TH.set.st=Object.assign({},DEF_SET.st,TH.set.st||{});TH.DEF_SET=DEF_SET;
TH.saveSet=()=>{TH.ls.set('settings',TH.set);applySet()};
TH.WALLS={w1:'linear-gradient(160deg,#2E3B5C 0%,#1F2A44 55%,#3B2F4A 100%)',w2:'radial-gradient(circle at 20% 15%,#FF8C7C 0%,transparent 45%),radial-gradient(circle at 85% 80%,#FFB199 0%,transparent 40%),linear-gradient(160deg,#1F2A44,#2E3B5C)',
  w3:'linear-gradient(170deg,#F7F3EC 0%,#EFE8DC 50%,#FFD6CC 100%)',w4:'radial-gradient(ellipse at 30% 110%,#FF6B57 0%,transparent 55%),linear-gradient(180deg,#1F2A44 0%,#34446A 100%)',
  w5:'repeating-linear-gradient(135deg,#1F2A44 0 60px,#243152 60px 120px)',w6:'radial-gradient(circle at 70% 30%,#F7F3EC 0 6%,transparent 6.5%),radial-gradient(circle at 70% 30%,rgba(247,243,236,.15) 0 30%,transparent 31%),linear-gradient(180deg,#141B2D,#2E3B5C)'};
const hex2rgb=c=>{c=c.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16);return [n>>16&255,n>>8&255,n&255]};
TH.mix=(c,t,a)=>{const x=hex2rgb(c),y=hex2rgb(t);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*a).toString(16).padStart(2,'0')).join('')};
TH.accent=()=>TH.set.acc||'#FF6B57';
function applySet(){const s=TH.set,h=document.documentElement;const ac=s.acc||'#FF6B57';h.style.setProperty('--coral',ac);h.style.setProperty('--coral2',TH.mix(ac,'#ffffff',.22));h.style.setProperty('--accRGB',hex2rgb(ac).join(','));
  h.style.setProperty('--zoom',s.fz);h.style.setProperty('--icr',{r:.24,c:.5,s:.1,q:.32}[s.shape]||.24);
  h.dataset.motion=s.motion?'on':'off';h.dataset.contrast=s.contrast?'on':'off';h.dataset.bold=s.bold?'on':'off';h.dataset.dock=s.dock?'on':'off';h.dataset.dots=s.dots?'on':'off';h.dataset.spill=s.spill?'on':'off';h.dataset.stapp=s.st&&s.st.inApp===false?'off':'on';
  const wl=$('#wall');if(wl)wl.style.filter=`blur(${s.wblur}px) brightness(${1-s.wdim/100})`;const dark=s.theme==='dark'||(s.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);h.dataset.theme=dark?'dark':'light';h.dataset.labels=s.labels?'on':'off';
  h.style.setProperty('--ic',s.ic+'px');h.style.setProperty('--cols',TH.cols());const w=$('#wall');if(s.wall==='photo'){TH.db.get('kv','wall').then(r=>{w.style.background=r?`center/cover url(${r.v})`:TH.WALLS.w1})}else w.style.background=TH.WALLS[s.wall]||TH.WALLS.w1;
  document.querySelector('meta[name=theme-color]')&&document.querySelector('meta[name=theme-color]').setAttribute('content',dark?'#141B2D':'#1F2A44')}
TH.applySet=applySet;
/* ---------- installed web apps & layout ---------- */
TH.webapps=TH.ls.get('webapps',[]);TH.saveWeb=()=>TH.ls.set('webapps',TH.webapps);
const BUILTIN_ORDER=['store','photos','camera','contacts','reminders','files','passwords','translate','voice','maps','weather','help','settings','remote'];
let L=TH.ls.get('layout',null);
function defaultLayout(){return {pages:[['camera','contacts','files','passwords','translate','voice','maps','weather','help']],dock:['store','photos','reminders','settings'],folders:{}}}
if(!L)L=defaultLayout();
TH.layout=()=>L;TH.wlist=()=>{if(!L.widgets)L.widgets=[{id:'w1',type:'clock',cfg:{}},{id:'w2',type:'weather',cfg:{}},{id:'w3',type:'reminders',cfg:{}}];return L.widgets.filter(w=>TH.WT&&TH.WT[w.type])};TH.reloadLayout=()=>{L=TH.ls.get('layout',null)||defaultLayout();normalize()};
function saveLayout(){TH.ls.set('layout',L)}
TH.saveLayout=saveLayout;
TH.appById=id=>{if(TH.apps[id])return TH.apps[id];const w=TH.webapps.find(x=>x.id===id);if(w)return Object.assign({web:true,name:w.name},w);if(L.folders[id])return {id,folder:true,name:L.folders[id].name,apps:L.folders[id].apps};return null};
function normalize(){const all=new Set([...L.pages.flat(),...L.dock,...Object.values(L.folders).flatMap(f=>f.apps)]);
  // remove unknown
  const ok=id=>!!(TH.apps[id]||TH.webapps.find(w=>w.id===id)||L.folders[id]);L.pages=L.pages.map(p=>p.filter(ok));L.dock=L.dock.filter(ok);Object.values(L.folders).forEach(f=>f.apps=f.apps.filter(ok));
  // ensure every builtin present somewhere
  L.hidden=L.hidden||[];BUILTIN_ORDER.forEach(id=>{if(TH.apps[id]&&!all.has(id)&&!L.hidden.includes(id))addToPages(id)});
  // remove empty folders
  Object.keys(L.folders).forEach(k=>{if(!L.folders[k].apps.length){delete L.folders[k];L.pages=L.pages.map(p=>p.filter(x=>x!==k));L.dock=L.dock.filter(x=>x!==k)}});
  if(TH.set.pack!==false&&L.pages.length>1)L.pages=[L.pages.flat()];L.pages=L.pages.filter((p,i)=>p.length||i===0);if(!L.pages.length)L.pages=[[]];saveLayout()}
TH.cols=()=>Math.min(TH.set.cols,Math.max(4,Math.floor((innerWidth-40)/(TH.set.ic+22))));
function pgH(){const pg=$('#pages');return (pg&&pg.clientHeight)||innerHeight-300}
function fitRows(){const small=innerWidth<=600;const gap=small?14:18,pad=small?26:36;return Math.max(1,Math.floor((pgH()-pad+gap)/(TH.set.ic+42+gap)))}
/* metrics: shrink icons a little when needed so that 3 rows of apps always fit under the widgets */
function metrics(){const small=innerWidth<=600;let gap=small?14:18;const pad=small?26:36;const H=pgH();let ic=TH.set.ic;const nw=TH.set.widgets?TH.wlist().length:0;
  const wr=nw?Math.ceil(nw*2/TH.cols())*(TH.wCompact()?1:2):0;const want=wr+3;let rows=Math.floor((H-pad+gap)/(ic+42+gap));
  if(rows<want){gap=Math.min(gap,12);ic=Math.max(48,Math.min(ic,Math.floor((H-pad+gap)/want-gap-38)));rows=Math.max(1,Math.floor((H-pad+gap)/(ic+38+gap)))}
  return {ic,gap,rows,wr,lab:ic<TH.set.ic?38:42}}
TH.metrics=metrics;
TH.wCompact=()=>{const w=TH.set.wsize||'auto';return w==='auto'?fitRows()<5:w==='s'};
function cap(i){const m=metrics();let c=m.rows*TH.cols();if(i===0&&TH.set.widgets)c-=Math.min(c,TH.wlist().length*2*(TH.wCompact()?1:2));return Math.max(i===0&&TH.set.widgets?0:1,c)}
/* visual pages: saved pages are split to fit the real screen height, so nothing gets cut off */
let VP=[];function visual(){VP=[];L.pages.forEach((p,i)=>{const rest=p.slice();let guard=0;do{const c=cap(VP.length);VP.push({src:i,ids:rest.splice(0,Math.max(c,VP.length?1:0))});guard++}while(rest.length&&guard<50)})}
function addToPages(id){for(let i=0;i<L.pages.length;i++){if(L.pages[i].length<cap(i)){L.pages[i].push(id);return}}L.pages.push([id])}
TH.installWeb=w=>{if(!TH.webapps.find(x=>x.id===w.id))TH.webapps.push(w);TH.saveWeb();if(!L.pages.flat().includes(w.id)&&!L.dock.includes(w.id)&&!Object.values(L.folders).some(f=>f.apps.includes(w.id)))addToPages(w.id);saveLayout();render()};
TH.uninstall=id=>{TH.webapps=TH.webapps.filter(x=>x.id!==id);TH.saveWeb();L.pages=L.pages.map(p=>p.filter(x=>x!==id));L.dock=L.dock.filter(x=>x!==id);Object.values(L.folders).forEach(f=>f.apps=f.apps.filter(x=>x!==id));normalize();render()};
TH.hideApp=id=>{L.hidden=L.hidden||[];if(!L.hidden.includes(id))L.hidden.push(id);L.pages=L.pages.map(p=>p.filter(x=>x!==id));L.dock=L.dock.filter(x=>x!==id);Object.values(L.folders).forEach(f=>f.apps=f.apps.filter(x=>x!==id));normalize();render()};
TH.onHome=id=>L.pages.flat().includes(id)||L.dock.includes(id)||Object.values(L.folders).some(f=>f.apps.includes(id));
TH.addToHome=id=>{L.hidden=(L.hidden||[]).filter(x=>x!==id);if(!TH.onHome(id))addToPages(id);normalize();render();TH.toast('ホーム画面に追加しました','apps')};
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
function appTile(id){const a=TH.appById(id);if(!a)return '';const rm=true;return `<button class="app ${rm?'rm':''}" data-id="${esc(id)}">${TH.iconHTML(a)}<span class="badge ${badges[id]?'':'hidden'}">${badges[id]||''}</span><span class="del">${I('minus')}</span><span class="lbl">${esc(a.name)}</span></button>`}
function widgets(){if(!TH.set.widgets)return '';const cp=TH.wCompact();return TH.wlist().map(w=>{const d=TH.WT[w.type];let inner='';try{inner=d.render(w.cfg||{},cp,w)}catch(e){inner='<span class="sub">表示できません</span>'}return `<div class="wg wg-${w.type} ${d.cls||''}" data-wid="${w.id}" data-type="${w.type}" role="button" tabindex="0"><span class="del">${I('minus')}</span>${inner}</div>`}).join('')}
function wireWidget(el){const w=TH.wlist().find(x=>x.id===el.dataset.wid);if(!w)return;const d=TH.WT[w.type];
  el.addEventListener('click',e=>{if(e.target.closest('.del')&&editing){TH.removeWidget(w.id);return}if(editing||el._lp){el._lp=false;return}const a=e.target.closest('[data-act]');if(a&&d.action){e.stopPropagation();d.action(a.dataset.act,w,el,a);return}if(d.tap)d.tap(w,el);else if(d.app)TH.open(d.app)});
  TH.longpress(el,()=>TH.widgetMenu(w,el))}
function render(){const H=$('#home');H.classList.toggle('editing',editing);visual();
  const m=metrics();const pg=$('#pages');pg.style.setProperty('--ic',m.ic+'px');pg.style.setProperty('--pgap',m.gap+'px');pg.style.setProperty('--lab',m.lab+'px');
  $('#strip').innerHTML=VP.map((v,i)=>`<div class="page ${i===0&&TH.wCompact()?'cw':''}" data-p="${i}">${i===0?widgets():''}${v.ids.map(appTile).join('')}</div>`).join('');
  $('#dock').innerHTML=L.dock.map(appTile).join('');
  page=Math.min(page,VP.length-1);dotsR();$('#strip').style.transform=`translateX(${-page*100}%)`;
  $('#editbar').classList.toggle('hidden',!editing);
  $$('#home .app').forEach(wire);$$('#home .wg').forEach(wireWidget);
  updateWidgets()}
TH.renderHome=render;
function dotsR(){$('#dots').innerHTML=VP.length>1?VP.map((_,i)=>`<i class="${i===page?'on':''}"></i>`).join(''):''}
function wire(el){const id=el.dataset.id;
  el.addEventListener('click',e=>{if(e.target.closest('.del')&&editing){removeAsk(id);return}if(editing)return;const a=TH.appById(id);if(a&&a.folder)openFolder(id,el);else TH.open(id,el)});
  TH.longpress(el,e=>{if(editing){startDrag(el,e);return}iconMenu(id,el)});
  el.addEventListener('pointerdown',e=>{if(editing){el._dt=setTimeout(()=>startDrag(el,e),160)}});el.addEventListener('pointerup',()=>clearTimeout(el._dt));}
async function iconMenu(id,el){const a=TH.appById(id);const r=el.getBoundingClientRect();const items=[{t:'ホーム画面を編集',ic:'apps',v:'edit'}];if(order.includes(id))items.push({t:'アプリを終了（画面のキャッシュを消す）',ic:'x',v:'quit'});
  if(!a.folder)items.push({t:'フォルダに入れる',ic:'folder',v:'folder'});if(a.web)items.push({t:'リンクをコピー',ic:'copy',v:'copy'},{t:'アプリの情報',ic:'info',v:'info'});if(a.folder)items.push({t:'名前を変える',ic:'edit',v:'ren'});items.push({t:a.folder?'フォルダを解除':a.web?'アプリを削除':'ホーム画面から取り除く',ic:a.web?'trash':'minus',v:'rm',red:!!a.web});items.push({t:'ウィジェットを追加',ic:'plus',v:'wadd'});
  const v=await TH.menu(r.left,r.bottom+8,items);if(v==='edit')setEdit(true);if(v==='wadd')TH.widgetGallery();if(v==='quit'){TH.closeApp(id);TH.toast('終了しました。次は最初から開きます','x')}if(v==='rm')removeAsk(id);if(v==='copy'){await TH.copy(a.url);TH.toast('リンクをコピーしました')}if(v==='info')TH.open('store',null,{info:id});if(v==='folder')toFolder(id);
  if(v==='ren'){const n=await TH.prompt('フォルダの名前',a.name);if(n){L.folders[id].name=n;saveLayout();render()}}}
async function removeAsk(id){const a=TH.appById(id);if(!a.web&&!a.folder){if(await TH.confirm(`「${esc(a.name)}」をホーム画面から取り除きますか？`,'アプリは消えません。アプリ一覧（上から下にスワイプ）からいつでも開けて、ホーム画面にもどせます。','取り除く')){TH.hideApp(id);TH.toast('ホーム画面から取り除きました','apps')}return}if(a.folder){if(await TH.confirm('フォルダを解除しますか？','中のアプリはホーム画面にもどります','解除')){const ap=L.folders[id].apps;L.pages=L.pages.map(p=>{const i=p.indexOf(id);if(i>=0)p.splice(i,1,...ap);return p});L.dock=L.dock.filter(x=>x!==id);delete L.folders[id];normalize();render()}return}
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
  const edge=e.clientX<40?-1:e.clientX>innerWidth-40?1:0;if(edge&&!drag.edgeT){drag.edgeT=setTimeout(()=>{drag&&(drag.edgeT=null);const np=page+edge;if(np>=0){if(np>=VP.length){L.pages.push([]);VP.push({src:L.pages.length-1,ids:[]});$('#strip').insertAdjacentHTML('beforeend',`<div class="page" data-p="${np}"></div>`)}page=np;$('#strip').style.transform=`translateX(${-page*100}%)`;dotsR()}},650)}else if(!edge&&drag.edgeT){clearTimeout(drag.edgeT);drag.edgeT=null}}
addEventListener('pointermove',move);
addEventListener('pointerup',e=>{if(!drag)return;const {id,g}=drag;clearTimeout(drag.edgeT);g.remove();drag=null;
  g.style.display='none';const t=document.elementFromPoint(e.clientX,e.clientY);const tgt=t&&t.closest('.app');const inDock=t&&t.closest('#dock');
  // remove from old spot
  const from=L.dock.includes(id)?'dock':'page';L.pages=L.pages.map(p=>p.filter(x=>x!==id));L.dock=L.dock.filter(x=>x!==id);
  if(tgt&&tgt.dataset.id!==id){const tid=tgt.dataset.id;const r=tgt.getBoundingClientRect();const after=e.clientX>r.left+r.width/2;
    if(inDock){const i=L.dock.indexOf(tid);L.dock.splice(i+(after?1:0),0,id)}else{const pi=L.pages.findIndex(p=>p.includes(tid));const i=L.pages[pi].indexOf(tid);L.pages[pi].splice(i+(after?1:0),0,id)}}
  else if(inDock&&L.dock.length<7)L.dock.push(id);else{const v=VP[page];if(v&&v.ids.length){const last=v.ids[v.ids.length-1];const p0=L.pages[v.src];p0.splice(p0.indexOf(last)+1,0,id)}else{const src=v?v.src:L.pages.length;if(!L.pages[src])L.pages[src]=[];L.pages[src].push(id)}}
  if(L.dock.length>7){const x=L.dock.pop();addToPages(x)}
  normalize();render()});
/* ---------- page swipe & spotlight pull ---------- */
function wirePages(){const hm=$('#home');let sx=null,sy=null,dx=0,mode=null,hor=false,sup=false;
  hm.addEventListener('pointerdown',e=>{if(drag||e.target.closest('.status,#editbar')||(e.target.closest('.app,.wg')&&editing))return;sx=e.clientX;sy=e.clientY;dx=0;mode=null;hor=!!e.target.closest('#pages')});
  hm.addEventListener('pointermove',e=>{if(sx==null||drag)return;const mx=e.clientX-sx,my=e.clientY-sy;if(!mode&&Math.hypot(mx,my)>12)mode=Math.abs(mx)>Math.abs(my)?'h':'v';if(mode==='h'&&hor){dx=mx;$('#strip').style.transition='none';$('#strip').style.transform=`translateX(calc(${-page*100}% + ${dx}px))`}});
  const end=e=>{if(sx==null)return;const my=e.clientY-sy;$('#strip').style.transition='';if(mode)sup=true;if(mode==='h'&&hor){if(dx<-60&&page<VP.length-1)page++;else if(dx>60&&page>0)page--;$('#strip').style.transform=`translateX(${-page*100}%)`;dotsR()}
    else if(mode==='v'&&!editing){if(my>80&&TH.set.swipeSpot)TH.spot();else if(my<-80)TH.switcher()}sx=null;mode=null};hm.addEventListener('pointerup',end);hm.addEventListener('pointercancel',end);
  hm.addEventListener('click',e=>{if(sup){sup=false;e.stopPropagation();e.preventDefault();return}if(editing&&!e.target.closest('.app')&&e.target.closest('#pages'))setEdit(false)},true);
  hm.addEventListener('pointerdown',()=>{sup=false},true)}
/* ---------- widgets ---------- */
TH.timeStr=(d=new Date(),sec)=>{let h=d.getHours(),pre='';if(!TH.set.h24){pre=h<12?'午前 ':'午後 ';h=h%12||12}return pre+h+':'+TH.pad(d.getMinutes())+(sec?':'+TH.pad(d.getSeconds()):'')};
TH.dateStr=(d=new Date())=>`${d.getMonth()+1}月${d.getDate()}日（${TH.WD[d.getDay()]}）`;
let wx=null,wxT=0;
TH.wxCodes=c=>c===0?['はれ','sun']:c<=2?['はれ時々くもり','sun']:c===3?['くもり','cloud']:c<=48?['きり','fog']:c<=57?['きりさめ','rain']:c<=67?['雨','rain']:c<=77?['雪','snow']:c<=82?['にわか雨','rain']:c<=86?['にわか雪','snow']:['かみなり','storm'];
TH.greeting=()=>{const h=new Date().getHours();const g=h<4?'こんばんは':h<11?'おはよう':h<17?'こんにちは':'こんばんは';return g+(TH.set.name?`、${TH.set.name}`:'')};
async function updateWidgets(){
  try{const all=(await TH.db.all('reminders')).filter(r=>!r.done);const end=new Date(new Date().setHours(23,59,59));const today=all.filter(r=>r.due&&new Date(r.due)<=end).sort((a,b)=>new Date(a.due)-new Date(b.due));TH.todayRems=today;
    TH.nextRem=today.find(r=>new Date(r.due)>new Date())||null;TH.badge('reminders',today.length)}catch(e){}
  const needWx=TH.set.st.wx||TH.wlist().some(w=>w.type==='weather');
  if(needWx&&(!wx||Date.now()-wxT>30*60e3)){wxT=Date.now();try{const {lat,lon,name}=TH.set.wx;const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1${TH.set.unit==='f'?'&temperature_unit=fahrenheit':''}`);const j=await r.json();wx={n:name,t:Math.round(j.current.temperature_2m),c:j.current.weather_code,hi:Math.round(j.daily.temperature_2m_max[0]),lo:Math.round(j.daily.temperature_2m_min[0]),rain:j.daily.precipitation_probability_max?j.daily.precipitation_probability_max[0]:null}}catch(e){wx=wx||null}}
  TH.wxNow=wx;TH.tickWidgets(true)}
TH.tickWidgets=full=>{$$('#home .wg').forEach(el=>{const d=TH.WT&&TH.WT[el.dataset.type];if(!d||!d.update)return;if(!full&&!d.tick)return;const w=TH.wlist().find(x=>x.id===el.dataset.wid);try{d.update(el,(w&&w.cfg)||{},TH.wCompact(),w)}catch(e){}})};
TH.updateWidgets=updateWidgets;
/* ---------- app windows ---------- */
const wins={};let order=[];TH.current=null;
TH.launch=a=>{const sc=a.scheme||((TH.CATALOG||[]).find(c=>c.id===a.id)||{}).scheme;const fails=TH.ls.get('schfail',{});if(!sc||TH.set.useScheme===false||fails[a.id]){TH.openURL(a.url);return}
  let left=false,blur=false;const vh=()=>{if(document.hidden)left=true};const bl=()=>{blur=true};document.addEventListener('visibilitychange',vh);addEventListener('pagehide',vh);addEventListener('blur',bl);
  const done=()=>{document.removeEventListener('visibilitychange',vh);removeEventListener('pagehide',vh);removeEventListener('blur',bl)};
  const check=async()=>{done();if(left||document.hidden)return;fails[a.id]=1;TH.ls.set('schfail',fails);if(await TH.confirm(`「${esc(a.name)}」のアプリを開けませんでした`,'アプリが入っていないようです。Webで開きますか？次からはWebで開きます（設定 → アプリ でもどせます）','Webで開く'))TH.openURL(a.url)};
  try{location.href=sc}catch(e){}setTimeout(()=>{if(left||document.hidden){done();return}if(blur)setTimeout(check,4000);else check()},1800)};
TH.open=(id,fromEl,arg)=>{const a=TH.appById(id);if(!a)return;if(a.web){recent(id);TH.launch(a);return}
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
  order=order.filter(x=>x!==id);order.push(id);TH.current=id;a.onShow&&a.onShow(w);recent(id);dispatchEvent(new CustomEvent('th:app',{detail:id}))};
function hide(id){const w=wins[id];if(!w)return;w.classList.add('bg');const a=TH.apps[id];a&&a.onHide&&a.onHide(w)}
function destroy(id){const w=wins[id];if(!w)return;const a=TH.apps[id];a&&a.onHide&&a.onHide(w);a&&a.onClose&&a.onClose(w);w.remove();delete wins[id];order=order.filter(x=>x!==id)}
TH.goHome=()=>{const id=TH.current;if(!id)return;dispatchEvent(new CustomEvent('th:app',{detail:null}));const w=wins[id];TH.current=null;if(!w)return;w.classList.add('closing');const a=TH.apps[id];a&&a.onHide&&a.onHide(w);setTimeout(()=>{w.classList.remove('closing');w.classList.add('bg')},330);updateWidgets()};
TH.closeApp=id=>{if(TH.current===id){TH.current=null;dispatchEvent(new CustomEvent('th:app',{detail:null}))}destroy(id)};
TH.openApps=()=>order.slice();TH.closeAll=()=>{order.slice().forEach(id=>TH.closeApp(id))};
function recent(id){const r=TH.ls.get('recent',[]).filter(x=>x!==id);r.unshift(id);TH.ls.set('recent',r.slice(0,12))}
function wireHomebar(hb){let sy=null,t=null;hb.addEventListener('pointerdown',e=>{sy=e.clientY;t=setTimeout(()=>{t=null;sy=null;TH.switcher()},500)});hb.addEventListener('pointerup',e=>{if(t){clearTimeout(t);t=null;if(sy!=null&&sy-e.clientY>120)TH.switcher();else TH.goHome()}sy=null})}
/* ---------- app switcher ---------- */
TH.switcher=()=>{const s=$('#sw');const ids=order.slice().reverse();closeSpot();
  if(!ids.length){s.innerHTML=`<div class="swempty">${I('layers')}<b>開いているアプリはありません</b><small>最近ひらいたアプリ5つまでは、画面が残って続きから使えます</small></div>`;s.classList.add('on');s.onclick=()=>closeSw();return}
  const W=innerWidth,Hh=innerHeight,cw=Math.min(300,innerWidth*.42),sc=cw/W;
  s.innerHTML=`<div class="swtop"><b>${ids.length}このアプリ（画面を保存中）</b><button class="pill" data-all>${I('trash')}すべて閉じる</button></div><div class="swrow">${ids.map(id=>{const a=TH.apps[id];return `<div class="cd" data-id="${id}" style="width:${cw}px"><div class="cdh">${TH.iconHTML(a,26)}<span>${esc(a.name)}</span><button class="cx" data-x="${id}">${I('x')}</button></div><div class="pv" style="height:${Hh*sc}px"></div></div>`}).join('')}<div style="flex:none;width:6vw"></div></div><div class="swhint">上にスワイプか × で閉じる（画面のキャッシュを消す）</div>`;
  s.querySelectorAll('.cd').forEach(c=>{const w=wins[c.dataset.id];const pv=c.querySelector('.pv');if(w){const cl=w.cloneNode(true);cl.classList.remove('bg','opening','closing');cl.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));cl.removeAttribute('id');cl.style.cssText=`position:absolute;left:0;top:0;width:${W}px;height:${Hh}px;transform:scale(${sc});transform-origin:0 0;pointer-events:none;display:flex`;
      w.querySelectorAll('canvas').forEach((cv,i)=>{const t=cl.querySelectorAll('canvas')[i];try{if(t&&cv.width){t.width=cv.width;t.height=cv.height;t.getContext('2d').drawImage(cv,0,0)}}catch(e){}});pv.appendChild(cl)}
    let sy=null;c.addEventListener('pointerdown',e=>{sy=e.clientY});c.addEventListener('pointermove',e=>{if(sy!=null){const dy=Math.min(0,e.clientY-sy);c.style.transform=`translateY(${dy}px)`}});
    const kill=()=>{c.classList.add('gone');setTimeout(()=>{TH.closeApp(c.dataset.id);c.remove();const n=s.querySelectorAll('.cd').length;if(!n)closeSw();else s.querySelector('.swtop b').textContent=`${n}このアプリ（画面を保存中）`},280)};
    c.addEventListener('pointerup',e=>{const dy=sy!=null?e.clientY-sy:0;sy=null;c.style.transform='';if(e.target.closest('[data-x]')){kill();return}if(dy<-80)kill();else if(Math.abs(dy)<10){closeSw();TH.open(c.dataset.id)}})});
  s.querySelector('[data-all]').addEventListener('click',()=>{TH.closeAll();closeSw();TH.toast('すべてのアプリを閉じました','trash')});
  s.classList.add('on');s.onclick=e=>{if(e.target===s||e.target.classList.contains('swrow')){closeSw()}}};
function closeSw(){const s=$('#sw');s.classList.remove('on');setTimeout(()=>{if(!s.classList.contains('on'))s.innerHTML=''},320)}
/* ---------- spotlight ---------- */
const YOMI={'連絡先':'れんらくさき','翻訳':'ほんやく','天気':'てんき','設定':'せってい','楽天市場':'らくてんいちば','出前館':'でまえかん','食べログ':'たべろぐ'};
const hira=t=>t.replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const KROWS=[['あ','あいうえおぁぃぅぇぉゔ'],['か','かきくけこがぎぐげご'],['さ','さしすせそざじずぜぞ'],['た','たちつてとだぢづでどっ'],['な','なにぬねの'],['は','はひふへほばびぶべぼぱぴぷぺぽ'],['ま','まみむめも'],['や','やゆよゃゅょ'],['ら','らりるれろ'],['わ','わをんゎ']];
TH.sortedApps=()=>{const apps=[...Object.values(TH.apps),...TH.webapps.map(w=>TH.appById(w.id))].filter(Boolean);const key=a=>hira(a.yomi||YOMI[a.name]||a.name);
  const lat=apps.filter(a=>/^[A-Za-z0-9]/.test(key(a))).sort((a,b)=>key(a).localeCompare(key(b),'en',{sensitivity:'base',numeric:true}));const kana=apps.filter(a=>/^[\u3041-\u3096]/.test(key(a))).sort((a,b)=>key(a).localeCompare(key(b),'ja'));const other=apps.filter(a=>!lat.includes(a)&&!kana.includes(a));
  const out=[];const push=(h,a)=>{const l=out[out.length-1];if(l&&l[0]===h)l[1].push(a);else out.push([h,[a]])};
  lat.forEach(a=>{const c=key(a)[0].toUpperCase();push(/\d/.test(c)?'#':c,a)});kana.forEach(a=>{const c=key(a)[0];const r=KROWS.find(x=>x[1].includes(c));push(r?r[0]:c,a)});other.forEach(a=>push('他',a));return out};
TH.spot=()=>{if(TH.current)TH.goHome();closeSw();const s=$('#spot');s.classList.add('on');const inp=$('#spotq');inp.value='';search('');setTimeout(()=>inp.focus(),200)};
function closeSpot(){$('#spot').classList.remove('on');$('#spotq').blur();$('#spot').style.transform=''}
async function search(q){const res=$('#spotres');q=q.trim().toLowerCase();const out=[];
  const apps=[...Object.values(TH.apps),...TH.webapps.map(w=>TH.appById(w.id))];
  if(!q){const rec=(TH.set.recent?TH.ls.get('recent',[]):[]).map(TH.appById).filter(a=>a&&!a.folder).slice(0,8);const tile=a=>`<button class="app" data-open="${a.id}">${TH.iconHTML(a)}${order.includes(a.id)?'<span class="live"></span>':''}${TH.onHome(a.id)?'':'<span class="offhome">'+I('plus')+'</span>'}<span class="lbl">${esc(a.name)}</span></button>`;
    const secs=TH.sortedApps();res.innerHTML=(rec.length?`<div class="gt lh">最近使ったアプリ</div><div class="libg">${rec.map(tile).join('')}</div>`:'')+`<div class="gt lh">すべてのアプリ（${apps.length}）</div>`+secs.map(([h,list])=>`<div class="lsec"><div class="lk">${h}</div><div class="libg">${list.map(tile).join('')}</div></div>`).join('');wireRes();return}
  apps.filter(a=>a.name.toLowerCase().includes(q)).forEach(a=>out.push({g:'アプリ',ic:TH.iconHTML(a,36),t:a.name,s:a.web?host(a.url):'標準アプリ',fn:()=>TH.open(a.id)}));
  try{(await TH.db.all('contacts')).filter(c=>((c.last||'')+(c.first||'')+(c.yomi||'')+(c.phone||[]).join('')).toLowerCase().includes(q)).slice(0,5).forEach(c=>out.push({g:'連絡先',ic:`<span class="ri">${I('contact')}</span>`,t:(c.last||'')+' '+(c.first||''),s:(c.phones&&c.phones[0]&&c.phones[0].v)||'',fn:()=>TH.open('contacts',null,{id:c.id})}))}catch(e){}
  try{(await TH.db.all('reminders')).filter(r=>r.title.toLowerCase().includes(q)).slice(0,5).forEach(r=>out.push({g:'リマインダー',ic:`<span class="ri c">${I('checklist')}</span>`,t:r.title,s:r.due?TH.fmtDate(r.due,{time:true}):'',fn:()=>TH.open('reminders')}))}catch(e){}
  try{(await TH.db.all('files')).filter(f=>f.name.toLowerCase().includes(q)).slice(0,5).forEach(f=>out.push({g:'ファイル',ic:`<span class="ri k">${I(f.dir?'folder':'file')}</span>`,t:f.name,s:f.dir?'フォルダ':TH.fmtSize(f.size||0),fn:()=>TH.open('files',null,{id:f.id})}))}catch(e){}
  out.push({g:'Web',ic:`<span class="ri">${I('globe')}</span>`,t:`「${q}」をWebで検索`,s:'google.com',fn:()=>TH.openURL('https://www.google.com/search?q='+encodeURIComponent(q))});
  let g='';res.innerHTML=out.map((o,i)=>{const h=o.g!==g?`${g?'</div>':''}<div class="gt" style="color:#fff">${o.g}</div><div class="group">`:'';g=o.g;return h+`<button class="row" data-i="${i}">${o.ic}<span class="t"><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span></button>`}).join('')+'</div>';
  res.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{closeSpot();out[+b.dataset.i].fn()}));wireRes()}
function wireRes(){$$('#spotres [data-open]').forEach(b=>{b.addEventListener('click',()=>{if(b._lp){b._lp=false;return}closeSpot();TH.open(b.dataset.open)});TH.longpress(b,async e=>{const id=b.dataset.open;const on=TH.onHome(id);const a=TH.appById(id);const items=[{t:'開く',ic:'play',v:'open'}];if(!on)items.push({t:'ホーム画面に追加',ic:'plus',v:'add'});else if(!a.web)items.push({t:'ホーム画面から取り除く',ic:'minus',v:'hide'});if(a.web)items.push({t:'アプリの情報',ic:'info',v:'info'});
    const v=await TH.menu(e.clientX,e.clientY,items);if(v==='open'){closeSpot();TH.open(id)}if(v==='add'){TH.addToHome(id);search($('#spotq').value)}if(v==='hide'){TH.hideApp(id);search($('#spotq').value)}if(v==='info'){closeSpot();TH.open('store',null,{info:id})}})})}
/* ---------- lock ---------- */
let pinBuf='';
TH.lock=()=>{const l=$('#lock');l.style.transition='none';l.classList.remove('gone');void l.offsetHeight;requestAnimationFrame(()=>requestAnimationFrame(()=>{l.style.transition=''}));l.innerHTML=`<div class="ld" id="lkD"></div><div class="lt" id="lkT"></div><div id="lkPad" class="hidden" style="display:flex;flex-direction:column;align-items:center"><div style="font-weight:700;margin-top:30px">パスコードを入力</div><div class="pin">${'<i></i>'.repeat(4)}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-k="${k}">${k}</button>`).join('')}</div></div><div class="hint" id="lkH">${I('lock')} 上にスワイプかタップでひらく</div>`;const lb=document.createElement('div');lb.className='lbg';lb.style.background=$('#wall').style.background||TH.WALLS.w1;l.prepend(lb);
  const tick=()=>{if($('#lkT')){$('#lkT').textContent=TH.timeStr().replace(/^午[前後] /,'');$('#lkD').textContent=TH.dateStr()}};tick();
  const showPad=()=>{if(!TH.set.pin){unlock();return}$('#lkPad').classList.remove('hidden');$('#lkH').classList.add('hidden');$('#lkT').style.fontSize='64px';pinBuf='';dots()};
  const dots=()=>$$('#lock .pin i').forEach((d,i)=>d.classList.toggle('on',i<pinBuf.length));
  l.onclick=e=>{const k=e.target.closest('[data-k]');if(k){const v=k.dataset.k;if(v==='⌫')pinBuf=pinBuf.slice(0,-1);else if(pinBuf.length<4)pinBuf+=v;dots();if(pinBuf.length===4){if(pinBuf===TH.set.pin)unlock();else{$('#lock .pin').classList.add('shake');setTimeout(()=>{$('#lock .pin')&&$('#lock .pin').classList.remove('shake');pinBuf='';dots()},420)}}return}if($('#lkPad').classList.contains('hidden'))showPad()}};
function unlock(){$('#lock').classList.add('gone');updateWidgets()}
/* ---------- boot ---------- */
TH.boot=()=>{document.addEventListener('contextmenu',e=>{if(e.target.closest('#home,#spot,#sw,.app'))e.preventDefault()});applySet();normalize();render();wirePages();
  $('#spotq').addEventListener('input',e=>search(e.target.value));$('#spot').addEventListener('click',e=>{if(e.target.id==='spot')closeSpot()});$('#spotx').addEventListener('click',closeSpot);
  $('#editDone').addEventListener('click',()=>setEdit(false));$('#editAdd').addEventListener('click',()=>{setEdit(false);TH.open('store')});$('#editW').addEventListener('click',()=>TH.widgetGallery());$('#searchPill').addEventListener('click',()=>TH.spot());
  setInterval(()=>{const t=$('#stT');if(t)t.textContent=TH.timeStr();const d=$('#stD');if(d)d.textContent=TH.dateStr();TH.tickWidgets(false);if($('#lkT')&&!$('#lock').classList.contains('gone'))$('#lkT').textContent=TH.timeStr().replace(/^午[前後] /,'')},1000);
  setInterval(updateWidgets,60000);addEventListener('resize',()=>{document.documentElement.style.setProperty('--cols',TH.cols());normalize();render()});
  addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key===' '){e.preventDefault();TH.spot()}if(e.key==='Escape'){if($('#spot').classList.contains('on'))closeSpot();else if(TH.current)TH.goHome()}});
  if(TH.set.lock||TH.set.pin)TH.lock();else $('#lock').classList.add('gone');
  let hidAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hidAt=Date.now();if(TH.set.pin&&TH.set.autolock===0)TH.lock()}else{if(TH.set.pin&&TH.set.autolock>0&&Date.now()-hidAt>=TH.set.autolock*60e3)TH.lock();updateWidgets()}});
  if(TH.set.startApp&&TH.apps[TH.set.startApp])setTimeout(()=>TH.open(TH.set.startApp),500);
  let actx=null;document.addEventListener('pointerdown',e=>{if(!TH.set.sound||!e.target.closest('button'))return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.type='sine';o.frequency.value=1500;g.gain.setValueAtTime(.06,actx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+.04);o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+.05)}catch(_){}},true);
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
  const fixH=()=>{const sa=navigator.standalone||matchMedia('(display-mode: standalone)').matches;const lg=Math.max(screen.width,screen.height),sm=Math.min(screen.width,screen.height);const land=innerWidth>innerHeight;const fw=land?lg:sm,fh=land?sm:lg;
    const full=sa&&Math.abs(innerWidth-fw)<4;const H=full?Math.max(fh,innerHeight):innerHeight;const old=document.documentElement.style.getPropertyValue('--fh');document.documentElement.style.setProperty('--fh',H+'px');if(old!==H+'px'){normalize();render()}};fixH();addEventListener('resize',()=>setTimeout(fixH,200));
  TH.reminderTick&&TH.reminderTick();TH.sysInit&&TH.sysInit()};
})();
