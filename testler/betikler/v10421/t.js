/* 10.4.21 deney tahtası ekrana sığar (kaydırmadan). t.js [klasik] [dark]; RES=klasör resim çeker */
const { open } = require('../m70/lib.js'); const D = process.argv.includes('dark'), K = process.argv.includes('klasik'), RES = process.env.RES;
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => { for (const [W, H, yan] of [[1920, 868, 1], [1366, 650, 1], [600, 860, 0], [390, 780, 0], [360, 700, 0]]) {
  const { b, p, errors } = await open(W, H, { dark: D, ui: K ? 'klasik' : 'vizor' });
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent(); await anGo({ edit: true, onFen: () => { } }) }); await p.waitForTimeout(700);
  const r = await p.evaluate(() => { const B = document.querySelector('.an-b'), q = s => document.querySelector(s).getBoundingClientRect(), t = q('#anBd'), e = q('.an-ed'), g = q('[data-ane="go"]'); return { kay: B.scrollHeight - B.clientHeight, t: [t.x, t.y, t.width, t.height, t.bottom].map(Math.round), e: [e.x, e.y, e.right].map(Math.round), g: Math.round(g.bottom), yat: B.scrollWidth - B.clientWidth, w: document.documentElement.scrollWidth } });
  t(`${W}x${H} kaydırmadan sığar`, r.kay <= 1 && r.yat <= 0 && r.g <= H && r.t[4] <= H && r.e[2] <= W && r.w <= W, r); t(`${W}x${H} ${yan ? 'yan yana' : 'alt alta'}, tahta kare`, (yan ? r.e[0] >= r.t[0] + r.t[2] : r.e[1] >= r.t[4]) && r.t[2] === r.t[3] && r.t[2] >= 220, r);
  if (RES) await p.screenshot({ path: `${RES}/deney_${W}.png` });
  if (yan) { await p.evaluate(() => document.querySelector('[data-ane="off"]').click()); await p.waitForTimeout(300); const n = await p.evaluate(() => { const a = document.querySelector('.an'); return a && [a.classList.contains('ed'), getComputedStyle(document.querySelector('.an-b')).flexDirection] }); t(`${W} Vazgeç bozmuyor`, !n || (!n[0] && n[1] === 'column'), n) }
  t(`${W} hata yok`, !errors.length, errors); await b.close() }
  console.log(`${ok} geçti, ${bad} kaldı`); process.exit(bad ? 1 : 0) })().catch(e => { console.error('ÇÖKTÜ', e.message.slice(0, 600)); process.exit(2) });
