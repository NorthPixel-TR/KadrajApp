/* 10.7.1 Merida kalktı; Cburnett seçiliyken Lichess'in sesleri ve taş hareketi. t.js <genişlik> [dark] [klasik]; RES=klasör resim çeker */
const { open } = require('../m70/lib.js'); const W = +process.argv[2] || 390, D = process.argv.includes('dark'), K = process.argv.includes('klasik'), RES = process.env.RES;
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, W < 500 ? 780 : 960, { dark: D, ui: K ? 'klasik' : 'vizor' }); const res = async n => { if (RES) await p.screenshot({ path: `${RES}/${W}${D ? 'd' : ''}_${n}.png` }) };
  const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms), M = p.mouse, bek = async (f, ms = 6000) => { try { await p.waitForFunction(f, null, { timeout: ms }); return 1 } catch { return 0 } };
  const yer = q => ev(q => { const s = CC.sqIdx(q), b = document.querySelector('#cBoard').getBoundingClientRect(), z = b.width / 8; return [b.x + z * ((s & 7) + .5), b.y + z * ((s >> 3) + .5)] }, q);
  const tut = async (a, c, n = 8) => { await M.move(...await yer(a)); await M.down(); await M.move(...await yer(c), { steps: n }) }, dok = async q => { await M.click(...await yer(q)); await w(60) };
  const cev = async u => { await bek(() => window._cev); await ev(u => { window._n = CH.moves.length; const f = _cev; _cev = null; f(u) }, u); await bek(() => CH.moves.length > _n) };
  const kur = () => ev(() => { document.querySelector('#webGate')?.remove(); achCheck = () => { }; settings.accent = 'cam'; applyAccent(); settings.chessEng = 'sf'; window._cev = null; sfMove = () => new Promise(r => { window._cev = u => r({ u, score: 0, depth: 1 }) });
    window._ses = []; const f = c9Play; c9Play = u => { _ses.push(String(u).split('/').pop().split('?')[0]); return f(u) } });

  // Merida seçili kalmış cihaz: yenileyince Turnuva
  await ev(() => { settings.pieces = 'merida'; saveSettings() }); await p.reload(); await w(1500);
  t('Merida kalktı, seçili olan Turnuvaya döner', await ev(() => Object.keys(PSETS).join() === 'yumusak,cburnett' && settings.pieces === 'yumusak' && chPsKey() === 'yumusak'), await ev(() => [Object.keys(PSETS), settings.pieces]));
  await kur(); await ev(() => { S.adm = { ...S.adm, csnd: { move: 'data:audio/wav;base64,UklGRg==' } } });
  t('Turnuvada Yöneticinin sesi sürer, eski hareket', await ev(() => c9Snd().move.startsWith('data:') && !document.querySelector('#chPsCss').textContent.includes('.645')));

  await ev(() => go('settings')); await w(600); await p.click('#main :text-is("Uygulama")'); await w(500);
  await ev(() => document.querySelector('#main [data-act="chps"]').scrollIntoView({ block: 'center' })); await w(200); await res('ayar');
  t('Ayarlarda iki takım, taşmıyor', await ev(() => { const a = [...document.querySelectorAll('#main [data-act="chps"]')]; return a.length === 2 && a.every(x => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1) }));
  await p.click('#main [data-act="chps"][data-v="cburnett"]'); t('Cburnett seçilince taş sesi örneği çalar', await ev(() => settings.pieces === 'cburnett' && _ses.join() === 'tas.mp3'), await ev(() => _ses));
  t('seslerin hepsi çözülüyor', await ev(async () => { const c = new OfflineAudioContext(1, 48000, 48000), a = [...new Set(Object.values(LI_SND))]; const d = await Promise.all(a.map(async u => (await c.decodeAudioData(await (await fetch(u)).arrayBuffer())).duration)); return a.length === 8 && d.every(x => x > .1) }));
  t('Yönetici ekranı yüklenen sesi gösterir', await ev(() => /1 ses yüklü/.test(c9AdmHtml())));

  // oyun
  await ev(() => { _ses.length = 0; chNew('bot', { my: 0, level: 1 }); chOpen() }); await w(900);
  t('oyun başı sesi', await ev(() => _ses.includes('basla.mp3')), await ev(() => _ses));
  await ev(() => { _ses.length = 0 }); await tut('e2', 'h5', 5); await w(80);
  const s1 = await ev(() => { const d = document.querySelector('.pc.drag'), g = document.querySelector('.gh101'); return { r: (d?.firstElementChild.style.transform || ''), g: !!g, o: g && getComputedStyle(g).opacity, y: g && g.style.transform.replace(/ /g, '') === tf(CC.sqIdx('e2')).replace(/ /g, ''), sc: /scale\(1\)/.test(d?.style.transform || '') } });
  t('tutulan taş sallanmaz ve büyümez, yerinde soluk izi kalır', !s1.r && s1.g && s1.o === '0.3' && s1.y && s1.sc, s1); await res('tut');
  await M.move(...await yer('e4'), { steps: 4 }); await M.up(); await w(30);
  t('bırakılan taş hemen oturur, iz kalkar, ses çalar', await ev(() => CH.moves.length === 1 && !document.querySelector('.gh101') && !CHEL[CC.sqIdx('e4')].classList.contains('cgl') && _ses.join() === 'tas.mp3'), await ev(() => [_ses, !!document.querySelector('.gh101')]));
  await cev('d7d5'); const an = await ev(() => { const a = CHEL[CC.sqIdx('d5')].getAnimations().map(x => x.effect.getTiming()); return a.map(x => [x.duration, x.easing]) });
  t('rakibin taşı Lichess hızıyla kayar', an.length === 1 && an[0][0] === 250 && /0\.645/.test(an[0][1]), an); await w(500);
  await ev(() => { _ses.length = 0 }); await dok('e4'); await ev(() => { window._al = CHEL[CC.sqIdx('d5')] }); await dok('d5');
  const al = await ev(() => [_al.isConnected, _al.style.opacity]); await w(400);
  t('alınan taş yarı saydam bekler, sonra gider, alma sesi çalar', al[0] && al[1] === '0.5' && await ev(() => !_al.isConnected && _ses.includes('alma.mp3') && document.querySelectorAll('#cPcs .pc').length === 31), [al, await ev(() => _ses)]);
  await tut('d2', 'd6', 4); await M.up(); await w(500); t('olmayan hamlede taş geri döner, iz kalmaz', await ev(() => CH.moves.length === 3 && !document.querySelector('.gh101') && CHEL[CC.sqIdx('d2')].style.transform.replace(/ /g, '') === tf(CC.sqIdx('d2')).replace(/ /g, ''))); await res('oyun');
  await ev(() => { _ses.length = 0; CSND.play('draw', 1); CSND.play('end', 1) }); await w(100); t('berabere ve kazanma sesi', await ev(() => _ses.join() === 'berabere.mp3,kazan.mp3'), await ev(() => _ses));
  await ev(() => { _ses.length = 0; CSND.play('lose', 1); settings.chessSound = false; CSND.play('move', 1); settings.chessSound = true }); t('kaybetme sesi; ses kapalıyken susar', await ev(() => _ses.join() === 'kaybet.mp3'), await ev(() => _ses));

  // menüden Turnuva'ya dönüş
  await ev(() => chMenu()); await w(400); await ev(() => document.querySelector('#overlay [data-act="chps"][data-v="yumusak"]').click()); await ev(() => closeAll()); await w(300);
  t('Turnuvaya dönünce ses ve hareket de döner', await ev(() => c9Snd().move.startsWith('data:') && !document.querySelector('#chPsCss').textContent.includes('.645')));
  await cev('d8d5'); await w(500); await tut('b1', 'h4', 3); let ac = 0; for (let i = 0; i < 20; i++) { ac = Math.max(ac, await ev(() => Math.abs(+((document.querySelector('.pc.drag img')?.style.transform || '').match(/rotate\((-?[\d.]+)/) || [0, 0])[1]))); await w(18) } await M.up();
  t('Turnuvada taş yine sallanır, iz yok', ac > 3 && await ev(() => !document.querySelector('.gh101')), ac);
  t('hata yok', !errors.length, errors.slice(0, 4)); console.log(`${ok}/${ok + bad}`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e); process.exit(2) });
