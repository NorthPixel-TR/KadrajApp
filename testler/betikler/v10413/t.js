// 10.4.13 service worker: bağlı görünen ama yanıt vermeyen internette (zayıf Wi-Fi) uygulama telefondaki kopyadan açılır
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const KOK = process.env.SW_KOK || path.join(__dirname, '../../..');
(async () => {
  let kip = 'iyi', gec = 0, surum = null; const istek = []; const V = +fs.readFileSync(path.join(KOK, 'index.html'), 'utf8').match(/app\.js\?v=(\d+)/)[1];
  const srv = http.createServer((q, s) => { const u = new URL(q.url, 'http://x'), f = u.pathname === '/' ? '/index.html' : u.pathname, T = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png', woff2: 'font/woff2' }; istek.push(u.pathname + u.search);
    if (kip === 'olu') return; const ver = () => fs.readFile(path.join(KOK, f), (e, d) => { if (e) { s.statusCode = 404; return s.end('yok') } if (surum && f === '/index.html') d = Buffer.from(String(d).split(String(V)).join(String(surum))); s.setHeader('content-type', T[f.split('.').pop()] || 'application/octet-stream'); s.end(d) });
    if (gec && f === '/index.html') setTimeout(ver, gec); else ver() }); await new Promise(r => srv.listen(0, r)); const A = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch(), c = await b.newContext(), p = await c.newPage(); let ok = 0, n = 0; const t = (x, m, d) => { n++; if (x) ok++; console.log((x ? 'ok   ' : 'HATA ') + m + (d === undefined ? '' : ' ' + d)) };
  const ac = async (p, u = A) => { const t0 = Date.now(); const r = await p.goto(u, { waitUntil: 'commit', timeout: 9000 }).catch(() => null); if (!r) return null; await p.waitForFunction(() => typeof APP_V === 'number', null, { timeout: 9000 }).catch(() => 0); return [Date.now() - t0, await p.evaluate(() => typeof APP_V === 'number' && !!document.querySelector('#shell') && document.styleSheets.length > 0).catch(() => false)] };
  const kayit = () => p.evaluate(async () => { const c = await caches.open((await caches.keys()).find(k => /^kadraj-v/.test(k))); return [(await (await c.match('./index.html')).text()).match(/app\.js\?v=(\d+)/)[1], (await c.keys()).map(k => k.url.split('/').pop()).filter(x => /^app\./.test(x)).sort().join(' ')] });
  await p.goto(A); await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r)) }); await p.waitForTimeout(1500);
  let r = await ac(p); t(r && r[1] && r[0] < 3400, 'iyi internette beklemeden açılır', r && r[0] + ' ms'); await p.waitForTimeout(500);
  istek.length = 0; await p.evaluate(() => fetch('fonts/pjs-latin.woff2').then(r => r.blob())); await p.waitForTimeout(300); await p.evaluate(() => fetch('fonts/pjs-latin.woff2').then(r => r.blob())); t(istek.filter(x => /woff2/.test(x)).length <= 1, 'yazı tipi ikinci kez istenmez');
  kip = 'olu'; r = await ac(p); t(r && r[1] && r[0] < 7500, 'yanıtsız internette telefondaki kopya açılır', r && r[0] + ' ms');
  r = await p.goto(A + '?v=9', { waitUntil: 'commit', timeout: 5500 }).catch(() => null); t(!r, 'güncelleme yenilemesi eski kopyaya düşmez');
  kip = 'iyi'; gec = 5000; surum = V + 1; const p2 = await c.newPage(); r = await ac(p2); t(r && r[1] && r[0] < 5000 && await p2.evaluate(v => document.querySelector('meta[name=kadraj-version]').content === String(v), V), 'yavaş internette önce eldeki sürüm', r && r[0] + ' ms');
  await p.goto(A + 'tanitim.html').catch(() => 0); await p.waitForTimeout(4000); let k = await kayit(); t(k[0] === String(V + 1) && k[1] === `app.css?v=${V + 1} app.js?v=${V + 1}`, 'geç gelen yeni sürüm koduyla birlikte saklanır', k.join(' | '));
  kip = 'olu'; const p3 = await c.newPage(); r = await ac(p3); t(r && r[1] && await p3.evaluate(v => document.querySelector('meta[name=kadraj-version]').content === String(v), V + 1), 'sonraki açılışta yeni sürüm hazır', r && r[0] + ' ms');
  console.log(ok + '/' + n); await b.close(); srv.closeAllConnections(); srv.close(); process.exit(ok === n ? 0 : 1)
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
