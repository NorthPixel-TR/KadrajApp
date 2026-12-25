/* Senaryo 11: hesap değiştirme sunucu yavaşken ya da yanıtsızken beklemez. EMU=klasör node iki11.js */
const L = require('./lib.js');
(async () => {
  await L.temiz(); await L.kisi('ua', 'Ali', 'ali'); await L.kisi('ub', 'Banu', 'banu'); await L.kisi('uc', 'Cem', 'cem'); const A = await L.ac('ua', { mail: 'ali@kadraj.test' }), C = await L.ac('uc', { mail: 'cem@kadraj.test' }); let ok = 0, n = 0; const t = (x, m, d) => { n++; if (x) ok++; console.log((x ? 'ok   ' : 'HATA ') + m + (d === undefined ? '' : ' ' + JSON.stringify(d))) };
  const bekle = async (X, f, ms = 20000) => { const s = Date.now(); while (Date.now() - s < ms) { if (await X.p.evaluate(f).catch(() => 0)) return Date.now() - s + 1; await X.w(50) } return 0 };
  await A.w(1500); await A.p.evaluate(() => accAdd()); await bekle(A, () => document.querySelector('.auth')); await A.p.evaluate(() => FB.A.signInWithEmailAndPassword(FB.auth, 'banu@kadraj.test', 'deneme123')); await bekle(A, () => S.authed && S.uid === 'ub'); await A.w(3000);
  const gec = async (un, uid) => { const s = Date.now(); await A.p.evaluate(un => { const r = accData().list.find(x => x.un === un); accSwitch(r.a) }, un); const r = await bekle(A, `S.authed && S.uid === '${uid}' && me().username === '${un}'`, 25000); return r && Date.now() - s };
  let r = await gec('ali', 'ua'); await A.w(2500); t(r, 'iyi internette geçiş', r); r = await gec('banu', 'ub'); await A.w(2500); t(r, 'geri geçiş', r);
  /* asılı kalan istekler ağ gelince yollanır (TCP yeniden gönderir) */ const ASILI = [], OLU = r => { ASILI.push(r) }, RX = /127\.0\.0\.1:(8088|9099)/; await A.p.route(RX, OLU); r = await gec('ali', 'ua'); t(r && r < 4000, 'yanıtsız internette geçiş', r); await A.p.evaluate(() => { sendMessage('u:uc', { text: 'aliden' }) }); await A.w(1500);
  await A.p.unroute(RX, OLU); for (const r of ASILI) r.continue().catch(() => 0); r = await bekle(C, () => Object.values(S.chats).some(c => c.last && c.last.text === 'aliden' && c.last.from === 'ua'), 75000); t(r, 'mesaj doğru hesaptan gider', r || await A.p.evaluate(() => [S.uid, FB.auth.currentUser.uid, S.route, (S.msgs || []).length, LS.get('kadraj_ob_ua', null), Object.keys(S.chats)])); t(!A.errors.length, 'hata yok', A.errors);
  console.log(ok + '/' + n); await L.kapat(); process.exit(ok === n ? 0 : 1)
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1) });
