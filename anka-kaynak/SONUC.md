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
- Gerçek ağla ölçüm; telefonda hız; Lav/Kıyamet seviyeleri süreyle çalıştığı için güçlenir, app.js'teki puanları yeniden ölçülmeli.
