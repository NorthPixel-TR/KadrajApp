/* 10.4.30 berabere oyun sonunda sahte !! yok. node t.js <genişlik> [dark] [klasik] */
const {open}=require('../m70/lib.js');const a=process.argv,W=+a[2]||390;let n=0,ok=0;const t=(m,s)=>{n++;if(s)ok++;console.log((s?'OK  ':'KALDI ')+m)};
(async()=>{const {b,p,errors}=await open(W,800,{dark:a.includes('dark'),ui:a.includes('klasik')?'klasik':undefined});
 const S=(f,u,sk)=>p.evaluate(([f,u,sk])=>{const g=CC.fromFen(f),k='t'+Math.random(),L=CC.legal(g).map(m=>({u:CC.uci(m),s:sk[CC.uci(m)]??sk.d})).sort((x,y)=>y.s-x.s);L.sort((x,y)=>y.s-x.s||(x.u===u?-1:0));RVS.cache.set(k,L);const r=rvClassify({st:f,n:1,f:[f],k:[k,k+'x'],sd:[g.turn],res:[]},0,[{u,san:''}]);return r&&r.c},[f,u,sk]);
 t('at–fil sonunda bırakılan fil !! değil',await S('8/8/2K5/8/7n/2k5/5B2/8 w - - 21 125','f2d4',{d:0})!=='br');
 t('at–fil sonunda bırakılan at !! değil',await S('8/B7/8/8/1Nn5/5k2/2b4K/8 w - - 27 91','b4d3',{d:-3})!=='br');
 t('başka her hamle kaybederken fedayla kurtulmak hâlâ !!',await S('8/8/2K5/8/7n/2k5/5B2/8 w - - 21 125','f2d4',{f2d4:0,d:-900})==='br');
 t('mata götüren vezir fedası hâlâ !!',await S('6rk/4pQ2/5b1p/pp1P4/3Nbq2/1RP5/P4Pp1/3B2K1 b - - 0 33','f4f2',{f4f2:99994,d:-300})==='br');
 t('orta oyunda eşit konumda feda hâlâ !!',await S('8/6n1/2p1pk1Q/1p4Np/3r4/6P1/KP2q3/2R5 b - - 20 48','f6f5',{d:0})==='br');
 t('hata yok',!errors.length);console.log(ok+'/'+n,errors.join('|'));await b.close()})()
