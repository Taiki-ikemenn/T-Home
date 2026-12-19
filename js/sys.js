/* T-Home system features: status bar, control center, notification center, quick timer, focus, keep-awake, standby clock, screen time */
(function(){
const {$,$$,esc}=TH;
const S=()=>TH.set;
/* ---------- notifications ---------- */
TH.notifs=TH.ls.get('notifs',[]);
TH.notify=(title,body,ic='bell',app=null,url=null)=>{TH.notifs.unshift({id:TH.uid(),title,body,ic,app,url,t:Date.now(),read:false});TH.notifs=TH.notifs.slice(0,60);TH.ls.set('notifs',TH.notifs);
  if(!S().focus)TH.toast(`${esc(title)}${body?'：'+esc(body):''}`,ic,3600);status()};
/* ---------- quick timer ---------- */
let timer=TH.ls.get('qtimer',null);
function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();for(let i=0;i<6;i++){const o=a.createOscillator(),g=a.createGain();o.frequency.value=i%2?1046:880;const t=a.currentTime+i*.28;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.26)}}catch(e){}}
TH.timerStart=sec=>{timer={end:Date.now()+sec*1000,total:sec};TH.ls.set('qtimer',timer);status();TH.toast(`タイマー ${TH.fmtDur(sec)}`,'timer')};
TH.timerStop=()=>{timer=null;TH.ls.set('qtimer',null);status()};
function timerTick(){if(timer&&Date.now()>=timer.end){TH.timerStop();beep();navigator.vibrate&&navigator.vibrate([200,100,200]);TH.notify('タイマー終了','時間になりました','timer')}}
/* ---------- keep awake (Wake Lock) ---------- */
let wl=null;
async function wake(on){try{if(on){if(!('wakeLock' in navigator)){TH.toast('この端末は「画面を消さない」に対応していません','info',3000);S().wake=false;TH.saveSet();return}wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}else if(wl){await wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S().wake&&!wl)wake(true)});
/* ---------- status bar ---------- */
/* battery from iPad Shortcuts (iPad browsers have no Battery API) */
const FS='https://firestore.googleapis.com/v1/projects/tai-account/databases/(default)/documents/thome_battery/',FKEY='AIzaSyDNKPM8KCe6RGWuaQOUDorBtjCD3IGoe1E';
let bcode=TH.ls.get('batcode',null);if(!bcode){bcode=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');TH.ls.set('batcode',bcode)}
TH.batCode=()=>bcode;TH.batURL=mask=>`${FS}${bcode}?key=${FKEY}${mask.map(m=>'&updateMask.fieldPaths='+m).join('')}`;
TH.batx=TH.ls.get('batx',null);
(()=>{const q=new URLSearchParams(location.search);if(q.has('bat')){const lv=Math.max(0,Math.min(100,parseInt(q.get('bat'),10)||0));TH.batx={level:lv,charging:q.get('chg')==='1'||q.get('chg')==='true',t:Date.now(),src:'url'};TH.ls.set('batx',TH.batx);history.replaceState(null,'',location.pathname+location.hash)}})();
TH.batPoll=async()=>{try{const r=await fetch(`${FS}${bcode}?key=${FKEY}`,{cache:'no-store'});if(!r.ok)return r.status===404?'nodata':'err';const j=await r.json();const f=j.fields||{};if(!f.level)return 'nodata';
  const t=new Date(j.updateTime).getTime();if(!TH.batx||t>=(TH.batx.t||0)||TH.batx.src==='url'&&t>TH.batx.t){TH.batx={level:+(f.level.integerValue||f.level.doubleValue||0),charging:!!(f.charging&&f.charging.booleanValue),t,src:'sc'};TH.ls.set('batx',TH.batx);status()}return 'ok'}catch(e){return 'err'}};
setInterval(()=>{if(!document.hidden)TH.batPoll()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)TH.batPoll()});setTimeout(()=>TH.batPoll(),1500);
let bat=null;if(navigator.getBattery)navigator.getBattery().then(b=>{bat=b;['levelchange','chargingchange'].forEach(e=>b.addEventListener(e,status))}).catch(()=>{});
addEventListener('online',()=>status());addEventListener('offline',()=>status());
function status(){const L=$('#stL'),R=$('#stR');if(!L)return;const st=S().st,now=new Date();
  L.innerHTML=`${st.time===false?'':`<b>${TH.timeStr(now)}</b>`}${st.date?`<span>${TH.dateStr(now)}</span>`:''}${TH.notifs.some(n=>!n.read)?`<i class="ndot"></i>`:''}`;
  const it=[];
  if(st.timer&&timer){const r=Math.max(0,Math.ceil((timer.end-Date.now())/1000));it.push(`<span class="sti acc">${I('timer')}${TH.fmtDur(r)}</span>`)}
  if(S().focus)it.push(`<span class="sti">${I('moon')}集中</span>`);
  if(S().wake)it.push(`<span class="sti">${I('sun')}</span>`);
  if(st.rem&&TH.nextRem)it.push(`<span class="sti">${I('bell')}${TH.timeStr(new Date(TH.nextRem.due))} ${esc(TH.nextRem.title.slice(0,10))}</span>`);
  if(st.wx&&TH.wxNow)it.push(`<span class="sti">${I(TH.wxCodes(TH.wxNow.c)[1])}${TH.wxNow.t}°</span>`);
  if(st.apps){const n=TH.openApps().length;if(n)it.push(`<span class="sti">${I('layers')}${n}</span>`)}
  if(st.cloud&&TH.cloud&&TH.cloud.user)it.push(`<span class="sti">${I('cloud')}</span>`);
  if(st.net)it.push(`<span class="sti">${navigator.onLine?I('globe'):`<span style="opacity:.7">オフライン</span>`}</span>`);
  if(st.bat&&!bat&&TH.batx&&Date.now()-TH.batx.t<6*3600e3){const b=TH.batx,old=Date.now()-b.t>90*60e3;it.push(`<span class="sti" style="${old?'opacity:.6':''}"><span class="bat"><i style="width:${b.level}%;${b.level<20&&!b.charging?'background:#FF6B57':''}"></i></span>${b.level}%${b.charging?I('bolt'):''}</span>`)}
  if(st.bat&&bat)it.push(`<span class="sti"><span class="bat"><i style="width:${Math.round(bat.level*100)}%;${bat.level<.2&&!bat.charging?'background:#FF6B57':''}"></i></span>${Math.round(bat.level*100)}%${bat.charging?I('bolt'):''}</span>`);
  it.push(`<span class="sti cc">${I('sliders')}</span>`);R.innerHTML=it.join('')}
