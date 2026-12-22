// 9.7.5 Keşfet araması düzeni
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); await DB.set('posts/pp1', { uid: 'u2', at: now() - 5e5, kind: 'photo', caption: 'Kahve ve kitap #sabah', src: 'img/kahve.jpg' }); await sleep(150); tab('explore') }); await w(4500); await shot('kes1');
  const q = s => p.evaluate(s => { const e = document.querySelector(s); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom].map(Math.round) }, s);
  let r = await p.evaluate(() => [...document.querySelectorAll('#srBody>.hmc,#srBody>.pdk')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.left) + '-' + Math.round(innerWidth - r.right) })); t(r.length >= 3 && new Set(r).size === 1 && r[0] === '12-12', 'kart kenarları aynı ' + r);
  t(!await q('.sr-cancel'), 'boşken Vazgeç yok'); await p.click('#q'); await p.keyboard.type('kahve'); await w(500);
  const i = await q('.sr-in'), v = await q('.sr-cancel'), x = await q('.sr-x'), ta = await q('#q'), bd = await q('#srBody'); t(v && v[0] >= i[1] && v[1] <= W && v[2] >= i[2] - 2 && v[3] <= i[3] + 2, 'Vazgeç kutunun yanında ' + i + ' | ' + v);
  t(Math.abs((x[2] + x[3]) / 2 - (ta[2] + ta[3]) / 2) <= 1, 'çarpı ortada'); t(bd[2] >= i[3], 'sonuçları örten kutu yok'); await shot('kes2');
  t(await p.evaluate(() => /Kahve ve kitap/.test(document.querySelector('#srBody').innerText) && document.activeElement.id === 'q'), 'yazarken sonuç geliyor, odak kutuda');
  await p.fill('#q', 'ayşe'); await w(400); await shot('kes3'); await p.click('#srBody [data-prof="u2"]'); await w(500); t(await p.evaluate(() => S.route.name === 'profile'), 'kişiye gidiyor'); await p.evaluate(() => back()); await w(400);
  await p.click('.sr-x'); await w(400); t(await p.evaluate(() => /Son aramalar/i.test(document.querySelector('#srBody').innerText) && /ayse/.test(document.querySelector('#srBody').innerText)), 'son aramalarda duruyor'); await shot('kes4');
  await p.keyboard.type('#sab'); await w(400); await p.keyboard.press('Enter'); await w(300); t(await p.evaluate(() => document.activeElement.id !== 'q' && /#sabah/.test(document.querySelector('#srBody').innerText)), 'Enter kutuyu bırakıyor'); await p.click('#q'); await p.keyboard.press('Escape'); await w(400); t(await p.evaluate(() => !document.querySelector('#q').value && !!document.querySelector('#srBody>.pdk')), 'Esc aramadan çıkıyor');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
