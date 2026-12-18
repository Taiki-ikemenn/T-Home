/* カメラ */
(function(){
const {$,$$}=TH;
TH.reg('camera',{name:'カメラ',icon:'camera',color:'navy',
  open(el){const st=this.st={stream:null,facing:'environment',mode:'photo',timer:0,grid:false,rec:null,chunks:[],recT:0,zoom:1};
    el.style.background='#0d1220';
    el.innerHTML=`<div style="position:relative;flex:1;display:flex;color:#fff;min-height:0">
      <div style="flex:1;position:relative;display:grid;place-items:center;overflow:hidden" id="vw"><video id="cv" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover"></video>
        <div id="gridov" class="hidden" style="position:absolute;inset:0;background:linear-gradient(90deg,transparent 33.2%,rgba(255,255,255,.35) 33.3%,transparent 33.5%,transparent 66.5%,rgba(255,255,255,.35) 66.6%,transparent 66.8%),linear-gradient(transparent 33.2%,rgba(255,255,255,.35) 33.3%,transparent 33.5%,transparent 66.5%,rgba(255,255,255,.35) 66.6%,transparent 66.8%);pointer-events:none"></div>
        <div id="sq" class="hidden" style="position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 9999px rgba(0,0,0,.5);clip-path:none"></div>
        <div id="cnt" style="position:absolute;font-size:120px;font-weight:700;text-shadow:0 4px 20px rgba(0,0,0,.5)"></div>
        <div id="flash" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s"></div>
        <div id="msg" class="empty hidden" style="position:absolute;color:#fff"></div>
        <div id="rt" class="hidden" style="position:absolute;top:16px;left:50%;transform:translateX(-50%);background:var(--coral);padding:4px 14px;border-radius:14px;font-weight:700"></div>
        <div style="position:absolute;top:14px;left:16px;display:flex;gap:10px"><button class="ib" style="color:#fff;background:rgba(0,0,0,.35)" data-back>${I('x')}</button><button class="ib" style="color:#fff;background:rgba(0,0,0,.35)" id="bt">${I('timer')}</button><button class="ib" style="color:#fff;background:rgba(0,0,0,.35)" id="bg">${I('grid')}</button></div>
        <div id="zoomb" class="hidden" style="position:absolute;bottom:18px;left:50%;transform:translateX(-50%);display:flex;gap:8px">${[1,2,3].map(z=>`<button data-z="${z}" style="width:40px;height:40px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;font-weight:700;font-size:13px">${z}x</button>`).join('')}</div>
      </div>
      <div style="width:150px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:30px 0 calc(var(--sab) + 40px)">
        <div style="display:flex;flex-direction:column;gap:14px;font-weight:700;font-size:14px">${[['photo','写真'],['video','ビデオ'],['square','正方形']].map(([k,n])=>`<button data-m="${k}" style="color:#fff;opacity:.6">${n}</button>`).join('')}</div>
        <button id="shut" style="width:84px;height:84px;border-radius:50%;border:5px solid #fff;display:grid;place-items:center"><span id="sin" style="width:64px;height:64px;border-radius:50%;background:#fff;transition:.2s"></span></button>
        <div style="display:flex;flex-direction:column;gap:18px;align-items:center"><button class="ib" style="color:#fff;background:rgba(255,255,255,.15);width:52px;height:52px;border-radius:26px" id="flip">${I('flip')}</button><button id="last" style="width:56px;height:56px;border-radius:12px;background:#333 center/cover;border:2px solid #fff"></button></div>
      </div></div>`;
    const v=$('#cv',el);
    $('[data-back]',el).addEventListener('click',()=>TH.goHome());
    $$('[data-m]',el).forEach(b=>b.addEventListener('click',()=>{if(st.rec)return;st.mode=b.dataset.m;ui()}));
    $('#bt',el).addEventListener('click',()=>{st.timer=st.timer===0?3:st.timer===3?10:0;TH.toast(st.timer?`タイマー ${st.timer}秒`:'タイマー オフ','timer',1200);ui()});
    $('#bg',el).addEventListener('click',()=>{st.grid=!st.grid;ui()});
    $('#flip',el).addEventListener('click',()=>{st.facing=st.facing==='user'?'environment':'user';start()});
    $('#last',el).addEventListener('click',()=>TH.open('photos'));
    $$('[data-z]',el).forEach(b=>b.addEventListener('click',async()=>{st.zoom=+b.dataset.z;const tr=st.stream&&st.stream.getVideoTracks()[0];try{await tr.applyConstraints({advanced:[{zoom:st.zoom}]})}catch(e){v.style.transform=`scale(${st.zoom})`}ui()}));
    $('#shut',el).addEventListener('click',()=>shoot());
    function ui(){$$('[data-m]',el).forEach(b=>{b.style.opacity=b.dataset.m===st.mode?1:.55;b.style.color=b.dataset.m===st.mode?'var(--coral)':'#fff'});$('#gridov',el).classList.toggle('hidden',!st.grid);
      const sq=$('#sq',el),vw=$('#vw',el).getBoundingClientRect();if(st.mode==='square'){const s=Math.min(vw.width,vw.height);sq.style.clipPath='';sq.style.boxShadow='none';sq.style.background=`linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)) left/${(vw.width-s)/2}px 100% no-repeat,linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)) right/${(vw.width-s)/2}px 100% no-repeat,linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)) top/100% ${(vw.height-s)/2}px no-repeat,linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)) bottom/100% ${(vw.height-s)/2}px no-repeat`;sq.classList.remove('hidden')}else sq.classList.add('hidden');
      $('#sin',el).style.background=st.mode==='video'?'var(--coral)':'#fff';$('#sin',el).style.borderRadius=st.rec?'10px':'50%';$('#sin',el).style.transform=st.rec?'scale(.55)':'';$('#bt',el).style.color=st.timer?'var(--coral)':'#fff';$('#bg',el).style.color=st.grid?'var(--coral)':'#fff';v.style.transform=st.facing==='user'?'scaleX(-1)':'';
      $$('[data-z]',el).forEach(b=>{b.style.background=+b.dataset.z===st.zoom?'var(--coral)':'rgba(0,0,0,.45)'})}
    async function start(){stop();const m=$('#msg',el);m.classList.add('hidden');try{st.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:st.facing,width:{ideal:1920},height:{ideal:1080}},audio:st.mode==='video'});v.srcObject=st.stream;
        const tr=st.stream.getVideoTracks()[0];const cap=tr.getCapabilities?tr.getCapabilities():{};$('#zoomb',el).classList.toggle('hidden',!(cap.zoom&&cap.zoom.max>=2)&&st.facing!=='environment')}
      catch(e){m.classList.remove('hidden');m.innerHTML=`${I('camera')}<b>カメラを使えません</b><small style="color:#ccc">カメラの使用を許可してください（iPadの設定 → Safari → カメラ）</small><button class="btn" id="retry">もう一度</button>`;$('#retry',el).addEventListener('click',start)}ui();last()}
    function stop(){if(st.stream){st.stream.getTracks().forEach(t=>t.stop());st.stream=null}}
    this.start=start;this.stop=stop;
    async function last(){const ps=(await TH.db.all('photos')).sort((a,b)=>b.t-a.t);const l=$('#last',el);if(l)l.style.backgroundImage=ps[0]?`url(${ps[0].thumb||ps[0].data})`:''}
    async function shoot(){if(st.mode==='video'){if(st.rec){st.rec.stop();return}if(!st.stream||!st.stream.getAudioTracks().length){await start()}recStart();return}
      if(st.timer){const c=$('#cnt',el);for(let i=st.timer;i>0;i--){c.textContent=i;await new Promise(r=>setTimeout(r,1000))}c.textContent=''}
      if(!v.videoWidth){TH.toast('カメラの準備中です','info');return}
      const vw=v.videoWidth,vh=v.videoHeight;let sx=0,sy=0,sw=vw,sh=vh;if(st.mode==='square'){const s=Math.min(vw,vh);sx=(vw-s)/2;sy=(vh-s)/2;sw=sh=s}
      if(st.zoom>1&&v.style.transform.includes('scale')){sw/=st.zoom;sh/=st.zoom;sx+=(vw-sx*2-sw)/2;sy+=(vh-sy*2-sh)/2}
      const c=document.createElement('canvas');c.width=sw;c.height=sh;const x=c.getContext('2d');if(st.facing==='user'){x.translate(sw,0);x.scale(-1,1)}x.drawImage(v,sx,sy,sw,sh,0,0,sw,sh);
      const f=$('#flash',el);f.style.opacity=.85;setTimeout(()=>f.style.opacity=0,120);
      const d=c.toDataURL('image/jpeg',.9);await TH.addPhoto(d);$('#last',el).style.backgroundImage=`url(${d})`}
    function recStart(){const types=['video/mp4','video/webm;codecs=vp9','video/webm'];const type=types.find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||'';try{st.rec=new MediaRecorder(st.stream,type?{mimeType:type}:undefined)}catch(e){TH.toast('この端末では録画できません','info');return}st.chunks=[];
      st.rec.ondataavailable=e=>{if(e.data.size)st.chunks.push(e.data)};st.rec.onstop=async()=>{clearInterval(st.recI);$('#rt',el).classList.add('hidden');const b=new Blob(st.chunks,{type:st.rec.mimeType||'video/mp4'});st.rec=null;ui();await TH.addPhoto(b,{video:true});last();TH.toast('ビデオを保存しました','video')};
      st.rec.start(500);st.recT=Date.now();const rt=$('#rt',el);rt.classList.remove('hidden');st.recI=setInterval(()=>{rt.textContent=TH.fmtDur((Date.now()-st.recT)/1000)},250);ui()}
    },
  onShow(){this.start&&this.start()},onHide(){if(this.st&&this.st.rec)this.st.rec.stop();this.stop&&this.stop()}});
})();
