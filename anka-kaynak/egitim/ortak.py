import ctypes, os, struct, numpy as np
QA, QB, SCALE = 255, 64, 400
HERE = os.path.dirname(os.path.abspath(__file__))
_l = ctypes.CDLL(HERE + "/veri/target/release/libveri.so"); _l.ac.restype = ctypes.c_size_t
def ac(recs, order):
    """recs: (N,32) uint8, order: uint32 → idx, off(2n+1), cp, sonuç"""
    n = len(order); idx = np.empty(64 * n, np.int32); off = np.empty(2 * n + 1, np.int32)
    cp = np.empty(n, np.float32); res = np.empty(n, np.float32)
    p = lambda a: ctypes.c_void_p(a.ctypes.data)
    k = _l.ac(p(recs), p(order), ctypes.c_size_t(n), p(idx), p(off), p(cp), p(res))
    return idx[:k], off, cp, res
def ihrac(path, W, b, w2, b2, surum=1):
    """kayan nokta ağırlıklar (1.0 = QA) → ANKN dosyası"""
    H = W.shape[1]; q = lambda x, s: np.rint(np.asarray(x, np.float64) * s)
    a = [q(W, QA), q(b, QA), q(w2, QB)]
    for x in a: assert np.abs(x).max() <= 32767
    with open(path + ".tmp", "wb") as f:
        f.write(b"ANKN" + struct.pack("<II", surum, H))
        for x in a: f.write(x.astype("<i2").tobytes())
        f.write(struct.pack("<i", int(q(b2, QA * QB))))
    os.replace(path + ".tmp", path)
_l.adim.restype = ctypes.c_double
def adim(recs, order, H, W, b, w2, b2, lam, th, g, K=400):
    """yığının kaybı + gradyanı (g: float32[771H+1] = W|b|w2|b2)"""
    p = lambda a: ctypes.c_void_p(a.ctypes.data); z = ctypes.c_size_t
    return _l.adim(p(recs), p(order), z(len(order)), z(H), p(W), p(b), p(w2), ctypes.c_float(b2), ctypes.c_float(lam), ctypes.c_float(K), z(th), p(g))
