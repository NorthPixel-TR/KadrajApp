// 9.4.0: Anka WebAssembly: perft, Worker wasm ile açılır, telefon hızında süre, wasm yokken motor.js'e düşme, 5 seviye hamle yapar
const W = +process.argv[2] || 390, L = require('../m70/lib.js'), { chromium } = require('playwright');
let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) };
(async () => {
  const A = require('../../../anka.js');
  t(A.perft(undefined, 4) === 197281 && A.perft('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3) === 97862, 'perft doğru');
  let { b, p, errors } = await L.open(W, 844);
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll() });
  let r = await p.evaluate(() => new Promise(z => { const w = new Worker('anka.js?v=' + APP_V); w.onmessage = e => z(e.data); w.onerror = () => z({ err: 1 }); setTimeout(() => z({ err: 2 }), 8000) }));
  t(r.wasm === 1, 'Worker wasm ile açıldı ' + JSON.stringify(r));
  r = await p.evaluate(async () => { const t0 = Date.now(), x = await engineRun('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', { depth: 40, time: 700 }); return { u: x.u, ms: Date.now() - t0, cwa: CWA } });
  t(r.u === 'h5f7' && r.cwa === 1 && r.ms < 2500, 'mat bulundu ' + JSON.stringify(r));
  for (let lv = 0; lv < 5; lv++) {
    r = await p.evaluate(async lv => { settings.chessEng = 'anka'; settings.chessLvA = lv; settings.chessColor = 'b'; chStartBot(); const t0 = Date.now(); while (CH.moves.length < 1 && Date.now() - t0 < 9000) await sleep(60); return { n: CH.moves.length, ak: CH.ak, lv: CH.level, ms: Date.now() - t0 } }, lv);
    t(r.n >= 1 && r.ak === 1 && r.lv === lv, 'seviye ' + lv + ' oynadı ' + JSON.stringify(r)) }
  t(!errors.length, 'hata yok ' + errors.join('|')); await b.close();
  // yedekler: gerçek sunucuyla (playwright yönlendirmesi importScripts'i karşılamıyor)
  const http = require('http'), fs = require('fs'), path = require('path'), KOK = path.join(__dirname, '../../..');
  let kapali = []; const sv = http.createServer((q, s) => { const f = q.url.split('?')[0].slice(1); if (!f) { s.setHeader('content-type', 'text/html'); return s.end('<p>') }
    if (kapali.includes(f) || !/^[\w.-]+$/.test(f) || !fs.existsSync(path.join(KOK, f))) { s.statusCode = 404; return s.end() }
    s.setHeader('content-type', /js$/.test(f) ? 'text/javascript' : /wasm$/.test(f) ? 'application/wasm' : 'application/json'); s.end(fs.readFileSync(path.join(KOK, f))) }).listen(0);
  const br = await chromium.launch(), pg = await br.newPage(); await pg.goto('http://localhost:' + sv.address().port + '/');
  const dene = () => pg.evaluate(() => new Promise(z => { const w = new Worker('anka.js?v=1'), t0 = Date.now(); w.onmessage = e => { if (e.data.id) z({ u: e.data.r.u, d: e.data.r.depth, ms: Date.now() - t0 }) }; w.onerror = () => z({ hata: 1, ms: Date.now() - t0 }); w.postMessage({ id: 1, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', o: { time: 300, book: false } }); setTimeout(() => z({ yok: 1 }), 8000) }));
  kapali = ['anka.wasm', 'anka-simd.wasm']; r = await dene(); t(/^[a-h][1-8][a-h][1-8]$/.test(r.u || '') && r.d > 3, 'wasm yokken motor.js oynadı ' + JSON.stringify(r));
  kapali.push('motor.js'); r = await dene(); t(r.hata && r.ms < 3000, 'motor.js de yoksa hemen haber veriyor ' + JSON.stringify(r)); await br.close(); sv.close();
  console.log(ok + '/' + n);
})();
