// 9.6.8 paylaşma penceresi: çoklu seçim, arama, mesaj, hikâyende paylaş
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); const o = P('u2');
    for (let i = 0; i < 9; i++) await DB.set('profiles/k' + i, { uid: 'k' + i, username: 'kisi' + i, name: i === 3 ? 'Çok Uzun Adlı Bir Arkadaş Işıl' : 'Kişi ' + i, avatar: o.avatar, following: {}, createdAt: 1 });
    await DB.set('posts/m1', { uid: 'u3', at: Date.now(), kind: 'note', text: 'paylaşılacak not', bg: 1 }); await sleep(250); openShare('m1');
  }); await w(500);
  let r = await p.evaluate(() => ({ n: document.querySelectorAll('.shr>button').length, ilk: document.querySelector('.shr b').textContent, bot: [...document.querySelectorAll('[data-sendto]')].some(b => /bot/.test(b.dataset.sendto)), g: getComputedStyle(document.querySelector('.shr-g')).display, st: !!document.querySelector('#shSt'), sig: document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.shr>button')].every(b => { const q = b.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth }) }));
  t(r.n >= 14 && r.ilk === 'Meydan' && !r.bot && r.g === 'none' && r.st && r.sig, 'ızgara ' + JSON.stringify(r)); await shot('pay1');
  await p.fill('#shQ', 'isil'); await w(80); r = await p.evaluate(() => [...document.querySelectorAll('.shr>button')].filter(b => b.offsetWidth).map(b => b.dataset.sendto).join()); t(r === 'u:k3', 'arama (Türkçe harfsiz) ' + r);
  await p.click('[data-sendto="u:k3"]'); await p.fill('#shQ', 'zzz'); await w(60); t(await p.evaluate(() => /bulunamadı/.test(document.querySelector('.shr').innerText)), 'sonuç yok'); await p.fill('#shQ', '');
  await p.click('[data-sendto="g:gr-1"]'); await p.click('[data-sendto="u:u2"]'); await p.click('[data-sendto="u:k0"]'); await p.click('[data-sendto="u:k0"]'); await w(80);
  r = await p.evaluate(() => [document.querySelector('#shGo').textContent, document.querySelectorAll('.shr [aria-checked="true"]').length, !!document.querySelector('#shSt').offsetWidth]); t(r[0] === 'Gönder (3)' && r[1] === 3 && !r[2], 'üç seçim, bir vazgeçme ' + r);
  await p.fill('#shTx', 'buna bak'); await shot('pay2');
  // u2'ye gitmesin → seçili kalsın, sonra yeniden gitsin
  r = await p.evaluate(async () => { const f = sendMessage; window.G = []; sendMessage = async (k, d) => { G.push(k + ':' + d.post + ':' + d.text); return k === 'u:u2' ? false : f(k, d) }; document.querySelector('#shGo').click(); await sleep(900); const a = [G.length, [...document.querySelectorAll('.shr [aria-checked="true"]')].map(b => b.dataset.sendto).join(), document.querySelector('#toasts').innerText]; sendMessage = f; document.querySelector('#shGo').click(); await sleep(700); return [...a, !!document.querySelector('.shr')] });
  t(r[0] === 3 && r[1] === 'u:u2' && /1 kişiye gönderilemedi/.test(r[2]) && !r[3], 'gitmeyen seçili kalıyor, tekrar gönderilebiliyor ' + JSON.stringify(r));
  r = await p.evaluate(async () => { const o = []; for (const k of ['u:k3', 'g:gr-1', 'u:u2']) { const c = keyInfo(k).cid, L = Object.entries(JSON.parse(localStorage.kadraj_db || '{}')).length; o.push(((S.chats[c] || {}).last || {}).text) } return o }); t(r.every(x => x === 'buna bak'), 'mesaj üç sohbete de gitti ' + r);
  t(await p.evaluate(() => { openShare('m1'); const L = [...document.querySelectorAll('.shr b')].map(x => x.textContent); closeAll(); return L.at(-1) === 'Kendine not' && !L.includes(me().name) }), 'kendim yalnızca Kendine not olarak');
  await p.evaluate(() => openChat('u:u2')); await w(800); r = await p.evaluate(() => { const e = document.querySelector('#msgs .mrow.me:last-of-type .msg') || [...document.querySelectorAll('#msgs .mrow.me .msg')].at(-1); return [!!e.querySelector('.mp[data-open="m1"]'), /buna bak/.test(e.innerText)] }); t(r[0] && r[1], 'sohbette paylaşım + yazı ' + r); await shot('pay3');
  r = await p.evaluate(async () => { openShare('m1'); await sleep(200); [...document.querySelectorAll('.shr>button')].slice(0, 12).forEach(b => b.click()); return [document.querySelectorAll('.shr [aria-checked="true"]').length, document.querySelector('#toasts').innerText] }); t(r[0] === 10 && /en çok 10/.test(r[1]), 'en çok 10 ' + r[0]);
  r = await p.evaluate(async () => { closeAll(); openShare('m1'); await sleep(200); document.querySelector('#shSt').click(); await sleep(700); return [S.cmp && S.cmp.kind, !!document.querySelector('[data-layer="composer"]'), !document.querySelector('.shr')] }); t(r[0] === 'story' && r[1] && r[2], 'Hikâyende paylaş ' + r);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
