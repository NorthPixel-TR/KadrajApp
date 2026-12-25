/* 10.2.2 tablet göz ayarları. t.js <genişlik> [dark] [klasik] */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 600, D = process.argv.includes('dark'), K = process.argv.includes('klasik');
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const H = W < 500 ? 844 : 960, { b, p, errors } = await open(W, H, { dark: D, ui: K ? 'klasik' : 'vizor' });
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent() });
  let r = await p.evaluate(async () => { go('settings'); await sleep(500); const c = document.createElement('i'); c.style.background = 'var(--bg)'; document.body.append(c); return [getComputedStyle(document.querySelector('.setq')).backgroundColor, getComputedStyle(c).backgroundColor] });
  t('ayar araması zeminle aynı renk', r[0] === r[1], r);
  r = await p.evaluate(async () => { tab('chats'); await sleep(600); const x = e => { const q = e.getBoundingClientRect(); return [q.left, q.width].map(Math.round) }; const me = document.querySelector('.k84-me'), o = document.querySelector('.row[data-chat]'); return [x(me.querySelector('.k84-ic')), x(o.querySelector('.av')), x(me.querySelector('b'))[0], x(o.querySelector('b'))[0]] });
  t('Kendine not öteki satırlarla hizalı', Math.abs(r[0][0] - r[1][0]) <= 1 && Math.abs(r[0][1] - r[1][1]) <= 1 && Math.abs(r[2] - r[3]) <= 2, r);
  r = await p.evaluate(async () => { go('chess'); await sleep(700); const g = document.querySelector('.c6play').getBoundingClientRect(), a = [...document.querySelectorAll('.c6play .c6an')].map(e => { const q = e.getBoundingClientRect(); return { y: Math.round(q.top), w: q.width / g.width, k: e.scrollWidth > e.clientWidth + 1 } }); return a });
  const son = r[r.length - 1]; t('lobi kutuları: genişte ikişerli, telefonda tek', W >= 560 ? r[0].y === r[1].y && r[0].w < .52 : r.every(q => q.w > .98), r);
  t('satır boş kalmıyor, yazı taşmıyor', !r.some(q => q.k) && (W < 560 || r.length % 2 === 0 || son.w > .98), r);
  r = await p.evaluate(async () => { tab('reels'); await sleep(1600); const v = document.querySelector('.reel video'), q = v.closest('.reel'); return { v: [v.videoWidth, v.videoHeight], s: [q.clientWidth, q.clientHeight], f: getComputedStyle(v).objectFit } });
  const a = 9 / 16, o = r.s[0] / r.s[1], yak = Math.min(a, o) / Math.max(a, o) >= .87; t('Klaket: oran yakınsa ekranı doldurur, değilse kırpılmaz', r.f === (yak ? 'cover' : 'contain') && r.v[0] > 0, r);
  await p.setViewportSize({ width: 1000, height: 600 }); await p.waitForTimeout(500);
  r = await p.evaluate(() => getComputedStyle(document.querySelector('.reel video')).objectFit); t('ekran yan dönünce kırpılmaz', r === 'contain', r);
  t('hata yok', !errors.length, errors); console.log(`${ok}/${ok + bad}`); await b.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
