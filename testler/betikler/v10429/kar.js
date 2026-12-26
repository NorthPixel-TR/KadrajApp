// 10.4.29 Kar hata avı: tema, geç inen/eski mesajlar, yanıt çubuğu, hazır sorular ve düğmeler, mesaj seçme, açık pencere, oturum kapatma, Pusula, kısa ekran
// kullanım: node kar.js <genişlik> [dark] [klasik]
const W = +process.argv[2] || 600, DARK = process.argv.includes('dark'), UI = process.argv.includes('klasik') ? 'klasik' : 'vizor', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 900, { dark: DARK, ui: UI }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK   ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), G = process.env.SHOT;
  const cek = ad => G && p.screenshot({ path: `${G}/y_${ad}${W}${DARK ? 'k' : ''}.png` });
  await ev(() => {
    settings.stkShow = false; document.querySelector('#webGate')?.remove(); achCheck = () => { }; closeAll(); const g = Date.prototype.getMonth; Date.prototype.getMonth = function () { return Math.abs(this.getTime() - Date.now()) < 5e3 ? 11 : g.call(this) };
    // sn kadar yağışı hızlandırır
    window.hiz = async sn => { for (let i = 0; i < KAR.n; i++)KAR.h[i] = KAR.k[i]; for (let i = 0; i < sn * 5; i++) { kzEk(.2); kzDus(); kzDus(); kzDus(); if (i % 10 === 0) { kzBalon(); kzGom(); if (KZ.mz) kzEngel() } if (i % 200 === 199) await new Promise(r => setTimeout(r)) } kzCiz() };
    window.oran = () => { let k = 0; for (let i = KZ.rv * KZ.N; i < KZ.K.length; i++)k += KZ.K[i]; return k / (KZ.N * (KZ.R - KZ.rv)) };
    window.acik = () => KZ.bl.filter(b => !b.o.gm && b.r0 > KZ.rv && b.r0 < KZ.R).length;
    // öğenin karla kapalı kısmı (tuvaldeki gerçek noktalardan)
    window.ortu = e => { if (!KZ || !KZ.K || !e) return 0; const q = e.getBoundingClientRect(), z = document.querySelector('.karb-z'), d = KZ.cv.getContext('2d').getImageData(0, 0, KZ.N, KZ.R).data, zr = z.getBoundingClientRect(); let n = 0, k = 0; for (let y = q.top + 1; y < q.bottom - 1; y += 2)for (let x = Math.max(0, q.left + 1); x < Math.min(innerWidth, q.right - 1); x += 3) { n++; if (y < zr.top || y > zr.bottom || getComputedStyle(z).display === 'none') continue; const c = (x - KZ.l) / KZ.C | 0, r = (y - (KZ.b - KZ.R * KZ.C)) / KZ.C | 0; if (c >= 0 && c < KZ.N && r >= 0 && r < KZ.R && d[(r * KZ.N + c) * 4 + 3] > 128) k++ } return n ? k / n : 0 };
    window.yagiyor = async () => { const f = () => KAR.f.map(q => q.y).join(), a = f(); await new Promise(r => setTimeout(r, 300)); return !!KAR.raf && KAR.f.length > 5 && a !== f() && document.querySelectorAll('.karb-t').length === 1 };
  });
  const A = await ev(async () => { const a = Object.values(S.profiles).find(x => x.username === 'ayse').uid, c = cidFor(S.uid, a); for (let i = 0; i < 26; i++)await DB.set(`chats/${c}/msgs/k${i}`, { from: i % 3 ? a : S.uid, at: Date.now() - 9e5 + i * 2e4, text: ['selam', 'bugün kar yağıyor dışarısı bembeyaz oldu çok güzel', 'evet gördüm', 'matematik ödevini yaptın mı yarın son gün diye duydum'][i % 4] }); return a });
  const sohbet = async k => { await ev(k => { S.stack = []; go('chat', { key: k }) }, k); await p.waitForSelector('#composer'); await w(1000) };

  // 1) tema değişince karın rengi
  await ev(() => { S.stack = []; go('settings') }); await w(900); await ev(() => hiz(40));
  const renk = () => ev(() => { const d = KZ.cv.getContext('2d').getImageData(0, 0, KZ.N, KZ.R).data; let a = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4)if (d[i + 3] === 255) { a += d[i]; b += d[i + 2]; n++ } return { tema: karKoyu(), kar: KAR.koyu, fark: Math.round((b - a) / n) } });
  const r0 = await renk(); await ev(d => { themeSwitch(() => { settings.theme = d ? 'light' : 'dark'; applyTheme() }) }, DARK); await w(1700); const r1 = await renk();
  t(r1.tema !== r0.tema && r1.kar === r1.tema && Math.abs(r1.fark - r0.fark) >= 3, 'tema değişince kar yeni temanın renginde ' + JSON.stringify([r0, r1])); await ev(d => { themeSwitch(() => { settings.theme = d ? 'dark' : 'light'; applyTheme() }) }, DARK); await w(900);

  // 2) sohbet açılırken mesajlar geç inince kaplı kar bozulmaz
  await sohbet('u:' + A); await ev(() => hiz(660)); await w(400); const d0 = await ev(() => oran()); await ev(() => { S.stack = []; go('feed') }); await w(500);
  await ev(() => { window._wc = DB.watchCol; DB.watchCol = function (c, cb, q) { return _wc.call(this, c, /msgs$/.test(c) ? (...a) => setTimeout(() => cb(...a), 1200) : cb, q) }; for (const k in MSGC) delete MSGC[k] });
  await ev(k => go('chat', { key: k }), 'u:' + A); await w(700); const bos = await ev(() => document.querySelectorAll('#msgs .msg').length); await w(2300); await cek('gec'); let q = await ev(() => ({ o: oran(), a: acik(), m: document.querySelectorAll('#msgs .msg').length })); await ev(() => { DB.watchCol = _wc });
  t(bos === 0 && q.m > 20 && d0 > .95 && q.o > .9 && q.a === 0, `geç inen mesajlar karı itmez (kaplı ${d0.toFixed(2)} → ${q.o.toFixed(2)}, açılan balon ${q.a})`);

  // 3) yukarı çıkınca eklenen eski mesajlar
  await ev(async a => { const c = cidFor(S.uid, a); for (let i = 0; i < 120; i++)await DB.set(`chats/${c}/msgs/e${i}`, { from: i % 3 ? a : S.uid, at: Date.now() - 5e8 + i * 2e4, text: 'eski ' + i }) }, A); await w(900); await ev(() => { for (const x of KZ.bb.values()) x.at = 0; return hiz(300) });
  const m0 = await ev(() => document.querySelectorAll('#msgs .msg').length); for (let i = 0; i < 2; i++) { await ev(() => { KZ.ms.scrollTop = 0; KZ.ms.dispatchEvent(new Event('scroll')) }); await w(1500) } q = await ev(() => ({ o: oran(), a: acik(), m: document.querySelectorAll('#msgs .msg').length }));
  t(q.m > m0 + 20 && q.o > .93 && q.a === 0, `üste eklenen eski mesajlar karı itmez (${m0} → ${q.m} balon, kaplı ${q.o.toFixed(2)}, açılan ${q.a})`);
  // yeni mesaj yine 20 sn görünür
  await ev(a => DB.set(`chats/${cidFor(S.uid, a)}/msgs/yeni2`, { from: a, at: Date.now(), text: 'yeni mesaj' }), A); await w(500); await ev(() => { KZ.ms.scrollTop = 1e6 }); await w(1500);
  t(await ev(() => { const e = document.querySelector('.msg[data-mid="yeni2"]'); return ortu(e) < .15 && KZ.bb.get('yeni2').at > 0 }), 'gerçekten yeni gelen mesaj karın önünde');

  // 4) yanıt çubuğu
  await ev(() => { const m = S.msgs[S.msgs.length - 1]; S.replyTo = qtRp(m); S.replyKey = S.route.params.key; drawReply() }); await w(900); await ev(() => hiz(60)); await w(600); await cek('yanit'); let o = await ev(() => ortu(document.querySelector('#replyBar .replybar'))); t(o < .05, 'yanıt çubuğu karın altında kalmaz ' + o.toFixed(2)); await ev(() => { S.replyTo = null; drawReply() }); await w(500); t(await ev(() => oran()) > .8, 'yanıttan vazgeçince kar yine kutuya iner');

  // 5) mesaj seçme
  await ev(() => msStart(S.msgs[S.msgs.length - 1].id)); await w(700); await cek('secim'); const s1 = await ev(() => yagiyor()); await ev(() => render(false)); await w(500); const s2 = await ev(() => yagiyor()); o = await ev(() => ortu(document.querySelector('.ms95-b'))); const so = await ev(() => KZ && KZ.K ? oran() : 0); await ev(() => msEnd()); await w(700); const s3 = await ev(() => yagiyor() && KAR.q[0].id === 'composer');
  t(s1 && s2 && s3, `mesaj seçerken ve sonrasında yağış durmaz (seçerken ${s1}, yeniden çizilince ${s2}, bitince ${s3})`); t(o < .05 && so > .85, `seçim düğmeleri örtülmez (${o.toFixed(2)}), kar yerinde (${so.toFixed(2)})`);

  // 6) Rota: hazır sorular ve düğmeler
  await sohbet('u:bot:rota'); await ev(() => hiz(120)); await w(500); await cek('rota'); let c = await ev(() => ({ cip: ortu(document.querySelector('#main .cchips')), gon: ortu(document.querySelector('#sendBtn')), kar: oran() })); t(c.cip < .05, 'Rota: hazır sorular karın altında kalmaz ' + c.cip.toFixed(2)); t(c.gon < .02 && c.kar > .1, 'Rota: gönder düğmesi yarım kapanmaz ' + c.gon.toFixed(2));

  // 7) açık pencereye dokunmak alttaki karı süpürmez
  await ev(() => { S.stack = []; go('feed') }); await w(900); await ev(() => hiz(300)); await w(400); const p0 = await ev(() => oran()); await ev(() => { sheet('dene', 'Deneme', '<div style="height:560px">x</div>', { tall: 1 }) }); await w(600);
  const surt = () => ev(async () => { const y = KZ.b - 30, T = (t, x) => { const e = document.elementFromPoint(x, y), c = new Touch({ identifier: 1, target: e, clientX: x, clientY: y }); e.dispatchEvent(new TouchEvent(t, { bubbles: true, cancelable: true, touches: [c], changedTouches: [c] })) }; T('touchstart', 40); for (let x = 60; x < innerWidth - 30; x += 20) { T('touchmove', x); await new Promise(r => setTimeout(r, 8)) } }); await surt(); const p1 = await ev(() => oran());
  t(p1 > p0 * .95, `pencereye dokunmak alttaki karı silmez (${p0.toFixed(3)} → ${p1.toFixed(3)})`); await ev(() => closeAll()); await w(500); await ev(() => { window._ek = kzEk; kzEk = () => { } }); const p2 = await ev(() => oran()); await surt(); const p3 = await ev(() => oran()); t(p3 < p2 * .9, `pencere kapalıyken dokununca silinir (${p2.toFixed(3)} → ${p3.toFixed(3)})`); await ev(() => { kzEk = _ek });

  // 8) Pusula
  await ev(() => { S.profiles.u1.username = K51_OWNER; S.stack = []; go('chats') }); await w(400); await ev(() => ACT.pusula()); await p.waitForSelector('#puIn'); await w(700);
  for (const x of ['Kim çevrimiçi?', 'Rota kim', 'bugün neler oldu', 'kim çevrimiçi']) { await p.fill('#puIn', x); await p.press('#puIn', 'Enter'); await w(700) }
  await ev(() => { for (const x of KZ.bb.values()) x.at = 0; return hiz(660) }); await w(500); await cek('pusula'); c = await ev(() => ({ cip: ortu(document.querySelector('.pu12 .cchips')), gon: ortu(document.querySelector('.pu12 .send')), kar: oran() })); t(c.cip < .05 && c.gon < .02 && c.kar > .9, `Pusula: öneriler ve gönder düğmesi açık (${c.cip.toFixed(2)}, ${c.gon.toFixed(2)}), sohbet kaplı ${c.kar.toFixed(2)}`);
  await p.fill('#puIn', 'Rota kim'); await p.press('#puIn', 'Enter'); await w(1300); await cek('pusula2'); q = await ev(() => ({ a: acik(), b: KZ.bl.length, son: ortu([...document.querySelectorAll('.pu12 .msg')].pop()), kopuk: [...KZ.bb.keys()].filter(k => k.nodeType && !k.isConnected).length })); t(q.a <= 2 && q.b > 5 && q.son < .1, `Pusula: yalnızca yeni soru ve yanıtı açılır (${q.a}/${q.b})`); t(!q.kopuk, 'Pusula: silinen balonlar bellekte tutulmaz ' + q.kopuk);
  await ev(() => closeTop()); await w(800);

  // 9) kısa ekran (yan telefonda klavye): kar başlığın ya da kutunun üstünde takılı kalmaz
  await sohbet('u:' + A); await ev(() => hiz(200)); await p.setViewportSize({ width: Math.max(W, 640), height: 130 }); await w(700); t(await ev(() => { const z = document.querySelector('.karb-z'), c = document.querySelector('#composer').getBoundingClientRect(), r = z.getBoundingClientRect(); return getComputedStyle(z).display === 'none' || r.bottom <= c.top + 20 }), 'çok kısa ekranda kar mesaj kutusunun üstüne binmez'); await p.setViewportSize({ width: W, height: 900 }); await w(700); t(await ev(() => getComputedStyle(document.querySelector('.karb-z')).display !== 'none' && oran() > .1), 'ekran büyüyünce kar yerinde');

  // 10) oturum kapanınca
  await ev(() => { S.stack = []; go('feed') }); await w(800); await ev(() => hiz(120)); await ev(() => { for (const k of Object.keys(localStorage)) if (/^kadraj_kar_/.test(k) && k !== 'kadraj_kar_u1') localStorage.removeItem(k); KZ.dg = 1; LS.del('kadraj_session'); teardownUser(); closeAll(); S.authed = false; S.uid = null; showWelcome() }); await w(900); await cek('cikis');
  q = await ev(() => ({ el: document.querySelectorAll('.karb-t,.karb-z,.karb-b').length, ls: Object.keys(localStorage).filter(k => /^kadraj_kar_/.test(k)).join() })); t(q.el === 0, 'çıkınca giriş ekranında donmuş kar kalmaz ' + q.el);
  await ev(async () => { S.uid = 'u2'; LS.set('kadraj_session', 'u2'); await enterApp(false); }); await w(900); await ev(() => { closeAll(); go('chats') }); await w(600); const h2 = await ev(() => { const k = (LS.get('kadraj_kar_u2', {}) || {})['~feed']; if (!k) return 0; const t = atob(k.d); let n = 0; for (let i = 0; i < t.length; i++)for (let v = t.charCodeAt(i); v; v &= v - 1)n++; return n / (k.n * k.r) }); t(h2 < .03, 'öteki hesaba geçince önceki hesabın karı taşınmaz ' + h2.toFixed(3));
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
