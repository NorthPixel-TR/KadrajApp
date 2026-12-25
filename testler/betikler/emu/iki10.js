/* Senaryo 10: açılış telefondaki profil kopyasıyla olur; başka cihazda değişen profil arkadan gelir, eski kopyayla üstüne yazılmaz; silinen hesap açık kalmaz. EMU=klasör node iki10.js */
const L = require('./lib.js');
(async () => {
  await L.temiz(); await L.kisi('ua', 'Ali', 'ali', { prefs: { theme: 'light', accent: 'cam', scale: 1, at: 1000 } }); await L.kisi('ub', 'Bora', 'bora'); const A = await L.ac('ua', { mail: 'ali@kadraj.test' }); let ok = 0, n = 0; const t = (x, m, d) => { n++; if (x) ok++; console.log((x ? 'ok   ' : 'HATA ') + m + (d === undefined ? '' : ' ' + JSON.stringify(d))) };
  const bekle = async (f, ms = 20000) => { const s = Date.now(); while (Date.now() - s < ms) { if (await A.p.evaluate(f).catch(() => 0)) return Date.now() - s + 1; await A.w(50) } return 0 };
  await A.w(3000); let p = await L.oku('profiles/ua');
  /* sunucu 1,5 sn geç yanıt verse de hemen açılır */
  const yavas = async r => { await new Promise(x => setTimeout(x, 1500)); r.continue().catch(() => 0) }; await A.p.route(/127\.0\.0\.1:8088/, yavas);
  await L.yaz('profiles/ua', { ...p, name: 'Ali Yeni', bio: 'tabletten', prefs: { theme: 'dark', accent: 'auto', scale: 1.1, at: 9e12 } }); await A.p.evaluate(() => { settings.prefsAt = 5e12; saveSettings() });
  await A.p.reload({ waitUntil: 'commit' }); let r = await bekle(() => typeof S !== 'undefined' && S.authed && me().name); t(r && r < 1500, 'sunucu yavaşken hemen açılır', r); t(await A.p.evaluate(() => me().name) === 'Ali', 'ilk an telefondaki kopya');
  t(await bekle(() => me().name === 'Ali Yeni' && me().bio === 'tabletten'), 'yeni ad arkadan gelir'); t(await bekle(() => settings.theme === 'dark' && settings.scale === 1.1), 'başka cihazda değişen tema gelir'); await A.w(6000); p = await L.oku('profiles/ua');
  t(p.name === 'Ali Yeni' && p.prefs.at === 9e12 && p.prefs.theme === 'dark', 'eski kopyayla sunucunun üstüne yazılmaz', p.prefs); t(!A.errors.length && !A.uyari.filter(x => /permission/i.test(x)).length, 'hata yok', [A.errors, A.uyari]);
  await A.p.unroute(/127\.0\.0\.1:8088/, yavas); await fetch('http://127.0.0.1:8088/v1/projects/demo-kadraj/databases/(default)/documents/profiles/ua', { method: 'DELETE', headers: { Authorization: 'Bearer owner' } });
  await A.p.reload({ waitUntil: 'commit' }); await A.w(5000); r = await A.p.evaluate(() => [!!S.authed, document.body.innerText.slice(0, 200)]); t(!r[0] && !!await A.p.$('.auth'), 'profili silinen hesap açılmaz', r);
  console.log(ok + '/' + n); await L.kapat(); process.exit(ok === n ? 0 : 1)
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1) });
