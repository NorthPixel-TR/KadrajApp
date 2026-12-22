// 9.5.4 Sohbet ayrıntıları: son 300'den eski fotoğraf ve bağlantılar
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms);
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    const c = cidFor('u1', 'u2'), T = Date.now() - 864e5 * 9, k = document.createElement('canvas'); k.width = k.height = 80; const g = k.getContext('2d');
    const wc = DB.watchCol; DB.watchCol = () => () => { };
    for (let i = 0; i < 540; i++) {
      const m = { from: i % 3 ? 'u2' : 'u1', at: T + i * 6e4, text: 'mesaj ' + i };
      if (i % 60 === 5) { g.fillStyle = `hsl(${i},60%,50%)`; g.fillRect(0, 0, 80, 80); m.text = ''; m.img = k.toDataURL('image/jpeg') }
      if (i === 20) m.text = 'bak https://ornek.com/eski';
      await DB.set(`chats/${c}/msgs/e${i}`, m)
    }
    DB.watchCol = wc; openChat('u:u2')
  }); await w(1500);
  const st = () => p.evaluate(() => ({ g: document.querySelectorAll('.ci-grid img').length, l: document.querySelectorAll('.ci-links a').length, b: document.querySelector('[data-cie]')?.innerText || '', m: S.msgs.length, ciz: document.querySelectorAll('#msgs .msg[data-mid]').length }));
  await p.evaluate(() => chatInfo()); await w(500); const a = await st();
  t(a.m === 300 && a.b === 'Daha eskileri getir', 'önce son 300, düğme var ' + JSON.stringify(a));
  await p.evaluate(() => document.querySelector('[data-cie]').scrollIntoView({ block: 'end' })); await w(200);
  if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/ci${W}.png` });
  let r = await p.evaluate(() => { const q = document.querySelector('[data-cie]').getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth && q.height >= 32 }); t(r, 'düğme ekrana sığıyor');
  await p.click('[data-cie]'); await w(900); const c = await st();
  t(c.g > a.g && !c.b && c.m > 500, 'eski fotoğraflar geldi, bitince düğme kalktı ' + JSON.stringify(c)); t(c.ciz <= a.ciz + 60, 'arkadaki sohbet şişmedi');
  await p.click('[data-cit="links"]'); await w(200); r = await st(); t(r.l === 1, 'eski bağlantı görünüyor');
  await p.evaluate(() => { closeAll(); tab('chats') }); await w(300); await p.evaluate(() => openChat('u:u2')); await w(800);
  r = await p.evaluate(async () => {
    const o = admOnceW; admOnceW = async () => { throw new Error('ağ') }; chatInfo(); await sleep(300); document.querySelector('[data-cie]').click(); await sleep(300);
    const q = document.querySelector('[data-cie]'), s = [q && !q.disabled, document.querySelector('#toasts').innerText]; admOnceW = o; return s
  }); t(r[0] && /alınamadı/.test(r[1]), 'okunamazsa uyarı, düğme duruyor ' + r);
  await p.evaluate(() => { closeAll(); tab('chats'); openChat('g:gr-1') }); await w(700);
  r = await p.evaluate(() => { chatInfo(); return !document.querySelector('[data-cie]') }); t(r, 'kısa sohbette düğme yok');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
