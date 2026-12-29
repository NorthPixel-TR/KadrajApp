use anka::{nnue::*, pos::*, search::*};
use std::io::{BufRead, Write};
use std::time::Instant;
fn clock() -> f64 { static T: std::sync::OnceLock<Instant> = std::sync::OnceLock::new(); T.get_or_init(Instant::now).elapsed().as_secs_f64() * 1000.0 }
struct Rng(u64);
impl Rng { fn next(&mut self) -> u64 { self.0 = self.0.wrapping_add(0x9E3779B97F4A7C15); let mut z = self.0; z = (z ^ z >> 30).wrapping_mul(0xBF58476D1CE4E5B9); z = (z ^ z >> 27).wrapping_mul(0x94D049BB133111EB); z ^ z >> 31 } fn below(&mut self, n: usize) -> usize { (self.next() % n as u64) as usize } }
const FENS: [&str; 12] = [START, "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",
    "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", "r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10",
    "r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 9", "2r2rk1/pb1nqppp/1p2pn2/8/2BP4/P1N2N2/1P2QPPP/3R1RK1 b - - 4 15", "8/5pk1/4p1p1/3pP2p/1r1P1P1P/6P1/R4K2/8 w - - 0 40",
    "r2q1rk1/1b2bppp/p1n1pn2/1p6/3P4/1BN2N2/PP2QPPP/R1BR2K1 b - - 3 12", "4rrk1/pp1n3p/3q2pQ/2p1pb2/2PP4/2P3N1/P2B2PP/4RRK1 b - - 7 19", "8/8/1p1k4/p1p2p2/P1P2P2/1P1K4/8/8 w - - 0 1"];
