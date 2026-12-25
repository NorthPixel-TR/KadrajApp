// 10.1.0 aramada yazı: gerçek iki RTCPeerConnection, veri kanalı, konuşma sesi (v9900/ses.webm), köprü taklit. t.js <genişlik> [dark] [klasik]
const W = +process.argv[2] || 390, A = process.argv.slice(3), { open } = require('../m70/lib.js'), fs = require('fs');
const SES = 'data:video/webm;base64,' + fs.readFileSync(__dirname + '/../v9900/ses.webm').toString('base64');
(async () => {
  const { b, p, errors } = await open(W, 800, { dark: A.includes('dark'), ui: A.includes('klasik') ? 'klasik' : 'vizor' }); let ok = 0, n = 0;
  const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'FAIL ') + m) }, w = ms => p.waitForTimeout(ms), shot = a => process.env.SHOT && p.screenshot({ path: process.env.SHOT + a + W + '.png' });
  await p.evaluate(async SES => {
    document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; closeAll(); settings.accent = 'cam'; try { applyAccent() } catch { }
    kAI.ready = () => true; window.Q = []; window.EK = null; window.YAN = ['Merhaba, yarın saat üçte buluşalım mı?'];
    kAI.stt = async a => { Q.push([a.slice(0, 22), a.length]); await new Promise(r => setTimeout(r, 200)); if (EK) throw kAI.err(EK, 'x'); return YAN[(Q.length - 1) % YAN.length] };
    window.GON = []; const sm = sendMessage; window.sendMessage = sendMessage = async (k, m) => { m.text && GON.push([k, m.text]); return true };
    window.kur = async v => { // karşı taraf: ham pc
      const F = { addDoc: async () => { }, collection: () => ({}), doc: () => ({}), updateDoc: async () => { }, onSnapshot: () => () => { }, deleteDoc: async () => { } }; FB = Object.assign(FB || {}, { F, db: {} });
      const c = CALL = { id: 'x', ref: {}, peer: 'u2', video: false, role: 'caller', status: 'connecting', stream: new MediaStream(), unsubs: [], start: 0, mic: true, cam: false, facing: 'user', pend: [] };
      const a = c.pc = newPC('x'), k = window.K = new RTCPeerConnection(); a.onicecandidate = e => e.candidate && k.addIceCandidate(e.candidate); k.onicecandidate = e => e.candidate && a.addIceCandidate(e.candidate);
      a.addTransceiver('audio'); ar5WireDC(c, a.createDataChannel('kadraj')); window.AL = [];
      k.ondatachannel = e => { window.DC = e.channel; DC.onopen = () => DC.send(JSON.stringify({ t: 'hi', v })); DC.onmessage = m => AL.push(JSON.parse(m.data)); };
      const x = new AudioContext(); window.D = x.createMediaStreamDestination(); window.BUF = BUF0 || (window.BUF0 = await x.decodeAudioData(await (await fetch(SES)).arrayBuffer())); window.AX = x;
      showCallUI(); await a.setLocalDescription(await a.createOffer()); await k.setRemoteDescription(a.localDescription); k.addTrack(D.stream.getAudioTracks()[0], D.stream); await k.setLocalDescription(await k.createAnswer()); await a.setRemoteDescription(k.localDescription);
      for (let i = 0; i < 60 && !(window.DC && DC.readyState === 'open' && a.connectionState === 'connected'); i++) await new Promise(r => setTimeout(r, 100)); c.status = 'connected'; c.start = now(); renderCall(); return a.connectionState
    }; window.BUF0 = null; window.cal = () => { const s = AX.createBufferSource(); s.buffer = BUF; s.connect(D); s.start() };
  }, SES);
  t(await p.evaluate(() => kur(100100)) === 'connected', 'iki uç bağlandı'); await w(700);
  const st = () => p.evaluate(() => { const e = document.querySelector('.ar5-tx'), q = e.getBoundingClientRect(), d = document.querySelector('.ar5-dock').getBoundingClientRect(), L = [...document.querySelectorAll('.ar5-dock>*')].map(b => b.getBoundingClientRect()); return { h: e.hidden, L: [...e.querySelectorAll('.ar5-txl p')].map(p => p.className + ':' + p.textContent), ov: q.bottom > d.top + 1, tas: d.left < 0 || d.right > innerWidth || L.some((r, i) => i && r.left < L[i - 1].right - 1), sw: e.querySelector('.ar5-txc').classList.contains('on'), al: e.querySelector('small').textContent, top: q.top, who: document.querySelector('.ar5-who').getBoundingClientRect().bottom } });
  let s = await st(); t(s.h && !s.tas, 'başta yazı bölümü kapalı, düğmeler sığıyor ' + JSON.stringify(s));
  await p.evaluate(() => DC.send(JSON.stringify({ t: 'tx', x: 'Boğazım ağrıyor, konuşamıyorum <b>x</b>' }))); await w(400); s = await st(); t(!s.h && /Boğazım ağrıyor, konuşamıyorum <b>x<\/b>$/.test(s.L[0]) && !s.ov, 'karşının yazısı bölüm kapalıyken de çıkar, kaçışlı: ' + s.L); await shot('a');
  await p.click('.ar5-dock [data-cact="yaz"]'); await w(300); s = await st(); t(!s.h && s.L.length === 1 && !s.ov && s.top >= s.who - 1, 'Yazı bölümü açılır, bir şeyin üstüne binmez');
  await p.fill('.ar5-txi', 'Tamam, ben konuşurum'); await p.press('.ar5-txi', 'Enter'); await w(300); s = await st(); t(s.L[1] === 'me:Tamam, ben konuşurum' && await p.evaluate(() => AL.some(m => m.t === 'tx' && m.x === 'Tamam, ben konuşurum') && !GON.length && document.querySelector('.ar5-txi').value === ''), 'yazdığın kanaldan gider, kutu boşalır');
  await p.fill('.ar5-txi', 'yarım'); await p.evaluate(() => { CALL.mic = false; renderCall() }); t(await p.evaluate(() => document.querySelector('.ar5-txi').value === 'yarım'), 'yeniden çizimde yarım yazı kalır'); await p.fill('.ar5-txi', '');
  await p.evaluate(() => cal()); await w(1500); t(await p.evaluate(() => !Q.length), 'altyazı kapalıyken ses hiçbir yere gitmez'); await w(7500);
  await p.click('.ar5-txc'); await w(300); s = await st(); t(s.sw && /bekleniyor/.test(s.al) && await p.evaluate(() => settings.callCc === true && AL.some(m => m.t === 'ccs' && m.on)), 'altyazı açılır, karşı tarafa haber gider');
  await p.evaluate(() => cal()); await w(10800); s = await st(); const q = await p.evaluate(() => Q); t(q.length >= 1 && q.length <= 3 && q.every(x => /^data:audio\/wav/.test(x[0]) && x[1] < 7e5), 'ses cümle cümle gider: ' + JSON.stringify(q)); t(s.L.some(l => /^them cc:Ayşe.*buluşalım mı\?$/.test(l)), 'altyazı ekranda'); await shot('b');
  t(await p.evaluate(async () => { const n = Q.length; await new Promise(r => setTimeout(r, 1800)); return Q.length === n }), 'sessizlikte istek yok');
  t(await p.evaluate(() => ['Altyazı M.K.', '...', 'İzlediğiniz için teşekkür ederim.'].every(x => YT_BOS.test(x)) && !YT_BOS.test('Altyazı açtım, seni görüyorum')), 'uydurma kalıplar süzülür');
  await p.evaluate(() => { DC.send('{"t":"ccs","on":1}') }); await w(300); t(await p.evaluate(() => /altyazı kullanıyor/.test(document.querySelector('.ar5-chips').textContent)), 'karşı taraf altyazı açınca yazar');
  await p.evaluate(() => { EK = 'rate_limited'; cal() }); await w(10500); s = await st(); t(!s.sw && await p.evaluate(() => /hakkın doldu/.test(document.querySelector('#toasts').textContent) || !CALL.x5.yc), 'hak bitince kapanır'); await p.evaluate(() => { EK = null });
  await p.click('.ar5-dock [data-cact="yaz"]'); await p.evaluate(() => { CALL.x5.yl.forEach(y => y.at -= 6e4); ytPaint(CALL) }); s = await st(); t(s.h, 'süresi dolan yazılar kalkar');
  await p.evaluate(() => { closeLayer('call') }); await w(400); await p.evaluate(() => DC.send('{"t":"tx","x":"Orada mısın"}')); await w(400); t(await p.evaluate(() => /Ayşe: Orada mısın/.test(document.querySelector('#toasts').textContent) && !!document.querySelector('#ar5Mini')), 'küçültülmüşken bildirim olarak çıkar');
  await p.evaluate(() => { const y = CALL; ytCc(y, true); window.Y = y; endCall(false) }); await w(300); t(await p.evaluate(() => !CALL && !Y.x5.yc), 'arama bitince dinleme durur');
  await p.evaluate(() => { GON.length = 0; window.DC = null; settings.callCc = false; return kur(100011) }); await w(500); await p.click('.ar5-dock [data-cact="yaz"]'); await p.fill('.ar5-txi', 'selam'); await p.press('.ar5-txi', 'Enter'); await w(300);
  t(await p.evaluate(() => GON.length === 1 && GON[0][0] === 'u:u2' && GON[0][1] === 'selam' && !AL.some(m => m.t === 'tx')), 'eski sürümdeki arkadaşa sohbetten gider ' + await p.evaluate(() => JSON.stringify([GON, CALL.x5.peerV, AL.slice(-2)])));
  await p.evaluate(() => endCall(false)); await w(300); await p.evaluate(() => { closeAll(); showWhatsNew(true) }); await w(900); t(await p.evaluate(() => /Aramada yaz/.test(document.querySelector('[data-layer="whatsnew"]')?.textContent || '') && APP_VER === '6.1'), 'Neler yeni 6.1'); await shot('w');
  t(!errors.length, 'hata yok ' + errors.join('|')); console.log(ok + '/' + n); await b.close();
})().catch(e => { console.log('PATLADI', e.message || e); process.exit(1) });
