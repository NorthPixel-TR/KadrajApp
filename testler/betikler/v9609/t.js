// 9.6.9 açılan paylaşımın altında devamı
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); const T = Date.now(); for (const k of Object.keys(S.posts)) await DB.del('posts/' + k);
    for (let i = 0; i < 16; i++) await DB.set('posts/a' + i, { uid: 'u2', at: T - i * 6e6, kind: 'note', text: 'not ' + i, bg: i % 6 });
    await DB.set('posts/arsiv', { uid: 'u2', at: T - 3.1 * 6e6, kind: 'note', text: 'arşivde', bg: 1, arch: 1 }); await DB.set('posts/b0', { uid: 'u1', at: T - 100, kind: 'note', text: 'benimki', bg: 2 }); await DB.set('posts/b1', { uid: 'u1', at: T - 200, kind: 'note', text: 'benimki eski', bg: 3 });
    await sleep(250); go('profile', { uid: 'u2' });
  }); await w(700);
  const L = () => p.evaluate(() => [...document.querySelectorAll('#main article')].map(a => (a.innerText.match(/not \d+|benimki( eski)?/) || ['?'])[0]).join());
  await p.click('.grid [data-open="a2"]'); await w(500); let r = await L(); t(r === 'not 2,not 3,not 4,not 5,not 6,not 7,not 8,not 9,not 10,not 11,not 12', 'sırayla devamı, arşivdeki yok ' + r);
  r = await p.evaluate(() => [document.querySelector('.pm-h').textContent, document.querySelector('#main').scrollTop, document.documentElement.scrollWidth <= innerWidth]); t(/diğer paylaşımlar/.test(r[0]) && r[1] === 0 && r[2], 'başlık, üstten açılıyor ' + r);
  await p.evaluate(() => { const h = document.querySelector('.pm-h'); document.querySelector('#main').scrollTop = h.offsetTop - 300 }); await w(150); await shot('dev1');
  await p.evaluate(() => { const m = document.querySelector('#main'); m.scrollTop = m.scrollHeight }); await w(150); const y = await p.evaluate(() => document.querySelector('#main').scrollTop); await p.click('.pm-b'); await w(300);
  r = await p.evaluate(() => [document.querySelectorAll('#main article').length, !!document.querySelector('.pm-b'), document.querySelector('#main').scrollTop]); t(r[0] === 14 && !r[1] && Math.abs(r[2] - y) < 60, 'daha fazla: yerinde sürüyor ' + r + ' ' + y);
  await p.evaluate(() => document.querySelector('#main article:nth-of-type(3) [data-like]').click()); await w(300); r = await p.evaluate(() => [iLike('a4'), document.querySelectorAll('#main article').length]); t(r[0] && r[1] === 14, 'alttaki beğenilebiliyor ' + r);
  await p.evaluate(() => back()); await w(500); t(await p.evaluate(() => S.route.name === 'profile'), 'geri profile dönüyor');
  // ızgara dışından (bildirim gibi): aynı kişinin eskileri; alttaki silinince sayfa kapanmaz
  await p.evaluate(() => go('post', { id: 'b0' })); await w(400); t(await L() === 'benimki,benimki eski', 'başka yerden açınca eskiler');
  await p.evaluate(() => deletePost('b1')); await w(400); r = await p.evaluate(() => S.route.name); t(r === 'post' && await L() === 'benimki', 'alttakini silince sayfada kalıyor'); await p.evaluate(() => deletePost('b0')); await w(400); t(await p.evaluate(() => S.route.name !== 'post'), 'açık olan silinince geri');
  // gizli hesap
  r = await p.evaluate(async () => { const o = S.profiles; S.profiles = { ...o, u2: { ...o.u2, private: true }, u1: { ...o.u1, following: {} } }; go('post', { id: 'a1' }); await sleep(300); const c = document.querySelectorAll('#main article').length; S.profiles = o; return c }); t(r === 0, 'gizli hesapta görünmüyor');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
