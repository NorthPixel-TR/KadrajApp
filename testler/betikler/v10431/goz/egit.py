import torch,numpy as np,os,sys,math,time
import torch.nn as nn,torch.nn.functional as F
from PIL import Image
torch.set_num_threads(4);torch.manual_seed(55);g=np.random.default_rng(55)
AT={'anarcandy','letter','shapes'};SAK={'cooke','rhosgfx','merida'}
ad=[f[:-4] for f in sorted(os.listdir('set')) if f[:-4] not in AT]
P=[];W=[];
for a in ad:
    im=np.asarray(Image.open(f'set/{a}.png').convert('RGBA'));P.append(np.stack([im[:,i*96:(i+1)*96] for i in range(12)]))
    W.append({'kadraj_yumusak':6,'kadraj_eski':3,'cburnett':3,'alpha':2,'staunty':2,'companion':2,'merida':2}.get(a,1))
P=torch.tensor(np.stack(P)).float().permute(0,1,4,2,3)/255;P[:,:,:3]*=P[:,:,3:]  # onceden carpilmis
B=[]
for f in os.listdir('lila/public/images/board'):
    if f.endswith(('.png','.jpg')) and 'thumb' not in f and 'horsey.' not in f:
        im=Image.open('lila/public/images/board/'+f).convert('RGB').resize((512,512));B.append(np.asarray(im))
B=torch.tensor(np.stack(B)).float().permute(0,3,1,2)/255;print(len(ad),len(B))
w0=torch.tensor(W).float();wt=torch.tensor([1. if a in SAK else 0 for a in ad]);S=32
U=lambda n,a,b:torch.rand(n)*(b-a)+a
yy,xx=torch.meshgrid(torch.linspace(-1,1,64),torch.linspace(-1,1,64),indexing='ij')
def yap(n,w):
    s=torch.multinomial(w,n,True);y=torch.randint(0,13,(n,));y[torch.rand(n)<.12]=0
    # zemin: renk ya da tahta dokusu
    v=U(n,.2,1)[:,None];c=(v+torch.randn(n,3)*.13).clamp(.05,1);bg=c[:,:,None,None].expand(n,3,64,64).clone()
    k=torch.rand(n)<.3;bi=torch.randint(0,len(B),(n,));r=torch.randint(0,8,(n,2))
    for i in torch.where(k)[0].tolist():bg[i]=B[bi[i],:,r[i,0]*64:r[i,0]*64+64,r[i,1]*64:r[i,1]*64+64]
    # vurgu
    h=(torch.rand(n)<.18).float()[:,None,None,None]*U(n,.25,.85)[:,None,None,None];bg=bg*(1-h)+h*torch.rand(n,3)[:,:,None,None]
    # komsu kare sizintisi (kayik kesim)
    dx=torch.randn(n)*.035;dy=torch.randn(n)*.035;kc=(bg.mean((2,3))+torch.randn(n,3)*.05+(torch.rand(n)<.5).float()[:,None]*.5-.25).clamp(0,1)[:,:,None,None]
    m=((xx[None]>1-2*dx.clamp(min=0)[:,None,None])|(xx[None]<-1+2*(-dx).clamp(min=0)[:,None,None])|(yy[None]>1-2*dy.clamp(min=0)[:,None,None])|(yy[None]<-1+2*(-dy).clamp(min=0)[:,None,None]))[:,None].float();bg=bg*(1-m)+kc*m
    # kose harfi / rakam
    q=torch.rand(n)<.25
    for i in torch.where(q)[0].tolist():
        X=int(g.choice([2,50]));Y=int(g.choice([2,48]));t=(g.random((6,5))<.5);L=torch.tensor(np.kron(t,np.ones((2,2)))).float();bg[i,:,Y:Y+12,X:X+10]=bg[i,:,Y:Y+12,X:X+10]*(1-L)+L*float(g.random())
    # bos karede nokta
    q=(torch.rand(n)<.12)&(y==0);rr=(xx**2+yy**2).sqrt();a=(torch.sigmoid((U(n,.18,.4)[:,None,None]-rr[None])*30)*q[:,None,None].float()*U(n,.15,.6)[:,None,None])[:,None];bg=bg*(1-a)+a*U(n,0,.5)[:,None,None,None]
    # tas
    p=P[s,(y-1).clamp(min=0)].clone()
    # beyaz cizgili siyah tas: ayni turun beyazinin tersi
    q=(torch.rand(n)<.22)&(y>6);iv=P[s[q],y[q]-7].clone();iv[:,:3]=(iv[:,3:]-iv[:,:3]).clamp(0,1);p[q]=iv
    z=1/U(n,.78,1.08);th=torch.zeros(n,2,3);an=torch.randn(n)*.02;th[:,0,0]=z*torch.cos(an);th[:,0,1]=-torch.sin(an);th[:,1,0]=torch.sin(an);th[:,1,1]=z*torch.cos(an);th[:,0,2]=-dx*2+torch.randn(n)*.04;th[:,1,2]=-dy*2+torch.randn(n)*.05
    p=F.grid_sample(p,F.affine_grid(th,(n,4,64,64),align_corners=False),align_corners=False)*(y>0).float()[:,None,None,None]
    al=p[:,3:];col=p[:,:3]*U(n,.85,1.1)[:,None,None,None]+al*(torch.randn(n,3)*.03)[:,:,None,None];be=(y<7)[:,None,None,None].float()
    # renkli taslar: altin, ahsap, pastel beyaz; kahve, lacivert, bordo siyah
    q=(torch.rand(n)<.3).float()[:,None,None,None];tb=torch.stack([U(n,.85,1),U(n,.62,1),U(n,.25,1)],1)[:,:,None,None];ts=(U(n,0,.28)[:,None]*torch.rand(n,3))[:,:,None,None];col=col*(1-q)+q*(be*col*tb+(1-be)*(col*.8+al*ts));x=bg*(1-al)+col
    # rozet: kosede daire
    q=torch.rand(n)<.1;cx=U(n,.6,1.05)*torch.where(torch.rand(n)<.85,1.,-1.);cy=-U(n,.6,1.05);R=((xx[None]-cx[:,None,None])**2+(yy[None]-cy[:,None,None])**2).sqrt();a=(torch.sigmoid((U(n,.2,.36)[:,None,None]-R)*30)*q.float()[:,None,None])[:,None];x=x*(1-a)+a*torch.rand(n,3)[:,:,None,None]
    # ok
    q=torch.rand(n)<.05;t=U(n,0,3.14);d=(xx[None]*torch.cos(t)[:,None,None]+yy[None]*torch.sin(t)[:,None,None]).abs();a=(torch.sigmoid((.18-d)*30)*q.float()[:,None,None]*U(n,.4,.8)[:,None,None])[:,None];x=x*(1-a)+a*torch.rand(n,3)[:,:,None,None]
    # resmin kenari kesik: karenin bir yani yok
    for i in torch.where(torch.rand(n)<.09)[0].tolist():
        c=int(g.integers(6,30));d=int(g.integers(4));w=0. if g.random()<.7 else 1.
        if d==0:x[i,:,:c]=w
        elif d==1:x[i,:,-c:]=w
        elif d==2:x[i,:,:,:c]=w
        else:x[i,:,:,-c:]=w
    # karanlik ortu, bulaniklik
    q=(torch.rand(n)<.12).float();x=x*(1-q*U(n,.2,.65))[:,None,None,None]
    k=int(g.choice([64,64,40,28,22,18]));
    if k<64:x=F.interpolate(F.interpolate(x,size=k,mode='area'),size=64,mode='bilinear',align_corners=False)
    x=F.interpolate(x,size=S,mode='area');x=x+torch.randn_like(x)*float(g.random())*.03;return x.clamp(0,1),y
