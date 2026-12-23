// 9.9.5 Stockfish oyunun geçmişini bilir: açık ara öndeyken üç kez tekrara gitmez (gerçek Stockfish ile)
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 844, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, ev = (f, a) => p.evaluate(f, a);
  await ev(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); settings.chessEng = 'sf'; go('chess') }); await p.waitForTimeout(800);
  await ev(() => { window.GIDEN = []; const w = sfInit(), o = w.postMessage.bind(w); w.postMessage = m => { GIDEN.push(m); o(m) }; settings.chessLevel = 1; settings.chessColor = 'w'; chStartBot() }); await p.waitForTimeout(700);
  let r = await ev(async () => { const m = CC.fromUci(CH.g, 'e2e4'); chApply(m); const f = CC.toFen(CH.g), h = sfHist(f), x = await sfMove(f, 1, h); return { h, u: x.u, g: GIDEN.filter(s => /^position/.test(s)).pop(), yan: sfHist(CC.START) } });
  t(/ moves e2e4$/.test(r.h) && r.g === r.h, 'geçmiş Stockfish\'e gidiyor: ' + r.g); t(/^[a-h][78][a-h][3-6]/.test(r.u) || /^(b8|g8)/.test(r.u), 'geçerli yanıt ' + r.u); t(r.yan === '', 'başka konumda geçmiş yollanmaz');
  // özel başlangıçlı, rok ve terfi içeren geçmiş
  r = await ev(async () => { const f0 = '4k3/P7/8/8/8/8/8/4K2R w K - 0 1', g = CC.fromFen(f0), L = ['e1g1', 'e8e7', 'a7a8q'], s = CH; CH = { startFen: f0, moves: L.map(u => ({ u })) }; for (const u of L) CC.make(g, CC.fromUci(g, u)); const f = CC.toFen(g), h = sfHist(f), x = await sfMove(f, 1, h).catch(e => ({ u: 'HATA' })); CH = s; return { h, u: x.u } });
  t(/e1g1 e8e7 a7a8q$/.test(r.h) && /^e7/.test(r.u), 'rok ve terfi ' + JSON.stringify(r));
  // siyah vezirle önde; aynı konum 2 kez görüldü: tekrar eden hamle yerine başkası
  r = await ev(async () => { const s = CH, f0 = 'k7/8/8/8/8/1q6/8/7K b - - 0 1', g = CC.fromFen(f0), L = [], keys = [CC.toFen(g, true)]; CH = { startFen: f0, moves: [] }; let st = {}; for (let i = 0; i < 80; i++) { let u; if (g.turn) { const f = CC.toFen(g); u = (await sfMove(f, 3, sfHist(f))).u } else { const q = CC.legal(g).map(m => CC.uci(m)); u = q[0] } CC.make(g, CC.fromUci(g, u)); CH.moves.push({ u }); keys.push(CC.toFen(g, true)); st = CC.status(g, keys); if (st.over) break } CH = s; return { r: st.result, w: st.reason, n: keys.length } });
  t(r.r === '0-1' && r.w === 'mat', 'öndeki oyunu mat ile bitirir ' + JSON.stringify(r));
  await ev(() => go('chess')); await p.waitForTimeout(300); t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
