//! Arama: iteratif derinleştirme, aspirasyon, PVS, TT, null-move, LMR, LMP, futility, razoring, SEE'li quiescence.
use crate::att::*;
use crate::eval::*;
use crate::pos::*;
pub const MATE: i32 = 100000;
pub const MB: i32 = MATE - 1000;
const INF: i32 = MATE + 1;
const MAXPLY: usize = 100;
const LAZY: i32 = 450;
/// bit 10 açıkken kullanılan ayarlar (SPSA ile bulunur); kapalıyken bütün sabitler eskisi gibi
pub const PN: usize = 36;
pub const PD: [i32; PN] = [90, 50, 3072, 256, 200, 200, 250, 100, 90, 90, 768, 455, 9000, 32, 30, 200, 450, 160, 1024, 1024, 1024, 1024, 1024, 1024, 1024, 512, 1024, 25, 90, 190, 700, 9000, 70, 10, 140, 1024];
/// 24 Aralık 2026: 7000 adım (14 000 maç) SPSA sonucu; bit 10 ile bunlar kullanılır
pub const PT: [i32; PN] = [80, 57, 3232, 291, 208, 166, 264, 92, 78, 95, 803, 474, 9656, 34, 10, 268, 435, 166, 1042, 966, 1101, 994, 1057, 1016, 1049, 458, 980, 31, 88, 200, 701, 8370, 74, 10, 134, 1108];
pub const PAD: [&str; PN] = ["rfpk", "rfpimp", "nmpb", "nmpd", "nmpev", "razb", "razd", "futb", "futd", "seea", "lmrb", "lmrk", "hisb", "sing", "asp", "qsfut", "lazy", "bonus", "rpv", "rcut", "rimp", "rkes", "rduz", "rttc", "rkil", "c4w", "chw", "sx2", "sx3", "pcm", "alb", "ald", "derin", "sig", "dusuk", "ceza"];
/// SPSA adım büyüklükleri
pub const PC: [f64; PN] = [10.0, 10.0, 300.0, 40.0, 30.0, 40.0, 40.0, 20.0, 12.0, 14.0, 110.0, 45.0, 1200.0, 7.0, 6.0, 35.0, 60.0, 25.0, 120.0, 150.0, 150.0, 150.0, 150.0, 150.0, 150.0, 120.0, 120.0, 8.0, 20.0, 30.0, 150.0, 1400.0, 15.0, 5.0, 25.0, 130.0];
#[derive(Clone, Copy, Default)]
#[repr(C, align(16))] // 16 bayt: girdi önbellek satırını bölmesin
#[repr(C, align(16))]
struct Tt { k: u32, s: i32, m: Mv, d: i8, f: u8, a: u8 }
/// 16'ya hizalı: wasm ayırıcısı 8'e hizaladığı için satırların dörtte biri iki önbellek satırına yayılıyordu
#[derive(Clone, Copy, Default)]
#[repr(C, align(16))]
struct Ec(u64, i32);
const ECN: usize = 1 << 15;
/// uygulamadaki `x`: bu değerle (ve `PT` ayarlarıyla) arama, anahtarları derlemede çözülmüş ayrı kopyayla yapılır (aynı düğümler,
/// daha hızlı). load_net de bunu kullanır; eşleşmezse yalnızca yavaş kopya çalışır.
pub const CANLI: u32 = 7 | 1 << 10 | 1 << 19 | 1 << 20 | 1 << 26 | 1 << 28 | 1 << 31;
/// ikinci anahtar takımı (Shark 5.2; ayrıntı SONUC.md): hızlı kopyada derlemede çözülür
pub const CANLI3: u32 = 537361646;
pub type Engine = Eng<0>;
#[repr(C)]
pub struct Eng<const X: u32> {
    pub p: Pos,
    tt: Vec<Tt>,
    ttm: usize,
    rb: Mv,
    gen: u8,
    ec: Vec<Ec>,
    pt: Vec<PawnEnt>,
    mv: Vec<Mv>,
    ms: Vec<i32>,
    kil: [[Mv; 2]; MAXPLY + 2],
    his: Box<[[i16; 16384]; 2]>,
    cmv: Box<[[Mv; 64]; 16]>,
    pmv: [Mv; MAXPLY + 2],
    lmr: [[u8; 64]; 64],
    lmf: Box<[[i32; 64]; 64]>,
    pub nodes: u64,
    next: u64,
    pub node_limit: u64,
    stop: bool,
    t0: f64,
    hard: f64,
    root: (Mv, i32),
    pub x: u32,
    /// deneme anahtarları (0 = hepsi kapalı)
    pub x2: u32,
    pub x3: u32,
    /// düğümdeki rakip saldırıları, budama sayacı, piyon geçmişi
    thr: [u64; MAXPLY + 4], cc: [u8; MAXPLY + 6], ph: Vec<i16>, /// ply'ye götüren hamle sessiz miydi
    oq: [bool; MAXPLY + 4],
    /// arka planda düşünme: konum başına (kök + geri dönülebilir geçmiş imzası, biten derinlik, puan, hamle); halka
    sr: [(u64, i32, i32, Mv); 8], srn: usize,
    pub pr: [i32; PN],
    evs: [i32; MAXPLY + 4],
    cx: [usize; MAXPLY + 4],
    exc: [Mv; MAXPLY + 4],
    /// son boş hamleden sonraki geçmiş konumu; ondan öncekiyle tekrar aranmaz
    nl: usize,
    rd: i32,
    ch: Vec<i16>,
    cap: Box<[[[i16; 8]; 64]; 16]>,
    cor: Box<[[i16; 16384]; 2]>,
    /// on2(10): düzeltme tabloları (5 x taraf x 16384; birim 1/128 puan) ve ply'ye götüren hamle (taş << 6 | kare)
    dz: Vec<i16>,
    dm: [u16; MAXPLY + 4],
    pub now: fn() -> f64,
}
pub struct Res { pub mv: Mv, pub score: i32, pub depth: i32, pub nodes: u64, pub all: Vec<(Mv, i32)> }
#[derive(Clone, Copy, Default)]
pub struct Opt { pub time: f64, pub depth: i32, pub all: bool, pub nodes: u64, /// kayıt varsa kalınan derinlikten sür
    pub sur: bool, /// arka plan dilimi (kaydı yazar)
    pub arka: bool }
