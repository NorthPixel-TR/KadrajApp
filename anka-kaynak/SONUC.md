# Anka → Rust/WASM
**Yayına girecekler (dist/):** `anka.js` (sarmalayıcı), `anka-simd.wasm` (225 KB, gzip 51 KB), `anka.wasm` (skaler yedek); `anka-kitap.json` ve `motor.js` (son yedek) depodakinin kopyası.
**Kaynak:** `src/` att (saldırılar), pos (tahta, hamle, SEE, akümülatör), eval (m6 değerlendirmesi), search, nnue, wasm (C arayüzü), main (yerel ikili); `src/params.rs` = `node arac/params.js m6.js src/params.rs`.
**Derleme:** `bash derle.sh` (bağımlılık yok).
**Ağ takma:** `anka.nnue`'yu yanına koy, `anka.js` içinde `NET="anka.nnue"` yap. Yüklenemezse elle yazılmış değerlendirme. Elle: `Anka.setNet(Uint8Array)`.
**app.js:** `cwStart`'ta `new Worker("motor.js?v=")` → `new Worker("anka.js?v=")` yeter (ileti biçimi aynı).

## Doğrulama
- perft: başlangıç d5, kiwipete d4, konum 3 d6, 4 d5, 5 d4, 6 d4 doğru (`dist/anka perft`).
- Değerlendirme: 40000 rastgele konumda m6 ile 0 fark; SEE: 4571 alışta, düzeltilmiş m6 SEE'siyle 0 fark (`arac/evalkars.js`).
- NNUE artımlı = sıfırdan: H=128 ve 256 için 20124'er, büyük ağırlıklı ağda (yavaş yol) 5974 karşılaştırma, 0 fark (rastgele ağlar; null hamle ve geri alma dahil).
- `arac/arayuz.js` 15/15; `arac/tarayici.js` Chromium'da Worker, sayfa ve wasm engelliyken motor.js'e düşme çalıştı.
- Taşma denetimli derlemede bench ve datagen hatasız.

## Ölçüm (paylaşılan x86 makine, telefonda ölçülmedi)
8 konum, 700 ms: JS m6 318 bin d/sn (derinlik 11.6); wasm skaler 1401 (15.3); wasm simd 1356 (15.3); rastgele H=256 ağla skaler 699, simd 1460.
Maç, 100 ms/hamle, renk değişimli, wasm simd (elle yazılmış eval) – m6.js: 120 oyun, 102G 10B 8M, %89.2 (%95: 84.2-94.1), Elo +366 [291, 481].
Sihirli bitboard denendi (`--features magic`): masaüstünde arama ~%8 hızlı, ama 860 KB tablo + açılışta hesap; küçük tablolu yöntem bırakıldı, telefonda denenmedi.

## m6'dan farklar
- m6 (ve yayındaki motor.js) `see()` son döngüsü min yerine max alıyor (kötü alış yakalanmıyor); burada doğru. Elo artışının ne kadarı bundan, ne kadarı hızdan ayrılmadı.
- TT 2^20 (16 MB); SEE tembel; `all`+`time` verilince derinlik derinlik ilerler, yarım tur atılır; ağ varken lazy eval yok, piyonsuz sonlarda ağ puanına da aynı 1/8 berabere eğilimi uygulanır.

## Açık
- Telefonda hız; Lav/Kıyamet seviyeleri süreyle çalıştığı için güçlenir, app.js'teki puanları yeniden ölçülmeli.

