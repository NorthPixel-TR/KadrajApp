// 9.7.23 boş anı defteri tek satır; başkasının profilinde alt menüde Ben seçili değil
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 780, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); tab('profile') }); await w(700);
  const cur = () => p.evaluate(() => [...document.querySelectorAll('#dock [aria-current]')].map(e => e.dataset.tab).join()), h = () => p.evaluate(() => Math.round(document.querySelector('.gbs').getBoundingClientRect().height));
  t(await cur() === 'profile', 'kendi profilimde Ben seçili'); t(await h() < 75, 'boş defter tek satır ' + await h()); await shot('ad1');
  await p.evaluate(() => go('profile', { uid: 'u2' })); await w(600); t(await cur() === '', 'başkasının profilinde seçili değil'); t(await h() < 75, 'Anı bırak tek satır ' + await h()); await shot('ad2');
  await p.click('.gbadd'); await w(600); t(await p.evaluate(() => !!document.querySelector('#gbGo')), 'dokununca yazma penceresi açılır'); await p.evaluate(() => closeAll()); await w(300);
  await p.evaluate(() => { back(); openChat('u:u2') }); await w(500); await p.evaluate(() => { back(); tab('chats') }); await w(400); t(await cur() === 'chats', 'öteki sekmeler çalışıyor');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
