/* 10.4.5 geri dönünce kaldığın yer. t.js <genişlik> [dark] [klasik] */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 390, D = process.argv.includes('dark'), K = process.argv.includes('klasik'); let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, 800, { dark: D, ui: K ? 'klasik' : 'vizor' }); const w = ms => p.waitForTimeout(ms);
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent(); const T = Date.now();
    for (let i = 0; i < 16; i++) await DB.set('posts/f' + i, { uid: 'u2', at: T - i * 1e6 - 1e5, kind: 'note', text: 'Not ' + i, bg: i % 6 });
    for (let i = 0; i < 6; i++) await DB.set('posts/v' + i, { uid: 'u4', at: T - i * 7e6 - 5e5, kind: 'reel', video: 'https://kadraj.test/yok' + i + '.mp4', poster: 'img/kahve.jpg', dur: 8, caption: 'Klaket ' + i });
    tab('feed')
  }); await w(1200);
  /* ekranda en üstte görünen paylaşım ve çubuğa uzaklığı */
  const ust = () => p.evaluate(() => { const m = document.querySelector('#main'), y = m.scrollTop; const e = [...m.querySelectorAll('article[data-pid]')].find(e => e.offsetTop + e.offsetHeight > y + 90); return { y: Math.round(y), pid: e && e.dataset.pid, d: e && Math.round(e.offsetTop - y), r: S.route.name } });
  const in_ = y => p.evaluate(y => { document.querySelector('#main').scrollTop = y }, y); const ayni = (a, c) => a.pid === c.pid && Math.abs(a.d - c.d) < 4;
  await in_(2600); await w(400); const a = await ust();
  await p.evaluate(() => go('profile', { uid: 'u3' })); await w(500); const pr = await ust(); t('profil en baştan açılıyor', pr.y === 0 && pr.r === 'profile', pr);
  await p.evaluate(() => document.querySelector('#top [data-act="back"]').click()); await w(1100); let c = await ust(); t('geri düğmesi: Akış kaldığın yerde', ayni(a, c), [a, c]);
  await p.evaluate(() => go('post', { id: 'f9' })); await w(400); await p.goBack(); await w(900); c = await ust(); t('telefonun geri tuşu: kaldığın yerde', ayni(a, c), [a, c]);
  await p.evaluate(() => go('profile', { uid: 'u3' })); await w(300); await p.evaluate(async () => { await DB.set('posts/yeni', { uid: 'u3', at: Date.now(), kind: 'note', text: 'Yeni geldi', bg: 2 }) }); await w(500); await p.evaluate(() => back()); await w(900); c = await ust(); t('arada yeni paylaşım gelse de aynı paylaşımda', ayni(a, c) && c.y > a.y, [a, c]);
  await w(2200); t('yukarıda yeni paylaşım olduğu söyleniyor', await p.evaluate(async () => { await DB.set('posts/yeni2', { uid: 'u3', at: Date.now(), kind: 'note', text: 'Bir daha', bg: 3 }); await new Promise(r => setTimeout(r, 2200)); return !!document.querySelector('#fnp') }));
  const a2 = await ust(); await p.locator('#dock [data-tab="chats"]').click(); await w(600); await p.locator('#dock [data-tab="feed"]').click(); await w(1000); c = await ust(); t('Sohbet sekmesine gidip Akış sekmesine dönünce kaldığın yerde', ayni(a2, c), [a2, c]);
  t('dönünce de yeni paylaşım düğmesi duruyor', await p.evaluate(async () => { await new Promise(r => setTimeout(r, 1800)); return !!document.querySelector('#fnp') }));
  await p.locator('#dock [data-tab="feed"]').click(); await w(1500); t('açık sekmeye basınca en üste çıkar', (await ust()).y === 0, await ust());
  await p.evaluate(() => tab('chats')); await w(300); await p.evaluate(() => tab('feed')); await w(500); t('en üstteyken gidip dönünce yine en üstte', (await ust()).y === 0);
  await in_(1800); await w(300); await p.evaluate(() => tab('chats')); await w(300); await p.evaluate(() => { YER.feed.at -= 16 * 6e4; tab('feed') }); await w(500); t('15 dakikadan sonra Akış baştan açılır', (await ust()).y === 0);
  await in_(1800); await w(300); await p.evaluate(() => { S.cmp = { kind: 'note', text: 'Benim yeni notum', bg: 1, options: ['', ''], caption: '', loc: '', slides: [] }; drawComposer(); return publishComposer() }); await w(1300); c = await ust(); t('paylaşınca kendi paylaşımın görünür (en üst)', c.y === 0 && c.r === 'feed', c);
  await p.evaluate(() => go('reels')); await w(700); const R = () => p.evaluate(() => { const m = document.querySelector('#main'); const e = [...m.querySelectorAll('.reel')].find(e => Math.abs(e.offsetTop - m.scrollTop) < 6); return e && [e.dataset.pid, [...m.querySelectorAll('.reel')].indexOf(e)] });
  await p.evaluate(() => { const m = document.querySelector('#main'); m.scrollTop = m.querySelectorAll('.reel')[3].offsetTop }); await w(900); const r1 = await R(); await p.evaluate(() => go('profile', { uid: 'u4' })); await w(500); await p.evaluate(() => back()); await w(900); const r2 = await R(); t('Klaketten profile girip dönünce aynı Klaket', r1 && r2 && r1[0] === r2[0] && r1[1] === 3, [r1, r2]);
  await p.evaluate(() => tab('profile')); await w(300); await p.evaluate(() => go('settings')); await w(500); await in_(400); await w(200); const s1 = await ust(); await p.evaluate(() => go('invite')); await w(400); await p.evaluate(() => back()); await w(700); const s2 = await ust(); t('Ayarlar da kaldığı yerde', Math.abs(s1.y - s2.y) < 4 && s2.r === 'settings', [s1, s2]);
  t('hata yok', !errors.length, errors); console.log(`${ok}/${ok + bad}`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e); process.exit(2) });
