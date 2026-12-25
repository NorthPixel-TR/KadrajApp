/* Sunucu işlemlerini sayar: açılış, gezinme, boş durma. EMU=klasör node say.js */
const L = require('./lib.js'); (async () => {
  await L.temiz(); const f = { ua: 1, ub: 1 }; for (const [u, n, k] of [['ua', 'Ali', 'ali'], ['ub', 'Banu', 'banu']]) await L.kisi(u, n, k, { following: f }); const T0 = Date.now() - 3e8;
  await Promise.all([...Array(100)].map((_, i) => L.yaz('posts/e' + i, { uid: i % 2 ? 'ua' : 'ub', at: T0 + i * 1e6, kind: 'note', text: 'eski ' + i, bg: i % 6 })));
  await Promise.all([...Array(60)].map((_, i) => L.yaz('meta/e' + i, { likes: { ub: 1 }, comments: {}, votes: {} })));
  const A = await L.ac('ua', { mail: 'ali@kadraj.test' }), a = (g, x) => A.p.evaluate(g, x); let o = null; const say = async n => { const k = await a(() => ({ r: KU.r, w: KU.w, d: KU.d, wc: { ...KU.wc } })); const e = o || { r: 0, w: 0, d: 0, wc: {} }; console.log(n.padEnd(26), 'okuma', k.r - e.r, 'yazma', k.w - e.w, 'silme', k.d - e.d, JSON.stringify(Object.fromEntries(Object.entries(k.wc).map(([q, v]) => [q, v - (e.wc[q] || 0)]).filter(x => x[1])))); o = k };
  await A.w(6000); await say('açılış'); await a(() => openChat('u:ub')); await A.w(800); await a(() => sendMessage('u:ub', { text: 'selam' })); await A.w(1500); await say('sohbet + 1 mesaj');
  for (const s of ['explore', 'chats', 'activity', 'settings', 'chess', 'feed']) { await a(s => ['explore', 'chats', 'feed'].includes(s) ? tab(s) : go(s), s); await A.w(1200); await say(s) }
  await a(() => go('profile', { uid: 'ub' })); await A.w(1500); await say('profil'); await a(() => { tab('feed') }); await A.w(500); await a(() => toggleLike('e99')); await A.w(1500); await say('1 beğeni');
  await A.w(95e3); await say('95 sn boş'); await a(() => openChat('u:ub')); await A.w(1000); await say('sohbete yeniden giriş'); await A.p.reload(); await A.p.waitForFunction(() => S.authed, null, { timeout: 20000 }); o = null; await A.w(6000); await say('ikinci açılış'); console.log(A.errors, A.uyari); await L.kapat(); process.exit(0)
})().catch(e => { console.error(e); process.exit(1) });