/// Ne elle yazılmış değerlendirme ne ağ rok hakkını görür. Rakip vezir tahtadayken: hak sürüyorsa küçük artı,
/// hak yitmiş ve şah d-f sütununda kalmışsa eksi (değerler kendi oyunlarımızın sonuçlarından, 620 bin konum).
fn rok_hakki(p: &Pos) -> i32 {
    let w = (p.phase - 12).clamp(0, 10);
    if w == 0 { return 0 }
    let mut v = 0;
    for c in 0..2usize {
        if p.pc(c ^ 1, 4) == 0 { continue }
        let k = p.king(c) ^ (56 * c);
        let s = match p.castle >> (2 * c) & 3 { 1 | 3 => 10, 2 => -6, _ => match k { 3 | 4 => -28, 5 => -8, _ => 0 } };
        v += if c == p.stm { s } else { -s };
    }
    v * w / 10
}
/// en büyük değerin ilk yeri
#[cfg(all(target_arch = "wasm32", target_feature = "simd128"))]
#[inline(always)]
fn enb(ms: &[i32]) -> (usize, i32) {
    use core::arch::wasm32::*;
    let n = ms.len();
    if n < 4 { return enb1(ms) }
    unsafe {
        let p = ms.as_ptr();
        let mut v = v128_load(p.add(n - 4) as *const v128);
        let mut i = 0;
        while i + 4 < n { v = i32x4_max(v, v128_load(p.add(i) as *const v128)); i += 4 }
        v = i32x4_max(v, i32x4_shuffle::<2, 3, 0, 1>(v, v));
        v = i32x4_max(v, i32x4_shuffle::<1, 0, 3, 2>(v, v));
        let mut i = 0;
        loop {
            // son dörtlük geriye taşarak okunur; en büyük değer oraya kadar mutlaka bulunur
            let j = i.min(n - 4);
            let b = i32x4_bitmask(i32x4_eq(v, v128_load(p.add(j) as *const v128)));
            if b != 0 || j < i { return (j + (b.trailing_zeros() as usize & 3), i32x4_extract_lane::<0>(v)) }
            i += 4
        }
    }
}
#[cfg(not(all(target_arch = "wasm32", target_feature = "simd128")))]
#[inline(always)]
fn enb(ms: &[i32]) -> (usize, i32) { enb1(ms) }
#[inline(always)]
fn enb1(ms: &[i32]) -> (usize, i32) {
    let (mut b, mut bs) = (0, ms[0]);
    for (j, s) in ms.iter().enumerate().skip(1) { if *s > bs { bs = *s; b = j } }
    (b, bs)
}
impl<const X: u32> Eng<X> {
    pub fn new(ttb: u32, now: fn() -> f64) -> Self {
        let mut lmr = [[0u8; 64]; 64];
        for d in 1..64 { for i in 1..64 { lmr[d][i] = (0.75 + (d as f64).ln() * (i as f64).ln() / 2.25) as u8 } }
        let mut lmf = Box::new([[0i32; 64]; 64]);
        for d in 1..64 { for i in 1..64 { lmf[d][i] = PT[10] + ((d as f64).ln() * (i as f64).ln() * PT[11] as f64) as i32 } }
        Eng { p: Pos::new(), tt: vec![Tt::default(); 1 << ttb], ttm: (1 << ttb) - 1, rb: 0, x2: 0, x3: 0, thr: [0; MAXPLY + 4], cc: [0; MAXPLY + 6], ph: vec![0; if CANLI3 >> 8 & 1 == 1 { 1 << 20 } else { 0 }], oq: [false; MAXPLY + 4], sr: [(0, 0, 0, 0); 8], srn: 0, pr: PT, gen: 0, ec: vec![Ec::default(); ECN], pt: vec![PawnEnt::default(); PHN],
            mv: vec![0; MAXPLY * 256 + 256], ms: vec![0; MAXPLY * 256 + 256], kil: [[0; 2]; MAXPLY + 2], his: Box::new([[0; 16384]; 2]), cmv: Box::new([[0; 64]; 16]),
            pmv: [0; MAXPLY + 2], lmr, lmf, nodes: 0, next: 0, node_limit: 0, stop: false, t0: 0.0, hard: 0.0, root: (0, 0), x: 7, evs: [0; MAXPLY + 4], cx: [384; MAXPLY + 4], exc: [0; MAXPLY + 4], nl: 0, rd: 0, ch: vec![0; 1 << 20], cap: Box::new([[[0; 8]; 64]; 16]), cor: Box::new([[0; 16384]; 2]), dz: vec![0; 5 << 15], dm: [384; MAXPLY + 4], now }
    }
    pub fn clear(&mut self) {
        self.tt.fill(Tt::default()); self.clear_eval(); self.sr = [(0, 0, 0, 0); 8];
        self.his.iter_mut().for_each(|h| h.fill(0)); self.cmv.iter_mut().for_each(|h| h.fill(0)); self.ch.fill(0); self.ph.fill(0); self.cor.iter_mut().for_each(|h| h.fill(0)); self.dz.fill(0); self.cap.iter_mut().for_each(|a| a.fill([0; 8]));
    }
    #[inline(always)] fn on(&self, i: u32) -> bool { (if X != 0 { X } else { self.x }) >> i & 1 == 1 }
    /// bölen olarak kullanılan ayar: hızlı kopyada sabit
    #[inline(always)] fn bol(&self, i: usize, en: i32) -> i32 { if X != 0 { PT[i].max(en) } else { self.pr[i].max(en) } }
    #[inline(always)] fn pa(&self, i: usize) -> i32 { if X != 0 { PT[i] } else { self.pr[i] } }
    #[inline(always)] fn on3(&self, i: u32) -> bool { (if X != 0 { CANLI3 } else { self.x3 }) >> i & 1 == 1 }
    #[inline(always)] fn on2(&self, i: u32) -> bool { self.x2 >> i & 1 == 1 }
    pub fn ayar(&mut self, p: [i32; PN]) {
        self.pr = p;
        for d in 1..64 { for i in 1..64 { self.lmf[d][i] = p[10] + ((d as f64).ln() * (i as f64).ln() * p[11] as f64) as i32 } }
    }
    pub fn clear_eval(&mut self) { self.ec.fill(Ec::default()); self.pt.fill(PawnEnt::default()) }
    #[cold]
    fn time_up(&mut self) {
        self.next = self.nodes + 1024;
        if self.node_limit > 0 { if self.nodes >= self.node_limit { self.stop = true } self.next = self.next.min(self.node_limit) }
        if self.hard > 0.0 && (self.now)() - self.t0 >= self.hard { self.stop = true }
    }
    pub fn evaluate(&mut self) -> i32 {
        let i = self.p.hash as usize & (ECN - 1);
        if self.ec[i].0 == self.p.hash { return self.ec[i].1 }
        let v = if self.p.net.as_ref().is_some_and(|n| n.ek) {
            let v = eval(&self.p, &mut self.pt);
            if v.abs() > 2000 || self.p.pc(0, 0) == 0 || self.p.pc(1, 0) == 0 { v } else { v + self.p.nn_eval() + if self.on2(1) { rok_hakki(&self.p) } else { 0 } }
        } else if self.p.net.is_some() { let v = self.p.nn_eval(); nn_adjust(&self.p, v).clamp(-MB + 1, MB - 1) } else { eval(&self.p, &mut self.pt) };
        let v = if self.on3(27) && v.abs() < 5000 { v * (850 + self.p.phase.min(24) * 8) / 1000 } else { v };
        self.ec[i] = Ec(self.p.hash, v);
        v
    }
    #[inline(always)]
    /// (tahmin, kanıtlanan sınır); bit 19: dürüst sınır, bit 29: ağ varken kestirme yok
    fn eval_lazy(&mut self, a: i32, b: i32) -> (i32, i32) {
        if !(self.on(29) && self.p.net.is_some()) && self.p.net.as_ref().map_or(true, |n| n.ek) {
            let f = taper(self.p.psq, self.p.phase);
            let f = if self.p.stm == 1 { -f } else { f };
            let lz = if self.on(10) { self.pr[16] } else { LAZY };
            if f + lz <= a { return (f, if self.on(19) { f + lz } else { f }) }
            if f - lz >= b { return (f, if self.on(19) { f - lz } else { f }) }
        }
        let v = self.evaluate(); (v, v)
    }
    fn saldiri(&self) -> u64 {
        let p = &self.p; let e = p.col[p.stm ^ 1]; let occ = p.occ();
        let mut a = pawn_att(p.stm ^ 1, e & p.bb[0]) | KING[p.king(p.stm ^ 1)];
        let mut b = e & p.bb[1]; while b != 0 { a |= KNIGHT[pop(&mut b)] }
        let mut b = e & (p.bb[2] | p.bb[4]); while b != 0 { a |= bishop(pop(&mut b), occ) }
        let mut b = e & (p.bb[3] | p.bb[4]); while b != 0 { a |= rook(pop(&mut b), occ) }
        a
    }
    #[inline(always)]
    fn hix(t: u64, m: Mv) -> usize { (m & 4095) as usize | ((t >> mf(m) & 1) << 13 | (t >> mt(m) & 1) << 12) as usize }
    #[inline(always)]
    fn phx(&self, pi: usize) -> usize { (self.p.ckeys()[0] & 1023) << 10 | pi & 1023 }
    /// oynanmış (ply düğümünden) sessiz hamlenin geçmişine artı/eksi; c: oynayan taraf, pi: taş << 6 | kare
    fn gec(&mut self, c: usize, ply: usize, m: Mv, pi: usize, bon: i32) {
        let h = &mut self.his[c][Self::hix(self.thr[ply], m)]; *h += (bon - (*h as i32 * bon.abs() >> 14)) as i16;
        let i1 = self.cx[ply] << 10 | pi; let i2 = if ply > 0 { self.cx[ply - 1] } else { 384 } << 10 | pi;
        for i in [i1, i2] { let h = &mut self.ch[i]; *h += (bon - (*h as i32 * bon.abs() >> 14)) as i16 }
    }
    /// tablo sıraları: piyon, hafif taş, beyazın taşları, siyahın taşları, son iki hamle
    #[inline(always)]
    fn dz_ix(&self, ply: usize) -> [usize; 5] {
        let k = self.p.ckeys();
        let h = (self.dm[ply] as u32) << 10 | if ply > 0 { self.dm[ply - 1] as u32 } else { 384 };
        let s = self.p.stm << 14;
        [s | k[0], 1 << 15 | s | k[1], 2 << 15 | s | k[2], 3 << 15 | s | k[3], 4 << 15 | s | (h.wrapping_mul(0x9E3779B1) >> 18) as usize]
    }
    #[inline(always)]
    fn dz_al(&self, ix: &[usize; 5]) -> i32 { let mut t = 0; for i in ix { t += self.dz[*i] as i32 } t * 13 / 2048 }
    /// fark: arama sonucu - düzeltilmiş statik puan
    #[inline(always)]
    fn dz_yaz(&mut self, ix: &[usize; 5], fark: i32, d: i32) {
        let b = (fark.clamp(-512, 512) * 8 * d).clamp(-4096, 4096);
        for i in ix { let h = &mut self.dz[*i]; *h += (b - (*h as i32 * b.abs() >> 14)) as i16 }
    }
    fn is_rep(&self) -> bool {
        let p = &self.p;
        if p.half < 4 { return false }
        let lim = p.hp.saturating_sub(p.half as usize).max(if self.on2(20) { self.nl } else { 0 });
        let mut i = p.hp as isize - 4;
        let mut one = !self.on(28);
        while i >= lim as isize { if p.keys[i as usize & 1023] == p.hash { if one || i as usize >= p.game_n { return true } one = true } i -= 2 }
        false
    }
    #[inline(always)]
    fn tt_ix(&self) -> usize {
        let ix = self.p.hash as usize & self.ttm;
        if self.on(30) { let k = (self.p.hash >> 32) as u32; let b = ix & !3; for j in b..b + 4 { if self.tt[j].k == k && self.tt[j].f != 0 { return j } } }
        ix
    }
    /// hamle yapılmadan tablo satırını önbelleğe çağırır; sonucu etkilemez. wasm'da önden getirme komutu yok,
    /// yerine boşa okuma denendi: %5 yavaşlattı
    #[cfg(target_arch = "x86_64")]
    #[inline(always)]
    fn once(&self, m: Mv) {
        let ix = self.p.key_after(m) as usize & self.ttm;
        unsafe { use core::arch::x86_64::*; _mm_prefetch::<_MM_HINT_T0>(self.tt.as_ptr().wrapping_add(ix) as *const i8) }
    }
    #[inline(always)]
    fn tt_get(&self, ply: usize) -> Option<(Mv, i32, i32, u8)> {
        let e = &self.tt[self.tt_ix()];
        if e.f == 0 || e.k != (self.p.hash >> 32) as u32 { return None }
        let s = if e.s > MB { e.s - ply as i32 } else if e.s < -MB { e.s + ply as i32 } else { e.s };
        Some((e.m, s, e.d as i32, e.f & 3))
    }
    #[inline(always)] fn tt_pv(&self) -> bool { let e = &self.tt[self.tt_ix()]; e.f & 4 != 0 && e.k == (self.p.hash >> 32) as u32 }
    /// f: 1 kesin, 2 alt sınır, 3 üst sınır
    fn tt_put(&mut self, d: i32, s: i32, f: u8, mut m: Mv, ply: usize) {
        let k = (self.p.hash >> 32) as u32;
        let g = self.gen;
        let bk = self.on(30);
        let mut ix = self.p.hash as usize & self.ttm;
        if bk {
            let b0 = ix & !3; let mut w = i32::MAX; ix = b0;
            for j in b0..b0 + 4 { let e = &self.tt[j]; if e.f == 0 || e.k == k { ix = j; break } let v = e.d as i32 - 4 * g.wrapping_sub(e.a) as i32; if v < w { w = v; ix = j } }
        }
        let e = &mut self.tt[ix];
        let same = e.k == k && e.f != 0;
        if if bk && !same { true } else if same { d >= e.d as i32 - 2 || f & 3 == 1 && (!bk || d > 0) || e.a != g && bk } else { e.a != g || d >= e.d as i32 - 3 } {
            if m == 0 && same { m = e.m }
            let s = if s > MB { s + ply as i32 } else if s < -MB { s - ply as i32 } else { s };
            *e = Tt { k, s, m, d: d as i8, f, a: g };
        }
    }
    fn score(&mut self, base: usize, n: usize, ply: usize, ttm: Mv) {
        let p = &self.p;
        let [k1, k2] = self.kil[ply];
        let pm = self.pmv[ply];
        let cm = if pm != 0 { self.cmv[p.at(mt(pm))][mt(pm)] } else { 0 };
        let h = &self.his[p.stm]; let th = self.thr[ply];
        let c4 = if self.on3(7) && ply > 2 { self.cx[ply - 3] << 10 } else { usize::MAX }; let ph = if self.on3(8) { self.phx(0) } else { usize::MAX };
        let (ct, cpt) = (self.on(1), self.on(11) || self.on3(13));
        let (c1, c2) = (self.cx[ply] << 10, if ply > 0 { self.cx[ply - 1] << 10 } else { 384 << 10 });
        let (r1, r2): (&[i16; 1024], &[i16; 1024]) = (self.ch[c1..c1 + 1024].try_into().unwrap(), self.ch[c2..c2 + 1024].try_into().unwrap());
        let (kac, sah) = (self.on3(19), self.on3(20));
        // tehdit: benden ucuz rakip taşın saldırdığı kareler (hafif taş, kale, vezir için)
        let (t1, t2, t3) = if kac { let e = p.col[p.stm ^ 1]; let occ = p.occ(); let a = pawn_att(p.stm ^ 1, e & p.bb[0]); let mut b = a; let mut q = e & p.bb[1]; while q != 0 { b |= KNIGHT[pop(&mut q)] } let mut q = e & p.bb[2]; while q != 0 { b |= bishop(pop(&mut q), occ) } let mut c = b; let mut q = e & p.bb[3]; while q != 0 { c |= rook(pop(&mut q), occ) } (a, b, c) } else { (0, 0, 0) };
        let ch = if sah { let k = p.king(p.stm ^ 1); let occ = p.occ(); let (b, r) = (bishop(k, occ), rook(k, occ)); [PAWN[p.stm ^ 1][k], KNIGHT[k], b, r, b | r, 0, 0, 0] } else { [0; 8] };
        for (m, s) in self.mv[base..n].iter().zip(&mut self.ms[base..n]) {
            let m = *m;
            let (c, k) = (p.at(mt(m)), mk(m));
            *s = if m == ttm { 1 << 30 }
                else if c != 6 || k == 1 { 100_000_000 + if k == 1 { 10 } else { ((c & 7) as i32 + 1) * 10 } - (p.at(mf(m)) & 7) as i32 + if k == 7 { 900 } else { 0 } + if cpt { ((c & 7) as i32 + 1) * 4000 + self.cap[p.at(mf(m)) & 15][mt(m)][c & 7] as i32 / 2 } else { 0 } }
                else if k >= 4 { if k == 7 { 99_000_000 } else { -300_000_000 + k as i32 } }
                else if m == k1 { 90_000_000 } else if m == k2 { 89_000_000 } else if m == cm { 88_000_000 }
                else if ct { let i = p.at(mf(m)) << 6 | mt(m); h[Self::hix(th, m)] as i32 + r1[i & 1023] as i32 + r2[i & 1023] as i32 + if c4 != usize::MAX { self.ch[c4 | i & 1023] as i32 / 2 } else { 0 } + if ph != usize::MAX { self.ph[ph | i & 1023] as i32 } else { 0 }
                    + if kac { let ty = p.at(mf(m)) & 7; let z = match ty { 1 | 2 => t1, 3 => t2, 4 => t3, _ => 0 }; let g = [0, 5000, 5000, 8000, 11000, 0, 0, 0][ty]; g * ((z >> mf(m) & 1) as i32 - (z >> mt(m) & 1) as i32) } else { 0 }
                    + if ch[p.at(mf(m)) & 7] >> mt(m) & 1 == 1 && p.see_ge(m, -75) { 6000 } else { 0 } } else { h[(m & 4095) as usize] as i32 };
        }
    }
    /// en yüksek puanlıyı öne alır; kötü alış (SEE<0) sıraya gelince sona atılır (SEE tembel hesaplanır)
    #[inline(always)]
    fn pick(&mut self, i: usize, n: usize) -> (Mv, i32) {
        let e = if self.on(22) { 10 } else { 0 };
        let mv = &mut self.mv[i..n];
        let ms = &mut self.ms[i..n];
        loop {
            let (b, mut bs) = enb(ms);
            let m = mv[b];
            if bs >= 100_000_000 && bs < 200_000_000 {
                let vt = if mk(m) == 1 { 0 } else { self.p.at(mt(m)) & 7 };
                let a = self.p.at(mf(m)) & 7;
                if VAL[a] > VAL[vt] + e && !self.p.see_ge(m, -e) { ms[b] -= 200_000_000; continue }
                ms[b] += 200_000_000; // denetlendi
                bs = ms[b];
            }
            mv.swap(0, b); ms.swap(0, b);
            return (m, bs)
        }
    }
    fn qs(&mut self, a: i32, b: i32, ply: usize) -> i32 { self.qsk(a, b, ply, 0) }
    fn qsk(&mut self, mut a: i32, b: i32, ply: usize, kat: i32) -> i32 {
        self.nodes += 1;
        if self.nodes >= self.next { self.time_up(); if self.stop { return 0 } }
        let chk = self.p.chk != 0;
        if ply >= MAXPLY - 2 { return if chk { 0 } else { self.evaluate() } }
        let mut ttm = 0;
        if let Some((m, s, _, f)) = self.tt_get(ply) { ttm = m; if f == 1 || f == 2 && s >= b || f == 3 && s <= a { return s } }
        if ply == 0 && self.on(31) && self.rb != 0 { ttm = self.rb }
        let oa = a;
        let (mut best, mut sp, mut bm) = (-INF, 0, 0);
        if !chk { let (mut e, mut l) = self.eval_lazy(a, b); if self.on2(10) && e == l && e.abs() < 5000 { e += self.dz_al(&self.dz_ix(ply)); l = e } if l >= b { return if self.on3(11) && l.abs() < MB && b.abs() < MB { (l + b) / 2 } else { l } } sp = e; a = a.max(l); best = l }
        let base = ply * 256;
        let n = base + self.p.gen(&mut self.mv[base..base + 256], !chk);
        self.thr[ply] = if self.on3(1) && chk { self.saldiri() } else { 0 };
        self.score(base, n, ply, ttm);
        let pin = self.p.pinned();
        let mut legal = 0;
        for i in base..n {
            let (m, s) = self.pick(i, n);
            if !chk {
                if s < 0 { break }
                let c = self.p.at(mt(m));
                let g = sp + if c != 6 { VAL[c & 7] } else { 100 } + if self.on(10) { self.pr[15] } else { 200 };
                if mk(m) < 4 && g < a { if self.on(19) { best = best.max(g) } continue }
            }
            if !self.p.legal(m, pin) { continue }
            legal += 1;
            if chk && self.on(27) && legal > 2 && best > -MB && (s < 0 || mk(m) != 1 && mk(m) < 4 && self.p.at(mt(m)) == 6) { continue }
            self.dm[ply + 1] = (self.p.at(mf(m)) << 6 | mt(m)) as u16;
            if self.on(21) { self.pmv[ply + 1] = m; self.cx[ply + 1] = self.p.at(mf(m)) << 6 | mt(m) }
            #[cfg(target_arch = "x86_64")]
            self.once(m);
            self.p.make(m);
            let s = -self.qsk(-b, -a, ply + 1, kat + 1);
            self.p.unmake();
            if self.stop { return 0 }
            if s > best { best = s; bm = m; if s > a { a = s; if s >= b { self.tt_put(0, s, 2, m, ply); return s } } }
        }
        if chk && legal == 0 { return -MATE + ply as i32 }
        if self.on3(28) && kat == 0 && !chk {
            let n = base + self.p.gen(&mut self.mv[base..base + 256], false); let us = self.p.stm; let disc = self.p.blockers(self.p.king(us ^ 1), us) & self.p.col[us]; let mut dn = 0;
            for i in base..n {
                let m = self.mv[i];
                if mk(m) != 0 || self.p.at(mt(m)) != 6 || !self.p.quiet_checks(m, disc) || !self.p.see_ge(m, 0) || !self.p.legal(m, pin) { continue }
                dn += 1; if dn > 3 { break }
                self.dm[ply + 1] = (self.p.at(mf(m)) << 6 | mt(m)) as u16; self.p.make(m);
                let s = -self.qsk(-b, -a, ply + 1, 1); self.p.unmake(); if self.stop { return 0 }
                if s > best { best = s; bm = m; if s > a { a = s; if s >= b { self.tt_put(0, s, 2, m, ply); return s } } }
            }
        }
        if best <= oa && self.on(20) { bm = 0 }
        self.tt_put(0, best, if best > oa { 1 } else { 3 }, bm, ply);
        best
    }
    fn ab(&mut self, mut d: i32, mut a: i32, mut b: i32, ply: usize, cut: bool) -> i32 {
        if ply > 0 {
            if self.nodes >= self.next { self.time_up(); if self.stop { return 0 } }
            if self.on2(20) {
                // mat, 50 hamle kuralından önce gelir; iki at + şah yalın şaha karşı berabere (şah çekilmemişse)
                if self.p.half >= 100 && self.p.chk != 0 && self.p.legal_list().is_empty() { return -MATE + ply as i32 }
                if self.p.chk == 0 && self.p.nnk() { return 0 }
            }
            if self.p.half >= 100 || self.is_rep() || self.p.insuff() { return 0 }
            a = a.max(-MATE + ply as i32); b = b.min(MATE - ply as i32 - 1);
            if a >= b { return a }
        }
        let chk = self.p.chk != 0;
        if chk && (!self.on(3) || self.exc[ply] == 0 && (ply as i32) < 2 * self.rd) { d += 1 }
        if d <= 0 { return self.qs(a, b, ply) }
        self.nodes += 1;
        if ply >= MAXPLY - 2 { return self.evaluate() }
        let exc = self.exc[ply];
        let pv = b - a > 1;
        let tt = self.tt_get(ply);
        let ttpv = self.on3(0) && (pv || tt.is_some() && self.tt_pv());
        self.cc[ply + 2] = 0;
        self.thr[ply] = if self.on3(1) { self.saldiri() } else { 0 };
        let mut ttm = 0;
        if let Some((m, s, td, f)) = tt { ttm = m; if !pv && ply > 0 && exc == 0 && td >= d && (f == 1 || f == 2 && s >= b || f == 3 && s <= a) {
            if self.on3(4) && s >= b && m != 0 && mk(m) == 0 && self.p.at(mt(m)) == 6 && self.p.at(mf(m)) != 6 { let pi = self.p.at(mf(m)) << 6 | mt(m); self.gec(self.p.stm, ply, m, pi, (120 * d - 60).clamp(40, 1200)) }
            return s } }
        if ply == 0 && self.on(31) && self.on2(20) && self.rb != 0 { ttm = self.rb } // süre dolarsa yarım derinlik ancak eski en iyi hamle ilk arandıysa güvenilir
        let mut ev = if chk { -INF } else { self.evaluate() };
        if self.on3(26) && !chk && ev.abs() < 5000 { ev = ev * (220 - self.p.half) / 220 }
        let hev = ev;
        let us = self.p.stm;
        let ci = self.p.ph as usize & 16383;
        if self.on(5) && !chk && ev.abs() < 5000 { ev += self.cor[us][ci] as i32 / 64 }
        let dzi = if self.on2(10) && !chk && ev.abs() < 5000 { let i = self.dz_ix(ply); ev += self.dz_al(&i); Some(i) } else { None };
        let sev = ev;
        self.evs[ply + 2] = ev;
        if self.on3(9) && !chk && ply > 0 && exc == 0 && self.oq[ply] && self.evs[ply + 1] != -INF && ev.abs() < 5000 {
            let g = (-(ev + self.evs[ply + 1]) * 8 + 100).clamp(-1200, 1200); let m = self.pmv[ply]; let h = &mut self.his[us ^ 1][Self::hix(self.thr[ply - 1], m)]; *h += (g - (*h as i32 * g.abs() >> 14)) as i16;
        }
        let imp = if self.on(0) { !chk && ply >= 2 && { let o = self.evs[ply]; if o == -INF { ply < 4 || self.evs[ply - 2] == -INF || ev > self.evs[ply - 2] } else { ev > o } } } else { true };
        if let (Some((_, s, _, f)), false) = (tt, chk) { if f == 1 || f == 2 && s > ev || f == 3 && s < ev { ev = s } }
        if !pv && !chk && ply > 0 && exc == 0 {
            if d <= if self.on3(16) { 10 } else { 7 } && ev - if self.on(10) { self.pr[0] * d - self.pr[1] * imp as i32 } else if self.on(0) { 90 * d - 50 * imp as i32 } else { 80 * d } >= b && b.abs() < MB { return if self.on(14) || self.on3(22) && ev.abs() < 5000 { (ev + b) / 2 } else { ev } }
            let npm = self.p.col[us] & !(self.p.bb[0] | self.p.bb[5]) != 0;
            if d >= 2 && ev >= b && (cut || !self.on3(21)) && npm && self.pmv[ply] != 0 {
                let r = if self.on(10) { (self.pr[2] + self.pr[3] * d) / 1024 + 3.min((ev - b) / self.bol(4, 20)) + self.on3(15) as i32 } else if self.on(13) { 4 + d / 3 + 3.min((ev - b) / 200) } else { 3 + (d >> 2) + 3.min((ev - b) / 200) };
                self.p.make_null(); let nl = std::mem::replace(&mut self.nl, self.p.hp); self.pmv[ply + 1] = 0; self.cx[ply + 1] = 384; self.dm[ply + 1] = 384; self.oq[ply + 1] = false;
                let s = -self.ab(d - 1 - r, -b, -b + 1, ply + 1, !cut);
                self.p.unmake_null(); self.nl = nl;
                if self.stop { return 0 }
                if s >= b { return if s > MB { b } else { s } }
            }
            if d <= 3 && ev + if self.on(10) { self.pr[5] + self.pr[6] * d } else { 200 + 250 * d } <= a { let s = self.qs(a, b, ply); if self.stop { return 0 } if s <= a { return s } }
        }
        if self.on3(25) && !pv && !chk && ply > 0 && exc == 0 && b.abs() < 5000 { if let Some((_, s, td, f)) = tt { if f == 2 && td >= d - 4 && s >= b + 400 && s.abs() < 5000 { return b + 400 } } }
        if self.on3(6) && !pv && !chk && ply > 0 && exc == 0 && d >= 5 && b.abs() < 5000 {
            let pb = b + self.pa(29) - 50 * imp as i32;
            if !tt.is_some_and(|(_, s, td, _)| td >= d - 3 && s < pb) {
                let base = ply * 256; let n = base + self.p.gen(&mut self.mv[base..base + 256], true); self.score(base, n, ply, ttm); let pin = self.p.pinned(); let mut dn = 0;
                for i in base..n {
                    let (m, ms) = self.pick(i, n);
                    if ms < 0 || dn >= 4 { break }
                    if mk(m) < 4 && !self.p.see_ge(m, pb - sev) || !self.p.legal(m, pin) { continue }
                    dn += 1; let pi = self.p.at(mf(m)) << 6 | mt(m);
                    self.p.make(m); self.pmv[ply + 1] = m; self.cx[ply + 1] = pi; self.dm[ply + 1] = pi as u16; self.oq[ply + 1] = false;
                    let mut s = -self.qs(-pb, -pb + 1, ply + 1);
                    if s >= pb && !self.stop { s = -self.ab(d - 4, -pb, -pb + 1, ply + 1, !cut) }
                    self.p.unmake(); if self.stop { return 0 }
                    if s >= pb { self.tt_put(d - 3, s, 2, m, ply); return s }
                }
            }
        }
        if ttm == 0 && (d >= 4 && (pv || cut) || self.on3(23) && d >= 6) { d -= 1 }
        let mut sx = 0;
        if self.on(2) && ply > 0 && d >= if self.on3(29) { 5 } else { 7 } && ttm != 0 && exc == 0 && (ply as i32) < 2 * self.rd {
            if let Some((_, s, td, f)) = tt { if td >= d - 3 && f != 3 && s.abs() < 20000 {
                let sb = s - if self.on(10) { self.pr[13] * d / 16 } else { 2 * d };
                self.exc[ply] = ttm;
                let v = self.ab((d - 1) / 2 - chk as i32, sb - 1, sb, ply, cut);
                self.exc[ply] = 0;
                if self.stop { return 0 }
                if v < sb { sx = if (self.on(15) || self.on3(10)) && !pv && v < sb - self.pa(27) { if self.on3(10) && v < sb - self.pa(28) && ttm != 0 && self.p.at(mt(ttm)) == 6 { 3 } else { 2 } } else { 1 } } else if sb >= b && (self.on(16) || self.on3(12)) && sb.abs() < 5000 { return sb } else if s >= b { sx = if self.on3(10) && !pv { -2 } else { -1 } } else if self.on3(10) && cut { sx = -1 }
            } }
        }
        let base = ply * 256;
        let n = base + self.p.gen(&mut self.mv[base..base + 256], false);
        self.score(base, n, ply, ttm);
        let pin = self.p.pinned();
        let (mut best, mut bm, mut legal, mut quiets) = (-INF, 0, 0usize, 0);
        let oa = a;
        // sıfırlanmayan yığın dizileri: yalnızca yazılan [..nq] / [..nc] okunur
        let mut ql = [const { std::mem::MaybeUninit::<Mv>::uninit() }; 64];
        let mut nq = 0;
        let mut cl = [const { std::mem::MaybeUninit::<Mv>::uninit() }; 32];
        let mut nc = 0;
        let ttc = self.on(12) && ttm != 0 && (self.p.at(mt(ttm)) != 6 || mk(ttm) >= 4);
        let (c1, c2) = (self.cx[ply] << 10, if ply > 0 { self.cx[ply - 1] << 10 } else { 384 << 10 });
        let fut = !pv && !chk && d <= if self.on(8) { 9 } else { 6 } && ev + if self.on(10) { self.pr[7] + self.pr[8] * d } else { 100 + 90 * d } <= a;
        let disc = if fut || self.on2(6) && !pv && !chk && d <= 9 { self.p.blockers(self.p.king(us ^ 1), us) & self.p.col[us] } else { 0 };
        for i in base..n {
            let (m, ms) = self.pick(i, n);
            if m == exc && exc != 0 { continue }
            let quiet = mk(m) < 4 && mk(m) != 1 && self.p.at(mt(m)) == 6;
            if ply > 0 && best > -MB && !chk && !pv && d <= if self.on(8) { 8 } else { 4 } {
                if quiet {
                    if quiets >= if self.on(8) { (3 + d * d) * (1 + imp as i32) / if self.on(0) { 2 } else { 1 } } else { 3 + d * d * 2 } { continue }
                    if self.on(7) && d <= 5 && ms < -3500 * d { continue }
                    if self.on(6) && !self.p.see_ge(m, -50 * d) { continue }
                } else if self.on3(24) && mk(m) < 4 && d <= 6 && sev + 200 + 180 * d + VAL[self.p.at(mt(m)) & 7] * (mk(m) != 1) as i32 <= a { continue }
                else if ms < 0 && !self.p.see_ge(m, -if self.on(10) { self.pr[9] } else { 90 } * d) { continue }
            }
            if self.on2(6) && ply > 0 && best > -MB && !chk && quiet && legal > 1 && d <= 9 && ms < 88_000_000 {
                let ld = (d - 1 - (self.lmf[d as usize][(legal + 1).min(63)] - ms * 1024 / self.pr[12].max(1000) >> 10)).clamp(0, d);
                if ld <= 4 && ms < -3000 * ld - 2000 { continue }
                if !pv && ld <= 6 && sev + 110 + 100 * ld <= a && !self.p.quiet_checks(m, disc) { continue }
                if !self.p.see_ge(m, -22 * ld * ld) { continue }
            }
            if !self.p.legal(m, pin) { continue }
            legal += 1;
            let pi = self.p.at(mf(m)) << 6 | mt(m);
            if quiet && fut && ply > 0 && best > -MB && !self.p.quiet_checks(m, disc) { quiets += 1; continue }
            #[cfg(target_arch = "x86_64")]
            self.once(m);
            self.p.make(m);
            let gc = self.p.chk != 0;
            if quiet { quiets += 1; if nq < 64 { ql[nq].write(m); nq += 1 } }
            else if nc < 32 { cl[nc].write(m); nc += 1 }
            self.pmv[ply + 1] = m; self.cx[ply + 1] = pi; self.dm[ply + 1] = pi as u16; self.oq[ply + 1] = quiet;
            let mut s;
            let nd = d - 1 + if m == ttm { sx } else { 0 };
            if legal == 1 { s = -self.ab(nd, -b, -a, ply + 1, if self.on(18) { !pv && !cut } else { false }) }
            else {
                let mut r = 0;
                if d >= 3 && legal > if self.on3(17) && !pv { 1 } else { 2 } && quiet && !gc {
                    r = self.lmr[d.min(63) as usize][legal.min(63)] as i32 - pv as i32 + cut as i32 - (ms >= 88_000_000) as i32;
                    if self.on(17) { r += cut as i32 }
                    if self.on3(0) && !pv { r -= ttpv as i32 }
                    if self.on3(18) && (sev - hev).abs() > 70 { r -= 1 }
                    if self.on3(5) && self.cc[ply + 1] > 3 { r += 1 }
                    if self.on(0) { r += !imp as i32 }
                    r += ttc as i32;
                    let h = self.his[us][Self::hix(self.thr[ply], m)] as i32 + if self.on3(7) && ply > 2 { self.ch[self.cx[ply - 3] << 10 | pi] as i32 * self.pa(25) / 1024 } else { 0 };
                    let h0 = h;
                    let h = if self.on(1) { (h + self.ch[c1 | pi] as i32 + self.ch[c2 | pi] as i32) / 9000 } else { h / 6000 };
                    r = if self.on(24) || self.on(10) {
                        let (di, li) = (d.min(63) as usize, legal.min(63));
                        let hs = h0 + (self.ch[c1 | pi] as i32 + self.ch[c2 | pi] as i32) * self.pa(26) / 1024;
                        let rq = if self.on(10) { self.pa(19) * cut as i32 - self.pa(18) * pv as i32 - self.pa(24) * (ms >= 88_000_000) as i32 + self.pa(20) * !imp as i32 + self.pa(23) * ttc as i32 - self.pa(22) * (self.on3(18) && (sev - hev).abs() > 70) as i32 + self.pa(21) * (self.on3(5) && self.cc[ply + 1] > 3) as i32 } else { (r - self.lmr[di][li] as i32) * 1024 };
                        ((rq + self.lmf[di][li] - hs * 1024 / if self.on(10) { self.bol(12, 1000) } else { 9000 }) >> 10).max(0).min(d - 2)
                    } else { (r - h).max(0).min(d - 2) };
                } else if self.on3(2) && d >= 3 && legal > 2 { let l = self.lmf[d.min(63) as usize][legal.min(63)]; r = ((l - 1024 * (1 + pv as i32) - if ms >= 0 && !quiet { self.pa(30) } else { 0 } - if quiet { ms.clamp(-16000, 16000) * 1024 / self.pa(31).max(1000) } else { 0 } + 512 * cut as i32) >> 10).max(0).min(d - 2) }
                else if self.on(4) && d >= 3 && legal > 2 && !quiet && !gc && ms < 0 { r = (self.lmr[d.min(63) as usize][legal.min(63)] as i32 / 2 + 1 - pv as i32).max(0).min(d - 2) }
                let cc = if self.on(23) && r == 0 { !cut } else { true };
                s = -self.ab(nd - r, -a - 1, -a, ply + 1, cc);
                if s > a && r > 0 {
                    let mut n2 = nd;
                    if (self.on(25) || self.on3(14)) && ply > 0 && best > -MB && s.abs() < MB {
                        if r >= 2 && s > best + self.pa(32) && (ply as i32) < 2 * self.rd { n2 += 1 } else if s < best + self.pa(33) { n2 -= 1 }
                    }
                    if n2 > nd - r { s = -self.ab(n2, -a - 1, -a, ply + 1, !cut) }
                }
                if s > a && s < b { s = -self.ab(nd, -b, -a, ply + 1, false) }
            }
            self.p.unmake();
            if self.stop { return 0 }
            if s > best {
                best = s; bm = m;
                if ply == 0 && (s > a || !self.on(31)) { self.root = (m, s); if self.on(31) { self.rb = m } }
                if s > a {
                    a = s;
                    if self.on3(31) && s < b && d > 3 && d < 14 && s.abs() < 5000 { d -= 1 }
                    if s >= b {
                        self.cc[ply] = self.cc[ply].saturating_add(1);
                        if quiet {
                            if self.kil[ply][0] != m { self.kil[ply][1] = self.kil[ply][0]; self.kil[ply][0] = m }
                            let pm = self.pmv[ply];
                            if pm != 0 { self.cmv[self.p.at(mt(pm))][mt(pm)] = m }
                            let bon = if self.on(26) { if self.on(10) { (self.pr[17] * d - self.pr[17] / 2).clamp(40, 1600) } else { (160 * d - 80).clamp(80, 1600) } } else { (d * d * 16).min(1600) };
                            for q in &ql[..nq] {
                                let q = unsafe { q.assume_init_ref() };
                                let bon = if *q == m { bon } else { bon * if self.on(10) { self.pa(35) } else { 1024 } / 1024 };
                                let h = &mut self.his[us][Self::hix(self.thr[ply], *q)];
                                let g = if *q == m { bon } else { -bon };
                                *h += (g - (*h as i32 * bon >> 14)) as i16;
                                if self.on(1) { let i = self.p.at(mf(*q)) << 6 | mt(*q); for c in [c1, c2] { let h = &mut self.ch[c | i]; *h += (g - (*h as i32 * bon >> 14)) as i16 }
                                    if self.on3(7) && ply > 2 { let h = &mut self.ch[self.cx[ply - 3] << 10 | i]; *h += (g / 2 - (*h as i32 * (bon / 2) >> 14)) as i16 }
                                    if self.on3(8) { let j = self.phx(i); let h = &mut self.ph[j]; *h += (g - (*h as i32 * bon >> 14)) as i16 } }
                            }
                        }
                        if self.on(11) || self.on3(13) { let bon = (d * d * 16).min(1600); for q in &cl[..nc] { let q = unsafe { q.assume_init_ref() }; let h = &mut self.cap[self.p.at(mf(*q)) & 15][mt(*q)][self.p.at(mt(*q)) & 7]; *h += ((if *q == m { bon } else { -bon }) - (*h as i32 * bon >> 14)) as i16 } }
                        break;
                    }
                }
            }
        }
        if legal == 0 && exc != 0 { return a }
        if legal == 0 { return if chk { -MATE + ply as i32 } else { 0 } }
        if exc != 0 { return best }
        if self.on(5) && !chk && best.abs() < 5000 && (bm == 0 || best <= oa || self.p.at(mt(bm)) == 6 && mk(bm) < 4) && !(best >= b && best <= sev) && !(best <= oa && best >= sev) {
            let w = (d + 1).min(16); let h = &mut self.cor[us][ci];
            *h = ((*h as i32 * (256 - w) + (best - sev + *h as i32 / 64).clamp(-256, 256) * 64 * w) / 256).clamp(-6400, 6400) as i16;
        }
        if let Some(i) = dzi {
            if best.abs() < 5000 && (bm == 0 || best <= oa || self.p.at(mt(bm)) == 6 && mk(bm) < 4) && !(best >= b && best <= sev) && !(best <= oa && best >= sev) { self.dz_yaz(&i, best - sev, d) }
        }
        if self.on3(3) && best <= oa && ply > 0 && self.oq[ply] && self.pmv[ply] != 0 { // rakibin son sessiz hamlesi bizi dibe itti: onun için iyi hamle
            let (m, pi) = (self.pmv[ply], self.cx[ply]); self.gec(us ^ 1, ply - 1, m, pi, (self.pa(34) * d - 100).clamp(40, 1300));
        }
        if best <= oa && self.on(20) { bm = 0 }
        self.tt_put(d, best, if best >= b { 2 } else if best > oa { 1 } else { 3 } | if ttpv { 4 } else { 0 }, bm, ply);
        best
    }
    /// Kök konum `self.p`'de hazır (geçmiş anahtarları keys[..game_n] içinde).
    pub fn run(&mut self, o: Opt) -> Res {
        // aynı bellek düzeni (repr(C)); fark yalnızca derleme zamanı sabiti
        if X == 0 && self.x == CANLI && self.x3 == CANLI3 && self.pr == PT { return unsafe { (*(self as *mut Self as *mut Eng<CANLI>)).run(o) } }
        // aynı konumun sonraki dilimi: tablo yaşlanmaz, geçmişler sönmez, kalınan derinlikten sürer
        let sig = if o.sur { self.sig() } else { 0 };
        let si = if o.sur && self.on2(19) { self.sr.iter().position(|e| e.0 == sig && e.1 > 0) } else { None };
        let sur = si.is_some();
        if !sur && !o.arka { self.gen = self.gen.wrapping_add(1) }
        self.nodes = 0; self.stop = false; self.t0 = (self.now)(); self.next = 0; self.node_limit = o.nodes; self.hard = 0.0;
        self.p.acc_reset();
        self.pmv = [0; MAXPLY + 2];
        if !sur { self.kil = [[0; 2]; MAXPLY + 2]; for h in self.his.iter_mut() { for x in h.iter_mut() { *x >>= 2 } } }
        let rm = self.p.legal_list();
        if rm.is_empty() { return Res { mv: 0, score: if self.p.chk != 0 { -MATE } else { 0 }, depth: 0, nodes: 0, all: vec![] } }
        self.rd = 64;
        if o.all { return self.run_all(o, rm) }
        self.hard = o.time;
        self.evs = [-INF; MAXPLY + 4]; self.cx = [384; MAXPLY + 4]; self.dm = [384; MAXPLY + 4]; self.exc = [0; MAXPLY + 4]; self.nl = 0; self.rd = 64; self.oq = [false; MAXPLY + 4]; self.cc = [0; MAXPLY + 6]; self.thr = [0; MAXPLY + 4];
        let maxd = 64.min(if o.depth > 0 && (o.time <= 0.0 || o.depth > 20) { o.depth } else { 64 });
        let (mut best, mut bs, mut done) = (rm[0], 0, 0); self.rb = 0;
        if rm.len() == 1 && o.time > 0.0 { self.hard = o.time.min(50.0) }
        let mut d0 = 1;
        if let Some(i) = si { let e = self.sr[i]; (d0, bs, best) = (e.1 + 1, e.2, e.3); done = e.1 }
        for d in d0..=maxd {
            self.root = (0, 0); self.rd = d;
            let (mut a, mut b, mut w) = (-INF, INF, if self.on(10) { self.pr[14].max(5) } else { 30 });
            if d >= 4 { a = (bs - w).max(-INF); b = (bs + w).min(INF) }
            let mut s; let mut ek = 0;
            loop {
                s = self.ab((d - ek).max(1), a, b, 0, false);
                if self.stop { break }
                if s <= a && a > -INF { ek = 0; if self.on3(30) { b = (a + b) / 2 } a = (-INF).max(a - w); w *= 2; if w > 500 { a = -INF } }
                else if s >= b && b < INF { if self.on3(30) && ek < 3 && d > 6 { ek += 1 } b = INF.min(b + w); w *= 2; if w > 500 { b = INF } }
                else { break }
            }
            if self.stop { if self.root.0 != 0 && d > 1 && (self.on(31) || self.root.1 > bs - 30) { best = self.root.0; bs = self.root.1 } break }
            if self.root.0 != 0 { best = self.root.0; bs = s }
            done = d;
            if s.abs() > MB && d > 6 { break }
            if o.time > 0.0 && (self.now)() - self.t0 > o.time * if self.on(31) { 1.0 } else { 0.5 } { break }
        }
        if o.arka { let i = si.unwrap_or_else(|| { self.srn = (self.srn + 1) & 7; self.srn }); self.sr[i] = (sig, done, bs, best) } else { self.sr = [(0, 0, 0, 0); 8] }
        Res { mv: best, score: bs, depth: done, nodes: self.nodes, all: vec![] }
    }
    fn run_all(&mut self, o: Opt, rm: Vec<Mv>) -> Res {
        let dm = if o.depth > 0 { o.depth } else { 2 };
        let mut all: Vec<(Mv, i32)> = vec![];
        let mut done = 0;
        // süre verildiyse derinlik derinlik ilerler; yarıda kalan tur atılır
        for d in if o.time > 0.0 { 1 } else { dm }..=dm {
            let mut r = vec![];
            for &m in &rm {
                self.p.make(m);
                self.pmv[1] = m;
                let s = if self.p.half >= 100 || self.is_rep() { 0 } else { -self.ab(d - 1, -INF, INF, 1, false) };
                self.p.unmake();
                if self.stop { break }
                r.push((m, s));
            }
            if self.stop { break }
            all = r; done = d;
            if o.time > 0.0 { self.hard = o.time * 3.0 }
        }
        all.sort_by_key(|x| -x.1);
        Res { mv: all[0].0, score: all[0].1, depth: done, nodes: self.nodes, all }
    }
    /// konum + 50 hamle içindeki geçmiş: aynıysa arka plandaki sonuç geçerli
    fn sig(&self) -> u64 {
        let n = self.p.game_n; let mut h = self.p.hash;
        for i in n.saturating_sub(self.p.half as usize)..n { h = (h ^ self.p.keys[i & 1023]).wrapping_mul(0x9E3779B97F4A7C15).rotate_left(29) }
        h | 1
    }
    /// oyun geçmişi + konum
    pub fn setup(&mut self, fen: &str, hist: &[u64]) -> bool {
        if !self.p.set_fen(fen) { return false }
        let mut h = hist;
        if h.last() == Some(&self.p.hash) { h = &h[..h.len() - 1] }
        if h.len() > 400 { h = &h[h.len() - 400..] }
        self.p.keys[..h.len()].copy_from_slice(h);
        self.p.hp = h.len(); self.p.game_n = h.len();
        true
    }
}
