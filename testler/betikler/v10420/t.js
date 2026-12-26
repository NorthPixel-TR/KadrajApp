/* 10.4.20 satrançta sallanan taş ve önceden hamle. t.js <genişlik> [dark] [klasik]; RES=klasör resim çeker. Rakibin hamlesi _cev ile elle verilir */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 390, D = process.argv.includes('dark'), K = process.argv.includes('klasik'), RES = process.env.RES;
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, W < 500 ? 780 : 960, { dark: D, ui: K ? 'klasik' : 'vizor' }); let no = 0; const res = async n => { if (RES) await p.screenshot({ path: `${RES}/${W}${D ? 'd' : ''}_${++no}_${n}.png` }) };
  const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms), M = p.mouse, bek = async (f, ms = 6000) => { try { await p.waitForFunction(f, null, { timeout: ms }); return 1 } catch { return 0 } };
  const yer = q => ev(q => { const s = CC.sqIdx(q), b = document.querySelector('#cBoard').getBoundingClientRect(), z = b.width / 8; let x = s & 7, y = s >> 3; if (CH.flip) { x = 7 - x; y = 7 - y } return [b.x + z * (x + .5), b.y + z * (y + .5)] }, q);
  const tut = async (a, c, n = 8) => { await M.move(...await yer(a)); await M.down(); await M.move(...await yer(c), { steps: n }) }, sur = async (a, c) => { await tut(a, c); await M.up(); await w(60) }, dok = async q => { await M.click(...await yer(q)); await w(80) };
  const nerede = q => ev(q => { const e = CHEL[CC.sqIdx(q)]; if (!e) return null; const r = e.getBoundingClientRect(), b = document.querySelector('#cBoard').getBoundingClientRect(), z = b.width / 8; let x = Math.floor((r.x + r.width / 2 - b.x) / z), y = Math.floor((r.y + r.height / 2 - b.y) / z); if (CH.flip) { x = 7 - x; y = 7 - y } return 'abcdefgh'[x] + (8 - y) }, q), cev = async u => { await bek(() => window._cev); await ev(u => { window._n = CH.moves.length; const f = _cev; _cev = null; f(u) }, u); await bek(() => CH.moves.length > _n) };
  await ev(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent(); settings.chessEng = 'sf'; window._cev = null; sfMove = () => new Promise(r => { window._cev = u => r({ u, score: 0, depth: 1 }) }); chNew('bot', { my: 0, level: 1 }); go('chessgame') }); await w(1500);

  // sallanma
  await tut('b1', 'h4', 3); const ac = []; for (let i = 0; i < 45; i++) { ac.push(await ev(() => { const m = (document.querySelector('.pc.drag img')?.style.transform || '').match(/rotate\((-?[\d.]+)/); return m ? +m[1] : 0 })); await w(18); if (i === 1) await res('sallan') }
  t('taş savrulur, ters yöne de sallanır', Math.max(...ac) > 4 && Math.min(...ac) < -.5, ac); t('durunca durulur', Math.abs(ac.at(-1)) < 1, ac.at(-1)); t('taş parmakta', await ev(() => !!document.querySelector('.pc.drag')));
  await w(700); t('durulunca hesap da durur', await ev(() => SAL && !SAL.q)); await M.move(...await yer('c3'), { steps: 4 }); await M.up(); await w(500);
  t('bırakınca hamle oynanır, taş düz durur', await ev(() => CH.moves.length === 1 && CH.moves[0].u === 'b1c3' && !document.querySelector('.pc.drag') && !SAL && [...document.querySelectorAll('#cPcs img')].every(i => !i.style.transform)) && await nerede('c3') === 'c3');

  // önceden hamle: rakip düşünürken
  await bek(() => window._cev); await sur('e2', 'e4'); await w(300); t('taş hedefte bekler, kareler kırmızı', await nerede('e2') === 'e4' && await ev(() => document.querySelectorAll('#cMk .pre').length === 2 && CH.moves.length === 1)); await res('onceden');
  await cev('d7d5'); t('sıra gelince kendiliğinden oynanır', await bek(() => CH.moves.length === 3 && CH.moves[2].u === 'e2e4')); await w(350); t('iz kalmaz', await nerede('e4') === 'e4' && await ev(() => !document.querySelector('.prep,.prex,#cMk .pre')));
  await bek(() => window._cev); await dok('g1'); t('dokununca gidebileceği yerler', await ev(() => document.querySelectorAll('#cMk .pdot').length > 1)); await dok('f3'); await w(250); t('dokunarak da olur', await nerede('g1') === 'f3');
  await dok('a5'); await w(300); t('boşa dokununca vazgeçer, taş döner', await nerede('g1') === 'g1' && await ev(() => !CH.pre && !document.querySelector('.prep')));
  await sur('g1', 'f3'); await M.click(...await yer('h5'), { button: 'right' }); await w(300); t('sağ tık vazgeçirir', await nerede('g1') === 'g1' && await ev(() => !CH.pre && !(CH.ann && CH.ann.h.size)));
  await sur('c3', 'd5'); await w(200); t('alınacak taş gizlenir', await nerede('c3') === 'd5' && await ev(() => getComputedStyle(CHEL[CC.sqIdx('d5')]).opacity === '0')); await cev('d5e4'); await w(700);
  t('hâlâ kurallıysa oynanır', await ev(() => CH.moves.length === 5 && CH.moves[4].u === 'c3d5')); await bek(() => window._cev);
  await sur('f1', 'a6'); await cev('e7e6'); await w(700); t('fil a6 oynandı', await ev(() => CH.moves.at(-1).u === 'f1a6'), await ev(() => CH.moves.map(x => x.u))); await bek(() => window._cev);
  await sur('d5', 'e7'); await cev('e6d5'); await w(700); t('taş bu arada alındıysa düşer', await ev(() => !CH.pre && CH.g.turn === CH.my && !document.querySelector('.prep,.prex') && CHEL[CC.sqIdx('d5')] && CH.moves.at(-1).u === 'e6d5'));
  await sur('g1', 'h3'); await bek(() => window._cev); await sur('d1', 'd5'); await cev('b7a6'); await w(700); t('araya taş girdiyse oynanmaz, taş yerine döner', await nerede('d1') === 'd1' && await ev(() => CH.g.turn === CH.my && !CH.pre && !document.querySelector('.prep,.prex') && getComputedStyle(CHEL[CC.sqIdx('d5')]).opacity === '1'));

  // tutarken sıra gelirse
  await sur('a2', 'a3'); await bek(() => window._cev); await tut('b2', 'b4'); await cev('h7h6'); await bek(() => !CH.thinking && CH.g.turn === CH.my); await w(200); t('sıra gelince taş elde kalır', await ev(() => !!CHEL[CC.sqIdx('b2')]?.classList.contains('drag'))); await M.up(); await w(400); t('bırakınca gerçek hamle olur', await ev(() => CH.moves.at(-1).u === 'b2b4') && await nerede('b4') === 'b4', await ev(() => CH.moves.map(x => x.u)));
  await bek(() => window._cev); await dok('c1'); await cev('g7g6'); await w(500); t('seçtiğim taş sıra gelince seçili kalır', await ev(() => CH.sel === CC.sqIdx('c1') && CH.targets.length > 0 && CH.psel == null)); await dok('b2'); await w(400); t('dokununca oynanır', await ev(() => CH.moves.at(-1).u === 'c1b2'));
  await bek(() => window._cev); await ev(() => document.querySelector('#cCtl [data-chs="flip"]').click()); await w(400); await sur('h1', 'g1'); await w(250); t('ters tahtada da', await nerede('h1') === 'g1'); await ev(() => { go('chess') }); await w(300); t('oyundan çıkınca hata yok', !errors.length, errors);

  // animasyonları azalt, dört kişilik
  await ev(() => { settings.reduceMotion = true; chNew('local', { my: 0 }); go('chessgame') }); await w(900); await tut('b1', 'h4', 3); await w(60); t('Animasyonları azalt: sallanmaz, oynanır', await ev(() => !document.querySelector('.pc.drag img').style.transform)); await M.move(...await yer('c3')); await M.up(); await w(300); t('o hâlde de hamle', await ev(() => CH.moves.length === 1));
  t('aynı telefonda önceden hamle yok, sıra değişir', await ev(() => CH.g.turn === 8 && !ch60PreOn())); t('sayfa taşmaz', await ev(() => document.documentElement.scrollWidth <= innerWidth));
  t('hata yok', !errors.length, errors); console.log(`${ok} geçti, ${bad} kaldı`); await b.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.error('ÇÖKTÜ', e.message.slice(0, 600)); process.exit(2) });
