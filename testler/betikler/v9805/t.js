// 9.8.5 hata avı: iş sürerken sohbet değiştirme, zamanlanmış mesaj ve okundu bilgisi, taslaklar, önizlemede geri tuşu, gruptan çıkarılma
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, ctx, p, errors } = await open(W, 740, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a).catch(e => ({ hata: e.message.split('\n')[0] }));
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); closeAll(); window.C = cidFor('u1', 'u2'); window.C3 = cidFor('u1', 'u3');
    window.slow = (y, re, ms) => { const f = DB[y]; DB[y] = async function (a, ...r) { if (re.test(a)) await sleep(ms); return f.call(this, a, ...r) }; return () => { DB[y] = f } };
    window.gec = async k => { closeAll(); tab('chats'); await sleep(80); openChat(k); await sleep(500) }; window.lay = () => [...document.querySelectorAll('#overlay .layer')].map(e => e.dataset.layer).join();
    await DB.set('chats/' + C3 + '/msgs/s1', { from: 'u3', at: now(), text: 'DM-SIRRI' })
  });

  // 1 zamanlanmış mesaj
  let r = await ev(async () => {
    await DB.set('chats/' + C + '/msgs/zz', { from: 'u2', at: now() + 36e5, text: 'gelecek', sch: 1 }); await gec('u:u2'); const o = { bar: document.querySelector('.unr93')?.textContent, ileri: (await DB.get('chats/' + C)).reads.u1 - now() };
    tab('chats'); await sleep(300); const at = now(); await DB.set('chats/' + C + '/msgs/yy', { from: 'u2', at, text: 'okudun mu' }); await DB.update('chats/' + C, { last: { text: 'okudun mu', from: 'u2', at }, updatedAt: at }); await sleep(900);
    o.un = chatList().find(c => c.key === 'u:u2').unread; o.say = uncOf(chatList().find(c => c.key === 'u:u2'));
    await DB.update('chats/' + C, { reads: { u1: now() + 36e5 } }); await gec('u:u2'); o.onar = (await DB.get('chats/' + C)).reads.u1 - now(); await DB.del('chats/' + C + '/msgs/zz'); return o
  });
  t(r.ileri < 5e3, 'zamanlanmış mesaj okundu anını geleceğe taşımaz (' + Math.round(r.ileri / 6e4) + ' dk)'); t(r.un === true && r.say === 1, 'sonra gelen mesaj okunmamış görünür, sayı doğru: ' + r.say); t(r.bar === '1 okunmamış mesaj', 'okunmamış çizgisi zamanlanmışı saymaz: ' + r.bar); t(r.onar < 5e3, 'geleceğe yazılmış eski kayıt düzelir');

  // 2 silerken sohbet değiştirme
  r = await ev(async () => {
    await gec('u:u2'); await sendMessage('u:u2', { text: 'yanlış mesaj' }); await sleep(200); const m = S.msgs[S.msgs.length - 1], un = slow('del', /msgs/, 900); msgMenu(m.id); await sleep(150); document.querySelector('#mmD').click(); await sleep(150);
    [...document.querySelectorAll('[data-dlg]')].find(b => /Herkesten sil/.test(b.textContent)).click(); await sleep(60); await gec('u:u3'); await sleep(900); un(); return { l: (await DB.get('chats/' + C)).last.text, sil: !(await DB.get('chats/' + C + '/msgs/' + m.id)) }
  });
  t(r.sil && r.l === 'okudun mu', 'silinen son mesajın yerine aynı sohbetin mesajı yazılır: ' + r.l);

  // 3 Rota doğru sohbeti okur
  r = await ev(async () => {
    const Q = [], s0 = S.caps.sample, r0 = kAI.ready; kAI.ready = () => true; S.caps.sample = async q => { Q.push(String(q)); return { text: 'tamam' } }; await gec('g:gr-1'); const un = slow('set', /gr-1\/msgs/, 500), pr = sendMessage('g:gr-1', { text: '@rota bugün ne yapsak' }); await sleep(60); await gec('u:u3'); await pr; await sleep(900); un();
    const a = Q.join('\n'); Q.length = 0; for (let i = 0; i < 5; i++) await DB.set('chats/gr-1/msgs/h' + i, { from: 'u2', at: now() - 5e3 + i, text: 'grup lafı ' + i }); for (const x of Object.values(await admOnce('chats/gr-1/msgs'))) if (x.from === 'bot:rota') await DB.del('chats/gr-1/msgs/' + x.id);
    window.__rpopTest = 1; window.__rpopP = 1; window.__rpopWait = 900; await gec('g:gr-1'); await sendMessage('g:gr-1', { text: 'hadi bakalım' }); await gec('u:u3'); await sleep(1200); window.__rpopP = 0; S.caps.sample = s0; kAI.ready = r0; const c = Q.join('\n');
    return { a: /bugün ne yapsak/.test(a) && /erken gelin/.test(a), as: /DM-SIRRI/.test(a), c: /grup lafı/.test(c), cs: /DM-SIRRI/.test(c) }
  });
  t(r.a && !r.as, '@rota: grubun mesajları gider, sonradan açılan özel sohbetinki gitmez ' + JSON.stringify(r)); t(r.c && !r.cs, 'Rota araya girince de öyle');

  // 4 taslak ve odak
  await ev(async () => { await gec('u:u2'); window.un = slow('set', /msgs/, 1300) }); await p.fill('#msgIn', 'ilk'); await w(400); await p.keyboard.press('Enter'); await w(150); await p.keyboard.type('ikinci taslak'); await w(400); await p.evaluate(() => tab('chats')); await w(1300);
  r = await ev(async () => { const o = { d: draftOf('u:u2') }; await gec('u:u2'); o.i = document.querySelector('#msgIn').value; return o }); t(r.d === 'ikinci taslak' && r.i === 'ikinci taslak', 'mesaj giderken yazılan yeni taslak kalır: ' + r.i);
  await p.fill('#msgIn', 'üçüncü'); await p.keyboard.press('Enter'); await w(150); await p.evaluate(() => chatSearch()); await w(350); await p.keyboard.type('oku'); await w(1200); await p.keyboard.type('dun');
  r = await ev(() => { un(); const o = { q: document.querySelector('#csrIn')?.value, i: document.querySelector('#msgIn').value }; closeAll(); return o }); t(r.q === 'okudun' && r.i === '', 'mesaj gidince odak aramadan mesaj kutusuna kaçmaz: ' + JSON.stringify(r));
  r = await ev(async () => { const f = DB.set; DB.set = async function (a, ...x) { if (/msgs/.test(a)) throw Error('x'); return f.call(this, a, ...x) }; const i = document.querySelector('#msgIn'); i.value = 'gitmez'; document.querySelector('#composer').requestSubmit(); await sleep(400); DB.set = f; const o = { i: i.value, d: draftOf('u:u2') }; i.value = ''; draftSet('u:u2', ''); return o }); t(r.i === 'gitmez' && r.d === 'gitmez', 'gitmeyen mesaj kutuya ve taslağa döner');

  // 5 paylaşılan not taslaklara girmez
  r = await ev(async () => {
    for (let i = 0; i < 45; i++) await DB.set('posts/q' + i, { uid: 'u' + (2 + i % 4), at: now() - 9e6 + i * 1e4, kind: 'note', text: 'n' + i, bg: 0 }); tab('feed'); await sleep(500); await openComposer('note'); S.cmp.text = 'yarım not'; drawComposer(); await sleep(150); closeTop(); await sleep(400); const d0 = await K62.list('taslak');
    await dftOpen(d0[0]); await sleep(200); document.querySelector('#cmpGo').click(); await sleep(1200); return { d0: d0.length, d1: (await K62.list('taslak')).length, p: Object.values(S.posts).some(x => x.text === 'yarım not'), lim: S.postLim }
  });
  t(r.d0 === 1 && r.p && r.d1 === 0, 'taslak paylaşılınca taslaklardan kalkar, yeniden eklenmez ' + JSON.stringify(r));

  // 6 ses kaydı
  r = await ev(async () => {
    const ac = new AudioContext(), md = navigator.mediaDevices, g0 = md.getUserMedia; md.getUserMedia = async () => { await sleep(700); const o = ac.createOscillator(), d = ac.createMediaStreamDestination(); o.connect(d); o.start(); return d.stream }; await gec('u:u2'); startRec(); await sleep(60); await gec('u:u3'); await sleep(600); const o = { yanlis: !!REC }; if (REC) await stopRec(false);
    startRec(); await sleep(1000); o.dogru = !!REC && REC.key === 'u:u3'; if (REC) await stopRec(false); md.getUserMedia = g0; return o
  });
  t(r.yanlis === false && r.dogru, 'mikrofon geç açılınca kayıt öteki sohbette başlamaz ' + JSON.stringify(r));

  // 7 önizlemede geri tuşu
  r = await ev(async () => {
    await gec('u:u2'); const im = await loadImg('img/kahve.jpg'), o = {}; kvChatSend('u:u2', [{ img: im }]); await sleep(300); document.querySelector('[data-kpv="crop"]').click(); await sleep(80); kBack(); await sleep(80); o.kirp = lay() === 'kpv' && !document.querySelector('.kpv.crop');
    const a = document.querySelector('.kpv textarea'); if (a) a.value = 'uzun açıklama'; kBack(); await sleep(120); o.sor = lay(); kBack(); await sleep(80); o.dur = lay() === 'kpv' && document.querySelector('.kpv textarea').value; if (a) a.value = ''; kBack(); await sleep(80); o.bos = lay(); closeAll(); return o
  });
  t(r.kirp, 'geri tuşu önce kırpmadan çıkar'); t(r.sor === 'kpv,dialog' && r.dur === 'uzun açıklama' && r.bos === '', 'yazı varsa sorar, yoksa kapatır ' + JSON.stringify(r));

  // 8 gruptan çıkarılma
  r = await ev(async () => {
    const o = {}, son = () => document.querySelector('#toasts').textContent; await gec('g:gr-1'); await DB.update('chats/gr-1', { members: ['u2', 'u3'] }); await sleep(500); o.r = S.route.name; o.u = /çıkarıldın/.test(son()); document.querySelector('#toasts').innerHTML = '';
    await DB.set('chats/gr-2', { group: true, name: 'İkinci', members: ['u1', 'u2'], createdBy: 'u2', last: { text: 'x', from: 'u2', at: now() }, updatedAt: now(), reads: {} }); await sleep(300); await gec('g:gr-2'); leaveGroup('gr-2'); await sleep(150); document.querySelector('[data-dlg="0"]').click(); await sleep(900); o.r2 = S.route.name; o.u2 = son(); return o
  });
  t(r.r === 'chats' && r.u, 'gruptan çıkarılınca Sohbetler açılır ve söylenir'); t(r.r2 === 'chats' && /Gruptan ayrıldın/.test(r.u2) && !/çıkarıldın/.test(r.u2), 'kendim ayrılınca yalnızca "Gruptan ayrıldın"');
  // 9 internetsizken yazılıp silinen mesaj (Firestore gibi: yazma yerelde hemen görünür, sözü bağlantı gelince çözülür)
  await ev(async () => { window.PW = []; window.PUSH = []; for (const f of ['set', 'update', 'del']) { const o = DB[f].bind(DB); DB[f] = async (...a) => { await o(...a); if (!navigator.onLine) await new Promise(r => PW.push(r)) } } addEventListener('online', () => setTimeout(() => PW.splice(0).forEach(r => r()), 300)); KP.can = () => true; KP.send = (u, d) => { PUSH.push(d.body) }; await gec('u:u2') });
  await ctx.setOffline(true); for (const x of ['pişman bir', 'pişman iki', 'kalan mesaj']) { await p.fill('#msgIn', x); await p.press('#msgIn', 'Enter'); await w(450) }
  r = await ev(async () => {
    const bul = x => S.msgs.find(m => m.text === x).id, sil = async () => { await sleep(150); [...document.querySelectorAll('[data-dlg]')].find(b => /Herkesten sil/.test(b.textContent)).click(); await sleep(600) };
    msgMenu(bul('pişman bir')); await sleep(150); document.querySelector('#mmD').click(); await sil(); msStart(bul('pişman iki')); msDel(); await sil(); return { n: OB.count(), ls: Object.keys(LS.get(OB.k(), {})).length }
  });
  await ctx.setOffline(false); await w(1200); const ps = await ev(() => PUSH.join()); t(r.n === 1 && r.ls === 1 && ps.includes('kalan mesaj') && !ps.includes('pişman'), 'internetsizken silinen mesajın bildirimi gitmez: ' + JSON.stringify(r) + ' ' + ps);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
