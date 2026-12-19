/* リモコン（Nature Remo API） */
(function(){
const {$,$$,esc}=TH;const API='https://api.nature.global';
const tok=()=>TH.ls.get('remo_token','');
async function call(path,body){const r=await fetch(API+path,{method:body?'POST':'GET',headers:Object.assign({Authorization:'Bearer '+tok()},body?{'Content-Type':'application/x-www-form-urlencoded'}:{}),body:body?new URLSearchParams(body).toString():undefined});if(!r.ok)throw new Error(r.status);return r.json().catch(()=>({}))}
const MODE={cool:'冷房',warm:'暖房',dry:'除湿',blow:'送風',auto:'自動'};
TH.reg('remote',{name:'リモコン',icon:'sliders',color:'navy',
  open(el){let aps=[],devs=[],cur=null,busy=false;
    const ok=m=>TH.toast(m||'送りました','check',1200),ng=e=>TH.toast(e&&e.message==='401'?'トークンが正しくありません':'送れませんでした','info',2600);
    async function send(path,body,m){if(busy)return;busy=true;try{await call(path,body);ok(m);navigator.vibrate&&navigator.vibrate(10)}catch(e){ng(e)}busy=false}
    function setup(){el.innerHTML=TH.head('リモコン')+`<div class="body" style="max-width:620px;margin:0 auto"><div class="card" style="padding:24px;text-align:center"><span class="ri c" style="width:64px;height:64px;border-radius:20px;margin:0 auto 12px;font-size:28px">${I('sliders')}</span><b style="font-size:20px">Nature Remo とつなぐ</b>
      <p style="color:var(--tx2);line-height:1.8">home.nature.global にログインして「Generate access token」で作ったアクセストークンを貼り付けてください（nicehome+ で使っているものと同じでOK）。トークンはこのデバイスだけに保存されます。</p>
      <input class="inp kbd" id="tk" placeholder="アクセストークン" autocapitalize="off" style="margin-bottom:12px"><button class="btn" style="width:100%" data-sv>${I('check')}つなぐ</button>
      <button class="btn sub" style="width:100%;margin-top:10px" data-hp>${I('link')}トークンを作るページを開く</button></div></div>`;
      $('[data-hp]',el).addEventListener('click',()=>TH.openURL('https://home.nature.global/'));
      $('[data-sv]',el).addEventListener('click',async()=>{const t=$('#tk',el).value.trim();if(!t)return;TH.ls.set('remo_token',t);try{await load();draw()}catch(e){TH.ls.set('remo_token','');ng(e);setup()}})}
    async function load(){[aps,devs]=await Promise.all([call('/1/appliances'),call('/1/devices').catch(()=>[])]);TH.ls.set('remo_cache',aps)}
    const apIc=a=>({AC:'wind',TV:'video',LIGHT:'sun'})[a.type]||'sliders';
    function draw(){const ev=(devs[0]&&devs[0].newest_events)||{};
      el.innerHTML=`<div class="split ${cur?'detail':''}" id="rs"><div class="side">${TH.head('リモコン',{right:`<button class="ib" data-rf>${I('refresh')}</button><button class="ib" data-st>${I('gear')}</button>`})}<div class="body">
        ${ev.te?`<div class="card" style="padding:14px 16px;display:flex;gap:18px;margin-bottom:12px;font-weight:700"><span>${I('sun')} ${ev.te.val.toFixed(1)}℃</span>${ev.hu?`<span>${I('drop')} ${ev.hu.val}%</span>`:''}${ev.il?`<span>${I('eye')} ${Math.round(ev.il.val)}</span>`:''}</div>`:''}
        <div class="group">${aps.map(a=>`<button class="row ${cur===a.id?'sel':''}" data-a="${a.id}"><span class="ri ${a.type==='AC'?'c':''}">${I(apIc(a))}</span><span class="t"><b>${esc(a.nickname)}</b><small>${a.type==='AC'&&a.settings?`${a.settings.button==='power-off'?'オフ':MODE[a.settings.mode]||a.settings.mode} ${a.settings.temp||''}${a.settings.temp?'℃':''}`:a.type==='TV'?'テレビ':a.type==='LIGHT'?'あかり':`ボタン${(a.signals||[]).length}こ`}</small></span>${I('chev','chev')}</button>`).join('')||'<div class="row"><span class="t"><small>家電が見つかりません</small></span></div>'}</div></div></div><div class="main" id="rd"></div></div>`;
      $$('[data-a]',el).forEach(b=>b.addEventListener('click',()=>{cur=b.dataset.a;draw()}));
      $('[data-rf]',el).addEventListener('click',async()=>{try{await load();draw();ok('更新しました')}catch(e){ng(e)}});
      $('[data-st]',el).addEventListener('click',async()=>{if(await TH.confirm('Nature Remo の接続をやめますか？','トークンをこのデバイスから消します','やめる',true)){TH.ls.set('remo_token','');setup()}});
      detail()}
    function detail(){const D=$('#rd',el);const a=aps.find(x=>x.id===cur);if(!a){D.innerHTML=`<div class="empty" style="margin:auto">${I('sliders')}家電をえらんでください</div>`;return}
      const btn=(k,l,ic,cls='sub')=>`<button class="btn ${cls}" data-b="${k}" style="min-height:64px;flex-direction:column;gap:4px">${ic?I(ic):''}${l}</button>`;let body='';
      if(a.type==='AC'){const s=a.settings||{};const md=a.aircon&&a.aircon.range&&a.aircon.range.modes||{};const mode=s.mode||'cool';const temps=(md[mode]&&md[mode].temp||[]).filter(t=>t!=='');
        body=`<div class="card" style="padding:24px;text-align:center;margin-bottom:14px"><div style="color:var(--tx2);font-weight:700">${s.button==='power-off'?'オフ':MODE[mode]||mode}</div><div style="font-size:64px;font-weight:700;line-height:1.1">${s.temp||'--'}<small style="font-size:24px">℃</small></div>
          <div style="display:flex;gap:14px;justify-content:center;margin-top:10px"><button class="ib fill" data-t="-" style="width:60px;height:60px;font-size:26px">${I('minus')}</button><button class="ib fill" data-t="+" style="width:60px;height:60px;font-size:26px">${I('plus')}</button></div></div>
          <div class="seg" style="margin-bottom:14px">${Object.keys(md).map(m=>`<button data-m="${m}" class="${m===mode?'on':''}">${MODE[m]||m}</button>`).join('')}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${btn('on','つける','play','')}${btn('off','けす','stop','danger')}</div>`;
        D.innerHTML=TH.head(a.nickname,{back:innerWidth<=760?'一覧':''})+`<div class="body" style="max-width:560px;width:100%;margin:0 auto">${body}</div>`;
        const set=async p=>{await send(`/1/appliances/${a.id}/aircon_settings`,p);Object.assign(a.settings=a.settings||{},p.button!==undefined?{button:p.button}:{},p.operation_mode?{mode:p.operation_mode,button:''}:{},p.temperature?{temp:p.temperature,button:''}:{});detail()};
        $$('[data-t]',D).forEach(b=>b.addEventListener('click',()=>{const i=temps.indexOf(String(s.temp));const n=temps[Math.max(0,Math.min(temps.length-1,i+(b.dataset.t==='+'?1:-1)))];if(n)set({temperature:n})}));
        $$('[data-m]',D).forEach(b=>b.addEventListener('click',()=>set({operation_mode:b.dataset.m})));
        $$('[data-b]',D).forEach(b=>b.addEventListener('click',()=>set({button:b.dataset.b==='off'?'power-off':''})))}
      else{let items=[];if(a.type==='TV')items=((a.tv&&a.tv.buttons)||[]).map(b=>[`tv:${b.name}`,b.label||b.name]);else if(a.type==='LIGHT')items=((a.light&&a.light.buttons)||[]).map(b=>[`light:${b.name}`,b.label||b.name]);
        items=items.concat((a.signals||[]).map(s=>[`sig:${s.id}`,s.name]));
        D.innerHTML=TH.head(a.nickname,{back:innerWidth<=760?'一覧':''})+`<div class="body" style="max-width:640px;width:100%;margin:0 auto"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px">${items.map(([k,l])=>btn(k,esc(l))).join('')||'<div class="empty">ボタンがありません</div>'}</div></div>`;
        $$('[data-b]',D).forEach(b=>b.addEventListener('click',()=>{const [t,v]=b.dataset.b.split(':');if(t==='sig')send(`/1/signals/${v}/send`,{});else send(`/1/appliances/${a.id}/${t}`,{button:v})}))}
      const bk=$('[data-back]',D);bk&&bk.addEventListener('click',()=>{cur=null;draw()})}
    if(!tok())return setup();aps=TH.ls.get('remo_cache',[]);draw();load().then(draw).catch(e=>{if(e.message==='401')setup()})}});
})();
