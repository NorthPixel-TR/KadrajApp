/* 10.4.29 hata avı (sohbet, Akış, hikâye, Paylaş menüsü, Pusula). sohbet.js <genişlik> [dark] [klasik]. Paylaş eklentisi taklit; yapay zekâ kullanılmaz. */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 600, D = process.argv.includes('dark'), K = process.argv.includes('klasik');
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'OK  ' : 'FAIL', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, W < 500 ? 780 : 960, { dark: D, ui: K ? 'klasik' : 'vizor' }); const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms); let r;
  await ev(() => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent(); window.T = []; const f = toast; toast = function (m, ...a) { T.push(m); return f.call(this, m, ...a) };
    window.bekle = ms => new Promise(r => setTimeout(r, ms)); window.q = s => document.querySelector(s); window.qq = s => [...document.querySelectorAll(s)]; window.dug = s => qq('#overlay button').find(b => b.innerText.includes(s));
    window.sayi = async k => (await new Promise(r => { let u; u = DB.watchCol('chats/' + keyInfo(k).cid + '/msgs', d => { setTimeout(() => u && u()); r(d) }) })).length;
    window.yavas = (ad, ms) => { const f = DB[ad]; DB[ad] = async (...a) => { await bekle(ms); return f.apply(DB, a) }; return () => { DB[ad] = f } };
    window.grup = (id, ad) => DB.set('chats/' + id, { group: true, name: ad, members: ['u1', 'u2', 'u3'], createdBy: 'u1', last: { text: 'x', from: 'u2', at: Date.now() }, updatedAt: Date.now(), reads: {} });
    const G = { r: {}, d: [], kay: 0, sil: 0, async surum() { return { surum: 20, kaydet: true } }, async paylasilan() { return JSON.parse(JSON.stringify(G.r)) }, async paylasSil() { G.r = {}; G.sil++ }, async paylasOku({ i, bas, boy }) { return { d: btoa(atob(G.d[i]).slice(bas, bas + boy)) } }, async paylasKaydet() { await bekle(250); if (!G.r.id) throw Error('yok'); G.kay++; return { yer: 'galeri' } } };
    window.G = G; let n = 0; window.ver = (r, d = []) => { window.Capacitor = { isNativePlatform: () => true, Plugins: { KadrajGaleri: G } }; G.d = d; G.r = { id: 'p' + ++n, hazir: true, yazi: '', atlanan: 0, dosyalar: [], ...r }; G.r.dosyalar.forEach((x, i) => { x.boy = atob(d[i]).length }); return kPaylas() }
  });
  const kap = async () => { await ev(() => { closeAll(); delete window.Capacitor }); await w(150) };

  // 1 Paylaş menüsü
  r = await ev(async () => { await ver({ yazi: 'Ödev bu, bakar mısın', dosyalar: [{ ad: 'a.pdf', tur: 'application/pdf', kucuk: '' }] }, [btoa('%PDF-1.4 x')]); await bekle(300); q('[data-pyk="u:u2"]').click(); await bekle(1200); return [!!q('#dsgT'), q('#dsgT')?.value, q('#msgIn')?.value] });
  t('dosyayla paylaşılan yazı kaybolmaz', r[0] && r[1] === 'Ödev bu, bakar mısın', r); await kap();
  r = await ev(async () => { const x = 'uzun '.repeat(200).trim(); await ver({ yazi: x, dosyalar: [{ ad: 'a.pdf', tur: 'application/pdf', kucuk: '' }] }, [btoa('%PDF-1.4 x')]); await bekle(300); q('[data-pyk="u:u3"]').click(); await bekle(1200); return [q('#dsgT')?.value, q('#msgIn')?.value.length, x.length] });
  t('500 harften uzun yazı mesaj kutusunda durur', r[0] === '' && r[1] === r[2], r); await kap();
  r = await ev(async () => { draftSet('u:u3', ''); T.length = 0; G.kay = 0; G.sil = 0; await ver({ dosyalar: [1, 2, 3].map(i => ({ ad: i + '.jpg', tur: 'image/jpeg', kucuk: '' })) }, ['eA==', 'eA==', 'eA==']); await bekle(300); q('[data-py="kay"]').click(); await bekle(100); closeTop(); await bekle(1300); return [G.kay, G.sil, T.slice()] });
  t('telefona kaydederken pencere kapanınca hepsi kaydedilir', r[0] === 3 && r[1] === 1 && r[2].some(x => /kaydedildi/i.test(x)), r); await kap();

  // 2 artık olmayan gruba geri dönmek
  r = await ev(async () => { await grup('gr-a', 'Eski grup'); await bekle(300); tab('chats'); openChat('g:gr-a'); await bekle(300); go('profile', { uid: 'u3' }); await bekle(200); await DB.update('chats/gr-a', { members: ['u2', 'u3'] }); await bekle(400); back(); await bekle(400); return [S.route.name, S.route.params.key || '', !!q('#msgIn')] });
  t('çıkarıldığın gruba geri tuşuyla dönülmez', r[0] === 'chats' && !r[2], r);
  r = await ev(async () => { tab('chats'); openChat('g:gr-1'); await bekle(200); go('profile', { uid: 'u3' }); await bekle(300); back(); await bekle(400); return S.route.params.key }); t('duran gruba geri dönülür', r === 'g:gr-1', r);

  // 3 silme / ayrılma sürerken başka sohbete geçmek
  r = await ev(async () => { await grup('gr-b', 'Silinecek'); await bekle(300); tab('chats'); await bekle(200); const g = yavas('del', 500); chatRowMenu('g:gr-b'); q('#crA').click(); dug('Tamamen sil').click(); await bekle(80); openChat('u:u2'); await bekle(100); q('#msgIn').value = 'yazıyorum'; await bekle(1700); g(); return [S.route.params.key, q('#msgIn')?.value, T.at(-1)] });
  t('grup silinirken açılan sohbetten atılmaz', r[0] === 'u:u2' && r[1] === 'yazıyorum' && /Sohbet silindi/.test(r[2]), r);
  r = await ev(async () => { await grup('gr-c', 'Ayrılınacak'); await bekle(300); openChat('g:gr-c'); await bekle(200); const g = yavas('update', 500); leaveGroup('gr-c'); dug('Ayrıl').click(); await bekle(80); openChat('u:u3'); await bekle(100); q('#msgIn').value = 'yazıyorum'; await bekle(1500); g(); return [S.route.params.key, q('#msgIn')?.value, T.at(-1)] });
  t('gruptan ayrılırken açılan sohbetten atılmaz', r[0] === 'u:u3' && r[1] === 'yazıyorum' && r[2] === 'Gruptan ayrıldın', r);
  r = await ev(async () => { await grup('gr-d', 'Ayrılınacak'); await bekle(300); tab('chats'); openChat('g:gr-d'); await bekle(200); leaveGroup('gr-d'); dug('Ayrıl').click(); await bekle(500); return S.route.name }); t('ayrılınca kendi sayfası yine kapanır', r === 'chats', r);

  // 4 silinen paylaşıma yorum
  r = await ev(async () => { await DB.set('posts/s1', { uid: 'u2', at: Date.now() - 9e4, kind: 'note', text: 'selam', bg: 0, caption: '' }); await bekle(300); openComments('s1'); await bekle(200); await DB.del('posts/s1'); await bekle(300); const i = q('#cmtIn'); i.value = 'geç kalan yorum'; i.closest('form').requestSubmit(); await bekle(400); return [await DB.get('meta/s1'), i.value, T.at(-1)] });
  t('silinen paylaşıma yorum gitmez, söyler, yazı kutuda kalır', !r[0] && r[1] === 'geç kalan yorum' && /silinmiş/.test(r[2]), r); await kap();
  r = await ev(async () => { await DB.set('posts/s2', { uid: 'u2', at: Date.now() - 9e4, kind: 'note', text: 'selam', bg: 0, caption: '' }); await bekle(300); openComments('s2'); await bekle(200); const i = q('#cmtIn'); i.value = 'olur'; i.closest('form').requestSubmit(); await bekle(300); return Object.values((await DB.get('meta/s2')).comments).map(c => c.text) }); t('duran paylaşıma yorum gider', r.join() === 'olur', r); await kap();

  // 5 hikâyeye tepki: gerçek çift dokunuş
  await ev(async () => { await DB.set('stories/h1', { uid: 'u2', at: Date.now() - 1000, img: 'img/kahve.jpg', views: {} }); await bekle(300); window._a = await sayi('u:u2'); openStories('u2') }); await w(600);
  const q1 = await p.locator('[data-svrx="heart"]').boundingBox(), x = q1.x + q1.width / 2, y = q1.y + q1.height / 2; await p.mouse.click(x, y); await w(90); await p.mouse.click(x, y); await w(700);
  r = await ev(async () => await sayi('u:u2') - window._a); t('tepkiye çift dokununca tek mesaj gider', r === 1, r); await w(400); await p.locator('[data-svrx="fire"]').click(); await w(500); r = await ev(async () => await sayi('u:u2') - window._a); t('başka tepki yine gider', r === 2, r); await kap();

  // 6 uzun kelimeli anket, uzun adlı grubun planı
  r = await ev(async () => {
    const z = Date.now(); await DB.set('posts/a1', { uid: 'u2', at: z, kind: 'poll', question: 'a'.repeat(120), options: ['x', 'y'] }); await DB.set('posts/a2', { uid: 'u2', at: z - 1, kind: 'poll', question: 'q', options: ['b'.repeat(60), 'z'] }); await DB.set('meta/a2', { likes: {}, comments: {}, votes: { u1: 0 } });
    await DB.update('chats/gr-1', { name: 'G'.repeat(40), pn: { p1: { t: 'Halı saha', at: z + 36e5, by: 'u2', ic: 'film', rs: { u2: 1 } } } }); await bekle(300); tab('feed', 1); await bekle(500);
    const ol = (s, k) => { const c = q(s), W = c.getBoundingClientRect().right; return qq(s + ' ' + k).map(e => Math.round(e.getBoundingClientRect().right - W)).filter(x => x > 0) }; const m = q('#main'); return [ol('[data-pid="a1"]', '.poll *'), ol('[data-pid="a2"]', '.popt span'), ol('.pn89c', '.t *'), m.scrollWidth - m.clientWidth, Math.round(q('[data-pid="a2"] .pcn').getBoundingClientRect().height)] });
  t('uzun sorulu anket karttan taşmaz', !r[0].length, r); t('uzun seçenekte yüzde ve işaret görünür', !r[1].length && r[4] < 30, r); t('uzun grup adlı plan kartı taşmaz', !r[2].length && r[3] <= 0, r);

  // 7 Pusula: kapatma komutları tersini yapmaz
  r = await ev(async () => {
    await new Promise((a, z) => { const s = document.createElement('script'); s.src = 'pusula.js'; s.onload = a; s.onerror = z; document.head.appendChild(s) }); const P = PUSULA._t, h = s => { const l = P.pHemen(s); return l ? Object.values(l.do[0]).filter(v => v !== undefined).join(':') : null };
    return Object.fromEntries(['koyu temayı kapat', 'gece modundan çık', 'karanlık modu kapat', 'açık temayı kapat', 'koyu temadan açık temaya geç', 'kar efektini kapat', 'yağmur efektini durdur', 'yeşil temayı kaldır', "ayşe'nin sohbetini kapat", 'koyu temaya geç', 'gece modunu aç', 'açık temaya geç', 'kar yağdır', 'yeşil tema yap', 'ayşe ile sohbet aç', 'titreşimi kapat'].map(s => [s, h(s)])) });
  t('Pusula: temayı kapatmak ötekine geçirir', r['koyu temayı kapat'] === 'tema:light' && r['gece modundan çık'] === 'tema:light' && r['karanlık modu kapat'] === 'tema:light' && r['açık temayı kapat'] === 'tema:dark' && r['koyu temadan açık temaya geç'] === 'tema:light', r);
  t('Pusula: kapat deyince efekt, renk, sohbet açılmaz', r['kar efektini kapat'] === null && r['yağmur efektini durdur'] === null && r['yeşil temayı kaldır'] === null && r["ayşe'nin sohbetini kapat"] === null, r);
  t('Pusula: öteki komutlar aynı', r['koyu temaya geç'] === 'tema:dark' && r['gece modunu aç'] === 'tema:dark' && r['açık temaya geç'] === 'tema:light' && r['kar yağdır'] === 'hava:kar' && /^renk:/.test(r['yeşil tema yap']) && r['ayşe ile sohbet aç'] === 'sohbet_ac:ayse' && r['titreşimi kapat'] === 'ayar:titresim:false', r);

  // 8 gönderim sürerken hesap değişmesi (yavaş ağ, yükleme ve mikrofon taklit)
  await ev(() => {
    window.hesap = async u => { teardownUser(); closeAll(); S.uid = u; LS.set('kadraj_session', u); await enterApp(false) };
    window.msj = c => new Promise(r => { let u; u = DB.watchCol('chats/' + c + '/msgs', d => { setTimeout(() => u && u()); r(d) }) });
    navigator.mediaDevices.getUserMedia = async () => { const ac = new AudioContext(), o = ac.createOscillator(), d = ac.createMediaStreamDestination(); o.connect(d); o.start(); return d.stream }
  });
  r = await ev(async () => { openChat('u:u2'); await bekle(300); const g = yavas('set', 500); q('#msgIn').value = 'u1 yazdı'; q('#composer').requestSubmit(); await bekle(60); await hesap('u3'); await bekle(1300); g(); const c = await DB.get('chats/' + cidFor('u1', 'u2')); await hesap('u1'); await bekle(300); return [c.last.from, c.last.text, c.members] });
  t('mesaj giderken hesap değişince sohbet özeti öteki hesabın adıyla yazılmaz', r[0] !== 'u3' && !r[2].includes('u3'), r);
  r = await ev(async () => { openChat('u:u2'); await bekle(300); fwdSheet({ id: 'f1', from: 'u2', at: 1, text: 'iletilen' }); await bekle(200); const b = qq('#overlay [data-layer="fwd"] [data-fk],#overlay [data-layer="fwd"] .fwd-r,#overlay [data-layer="fwd"] button').filter(x => /Can|Zeynep|Ayşe/.test(x.innerText)).slice(0, 3); b.forEach(x => x.click()); const g = yavas('set', 400), n0 = {}; const gonder = qq('#overlay [data-layer="fwd"] button').filter(x => /ilet|gönder/i.test(x.innerText)).at(-1); gonder.click(); await bekle(100); await hesap('u5'); await bekle(3500); g(); const o = []; for (const u of ['u2', 'u3', 'u4']) o.push(...(await msj(cidFor('u5', u))).map(m => m.text)); await hesap('u1'); await bekle(300); return [b.length, o] });
  t('iletme yarıdayken hesap değişince kalanlar öteki hesaptan gitmez', r[0] > 1 && !r[1].length, r);
  r = await ev(async () => {
    openChat('u:u2'); await bekle(300); const f0 = kvStore, p0 = kvPrep; kvStore = async () => { await bekle(1200); return 'chunk:zz:1' }; kvPrep = async f => f; const bl = await (await fetch('reels/sisli-dag.mp4')).blob(); kvSendVideo('u:u2', new File([bl], 'a.mp4', { type: 'video/mp4' }), { text: 'gizli' });
    await bekle(300); await hesap('u3'); await bekle(8000); kvStore = f0; kvPrep = p0; const o = (await msj(cidFor('u3', 'u2'))).filter(m => m.video).length; await hesap('u1'); await bekle(300); return o });
  t('yüklenen video öteki hesaptan gitmez', r === 0, r);
  r = await ev(async () => { openChat('g:gr-1'); await bekle(300); await startRec(); await bekle(1300); const pr = stopRec(true); await hesap('u3'); await pr; await bekle(500); const o = (await msj('gr-1')).filter(m => m.audio).map(m => m.from); await hesap('u1'); await bekle(300); return o }); t('biten ses kaydı öteki hesaptan gitmez', !r.includes('u3'), r);
  r = await ev(async () => { openChat('g:gr-1'); await bekle(300); await startRec(); await bekle(1300); await stopRec(true); await bekle(400); return (await msj('gr-1')).filter(m => m.audio).map(m => m.from) }); t('ses kaydı yine gider', r.at(-1) === 'u1', r);

  // 9 hesap değişince (en sonda: oturum u3'e geçer)
  r = await ev(async () => { openChat('g:gr-1'); await bekle(300); S.replyTo = qtRp(S.msgs.find(m => !m.sys)); drawReply(); tab('explore'); await bekle(200); S.q = 'gizli arama'; teardownUser(); closeAll(); S.uid = 'u3'; LS.set('kadraj_session', 'u3'); await enterApp(false); await bekle(500); tab('explore'); await bekle(300); const a = q('#q')?.value; openChat('g:gr-1'); await bekle(300); return [a, q('#replyBar')?.innerText || ''] });
  t('arama yazısı öteki hesaba geçmez', r[0] === '', r); t('yarım yanıt öteki hesaba geçmez', r[1] === '', r);
  t('hata yok', !errors.length, errors); console.log(`${ok}/${ok + bad}`); await b.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('PATLADI', e.message.slice(0, 600)); process.exit(2) });
