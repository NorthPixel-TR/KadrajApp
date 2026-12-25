//! NNUE: (768 -> H)x2 -> 1, SCReLU; dosya biçimi "ANKN" v1 (ortak sözleşme). Artımlı akümülatör pos.rs'te tutulur.
pub const QA: i32 = 255;
pub const QB: i32 = 64;
pub const SCALE: i32 = 400;
/// 64 bayt hizalı i16 dizisi: v128/zmm yüklemeleri önbellek satırını bölmez
#[derive(Clone, Copy)]
#[repr(C, align(64))]
struct Sat([i16; 32]);
#[derive(Default)]
pub struct Hiz { v: Vec<Sat>, n: usize }
impl Hiz {
    pub fn yeni(n: usize) -> Hiz { Hiz { v: vec![Sat([0; 32]); n.div_ceil(32)], n } }
    pub fn den(s: &[i16]) -> Hiz { let mut h = Hiz::yeni(s.len()); h.copy_from_slice(s); h }
}
// v en az n öğe tutar, Sat düz i16 dizisidir
impl core::ops::Deref for Hiz { type Target = [i16]; #[inline(always)] fn deref(&self) -> &[i16] { unsafe { core::slice::from_raw_parts(self.v.as_ptr() as *const i16, self.n) } } }
impl core::ops::DerefMut for Hiz { #[inline(always)] fn deref_mut(&mut self) -> &mut [i16] { unsafe { core::slice::from_raw_parts_mut(self.v.as_mut_ptr() as *mut i16, self.n) } } }
pub struct Net {
    pub h: usize,
    pub ft: Hiz,
    pub fb: Hiz,
    pub ow: Hiz,
    pub ob: Vec<i32>,
    /// çıkış kovası sayısı (v3: 8, taş sayısına göre)
    pub kv: usize,
    /// biçim v2: ağ, elle yazılmış değerlendirmenin üstüne düzeltme verir
    pub ek: bool,
    /// şah bölgesi sayısı (v4: 4 bölge + yatay ayna; önceki biçimlerde 1, aynasız)
    pub kb: usize,
    /// |çıkış ağırlığı| <= 128: x*w 16 bite sığar, hızlı yol
    pub fast: bool,
}
impl Net {
    pub fn parse(b: &[u8]) -> Option<Net> {
        if b.len() < 12 || &b[..4] != b"ANKN" { return None }
        let u = |o: usize| u32::from_le_bytes([b[o], b[o + 1], b[o + 2], b[o + 3]]);
        let h = u(8) as usize;
        let kv = if u(4) == 3 { 8 } else { 1 };
        let kb = if u(4) == 4 { 4 } else { 1 };
        if !(1..=4).contains(&u(4)) || h == 0 || h > 1024 || h % 16 != 0 || b.len() < 12 + 2 * (768 * kb * h + h + 2 * h * kv) + 4 * kv { return None }
        let mut o = 12;
        let mut rd = |n: usize| { let v: Vec<i16> = (0..n).map(|i| i16::from_le_bytes([b[o + 2 * i], b[o + 2 * i + 1]])).collect(); o += 2 * n; v };
        let ft = Hiz::den(&rd(768 * kb * h));
        let fb = Hiz::den(&rd(h));
        let ow = Hiz::den(&rd(2 * h * kv));
        let ob = (0..kv).map(|i| u(12 + 2 * ((768 * kb + 1) * h + 2 * h * kv) + 4 * i) as i32).collect();
        let fast = h <= 512 && ow.iter().all(|w| (*w as i32).abs() <= 128);
        Some(Net { h, ft, fb, ow, ob, kv, ek: u(4) >= 2, kb, fast })
    }
    /// şahın kendi bakışındaki karesi -> (ağırlık bölgesi başlangıcı, kare aynası)
    #[inline(always)]
    pub fn yon(&self, ks: usize) -> (usize, usize) {
        if self.kb == 1 { return (0, 0) }
        let m = if ks & 7 > 3 { 7 } else { 0 };
        let (r, f) = (ks >> 3, (ks ^ m) & 7);
        (768 * if r == 0 { (f > 1) as usize } else if r == 1 { 2 } else { 3 }, m)
    }
    #[inline(always)]
    pub fn row(&self, i: usize) -> &[i16] { &self.ft[i * self.h..(i + 1) * self.h] }
    /// n taş için çıkış ağırlıkları: (sıradaki taraf, öteki taraf, sapma)
    #[inline(always)]
    pub fn cikis(&self, n: u32) -> (&[i16], &[i16], i64) {
        let k = if self.kv > 1 { ((n.max(2) as usize - 2) / 4).min(7) } else { 0 };
        let (w1, w2) = self.ow[2 * self.h * k..2 * self.h * (k + 1)].split_at(self.h);
        (w1, w2, self.ob[k] as i64)
    }
    #[inline(always)]
    pub fn yari(&self, a: &[i16], w: &[i16]) -> i64 { if self.fast { dot(a, w) } else { slow(a, w) } }
    #[inline(always)]
    pub fn puan(sum: i64, ob: i64) -> i32 { ((sum / QA as i64 + ob) * SCALE as i64 / (QA * QB) as i64) as i32 }
}
fn slow(a: &[i16], w: &[i16]) -> i64 {
    a.iter().zip(w).map(|(x, w)| { let x = (*x as i32).clamp(0, QA); (x * x) as i64 * *w as i64 }).sum()
}
#[cfg(all(target_arch = "wasm32", target_feature = "simd128"))]
fn dot(a: &[i16], w: &[i16]) -> i64 {
    let n = a.len().min(w.len()) / 16;
    unsafe {
        let (z, q) = (i16x8_splat(0), i16x8_splat(QA as i16));
        let (mut s0, mut s1) = (i32x4_splat(0), i32x4_splat(0));
        let (pa, pw) = (a.as_ptr() as *const v128, w.as_ptr() as *const v128);
        for i in 0..n {
            let i = i * 2;
            let (x0, x1) = (i16x8_min(i16x8_max(v128_load(pa.add(i)), z), q), i16x8_min(i16x8_max(v128_load(pa.add(i + 1)), z), q));
            s0 = i32x4_add(s0, i32x4_dot_i16x8(i16x8_mul(x0, v128_load(pw.add(i))), x0));
            s1 = i32x4_add(s1, i32x4_dot_i16x8(i16x8_mul(x1, v128_load(pw.add(i + 1))), x1));
        }
        topla(i32x4_add(s0, s1))
    }
}
#[cfg(not(all(target_arch = "wasm32", target_feature = "simd128")))]
fn dot(a: &[i16], w: &[i16]) -> i64 {
    // 64'lük bloklar: blok toplamı i32'ye sığar (64*255*32640 < 2^31)
    a.chunks(64).zip(w.chunks(64)).map(|(a, w)| {
        a.iter().zip(w).map(|(x, w)| { let x = (*x).clamp(0, QA as i16); x.wrapping_mul(*w) as i32 * x as i32 }).sum::<i32>() as i64
    }).sum()
}
/// dst = src + ekler - çıkarılanlar
#[inline(always)]
pub fn upd(dst: &mut [i16], src: &[i16], add: &[&[i16]], sub: &[&[i16]]) {
    let n = dst.len();
    let src = &src[..n];
    match (add, sub) {
        ([a], [b]) => { let (a, b) = (&a[..n], &b[..n]); for i in 0..n { dst[i] = src[i].wrapping_add(a[i]).wrapping_sub(b[i]) } }
        ([a], [b, c]) => { let (a, b, c) = (&a[..n], &b[..n], &c[..n]); for i in 0..n { dst[i] = src[i].wrapping_add(a[i]).wrapping_sub(b[i]).wrapping_sub(c[i]) } }
        ([a, d], [b, c]) => { let (a, b, c, d) = (&a[..n], &b[..n], &c[..n], &d[..n]); for i in 0..n { dst[i] = src[i].wrapping_add(a[i]).wrapping_add(d[i]).wrapping_sub(b[i]).wrapping_sub(c[i]) } }
        _ => {
            dst.copy_from_slice(src);
            for a in add { for i in 0..n { dst[i] = dst[i].wrapping_add(a[i]) } }
            for b in sub { for i in 0..n { dst[i] = dst[i].wrapping_sub(b[i]) } }
        }
    }
}
/// `upd` + `dot(dst, w)` tek geçişte: yeni toplam yazılırken çıkış katmanı da hesaplanır (yalnızca `fast` ağlar)
#[cfg(all(target_arch = "wasm32", target_feature = "simd128"))]
#[inline(always)]
pub fn upd_dot(dst: &mut [i16], src: &[i16], add: &[&[i16]], sub: &[&[i16]], w: &[i16]) -> i64 {
    match (add, sub) {
        ([a], [b]) => gecis(dst, src, w, [a, b], |s, [a, b]| i16x8_sub(i16x8_add(s, a), b)),
        ([a], [b, c]) => gecis(dst, src, w, [a, b, c], |s, [a, b, c]| i16x8_sub(i16x8_sub(i16x8_add(s, a), b), c)),
        ([a, d], [b, c]) => gecis(dst, src, w, [a, d, b, c], |s, [a, d, b, c]| i16x8_sub(i16x8_sub(i16x8_add(i16x8_add(s, a), d), b), c)),
        _ => { upd(dst, src, add, sub); dot(dst, w) }
    }
}
#[cfg(not(all(target_arch = "wasm32", target_feature = "simd128")))]
#[inline(always)]
pub fn upd_dot(dst: &mut [i16], src: &[i16], add: &[&[i16]], sub: &[&[i16]], w: &[i16]) -> i64 { upd(dst, src, add, sub); dot(dst, w) }
#[cfg(all(target_arch = "wasm32", target_feature = "simd128"))]
use core::arch::wasm32::*;
/// h 16'nın katı olduğundan adım 16 öğe; iki ayrı toplam bağımlılık zincirini kısaltır
#[cfg(all(target_arch = "wasm32", target_feature = "simd128"))]
#[inline(always)]
fn gecis<const K: usize>(dst: &mut [i16], src: &[i16], w: &[i16], r: [&[i16]; K], f: impl Fn(v128, [v128; K]) -> v128) -> i64 {
    let n = dst.len();
    assert!(src.len() == n && w.len() == n && r.iter().all(|x| x.len() == n));
    unsafe {
        let (ps, pw, pd) = (src.as_ptr() as *const v128, w.as_ptr() as *const v128, dst.as_mut_ptr() as *mut v128);
        let pr = r.map(|x| x.as_ptr() as *const v128);
        let (z, q) = (i16x8_splat(0), i16x8_splat(QA as i16));
        let (mut s0, mut s1) = (i32x4_splat(0), i32x4_splat(0));
        for i in 0..n / 16 {
            let i = i * 2;
            let v0 = f(v128_load(ps.add(i)), pr.map(|p| v128_load(p.add(i))));
            let v1 = f(v128_load(ps.add(i + 1)), pr.map(|p| v128_load(p.add(i + 1))));
            v128_store(pd.add(i), v0);
            v128_store(pd.add(i + 1), v1);
            let (x0, x1) = (i16x8_min(i16x8_max(v0, z), q), i16x8_min(i16x8_max(v1, z), q));
            s0 = i32x4_add(s0, i32x4_dot_i16x8(i16x8_mul(x0, v128_load(pw.add(i))), x0));
            s1 = i32x4_add(s1, i32x4_dot_i16x8(i16x8_mul(x1, v128_load(pw.add(i + 1))), x1));
        }
        topla(i32x4_add(s0, s1))
    }
}
#[cfg(all(target_arch = "wasm32", target_feature = "simd128"))]
#[inline(always)]
fn topla(s: v128) -> i64 { i32x4_extract_lane::<0>(s) as i64 + i32x4_extract_lane::<1>(s) as i64 + i32x4_extract_lane::<2>(s) as i64 + i32x4_extract_lane::<3>(s) as i64 }
