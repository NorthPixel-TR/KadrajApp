/* Senaryo 9: internet bağlı görünür ama sunucu yanıt vermez (zayıf Wi-Fi). Açılış kısa sürer, eldeki veri görünür, yazılan mesaj bağlantı gelince gider. EMU=klasör node iki9.js */
const L = require('./lib.js');
(async () => {
  await L.temiz(); await L.kisi('ua', 'Ali', 'ali'); await L.kisi('ub', 'Bora', 'bora'); const A = await L.ac('ua', { mail: 'ali@kadraj.test' }), B = await L.ac('ub', { mail: 'bora@kadraj.test' }); let ok = 0, n = 0; const t = (x, m, d) => { n++; if (x) ok++; console.log((x ? 'ok   ' : 'HATA ') + m + (d === undefined ? '' : ' ' + JSON.stringify(d))) };
  const bekle = async (X, f, arg, ms = 15000) => { const s = Date.now(); while (Date.now() - s < ms) { if (await X.p.evaluate(f, arg).catch(() => 0)) return Date.now() - s; await X.w(150) } return 0 };
  await A.p.evaluate(async () => { await sendMessage('u:ub', { text: 'ilk mesaj' }) }); await bekle(B, () => Object.values(S.chats).some(c => c.last && c.last.text === 'ilk mesaj')); await A.w(1500);
  await A.p.evaluate(() => openChat('u:ub')); await A.w(1500); const RX = /127\.0\.0\.1:(8088|9099)/, OLU = () => { }; await A.p.route(RX, OLU);
  const s = Date.now(); await A.p.reload({ waitUntil: 'commit' }); const r = await bekle(A, () => typeof S !== 'undefined' && S.authed && S.uid === 'ua', null, 45000); t(r && r < 11000, 'yanıtsız internette açılış', Date.now() - s);
  await A.p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; acForce = () => { }; closeAll() }); t(await bekle(A, () => Object.keys(S.chats).length && S.profiles.ub, null, 14000), 'sohbetler ve kişiler telefondan gelir');
  await A.p.evaluate(() => openChat('u:ub')); t(await bekle(A, () => (S.msgs || []).some(m => m.text === 'ilk mesaj'), null, 14000), 'eski mesajlar görünür');
  await A.p.evaluate(() => { window._g = sendMessage('u:ub', { text: 'zayıf ağdan' }) }); t(await bekle(A, () => /zayıf ağdan/.test(document.querySelector('#msgs').textContent)), 'yazılan mesaj ekranda'); await A.w(6000); t(!await B.p.evaluate(() => Object.values(S.chats).some(c => c.last && c.last.text === 'zayıf ağdan')), 'henüz gitmedi');
  await A.p.unroute(RX, OLU); const g = await bekle(B, () => Object.values(S.chats).some(c => c.last && c.last.text === 'zayıf ağdan'), null, 75000); t(g, 'bağlantı gelince karşıya ulaşır', g); t(await A.p.evaluate(() => !!FB.auth.currentUser && FB.auth.currentUser.uid === 'ua' && !document.querySelector('.auth')), 'oturum açık kaldı'); t(!A.errors.length, 'sayfa hatası yok', A.errors);
  console.log(ok + '/' + n); await L.kapat(); process.exit(ok === n ? 0 : 1)
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1) });
