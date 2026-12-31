/* 10.7.1 Merida kalktı; Cburnett seçiliyken Lichess'in taş hareketi (10.7.2: Lichess sesleri kalktı, Yönetici'nin sesleri çalar). t.js <genişlik> [dark] [klasik]; RES=klasör resim çeker */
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
  await ev(() => { settings.pieces = 'merida'; saveSettings() }); await p.reload(); await w(1500); await ev(async () => { if (S.mode !== 'local' || !DB) await bootLocal() }); await w(600);
  t('Merida kalktı, seçili olan Turnuvaya döner', await ev(() => Object.keys(PSETS).join() === 'yumusak,cburnett,maestro' && settings.pieces === 'yumusak' && chPsKey() === 'yumusak'), await ev(() => [Object.keys(PSETS), settings.pieces]));
  await kur(); await ev(() => { S.adm = { ...S.adm, csnd: { move: 'data:audio/wav;base64,UklGRg==' } } });
  t('Turnuvada Yöneticinin sesi sürer, eski hareket', await ev(() => c9Snd().move.startsWith('data:') && !document.querySelector('#chPsCss').textContent.includes('.645')));

  await ev(() => go('settings')); await w(600); await p.click('#main :text-is("Uygulama")'); await w(500);
  await ev(() => document.querySelector('#main [data-act="chps"]').scrollIntoView({ block: 'center' })); await w(200); await res('ayar');
  t('Ayarlarda üç takım, taşmıyor', await ev(() => { const a = [...document.querySelectorAll('#main [data-act="chps"]')]; return a.length === 3 && a.every(x => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1) }));
  await p.click('#main [data-act="chps"][data-v="cburnett"]'); t('Cburnett seçildi, Yöneticinin sesi sürer', await ev(() => settings.pieces === 'cburnett' && c9Snd().move.startsWith('data:')));
  t('Yönetici ekranı yüklenen sesi gösterir', await ev(() => /1 ses yüklü/.test(c9AdmHtml())));

  // 10.7.2: Yönetici › Satranç sesleri › Lichess taşları
  const wav = (() => { const n = 800, x = Buffer.alloc(44 + n * 2); x.write('RIFF', 0); x.writeUInt32LE(36 + n * 2, 4); x.write('WAVEfmt ', 8); x.writeUInt32LE(16, 16); x.writeUInt16LE(1, 20); x.writeUInt16LE(1, 22); x.writeUInt32LE(8000, 24); x.writeUInt32LE(16000, 28); x.writeUInt16LE(2, 32); x.writeUInt16LE(16, 34); x.write('data', 36); x.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) x.writeInt16LE(Math.round(9000 * Math.sin(i / 3)), 44 + i * 2); return x })();
  const SEC = '#admS-csnd ';
  await ev(() => { S.admin = true; admAccSet('csnd', true); go('admin') }); await w(900); await p.click(SEC + '[data-csset="csndl"]'); await w(300);
  t('Lichess taşları sekmesi: 12 satır, taş sesi Turnuvadan', await ev(q => { const a = [...document.querySelectorAll(q + '[data-ck]')]; return a.length === 12 && /Turnuva/.test(a[0].querySelector('small').textContent) && !document.querySelector(q + '[data-cs="play"]') }, SEC));
  await ev(q => document.querySelector(q + '.seg').scrollIntoView({ block: 'start' }), SEC); await ev(() => scrollBy(0, -80)); await w(200); await res('yonetici');
  t('sekmeler ve satırlar taşmıyor', await ev(q => [...document.querySelectorAll(q + '.seg button,' + q + '.btn')].every(x => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1), SEC));
  await p.setInputFiles(SEC + '[data-ck="move"] input[type=file]', { name: 'tas.wav', mimeType: 'audio/wav', buffer: wav }); await w(1000);
  const liSes = () => ev(async () => { const l = await DB.get('admin/csndl'), y = await DB.get('admin/csnd'); return [String(l && l.move || '').length > 500, !!(y && y.move), S.adm.csnd?.move === 'data:audio/wav;base64,UklGRg==' || !S.adm.csnd, c9Snd().move === (l && l.move)] });
  const l1 = await liSes(); t('yüklenen ses Lichess belgesine yazılır, ötekine dokunmaz, Cburnettte çalar', l1[0] && !l1[1] && l1[3], l1);
  await ev(() => DB.set('admin/csnd', { move: 'data:audio/wav;base64,UklGRg==', capture: 'data:audio/wav;base64,QUxNQQ==' })); await w(400);
  t('Turnuva kendi sesinde kalır, yüklenmeyen Lichess sesi ondan gelir', await ev(() => { const a = c9Snd(); settings.pieces = 'yumusak'; const b = c9Snd(); settings.pieces = 'cburnett'; return a.move !== b.move && b.move.endsWith('UklGRg==') && a.capture === b.capture && !!a.capture }));
  await ev(() => render(false)); await p.click(SEC + '[data-csset="csnd"]'); await w(200); t('Turnuva sekmesi kendi seslerini gösterir', await ev(q => /2 ses yüklü/.test(document.querySelector(q + '.c9adm').textContent), SEC));
  await p.click(SEC + '[data-csset="csndl"]'); await w(200); await p.click(SEC + '[data-ck="move"] [data-cs="del"]'); await w(300); await p.click('#overlay .dialog button:text-is("Kaldır")'); await w(500);
  t('Kaldır yalnızca Lichess sesini siler', await ev(async () => { const l = await DB.get('admin/csndl'); return (!l || !l.move) && !c9SndY('csndl').move && c9Snd().move === 'data:audio/wav;base64,UklGRg==' }));
  await ev(() => { S.adm = { ...S.adm, csnd: { move: 'data:audio/wav;base64,UklGRg==' } }; S.admin = false });

  // oyun
  await ev(() => { _ses.length = 0; chNew('bot', { my: 0, level: 1 }); chOpen() }); await w(900);
  await ev(() => { _ses.length = 0 }); await tut('e2', 'h5', 5); await w(80);
  const s1 = await ev(() => { const d = document.querySelector('.pc.drag'), g = document.querySelector('.gh101'); return { r: (d?.firstElementChild.style.transform || ''), g: !!g, o: g && getComputedStyle(g).opacity, y: g && g.style.transform.replace(/ /g, '') === tf(CC.sqIdx('e2')).replace(/ /g, ''), sc: /scale\(1\)/.test(d?.style.transform || '') } });
  t('tutulan taş sallanmaz ve büyümez, yerinde soluk izi kalır', !s1.r && s1.g && s1.o === '0.3' && s1.y && s1.sc, s1); await res('tut');
  await M.move(...await yer('e4'), { steps: 4 }); await M.up(); await w(30);
  t('bırakılan taş hemen oturur, iz kalkar, ses çalar', await ev(() => CH.moves.length === 1 && !document.querySelector('.gh101') && !CHEL[CC.sqIdx('e4')].classList.contains('cgl') && _ses.join() === 'wav;base64,UklGRg=='), await ev(() => [_ses, !!document.querySelector('.gh101')]));
  await cev('d7d5'); const an = await ev(() => { const a = CHEL[CC.sqIdx('d5')].getAnimations().map(x => x.effect.getTiming()); return a.map(x => [x.duration, x.easing]) });
  t('rakibin taşı Lichess hızıyla kayar', an.length === 1 && an[0][0] === 250 && /0\.645/.test(an[0][1]), an); await w(500);
  await ev(() => { _ses.length = 0 }); await dok('e4'); await ev(() => { window._al = CHEL[CC.sqIdx('d5')] }); await dok('d5');
  const al = await ev(() => [_al.isConnected, _al.style.opacity]); await w(400);
  t('alınan taş yarı saydam bekler, sonra gider, tahta doğru', al[0] && al[1] === '0.5' && await ev(() => !_al.isConnected && document.querySelectorAll('#cPcs .pc').length === 31), [al, await ev(() => _ses)]);
  await tut('d2', 'd6', 4); await M.up(); await w(500); t('olmayan hamlede taş geri döner, iz kalmaz', await ev(() => CH.moves.length === 3 && !document.querySelector('.gh101') && CHEL[CC.sqIdx('d2')].style.transform.replace(/ /g, '') === tf(CC.sqIdx('d2')).replace(/ /g, ''))); await res('oyun');

  // menüden Turnuva'ya dönüş
  await ev(() => chMenu()); await w(400); await ev(() => document.querySelector('#overlay [data-act="chps"][data-v="yumusak"]').click()); await ev(() => closeAll()); await w(300);
  t('Turnuvaya dönünce ses ve hareket de döner', await ev(() => c9Snd().move.startsWith('data:') && !document.querySelector('#chPsCss').textContent.includes('.645')));
  await cev('d8d5'); await w(500); await tut('b1', 'h4', 3); let ac = 0; for (let i = 0; i < 20; i++) { ac = Math.max(ac, await ev(() => Math.abs(+((document.querySelector('.pc.drag img')?.style.transform || '').match(/rotate\((-?[\d.]+)/) || [0, 0])[1]))); await w(18) } await M.up();
  t('Turnuvada taş yine sallanır, iz yok', ac > 3 && await ev(() => !document.querySelector('.gh101')), ac);
  t('hata yok', !errors.length, errors.slice(0, 4)); console.log(`${ok}/${ok + bad}`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e); process.exit(2) });
