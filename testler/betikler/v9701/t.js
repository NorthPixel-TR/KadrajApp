// 9.7.1 grup: kişi seçici, olay satırları
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll();
    for (let i = 1; i <= 7; i++) await DB.set('profiles/x' + i, { uid: 'x' + i, username: 'kisi' + i, name: 'Kişi ' + i, bio: '', avatar: null, following: {}, botFollowers: {}, private: false, createdAt: now() - 1e6 });
    await sleep(200); tab('chats');
  }); await w(600);
  const sys = () => p.evaluate(() => [...document.querySelectorAll('#msgs .sysn')].map(e => e.textContent)), dg = tx => p.evaluate(x => [...document.querySelectorAll('#overlay .dialog button')].find(e => e.textContent === x).click(), tx);
  // grup kur
  await p.evaluate(() => openNewGroup()); await w(500); let r = await p.evaluate(() => [...document.querySelectorAll('[data-ppl]')].map(e => e.dataset.ppl)); t(r[0] === 'u2' && r.length === 11 && !r.includes('u1'), 'önce sohbet ettiğim ' + r);
  await p.fill('[data-pplq]', 'KİŞİ 3'); r = await p.evaluate(() => [...document.querySelectorAll('[data-ppl]')].filter(e => !e.hidden).length); t(r === 1, 'arama ' + r); await p.fill('[data-pplq]', '');
  await p.click('[data-ppl="u2"]'); await p.click('[data-ppl="x1"]'); await p.click('[data-ppl="x2"]'); await p.click('[data-ppl="x2"]'); r = await p.textContent('#gCnt'); t(/2 seçildi/.test(r), 'sayaç ' + r); await w(150); await shot('grp1');
  r = await p.evaluate(() => { const l = document.querySelector('[data-layer="newgroup"]'); return [document.documentElement.scrollWidth <= innerWidth, [...l.querySelectorAll('*')].every(e => e.getBoundingClientRect().right <= innerWidth + 1)] }); t(r[0] && r[1], 'taşma yok ' + r);
  await p.click('#gGo'); await w(200); r = await p.evaluate(() => [document.querySelector('#gErr').textContent, document.activeElement.id]); t(/ad ver/.test(r[0]) && r[1] === 'gName', 'adsız grup kurulmaz ' + r);
  await p.fill('#gName', 'Deneme'); await p.click('#gGo'); await w(900); r = await p.evaluate(() => { const c = S.chats[S.route.params.key.slice(2)]; return c.members.join() }); t(r === 'u1,u2,x1', 'üyeler ' + r); r = await sys(); t(r.join() === 'Bilal Kara grubu kurdu', 'kuruldu satırı ' + r);
  // üye ekle: çoklu
  await p.evaluate(() => groupMenu()); await w(400); await shot('grp2'); await p.click('#gmAdd'); await w(400); t(await p.evaluate(() => document.querySelector('#gmGo').disabled && !document.querySelector('[data-ppl="u2"]')), 'seçmeden eklenmez, üyeler listede yok');
  await p.click('[data-ppl="u3"]'); await p.click('[data-ppl="u4"]'); t(await p.textContent('#gmGo') === 'Ekle (2)', 'Ekle (2)'); await shot('grp3'); await p.click('#gmGo'); await w(700); r = await sys(); t(r[1] === 'Bilal Kara gruba ekledi: Can Demir, Zeynep Ak' || r[1] === 'Bilal Kara gruba ekledi: Zeynep Ak, Can Demir', 'eklendi satırı ' + r[1]);
  // çıkar: onay
  await p.evaluate(() => groupMenu()); await w(400); await p.click('[data-gkick="u4"]'); await w(300); t(await p.evaluate(() => S.chats[S.route.params.key.slice(2)].members.includes('u4')), 'çıkarmadan önce soruyor'); await dg('Çıkar'); await w(600);
  r = await p.evaluate(() => [S.chats[S.route.params.key.slice(2)].members.join(), !!document.querySelector('[data-gkick="u4"]')]); t(r[0] === 'u1,u2,x1,u3' && !r[1], 'çıkarıldı ' + r);
  // ad
  await p.click('#gmN'); await w(300); await p.fill('#gnI', 'Yeni Ad'); await p.click('#gnF .btn'); await w(600); r = await sys(); t(r[2] === 'Bilal Kara gruptan çıkardı: Zeynep Ak' && r[3] === 'Bilal Kara grubun adını “Yeni Ad” yaptı', 'satırlar ' + r.slice(2)); await shot('grp4');
  await p.evaluate(() => groupMenu()); await w(300); await p.click('#gmN'); await w(300); await p.click('#gnF .btn'); await w(400); t((await sys()).length === 4, 'aynı adla satır yazmaz');
  // liste özeti
  const gid = await p.evaluate(() => S.route.params.key); await p.evaluate(() => back()); await w(600); const li = () => p.evaluate(g => document.querySelector(`#main [data-chat="${g}"] .s`).textContent, gid);
  r = await li(); t(r.startsWith('Bilal Kara grubun adını'), 'listede "Sen:" yok ' + r); await p.evaluate(async g => { await sendMessage(g, { text: 'selam' }) }, gid); await w(400); r = await li(); t(r.startsWith('Sen: selam'), 'normal mesajda var ' + r);
  // üyeden profile
  await p.evaluate(g => { openChat(g) }, gid); await w(500); await p.evaluate(() => groupMenu()); await w(300); await p.click('.gm-u[data-prof="u2"]'); await w(500); t(await p.evaluate(() => S.route.name === 'profile' && S.route.params.uid === 'u2'), 'üyeye dokununca profil');
  // ayrıl
  await p.evaluate(g => leaveGroup(g.slice(2)), gid); await w(300); await dg('Ayrıl'); await w(800); r = await p.evaluate(async g => { const c = await DB.get('chats/' + g.slice(2)); return [c.members.join(), c.createdBy, c.last.text] }, gid); t(r[0] === 'u2,x1,u3' && r[1] === 'u2' && r[2] === 'Bilal Kara gruptan ayrıldı', 'ayrıldı ' + r);
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
