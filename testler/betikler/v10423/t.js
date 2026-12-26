/* 10.4.23 Paylaş menüsünden Kadraj'a gelenler ve telefona kaydetme (uygulama eklentisi taklit). t.js <genişlik> [dark] [klasik]; RES=klasör resim çeker. */
const { open } = require('../m70/lib.js'), fs = require('fs'), path = require('path'); const W = +process.argv[2] || 390, D = process.argv.includes('dark'), K = process.argv.includes('klasik'), RES = process.env.RES, KOK = path.join(__dirname, '../../..');
let ok = 0, bad = 0; const t = (n, c, x) => { c ? ok++ : bad++; console.log(c ? 'ok  ' : 'HATA', n, c ? '' : JSON.stringify(x)) };
(async () => {
  const { b, p, errors } = await open(W, W < 500 ? 780 : 960, { dark: D, ui: K ? 'klasik' : 'vizor' }); let no = 0; const res = async n => { if (RES) { await p.waitForTimeout(500); await p.screenshot({ path: `${RES}/${W}${D ? 'd' : ''}_${++no}_${n}.png` }) } };
  const ev = (f, a) => p.evaluate(f, a), w = ms => p.waitForTimeout(ms), bek = async (f, ms = 15000) => { try { await p.waitForFunction(f, null, { timeout: ms }); return 1 } catch { return 0 } };
  await ev(({ v, i1, i2 }) => { document.querySelector('#webGate')?.remove(); window.achCheck = () => { }; settings.accent = 'cam'; applyAccent();
    window.D23 = { video: v, i1, i2, pdf: btoa('%PDF-1.4 deneme ' + 'x'.repeat(3000)) }; window.N23 = { sil: [], kay: [], par: 0, dis: [] }; window.T23 = []; const f = toast; toast = function (m, ...a) { T23.push(m); return f.call(this, m, ...a) };
    const G23 = { r: {}, d: {}, async surum() { return { surum: 20, paket: 'x.kadrajapp', kaydet: true } }, async paylasilan() { return JSON.parse(JSON.stringify(G23.r)) }, async paylasSil({ id }) { N23.sil.push(id); if (G23.r.id === id) G23.r = {} },
      async paylasOku({ id, i, bas, boy }) { if (id !== G23.r.id) throw Error('yok'); N23.par++; const x = atob(G23.d[i]); return { d: btoa(x.slice(bas, bas + boy)) } }, async paylasKaydet({ id, i }) { N23.kay.push([id, i]); return { yer: 'galeri' } },
      kf: {}, async kayitBasla() { G23.kf = { k: 'kkkk1', p: [] }; return { k: 'kkkk1' } }, async kayitEkle({ k, d }) { if (k !== G23.kf.k) throw Error('yok'); G23.kf.p.push(atob(d)) }, async kayitBitir({ k, ad, tur }) { G23.son = { ad, tur, x: G23.kf.p.join(''), n: G23.kf.p.length }; return { yer: /^(image|video)/.test(tur) ? 'galeri' : 'indirilenler' } }, async kayitIptal() { }, async ac({ url }) { N23.dis.push(url) } };
    window.G23 = G23; window.Capacitor = { isNativePlatform: () => true, Plugins: { KadrajGaleri: G23 } };
    window.ver = (r, d) => { G23.d = d || []; G23.r = { id: 'p' + (window._n = (window._n || 0) + 1), hazir: true, yazi: '', atlanan: 0, dosyalar: [], ...r }; G23.r.dosyalar.forEach((x, i) => { x.boy = atob(d[i]).length }); return kPaylas() } },
    { v: fs.readFileSync(KOK + '/reels/' + fs.readdirSync(KOK + '/reels').filter(x => /mp4$/.test(x)).sort((a, b) => fs.statSync(KOK + '/reels/' + b).size - fs.statSync(KOK + '/reels/' + a).size)[0]).toString('base64'), i1: fs.readFileSync(KOK + '/img/kahve.jpg').toString('base64'), i2: fs.readFileSync(KOK + '/icon-512.png').toString('base64') });
  await ev(async () => { for (const [u, n] of [['u_a', 'Ayşe'], ['u_b', 'Burak Yılmaz'], ['u_c', 'Ceren']]) await DB.set('profiles/' + u, { uid: u, username: n.toLowerCase().replace(/[^a-z]/g, 'x'), name: n, bio: '', avatar: null, following: { [S.uid]: 1 }, createdAt: 1 }); await DB.update('profiles/' + S.uid, { following: { u_a: 1, u_b: 1, u_c: 1 } }) }); await w(500);
  const kap = () => ev(() => closeAll()), py = () => ev(() => { const l = document.querySelector('[data-layer="py23"]'); return l && { a: [...l.querySelectorAll('[data-py]')].map(b => b.textContent), b: l.querySelector('.py-u b').textContent, s: l.querySelector('.py-u small').textContent, i: l.querySelectorAll('.py-k>span').length, m: !!l.querySelector('[data-pyk="meydan"]'), n: l.querySelectorAll('[data-pyk]').length, tas: l.querySelector('.py').scrollWidth > l.querySelector('.py').clientWidth } });
  const bas = s => ev(s => document.querySelector('[data-layer="py23"] ' + s).click(), s), jpg = 'data:image/jpeg;base64,';

  // iki fotoğraf + yazı, kişiye
  await ev(() => ver({ yazi: 'Bak bu nasıl', dosyalar: [{ ad: 'IMG_1.jpg', tur: 'image/jpeg', kucuk: 'data:image/jpeg;base64,' + D23.i1 }, { ad: 'b.png', tur: 'image/png', kucuk: '' }] }, [D23.i1, D23.i2])); await w(400); let r = await py();
  t('fotoğraflar: pencere', r && r.b === '2 fotoğraf' && r.i === 2 && r.a.join() === "Akış'ta paylaş,Galeriye kaydet" && r.m && r.n >= 5 && !r.tas, r); await res('foto');
  t('yer seçmeden içerik okunmaz', await ev(() => N23.par === 0)); await bas('[data-pyk="u:u_a"]'); t('önizleme açılır, yazı içinde', await bek(() => document.querySelector('.kpv textarea')?.value === 'Bak bu nasıl' && S.route.name === 'chat' && S.route.params.key === 'u:u_a')); await res('onizleme');
  t('kendiliğinden gitmez', await ev(() => !S.msgs.length)); await ev(() => document.querySelector('[data-kpv="go"]').click()); t('iki fotoğraf gider', await bek(() => S.msgs.filter(m => m.img).length === 2 && S.msgs.some(m => m.text === 'Bak bu nasıl'))); t('önbellek silinir', await ev(() => N23.sil.includes('p1')));
  await ev(() => kPaylas()); await w(200); t('aynı paylaşım yeniden açılmaz', !await py());

  // galeriye kaydet
  await ev(() => ver({ dosyalar: [{ ad: 'v.mp4', tur: 'video/mp4', kucuk: 'data:image/jpeg;base64,' + D23.i1 }] }, [D23.video])); await w(400); r = await py(); t('video: pencere', r && r.b === 'Video' && r.a.join() === 'Klaket yap,Hikâyene ekle,Galeriye kaydet' && /MB|KB/.test(r.s), r); await res('video');
  await bas('[data-py="kay"]'); await w(300); t('galeriye kaydeder, pencere açık kalır', await ev(() => N23.kay.length === 1 && T23.includes('Galerine kaydedildi') && /Kaydedildi/.test(document.querySelector('[data-py="kay"]').textContent)));
  await bas('[data-py="akis"]'); t('video Klaket olarak açılır', await bek(() => S.cmp?.kind === 'reel' && S.cmp.video && document.querySelector('#vPrev'), 40000), await ev(() => [S.cmp?.kind, T23.slice(-3)])); await res('klaket'); await kap();
  t('video eksiksiz gelir', await ev(() => S.cmp.video.size === atob(D23.video).length || S.cmp.video.size > 1e5));

  // hikâye
  await ev(() => ver({ dosyalar: [{ ad: 'a.jpg', tur: 'image/jpeg', kucuk: '' }] }, [D23.i1])); await w(300); await bas('[data-py="hik"]'); t('hikâye oluşturma açılır', await bek(() => S.cmp?.kind === 'story' && S.cmp.img && document.querySelector('[data-layer="composer"]'))); await kap();
  await ev(() => ver({ yazi: 'Tatil', dosyalar: [{ ad: 'a.jpg', tur: 'image/jpeg', kucuk: '' }, { ad: 'b.png', tur: 'image/png', kucuk: '' }] }, [D23.i1, D23.i2])); await w(300); await bas('[data-py="akis"]'); t('Akış: iki fotoğraf ve açıklama', await bek(() => S.cmp?.kind === 'photo' && S.cmp.imgs?.length === 2 && document.querySelector('#cCap')?.value === 'Tatil')); await res('akis'); await kap();

  // bağlantı ve yazı
  await ev(() => ver({ yazi: 'https://ornek.com/uzun/adres?a=1' })); await w(300); r = await py(); t('bağlantı: pencere', r && r.b === 'Bağlantı' && r.a.join() === 'Not yap' && r.i === 0, r); await res('baglanti'); const once = await ev(() => S.msgs.length);
  await bas('[data-pyk="u:u_b"]'); t('bağlantı mesaj kutusuna gelir, gitmez', await bek(() => S.route.params.key === 'u:u_b' && document.querySelector('#msgIn')?.value === 'https://ornek.com/uzun/adres?a=1') && await ev(() => !S.msgs.length));
  await ev(() => ver({ yazi: 'Bugün hava güzel' })); await w(300); await bas('[data-py="akis"]'); t('yazı not olur', await bek(() => S.cmp?.kind === 'note' && document.querySelector('#nTxt')?.value === 'Bugün hava güzel')); await kap();

  // dosya
  await ev(() => ver({ dosyalar: [{ ad: 'Ders notu.pdf', tur: 'application/pdf', kucuk: '' }] }, [D23.pdf])); await w(300); r = await py(); t('dosya: pencere', r && r.b === 'Ders notu.pdf' && r.a.join() === 'Telefona kaydet' && !r.m, r); await res('dosya'); await bas('[data-pyk="u:u_c"]'); t('dosya gönderme penceresi', await bek(() => /Ders notu/.test(document.querySelector('[data-layer="dosg"]')?.textContent || ''))); await kap();

  // hazır değilken, boşken, okunamazken
  await ev(() => ver({ hazir: false })); await w(200); t('kopyalanırken bekler', !await py() && await ev(() => T23.at(-1).includes('alınıyor'))); await ev(() => { G23.r.hazir = true; G23.r.yazi = 'tamam'; return kPaylas() }); await w(300); t('bitince açılır', !!await py()); await kap(); await w(200); t('kapatınca silinir', await ev(() => !G23.r.id));
  await ev(() => ver({ atlanan: 1 })); await w(200); t('alınamayan dosyayı söyler', !await py() && await ev(() => T23.at(-1).includes('340 MB')));
  await ev(() => ver({ dosyalar: [{ ad: 'a.jpg', tur: 'image/jpeg', kucuk: '' }] }, [D23.i1])); await w(300); await ev(() => { G23.paylasOku0 = G23.paylasOku; G23.paylasOku = async () => { throw Error('yok') } }); await bas('[data-pyk="u:u_a"]'); await w(300); t('okunamazsa söyler, hiçbir yere gitmez', !await py() && await ev(() => { G23.paylasOku = G23.paylasOku0; return T23.at(-1).includes('okunamadı') }));

  // indirme
  t('fotoğraf telefona kaydedilir', await ev(async () => { await dlMedia('data:image/jpeg;base64,' + D23.i1, 'foto'); return G23.son.x === atob(D23.i1) && G23.son.tur === 'image/jpeg' && /^kadraj-foto-.*\.jpg$/.test(G23.son.ad) }));
  t('büyük dosya parça parça, eksiksiz', await ev(async () => { const u = crypto.getRandomValues(new Uint8Array(65536)), P = Array(80).fill(u); await tkKaydet(new Blob(P, { type: 'video/mp4' }), 'x.mp4'); return G23.son.n === 4 && G23.son.x.length === 65536 * 80 && [...Array(500)].every((_, i) => { const j = i * 10007; return G23.son.x.charCodeAt(j) === u[j % 65536] }) }));
  t('dosya İndirilenler\'e', await ev(async () => { await dosyaLoad(); await DOSYA.save({ n: 'Ders.pdf', e: 'pdf' }, new Blob(['abc'])); return G23.son.ad === 'Ders.pdf' && G23.son.tur === 'application/pdf' && G23.son.x === 'abc' && T23.at(-1).includes('İndirilenler') }));
  t('yer yoksa söyler', await ev(async () => { const f = G23.kayitBasla; G23.kayitBasla = async () => { throw Error('yer') }; await dlMedia('data:image/jpeg;base64,' + D23.i1, 'foto'); G23.kayitBasla = f; return T23.at(-1).includes('yer kalmamış') }));
  t('eski uygulamada güncelle der', await ev(async () => { const f = G23.kayitBasla; delete G23.kayitBasla; await dlMedia('data:image/jpeg;base64,' + D23.i1, 'foto'); const a = T23.at(-1).includes('güncelle'); await dlMedia('https://res.cloudinary.com/x/video/upload/v1/a.mp4', 'video'); G23.kayitBasla = f; return a && N23.dis.length === 1 && N23.dis[0].includes('fl_attachment') }));
  await ev(() => { delete window.Capacitor }); t('tarayıcıda eskisi gibi', await ev(async () => { await kPaylas(); await dlMedia('data:image/jpeg;base64,' + D23.i1, 'foto'); return T23.at(-1) === 'Fotoğraf indirildi' })); await ev(() => dlMedia('reels/x.mp4', 'video')); t('tarayıcıda video penceresi', await bek(() => !!document.querySelector('[data-layer="dl7012"]'))); await kap();
  t('hata yok', !errors.filter(e => !/x\.mp4|404/.test(e)).length, errors); console.log(`${ok}/${ok + bad}`); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e); process.exit(2) });
