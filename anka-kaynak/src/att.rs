//! Saldırı tabloları. Kare: a1=0 .. h8=63. Kaydıran taşlar: "engel farkı" (clz/ctz tabanlı, küçük tablo; wasm'da
//! i64.clz yerel komut, önbellek dostu). `magic` özelliği karşılaştırma ölçümü içindir.
pub const FA: u64 = 0x0101010101010101;
pub const FH: u64 = FA << 7;
const fn step(s: i32, d: &[(i32, i32)]) -> u64 {
    let (f, r) = (s & 7, s >> 3);
    let mut b = 0u64;
    let mut i = 0;
    while i < d.len() {
        let (x, y) = (f + d[i].0, r + d[i].1);
        if x >= 0 && x < 8 && y >= 0 && y < 8 { b |= 1 << (y * 8 + x) }
        i += 1;
    }
    b
}
const fn table(d: &[(i32, i32)]) -> [u64; 64] {
    let mut t = [0u64; 64];
    let mut s = 0;
    while s < 64 { t[s] = step(s as i32, d); s += 1 }
    t
}
pub static KNIGHT: [u64; 64] = table(&[(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]);
pub static KING: [u64; 64] = table(&[(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]);
pub static PAWN: [[u64; 64]; 2] = [table(&[(1, 1), (-1, 1)]), table(&[(1, -1), (-1, -1)])];
const fn ray(s: i32, dx: i32, dy: i32) -> u64 {
    let (mut x, mut y) = ((s & 7) + dx, (s >> 3) + dy);
    let mut b = 0u64;
    while x >= 0 && x < 8 && y >= 0 && y < 8 { b |= 1 << (y * 8 + x); x += dx; y += dy }
    b
}
/// [kare][çizgi] = (alt yarı, üst yarı); çizgi 0 sütun 1 yatay 2-3 çaprazlar
pub static LN: [[(u64, u64); 4]; 64] = {
    let mut t = [[(0u64, 0u64); 4]; 64];
    let mut s = 0;
    while s < 64 {
        let q = s as i32;
        t[s] = [(ray(q, 0, -1), ray(q, 0, 1)), (ray(q, -1, 0), ray(q, 1, 0)), (ray(q, -1, -1), ray(q, 1, 1)), (ray(q, 1, -1), ray(q, -1, 1))];
        s += 1;
    }
    t
};
#[inline(always)]
fn od(l: &(u64, u64), occ: u64) -> u64 {
    let lo = l.0 & occ;
    let hi = l.1 & occ;
    let ms = !0u64 << (63 - (lo | 1).leading_zeros()); // alt engelden yukarısı
    let ls = hi & hi.wrapping_neg();
    (l.0 | l.1) & ms.wrapping_add(ls << 1)
}
#[cfg(not(feature = "magic"))]
#[inline(always)]
pub fn bishop(s: usize, occ: u64) -> u64 { let l = &LN[s & 63]; od(&l[2], occ) | od(&l[3], occ) }
#[cfg(not(feature = "magic"))]
#[inline(always)]
pub fn rook(s: usize, occ: u64) -> u64 { let l = &LN[s & 63]; od(&l[0], occ) | od(&l[1], occ) }

#[cfg(feature = "magic")]
mod mg {
    use super::*;
    #[derive(Clone, Copy)]
    pub struct M { pub m: u64, pub k: u64, pub o: u32, pub sh: u32 }
    pub static mut MM: [[M; 64]; 2] = [[M { m: 0, k: 0, o: 0, sh: 0 }; 64]; 2];
    pub static mut TB: [u64; 107648] = [0; 107648];
    pub fn init() {
        unsafe {
            if (*(&raw const MM))[0][0].m != 0 { return }
            let mut sd = 0x1234567u64;
            let mut rnd = || { sd ^= sd >> 12; sd ^= sd << 25; sd ^= sd >> 27; sd.wrapping_mul(0x2545F4914F6CDD1D) };
            let mut off = 0usize;
            for y in 0..2 { for s in 0..64usize {
                let att = |o: u64| { let l = &LN[s]; if y == 0 { od(&l[0], o) | od(&l[1], o) } else { od(&l[2], o) | od(&l[3], o) } };
                let (r, f) = (s >> 3, s & 7);
                let mut e = 0;
                if r != 0 { e |= 0xFF } if r != 7 { e |= 0xFFu64 << 56 } if f != 0 { e |= FA } if f != 7 { e |= FH }
                let m = att(0) & !e; let n = m.count_ones(); let sh = 64 - n;
                let mut subs = vec![]; let mut b = 0u64;
                loop { subs.push((b, att(b))); b = b.wrapping_sub(m) & m; if b == 0 { break } }
                'k: loop {
                    let k = rnd() & rnd() & rnd();
                    let mut t = vec![0u64; 1 << n];
                    for &(b, a) in &subs { let i = (b.wrapping_mul(k) >> sh) as usize; if t[i] == 0 { t[i] = a } else if t[i] != a { continue 'k } }
                    for (i, v) in t.iter().enumerate() { (*(&raw mut TB))[off + i] = *v }
                    (*(&raw mut MM))[y][s] = M { m, k, o: off as u32, sh };
                    off += 1 << n; break;
                }
            } }
        }
    }
    #[inline(always)]
    pub fn at(y: usize, s: usize, occ: u64) -> u64 { unsafe { let m = &(*(&raw const MM))[y][s & 63]; *(*(&raw const TB)).get_unchecked(m.o as usize + ((occ & m.m).wrapping_mul(m.k) >> m.sh) as usize) } }
}
#[cfg(feature = "magic")]
#[inline(always)]
pub fn rook(s: usize, occ: u64) -> u64 { mg::at(0, s, occ) }
#[cfg(feature = "magic")]
#[inline(always)]
pub fn bishop(s: usize, occ: u64) -> u64 { mg::at(1, s, occ) }
pub fn init() { #[cfg(feature = "magic")] mg::init() }

/// iki kare arası (uçlar hariç) ve ikisinden geçen tam çizgi
pub static BTW: [[u64; 64]; 64] = pairs().0;
pub static LINE: [[u64; 64]; 64] = pairs().1;
const fn pairs() -> ([[u64; 64]; 64], [[u64; 64]; 64]) {
    let mut bt = [[0u64; 64]; 64];
    let mut li = [[0u64; 64]; 64];
    let d = [(0, 1), (1, 0), (1, 1), (1, -1), (0, -1), (-1, 0), (-1, -1), (-1, 1)];
    let mut s = 0;
    while s < 64 {
        let mut i = 0;
        while i < 8 {
            let (dx, dy) = d[i];
            let full = ray(s, dx, dy) | ray(s, -dx, -dy) | 1 << s;
            let (mut x, mut y) = ((s & 7) + dx, (s >> 3) + dy);
            let mut acc = 0u64;
            while x >= 0 && x < 8 && y >= 0 && y < 8 {
                let q = y * 8 + x;
                bt[s as usize][q as usize] = acc;
                li[s as usize][q as usize] = full;
                acc |= 1 << q;
                x += dx; y += dy;
            }
            i += 1;
        }
        s += 1;
    }
    (bt, li)
}
#[inline(always)]
pub fn pawn_att(c: usize, p: u64) -> u64 {
    if c == 0 { (p & !FA) << 7 | (p & !FH) << 9 } else { (p & !FA) >> 9 | (p & !FH) >> 7 }
}
