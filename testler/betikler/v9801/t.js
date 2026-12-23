// 9.8.1 service worker: internetsizken dosyanın doğru sürümü gelir, eski sürümler silinir, inmemiş dosya yerine index.html gelmez
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const KOK = process.env.SW_KOK || path.join(__dirname, '../../..');
(async () => {
  let kapali = false; const srv = http.createServer((q, s) => {
    if (kapali) return q.socket.destroy(); const u = new URL(q.url, 'http://x'), f = u.pathname === '/' ? '/index.html' : u.pathname, T = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png' };
    if (f === '/dene.js') { s.setHeader('content-type', T.js); return s.end('/*surum ' + u.searchParams.get('v') + '*/') }
    if (f === '/bos.html') { s.setHeader('content-type', T.html); return s.end('<p>bos</p>') }
    fs.readFile(path.join(KOK, f), (e, d) => { if (e) { s.statusCode = 404; return s.end('yok') } s.setHeader('content-type', T[f.split('.').pop()] || 'application/octet-stream'); s.end(d) })
  }); await new Promise(r => srv.listen(0, r)); const A = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(), p = await b.newPage(); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) };
  await p.goto(A + 'bos.html'); await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r)) });
  const al = u => p.evaluate(u => fetch(u).then(r => r.text()).then(x => x.slice(0, 60), e => 'HATA'), u), anahtar = () => p.evaluate(async () => { const L = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) L.push(r.url.split('/').pop()); return L });
  t(await al('dene.js?v=1') === '/*surum 1*/', 'internet varken 1. sürüm'); await p.waitForTimeout(200); t(await al('dene.js?v=2') === '/*surum 2*/', 'internet varken 2. sürüm'); await p.waitForTimeout(300);
  const L = await anahtar(); t(!L.includes('dene.js?v=1') && L.includes('dene.js?v=2'), 'eski sürüm önbellekten silindi');
  t(L.some(x => /^app\.js\?v=/.test(x)), 'app.js önbellekte'); kapali = true; let x = await al('dene.js?v=2'); t(x === '/*surum 2*/', 'internetsiz: doğru sürüm ' + x);
  x = await al('dene.js?v=3'); t(x === '/*surum 2*/', 'internetsiz: hiç inmemiş sürüm yerine en yenisi ' + x); x = await al('hicyok.js?v=1'); t(x === 'HATA', 'inmemiş dosya yerine index.html gelmez: ' + x.slice(0, 20));
  const r = await p.goto(A).catch(e => null); t(r && /kadraj-version/.test(await r.text()), 'internetsiz açılış çalışır'); t(await p.evaluate(() => typeof APP_V === 'number'), 'uygulama kodu yüklendi');
  await p.evaluate(async () => { const c = await caches.open((await caches.keys())[0]); await c.put('./index.html?surum=5', new Response('x')); await verTidyCache() }); const M = await anahtar(); t(M.includes('dene.js?v=2') && !M.some(k => /surum/.test(k)), 'uygulamanın temizliği yalnızca sürüm sorgularını siler');
 console.log(ok + '/' + n); await b.close(); srv.close()
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
