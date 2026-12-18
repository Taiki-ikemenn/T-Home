/* ボイスメモ */
(function(){
const {$,$$,esc}=TH;
TH.reg('voice',{name:'ボイスメモ',icon:'mic',color:'coral',
  open(el){const S=this.S={rec:null,stream:null,raf:0,audio:null};let memos=[],cur=null,q='',rate=1;
    el.innerHTML=`<div class="split" id="vs"><div class="side">${TH.head('ボイスメモ',{right:`<button class="ib" data-imp>${I('upload')}</button>`})}<div class="body" style="padding-bottom:0"><div class="search">${I('search')}<input id="vq" placeholder="さがす"></div><div class="group" id="vl"></div></div>
      <div id="vrec" style="padding:16px 20px calc(20px + env(safe-area-inset-bottom));border-top:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:10px;background:var(--card)"><canvas id="vw" style="width:100%;height:70px;display:none"></canvas><div id="vt" class="kbd" style="font-size:28px;font-weight:700;display:none">00:00.0</div>
      <div style="display:flex;align-items:center;gap:26px"><button class="ib hidden" data-pz style="width:52px;height:52px">${I('pause')}</button><button data-rec style="width:72px;height:72px;border-radius:50%;border:4px solid var(--line);display:grid;place-items:center"><i style="display:block;width:54px;height:54px;border-radius:50%;background:var(--coral);transition:.25s"></i></button><button class="ib hidden" data-cn style="width:52px;height:52px">${I('x')}</button></div></div></div>
      <div class="main" id="vd"></div></div>`;
    const VL=$('#vl',el),VD=$('#vd',el),cv=$('#vw',el),ctx2=cv.getContext('2d');
    async function load(){memos=(await TH.db.all('memos')).sort((a,b)=>b.t-a.t)}
    function list(){const L=memos.filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase()));
      VL.innerHTML=L.map(m=>`<button class="row ${cur===m.id?'sel':''}" data-m="${m.id}"><span class="t"><b>${esc(m.name)}</b><small>${TH.fmtDate(m.t,{time:true})}</small></span><small class="kbd" style="color:var(--tx2)">${TH.fmtDur(m.dur||0)}</small></button>`).join('')||`<div class="empty">${I('mic')}<b>メモはまだありません</b><small>下の赤いボタンで録音できます</small></div>`;
      $$('[data-m]',VL).forEach(b=>{b.addEventListener('click',()=>{cur=b.dataset.m;list();detail()});TH.longpress(b,async e=>{const m=memos.find(x=>x.id===b.dataset.m);const v=await TH.menu(e.clientX,e.clientY,[{t:'名前を変える',ic:'edit',v:'r'},{t:'共有',ic:'share',v:'s'},{t:'ファイルに保存',ic:'folder',v:'f'},{t:'削除',ic:'trash',v:'d',red:true}]);act(m,v)})})}
    async function act(m,v){if(v==='r'){const n=await TH.prompt('名前',m.name);if(n){m.name=n;await TH.db.put('memos',m);await load();list();detail()}}
      if(v==='s')TH.share(m.blob,m.name+ext(m));if(v==='f'){await TH.db.put('files',{id:TH.uid(),name:m.name+ext(m),type:m.blob.type,blob:m.blob,size:m.blob.size,parent:null,t:Date.now()});TH.toast('ファイルに保存しました','folder')}
      if(v==='d'&&await TH.confirm(`「${esc(m.name)}」を削除しますか？`,'','削除',true)){await TH.db.del('memos',m.id);if(cur===m.id)cur=null;await load();list();detail()}}
    const ext=m=>/mp4|aac|m4a/.test(m.blob.type)?'.m4a':/ogg/.test(m.blob.type)?'.ogg':/mpeg/.test(m.blob.type)?'.mp3':'.webm';
    function detail(){if(S.audio){S.audio.pause();URL.revokeObjectURL(S.audio.src);S.audio=null}$('#vs',el).classList.toggle('detail',!!cur);const m=memos.find(x=>x.id===cur);
      if(!m){VD.innerHTML=`<div class="empty" style="margin:auto">${I('mic')}メモをえらぶと再生できます</div>`;return}
      VD.innerHTML=`${TH.head(m.name,{back:innerWidth<=760?'一覧':'',right:`<button class="ib" data-rn>${I('edit')}</button><button class="ib" data-sh>${I('share')}</button>`})}<div class="body" style="display:flex;flex-direction:column;align-items:center;gap:20px;max-width:640px;width:100%;margin:0 auto">
        <small style="color:var(--tx2)">${TH.fmtDate(m.t,{time:true})}</small><canvas id="pw" style="width:100%;height:120px;cursor:pointer"></canvas>
        <input type="range" id="sk" min="0" max="1000" value="0" style="width:100%;accent-color:var(--coral)"><div style="display:flex;justify-content:space-between;width:100%" class="kbd"><small id="pc">0:00</small><small id="pr">-${TH.fmtDur(m.dur||0)}</small></div>
        <div style="display:flex;align-items:center;gap:28px"><button class="ib" data-bk style="width:56px;height:56px;font-size:13px;font-weight:700;flex-direction:column">${I('back')}15</button><button class="ib fill" data-pl style="width:78px;height:78px;border-radius:50%;font-size:32px">${I('play')}</button><button class="ib" data-fw style="width:56px;height:56px;font-size:13px;font-weight:700">15${I('chev')}</button></div>
        <div class="seg" id="rt">${[0.5,1,1.5,2].map(r=>`<button data-r="${r}" class="${r===rate?'on':''}">${r}x</button>`).join('')}</div>
        <div style="display:flex;gap:10px"><button class="btn sub sm" data-sf>${I('folder')}ファイルに保存</button><button class="btn danger sm" data-dl>${I('trash')}削除</button></div></div>`;
      const a=new Audio(URL.createObjectURL(m.blob));S.audio=a;a.playbackRate=rate;a.preservesPitch=true;const sk=$('#sk',VD),pl=$('[data-pl]',VD);
      const dur=()=>isFinite(a.duration)&&a.duration>0?a.duration:(m.dur||1);
      const up=()=>{const p=a.currentTime/dur();sk.value=p*1000;$('#pc',VD).textContent=TH.fmtDur(a.currentTime);$('#pr',VD).textContent='-'+TH.fmtDur(Math.max(0,dur()-a.currentTime));drawPeaks($('#pw',VD),m.peaks||[],p)};
      a.addEventListener('timeupdate',up);a.addEventListener('ended',()=>{pl.innerHTML=I('play');a.currentTime=0;up()});a.addEventListener('play',()=>pl.innerHTML=I('pause'));a.addEventListener('pause',()=>pl.innerHTML=I('play'));
      pl.addEventListener('click',()=>a.paused?a.play():a.pause());$('[data-bk]',VD).addEventListener('click',()=>{a.currentTime=Math.max(0,a.currentTime-15);up()});$('[data-fw]',VD).addEventListener('click',()=>{a.currentTime=Math.min(dur(),a.currentTime+15);up()});
      sk.addEventListener('input',()=>{a.currentTime=sk.value/1000*dur();up()});$('#pw',VD).addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();a.currentTime=(e.clientX-r.left)/r.width*dur();up()});
      $$('[data-r]',VD).forEach(b=>b.addEventListener('click',()=>{rate=+b.dataset.r;a.playbackRate=rate;$$('[data-r]',VD).forEach(x=>x.classList.toggle('on',x===b))}));
      const bk=$('[data-back]',VD);bk&&bk.addEventListener('click',()=>{cur=null;list();detail()});$('[data-rn]',VD).addEventListener('click',()=>act(m,'r'));$('[data-sh]',VD).addEventListener('click',()=>act(m,'s'));$('[data-sf]',VD).addEventListener('click',()=>act(m,'f'));$('[data-dl]',VD).addEventListener('click',()=>act(m,'d'));
      requestAnimationFrame(up)}
    function drawPeaks(c,pk,p){if(!c)return;const d=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);const n=Math.max(1,Math.floor(w/5));const cs=getComputedStyle(document.documentElement);
      for(let i=0;i<n;i++){const v=pk.length?pk[Math.floor(i/n*pk.length)]:.1;const bh=Math.max(3,v*h*.95);g.fillStyle=i/n<p?TH.accent():cs.getPropertyValue('--tx3')||'#aaa';g.beginPath();g.roundRect?g.roundRect(i*5,(h-bh)/2,3,bh,1.5):g.rect(i*5,(h-bh)/2,3,bh);g.fill()}}
    /* 録音 */
    const recBtn=$('[data-rec]',el),dot=recBtn.querySelector('i'),pz=$('[data-pz]',el),cn=$('[data-cn]',el);
    function uiRec(on){dot.style.borderRadius=on?'10px':'50%';dot.style.width=dot.style.height=on?'30px':'54px';cv.style.display=$('#vt',el).style.display=on?'block':'none';pz.classList.toggle('hidden',!on);cn.classList.toggle('hidden',!on)}
    async function start(){if(!navigator.mediaDevices||!window.MediaRecorder){TH.toast('この端末は録音に対応していません','info');return}
      try{S.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){TH.toast('マイクが使えません。許可を確認してください','info',3000);return}
      const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));const mr=new MediaRecorder(S.stream,type?{mimeType:type}:{});const chunks=[],peaks=[];let acc=0,elapsed=0,last=performance.now(),cancel=false;
      const ac=new (window.AudioContext||window.webkitAudioContext)();const an=ac.createAnalyser();an.fftSize=1024;ac.createMediaStreamSource(S.stream).connect(an);const buf=new Uint8Array(an.fftSize);const live=[];
      S.rec={mr,ac,pause(){if(mr.state==='recording'){mr.pause();pz.innerHTML=I('rec')}else if(mr.state==='paused'){mr.resume();last=performance.now();pz.innerHTML=I('pause')}},cancel(){cancel=true;mr.stop()}};
      mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);
      mr.onstop=async()=>{cancelAnimationFrame(S.raf);S.stream.getTracks().forEach(t=>t.stop());ac.close();S.rec=null;uiRec(false);if(cancel){TH.toast('録音をやめました','x');return}
        const blob=new Blob(chunks,{type:mr.mimeType||type||'audio/webm'});const max=Math.max(...peaks,.01);const n=memos.length+1;const d=new Date();
        const m={id:TH.uid(),name:`${d.getMonth()+1}/${d.getDate()} の録音 ${n}`,blob,dur:elapsed/1000,peaks:peaks.map(v=>+(v/max).toFixed(3)),t:Date.now()};await TH.db.put('memos',m);await load();cur=m.id;list();detail();TH.toast('保存しました','mic')};
      mr.start(250);uiRec(true);
      const loop=()=>{S.raf=requestAnimationFrame(loop);const now=performance.now();if(mr.state==='recording')elapsed+=now-last;last=now;an.getByteTimeDomainData(buf);let s=0;for(const v of buf){const x=(v-128)/128;s+=x*x}const rms=Math.sqrt(s/buf.length);
        if(mr.state==='recording'){acc+=1;if(acc%3===0)peaks.push(rms);live.push(rms);if(live.length>200)live.shift()}
        const ms=elapsed;$('#vt',el).textContent=`${TH.pad(Math.floor(ms/60000))}:${TH.pad(Math.floor(ms/1000)%60)}.${Math.floor(ms/100)%10}`;
        const d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==w*d){cv.width=w*d;cv.height=h*d}ctx2.setTransform(d,0,0,d,0,0);ctx2.clearRect(0,0,w,h);ctx2.fillStyle=TH.accent();const bw=4,gap=2,cols=Math.floor(w/(bw+gap));const lv=live.slice(-cols);
        lv.forEach((v,i)=>{const bh=Math.max(2,Math.min(h,v*h*4));ctx2.fillRect(w-(lv.length-i)*(bw+gap),(h-bh)/2,bw,bh)})};loop()}
    recBtn.addEventListener('click',()=>{if(S.rec)S.rec.mr.stop();else start()});pz.addEventListener('click',()=>S.rec&&S.rec.pause());cn.addEventListener('click',()=>S.rec&&S.rec.cancel());
    $('#vq',el).addEventListener('input',e=>{q=e.target.value;list()});
    $('[data-imp]',el).addEventListener('click',async()=>{const fs=await TH.pick('audio/*',true);for(const f of fs){const dur=await new Promise(r=>{const a=new Audio(URL.createObjectURL(f));a.onloadedmetadata=()=>r(isFinite(a.duration)?a.duration:0);a.onerror=()=>r(0)});await TH.db.put('memos',{id:TH.uid(),name:f.name.replace(/\.\w+$/,''),blob:f,dur,peaks:[],t:Date.now()})}if(fs.length){await load();list();TH.toast('読み込みました','upload')}});
    load().then(()=>{list();detail()})},
  onHide(){const S=this.S;if(!S)return;if(S.rec)S.rec.mr.stop();if(S.audio)S.audio.pause()}});
})();
