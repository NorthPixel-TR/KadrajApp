// 9.7.4 Klaket: ortaya basılı tut = dur, kenar = 2x, dokunma eskisi gibi
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); go('reels', {}) }); await w(1600);
  const st = () => p.evaluate(() => { const r = activeReel, v = r.querySelector('video'), s = r.querySelector('.side'); return { id: r.dataset.pid, oy: !v.paused, ct: v.currentTime, h: v.playbackRate, gz: getComputedStyle(s).opacity, sin: r.classList.contains('rhold') } });
  let a = await st(); t(a.oy && a.gz === '1', 'oynuyor');
  await p.mouse.move(W / 2, 400); await p.mouse.down(); await w(600); a = await st(); await w(500); let c = await st(); t(!a.oy && a.ct === c.ct && a.gz === '0', 'ortada basılı: duruyor, yazılar gizli'); await shot('kbas'); await p.mouse.up(); await w(400); a = await st(); t(a.oy && a.gz === '1' && !a.sin, 'bırakınca sürüyor');
  await p.mouse.click(W / 2, 400); await w(300); a = await st(); await p.mouse.down(); await w(500); await p.mouse.up(); await w(300); c = await st(); t(!a.oy && !c.oy && !c.sin, 'zaten durmuşsa bırakınca başlamıyor'); await p.mouse.click(W / 2, 400); await w(300); t((await st()).oy, 'dokununca sürüyor');
  await p.mouse.move(W * .12, 400); await p.mouse.down(); await w(700); a = await st(); await p.mouse.up(); await w(300); c = await st(); t(a.h === 2 && a.oy && c.h === 1 && c.oy, 'kenarda 2x, bırakınca 1x');
  // basılıyken kaydırılırsa: takılı kalmasın
  await p.mouse.move(W / 2, 400); await p.mouse.down(); await p.mouse.move(W / 2, 330, { steps: 4 }); await w(500); a = await st(); await p.mouse.up(); await w(200); t(!a.sin, 'kaydırırken durmuyor'); if (!(await st()).oy) await p.mouse.click(W / 2, 400);
  await w(200); await p.mouse.down(); await w(450); await p.evaluate(() => { const m = document.querySelector('#main'); m.scrollTop += innerHeight }); await w(900); await p.mouse.up(); await w(400); r = await p.evaluate(() => [document.querySelectorAll('.rhold').length, [...document.querySelectorAll('.reel video')].filter(v => !v.paused).length]); t(r[0] === 0 && r[1] === 1, 'öbür Klakete geçince tek video oynuyor ' + r);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) }); var r;
