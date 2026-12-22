//! Kayıt (32 bayt, LE), hep SIRADAKİ TARAFIN bakışında (siyahsa kare^56, renk çevrilmiş):
//! u64 doluluk | [u8;16] doluluk sırasına göre 4 bitlik taş (tür + 8*rakip) | i16 cp | u8 sonuç*2 | u8 taş sayısı | u32 oyun no
pub const REC: usize = 32;
pub fn parse(l: &str) -> Option<([u8; REC], u32, u32)> {
    let mut p = l.split('|');
    let fen = p.next()?.trim();
    let cp: f32 = p.next()?.trim().parse().ok()?;
    let res: f32 = p.next()?.trim().parse().ok()?;
    if !(0.0..=1.0).contains(&res) { return None; }
    let mut f = fen.split_ascii_whitespace();
    let bd = f.next()?;
    let black = match f.next()? { "w" => false, "b" => true, _ => return None };
    let full: u32 = f.nth(3).and_then(|x| x.parse().ok()).unwrap_or(1);
    let mut b = [255u8; 64];
    let (mut r, mut c, mut n, mut kk) = (7i32, 0i32, 0u32, [0u32; 2]);
    for ch in bd.bytes() {
        match ch {
            b'/' => { if c != 8 { return None; } r -= 1; c = 0; }
            b'1'..=b'8' => c += (ch - b'0') as i32,
            _ => {
                let t = b"PNBRQK".iter().position(|&x| x == ch.to_ascii_uppercase())? as u8;
                if r < 0 || c > 7 { return None; }
                let isb = ch.is_ascii_lowercase();
                if t == 5 { kk[isb as usize] += 1; }
                let s = (r * 8 + c) as usize ^ if black { 56 } else { 0 };
                b[s] = t + if isb != black { 8 } else { 0 };
                c += 1; n += 1;
            }
        }
    }
    if r != 0 || c != 8 || kk != [1, 1] || n > 32 { return None; }
    let mut o = [0u8; REC];
    let (mut occ, mut i) = (0u64, 0);
    for s in 0..64 { if b[s] != 255 { occ |= 1 << s; o[8 + i / 2] |= b[s] << (4 * (i & 1)); i += 1; } }
    o[..8].copy_from_slice(&occ.to_le_bytes());
    let (cp, res) = if black { (-cp, 1.0 - res) } else { (cp, res) };
    o[24..26].copy_from_slice(&(cp.round().clamp(-32000.0, 32000.0) as i16).to_le_bytes());
    o[26] = (res * 2.0).round() as u8;
    o[27] = n as u8;
    Some((o, n, full))
}
/// Kayıtları özellik indekslerine açar. idx: önce n konumun sıradaki-taraf listeleri, sonra n konumun rakip listeleri; off: 2n+1.
/// # Safety: tamponlar yeterli büyüklükte olmalı (idx 64n). Dönen: toplam indeks sayısı.
#[no_mangle]
pub unsafe extern "C" fn ac(recs: *const u8, ord: *const u32, n: usize, idx: *mut i32, off: *mut i32, cp: *mut f32, res: *mut f32) -> usize {
    let mut tot = 0;
    for i in 0..n {
        let r = std::slice::from_raw_parts(recs.add((*ord.add(i) & 0x7fff_ffff) as usize * REC), REC);
        *cp.add(i) = i16::from_le_bytes([r[24], r[25]]) as f32;
        *res.add(i) = r[26] as f32 * 0.5;
        tot += r[27] as usize;
    }
    let mut k = 0usize;
    for i in 0..n {
        let r = std::slice::from_raw_parts(recs.add((*ord.add(i) & 0x7fff_ffff) as usize * REC), REC);
        *off.add(i) = k as i32; *off.add(n + i) = (tot + k) as i32;
        let mut occ = u64::from_le_bytes(r[..8].try_into().unwrap());
        let ay = if *ord.add(i) >> 31 != 0 { 7 } else { 0 };
        let mut j = 0;
        while occ != 0 {
            let s = occ.trailing_zeros() as i32 ^ ay; occ &= occ - 1;
            let p = ((r[8 + j / 2] >> (4 * (j & 1))) & 15) as i32; j += 1;
            let (t, o) = (p & 7, p >> 3);
            *idx.add(k) = 384 * o + 64 * t + s;
            *idx.add(tot + k) = 384 * (1 - o) + 64 * t + (s ^ 56);
            k += 1;
        }
    }
    *off.add(2 * n) = (2 * tot) as i32;
    2 * tot
}

