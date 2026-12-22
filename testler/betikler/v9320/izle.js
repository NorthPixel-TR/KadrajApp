// 9.3.20: Anka – Stockfish izleme maçı (iki motor da gerçekten oynar)
const W = +process.argv[2] || 390, L = require('../m70/lib.js'), SP = process.env.SHOT || require('os').tmpdir();
(async () => {
  const { b, p, errors } = await L.open(W, 844);
  let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? "OK  " : "FAIL ") + m) };
  let r = await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    window.zz = ms => new Promise(r => setTimeout(r, ms));
    go("chess"); await zz(900);
    const c = document.querySelector('.chwcard'); c.scrollIntoView({ block: 'center' }); await zz(300);
    const q = c.getBoundingClientRect();
    return { m: document.querySelector('#main').innerText.match(/.*(Clawd|Rota).*/g), lv: [...c.querySelectorAll('.lvl[aria-pressed=true] b')].map(x => x.textContent).join(), tas: [...c.querySelectorAll('.lvl b,.btn')].filter(e => e.getBoundingClientRect().right > q.right - 8 || e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) };
  });
  t(!r.m, "lobide Clawd/Rota yok " + r.m); t(r.lv === "Kıyamet,Orta", "varsayılan seviyeler " + r.lv); t(!r.tas.length, "taşma yok " + r.tas);
  await p.screenshot({ path: SP + '/avl' + W + '.png' });
  r = await p.evaluate(async () => {
    window._a = 0; window._s = 0; const e = engineRun, f = sfMove; engineRun = function () { window._a++; return e.apply(this, arguments) }; sfMove = async function () { const r = await f.apply(this, arguments); window._s++; return r };
    settings.chwSpeed = "hizli"; settings.avA = 2; settings.avS = 1; document.querySelector('[data-chs=wvnew]').click();
    for (let i = 0; i < 100 && !(CH && CH.moves && CH.moves.length >= 8); i++) await zz(300);
    const o = { n: CH.moves.length, a: window._a, s: window._s, h: document.querySelector('#top h1').textContent, ust: document.querySelector('#cplT').innerText.replace(/\s+/g, " "), alt: document.querySelector('#cplB').innerText.replace(/\s+/g, " "), bar: document.querySelector('#chwBar').innerText.replace(/\s+/g, " ") };
    document.querySelector('[data-chs=wvpause]').click(); await zz(1500); const k = CH.moves.length; await zz(1500); o.dur = k === CH.moves.length; document.querySelector('[data-chs=wvpause]').click(); await zz(2500); o.dev = CH.moves.length > k; return o;
  });
  t(r.n >= 8 && r.a >= 3 && r.s >= 3, "iki motor da oynadı: " + r.n + " hamle, Anka " + r.a + ", Stockfish " + r.s);
  t(/Anka – Stockfish/.test(r.h), "başlık " + r.h); t(/Stockfish/.test(r.ust) && /Anka/.test(r.alt), "çubuklar " + r.ust + " / " + r.alt);
  t(/Anka 0–0 Stockfish/.test(r.bar), "skor " + r.bar); t(r.dur && r.dev, "duraklat ve devam");
  await p.screenshot({ path: SP + '/avm' + W + '.png' });
  r = await p.evaluate(async () => { CH.wv.paused = true; await zz(900); CH.over = { over: true, result: "1-0", reason: "mat" }; CH.wv.paused = false; for (let i = 0; i < 30 && !document.querySelector('.chwend'); i++) await zz(200); return { k: document.querySelector('.chwend')?.innerText.replace(/\s+/g, " ") || "", s: chwScore() } });
  t(/Anka kazandı/.test(r.k) && r.s.c === 1, "sonuç kartı " + r.k);
  await p.screenshot({ path: SP + '/ave' + W + '.png' });
  t(!errors.length, "hata yok " + errors.join("|"));
  console.log(ok + "/" + n); await b.close();
})();
