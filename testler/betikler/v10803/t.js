/* 10.8.3 tek kişiye sürpriz güncelleme (eklenti taklit; kullanıcı adı depoda yazmaz, AD=<ad> verilirse özeti de denenir). t.js <genişlik> [dark] [klasik]; RES=klasör. */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 390, D = process.argv.includes('dark'), K = process.argv.includes('klasik'), RES = process.env.RES;
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, W < 500 ? 780 : 960, { dark: D, ui: K ? 'klasik' : 'vizor' }); const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent(); window.SR = 19; window.GU = []; window.CV = () => ({ ok: true }); window.H0 = sha256js;
    window.Capacitor = { isNativePlatform: () => true, Plugins: { KadrajGaleri: { async surum() { return { surum: SR, paket: 'io.x.kadrajapp' } }, async guncelle(o) { GU.push(o.url); return CV() } } } }; window.acik = () => !!document.querySelector('[data-layer="srz"]'); window.bek = m => new Promise(f => setTimeout(f, m)) });
  let r = await ev(() => { closeAll(); sha256js = () => SRZ_H; srzAc(); return acik() }); t('Android değilse çıkmaz', !r);
  await ev(() => { Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Linux; Android 14) KadrajApp', configurable: true }) });
  r = await ev(() => { sha256js = H0; srzAc(); return acik() }); t('başkasına çıkmaz', !r);
  if (process.env.AD) { r = await ev(a => H0('surpriz:' + a.toLowerCase()) === SRZ_H, process.env.AD); t('ad tutuyor', r) }
  r = await ev(async () => { sha256js = () => SRZ_H; srzAc(); await apkForce(); const l = document.querySelector('[data-layer="srz"]'), c = l && l.querySelector('.acz-c'); return l && { m: l.innerText, z: !document.querySelector('.apkz'), s: c.scrollWidth <= c.clientWidth + 1 && [...l.querySelectorAll('button')].every(x => { const q = x.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight }) } });
  t('ona çıkar', r && /yeni sürümü hazır/.test(r.m), r); t('gerçek güncelleme bekler', r && r.z); t('sığar', r && r.s); t('sürpriz bozulmaz', r && !/zembo|özel/i.test(r.m));
  if (RES) { await p.waitForTimeout(600); await p.screenshot({ path: `${RES}/${W}${D ? 'd' : ''}.png` }) }
  r = await ev(async () => { document.querySelector('#srzNo').click(); await bek(900); const g = !!document.querySelector('.apkz'); return { a: acik(), g } }); t('Sonra kapatır, eski uygulamada gerçek güncelleme gelir', !r.a && r.g, r);
  await ev(async () => { SR = 20; closeAll(); const l = document.querySelector('[data-layer="apkz"]'); if (l) { l._guard = null; closeLayer('apkz') } await bek(300) });
  r = await ev(async () => { srzAc(); const v = acik(); CV = () => ({ izin: false }); document.querySelector('#srzGo').click(); await bek(400); const i = !LS.get('kadraj_srz_' + S.uid), w = KUP.wait && KUP.u === SRZ_URL; return { v, i, w, GU } }); t('yeniden açılınca gelir; izin isterken bitmiş sayılmaz', r.v && r.i && r.w && r.GU.length === 1, r);
  r = await ev(async () => { CV = () => ({ ok: true }); document.dispatchEvent(new Event('visibilitychange')); await bek(1300); return { GU, b: LS.get('kadraj_srz_' + S.uid) } }); t('izinden dönünce aynı dosya iner, biter', r.GU.length === 2 && r.GU.every(x => /KadrajApp\/kadraj-yeni\.apk$/.test(x)) && r.b === 1, r);
  r = await ev(async () => { closeAll(); await bek(300); srzAc(); return acik() }); t('bir daha çıkmaz', !r);
  r = await ev(async () => { GU.length = 0; KUP.on = false; await apkOpen(); return GU }); t('gerçek güncelleme eskisi gibi', r.length === 1 && /KadrajApp\/kadraj\.apk$/.test(r[0]), r);
  t('hata yok', !errors.length, errors);
  console.log(ok + '/' + (ok + bad)); await b.close(); process.exit(bad ? 1 : 0)
})();
