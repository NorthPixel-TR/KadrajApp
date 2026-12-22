// cevir <çıktı.bin> <en çok |cp|> <girdi.txt>...   ("-" = stdin)
use std::io::*;
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let cap: i32 = a[2].parse().unwrap();
    let mut w = BufWriter::with_capacity(1 << 20, std::fs::File::create(&a[1]).unwrap());
    let (mut n, mut bad, mut big, mut game) = (0u64, 0u64, 0u64, 0u32);
    for f in &a[3..] {
        let rd: Box<dyn Read> = if f == "-" { Box::new(stdin()) } else { Box::new(std::fs::File::open(f).unwrap()) };
        let mut r = BufReader::with_capacity(1 << 20, rd);
        let mut l = String::new();
        let mut last = (0u32, u32::MAX, 9.0f32);
        loop {
            l.clear();
            if r.read_line(&mut l).unwrap() == 0 { break; }
            let Some((mut o, pc, full)) = veri::parse(&l) else { bad += 1; continue };
            // yeni oyun: taş sayısı arttı, hamle no geriledi ya da sonuç değişti
            let res: f32 = l.rsplit('|').next().unwrap().trim().parse().unwrap();
            if pc > last.0 || full < last.1 || res != last.2 { game += 1; }
            last = (pc, full, res);
            if (i16::from_le_bytes([o[24], o[25]]) as i32).abs() > cap { big += 1; continue; }
            o[28..].copy_from_slice(&game.to_le_bytes());
            w.write_all(&o).unwrap(); n += 1;
        }
    }
    w.flush().unwrap();
    println!("{n} konum, {game} oyun, {bad} bozuk satır, {big} sınır üstü atıldı");
}