TH.status=status;
/* ---------- panels ---------- */
function panel(side,html){closePanels();const sc=document.createElement('div');sc.className='pscrim';const p=document.createElement('div');p.className='panel '+side;p.innerHTML=`<div class="pin">${html}</div>`;
  document.body.append(sc,p);requestAnimationFrame(()=>{sc.classList.add('on');p.classList.add('on')});sc.addEventListener('click',closePanels);
  let sy=null;p.addEventListener('pointerdown',e=>{if(!e.target.closest('button,input,a'))sy=e.clientY});p.addEventListener('pointerup',e=>{if(sy!=null&&sy-e.clientY>70)closePanels();sy=null});return p}
function closePanels(){$$('.panel,.pscrim').forEach(x=>{x.classList.remove('on');setTimeout(()=>x.remove(),300)})}
TH.closePanels=closePanels;
/* control center */
TH.isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
TH.fullscreen=async()=>{const d=document,el=d.documentElement;try{if(TH.isFull()){await (d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{const f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f)throw 0;await f.call(el)}}catch(_){TH.toast('このiPadでは全画面にできませんでした（iPadのステータスバーはiPadOSの仕様で消せないことがあります）','info',3600)}};
TH.cc=()=>{const s=S();const tile=(k,ic,lab,on,sub='')=>`<button class="cct ${on?'on':''}" data-k="${k}"><span class="cci">${I(ic)}</span><b>${lab}</b>${sub?`<small>${sub}</small>`:''}</button>`;
  const p=panel('right',`<div class="ccg">
    ${tile('dark','moon','ダーク',document.documentElement.dataset.theme==='dark')}${tile('sb','moon','スタンバイ',false,'時計画面')}${tile('wake','sun','画面を消さない',s.wake)}${tile('full','grid','全画面',TH.isFull(),'上のバーを消す')}
    ${tile('lock','lock','ロック',false)}${tile('lib','apps','アプリ一覧',false)}${tile('sw','layers','アプリ切替',false,TH.openApps().length+'こ')}${tile('reload','refresh','再読み込み',false)}</div>
    <div class="ccb"><div class="cch">${I('timer')}タイマー${timer?`<span id="cctr" style="margin-left:auto;color:var(--coral)"></span><button class="btn sm sub" data-k="tstop">止める</button>`:''}</div><div class="ccrow">${[1,3,5,10,15,30].map(m=>`<button class="btn sm sub" data-t="${m*60}">${m}分</button>`).join('')}<button class="btn sm sub" data-t="custom">${I('edit')}</button></div></div>
    <div class="ccb"><div class="cch">${I('brush')}アクセントカラー</div><div class="ccrow">${['#FF6B57','#F28C28','#D9A21B','#2F9E7A','#18A3A0','#2BA8D9','#3B7BF6','#7A6FD6','#EC5C9A'].map(c=>`<button class="swatch sm ${s.acc.toLowerCase()===c.toLowerCase()?'on':''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div></div>
    <div class="ccb"><div class="cch">${I('eye')}文字の大きさ</div><div class="seg" style="margin:0">${[[0.9,'小'],[1,'標準'],[1.1,'大'],[1.2,'特大']].map(([v,n])=>`<button data-fz="${v}" class="${s.fz==v?'on':''}">${n}</button>`).join('')}</div></div>
    <div class="ccb"><div class="cch">${I('image')}壁紙</div><div class="ccrow">${Object.entries(TH.WALLS).map(([k,v])=>`<button data-w="${k}" class="ccw ${s.wall===k?'on':''}" style="background:${v}"></button>`).join('')}</div></div>
    <button class="btn sub" style="width:100%" data-k="set">${I('gear')}すべての設定</button>`);
  const tt=setInterval(()=>{const e=$('#cctr',p);if(!e||!p.isConnected){clearInterval(tt);return}e.textContent=timer?TH.fmtDur(Math.max(0,Math.ceil((timer.end-Date.now())/1000))):''},500);
  p.addEventListener('click',async e=>{const b=e.target.closest('[data-k],[data-t],[data-c],[data-fz],[data-w]');if(!b)return;const k=b.dataset.k;
    if(k==='dark'){s.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';TH.saveSet();TH.cc()}
    if(k==='sb'){closePanels();TH.goHome();setTimeout(()=>TH.standbyNow(),350)}if(k==='focus'){s.focus=!s.focus;TH.saveSet();status();TH.cc()}
    if(k==='wake'){s.wake=!s.wake;TH.saveSet();await wake(s.wake);status();TH.cc()}
    if(k==='full'){await TH.fullscreen();closePanels()}
    if(k==='lock'){closePanels();TH.lock()}if(k==='lib'){closePanels();TH.spot()}if(k==='sw'){closePanels();TH.switcher()}if(k==='reload')location.reload();if(k==='set'){closePanels();TH.open('settings')}
    if(k==='tstop'){TH.timerStop();TH.cc()}
    if(b.dataset.t){let sec=+b.dataset.t;if(b.dataset.t==='custom'){const v=await TH.prompt('何分？','','例：25','number');if(!v||!(+v>0))return;sec=Math.round(+v*60)}TH.timerStart(sec);TH.cc()}
    if(b.dataset.c){s.acc=b.dataset.c;TH.saveSet();TH.renderHome();TH.cc()}
    if(b.dataset.fz){s.fz=+b.dataset.fz;TH.saveSet();TH.cc()}
    if(b.dataset.w){s.wall=b.dataset.w;TH.saveSet();TH.cc()}})};
/* notification center */
TH.nc=()=>{TH.notifs.forEach(n=>n.read=true);TH.ls.set('notifs',TH.notifs);status();const now=new Date();
  const p=panel('left',`<div class="nch"><div style="font-size:54px;font-weight:700;line-height:1">${TH.timeStr(now)}</div><div style="font-weight:700;opacity:.85">${TH.dateStr(now)}　${esc(TH.greeting())}</div></div>
    ${TH.nextRem?`<div class="ncc" data-app="reminders"><span class="ri c">${I('checklist')}</span><div><small>次のリマインダー</small><b>${esc(TH.nextRem.title)}</b><small>${TH.timeStr(new Date(TH.nextRem.due))}</small></div></div>`:''}
    ${TH.wxNow?`<div class="ncc" data-app="weather"><span class="ri">${I(TH.wxCodes(TH.wxNow.c)[1])}</span><div><small>${esc(TH.wxNow.n)}の天気</small><b>${TH.wxNow.t}°　${TH.wxCodes(TH.wxNow.c)[0]}</b><small>最高${TH.wxNow.hi}° 最低${TH.wxNow.lo}°</small></div></div>`:''}
    <div class="ncbar"><b>通知</b>${TH.notifs.length?`<button data-clr>すべて消す</button>`:''}</div>
    ${TH.notifs.map(n=>`<div class="ncc" data-id="${n.id}" ${n.app?`data-app="${n.app}"`:''} ${n.url?`data-url="${esc(n.url)}"`:''}><span class="ri c">${I(n.ic)}</span><div style="flex:1;min-width:0"><small>${TH.fmtDate(n.t,{time:true})}</small><b>${esc(n.title)}</b>${n.body?`<small>${esc(n.body)}</small>`:''}</div><button class="ib" data-del="${n.id}">${I('x')}</button></div>`).join('')||`<div class="ncempty">${I('bell')}通知はありません</div>`}`);
  p.addEventListener('click',e=>{const d=e.target.closest('[data-del]');if(d){TH.notifs=TH.notifs.filter(n=>n.id!==d.dataset.del);TH.ls.set('notifs',TH.notifs);d.closest('.ncc').remove();return}
    if(e.target.closest('[data-clr]')){TH.notifs=[];TH.ls.set('notifs',[]);TH.nc();return}const u=e.target.closest('[data-url]');if(u){closePanels();location.href=u.dataset.url;return}const c=e.target.closest('[data-app]');if(c){closePanels();TH.open(c.dataset.app)}})};
/* ---------- standby (big clock after idle) ---------- */
let idle=Date.now();['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{idle=Date.now();const sb=$('#standby');if(sb){sb.classList.remove('on');setTimeout(()=>sb.remove(),400)}},true));
let forceSb=false;function standbyTick(){const m=S().standby;if(!forceSb&&(!m||Date.now()-idle<m*60e3))return;if(TH.current||$('#standby')||!$('#lock').classList.contains('gone')||$('.panel'))return;forceSb=false;
  const d=document.createElement('div');d.id='standby';document.body.appendChild(d);const up=()=>{if(!d.isConnected){clearInterval(t);return}const n=new Date(),h=n.getHours(),night=h>=21||h<6;d.classList.toggle('night',night);
    d.innerHTML=`<div class="sbt">${TH.timeStr(n).replace(/^午[前後] /,'')}<small>${TH.pad(n.getSeconds())}</small></div><div class="sbd">${TH.dateStr(n)}</div><div class="sbi">${TH.wxNow?`<span>${I(TH.wxCodes(TH.wxNow.c)[1])}${TH.wxNow.t}°</span>`:''}${TH.nextRem?`<span>${I('bell')}${TH.timeStr(new Date(TH.nextRem.due))} ${esc(TH.nextRem.title)}</span>`:''}${timer?`<span style="color:var(--coral)">${I('timer')}${TH.fmtDur(Math.max(0,Math.ceil((timer.end-Date.now())/1000)))}</span>`:''}</div><div class="sbh">タップでもどる</div>`};
  up();const t=setInterval(up,1000);requestAnimationFrame(()=>d.classList.add('on'))}
TH.standbyNow=()=>{forceSb=true;setTimeout(standbyTick,50)};
/* ---------- screen time ---------- */
let curApp=null,since=Date.now();const dkey=(d=new Date())=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
function flush(){const u=TH.ls.get('usage',{});const k=dkey();u[k]=u[k]||{};const id=document.hidden?null:(curApp||'_home');if(id){u[k][id]=(u[k][id]||0)+(Date.now()-since)}since=Date.now();
  const keys=Object.keys(u).sort((a,b)=>new Date(b)-new Date(a));keys.slice(14).forEach(x=>delete u[x]);TH.ls.set('usage',u)}
addEventListener('th:app',e=>{flush();curApp=e.detail;const h=document.documentElement;h.classList.toggle('inapp',!!e.detail);h.classList.toggle('stlight',['weather','camera'].includes(e.detail));status()});document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else since=Date.now()});
TH.usage=()=>{flush();return TH.ls.get('usage',{})};TH.dkey=dkey;
/* ---------- いろいろな通知 ---------- */
const NT=()=>Object.assign({rain:true,bat:true,bday:true,cd:true,st:true,daily:true,upd:true,cloud:true,storage:true},S().nt||{});
const today=()=>dkey();const once=(k,fn)=>{const f=TH.ls.get('nflags',{});if(f[k]===today())return;f[k]=today();for(const x in f)if(f[x]!==today()&&!x.startsWith('p_'))delete f[x];TH.ls.set('nflags',f);fn()};
TH.ntOn=k=>NT()[k]!==false;
let ntBusy=false;async function ntCheck(){if(ntBusy)return;ntBusy=true;try{const n=NT(),now=new Date(),h=now.getHours(),hm=TH.pad(h)+':'+TH.pad(now.getMinutes());
  if(n.rain&&h>=6&&h<12&&TH.wxNow&&TH.wxNow.rain>=50)once('rain',()=>TH.notify('雨のお知らせ',`今日の降水確率は${TH.wxNow.rain}%。傘を持っていこう`,'rain','weather'));
  if(n.bat&&TH.batx&&Date.now()-TH.batx.t<3*3600e3){const f=TH.ls.get('nflags',{});if(TH.batx.level<=20&&!TH.batx.charging){if(f.p_bat!==TH.batx.t&&!f.p_batlow){f.p_bat=TH.batx.t;f.p_batlow=1;TH.ls.set('nflags',f);TH.notify('電池が少なくなっています',`のこり${TH.batx.level}%です。充電しよう`,'bolt')}}else if(f.p_batlow){delete f.p_batlow;TH.ls.set('nflags',f)}}
  if(n.bday){const md=`-${TH.pad(now.getMonth()+1)}-${TH.pad(now.getDate())}`;const tm=new Date(now);tm.setDate(tm.getDate()+1);const md2=`-${TH.pad(tm.getMonth()+1)}-${TH.pad(tm.getDate())}`;
    const cs=(await TH.db.all('contacts')).filter(c=>c.bday);const nm=c=>((c.last||'')+' '+(c.first||'')).trim();
    cs.filter(c=>c.bday.endsWith(md)).forEach(c=>once('bd_'+c.id,()=>TH.notify('今日は誕生日',`${nm(c)}さんの誕生日です`,'star','contacts')));
    cs.filter(c=>c.bday.endsWith(md2)).forEach(c=>once('bd2_'+c.id,()=>TH.notify('明日は誕生日',`${nm(c)}さんの誕生日は明日です`,'star','contacts')))}
  if(n.cd&&TH.wlist){TH.wlist().filter(w=>w.type==='countdown'&&w.cfg&&w.cfg.date).forEach(w=>{const d=new Date(w.cfg.date+'T00:00:00'),t=new Date();t.setHours(0,0,0,0);const k=Math.round((d-t)/864e5);const nm=w.cfg.title||'カウントダウン';
    if(k===1)once('cd1_'+w.id,()=>TH.notify(`明日は${nm}`,'カウントダウンの日の前日です','flag'));if(k===0)once('cd0_'+w.id,()=>TH.notify(`今日は${nm}！`,'カウントダウンの日になりました','flag'))})}
  if(n.st){const lim=(S().ntLimit||120)*60e3;const u=(TH.usage()[today()]||{});const tot=Object.values(u).reduce((a,b)=>a+b,0);if(tot>=lim)once('st',()=>TH.notify('使いすぎに注意',`今日は${Math.round(tot/6e4)}分使っています（目安 ${S().ntLimit||120}分）`,'eye'))}
  if(n.daily)(S().nDaily||[]).forEach((d,i)=>{if(d.time===hm)once('dl_'+i+'_'+d.time,()=>TH.notify(d.text||'お知らせ',d.time,'bell'))});
  if(n.storage&&navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();if(e.quota&&(e.quota-e.usage<200*1024*1024||e.usage/e.quota>.9))once('stg',()=>TH.notify('ストレージが少なくなっています',`のこり ${TH.fmtSize(e.quota-e.usage)}`,'layers','settings'))}
}catch(e){}ntBusy=false}
TH.ntCheck=ntCheck;
/* ---------- status bar gestures & init ---------- */
TH.sysInit=()=>{const st=$('.status');if(st){st.innerHTML=`<button class="stl" id="stL"></button><button class="str" id="stR"></button>`;
    let sx=null,sy=null;st.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});st.addEventListener('pointerup',e=>{if(sx==null)return;const dy=e.clientY-sy;const left=sx<innerWidth/2;sx=null;if(dy>-10){left?TH.nc():TH.cc()}})}
  status();let nc=0;setInterval(()=>{timerTick();status();standbyTick();if(++nc%30===0)ntCheck()},1000);setTimeout(ntCheck,5000);setInterval(flush,30000);if(S().wake)wake(true);
  addEventListener('keydown',e=>{if(!(e.metaKey||e.ctrlKey))return;const k=e.key.toLowerCase();if(k==='h'){e.preventDefault();TH.goHome()}if(k==='l'&&e.shiftKey){e.preventDefault();TH.lock()}if(k==='k'){e.preventDefault();TH.switcher()}if(k===','){e.preventDefault();TH.open('settings')}})};
})();
