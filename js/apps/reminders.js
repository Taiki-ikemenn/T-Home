/* リマインダー */
(function(){
const {$,$$,esc}=TH;
const COLORS=['#FF6B57','#1F2A44','#2F9E7A','#E0A93B','#7A6FD6','#9AA3B8'];
const lists=()=>{let l=TH.ls.get('rlists',null);if(!l){l=[{id:'l1',name:'リマインダー',color:'#FF6B57'},{id:'l2',name:'買いもの',color:'#2F9E7A'}];TH.ls.set('rlists',l)}return l};
const eod=()=>new Date(new Date().setHours(23,59,59,999));const sod=()=>new Date(new Date().setHours(0,0,0,0));
const SMART=[['today','今日','cal','var(--coral)',r=>!r.done&&r.due&&new Date(r.due)<=eod()],['sched','予定あり','timer','var(--navy)',r=>!r.done&&r.due],['all','すべて','list','#9AA3B8',r=>!r.done],['flag','フラグつき','flag','#E0A93B',r=>!r.done&&r.flag],['done','完了','check','#2F9E7A',r=>r.done]];
function dueTxt(d){const x=new Date(d);const hm=x.getHours()||x.getMinutes()?` ${x.getHours()}:${TH.pad(x.getMinutes())}`:'';const diff=Math.floor((new Date(x).setHours(0,0,0,0)-sod())/864e5);
  return (diff===0?'今日':diff===1?'明日':diff===-1?'昨日':`${x.getMonth()+1}/${x.getDate()}（${TH.WD[x.getDay()]}）`)+hm}
TH.reminderTick=()=>{const tick=async()=>{try{const rs=await TH.db.all('reminders');const now=Date.now();for(const r of rs){if(r.done||!r.due||r.notified)continue;const t=new Date(r.due).getTime();if(t<=now&&now-t<6*3600e3){r.notified=true;await TH.db.put('reminders',r);TH.notify?TH.notify('リマインダー',r.title,'bell','reminders'):TH.toast(`リマインダー：${esc(r.title)}`,'bell',5000);
      try{if(!TH.set.focus&&typeof Notification!=='undefined'&&Notification.permission==='granted'){const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();reg?reg.showNotification('リマインダー',{body:r.title,icon:'img/icon-192.png'}):new Notification('リマインダー',{body:r.title})}}catch(e){}}}TH.updateWidgets&&TH.updateWidgets()}catch(e){}};tick();setInterval(tick,30000)};
TH.reg('reminders',{name:'リマインダー',icon:'checklist',color:'coral',
  open(el){let cur='today',rs=[],showDone=false;
    el.innerHTML=`<div class="split" id="sp"><div class="side">${TH.head('リマインダー')}<div class="body" id="lb"></div></div><div class="main" id="mm"></div></div>`;const sp=$('#sp',el);
    async function load(){rs=await TH.db.all('reminders')}
    async function draw(){await load();const L=lists();
      $('#lb',el).innerHTML=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px">${SMART.slice(0,4).map(([k,n,ic,c,f])=>`<button class="card" data-l="${k}" style="padding:14px;text-align:left;outline:${cur===k?'3px solid var(--coral)':'none'}"><div style="display:flex;justify-content:space-between;align-items:center"><span class="ri" style="background:${c}">${I(ic)}</span><b style="font-size:26px">${rs.filter(f).length}</b></div><div style="font-weight:700;color:var(--tx2);margin-top:8px">${n}</div></button>`).join('')}</div>
        <div class="gt">マイリスト</div><div class="group">${L.map(l=>`<button class="row ${cur===l.id?'sel':''}" data-l="${l.id}"><span class="ri" style="background:${l.color}">${I('list')}</span><span class="t"><b>${esc(l.name)}</b></span><span class="v">${rs.filter(r=>r.list===l.id&&!r.done).length}</span></button>`).join('')}</div>
        <button class="btn sub" style="width:100%" data-nl>${I('plus')}リストを追加</button>
        <div class="group" style="margin-top:14px"><button class="row" data-l="done"><span class="ri" style="background:#2F9E7A">${I('check')}</span><span class="t"><b>完了</b></span><span class="v">${rs.filter(r=>r.done).length}</span></button></div>`;
      $$('[data-l]',el).forEach(b=>b.addEventListener('click',()=>{cur=b.dataset.l;sp.classList.add('detail');draw()}));
      $('[data-nl]',el).addEventListener('click',()=>listForm());
      main()}
    function main(){const M=$('#mm',el);const L=lists();const sm=SMART.find(s=>s[0]===cur);const ls=L.find(l=>l.id===cur);const title=sm?sm[1]:ls?ls.name:'';const color=sm?sm[3]:ls?ls.color:'var(--coral)';
      let items=sm?rs.filter(sm[4]):rs.filter(r=>r.list===cur&&(showDone||!r.done));
      items.sort((a,b)=>(a.done-b.done)||((a.due?new Date(a.due):9e15)-(b.due?new Date(b.due):9e15))||(b.pri||0)-(a.pri||0)||a.t-b.t);
      M.innerHTML=`<div class="ah">${innerWidth<=760?`<button class="back" data-back>${I('back')}リスト</button>`:''}<h1 style="color:${color}">${esc(title)}</h1>${ls?`<button class="ib" data-lm>${I('sliders')}</button>`:''}<button class="btn sm sub" data-sd>${showDone?'完了をかくす':'完了を表示'}</button></div>
        <div class="body">${items.length?`<div class="group">${items.map(r=>{const over=r.due&&!r.done&&new Date(r.due)<new Date();const lst=L.find(l=>l.id===r.list);return `<div class="row" data-r="${r.id}"><button data-ck="${r.id}" style="width:28px;height:28px;border-radius:50%;border:2.5px solid ${r.done?color:'var(--tx3)'};background:${r.done?color:'transparent'};display:grid;place-items:center;color:#fff;flex:none">${r.done?I('check'):''}</button>
          <span class="t"><b style="${r.done?'color:var(--tx3);text-decoration:line-through':''}">${r.pri?`<span style="color:var(--coral)">${'!'.repeat(r.pri)} </span>`:''}${esc(r.title)}</b>${r.notes||r.due||sm?`<small>${r.due?`<span style="color:${over?'var(--coral)':'inherit'}">${dueTxt(r.due)}</span>　`:''}${sm&&lst?esc(lst.name)+'　':''}${esc(r.notes||'')}</small>`:''}</span>${r.flag?`<span style="color:#E0A93B">${I('flag')}</span>`:''}${I('chev','chev')}</div>`}).join('')}</div>`:`<div class="empty">${I('checklist')}<b>${cur==='done'?'完了したものはありません':'やることはありません'}</b></div>`}
        ${cur!=='done'?`<div class="card" style="display:flex;align-items:center;gap:10px;padding:8px 14px;margin-top:10px"><span style="color:${color}">${I('plus')}</span><input class="inp" id="na" placeholder="新しいリマインダー" style="border:0;height:44px;padding:0"><button class="btn sm" data-na>追加</button></div>`:''}</div>`;
      const bk=$('[data-back]',M);bk&&bk.addEventListener('click',()=>sp.classList.remove('detail'));$('[data-sd]',M).addEventListener('click',()=>{showDone=!showDone;main()});
      const lm=$('[data-lm]',M);lm&&lm.addEventListener('click',()=>listForm(ls));
      $$('[data-ck]',M).forEach(b=>b.addEventListener('click',async e=>{e.stopPropagation();const r=rs.find(x=>x.id===b.dataset.ck);r.done=!r.done;r.doneAt=r.done?Date.now():null;await TH.db.put('reminders',r);if(r.done)TH.toast('完了しました','check',1200);setTimeout(draw,r.done?350:0);b.style.background=color}));
      $$('[data-r]',M).forEach(b=>b.addEventListener('click',()=>edit(rs.find(x=>x.id===b.dataset.r))));
      const add=async()=>{const i=$('#na',M);const t=i.value.trim();if(!t)return;const r={id:TH.uid(),list:ls?ls.id:L[0].id,title:t,t:Date.now(),done:false,pri:0,flag:cur==='flag'};if(cur==='today'){const d=new Date();d.setHours(18,0,0,0);r.due=d.toISOString()}await TH.db.put('reminders',r);await draw();setTimeout(()=>{const n=$('#na',el);n&&n.focus()},50)};
      const na=$('[data-na]',M);na&&na.addEventListener('click',add);const ni=$('#na',M);ni&&ni.addEventListener('keydown',e=>{if(e.key==='Enter')add()})}
    function toLocal(d){const x=new Date(d);return `${x.getFullYear()}-${TH.pad(x.getMonth()+1)}-${TH.pad(x.getDate())}T${TH.pad(x.getHours())}:${TH.pad(x.getMinutes())}`}
    function edit(r){const L=lists();const sh=TH.sheet('くわしく',`<div class="field"><input class="inp" id="rt" value="${esc(r.title)}" style="font-size:20px;font-weight:700"></div><div class="field"><textarea class="inp" id="rn" placeholder="メモ">${esc(r.notes||'')}</textarea></div>
      <div class="group"><div class="row"><span class="ri c">${I('cal')}</span><span class="t"><b>日時</b></span><input type="datetime-local" id="rd" class="inp" style="width:auto;height:40px" value="${r.due?toLocal(r.due):''}"></div>
      <div class="row"><span class="ri">${I('bolt')}</span><span class="t"><b>すぐ決める</b></span><div style="display:flex;gap:6px">${[['今日の夜',0,19],['明日の朝',1,8],['来週',7,9]].map(([n,dd,h])=>`<button class="chip" data-q="${dd},${h}">${n}</button>`).join('')}<button class="chip" data-q="clear">なし</button></div></div>
      <div class="row"><span class="ri" style="background:#E0A93B">${I('flag')}</span><span class="t"><b>フラグ</b></span><span class="tog ${r.flag?'on':''}" id="rf"></span></div>
      <div class="row"><span class="ri k">${I('star')}</span><span class="t"><b>優先度</b></span><div class="seg">${['なし','低','中','高'].map((n,i)=>`<button data-p="${i}" class="${(r.pri||0)===i?'on':''}">${n}</button>`).join('')}</div></div>
      <div class="row"><span class="ri">${I('list')}</span><span class="t"><b>リスト</b></span><select id="rl" class="inp" style="width:auto;height:40px">${L.map(l=>`<option value="${l.id}" ${r.list===l.id?'selected':''}>${esc(l.name)}</option>`).join('')}</select></div></div>
      <div style="display:flex;gap:10px"><button class="btn danger" data-del>${I('trash')}削除</button><button class="btn" style="flex:1" data-sv>${I('check')}保存</button></div>`,{tall:true});
      const B=sh.body;let pri=r.pri||0,flag=!!r.flag;$('#rf',B).addEventListener('click',e=>{flag=!flag;e.currentTarget.classList.toggle('on',flag)});
      $$('[data-p]',B).forEach(b=>b.addEventListener('click',()=>{pri=+b.dataset.p;$$('[data-p]',B).forEach(x=>x.classList.toggle('on',x===b))}));
      $$('[data-q]',B).forEach(b=>b.addEventListener('click',()=>{if(b.dataset.q==='clear'){$('#rd',B).value='';return}const [dd,h]=b.dataset.q.split(',').map(Number);const d=new Date();d.setDate(d.getDate()+dd);d.setHours(h,0,0,0);$('#rd',B).value=toLocal(d)}));
      $('[data-sv]',B).addEventListener('click',async()=>{r.title=$('#rt',B).value.trim()||r.title;r.notes=$('#rn',B).value.trim();const dv=$('#rd',B).value;const nd=dv?new Date(dv).toISOString():null;if(nd!==r.due)r.notified=false;r.due=nd;r.flag=flag;r.pri=pri;r.list=$('#rl',B).value;await TH.db.put('reminders',r);sh.close();draw()});
      $('[data-del]',B).addEventListener('click',async()=>{await TH.db.del('reminders',r.id);sh.close();draw();TH.toast('削除しました','trash')})}
    function listForm(l){const isNew=!l;l=l||{id:'l'+TH.uid(),name:'',color:COLORS[0]};let col=l.color;
      const sh=TH.sheet(isNew?'新しいリスト':'リストを編集',`<div class="field"><label>名前</label><input class="inp" id="ln" value="${esc(l.name)}" placeholder="例：宿題"></div><div class="field"><label>色</label><div style="display:flex;gap:12px">${COLORS.map(c=>`<button data-c="${c}" style="width:40px;height:40px;border-radius:50%;background:${c};outline:${c===col?'3px solid var(--tx)':'none'};outline-offset:2px"></button>`).join('')}</div></div>
        <div style="display:flex;gap:10px">${isNew?'':`<button class="btn danger" data-del>${I('trash')}削除</button>`}<button class="btn" style="flex:1" data-sv>${I('check')}保存</button></div>`);
      const B=sh.body;$$('[data-c]',B).forEach(b=>b.addEventListener('click',()=>{col=b.dataset.c;$$('[data-c]',B).forEach(x=>x.style.outline=x===b?'3px solid var(--tx)':'none')}));
      $('[data-sv]',B).addEventListener('click',()=>{const n=$('#ln',B).value.trim();if(!n)return;const L=lists();l.name=n;l.color=col;if(isNew)L.push(l);else Object.assign(L.find(x=>x.id===l.id),l);TH.ls.set('rlists',L);cur=l.id;sh.close();draw()});
      const d=$('[data-del]',B);d&&d.addEventListener('click',async()=>{const L=lists();if(L.length<=1){TH.toast('リストは1つ以上必要です','info');return}if(!(await TH.confirm(`「${esc(l.name)}」を削除しますか？`,'中のリマインダーも消えます','削除',true)))return;for(const r of rs.filter(r=>r.list===l.id))await TH.db.del('reminders',r.id);TH.ls.set('rlists',L.filter(x=>x.id!==l.id));cur='today';sh.close();draw()})}
    draw();this._draw=draw},
  onShow(){this._draw&&this._draw()}});
})();
