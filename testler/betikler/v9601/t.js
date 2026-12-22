// 9.6.1 internet yokken paylaşma, yorum, beğeni, takip, kaydetme takılmıyor; ilk beğeni kaybolmuyor
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, ctx, p, errors } = await open(W, 800, { dark: DARK }); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), toasts = () => p.evaluate(() => document.querySelector('#toasts').innerText);
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    await DB.set('posts/cv1', { uid: 'u2', at: now() - 5e5, kind: 'note', text: 'çevrimdışı deneme', bg: 1 });
    // Firestore gibi: çevrimdışı yazma yerelde görünür, sözü bağlantı gelince çözülür; olmayan belgeye update kuyruktan düşer
    window.PW = []; window.DUS = []; for (const f of ['set', 'update', 'merge', 'del']) { const o = DB[f].bind(DB); DB[f] = async (y, d) => { if (window.RED) { await sleep(400); throw Object.assign(new Error('x'), { code: 'permission-denied' }) } if (!navigator.onLine) { try { await o(y, d) } catch (e) { DUS.push(f + ' ' + y) } if (navigator.onLine) return; await new Promise(r => { r.y = f + ' ' + y; PW.push(r) }); return } return o(y, d) } }
    window.addEventListener('online', () => setTimeout(() => PW.splice(0).forEach(r => r()), 200)); tab('feed')
  }); await w(700);
  await ctx.setOffline(true); await w(150);
  // yorum: hemen görünür, ilk yorumda belge yokken de düşmez
  await p.evaluate(() => openComments('cv1')); await w(350); await p.fill('#cmtIn', 'ilk yorum benden'); await p.press('#cmtIn', 'Enter'); await w(120);
  let r = await p.evaluate(async () => ({ g: document.querySelector('#cmtList').innerText.includes('ilk yorum benden'), k: document.querySelector('#cmtIn').value, d: DUS.slice(), db: !!(await DB.get('meta/cv1')) })); t(r.g && !r.k && !r.d.length && r.db, 'yorum hemen listede, kuyruğa girdi ' + JSON.stringify(r));
  await p.evaluate(() => closeAll()); await w(300);
  r = await p.evaluate(async () => { const T = performance.now(); await toggleLike('cv1'); await vote('cv1', 0).catch(() => { }); await toggleFollow('u3'); await toggleSave('cv1'); return { ms: Math.round(performance.now() - T), l: likeCount(postById('cv1')), s: isSaved('cv1'), d: DUS.slice() } }); t(r.ms < 1600 && r.l === 1 && r.s && !r.d.length, 'beğeni, takip, kaydetme takılmıyor ' + JSON.stringify(r)); t(/Kaydedilenlere/.test(await toasts()), 'uyarısı çıkıyor');
  // not paylaşma
  const pub = async tx => { await p.evaluate(() => openComposer('note')); await w(400); await p.evaluate(x => { S.cmp.text = x }, tx); await p.evaluate(() => publishComposer()); await w(500) };
  await pub('internetsiz not'); r = await p.evaluate(() => ({ kap: !document.querySelector('[data-layer="composer"]'), sayfa: S.route.name, v: Object.values(S.posts).filter(x => x.text === 'internetsiz not').length })); t(r.kap && r.sayfa === 'feed' && r.v === 1, 'paylaşım penceresi takılmıyor ' + JSON.stringify(r)); const ts = await toasts(); t(/sırada\. İnternet gelince/.test(ts), 'sırada olduğunu söylüyor ' + JSON.stringify(ts)); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/off${W}.png` });
  r = await p.evaluate(async () => { openComposer('reel'); await sleep(300); S.cmp.mode = 'video'; S.cmp.video = new Blob(['x']); document.querySelector('#toasts').innerHTML = ''; await publishComposer(); const a = document.querySelector('#toasts').innerText; S.cmp.video = null; closeAll(); return a }); t(/internet gerekiyor/.test(r), 'videoda baştan söylüyor'); await w(300);
  // bağlantı gelince hepsi bir kez
  await ctx.setOffline(false); await w(700); r = await p.evaluate(async () => { const m = await DB.get('meta/cv1'); return { pw: PW.length, py: PW.map(x => x.y), on: navigator.onLine, y: Object.values(m.comments).length, l: Object.values(m.likes).filter(Boolean).length, v: Object.values(S.posts).filter(x => x.text === 'internetsiz not').length } }); t(!r.pw && r.y === 1 && r.l === 1 && r.v === 1, 'bağlanınca hepsi birer kez ' + JSON.stringify(r));
  // internet varken: onay beklenir, hata uyarısı ve geri dönüş aynı
  await pub('normal not'); t(/Not paylaşıldı/.test(await toasts()), 'internet varken eski metin');
  r = await p.evaluate(async () => { document.querySelector('#toasts').innerHTML = ''; window.RED = 1; const a = await write(() => DB.set('x/y', {})), c = await write(() => DB.set('x/y', {}), { quiet: true }); const u = document.querySelector('#toasts').innerText; window.RED = 0; return [a, c, u] }); t(r[0] === false && r[1] === false && /izin vermiyor/.test(r[2]), 'internet varken red yine bildiriliyor');
  await ctx.setOffline(true); await w(100); r = await p.evaluate(async () => { document.querySelector('#toasts').innerHTML = ''; window.RED = 1; const a = await write(() => DB.set('x/y', {})); await sleep(400); window.RED = 0; return [a, document.querySelector('#toasts').innerText] }); t(r[0] === true && /izin vermiyor/.test(r[1]), 'geç gelen red de bildiriliyor'); await ctx.setOffline(false);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
