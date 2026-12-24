//! Tahta: bitboard + kare dizisi, artımlı Zobrist / kare tablosu / evre, hamle üretimi, SEE, NNUE akümülatörü.
use crate::att::*;
use crate::nnue::{upd, Net};
use crate::params::PST;
pub const NP: usize = 6; // boş kare: tür 6
pub const VAL: [i32; 8] = [100, 320, 330, 500, 900, 20000, 0, 0];
const PH: [i32; 8] = [0, 1, 1, 2, 4, 0, 0, 0];
pub const START: &str = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/// hamle: from | to<<6 | bayrak<<12 (0 düz, 1 geçerken alma, 2 rok, 3 çift adım, 4..7 terfi at/fil/kale/vezir)
pub type Mv = u16;
#[inline(always)] pub fn mf(m: Mv) -> usize { (m & 63) as usize }
#[inline(always)] pub fn mt(m: Mv) -> usize { (m >> 6 & 63) as usize }
#[inline(always)] pub fn mk(m: Mv) -> u16 { m >> 12 }
#[inline(always)] pub fn bit(s: usize) -> u64 { 1u64 << (s & 63) }
#[inline(always)] pub fn pop(b: &mut u64) -> usize { let s = b.trailing_zeros() as usize; *b &= b.wrapping_sub(1); s }

