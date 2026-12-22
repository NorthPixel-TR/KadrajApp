// 9.7.15 giriş ekranları: ikincil düğme, şifreyi göster, sürüm yazısı üst üste binmiyor
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, W < 370 ? 640 : 800, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); closeAll(); fbWelcome() }); await w(900); await shot('gr1');
  t(await p.evaluate(() => getComputedStyle(document.querySelector('#wLog')).backgroundColor !== getComputedStyle(document.querySelector('#wReg')).backgroundColor), 'Giriş yap ikincil görünüyor');
  t(await p.evaluate(() => { const e = document.querySelector('#k51Ver'); return !e || getComputedStyle(e).display === 'none' }), 'sürüm yazısı girişte yok');
  await p.click('#wReg'); await w(500); await shot('gr2'); await p.fill('#rName', 'Deneme Kişi'); t(await p.inputValue('#rUser') !== '', 'ad yazınca kullanıcı adı önerisi');
  await p.fill('#rPw', 'gizli123'); await p.click('[data-pw="rPw"]'); await w(150); t(await p.evaluate(() => document.querySelector('#rPw').type === 'text' && document.querySelector('#rPw').placeholder === 'En az 6 karakter'), 'şifreyi göster');
  await p.click('[data-pw="rPw"]'); await w(100); t(await p.evaluate(() => document.querySelector('#rPw').type === 'password'), 'yeniden gizle');
  await p.click('#toLogin'); await w(400); await shot('gr3'); t(await p.evaluate(() => !!document.querySelector('#logF')), 'girişe geçiş');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
