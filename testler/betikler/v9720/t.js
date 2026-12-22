// 9.7.20 hikâye yazısı, konum ve (Çocuk Modu'nda) ad/biyografi süzülür; uzun bulmaca adı alt satıra geçer
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 780, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); const f = cleanText; cleanText = t => t ? f(t).replace(/zurnabozuk/g, 'z***') : t; window._tx = []; const o = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { _tx.push(String(s)); return o.call(this, s, ...a) }; pickImage = () => new Promise(r => { const i = new Image(); i.onload = () => r({ img: i, src: 'img/kahve.jpg' }); i.src = 'img/kahve.jpg' }); openComposer('story') }); await w(1200);
  await p.evaluate(() => { _tx.length = 0 }); await p.fill('#cTxt', 'bak zurnabozuk geldi'); await w(100);
  t(await p.evaluate(() => _tx.some(x => x.includes('z***')) && !_tx.some(x => x.includes('zurnabozuk'))), 'hikâye yazısı süzülüyor');
  await p.evaluate(() => { closeAll(); go('edit') }); await w(400); await p.fill('#eBio', 'ben zurnabozuk'); await p.evaluate(() => document.querySelector('#eBio').form.requestSubmit()); await w(500);
  t(await p.evaluate(() => S.profiles[S.uid].bio) === 'ben zurnabozuk', 'normal hesapta biyografi değişmez');
  await p.evaluate(() => { S.profiles[S.uid].child = true; S.profiles = { ...S.profiles }; go('edit') }); await w(400); await p.fill('#eBio', 'yine zurnabozuk'); await p.evaluate(() => document.querySelector('#eBio').form.requestSubmit()); await w(500);
  t(await p.evaluate(() => S.profiles[S.uid].bio) === 'yine z***', "Çocuk Modu'nda biyografi süzülür");
  await p.evaluate(() => { go('chess'); pzList() }); await w(700); t(await p.evaluate(() => { const L = [...document.querySelectorAll('.pzit b')]; return L.length > 50 && L.every(e => e.scrollWidth <= e.clientWidth + 1) }), 'bulmaca adları kesilmiyor');
  await p.evaluate(() => document.querySelectorAll('.pzit')[21].scrollIntoView({ block: 'center' })); await w(200); await shot('bz');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
