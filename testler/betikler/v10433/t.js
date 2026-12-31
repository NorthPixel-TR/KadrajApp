// 10.4.33 Seçilebilen taş takımları: Turnuva, Cburnett (10.7.1'de Merida kalktı: v10701)
// kullanım: node t.js <genişlik> [dark] [klasik]
const W = +process.argv[2] || 600, DARK = process.argv.includes('dark'), UI = process.argv.includes('klasik') ? 'klasik' : 'vizor', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 900, { dark: DARK, ui: UI }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK   ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), G = process.env.SHOT;
  const cek = ad => G && p.screenshot({ path: `${G}/${ad}${W}${DARK ? 'k' : ''}.png` });
  await ev(() => { document.querySelector('#webGate')?.remove(); achCheck = () => { }; closeAll(); settings.accent = 'cam'; applyAccent() });
  t(await ev(() => Object.keys(PSETS).join() === 'yumusak,cburnett,maestro' && chPsKey() === 'yumusak'), 'üç takım var, eski seçim (Turnuva) duruyor');
  t(await ev(async () => (await Promise.all(['cburnett','maestro'].flatMap(k => Object.values(PSETS[k].img)).map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); i.src = u })))).filter(Boolean).length) === 24, '24 taş resminin hepsi açılıyor');
  await ev(() => go('settings')); await w(700); await p.click('#main :text-is("Uygulama")'); await w(600);
  t(await ev(() => { const a = [...document.querySelectorAll('#main [data-act="chps"]')]; if (a.length !== 3) return false; a[0].scrollIntoView({ block: 'center' }); return a.every(x => { const r = x.getBoundingClientRect(); return r.width > 60 && r.right <= innerWidth && x.scrollWidth <= x.clientWidth + 1 }) }), 'Ayarlar: üç düğme de sığıyor'); await w(300); await cek('ayar');
  await p.click('#main [data-act="chps"][data-v="cburnett"]'); t(await ev(() => settings.pieces === 'cburnett' && LS.get('kadraj_settings').pieces === 'cburnett' && document.querySelector('#chPsCss').textContent.includes('taslar/cburnett')), 'Cburnett seçildi ve kaydedildi');
  await ev(() => { chNew('bot', { my: 0 }); go('chessgame') }); await w(1200);
  const resim = k => ev(k => { const a = [...document.querySelectorAll('#cBoard img')].filter(i => i.getAttribute('src').includes('taslar/' + k)); return a.length >= 32 && a.every(i => i.complete && i.naturalWidth && i.getBoundingClientRect().width > 25) }, k);
  t(await resim('cburnett'), 'tahtada Cburnett taşları'); await cek('cburnett');
  await ev(() => { ACT.chps(null, { v: 'maestro' }); chDraw && chDraw(true) }); await w(700); t(await resim('maestro') && await ev(() => chLi()), 'tahtada Maestro, Lichess hareketi ve sesleriyle'); await cek('maestro');
  await ev(() => chMenu()); await w(500); t(await ev(() => document.querySelectorAll('#overlay [data-act="chps"]').length === 3), 'oyun menüsünde üç takım'); await cek('menu');
  t(await ev(async () => { const c = document.createElement('canvas'); c.width = c.height = 90; const i = await loadImg(chPimg(5)); const x = c.getContext('2d'); x.drawImage(i, 0, 0, 90, 90); return x.getImageData(0, 0, 90, 90).data.some(v => v) }), 'paylaşma resmine de çizilebiliyor');
  for (const k of ['cburnett', 'maestro', 'yumusak']) { await ev(k => { settings.pieces = k; saveSettings() }, k); await p.reload(); await w(1500); t(await ev(k => settings.pieces === k && chPsKey() === k && LS.get('kadraj_settings').pieces === k, k), 'kapatıp açınca kalıyor: ' + k) }
  t(await ev(() => /Maestro/.test(APP_GUIDE)), 'Rota biliyor'); t(!errors.length, 'hata yok ' + errors.slice(0, 3).join(' | '));
  console.log(`${ok}/${n}`); await b.close(); process.exit(ok === n ? 0 : 1)
})();
