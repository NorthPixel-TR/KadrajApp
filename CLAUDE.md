# Kadraj: kod haritası (3.9 haritası + 9.x sürüm notları aşağıda; 4.0–8.9 notları NOTLAR.md)

Bu dosya, `index.html` okunarak çıkarılmış ayrıntılı bir haritadır. Yeni bir oturumda önce bunu oku, sonra gerekli fonksiyonu `grep` ile bul (satır numaraları değişir, isimlerle ara).

## Çalışma kuralları (sahibinden)
- **Görünen sürüm = iç sürüm − 3** (7.1.7, sahibinin isteği: "8.0'ı 5.0 yap, 3 sürüm silinecek, 3.0 0.0 olacak"). Kodda iç numara sürer: `APP_V` (70107), `APP_VER_RAW` ("7.1.7"), `VER_NAMES` anahtarları, kayıt mesajları ("7.1.7: …", arşiv bunları okur) ve `meta/_surum`. Ekranda `VER_OFF`=3: `APP_VER`/`APP_FULL` = `verShow(APP_VER_RAW)` ("4.1.7"), `verStr` de 3 çıkarır, arşiv etiketleri `verShow`. Sürüm artırırken `APP_V` ve `APP_VER_RAW` (+ index.html'deki üç yer) değişir. İç 8.0 (`APP_V` 80000) ekranda **4.4** (sahibinin isteği, 14 Aralık 2026: "4.36'dan sonra 4.4"): `verShow` 8.x → `4.(ara+4)`, yani 8.1 = 4.5. Sahibine sürümü söylerken görünen numarayı söyle.
- **Yeni oyun yok (sahibi 14 Aralık 2026: "çok fazla oyun ekliyorsun, kimse oynamaz"):** yeni oyun ya da mevcut oyunlara yeni rol/kip ekleme; güncellemeler her gün kullanılan yerlere (sohbet, Akış, hikâye, profil, Klaket, bildirim, hız).
- **Test (sahibinin kuralı, 11 Kasım 2026):** yalnızca son güncellemenin kendi testini yaz ve çalıştır; hepsi.sh ve eski testler çalıştırılmaz ("çok test yapıyorsun, hata olursa söylerim"). Güncellemeler büyük ve yaratıcı olsun ("okuldan gelince şaşırt"); 31 Mart 2027 Zirve'ye kadar her şey kendi kendine çalışır durumda kalsın (sahibinin aboneliği bitebilir).
- Küçük ve hedefli değişiklik yap. **Yedek `xxxOld` kopyası bırakma** (5.2.4'te sahibiyle kararlaştırıldı): bir fonksiyon değişecekse yerine doğrudan yenisini yaz; eski hal GitHub geçmişinde ve yönetici panelindeki Sürüm arşivinde durur. Mevcut sarmalama zincirlerini (`…Base`/`…Old`) toptan sökme; dokunduğun fonksiyonu o sırada tek parça hale getir. Yayınlamadan önce testleri (scratchpad betikleri, sohbet için `scratchpad/c60chat/meas.js`) çalıştır.
- **6.4.7'den beri JS `app.js`'te, 6.4.8'den beri CSS `app.css`'te** (index.html ~3 KB: head, `kEarly`, HTML iskeleti, `<link rel="stylesheet" href="app.css?v=APP_V">` ve `<script src="app.js?v=APP_V">`). Fonksiyonları `app.js`'te, CSS bölgelerini (`/*@css:..{*/`) `app.css`'te ara ve düzenle. Sürüm artırırken dört yer: `app.js`'te `APP_V`/`APP_VER`, index.html'de `<meta name="kadraj-version">`, `app.css?v=` ve `app.js?v=`.
- Sürüm numarası ana.ara.yama: hata düzeltme ya da küçük ekleme → yama artar (4.1.0 → 4.1.1); büyük güncelleme → ara artar (4.1.x → 4.2.0). Her değişiklikte `APP_V` (ana*10000+ara*100+yama), `APP_VER` ve `<meta name="kadraj-version">` birlikte güncellenir. "İki sürüm geride" engeli yalnızca ara sürüm farkıyla çalışır; Neler yeni yalnızca ara/ana sürümde otomatik açılır. 6.0'dan beri `WN_ITEMS` yalnızca şu anki ara sürümün maddelerini taşır (her maddede `v:` o sürümün APP_V'si, `showWhatsNew` `verLvl` ile süzer); yeni ara sürümde eski maddeleri sil, yenilerini yaz (sahibi eski sürümlerin maddelerini görmek istemiyor).
- Dosya adı `index.html` kalmalı. 5.8.0'dan beri Kadraj tek dosya değil: `index.html` + `cephe.js` + `cephe/` + `img/` + `reels/` (hepsi GitHub'da). Büyük yeni özellikleri `index.html`'e değil, ilk kullanımda yüklenen ayrı dosyaya yaz (örnek: Cephe).
- 5.7.4'ten beri `const ASSETS={}` boş: Kadraj galerisinin 10 fotoğrafı ve Rota'nın örnek Klaketleri (video + kapak) `img/` ve `reels/` klasörlerinde ayrı dosyalar. Kodun içine yeniden base64 resim/video gömme; yeni hazır dosya gerekirse bu klasörlere koy.
- Yayın: GitHub Pages, `main` dalı. https://northpixel-tr.github.io/KadrajApp/ (depo NorthPixel-TR/KadrajApp)
- Arayüz metinleri Türkçe. Emoji yok; ikonlar SVG.