fn net(e: &mut Engine, f: &str) { let b = std::fs::read(f).expect("ağ dosyası"); e.p.net = Some(Net::parse(&b).expect("ağ biçimi")); e.p.acc_reset() }
fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let arg = |i: usize| a.get(i).map(|s| s.as_str()).unwrap_or("");
    let num = |i: usize, d: u64| arg(i).parse().unwrap_or(d);
    match arg(0) {
        "perft" => {
            let t = Instant::now(); let mut tot = 0;
            for (f, d, w) in [(0, 5, 4865609u64), (1, 4, 4085603), (2, 6, 11030083), (3, 5, 15833292), (4, 4, 2103487), (5, 4, 3894594)] {
                let mut p = Pos::new(); p.set_fen(FENS[f]); let n = p.perft(d); tot += n;
                println!("{} d{d} {n} {}", f + 1, if n == w { "DOĞRU" } else { "YANLIŞ" });
            }
            println!("{:.1} M/sn", tot as f64 / t.elapsed().as_secs_f64() / 1e6);
        }
        // genfens <adet> <tohum>: rastgele oyunlardan konumlar
        "genfens" => {
            let mut r = Rng(num(2, 1)); let mut p = Pos::new(); let mut n = num(1, 100); let mut o = std::io::BufWriter::new(std::io::stdout());
            while n > 0 {
                p.set_fen(START);
                for ply in 0..(20 + r.below(180)) {
                    let l = p.legal_list(); if l.is_empty() || p.half >= 100 || p.insuff() { break }
                    // alışlara ağırlık: malzeme dengesizlikleri ve oyun sonları da çıksın
                    let c: Vec<Mv> = l.iter().copied().filter(|m| p.see_ge(*m, 1)).collect();
                    let m = if !c.is_empty() && r.below(3) == 0 { c[r.below(c.len())] } else { l[r.below(l.len())] };
                    p.make(m);
                    if ply > 6 && r.below(8) == 0 && n > 0 { writeln!(o, "{}", p.fen()).unwrap(); n -= 1 }
                }
            }
        }
        // stdin FEN → puan; [ağ]
        "eval" => { let mut e = Engine::new(4, clock); if a.len() > 1 { net(&mut e, arg(1)) } for l in std::io::stdin().lock().lines() { e.p.set_fen(&l.unwrap()); println!("{}", if e.p.net.as_ref().is_some_and(|n| !n.ek) { e.p.nn_eval() } else { e.evaluate() }) } }
        // stdin "FEN;uci" → alışverişin eşik aralığı
        "see" => { let mut p = Pos::new(); for l in std::io::stdin().lock().lines() { let l = l.unwrap(); p.set_fen(&l); let mut o = vec![]; for m in p.legal_list() { if p.at(mt(m)) != 6 || mk(m) == 1 { let mut v = -3000; while p.see_ge(m, v + 10) { v += 10 } o.push(format!("{}:{}", uci(m), v)) } } println!("{}", o.join(" ")) } }
        // bench [derinlik] [ağ]
        "bench" => { let mut e = Engine::new(20, clock); e.x = num(3, 0) as u32; e.x2 = num(4, 0) as u32; e.x3 = num(5, 0) as u32; if a.len() > 2 { net(&mut e, arg(2)) } if let Ok(v) = std::env::var("AYAR") { let mut p = PD; for (a, b) in p.iter_mut().zip(v.split(",")) { *a = b.parse().unwrap() } e.ayar(p) } let t = Instant::now(); let mut n = 0; for f in FENS { e.clear(); e.setup(f, &[]); let r = e.run(Opt { depth: num(1, 11) as i32, ..Opt::default() }); n += r.nodes; println!("{:6} {:6} d{} {}", uci(r.mv), r.score, r.depth, r.nodes) } let s = t.elapsed().as_secs_f64(); println!("{n} düğüm {:.2} sn {:.0} bin/sn", s, n as f64 / s / 1000.0) }
        // netrand <dosya> <H> <tohum>: rastgele deneme ağı
        "netrand" => {
            let h = num(2, 128) as usize; let mut r = Rng(num(3, 1)); let mut b = b"ANKN".to_vec(); b.extend((num(5, 1) as u32).to_le_bytes()); b.extend((h as u32).to_le_bytes());
            let mut w = |n: usize, m: i64| for _ in 0..n { b.extend(((r.next() % (2 * m as u64 + 1)) as i64 - m).to_le_bytes()[..2].iter()) };
            w(768 * h * if num(5, 1) == 4 { 4 } else { 1 }, 60); w(h, 100); w(2 * h, if arg(4) == "buyuk" { 900 } else { 120 }); b.extend(1234i32.to_le_bytes()); std::fs::write(arg(1), b).unwrap()
        }
        // nntest <ağ> <oyun>: artımlı = sıfırdan mı (null hamle ve geri alma dahil)
        "nntest" => {
            let mut e = Engine::new(4, clock); net(&mut e, arg(1)); let mut r = Rng(7); let (mut n, mut bad) = (0, 0); let mut s = Pos::new(); s.net = Net::parse(&std::fs::read(arg(1)).unwrap());
            for _ in 0..num(2, 200) {
                let p = &mut e.p; p.set_fen(FENS[r.below(FENS.len())]); let mut st: Vec<bool> = vec![];
                for _ in 0..150 {
                    let l = p.legal_list();
                    if !st.is_empty() && (l.is_empty() || r.below(4) == 0) { if st.pop().unwrap() { p.unmake_null() } else { p.unmake() } }
                    else if l.is_empty() { break } else if p.chk == 0 && r.below(12) == 0 { p.make_null(); st.push(true) } else { p.make(l[r.below(l.len())]); st.push(false) }
                    if r.below(3) == 0 { continue }
                    let v = p.nn_eval(); s.set_fen(&p.fen()); n += 1; if s.hash != p.hash || v != s.nn_scratch() || s.psq != p.psq || s.ph != p.ph || s.chk != p.chk || s.ck != p.ck { bad += 1 }
                }
            }
            println!("{n} karşılaştırma, {bad} fark");
        }
        "spsa" => spsa(arg(1), num(2, 0) as u32, num(3, 1000), num(4, 25) as f64, num(5, 1), num(6, 4)),
        "fakt" => fakt(arg(1), num(2, 0) as u32, num(3, 0) as u32, num(4, 1000), num(5, 40) as f64, num(6, 1), num(7, 4)),
        "mac" => mac(arg(1), num(2, 0) as u32, num(3, 0) as u32, num(4, 100), num(5, 50) as f64, num(6, 1), num(7, 3)),
        "datagen" => datagen(arg(1), num(2, 100), num(3, 5000), num(4, 1), arg(5), num(6, 0) as u32),
        _ => println!("perft | genfens n tohum | eval [ağ] | see | bench [d] [ağ] | netrand dosya H tohum | nntest ağ oyun | datagen çıktı oyun düğüm tohum [ağ]"),
    }
}
/// kendi kendine oyun: 8-9 rastgele yarım hamle, sonra sabit düğüm. Şah altı, alış/terfi hamleli ve mat puanlı konumlar yazılmaz.
fn datagen(out: &str, games: u64, nodes: u64, seed: u64, nf: &str, x: u32) {
    let mut e = Engine::new(16, clock); e.x = x;
    if !nf.is_empty() { net(&mut e, nf) }
    let mut r = Rng(seed.wrapping_mul(0xD1342543DE82EF95) ^ 0x5DEECE66D);
    let mut w = std::io::BufWriter::new(std::fs::OpenOptions::new().create(true).append(true).open(out).expect("çıktı"));
    let t = Instant::now();
    let (mut pos, mut res3) = (0u64, [0u64; 3]);
    let mut g = 0;
    while g < games {
        // açılış
        let mut p = Pos::new(); p.set_fen(START);
        let mut hist: Vec<u64> = vec![p.hash];
        let mut ok = true;
        for _ in 0..8 + r.below(2) { let l = p.legal_list(); if l.is_empty() { ok = false; break } p.make(l[r.below(l.len())]); hist.push(p.hash) }
        if !ok || p.legal_list().is_empty() { continue }
        let mut fen = p.fen();
        e.clear();
        let mut rows: Vec<(String, i32)> = vec![];
        let (mut win, mut draw, mut first) = (0, 0, true);
        let z = loop {
            e.setup(&fen, &hist);
            let l = e.p.legal_list();
            if l.is_empty() { break if e.p.chk == 0 { 1 } else if e.p.stm == 0 { 0 } else { 2 } }
            if e.p.half >= 100 || e.p.insuff() || hist.iter().filter(|h| **h == e.p.hash).count() >= 3 || hist.len() > 400 { break 1 }
            let q = e.run(Opt { nodes, ..Opt::default() });
            let ws = if e.p.stm == 0 { q.score } else { -q.score };
            // çok dengesiz açılış atılır
            if first && ws.abs() > 500 { ok = false; break 1 }
            first = false;
            let quiet = mk(q.mv) < 4 && mk(q.mv) != 1 && e.p.at(mt(q.mv)) == 6;
            if e.p.chk == 0 && quiet && q.score.abs() < 10000 { rows.push((e.p.fen(), ws)) }
            if ws.abs() >= 2000 { win += 1 } else { win = 0 }
            if ws.abs() <= 8 && hist.len() > 80 { draw += 1 } else { draw = 0 }
            if win >= 5 || ws.abs() > MB { break if ws > 0 { 2 } else { 0 } }
            if draw >= 12 { break 1 }
            e.p.make(q.mv);
            hist.push(e.p.hash);
            fen = e.p.fen();
        };
        if !ok { continue }
        for (f, s) in &rows { writeln!(w, "{f} | {s} | {}", ["0.0", "0.5", "1.0"][z]).unwrap() }
        pos += rows.len() as u64; res3[z] += 1; g += 1;
        if g % 100 == 0 { w.flush().unwrap(); eprintln!("{g} oyun {pos} konum {:.0} konum/sn", pos as f64 / t.elapsed().as_secs_f64()) }
    }
    w.flush().unwrap();
    eprintln!("bitti: {g} oyun, {pos} konum, beyaz/ber/siyah {}/{}/{}, {:.1} sn", res3[2], res3[1], res3[0], t.elapsed().as_secs_f64());
}

