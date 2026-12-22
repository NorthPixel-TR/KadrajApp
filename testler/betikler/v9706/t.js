// 9.7.6 göz ayarları: kavanoz kartı, profil durumu, Oluştur kutuları, bildirim zamanı
const W = +process.argv[2] || 390, DARK = process.argv[3] === 'dark', { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 820, { dark: DARK }); p.setDefaultTimeout(6000); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  const R = s => p.evaluate(s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom].map(Math.round) }), s);
  await p.evaluate(async () => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); const T = now(); await DB.set('posts/pq', { uid: 'u1', at: T - 7e5, kind: 'poll', question: 'Hangisi?', options: ['Çay', 'Kahve'] }); await DB.set('meta/pq', { likes: { u2: T - 6e4, u3: T - 7e4 }, comments: {}, votes: {} }); tab('feed') });
  await p.waitForFunction(() => document.querySelector('#main .jar88c'), null, { timeout: 9000 }); await w(4200); await shot('yn1');
  let c = (await R('.jar88c'))[0], x = (await R('.jar88c>.ib'))[0], tt = (await R('.jar88c>.t'))[0], bt = (await R('.jar88c>.btn'))[0];
  t(c[0] === 16 && W - c[1] === 16 && c[3] - c[2] < 165, 'kart boyu ' + c); t(x[1] <= c[1] && x[2] >= c[2] && x[2] < c[2] + 12, 'çarpı köşede'); t(bt[2] >= tt[3] && bt[0] === tt[0] && tt[1] - tt[0] > 180, 'düğme yazının altında, yazı geniş ' + (tt[1] - tt[0]));
  await p.evaluate(() => tab('profile')); await w(700); await shot('yn2'); const nm = await p.evaluate(() => { const b = document.querySelector('#main .prof>div>b').getBoundingClientRect(), s = document.querySelector('#main .prof .sn84').getBoundingClientRect(); return s.top > b.bottom || s.left - b.right >= 6 }); t(nm, 'durum balonu isme yapışık değil');
  c = (await R('#main .jar88'))[0]; t(c[0] === 16 && W - c[1] === 16, 'profil kavanozu kenardan boşluklu ' + c);
  await p.evaluate(() => openCreate()); await w(500); await shot('yn3'); const ys = await p.evaluate(() => [...document.querySelectorAll('.ctile')].map(e => Math.round(e.querySelector('b').getBoundingClientRect().top - e.getBoundingClientRect().top))); t(new Set(ys).size === 1, 'kutu başlıkları aynı hizada ' + ys);
  await p.evaluate(() => { closeAll(); openComposer('photo') }); await w(500); await shot('yn4');
  await p.evaluate(() => { closeAll(); tab('activity') }); await w(500); await shot('yn5'); t(await p.evaluate(() => { const a = [...document.querySelectorAll('.act-tm')]; return a.length && a.every(e => e.getClientRects().length === 1) }), 'zaman bölünmüyor');
  t(await p.evaluate(() => ago(now() - 4e7 * 1e3) === '1 yıl' && ago(now() - 864e5 * 21) === '3 hf'), 'bir yıldan eski: yıl');
  await p.evaluate(() => tab('feed')); await w(500); await p.click('.jar88c>.ib'); await w(300); t(!(await R('.jar88c')).length, 'çarpı kartı kapatıyor'); t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message); process.exit(1) });
