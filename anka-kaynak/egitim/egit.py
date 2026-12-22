"""Anka NNUE eğitici.  python egit.py --veri a.bin b.bin --ad h128 --H 128 --devir 20 [--lam .7] ; aynı komut yarıda kalanı sürdürür."""
import argparse, os, time, threading, queue, numpy as np, torch, torch.nn.functional as Fn
from ortak import *
ap = argparse.ArgumentParser(); A = ap.add_argument
A("--veri", nargs="+", required=True); A("--ad", required=True); A("--H", type=int, default=128); A("--devir", type=int, default=20)
A("--lam", type=float, default=.7); A("--lr", type=float, default=1e-3); A("--lrson", type=float, default=2e-5); A("--wd", type=float, default=1e-4)
A("--batch", type=int, default=16384); A("--dogr", type=float, default=.02); A("--endog", type=int, default=400000)
A("--is", dest="th", type=int, default=2); A("--kayit", type=int, default=120); A("--tohum", type=int, default=1); A("--basla", default="")
A("--K", type=float, default=150, help="kayıpta kazanma eğrisi ölçeği (sonuçlara en iyi uyan: 150)"); A("--ek", type=int, default=1, help="1: elle yazılmış puanın (veri.hce) üstüne düzeltme öğren"); A("--ayna", type=int, default=1)
A("--dur", type=float, default=0, help="saniye sonra checkpoint yazıp çık (deneme)")
a = ap.parse_args(); torch.set_num_threads(a.th); torch.manual_seed(a.tohum)
here = os.path.dirname(os.path.abspath(__file__)); CK = f"{here}/net/{a.ad}.pt"; OUT = f"{here}/net/{a.ad}.ankn"; LOG = f"{here}/net/{a.ad}.log"
def log(s):
    print(s, flush=True); open(LOG, "a").write(s + "\n")

# veri + oyun bazında doğrulama ayrımı (dosya adı değil, dosya sırası + oyun no karması)
R, V = [], []
for i, f in enumerate(a.veri):
    r = np.fromfile(f, np.uint8).reshape(-1, 32); R.append(r)
    g = r[:, 28:32].copy().view("<u4")[:, 0].astype(np.uint64) + np.uint64(i * 1000003)
    h = (g * np.uint64(0x9E3779B97F4A7C15)) >> np.uint64(40)
    V.append(h < np.uint64(int(a.dogr * (1 << 24))))
    r[:, 28:32] = 0
    if a.ek: h = np.fromfile(f[:-4] + ".hce", "<i2"); assert len(h) == len(r); r[:, 28:30] = h.view(np.uint8).reshape(-1, 2)
R = np.concatenate(R) if len(R) > 1 else R[0]; V = np.concatenate(V)
HC = R[:, 28:30].copy().view("<i2")[:, 0].astype(np.float32) / SCALE
tr = np.flatnonzero(~V).astype(np.uint32); va = np.flatnonzero(V).astype(np.uint32)
va = np.random.default_rng(0).permutation(va)[:a.endog]
nb = len(tr) // a.batch; assert nb > 0 and len(va) > 0; TOP = nb * a.devir

W = torch.empty(768, a.H).uniform_(-.08, .08); b = torch.full((a.H,), .25)
w2 = torch.empty(2 * a.H).normal_(0, (.05 if a.ek else .5) / a.H ** .5); b2 = torch.zeros(1)
if a.basla:
    s = torch.load(a.basla)["p"]; W, b, w2, b2 = [x.clone() for x in s]
P = [x.requires_grad_() for x in (W, b, w2, b2)]
opt = torch.optim.AdamW([{"params": [W, w2], "weight_decay": a.wd}, {"params": [b, b2], "weight_decay": 0}], lr=a.lr, fused=True)
step = 0; best = 9.
if os.path.exists(CK):
    s = torch.load(CK); assert s["TOP"] == TOP and s["H"] == a.H, "checkpoint başka veri/ayarla yazılmış; --ad değiştir"
    with torch.no_grad(): [x.copy_(y) for x, y in zip(P, s["p"])]
    opt.load_state_dict(s["opt"]); step = s["step"]; best = s["best"]
def ckpt():
    torch.save({"p": [x.detach() for x in P], "opt": opt.state_dict(), "step": step, "best": best, "TOP": TOP, "H": a.H}, CK + ".tmp"); os.replace(CK + ".tmp", CK)

