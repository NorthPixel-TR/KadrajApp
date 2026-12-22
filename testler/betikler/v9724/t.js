// 9.7.24 Yorumlar penceresinin üstünde paylaşımın yazısı
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 780, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); closeAll(); const n = now(), P = (i, o) => DB.set('posts/' + i, { uid: 'u2', at: n - 1e5, kind: 'photo', src: 'img/kahve.jpg', ar: '1/1', ...o }); await P('a1', { caption: 'Sabah kahvesi <b>x</b> #kahve @bilal ' + 'çok güzel bir gün '.repeat(20) }); await P('a2', { caption: '' }); await P('a3', { caption: 'Kısa yazı' }); await DB.set('meta/a1', { likes: {}, comments: { c1: { uid: 'u3', text: 'Afiyet olsun!', at: n } } }) }); await w(500);
  await p.evaluate(() => openComments('a1')); await w(700);
  const h = () => p.evaluate(() => document.querySelector('.cm-ct').getBoundingClientRect().height); const h0 = await h();
  t(await p.evaluate(() => { const c = document.querySelector('#cmtList').firstElementChild; return c.classList.contains('cm-cap') && /Sabah kahvesi <b>x<\/b>/.test(c.textContent) && !c.querySelector('.cm-ct b b') && !c.querySelector('[data-crep],.clike') }), 'açıklama en üstte, güvenli, yanıtla/beğen yok'); await shot('ya1');
  await p.click('.cm-ct', { position: { x: 100, y: 60 } }); await w(100); const h1 = await h(); t(h1 > h0 * 1.5, `dokununca tamamı açılır ${h0}>${h1}`);
  await p.fill('#cmtIn', 'yeni yorum'); await p.keyboard.press('Enter'); await w(500); t(await p.evaluate(() => document.querySelectorAll('.cm-cap').length === 1 && document.querySelector('.cm-cap').classList.contains('open') && document.querySelectorAll('#cmtList .cmt:not(.cm-cap)').length === 2), 'yorum gönderince açıklama yerinde ve açık kalır');
  await p.evaluate(() => { closeAll(); openComments('a2') }); await w(500); t(await p.evaluate(() => !document.querySelector('.cm-cap')), 'yazısız paylaşımda boş satır yok');
  await p.evaluate(() => { closeAll(); openComments('a3') }); await w(500); t(await p.evaluate(() => /Kısa yazı/.test(document.querySelector('.cm-cap').textContent) && /Henüz yorum yok/.test(document.querySelector('#cmtList').textContent)), 'yorum yokken de görünür'); await shot('ya2');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
