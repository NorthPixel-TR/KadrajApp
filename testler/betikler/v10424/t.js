/* 10.4.24 eski telefon uygulamasında güncelleme ekranı (eklenti taklit). t.js <genişlik> [dark] [klasik]; RES=klasör resim çeker. */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 390, D = process.argv.includes('dark'), K = process.argv.includes('klasik'), RES = process.env.RES;
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, W < 500 ? 780 : 960, { dark: D, ui: K ? 'klasik' : 'vizor' }); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent(); window.SR = 20; window.GU = [];
    window.Capacitor = { isNativePlatform: () => true, Plugins: { KadrajGaleri: { async surum() { return { surum: SR, paket: 'io.x.kadrajapp' } }, async guncelle(o) { GU.push(o.url); return { ok: true } } } } } });
  let r = await ev(async () => { closeAll(); await apkForce(); return !!document.querySelector('.apkz') }); t('yeni uygulamada ekran çıkmaz', !r, r);
  r = await ev(async () => { SR = 19; await apkForce(); const l = document.querySelector('.apkz'), c = l && l.querySelector('.acz-c'); return l && { m: l.innerText, d: l.querySelector('#apzGo').textContent, s: c.scrollWidth <= c.clientWidth + 1 && [...l.querySelectorAll('button')].every(x => { const q = x.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight }) } });
  t('eski uygulamada ekran çıkar', r && /sürüm 19, yenisi 20/.test(r.m) && /Paylaş menüsünde/.test(r.m) && r.d === 'Güncelle', r); t('ekrana sığar', r && r.s, r);
  if (RES) { await p.waitForTimeout(600); await p.screenshot({ path: `${RES}/${W}${D ? 'd' : ''}.png` }) }
  r = await ev(async () => { document.querySelector('#apzGo').click(); await new Promise(f => setTimeout(f, 300)); return GU }); t('Güncelle yeni uygulamayı indirir', r.length === 1 && /KadrajApp\/kadraj\.apk$/.test(r[0]), r);
  t('görünen sürüm', await ev(() => APP_VER === '6.4.24')); t('hata yok', !errors.length, errors);
  console.log(ok + '/' + (ok + bad)); await b.close(); process.exit(bad ? 1 : 0)
})();
