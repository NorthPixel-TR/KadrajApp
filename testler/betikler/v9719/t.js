// 9.7.19 yan çevrilmiş telefon: satranç tahtası tam görünür, Klaket düğmeleri taşmaz; 320 px'te lobi. Kullanım: node t.js <genişlik> [dark] (dikey genişlik verilir, kendisi yan çevirir)
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W < 370 ? 740 : 844, W, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); chNew('local', { my: 0 }); chOpen() }); await w(900);
  const g = () => p.evaluate(() => { const r = e => { const q = document.querySelector(e).getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom, q.width].map(Math.round) }; return { b: r('#cBoard'), t: r('#cplT'), d: r('#cplB'), c: r('#cCtl'), h: innerHeight, w: innerWidth } });
  let a = await g(); console.log(JSON.stringify(a)); t(a.b[3] <= a.h && a.b[1] >= 50 && a.b[4] >= a.h - 100, 'tahtanın tamamı ekranda'); t(a.t[0] >= a.b[2] && a.d[0] >= a.b[2] && a.d[3] <= a.h && a.d[2] <= a.w, 'oyuncular sağda'); t(a.c[3] <= a.h + 1 && a.c[0] >= a.b[2] - 1, 'düğmeler ekranda');
  const q = s => p.evaluate(s => { const r = document.querySelector('#cBoard').getBoundingClientRect(), x = s & 7, y = s >> 3; return [r.left + (x + .5) * r.width / 8, r.top + (y + .5) * r.height / 8] }, s);
  await p.mouse.click(...await q(52)); await w(150); await p.mouse.click(...await q(36)); await w(500); t(await p.evaluate(() => CH.moves.length) === 1, 'taş oynanıyor'); await shot('yt1');
  await p.evaluate(() => { closeAll(); go('chess') }); await w(300); await p.evaluate(() => { back(); tab('reels') }); await w(900);
  t(await p.evaluate(() => { const L = [...document.querySelectorAll('.reel .side')][0].querySelectorAll('button'); return [...L].filter(e => e.offsetWidth).every(e => { const r = e.getBoundingClientRect(); return r.top >= 56 && r.bottom <= innerHeight }) }), 'Klaket düğmeleri başlığın altında'); await shot('yt2');
  await p.setViewportSize({ width: 320, height: 600 }); await p.evaluate(() => { tab('feed'); go('chess') }); await w(500);
  t(await p.evaluate(() => [...document.querySelectorAll('.c6tile b')].every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= e.closest('.c6tile').getBoundingClientRect().right - 4)), '320 px: kutu adları sığıyor'); await shot('yt3');
  await p.setViewportSize({ width: W, height: 780 }); await p.evaluate(() => { chNew('local', { my: 0 }); chOpen() }); await w(600); a = await g(); t(a.t[3] <= a.b[1] + 1 && a.d[1] >= a.b[3] - 1 && a.b[4] > W * .8, 'dikeyde düzen eskisi gibi'); await shot('yt4');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
