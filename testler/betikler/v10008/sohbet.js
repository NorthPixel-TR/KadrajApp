// Hata avı 5 / 1 sohbet, 2. tur: node sohbet2.js <genişlik> [dark] [klasik]   (KADRAJ_HTML = index.html yolu, ONLY=1,2)
const W = +process.argv[2] || 390, A = process.argv.slice(3), { open } = require('../m70/lib.js');
(async () => {
  const { b, ctx, p, errors } = await open(W, 740, { dark: A.includes('dark'), ui: A.includes('klasik') ? 'klasik' : 'vizor' }); let ok = 0, n = 0, r;
  const SEC = process.env.ONLY ? process.env.ONLY.split(',') : 0; let no = 0;
  const t = (c, m, x) => { if (r && r.atla) return; if (r && r.hata) { c = false; x = r.hata } n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m + (c || x === undefined ? '' : '  ' + JSON.stringify(x))) };
  const adim = f => SEC && !SEC.includes(String(no)) ? { atla: 1 } : p.evaluate(f).catch(e => ({ hata: e.message.split('\n')[0] }));
  await p.evaluate(async cam => {
    if (cam) { settings.accent = 'cam'; try { applyAccent() } catch { } }
    document.querySelector('#webGate')?.remove(); closeAll(); window.C = cidFor('u1', 'u2'); window.G = 'gr-1';
    window.boz = (y, re) => { const f = DB[y]; DB[y] = async function (a, ...r) { if (re.test(a)) throw Error('x'); return f.call(this, a, ...r) }; return () => { DB[y] = f } };
    window.gec = async k => { closeAll(); tab('chats'); await sleep(120); if (k) { openChat(k); await sleep(500) } };
    window.dlg = re => [...document.querySelectorAll('[data-dlg]')].find(b => re.test(b.textContent)).click(); window.q = (s, l) => (l || document).querySelector(s)
  }, A.includes('klasik'));

  no = 1;
  r = await adim(async () => { await DB.set('data/users/u1/hidden', { msgs: { eski: 1 }, chats: { 'dm-x': 5 } }); await sleep(60); S.hidden = {}; await gec('u:u2'); S.hidden = {}; msgMenu('m1'); await sleep(120); q('#mmM').click(); await sleep(300); const d = await DB.get('data/users/u1/hidden'); return { e: d.msgs.eski, c: d.chats['dm-x'], y: !!d.msgs.m1 } });
  t(r.e === 1 && r.c === 5 && r.y, 'gizlenenler inmeden "benden sil" eski gizlemeleri silmez', r);

  no = 2;
  r = await adim(async () => {
    const T = now() - 9e8, m = {}; for (let i = 0; i < 420; i++) await 0, m['chats/' + G + '/msgs/z' + i] = { from: i % 2 ? 'u2' : 'u1', at: T + i * 1000, text: 'eski ' + i };
    for (const k in m) await DB.set(k, m[k]); await DB.update('chats/' + G, { pins: ['z5'] }); await gec('g:' + G); await sleep(500); const o = { n: S.msgs.length, bar: q('.pinbar')?.textContent }; q('[data-pinj]')?.click(); for (let i = 0; i < 25 && !q('#m-z5'); i++) await sleep(150); o.git = !!q('#m-z5');
    S.hidden = { msgs: { ...(S.hidden || {}).msgs, z5: 1 }, chats: (S.hidden || {}).chats || {} }; pinPaint(); o.giz = !q('.pinbar'); return o
  });
  t(/eski 5/.test(r.bar || ''), "son 300'den eski sabit mesaj şeritte durur", r); t(r.git, 'şeride dokununca o mesaja gider', r); t(r.giz, 'benden sildiğim mesaj şeritte görünmez', r);

  no = 3;
  r = await adim(async () => { await DB.set('chats/gr-2', { group: true, name: 'Ayrıl', members: ['u1', 'u2'], createdBy: 'u1', last: { text: 'son', from: 'u2', at: now() - 9e4 }, updatedAt: now() - 9e4, reads: {} }); await sleep(100); await gec('g:gr-2'); const say = async () => (await admOnce('chats/gr-2/msgs')).filter(m => /ayrıldı/.test(m.text)).length; const un = boz('update', /gr-2$/); leaveGroup('gr-2'); await sleep(80); dlg(/Ayrıl/); await sleep(500); un(); const o = { a: await say(), son: (await DB.get('chats/gr-2')).last.text }; leaveGroup('gr-2'); await sleep(80); dlg(/Ayrıl/); await sleep(500); const d = await DB.get('chats/gr-2'); o.b = await say(); o.uye = d.members.join(); o.kur = d.createdBy; o.l = d.last.text; o.rt = S.route.name; return o });
  t(r.a === 0 && r.son === 'son', 'ayrılma başarısızsa "ayrıldı" satırı kalmaz', r); t(r.b === 1 && r.uye === 'u2' && r.kur === 'u2' && /ayrıldı/.test(r.l) && r.rt === 'chats', 'ayrılınca tek satır, kuruculuk geçer', r);

  no = 4;
  r = await adim(async () => { await gec('u:u2'); const o0 = navigator.mediaDevices.getUserMedia; const ac = new AudioContext(), ds = ac.createMediaStreamDestination(); Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: async () => ds.stream, configurable: true }); await startRec(); await sleep(400); const o = { a: !!q('#recT') }; render(false); await sleep(200); o.b = !!q('#recT'); o.kay = !!REC; await stopRec(false); await sleep(200); o.c = !q('#recT') && !!q('#msgIn'); return o });
  t(r.a && r.b && r.kay, 'kayıt sürerken yeniden çizimde kayıt çubuğu kalır', r); t(r.c, 'kayıt silinince mesaj kutusu geri gelir', r);

  no = 5;
  r = await adim(async () => { await gec('g:' + G); groupMenu(); await sleep(150); q('#gmAdd').click(); await sleep(150); q('[data-ppl="u4"]').click(); q('#gmGo').click(); await sleep(500); const u = S.uid; S.uid = 'u4'; const a = uncAt({ group: 1, key: 'g:' + G }); S.uid = u; return { a: a > now() - 5000, uye: (await DB.get('chats/' + G)).members.includes('u4') } });
  t(r.a && r.uye, 'gruba eklenen kişiye eski bütün mesajlar okunmamış sayılmaz', r);

  no = 6;
  r = await adim(async () => { await gec('u:u2'); chatInfo('u:u2'); await sleep(200); q('[data-ci="group"]').click(); await sleep(350); const o = { sec: q('[data-layer="newgroup"] [data-ppl="u2"]')?.getAttribute('aria-checked') }; closeAll(); await DB.set('chats/' + C + '/msgs/lnk', { from: 'u2', at: now(), text: 'bak www.ornek.com ve (https://a.org/x).' }); await sleep(200); chatInfo('u:u2'); await sleep(150); q('[data-cit="links"]').click(); await sleep(100); o.l = [...document.querySelectorAll('.ci-links a')].map(a => a.href); closeAll(); return o });
  t(r.sec === 'true', 'ayrıntılardan "Grup sohbeti oluştur" kişiyi seçili getirir', r); t(r.l && r.l.length === 2 && r.l.includes('https://www.ornek.com/') && r.l.includes('https://a.org/x'), 'Bağlantılar sekmesi sohbette dokunulan bütün adresleri gösterir', r);

  no = 7;
  r = await adim(async () => { await gec('g:' + G); await sendMessage('g:' + G, { gpoll: { q: 'Ne zaman?', o: ['Cuma', 'Pazar'] } }); await sleep(300); const m = S.msgs.find(x => x.gpoll); const un = boz('update', /msgs/); q(`[data-gpv="${m.id}:0"]`).click(); await sleep(400); un(); const o = { oy: document.querySelectorAll('.gpo.on').length, uy: q('#toasts').textContent.length > 0 }; q(`[data-gpv="${m.id}:1"]`).click(); await sleep(300); o.oy2 = document.querySelectorAll('.gpo.on').length; const u2 = boz('set', /msgs/); gpNew('g:' + G); await sleep(100); q('#gpQ').value = 'Nerede?'; const L = document.querySelectorAll('#gpO textarea'); L[0].value = 'Park'; L[1].value = 'Okul'; q('#gpGo').click(); await sleep(600); u2(); o.f = q('#gpQ')?.value; o.s = [...document.querySelectorAll('#gpO textarea')].map(x => x.value).join(); closeAll(); return o });
  t(r.oy === 0 && r.uy && r.oy2 === 1, 'kaydedilemeyen anket oyu geri alınır ve söylenir', r); t(r.f === 'Nerede?' && r.s === 'Park,Okul', 'gitmeyen anketin yazıları kaybolmaz', r);

  no = 8;
  r = await adim(async () => { await gec(); await DB.update('profiles/u1', { note: { text: 'notum', at: now() } }); await DB.update('profiles/u2', { note: { text: 'ayşe notu', at: now() } }); await sleep(200); let un = boz('update', /profiles/); openNote(); await sleep(100); q('#nDel').click(); await sleep(300); un(); const o = { n: noteOf('u1') }; closeAll(); un = boz('set', /msgs/); viewNote('u2'); await sleep(100); q('#vnIn').value = 'çok güzel'; q('#vnF').requestSubmit(); await sleep(500); un(); o.t = draftOf('u:u2'); return o });
  t(r.n === 'notum', 'silinemeyen not geri gelir', r); t(r.t === 'çok güzel', 'gitmeyen not yanıtı taslakta kalır', r);

  no = 9;
  r = await adim(async () => { await gec(); const f = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine'); Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true }); chatRowMenu('u:u3'); await sleep(100); q('#crA').click(); await sleep(100); dlg(/Tamamen/); await sleep(300); delete navigator.onLine; return { var: !!await DB.get('chats/' + cidFor('u1', 'u3')) } });
  t(r.var, 'internetsizken "Tamamen sil" yarım silme yapmaz', r);
  r = 0; t(!errors.length, 'sayfa hatası yok', errors.slice(0, 3)); console.log(ok + '/' + n); await b.close()
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1) });
