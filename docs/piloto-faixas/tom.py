# mede o tom (frequência fundamental mediana) de cada fala, por autocorrelação
import sys, numpy as np, soundfile as sf
def f0(arq):
    x, sr = sf.read(arq); x = x if x.ndim == 1 else x.mean(1)
    n = int(sr * 0.04); out = []
    for i in range(0, len(x) - n, n // 2):
        q = x[i:i+n] * np.hanning(n)
        if np.sqrt((q**2).mean()) < 0.02: continue
        a = np.correlate(q, q, 'full')[n-1:]; a /= a[0] + 1e-9
        lo, hi = int(sr / 500), int(sr / 70)
        k = lo + int(np.argmax(a[lo:hi]))
        if a[k] > 0.45: out.append(sr / k)
    return (np.median(out), len(out)) if out else (0, 0)
for a in sys.argv[1:]:
    m, n = f0(a); print(a.split('/')[-1].ljust(22), round(float(m)), 'Hz', n)
