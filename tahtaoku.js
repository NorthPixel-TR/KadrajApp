/* 10.4.31 Tahta okuyucu (Hile): ekran fotoğrafından ve yazıdan satranç konumu. İlk kullanımda yüklenir (app.js skFoto, skYazi).
   window.TAHTA: oku(img,{tam}) → {b:[64],turn,flip,emin,kutu} ya da null (tahta bulunamadı); tam:1 = resmin tamamı tahta (elle kırpılmış).
   coz(yazi) → {fen,ne} ya da {hata}: FEN, hamle listesi ("1. e4 e5 2. Af3") ya da taş listesi ("beyaz şah g1, kale a1 f1; siyah şah g8").
   Fotoğraf hiçbir yere gitmez: tahta köşelerin damalı deseninden bulunur, 64 kareyi tahta-goz.bin (küçük bir sinir ağı, 46 KB; açık lisanslı
   Lichess taş setleri ve Kadraj'ın taşlarıyla eğitildi) tanır. Eğitim betiği testler/betikler/v10431/goz/egit.py. */
(function(){"use strict";
let AG=null;const KOD=[0,1,2,3,4,5,6,9,10,11,12,13,14];
function ag(){return AG||(AG=fetch("tahta-goz.bin?v="+APP_V).then(r=>{if(!r.ok)throw Error("göz "+r.status);return r.arrayBuffer()}).then(kurAg).catch(e=>{AG=null;throw e}))}
/* dosya: katman başına Float32 ölçek[out] + sapma[out]; ardından bütün Int8 ağırlıklar. Katmanlar 3→24→40→64 (3x3, havuz) → 13 */
const KAT=[[3,24,9],[24,40,9],[40,64,9],[1024,13,1]];
function kurAg(buf){const nf=KAT.reduce((a,k)=>a+2*k[1],0),F=new Float32Array(buf,0,nf),I=new Int8Array(buf,nf*4);let f=0,q=0;return KAT.map(([i,o,k])=>{const s=F.subarray(f,f+o),b=F.subarray(f+o,f+2*o);f+=2*o;const w=new Float32Array(o*i*k);for(let c=0;c<o;c++)for(let j=0;j<i*k;j++)w[c*i*k+j]=I[q++]*s[c];return{i,o,w,b}})}
function kivrim(K,x,n){const N=n+2,P=new Float32Array(K.i*N*N);for(let c=0;c<K.i;c++)for(let y=0;y<n;y++)P.set(x.subarray((c*n+y)*n,(c*n+y)*n+n),(c*N+y+1)*N+1);
 const h=n>>1,r=new Float32Array(K.o*h*h),t=new Float32Array(n*n);for(let o=0;o<K.o;o++){t.fill(K.b[o]);for(let c=0;c<K.i;c++){const w=(o*K.i+c)*9,a=K.w[w],b=K.w[w+1],d=K.w[w+2],e=K.w[w+3],f=K.w[w+4],g=K.w[w+5],i=K.w[w+6],j=K.w[w+7],k=K.w[w+8];
  for(let y=0;y<n;y++){let p=(c*N+y)*N,q=y*n;for(let X=0;X<n;X++,p++,q++)t[q]+=a*P[p]+b*P[p+1]+d*P[p+2]+e*P[p+N]+f*P[p+N+1]+g*P[p+N+2]+i*P[p+2*N]+j*P[p+2*N+1]+k*P[p+2*N+2]}}
  for(let y=0;y<h;y++)for(let X=0;X<h;X++){const q=2*y*n+2*X;r[(o*h+y)*h+X]=Math.max(0,t[q],t[q+1],t[q+n],t[q+n+1])}}return r}
function tani(L,x){let m=0;for(const v of x)m+=v;m/=x.length;for(let i=0;i<x.length;i++)x[i]=(x[i]-m)*2;let y=kivrim(L[0],x,32);y=kivrim(L[1],y,16);y=kivrim(L[2],y,8);const K=L[3],r=[];let mx=-1e9;for(let o=0;o<13;o++){let s=K.b[o];for(let i=0;i<1024;i++)s+=K.w[o*1024+i]*y[i];r.push(s);mx=Math.max(mx,s)}let t=0;for(let o=0;o<13;o++)t+=r[o]=Math.exp(r[o]-mx);return r.map(v=>v/t)}
/* --- tahtayı bul: 49 iç köşenin her birinde çapraz kareler aynı, yan kareler ters renktedir; a8 hep açık renktir --- */
function gri(c){const d=c.getContext("2d",{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,g=new Float32Array(c.width*c.height);for(let i=0;i<g.length;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];return g}
function kucult(im,mx){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=Math.min(1,mx/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(8,Math.round(w*s));c.height=Math.max(8,Math.round(h*s));const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c}
const kis=(v,a)=>v>a?1:v<-a?-1:v/a;
function kose(g,W,H,d){const C=new Float32Array(W*H);for(let y=d+1;y<H-d-1;y++)for(let x=d+1;x<W-d-1;x++){const o=(X,Y)=>{const q=Y*W+X;return(g[q]+g[q+1]+g[q+W]+g[q-1]+g[q-W])/5};const a=o(x-d,y-d),b=o(x+d,y+d),c=o(x+d,y-d),e=o(x-d,y+d);const p=Math.min(a,b)-Math.max(c,e),n=Math.min(c,e)-Math.max(a,b);C[y*W+x]=n>0?-kis(n,14):kis(p,14)}return C}
function bul(im){const c=kucult(im,420),W=c.width,H=c.height,g=gri(c),D=[2,3,5].map(d=>kose(g,W,H,d));let en=[-9];
 for(let s=9;s<=Math.min(W,H)/7+.1;s+=.5){const C=D[s<14?0:s<26?1:2],adim=s<14?1:2,ke=Math.round(s*.55),x1=W-8*s+ke,y1=H-8*s+ke;/* kenarı yarım kareye kadar kesik olabilir */for(let y=-ke;y<=y1;y+=adim)for(let x=-ke;x<=x1;x+=adim){let t=0,n=0;for(let j=1;j<8;j++){const Y=(Math.round(y+j*s))*W;for(let i=1;i<8;i++){const v=C[Y+Math.round(x+i*s)];t+=(i+j)&1?-v:v;n++}if(j===2&&t<2)break}if(n<49)continue;if(t/49>en[0])en=[t/49,x,y,s]}}
 if(en[0]<.36)return null;
 /* tam boyda ince ayar: 7 iç çizginin her biri, iki yanındaki renk farkının en büyük olduğu yerdir; çizgilere doğru oturtulur */const b=kucult(im,1500),k=b.width/W,g2=gri(b),W2=b.width,H2=b.height;let[,x,y,s]=en;const q=[x*k,y*k,s*k,s*k];let net=0;
 for(const ar of[.3,.12])for(const e of[0,1]){const u=q[e],a=q[2+e],v=q[1-e],w=q[3-e],n=[];for(let i=1;i<8;i++){let bi=0,bm=-1;for(let c=Math.round(u+i*a-ar*a);c<=u+i*a+ar*a;c++){if(c<2||c>=(e?H2:W2)-2)continue;let t=0;for(let j=0;j<8;j++)for(let z=1;z<12;z++){const o=Math.round(v+(j+z/12)*w);if(o<0||o>=(e?W2:H2))continue;const f=e?g2[(c-2)*W2+o]-g2[(c+1)*W2+o]:g2[o*W2+c-2]-g2[o*W2+c+1];t+=((i+j)&1?1:-1)*kis(f,30)}if(t>bm){bm=t;bi=c}}if(bm>20)n.push([i,bi]);if(ar<.2)net+=Math.min(1,Math.max(0,bm)/50)}
  if(n.length<4)continue;/* en küçük kareler, sapan çizgi atılır */let N=n;for(let r=0;r<3;r++){const mi=N.reduce((p,c)=>p+c[0],0)/N.length,mc=N.reduce((p,c)=>p+c[1],0)/N.length,sl=N.reduce((p,c)=>p+(c[0]-mi)*(c[1]-mc),0)/N.reduce((p,c)=>p+(c[0]-mi)**2,0);if(Math.abs(sl/a-1)<.12){q[2+e]=sl;q[e]=mc-mi*sl}const h=N.map(c=>Math.abs(c[1]-q[e]-c[0]*q[2+e])),m=Math.max(...h);if(m<2.5||N.length<5)break;N=N.filter((_,z)=>h[z]!==m)}}
 if(Math.abs(q[2]/q[3]-1)>.1||net<8)return null;/* yazı, desen: çizgiler boydan boya sürmez */
 return{c:b,x:q[0],y:q[1],sx:q[2],sy:q[3],p:en[0],net}}
const med=a=>{a=[...a].sort((p,q)=>p-q);return a[a.length>>1]};
async function oku(im,o){const L=await ag();let k;if(o&&o.tam){const c=kucult(im,1500);k={c,x:0,y:0,sx:c.width/8,sy:c.height/8,p:1}}else k=bul(im);if(!k)return null;
 /* 64 kare, her biri 64 px; ağa 32 px iner */const T=document.createElement("canvas");T.width=T.height=512;const X=T.getContext("2d",{willReadFrequently:true});X.imageSmoothingQuality="high";X.drawImage(k.c,k.x,k.y,k.sx*8,k.sy*8,0,0,512,512);const d=X.getImageData(0,0,512,512).data,P=[],zem=[];
 for(let q=0;q<64;q++){const v=new Float32Array(3072),ox=(q&7)*64,oy=(q>>3)*64;for(let y=0;y<32;y++)for(let x=0;x<32;x++){const p=((oy+2*y)*512+ox+2*x)*4;for(let c=0;c<3;c++)v[(c*32+y)*32+x]=(d[p+c]+d[p+4+c]+d[p+2048+c]+d[p+2052+c])/1020}P.push(tani(L,v));
  const R=[[],[],[]];for(let i=6;i<58;i+=3)for(const[x,y]of[[i,58],[6,i],[58,i]]){const p=((oy+y)*512+ox+x)*4;for(let c=0;c<3;c++)R[c].push(d[p+c])}zem.push(R.map(med));if(q%8===7)await new Promise(r=>setTimeout(r))}
 return{...yerlestir(P,zem),kutu:[k.x/k.c.width,k.y/k.c.height,k.sx*8/k.c.width,k.sy*8/k.c.height]}}
/* olasılıklardan kurallı bir konum: her renkten bir şah, uçlarda piyon yok; altta kim var, sıra kimde */
function yerlestir(P,zem){const b=new Array(64).fill(0);let emin=1;const sec=(q,yasak)=>{let i=0;for(let j=1;j<13;j++)if(!yasak(j)&&P[q][j]>(yasak(i)?-1:P[q][i]))i=j;return i};
 const sah=[6,12].map(i=>{let e=0;for(let q=1;q<64;q++)if(P[q][i]>P[e][i])e=q;return P[e][i]>.02?e:-1});if(sah[0]>=0&&sah[0]===sah[1])sah[P[sah[0]][6]>P[sah[0]][12]?1:0]=-1;
 for(let q=0;q<64;q++){const uc=q<8||q>55;const i=q===sah[0]?6:q===sah[1]?12:sec(q,j=>j===6||j===12||uc&&(j===1||j===7));b[q]=KOD[i];emin=Math.min(emin,P[q][i])}
 /* altta beyaz mı: beyazlar aşağıda, siyahlar yukarıda durur; şahlar ve piyonlar daha değerli */let t=0;b.forEach((p,q)=>{if(p)t+=((q>>3)-3.5)*(p&8?-1:1)*((p&7)===6?2:(p&7)===1?1.4:1)});const flip=t<0;
 /* son hamlenin renkli iki karesi: üstünde taş olan kimse, sıra ötekinde */let turn=null;const ort=[0,1].map(k=>[0,1,2].map(c=>med(zem.filter((_,q)=>((q>>3)+(q&7)&1)===k).map(z=>z[c])))),fark=zem.map((z,q)=>{const o=ort[(q>>3)+(q&7)&1];return Math.abs(z[0]-o[0])+Math.abs(z[1]-o[1])+Math.abs(z[2]-o[2])});
 const v=fark.map((f,q)=>[f,q]).filter(x=>x[0]>42).sort((x,y)=>y[0]-x[0]);if(v.length>=2&&v.length<=3){const dolu=v.slice(0,2).filter(x=>b[x[1]]);if(dolu.length===1)turn=b[dolu[0][1]]&8?0:8}
 const B=flip?[...b].reverse():b;
 /* şah çekilen taraf oynar */try{const f=fen(B,0),g=CC.fromFen(f);if(g.k[0]>=0&&g.k[1]>=0){const ws=CC.attacked(g,g.k[0],8),bs=CC.attacked(g,g.k[1],0);if(ws&&!bs)turn=0;else if(bs&&!ws)turn=8}}catch(e){}
 return{b:B,turn,flip,emin}}
function fen(b,turn){const r=[];for(let y=0;y<8;y++){let s="",e=0;for(let x=0;x<8;x++){const p=b[y*8+x];if(!p){e++;continue}if(e){s+=e;e=0}const c="?pnbrqk"[p&7];s+=p&8?c:c.toUpperCase()}r.push(s+(e||""))}
 let h="";if(b[60]===6){if(b[63]===4)h+="K";if(b[56]===4)h+="Q"}if(b[4]===14){if(b[7]===12)h+="k";if(b[0]===12)h+="q"}return r.join("/")+" "+(turn?"b":"w")+" "+(h||"-")+" - 0 1"}
/* --- yazı --- */
const TAS={"şah":6,sah:6,king:6,"vezir":5,queen:5,kale:4,rook:4,fil:3,bishop:3,at:2,knight:2,piyon:1,pawn:1},HRF={"ş":6,v:5,f:3,a:2,p:1,q:5,r:4,b:3,n:2};
const sade=s=>s.replace(/[+#x!?=:×-]/g,"").replace(/0/g,"O").toLocaleLowerCase("tr").replace(/ı/g,"i");
function hamleler(y){const w=y.replace(/\{[^}]*\}|\([^)]*\)/g," ").replace(/\[[^\]]*\]/g," ").replace(/\d+\s*\.+/g," ").split(/[\s,;]+/).filter(x=>x&&!/^(1-0|0-1|1\/2-1\/2|½-½|\*|e\.?p\.?)$/i.test(x));if(!w.length)return null;let iyi={n:-1};
 for(const dil of["tr","en"]){const g=CC.fromFen(CC.START),m=[];let n=0;for(;n<w.length;n++){const l=CC.legal(g),s=sade(w[n]);let h=l.filter(x=>sade(CC.san(g,x,dil))===s||CC.uci(x)===w[n].toLowerCase());if(h.length>1)h=h.filter(x=>CC.uci(x)===w[n].toLowerCase()||(x.pr?(x.pr&7)===5:1));if(h.length!==1)break;m.push(CC.uci(h[0]));CC.make(g,h[0])}if(n>iyi.n)iyi={n,w,m,fen:CC.toFen(g)}}return iyi}
function taslar(y){const b=new Array(64).fill(0);let renk=null,tas=1,turn=0,adet=0,ks=0;let t=" "+y.toLocaleLowerCase("tr")+" ";t=t.replace(/(hamle\s+)?s[ıi]ra(s[ıi])?\s*[:=]?\s*(beyaz|siyah|white|black)[a-zçğıöşü]*/g,(_,a,c,r)=>{turn=/s|black/.test(r[0]+r)&&/siyah|black/.test(r)?8:0;return" "}).replace(/(beyaz|siyah)\s+(oynar|başlar|oynayacak)/g,(_,r)=>{turn=r==="siyah"?8:0;return" "});
 for(const k of t.match(/[a-zçğıöşü]*[a-h][1-8]|[a-zçğıöşü]+/g)||[]){const q=k.match(/([a-h][1-8])$/);const s=q?k.slice(0,-2):k;if(/^(beyaz|white)/.test(s)){renk=0;tas=1;if(!q)continue}else if(/^(siyah|black)/.test(s)){renk=8;tas=1;if(!q)continue}
  let y1=0;if(s&&!/^(beyaz|white|siyah|black)/.test(s)){const a=Object.keys(TAS).find(x=>x==="at"?/^at(lar[ıi]?|[ıi])?$/.test(s):s.startsWith(x));if(a)y1=TAS[a];else if(q&&s.length===1&&(HRF[s]||s==="k"))y1=s==="k"?(ks=1,4):HRF[s];else if(q)return{hata:`"${k}" anlaşılmadı`};if(!q){if(y1)tas=y1;continue}}
  if(renk==null)return{hata:"Önce rengi yaz: beyaz: … siyah: …"};const i=CC.sqIdx(q[1]),p=(y1||tas)|renk;if((p&7)===1&&(i<8||i>55))return{hata:`${q[1]} karesinde piyon olamaz`};if(b[i])return{hata:`${q[1]} karesine iki taş yazdın`};b[i]=p;adet++}
 if(!adet)return null;for(const[r,n]of[[6,"Beyaz"],[14,"Siyah"]]){const s=b.filter(p=>p===r).length;if(s!==1)return{hata:s?`${n} şah birden fazla`:`${n} şahın yerini de yaz`}}return{fen:fen(b,turn),ne:adet+" taş, sıra "+(turn?"siyahta":"beyazda")}}
function coz(y){y=String(y||"").trim();if(!y)return{hata:""};const f=y.match(/([pnbrqk1-8]+\/){7}[pnbrqk1-8]+(\s+[wb])?(\s+(-|[KQkq]+))?(\s+(-|[a-h][36]))?/i);if(f&&/^([pnbrqkPNBRQK1-8]+\/){7}/.test(f[0])){try{const g=CC.fromFen(f[0]);if(g.k[0]>=0&&g.k[1]>=0)return{fen:CC.toFen(g),ne:"FEN konumu, sıra "+(g.turn?"siyahta":"beyazda")}}catch(e){}return{hata:"Bu FEN bozuk"}}
 const h=/beyaz|siyah|white|black/i.test(y)?null:hamleler(y);if(h&&h.n===h.w.length)return{fen:h.fen,ne:h.n+" yarım hamle, sıra "+(/ b /.test(h.fen)?"siyahta":"beyazda"),m:h.m};
 const t=taslar(y);if(t&&t.fen)return t;if(h&&h.n>0)return{hata:`${h.n+1}. sıradaki "${h.w[h.n]}" hamlesi olmadı`};return t||{hata:"Anlayamadım. Örnekteki gibi yaz."}}
window.TAHTA={oku,coz,fen,_t:{bul,ag}};
})();
