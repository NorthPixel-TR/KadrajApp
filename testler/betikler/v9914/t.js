// 9.9.14 Kolay/Orta/Zor'da Stockfish'in seçtiği hamle (bestmove) oynanır (gerçek Stockfish ile)
const { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(+process.argv[2] || 390, 844, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) };
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); go('chess') }); await p.waitForTimeout(600);
  const r = await p.evaluate(async () => {
    let bm = '', p1 = ''; const w = sfInit(); w.addEventListener('message', e => { const t = String(e.data || ''); let m; if ((m = t.match(/^bestmove (\S+)/))) bm = m[1]; else if (/ pv /.test(t) && !/multipv [2-9]/.test(t)) p1 = t.match(/ pv (\S+)/)[1] });
    const F = ['r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', 'r2q1rk1/pp2bppp/2n1bn2/3p4/3N4/2N1B3/PPP1BPPP/R2Q1RK1 w - - 0 11', 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 7', '2rq1rk1/pb2bppp/1pn1pn2/8/3P4/P1NB1N2/1P3PPP/R1BQR1K1 w - - 0 14'], o = {};
    for (const [lv, k] of [[1, 5], [2, 4], [3, 1], [4, 1], [5, 1]]) { let ayni = 0, fark = 0, top = 0, gec = 1; for (let i = 0; i < k; i++) for (const f of lv > 2 ? F.slice(0, 2) : F) { const x = await sfMove(f, lv); await new Promise(z => setTimeout(z, 20)); top++; if (x.u === bm) ayni++; if (bm !== p1) fark++; const g = CC.fromFen(f); if (!CC.fromUci(g, x.u) || !Number.isFinite(x.score)) gec = 0 } o[lv] = { ayni, fark, top, gec } }
    o.mat = await sfMove('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', 3).then(x => 'hamle ' + x.u, () => 'ret'); return o
  });
  for (const l of [1, 2, 3, 4, 5]) t(r[l].ayni === r[l].top && r[l].gec, 'seviye ' + l + ': seçtiği hamle oynandı ' + JSON.stringify(r[l]));
  t(r[1].fark > 0 && r[2].fark > 0, 'Kolay ve Orta arada bilerek zayıf oynuyor'); t(r[4].fark === 0 && r[5].fark === 0, 'Usta ve analiz tam güç'); t(r.mat === 'ret', 'hamlesi olmayan konumda takılmaz ' + r.mat); t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