## Yol haritası (sahibinin 9 Kasım 2026 isteği; sırayla yap, her parçadan sonra yayınla)
Sahibi: "sık sık yükle", "hiçbir şeyi atlama", "kendi kafandan büyük şeyler ekle". Sürüm numarası geri gitmez (5.0'a dönülmez): küçük parçalar 7.0.x yaması, birkaç parça birikince ara sürüm (7.1, 7.2… dağ adlarıyla: Uludağ, Erciyes, Kaçkar, Ağrı; "Zirve" 31 Mart 2027'ye ayrılı) + WN_ITEMS.
- [x] Cephe: asker yavaş artsın (3 milyona zor ulaşsın), direksiz bayraklar, önünde asker sayısı, arkada yerde yedek bayrakları, daha az kasma (7.0.26)
- [x] 4 oyun: Okey (4 kişilik), Dörtrenk (UNO benzeri özgün), Pişti, Amiral Battı (`masa.js`, 7.0.27)
- [x] Clawd geri geldi: sakin hali (`clawd.js`, 7.0.28); 7.1.19'da odası. **7.5.0'da sahibinin isteğiyle gezen maskot tamamen kaldırıldı** (clawd.js silindi); Clawd yalnızca oyunlarda (satranç, Koşu, Yarışma, Çanta). İleride: Klaket rafı (patlamış mısır), yorumlarda dans, köprüyle sohbet geçmişi
- [x] İstiklal Marşı töreni (`marsi.js`, 7.0.29; 7.1.4: ses dosyası yoksa telefonun Türkçe sesiyle okunur, arkada cihazda üretilen marş müziği)
- [x] Yeni Kadraj logosu ve simgesi (K + turuncu piksel, siyah simge; 7.0.30). Eksik: yeni APK (uygulama simgesi), tanıtım görselleri
- [x] Arayüz yenilendi: nötr zemin, çivit vurgu, Plus Jakarta Sans, turuncu pikselli alt menü (7.1.0 Uludağ). Kalan: `tanitim/` görselleri ve `tanitim.html` eski görünümde; sayfa sayfa ince ayar (sohbet, profil, Klaket, oluştur) sürdürülebilir
- [x] Gelişmiş satranç: 60 yeni doğrulanmış bulmaca (84) ve Analiz tahtası (`analiz.js`, 7.1.1). İleride: açılış ağacı, oyun içinde ipucu
- [x] Optimizasyon ve temizlik: ölü CSS silindi, CLAUDE.md küçüldü (NOTLAR.md), `hepsi.sh` (7.1.3). İleride: yönetici panelini ayrı dosyaya taşımak, sarmalama zincirlerini kısaltmak
- [x] NorthPixel özel sayfası: animasyonlu kuzey yıldızı, ürünler, kurucu, Kadraj'ın yolu; logo çivit + turuncu (7.1.5)
- [x] Okey/Dörtrenk arkadaşlarla çevrim içi (games/ms-<KOD>, kural değişikliği yok; Dörtrenk 7.1.8, Okey 7.1.11)
- [x] Büyük hata avı: crawl + oyunların maymun testi `hunt/oyun.js` (7.1.12, sorun çıkmadı)
- [x] Yeni logo 3: üçte bir kuralı ızgarasında k + turuncu odak noktası, otomatik odak açılışı, yeni simge ve APK (7.1.10)
**11 Kasım: sahibi "6 saatlik çalışmalarda büyük yenilikler ekle" dedi.** Yukarıdakiler bitince sırayla (her biri ayrı dosya ya da bölge, kural değişikliği yok, testli):
- [x] (7.1.12) Canlı Bilgi Yarışması: oda kodu (`games/qz-<KOD>`, masa.js çevrim içi kalıbı), kurucu soru sorar, herkes 10 sn'de cevaplar, puan tablosu; sorular `GQ_LIST` + yeni Türkçe genel kültür soruları
- [x] (7.1.17) Ortak albüm: grupta "Albüm" sekmesi, üyeler aynı albüme fotoğraf ekler (grup mesajı `alb` alanıyla; yeni koleksiyon yok)
- [x] (7.2.0) Başarımlar ve rozet vitrini (28 piksel rozet, `profiles.ach`)
- [x] (11-12 Kasım gecesi, 7.2.1-7.2.7) Profil temaları, Çiz Bil, Haftalık meydan okuma, Clawd Koşu, Kadraj yolculuğun, Sohbet efektleri. Sıradaki fikirler: Clawd'a Klaket rafı (patlamış mısır), sohbette ortak çalma listesi, Çiz Bil'e Rota'ya karşı kip
- [x] (7.2.9) Anı defteri (profil ziyaretçi defteri)
- [x] (7.2.10) Piksel Duvarı (haftalık ortak piksel tuvali)
- [x] (7.2.11) Günün Kelimesi (herkese aynı günlük 5 harfli kelime)
- [x] (7.3.0 Kaçkar) Okul Çantası (ders programı, ödevler, sınavlar, Clawd'la odak)
- [x] (7.2.8) Tanıtım sayfası (`tanitim.html` + `tanitim/`) yeni görünüm ve yeni logoyla yeniden
- [x] (7.6.0 Palandöken) Vampir Köylü: gizli rollü köy oyunu (`koy.js`), 4-10 kişi, botlar, sohbet daveti. Sıradaki fikirler: Vampir Köylü'ye yeni roller (Avcı, Âşıklar), sohbette ortak çalma listesi, Çiz Bil'e Rota'ya karşı kip
- [x] (7.9.0 Munzur) Sohbette ortak çalma listesi
- [x] (8.7.0 Kızıldağ) Oluştur › Kolaj (2-4 fotoğraf, hazır düzenler, gönderi/kare/hikâye)
- [x] (8.8.0 Tahtalı) Dilek kavanozu: arkadaşların kavanozuna yeni yıl dileği, 1 Ocak 2027 00:00'da açılır
- [x] (8.9.0 Spil) Sohbette Planlar (geri sayım, Geliyorum/Gelemem, hatırlatma)
- [ ] (sahibi 11 Kasım: "sonra") Haftalık Kadraj Ödülleri: pazar akşamı Akış'ta kart (haftanın en çok beğenilen paylaşımı, en uzun seri, en çok oynanan oyun), yalnızca zaten yüklü veriden
- [x] (7.6.1-7.6.4 + köprü düzeltmesi 13 Aralık) Uygulama kapalıyken bildirim: `google-services.json`, Cloudflare `FCM_SA`, APK 11
- [x] (7.8.0 Cilo) Vampir Köylü'ye yeni roller: Avcı ve Muhtar (Âşıklar ileride)
- [x] (7.7.0 Süphan) Kadraj Yıllığı: arkadaşlara 12 olumlu ünvan + yıllık notu, 31 Mart 2027 Zirve'de açılır (`yillik.js`)

## Kod eleştirisi (10 Kasım 2026, sahibi "eleştir, kaydet" dedi; sonraki oturumlar buna göre temizlesin)
- **Sarmalama zinciri çok uzun:** (7.1.18 kısmen çözüldü: plusMenu, profMenu, postMenu ve mnAfterRender'ın 20 sarmalayıcısı `kAfter("ad",function(sonuç,...arg){…})` listelerine çevrildi; yeni "sonra şunu da yap" eklemelerinde `kAfter` kullan. Kalanlar: render, renderMsgs, renderTop, drawComposer, chatList (sonucu değiştiren sarmalayıcılar; elle ve testle yapılmalı).) `render`, `vSettings`, `renderDock`, `sendMessage`, `renderMsgs`, `msgMenu`, `activateReel` gibi fonksiyonlar 5-15 kez `{const f=x;x=function(){…f()…}}` ile sarılmış. Hata ayıklamak zor, sıra bağımlı, her çizimde gereksiz iş. Hedef: dokunulan fonksiyonu tek parçaya indirmek (bölge bölge, testlerle).
- **app.js ~1,6 MB tek dosya, app.css ~440 KB:** çoğu bölge (Cephe dışı oyunlar, yönetici paneli, Kurgu yükleyicisi hariç) her açılışta derleniyor. Yönetici paneli (50ADM…70, 7018, 7024, 7029 bölümleri), satranç (ChessCore hariç arayüz), Zirve, özel günler ayrı dosyaya taşınabilir.
- **CSS katman katman üst üste:** (7.1.18: aynı seçicinin sonra gelen kuralının ezdiği 107 bildirim ve 22 boş kural silindi; `testler/betikler/cssdiff/` iki kopyada 16 sayfanın bütün öğelerinin hesaplanmış stilini karşılaştırır, fark 0. Daha büyük kazanç farklı seçicilerle ezilen kurallarda, el işi.) aynı seçici 50UI, 60UI, 70UI, 71UI'da yeniden yazılmış; eski kurallar ölü ama duruyor. `!important` ve `:root[data-ui]` özgüllük yarışı var. Eski Vizör cam kuralları (backdrop-filter kapalıyken) temizlenebilir.
- **Ölü/yarı ölü kod:** (7.1.18 taraması: üst düzeyde kullanılmayan ad yok; eski `yt:` müzik kodu 6.4.11'de zaten gitmiş; kadraj-test.js Yönetici › Test raporu için duruyor.) eski müzik (`yt:`, Kadraj Müzik), Bağlantıyla Klaket kalıntıları, Test botu ve kadraj-test.js (panelde yok), eski `…Base`/`…Old` adları, Orbit sonrası `yedek/` belgeleri, tanitim.html (eski görünüm). `scratchpad/dead/dead2.mjs` ile yeniden tara.
- **Test dağınık:** (7.1.3 çözüldü: `bash testler/betikler/hepsi.sh [hizli]`)
- **Güvenlik/veri:** (sahibi "Firebase sonra" dedi; kural değişikliği onunla birlikte.) süzmelerin çoğu istemcide (gizli kullanıcı, yakın arkadaş, çocuk modu); Firestore kuralları zorlamıyor. `admin/*` herkese okunur (anahtarlar: Pexels, YouTube, GIPHY). Kural tarafı güçlendirilebilir (sahibinin yayınlaması gerekir).
- **Firebase okuma:** presence 90 sn, posts dilimi 30; 7+ kişide yine artıyor. İleride: presence'ı tek belgede toplamak.
- **Sürüm notları:** (7.1.3 çözüldü: 4.0–6.9 `NOTLAR.md`)

## Dosyalar
- `index.html` (~3 KB iskelet), `app.js` (~1,6 MB, bütün JS), `app.css` (~435 KB). Saf JS, kütüphane yok, `"use strict"`. İlk kullanımda yüklenen dosyalar: cephe.js, masa.js, pusula.js, marsi.js, analiz.js, kurgu.js, satranc4.js, oyunlar.js, acil.js, kadraj-test.js.
- `img/*.jpg` (Kadraj galerisi, `GALLERY`) ve `reels/*.mp4|jpg` (Rota'nın örnek Klaketleri, `BOT_POSTS`): uygulamanın hazır dosyaları; yollar (`img/kahve.jpg`) Firestore'daki eski paylaşımlarda da geçer, adlarını değiştirme.
- `cephe.js`, `cephe/*.png` (haritalar), `cephe/*.u.png` (ülke sınırları, 5.9.1) ve `cephe/*.jpg` (menü resimleri): Cephe piksel savaşı oyunu (5.8.0, 5.9.0'da baştan yazıldı). Ayrıntı en alttaki 5.9.0 notunda.
- `sw.js`: Service worker. Önce ağdan çeker, ağ yoksa önbellekten açar (önbellek adı `kadraj-v44`; `kadraj-open` önbelleği bildirim hedefini taşır). Önce ağ denendiği için sürüm değişince önbellek adını değiştirmek zorunlu değil.
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png` ve `icon-maskable-512.png`: PWA dosyaları. 4.4.2'den beri simge: 7.1.2'den beri siyah zemin, köşeli parantez + ok = K, turuncu kare (`<link rel=icon>` `?v=` ile önbellek kırılır).

## index.html yapısı (yukarıdan aşağı)
1. **CSS**: Renkler `:root` değişkenlerinde (`--bg`, `--surface`, `--surface-2`, `--line`, `--fg`, `--muted`, `--accent` (7.1'den beri çivit #4F46E5), `--accent-ink`, `--accent-soft`, `--sun`, `--heart`, `--ok`). Koyu tema üç yerde tanımlı: `prefers-color-scheme`, `[data-theme]` ve `[data-app-theme]`. Yazı tipi 7.1'den beri Plus Jakarta Sans (`fonts/`), mono JetBrains Mono. Yazı boyutu `--scale` ile ayarlanır. Bölümler: dok, kartlar, ızgara (`.tile`), sohbet (`.msgs`, `.mrow`, `.msg`, `.react`, `.rxpick`, `.wpgrid`), profil, reels, katmanlar (`.sheet`, `.dialog`, `.full`), oluştur, hikâye (`.sv`), ayarlar, arama (`.call`), satranç (`.chess`, `.cboard`, `.pc`...), Rota yüzü (`.rbot`), yönetici (`.adm-*`). Animasyon anahtarları: `enter` (sayfa geçişi, `main.enter`), `msgin`, `toastin`, `dockpop`, `burst`, `up`, `fade`, `cpop`, `cfall` (konfeti). `prefers-reduced-motion` tüm animasyonları kapatır.
2. **HTML iskeleti**: `.shell#shell` içinde `header#top`, `main#main` ve `.dock#dock` var; bunların dışında `#overlay` ve `#toasts` bulunur. Açılışta `main` içinde `.splash` (kelime işareti, spinner ve `#splashMsg`) görünür. **Animasyonlu giriş ekranı için başlangıç noktası burası ve `boot()`.**
3. **JS**: Sırayla yardımcılar, ikonlar, avatarlar, ASSETS, botlar, durum, veri katmanları, Firebase, profil yardımcıları, sohbet, çizim, olaylar, katmanlar, oluştur, video, müzik, giriş, abonelikler, mesaj ve arama, gruplar, satranç, çocuk modu, yönetici, Rota, Firebase hesapları ve açılış.

## Yardımcılar
- `$`, `$$` (querySelector), `esc` (HTML kaçış, şablonlarda **her zaman** kullan), `rid()`, `clone`, `now()`, `H` (1 saat ms), `fmt`, `short`, `ago(t)`.
- `LS.get/set/del` (localStorage JSON, try/catch'li; `set` false dönebilir) ve `SS` (sessionStorage).
- `hash32`, `sha`, `richText` (#etiket ve @bahsetme), `vib(ms)`.
- İkonlar: `IP` nesnesi (ad → SVG path), `I(ad)` → `<svg class="i">`. Yeni ikon için `IP`'ye satır ekle. Mevcut adlar: home search add reels pin heart comment send chat bookmark gear back close more moon sun auto image camera check spark vol mute lock logout trash edit grid music bell users info play link key pen type poll globe hand paste undo eraser film eye reply phone video camoff mic micoff flip hangup pause copy knight rotate bulb flag trophy prev next. Marka işareti için `VF` kullanılır.
- `ROTA_AV`, `MEYDAN_AV`, `initialsAv(ad, tohum)` (baş harfli SVG avatar), `PALETTE`, `NOTE_BG` (6 degrade), `GALLERY` (10 hazır foto).
- `R(yol)` / `RV(yol)`: eskiden ASSETS'ten data/blob URL üretirdi; 5.7.4'ten beri ASSETS boş olduğu için yolu olduğu gibi döndürür (dosya aynı siteden gelir).

## Durum ve ayarlar
- `S` globaldir. Önemli alanlar: `mode` ("local" ya da "cloud"), `uid`, `authed`, `guest`, `admin`, `profiles`, `posts`, `meta`, `stories`, `chats`, `botchats`, `saved`, `hidden`, `meydan`, `online` (Set), `typing`, `route` ({name, params}), `stack`, `feedSeg`, `msgs` (açık sohbetin mesajları), `games`, `adm` (admin koleksiyonu), `caps` (`room`, `sample` = yapay zekâ), `replyTo`, `cmp` (oluştur taslağı).
- `settings` localStorage'da `kadraj_settings` altında durur ve `saveSettings()` ile kaydedilir. Alanlar: `theme`, `autoplay`, `notify`, `scale`, `chessLevel`, `chessColor`, `board`, `chessSound`, `evalBar` ve `wp` (3.9 duvar kağıdı).
- Diğer LS anahtarları: `kadraj_session`, `kadraj_accounts` (yerel mod), `kadraj_db` (LocalDB), `kadraj_seen` (görülen hikâyeler), `kadraj_act_<uid>`, `kadraj_meydan_<uid>`, `kadraj_admin_<uid>`, `kadraj_chess_<mode>_<uid>`, `kadraj_cg_rated`, `kadraj_ann_seen`, `kadraj_inst_hide`, `kadraj_installed`, `kadraj_fb_cfg`, `kadraj_fb_remember`, `kadraj_demo`, `kadraj_muted`, `kadraj_childinv_seen_<uid>` ve `kadraj_wp_<key>` (duvar kağıdı fotoğrafı).

## Veri katmanı
- `DB` aynı arayüzü sunar: `get(path)`, `set(path, obj)`, `update(path, obj)`, `del(path)`, `watchCol(col, cb, {where, orderBy, limit, onError})` ve `watchDoc(path, cb)`.
  - `LocalDB`: localStorage `kadraj_db` üstünde çalışır. `update` iç içe birleştirir, diziler üzerine yazılır. Belge yoksa `update` hata fırlatır.
  - `FirebaseDB()`: `update` iç içe nesneleri `FieldPath`'e düzleştirir (diziler yaprak sayılır). Kısmi güncelleme için `{a:{[uid]:v}}` biçimini kullan.
  - `CloudDB` eski ve kullanılmıyor.
- `write(fn, {quiet})`: Yazmaları sarar, hatada Türkçe toast gösterir ve true/false döner. **Yazmaları bununla yap.**
- `guard()`: Misafir, susturulmuş ya da yazma izni olmayan kullanıcıyı engeller. Kullanıcı eylemlerinin başında çağrılır.
- Firebase: `EMBED_CFG` gömülü (proje `kadraj-6f1e0`), SDK 10.12.2. `loadFirebase()` ile yüklenir ve `FB={app,auth,db,A,F}` olur.
- Çevrimiçi durum: `FsRoom()` (`presence` koleksiyonu, 90 sn kalp atışı (6.8.7'den beri; önce 40 sn), `pokes` ile dürtme). `wireRoom()`, `S.online` ve `S.typing` değerlerini doldurur.

### Firestore koleksiyonları ve alanlar
- `profiles/{uid}`: `uid`, `username`, `name`, `bio`, `avatar`, `following:{uid:at|0}`, `botFollowers`, `private`, `createdAt`, `note:{text,at}` (24 saatlik not), `chess:{r,w,l,d,g}`, `child` ve `pins:[postId]` (3.9, en fazla 3).
- `posts/{id}`: `uid`, `at`, `kind` (photo, note, poll ya da reel), `caption`, `loc`, `src` veya `img`, `css`, `ar`, `exif`, `text`, `bg`, `question`, `options`, `video` (`chunk:<vid>:<n>`), `poster`, `slides`, `fx`, `music`.
- `meta/{postId}`: `likes:{uid:at}`, `comments:{cid:{uid,text,at,likes}}`, `votes:{uid:i}`. Yazma `setMeta(id, patch)` ile yapılır.
- `stories/{id}`: `uid`, `at`, `img`, `views:{uid:at}`.
- `vchunks/{vid-i}`: `{d}`, video parçası (`storeVideo` ve `resolveVideo`).
- `chats/{cid}`: `members`, `last:{text,from,at}`, `updatedAt`, `reads:{uid:at}`. Gruplarda ek olarak `group`, `name`, `photo`, `createdBy` bulunur. `cid`: DM için `dm-…` (`cidFor`), grup için `gr-…`, ortak sohbet için `meydan`.
- `chats/{cid}/msgs/{mid}`: `from`, `at`, `text`, `img`, `audio`+`dur`, `post`, `game`, `call`, `reply:{mid,from,text}`, `edited`, `del`, `likes:{uid:at|0}` ve `reacts:{uid:tür|""}` (3.9).
- `presence/{uid}`, `pokes`, `calls/{id}` (+ `cands`), `games/{gid}`.
- `admin/{duyuru|ban|mute|pin|verified|bakim|log|childinv}`: Yalnızca yönetici yazar. `bots/{key}` ve `reports/{id}` de var.
- `data/users/{uid}/{saved|hidden|secret|bot-<key>}`: Kişiye özel belgeler.
- Kurallar `rulesText(ids)` ile üretilir. Kurallarda `yonetici()` fonksiyonu sahibin uid'ini kontrol eder. 6.8.19'dan beri chats ve msgs yalnızca o sohbetin üyelerine (`members`) açık; Meydan herkese, yönetici her yere.

## Yönlendirme ve çizim
- `go(name, params)`, `back()` ve `tab(name)` kullanılır. Tarayıcı geri tuşu `navPush`/`popstate` ile tek adım geri gider (önce katman kapanır).
- `render(full)`: `S.route.name` değerine göre `vFeed`, `vExplore`, `vReels`, `vProfile`, `vPost`, `vActivity`, `vChats`, `vChat`, `vSettings`, `vEdit`, `vPeople`, `vInvite`, `vChess`, `vAdmin` ya da `vChessGame` çağrılır. Bakım modunda `vBakim` gösterilir. Ardından `afterRender()` çalışır. Yeni sayfa için `switch`'e `case` ekle ve `renderTop()` içine başlık ekle.
- `renderTop()` üst çubuğu, `renderDock()` alt doku (Akış, Keşfet, +, Sohbet, Ben) çizer.
- `refresh()` ve `scheduleRefresh()`: Veri gelince çağrılır. chat, reels, edit ve chessgame ekranlarını baştan çizmez: sohbette yalnızca `renderMsgs()`, reels'te `updateReelCounts()`, satrançta `chUI()` çalışır. Kullanıcı yazı yazarken yeniden çizim ertelenir (`S.dirty`).
- `afterRender()`: Sohbeti başlatır (`startChat` + `wireComposer`), arama kutusu, ayar anahtarları ve reels IntersectionObserver burada bağlanır.

## Olaylar
- Tek bir document `click` dinleyicisi `data-*` özniteliklerine göre dağıtım yapar: `follow`, `tab`, `go`, `prof`, `mention`, `msg`, `chat`, `nudge`, `cact`, `chs`, `adm`, `note`, `seen`, `admu`, `clvl`, `ccol`, `cth`, `cgame`, `chinv`, `cply`, `call`, `play`, `jump`, `open`, `reel`, `like`, `vote`, `comments`, `share`, `save`, `story`, `seg`, `ptab`, `people`, `swap`, `themeSet`, `scale` ve `chip`. Son olarak `data-act` gelir: back, close, theme, create, newreel, addstory, mute, postmenu, profmenu, groupmenu, wallpaper, newchat, newgroup, invite, logout, install, note, plus vb. **Yeni düğme için `data-act="x"` ver ve bu listeye `if(a==="x")` ekle.**
- Çift dokunma (`pointerup`): `[data-dbl]` gönderiyi beğenir, `.msg[data-mid]` mesaja `reactMsg` (kalp) uygular.
- Uzun basma (500 ms): Mesajda `msgMenu(mid)`, sohbet satırında (`data-crow`) `chatRowMenu`. `contextmenu` da aynı işi yapar.
- `[data-rxl]` (tepki rozeti): Yakalama aşamasında dinlenir ve `reactList(mid)` açılır.

## Katmanlar
- `openLayer(name, html, {onClose, noScrim})`, `closeLayer(name)`, `closeTop()` ve `closeAll()`.
- `sheet(name, title, body, {tall, onClose})`: Alttan açılan pencere; düğmeler `.opt` sınıflıdır. `dialog(title, htmlText, [{label, cls, fn}])`: Onay kutusu. Tam ekran katman için `.full` kullanılır (oluştur, çizim).
- `toast(text, uid?)`: Üstte kısa uyarı. `sysNote()`: Arka plandaki telefon bildirimi.

## Ekranlar ve özellikler
- **Akış** (`vFeed`): Filtre çipleri, hikâye şeridi, duyuru ve kurulum afişleri, yöneticinin öne çıkardığı paylaşım (`pinnedId`), kartlar (`postCard`, `mediaHtml`, `pollHtml`) ve öneri bloğu (`suggBlock`).
- **Keşfet** (`vExplore`): Arama (16 karakterden uzun girdi yönetici şifresi olarak `admTry`'ye gider), satranç kartı, kişiler ve ızgara.
- **Reels/Sahneler** (`vReels`): `activateReel`/`deactivateReel`, `Music` (WebAudio ile cihazda üretilen müzik: lofi, enerjik, sakin) ve `hydrateVideos`.
- **Profil** (`vProfile`): İstatistikler, not, sekmeler (paylaşımlar, sahneler, kaydedilenler) ve `grid(list, pins)`. 3.9 sabitleme fonksiyonları: `pinsOf`, `withPins`, `togglePin`. Ayrıca `vPeople` ve `vEdit`/`wireEdit` var.
- **Bildirimler** (`vActivity`, `activity()`): Beğeni, yorum ve takip.
- **Sohbet listesi** (`vChats`, `chatList`): Meydan kartı, notlar şeridi, hızlı düğmeler, Rota, sohbetler ve botlar.
- **Sohbet** (`vChat`, `chatHead`, `renderMsgs`):
  - Görüldü bilgisi küçük avatarlarla gösterilir (`seenAt`), yazıyor göstergesi, Rota akışı (`S.stream`) ve sabit yanıt çipleri var.
  - Gönderme: `sendMessage(key, payload)`; anahtarlar `u:<uid>`, `g:<gid>` ya da `meydan` (`keyInfo`). Mesajda `@rota` geçerse `rotaInRoom` devreye girer.
  - Yanıtla (`S.replyTo`, `drawReply`), fotoğraf (`attachPhoto`), sesli mesaj (`startRec`/`stopRec`/`playAudio`, en fazla 2 dakika), + menüsü (`plusMenu`).
  - Mesaj menüsü (`msgMenu`): Tepki seçici, yanıtla, kopyala, düzenle, benden sil, herkesten sil. `updateLast` sohbetin son mesaj özetini günceller.
  - **3.9 tepkiler:** `REACTS` (heart, laugh, wow, sad, fire, clap SVG), `RX`, `rxSvg`, `msgReacts`, `reactChip`, `setReact`, `reactList`; `reactMsg` artık `setReact(mid,"heart")` çağırır.
  - **3.9 duvar kağıdı:** `WALLS`, `wpOf`, `applyWp` (`renderMsgs` başında çalışır), `wallpaperMenu`. Seçim yalnızca cihazda saklanır.
- **Gruplar**: `openNewGroup`, `groupMenu`, `leaveGroup`, `chatWipe`.
- **Notlar**: `openNote`, `viewNote`, `noteOf` (24 saat).
- **Arama** (WebRTC, sinyal Firestore `calls` üzerinden): `startCall`, `listenCalls`, `incomingCall`, `acceptCall`, `endCall`, `renderCall`, `callAction`; zil sesi için `startTone`.
- **Hikâyeler**: `openStories(uid)` (5 sn çubuklar, görüntüleyenler, yanıt mesaj olarak gider).
- **Oluştur**: `openCreate` → `openComposer(kind)` → `drawComposer()` → `publishComposer()`.
  - Fotoğraf: Oran ve 7 filtre (`FILTERS`). Hikâye: 720×1280 tuval üstüne yazı. Not, anket (2-4 seçenek) ve sahne de var.
  - Sahne iki türlü: video (`openRecorder`, `compressVideo`, `storeVideo` parçaları, `VMAX` 4 MB) ya da kareler (1-3 kare, `fx`, müzik).
  - Görseller `pickImage({title, video, draw})` ile alınır ve `{img, src}` döner; kaynaklar dosya, kamera, Kadraj galerisi, çizim (`openDraw`) ve yapıştırma.
  - Görsel yardımcıları: `toCanvas(img,w,h)`, `encode(canvas, maxChars, q)`, `coverDraw`.
- **Yorumlar**: `openComments`, `renderComments` (yorum beğenme ve silme). **Paylaş**: `openShare`. **Menüler**: `postMenu`, `profMenu`, `reportPost`.
- **Ayarlar** (`vSettings`, `onSetting`): Tema, yazı boyutu, gizli hesap, bildirim, otomatik oynatma, beni hatırla, ana ekrana ekle (`installApp`), sürüm metni ve Firebase bağlantısını sıfırlama.
- **Davet**: `vInvite` ve `inviteText`.
- **Satranç**:
  - Motor ve oyun: `ChessCore()` (0x88 değil, 64'lük dizi; `legal`, `make`, `san`, `search`, alfa-beta), `engineRun` (Web Worker), `CLEVELS` (5 seviye, 400-2000), `CTHEMES`, `PIMG` (taş SVG'leri) ve `CH` durumu.
  - Ekran: `vChess` (lobi) ve `vChessGame`. Tahta ve arayüz: `chDraw`, `chUI`, `chWire` (dokun-dokun ve sürükle), `chBot` (Rota oynar ve hamle yorumlar), `chOver` (puan `chRate` Elo, konfeti).
  - Çevrim içi oyun: `chCreateOnline`, `chSync`, `chPush`, `chFinishOnline`. Ayrıca `chShare` (tahta resmini paylaşma) ve `botFace()` (animasyonlu Rota yüzü: happy, sad, surp, thinking, talk).
- **Çocuk modu**: `isChild`, `cleanText` (`BADWORDS`), `childGate`, `childBlockMeydan`, `checkChildInvite`, `childBanner`.
- **Yönetici**:
  - Giriş: Keşfet aramasına şifre yazılır, `admTry` PBKDF2 ile `ADMIN_HASH` kontrolü yapar, `S.admin` açılır. Panel `vAdmin`, işlemler `admAct` (`data-adm`).
  - İşlevler: duyuru, şikayetler, kullanıcı yönetimi (`admUserSheet`: rozet, susturma, çocuk modu, silme, kapatma), bot ekleme ve düzenleme (`admBotSheet`), öne çıkarma, Meydan ve hikâye temizliği, bakım modu, işlem kaydı (`admLog`) ve kural kopyalama.
  - Paylaşılan yönetici verisi `admSubscribe` ile izlenir. Yazma `admSet(id, doc)` ile yapılır.
- **Rota ve botlar**: `APP_GUIDE` (Rota'nın uygulama bilgisi; **yeni özellik ekleyince bunu da güncelle**), `ROTA_SYS`, `FAQ` (yapay zekâ yokken kullanılan hazır yanıtlar), `sendToBot`, `botReply` (`S.caps.sample`), `fallbackRota`, `aiCaption`, `runTest`. Özel botlar `bots` koleksiyonunda tutulur (`setCustomBots`).

## Açılış ve giriş akışı
- `boot()`: Adres çubuğundaki `#k=` yapılandırması, LS'deki yapılandırma ya da `EMBED_CFG` sırasıyla denenir. `loadFirebase` yaklaşık 20 sn zaman aşımıyla çalışır, ardından `FirebaseDB` ve `FsRoom` kurulur ve `onAuthStateChanged` dinlenir.
  - Oturum yoksa `fbWelcome` (`fbRegister` ve `fbLogin`) gösterilir.
  - Profil yoksa `completeProfile` açılır.
  - Profil varsa `startSession` → `subscribeShared` + `enterApp` çalışır.
- `bootLocal()`: Demo modu (LocalDB). Ekranlar: `showWelcome`, `showRegister`, `showLogin`, `resetFlow`.
- `enterApp(fresh)`: `subscribeUser` çağrılır, Akış açılır, hoş geldin toast'ı ve bildirim izni gelir, çocuk modu önerisi kontrol edilir.
- Giriş ve kayıt ekranları `authShell(html)` içine çizilir (`.auth`). Ortak parçalar: `mosaic`, `brandLine`, `modeChip`.
- Test: Bu ortamda gstatic'e erişim olmayabilir. Tarayıcı testinde gstatic isteklerini engelle, sayfada `await bootLocal(); S.uid="u_test"; await saveNewProfile("Test","test",null)` çalıştır (yerel modda saveNewProfile → startSession → enterApp).

## Temel kancalar ve sürüm notları (4.0–6.9 notları `NOTLAR.md`'de; eski bir bölgeye dokunacaksan önce oradan oku)
- Sürüm: `APP_V` (ör. 70102), `APP_VER` ("7.1.2") (app.js), `<head>`'deki `<meta name="kadraj-version" content="70018">`, `app.css?v=70018` ve `<script src="app.js?v=70018" onerror="kFail(1)">` birlikte artırılmalı; eski biçim (40) `verNorm` ile çevrilir (sürüm denetimi bu etiketi okur; `meta/_surum` belgesi en yüksek sürümü tutar; iki sürüm geride kalan istemci kapanır).
- Kancalar: `ACT` (data-act eylemleri), `HOOKS.after/enter/profiles/boot` + `runHooks`. Aktiflik: `isActive`, `activeLabel`, `activeUsers`, `lastSeenAt`.
- Blok A (`/*@js:A{*/`): `#intro` açılış animasyonu, karşılama ekranı (`welScreen`), sürüm denetimi (`verWatch`, `fetchRemoteVersion`, `hardReload`, `showVersionBlock`), `showWhatsNew` (`WN_ITEMS`).
- Blok B: vurgu renkleri (`applyAccent`, `effAccent`), `themeSwitch`, tema eşitleme (`profiles.prefs`), yönetici ortak teması (`admin/tema`), ortak sohbet temaları (`chats/{cid}.theme`, `KB_THEMES`, yeni `applyWp`/`wallpaperMenu`), yeni `vSettings` (`data-set` anahtarları).
- Ayar bayrakları: showActive, readReceipts, hideLikes, nMsg/nLike/nComment/nPost, enterSend, haptics, dataSaver, reduceMotion, themeSync, accent.
- **7.0.0–8.9.2 notları `NOTLAR.md`'de** (eski bir bölgeye dokunacaksan önce oradan bölge numarasıyla grep et, ör. `grep -n "7013B\|bölge 8400" NOTLAR.md`).
- 9.0.0 (ekranda **5.0** Toros; sahibi: "chess.com arayüzü, koç sen ol (Claude resmi img/claude.jpg), yönetici panelinden satranç sesleri, AI yapmış gibi görünmesin yeniden tasarla, logo el çizimi, kurucular, Rota zekâsı, çocukça şeyleri kaldır"; üç ajan, `verShow` 9.x → 5.x). **9000C** satranç: chess.com düzeni (koyu #302e2b, oyuncu çubukları, alınan taşlar, saat kutusu), sonuç kartı + Claude resmi ve balon, tam ekran oyun incelemesi (doğruluk, sınıf tablosu, hamle başına değişen balon, en iyi hamle oku, Tekrar dene), Yönetici › Satranç sesleri `admin/csnd` (10 ses, Cloudinary ya da data URL, CSND.play önce bunları çalar); test `v9000c/t.js`. **9000U** arayüz: taban belirteçler mavi vurgu #0095F6/#4C8DF6, siyah/beyaz zemin, sistem yazı tipi, küçük köşeler, gölge/degrade/piksel süsleri yok, ≥900 px solda dikey menü, el çizimi logo `HM9_F`/`hm9Svg` (VF, WN_MARK, K70_MARK, simgeler ?v=9000), Kurucular `foundersSheet` (`#k9F`, npAbout): BiloloTR + Claude Opus (img/claude.jpg); test `v9000u/t.js`. **9000R** Rota: köprüde Groq sırası gpt-oss-120b (medium) → gpt-oss-20b → qwen3.8-27b, 4,2 sn toplam, /mod gpt-oss-20b (kimi ve llama Groq'tan kalkmış); hak metinleri "Kullanım hakkın bitti. 00:00'da yenilenir." **Köprü henüz Cloudflare'e YÜKLENMEDİ** (canlıda eski kod; gpt-oss-120b yine ilk sırada). Yapılmadı (sonraki iş): APP_GUIDE'ı soruya göre kırpmak (17k token, Groq 8k/dk sınırına takılıp yedeğe düşüyor = "düşük IQ"nin asıl nedeni), ROTA_SYS sadeleştirme, Rota profili, Günün sorusu kartı (`GQ_LIST`, `gqHtml`), `rotaRelease` sahte anketleri, oyun listesi gruplama, pikselsiz seri (`stkGlyph` düz alev, `.stk-bg` gizle, `stkStart` boş).
- 9.0.1 (ekranda **5.0.1**): ROTA_SYS sonundaki APP_GUIDE kalktı (Groq 8k token sınırı), yerine tek satır; Günün sorusu kartı Akış'ta gösterilmez (HOOKS.after başında return). Testsiz.
- 9.0.2 (ekranda **5.0.2**): yeni logolu APK (uygulama simgesi icon-192'den, mipmap'lere elle kopyalandı), SURUM/APK_NATIVE 19, versionCode 1111, imza 35273bb2… (zorla güncelleme, eskinin üstüne kurulur).
- 9.0.3-9.0.21 (ekranda **5.0.3-5.0.21**): Rota'ya kısa Kadraj özellik listesi (ROTA_SYS), bot sohbetinde `/resetchat` (9004), satranç sesi: yüklenen ses varken saat tıkı yok + yüklenen sesler Web Audio (9006), satranç başlığı/balon beyaz (9007), sonuç kartı başlığı "Yendiğiniz Kişi / Yenildiğiniz Kişi\n<kullanıcı adı>!" (`c9Opp`), analiz yüklenirken 3 rozet aynı anda saniyede 10 kez değişir (üçü aynı 0,0001), bitince En iyi / Mükemmel / en sık hata sayıları (9011, `ch60EndAcc` sarıldı), kartın dışında sağda gri 3x3 tahtada 3 Turnuva atı (`chPimg(2)`) yandaki boş kareye kayar, balon ve "Analiz ediliyor" satırına sabit yer (kayma yok), Claude resminin altında "Claude"; açılış adı hamle sırasından bağımsız (`opName` iki tarafın hamle kümesi, ilk 16 hamle).
- 9.1.0 (ekranda **5.1**; sahibi "Clawd ve Rota'yı satrançtan kaldır, Stockfish ekle, 5 seviye, ilki aptal"; bölge 9100): `stockfish/sf.js`+`sf.wasm` (Stockfish 17.1 lite tek iş parçacığı, npm stockfish 17.1.0, GPL v3, `stockfish/COPYING.txt`, ~7 MB, satranç sayfası açılınca `sfInit` Worker kurar). `sfMove(fen,lv)` UCI: `SF_LV` Aptal (MultiPV 10 rastgele, Skill 0), Kolay (Skill 3, derinlik 5), Orta (8, 9), Zor (14, 700 ms), Usta (20, 1600 ms); `chBot` önce sfMove, olmazsa (15 sn) eski `engineRun`. CLEVELS adları/puanları Aptal 250, Kolay 800, Orta 1400, Zor 2000, Usta 2700. Lobide rakip seçimi (Clawd) kalktı, resim `img/stockfish.jpg` (sahibinin gönderdiği), botFace satranç sayfalarında Stockfish resmi, chBubble bot oyununda sessiz, `#cBub` gizli. Kayıtlı Clawd oyunu sürer.
- 9.2.0 (ekranda **5.2**; sahibinin chess.com videosu; bölge 9200 JS+CSS): maç sonunda şahlar artık zıplamaz/devrilmez. Kaybedenin karesi kırmızı yanıp söner (`.k92sq`), üstünde beyaz hap kırmızı "Şah mat"; sonra köşe rozetleri: kaybedene kırmızı dairede yatık siyah şah (mat) ya da bayrak, kazanana yeşil dairede beyaz taç (9.2.1). 9.2.2: kazananın karesi de yeşil yanar, beyaz hapta yeşil "Kazanan", karelerde büyük simge (taç / yatık şah) belirip köşeye küçülür (`k92big`), tahta konfetisi gizlenir (`#cBoard.k92nc`). `chEndFx` sarıldı (`k92Fx`).
- 9.2.3 (ekranda **5.2.3**): Neler yeni 5.1/5.2 için boş açılıyordu (WN_ITEMS yalnızca 9.0 maddeleri taşıyordu). WN_ITEMS artık 9.2 (3 madde, v:90200: Stockfish, maç sonu, oyun incelemesi); `showWhatsNew` ve 70ZIRVE sarmalayıcısı şu anki ara sürümde madde yoksa pencereyi açmaz, görüldü sayar. **Yeni ara sürümde WN_ITEMS yazmayı unutma.**
- 9.2.4 (ekranda **5.2.4**; bölge 9200): oyun sonu sesi iki kez çalıyordu (mat hamlesinde `chSoundFor` "end", sonra `chOver` "lose"; yüklenen seslerde kaybedince kazanma sesi de). Yeni en dış `CSND.play` sarmalayıcısı bot/çevrim içi oyunda end/lose/draw seslerini kendi sonucuna göre seçer ve 2,5 sn içinde ikincisini yutar (bulmaca, aynı telefon, izleme hariç). Kaybedenin simgesi artık o setin gerçek şah resmi (`chPimg`, yatık `img.k92k`).
- 9.2.5 (ekranda **5.2.5**): Son maçlar listesinde bot maçları "Rota · Usta" yazıyordu; `chhOpp` sarıldı (yeni kayıt "Stockfish · seviye") ve listede eski "Rota/Clawd ·" kayıtları da "Stockfish ·" görünür.
- 9.3.0 (ekranda **5.3** Sandıras; zamanlanmış çalışma, yeni oyun yok; bölge 9300 JS+CSS, yeni dosya `karne.js` `window.KARNE`: open(key,msgs), `_t`) **Sohbet karnesi**: Sohbet ayrıntıları › Sohbet karnesi (`data-ci="krn"`, `krnGo`, `ACT.karne`). Yalnızca açık sohbetin yüklü mesajlarından (`S.msgs`, Firebase okuması yok; en az 20): kim çok yazıyor, en sık kelimeler (STOP listesi, cleanText), 24 saatlik harita + gece kuşu, ortanca cevap hızı, sohbeti kim başlatır (3 saat ara), medya/tepki; hikâye gibi kartlar (katman "krn"), sonda Sohbete gönder (`summary`). WN_ITEMS yalnızca 9.3 (2 madde, v:90300). 31 Mart: Zirve, İstiklal Marşı, GUN_DIN 2027, okul tarihleri yerinde. Test `testler/betikler/v9300/t.js <genişlik>` (14; 360/390).
- 9.3.1 (ekranda **5.3.1**) **Deney tahtası** (sahibinin isteği; analiz.js deney kipi `A.ed`, app.js bölge 711 sonunda lobi kutucuğu `data-act="deney"` → `anGo({edit:true})`; Konum penceresinde de giriş): boş tahta, kareye 900 ms içinde 3 dokunuş → Beyaz/Siyah → taş (şah tek olur, piyon 1./8. sıraya konmaz, varsa Taşı kaldır), taşa dokun + kareye dokun = taşı; Sıra, Tahtayı boşalt, Başlangıç dizilişi, "Bu konumu oyna ve analiz et" (`edFen` → `okFen`; iki şah ve sırası olmayan şah altında değil). Test `testler/betikler/v9301/t.js <genişlik>` (11; 360/390).
- 9.3.2 (ekranda **5.3.2**; bölge 8315 `hvPlay` yerinde): yağmur daha belirgin (damla en çok 170, uzun, kalın, opaklık .85) ve **şimşek**: her yağmurda iki kez (2,2-4 sn ve 7,2-9,8 sn) ekran parlar, `hvBolt` zikzak + dal çizer (~0,4 sn, çift çakma), kısa titreşim. Ekran görüntüsü betiği scratchpad `yag2.js`.
- 9.3.3 (ekranda **5.3.3**): Hava efekti penceresinde **Dene** (Kar / Yağmur ve şimşek / Güneş, `data-hvtry`, Akış'a gidip oynatır); kar daha iri ve bol (en çok 160, yarıçap 1,8-5,4), karda %15 şansla tek şimşek (`HV.try` denemede %50). **Rastgele rakip** (bölge 9303, `RQ93`; lobide `data-act="rr93"`): kuyruk `games/cq-<uid>` {cq,uid,at,tc,g}; arayan 40 sn taze bekleyeni bulursa oyunu kurar (active, rnd:1, süre bekleyeninki) ve onun belgesine g yazar, 0,7 sn sonra doğrular; yoksa kendi belgesini yazıp watchDoc ile bekler (15 sn at tazeler, 6 sn kuyruğa bakar, ikisi de bekliyorsa küçük uid kurar), 90 sn sonra durur; Çocuk Modu yok. Kural değişikliği yok. Test `testler/betikler/v9303/t.js <genişlik>` (12; 360/390).
- 9.3.4 (ekranda **5.3.4**) **Dünyayla oyna (Lichess)** (sahibinin isteği; chess.com oyun oynatma API'si sunmuyor): yeni dosya `lichess.js` (`window.LICHESS`: open, finish, `_g`; başındaki yorum ayrıntılı), app.js bölge 9304 (`liLoad`/`liGo`, `ACT.lichess`, lobi kutucuğu `c6li`, OAuth dönüşünde `?code=` + LS `kadraj_li_pk` varsa `LICHESS.finish()`). Bağlanma: tarayıcıda OAuth PKCE (client_id `kadraj-northpixel`, redirect = site adresi, scope board:play), Android uygulamasında lichess.org allowNavigation'da olmadığı için kişisel anahtar yapıştırma. Anahtar LS `kadraj_li` (yalnızca cihaz). Board API: event akışı + `/api/board/seek` (puansız, 10+0/10+5/15+10/30+0; Board API Rapid altını kabul etmez), oyun akışı, hamle/teslim/iptal/beraberlik; motor/değerlendirme yok (Lichess kuralı). Akış koparsa: oyun 4 kez yeniden bağlanır, arama sırasında event akışı yeniden açılır. Test `testler/betikler/v9304/t.js <genişlik>` (15; sahte lichess.org; 360/390). Gerçek Lichess'e karşı denenmedi.
- 9.3.5 (ekranda **5.3.5**; bölge 9305 JS+CSS): Stockfish oyununda **İpucu hakkı** puana göre (600 altı 5, 1000 altı 3, 1400 altı 2, 1800 altı 1, üstü 0; `chHintMax`/`chHintLeft`, kullanılan `CH.hu`, kayıtlı oyunda `hu`). Düğmede yeşil rozet kalan hak; bitince Geri al gibi gri. Test `testler/betikler/v9305/t.js <genişlik>` (6; 360/390).
- 9.3.6 (ekranda **5.3.6**): **Analiz tahtasında hamle rozetleri** (analiz.js: `cls`/`bdg`/`wp`, değerlendirmeler FEN'e göre `A.evs` önbelleğinde, önceki konum `A.pf` gerekirse ayrıca hesaplanır; En iyi / Mükemmel / İyi / Hatalı / Hata / Büyük hata, karede `rvIcon` + bilgi satırında renkli ad). Lichess: arama `ratingRange` kendi rapid puanı ±300, rakibin adı Lichess profiline bağlantı (`.li-pf`). Test `testler/betikler/v9306/t.js <genişlik>` (4).
- 9.3.7 (ekranda **5.3.7**; sahibi: "Lichess'i Kadraj'la aynı elo yap"): Lichess bağlıyken **Kadraj satranç puanı = Lichess Rapid puanı**. lichess.js `me()` her çağrıda (Dünyayla oyna açılınca, Lichess oyunu bitince 4 sn sonra) app.js `liSync(r)` ile `profiles.chess.r`'yi yazar; Lichess oyunları artık **puanlı** (`rated:true`). Bağlıyken Kadraj içi oyunlar (Stockfish, arkadaş) puanı değiştirmez, yalnızca w/l/d/g sayar (`chRate` içinde `liLinked()`); bağlantı kesilince eski Elo hesabı döner. Test `testler/betikler/v9307/t.js <genişlik>` (7; 360/390).
- 9.3.8 (ekranda **5.3.8**; zamanlanmış çalışma, sahibi "adam gibi bişi ekle"): **Bildirimler yenilendi** (Instagram düzeni; `vActivity` yerinde yeniden yazıldı, `actView`/`actSec`/`actPeople`, `ACT_F`/`ACT_K`): süzgeç çipleri Tümü/Beğeniler/Yorumlar/Takipler (`data-actf`, `S._actF`, sayfadan çıkınca Tümü), zaman bölümleri Yeni/Bugün/Dün/Bu hafta/Bu ay/Daha önce, aynı paylaşıma gelen beğeni/yeniden paylaşımlar tek satırda ("a, b ve 3 kişi daha", üst üste iki avatar), bir bölümde 3'ten fazla takip tek satır; avatarlara ya da "N kişi daha"ya dokununca kişiler listesi (`data-actg`, Takip et); takipte "Geri takip et", zaten takip ediyorsan "Mesaj". Firebase okuması yok. 31 Mart denetimi yerinde. Test `testler/betikler/v9308/t.js <genişlik> [dark]` (11; 390, 360 koyu).
