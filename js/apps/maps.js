/* マップ（Leaflet + OpenStreetMap） */
(function(){
const {$,$$,esc}=TH;
const pinIcon=(c=TH.accent())=>L.divIcon({className:'',html:`<svg width="34" height="44" viewBox="0 0 34 44"><path d="M17 43C17 43 32 27 32 16A15 15 0 0 0 2 16C2 27 17 43 17 43Z" fill="${c}" stroke="#fff" stroke-width="3"/><circle cx="17" cy="16" r="5.5" fill="#fff"/></svg>`,iconSize:[34,44],iconAnchor:[17,43]});
const meIcon=()=>L.divIcon({className:'',html:'<div style="width:20px;height:20px;border-radius:50%;background:#1F2A44;border:4px solid #fff;box-shadow:0 0 0 8px rgba(31,42,68,.18)"></div>',iconSize:[20,20],iconAnchor:[10,10]});
const CATS=[['🏠','home','自宅'],['🏢','work','職場'],['⭐','star','お気に入り'],['🍴','food','ごはん'],['🛒','shop','お店'],['🌳','park','おでかけ']];
const CI={home:'home',work:'grid',star:'star',food:'heart',shop:'store',park:'flag'};
TH.reg('maps',{name:'マップ',icon:'map',color:'navy',
  open(el,ctx){const S=this.S={};let places=[],tmp=null,me=null,layer='std';
    el.innerHTML=`<div id="mp" style="position:absolute;inset:0;background:#E8E4DA"></div>
      <div style="position:absolute;top:calc(14px + env(safe-area-inset-top));left:14px;right:14px;z-index:500;display:flex;gap:10px;max-width:520px"><div class="search" style="flex:1;margin:0;box-shadow:var(--sh)">${I('search')}<input id="ms" placeholder="場所や住所をさがす" enterkeyhint="search"></div></div>
      <div id="mres" class="card hidden" style="position:absolute;top:calc(72px + env(safe-area-inset-top));left:14px;width:min(520px,calc(100% - 28px));z-index:500;max-height:50%;overflow:auto;padding:4px 0"></div>
      <div style="position:absolute;right:14px;top:calc(80px + env(safe-area-inset-top));z-index:500;display:flex;flex-direction:column;gap:8px"><button class="ib" data-lay style="background:var(--card);box-shadow:var(--sh)">${I('layers')}</button><button class="ib" data-loc style="background:var(--card);box-shadow:var(--sh)">${I('loc')}</button><button class="ib" data-sv style="background:var(--card);box-shadow:var(--sh)">${I('star')}</button></div>
      <div id="mcard" class="card hidden" style="position:absolute;left:14px;bottom:calc(30px + env(safe-area-inset-bottom));width:min(520px,calc(100% - 28px));z-index:500;padding:18px"></div>`;
    if(!window.L){$('#mp',el).innerHTML=`<div class="empty" style="height:100%">${I('map')}<b>地図を読み込めませんでした</b></div>`;return}
    const map=S.map=L.map($('#mp',el),{zoomControl:false,attributionControl:true,tap:false}).setView([TH.set.wx.lat||35.68,TH.set.wx.lon||139.76],13);
    const LAYERS={std:L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}),
      pale:L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',{maxZoom:18,attribution:'地理院タイル'}),
      photo:L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg',{maxZoom:18,attribution:'地理院タイル（写真）'})};
    layer=TH.ls.get('maplayer','std');LAYERS[layer].addTo(map);
    const group=L.layerGroup().addTo(map);const card=$('#mcard',el),res=$('#mres',el),ms=$('#ms',el);
    async function loadP(){places=await TH.db.all('places');group.clearLayers();places.forEach(p=>L.marker([p.lat,p.lon],{icon:pinIcon('#1F2A44')}).addTo(group).on('click',()=>show(p,true)))}
    const dist=p=>{if(!me)return '';const d=map.distance(me,[p.lat,p.lon]);return d<1000?`${Math.round(d)}m`:`${(d/1000).toFixed(d<10000?1:0)}km`};
    function show(p,saved){if(tmp){map.removeLayer(tmp);tmp=null}if(!saved){tmp=L.marker([p.lat,p.lon],{icon:pinIcon()}).addTo(map)}map.flyTo([p.lat,p.lon],Math.max(map.getZoom(),16),{duration:.6});
      const sv=places.find(x=>Math.abs(x.lat-p.lat)<1e-5&&Math.abs(x.lon-p.lon)<1e-5);
      card.innerHTML=`<div style="display:flex;align-items:flex-start;gap:12px"><span class="ri ${sv?'':'c'}" style="width:44px;height:44px">${I(sv?CI[sv.cat]||'star':'pin')}</span><div style="flex:1;min-width:0"><b style="font-size:19px;display:block">${esc(p.name)}</b><small style="color:var(--tx2);line-height:1.5;display:block">${esc(p.addr||`${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`)}</small>${me?`<small style="color:var(--coral);font-weight:700">ここから ${dist(p)}</small>`:''}</div><button class="ib" data-x>${I('x')}</button></div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px"><button class="btn sm" data-rt>${I('pin')}経路</button><button class="btn sm sub" data-sp>${I(sv?'trash':'star')}${sv?'外す':'保存'}</button><button class="btn sm sub" data-sh>${I('share')}共有</button><button class="btn sm sub" data-cp>${I('copy')}コピー</button></div>`;
      card.classList.remove('hidden');
      $('[data-x]',card).addEventListener('click',()=>{card.classList.add('hidden');if(tmp){map.removeLayer(tmp);tmp=null}});
      $('[data-rt]',card).addEventListener('click',async e=>{const v=await TH.menu(e.clientX,e.clientY-200,[{t:'Apple マップで経路',ic:'map',v:'a'},{t:'Google マップで経路',ic:'globe',v:'g'},{t:'電車・バス（Google）',ic:'grid',v:'t'},{t:'歩き（Google）',ic:'loc',v:'w'}]);
        const ll=`${p.lat},${p.lon}`;if(v==='a')TH.openURL(`https://maps.apple.com/?daddr=${ll}&q=${encodeURIComponent(p.name)}`);if(v&&v!=='a')TH.openURL(`https://www.google.com/maps/dir/?api=1&destination=${ll}&travelmode=${{g:'driving',t:'transit',w:'walking'}[v]}`)});
      $('[data-sp]',card).addEventListener('click',async e=>{if(sv){await TH.db.del('places',sv.id);await loadP();show(p,false);TH.toast('保存を外しました','star');return}
        const v=await TH.menu(e.clientX,e.clientY-260,CATS.map(c=>({t:c[2],ic:CI[c[1]],v:c[1]})));if(!v)return;const n=await TH.prompt('名前',p.name);if(n==null)return;
        const np={id:TH.uid(),name:n||p.name,addr:p.addr||'',lat:p.lat,lon:p.lon,cat:v,t:Date.now()};await TH.db.put('places',np);if(tmp){map.removeLayer(tmp);tmp=null}await loadP();show(np,true);TH.toast('保存しました','star')});
      $('[data-sh]',card).addEventListener('click',()=>{const u=`https://maps.apple.com/?ll=${p.lat},${p.lon}&q=${encodeURIComponent(p.name)}`;navigator.share?navigator.share({title:p.name,url:u}).catch(()=>{}):TH.copy(u).then(()=>TH.toast('リンクをコピーしました','copy'))});
      $('[data-cp]',card).addEventListener('click',async()=>{await TH.copy(p.addr||`${p.lat},${p.lon}`);TH.toast('コピーしました','copy')})}
    async function search(q){if(!q.trim())return;res.classList.remove('hidden');res.innerHTML=`<div class="row"><span class="t"><small>さがしています…</small></span></div>`;
      const c=map.getCenter();try{const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=ja&limit=8&q=${encodeURIComponent(q)}&viewbox=${c.lng-.5},${c.lat+.5},${c.lng+.5},${c.lat-.5}`);const j=await r.json();
        const own=places.filter(p=>p.name.includes(q)).map(p=>({name:p.name,addr:p.addr,lat:p.lat,lon:p.lon,own:1}));const L2=own.concat(j.map(x=>({name:x.name||x.display_name.split(',')[0],addr:x.display_name.split(', ').reverse().join(' '),lat:+x.lat,lon:+x.lon})));
        res.innerHTML=L2.map((x,i)=>`<button class="row" data-r="${i}"><span class="ri ${x.own?'':'c'}">${I(x.own?'star':'pin')}</span><span class="t"><b>${esc(x.name)}</b><small>${esc(x.addr||'')}</small></span></button>`).join('')||`<div class="row"><span class="t"><small>見つかりませんでした</small></span></div>`;
        $$('[data-r]',res).forEach(b=>b.addEventListener('click',()=>{const x=L2[+b.dataset.r];res.classList.add('hidden');ms.blur();show(x,!!x.own);recent(q)}))}catch(e){res.innerHTML=`<div class="row"><span class="t"><small>検索できませんでした（インターネットを確認してください）</small></span></div>`}}
    const recent=q=>{let r=TH.ls.get('mapq',[]);r=[q,...r.filter(x=>x!==q)].slice(0,8);TH.ls.set('mapq',r)};
    ms.addEventListener('keydown',e=>{if(e.key==='Enter')search(ms.value)});
    ms.addEventListener('focus',()=>{const r=TH.ls.get('mapq',[]);if(!r.length&&!places.length)return;res.classList.remove('hidden');
      res.innerHTML=(places.length?`<div class="gt" style="padding:8px 16px 0">保存した場所</div>`+places.map(p=>`<button class="row" data-p="${p.id}"><span class="ri">${I(CI[p.cat]||'star')}</span><span class="t"><b>${esc(p.name)}</b><small>${esc(p.addr||'')}</small></span></button>`).join(''):'')+(r.length?`<div class="gt" style="padding:8px 16px 0">最近の検索</div>`+r.map(x=>`<button class="row" data-q="${esc(x)}"><span class="ri k">${I('search')}</span><span class="t"><b>${esc(x)}</b></span></button>`).join(''):'');
      $$('[data-p]',res).forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();const p=places.find(x=>x.id===b.dataset.p);res.classList.add('hidden');ms.blur();show(p,true)}));
      $$('[data-q]',res).forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();ms.value=b.dataset.q;search(b.dataset.q)}))});
    ms.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==ms&&!res.querySelector('[data-r]'))res.classList.add('hidden')},150));
    map.on('click',()=>{res.classList.add('hidden')});
    let lpT=null;map.on('mousedown touchstart',e=>{clearTimeout(lpT);if(!e.latlng)return;const ll=e.latlng;lpT=setTimeout(()=>dropPin(ll),550)});map.on('mouseup touchend movestart zoomstart',()=>clearTimeout(lpT));map.on('contextmenu',e=>{clearTimeout(lpT);dropPin(e.latlng)});
    async function dropPin(ll){const p={name:'ドロップしたピン',lat:ll.lat,lon:ll.lng,addr:''};show(p,false);navigator.vibrate&&navigator.vibrate(15);
      try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=ja&lat=${ll.lat}&lon=${ll.lng}`);const j=await r.json();if(j.display_name){p.addr=j.display_name.split(', ').reverse().join(' ');p.name=j.name||(j.address&&(j.address.road||j.address.neighbourhood||j.address.suburb))||p.name;if(!card.classList.contains('hidden'))show(p,false)}}catch(e){}}
    const meM=L.marker([0,0],{icon:meIcon(),interactive:false});
    function locate(fly){if(!navigator.geolocation){TH.toast('位置情報が使えません','info');return}navigator.geolocation.getCurrentPosition(pos=>{me=L.latLng(pos.coords.latitude,pos.coords.longitude);meM.setLatLng(me).addTo(map);if(fly)map.flyTo(me,16,{duration:.7})},()=>fly&&TH.toast('現在地を取得できませんでした','info'),{enableHighAccuracy:true,timeout:10000})}
    $('[data-loc]',el).addEventListener('click',()=>locate(true));
    $('[data-lay]',el).addEventListener('click',async e=>{const v=await TH.menu(e.clientX-200,e.clientY,[{t:'標準',ic:layer==='std'?'check':'map',v:'std'},{t:'淡色',ic:layer==='pale'?'check':'map',v:'pale'},{t:'航空写真',ic:layer==='photo'?'check':'image',v:'photo'}]);if(!v||v===layer)return;map.removeLayer(LAYERS[layer]);layer=v;LAYERS[v].addTo(map);TH.ls.set('maplayer',v)});
    $('[data-sv]',el).addEventListener('click',()=>{if(!places.length){TH.toast('長押しでピンを置いて「保存」できます','star',3000);return}const sh=TH.sheet('保存した場所',`<div class="group">${places.map(p=>`<button class="row" data-p="${p.id}"><span class="ri">${I(CI[p.cat]||'star')}</span><span class="t"><b>${esc(p.name)}</b><small>${esc(p.addr||'')}</small></span><small style="color:var(--tx2)">${dist(p)}</small></button>`).join('')}</div>`);
      $$('[data-p]',sh.body).forEach(b=>b.addEventListener('click',()=>{sh.close();show(places.find(x=>x.id===b.dataset.p),true)}))});
    this._q=q=>{ms.value=q;search(q).then(()=>{const b=res.querySelector('[data-r="0"]');b&&b.click()})};
    loadP();locate(false);if(ctx.arg&&ctx.arg.q)setTimeout(()=>this._q(ctx.arg.q),400)},
  onShow(){this.S&&this.S.map&&setTimeout(()=>this.S.map.invalidateSize(),360)},
  onArg(a){a.q&&this._q&&this._q(a.q)}});
})();
