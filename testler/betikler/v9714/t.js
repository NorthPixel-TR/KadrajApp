// 9.7.14 maç sonu kartının bütün düğmeleri görünür ve basılabilir (bot ve iki kişilik), Son maçlar metni
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) };
  for (const [H, mod] of [[800, 'bot'], [660, 'local']]) {
    const { b, p, errors } = await open(W, H, { dark: process.argv[3] === 'dark' }); const w = ms => p.waitForTimeout(ms);
    await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); window.chBot = () => { } }); await w(300);
    await p.evaluate(m => { chNew(m, { my: 0, level: 0 }); chOpen() }, mod); await w(400);
    for (const u of ['f2f3', 'e7e5', 'g2g4', 'd8h4']) { await p.evaluate(u => { const m = CC.fromUci(CH.g, u); if (CH.mode === 'bot') { chApply(m); chUI(); if (CH.over) setTimeout(chOver, 350) } else chUser(m) }, u); await w(250) }
    await p.waitForSelector('.c9end .btn', { timeout: 12000 }); await w(5200); t(await p.evaluate(() => { let o = 1; for (let e = document.querySelector('.c9end'); e && e.id !== 'main'; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden') o = 0; o *= +s.opacity } return o > .9 }), 'kart belirdi'); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/me${mod}${W}.png` });
    const r = await p.evaluate(() => [...document.querySelectorAll('.c9end .btn')].filter(e => e.offsetWidth).map(e => { const q = e.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return [e.textContent.trim(), !!h && (h === e || e.contains(h)) && q.bottom <= innerHeight] }));
    t(r.length >= 3 && r.every(x => x[1]), `${mod} ${H}: düğmeler görünür ` + r.map(x => x[0] + (x[1] ? '' : ' YOK')).join(', '));
    if (mod === 'local') { await p.evaluate(() => { closeAll(); chhSheet() }); await w(400); t(await p.evaluate(() => { const x = document.querySelector('.chh-e'); return !!x && !/Rota/.test(x.textContent) && /Aynı telefonda/.test(x.textContent) }), 'Son maçlar yazısı doğru') }
    t(!errors.length, 'hata yok ' + errors.join('|')); await b.close();
  }
  console.log(ok + '/' + n);
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
