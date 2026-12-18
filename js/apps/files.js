/* ファイル */
(function(){
const {$,$$,esc}=TH;
const kind=f=>f.dir?'folder':/^image\//.test(f.type)?'image':/^video\//.test(f.type)?'video':/^audio\//.test(f.type)?'audio':f.type==='application/pdf'||/\.pdf$/i.test(f.name)?'pdf':/^text\/|json|javascript|xml|csv|markdown/.test(f.type)||/\.(txt|md|json|js|css|html|csv|xml|log)$/i.test(f.name)?'text':'other';
const KI={folder:['folder','var(--coral)'],image:['image','#2F9E7A'],video:['video','#7A6FD6'],audio:['music','#E0A93B'],pdf:['doc','#FF6B57'],text:['doc','var(--navy)'],other:['file','#9AA3B8']};
TH.reg('files',{name:'ファイル',icon:'folder',color:'cream',
  open(el,ctx){let dir=null,fs=[],viewMode=TH.ls.get('fview','grid'),sort=TH.ls.get('fsort','name'),q='',urls=[];
    el.innerHTML=`<div id="fh"></div><div class="body" id="fb"></div><div id="fv" class="hidden" style="position:absolute;inset:0;z-index:5;background:var(--bg);display:flex;flex-direction:column;padding-top:calc(var(--sat) + var(--stH))"></div>`;
    const H=$('#fh',el),B=$('#fb',el),V=$('#fv',el);
    async function load(){fs=await TH.db.all('files')}
    const path=()=>{const p=[];let d=dir;while(d){const f=fs.find(x=>x.id===d);if(!f)break;p.unshift(f);d=f.parent}return p};
    const thumbHTML=(f,s)=>{const k=kind(f);if(k==='image'&&f.blob){const u=URL.createObjectURL(f.blob);urls.push(u);return `<span style="width:${s}px;height:${s}px;border-radius:12px;background:#eee center/cover url(${u});flex:none"></span>`}return `<span style="width:${s}px;height:${s}px;border-radius:${s*.22}px;background:${KI[k][1]};color:#fff;display:grid;place-items:center;flex:none">${I(KI[k][0])}</span>`};
    async function draw(){await load();urls.forEach(u=>URL.revokeObjectURL(u));urls=[];const p=path();
      H.innerHTML=`<div class="ah">${dir?`<button class="back" data-up>${I('back')}${esc(p.length>1?p[p.length-2].name:'ファイル')}</button>`:''}<h1>${esc(dir?p[p.length-1].name:'ファイル')}</h1><button class="ib" data-sort>${I('sort')}</button><button class="ib" data-vm>${I(viewMode==='grid'?'list':'apps')}</button><button class="ib" data-new>${I('plus')}</button><button class="ib fill" data-up2>${I('upload')}</button></div>`;
      let L=fs.filter(f=>q?f.name.toLowerCase().includes(q.toLowerCase()):(f.parent||null)===dir);
      L.sort((a,b)=>(b.dir-a.dir)||(sort==='name'?a.name.localeCompare(b.name,'ja',{numeric:true}):sort==='date'?b.t-a.t:(b.size||0)-(a.size||0)));
      const cnt=id=>fs.filter(x=>x.parent===id).length;
      B.innerHTML=`<div class="search">${I('search')}<input id="fq" placeholder="すべてのファイルをさがす" value="${esc(q)}"></div>`+(L.length?(viewMode==='grid'?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:22px 12px">${L.map(f=>`<button data-f="${f.id}" style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center">${thumbHTML(f,84)}<span style="font-weight:700;font-size:14px;max-width:130px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-all">${esc(f.name)}</span><small style="color:var(--tx2);font-size:12px">${f.dir?cnt(f.id)+'こ':TH.fmtSize(f.size||0)}</small></button>`).join('')}</div>`
        :`<div class="group">${L.map(f=>`<button class="row" data-f="${f.id}">${thumbHTML(f,40)}<span class="t"><b>${esc(f.name)}</b><small>${TH.fmtDate(f.t,{time:true})}　${f.dir?cnt(f.id)+'こ':TH.fmtSize(f.size||0)}</small></span>${I('chev','chev')}</button>`).join('')}</div>`)
        :`<div class="empty">${I('folder')}<b>${q?'見つかりませんでした':'からっぽです'}</b>${q?'':`<small>↑ からファイルを入れたり、＋ でフォルダやテキストを作れます</small><button class="btn" data-up3>${I('upload')}ファイルを入れる</button>`}</div>`)
        +`<div style="text-align:center;color:var(--tx2);margin:24px 0" id="fu"></div>`;
      navigator.storage&&navigator.storage.estimate&&navigator.storage.estimate().then(e=>{const u=$('#fu',B);if(u)u.textContent=`${fs.filter(f=>!f.dir).length}このファイル　使用中 ${TH.fmtSize(e.usage||0)} / ${TH.fmtSize(e.quota||0)}`});
      const fq=$('#fq',B);fq.addEventListener('input',()=>{q=fq.value;const p2=fq.selectionStart;draw().then(()=>{const n=$('#fq',B);n.focus();n.setSelectionRange(p2,p2)})});
      const up=$('[data-up]',H);up&&up.addEventListener('click',()=>{dir=p.length>1?p[p.length-2].id:null;draw()});
      $('[data-vm]',H).addEventListener('click',()=>{viewMode=viewMode==='grid'?'list':'grid';TH.ls.set('fview',viewMode);draw()});
      $('[data-sort]',H).addEventListener('click',async e=>{const v=await TH.menu(e.clientX-200,e.clientY+14,[{t:'名前順',ic:sort==='name'?'check':'sort',v:'name'},{t:'新しい順',ic:sort==='date'?'check':'sort',v:'date'},{t:'大きい順',ic:sort==='size'?'check':'sort',v:'size'}]);if(v){sort=v;TH.ls.set('fsort',v);draw()}});
      $('[data-new]',H).addEventListener('click',async e=>{const v=await TH.menu(e.clientX-200,e.clientY+14,[{t:'新しいフォルダ',ic:'folder',v:'dir'},{t:'新しいテキスト',ic:'doc',v:'txt'}]);
        if(v==='dir'){const n=await TH.prompt('フォルダの名前','新しいフォルダ');if(n)await TH.db.put('files',{id:TH.uid(),name:n,dir:true,parent:dir,t:Date.now()});draw()}
        if(v==='txt'){const n=await TH.prompt('ファイルの名前','メモ.txt');if(!n)return;const f={id:TH.uid(),name:/\.\w+$/.test(n)?n:n+'.txt',type:'text/plain',blob:new Blob([''],{type:'text/plain'}),size:0,parent:dir,t:Date.now()};await TH.db.put('files',f);await draw();preview(f)}});
      const upl=async()=>{const list=await TH.pick('',true);if(!list.length)return;for(const f of list)await TH.db.put('files',{id:TH.uid(),name:f.name,type:f.type||'application/octet-stream',blob:f,size:f.size,parent:dir,t:Date.now()});TH.toast(`${list.length}こ入れました`,'upload');draw()};
      $('[data-up2]',H).addEventListener('click',upl);const u3=$('[data-up3]',B);u3&&u3.addEventListener('click',upl);
      $$('[data-f]',B).forEach(b=>{b.addEventListener('click',()=>{const f=fs.find(x=>x.id===b.dataset.f);if(f.dir){dir=f.id;q='';draw()}else preview(f)});TH.longpress(b,e=>menu(fs.find(x=>x.id===b.dataset.f),e))})}
    async function menu(f,e){const v=await TH.menu(e.clientX,e.clientY,[{t:'名前を変える',ic:'edit',v:'ren'},{t:'移動',ic:'folder',v:'mv'},...(f.dir?[]:[{t:'共有',ic:'share',v:'sh'},{t:'複製',ic:'copy',v:'dup'}]),{t:'削除',ic:'trash',v:'del',red:true}]);
      if(v==='ren'){const n=await TH.prompt('新しい名前',f.name);if(n){f.name=n;f.t=Date.now();await TH.db.put('files',f);draw()}}
      if(v==='sh')TH.share(f.blob,f.name);if(v==='dup'){await TH.db.put('files',Object.assign({},f,{id:TH.uid(),name:f.name.replace(/(\.\w+)?$/,' のコピー$1'),t:Date.now()}));draw()}
      if(v==='mv'){const dirs=fs.filter(x=>x.dir&&x.id!==f.id);const t=await TH.menu(innerWidth/2-120,140,[{t:'いちばん上',ic:'home',v:'__root'},...dirs.map(d=>({t:d.name,ic:'folder',v:d.id}))]);if(t){f.parent=t==='__root'?null:t;await TH.db.put('files',f);draw();TH.toast('移動しました','folder')}}
      if(v==='del'){if(!(await TH.confirm(`「${esc(f.name)}」を削除しますか？`,f.dir?'中のファイルもすべて消えます':'','削除',true)))return;const rm=async id=>{for(const c of fs.filter(x=>x.parent===id))await rm(c.id);await TH.db.del('files',id)};await rm(f.id);draw();TH.toast('削除しました','trash')}}
    async function preview(f){const k=kind(f);const u=f.blob?URL.createObjectURL(f.blob):'';V.classList.remove('hidden');
      let body='';if(k==='image')body=`<img src="${u}" style="max-width:100%;max-height:100%;object-fit:contain">`;else if(k==='video')body=`<video src="${u}" controls playsinline style="max-width:100%;max-height:100%"></video>`;else if(k==='audio')body=`<div style="display:flex;flex-direction:column;align-items:center;gap:20px">${thumbHTML(f,120)}<audio src="${u}" controls style="width:min(500px,90vw)"></audio></div>`;
      else if(k==='pdf')body=`<iframe src="${u}" style="width:100%;height:100%;border:0;background:#fff"></iframe>`;else if(k==='text'){const t=await f.blob.text();body=`<textarea id="tx" class="inp kbd" style="width:100%;height:100%;min-height:100%;border:0;border-radius:0;font-size:16px;line-height:1.7;padding:20px" spellcheck="false">${esc(t)}</textarea>`}
      else body=`<div class="empty">${thumbHTML(f,100)}<b>${esc(f.name)}</b><small>このファイルはプレビューできません</small><button class="btn" data-shb>${I('share')}ほかのアプリで開く</button></div>`;
      V.innerHTML=`<div class="ah"><button class="back" data-x>${I('back')}もどる</button><h1 style="font-size:20px;text-align:center">${esc(f.name)}</h1>${k==='text'?`<button class="btn sm" data-save>保存</button>`:''}<button class="ib" data-sh>${I('share')}</button><button class="ib" data-in>${I('info')}</button></div><div style="flex:1;display:grid;place-items:center;overflow:auto;min-height:0;${k==='text'?'place-items:stretch':''}">${body}</div>`;
      const close=()=>{V.classList.add('hidden');V.innerHTML='';if(u)URL.revokeObjectURL(u)};$('[data-x]',V).addEventListener('click',close);
      $('[data-sh]',V).addEventListener('click',()=>TH.share(f.blob,f.name));const sb=$('[data-shb]',V);sb&&sb.addEventListener('click',()=>TH.share(f.blob,f.name));
      $('[data-in]',V).addEventListener('click',()=>TH.dialog(esc(f.name),`種類：${esc(f.type||'不明')}<br>大きさ：${TH.fmtSize(f.size||0)}<br>更新：${TH.fmtDate(f.t,{time:true})}`));
      const sv=$('[data-save]',V);sv&&sv.addEventListener('click',async()=>{const t=$('#tx',V).value;f.blob=new Blob([t],{type:f.type||'text/plain'});f.size=f.blob.size;f.t=Date.now();await TH.db.put('files',f);TH.toast('保存しました','check');draw()})}
    this._goto=async id=>{await load();const f=fs.find(x=>x.id===id);if(!f)return;if(f.dir){dir=f.id;draw()}else{dir=f.parent||null;await draw();preview(f)}};
    draw().then(()=>{if(ctx.arg&&ctx.arg.id)this._goto(ctx.arg.id)})},
  onArg(a){a.id&&this._goto&&this._goto(a.id)}});
})();
