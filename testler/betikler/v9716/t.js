// 9.7.16 sesli mesaj: duraklatınca kaldığı yerden sürer, art arda sesler sırayla çalar
const W = +process.argv[2] || 390, { open } = require('../m70/lib.js');
(async () => {
  const { b, p, errors } = await open(W, 800, { dark: process.argv[3] === 'dark' }); let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = async a => { if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${a}${W}.png` }) };
  await p.evaluate(async () => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); settings.audRate = 1;
    const wav = sec => { const sr = 8000, N = sr * sec, b = new ArrayBuffer(44 + N * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + N * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, N * 2, true); for (let i = 0; i < N; i++)v.setInt16(44 + i * 2, Math.sin(i / 6) * 20000 * Math.abs(Math.sin(i / 3000)), true); let s = ''; new Uint8Array(b).forEach(x => s += String.fromCharCode(x)); return 'data:audio/wav;base64,' + btoa(s) };
    const c = cidFor('u1', 'u2'), T = now(), P = (i, o) => DB.set('chats/' + c + '/msgs/' + i, o); await P('s1', { from: 'u2', at: T - 6000, audio: wav(4), dur: 4 }); await P('s2', { from: 'u2', at: T - 5000, audio: wav(1), dur: 1 }); await P('s3', { from: 'u2', at: T - 4000, text: 'araya yazı' }); await P('s4', { from: 'u1', at: T - 3000, audio: wav(2), dur: 2 }); openChat('u:u2')
  }); await w(1200);
  const st = () => p.evaluate(() => ({ p: PLAYING, t: AUD ? +AUD.currentTime.toFixed(2) : -1, w: parseFloat(document.querySelector('#ab-s1').style.width) || 0, m: document.querySelector('#at-s1').textContent }));
  await p.click('[data-play="s1"]'); await w(1900); let a = await st(); t(a.p === 's1' && a.t > 1, 'çalıyor ' + JSON.stringify(a)); await shot('sm1');
  await p.click('[data-play="s1"]'); await w(300); let d = await st(); t(!d.p && d.w > 20 && d.m !== '0:04', 'duraklatınca çubuk yerinde kalır ' + JSON.stringify(d)); await shot('sm2');
  await p.evaluate(() => renderMsgs()); t((await st()).w > 20, 'yeniden çizilince de kalır');
  await p.click('[data-play="s1"]'); await w(500); let e = await st(); t(e.p === 's1' && e.t >= d.t * .1 + 1.3, 'kaldığı yerden sürer ' + JSON.stringify(e));
  await p.waitForFunction(() => PLAYING === 's2', null, { timeout: 6000 }).catch(() => { }); a = await st(); t(a.p === 's2', 'bitince sıradaki ses başlar'); t(a.w === 0, 'biten mesajın çubuğu başa döner');
  await p.waitForFunction(() => !PLAYING, null, { timeout: 5000 }).catch(() => { }); await w(300); a = await st(); t(!a.p, 'araya yazı girince durur, atlayıp çalmaz');
  await p.click('[data-play="s4"]'); await w(500); await p.click('[data-play="s1"]'); await w(500); t((await st()).p === 's1' && await p.evaluate(() => !!APOS.s4), 'başka sese geçince önceki yerini hatırlar');
  await p.evaluate(() => back()); await w(400); t(await p.evaluate(() => !PLAYING && AUD.paused), 'sohbetten çıkınca susar');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
