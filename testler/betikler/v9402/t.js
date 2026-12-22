// 9.4.2 giden kutusu: çevrimdışı mesaj saat işaretiyle bekler, sohbet özeti de sıraya girer, bağlantı gelince bildirim gider; yeniden açılışta sürer; hata olursa geri alınır
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, ctx, p, errors } = await open(W, 780, { dark: DARK }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) };
  const shot = f => process.env.SHOT ? p.screenshot({ path: `${process.env.SHOT}/${f}${W}${DARK ? 'k' : ''}.png` }) : 0;
  await p.evaluate(() => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    // Firestore gibi: yazma yerelde hemen görünür, söz (promise) bağlantı gelince çözülür
    window.PW = []; window.YAZ = []; for (const f of ['set', 'update']) { const o = DB[f].bind(DB); DB[f] = async (y, d) => { YAZ.push(f + ' ' + y); if (window.RED && /\/msgs\//.test(y)) { await sleep(20); const e = new Error('red'); e.code = 'permission-denied'; throw e } await o(y, d); if (!navigator.onLine || window.YAVAS) await new Promise(r => PW.push(r)) } }
    window.addEventListener('online', () => setTimeout(() => PW.splice(0).forEach(r => r()), 400));
    window.PUSH = []; KP.can = () => true; KP.send = (u, d) => { PUSH.push({ u, ...d }) }; openChat('u:u2') });
  await p.waitForTimeout(900);
  const yaz = async m => { await p.fill('#msgIn', m); await p.press('#msgIn', 'Enter') };
  await yaz('normal mesaj'); await p.waitForTimeout(1600);
  let r = await p.evaluate(() => ({ s: document.querySelectorAll('.ob94').length, c: OB.count(), ps: PUSH.length, ls: LS.get(OB.k(), null) }));
  t(!r.s && !r.c && r.ps === 1 && !r.ls, 'bağlantı varken işaret yok, bildirim bir kez ' + JSON.stringify(r));
  await ctx.setOffline(true); await p.evaluate(() => { YAZ.length = 0 }); await yaz('yolda internet gitti'); await p.waitForTimeout(250); await yaz('gelince konuşuruz, çok uzun bir mesaj yazıyorum ki satır kaysın ve saat işaretinin yeri belli olsun'); await p.waitForTimeout(700);
  r = await p.evaluate(() => { const a = [...document.querySelectorAll('.mrow.ob94')], m = a[0], bb = m && m.querySelector('.msg').getBoundingClientRect(); return { s: a.length, ps: PUSH.length, bar: document.querySelector('#netbar')?.textContent, ozet: YAZ.filter(x => /^(set|update) chats\/[^/]+$/.test(x)).length, ls: Object.keys(LS.get(OB.k(), {})).length, tas: draftOf('u:u2'), inp: document.querySelector('#msgIn').value, sag: bb && innerWidth - bb.right, tasma: document.documentElement.scrollWidth > innerWidth, last: S.chats[chatKey].last.text } });
  t(r.s === 2 && r.ps === 1, 'iki mesaj saat işaretiyle bekliyor, bildirim erken gitmedi ' + r.s + '/' + r.ps);
  t(/2 mesaj sırada/.test(r.bar || ''), 'üst çubuk: ' + r.bar); t(r.ozet >= 2 && r.ls === 2, 'sohbet özeti de sıraya girdi, kutu cihazda ' + r.ozet + '/' + r.ls);
  t(!r.tas && !r.inp, 'taslak temiz (yeniden açınca aynı mesaj ikinci kez yazılı gelmez)'); t(!r.tasma && r.sag < 40, 'yerleşim kaymadı ' + r.sag); r = await p.evaluate(() => [document.querySelector('#netbar').getBoundingClientRect().top, document.querySelector('#top').getBoundingClientRect().bottom]); t(r[0] >= r[1], 'uyarı başlığı kapatmıyor ' + r); await shot('sohbet');
  await p.evaluate(() => tab('chats')); await p.waitForTimeout(700); r = await p.evaluate(() => document.querySelectorAll('#main .ob94c').length); t(r === 1, 'sohbet listesinde saat ' + r); await shot('liste');
  await p.evaluate(() => openChat('u:u2')); await p.waitForTimeout(700); t(await p.evaluate(() => document.querySelectorAll('.mrow.ob94').length) === 2, 'sohbete dönünce işaret duruyor');
  await ctx.setOffline(false); await p.waitForTimeout(900); r = await p.evaluate(() => ({ s: document.querySelectorAll('.mrow.ob94').length, k: document.querySelectorAll('.mrow.ob94k').length, ps: PUSH.slice(1).map(x => x.body), mid: PUSH.slice(1).every(x => x.mid), ls: LS.get(OB.k(), null), bar: !!document.querySelector('#netbar') })); await shot('gitti');
  t(!r.s && r.k === 2 && !r.ls && !r.bar, 'bağlantı gelince onay işareti ' + JSON.stringify([r.s, r.k, r.bar])); t(r.ps.length === 2 && /yolda/.test(r.ps[0]) && r.mid, 'iki bildirim doğru metinle gitti ' + JSON.stringify(r.ps));
  await p.waitForTimeout(2200); t(await p.evaluate(() => !document.querySelector('.ob94k')), 'onay işareti kayboldu');
  // uygulama kapanıp açıldı: kutu LS'den gelir
  r = await p.evaluate(async () => { const c = chatKey; await DB.set(`chats/${c}/msgs/kapali1`, { from: 'u1', at: now() - 60000, text: 'kapanmadan önce' }); LS.set(OB.k(), { kapali1: { cid: c, key: 'u:u2', at: now() - 60000, p: { text: 'kapanmadan önce' }, q: 1, l: 1 }, silinmis: { cid: c, key: 'u:u2', at: now() - 60000, p: { text: 'hiç gitmemiş' }, q: 1, l: 1 } }); PUSH.length = 0; await obBoot(); return { p: PUSH.map(x => x.body), ls: LS.get(OB.k(), null), t: draftOf('u:u2') } });
  t(r.p.length === 1 && r.p[0] === 'kapanmadan önce' && !r.ls && r.t === 'hiç gitmemiş', 'yeniden açılışta bildirim gitti, gitmeyen taslağa döndü ' + JSON.stringify(r));
  await p.evaluate(() => { draftSet('u:u2', ''); window.YAVAS = 1 }); await yaz('yavaş bağlantı'); await p.waitForTimeout(1700); r = await p.evaluate(() => document.querySelectorAll('.mrow.ob94').length); t(r === 1, 'yavaş bağlantıda da saat çıkıyor');
  await p.waitForTimeout(3900); await p.evaluate(() => { YAVAS = 0; PW.splice(0).forEach(r => r()) }); await p.waitForTimeout(300); t(await p.evaluate(() => !document.querySelector('.mrow.ob94') && PUSH.filter(x => x.body === 'yavaş bağlantı').length === 1), 'yavaş bağlantı onaylandı, bildirim bir kez');
  await p.evaluate(() => { window.RED = 1 }); await yaz('reddedilen'); await p.waitForTimeout(500); r = await p.evaluate(() => ({ v: S.msgs.some(m => m.text === 'reddedilen'), c: OB.count(), i: document.querySelector('#msgIn').value })); t(!r.v && !r.c && r.i === 'reddedilen', 'reddedilen mesaj geri alındı, yazı kutuda ' + JSON.stringify(r));
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})();
