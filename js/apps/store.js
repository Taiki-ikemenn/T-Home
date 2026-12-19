/* アプリストア：ユニバーサルリンクとアイコンが紐づいたWebアプリの一覧＋写真とURLで自分で追加 */
(function(){
const {$,$$,esc}=TH;
const CATS=[['all','すべて','apps'],['video','動画・音楽','video'],['sns','SNS・連絡','msg'],['search','調べもの・AI','search'],['shop','買いもの','store'],['work','仕事・勉強','doc'],['map','地図・交通','map'],['news','ニュース','list'],['play','あそび','star'],['tool','便利','sliders']];
const C=(id,name,url,cat,d,color='#1F2A44')=>({id:'w_'+id,name,url,cat,d,color});
const CATALOG=[
 C('youtube','YouTube','https://www.youtube.com/','video','動画を見る・さがす。アプリが入っていればアプリで開きます'),C('ytmusic','YouTube Music','https://music.youtube.com/','video','音楽を聴く・プレイリスト'),C('netflix','Netflix','https://www.netflix.com/','video','映画・ドラマ・アニメ'),
 C('prime','Prime Video','https://www.amazon.co.jp/gp/video/storefront','video','Amazonの動画配信'),C('tver','TVer','https://tver.jp/','video','テレビ番組の見のがし配信'),C('abema','ABEMA','https://abema.tv/','video','ニュース・アニメ・バラエティ'),
 C('spotify','Spotify','https://open.spotify.com/','video','音楽とポッドキャスト'),C('applemusic','Apple Music','https://music.apple.com/','video','音楽を聴く'),C('disney','Disney+','https://www.disneyplus.com/','video','ディズニーの動画配信'),
 C('unext','U-NEXT','https://video.unext.jp/','video','映画・ドラマ・雑誌'),C('nico','ニコニコ動画','https://www.nicovideo.jp/','video','コメントつき動画'),C('twitch','Twitch','https://www.twitch.tv/','video','ゲーム実況・ライブ配信'),
 C('line','LINE','https://line.me/','sns','トークと通話（アプリが入っていればアプリで開きます）'),C('x','X','https://x.com/','sns','つぶやき・ニュース'),C('instagram','Instagram','https://www.instagram.com/','sns','写真と動画のSNS'),
 C('tiktok','TikTok','https://www.tiktok.com/','sns','ショート動画'),C('facebook','Facebook','https://www.facebook.com/','sns','友だちとつながる'),C('threads','Threads','https://www.threads.net/','sns','テキストのSNS'),
 C('discord','Discord','https://discord.com/app','sns','ボイスチャットとサーバー'),C('pinterest','Pinterest','https://www.pinterest.jp/','sns','アイデアをあつめる'),C('reddit','Reddit','https://www.reddit.com/','sns','話題のコミュニティ'),
 C('google','Google','https://www.google.com/','search','Webをさがす'),C('wikipedia','Wikipedia','https://ja.wikipedia.org/','search','百科事典'),C('chatgpt','ChatGPT','https://chatgpt.com/','search','AIとチャット'),
 C('claude','Claude','https://claude.ai/','search','AIアシスタント'),C('gemini','Gemini','https://gemini.google.com/','search','GoogleのAI'),C('yahoo','Yahoo! JAPAN','https://www.yahoo.co.jp/','search','ニュース・天気・検索'),
 C('deepl','DeepL翻訳','https://www.deepl.com/translator','search','しぜんな翻訳'),C('gtranslate','Google 翻訳','https://translate.google.com/','search','100以上の言語を翻訳'),
 C('amazon','Amazon','https://www.amazon.co.jp/','shop','なんでも買える通販'),C('rakuten','楽天市場','https://www.rakuten.co.jp/','shop','ポイントがたまる通販'),C('mercari','メルカリ','https://jp.mercari.com/','shop','フリマ'),
 C('yshop','Yahoo!ショッピング','https://shopping.yahoo.co.jp/','shop','通販'),C('zozo','ZOZOTOWN','https://zozo.jp/','shop','ファッション通販'),C('uniqlo','ユニクロ','https://www.uniqlo.com/jp/ja/','shop','服をさがす'),
 C('ubereats','Uber Eats','https://www.ubereats.com/jp','shop','フードデリバリー'),C('demaecan','出前館','https://demae-can.com/','shop','フードデリバリー'),
 C('gmail','Gmail','https://mail.google.com/','work','メール'),C('gdrive','Google ドライブ','https://drive.google.com/','work','ファイルをクラウドに保存'),C('gdocs','Google ドキュメント','https://docs.google.com/','work','文書を作る'),
 C('gcal','Google カレンダー','https://calendar.google.com/','work','予定の管理'),C('notion','Notion','https://www.notion.so/','work','メモとデータベース'),C('slack','Slack','https://app.slack.com/','work','チームのチャット'),
 C('zoom','Zoom','https://zoom.us/','work','ビデオ会議'),C('office','Microsoft 365','https://www.office.com/','work','Word・Excel・PowerPoint'),C('outlook','Outlook','https://outlook.live.com/','work','メールと予定'),
 C('github','GitHub','https://github.com/','work','コードの保存と公開'),C('canva','Canva','https://www.canva.com/','work','かんたんデザイン'),C('duolingo','Duolingo','https://www.duolingo.com/','work','ゲーム感覚で語学'),
 C('gmaps','Google マップ','https://maps.google.com/','map','地図と経路（アプリで開けます）'),C('ytransit','Yahoo!乗換案内','https://transit.yahoo.co.jp/','map','電車の乗りかえ'),C('navitime','NAVITIME','https://www.navitime.co.jp/','map','乗りかえとナビ'),
 C('jorudan','ジョルダン','https://www.jorudan.co.jp/','map','乗換案内'),C('tabelog','食べログ','https://tabelog.com/','map','お店さがし'),
 C('nhk','NHK NEWS WEB','https://www3.nhk.or.jp/news/','news','NHKのニュース'),C('ynews','Yahoo!ニュース','https://news.yahoo.co.jp/','news','いろいろなニュース'),C('gnews','Google ニュース','https://news.google.com/?hl=ja&gl=JP&ceid=JP:ja','news','話題のニュースをまとめて'),
 C('tenki','tenki.jp','https://tenki.jp/','news','くわしい天気予報'),
 C('tc2','TC2','https://taiki-ikemenn.github.io/TC2/','play','ゲーム機風サイト。たくさんのゲームが遊べる'),C('roblox','Roblox','https://www.roblox.com/','play','みんなで遊ぶゲームの世界'),C('minecraft','Minecraft','https://www.minecraft.net/','play','ブロックの世界'),
 C('nintendo','Nintendo','https://www.nintendo.com/jp/','play','任天堂の公式サイト'),C('playstation','PlayStation','https://www.playstation.com/ja-jp/','play','PlayStationの公式サイト'),C('scratch','Scratch','https://scratch.mit.edu/','play','ブロックでプログラミング'),
 C('gphotos','Google フォト','https://photos.google.com/','tool','写真のバックアップ'),C('icloud','iCloud','https://www.icloud.com/','tool','iCloudのデータを見る'),C('dropbox','Dropbox','https://www.dropbox.com/','tool','ファイル共有'),
 C('paypay','PayPay','https://paypay.ne.jp/','tool','スマホ決済（アプリで開きます）'),C('speedtest','Speedtest','https://www.speedtest.net/','tool','回線スピードを測る'),C('photopea','Photopea','https://www.photopea.com/','tool','ブラウザで画像編集'),
];
/* iOS URL schemes: open the real app directly when it is installed */
const SCHEMES={youtube:'youtube://',ytmusic:'youtubemusic://',netflix:'nflx://',prime:'aiv://',tver:'tver://',abema:'abematv://',spotify:'spotify://',applemusic:'music://',disney:'disneyplus://',unext:'unext://',nico:'nicovideo://',twitch:'twitch://',
  line:'line://',x:'twitter://',instagram:'instagram://',tiktok:'snssdk1233://',facebook:'fb://',threads:'barcelona://',discord:'discord://',pinterest:'pinterest://',reddit:'reddit://',
  google:'google://',wikipedia:'wikipedia://',chatgpt:'chatgpt://',claude:'claude://',gemini:'googlegemini://',deepl:'deepl://',gtranslate:'googletranslate://',
  amazon:'com.amazon.mobile.shopping://',mercari:'mercari://',ubereats:'ubereats://',gmail:'googlegmail://',gdrive:'googledrive://',gdocs:'googledocs://',gcal:'googlecalendar://',notion:'notion://',slack:'slack://',zoom:'zoomus://',outlook:'ms-outlook://',github:'github://',canva:'canva://',duolingo:'duolingo://',
  gmaps:'comgooglemaps://',roblox:'roblox://',minecraft:'minecraft://',gphotos:'googlephotos://',paypay:'paypay://',dropbox:'dbapi-1://'};
CATALOG.forEach(c=>{const k=c.id.slice(2);if(SCHEMES[k])c.scheme=SCHEMES[k]});
TH.CATALOG=CATALOG;
/* まとめて入れる：1行1アプリ「URLスキーム=ユニバーサルリンク（ロゴ）」 */
function parseLine(line){let t=line.trim().replace(/（/g,'(').replace(/）/g,')');if(!t||t.startsWith('#'))return null;let logo='';
  const lm=t.match(/\(([^()]*)\)\s*$/);if(lm){logo=lm[1].trim();t=t.slice(0,lm.index).trim()}
  let nm='';const nmm=t.match(/^([^=:/]+?)\s*=\s*(.+)$/);if(nmm&&!/^[a-z][a-z0-9+.-]*$/i.test(nmm[1].trim())||nmm&&/[^\x00-\x7f\s]/.test(nmm[1])){nm=nmm[1].trim();t=nmm[2].trim()}else if(nmm&&/^[A-Za-z0-9 ]+$/.test(nmm[1])&&/^[a-z][a-z0-9+.-]*:/i.test(nmm[2])){nm=nmm[1].trim();t=nmm[2].trim()}
  let scheme='',url=t;const m=t.match(/^([a-z][a-z0-9+.-]*:(?:\/\/)?[^=\s]*)\s*=\s*(.+)$/i);if(m&&!/^https?:/i.test(m[1])){scheme=m[1];url=m[2].trim()}else if(/^[a-z][a-z0-9+.-]*:\/\/[^=]*$/i.test(t)&&!/^https?:/i.test(t)){scheme=t;url=''}
  if(url&&!/^https?:\/\//i.test(url))url='https://'+url;let host='';try{host=new URL(url).hostname.replace(/^www\./,'')}catch(e){}
  if(!url&&!scheme)return {err:'読めません',line};const hit=CATALOG.find(c=>{try{return host&&new URL(c.url).hostname.replace(/^www\./,'')===host}catch(e){return false}})||(scheme&&CATALOG.find(c=>c.scheme===scheme));
  if(url&&!/\./.test(host))return {err:'読めません',line};let name=nm?nm:hit?hit.name:host?host.split('.')[0]:scheme.replace(/:.*$/,'');if(!nm)name=name.charAt(0).toUpperCase()+name.slice(1);
  if(logo&&!/^(https?:|data:)/i.test(logo))logo='https://'+logo;return {name,url:url||(hit&&hit.url)||'',scheme:scheme||(hit&&hit.scheme)||'',icon:logo||null,hit,line}}
function bulkAdd(){const sh=TH.sheet('まとめて入れる',`<div style="color:var(--tx2);line-height:1.7;margin-bottom:10px">1行に1アプリずつ、<b style="color:var(--tx)">アプリ名=URLスキーム=ユニバーサルリンク（ロゴ画像のリンク）</b> の形で入れてください。アプリ名・URLスキーム・ロゴは、なくてもOKです。</div>
  <div class="card kbd" style="padding:12px 14px;font-size:13px;line-height:1.8;margin-bottom:12px;color:var(--tx2)">YouTube=youtube://=https://www.youtube.com/<br>LINE=line://=https://line.me/（https://example.com/line.png）<br>NHK=https://www.nhk.or.jp/</div>
  <textarea class="inp kbd" id="bk" style="min-height:200px;font-size:14px;line-height:1.7" placeholder="1行に1アプリ" autocapitalize="off" spellcheck="false"></textarea>
  <div id="bp" style="margin:12px 0"></div><div style="display:flex;gap:10px"><button class="btn sub" style="flex:1" data-pv>${I('eye')}確認</button><button class="btn" style="flex:1" data-go>${I('plus')}まとめて入れる</button></div>`,{tall:true});
  const B=sh.body;const list=()=>$('#bk',B).value.split(/\n/).map(parseLine).filter(Boolean);
  const pv=()=>{const L=list();$('#bp',B).innerHTML=L.length?`<div class="group">${L.map(x=>x.err?`<div class="row"><span class="ri c">${I('x')}</span><span class="t"><b>${esc(x.line)}</b><small>読めませんでした</small></span></div>`:`<div class="row">${TH.iconHTML(Object.assign({web:true,id:'pv',name:x.name,url:x.url,icon:x.icon}),38)}<span class="t"><b>${esc(x.name)}</b><small class="kbd">${esc(x.scheme||'スキームなし')} → ${esc(x.url||'—')}</small></span></div>`).join('')}</div>`:''};
  let tm;$('#bk',B).addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(pv,400)});$('[data-pv]',B).addEventListener('click',pv);
  $('[data-go]',B).addEventListener('click',()=>{const L=list().filter(x=>!x.err&&x.url);if(!L.length){TH.toast('入れられるアプリがありません','info');return}
    L.forEach(x=>TH.installWeb({id:x.hit&&!x.icon?x.hit.id:'w_my'+TH.uid(),name:x.name,url:x.url,scheme:x.scheme,icon:x.icon||(x.hit?x.hit.icon:null)||null,color:'#1F2A44',cat:'mine',d:'まとめて入れたアプリ',mine:!x.hit||!!x.icon}));
    sh.close();TH.toast(`${L.length}このアプリを入れました`,'plus')})}
const FEAT=[['まず入れたい定番',['w_youtube','w_google','w_line','w_gmail','w_gmaps','w_amazon'],'linear-gradient(135deg,#1F2A44,#3B4D78)'],['動画と音楽',['w_youtube','w_netflix','w_tver','w_spotify','w_abema','w_prime'],'linear-gradient(135deg,#FF6B57,#FF9A7C)'],['勉強と仕事',['w_notion','w_gdocs','w_duolingo','w_canva','w_wikipedia','w_chatgpt'],'linear-gradient(135deg,#EFE8DC,#FFD6CC)']];
const host=u=>{try{return new URL(u).hostname}catch(e){return ''}};
function iconFor(a,size=64){return TH.iconHTML(Object.assign({web:true},a),size)}
TH.reg('store',{name:'アプリストア',icon:'store',color:'coral',
  open(el,ctx){let tab=ctx.arg&&ctx.arg.tab||'today',cat='all',q='';
    el.innerHTML=`<div class="main" id="stMain" style="flex:1"></div><div class="tabs">${[['today','おすすめ','star'],['find','さがす','search'],['add','自分で追加','plus'],['mine','入れたアプリ','apps']].map(([k,n,i])=>`<button data-t="${k}">${I(i)}${n}</button>`).join('')}</div>`;
    $$('[data-t]',el).forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.t;draw()}));
    const M=$('#stMain',el);
    function row(a){const inst=TH.isInstalled(a.id);return `<div class="row" data-a="${a.id}">${iconFor(a,54)}<span class="t"><b>${esc(a.name)}</b><small>${esc(a.d||host(a.url))}</small></span><button class="btn sm ${inst?'sub':''}" data-get="${a.id}">${inst?'開く':'入手'}</button></div>`}
    function wireRows(){$$('[data-get]',M).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const a=CATALOG.find(x=>x.id===b.dataset.get)||TH.webapps.find(x=>x.id===b.dataset.get);if(TH.isInstalled(a.id))TH.open(a.id);else get(a)}));$$('[data-a]',M).forEach(r=>r.addEventListener('click',()=>detail(r.dataset.a)))}
    function get(a){TH.installWeb({id:a.id,name:a.name,url:a.url,color:a.color||'#1F2A44',cat:a.cat,d:a.d});TH.toast(`「${esc(a.name)}」をホーム画面に追加しました`,'dl');draw()}
    function detail(id){const a=CATALOG.find(x=>x.id===id)||TH.webapps.find(x=>x.id===id);if(!a)return;const inst=TH.isInstalled(id);const w=TH.webapps.find(x=>x.id===id);
      const sh=TH.sheet(a.name,`<div style="display:flex;gap:18px;align-items:center;margin:6px 0 18px">${iconFor(w||a,96)}<div style="flex:1"><div style="font-size:22px;font-weight:700">${esc(a.name)}</div><div style="color:var(--tx2);margin:4px 0 10px">${esc(host(a.url))}</div>${inst?`<button class="btn" data-o>${I('link')}開く</button>`:`<button class="btn" data-g>${I('dl')}入手</button>`}</div></div>
        <div class="group"><div class="row"><span class="t"><b>せつめい</b><small style="white-space:normal">${esc(a.d||'自分で追加したアプリ')}</small></span></div><div class="row"><span class="t"><b>リンク</b><small class="kbd">${esc(a.url)}</small></span><button class="ib" data-c>${I('copy')}</button></div>${(a.scheme||(w&&w.scheme))?`<div class="row"><span class="t"><b>アプリで開く</b><small class="kbd">${esc(a.scheme||w.scheme)}　アプリが入っていればアプリが起動します</small></span></div>`:''}
        <div class="row"><span class="t"><b>開きかた</b><small style="white-space:normal">ユニバーサルリンクで開きます。iPadにアプリが入っていればアプリが、入っていなければSafariが開きます。</small></span></div></div>
        ${inst?`<div class="group"><button class="row" data-ed>${I('edit')}<span class="t"><b>名前・アイコンを変える</b></span>${I('chev','chev')}</button><button class="row" data-rm style="color:var(--coral)">${I('trash')}<span class="t"><b>削除</b></span></button></div>`:''}`);
      const b=sh.body;b.querySelector('[data-g]')&&b.querySelector('[data-g]').addEventListener('click',()=>{get(a);sh.close()});b.querySelector('[data-o]')&&b.querySelector('[data-o]').addEventListener('click',()=>{sh.close();TH.open(id)});
      b.querySelector('[data-c]').addEventListener('click',async()=>{await TH.copy(a.url);TH.toast('リンクをコピーしました')});
      b.querySelector('[data-rm]')&&b.querySelector('[data-rm]').addEventListener('click',async()=>{if(await TH.confirm(`「${esc(a.name)}」を削除しますか？`,'','削除',true)){TH.uninstall(id);sh.close();draw();TH.toast('削除しました','trash')}});
      b.querySelector('[data-ed]')&&b.querySelector('[data-ed]').addEventListener('click',()=>{sh.close();editForm(w)})}
    TH.storeDetail=detail;
    function editForm(w){const isNew=!w;let st=Object.assign({name:'',url:'https://',icon:null,color:'#1F2A44',scheme:''},w||{});
      const sh=TH.sheet(isNew?'アプリを追加':'アプリを編集',`<div style="display:flex;justify-content:center;margin:4px 0 18px" id="pv"></div>
        <div class="field"><label>名前</label><input class="inp" id="fn" value="${esc(st.name)}" placeholder="例：わたしのブログ"></div>
        <div class="field"><label>URL（ユニバーサルリンク）</label><input class="inp kbd" id="fu" value="${esc(st.url)}" inputmode="url" autocapitalize="off" placeholder="https://example.com/"></div>
        <div class="field"><label>アプリで開くURLスキーム（なくてもOK）</label><input class="inp kbd" id="fs" value="${esc(st.scheme||'')}" autocapitalize="off" placeholder="例：youtube://"></div>
        <div class="field"><label>アイコン</label><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn sub sm" data-ph>${I('photo')}写真をえらぶ</button><button class="btn sub sm" data-fv>${I('globe')}サイトのアイコン</button>
          ${['#1F2A44','#FF6B57','#2F9E7A'].map(c=>`<button class="btn sub sm" data-col="${c}"><span style="width:16px;height:16px;border-radius:50%;background:${c}"></span>文字</button>`).join('')}</div></div>
        <button class="btn" style="width:100%;margin-top:8px" data-save>${I(isNew?'plus':'check')}${isNew?'ホーム画面に追加':'保存'}</button>`,{tall:true});
      const b=sh.body;const pv=()=>{st.name=$('#fn',b).value;st.url=$('#fu',b).value;$('#pv',b).innerHTML=`<div style="display:flex;flex-direction:column;align-items:center;gap:8px">${TH.iconHTML(Object.assign({web:true},st,{name:st.name||'?'}),96)}<b>${esc(st.name||'名前')}</b></div>`};pv();
      $('#fn',b).addEventListener('input',pv);$('#fu',b).addEventListener('change',pv);
      b.querySelector('[data-ph]').addEventListener('click',async()=>{const [f]=await TH.pick('image/*');if(!f)return;st.icon=await squareIcon(f);pv()});
      b.querySelector('[data-fv]').addEventListener('click',()=>{st.icon=null;st.letter=false;pv()});
      b.querySelectorAll('[data-col]').forEach(x=>x.addEventListener('click',()=>{st.color=x.dataset.col;st.icon=letterIcon(st.name||'?',x.dataset.col);pv()}));
      b.querySelector('[data-save]').addEventListener('click',()=>{pv();let u=st.url.trim();if(!/^https?:\/\//.test(u))u='https://'+u.replace(/^\/+/,'');try{new URL(u)}catch(e){TH.toast('URLが正しくありません','info');return}if(!st.name.trim()){st.name=host(u).replace(/^www\./,'').split('.')[0]}
        let sc=$('#fs',b).value.trim();if(sc&&!/^[a-z][a-z0-9+.-]*:/i.test(sc))sc+='://';st.scheme=sc;if(isNew){TH.installWeb({id:'w_my'+TH.uid(),name:st.name.trim(),url:u,icon:st.icon,color:st.color,cat:'mine',d:'自分で追加したアプリ',mine:true,scheme:sc});TH.toast('ホーム画面に追加しました','dl')}
        else{Object.assign(w,{name:st.name.trim(),url:u,icon:st.icon,color:st.color,scheme:sc});const f=TH.ls.get('schfail',{});delete f[w.id];TH.ls.set('schfail',f);TH.saveWeb();TH.renderHome();TH.toast('保存しました')}sh.close();draw()})}
    function squareIcon(f){return new Promise(res=>{const img=new Image();const u=URL.createObjectURL(f);img.onload=()=>{const s=Math.min(img.width,img.height);const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,256,256);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.88))};img.src=u})}
    function letterIcon(t,col){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,col);g.addColorStop(1,col+'cc');x.fillStyle=g;x.fillRect(0,0,256,256);x.fillStyle='#fff';x.font='700 128px "Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t.slice(0,1),128,140);return c.toDataURL('image/png')}
    function draw(){$$('[data-t]',el).forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
      if(tab==='today'){const d=new Date();M.innerHTML=TH.head('おすすめ')+`<div class="body"><div style="color:var(--tx2);font-weight:700;margin:-6px 0 14px">${d.getMonth()+1}月${d.getDate()}日 ${TH.WD[d.getDay()]}曜日</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:18px">${FEAT.map(([t,ids,bg],i)=>`<div class="card" style="background:${bg};color:${i===2?'var(--navy)':'#fff'};padding:22px;min-height:220px;display:flex;flex-direction:column"><div style="font-size:13px;font-weight:700;opacity:.8">コレクション</div><div style="font-size:26px;font-weight:700;margin:4px 0 16px">${t}</div><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:auto">${ids.map(id=>{const a=CATALOG.find(x=>x.id===id);return `<button data-a2="${id}" style="display:flex;flex-direction:column;align-items:center;gap:6px;width:68px;color:inherit">${iconFor(a,56)}<span style="font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:68px">${esc(a.name)}</span></button>`}).join('')}</div></div>`).join('')}</div>
          <div class="gt">ランキング</div><div class="group">${CATALOG.slice(0,10).map(row).join('')}</div>
          <div class="card" style="padding:22px;display:flex;gap:18px;align-items:center;margin-top:10px"><span class="ri c" style="width:56px;height:56px;border-radius:16px">${I('plus')}</span><div style="flex:1"><b style="font-size:18px">好きなサイトをアプリにしよう</b><div style="color:var(--tx2);margin-top:4px">URLと写真を入れるだけで、ホーム画面にアイコンを置けます。</div></div><button class="btn" data-goadd>自分で追加</button></div></div>`;
        $$('[data-a2]',M).forEach(b=>b.addEventListener('click',()=>detail(b.dataset.a2)));$('[data-goadd]',M).addEventListener('click',()=>{tab='add';draw()})}
      if(tab==='find'){const list=CATALOG.filter(a=>(cat==='all'||a.cat===cat)&&(!q||(a.name+a.d+a.url).toLowerCase().includes(q.toLowerCase())));
        M.innerHTML=TH.head('さがす')+`<div class="body"><div class="search">${I('search')}<input id="sq" placeholder="アプリ名・サイトでさがす" value="${esc(q)}"></div><div class="chips">${CATS.map(([k,n,i])=>`<button class="chip ${cat===k?'on':''}" data-c="${k}">${I(i)}${n}</button>`).join('')}</div>
          <div class="group">${list.map(row).join('')||`<div class="empty">${I('search')}見つかりませんでした<button class="btn" data-goadd>自分で追加する</button></div>`}</div></div>`;
        const sq=$('#sq',M);sq.addEventListener('input',()=>{q=sq.value;const pos=sq.selectionStart;draw();const n=$('#sq',M);n.focus();n.setSelectionRange(pos,pos)});$$('[data-c]',M).forEach(b=>b.addEventListener('click',()=>{cat=b.dataset.c;draw()}));const ga=$('[data-goadd]',M);ga&&ga.addEventListener('click',()=>{tab='add';draw()})}
      if(tab==='add'){M.innerHTML=TH.head('自分で追加')+`<div class="body"><div class="card" style="padding:24px;max-width:640px"><div style="display:flex;gap:16px;align-items:center;margin-bottom:16px"><span class="ri c" style="width:56px;height:56px;border-radius:16px">${I('link')}</span><div><b style="font-size:19px">写真＋URLでアプリを入れる</b><div style="color:var(--tx2);margin-top:4px;line-height:1.6">ユニバーサルリンクに対応したサイト（YouTube・LINE・Instagram など）は、アイコンをタップすると入っているアプリで開きます。</div></div></div><button class="btn" data-new>${I('plus')}アプリを追加</button><button class="btn sub" data-bulk style="margin-left:8px">${I('list')}まとめて入れる</button></div>
          <div class="gt">自分で追加したアプリ</div><div class="group">${TH.webapps.filter(w=>w.mine).map(row).join('')||'<div class="row"><span class="t"><small>まだありません</small></span></div>'}</div></div>`;$('[data-new]',M).addEventListener('click',()=>editForm(null));$('[data-bulk]',M).addEventListener('click',()=>bulkAdd())}
      if(tab==='mine'){M.innerHTML=TH.head('入れたアプリ')+`<div class="body"><div class="gt">Webアプリ（${TH.webapps.length}）</div><div class="group">${TH.webapps.map(row).join('')||`<div class="empty">${I('apps')}まだ入れていません<button class="btn" data-gofind>さがしにいく</button></div>`}</div>
          <div class="gt">標準アプリ</div><div class="group">${Object.values(TH.apps).map(a=>`<button class="row" data-std="${a.id}">${TH.iconHTML(a,44)}<span class="t"><b>${esc(a.name)}</b><small>T-Homeに入っているアプリ</small></span><span class="btn sm sub">開く</span></button>`).join('')}</div></div>`;
        $$('[data-std]',M).forEach(b=>b.addEventListener('click',()=>TH.open(b.dataset.std)));const gf=$('[data-gofind]',M);gf&&gf.addEventListener('click',()=>{tab='find';draw()})}
      wireRows()}
    draw();if(ctx.arg&&ctx.arg.info)setTimeout(()=>detail(ctx.arg.info),300);
    this._el=el;},
  onArg(arg){if(arg.info&&TH.storeDetail)TH.storeDetail(arg.info);if(arg.tab){const b=document.querySelector(`.win [data-t="${arg.tab}"]`);b&&b.click()}}});
})();
