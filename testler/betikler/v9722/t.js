// 9.7.22 hikâyeyi görenler: ankette ne seçtiği, dokununca profil; anket yazısı kutuda ortalı
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 780, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); closeAll(); const n = now(), i = { img: 'img/kahve.jpg', uid: 'u1' }; await DB.set('stories/z1', { ...i, at: n - 60000, views: { u2: n - 50000, u3: n - 40000, u4: n - 30000 }, st: [{ t: 'poll', q: 'Kahve mi çay mı?', o: ['Kahve', 'Çay'], x: .5, y: .6 }], pv: { u2: 0, u3: 1 } }) }); await w(500);
  await p.evaluate(() => openStories('u1')); await w(800);
  t(await p.evaluate(() => [...document.querySelectorAll('.st-os button')].every(e => { const r = e.getBoundingClientRect(), a = e.querySelector('b').getBoundingClientRect(), z = e.querySelector('i').getBoundingClientRect(); return Math.abs((a.top - r.top) - (r.bottom - z.bottom)) < 4 && a.top - r.top >= 4 })), 'anket yazısı ortada'); await shot('gg1');
  await p.click('#svViews'); await w(600); const L = await p.evaluate(() => [...document.querySelectorAll('[data-layer="views"] .row')].map(e => e.dataset.prof + ':' + (e.querySelector('.gr-oy')?.textContent || '')));
  t(JSON.stringify(L) === '["u4:","u3:Çay","u2:Kahve"]', 'kim ne seçmiş ' + L); await shot('gg2');
  await p.click('[data-layer="views"] [data-prof="u3"]'); await w(700); t(await p.evaluate(() => S.route.name === 'profile' && S.route.params.uid === 'u3' && !document.querySelector('.sv')), 'dokununca profili açılır, hikâye kapanır');
  await p.evaluate(async () => { await DB.set('stories/z2', { uid: 'u1', at: now(), img: 'img/kahve.jpg', views: { u2: now() }, pv: { u2: 1 } }); await DB.del('stories/z1') }); await w(400); await p.evaluate(() => openStories('u1')); await w(500); await p.click('#svViews'); await w(500); t(await p.evaluate(() => document.querySelectorAll('[data-layer="views"] .row').length === 1 && !document.querySelector('.gr-oy')), 'anketsiz hikâyede oy yazmaz');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
