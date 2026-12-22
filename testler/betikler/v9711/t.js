// 9.7.11 geniş ekran: içerik ortada, satranç kutuları yatay; telefonda değişmez
const W = +process.argv[2] || 1200, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 800, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  const orta = s => p.evaluate(s => { const e = document.querySelector(s); if (!e) return 'yok ' + s; const r = e.getBoundingClientRect(); return r.width <= 641 && Math.abs(r.left + r.right - innerWidth) < 24 || JSON.stringify([r.left, r.right]) }, s);
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); await DB.set('stories/s1', { uid: 'u2', at: now() - 1e6, img: 'img/kahve.jpg', views: {} }) }); await w(4300);
  await p.evaluate(() => go('chess')); await w(500); t(await p.evaluate(() => [...document.querySelectorAll('.c6tile.c6an')].every(e => e.offsetHeight < 95 && getComputedStyle(e).flexDirection === 'row')), 'satranç geniş kutuları alçak');
  await p.evaluate(() => { openChat('u:u2'); chatInfo('u:u2') }); await w(900); await shot('gn1'); let r = await orta('.cinfo .ci-list'); t(r === true, 'ayrıntılar ortada ' + r);
  await p.evaluate(() => { closeAll(); tab('feed'); openComposer('note') }); await w(900); await shot('gn2'); for (const s of ['#cmpB>:has(>.note)', '#overlay .full .body>.form']) { r = await orta(s); t(r === true, 'not hazırlama ' + r) }
  await p.evaluate(() => { closeAll(); openStories('u2') }); await w(1200); await shot('gn3'); r = await orta('.sv .ft'); t(r === true, 'hikâye yanıt çubuğu ' + r);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
