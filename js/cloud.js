/* T-Home cloud: たいアカウント (Firebase tai-account) で、デバイス間のデータ共有 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, setPersistence, browserLocalPersistence, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, onSnapshot, collection, getDocs, query, where, orderBy, limit } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyDNKPM8KCe6RGWuaQOUDorBtjCD3IGoe1E",
  authDomain: "tai-account.firebaseapp.com",
  projectId: "tai-account",
  storageBucket: "tai-account.firebasestorage.app",
  messagingSenderId: "579819210756",
  appId: "1:579819210756:web:7eba19a9d4c2ac7697cd51"
}, "thome");
const auth = getAuth(app), db = getFirestore(app);
const TH = window.TH;

/* this device */
function guessName() { const u = navigator.userAgent; if (/iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'iPad'; if (/iPhone/.test(u)) return 'iPhone'; if (/Android/.test(u)) return /Mobile/.test(u) ? 'Androidスマホ' : 'Androidタブレット'; if (/Windows/.test(u)) return 'Windows PC'; if (/Mac/.test(u)) return 'Mac'; return 'このデバイス'; }
function kind() { const n = guessName(); return /iPad|タブレット/.test(n) ? 'tablet' : /iPhone|スマホ/.test(n) ? 'phone' : 'pc'; }
let dev = TH.ls.get('device', null); if (!dev) { dev = { id: 'd_' + TH.uid() + TH.uid(), name: guessName() }; TH.ls.set('device', dev); }

/* what is shared */
const LS_KEYS = ['layout', 'webapps', 'rlists', 'wxcities', 'vault', 'notifs'];
const STORES = ['contacts', 'reminders', 'places'];
const LOCAL_SET = ['pin', 'lock', 'autolock', 'startApp', 'wake', 'standby', 'focus', 'ic', 'cols', 'fz'];
let user = null, applying = false, dirty = new Set(), pushT = null, unsubs = [], lastPush = {};
const sync = () => TH.ls.get('cloudsync', { on: true, settings: true, home: true, data: true });

/* watch local writes */
const lsSet = TH.ls.set; TH.ls.set = (k, v) => { lsSet(k, v); if (applying || !user) return; if (k === 'settings' || LS_KEYS.includes(k)) mark('main'); };
['put', 'del', 'clear'].forEach(fn => { const o = TH.db[fn]; TH.db[fn] = async (s, ...a) => { const r = await o(s, ...a); if (!applying && user && STORES.includes(s)) mark(s); return r; }; });
function mark(k) { if (!sync().on) return; dirty.add(k); clearTimeout(pushT); pushT = setTimeout(push, 2000); setIcon('up'); }

const base = () => `thome/${user.uid}`;
function packMain() { const sy = sync(); const ls = {}; if (sy.home) ['layout', 'webapps'].forEach(k => ls[k] = TH.ls.get(k, null)); if (sy.data) ['rlists', 'wxcities', 'vault', 'notifs'].forEach(k => ls[k] = TH.ls.get(k, null));
  const settings = {}; if (sy.settings) for (const k in TH.set) if (!LOCAL_SET.includes(k)) settings[k] = TH.set[k];
  return { ls: JSON.stringify(ls), settings: JSON.stringify(settings), updated: Date.now(), by: dev.id }; }
async function packStore(s) { let items = await TH.db.all(s); if (s === 'contacts') items = items.map(c => c.photo && c.photo.length > 90000 ? Object.assign({}, c, { photo: '' }) : c); return { items: JSON.stringify(items), updated: Date.now(), by: dev.id }; }
async function push() { if (!user || !navigator.onLine) return; const ks = [...dirty]; dirty.clear();
  try { for (const k of ks) { if (k === 'main') { const d = packMain(); lastPush.main = d.updated; await setDoc(doc(db, base()), d, { merge: true }); }
      else if (sync().data) { const d = await packStore(k); lastPush[k] = d.updated; await setDoc(doc(db, base(), 'stores', k), d); } }
    beat(); setIcon('ok'); } catch (e) { ks.forEach(k => dirty.add(k)); setIcon('err'); console.warn('push', e); } }
async function pushAll() { dirty.add('main'); STORES.forEach(s => dirty.add(s)); await push(); }

async function applyMain(d) { if (!d) return; applying = true; try { const sy = sync();
    if (d.ls) { const ls = JSON.parse(d.ls); for (const k in ls) if (ls[k] != null) lsSet(k, ls[k]); }
    if (d.settings && sy.settings) { const st = JSON.parse(d.settings); for (const k in st) if (!LOCAL_SET.includes(k) && !(k === 'wall' && st[k] === 'photo')) TH.set[k] = st[k]; lsSet('settings', TH.set); }
    TH.webapps = TH.ls.get('webapps', []); TH.applySet && TH.applySet(); TH.reloadLayout && TH.reloadLayout(); TH.renderHome && TH.renderHome(); TH.notifs = TH.ls.get('notifs', []); }
  finally { applying = false; } }
async function applyStore(s, d) { if (!d || !d.items || !sync().data) return; applying = true; try { const items = JSON.parse(d.items); const ids = new Set(items.map(x => x.id));
    const local = await TH.db.all(s); for (const x of local) if (!ids.has(x.id)) { if (s === 'contacts' && x.photo) continue; await TH.db.del(s, x.id); }
    for (const x of items) { if (s === 'contacts' && !x.photo) { const o = local.find(y => y.id === x.id); if (o && o.photo) x.photo = o.photo; } await TH.db.put(s, x); }
    TH.updateWidgets && TH.updateWidgets(); } finally { applying = false; } }

function listen() { unsubs.forEach(u => u()); unsubs = [];
  unsubs.push(onSnapshot(doc(db, base()), sn => { const d = sn.data(); if (!d || d.by === dev.id) return; applyMain(d); (TH.ntOn && TH.ntOn('cloud') && Date.now() - (window._cn || 0) > 600000 ? (window._cn = Date.now(), TH.notify('アカウント連携', 'ほかのデバイスの変更を反映しました', 'cloud')) : TH.toast('ほかのデバイスの変更を反映しました', 'cloud', 1600)); }));
  STORES.forEach(s => unsubs.push(onSnapshot(doc(db, base(), 'stores', s), sn => { const d = sn.data(); if (!d || d.by === dev.id) return; applyStore(s, d); }))); }

async function beat() { if (!user) return; try { await setDoc(doc(db, base(), 'devices', dev.id), { name: dev.name, kind: kind(), ua: navigator.userAgent.slice(0, 160), last: Date.now(), ver: TH.ver, standalone: !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches) }, { merge: true }); } catch (e) {} }
let iconState = 'ok'; function setIcon(s) { iconState = s; }

