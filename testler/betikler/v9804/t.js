// 9.8.4 sesli mesajlar kendiliğinden yazıya çevrilir (Ayarlar › Sohbet)
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 740, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); closeAll(); const n = now(), c = cidFor('u1', 'u2'); window.C = c;
    window.Q = []; window.EN = 0; window.EKO = null; kAI.ready = () => true;
    kAI.stt = async a => { Q.push(a); window.EN = Math.max(EN, ++kAI._n || (kAI._n = 1)); await new Promise(r => setTimeout(r, 150)); kAI._n--; if (EKO) throw kAI.err(EKO, 'olmadı'); return 'Yarın okuldan sonra bize gel, ' + a.slice(-2) + ' numaralı ödeve birlikte bakarız, annem de kek yapacak.' };
    await DB.set('chats/' + c, { members: ['u1', 'u2'], updatedAt: n, last: { text: 'x', from: 'u2', at: n }, reads: { u1: n + 1e6 } });
    window.V = (i, from, x) => DB.set('chats/' + c + '/msgs/v' + i, { from, at: n - 1e5 + i * 1e3, text: '', audio: 'data:audio/webm;base64,AA' + String(i).padStart(2, '0'), dur: 7, ...x });
    for (let i = 10; i < 18; i++) await V(i, 'u2'); await V(20, 'u1'); await V(21, 'u2', { stt: 'Zaten yazılı' }); openChat('u:u2')
  }); await w(1500);
  t(await p.evaluate(() => Q.length === 0 && document.querySelectorAll('button.stt7921').length > 5), 'ayar kapalıyken kendiliğinden çevirmez, düğme durur');
  await p.evaluate(() => { closeAll(); go('settings') }); await w(500); const row = await p.evaluate(() => { const e = document.querySelector('[data-set="autoStt"]'), r = e.closest('.srow,label,button') || e; r.scrollIntoView({ block: 'center' }); const q = r.getBoundingClientRect(); return { w: q.right <= innerWidth && q.left >= 0, t: r.textContent } });
  t(row.w && /yazıya çevir/.test(row.t), 'Ayarlar › Sohbet satırı'); await shot('sa1'); await p.evaluate(() => document.querySelector('[data-set="autoStt"]').click()); await w(300); t(await p.evaluate(() => settings.autoStt === true), 'ayar açılır');
  await p.evaluate(() => openChat('u:u2')); await w(2600);
  const r = await p.evaluate(() => ({ q: Q.map(a => a.slice(-2)), en: EN, al: (b => b.scrollHeight - b.scrollTop - b.clientHeight)(document.querySelector('#msgs')), t: document.querySelector('#m-v17 .stt7921')?.textContent, w: [...document.querySelectorAll('#msgs .stt7921.t')].every(e => { const a = e.getBoundingClientRect(), m = e.closest('.msg').getBoundingClientRect(); return a.right <= m.right + 1 && m.right <= innerWidth }) }));
  t(r.q.join() === '17,16,15,14,13', 'gelen son 6 ses, en yeniden başlayarak (yazılı olan sayılır, benimki yok): ' + r.q); t(r.en === 1, 'sırayla, aynı anda bir tane'); t(/^Yarın okuldan/.test(r.t), 'yazı sesin altında'); t(r.w, 'yazı balonun ve ekranın içinde'); t(r.al < 5, 'sohbet en altta kalır ' + r.al);
  t(await p.evaluate(async () => (await DB.get('chats/' + C + '/msgs/v17')).stt?.startsWith('Yarın')), 'yazı mesaja kaydedilir'); await shot('sa2');
  await p.evaluate(() => V(30, 'u2')); await w(900); t(await p.evaluate(() => /Yarın/.test(document.querySelector('#m-v30 .stt7921')?.textContent)), 'sohbet açıkken gelen ses de çevrilir');
  await p.evaluate(() => { EKO = 'stt_failed'; Q.length = 0; return V(31, 'u2') }); await w(700); await p.evaluate(() => { renderMsgs(); renderMsgs() }); await w(500); t(await p.evaluate(() => Q.length === 1 && !!document.querySelector('#m-v31 button.stt7921:not([disabled])') && !document.querySelector('#toasts')?.textContent.includes('olmadı')), 'çevrilemeyen bir kez denenir, uyarı çıkmaz, düğme kalır');
  await p.evaluate(() => { EKO = 'rate_limited'; Q.length = 0; return V(32, 'u2') }); await w(600); await p.evaluate(() => V(33, 'u2')); await w(600); t(await p.evaluate(() => Q.length === 1), 'hak bitince durur');
  await p.evaluate(() => { EKO = null; document.querySelector('#m-v33 button.stt7921').click() }); await w(600); t(await p.evaluate(() => /Yarın/.test(document.querySelector('#m-v33 .stt7921.t')?.textContent)), 'elle çevirme hâlâ çalışır');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
