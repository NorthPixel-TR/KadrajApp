// 9.7.10 bağlantılar dokunulabilir (mesaj, yorum, açıklama, not, biyografi) ve büyük emoji
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); const T = now(), cid = cidFor('u1', 'u2');
    const M = { a: ['u2', 'Şuna bak: https://ornek.com/a_b?x=1&y=2#son, güzel'], b: ['u1', 'www.google.com'], c: ['u2', '❤️'], d: ['u1', '😂👍🏽👨‍👩‍👧'], e: ['u2', 'https://kadraj.test/#u=can'], f: ['u1', 'tamam 😂'] };
    let i = 0; for (const k in M) await DB.set('chats/' + cid + '/msgs/q' + k, { from: M[k][0], text: M[k][1], at: T - 9000 + 900 * i++ });
    await DB.set('posts/lk1', { uid: 'u2', at: T - 5e5, kind: 'note', bg: 0, text: 'Oku: https://ornek.com/not' }); await DB.set('meta/lk1', { likes: {}, comments: { c1: { uid: 'u2', text: 'kaynak (https://ornek.com/yorum) @bilal #uzay', at: T } } });
    await DB.update('profiles/u2', { bio: 'sitem: ornek.com' }); window._op = []; document.addEventListener('click', e => { const a = e.target.closest('a.klk'); if (a) { _op.push([a.href, e.defaultPrevented]); e.preventDefault() } }); addEventListener('click', e => { const a = e.target.closest('a.klk'); if (a) setTimeout(() => _op.push(a.href)) }, true);
  }); await w(4300);
  const L = s => p.evaluate(s => { const d = document.createElement('div'); d.innerHTML = lkWrap(s, esc); return [d.querySelectorAll('a').length, d.querySelector('a')?.getAttribute('href') || '', d.textContent === s, d.querySelectorAll('*').length] }, s);
  let r = await L('https://ornek.com/a.'); t(r[1] === 'https://ornek.com/a' && r[2], 'sondaki nokta bağlantıya girmez');
  r = await L('(https://tr.wikipedia.org/wiki/Ay_(uydu))'); t(r[1].endsWith('(uydu)') && r[2], 'parantez dengesi');
  r = await L('posta: ali@ornek.com ve saat 3.5 geldi.tamam'); t(!r[0] && r[2], 'e-posta ve noktalı yazı bağlantı olmaz');
  r = await L('javascript:alert(1).com data:x'); t(!/^javascript/.test(r[1]) && r[2], 'javascript: açılmaz');
  r = await L('https://x.com/"onclick=alert(1) <img src=x onerror=1>'); t(r[0] === 1 && r[3] === 1 && r[2], 'HTML sızmaz');
  r = await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = richText('https://x.com/@ali#bir @can #uzay'); return [d.querySelector('a').getAttribute('href'), d.querySelectorAll('button').length, d.textContent] }); t(r[0] === 'https://x.com/@ali#bir' && r[1] === 2, 'adresteki @ ve # bozulmaz');
  await p.evaluate(() => openChat('u:u2')); await w(900); await shot('lk1');
  r = await p.evaluate(() => [document.querySelector('#m-qa a')?.getAttribute('href'), document.querySelector('#m-qc').closest('.mrow').className.includes('jm1'), document.querySelector('#m-qd').closest('.mrow').className.includes('jm3'), document.querySelector('#m-qf').closest('.mrow').className.includes('jm'), document.querySelector('#m-qd').getBoundingClientRect().right <= innerWidth]);
  t(r[0] === 'https://ornek.com/a_b?x=1&y=2#son', 'mesajda bağlantı'); t(r[1] && r[2] && !r[3] && r[4], 'yalnız emoji büyük, yazılı mesaj normal');
  const [pg] = await Promise.all([p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), p.click('#m-qa a')]); t(!!pg && p.url().startsWith('https://kadraj.test'), 'dokununca yeni sekmede açılır'); if (pg) await pg.close();
  await p.evaluate(() => { const e = document.querySelector('#m-qb a'); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })) }); await w(400); t(await p.evaluate(() => !!document.querySelector('#overlay [data-layer="menu"]')), 'bağlantıya basılı tutunca mesaj menüsü');
  await p.evaluate(() => { closeAll(); msStart('qf') }); await w(300); const c0 = p.context().pages().length; await p.click('#m-qa a', { force: true }); await w(400); t(await p.evaluate(() => MS && MS.ids.has ? MS.ids.has('qa') : MS && MS.ids.includes('qa')) && p.context().pages().length === c0, 'seçerken bağlantı açılmaz, mesaj seçilir');
  await p.evaluate(() => msEnd()); await w(200); await p.click('#m-qe a'); await w(800); t(await p.evaluate(() => S.route.name === 'profile' && S.route.params.uid === 'u3') && p.context().pages().length === c0, 'Kadraj profil bağlantısı içeride açılır');
  await p.evaluate(() => go('post', { id: 'lk1' })); await w(500); await shot('lk2'); t(await p.evaluate(() => { const a = document.querySelector('#main .note a.klk'); return !!a && a.getBoundingClientRect().height < 40 && a.parentElement.getClientRects().length && a.getBoundingClientRect().top - a.parentElement.getBoundingClientRect().top < 10 }), 'notta bağlantı');
  await p.evaluate(() => openComments('lk1')); await w(500); await shot('lk3'); t(await p.evaluate(() => document.querySelector('#cmtList a.klk')?.getAttribute('href') === 'https://ornek.com/yorum'), 'yorumda bağlantı');
  await p.evaluate(() => { closeAll(); go('profile', { uid: 'u2' }) }); await w(500); await shot('lk4'); t(await p.evaluate(() => !!document.querySelector('.prof a.klk')), 'biyografide bağlantı');
  await p.evaluate(() => { S.profiles.u1 = { ...S.profiles.u1, child: 1 } }); r = await L('https://ornek.com'); t(!r[0] && r[2], 'Çocuk Modu: bağlantı yok');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
