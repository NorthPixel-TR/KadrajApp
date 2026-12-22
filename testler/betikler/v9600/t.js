// 9.6.0 Göndermeden önce önizleme: yazı, döndürme, kalem, çoklu, vazgeçme, yapıştırma, video
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); openChat('u:u2');
    window.foto = async (h, a = 1200, b = 900) => { const c = document.createElement('canvas'); c.width = a; c.height = b; const g = c.getContext('2d'); const q = g.createLinearGradient(0, 0, a, b); q.addColorStop(0, `hsl(${h},70%,60%)`); q.addColorStop(1, `hsl(${h + 60},60%,30%)`); g.fillStyle = q; g.fillRect(0, 0, a, b); g.fillStyle = '#fff'; g.fillRect(0, 0, a / 4, b / 4); return loadImg(c.toDataURL('image/jpeg')) };
    window.benim = () => S.msgs.filter(m => m.from === S.uid)
  }); await w(900);
  const n0 = await p.evaluate(() => benim().length);
  // tek fotoğraf + yazı
  await p.evaluate(async () => { kvChatSend('u:u2', [{ img: await foto(200) }]) }); await w(400);
  let r = await p.evaluate(() => ({ ac: !!document.querySelector('.kpv'), n: benim().length, strip: document.querySelector('.kpv-t').hidden, undo: document.querySelector('[data-kpv="undo"]').hidden, to: document.querySelector('.kpv-to').textContent }));
  t(r.ac && r.n === n0 && r.strip && r.undo && r.to, 'önizleme açılıyor, hemen gitmiyor ' + JSON.stringify(r));
  await p.fill('.kpv textarea', 'bak ne güzel oldu değil mi, dün akşam çektim'); await shot('kpv1');
  await p.click('[data-kpv="go"]'); await w(900);
  r = await p.evaluate(() => { const m = benim().at(-1), e = document.getElementById('m-' + m.id), im = e.querySelector('img.att').getBoundingClientRect(), q = e.getBoundingClientRect(); return { n: benim().length, x: m.text, hd: !!m.hd, dar: Math.round(q.width - im.width), kap: !document.querySelector('.kpv'), cp: !!e.closest('.cp') } });
  t(r.n === n0 + 1 && /dün akşam/.test(r.x) && r.hd && r.kap && r.cp, 'yazısıyla tek mesaj, Net kopyalı ' + JSON.stringify(r)); t(r.dar >= 0 && r.dar < 20, 'balon fotoğraf kadar geniş ' + r.dar); await shot('kpv2');
  // döndür + çiz + geri al
  await p.evaluate(async () => { kvChatSend('u:u2', [{ img: await foto(20) }]) }); await w(400);
  await p.click('[data-kpv="rot"]'); await w(80); r = await p.evaluate(() => { const c = document.querySelector('.kpv canvas'); return c.width < c.height }); t(r, 'döndürünce dik');
  await p.click('[data-kpv="ink"]'); await p.click('[data-kpvc="#FFCC00"]'); const bx = await p.locator('.kpv .ik').boundingBox();
  const ciz = async (x0, y0, x1, y1) => { await p.mouse.move(bx.x + bx.width * x0, bx.y + bx.height * y0); await p.mouse.down(); for (let i = 1; i < 8; i++)await p.mouse.move(bx.x + bx.width * (x0 + (x1 - x0) * i / 7), bx.y + bx.height * (y0 + (y1 - y0) * i / 7)); await p.mouse.up() };
  await ciz(.2, .5, .8, .5); await ciz(.5, .3, .5, .7); await w(80); await shot('kpv3');
  const sari = sel => p.evaluate(s => { const c = document.querySelector(s), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4)if (d[i] > 235 && d[i + 1] > 180 && d[i + 1] < 225 && d[i + 2] < 60 && d[i + 3] > 200) k++; return k }, sel);
  const s2 = await sari('.kpv .ik'); await p.click('[data-kpv="undo"]'); await w(80); const s1 = await sari('.kpv .ik'); t(s2 > s1 && s1 > 50, 'kalem çiziyor, geri al sonuncuyu siliyor ' + s2 + '>' + s1);
  await p.click('[data-kpv="go"]'); await w(900);
  r = await p.evaluate(async () => { const m = benim().at(-1), im = await loadImg(m.img), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const q = g.getImageData(im.width >> 1, im.height >> 1, 1, 1).data, k = g.getImageData(im.width - 12, 12, 1, 1).data; return { dik: im.width < im.height, sari: q[0] > 215 && q[2] < 90, kose: k[0] > 230 && k[2] > 230, hd: !!m.hd, u: (await hdGet(m)).slice(0, 5) } });
  t(r.dik && r.sari && r.kose && r.hd && r.u === 'blob:', 'gönderilen fotoğraf dönük, çizgili, Net kopyası da ' + JSON.stringify(r));
  // çoklu: ayrı yazılar, çıkarma, geçiş
  await p.evaluate(async () => { S.replyTo = { mid: S.msgs[0].id, from: 'u2', text: 'alıntı' }; kvChatSend('u:u2', [{ img: await foto(0) }, { img: await foto(120, 900, 1200) }, { img: await foto(240) }]) }); await w(500);
  await p.fill('.kpv textarea', 'birinci'); await p.click('[data-kpvi="2"]'); await w(60); r = await p.evaluate(() => [document.querySelector('.kpv textarea').value, document.querySelector('.kpv-n').textContent]); t(r[0] === '' && r[1] === '3 / 3', 'her fotoğrafın yazısı ayrı ' + r);
  await p.fill('.kpv textarea', 'üçüncü'); await p.click('[data-kpvi="1"]'); await w(80); await shot('kpv4'); await p.click('[data-kpv="rm"]'); await w(80); r = await p.evaluate(() => [document.querySelectorAll('.kpv-i').length, document.querySelector('.kpv textarea').value]); t(r[0] === 2 && r[1] === 'üçüncü', 'biri çıkarıldı, sıradaki seçili ' + r);
  const n1 = await p.evaluate(() => benim().length); await p.click('[data-kpv="go"]'); await w(1500); r = await p.evaluate(() => { const L = benim(); return { n: L.length, t: L.slice(-2).map(m => m.text), rep: L.slice(-2).map(m => !!m.reply) } }); t(r.n === n1 + 2 && r.t.join() === 'birinci,üçüncü' && r.rep.join() === 'true,false', 'ikisi sırayla, yanıt ilkinde ' + JSON.stringify(r));
  // vazgeçme
  await p.evaluate(async () => { kvChatSend('u:u2', [{ img: await foto(90) }]) }); await w(400); await p.click('[data-kpv="x"]'); await w(200); r = await p.evaluate(() => [!document.querySelector('.kpv'), benim().length]); t(r[0] && r[1] === n1 + 2, 'boşken çarpı kapatıyor, gitmiyor');
  await p.evaluate(async () => { kvChatSend('u:u2', [{ img: await foto(90) }]) }); await w(400); await p.fill('.kpv textarea', 'x'); await p.click('[data-kpv="x"]'); await w(250); r = await p.evaluate(() => [!!document.querySelector('.kpv'), /Vazgeçilsin mi/.test(document.querySelector('#overlay').innerText)]); t(r[0] && r[1], 'yazı varken soruyor'); await p.evaluate(() => closeAll()); await w(300);
  // geri tuşu
  await p.evaluate(async () => { kvChatSend('u:u2', [{ img: await foto(90) }]) }); await w(400); r = await p.evaluate(async () => { kBack(); await sleep(200); return [!document.querySelector('.kpv'), S.route.name, benim().length] }); t(r[0] && r[1] === 'chat' && r[2] === n1 + 2, 'geri tuşu yalnızca önizlemeyi kapatıyor ' + r);
  // yapıştırma
  r = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; c.getContext('2d').fillRect(0, 0, 300, 200); const f = new File([await new Promise(z => c.toBlob(z))], 'a.png', { type: 'image/png' }), d = new DataTransfer(); d.items.add(f); document.querySelector('#msgIn').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); await sleep(500); const a = !!document.querySelector('.kpv'); closeAll(); return a }); t(r, 'kutuya fotoğraf yapıştırınca önizleme');
  // video öğesi ve sığma
  r = await p.evaluate(async () => { kvChatSend('u:u2', [{ video: new File([new Uint8Array(40)], 'v.mp4', { type: 'video/mp4' }) }, { img: await foto(1, 400, 2400) }]); await sleep(300); const a = !!document.querySelector('.kpv video') && document.querySelector('[data-kpv="ink"]').hidden; document.querySelector('[data-kpvi="1"]').click(); await sleep(100); const c = document.querySelector('.kpv canvas').getBoundingClientRect(), s = document.querySelector('.kpv-s').getBoundingClientRect(), f = document.querySelector('.kpv-go').getBoundingClientRect(); const o = [a, c.top >= s.top - 1 && c.bottom <= s.bottom + 1, f.right <= innerWidth && f.bottom <= innerHeight]; closeAll(); return o }); t(r.every(Boolean), 'video önizlemesi, uzun fotoğraf ve gönder düğmesi sığıyor ' + r);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
