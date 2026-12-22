import sys,math
w=d=l=0
for f in sys.argv[1:]:
    L=open(f).read().split("\n");g=[x.split() for x in L if x and x[0].isdigit()][-1];w+=int(g[1]);d+=int(g[2]);l+=int(g[3])
n=w+d+l;p=(w+d/2)/n;s=math.sqrt(max((w*(1-p)**2+d*(.5-p)**2+l*p*p)/n/n,1e-9));e=lambda x:-400*math.log10(1/min(max(x,1e-3),1-1e-3)-1)
print(f"n={n} {w}G {d}B {l}M puan %{100*p:.1f} (%95: {100*(p-1.96*s):.1f}-{100*(p+1.96*s):.1f}) Elo {e(p):.0f} [{e(p-1.96*s):.0f}, {e(p+1.96*s):.0f}]")
