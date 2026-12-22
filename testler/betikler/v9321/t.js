// 9.3.21: rozetleri doğrudan Stockfish verir (açılamazsa Anka). Usta'nın hamlelerine kötü rozet çıkmamalı, gerçek hata yakalanmalı
const W = +process.argv[2] || 390, L = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await L.open(W, 844);
  let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? "OK  " : "FAIL ") + m) };
  const run = (mv, usta) => p.evaluate(async ([mv, usta]) => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    const zz = ms => new Promise(r => setTimeout(r, ms));
    settings.chessReview = "live"; CH = null; chNew("local", { my: 0 }); chOpen(); await zz(500);
    for (const u of mv.split(" ")) { chApply(CC.fromUci(CH.g, u)); }
    for (let i = 0; i < usta && !CH.over; i++) { const r = await sfMove(CC.toFen(CH.g), 4); chApply(CC.fromUci(CH.g, r.u)) }
    chDraw(); chUI(); const t0 = Date.now(); let P;
    for (let i = 0; i < 140; i++) { rvKick(); await zz(250); P = rvPos(); rvClassAll(); if (P.n === CH.moves.length && P.res.length >= P.n && P.res.slice(0, P.n).every(r => r && !r.wait)) break }
    return { c: P.res.slice(0, P.n).map(r => r && !r.wait ? r.c : "-"), ms: Date.now() - t0, sf: !!RVS.sf, d: RVS.depth };
  }, [mv, usta]);
  let r = await run("e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 d2d3 g8f6 b1c3 d7d6", 18);
  const k = r.c.slice(10);
  t(r.sf && !r.c.includes("-"), "bütün hamleler sınıflandı, " + r.ms + " ms, hakem Stockfish " + r.sf);
  t(k.filter(c => ["mi", "bl", "ms", "mw"].includes(c)).length === 0 && k.filter(c => c === "in").length <= 1, "Usta'nın 18 hamlesi: " + k.join(" "));
  r = await run("e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d1e2 h7h6 e2e3 a7a6 f3e5 c6e5 e3g3 d7d6 c4f7", 0);
  t(r.c[10] === "bl" && r.sf, "bedava at: " + r.c.slice(8).join(" "));
  r = await run("f2f3 e7e5 g2g4 d8h4", 0);
  t(["bl", "mw"].includes(r.c[2]) && r.c[3] === "be", "ahmak matı: " + r.c.join(" "));
  r = await p.evaluate(async () => { // analiz tahtası da Stockfish'le
    const zz = ms => new Promise(r => setTimeout(r, ms)); let n = 0; const f = sfMove; sfMove = function () { n++; return f.apply(this, arguments) };
    ACT.analiz ? ACT.analiz() : anGo(); await zz(1200);
    for (const s of [12, 28, 52, 36, 3, 39, 57, 42, 39, 36]) { document.querySelector(`[data-ans="${s}"]`)?.click(); await zz(150) }
    await zz(3500); const x = { n, b: !!document.querySelector(".an-bdg"), t: document.querySelector(".an-cl")?.textContent }; sfMove = f; closeAll(); return x });
  t(r.n >= 2 && r.b, "analiz tahtası: " + JSON.stringify(r));
  await p.evaluate(() => { RVS.sf && RVS.sf.terminate(); RVS.sf = false; RVS.cache.clear() });
  r = await run("e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d1e2 h7h6 e2e3 a7a6 f3e5 c6e5", 0);
  t(!r.sf && r.c[10] === "bl", "Stockfish yoksa Anka: " + r.c.slice(6).join(" "));
  await p.evaluate(() => { RVS.sf = null; RVS.cache.clear() }); await run("e2e4 a7a6 d2d4 h7h6", 0);
  r = await p.evaluate(async () => { go("feed"); await new Promise(r => setTimeout(r, 700)); return RVS.sf });
  t(r === null, "satrançtan çıkınca hakem kapanır");
  t(!errors.length, "hata yok " + errors.join("|"));
  console.log(ok + "/" + n); await b.close();
})();
