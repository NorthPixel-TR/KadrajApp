// 9.9.13 çizim boş dönerse bir kez yeniden denenir; kota/uygunsuz istekte denenmez
const { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(+process.argv[2] || 390, 844, {}); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) };
  const dene = L => p.evaluate(async L => { let i = 0; kAI.image1 = async () => { const x = L[i++]; if (x) throw kAI.err(x, x); return 'resim' }; try { return [await kAI.image('kedi', {}), i] } catch (e) { return [e.code, i] } }, L);
  t((await dene(['image_failed', ''])).join() === 'resim,2', 'ikinci denemede çizdi'); t((await dene(['image_failed', 'image_failed'])).join() === 'image_failed,2', 'en çok iki deneme');
  t((await dene(['rate_limited', ''])).join() === 'rate_limited,1', 'hak dolduysa yeniden denemez'); t((await dene(['unsafe', ''])).join() === 'unsafe,1', 'uygunsuz istekte yeniden denemez'); t(!errors.length, 'hata yok');
  console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
