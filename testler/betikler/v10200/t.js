// 10.2.0 Okul Çantası › Deneme (LGS netleri, grafik, eksik konular, hedef) ve çantanın cihazlar arası eşitlenmesi. node t.js <genişlik> [dark] [klasik]
const { open } = require('../m70/lib.js'); const A = process.argv, W = +A[2] || 390, dark = A.includes('dark'), ui = A.includes('klasik') ? 'klasik' : undefined;
let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK   ' : 'FAIL ') + m) }; const O = process.env.SHOT;
(async () => {
  const { b, p, errors } = await open(W, 820, { dark, ui }); const w = ms => p.waitForTimeout(ms), shot = async f => O && p.screenshot({ path: O + f + W + '.png' });
  const Y = `data/users/u1/canta`;
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; try { applyAccent() } catch (e) { } LS.del('kadraj_canta_' + S.uid); closeAll(); await new Promise(r => { ACT.canta(); const i = setInterval(() => { if (window.CANTA) { clearInterval(i); r() } }, 50) }); CANTA._t.set({ es: 150 }) }); await w(500);
  const uid = await p.evaluate(() => S.uid), yol = Y.replace('u1', uid), sun = () => p.evaluate(y => DB.get(y), yol), st = () => p.evaluate(() => CANTA.state());
  t(!(await sun()), 'boş çanta sunucuya yazılmaz');
  await p.click('.ct-tabs [data-ct-tab="den"]'); await w(200); t(/İlk denemeni gir/.test(await p.textContent('#ctB2')), 'boş hali');
  const ekle = async (ad, tarih, r, konu) => { await p.click('[data-ct="denadd"]'); await w(350); await p.fill('#dnT', ad); await p.fill('#dnA', tarih); for (const k in r) for (const j of [0, 1]) await p.fill(`[data-dn="${k}${j}"]`, String(r[k][j])); for (const k of konu || []) { const [d, a] = k.split('|'); if (!await p.$(`[data-dnd="${d}"].on`)) await p.click(`[data-dnd="${d}"]`); await p.click(`[data-dnk="${k}"]`) } };
  const kay = async () => { await p.click('[data-dnok]'); await w(350) };
  await ekle('Kasım <b>denemesi</b>', '2026-11-20', { tr: [14, 6], mat: [6, 9], fen: [12, 6], ink: [7, 3], din: [8, 2], ing: [6, 3] }, ['mat|Üslü İfadeler', 'mat|Olasılık']);
  t(await p.textContent('#dnTop') === '43,33 net', 'net = doğru − yanlış/3: ' + await p.textContent('#dnTop')); await shot('f'); await kay();
  t(/43,33/.test(await p.textContent('.ct-dt')) && !await p.$('.ct-gr'), 'ilk deneme özeti, tek denemede grafik yok');
  await p.click('[data-ct="denadd"]'); await w(300); await p.click('[data-dnok]'); t(/En az bir ders/.test(await p.textContent('#dnE')), 'boş kaydedilmez');
  await p.fill('[data-dn="ink0"]', '8'); await p.fill('[data-dn="ink1"]', '5'); await p.click('[data-dnok]'); t(/en çok 10/.test(await p.textContent('#dnE')) && (await st()).den.length === 1, 'soru sayısını aşan sonuç kaydedilmez'); await p.evaluate(() => closeLayer('ctden')); await w(200);
  await ekle('Aralık 1', '2026-12-05', { tr: [15, 5], mat: [8, 8], fen: [14, 5], ink: [8, 2], din: [9, 1], ing: [7, 2] }, ['mat|Üslü İfadeler', 'fen|Basınç']); await kay();
  await ekle('', '2026-12-19', { tr: [17, 3], mat: [9, 6], fen: [15, 4], ink: [9, 1], din: [10, 0], ing: [8, 1] }, ['mat|Üslü İfadeler', 'mat|Özdeşlikler']); await kay();
  await ekle('Matematik branş', '2026-12-22', { mat: [10, 5] }); await kay();
  let r = await p.evaluate(() => ({ nk: document.querySelectorAll('.ct-gr circle').length, dt: document.querySelector('.ct-dt').textContent, on: document.querySelector('.ct-on').textContent, kn: [...document.querySelectorAll('.ct-kn')].map(x => x.textContent), dr: document.querySelectorAll('.ct-dr').length, xss: !!document.querySelector('#ctB2 .ct-dl b b') }));
  t(r.nk === 3 && /63/.test(r.dt) && /▲/.test(r.dt), 'grafikte yalnızca tam denemeler, son net ve artış: ' + r.dt.replace(/\s+/g, ' ').slice(0, 80));
  t(/Matematik/.test(r.on) && /4 katsayılı/.test(r.on), 'en çok kazandıracak ders: ' + r.on); t(r.kn.length === 4 && /Üslü/.test(r.kn[0]) && /3 denemede/.test(r.kn[0]) && r.dr === 6 && !r.xss, 'eksik konular sıklığa göre, ad kaçışlı');
  await p.click('[data-ct="hdf"]'); await w(300); await p.fill('#hdN', '75'); await p.click('[data-hd]'); await w(300); t(/Hedef 75 net/.test(await p.textContent('.ct-df')) && !!await p.$('.ct-gr .hd'), 'hedef çizgisi: ' + await p.textContent('.ct-df span'));
  await shot('a'); await p.evaluate(() => { document.querySelector('#ctB2').scrollTop = 520 }); await w(150); await shot('b');
  await p.evaluate(() => document.querySelectorAll('.ct-gr rect')[0].dispatchEvent(new MouseEvent('click', { bubbles: true }))); await w(150); t(/Kasım/.test(await p.textContent('.ct-dh')) && /43,33/.test(await p.textContent('.ct-dh')), 'noktaya dokununca o deneme');
  await p.click('[data-ct-kc="mat|Üslü İfadeler"]'); await w(200); t(!/Üslü/.test(await p.evaluate(() => [...document.querySelectorAll('.ct-kn')].map(x => x.textContent).join())), 'çalışılan konu listeden çıkar');
  await p.click('[data-ct-ko="fen|Basınç"]'); await w(200); t((await st()).lastD === 'Fen Bilimleri' && !!await p.$('.ct-odak'), 'konudan odağa geçer');
  await p.click('.ct-tabs [data-ct-tab="ex"]'); await p.fill('#ctExT', 'Fen yazılı'); await p.fill('#ctExAt', '2027-01-10'); await p.click('[data-ct="exadd"]'); await w(500);
  let d = await sun(); t(d && d.den.length === 4 && d.ex.length === 1 && d.hdf === 75 && d.kn['mat|Üslü İfadeler'] > 0 && !('foc' in d), 'çanta kişinin kendi belgesine yazıldı');
  // ikinci cihaz: boş yerel kayıt, kendi ödevi var; sunucuda bir deneme silinmiş
  await p.evaluate(() => closeLayer('canta')); await w(300); const id0 = d.den.find(x => x.t === 'Aralık 1').id;
  await p.evaluate(([y, d, id]) => { d.den = d.den.filter(x => x.id !== id); d.x[id] = Date.now(); LS.set('kadraj_canta_' + S.uid, { hw: [{ id: 'yerel', d: 'Türkçe', t: 'Kitap', due: '2026-12-30', done: 0, m: 5 }] }); return DB.set(y, d) }, [yol, d, id0]);
  await p.evaluate(() => ACT.canta()); await w(700); let o = await st(); d = await sun();
  t(o.den.length === 3 && o.hw.length === 1 && o.ex.length === 1 && o.hdf === 75 && d.hw.length === 1, 'yeni cihazda çanta geri gelir, yereldeki ödev kaybolmaz');
  const eskiY = await p.evaluate(() => { const e = CANTA.state(); window.__e = JSON.parse(JSON.stringify(e)); return e.den.length });
  await p.click('.ct-tabs [data-ct-tab="den"]'); await w(200); await p.click('.ct-dl'); await w(350); await p.click('[data-dnsil]'); await w(250); await p.click('[data-dlg="1"]'); await w(600);
  await p.evaluate(() => { LS.set('kadraj_canta_' + S.uid, window.__e); return CANTA.esit() }); await w(300); t((await st()).den.length === eskiY - 1 && (await sun()).den.length === eskiY - 1, 'silinen deneme eski cihazdan geri gelmez');
  let yz = await p.evaluate(async () => { let n = 0; const f = DB.set; DB.set = function (q) { if (/canta/.test(q)) n++; return f.apply(this, arguments) }; await CANTA.esit(); await CANTA.esit(); DB.set = f; return n }); t(yz === 0, 'değişmeyince yazma yok');
  await p.evaluate(async () => { const f = DB.get; DB.get = q => /canta/.test(q) ? Promise.reject(new Error('ağ')) : f.call(DB, q); const o = CANTA.state(); await CANTA.esit(); DB.get = f }); t((await st()).den.length === eskiY - 1, 'okunamayınca yerel kayıt bozulmaz');
  r = await p.evaluate(() => { const b = document.querySelector('#ctB2'); return [b.scrollWidth <= b.clientWidth, document.documentElement.scrollWidth <= innerWidth, [...b.querySelectorAll('*')].filter(x => x.getBoundingClientRect().right > innerWidth + 1).length] }); t(r[0] && r[1] && !r[2], 'taşma yok');
  await p.evaluate(() => { closeAll(); showWhatsNew(true) }); await w(900); t(await p.evaluate(() => /Deneme/.test(document.querySelector('[data-layer="whatsnew"]')?.textContent || '') && APP_VER === '6.2'), 'Neler yeni 6.2'); await p.evaluate(() => { document.querySelector('#overlay [data-act="wnGo"]').click() }); await w(500); t(await p.evaluate(() => document.querySelector('.ct-tabs .on')?.dataset.ctTab) === 'den', 'Dene düğmesi Deneme sekmesini açar');
  t(!errors.length, 'hata yok ' + errors.slice(0, 3)); console.log(ok + '/' + n); await b.close(); process.exit(ok === n ? 0 : 1)
})().catch(e => { console.log('FAIL', e.message.slice(0, 600)); process.exit(1) });
