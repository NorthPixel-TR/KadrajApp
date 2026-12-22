// 9.3.25: temayı hızlı hızlı değiştirince sekme çökmez, son seçilen tema uygulanır
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 860); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { } });
  let g = 0; try { for (let i = 0; i < 24; i++) { await p.evaluate(v => { closeAll(); go('settings'); setTimeout(() => { const e = [...document.querySelectorAll('#main button')].find(e => e.dataset.themeSet === v); e.scrollIntoView({ block: 'center' }); e.click() }, 200) }, ['system', 'light', 'system', 'dark'][i % 4]); await p.waitForTimeout(560); g++ } } catch (e) { console.log(e.message.slice(0, 80)) }
  t(g === 24, 'hızlı geçiş ' + g + '/24');
  if (g === 24) { await p.waitForTimeout(1500); const r = await p.evaluate(() => ({ t: settings.theme, d: getComputedStyle(document.body).backgroundColor, on: !!themeSwitch.on, c: document.documentElement.className }));
    t(r.t === 'dark' && (r.d.match(/\d+/g) || [255]).slice(0, 3).every(x => +x < 60), 'son tema koyu ' + JSON.stringify(r)); t(!r.on && !/vt-/.test(r.c), 'geçiş kapandı, sınıf kalmadı') }
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})();