const fn mix(i: u64) -> u64 {
    let mut z = i.wrapping_add(1).wrapping_mul(0x9E3779B97F4A7C15);
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
    z ^ (z >> 31)
}
static ZP: [[u64; 64]; 16] = { let mut t = [[0; 64]; 16]; let mut p = 0; while p < 16 { let mut s = 0; while s < 64 { t[p][s] = mix((p * 64 + s) as u64); s += 1 } p += 1 } t };
static ZC: [u64; 16] = { let mut t = [0; 16]; let mut i = 0; while i < 16 { t[i] = mix(2000 + i as u64); i += 1 } t };
static ZE: [u64; 8] = { let mut t = [0; 8]; let mut i = 0; while i < 8 { t[i] = mix(3000 + i as u64); i += 1 } t };
const ZS: u64 = mix(4000);
static CRT: [u8; 64] = { let mut t = [15; 64]; t[4] = 12; t[7] = 14; t[0] = 13; t[60] = 3; t[63] = 11; t[56] = 7; t };
static PSQ: [[i32; 64]; 16] = {
    let mut t = [[0; 64]; 16];
    let mut p = 0;
    while p < 6 { let mut s = 0; while s < 64 { t[p][s] = PST[p * 64 + (s ^ 56)]; t[8 + p][s] = -PST[p * 64 + s]; s += 1 } p += 1 }
    t
};
#[derive(Clone, Copy, Default)]
struct Undo { ph: u64, chk: u64, psq: i32, phase: i32, half: i32, mv: Mv, castle: u8, ep: u8, cap: u8 }
#[derive(Clone, Copy, Default)]
struct Dirty { na: u8, ns: u8, add: [(u8, u8); 2], sub: [(u8, u8); 2] }
const HMAX: usize = 1024;
const AMAX: usize = 256;
pub struct Pos {
    pub bb: [u64; 8],
    pub col: [u64; 2],
    pub board: [u8; 64],
    pub stm: usize,
    pub hash: u64,
    /// yalnızca piyonların anahtarı
    pub ph: u64,
    /// sıradaki tarafa şah çeken taşlar
    pub chk: u64,
    pub psq: i32,
    pub phase: i32,
    pub half: i32,
    pub full: i32,
    pub castle: u8,
    pub ep: u8, // 64 = yok; yalnızca alınabilecekse
    un: [Undo; HMAX],
    pub keys: [u64; HMAX],
    pub hp: usize,
    pub game_n: usize,
    pub net: Option<Net>,
    acc: Vec<i16>,
    /// bölge başına son toplam ve o anki taşlar: şah bölge değiştirince yalnızca fark eklenir
    fin: Vec<i16>,
    finb: [[[u64; 8]; 8]; 2],
    ok: [[bool; 2]; AMAX],
    dirty: [Dirty; AMAX],
    ai: usize,
}
impl Pos {
    pub fn new() -> Pos {
        init();
        Pos { bb: [0; 8], col: [0; 2], board: [6; 64], stm: 0, hash: 0, ph: 0, chk: 0, psq: 0, phase: 0, half: 0, full: 1, castle: 0, ep: 64,
            un: [Undo::default(); HMAX], keys: [0; HMAX], hp: 0, game_n: 0, net: None, acc: vec![], fin: vec![], finb: [[[0; 8]; 8]; 2], ok: [[false; 2]; AMAX], dirty: [Dirty::default(); AMAX], ai: 0 }
    }
    #[inline(always)] pub fn occ(&self) -> u64 { self.col[0] | self.col[1] }
    #[inline(always)] pub fn pc(&self, c: usize, t: usize) -> u64 { self.bb[t & 7] & self.col[c & 1] }
    #[inline(always)] pub fn king(&self, c: usize) -> usize { self.pc(c, 5).trailing_zeros() as usize & 63 }
    #[inline(always)] pub fn at(&self, s: usize) -> usize { self.board[s & 63] as usize }
    #[inline(always)]
    fn put(&mut self, p: usize, s: usize) {
        let (p, s) = (p & 15, s & 63);
        self.board[s] = p as u8;
        self.bb[p & 7] ^= bit(s);
        self.col[p >> 3] ^= bit(s);
    }
    #[inline(always)]
    fn rem(&mut self, p: usize, s: usize) {
        self.board[s & 63] = 6;
        self.bb[p & 7] ^= bit(s);
        self.col[p >> 3 & 1] ^= bit(s);
    }
    #[inline(always)]
    fn put_h(&mut self, p: usize, s: usize) {
        self.put(p, s);
        self.hash ^= ZP[p & 15][s & 63]; self.psq += PSQ[p & 15][s & 63]; self.phase += PH[p & 7];
        if p & 7 == 0 { self.ph ^= ZP[p & 15][s & 63] }
    }
    #[inline(always)]
    fn rem_h(&mut self, p: usize, s: usize) {
        self.rem(p, s);
        self.hash ^= ZP[p & 15][s & 63]; self.psq -= PSQ[p & 15][s & 63]; self.phase -= PH[p & 7];
        if p & 7 == 0 { self.ph ^= ZP[p & 15][s & 63] }
    }
    fn set_ep(&mut self, s: usize) {
        // yalnızca sıradaki tarafın bir piyonu alabilecekse
        if PAWN[self.stm ^ 1][s & 63] & self.pc(self.stm, 0) != 0 { self.ep = s as u8; self.hash ^= ZE[s & 7] }
    }
    pub fn set_fen(&mut self, fen: &str) -> bool {
        self.bb = [0; 8]; self.col = [0; 2]; self.board = [6; 64]; self.hash = 0; self.ph = 0; self.psq = 0; self.phase = 0; self.ep = 64; self.hp = 0; self.game_n = 0;
        let mut it = fen.split_whitespace();
        let (mut r, mut f) = (7i32, 0i32);
        for ch in it.next().unwrap_or("").bytes() {
            match ch {
                b'/' => { r -= 1; f = 0 }
                b'1'..=b'8' => f += (ch - b'0') as i32,
                _ => {
                    if let Some(t) = b"pnbrqk".iter().position(|x| *x == ch.to_ascii_lowercase()) {
                        if r < 0 || f > 7 { return false }
                        self.put_h(t | if ch.is_ascii_lowercase() { 8 } else { 0 }, (r * 8 + f) as usize);
                    }
                    f += 1
                }
            }
        }
        if self.pc(0, 5).count_ones() != 1 || self.pc(1, 5).count_ones() != 1 { return false }
        self.stm = (it.next() == Some("b")) as usize;
        let ca = it.next().unwrap_or("-");
        self.castle = [("K", 1), ("Q", 2), ("k", 4), ("q", 8)].iter().map(|(c, v)| if ca.contains(c) { *v } else { 0 }).sum();
        if self.stm == 1 { self.hash ^= ZS }
        self.hash ^= ZC[self.castle as usize];
        let e = it.next().unwrap_or("-").as_bytes();
        self.half = it.next().and_then(|x| x.parse().ok()).unwrap_or(0);
        self.full = it.next().and_then(|x| x.parse().ok()).unwrap_or(1);
        if e.len() == 2 && (b'a'..=b'h').contains(&e[0]) {
            let s = (e[0] - b'a') as usize + if self.stm == 0 { 40 } else { 16 };
            let victim = if self.stm == 0 { s - 8 } else { s + 8 };
            if self.at(victim) == (self.stm ^ 1) << 3 { self.set_ep(s) }
        }
        self.chk = self.checkers();
        self.acc_reset();
        true
    }
    pub fn fen(&self) -> String {
        let mut o = String::new();
        for r in (0..8).rev() {
            let mut e = 0;
            for f in 0..8 {
                let p = self.at(r * 8 + f);
                if p == 6 { e += 1; continue }
                if e > 0 { o += &e.to_string(); e = 0 }
                let c = b"pnbrqk"[p & 7] as char;
                o.push(if p < 8 { c.to_ascii_uppercase() } else { c });
            }
            if e > 0 { o += &e.to_string() }
            if r > 0 { o.push('/') }
        }
        o += if self.stm == 0 { " w " } else { " b " };
        for (i, c) in "KQkq".chars().enumerate() { if self.castle >> i & 1 == 1 { o.push(c) } }
        if self.castle == 0 { o.push('-') }
        o.push(' ');
        if self.ep < 64 { o += &sq_name(self.ep as usize) } else { o.push('-') }
        o + &format!(" {} {}", self.half, self.full)
    }
    /// s karesine saldıran bütün taşlar
    #[inline(always)]
    pub fn attackers(&self, s: usize, occ: u64) -> u64 {
        let s = s & 63;
        PAWN[1][s] & self.pc(0, 0) | PAWN[0][s] & self.pc(1, 0) | KNIGHT[s] & self.bb[1] | KING[s] & self.bb[5]
            | bishop(s, occ) & (self.bb[2] | self.bb[4]) | rook(s, occ) & (self.bb[3] | self.bb[4])
    }
    #[inline(always)]
    pub fn attacked(&self, s: usize, by: usize, occ: u64) -> bool {
        let s = s & 63;
        let e = self.col[by & 1];
        if (PAWN[by & 1 ^ 1][s] & self.bb[0] | KNIGHT[s] & self.bb[1] | KING[s] & self.bb[5]) & e != 0 { return true }
        bishop(s, occ) & (self.bb[2] | self.bb[4]) & e != 0 || rook(s, occ) & (self.bb[3] | self.bb[4]) & e != 0
    }
    #[inline(always)]
    pub fn checkers(&self) -> u64 { self.attackers(self.king(self.stm), self.occ()) & self.col[self.stm ^ 1] }
    /// c'nin şahının önündeki tek engeller (rakip kaydıran taşlara karşı); of: hangi renkten kaydıran
    #[inline(always)]
    pub fn blockers(&self, k: usize, by: usize) -> u64 {
        let occ = self.occ();
        let l = &LN[k & 63];
        let mut sn = ((l[0].0 | l[0].1 | l[1].0 | l[1].1) & (self.bb[3] | self.bb[4]) | (l[2].0 | l[2].1 | l[3].0 | l[3].1) & (self.bb[2] | self.bb[4])) & self.col[by & 1];
        let mut r = 0;
        while sn != 0 {
            let s = pop(&mut sn);
            let b = BTW[k & 63][s & 63] & occ;
            if b & b.wrapping_sub(1) == 0 { r |= b }
        }
        r
    }
    #[inline(always)] pub fn pinned(&self) -> u64 { self.blockers(self.king(self.stm), self.stm ^ 1) & self.col[self.stm] }
    /// sözde yasal hamleler; şah altındayken yalnızca kaçışlar (açmaz denetimi `legal`de)
    pub fn gen(&self, out: &mut [Mv], caps: bool) -> usize {
        let us = self.stm;
        let (own, opp) = (self.col[us], self.col[us ^ 1]);
        let occ = own | opp;
        let k = self.king(us);
        let mut n = 0;
        macro_rules! push { ($m:expr) => {{ if n < out.len() { out[n] = $m; n += 1 } }} }
        macro_rules! ser { ($f:expr, $b:expr) => {{ let mut b = $b; while b != 0 { let t = pop(&mut b); push!(($f | t << 6) as Mv) } }} }
        let mut tgt = if caps { opp } else { !own };
        ser!(k, KING[k] & tgt);
        if self.chk != 0 {
            if self.chk & (self.chk - 1) != 0 { return n }
            tgt &= self.chk | BTW[k][self.chk.trailing_zeros() as usize & 63];
        }
        let mut b = self.pc(us, 1); while b != 0 { let s = pop(&mut b); ser!(s, KNIGHT[s & 63] & tgt) }
        let mut b = self.pc(us, 2) | self.pc(us, 4); while b != 0 { let s = pop(&mut b); ser!(s, bishop(s, occ) & tgt) }
        let mut b = self.pc(us, 3) | self.pc(us, 4); while b != 0 { let s = pop(&mut b); ser!(s, rook(s, occ) & tgt) }
        // piyonlar
        let p = self.pc(us, 0);
        let ptg = if self.chk != 0 { self.chk | BTW[k][self.chk.trailing_zeros() as usize & 63] } else { !0 };
        let last = if us == 0 { 0xFFu64 << 56 } else { 0xFF };
        let (one, two, l, r, d1, dl, dr): (u64, u64, u64, u64, i32, i32, i32) = if us == 0 {
            let o = p << 8 & !occ; (o, (o & 0xFF0000) << 8 & !occ, (p & !FA) << 7 & opp, (p & !FH) << 9 & opp, 8, 7, 9)
        } else {
            let o = p >> 8 & !occ; (o, (o & 0xFF0000000000) >> 8 & !occ, (p & !FA) >> 9 & opp, (p & !FH) >> 7 & opp, -8, -9, -7)
        };
        for (bb, d) in [(l, dl), (r, dr), (one, d1)] {
            let mut b = bb & ptg & last;
            while b != 0 { let t = pop(&mut b); let f = (t as i32 - d) as usize; for x in [7u16, 6, 5, 4] { push!((f | t << 6) as Mv | x << 12) } }
        }
        for (bb, d) in [(l, dl), (r, dr)] { let mut b = bb & ptg & !last; while b != 0 { let t = pop(&mut b); push!(((t as i32 - d) as usize | t << 6) as Mv) } }
        if self.ep < 64 {
            let e = self.ep as usize;
            let mut b = PAWN[us ^ 1][e & 63] & p;
            while b != 0 { let f = pop(&mut b); push!((f | e << 6) as Mv | 1 << 12) }
        }
        if !caps {
            let mut b = one & ptg & !last; while b != 0 { let t = pop(&mut b); push!(((t as i32 - d1) as usize | t << 6) as Mv) }
            let mut b = two & ptg; while b != 0 { let t = pop(&mut b); push!(((t as i32 - 2 * d1) as usize | t << 6) as Mv | 3 << 12) }
            if self.chk == 0 {
                let c = self.castle >> (2 * us);
                let h = us * 56;
                let rk = self.pc(us, 3);
                if k == h + 4 {
                    if c & 1 != 0 && occ & 0x60 << h == 0 && rk & bit(h + 7) != 0 && !self.attacked(h + 5, us ^ 1, occ) && !self.attacked(h + 6, us ^ 1, occ) { push!((k | (h + 6) << 6) as Mv | 2 << 12) }
                    if c & 2 != 0 && occ & 0xE << h == 0 && rk & bit(h) != 0 && !self.attacked(h + 3, us ^ 1, occ) && !self.attacked(h + 2, us ^ 1, occ) { push!((k | (h + 2) << 6) as Mv | 2 << 12) }
                }
            }
        }
        n
    }
    #[inline(always)]
    pub fn legal(&self, m: Mv, pinned: u64) -> bool {
        let (f, t) = (mf(m), mt(m));
        let us = self.stm;
        let k = self.king(us);
        if f == k { return mk(m) == 2 || !self.attacked(t, us ^ 1, self.occ() ^ bit(f)) }
        if mk(m) == 1 {
            let cap = t ^ 8;
            let occ = self.occ() ^ bit(f) ^ bit(t) ^ bit(cap);
            return self.attackers(k, occ) & self.col[us ^ 1] & !bit(cap) == 0;
        }
        pinned & bit(f) == 0 || LINE[k][f] & bit(t) != 0
    }
    /// sessiz (terfisiz, alışsız) hamle şah çekiyor mu; kd/kr: rakip şahtan çapraz/düz bakış, disc: açarak şah adayları
    #[inline(always)]
    pub fn quiet_checks(&self, m: Mv, disc: u64) -> bool {
        let (f, t) = (mf(m), mt(m));
        let k = self.king(self.stm ^ 1);
        if mk(m) == 2 { let (rf, rt) = if t > f { (t + 1, t - 1) } else { (t - 2, t + 1) }; return rook(k, self.occ() ^ bit(f) ^ bit(t) ^ bit(rf) ^ bit(rt)) & bit(rt) != 0 }
        if disc & bit(f) != 0 && LINE[k][f] & bit(t) == 0 { return true }
        let occ = self.occ() ^ bit(f) ^ bit(t);
        match self.at(f) & 7 {
            0 => PAWN[self.stm][t] & bit(k) != 0,
            1 => KNIGHT[t] & bit(k) != 0,
            2 => bishop(t, occ) & bit(k) != 0,
            3 => rook(t, occ) & bit(k) != 0,
            4 => (bishop(t, occ) | rook(t, occ)) & bit(k) != 0,
            _ => false,
        }
    }
    #[inline(always)]
    fn save(&mut self, m: Mv, cap: u8) {
        let i = self.hp & (HMAX - 1);
        self.un[i] = Undo { ph: self.ph, chk: self.chk, psq: self.psq, phase: self.phase, half: self.half, mv: m, castle: self.castle, ep: self.ep, cap };
        self.keys[i] = self.hash;
        self.hp += 1;
    }
    pub fn make(&mut self, m: Mv) {
        let (f, t, k) = (mf(m), mt(m), mk(m));
        let us = self.stm;
        let p = self.at(f);
        let cs = if k == 1 { t ^ 8 } else { t };
        let cap = self.at(cs);
        self.save(m, cap as u8);
        if self.ep < 64 { self.hash ^= ZE[self.ep as usize & 7]; self.ep = 64 }
        let mut d = Dirty::default();
        if cap != 6 { self.rem_h(cap, cs); d.sub[1] = (cap as u8, cs as u8); d.ns = 1 }
        self.rem_h(p, f);
        let np = if k >= 4 { us << 3 | (k as usize - 3) } else { p };
        self.put_h(np, t);
        d.sub[0] = (p as u8, f as u8); d.ns += 1;
        d.add[0] = (np as u8, t as u8); d.na = 1;
        if k == 2 {
            let (rf, rt) = if t > f { (t + 1, t - 1) } else { (t - 2, t + 1) };
            let r = us << 3 | 3;
            self.rem_h(r, rf); self.put_h(r, rt);
            d.sub[1] = (r as u8, rf as u8); d.ns = 2; d.add[1] = (r as u8, rt as u8); d.na = 2;
        }
        let nc = self.castle & CRT[f] & CRT[t];
        if nc != self.castle { self.hash ^= ZC[self.castle as usize & 15] ^ ZC[nc as usize & 15]; self.castle = nc }
        self.half = if p & 7 == 0 || cap != 6 { 0 } else { self.half + 1 };
        self.full += us as i32;
        self.stm = us ^ 1;
        self.hash ^= ZS;
        if k == 3 { self.set_ep((f + t) / 2) }
        self.chk = self.checkers();
        self.ai += 1;
        if self.net.is_some() { let i = self.ai & (AMAX - 1); self.ok[i] = [false; 2]; self.dirty[i] = d }
    }
    pub fn unmake(&mut self) {
        self.hp -= 1;
        self.ai -= 1;
        let u = self.un[self.hp & (HMAX - 1)];
        let m = u.mv;
        let (f, t, k) = (mf(m), mt(m), mk(m));
        self.stm ^= 1;
        let us = self.stm;
        let p = self.at(t);
        self.rem(p, t);
        self.put(if k >= 4 { us << 3 } else { p }, f);
        if u.cap != 6 { self.put(u.cap as usize, if k == 1 { t ^ 8 } else { t }) }
        if k == 2 { let (rf, rt) = if t > f { (t + 1, t - 1) } else { (t - 2, t + 1) }; self.rem(us << 3 | 3, rt); self.put(us << 3 | 3, rf) }
        self.full -= us as i32;
        self.restore(&u);
    }
    #[inline(always)]
    fn restore(&mut self, u: &Undo) {
        self.ph = u.ph; self.chk = u.chk; self.psq = u.psq; self.phase = u.phase; self.half = u.half; self.castle = u.castle; self.ep = u.ep;
        self.hash = self.keys[self.hp & (HMAX - 1)];
    }
    pub fn make_null(&mut self) {
        self.save(0, 6);
        if self.ep < 64 { self.hash ^= ZE[self.ep as usize & 7]; self.ep = 64 }
        self.stm ^= 1; self.hash ^= ZS; self.half += 1; self.chk = 0;
        self.ai += 1;
        if self.net.is_some() { let i = self.ai & (AMAX - 1); self.ok[i] = [false; 2]; self.dirty[i] = Dirty::default() }
    }
    pub fn unmake_null(&mut self) {
        self.hp -= 1; self.ai -= 1; self.stm ^= 1;
        let u = self.un[self.hp & (HMAX - 1)];
        self.restore(&u);
    }
    /// m'nin malzeme kazancı >= thr mi
    pub fn see_ge(&self, m: Mv, thr: i32) -> bool {
        let (f, t, k) = (mf(m), mt(m), mk(m));
        if k == 2 { return 0 >= thr }
        let mut occ = self.occ() ^ bit(f) | bit(t);
        let mut gain = VAL[self.at(t) & 7];
        let mut on = VAL[self.at(f) & 7];
        if k == 1 { gain = 100; occ ^= bit(t ^ 8) }
        if k >= 4 { on = VAL[k as usize - 3]; gain += on - 100 }
        let mut bal = gain - thr;
        if bal < 0 { return false }
        bal -= on;
        if bal >= 0 { return true }
        let (dg, rq) = (self.bb[2] | self.bb[4], self.bb[3] | self.bb[4]);
        let mut att = self.attackers(t, occ) & occ;
        let mut side = self.stm ^ 1;
        // sıradaki taraf alamazsa kaybeder; res: son sözü söyleyen m'nin sahibi mi
        loop {
            let my = att & self.col[side];
            if my == 0 { break }
            let mut y = 0;
            while y < 5 && my & self.bb[y] == 0 { y += 1 }
            if y == 5 && att & self.col[side ^ 1] != 0 { break }
            let b = my & self.bb[y];
            occ ^= b & b.wrapping_neg();
            if y == 0 || y == 2 || y == 4 { att |= bishop(t, occ) & dg }
            if y == 3 || y == 4 { att |= rook(t, occ) & rq }
            att &= occ;
            side ^= 1;
            bal = -bal - 1 - VAL[y];
            if bal >= 0 { break }
        }
        side != self.stm
    }
    // --- NNUE akümülatörü ---
    pub fn acc_reset(&mut self) {
        self.ai = 0; self.ok[0] = [false; 2];
        if let Some(n) = &self.net {
            self.acc.resize(AMAX * 2 * n.h, 0);
            self.finb = [[[0; 8]; 8]; 2]; self.fin.clear();
            for _ in 0..16 { self.fin.extend_from_slice(&n.fb) }
        }
    }
    fn refresh(&mut self, i: usize, c: usize) {
        let ks = self.king(c) ^ (56 * c);
        let Some(n) = &self.net else { return };
        let (h, y) = (n.h, n.yon(ks));
        let k = y.0 / 768 + 4 * (y.1 & 1);
        let a = &mut self.fin[(c * 8 + k) * h..(c * 8 + k + 1) * h];
        let e = &mut self.finb[c][k];
        for o in 0..2 { for t in 0..6 {
            let (yeni, eski) = (self.bb[t] & self.col[o], e[t] & e[6 + o]);
            let (mut g, mut z) = (yeni & !eski, eski & !yeni);
            let p = (o << 3 | t) as u8;
            while g != 0 { let s = pop(&mut g); for (x, w) in a.iter_mut().zip(n.row(y.0 + feat(c, p, (s ^ y.1) as u8))) { *x = x.wrapping_add(*w) } }
            while z != 0 { let s = pop(&mut z); for (x, w) in a.iter_mut().zip(n.row(y.0 + feat(c, p, (s ^ y.1) as u8))) { *x = x.wrapping_sub(*w) } }
        } }
        *e = [self.bb[0], self.bb[1], self.bb[2], self.bb[3], self.bb[4], self.bb[5], self.col[0], self.col[1]];
        self.acc[(i * 2 + c) * h..(i * 2 + c + 1) * h].copy_from_slice(a);
        self.ok[i][c] = true;
    }
    fn acc_ready(&mut self, c: usize) {
        let i = self.ai & (AMAX - 1);
        if self.ok[i][c] { return }
        let ks = self.king(c) ^ (56 * c);
        let Some(n) = &self.net else { return };
        let y = n.yon(ks);
        let mut j = i;
        while j > 0 && !self.ok[j][c] {
            let d = &self.dirty[j];
            // şah bölge değiştirdiyse bu bakış baştan toplanır
            if d.ns > 0 && d.sub[0].0 as usize == c << 3 | 5 && n.yon(d.sub[0].1 as usize ^ (56 * c)) != y { return self.refresh(i, c) }
            j -= 1
        }
        if !self.ok[j][c] || i - j > 8 { return self.refresh(i, c) }
        let h = n.h;
        for x in j + 1..=i {
            let d = self.dirty[x];
            let (lo, hi) = self.acc.split_at_mut(x * 2 * h);
            let src = &lo[((x - 1) * 2 + c) * h..((x - 1) * 2 + c + 1) * h];
            let r = |q: (u8, u8)| if q.0 & 7 < 6 { n.row(y.0 + feat(c, q.0, q.1 ^ y.1 as u8)) } else { &n.fb[..] };
            let (a, s) = ([r(d.add[0]), r(d.add[1])], [r(d.sub[0]), r(d.sub[1])]);
            upd(&mut hi[c * h..(c + 1) * h], src, &a[..d.na as usize], &s[..d.ns as usize]);
            self.ok[x][c] = true;
        }
    }
    pub fn nn_eval(&mut self) -> i32 {
        self.acc_ready(0); self.acc_ready(1);
        let Some(n) = &self.net else { return 0 };
        let i = self.ai & (AMAX - 1);
        let h = n.h;
        let (a, b) = self.acc[i * 2 * h..(i + 1) * 2 * h].split_at(h);
        let c = (self.col[0] | self.col[1]).count_ones();
        if self.stm == 0 { n.out(a, b, c) } else { n.out(b, a, c) }
    }
    pub fn nn_scratch(&mut self) -> i32 { let i = self.ai & (AMAX - 1); self.refresh(i, 0); self.refresh(i, 1); self.nn_eval() }
    pub fn legal_list(&self) -> Vec<Mv> {
        let mut b = [0; 256];
        let n = self.gen(&mut b, false);
        let p = self.pinned();
        b[..n].iter().copied().filter(|m| self.legal(*m, p)).collect()
    }
    pub fn perft(&mut self, d: u32) -> u64 {
        if d == 0 { return 1 }
        let mut b = [0; 256];
        let n = self.gen(&mut b, false);
        let p = self.pinned();
        let mut c = 0;
        for &m in &b[..n] { if self.legal(m, p) { if d == 1 { c += 1 } else { self.make(m); c += self.perft(d - 1); self.unmake() } } }
        c
    }
    pub fn insuff(&self) -> bool {
        self.bb[0] | self.bb[3] | self.bb[4] == 0 && { let x = self.bb[1] | self.bb[2]; (x & self.col[0]).count_ones() <= 1 && (x & self.col[1]).count_ones() <= 1 }
    }
}
#[inline(always)]
pub fn feat(c: usize, p: u8, s: u8) -> usize { 384 * ((p >> 3) as usize ^ c) + 64 * (p & 7) as usize + (s as usize ^ (56 * c)) }
pub fn sq_name(s: usize) -> String { format!("{}{}", (b'a' + (s & 7) as u8) as char, (s >> 3) + 1) }
pub fn uci(m: Mv) -> String { let mut o = sq_name(mf(m)) + &sq_name(mt(m)); if mk(m) >= 4 { o.push(b"nbrq"[mk(m) as usize - 4] as char) } o }