## Beyin (anka.nnue, 9.5.1)
- Yöntem: ağ değerlendirmenin yerine geçmez, **düzeltme** ekler (`eval + nn_eval`, ANKN v2; |eval| > 2000 ya da bir tarafta piyon yoksa ağ kullanılmaz). Saf ağ (v1 yöntemi) aynı veriyle canlı Anka'ya 12-13-75 kaybetti.
- H=128, 197 KB. Veri: yalnızca Anka'nın kendi kendine oynadığı oyunlar (5000 ve 1500 düğümlük etiketler), 5,58 milyon konum + ayna; Stockfish ya da başka motorun verisi yok. Eğitim `egit.py --H 128 --devir 16 --K 150 --lam .7 --ek 1 --ayna 1`. Veri dosyaları depoda değil (büyük); üretici `anka datagen` (main.rs), `egitim/uretim2.sh`.
- Maç (100 ms/hamle, ağsız canlı sürüme karşı): b1 yarım güç 56G 31B 33M (%59,6); **b2 64G 23B 33M (%62,9, ≈ +92 Elo)**, yayındaki b2.
- `net:false` ağsız arar ve düğüm düğüm eskisiyle aynıdır (4 konum, derinlik 9); app.js `engineRun` süresiz (sabit derinlik) seviyelerde bunu kullanır.
- **9.7.12: c1 beyni.** Aynı yöntem ve boy (H=128), veri iki katına çıktı: önceki 5,58 milyon konuma b2 beyinli Anka'nın kendi oyunlarından yaklaşık 4,96 milyon konum eklendi. b2'ye karşı 100 ms/hamle: 240 oyun 92G 98B 50M (%58,75, ≈ +61 Elo; 60 oyunluk dört parçanın hepsinde önde). H=256 (doğrulama hatası 0,01268, H=128'de 0,01254) ezberliyor, alınmadı.
- Kıyamet koşulu (c1, 2 sn/hamle) Stockfish Orta (1400) karşısında: 24 oyun 17G 6B 1M (%83, ≈ +280 Elo → yaklaşık 1680). Telefon daha yavaş olabileceği için uygulamada 1650 yazıldı.
- Aynı koşul (c1, 2 sn/hamle) Stockfish Zor (Skill 14) karşısında: 24 oyun 0G 13B 11M (%27, ≈ −172 Elo); b2 beyni 1 sn/hamleyle 20 oyunda 0G 7B 13M almıştı.
- **9.8.3: d1 beyni** (H=128, aynı boy). Veriye c1 beyinli Anka'nın kendi oyunlarından yaklaşık 5,08 milyon konum daha eklendi (üçüncü nesil; başka motorun verisi yok), eğitim ayarı aynı. c1'e karşı 100 ms/hamle: 360 oyun 127G 143B 90M (%55,1 ± 4,0; ≈ +36 Elo). H=256 (d1-256, doğrulama 0,01250; H=128 0,01251) maçla denenmedi.
- d1, 2 sn/hamle, Stockfish Zor karşısında: 24 oyun 0G 14B 10M (%29, ≈ −155 Elo; c1 aynı koşulda 0G 13B 11M). Fark ölçüm gürültüsünün içinde.
- **Anka 4 (9.9.1): arama yenilendi**, beyin aynı (d1). `Engine.x` bitleri: 1 = konum iyileşiyor mu (LMP, futility, LMR), 2 = devam geçmişi (önceki hamleye göre sessiz hamle sırası), 4 = tekil hamle uzatması. Yerel ikili, eşleşmeli maçlar (40-60 ms): 1+2 eskiye 132G 181B 87M (≈ +39), 4 bunun üstüne 155G 232B 113M (≈ +29). Denenip alınmayanlar: +8 ±24, −7, −1, +1, −16.
- wasm, canlı 9.8.3 sürümüne karşı 100 ms/hamle: 200 oyun 64G 88B 48M (%54, ≈ +28 Elo; belirsizlik yaklaşık ±36). Süre uzadıkça kazancın değişimi ölçülmedi.
- Stockfish Zor (Skill 14) karşısında 2 sn/hamle: 48 oyun **1G 21B 26M** (%24, ≈ −200 Elo). d1'in 24 oyunluk %29'uyla fark gürültü içinde: Zor hâlâ belirgin üstün.
- Ağ yokken `x = 0`: `net:false` seviyeler (Kül–Lav) düğüm düğüm eskisiyle aynı (5 konum, derinlik 2-8, 20/20). perft(4) 197281.
- Aynı veriyle denenip d1'i geçemeyen ağlar (500'er oyun): 8 bölmeli H=128 148G 204B 148M, 8 bölmeli H=256 151G 172B 177M, H=256 149G 200B 151M. Yeni veri (4. nesil) gerekiyor.
- **Anka 4.1 (9.9.2): f1 beyni** (H=128, aynı boy, arama aynı). Veriye d1 beyinli ve yeni aramalı Anka'nın kendi oyunlarından 23,3 milyon konum (230.395 oyun) eklendi; başka motorun verisi yok. Yerel ikili, 60 ms: d1'e karşı 600 oyun 229G 261B 110M (%59,9, ≈ +70 ± 22). wasm, 100 ms/hamle, Anka 4'e karşı 240 oyun **91G 99B 50M** (%58,5, ≈ +60 Elo). H=256 aynı kazancı verdi (254G 210B 136M), dosyası iki kat büyük olduğu için alınmadı.
- f1, 2 sn/hamle, Stockfish Zor karşısında 48 oyun: 0G 17B 31M (%18; Anka 4 aynı koşulda %24). Fark gürültü içinde ama Zor'a karşı kazanç görünmüyor: Anka'nın kendi kendine maçlarındaki artış Stockfish'e karşı aynı oranda çıkmıyor.
- Aynı anda, aynı koşulda (2 sn/hamle, 36'şar oyun) Zor karşısında: Anka 4.1 0G 20B 16M, Anka 4 0G 16B 20M. Önceki 48'erle birlikte 84'er oyun: 4.1 0G 37B 47M (%22,0), 4 1G 37B 46M (%23,2). İkisi arasında Zor'a karşı ölçülebilir fark yok.
- **Shark 4.2 (9.9.18): h1 beyni** (H=128, aynı boy, arama aynı). Aynı veri (yalnızca motorun kendi oyunları), eğitimde iki düzeltme: ayna örnekler yarım hamle sayacını kendi konumlarından alır, oyunda ağın kullanılmadığı konumlar eğitimden çıkarıldı. Yerel ikili, 60 ms: f1'e (4.1) karşı 300 oyun 110G 131B 59M (%58,5, ≈ +60 ± 30). wasm maçı yapılmadı; wasm'de ağın yüklendiği ve `net:false` aramasının düğüm düğüm aynı kaldığı (3 konum, derinlik 8) denetlendi.
- **Düzeltme: gerçek Zor'a karşı sonuç.** Yukarıdaki bütün "Zor karşısında" maçlarda Stockfish'in seçtiği `bestmove` yerine `pv[1]` oynatılıyordu, yani Skill 14 zayıflatması hiç çalışmamış, rakip aynı süredeki tam güç Stockfish olmuştu (uygulamada 9.9.14'te düzeldi). Doğru ayarla, 2 sn/hamle, Shark 4.1: 80 oyun **37G 29B 14M** (%64, ≈ +100 Elo). Shark Zor'dan belirgin üstün; tam güç Stockfish hâlâ Shark'tan üstün.
- **Shark 4.3 (10.0.2): süre kullanımı** (beyin aynı, h1). `Engine.x` bit 31: verilen sürenin yarısı geçince de yeni derinliğe başlar ve sonuna kadar kullanır; yarım kalan derinliğin kök sonucu, önceki derinliğin en iyi hamlesi ilk sırada arandığı için güvenle alınır. Hamle başına süre sınırı değişmedi (2 sn). Yerel ikili, 60 ms, 4.2'ye karşı: 300 oyun 113G 132B 55M, ayrı açılışlarla doğrulama 500 oyun 165G 223B 112M (%55,3, ≈ +37 ± 23). wasm, 100 ms/hamle: ilk 196 oyun 53G 111B 32M. Ağsız (`net:false`) seviyeler `x = 0`, düğüm düğüm aynı (4 konum, derinlik 3 ve 8).
- Shark 4.2, 2 sn/hamle, tam güç Stockfish (Usta) karşısında: 40 oyun 0G 5B 35M.
- Shark 4.3'ün ikinci doğrulaması (500 oyun): 164G 224B 112M; toplam 1000 oyun 329G 447B 224M (≈ +36 Elo). Zor'a karşı 2 sn/hamle 73 oyun 40G 18B 15M (%67, ölçüm süre sınırında durdu).
- **Seviye puanları (10.0.3)**, uygulamadaki gerçek ayarlarla (bestmove, ağsız alt seviyeler), Kolay = 800 sabit: Acemi–Kolay 0-60, Kolay–Orta 0-60, Orta–Zor 0G 1B 59M; Wyvern–Acemi 44G 19B 37M, Basilisk–Kolay 71G 7B 22M (+186), Hydra–Kolay 37G 3M (+436), Hydra–Orta 1G 4B 15M (−301), Kraken–Orta 12G 2B 6M (+108), Hydra–Kraken 0G 6B 34M (−436). Kraken iki yoldan da ≈ 1650 çıkıyor. Orta–Zor farkı ölçülemeyecek kadar büyük (en az 800 alındı), Leviathan = Zor + 100, Usta = Leviathan + ~500. İnsan puanıyla karşılaştırılmadı; yüksek uçtaki sayılar kaba.
- **Shark 4.4 (10.0.4): üç küçük arama yaması** (beyin aynı, h1; `Engine.x` bit 19, 26, 28, yalnızca ağlı arama). 19: tembel değerlendirme ve quiescence elemesinde sınırın ötesindeki gerçek tahmin döner; 26: geçmiş ödülü derinlikle doğrusal; 28: oyunda daha önce bir kez görülen konum artık hemen berabere sayılmaz, aramanın kendi içindeki tekrar ya da üçüncü tekrar gerekir. Yerel ikili 60 ms: 26 tek başına 4.3'e karşı 1700 oyun 475G 823B 402M; 19+28, 26'nın üstünde 700 oyun 222G 321B 157M (+32 ± 19); üçü birden 4.3'e karşı ayrı açılışlarla 700 oyun 207G 338B 155M (+26 ± 19). wasm 100 ms: 300 oyun 76G 174B 50M (≈ +30). `net:false` aramalar düğüm düğüm aynı (4 konum, derinlik 3 ve 8). Stockfish'e karşı ölçülmedi.
- Shark 4.4, 2 sn/hamle, tam güç Stockfish (Usta) karşısında 48 oyun: 0G 4B 44M (%4; 4.2 40 oyunda 0G 5B 35M, %6). Kendi kendine kazanç Usta'ya yansımıyor; Shark'ın kendi puanı oyunların çoğunda 10-39. hamle arasında −150'nin altına iniyor.
- **Shark 4.5 (10.0.5): `Engine.x` bit 20** (yalnızca ağlı arama, beyin aynı): alfa sınırını geçemeyen konumda "en iyi hamle" tabloya yazılmaz, eski hamle korunur. 4.4'e karşı yerel ikili 60 ms: 500 oyun 160G 231B 109M, ayrı açılışlarla 700 oyun 197G 341B 162M (+17 ± 19); wasm 100 ms 300 oyun 68G 188B 44M (≈ +28). Bit 22 tek başına 144G 246B 110M ama 20'nin üstünde 168G 366B 166M, bit 24 131G 245B 124M: alınmadı. `net:false` aramalar düğüm düğüm aynı. Stockfish'e karşı ölçülmedi.
- **Shark 4.6 (10.0.6): j1 beyni (H=256) + ayarlı arama.** Beyin: 52 milyon konum (yalnızca motorun kendi oyunları; başka motorun verisi yok), 40 tur, ayna örneklerle; dosya 197 → 395 KB. Aynı tarif ayrı bir bilgisayarda 48,6 milyon konumla h1'e karşı 1000 oyun 373G 403B 224M (+52 ± 17) verdi; aynı veride H=128 +14, 16 turluk H=256 +16, H=512 −1. j1, 4.5'e karşı yerel ikili 60 ms: 400 oyun 134G 169B 97M; wasm 100 ms: 360 oyun 95G 202B 63M. Arama: 18 sabit (`Engine.pr`, `PT`; `Engine.x` bit 10) kendi kendine 14.000 oyunluk SPSA ile ayarlandı (`anka spsa`, 20 ms/hamle); eski sabitlere karşı ayrı oyunlarla, 60 ms: 1200 oyun **368G 603B 229M** (+40 ± 14). İkisi birlikte wasm, 250 ms/hamle, 4.5'e karşı: 400 oyun **132G 212B 56M** (%59,5, ≈ +67). `net:false` aramalar düğüm düğüm aynı (4 konum, derinlik 3 ve 8).
- j1 beyni (ayarsız arama), 2 sn/hamle, tam güç Stockfish (Usta) karşısında 64 oyun: 0G 7B 57M (%5,5; 4.4 48 oyunda 0G 4B 44M). Usta'ya karşı ölçülebilir fark yok.
- Şah bölgeli ağ (4 bölme, yatay ayna; biçim v4, `nnue.rs`) denendi: canlı ağla başa baş (400 oyun 124G 151B 125M), ezberliyor; alınmadı, çok daha fazla veri ister.
- **Shark 4.7 (10.0.7): i2 beyni (H=256, aynı boy).** Eğitim ayrı bir bilgisayarın ekran kartında: 179,4 milyon konum (yalnızca motorun kendi oyunları), 30 tur, tarif aynı (lam .7, K 150, ayna). Motor ve `x` değişmedi.
  h1'e karşı 1000 oyun 468G 383B 149M (+115 ± 18; x=7, 60 ms); j1'e karşı yerel 60 ms 600 oyun 284G 166B 150M (+79 ± 25); web sürümü canlı 4.6'ya karşı 100 ms 240 oyun **95G 94B 51M** (≈ +64). H=512 (i2-512) h1'e +95: 256 seçildi.
  Shark 4.6 tam güç Usta'ya karşı 2 sn/hamle 64 oyun 0G 11B 53M; 4.7 Usta'ya karşı ölçülmedi. Ağsız seviyeler düğüm düğüm aynı.
