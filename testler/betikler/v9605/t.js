// 9.6.5 yorumlar: geri al, yarım yorum, toplanan yanıtlar, bildirimden yoruma gitme
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); const T = Date.now();
    const C = { a: { uid: 'u1', text: 'benim yorumum', at: T - 9e6, likes: { u2: T - 1e6 } } };
    for (let i = 0; i < 25; i++) C['x' + i] = { uid: 'u3', text: 'yorum ' + i, at: T - 8e6 + i * 1e4 };
    for (let i = 0; i < 5; i++) C['r' + i] = { uid: 'u2', text: 'yanıt ' + i, at: T - 5e6 + i * 1e4, re: 'x20' };
    for (let i = 0; i < 2; i++) C['k' + i] = { uid: 'u2', text: 'kısa ' + i, at: T - 5e6 + i * 1e4, re: 'a' };
    await DB.set('posts/m1', { uid: 'u1', at: T - 9e6, kind: 'note', text: 'uzun sohbet', bg: 1 }); await DB.set('posts/m2', { uid: 'u2', at: T - 9e6, kind: 'note', text: 'diğer', bg: 2 });
    await DB.set('meta/m1', { likes: {}, votes: {}, comments: C }); await sleep(200); openComments('m1');
  }); await w(500);
  const cs = () => p.evaluate(() => [...document.querySelectorAll('#cmtList .cmt')].map(e => e.dataset.cid));
  let r = await cs(); t(!r.includes('r0') && r.includes('k0') && r.includes('k1'), 'çok yanıt toplu, az yanıt açık ' + r.length);
  r = await p.evaluate(() => document.querySelector('.cm-more')?.textContent); t(r === '5 yanıtı gör', r);
  await p.click('.cm-more'); await w(150); r = await cs(); t(['r0', 'r4'].every(x => r.includes(x)) && r.indexOf('r0') === r.indexOf('x20') + 1, 'yanıtlar açıldı, yerinde');
  // sil + geri al
  await p.click('[data-delc="a"]'); await w(300); r = await cs(); t(!r.includes('a') && await p.evaluate(() => /Yorum silindi/.test(document.querySelector('#cmUn')?.innerText || '')), 'silindi, geri al çıktı'); await shot('yor1');
  await p.click('#cmUn button'); await w(300); r = await p.evaluate(() => [S.meta.m1.comments.a, !!document.querySelector('#cmUn')]); t(r[0] && r[0].text === 'benim yorumum' && r[0].likes.u2 && !r[1], 'geri al yorumu beğenisiyle getiriyor');
  await p.click('[data-delc="a"]'); await w(6400); r = await p.evaluate(() => [!!S.meta.m1.comments.a, !!document.querySelector('#cmUn')]); t(!r[0] && !r[1], 'süre dolunca kalıcı ' + r);
  // yarım yorum
  await p.click('[data-crep="x20"]'); await p.keyboard.type('yarım kald'); await w(100); await p.evaluate(() => closeAll()); await w(350); await p.evaluate(() => openComments('m2')); await w(300); r = await p.evaluate(() => document.querySelector('#cmtIn').value); t(r === '', 'başka paylaşıma karışmıyor');
  await p.evaluate(() => closeAll()); await w(350); await p.evaluate(() => openComments('m1')); await w(300); r = await p.evaluate(() => [document.querySelector('#cmtIn').value, S.cmRe && S.cmRe.id, document.querySelector('.cm-rb').innerText]); t(/yarım kald$/.test(r[0]) && r[1] === 'x20' && /yanıt veriyorsun/.test(r[2]), 'yarım yorum ve kime yanıt olduğu duruyor ' + r);
  await p.click('#cmtIn'); await p.keyboard.press('Enter'); await w(400); r = await p.evaluate(() => { const c = Object.values(S.meta.m1.comments).filter(Boolean).at(-1), e = [...document.querySelectorAll('.cmt')].some(x => /yarım kald/.test(x.innerText)); return [c.re, e, document.querySelector('#cmtIn').value] }); t(r[0] === 'x20' && r[1] && r[2] === '', 'gönderilen yanıt görünür (başlık açık) ' + r);
  await p.evaluate(() => closeAll()); await w(350); await p.evaluate(() => openComments('m1')); await w(300); t(await p.evaluate(() => document.querySelector('#cmtIn').value === '' && !S.cmRe), 'gönderince taslak silindi');
  // bildirimden yoruma
  await p.evaluate(() => { closeAll(); S.meta.m1.comments.z = null; tab('activity') }); await w(500); await p.click('button.act-q[data-ccid="r4"]'); await w(500);
  r = await p.evaluate(() => { const e = document.querySelector('.cmt[data-cid="r4"]'); if (!e) return null; const q = e.getBoundingClientRect(), B = document.querySelector('.sheet .body').getBoundingClientRect(); return [q.top >= B.top && q.bottom <= B.bottom, e.classList.contains('cm-hl'), document.documentElement.scrollWidth <= innerWidth] }); t(r && r.every(Boolean), 'bildirimden toplu yanıta gidiyor, vurgulanıyor ' + r); await shot('yor2');
  await w(2100); t(await p.evaluate(() => !document.querySelector('.cm-hl')), 'vurgu geçiyor');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
