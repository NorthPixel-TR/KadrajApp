// 9.3.24: Anka'ya karşı geri alınca / rövanşta rakip Anka kalır, Stockfish'e dönmez (ve tersi)
const W = +process.argv[2] || 390, L = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await L.open(W, 844);
  let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? "OK  " : "FAIL ") + m) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); window.zz = ms => new Promise(r => setTimeout(r, ms));
    window._sf = 0; const f = sfMove; sfMove = function () { window._sf++; return f.apply(this, arguments) }; settings.chessColor = "w"; });
  const oyna = (eng, tc) => p.evaluate(async ([eng, tc]) => {
    settings.chessEng = eng; settings.chessLvA = 2; settings.chessLevel = 1; if (tc !== null) settings.chessTc = tc; go("chess"); await zz(700);
    document.querySelector('.c6bot [data-chs=botnew]').click(); await zz(800); _sf = 0;
    const wait = async k => { for (let i = 0; i < 60 && (CH.moves.length < k || CH.thinking); i++) await zz(200) };
    const st = () => ({ ad: document.querySelector('#cplT').innerText.replace(/\s+/g, " "), h: document.querySelector('#top h1').textContent, ak: !!CH.ak, n: CH.moves.length, kay: (LS.get("kadraj_chess_bot_" + S.uid) || {}).ak || 0 });
    chApply(CC.fromUci(CH.g, "e2e4")); chDraw(); chSave(); chBot(); await wait(2);
    chApply(CC.fromUci(CH.g, "d2d4")); chDraw(); chSave(); chBot(); await wait(4);
    document.querySelector('[data-chs=undo]').click(); await zz(500); const geri = st();
    chApply(CC.fromUci(CH.g, "g1f3")); chDraw(); chSave(); chBot(); await wait(4); const sonra = { ...st(), sf: _sf };
    settings.chessEng = eng === "anka" ? "sf" : "anka"; CH.over = { over: true, result: "0-1", reason: "teslim" }; await chOver(); for (let i = 0; i < 40 && !document.querySelector('[data-chs=again]'); i++) await zz(200);
    document.querySelector('[data-chs=again]').click(); await zz(900); return { geri, sonra, rov: st() };
  }, [eng, tc]);
  let r = await oyna("anka", null);
  t(r.geri.n === 2 && r.geri.ak && r.geri.kay === 1 && /Anka/.test(r.geri.ad) && /Anka/.test(r.geri.h), "geri alınca Anka kalır: " + JSON.stringify(r.geri));
  t(r.sonra.n === 4 && r.sonra.sf === 0 && /Anka/.test(r.sonra.ad), "geri aldıktan sonra Anka oynar, Stockfish çağrılmaz");
  t(r.rov.ak && r.rov.n === 0 && /Anka · Alev/.test(r.rov.h), "rövanş Anka · Alev: " + r.rov.h);
  r = await oyna("sf", null);
  t(!r.geri.ak && /Stockfish/.test(r.geri.ad) && r.sonra.sf >= 1, "Stockfish oyununda geri al Stockfish kalır");
  t(!r.rov.ak && /Stockfish · Kolay/.test(r.rov.h), "rövanş " + r.rov.h);
  t(!errors.length, "hata yok " + errors.join("|"));
  console.log(ok + "/" + n); await b.close();
})();
