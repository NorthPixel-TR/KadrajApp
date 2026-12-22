// maymun: her sayfadaki görünen her düğmeye bir kez basar; sayfa hatası, "undefined/NaN" yazısı, takılı katman arar
const { open } = require('../m70/lib.js');
const W = +process.argv[2] || 390, PART = +process.argv[3] || 0;
const PG = [[['akış', () => tab('feed')], ['keşfet', () => tab('explore')], ['sohbetler', () => tab('chats')]],
[['profil', () => tab('profile')], ['ayşe', () => go('profile', { uid: 'u2' })], ['bildirim', () => tab('activity')], ['ayarlar', () => go('settings')]],
[['DM', () => openChat('u:u2')], ['grup', () => openChat('g:gr-1')], ['satranç', () => go('chess')], ['klaket', () => go('reels')]]][PART];
(async () => {
  const { b, p, errors } = await open(W, 860); const T0 = Date.now(), seen = new Set(); let n = 0;
  p.on('dialog', d => d.dismiss().catch(() => { }));
  await p.evaluate(() => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; window.open = () => null; window.hardReload = () => { };
    const T = Date.now(), c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#48a'; g.fillRect(0, 0, 300, 300); const im = c.toDataURL('image/jpeg', .7);
    return Promise.all([DB.set("posts/h1", { uid: "u2", at: T - 36e5, kind: "photo", src: im, more: [im], caption: "Deniz #yaz @bilal" }), DB.set("posts/h3", { uid: "u1", at: T - 9e6, kind: "poll", question: "Hangisi?", options: ["Kedi", "Köpek"] }), DB.set("posts/h4", { uid: "u1", at: T - 1e7, kind: "photo", src: im, caption: "benim" }), DB.set("stories/s1", { uid: "u2", at: T - 36e5, img: im, views: {} })]) });
  for (const [ad, fn] of PG) {
    for (let i = 0; i < 70 && Date.now() - T0 < 100000; i++) {
      await p.evaluate(fn => { try { closeAll() } catch { } (0, eval)('(' + fn + ')')() }, fn.toString()).catch(e => errors.push('SAYFA ' + e.message.slice(0, 160)));
      await p.waitForTimeout(260);
      const k = await p.evaluate(([ad, S0]) => {
        const s = new Set(S0), E = [...document.querySelectorAll('#main button,#main [data-act],#main [data-go],#main a[data-prof],#top button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.disabled });
        for (const e of E) { const d = Object.entries(e.dataset).filter(([k]) => !/^(rv|k|s)$/.test(k)).map(x => x[0] + '=' + String(x[1]).slice(0, 24)).join(',') || e.id || e.className; const key = ad + '|' + d.replace(/\d{6,}/g, '#'); if (s.has(key) || /logout|install|kapat.*hesap|accdel/i.test(key)) continue; e.scrollIntoView({ block: 'center' }); setTimeout(() => e.click(), 0); return key }
        return null }, [ad, [...seen]]).catch(e => 'x' + Math.random());
      if (!k) break; seen.add(k); n++; await p.waitForTimeout(420);
      const r = await p.evaluate(() => { const t = document.body.innerText; return { bad: (t.match(/.{0,30}(undefined|NaN|\[object ).{0,20}/g) || []).slice(0, 2), bos: !document.querySelector('#main')?.children.length, yatay: document.documentElement.scrollWidth > innerWidth + 1 } }).catch(e => ({ bad: ['ÇÖKTÜ ' + e.message.slice(0, 100)] }));
      const er = errors.splice(0); if (er.length || r.bad.length || r.bos || r.yatay) console.log('SORUN', k, JSON.stringify({ er, ...r }).slice(0, 400));
    }
  }
  console.log('bitti', n, 'düğme'); await b.close();
})();
