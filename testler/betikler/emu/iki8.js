/* Senaryo 8: koleksiyon, arşiv, zaman kapsülü, düzenleme, iletme, grup anketi, ortak albüm, çoklu fotoğraf. EMU=klasör node iki8.js [süzgeç] */
const L = require('./lib.js'); let ok = 0, bad = 0; const SZ = process.argv[2] && new RegExp(process.argv[2]);
(async () => {
  await L.temiz(); const f = { ua: 1, ub: 1, uc: 1 }; for (const [u, n, k] of [['ua', 'Ali', 'ali'], ['ub', 'Banu', 'banu'], ['uc', 'Cem', 'cem']]) await L.kisi(u, n, k, { following: f }); const T0 = Date.now();
  await L.yaz('posts/k1', { uid: 'ub', at: T0 - 1e6, kind: 'note', text: 'bir', bg: 1 });
  await L.yaz('chats/gr-a', { group: true, name: 'Sınıf', members: ['ua', 'ub', 'uc'], createdBy: 'ua', last: { text: 'x', from: 'ua', at: T0 }, updatedAt: T0, reads: {} });
  const A = await L.ac('ua', { mail: 'ali@kadraj.test' }), A2 = await L.ac('ua', { mail: 'ali@kadraj.test', W: 390 }), B = await L.ac('ub', { mail: 'banu@kadraj.test' });
  const a = (g, x) => A.p.evaluate(g, x), a2 = (g, x) => A2.p.evaluate(g, x), b = (g, x) => B.p.evaluate(g, x), hep = [A, A2, B];
  const bekle = async (P, g, x, ms = 9000) => { try { await P.p.waitForFunction(g, x, { timeout: ms }); return true } catch { return false } };
  const t = async (n, g) => {
    if (SZ && !SZ.test(n)) return; for (const P of hep) P.uyari.length = P.errors.length = 0;
    let r, h = ''; try { r = await g() } catch (e) { r = false; h = e.message.slice(0, 300) } await A.w(300);
    const u = hep.flatMap((P, i) => [...P.uyari.filter(x => !/transport errored/.test(x)), ...P.errors].map(x => ['A', 'A2', 'B'][i] + ': ' + x));
    const T = r === true && !u.length; T ? ok++ : bad++; console.log((T ? 'ok   ' : 'HATA ') + n, T ? '' : JSON.stringify([r, h, ...u]).slice(0, 900))
  };
  const foto = n => a(async n => {
    closeAll(); const im = [];
    for (let i = 0; i < n; i++) { const c = document.createElement('canvas'); c.width = 900; c.height = 1100; const x = c.getContext('2d'); x.fillStyle = ['#a33', '#3a3', '#33a'][i]; x.fillRect(0, 0, 900, 1100); const m = new Image(); m.src = c.toDataURL('image/jpeg'); await m.decode(); im.push(m) }
    const o = phPick; phPick = async () => im.map(x => ({ img: x, src: null })); await openComposer('photo'); phPick = o; S.cmp.caption = 'fotoğraf ' + n; return Object.keys(S.cmp).join()
  }, n);

  await t('koleksiyon iki cihazda, silinince ikisinden gider', async () => {
    if (!await bekle(A, () => S.posts.k1)) return 'yok';
    await a(() => kolPut('kx', { n: 'Tarifler', ids: ['k1'], at: 1 })); if (!await bekle(A2, () => kolList().length === 1)) return 'gelmedi';
    await a2(() => kolPut('ky', { n: 'Gezi', ids: [], at: 2 })); if (!await bekle(A, () => kolList().length === 2)) return 'ikinci gelmedi';
    await a(() => kolPut('kx', null)); return await bekle(A2, () => kolList().length === 1 && kolList()[0].n === 'Gezi') || 'silinmedi'
  });
  await t('arşivlenen paylaşım başkasında görünmez, geri gelir', async () => {
    await b(() => arcSet('k1', true)); if (!await bekle(A, () => S.posts.k1 && S.posts.k1.arch)) return 'işaret gelmedi';
    const var_ = () => { const o = [...document.querySelectorAll('#main .card')]; return o.some(x => /bir/.test(x.textContent) && x.innerHTML.includes('k1')) };
    await a(() => tab('feed', 1)); await A.w(700); const g = await a(var_); await b(() => arcSet('k1', false)); await A.w(900); await a(() => render(true)); await A.w(300); const g2 = await a(var_);
    return !g && g2 || JSON.stringify([g, g2])
  });
  await t('zaman kapsülü: kapalıyken yazısı görünmez, açılınca gelir', async () => {
    await L.yaz('posts/kp', { uid: 'ub', at: Date.now(), kind: 'note', text: 'gizli kapsül yazısı', bg: 1, cap: Date.now() + 7000 }); if (!await bekle(A, () => S.posts.kp)) return 'gelmedi';
    await a(() => tab('feed', 1)); await A.w(500); if (await a(() => document.querySelector('#main').textContent.includes('gizli kapsül'))) return 'erken göründü';
    await A.w(7500); await a(() => render(true)); return await a(() => document.querySelector('#main').textContent.includes('gizli kapsül')) || 'açılmadı'
  });
  await t('mesaj düzenleme karşıda görünür', async () => {
    await a(async () => { openChat('u:ub'); await sleep(600); await sendMessage('u:ub', { text: 'yanlis yazi' }) }); await b(() => openChat('u:ua')); if (!await bekle(B, () => S.msgs.some(m => m.text === 'yanlis yazi'))) return 'gelmedi';
    await a(() => msgMenu(S.msgs.find(m => m.text === 'yanlis yazi').id)); await A.w(400); await a(() => [...document.querySelectorAll('#overlay button')].find(x => /Düzenle/.test(x.textContent)).click()); await A.w(400);
    await a(() => { const i = document.querySelector('#meF textarea, #meF input'); i.value = 'doğru yazı'; document.querySelector('#meF').requestSubmit() });
    return await bekle(B, () => S.msgs.some(m => m.text === 'doğru yazı' && m.edited) && document.querySelector('#msgs').textContent.includes('doğru yazı')) || 'düzenlenmedi'
  });
  await t('iletme: gruba', async () => {
    await a(() => fwdSheet(S.msgs.find(m => m.text === 'doğru yazı'))); await A.w(400); await a(() => { document.querySelector('[data-fwd="g:gr-a"]').click(); document.querySelector('#fwGo').click() });
    if (!await bekle(B, () => S.chats['gr-a'].last.text === 'doğru yazı')) return 'gelmedi'; await b(() => openChat('g:gr-a')); return await bekle(B, () => S.msgs.some(m => m.text === 'doğru yazı' && m.fwd)) || 'iletildi yazmıyor'
  });
  await t('grup anketi: iki oy', async () => {
    await a(async () => { closeAll(); openChat('g:gr-a'); await sleep(500); gpNew('g:gr-a') }); await A.w(300);
    await a(() => { const l = document.querySelector('#overlay [data-layer="gpoll"]'), i = l.querySelectorAll('textarea,input'); ['Nereye?', 'Park', 'Sinema'].forEach((v, k) => { i[k].value = v; i[k].dispatchEvent(new Event('input', { bubbles: true })) }); [...l.querySelectorAll('button')].filter(x => /Gönder|Paylaş|Sor/.test(x.textContent)).at(-1).click() });
    if (!await bekle(B, () => S.msgs.some(m => m.gpoll))) return 'gelmedi'; await A.w(700);
    const oy = i => { const m = S.msgs.find(m => m.gpoll), r = document.getElementById('m-' + m.id); [...r.querySelectorAll('button')].filter(x => /Park|Sinema/.test(x.textContent))[i].click() }; await a(oy, 0); await b(oy, 1);
    return await bekle(A, () => { const m = S.msgs.find(m => m.gpoll); return m.pv && m.pv.ua === 0 && m.pv.ub === 1 }) || 'oy ' + JSON.stringify(await a(() => S.msgs.find(m => m.gpoll).pv))
  });
  await t('ortak albüm', async () => {
    await a(async () => { const c = document.createElement('canvas'); c.width = 600; c.height = 400; c.getContext('2d').fillRect(0, 0, 300, 400); await sendMessage('g:gr-a', { img: c.toDataURL('image/jpeg'), text: '', alb: 'Okul gezisi' }) });
    if (!await bekle(B, () => S.msgs.some(m => m.alb))) return 'gelmedi'; await b(() => albSheet('g:gr-a')); await B.w(900); return await b(() => /Okul gezisi/.test(document.querySelector('#overlay').textContent)) || 'albümde yok'
  });
  for (const n of [1, 3]) await t(n + ' fotoğraflı paylaşım', async () => {
    await foto(n); await a(() => drawComposer()); await A.w(900); await a(() => document.querySelector('#cmpGo').click());
    if (!await bekle(B, n => Object.values(S.posts).some(p => p.caption === 'fotoğraf ' + n), n)) return 'gelmedi ' + await a(() => (document.querySelector('#overlay').textContent + document.querySelector('#toasts').textContent).slice(0, 300));
    await b(n => { closeAll(); go('post', { id: Object.values(S.posts).find(p => p.caption === 'fotoğraf ' + n).id }) }, n); await B.w(900);
    return await b(n => { const i = [...document.querySelectorAll('#main .media img')]; return i.length >= n && i[0].naturalWidth > 100 || i.length + ' resim' }, n)
  });
  console.log(`${ok}/${ok + bad}`); await L.kapat(); process.exit(0)
})().catch(e => { console.error('ÇÖKTÜ', e); process.exit(2) });
