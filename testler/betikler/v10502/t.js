// 10.5.2 Satranç sayfası açılınca motorlar arkada ısınır (ilk hamle beklemez); Stockfish dosyaları ve taşlar önce önbellekten
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { open } = require('../m70/lib.js');
const KOK = path.join(__dirname, '../../..');
(async () => {
  let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK   ' : 'FAIL ') + m) };
  const ilk = async ak => {
    const { b, p, errors } = await open(600, 900, { ui: 'klasik' });
    const yavas = ms => async r => { await new Promise(x => setTimeout(x, ms)); await r.fallback() };
    await p.route('**/sf.wasm*', yavas(3500)); await p.route('**/anka.nnue*', yavas(3000));
    await p.evaluate(() => { document.querySelector('#webGate')?.remove(); achCheck = () => { }; closeAll(); go('chess') }); await p.waitForTimeout(5500);
    const ms = await p.evaluate(async ak => {
      settings.chessEng = ak ? 'anka' : 'sf'; settings.chessLvA = 4; settings.chessLevel = 4; settings.chessColor = 'w'; settings.chessClock = '0'; chStartBot();
      await new Promise(r => setTimeout(r, 300)); chUser(CC.fromUci(CH.g, 'a2a3')); const t0 = performance.now(); while (CH.moves.length < 2 && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 30)); return [Math.round(performance.now() - t0), !!CH.anka]
    }, ak);
    await b.close(); return [...ms, errors.length]
  };
  const [sf, ak] = await Promise.all([ilk(0), ilk(1)]);
  t(sf[0] < 3000 && !sf[1], 'yavaş internette Stockfish\'in ilk hamlesi ' + sf[0] + ' ms'); t(ak[0] < 3200, 'Shark\'ın ilk hamlesi ' + ak[0] + ' ms'); t(!sf[2] && !ak[2], 'hata yok');
  const say = {}; const srv = http.createServer((q, s) => { const u = new URL(q.url, 'http://x'), f = u.pathname === '/' ? '/index.html' : u.pathname, T = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png', svg: 'image/svg+xml', wasm: 'application/wasm' }; say[f] = (say[f] || 0) + 1; if (f === '/bos.html') { s.setHeader('content-type', T.html); return s.end('<p>bos</p>') } fs.readFile(path.join(KOK, f), (e, d) => { if (e) { s.statusCode = 404; return s.end('yok') } s.setHeader('content-type', T[f.split('.').pop()] || 'application/octet-stream'); s.end(d) }) });
  await new Promise(r => srv.listen(0, r)); const A = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), p = await b.newPage();
  await p.goto(A + 'bos.html'); await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r)) });
  const al = u => p.evaluate(u => fetch(u).then(r => r.arrayBuffer()).then(x => x.byteLength), u); const F = ['stockfish/sf.wasm', 'stockfish/sf.js', 'img/taslar/cburnett/wN.svg?v=1']; const B = [];
  for (let i = 0; i < 2; i++) { for (const f of F) B.push(await al(f)); await p.waitForTimeout(700) }
  t(B[0] === 7280741 && B[3] === B[0] && B[4] === B[1] && B[5] === B[2], 'dosyalar eksiksiz'); t(say['/stockfish/sf.wasm'] === 1 && say['/stockfish/sf.js'] === 1, 'Stockfish ikinci kez inmiyor'); t(say['/img/taslar/cburnett/wN.svg'] === 1, 'taşlar ikinci kez inmiyor');
  console.log(ok + '/' + n); await b.close(); srv.close(); process.exit(ok === n ? 0 : 1)
})();
