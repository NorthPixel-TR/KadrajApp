//! Düz C arayüzü (wasm-bindgen yok). Metin/ikili girdi `buf(n)` ile alınan tampona yazılır, sonuç `out()` i32 dizisidir.
use crate::{nnue::Net, pos::*, search::*};
#[link(wasm_import_module = "env")]
extern "C" { fn now() -> f64; }
fn clock() -> f64 { unsafe { now() } }
struct G { e: Engine, buf: Vec<u8>, out: Vec<i32>, hist: Vec<u64> }
static mut S: Option<G> = None;
#[allow(static_mut_refs)]
fn g() -> &'static mut G { unsafe { S.get_or_insert_with(|| { let mut e = Engine::new(20, clock); e.x = 0; G { e, buf: vec![], out: vec![], hist: vec![] } }) } }
fn text(n: usize) -> String { String::from_utf8_lossy(&g().buf[..n.min(g().buf.len())]).into_owned() }
fn enc(m: Mv) -> i32 { m as i32 }
#[no_mangle] pub extern "C" fn buf(n: usize) -> *mut u8 { let b = &mut g().buf; b.resize(n, 0); b.as_mut_ptr() }
#[no_mangle] pub extern "C" fn out() -> *const i32 { g().out.as_ptr() }
#[no_mangle] pub extern "C" fn hist_clear() { g().hist.clear() }
#[no_mangle] pub extern "C" fn hist_push(n: usize) -> i32 { let t = text(n); let s = g(); if !s.e.p.set_fen(&t) { return 0 } s.hist.push(s.e.p.hash); 1 }
/// out: [hamle, puan, derinlik, n, (hamle, puan)*]; dönüş düğüm sayısı, geçersiz FEN'de -1
#[no_mangle] pub extern "C" fn search(n: usize, time: f64, depth: i32, all: i32, nodes: f64) -> f64 {
    let t = text(n); let s = g();
    let h = std::mem::take(&mut s.hist);
    if !s.e.setup(&t, &h) { return -1.0 }
    let r = s.e.run(Opt { time, depth, all: all & 1 != 0, nodes: nodes as u64, sur: all & 2 != 0, arka: false });
    s.out.clear();
    s.out.extend([enc(r.mv), r.score, r.depth, r.all.len() as i32]);
    for (m, v) in r.all { s.out.push(enc(m)); s.out.push(v) }
    r.nodes as f64
}
/// arka planda düşünmenin bir dilimi (en çok `time` ms ya da `nodes` düğüm); aynı konumla yeniden çağrılınca kaldığı yerden sürer.
/// mv: konumdan sonra oynanacağı beklenen hamle (0 = yok). Geçmiş (hist_*) her dilimde yeniden verilir. out: [hamle, puan, derinlik, 0]
#[no_mangle] pub extern "C" fn ponder(n: usize, time: f64, nodes: f64, mv: i32) -> f64 {
    let t = text(n); let s = g();
    let h = std::mem::take(&mut s.hist);
    if !s.e.setup(&t, &h) { return -1.0 }
    s.e.x2 |= 1 << 19;
    if mv != 0 { let m = mv as Mv; if !s.e.p.legal_list().contains(&m) { return -1.0 } s.e.p.make(m); s.e.p.game_n = s.e.p.hp }
    let r = s.e.run(Opt { time, depth: 64, all: false, nodes: nodes as u64, sur: true, arka: true });
    s.out.clear(); s.out.extend([enc(r.mv), r.score, r.depth, 0]);
    r.nodes as f64
}
/// yasal hamleler out'a; dönüş sayı (geçersiz FEN -1)
#[no_mangle] pub extern "C" fn moves(n: usize) -> i32 { let t = text(n); let s = g(); if !s.e.p.set_fen(&t) { return -1 } s.out = s.e.p.legal_list().into_iter().map(enc).collect(); s.out.len() as i32 }
#[no_mangle] pub extern "C" fn perft(n: usize, d: u32) -> f64 { let t = text(n); let s = g(); if !s.e.p.set_fen(&t) { return -1.0 } s.e.p.perft(d) as f64 }
/// ağ yüklüyse ağın, değilse elle yazılmış değerlendirmenin puanı (sıradaki taraf)
#[no_mangle] pub extern "C" fn eval_fen(n: usize) -> i32 { let t = text(n); let s = g(); if !s.e.p.set_fen(&t) { return 0 } s.e.evaluate() }
/// NNUE dosyası tamponda; n=0 ağı kaldırır. dönüş H (0 = ağ yok / biçim hatalı)
#[no_mangle] pub extern "C" fn load_net(n: usize) -> i32 {
    let s = g();
    s.e.p.net = if n > 0 { Net::parse(&s.buf[..n]) } else { None };
    s.e.x = if s.e.p.net.is_some() { CANLI } else { 0 }; s.e.x2 = if s.e.x != 0 { 1 << 6 | 1 << 10 } else { 0 }; s.e.x3 = if s.e.x != 0 { CANLI3 } else { 0 }; // ağsız zayıf seviyelerin (Kül-Lav) gücü değişmesin
    s.buf = vec![]; s.e.p.acc_reset(); s.e.clear();
    s.e.p.net.as_ref().map_or(0, |x| x.h as i32)
}
#[no_mangle] pub extern "C" fn clear() { g().e.clear() }
