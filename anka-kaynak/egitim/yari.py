import sys,struct,numpy as np
# yari.py ağ çıktı pay : düzeltmenin payını küçültür
b=open(sys.argv[1],'rb').read();h=struct.unpack('<I',b[8:12])[0];o=12+2*769*h;k=float(sys.argv[3])
w=np.frombuffer(b[o:o+4*h],'<i2');c=struct.unpack('<i',b[o+4*h:])[0]
open(sys.argv[2],'wb').write(b[:o]+np.rint(w*k).astype('<i2').tobytes()+struct.pack('<i',round(c*k)))