def ileri(idx, off):
    n = (len(off) - 1) // 2
    acc = Fn.embedding_bag(torch.from_numpy(idx), W, torch.from_numpy(off), mode="sum", include_last_offset=True) + b
    c = acc.clamp(0, 1); c = c * c
    return c[:n] @ w2[:a.H] + c[n:] @ w2[a.H:] + b2      # × SCALE = cp
def kayip(o, cp, res):
    cp, res = torch.from_numpy(cp), torch.from_numpy(res)
    t = a.lam * torch.sigmoid(cp / a.K) + (1 - a.lam) * res
    return Fn.mse_loss(torch.sigmoid(o * SCALE / a.K), t)
@torch.no_grad()
def dogrula():
    L = E = M = 0.
    for i in range(0, len(va), 16384):
        q = va[i:i + 16384]; idx, off, cp, res = ac(R, q); o = ileri(idx, off) + torch.from_numpy(HC[q]); k = len(cp)
        L += kayip(o, cp, res).item() * k; t = torch.from_numpy(cp)
        E += (o * SCALE - t).abs().sum().item(); M += ((torch.sigmoid(o) - torch.sigmoid(t / SCALE)) ** 2).sum().item()
    n = len(va); return L / n, E / n, M / n

G = np.empty(771 * a.H + 1, np.float32); GT = torch.from_numpy(G); NP = [x.detach().numpy() for x in P[:3]]; k = 0
for x in P: x.grad = GT[k:k + x.numel()].view_as(x); k += x.numel()
def sina():                                             # Rust gradyanı = torch autograd mı?
    o = tr[:512].copy(); o[::2] |= np.uint32(a.ayna << 31); l1 = adim(R, o, a.H, *NP, b2.item(), a.lam, 2, G, a.K); l = kayip(ileri(*(z := ac(R, o))[:2]) + torch.from_numpy(HC[o & 0x7fffffff]), *z[2:])
    e = max((x - y.grad).abs().max().item() / (x.abs().max().item() + 1e-12) for x, y in zip(torch.autograd.grad(l, P), P)); assert e < 1e-3 and abs(l1 - l.item()) < 1e-5, (e, l1, l.item()); return e
log(f"# gradyan sınaması: en büyük göreli fark {sina():.1e}")
Q = queue.Queue(6)
def besle():
    for d in range(step // nb, a.devir):
        pm = tr[(g := np.random.default_rng([a.tohum, d])).permutation(len(tr))]; pm = pm | (g.integers(0, 2, len(pm), np.uint32) << np.uint32(31)) if a.ayna else pm
        for j in range(step % nb if d == step // nb else 0, nb): Q.put(pm[j * a.batch:(j + 1) * a.batch].copy())
threading.Thread(target=besle, daemon=True).start()

log(f"# {a.ad} H={a.H} eğitim={len(tr)} doğrulama={len(va)} devir={a.devir} adım={step}/{TOP} lam={a.lam} K={a.K} lr={a.lr}")
t0 = tk = tl = time.time(); top = 0.; m = 0; s0 = step
while step < TOP:
    lr = a.lrson + (a.lr - a.lrson) * .5 * (1 + np.cos(np.pi * step / TOP)); lr *= min(1, (step + 1) / 200)
    for g in opt.param_groups: g["lr"] = float(lr)
    l = adim(R, Q.get(), a.H, *NP, b2.item(), a.lam, a.th, G, a.K); opt.step()
    with torch.no_grad(): W.clamp_(-1.98, 1.98); w2.clamp_(-1.98, 1.98); b.clamp_(-1.98, 1.98)
    step += 1; top += l; m += 1; t = time.time()
    if step % nb == 0:
        v = dogrula(); 
        for yol in [OUT] + ([OUT[:-5] + "-iyi.ankn"] if v[0] < best else []): ihrac(yol, *[x.detach().numpy() for x in (W, b, w2)], b2.item(), 1 + a.ek)
        best = float(min(best, v[0])); ckpt()
        log(f"devir {step // nb}/{a.devir} eğt {top / m:.6f} doğ {v[0]:.6f} |cp| {v[1]:.1f} cpMSE {v[2]:.6f} lr {lr:.1e} {(step - s0) * a.batch / (t - t0) / 1e3:.0f}k/s {t - t0:.0f}s"); top = 0.; m = 0; tk = t
    elif t - tk > a.kayit: ckpt(); tk = t
    if t - tl > 60: tl = t; print(f"  adım {step}/{TOP} eğt {top / max(m, 1):.6f} {(step - s0) * a.batch / (t - t0) / 1e3:.0f}k/s", flush=True)
    if a.dur and t - t0 > a.dur: ckpt(); log(f"# durduruldu adım {step}"); break
