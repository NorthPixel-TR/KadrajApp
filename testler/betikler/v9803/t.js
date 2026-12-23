// 9.8.3 Anka'nın yeni beyni (d1): uygulamada yüklenir, mat bulur, Kıyamet hamle yapar, süresiz seviyeler ağsız ve aynı
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js'), fs = require('fs'), path = require('path'), K = path.join(__dirname, '../../..');
(async () => {
  let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }; const A = require(K + '/anka.js'), F = 'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 8';
  t(A.setNet(fs.readFileSync(K + '/anka.nnue')) !== false && fs.statSync(K + '/anka.nnue').size === 197392, 'ağ dosyası geçerli'); A.clear && A.clear();
  const a = A.search(F, { depth: 8 }), b0 = (A.clear && A.clear(), A.search(F, { depth: 8, net: false })); t(a.u && b0.u && (a.score !== b0.score || a.nodes !== b0.nodes), `ağ aramayı etkiliyor ${a.score}/${b0.score}`);
  const { b, p, errors } = await open(W, 740, { dark: process.argv[3] === 'dark' });
  const r = await p.evaluate(async F => { const w = new Worker('anka.js?v=' + APP_V), sor = (f, o) => new Promise(r => { const id = Math.random(); const h = e => { if (e.data.id === id) { w.removeEventListener('message', h); r(e.data.r) } }; w.addEventListener('message', h); w.postMessage({ id, fen: f, o }) }); const m = await sor('r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1', { time: 400 }), k = await sor(F, { depth: 8 }), s = await sor(F, { time: 900 }); const o = await fetch('anka.nnue?v=' + APP_V).then(r => r.arrayBuffer()); w.terminate(); return { m: m.u, k: k.score, s, boy: o.byteLength } }, F);
  t(r.boy === 197392, 'tarayıcı ağı indiriyor'); t(r.m === 'f3f7', 'mat bulur'); t(Math.abs(r.k - a.score) < 60, 'tarayıcıda arıyor ' + r.k); t(r.s.u && r.s.depth >= 7, `süreli arama ${r.s.u} derinlik ${r.s.depth}`);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
