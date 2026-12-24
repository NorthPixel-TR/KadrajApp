// Hata avı 5 / 1 sohbet: node t.js <genişlik> [dark] [klasik]   (KADRAJ_HTML = index.html yolu)
const W = +process.argv[2] || 390, A = process.argv.slice(3), { open } = require('../m70/lib.js');
(async () => {
  const { b, ctx, p, errors } = await open(W, 740, { dark: A.includes('dark'), ui: A.includes('klasik') ? 'klasik' : 'vizor' }); let ok = 0, n = 0, r;
  const t = (c, m, x) => { if (r && r.atla) return; if (r && r.hata) { c = false; x = r.hata } n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m + (x === undefined ? '' : '  ' + JSON.stringify(x))) }, ev = (f, a) => p.evaluate(f, a).catch(e => ({ hata: e.message.split('\n')[0] }));
  await p.evaluate(async cam => {
    if (cam) { settings.accent = 'cam'; try { applyAccent() } catch { } }
    document.querySelector('#webGate')?.remove(); closeAll(); window.C = cidFor('u1', 'u2'); window.C3 = cidFor('u1', 'u3');
    window.slow = (y, re, ms) => { const f = DB[y]; DB[y] = async function (a, ...r) { if (re.test(a)) await sleep(typeof ms === 'function' ? ms(a, ...r) : ms); return f.call(this, a, ...r) }; return () => { DB[y] = f } };
    window.boz = (y, re) => { const f = DB[y]; DB[y] = async function (a, ...r) { if (re.test(a)) throw Error('x'); return f.call(this, a, ...r) }; return () => { DB[y] = f } };
    window.gec = async k => { closeAll(); tab('chats'); await sleep(120); if (k) { openChat(k); await sleep(500) } };
    window.gelen = async (c, from, text, x) => { const at = now(), id = 'g' + rid(); await DB.set('chats/' + c + '/msgs/' + id, { from, at, text, ...(x || {}) }); await DB.update('chats/' + c, { last: { text, from, at }, updatedAt: at }); await sleep(30); return id };
    window.son = () => document.querySelector('#toasts').textContent; window.dlg = re => [...document.querySelectorAll('[data-dlg]')].find(b => re.test(b.textContent)).click()
  }, A.includes('klasik'));

  const SEC = process.env.ONLY ? process.env.ONLY.split(',') : 0; let no = 0; const adim = f => SEC && !SEC.includes(String(no)) ? { atla: 1 } : ev(f);
  no = 1; // yavaş giden fotoğraf sırasında gelen mesaj
  r = await adim(async () => {
    await gec('u:u2'); const im = await loadImg('img/kahve.jpg'), un = slow('set', /msgs/, 1200); const pr = kvSendImg('u:u2', im); await sleep(150); await gec(); un(); await gelen(C, 'u2', 'fotoğraf giderken yazdım'); const a = chatList().find(c => c.key === 'u:u2').unread; await pr; await sleep(400);
    const c = chatList().find(c => c.key === 'u:u2'); return { once: a, un: c.unread, l: c.last.text }
  });
  t(r.once && r.un && r.l === 'fotoğraf giderken yazdım', 'fotoğraf giderken gelen mesaj okunmamış kalır, liste en yeni mesajı gösterir', r);

  no = 2; // sohbeti açmadan gönderme (ilet/paylaş) okundu saymaz
  r = await adim(async () => {
    await gec(); await gelen(C3, 'u3', 'bunu okumadın'); const r0 = S.chats[C3].reads.u1; await sendMessage('u:u3', { post: 'yok', text: 'bak' }); await sleep(300); const c = chatList().find(c => c.key === 'u:u3'); const o = { gor: (await DB.get('chats/' + C3)).reads.u1 !== r0, un: c.unread };
    await sleep(900); o.say = uncOf(chatList().find(c => c.key === 'u:u3')); await gelen(C3, 'u3', 'ikinci'); await sleep(1200); o.say2 = uncOf(chatList().find(c => c.key === 'u:u3')); await gec('u:u3'); o.cizgi = document.querySelector('.unr93')?.textContent; await gec(); o.sonra = chatList().find(c => c.key === 'u:u3').unread; return o
  });
  t(r.gor === false && r.un, 'sohbeti açmadan iletince karşıya "görüldü" gitmez, okunmamış işareti kalır', r); t(r.say2 === 2, 'okunmamış sayısı kendi gönderdiğimi saymaz', r.say2); t(r.cizgi === '2 okunmamış mesaj' && !r.sonra, 'açınca okunmamış çizgisi çıkar, çıkınca işaret kalkar', [r.cizgi, r.sonra]);
  r = await adim(async () => { await gec(); await gelen(C3, 'u3', 'bildirim 1'); await knReply({ key: 'u:u3', cid: C3, uid: 'u3', text: 'bildirim 1' }, 'cevabım'); await sleep(50); await gelen(C3, 'u3', 'bildirim 2'); await sleep(1300); const o = { say: uncOf(chatList().find(c => c.key === 'u:u3')) }; await gec('u:u3'); return o });
  t(r.say === 2, 'bildirimden yanıt verince de sayı doğru', r);

  r = await adim(async () => { await gec(); await gelen(C3, 'u3', 'çizgili'); await gec('u:u3'); const a = !!document.querySelector('.unr93'); await sendMessage('u:u2', { text: 'iletilen' }); await sleep(200); return { a, b: !!document.querySelector('.unr93') } });
  t(r.a && r.b, 'açık sohbetteki okunmamış çizgisi başka sohbete iletince silinmez', r);

  no = 3; // tek mesajı herkesten silme
  r = await adim(async () => {
    const cid = cidFor('u1', 'u5'); await gec('u:u5'); await sendMessage('u:u5', { text: 'tek mesaj' }); await sleep(200); const m = S.msgs[S.msgs.length - 1]; await sleep(600); msgMenu(m.id); await sleep(120); document.querySelector('#mmD').click(); await sleep(120); dlg(/Herkesten/); await sleep(500); const l = (await DB.get('chats/' + cid)).last; return { yeni: l.at > m.at, t: l.text }
  });
  t(r.yeni === false, 'tek mesajı silmek karşı tarafta yeni mesaj gibi görünmez', r);

  no = 4; // silinemeyen mesaj
  r = await adim(async () => {
    const im = document.createElement('canvas'); im.width = 1600; im.height = 1200; await gec('u:u2'); await kvSendImg('u:u2', im); await sleep(500); const m = S.msgs[S.msgs.length - 1], v = 'vchunks/' + m.hd.split('.')[0], o = { v0: !!(await DB.get(v)) }, un = boz('del', /msgs/); msgMenu(m.id); await sleep(120); document.querySelector('#mmD').click(); await sleep(120); dlg(/Herkesten/); await sleep(400); un();
    o.ek = !!S.msgs.find(x => x.id === m.id); o.v = !!(await DB.get(v)); return o
  });
  t(r.v0 && r.ek && r.v, 'silme başarısızsa mesaj ekranda kalır, net kopyası/dosyası silinmez', r);

  no = 5; // Hemen gönder
  r = await adim(async () => {
    await gec('u:u2'); const u0 = (await DB.get('chats/' + C)).updatedAt; window.PS = 0; const f = KP.afterSend; KP.afterSend = () => { PS++ }; schOpen(); await sleep(150); document.querySelector('#schT').value = 'zamanlı'; document.querySelector('#schF').requestSubmit(); await sleep(400); const m = S.msgs.find(x => x.text === 'zamanlı'); PS = 0; msgMenu(m.id); await sleep(120);
    [...document.querySelectorAll('#overlay .opt')].find(b => /Hemen gönder/.test(b.textContent)).click(); await sleep(400); KP.afterSend = f; const c = await DB.get('chats/' + C); return { l: c.last.text, ust: c.updatedAt > u0, bil: PS }
  });
  t(r.l === 'zamanlı' && r.ust && r.bil === 1, 'Hemen gönder: sohbet üste çıkar, bildirim gider', r);

  no = 6; // zamanlama penceresinde değiştirilen yazı kutuda kalmaz
  r = await adim(async () => { await gec('u:u2'); const i = document.querySelector('#msgIn'); i.value = 'yarın gel'; i.dispatchEvent(new Event('input')); await sleep(350); schOpen(); await sleep(150); document.querySelector('#schT').value = 'yarın erken gel'; document.querySelector('#schF').requestSubmit(); await sleep(400); const o = { i: document.querySelector('#msgIn').value, d: draftOf('u:u2') }; for (const m of S.msgs.filter(m => m.sch && m.at > now())) await DB.del('chats/' + C + '/msgs/' + m.id); i.value = ''; draftSet('u:u2', ''); return o });
  t(r.i === '' && r.d === '', 'zamanlanan yazı pencerede değiştirilse de kutuda kalmaz', r);

  no = 7; // "Sohbeti benden sil" sonrası sayı
  r = await adim(async () => { await gec(); const g = 'gr-1'; for (let i = 0; i < 4; i++) { await gelen(g, 'u5', 'eski ' + i); await sleep(5) } chatRowMenu('g:gr-1'); await sleep(120); document.querySelector('#crH').click(); await sleep(300); await gelen(g, 'u5', 'yeni'); await sleep(1300); const o = { say: uncOf(chatList().find(c => c.key === 'g:gr-1')) }; await gec('g:gr-1'); o.gor = document.querySelectorAll('#msgs .msg[data-mid]').length; return o });
  t(r.say === 1 && r.gor === 1, 'benden silinen sohbete yeni mesaj gelince yalnızca yenisi sayılır', r);

  no = 8; // 300'den eski yıldızlı mesaj
  r = await adim(async () => {
    const T = now() - 9e6, c5 = cidFor('u1', 'u4'); for (let i = 0; i < 420; i++) await DB.set('chats/' + c5 + '/msgs/e' + i, { from: i % 2 ? 'u1' : 'u4', at: T + i * 1000, text: 'mesaj ' + i }); await gec(); const m = await DB.get('chats/' + c5 + '/msgs/e20'); starToggle('u:u4', { id: 'e20', ...m }); starSheet(null); await sleep(200); document.querySelector('[data-k83g="e20"]').click(); for (let i = 0; i < 60 && !document.getElementById('m-e20') && !/görünmüyor/.test(son()); i++) await sleep(250); await sleep(900);
    const e = document.getElementById('m-e20'), y = e && e.getBoundingClientRect(); return { var: !!e, gor: !!y && y.top > 0 && y.bottom < innerHeight, t: son() }
  });
  t(r.var && r.gor, 'yıldızlı eski mesaja (son 300\'den önce) gidilir', r);

  no = 9; // listede arama silinen/düzenlenen mesajı göstermez
  r = await adim(async () => {
    await gec('u:u2'); await sendMessage('u:u2', { text: 'zürafa desenli' }); await sleep(100); const id = S.msgs[S.msgs.length - 1].id; await sendMessage('u:u2', { text: 'son' }); await gec(); const ara = async q => { const i = document.querySelector('#k70Q'); i.value = q; i.dispatchEvent(new Event('input')); await sleep(1200); return document.querySelectorAll('[data-msr]').length }, o = { a: await ara('zürafa') };
    await ara(''); await gec('u:u2'); S.hidden = { ...S.hidden, msgs: { ...(S.hidden.msgs || {}), [id]: now() } }; saveHidden(); await gec(); o.b = await ara('zürafa'); await ara(''); return o
  });
  t(r.a === 1 && r.b === 0, 'benden silinen mesaj sohbet listesindeki aramada çıkmaz', r);

  no = 10; // kaydedilemeyen düzenleme ve tepki
  r = await adim(async () => {
    await gec('u:u2'); await sendMessage('u:u2', { text: 'ilk hali' }); await sleep(150); const id = S.msgs[S.msgs.length - 1].id, un = boz('update', /msgs/), bul = () => S.msgs.find(m => m.id === id), o = {}; msgMenu(id); await sleep(120); document.querySelector('#mmE').click(); await sleep(120); document.querySelector('#meT').value = 'yeni hali'; document.querySelector('#meF').requestSubmit(); await sleep(400); o.x = bul().text; o.ed = !!bul().edited;
    await setReact(id, 'fire'); await sleep(200); o.rx = Object.keys(msgReacts(bul())).length; un(); return o
  });
  t(r.x === 'ilk hali' && !r.ed, 'kaydedilemeyen düzenleme gitmiş gibi görünmez', r); t(r.rx === 0, 'kaydedilemeyen tepki görünmez', r.rx);

  no = 11; // benden silinen son mesaj listede görünmez
  r = await adim(async () => { await gec('u:u2'); const id = await gelen(C, 'u2', 'gizli kalsın'); await sleep(300); msgMenu(id); await sleep(120); document.querySelector('#mmM').click(); await sleep(200); await gec(); return { s: document.querySelector('#main [data-chat="u:u2"] .s').textContent } });
  t(!/gizli kalsın/.test(r.s), 'benden silinen son mesajın yazısı sohbet listesinde kalmaz', r);

  no = 12; // gitmeyen fotoğrafın yazısı
  r = await adim(async () => { await gec('u:u2'); draftSet('u:u2', ''); const im = await loadImg('img/kahve.jpg'), un = boz('set', /msgs/); kvChatSend('u:u2', [{ img: im }]); await sleep(400); document.querySelector('.kpv textarea').value = 'uzun uzun yazdım'; document.querySelector('[data-kpv="go"]').click(); await sleep(900); un(); const o = { i: document.querySelector('#msgIn').value }; document.querySelector('#msgIn').value = ''; draftSet('u:u2', ''); return o });
  t(r.i === 'uzun uzun yazdım', 'gitmeyen fotoğrafın yazısı mesaj kutusuna döner', r);

  no = 13; // sabitleme
  r = await adim(async () => { await gec('u:u2'); document.querySelector('#toasts').innerHTML = ''; const id = S.msgs[0].id, un = boz('update', /^chats\/[^/]+$/); await pinSet(pinKey(), id, true); un(); return { t: son(), p: (S.chats[C].pins || []).includes(id) } });
  t(!/sabitlendi/.test(r.t) && !r.p, 'kaydedilemeyen sabitleme "sabitlendi" demez', r);

  r = 0; t(!errors.length, 'hata yok', errors); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
