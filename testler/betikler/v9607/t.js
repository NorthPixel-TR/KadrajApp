// 9.6.7 profil / grup fotoğrafı kırpma ekranı
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    // 900x600: sol kırmızı, orta yeşil, sağ mavi şerit
    window.RES = (w = 900, h = 600) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); ['#e00000', '#00c000', '#0000e0'].forEach((k, i) => { g.fillStyle = k; g.fillRect(w / 3 * i, 0, w / 3 + 1, h) }); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 6, h / 2, h / 12, 0, 7); g.fill(); return c };
    window.PX = async (u, x, y) => { const im = await loadImg(u), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(Math.round(x * (im.width - 1)), Math.round(y * (im.height - 1)), 1, 1).data; return d[0] > 200 && d[1] > 200 && d[2] > 200 ? 'b' : d[0] > 120 ? 'K' : d[1] > 100 ? 'Y' : d[2] > 120 ? 'M' : '?' };
    window.pickImage = async () => ({ img: RES() }); go('edit');
  }); await w(700);
  const ac = async () => { await p.click('#editAvBtn'); await w(350) }, kutu = () => p.evaluate(() => { const q = document.querySelector('.avc-s').getBoundingClientRect(), i = document.querySelector('.avc-s i').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, N: i.width, sig: i.left >= 0 && i.right <= innerWidth && Math.abs(i.left + i.width / 2 - q.left - q.width / 2) < 1 } });
  const av0 = await p.evaluate(() => me().avatar);
  await ac(); let k = await kutu(); t(k.sig && k.N > 250, 'yuvarlak çerçeve ortada ' + JSON.stringify(k)); await shot('kirp1');
  await p.click('[data-avc="x"]'); await w(250); t(await p.evaluate(a => me().avatar === a && !document.querySelector('.avc'), av0), 'vazgeçince fotoğraf değişmiyor');
  // sürükle: resmi sağa çek → soldaki kırmızı şerit çerçeveye gelir, kenarda durur
  await ac(); await p.mouse.move(k.x, k.y); await p.mouse.down(); await p.mouse.move(k.x + 60, k.y, { steps: 4 }); await p.mouse.move(k.x + 900, k.y, { steps: 4 }); await p.mouse.up(); await w(100); await shot('kirp2'); await p.click('[data-avc="ok"]'); await w(400);
  let r = await p.evaluate(async () => { const a = me().avatar, im = await loadImg(a); return [im.width, im.height, await PX(a, .02, .5), await PX(a, .25, .5), await PX(a, .7, .5), Math.round(a.length / 1024), document.querySelector('#editAv').src === a] }); t(r[0] === 320 && r[1] === 320 && r[2] === 'K' && r[3] === 'b' && r[4] === 'Y' && r[5] < 60 && r[6], 'sürükleyince sol taraf, boşluk yok, 320 px ' + r);
  // tekerlekle yakınlaştır: imlecin altı yerinde
  await ac(); await p.mouse.move(k.x - k.N * .3, k.y); for (let i = 0; i < 6; i++) await p.mouse.wheel(0, -300); await w(150); r = await p.evaluate(() => +document.querySelector('.avc-z input').value); await p.click('[data-avc="ok"]'); await w(300); t(r === 100, 'en çok 5 kat ' + r);
  // kaydırıcı + döndürme
  await ac(); await p.evaluate(() => { const i = document.querySelector('.avc-z input'); i.value = 40; i.dispatchEvent(new Event('input')) }); await w(80); await p.evaluate(() => { const i = document.querySelector('.avc-z input'); i.value = 0; i.dispatchEvent(new Event('input')) }); await p.click('[data-avc="r"]'); await w(80); await p.mouse.move(k.x, k.y); await p.mouse.down(); await p.mouse.move(k.x, k.y + 600, { steps: 4 }); await p.mouse.up(); await p.click('[data-avc="ok"]'); await w(400);
  r = await p.evaluate(async () => [await PX(me().avatar, .5, .02), await PX(me().avatar, .5, .25), await PX(me().avatar, .5, .8)]); t(r.join('') === 'KbY', 'döndürünce sol taraf üstte ' + r);
  // iki parmak
  await ac(); const cdp = await p.context().newCDPSession(p), T = (type, a) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: a.map(([x, y], id) => ({ x, y, id })) });
  await T('touchStart', [[k.x - 40, k.y], [k.x + 40, k.y]]); for (let i = 1; i <= 5; i++) await T('touchMove', [[k.x - 40 - 12 * i, k.y], [k.x + 40 + 12 * i, k.y]]); await T('touchEnd', []); await w(120); r = await p.evaluate(() => +document.querySelector('.avc-z input').value); t(r > 45 && r < 70, 'iki parmakla 2,5 kat ' + r); await shot('kirp3');
  await p.keyboard.press('Escape'); await w(250); t(await p.evaluate(() => !document.querySelector('.avc')), 'Esc kapatıyor');
  // küçük ve çok uzun resim
  r = await p.evaluate(async () => { const o = []; for (const [a, b] of [[40, 40], [100, 2000]]) { const s = avCrop(RES(a, b)); await sleep(120); document.querySelector('[data-avc="ok"]').click(); const u = await s; o.push((await loadImg(u)).width + await PX(u, .5, .01) + await PX(u, .5, .99)) } return o }); t(r[0] === '320YY' && r[1] === '320bb', 'küçük ve uzun resim ' + r);
  // grup fotoğrafı
  await p.evaluate(() => { closeAll(); openChat('g:gr-1') }); await w(700); await p.evaluate(() => { groupMenu('gr-1') }); await w(400); r = await p.evaluate(async () => { const b = document.querySelector('#gmP'); if (!b) return 'yok'; const o = S.chats['gr-1'].photo; b.click(); await sleep(350); document.querySelector('[data-avc="ok"]').click(); await sleep(400); const f = S.chats['gr-1'].photo; return f !== o && (await loadImg(f)).width === 320 }); t(r === true, 'grup fotoğrafı ' + r);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
