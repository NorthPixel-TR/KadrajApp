// 9.7.8 pencere kenar boşlukları (asıl tarama: hunt/pencere.js), kişi menüsü sırası, plan saati, kavanoz kişileri
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); go('profile', { uid: 'u2' }); profMenu('u2') }); await w(500);
  let o = await p.evaluate(() => [...document.querySelectorAll('#overlay .opt')].map(e => e.textContent.trim())); t(o.at(-1) === 'Vazgeç' && o.at(-2) === 'Engelle', 'Engelle, Vazgeç\'in üstünde: ' + o.slice(-3));
  await p.evaluate(() => { closeAll(); jarPick() }); await w(400); await shot('pj1'); t(await p.evaluate(() => { const a = [...document.querySelectorAll('.jarpr .av')]; return a.length > 2 && a.every(e => { const r = e.getBoundingClientRect(); return r.width < 50 && r.height < 50 }) }), 'kavanoz kişilerinde avatar normal boyda');
  await p.evaluate(() => { closeAll(); qrSheet('u1') }); await w(400); await shot('pj2'); t(await p.evaluate(() => [...document.querySelectorAll('.qr-acts .btn')].every(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().left >= 15 && e.getBoundingClientRect().right <= innerWidth - 15)), 'Kadraj kodu düğmeleri sığıyor');
  await p.evaluate(async () => { closeAll(); openChat('u:u2'); await sleep(500); window._n = PN.now; const d = new Date(); d.setHours(21, 30, 0, 0); PN.now = () => +d; pnNew('u:u2') }); await w(1000); await shot('pj3');
  t(await p.evaluate(() => /^Yarın 15:00/.test(document.querySelector('#pnPv').textContent) && document.querySelector('[data-pnd][aria-pressed="true"]').textContent === 'Yarın'), 'geç saatte plan yarına öneriliyor');
  await p.evaluate(async () => { closeAll(); const d = new Date(); d.setHours(10, 0, 0, 0); PN.now = () => +d; pnNew('u:u2') }); await w(400); t(await p.evaluate(() => /^Bugün 15:00/.test(document.querySelector('#pnPv').textContent)), 'sabah bugüne öneriliyor');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
