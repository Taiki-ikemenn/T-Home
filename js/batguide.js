/* 図つき：iPadの電池をショートカットで送る手順 */
(function(){
const {$,$$,esc}=TH;
const pill=(t,c='#3B7BF6')=>`<span class="scp" style="background:${c}1f;color:${c}">${t}</span>`;
const act=(ic,col,html,extra='')=>`<div class="sca ${extra}"><span class="sci" style="background:${col}">${I(ic)}</span><div class="sct">${html}</div></div>`;
const ring=(html,lab)=>`<span class="scr">${html}${lab?`<em>${lab}</em>`:''}</span>`;
const win=(title,body,right='')=>`<div class="scw"><div class="scb"><span class="dots"><i></i><i></i><i></i></span><b>${title}</b><span class="scbr">${right}</span></div><div class="scc">${body}</div></div>`;
const side=(q,items)=>`<div class="scs"><div class="scq">${I('search')}${q}</div>${items}</div>`;
TH.batGuide=()=>{const CP={u1:TH.batURL(['level']),u2:TH.batURL(['charging']),b1:'{"fields":{"level":{"integerValue":"LEVEL"}}}',b2:'{"fields":{"charging":{"booleanValue":true}}}',b3:'{"fields":{"charging":{"booleanValue":false}}}'};
  const cp=(k,l)=>`<button class="btn sm" data-cp="${k}">${I('copy')}${l}をコピー</button>`;
  const steps=[
   ['ショートカットアプリを開いて ＋','iPadの「ショートカット」アプリを開いて、右上の ＋ をタップします。新しいショートカットの編集画面になります。',
    win('ショートカット',`<div class="scgrid">${['#FF6B57','#2BA8D9','#2F9E7A','#E0A93B','#7A6FD6','#5D6B86'].map((c,i)=>`<div class="sctile" style="background:${c}"><small>ショートカット${i+1}</small></div>`).join('')}</div>`,ring(`<span class="scplus">${I('plus')}</span>`,'ここ'))],
   ['名前を「T-Home電池」にする','いちばん上の「名称未設定ショートカット」をタップ →「名称変更」で「T-Home電池」と入力します。（名前はなんでもOK。オートメーションでえらぶときに使います）',
    win(`${ring('名称未設定ショートカット ⌄','タップ')}`,`<div class="scmenu"><div>${I('edit')}名称変更</div><div>${I('star')}アイコンを選択</div><div>${I('info')}詳細</div></div><div class="scarrow">→</div><div class="scname">T-Home電池</div>`)],
   ['「バッテリー残量を取得」を追加','右側の「アクションを検索」に <b>バッテリー</b> と入力し、出てきた「バッテリー残量を取得」をタップ（または左にドラッグ）します。',
    `<div class="scsplit">${win('T-Home電池',act('bolt','#2F9E7A','バッテリー残量を取得'))}${side('バッテリー',`<div class="scres">${ring(act('bolt','#2F9E7A','バッテリー残量を取得','sm'),'タップ')}</div><div class="scres">${act('bolt','#2F9E7A','充電中かどうか','sm dim')}</div>`)}</div>`],
   ['「テキスト」を追加して本文を貼る','検索に <b>テキスト</b> と入力して「テキスト」を追加します。白い入力欄をタップして、下のボタンでコピーした本文を貼り付けます。',
    win('T-Home電池',act('bolt','#2F9E7A','バッテリー残量を取得')+`<div class="scline"></div>`+act('doc','#E0A93B',`<div class="scmono">{"fields":{"level":{"integerValue":"<span class="hl">LEVEL</span>"}}}</div>`)),cp('b1','本文（残量）')],
   ['LEVEL を「バッテリー残量」に変える','本文の中の <b>LEVEL</b> の5文字だけを消して、カーソルをそこに置いたまま、キーボードの上に出る「<b>バッテリー残量</b>」をタップします。青い「バッテリー残量」の丸が入ればOK。<b>" "（ダブルクォーテーション）は消さないでください。</b>',
    win('T-Home電池',act('doc','#E0A93B',`<div class="scmono">{"fields":{"level":{"integerValue":"${pill(I('bolt')+'バッテリー残量','#2F9E7A')}"}}}</div>`)+`<div class="sckb"><span>変数を選択</span>${ring(`<span class="scvar">${I('bolt')}バッテリー残量</span>`,'タップ')}<span>クリップボード</span></div>`)],
   ['「URLの内容を取得」を追加','検索に <b>URL</b> と入力して「URLの内容を取得」を追加します。追加すると URL のところに青い「テキスト」が自動で入るので、それをタップ →「消去」して、下のボタンでコピーしたURLを貼ります。',
    win('T-Home電池',act('globe','#3B7BF6',`${ring(pill('テキスト'),'消去してURLを貼る')}の内容を取得`)+`<div class="scarrow" style="text-align:left;margin-left:56px">↓</div>`+act('globe','#3B7BF6',`<span class="scmono sm">https://firestore.googleapis.com/…</span>の内容を取得`)),cp('u1','URL（残量）')],
   ['方法・ヘッダ・本文を設定','「URLの内容を取得」の右はしの <b>〉</b>（表示を増やす）をタップして開き、次のようにします。<br>・<b>方法</b>：GET → <b>PATCH</b><br>・<b>ヘッダ</b>：「新規ヘッダを追加」→ キー <b>Content-Type</b> ／ テキスト <b>application/json</b><br>・<b>本文を要求</b>：<b>ファイル</b> をえらぶ →「ファイル」に、テキストのアクションの「<b>テキスト</b>」をえらぶ',
    win('T-Home電池',`<div class="sca big"><span class="sci" style="background:#3B7BF6">${I('globe')}</span><div class="sct" style="flex:1"><div>${pill('https://firestore…')}の内容を取得 <span class="scchev">${ring('⌃','開く')}</span></div>
      <div class="scrow"><span>方法</span>${ring('<b class="scval">PATCH</b>')}</div><div class="scrow"><span>ヘッダ</span><span class="scval">1項目</span></div><div class="scrow sub"><span class="scbox">Content-Type</span><span class="scbox">application/json</span></div>
      <div class="scrow"><span>本文を要求</span><span class="scseg"><i>JSON</i><i>フォーム</i>${ring('<i class="on">ファイル</i>')}</span></div><div class="scrow"><span>ファイル</span>${pill('テキスト','#E0A93B')}</div></div></div>`),`<div class="scnote">Content-Type と application/json は、ここでコピーできます：</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm sub" data-cpt="Content-Type">${I('copy')}Content-Type</button><button class="btn sm sub" data-cpt="application/json">${I('copy')}application/json</button></div>`],
   ['完成！ためしに実行','右上の ▶（実行）をタップします。T-Homeにもどって、設定 →「ステータスバー」の「受信」を押し、いまの電池のパーセントが出たら成功です。',
    win('T-Home電池',act('bolt','#2F9E7A','バッテリー残量を取得')+act('doc','#E0A93B',`<span class="scmono sm">{"fields":{"level":{"integerValue":"${pill('バッテリー残量','#2F9E7A')}"}}}</span>`)+act('globe','#3B7BF6',`${pill('https://firestore…')}の内容を取得　方法 PATCH`),ring(`<span class="scplus">▶</span>`,'実行'))+`<div class="scok">${I('bolt')}<b>76%</b><span>ステータスバーに電池が出ます</span></div>`],
   ['自動で送る（オートメーション）','ショートカットアプリの下の「<b>オートメーション</b>」→ ＋（新規オートメーション）→「<b>バッテリー残量</b>」をえらび、「<b>50%を下回る</b>」などに設定。「<b>すぐに実行</b>」をえらんで「次へ」→「T-Home電池」をえらびます。80%・50%・20% のように何こか作ると、こまめに更新されます。',
    `<div class="scsplit">${win('新規オートメーション',`<div class="sclist">${['時刻','アラーム','アプリ','Wi-Fi',ring('<b>バッテリー残量</b>','えらぶ'),'充電器','集中モード'].map(x=>`<div>${x}</div>`).join('')}</div>`)}${win('バッテリー残量',`<div class="scslider"><i style="width:50%"></i><b>50%</b></div><div class="sclist"><div>50%と等しい</div><div>50%を上回る</div>${ring('<div>50%を下回る ✓</div>')}</div><div class="sclist"><div>確認後に実行</div>${ring('<div>すぐに実行 ✓</div>')}</div>`)}</div>`],
   ['充電マークも出す（なくてもOK）','オートメーション →「<b>充電器</b>」→「<b>接続されている</b>」→「すぐに実行」→「新規の空のオートメーション」。中に「URLの内容を取得」（URLは「URL（充電）」、方法 PATCH・ヘッダ・本文は 7 と同じで、テキストに「本文（充電中）」）と「ショートカットを実行：T-Home電池」を入れます。「<b>接続されていない</b>」も同じように作って、本文を「本文（充電なし）」にします。',
    win('充電器が接続されているとき',act('doc','#E0A93B',`<span class="scmono sm">{"fields":{"charging":{"booleanValue":true}}}</span>`)+act('globe','#3B7BF6',`${pill('URL（充電）')}の内容を取得　方法 PATCH`)+act('apps','#7A6FD6',`ショートカットを実行 ${pill('T-Home電池','#7A6FD6')}`)),`<div style="display:flex;gap:8px;flex-wrap:wrap">${cp('u2','URL（充電）')}${cp('b2','本文（充電中）')}${cp('b3','本文（充電なし）')}</div>`]
  ];
  const sh=TH.sheet('電池を表示する（図つき）',`<div class="bgi"><div class="bgtop">${I('bolt')}<div><b>iPadの電池をT-Homeに出す</b><small>「ショートカット」アプリで電池の残りを送ってもらいます。全部で10ステップ、5分くらいでできます。あなたのコード：<b class="kbd">${TH.batCode()}</b></small></div></div>
    ${steps.map(([t,d,fig,extra],i)=>`<div class="bgs"><div class="bgn">${i+1}</div><div class="bgb"><b class="bgt">${t}</b><p>${d}</p><div class="bgf">${fig}</div>${extra?`<div class="bgx">${extra}</div>`:''}</div></div>`).join('')}
    <div class="bgs"><div class="bgn">?</div><div class="bgb"><b class="bgt">うまくいかないとき</b><p>・「受信」で「まだ送られていません」→ URL が「URL（残量）」になっているか、方法が PATCH か確認<br>・本文の " " を消してしまっていないか確認<br>・オートメーションの「すぐに実行」がオンか確認<br>・iPadのリアルタイムではなく、オートメーションが動いたときの値が出ます</p></div></div></div>`,{tall:true});
  $$('[data-cp]',sh.body).forEach(b=>b.addEventListener('click',async()=>{await TH.copy(CP[b.dataset.cp]);TH.toast('コピーしました','copy')}));
  $$('[data-cpt]',sh.body).forEach(b=>b.addEventListener('click',async()=>{await TH.copy(b.dataset.cpt);TH.toast('コピーしました','copy')}));
  return sh};
})();
