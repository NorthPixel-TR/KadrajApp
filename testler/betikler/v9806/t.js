// 9.8.6 Rota: gerçek mesaj geçmişi, uzun cevap talimatı, düz yazı matematik, numaralı liste
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 740, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms);
  await p.evaluate(() => {
    document.querySelector('#webGate')?.remove(); closeAll(); kAI.ready = () => true; window.A = [];
    kAI.ask = async o => { A.push(o); if (o.onDelta) o.onDelta(RP); return { text: RP, sources: [], refusal: false } };
    window.RP = '**2 saat.** A musluğu saatte \\( \\frac{1}{6} \\), B musluğu \\(\\frac13\\) doldurur.\n\n\\[\n\\sqrt{100} = 10 \\text{ cm}, 2^{10} \\times 2\n\\]\n\n### Adımlar\n1. Topla\n2. Ters çevir\n\n- bir\n- iki\n\n```js\nconst a = "\\n";\n```';
    const m = [{ from: 'bot:rota', text: 'Selam ben Rota', at: 1 }]; for (let i = 0; i < 40; i++) m.push({ from: i % 2 ? 'bot:rota' : S.uid, text: i === 39 ? '(Yapay zekâ boş yanıt verdi. Hazır yanıtla cevaplıyorum.)\n\ncevap 39' : 'mesaj ' + i, at: 2 + i });
    S.caps = { ...S.caps, sample: kaiSample() }; S.botchats = { ...S.botchats, rota: { msgs: m, readAt: now() } }; openChat('u:bot:rota')
  }); await w(700);
  await p.evaluate(() => sendToBot('bot:rota', { text: 'bir havuz problemi çözsene' })); await w(1500);
  const r = await p.evaluate(() => { const o = A[0], bs = [...document.querySelectorAll('.msg.ai')], x = bs[bs.length - 1]; return { k: A.length, sys: o.system || '', m: o.messages, h: x.innerHTML, tx: x.innerText, sw: document.documentElement.scrollWidth, last: S.botchats.rota.msgs.slice(-1)[0].text } });
  t(r.k === 1, 'tek istek'); t(r.m.length > 15 && r.m.length <= 24 && r.m[0].role === 'user' && r.m.every((m, i) => !i || m.role !== r.m[i - 1].role), 'geçmiş sırayla gerçek mesaj: ' + r.m.length);
  t(r.m[r.m.length - 1].content === 'bir havuz problemi çözsene' && r.m[r.m.length - 1].role === 'user', 'son mesaj soru'); t(!/Yapay zekâ boş/.test(JSON.stringify(r.m)), 'hata notu geçmişe girmez');
  t(/NE KADAR YAZARSIN/.test(r.sys) && !/KISA YAZ/.test(r.sys) && /REHBERİ/.test(r.sys) && /Stockfish/.test(r.sys), 'talimat: doyurucu, rehber var'); t(/Şu an: .*20\d\d/.test(r.sys), 'tarihi bilir'); t(r.sys.length < 5000, 'talimat kısa kaldı: ' + r.sys.length);
  t(!/\\[(\[a-z]/.test(r.tx.replace(/const.*/, '')) && /1\/6/.test(r.tx) && /1\/3/.test(r.tx) && /√100 = 10\s+cm, 2\^10 × 2/.test(r.tx), 'LaTeX düz yazı olur'); t(/<ol start="1"><li>Topla/.test(r.h) && /<ul><li>bir/.test(r.h) && /<b>Adımlar<\/b>/.test(r.h), 'numaralı liste, liste, başlık');
  t(/const a = "\\n";/.test(r.tx), 'kod bozulmaz'); t(r.sw <= W, 'taşma yok');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/ro' + W + '.png' });
  const q = await p.evaluate(async () => { const L = 'a'.repeat(4000), z = rotaMsgs([{ from: S.uid, text: L }, { from: 'bot:rota', text: L }, { from: S.uid, text: L }, { from: 'bot:rota', text: L }, { from: S.uid, text: 'b'.repeat(9000) }]); A.length = 0; const c = document.createElement('canvas'); c.width = c.height = 9; await sendToBot('bot:rota', { text: 'bu ne', img: c.toDataURL('image/jpeg') }); const l = A[0].messages.slice(-1)[0]; return { z: z.length, y: z[z.length - 1].content.length, im: Array.isArray(l.content) && l.content[0].type === 'image' && /bu ne/.test(l.content[1].text) } });
  t(q.z === 1 && q.y === 9000, 'uzun geçmiş kırpılır, son soru kırpılmaz ' + q.z); t(q.im, 'fotoğraf son mesaja eklenir');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
