// 9.7.0 okunmamış mesaj sayısı + Neler yeni
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); window.SAY = 0; const o = admOnceW; admOnceW = (...a) => { SAY++; return o(...a) };
    window.YAZ = async (key, k, from) => { const c = keyInfo(key).cid, T = now(); for (let i = 0; i < k; i++) await DB.set(`chats/${c}/msgs/z${T}${i}`, { from, at: T + i, text: 'yeni ' + i }); await DB.update('chats/' + c, { last: { text: 'yeni ' + (k - 1), from, at: T + k - 1 }, updatedAt: T + k - 1 }) };
    for (const k of ['u:u2', 'g:gr-1']) await DB.update('chats/' + keyInfo(k).cid, { reads: { u1: now() } }); await sleep(30); await YAZ('u:u2', 3, 'u2'); await YAZ('g:gr-1', 120, 'u3'); await sleep(200); tab('chats');
  }); await w(1300);
  const rz = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#main .udot')].map(e => [e.dataset.uc, e.textContent + (e.classList.contains('n') ? '' : '·')])));
  let r = await rz(); t(r['u:u2'] === '3' && r['g:gr-1'] === '99+', 'sayılar ' + JSON.stringify(r)); await shot('say1');
  r = await p.evaluate(() => { const e = document.querySelector('.udot.n'), q = e.getBoundingClientRect(), k = e.closest('.row').getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height), q.right <= k.right, getComputedStyle(e).color !== getComputedStyle(e).backgroundColor, e.getAttribute('aria-label')] }); t(r[0] >= 20 && r[1] === 21 && r[2] && r[3], 'rozet ' + r);
  const s1 = await p.evaluate(() => SAY); await p.evaluate(async () => { for (let i = 0; i < 5; i++) { render(false); await sleep(60) } }); await w(600); t(await p.evaluate(() => SAY) === s1 && s1 === 2, 'yeniden çizimde tekrar saymıyor ' + s1);
  await p.evaluate(() => YAZ('u:u2', 2, 'u2')); await w(1200); r = await rz(); t(r['u:u2'] === '5', 'yeni mesaj gelince artıyor ' + r['u:u2']);
  await p.evaluate(() => openChat('u:u2')); await w(900); await p.evaluate(() => back()); await w(900); r = await rz(); t(!('u:u2' in r), 'okuyunca kalkıyor'); await p.evaluate(() => YAZ('u:u2', 1, 'u2')); await w(1200); r = await rz(); t(r['u:u2'] === '1', 'sonra yeniden 1 ' + r['u:u2']);
  // çevrimdışı: nokta
  r = await p.evaluate(async () => { Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false }); delete UNC[keyInfo('u:u2').cid]; const a = SAY; render(false); await sleep(700); const e = document.querySelector('.udot[data-uc="u:u2"]'); const x = [SAY === a, !!e, e && !e.classList.contains('n')]; delete navigator.onLine; return x }); t(r.every(Boolean), 'çevrimdışı nokta kalıyor ' + r);
  await p.evaluate(() => { showWhatsNew(true) }); await w(700); r = await p.evaluate(() => { const l = document.querySelector('[data-layer="whatsnew"]'); return [(l.innerText.match(/Bir kerede herkese gönder|Sesli mesajı önce dinle|Yorumlar canlandı|Profil fotoğrafını kendin ayarla/g) || []).length, /5\.7/.test(l.innerText), !/undefined/.test(l.innerHTML)] }); t(r[0] === 4 && r[1] && r[2], 'Neler yeni ' + r); await shot('say2');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
