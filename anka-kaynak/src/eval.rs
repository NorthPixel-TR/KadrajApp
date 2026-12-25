//! Elle yazılmış değerlendirme (m6.js ile birebir aynı puan). mg/eg tek i32'de paketli.
use crate::att::*;
use crate::params::*;
use crate::pos::*;
#[derive(Clone, Copy, Default)]
pub struct PawnEnt { key: u64, passed: u64, sc: i32 }
pub const PHN: usize = 1 << 13;
#[inline(always)] fn mg(v: i32) -> i32 { v as i16 as i32 }
#[inline(always)] fn eg(v: i32) -> i32 { (v.wrapping_add(0x8000)) >> 16 }
#[inline(always)] pub fn taper(v: i32, phase: i32) -> i32 { let p = phase.min(24); (mg(v) * p + eg(v) * (24 - p)) / 24 }
const DARK: u64 = 0xAA55AA55AA55AA55;
fn dist(a: usize, b: usize) -> i32 { let (a, b) = (a as i32, b as i32); ((a >> 3) - (b >> 3)).abs().max(((a & 7) - (b & 7)).abs()) }
static CD: [i32; 64] = { let mut t = [0; 64]; let mut s = 0; while s < 64 {
    let (r, f) = ((s >> 3) as i32, (s & 7) as i32);
    let mr = if r < 7 - r { r } else { 7 - r }; let mf = if f < 7 - f { f } else { 7 - f };
    // |r-3.5| = 3.5 - mr; en küçüğü tabana yuvarlanır
    t[s] = 3 - (if mr < mf { mr } else { mf }) + 3 - (if mr > mf { mr } else { mf }); s += 1 } t };
#[inline(always)] fn n(b: u64) -> i32 { b.count_ones() as i32 }
#[inline(always)] fn files(b: u64) -> u64 { let mut x = b | b >> 8; x |= x >> 16; x |= x >> 32; (x & 0xFF) * FA }
#[inline(always)] fn sides(b: u64) -> u64 { (b & !FA) >> 1 | (b & !FH) << 1 }
fn up(b: u64) -> u64 { let mut x = b | b << 8; x |= x << 16; x | x << 32 }
fn down(b: u64) -> u64 { let mut x = b | b >> 8; x |= x >> 16; x | x >> 32 }