class N(nn.Module):
    def __init__(s):
        super().__init__();c=lambda a,b:nn.Sequential(nn.Conv2d(a,b,3,padding=1,bias=True),nn.BatchNorm2d(b));s.a=c(3,24);s.b=c(24,40);s.c=c(40,64);s.d=nn.Dropout(.2);s.f=nn.Linear(1024,13)
    def forward(s,x):
        m=x.mean((1,2,3),keepdim=True);x=(x-m)*2
        x=F.max_pool2d(F.relu(s.a(x)),2);x=F.max_pool2d(F.relu(s.b(x)),2);x=F.max_pool2d(F.relu(s.c(x)),2);return s.f(s.d(x.flatten(1)))
n=N();__import__("os").path.exists("goz.pt") and n.load_state_dict(torch.load("goz.pt"));T=float(sys.argv[1]);o=torch.optim.AdamW(n.parameters(),2e-3,weight_decay=1e-3);t0=time.time();i=0
def dene(w,k=3000):
    n.eval()
    with torch.no_grad():
        x,y=yap(k,w);p=n(x).argmax(1);r=(p==y).float().mean().item()
    n.train();return r
E={k:v.clone() for k,v in n.state_dict().items()}
while (u:=(time.time()-t0)/T)<1:
    for q in o.param_groups:q['lr']=1.2e-3*min(1,i/50+.05)*(.5+.5*math.cos(math.pi*u))+1e-5
    x,y=map(torch.cat,zip(*[yap(64,w0) for _ in range(4)]));l=F.cross_entropy(n(x),y,label_smoothing=.03);o.zero_grad();l.backward();o.step();i+=1
    with torch.no_grad():
        for k,v in n.state_dict().items():
            E[k]=E[k]*.995+v*.005 if v.is_floating_point() else v
    if i%200==0:print(i,round(time.time()-t0),round(l.item(),3),'bilinen',round(dene(w0),4),'hic gormedigi set',round(dene(wt),4),flush=True);torch.save(n.state_dict(),'goz.pt')
n.load_state_dict(E);torch.save(n.state_dict(),'goz.pt');print('bitti',i,sum(dene(w0,1000) for _ in range(12))/12,sum(dene(wt,1000) for _ in range(8))/8)
