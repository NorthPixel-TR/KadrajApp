// 9.7.3 hikâyede basılı tut, tuşlar, resim bekleme
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); const T = now(); let k = 0; for (const u of ['u2', 'u2', 'u2', 'u3']) await DB.set('stories/h' + k, { uid: u, at: T - 1e6 + k++, img: 'img/kahve.jpg', views: {} }); await sleep(200); tab('feed') }); await w(500);
  await p.evaluate(() => document.querySelector('.stories [data-story="u2"]').click()); await w(700);
  // [kişi, kaçıncı, yüzde]
  const st = () => p.evaluate(() => { const l = document.querySelector('#overlay [data-layer="story"]'); if (!l) return null; const w = [...l.querySelectorAll('.bars b')].map(e => parseFloat(e.style.width)); const i = w.findIndex(x => x < 100); return [l._k70u, i, w[i]] });
  let a = await st(); t(a[0] === 'u2' && a[1] === 0 && a[2] > 0, 'açıldı ' + a);
  const x = W * .8; await p.mouse.move(x, 400); await p.mouse.down(); await w(400); a = await st(); await shot('hik1'); await w(900); let c = await st(); t(Math.abs(a[2] - c[2]) < .1 && c[1] === 0, 'basılıyken duruyor ' + a + ' / ' + c); t(await p.evaluate(() => getComputedStyle(document.querySelector('.sv .shd')).opacity === '0'), 'yazılar gizleniyor');
  await p.mouse.up(); await w(300); a = await st(); t(a[1] === 0 && a[2] > c[2] && a[2] - c[2] < 15, 'bırakınca kaldığı yerden ' + a);
  await w(200); await p.mouse.click(x, 400); await w(200); a = await st(); t(a[1] === 1, 'kısa dokunuş ilerletiyor ' + a); await p.mouse.click(W * .1, 400); await w(200); a = await st(); t(a[1] === 0, 'sola dokununca geri ' + a);
  await p.keyboard.press('ArrowRight'); await w(150); a = await st(); await p.keyboard.press('ArrowLeft'); await w(150); c = await st(); t(a[1] === 1 && c[1] === 0, 'ok tuşları ' + a[1] + c[1]);
  await p.keyboard.press(' '); await w(100); a = await st(); await w(500); c = await st(); await p.keyboard.press(' '); await w(300); const d = await st(); t(a[2] === c[2] && d[2] > c[2], 'boşluk dur/sürdür');
  await p.focus('#svIn'); await p.keyboard.press('ArrowRight'); await w(150); a = await st(); await p.keyboard.press(' '); t((await st())[1] === 0 && await p.inputValue('#svIn') === ' ', 'yazarken tuşlar kutuya gidiyor'); await p.fill('#svIn', ''); await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('ArrowRight'); await w(120); await p.keyboard.press('ArrowRight'); await w(120); await p.keyboard.press('ArrowRight'); await w(900); a = await st(); t(a && a[0] === 'u3', 'son hikâyeden sonra sıradaki kişi ' + a); await p.keyboard.press('Escape'); await w(500); t(await st() === null, 'Esc kapatıyor');
  // resim geç inerse süre beklesin
  let sal; const kapi = new Promise(r => sal = r); await p.route('**/img/gec.jpg', async r => { await kapi; await r.fulfill({ path: require('path').join(__dirname, '../../../img/kahve.jpg') }) });
  await p.evaluate(async () => { await DB.set('stories/g', { uid: 'u5', at: now() - 5000, img: 'img/gec.jpg', views: {} }); await sleep(100); openStories('u5') }); await w(900); a = await st(); sal(); await w(700); c = await st(); t(!a[2] && c[2] > 0, 'resim inince başlıyor ' + a[2] + ' ' + c[2]);
  await p.evaluate(() => closeLayer('story')); await w(300); t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