/// mac ağ xA xB çift ms tohum iş: aynı açılış iki renkle; + oyunlar
fn mac(nf: &str, xa: u32, xb: u32, pairs: u64, ms: f64, seed: u64, th: u64) {
    use std::sync::{atomic::*, Mutex};
    let nx = AtomicU64::new(0); let w = Mutex::new([0i64; 3]);
    std::thread::scope(|sc| { for _ in 0..th { std::thread::Builder::new().stack_size(16 << 20).spawn_scoped(sc, || {
        let mut es = [Engine::new(19, clock), Engine::new(19, clock)];
        let nb = std::env::var("NB").unwrap_or(nf.to_string());
        let v2: Vec<u32> = std::env::var("X2").unwrap_or("0,0".into()).split(',').map(|v| v.parse().unwrap()).collect(); /* X2=A,B */
        for (((e, x), f), y) in es.iter_mut().zip([xa, xb]).zip([nf, &nb]).zip(v2) { net(e, f); e.x = x; e.x2 = y; if let Ok(v) = std::env::var("AYAR") { let mut p = PD; for (a, b) in p.iter_mut().zip(v.split(',')) { *a = b.parse().unwrap() } e.ayar(p) } }
        if let Ok(v) = std::env::var("AYARA") { let mut p = PD; for (a, b) in p.iter_mut().zip(v.split(',')) { *a = b.parse().unwrap() } es[0].ayar(p) } // yalnızca A
        let v3: Vec<u32> = std::env::var("X3").unwrap_or("0,0".into()).split(',').map(|v| v.parse().unwrap()).collect(); es[0].x3 = v3[0]; es[1].x3 = v3[1];
        loop {
            let g = nx.fetch_add(1, Ordering::Relaxed); if g >= pairs { break }
            let mut r = Rng((seed * 1000003 + g).wrapping_mul(0xD1342543DE82EF95) ^ 0x1234567);
            let (mut fen, mut h0) ;
            loop {
                let mut p = Pos::new(); p.set_fen(START); h0 = vec![p.hash]; let mut ok = true;
                for _ in 0..8 { let l = p.legal_list(); if l.is_empty() { ok = false; break } p.make(l[r.below(l.len())]); h0.push(p.hash) }
                if !ok || p.legal_list().is_empty() { continue }
                fen = p.fen(); es[1].clear(); es[1].setup(&fen, &h0);
                if es[1].run(Opt { nodes: 20000, ..Opt::default() }).score.abs() < 90 { break }
            }
            for c in 0..2usize { // c: A'nın rengi
                es[0].clear(); es[1].clear();
                let (mut fen, mut hist) = (fen.clone(), h0.clone()); let (mut win, mut dr) = (0i32, 0);
                let z = loop { // 0 siyah 1 ber 2 beyaz
                    let mut p = Pos::new(); p.set_fen(&fen);
                    if p.legal_list().is_empty() { break if p.chk == 0 { 1 } else if p.stm == 0 { 0 } else { 2 } }
                    if p.half >= 100 || p.insuff() || hist.iter().filter(|h| **h == p.hash).count() >= 3 || hist.len() > 400 { break 1 }
                    let e = &mut es[(p.stm != c) as usize]; e.setup(&fen, &hist);
                    let q = e.run(Opt { time: ms, ..Opt::default() });
                    let ws = if p.stm == 0 { q.score } else { -q.score };
                    win = if ws > 700 { win.max(0) + 1 } else if ws < -700 { win.min(0) - 1 } else { 0 };
                    dr = if ws.abs() <= 8 && hist.len() > 80 { dr + 1 } else { 0 };
                    if win >= 6 { break 2 } if win <= -6 { break 0 } if dr >= 12 { break 1 }
                    p.make(q.mv); hist.push(p.hash); fen = p.fen();
                };
                let k = if z == 1 { 1 } else if (z == 2) == (c == 0) { 0 } else { 2 };
                let mut w = w.lock().unwrap(); w[k] += 1;
                let n = w.iter().sum::<i64>();
                if n % 50 == 0 || n == 2 * pairs as i64 { let n = n as f64; let s = (w[0] as f64 + w[1] as f64 / 2.0) / n; let sd = ((w[0] as f64 * (1.0 - s).powi(2) + w[1] as f64 * (0.5 - s).powi(2) + w[2] as f64 * s * s) / n / n).sqrt(); let el = |s: f64| -400.0 * (1.0 / s - 1.0).log10();
                    println!("{xa:#x} {xb:#x} {}G {}B {}M  %{:.1}  {:+.0} ±{:.0}", w[0], w[1], w[2], s * 100.0, el(s), (el((s + 2.0 * sd).min(0.999)) - el((s - 2.0 * sd).max(0.001))) / 2.0) }
            }
        }
    }).unwrap(); } });
}

