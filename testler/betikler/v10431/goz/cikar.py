import torch,numpy as np
s=torch.load('goz.pt');F=[];I=[]
for k in 'abc':
    w,b=s[k+'.0.weight'],s[k+'.0.bias'];g,be,m,v=s[k+'.1.weight'],s[k+'.1.bias'],s[k+'.1.running_mean'],s[k+'.1.running_var'];d=g/(v+1e-5).sqrt();w=w*d[:,None,None,None];b=be+(b-m)*d
    q=w.abs().amax((1,2,3))/127;F+=[q,b];I.append((w/q[:,None,None,None]).round().flatten())
w,b=s['f.weight'],s['f.bias'];q=w.abs().amax(1)/127;F+=[q,b];I.append((w/q[:,None]).round().flatten())
open(__import__('sys').argv[1],'wb').write(torch.cat(F).numpy().astype('<f4').tobytes()+torch.cat(I).numpy().astype(np.int8).tobytes())
import os;print(os.path.getsize(__import__('sys').argv[1]))