#[derive(Clone, Copy)] struct P(*const u8, *const u32, *const f32, *const f32, *const f32);
unsafe impl Send for P {} unsafe impl Sync for P {}
#[inline(always)] fn sig(x: f32) -> f32 { 1.0 / (1.0 + (-x).exp()) }
fn dilim<const H: usize>(p: P, i0: usize, i1: usize, b2: f32, lam: f32, kk: f32) -> (Vec<f32>, f64) {
    // dönen: [W 768H | b H | w2 2H | b2 1] toplam gradyan, toplam kayıp
    let (w, bb, w2) = unsafe { (std::slice::from_raw_parts(p.2, 768 * H), &*(p.3 as *const [f32; H]), &*(p.4 as *const [[f32; H]; 2])) };
    let mut g = vec![0f32; 768 * H + 3 * H + 1];
    let mut los = 0f64;
    let (gw, rest) = g.split_at_mut(768 * H);
    let (gb, rest) = rest.split_at_mut(H);
    let gb: &mut [f32; H] = gb.try_into().unwrap();
    for i in i0..i1 {
        let r = unsafe { std::slice::from_raw_parts(p.0.add((*p.1.add(i) & 0x7fff_ffff) as usize * REC), REC) };
        let mut occ = u64::from_le_bytes(r[..8].try_into().unwrap());
        let ay = if unsafe { *p.1.add(i) } >> 31 != 0 { 7 } else { 0 };
        let mut ix = [[0usize; 32]; 2]; let mut j = 0;
        while occ != 0 {
            let s = occ.trailing_zeros() as usize ^ ay; occ &= occ - 1;
            let q = ((r[8 + j / 2] >> (4 * (j & 1))) & 15) as usize;
            let (t, o) = (q & 7, q >> 3);
            ix[0][j] = 384 * o + 64 * t + s; ix[1][j] = 384 * (1 - o) + 64 * t + (s ^ 56); j += 1;
        }
        let mut out = b2; let mut acc = [[0f32; H]; 2];
        for k in 0..2 {
            let a = &mut acc[k]; *a = *bb;
            for &f in &ix[k][..j] { let c: &[f32; H] = w[f * H..f * H + H].try_into().unwrap(); for h in 0..H { a[h] += c[h]; } }
            let mut l = [0f32; 16];
            for h in 0..H { a[h] = a[h].clamp(0.0, 1.0); }
            for h in (0..H).step_by(16) { for z in 0..16 { l[z] += a[h + z] * a[h + z] * w2[k][h + z]; } }
            out += l.iter().sum::<f32>();
        }
        let cp = i16::from_le_bytes([r[24], r[25]]) as f32;
        let t = lam * sig(cp / kk) + (1.0 - lam) * r[26] as f32 * 0.5;
        let y = sig((out * 400.0 + i16::from_le_bytes([r[28], r[29]]) as f32) / kk); let e = y - t; los += (e * e) as f64;
        let d = 2.0 * e * y * (1.0 - y) * 400.0 / kk;
        rest[2 * H] += d;
        for k in 0..2 {
            let a = &acc[k]; let mut u = [0f32; H];
            let g2: &mut [f32; H] = (&mut rest[k * H..k * H + H]).try_into().unwrap();
            for h in 0..H {
                g2[h] += d * a[h] * a[h];
                u[h] = if a[h] < 1.0 { 2.0 * d * a[h] * w2[k][h] } else { 0.0 };  // a=0 iken zaten 0
                gb[h] += u[h];
            }
            for &f in &ix[k][..j] { let c: &mut [f32; H] = (&mut gw[f * H..f * H + H]).try_into().unwrap(); for h in 0..H { c[h] += u[h]; } }
        }
    }
    (g, los)
}
/// Bir yığının ortalama kaybı; g'ye (768H+3H+1 float) ortalama gradyanı yazar. H: 64/128/256/384/512.
/// # Safety: tamponlar yeterli büyüklükte olmalı.
#[no_mangle]
pub unsafe extern "C" fn adim(recs: *const u8, ord: *const u32, n: usize, h: usize, w: *const f32, b: *const f32, w2: *const f32, b2: f32, lam: f32, kk: f32, th: usize, g: *mut f32) -> f64 {
    let p = P(recs, ord, w, b, w2);
    let f = match h { 64 => dilim::<64>, 128 => dilim::<128>, 256 => dilim::<256>, 384 => dilim::<384>, 512 => dilim::<512>, _ => return f64::NAN };
    let rs: Vec<_> = std::thread::scope(|s| {
        let v: Vec<_> = (0..th).map(|t| s.spawn(move || { let p = p; f(p, n * t / th, n * (t + 1) / th, b2, lam, kk) })).collect();
        v.into_iter().map(|x| x.join().unwrap()).collect()
    });
    let g = std::slice::from_raw_parts_mut(g, 771 * h + 1); g.fill(0.0);
    let k = 1.0 / n as f32; let mut l = 0.0;
    for (x, y) in rs { for (a, b) in g.iter_mut().zip(x) { *a += b * k; } l += y; }
    l / n as f64
}