/// açılışı iki renkle oynar; A'nın (puanı - 1), -1..1 arası
fn cift(es: &mut [Engine; 2], r: &mut Rng, ms: f64) -> f64 {
    let (fen0, h0) = loop {
        let mut p = Pos::new(); p.set_fen(START); let mut h = vec![p.hash]; let mut ok = true;
        for _ in 0..8 { let l = p.legal_list(); if l.is_empty() { ok = false; break } p.make(l[r.below(l.len())]); h.push(p.hash) }
        if !ok || p.legal_list().is_empty() { continue }
        let fen = p.fen(); es[1].clear(); es[1].setup(&fen, &h);
        if es[1].run(Opt { nodes: 10000, ..Opt::default() }).score.abs() < 90 { break (fen, h) }
    };
    let mut t = 0.0;
    for c in 0..2usize {
        es[0].clear(); es[1].clear();
        let (mut fen, mut hist) = (fen0.clone(), h0.clone()); let (mut win, mut dr) = (0i32, 0);
        let z = loop {
            let mut p = Pos::new(); p.set_fen(&fen);
            if p.legal_list().is_empty() { break if p.chk == 0 { 1 } else if p.stm == 0 { 0 } else { 2 } }
            if p.half >= 100 || p.insuff() || hist.iter().filter(|h| **h == p.hash).count() >= 3 || hist.len() > 400 { break 1 }
            let e = &mut es[(p.stm != c) as usize]; e.setup(&fen, &hist);
            let q = e.run(Opt { time: ms, ..Opt::default() });
            let ws = if p.stm == 0 { q.score } else { -q.score };
            win = if ws > 600 { win.max(0) + 1 } else if ws < -600 { win.min(0) - 1 } else { 0 };
            dr = if ws.abs() <= 8 && hist.len() > 70 { dr + 1 } else { 0 };
            if win >= 5 { break 2 } if win <= -5 { break 0 } if dr >= 10 { break 1 }
            p.make(q.mv); hist.push(p.hash); fen = p.fen();
        };
        t += if z == 1 { 0.5 } else if (z == 2) == (c == 0) { 1.0 } else { 0.0 };
    }
    t - 1.0
}
/// spsa ağ x çift ms tohum iş; başlangıç AYAR ortam değişkeninden
/// fakt ağ x maske çift ms tohum iş: her çiftte maskedeki fikirler iki tarafa rastgele bölünür; çıktı "A'nın fikirleri puan(-1..1)"
fn fakt(nf: &str, x: u32, mask: u32, n: u64, ms: f64, seed: u64, th: u64) {
    use std::sync::atomic::*;
    let nx = AtomicU64::new(0); let hep: u32 = std::env::var("HEP").map(|v| v.parse().unwrap()).unwrap_or(0);
    std::thread::scope(|sc| { for _ in 0..th { std::thread::Builder::new().stack_size(16 << 20).spawn_scoped(sc, || {
        let mut es = [Engine::new(18, clock), Engine::new(18, clock)];
        for e in es.iter_mut() { net(e, nf); e.x = x; e.x2 = 1 << 6 | 1 << 10 }
        loop {
            let k = nx.fetch_add(1, Ordering::Relaxed); if k >= n { break }
            let mut r = Rng((seed * 9000011 + k).wrapping_mul(0xD1342543DE82EF95) ^ 0x5A5A5A5);
            let mut m = 0; for i in 0..32 { if r.below(2) == 1 { m |= 1 << i } }
            es[0].x3 = hep | m & mask; es[1].x3 = hep | !m & mask;
            let s = cift(&mut es, &mut r, ms); println!("{} {}", m & mask, s);
        }
    }).unwrap(); } });
}
fn spsa(nf: &str, x: u32, n: u64, ms: f64, seed: u64, th: u64) {
    use std::sync::{atomic::*, Mutex};
    let mut p0 = PD; if let Ok(v) = std::env::var("AYAR") { for (a, b) in p0.iter_mut().zip(v.split(',')) { *a = b.parse().unwrap() } }
    let t = Mutex::new(p0.map(|v| v as f64)); let nx = AtomicU64::new(0);
    let (al, ga, big) = (0.602, 0.101, 0.1 * n as f64);
    std::thread::scope(|sc| { for _ in 0..th { std::thread::Builder::new().stack_size(16 << 20).spawn_scoped(sc, || {
        let mut es = [Engine::new(17, clock), Engine::new(17, clock)];
        let x3: u32 = std::env::var("X3").ok().and_then(|v| v.parse().ok()).unwrap_or(0);
        for e in es.iter_mut() { net(e, nf); e.x = x | 1 << 10; e.x2 = 1 << 6 | 1 << 10; e.x3 = x3 }
        loop {
            let k = nx.fetch_add(1, Ordering::Relaxed); if k >= n { break }
            let mut r = Rng((seed * 7000003 + k).wrapping_mul(0xD1342543DE82EF95) ^ 0x7654321);
            let v = *t.lock().unwrap();
            let kk = k as f64 + 1.0;
            let mut d = [0f64; PN]; let (mut a, mut b) = (PD, PD);
            for i in 0..PN {
                let c = PC[i] * (n as f64 / kk).powf(ga); d[i] = if r.below(2) == 0 { c } else { -c };
                a[i] = (v[i] + d[i]).round().max(1.0) as i32; b[i] = (v[i] - d[i]).round().max(1.0) as i32;
            }
            es[0].ayar(a); es[1].ayar(b);
            let s = cift(&mut es, &mut r, ms);
            // fishtest kalıbı: son oranı R_END
            let mut g = t.lock().unwrap();
            for i in 0..PN {
                let c = d[i].abs(); let re = 0.004 * PC[i] * PC[i]; let ak = re * ((n as f64 + big) / (kk + big)).powf(al);
                g[i] = (g[i] + ak * s * 2.0 / c * d[i].signum()).max(1.0);
            }
            if (k + 1) % 250 == 0 { println!("{} {}", k + 1, g.iter().map(|v| format!("{:.0}", v)).collect::<Vec<_>>().join(",")) }
        }
    }).unwrap(); } });
    println!("SON {}", t.lock().unwrap().iter().map(|v| format!("{:.0}", v)).collect::<Vec<_>>().join(","));
}
