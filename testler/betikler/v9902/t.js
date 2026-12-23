// 9.9.2 Anka 4.1: yeni beyin (f1), ad ve sürüm lobide / oyunda / izlemede; zayıf seviyeler aynı
const W = +process.argv[2] || 390, L = require('../m70/lib.js'), SP = process.env.SHOT || require('os').tmpdir();
const CWA1 = e => e.depth === 8 && e.nodes > 1000;
(async () => {
  const { b, p, errors } = await L.open(W, 844, { dark: process.argv[3] === 'dark' });
  let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? "OK  " : "FAIL ") + m) };
  let r = await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    window.zz = ms => new Promise(r => setTimeout(r, ms));
    settings.chessEng = "sf"; go("chess"); await zz(900);
    const s = () => ({ lv: [...document.querySelectorAll('.c6bot .lvl b')].map(x => x.textContent).join(), btn: document.querySelector('.c6bot [data-chs=botnew]').innerText.trim() });
    const a = s(); document.querySelector('[data-act=akeng][data-v=anka]').click(); await zz(400);
    const c = s(); document.querySelector('[data-act=aklv][data-v="2"]').click(); await zz(100);
    document.querySelector('.c6bot').scrollIntoView({ block: 'center' }); await zz(300);
    const box = document.querySelector('.c6bot'), q = box.getBoundingClientRect();
    const tas = [...box.querySelectorAll('.lvl b,.copp b,.copp small,.btn')].filter(e => e.getBoundingClientRect().right > q.right - 8 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent);
    return { a, c, tas, sec: document.querySelector('.c6bot .lvl[aria-pressed=true] b').textContent, im: document.querySelector('.copp img').naturalWidth };
  });
  t(r.a.lv === "Aptal,Kolay,Orta,Zor,Usta" && /Stockfish'e/.test(r.a.btn), "Stockfish seviyeleri " + r.a.lv);
  t(r.c.lv === "Kül,Kıvılcım,Alev,Lav,Kıyamet" && r.c.btn === "Anka 4.1'e karşı oyna", "Anka seviyeleri " + r.c.lv);
  t(r.sec === "Alev", "seviye seçilir " + r.sec);
  t(!r.tas.length, "taşma yok " + r.tas);
  t(r.im > 0, "amblem yüklü");
  await p.screenshot({ path: SP + '/ak' + W + '.png' });
  r = await p.evaluate(async () => {
    window._sf = 0; const f = sfMove; sfMove = function () { window._sf++; return f.apply(this, arguments) };
    settings.chessColor = "w"; document.querySelector('.c6bot [data-chs=botnew]').click(); await zz(900);
    const m = CC.fromUci(CH.g, "e2e4"); chApply(m); chDraw(); chSave(); chBot();
    for (let i = 0; i < 60 && CH.moves.length < 2; i++) await zz(200);
    await zz(300); const h = document.querySelector('#top h1')?.textContent || document.querySelector('h1').textContent;
    const say = CH.moves.length, kay = LS.get("kadraj_chess_bot_" + S.uid), ad = document.querySelector('#cplT').innerText.replace(/\s+/g, " "), gec = chhOpp(), im = document.querySelector('#cplT img.sfav').getAttribute("src");
    CH = null; chLoad("bot"); return { h, say, ak: kay.ak, ad, gec, im, sf: window._sf, yuk: CH.ak, lv: chLvO().n };
  });
  t(/Anka 4.1 · Alev/.test(r.h), "başlık " + r.h);
  t(r.say === 2 && r.sf === 0, "Anka oynadı, Stockfish çağrılmadı");
  t(/Anka 4.1/.test(r.ad) && r.im === "img/anka.png?v=4", "oyuncu çubuğu " + r.ad);
  t(r.gec === "Anka · Alev", "geçmiş adı " + r.gec);
  t(r.ak === 1 && r.yuk === 1 && r.lv === "Alev", "kayıttan Anka olarak döner");
  await p.evaluate(async () => { chOpen(); await zz(700) });
  await p.screenshot({ path: SP + '/akm' + W + '.png' });
  r = await p.evaluate(async () => { settings.chessEng = "sf"; go("chess"); await zz(600); const e = document.querySelector('[data-chs=botresume]'); return (e?.innerText || "") + (e && e.scrollWidth <= e.clientWidth ? ' (sığıyor)' : ' TAŞIYOR') });
  t(/Anka 4.1 Alev.*sığıyor/s.test(r), "yarım oyun düğmesi " + r);
  r = await p.evaluate(async () => {
    const c = document.querySelector('.chwcard'); c.scrollIntoView({ block: 'center' }); const q = c.getBoundingClientRect(), kart = { ad: c.querySelector('.chw-p b').textContent, fit: [...c.querySelectorAll('b')].every(e => e.getBoundingClientRect().right <= q.right) };
    const e = await engineRun("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", { depth: 8, book: false }); return { kart, e };
  });
  t(r.kart.ad === "Anka 4.1" && r.kart.fit, "izleme kartı"); await p.screenshot({ path: SP + '/akw' + W + '.png' });
  t(r.e && r.e.u && CWA1(r.e), "motor çalışıyor " + JSON.stringify(r.e).slice(0, 90));
  r = await p.evaluate(async () => { document.querySelector('.chwcard .btn').click(); await zz(1500); const x = document.querySelector('#cplT'), y = document.querySelector('#cplB'); const f = e => { const b = e.querySelector('.cwho b'); return b.scrollWidth <= b.clientWidth + 1 && e.scrollWidth <= e.clientWidth + 1 }; return { a: [x, y].map(e => e.querySelector('.cwho b').textContent).join(), f: f(x) && f(y) } });
  t(/Anka 4.1/.test(r.a) && /Stockfish/.test(r.a) && r.f, "izleme çubukları " + r.a); await p.screenshot({ path: SP + '/aki' + W + '.png' });
  t(!errors.length, "hata yok " + errors.join("|"));
  console.log(ok + "/" + n); await b.close();
})();

