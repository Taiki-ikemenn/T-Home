/* T-Home widgets: registry, gallery, add / remove / move / settings */
(function(){
const {$,$$,esc}=TH;
const WT=TH.WT={};const reg=(t,d)=>{WT[t]=d};
const hd=(ic,t)=>`<span class="h">${I(ic)}<span class="ht">${t}</span></span>`;
const pad=TH.pad;
/* 1 時計 */
reg('clock',{name:'時計',ic:'timer',desc:'大きな時計とあいさつ',app:'weather',tick:true,
  render:(c,cp)=>`${hd('timer','とけい')}<span class="big wt"></span><span class="sub wd"></span>`,
  update(el){el.querySelector('.wt').textContent=TH.timeStr(new Date(),TH.set.sec);el.querySelector('.wd').innerHTML=esc(TH.dateStr())+(TH.set.greet?`<br><b class="acc">${esc(TH.greeting())}</b>`:'')}});
/* 2 天気 */
reg('weather',{name:'天気',ic:'sun',desc:'いまの気温と天気',app:'weather',
  render:()=>`${hd('sun','<span class="wn">天気</span>')}<span class="big wt">--°</span><span class="sub ws">読み込み中…</span>`,
  update(el){const w=TH.wxNow;if(!w){el.querySelector('.ws').textContent='天気を読み込めませんでした';return}el.querySelector('.wn').textContent=w.n;el.querySelector('.wt').innerHTML=`${w.t}°<span class="wi">${I(TH.wxCodes(w.c)[1])}</span>`;
    el.querySelector('.ws').textContent=`${TH.wxCodes(w.c)[0]}　最高${w.hi}° 最低${w.lo}°${w.rain!=null&&w.rain>=40?`　雨${w.rain}%`:''}`}});
/* 3 リマインダー */
reg('reminders',{name:'今日のリマインダー',ic:'checklist',desc:'今日やること',app:'reminders',
  render:()=>`${hd('checklist','今日のリマインダー')}<ul class="wr"><li>読み込み中…</li></ul>`,
  update(el){const rs=TH.todayRems||[];el.querySelector('.wr').innerHTML=rs.length?rs.slice(0,5).map(r=>`<li>${esc(r.title)}<small>${TH.timeStr(new Date(r.due))}</small></li>`).join(''):'<li class="none">今日の予定はありません</li>'}});
/* 4 カレンダー */
reg('calendar',{name:'カレンダー',ic:'cal',desc:'今月のカレンダー（小さいときは今週）',app:'reminders',
  render(c,cp){const d=new Date(),y=d.getFullYear(),m=d.getMonth(),t=d.getDate();
    if(cp){const s=new Date(d);s.setDate(t-d.getDay());return `${hd('cal',`${m+1}月`)}<div class="wk">${[...Array(7)].map((_,i)=>{const x=new Date(s);x.setDate(s.getDate()+i);return `<span class="${x.toDateString()===d.toDateString()?'on':''} ${i===0?'su':i===6?'sa':''}"><small>${TH.WD[i]}</small><b>${x.getDate()}</b></span>`}).join('')}</div>`}
    const first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate();let cells='';for(let i=0;i<first;i++)cells+='<i></i>';for(let i=1;i<=n;i++){const wd=(first+i-1)%7;cells+=`<i class="${i===t?'on':''} ${wd===0?'su':wd===6?'sa':''}">${i}</i>`}
    return `${hd('cal',`${y}年${m+1}月`)}<div class="mc">${[...TH.WD].map((w,i)=>`<i class="hd ${i===0?'su':i===6?'sa':''}">${w}</i>`).join('')}${cells}</div>`}});
/* 5 日付 */
reg('date',{name:'日付',ic:'cal',desc:'大きな日付と曜日',
  render(){const d=new Date();return `${hd('cal',`${d.getFullYear()}年${d.getMonth()+1}月`)}<div class="dbig"><b>${d.getDate()}</b><span>${TH.WD[d.getDay()]}曜日<small>${['睦月','如月','弥生','卯月','皐月','水無月','文月','葉月','長月','神無月','霜月','師走'][d.getMonth()]}</small></span></div>`}});
/* 6 電池 */
reg('battery',{name:'電池',ic:'bolt',desc:'iPadの電池（ショートカットから受け取り）',
  render:()=>`${hd('bolt','電池')}<div class="bw"></div>`,
  update(el){const b=TH.batx;const box=el.querySelector('.bw');if(!b){box.innerHTML='<span class="sub">ショートカットで設定すると表示されます</span>';return}const old=Date.now()-b.t>90*60e3;
    box.innerHTML=`<svg viewBox="0 0 36 36" class="ring"><circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="${b.level<20&&!b.charging?'#FF6B57':'var(--coral)'}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${b.level*0.9425} 94.25" transform="rotate(-90 18 18)"/></svg><div><b class="big">${b.level}%</b><span class="sub">${b.charging?'充電中':'電池'}　${old?'少し前の値':TH.timeStr(new Date(b.t))}</span></div>`},
  tap(){TH.open('help')}});
/* 7 タイマー */
reg('timer',{name:'タイマー',ic:'timer',desc:'ワンタップでタイマー',tick:true,
  render:()=>`${hd('timer','タイマー')}<div class="tw"></div>`,
  update(el){const t=TH.ls.get('qtimer',null);const box=el.querySelector('.tw');const run=t&&t.end>Date.now();const key=run?'r':'s';
    if(run){const r=Math.ceil((t.end-Date.now())/1000);if(box.dataset.k!=='r'){box.innerHTML=`<b class="big tr"></b><button class="wbtn" data-act="stop">${I('stop')}止める</button>`}box.querySelector('.tr').textContent=TH.fmtDur(r)}
    else if(box.dataset.k!=='s')box.innerHTML=`<div class="wbtns">${[1,3,5,10,15,30].map(m=>`<button class="wbtn" data-act="t${m}">${m}分</button>`).join('')}</div>`;box.dataset.k=key},
  action(a){if(a==='stop')TH.timerStop();else TH.timerStart(+a.slice(1)*60);TH.tickWidgets(true)}});
/* 8 写真 */
let phCache=null,phT=0;
reg('photos',{name:'写真',ic:'photo',desc:'アルバムの写真を順番に表示',app:'photos',cls:'wg-full',
  render:()=>`<div class="phw"></div>${hd('photo','写真')}`,
  async update(el){if(!phCache||Date.now()-phT>60e3){try{phCache=(await TH.db.all('photos')).filter(p=>!p.video);phT=Date.now()}catch(e){phCache=[]}}const b=el.querySelector('.phw');
    if(!phCache.length){b.innerHTML=`<span class="sub" style="padding:40px 18px;display:block">アルバムに写真を入れると表示されます</span>`;return}const i=Math.floor(Date.now()/30000)%phCache.length;const p=phCache[i];if(b.dataset.id===p.id)return;b.dataset.id=p.id;b.style.backgroundImage=`url(${p.thumb||p.data})`}});
/* 9 メモ */
reg('note',{name:'メモ',ic:'edit',desc:'ふせんのように書いておける',cls:'wg-note',
  render:c=>`${hd('edit','メモ')}<div class="nt">${c.text?esc(c.text).replace(/\n/g,'<br>'):'<span class="sub">タップして書く</span>'}</div>`,
  tap(w){TH.widgetConfig(w)},config:[['text','メモ','textarea','']]});
/* 10 カウントダウン */
reg('countdown',{name:'カウントダウン',ic:'flag',desc:'たのしみな日まであと何日',
  render(c){const d=c.date?new Date(c.date+'T00:00:00'):null;if(!d)return `${hd('flag','カウントダウン')}<span class="sub">タップして日にちを決める</span>`;const t=new Date();t.setHours(0,0,0,0);const n=Math.round((d-t)/864e5);
    return `${hd('flag',esc(c.title||'カウントダウン'))}<span class="big">${n>0?`あと${n}<small>日</small>`:n===0?'今日！':`${-n}<small>日たった</small>`}</span><span class="sub">${d.getMonth()+1}月${d.getDate()}日（${TH.WD[d.getDay()]}）</span>`},
  tap(w){TH.widgetConfig(w)},config:[['title','名前','text','誕生日'],['date','日にち','date','']]});
/* 11 世界時計 */
const ZONES=[['Asia/Tokyo','東京'],['America/New_York','ニューヨーク'],['America/Los_Angeles','ロサンゼルス'],['Europe/London','ロンドン'],['Europe/Paris','パリ'],['Asia/Shanghai','上海'],['Asia/Seoul','ソウル'],['Asia/Singapore','シンガポール'],['Australia/Sydney','シドニー'],['Pacific/Honolulu','ホノルル'],['Asia/Dubai','ドバイ']];
reg('world',{name:'世界時計',ic:'globe',desc:'世界の都市の時刻',tick:true,
  render:(c,cp)=>`${hd('globe','世界時計')}<div class="wc">${(c.zones||['America/New_York','Europe/London','Pacific/Honolulu']).slice(0,cp?3:4).map(z=>`<div data-z="${z}"><small>${(ZONES.find(x=>x[0]===z)||[0,z])[1]}</small><b></b><small class="df"></small></div>`).join('')}</div>`,
  update(el){const now=new Date();el.querySelectorAll('[data-z]').forEach(d=>{const z=d.dataset.z;try{const f=new Intl.DateTimeFormat('ja-JP',{timeZone:z,hour:'2-digit',minute:'2-digit',hour12:false}).format(now);const dd=new Date(now.toLocaleString('en-US',{timeZone:z}));const diff=Math.round((dd-new Date(now.toLocaleString('en-US',{timeZone:'Asia/Tokyo'})))/36e5);d.querySelector('b').textContent=f;d.querySelector('.df').textContent=diff===0?'同じ':`${diff>0?'+':''}${diff}時間`}catch(e){}})},
  tap(w){TH.widgetConfig(w)},config:[['zones','都市（3〜4つ）','zones','']]});
/* 12 よく使う連絡先 */
reg('favorites',{name:'よく使う連絡先',ic:'contact',desc:'お気に入りの連絡先にすぐ連絡',
  render:()=>`${hd('contact','よく使う連絡先')}<div class="fv"></div>`,
  async update(el){let cs=[];try{cs=(await TH.db.all('contacts')).filter(c=>c.fav)}catch(e){}const b=el.querySelector('.fv');
    b.innerHTML=cs.length?cs.slice(0,4).map(c=>{const n=((c.last||'')+(c.first||''))||'?';return `<button data-act="c:${c.id}"><span class="av">${c.photo?`<img src="${c.photo}">`:esc(n.slice(0,1))}</span><small>${esc(c.first||c.last||'')}</small></button>`}).join(''):'<span class="sub">連絡先の☆でお気に入りにすると表示されます</span>'},
  action(a){TH.open('contacts',null,{id:a.slice(2)})},app:'contacts'});
/* 13 最近使ったアプリ */
reg('recent',{name:'最近使ったアプリ',ic:'layers',desc:'さっき使ったアプリにすぐもどる',
  render:()=>`${hd('layers','最近使ったアプリ')}<div class="ra"></div>`,
  update(el){const ids=TH.ls.get('recent',[]).map(TH.appById).filter(a=>a&&!a.folder).slice(0,4);el.querySelector('.ra').innerHTML=ids.map(a=>`<button data-act="o:${a.id}" class="app" style="--ic:46px">${TH.iconHTML(a)}</button>`).join('')||'<span class="sub">まだありません</span>'},
  action(a){TH.open(a.slice(2))}});
/* 14 スクリーンタイム */
reg('screentime',{name:'スクリーンタイム',ic:'eye',desc:'今日T-Homeを使った時間',
  render:()=>`${hd('eye','スクリーンタイム')}<span class="big st"></span><span class="sub sa"></span>`,
  update(el){const u=TH.usage?TH.usage()[TH.dkey()]||{}:{};const e=Object.entries(u).filter(x=>x[0]!=='_home').sort((a,b)=>b[1]-a[1]);const tot=Object.values(u).reduce((a,b)=>a+b,0);const m=Math.round(tot/6e4);
    el.querySelector('.st').innerHTML=m<60?`${m}<small>分</small>`:`${Math.floor(m/60)}<small>時間</small>${m%60}<small>分</small>`;el.querySelector('.sa').textContent=e.length?`いちばん：${(TH.appById(e[0][0])||{name:''}).name}`:'今日'},
  tap(){TH.open('settings')}});
/* 15 ストレージ */
reg('storage',{name:'ストレージ',ic:'layers',desc:'容量をどれだけ使っているか',
  render:()=>`${hd('layers','ストレージ')}<span class="big sg">—</span><span class="bar"><i></i></span><span class="sub sq"></span>`,
  async update(el){try{const e=await navigator.storage.estimate();const p=e.quota?e.usage/e.quota*100:0;el.querySelector('.sg').textContent=TH.fmtSize(e.usage||0);el.querySelector('.bar i').style.width=Math.max(2,p)+'%';el.querySelector('.sq').textContent=`のこり ${TH.fmtSize(Math.max(0,(e.quota||0)-(e.usage||0)))}`}catch(_){}},
  tap(){TH.open('settings')}});
/* 16 クイック操作 */
reg('quick',{name:'クイック操作',ic:'sliders',desc:'ロック・全画面・スタンバイ・ダーク',
  render:()=>`${hd('sliders','クイック操作')}<div class="qk">${[['lock','lock','ロック'],['full','grid','全画面'],['sb','moon','スタンバイ'],['dark','sun','ダーク'],['lib','apps','アプリ'],['sw','layers','切替']].map(([a,i,n])=>`<button data-act="${a}">${I(i)}<small>${n}</small></button>`).join('')}</div>`,
  action(a){if(a==='lock')TH.lock();if(a==='full')TH.fullscreen&&TH.fullscreen();if(a==='sb')TH.standbyNow&&TH.standbyNow();if(a==='dark'){TH.set.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';TH.saveSet()}if(a==='lib')TH.spot();if(a==='sw')TH.switcher()}});

/* ---------- management ---------- */
const L=()=>TH.layout();
TH.removeWidget=id=>{const l=L();l.widgets=TH.wlist().filter(w=>w.id!==id);TH.saveLayout();TH.renderHome();TH.toast('ウィジェットを削除しました','trash')};
TH.widgetMenu=async(w,el)=>{const d=WT[w.type];const r=el.getBoundingClientRect();const list=TH.wlist();const i=list.findIndex(x=>x.id===w.id);
  const items=[];if(d.config)items.push({t:'ウィジェットを編集',ic:'edit',v:'cfg'});if(i>0)items.push({t:'前へ移動',ic:'back',v:'l'});if(i<list.length-1)items.push({t:'後ろへ移動',ic:'chev',v:'r'});
  items.push({t:'ウィジェットを追加',ic:'plus',v:'add'},{t:'ホーム画面を編集',ic:'apps',v:'edit'},{t:'ウィジェットを削除',ic:'trash',v:'del',red:true});
  const v=await TH.menu(r.left,Math.min(r.bottom+8,innerHeight-320),items);if(!v)return;
  if(v==='cfg')TH.widgetConfig(w);if(v==='add')TH.widgetGallery();if(v==='edit')TH.setEdit(true);if(v==='del')TH.removeWidget(w.id);
  if(v==='l'||v==='r'){const j=v==='l'?i-1:i+1;const l=L();const arr=TH.wlist();[arr[i],arr[j]]=[arr[j],arr[i]];l.widgets=arr;TH.saveLayout();TH.renderHome()}};
TH.widgetConfig=w=>{const d=WT[w.type];if(!d.config)return;w.cfg=w.cfg||{};
  const html=d.config.map(([k,lab,type,ph])=>{if(type==='textarea')return `<div class="field"><label>${lab}</label><textarea class="inp" data-k="${k}" style="min-height:160px" placeholder="${ph}">${esc(w.cfg[k]||'')}</textarea></div>`;
    if(type==='zones'){const cur=w.cfg.zones||['America/New_York','Europe/London','Pacific/Honolulu'];return `<div class="field"><label>${lab}</label><div class="chips" data-k="zones">${ZONES.map(([z,n])=>`<button class="chip ${cur.includes(z)?'on':''}" data-z="${z}">${n}</button>`).join('')}</div></div>`}
    return `<div class="field"><label>${lab}</label><input class="inp" type="${type}" data-k="${k}" value="${esc(w.cfg[k]||'')}" placeholder="${ph}"></div>`}).join('');
  const sh=TH.sheet(d.name,html+`<button class="btn" style="width:100%" data-sv>${I('check')}保存</button>`);const B=sh.body;
  B.querySelectorAll('[data-z]').forEach(c=>c.addEventListener('click',()=>{c.classList.toggle('on');const on=B.querySelectorAll('[data-z].on');if(on.length>4){c.classList.remove('on');TH.toast('4つまでえらべます','info')}}));
  B.querySelector('[data-sv]').addEventListener('click',()=>{B.querySelectorAll('[data-k]').forEach(i=>{if(i.dataset.k==='zones'){const z=[...i.querySelectorAll('.on')].map(x=>x.dataset.z);if(z.length)w.cfg.zones=z}else w.cfg[i.dataset.k]=i.value});TH.saveLayout();TH.renderHome();sh.close()})};
TH.widgetGallery=()=>{const cp=TH.wCompact();const types=Object.entries(WT);const have=new Set(TH.wlist().map(w=>w.type));
  const sh=TH.sheet('ウィジェットを追加',`<div class="wgal">${types.map(([t,d])=>{let prev='';try{prev=d.render({},false,{})}catch(e){}return `<div class="wgi"><div class="wg wg-${t} ${d.cls||''} pv" data-type="${t}">${prev}</div><div class="wgm"><b>${I(d.ic)}${d.name}</b><small>${d.desc}</small><button class="btn sm ${have.has(t)?'sub':''}" data-add="${t}">${I('plus')}${have.has(t)?'もう1つ追加':'追加'}</button></div></div>`}).join('')}</div>
    <div class="gt">追加したウィジェットは、長押しで編集・移動・削除できます。ホーム画面の1ページ目に並びます。</div>`,{tall:true});
  sh.body.querySelectorAll('.wg.pv').forEach(el=>{const d=WT[el.dataset.type];try{d.update&&d.update(el,{},false,{})}catch(e){}});
  sh.body.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{const l=L();const arr=TH.wlist();arr.push({id:'w'+TH.uid(),type:b.dataset.add,cfg:{}});l.widgets=arr;if(!TH.set.widgets){TH.set.widgets=true;TH.saveSet()}TH.saveLayout();TH.renderHome();sh.close();TH.toast(`「${WT[b.dataset.add].name}」を追加しました`,'plus');const d=WT[b.dataset.add];if(d.config&&!['world'].includes(b.dataset.add))setTimeout(()=>TH.widgetConfig(arr[arr.length-1]),400)}))};
})();
