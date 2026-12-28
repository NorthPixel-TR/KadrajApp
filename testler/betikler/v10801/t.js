/* 10.8.1 Yanlış defteri › Arkadaşınla çöz. t.js <genişlik> [dark] [klasik]; RES=klasör resim çeker. */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 390, D = process.argv.includes('dark'), K = process.argv.includes('klasik'), RES = process.env.RES;
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, W < 500 ? 780 : 960, { dark: D, ui: K ? 'klasik' : 'vizor' }); const res = async n => { if (RES) { await p.waitForTimeout(350); await p.screenshot({ path: `${RES}/y${W}${D ? 'd' : ''}_${n}.png` }) } };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent(); settings.kar26 = false;
    const c = document.createElement('canvas'); c.width = 900; c.height = 600; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 600); x.fillStyle = '#111'; x.font = '44px sans-serif'; x.fillText('Bir karenin alanı 144 cm²', 40, 80); x.fillText('Çevresi kaç cm eder?', 40, 150); x.lineWidth = 6; x.strokeRect(320, 230, 260, 260); window._src = c.toDataURL('image/jpeg', .9);
    await ctLoad(); await DB.set('data/users/u1/yd-soru1', { i: window._src, at: Date.now() });
    const o = LS.get('kadraj_canta_u1') || {}; o.yn = [{ id: 'soru1', k: 'mat', t: 'Kareköklü İfadeler', cv: 'C', nt: 'Önce kenarı bul', c: Date.now(), n: 0, s: '2020-01-01', b: 0, m: Date.now() }]; LS.set('kadraj_canta_u1', o); CANTA.open('yan')
  }); await p.waitForTimeout(600);
  await p.locator('[data-ct="ygo"]').first().click(); await p.waitForTimeout(400);
  t('cevaplamadan önce düğme yok', await p.evaluate(() => !$('[data-yark]')));
  await p.locator('[data-yc="A"]').click(); await p.waitForTimeout(300);
  let r = await p.evaluate(() => { const f = $('.ct-dg'), q = e => { const a = e.getBoundingClientRect(); return [a.left, a.right, a.height, e.scrollWidth <= e.clientWidth + 1] }; return { s: f.scrollWidth <= f.clientWidth + 1, b: $$('.ct-ys .btn').map(q), w: innerWidth } });
  t('üç düğme sığıyor', r.s && r.b.length === 3 && r.b.every(x => x[0] >= 8 && x[1] <= r.w - 8 && x[2] >= 40 && x[3]), r); await res('cevap');
  await p.locator('[data-yark]').click(); await p.waitForTimeout(400);
  r = await p.evaluate(() => $$('[data-otk1]').map(b => [b.dataset.otk1, b.textContent]));
  t('kişiler ve gruplar listede, kendim, bot ve Meydan yok', r.length > 0 && r.some(x => x[0].startsWith('g:')) && !r.some(x => /^u:bot|^u:u1$|meydan/.test(x[0])), r); await res('kisi');
  await p.locator('[data-otk1="u:u2"]').click(); await p.waitForFunction(() => window.ORTAK && ORTAK._x && ORTAK._x.f && ORTAK._x.f.im, null, { timeout: 8000 }).catch(() => { }); await p.waitForTimeout(700);
  r = await p.evaluate(() => ({ c: !!$('.ct'), y: !!$('[data-layer="ctys"]'), k: S.route.params.key, x: !!(window.ORTAK && ORTAK._x && ORTAK._x.f && ORTAK._x.f.im), m: S.msgs.filter(m => m.tht).map(m => [m.text, m.tht.f, m.from]) }));
  t('sohbet açıldı, tahta soruyla geldi, bir çağrı gitti', !r.c && !r.y && r.k === 'u:u2' && r.x && r.m.length === 1 && r.m[0][1] === 1, r); await res('tahta');
  r = await p.evaluate(async () => { const y = CANTA.state().yn[0]; closeLayer('otk'); await sleep(200); return [S.route.name, y.n, y.s > '2020-01-01', $$('#overlay .layer').length] });
  t('kapatınca sohbette kalınır, defter kaydı duruyor', r[0] === 'chat' && r[1] === 0 && r[2] && r[3] === 0, r);
  t('hata yok', !errors.length, errors); console.log(`${ok}/${ok + bad}`); await b.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('PATLADI', e.message.slice(0, 600)); process.exit(1) });
