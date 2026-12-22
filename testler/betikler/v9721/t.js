// 9.7.21 hikâye taslağı: yazı/çıkartma varsa kapanınca saklanır, aynen geri açılır, paylaşılınca silinir
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 780, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  const L = () => p.evaluate(async () => (await K62.list('taslak')).map(r => ({ id: r.id, kind: r.kind, text: r.text, sty: r.sty, blob: !!(r.imgs[0] || {}).blob })));
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); window._own = 0; pickImage = async () => { const im = await loadImg('img/kahve.jpg'); if (!_own) return { img: im, src: 'img/kahve.jpg' }; const c = document.createElement('canvas'); c.width = 300; c.height = 500; const x = c.getContext('2d'); x.fillStyle = '#0a0'; x.fillRect(0, 0, 300, 500); return { img: c, src: null } }; openComposer('story') }); await w(1200);
  await p.evaluate(() => closeLayer('composer')); await w(500); t((await L()).length === 0, 'boş hikâye taslak olmaz');
  await p.evaluate(() => openComposer('story')); await w(900); await p.evaluate(() => { _own = 1 }); await p.click('#cRe'); await w(500); await p.fill('#cTxt', 'Yarım kalan hikâye'); await p.click('[data-stc="6"]'); await p.click('#cTb');
  await p.evaluate(() => { S.cmp.st.push({ t: 'loc', v: 'Yozgat', x: 300, y: 900, s: 1 }); S.cmp.tx = 250; S.cmp.ty = 300; closeLayer('composer') }); await w(700);
  let a = await L(); t(a.length === 1 && a[0].kind === 'story' && a[0].text === 'Yarım kalan hikâye' && a[0].blob, 'yazılı hikâye taslaklara kaydedilir (kendi fotoğrafıyla)');
  await p.evaluate(() => dftSheet()); await w(700); t(await p.evaluate(() => { const e = document.querySelector('.dft-i'); return e && /Hikâye/.test(e.textContent) && e.querySelector('img').naturalWidth > 0 }), 'taslaklarda resmiyle görünür'); await shot('ht1');
  await p.click('.dft-o'); await w(1000);
  t(await p.evaluate(() => { const c = S.cmp; return c.kind === 'story' && c.text === 'Yarım kalan hikâye' && c.tk === 6 && c.tb === 1 && c.tx === 250 && c.ty === 300 && c.st.length === 1 && c.st[0].v === 'Yozgat' && document.querySelector('#cTxt').value === c.text }), 'yazı, renk, yer ve çıkartma aynen döner');
  t(await p.evaluate(() => { const d = document.querySelector('#cCv').getContext('2d').getImageData(600, 1200, 1, 1).data; return d[1] > 140 && d[0] < 40 }), 'doğru fotoğraf'); await shot('ht2');
  await p.evaluate(() => closeLayer('composer')); await w(600); t((await L()).length === 1, 'yeniden kapatınca ikinci kopya oluşmaz');
  await p.evaluate(async () => dftOpen((await K62.list('taslak'))[0])); await w(900); await p.evaluate(() => publishComposer()); await w(1800);
  t(await p.evaluate(() => Object.values(S.stories).some(s => s.uid === S.uid)) && (await L()).length === 0, 'paylaşılınca taslak silinir');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