async function linkFlow() { /* first link on this device: choose which data wins */
  const main = await getDoc(doc(db, base()));
  if (main.exists()) { const sh = TH.sheet('データの共有', `<p style="line-height:1.8;margin:0 0 16px">このアカウントには、ほかのデバイスのT-Homeのデータがあります。どちらを使いますか？</p>
      <button class="btn" style="width:100%;margin-bottom:10px" data-c="cloud">${I('cloud')}アカウントのデータを使う</button><button class="btn sub" style="width:100%" data-c="local">${I('upload')}このデバイスのデータで上書き</button>
      <div class="gt">写真・ファイル・ボイスメモは容量が大きいので、それぞれのデバイスに保存されます。</div>`);
    const c = await new Promise(r => { sh.body.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { sh.close(); r(b.dataset.c); })); });
    if (c === 'cloud') { await applyMain(main.data()); for (const s of STORES) { const d = await getDoc(doc(db, base(), 'stores', s)); if (d.exists()) await applyStore(s, d.data()); } TH.toast('アカウントのデータを読み込みました', 'cloud'); }
    else { await pushAll(); TH.toast('このデバイスのデータを保存しました', 'cloud'); } }
  else { await pushAll(); TH.toast('アカウントにデータを保存しました', 'cloud'); }
  TH.ls.set('cloudlinked', user.uid); }

/* LINE（nicehome+ リンク＝Androidタブレットの中継）を受け取って通知 */
let lineUnsub = null; TH.lineState = 'off';
async function lineListen() { if (lineUnsub) { lineUnsub(); lineUnsub = null; } if (!user) return;
  try { const q = await getDocs(query(collection(db, 'lineRelay'), where('owner', '==', user.uid)));
    if (q.empty) { TH.lineState = 'nocode'; return; } const codes = q.docs.map(d => d.id); TH.lineState = 'on'; TH.lineCode = codes[0];
    const subs = codes.map(code => onSnapshot(query(collection(db, 'lineRelay', code, 'msgs'), orderBy('at', 'desc'), limit(15)), sn => {
      const last = TH.ls.get('line_last', 0); let mx = last; const tms = x => x && x.toMillis ? x.toMillis() : +x || 0;
      sn.docs.map(d => d.data()).sort((a, b) => tms(a.at) - tms(b.at)).forEach(m => { const t = tms(m.at); if (t <= last) return; if (t > mx) mx = t;
        if (last && (!TH.ntOn || TH.ntOn('line'))) TH.notify(m.chat || 'LINE', `${m.sender && m.sender !== m.chat ? m.sender + '：' : ''}${m.text || ''}`, 'msg', null, 'line://'); });
      if (mx > last) TH.ls.set('line_last', mx); }, () => { TH.lineState = 'err'; }));
    lineUnsub = () => subs.forEach(u => u()); } catch (e) { TH.lineState = 'err'; } }
TH.cloud = {
  get user() { return user; }, get device() { return dev; }, get state() { return iconState; },
  async signIn(email, pass) { await signInWithEmailAndPassword(auth, email.trim(), pass); },
  async google() { const pv = new GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' }); await signInWithPopup(auth, pv); },
  async signOut() { unsubs.forEach(u => u()); unsubs = []; try { await deleteDoc(doc(db, base(), 'devices', dev.id)); } catch (e) {} TH.ls.set('cloudlinked', null); await signOut(auth); },
  async rename(name, id = dev.id) { if (id === dev.id) { dev.name = name; TH.ls.set('device', dev); } if (user) await setDoc(doc(db, base(), 'devices', id), { name }, { merge: true }); },
  async devices() { if (!user) return []; const q = await getDocs(collection(db, base(), 'devices')); return q.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.last || 0) - (a.last || 0)); },
  async removeDevice(id) { await deleteDoc(doc(db, base(), 'devices', id)); },
  syncNow: pushAll,
  async pullNow() { const m = await getDoc(doc(db, base())); if (m.exists()) await applyMain(m.data()); for (const s of STORES) { const d = await getDoc(doc(db, base(), 'stores', s)); if (d.exists()) await applyStore(s, d.data()); } },
  sync, setSync(o) { TH.ls.set('cloudsync', Object.assign(sync(), o)); },
  onChange: null
};
setPersistence(auth, browserLocalPersistence).catch(() => {});
onAuthStateChanged(auth, async u => { const was = user; user = u || null;
  if (user) { if (TH.ls.get('cloudlinked', null) !== user.uid) await linkFlow(); listen(); beat(); lineListen(); }
  else { unsubs.forEach(x => x()); unsubs = []; }
  TH.status && TH.status(); TH.cloud.onChange && TH.cloud.onChange(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); else if (dirty.size) push(); });
setInterval(beat, 5 * 60e3);
