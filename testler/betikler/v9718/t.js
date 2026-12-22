// 9.7.18 biyografi sayacı, paylaşma formunda kutular aynı, sürüm yazısı kesilmiyor
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 780, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); go('edit') }); await w(600);
  t(await p.evaluate(() => { const e = document.querySelector('#k51Ver'); return !e || getComputedStyle(e).display === 'none' }), 'sürüm yazısı Kaydet düğmesinin üstünde değil');
  await p.fill('#eBio', 'Merhaba dünya'); t(await p.textContent('#eBioN') === '13/160', 'sayaç yazdıkça değişir'); await p.evaluate(() => document.querySelector('#eBio').scrollIntoView({ block: 'center' })); await shot('kp1');
  await p.evaluate(() => { back(); openComposer('poll') }); await w(900); t(await p.evaluate(() => { const e = document.querySelector('#cKid').closest('.srow'), r = e.getBoundingClientRect(), f = e.parentNode.getBoundingClientRect(); return getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)' && r.right <= f.right - 15 }), 'çocuk modu satırı kutuda'); await shot('kp2');
  await p.click('.form>label.srow'); t(await p.evaluate(() => S.cmp.noKids === true), 'anahtar çalışıyor');
  await p.evaluate(() => { S.cmp._dfs = 1; closeAll(); go('settings') }); await w(500);
  t(await p.evaluate(async () => { for (let i = 0; i < 1; i++) { const f = () => [...document.querySelectorAll('.srow')].find(e => e.querySelector('.t')?.textContent.trim() === 'Sürüm'); let e = f(); if (!e) { const g = [...document.querySelectorAll('#main button')].find(x => /Hakkında/.test(x.textContent)); if (g) { g.click(); await new Promise(r => setTimeout(r, 500)); e = f() } } if (!e) return false; const v = e.querySelector('.val'); return v.textContent === APP_VER && v.scrollWidth <= v.clientWidth + 1 } }), 'sürüm tam görünüyor'); await shot('kp3');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
