// 9.9.8 Stockfish'in ilk seviyesi "Aptal" yerine "Acemi"
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 844, { dark: DARK }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), ev = f => p.evaluate(f);
  await ev(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); LS.set(chhKey(), [{ at: Date.now(), k: 'bot', my: 0, op: 'Stockfish · Aptal', r: 'w', why: 'mat', n: 40, mv: ['e2e4'], o: '' }]); settings.chessEng = 'sf'; settings.chessLevel = 0; go('chess') }); await w(900);
  let r = await ev(() => [...document.querySelectorAll('.c6bot .lvl b')].map(x => x.textContent).join()); t(r === 'Acemi,Kolay,Orta,Zor,Usta', r); r = await ev(() => document.body.innerText); t(!/Aptal/.test(r), 'lobide ve izleme kartında Aptal yok');
  await ev(() => ACT.chh86()); await w(400); r = await ev(() => document.querySelector('.chh-r b').textContent); t(r === 'Stockfish · Acemi', 'eski maç kaydı ' + r); await ev(() => closeAll());
  await ev(() => chStartBot()); await w(900); r = await ev(() => document.body.innerText); t(/Acemi/.test(r) && !/Aptal/.test(r), 'oyunda Acemi'); t(!errors.length, 'hata yok ' + errors.join('|'));
  console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
