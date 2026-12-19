/* T-Home version history + update check. When releasing: bump TH.ver in core.js, add an entry here, update version.json */
(function(){
const {$,$$,esc}=TH;
TH.CHANGELOG=[
 {v:'1.9.0',d:'2026-12-19',t:'リマインダーが便利に',items:['くり返し（毎日・平日・毎週・毎月・毎年）。完了すると次の日時に自動で進みます','チェックリスト（買いものメモなど）。「、」で区切ってまとめて追加できます','ファイルをつける（新しく入れる／ファイルアプリから選ぶ）。タップで開けます']},
 {v:'1.8.0',d:'2026-12-19',t:'LINEとリモコン',items:['nicehome+ リンク（Androidタブレットの中継）からLINEの通知を受け取るように。通知を押すとLINEアプリが開きます','標準アプリ「リモコン」を追加（Nature Remo のエアコン・テレビ・あかり・登録したボタン、室温と湿度）']},
 {v:'1.7.0',d:'2026-12-19',t:'通知がふえました',items:['雨のお知らせ・電池が少ない・誕生日（当日と前日）・カウントダウンの前日と当日','使いすぎ（スクリーンタイムの目安）・毎日決まった時間のお知らせ','アップデート・アカウント連携の変更・ストレージが少ない','設定 →「通知」で1つずつオンオフできます']},
 {v:'1.6.3',d:'2026-12-19',t:'長押しの修正',items:['アイコンを長押ししたときにiPadの写真メニュー（共有・写真に保存など）が出ないように']},
 {v:'1.6.2',d:'2026-12-19',t:'まとめて入れるの書き方',items:['「アプリ名=URLスキーム=ユニバーサルリンク（ロゴ画像のリンク）」の形で書けるように']},
 {v:'1.6.1',d:'2026-12-19',t:'コントロールセンターにスタンバイ',items:['コントロールセンターの「集中モード」を「スタンバイ」ボタンに入れ替え（集中モードは設定 →「通知」から）']},
 {v:'1.6.0',d:'2026-12-19',t:'まとめて入れる',items:['アプリストア →「自分で追加」に「まとめて入れる」ボタン','1行1アプリで「URLスキーム=ユニバーサルリンク（ロゴ）」と書くと、まとめてアプリを入れられる','入れる前に確認画面で名前・スキーム・アイコンが見られる']},
 {v:'1.5.2',d:'2026-12-18',t:'電池の図つき手順',items:['iPadの電池をショートカットで送る手順を、画面の図つきで説明','設定 →「ステータスバー」とヘルプの「iPadの電池を表示する」から見られます','手順の中でURLや本文をそのままコピーできるように']},
 {v:'1.5.1',d:'2026-12-18',t:'すき間なく並べる',items:['ページのとちゅうに空きがあるとき、次のページのアプリで自動でうめるように','設定 →「ホーム画面」に「アプリを詰めて並べる」を追加','ドラッグしたアプリを、ページの空いているところの最後に置けるように']},
 {v:'1.5.0',d:'2026-12-18',t:'バージョンとアップデートログ',items:['設定 →「T-Homeについて」にバージョンとアップデートログを表示','アップデートしたとき「新しくなったこと」をお知らせ','「アップデートを確認」で新しいバージョンをすぐ読み込めるように']},
 {v:'1.4.0',d:'2026-12-18',t:'ウィジェットとアプリで開く',items:['1ページ目にアプリが3段入るように（足りないときはアイコンを少し小さく）','ウィジェットを16種類に（カレンダー・タイマー・メモ・世界時計・写真など）','ウィジェットの追加・削除・移動・編集','標準アプリをホーム画面から取り除けるように（アプリ一覧から開けます）','URLスキームで、入っているアプリを直接ひらくように（YouTube・LINE など約50）']},
 {v:'1.3.2',d:'2026-12-18',t:'ヘルプの追加',items:['ヘルプに「iPadの電池を表示する」「iPadのステータスバーを消す」を追加','コントロールセンターの「全画面」を改善','ステータスバーの時刻を消せるように']},
 {v:'1.3.1',d:'2026-12-18',t:'アプリの中でもステータスバー',items:['標準アプリを開いているときもステータスバーを表示','明るいアプリ・暗いアプリで文字の色を自動で変更']},
 {v:'1.3.0',d:'2026-12-18',t:'ストレージとバックアップ',items:['「データとバックアップ」を「ストレージとバックアップ」に','何にどれだけ容量を使っているかをグラフと%で表示','ロック画面の後ろが透けて見えるバグを修正']},
 {v:'1.2.3',d:'2026-12-18',t:'見やすさの修正',items:['明るい壁紙でもステータスバーが読めるように','画面の下にすき間ができる問題の修正','古い版が残りにくいように']},
 {v:'1.2.2',d:'2026-12-18',t:'ウィジェットの大きさ',items:['画面が低いときウィジェットを小さくして、アプリを2段入れるように','ウィジェットの大きさ（自動・小・大）の設定']},
 {v:'1.2.1',d:'2026-12-18',t:'iPadの電池',items:['ショートカットからiPadの電池を受け取って、ステータスバーに表示']},
 {v:'1.2.0',d:'2026-12-18',t:'アカウント連携と新しい機能',items:['たいアカウントで連携して、デバイス間でデータを共有（デバイスの名前も変更可）','上から下にスワイプで、A〜Z・あ〜ん順のアプリ一覧','最近のアプリ5つまで画面を残して、続きから使えるアプリ切り替え','ステータスバーに天気・予定・タイマー・電池などを表示','コントロールセンター・通知センター・スタンバイ（置き時計）・スクリーンタイム']},
 {v:'1.1.0',d:'2026-12-18',t:'設定とアクセントカラー',items:['アクセントカラーを12色＋好きな色から選べるように','一般・サウンド・アプリ・アクセシビリティ・プライバシーなど設定項目を追加']},
 {v:'1.0.0',d:'2026-12-18',t:'T-Home 誕生',items:['iPadのブラウザで使うランチャー本体','アプリストアからアプリを入れる／写真＋URLで自分で追加','標準アプリ13こ（アルバム・カメラ・連絡先・リマインダー・ファイル・パスワード・翻訳・ボイスメモ・マップ・天気・アプリストア・ヘルプ・設定）']}
];
const fmtD=d=>{const x=new Date(d+'T00:00:00');return `${x.getFullYear()}年${x.getMonth()+1}月${x.getDate()}日`};
TH.logHTML=(list=TH.CHANGELOG)=>list.map((c,i)=>`<div class="lg ${i===0?'now':''}"><div class="lgh"><b class="lgv">${c.v}</b>${c.v===TH.ver?'<span class="lgb">いまのバージョン</span>':''}<small>${fmtD(c.d)}</small></div><div class="lgt">${esc(c.t)}</div><ul>${c.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
TH.showLog=()=>TH.sheet('アップデートログ',`<div class="lgw">${TH.logHTML()}</div>`,{tall:true});
TH.whatsNew=()=>{const last=TH.ls.get('lastver',null)||(localStorage.getItem('th_settings')||localStorage.getItem('th_layout')?'1.4.0':null);TH.ls.set('lastver',TH.ver);if(!last||last===TH.ver)return;
  const cmp=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]-y[i]}return 0};
  const news=TH.CHANGELOG.filter(c=>cmp(c.v,last)>0&&cmp(c.v,TH.ver)<=0);if(!news.length)return;
  setTimeout(()=>{const sh=TH.sheet(`T-Home ${TH.ver} になりました`,`<div style="display:flex;align-items:center;gap:14px;margin-bottom:14px"><img src="img/icon-180.png" style="width:56px;height:56px;border-radius:14px"><div><b style="font-size:18px">新しくなったこと</b><div style="color:var(--tx2);font-size:14px">${esc(last)} → ${esc(TH.ver)}</div></div></div><div class="lgw">${TH.logHTML(news)}</div><button class="btn" style="width:100%;margin-top:8px" data-ok>OK</button>`,{tall:news.length>1});sh.body.querySelector('[data-ok]').addEventListener('click',()=>sh.close())},1200)};
/* update check */
let checking=false;
TH.checkUpdate=async(manual)=>{if(checking)return;checking=true;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});const j=await r.json();
    if(j.ver&&j.ver!==TH.ver){TH.newVer=j.ver;if(TH.ntOn&&TH.ntOn('upd')){const f=TH.ls.get('nflags',{});if(f.p_upd!==j.ver){f.p_upd=j.ver;TH.ls.set('nflags',f);TH.notify('アップデートがあります',`T-Home ${j.ver} が使えます`,'refresh')}}if(await TH.confirm(`新しいバージョン ${esc(j.ver)} があります`,`いまは ${esc(TH.ver)} です。読み込みなおすと新しくなります。`,'アップデート'))TH.applyUpdate()}
    else if(manual)TH.toast(`最新です（${TH.ver}）`,'check')}catch(e){if(manual)TH.toast('確認できませんでした（インターネットを確認）','info')}checking=false};
TH.applyUpdate=async()=>{TH.toast('アップデートしています…','refresh',4000);try{const rg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(rg){await rg.update().catch(()=>{});rg.waiting&&rg.waiting.postMessage('skip')}const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch(e){}setTimeout(()=>location.reload(),600)};
let lastChk=0;document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastChk>20*60e3){lastChk=Date.now();TH.checkUpdate(false)}});
setTimeout(()=>{lastChk=Date.now();TH.checkUpdate(false);TH.whatsNew()},2500);
})();
