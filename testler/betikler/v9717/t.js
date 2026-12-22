// 9.7.17 hikâye yazısı: renk, biçim, boy, alt satır; üç eşit düğme; yakın arkadaş listesi düğmesi
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 780, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); pickImage = () => new Promise(r => { const i = new Image(); i.onload = () => r({ img: i, src: 'img/kahve.jpg' }); i.src = 'img/kahve.jpg' }); openComposer('story') }); await w(1300);
  const bb = () => p.evaluate(() => { const q = S.cmp._bb.find(x => x.i < 0); return q ? { w: Math.round(q.x1 - q.x0), h: Math.round(q.y1 - q.y0) } : null });
  t(await p.evaluate(() => { const L = [...document.querySelectorAll('.st-bar .btn')], e = L.map(x => x.getBoundingClientRect()); return e.length === 3 && e.every(r => Math.abs(r.top - e[0].top) < 1 && Math.abs(r.width - e[0].width) < 1.5) && L.every(x => x.scrollWidth <= x.clientWidth + 1) }), 'üç düğme eşit, yan yana, taşmıyor');
  t(await p.evaluate(() => document.querySelector('#cTx').hidden), 'yazı yokken renkler gizli');
  await p.fill('#cTxt', 'Günaydın!'); await w(100); const a = await bb(); t(a && await p.evaluate(() => !document.querySelector('#cTx').hidden), 'yazınca renkler gelir ' + JSON.stringify(a));
  await p.click('#cTs'); const c = await bb(); t(c.w > a.w, 'boy büyür'); await p.click('#cTs'); t((await bb()).w < a.w, 'sonra küçülür'); await p.click('#cTs');
  await p.click('[data-stc="4"]'); await p.click('#cTb'); await w(100);
  t(await p.evaluate(() => { const q = S.cmp._bb.find(x => x.i < 0), d = document.querySelector('#cCv').getContext('2d').getImageData(Math.round(q.x0 + 14), 640, 1, 1).data; return d[0] > 240 && d[1] > 200 && d[2] < 40 }), 'sarı kutu gerçekten çizildi'); await shot('sy1');
  await p.fill('#cTxt', 'Bugün okuldan sonra sahilde uzun uzun yürüdük, gün batımı çok güzeldi'); await w(100); const u = await bb(); t(u.h > a.h * 1.8 && u.w <= 670, 'uzun yazı alt satıra geçer ' + JSON.stringify(u)); await shot('sy2');
  await p.fill('#cTxt', 'ş'.repeat(80)); await w(80); t((await bb()).w <= 670, 'boşluksuz yazı da taşmaz');
  await p.fill('#cTxt', '   '); await w(80); t(await bb() === null, 'yalnız boşluk çizilmez'); await p.fill('#cTxt', 'Merhaba'); await p.click('#cTb');
  await p.evaluate(() => document.querySelector('#cCv').scrollIntoView({ block: 'center' })); await w(100); const s0 = await p.evaluate(() => S.cmp.ts || 1);
  await p.click('#cCv', { position: await p.evaluate(() => { const r = document.querySelector('#cCv').getBoundingClientRect(); return { x: r.width * S.cmp.tx / 720, y: r.height * S.cmp.ty / 1280 } }) }); t(await p.evaluate(() => S.cmp.ts) !== s0, 'yazıya dokununca boyu değişir');
  await p.click('#cCfE'); await w(500); t(await p.evaluate(() => document.querySelectorAll('#overlay .sheet').length > 0), 'yakın arkadaş listesi açılır'); await p.evaluate(() => closeTop()); await w(400);
  const n0 = await p.evaluate(() => Object.keys(S.stories).length); await p.evaluate(() => [...document.querySelectorAll('#overlay button')].find(x => x.textContent.trim() === 'Paylaş').click()); await w(1800); t(await p.evaluate(() => Object.keys(S.stories).length) === n0 + 1, 'hikâye paylaşılır');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
