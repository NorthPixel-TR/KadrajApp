// 9.8.0 Neler yeni: ad, dört madde, her madde doğru sayfaya gider, bir kez açılır
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 740, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  t(await p.evaluate(() => APP_VER === '5.8' || APP_VER === '5.8.0'), 'görünen sürüm 5.8'); t(await p.evaluate(() => /Medetsiz/.test(APP_FULL)), 'adı Medetsiz');
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); LS.set('kadraj_seen_ver', 90724); showWhatsNew() }); await w(900); await shot('nw0');
  t(await p.evaluate(() => !!document.querySelector('#overlay [data-layer="whatsnew"]')), 'eski sürümden gelince açılır'); const seen = new Set(), kotu = [];
  for (let i = 1; i < 6; i++) { await p.mouse.click(W * .85, 420); await w(700); const q = await p.evaluate(() => [...document.querySelectorAll('.k70s-c.on *')].filter(e => e.offsetWidth && !e.children.length && e.textContent.trim()).map(e => { const r = e.getBoundingClientRect(); return [e.textContent.trim(), r.left >= 0 && r.right <= innerWidth + 1] })); for (const [s, iyi] of q) { if (await p.evaluate(s => WN_ITEMS.some(x => x.t === s), s)) seen.add(s); if (!iyi) kotu.push(s) } if (i < 5) await shot('nw' + i) }
  t(seen.size === 4, 'dört madde de gösteriliyor ' + seen.size);
  t(!kotu.length, 'taşma yok ' + kotu.join(' ; '));
  await p.evaluate(() => { closeAll(); showWhatsNew() }); await w(300); t(await p.evaluate(() => !document.querySelector('#overlay [data-layer="whatsnew"]')), 'ikinci kez açılmaz');
  t(await p.evaluate(() => WN_ITEMS.every(x => I(x.ic).length > 60 && ['feed', 'chats', 'chess'].includes(x.go))), 'simgeler ve hedefler var');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