fn pawn_eval(p: &Pos) -> PawnEnt {
    let mut sc = 0;
    let mut passed = 0;
    for c in 0..2 {
        let (own, opp) = (p.pc(c, 0), p.pc(c ^ 1, 0));
        let sg = 1 - 2 * c as i32;
        let (oa, ea) = (pawn_att(c, own), pawn_att(c ^ 1, opp));
        // aynı sütunda birden çok
        let mut dbl = 0;
        for f in 0..8 { let x = n(own & FA << f); if x > 1 { dbl += x } }
        let iso = own & !sides(files(own));
        let con = own & (oa | sides(own));
        // yan sütunda aynı sırada ya da geride kendi piyonu yoksa ve önü rakip piyonca tutuluyorsa: geri kalmış
        let sup = sides(if c == 0 { up(own) } else { down(own) });
        let bk = own & !sup & if c == 0 { ea >> 8 & !(0xFFFFu64 << 48) } else { ea << 8 & !0xFFFF };
        let front = if c == 0 { down(opp) >> 8 } else { up(opp) << 8 };
        let pas = own & !(front | sides(front));
        passed |= pas;
        let mut v = dbl * DBL + n(iso) * ISO - n(bk) * BKW;
        let mut b = con; while b != 0 { let s = pop(&mut b); v += CON[(s >> 3) ^ (7 * c)] }
        let mut b = pas; while b != 0 { let s = pop(&mut b); v += PAS[(s >> 3) ^ (7 * c)] }
        sc += sg * v;
    }
    PawnEnt { key: p.ph, passed, sc }
}
pub fn eval(p: &Pos, tab: &mut [PawnEnt]) -> i32 {
    let e = &mut tab[p.ph as usize & (PHN - 1)];
    if e.key != p.ph || p.ph == 0 { *e = pawn_eval(p) }
    let mut v = p.psq + e.sc;
    let passed = e.passed;
    let occ = p.occ();
    let k = [p.king(0), p.king(1)];
    let pa = [pawn_att(0, p.pc(0, 0)), pawn_att(1, p.pc(1, 0))];
    let mut at = [KING[k[0]], KING[k[1]]];
    let mut ck = [const { std::mem::MaybeUninit::<(u64, u8)>::uninit() }; 32]; // yalnızca [..nck] okunur
    let mut nck = 0;
    let mut ku = [(0usize, 0i32); 2];
    for c in 0..2 {
        let ek = k[c ^ 1];
        let ring = KING[ek] | bit(ek);
        let (own, opp) = (p.col[c], p.col[c ^ 1]);
        let (epa, opa) = (pa[c ^ 1], pa[c]);
        let (kd, kr) = (bishop(ek, occ), rook(ek, occ));
        let pawns = p.pc(c, 0);
        let vict = opp & !p.bb[5];
        let safe = !own & !epa;
        let flip = 7 * c;
        let (mut s, mut au, mut an) = (0i32, 0usize, 0i32);
        let thr = own & epa;
        if thr & !p.bb[0] != 0 { for t in 1..5 { s += n(thr & p.bb[t]) * THR[t + 1] } }
        // önü kendi piyonuyla kapalı hafif taşlar
        let minors = p.bb[1] | p.bb[2];
        s += n(own & minors & if c == 0 { pawns >> 8 } else { pawns << 8 }) * MBP;
        let or = opa & own & if c == 0 { 0xFFFFFFu64 << 24 } else { 0xFFFFFFu64 << 16 };
        if or & minors != 0 { s += n(or & p.bb[1]) * OUT[0] + n(or & p.bb[2]) * OUT[1] }
        let mut all = 0u64;
        macro_rules! tur { ($t:expr) => {{
            let t: usize = $t;
            let mut b = own & p.bb[t];
            while b != 0 {
                let q = pop(&mut b);
                let (a, see) = match t { 1 => (KNIGHT[q & 63], KNIGHT[ek]), 2 => (bishop(q, occ), kd), 3 => (rook(q, occ), kr), _ => (bishop(q, occ) | rook(q, occ), kd | kr) };
                all |= a;
                let mob = n(a & safe) as usize;
                let h = a & !own;
                let mut x = a & vict;
                while x != 0 { let g = pop(&mut x); s += TAT[((t + 1) * 8 + (p.at(g) & 7) + 1) & 63] }
                let cs = h & see;
                if cs != 0 && nck < 32 { ck[nck].write((cs, (t + c * 8) as u8)); nck += 1 }
                let hit = h & ring != 0;
                match t {
                    1 => { s += MOBN[mob]; if hit { au += 2; an += 1 } }
                    2 => { s += MOBB[mob] + n(pawns & if bit(q) & DARK != 0 { DARK } else { !DARK }) * BPC; if hit { au += 2; an += 1 } }
                    3 => {
                        s += MOBR[mob];
                        let f = FA << (q & 7);
                        if f & pawns == 0 { s += if f & p.bb[0] == 0 { ROP } else { RSE } }
                        if (q >> 3) ^ flip == 6 { s += R7 }
                        if hit { au += 3; an += 1 }
                    }
                    _ => { s += MOBQ[mob]; if hit { au += 5; an += 1 } }
                }
            }
        }} }
        tur!(1); tur!(2); tur!(3); tur!(4);
        at[c] |= all;
        let bb = own & p.bb[2];
        if bb & bb.wrapping_sub(1) != 0 { s += BP }
        ku[c] = (au.min(47), an);
        if an > 0 {
            let q = own & p.bb[4] != 0;
            let u = ku[c].0;
            s += if an >= 2 { if q { KAT[u] } else { KAT2[u] } } else if q { KAT1[u] } else { KAT3[u] }
        }
        // şah önündeki piyon kalkanı
        let (r, f) = ((k[c] >> 3) ^ flip, k[c] & 7);
        if r <= 1 {
            // şahın sütunu ve komşuları; r1/r2: şahın bir ve iki önü
            let w = 7u64 << f >> 1 & 0xFF;
            let r1 = pawns >> 8 * ((r + 1) ^ flip) & w;
            let r2 = pawns >> 8 * ((r + 2) ^ flip) & w & !r1;
            let (n1, n2) = (n(r1), n(r2));
            let fl = files(pawns) & w;
            s += n1 * SH1 + n2 * SH2 + (n(w) - n1 - n2) * SH0 + n(w & !fl) * SHO;
        } else { s += KNB }
        if p.stm == c { s += TEMPO }
        v += if c == 0 { s } else { -s };
    }
    // geçer piyonlar
    let mut b = passed;
    while b != 0 {
        let q = pop(&mut b);
        let c = (p.at(q) >> 3) & 1;
        let st = if c == 0 { q + 8 } else { q - 8 } & 63;
        let rr = (q >> 3) ^ (7 * c);
        let mut s = PKT[rr] * dist(k[c ^ 1], st) + PKU[rr] * dist(k[c], st);
        let full = occ & bit(st) != 0;
        if full { s += PBL[rr] }
        if at[c ^ 1] & bit(st) == 0 { if !full { s += PFREE[rr] } } else if at[c] & bit(st) != 0 { s += PDEF[rr] }
        v += if c == 0 { s } else { -s };
    }
    // asılı taşlar, güvenli şah kareleri
    for c in 0..2 {
        let h = p.col[c] & at[c ^ 1] & !at[c] & !pa[c];
        let mut s = 0;
        if h != 0 { let o = if c == p.stm { 9 } else { 1 }; for t in 0..5 { s += n(h & p.bb[t]) * HANG[o + t] } }
        v += if c == 0 { s } else { -s };
    }
    for q in &ck[..nck] {
        let (cs, x) = unsafe { q.assume_init() };
        let c = (x >> 3) as usize & 1;
        let s = n(cs & !at[c ^ 1] & !pa[c ^ 1]) * SCHK[(x as usize & 7) + 1];
        v += if c == 0 { s } else { -s };
    }
    let np = |c: usize| { let o = p.col[c]; n(o & p.bb[1]) * 320 + n(o & p.bb[2]) * 330 + n(o & p.bb[3]) * 500 + n(o & p.bb[4]) * 900 };
    let (wp, bp) = (p.pc(0, 0) != 0, p.pc(1, 0) != 0);
    // iki tarafın da piyonu varsa malzeme farkı hiçbir kurala girmez
    let (wm, bm) = if wp && bp { (0, 0) } else { (np(0), np(1)) };
    let mut e = eg(v);
    if wm - bm >= 400 && !bp && bm <= 330 { e += CD[k[1]] * 12 + (7 - dist(k[0], k[1])) * 6 }
    else if bm - wm >= 400 && !wp && wm <= 330 { e -= CD[k[0]] * 12 + (7 - dist(k[0], k[1])) * 6 }
    let ph = p.phase.min(24);
    let sc = drawish((mg(v) * ph + e * (24 - ph)) / 24, wp, bp, wm, bm);
    if p.stm == 1 { -sc } else { sc }
}
/// piyonsuz küçük üstünlük berabere eğilimli (beyaz açısından puan)
#[inline(always)]
fn drawish(sc: i32, wp: bool, bp: bool, wm: i32, bm: i32) -> i32 {
    if sc > 0 && !wp && wm - bm < 400 { sc >> 3 } else if sc < 0 && !bp && bm - wm < 400 { -(-sc >> 3) } else { sc }
}
/// ağ puanına aynı berabere eğilimi (sıradaki taraf açısından)
pub fn nn_adjust(p: &Pos, sc: i32) -> i32 {
    let (wp, bp) = (p.pc(0, 0) != 0, p.pc(1, 0) != 0);
    if wp && bp { return sc }
    let np = |c: usize| { let o = p.col[c]; n(o & p.bb[1]) * 320 + n(o & p.bb[2]) * 330 + n(o & p.bb[3]) * 500 + n(o & p.bb[4]) * 900 };
    let w = if p.stm == 1 { -sc } else { sc };
    let w = drawish(w, wp, bp, np(0), np(1));
    if p.stm == 1 { -w } else { w }
}
