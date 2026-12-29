/* 10.9.3 Zirve günü (31 Mart 2027) provası: açılış kutlaması, başarım kartı beklemesi, Akış kartının okunurluğu, mektup, yıllık. node t.js <genişlik> [dark] [klasik] */
process.env.TARIH = process.env.TARIH || '2027-03-31T10:00'; const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 390, dark = process.argv.includes('dark'), ui = process.argv.includes('klasik') ? 'klasik' : 'vizor';
(async () => {
  const { b, p, errors } = await open(W, 860, { dark, ui }); let ok = 0, n = 0; const t = (a, v) => { n++; if (v === true) ok++; else console.log('HATA', a, JSON.stringify(v)) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); settings.kar26 = false });
  t('sayfanın saati 31 Mart', await p.evaluate(() => new Date().toISOString().startsWith('2027-03-31') && new Date(2027, 0, 1).getFullYear() === 2027));
  t('kutlama kendiliğinden açıldı', await p.waitForSelector('#overlay [data-layer="zirvecel"]', { timeout: 9000 }).then(() => true, () => false)); await p.waitForTimeout(600);
  t('kutlamanın üstünde başarım kartı yok', await p.evaluate(() => !document.querySelector('#achPop')));
  await p.evaluate(() => { achPop([ACHM.zirve || Object.values(ACHM)[0]]) }); await p.waitForTimeout(1900);
  t('kutlama sürerken başarım bekliyor', await p.evaluate(() => !document.querySelector('#achPop')));
  await p.evaluate(() => closeLayer('zirvecel'));
  t('kutlama bitince başarım geliyor', await p.waitForSelector('#achPop', { timeout: 5000 }).then(() => true, () => false));
  await p.evaluate(() => zrCelebrate(true)); await p.waitForTimeout(300);
  t('kart açıkken kutlama açılırsa kart çekiliyor', await p.evaluate(() => !document.querySelector('#achPop') && !!document.querySelector('[data-layer="zirvecel"]')));
  await p.evaluate(() => { window.achCheck = () => { }; closeAll(); ACHQ = []; clearTimeout(ACHT); go('feed'); render(true) }); await p.waitForTimeout(700);
  t('Akış kartındaki bütün yazılar okunuyor', await p.evaluate(() => { const R = c => { const m = c.match(/[\d.]+/g).map(Number); return m.length > 3 ? m : [...m, 1] }, L = ([r, g, b]) => { const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b) }; const z = e => { const S = []; for (; e; e = e.parentElement) { const c = R(getComputedStyle(e).backgroundColor); S.push(c); if (c[3] === 1) break } let k = S.pop(); if (k[3] < 1) k = [255, 255, 255, 1]; while (S.length) { const c = S.pop(); k = k.map((x, i) => i < 3 ? c[i] * c[3] + x * (1 - c[3]) : 1) } return k };
    const K = document.querySelector('#main .zrc.day'); if (!K) return 'kart yok'; const kotu = []; for (const e of K.querySelectorAll('small,b,span,button')) { if (!e.innerText.trim() && !e.matches('.x')) continue; const g = z(e), c = R(getComputedStyle(e).color), y = c.slice(0, 3).map((x, i) => x * c[3] + g[i] * (1 - c[3])), a = L(y), d = L(g), o = (Math.max(a, d) + .05) / (Math.min(a, d) + .05); if (o < 3) kotu.push(e.innerText + ' ' + o.toFixed(1)) } return kotu.length ? kotu : true }));
  await p.screenshot({ path: `${process.env.RES || '/tmp'}/zirve-${W}.png` });
  await p.evaluate(() => document.querySelector('.zrc.day [data-zrl]').click()); await p.waitForTimeout(700);
  t('Mektubun düğmesi mektubu açıyor', await p.evaluate(() => /mektup|Mektup/.test(document.querySelector('#overlay').innerText)));
  await p.evaluate(() => { closeAll(); ACT.yillik() });
  t('yıllık açılmış', await p.waitForFunction(() => /Yıllık açıldı/.test(document.querySelector('#overlay').innerText), null, { timeout: 5000 }).then(() => true, () => false));
  t('hata yok', errors.length ? errors : true); console.log(ok + '/' + n); await b.close(); process.exit(ok === n ? 0 : 1)
})()
