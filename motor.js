/* ANKA_API v1 */
/* Anka: Kadraj'ın kendi satranç motoru (9.3.15). Saf JS, kütüphane yok.
   Hem Web Worker içinde (new Worker("motor.js")), hem sayfada (self.Anka), hem Node'da (require) çalışır.
   Arayüz:
     Anka.bestMove(fen,{time,depth,keys})   → {uci,score,depth,nodes}
     Anka.search(fen,{time,depth,all,keys}) → {u,score,all:[{u,s}]|null,depth,nodes}  (eski ChessCore.search + packR biçimi)
     Anka.perft(fen,d)                       → yaprak sayısı
   Worker iletisi: {id,fen,o} → {id,r:{u,score,all,depth,nodes}}  (app.js engineRun ile aynı)
   Puan: hamle sırası olan tarafın gözünden santipiyon; mat = ±(100000 - ply) (ChessCore.MATE ile aynı).
   Tahta 0x88 (kare = satır*16+sütun, satır 0 = 8. yatay); taşlar ChessCore ile aynı: beyaz 1-6, siyah 9-14 (piyon at fil kale vezir şah).
   Arama: iteratif derinleştirme, aspirasyon penceresi, PVS, Zobrist transpozisyon tablosu, null-move, LMR, LMP, futility,
   reverse futility, killer/history/karşı hamle, MVV-LVA, SEE'li quiescence, şah çekme uzatması. Değerlendirme: PeSTO aşamalı
   tabloları + piyon yapısı (geçer, çift, yalnız), fil çifti, kale açık hat, hareketlilik, şah güvenliği. */
(function(root){"use strict";
const Anka=(function(){
const MATE=100000,MB=MATE-1000,INF=MATE+1,MAXPLY=100;
const VAL=[0,100,320,330,500,900,20000];
const PH=[0,0,1,1,2,4,0];
const NO=[14,18,31,33,-14,-18,-31,-33],KO=[1,15,16,17,-1,-15,-16,-17],DO=[15,17,-15,-17],RO=[1,16,-1,-16];
const MGV=[0,82,337,365,477,1025,0],EGV=[0,94,281,297,512,936,0];
const PMG=[null,
[0,0,0,0,0,0,0,0,98,134,61,95,68,126,34,-11,-6,7,26,31,65,56,25,-20,-14,13,6,21,23,12,17,-23,-27,-2,-5,12,17,6,10,-25,-26,-4,-4,-10,3,3,33,-12,-35,-1,-20,-23,-15,24,38,-22,0,0,0,0,0,0,0,0],
[-167,-89,-34,-49,61,-97,-15,-107,-73,-41,72,36,23,62,7,-17,-47,60,37,65,84,129,73,44,-9,17,19,53,37,69,18,22,-13,4,16,13,28,19,21,-8,-23,-9,12,10,19,17,25,-16,-29,-53,-12,-3,-1,18,-14,-19,-105,-21,-58,-33,-17,-28,-19,-23],
[-29,4,-82,-37,-25,-42,7,-8,-26,16,-18,-13,30,59,18,-47,-16,37,43,40,35,50,37,-2,-4,5,19,50,37,37,7,-2,-6,13,13,26,34,12,10,4,0,15,15,15,14,27,18,10,4,15,16,0,7,21,33,1,-33,-3,-14,-21,-13,-12,-39,-21],
[32,42,32,51,63,9,31,43,27,32,58,62,80,67,26,44,-5,19,26,36,17,45,61,16,-24,-11,7,26,24,35,-8,-20,-36,-26,-12,-1,9,-7,6,-23,-45,-25,-16,-17,3,0,-5,-33,-44,-16,-20,-9,-1,11,-6,-71,-19,-13,1,17,16,7,-37,-26],
[-28,0,29,12,59,44,43,45,-24,-39,-5,1,-16,57,28,54,-13,-17,7,8,29,56,47,57,-27,-27,-16,-16,-1,17,-2,1,-9,-26,-9,-10,-2,-4,3,-3,-14,2,-11,-2,-5,2,14,5,-35,-8,11,2,8,15,-3,1,-1,-18,-9,10,-15,-25,-31,-50],
[-65,23,16,-15,-56,-34,2,13,29,-1,-20,-7,-8,-4,-38,-29,-9,24,2,-16,-20,6,22,-22,-17,-20,-12,-27,-30,-25,-14,-36,-49,-1,-27,-39,-46,-44,-33,-51,-14,-14,-22,-46,-44,-30,-15,-27,1,7,-8,-64,-43,-16,9,8,-15,36,12,-54,8,-28,24,14]];
const PEG=[null,
[0,0,0,0,0,0,0,0,178,173,158,134,147,132,165,187,94,100,85,67,56,53,82,84,32,24,13,5,-2,4,17,17,13,9,-3,-7,-7,-8,3,-1,4,7,-6,1,0,-5,-1,-8,13,8,8,10,13,0,2,-7,0,0,0,0,0,0,0,0],
[-58,-38,-13,-28,-31,-27,-63,-99,-25,-8,-25,-2,-9,-25,-24,-52,-24,-20,10,9,-1,-9,-19,-41,-17,3,22,22,22,11,8,-18,-18,-6,16,25,16,17,4,-18,-23,-3,-1,15,10,-3,-20,-22,-42,-20,-10,-5,-2,-20,-23,-44,-29,-51,-23,-15,-22,-18,-50,-64],
[-14,-21,-11,-8,-7,-9,-17,-24,-8,-4,7,-12,-3,-13,-4,-14,2,-8,0,-1,-2,6,0,4,-3,9,12,9,14,10,3,2,-6,3,13,19,7,10,-3,-9,-12,-3,8,10,13,3,-7,-15,-14,-18,-7,-1,4,-9,-15,-27,-23,-9,-23,-5,-9,-16,-5,-17],
[13,10,18,15,12,12,8,5,11,13,13,11,-3,3,8,3,7,7,7,5,4,-3,-5,-3,4,3,13,1,2,1,-1,2,3,5,8,4,-5,-6,-8,-11,-4,0,-5,-1,-7,-12,-8,-16,-6,-6,0,2,-9,-9,-11,-3,-9,2,3,-1,-5,-13,4,-20],
[-9,22,22,27,27,19,10,20,-17,20,32,41,58,25,30,0,-20,6,9,49,47,35,19,9,3,22,24,45,57,40,57,36,-18,28,19,47,31,34,39,23,-16,-27,15,6,9,17,10,5,-22,-23,-30,-16,-16,-23,-36,-32,-33,-28,-22,-43,-5,-32,-20,-41],
[-74,-35,-18,-18,-11,15,4,-17,-12,17,14,17,17,38,23,11,10,17,23,15,20,45,44,13,-8,22,24,27,26,33,26,3,-18,-4,21,24,27,23,9,-11,-19,-3,11,21,23,16,7,-9,-27,-11,4,13,14,4,-5,-17,-53,-34,-21,-11,-28,-14,-24,-43]];
/* taş-kare tabloları 0x88 karelerine: TMG[pc*128+sq], beyaz +, siyah - */
const TMG=new Int32Array(16*128),TEG=new Int32Array(16*128);
for(let t=1;t<=6;t++)for(let s=0;s<128;s++){if(s&0x88)continue;const i=(s>>4)*8+(s&7);
 TMG[t*128+s]=MGV[t]+PMG[t][i];TEG[t*128+s]=EGV[t]+PEG[t][i];TMG[(8|t)*128+s]=-(MGV[t]+PMG[t][i^56]);TEG[(8|t)*128+s]=-(EGV[t]+PEG[t][i^56])}
/* Zobrist (32+32 bit) */
/* xorshift doğrusal olduğu için ZH = T(ZL) olur ve 64 bit anahtar fiilen 32 bit kalırdı: doğrusal olmayan splitmix32 */
let seed=0x9E3779B9|0;const rnd=()=>{seed=(seed+0x9E3779B9)|0;let z=seed;z=Math.imul(z^(z>>>16),0x85EBCA6B);z=Math.imul(z^(z>>>13),0xC2B2AE35);return (z^(z>>>16))|0};
const ZL=new Int32Array(16*128),ZH=new Int32Array(16*128);for(let i=0;i<16*128;i++){ZL[i]=rnd();ZH[i]=rnd()}
const ZCL=new Int32Array(16),ZCH=new Int32Array(16);for(let i=0;i<16;i++){ZCL[i]=rnd();ZCH[i]=rnd()}
const ZEL=new Int32Array(128),ZEH=new Int32Array(128);for(let i=0;i<128;i++){ZEL[i]=rnd();ZEH[i]=rnd()}
const ZSL=rnd(),ZSH=rnd();
const CR=new Int8Array(128).fill(15);CR[116]=12;CR[119]=14;CR[112]=13;CR[4]=3;CR[7]=11;CR[0]=7;
/* şah ile kare aynı hattaysa yön (DIRT[fark+119]); açmaz kontrolü yalnızca o hatta bakar */
const DIRT=new Int8Array(240);for(const d of [1,15,16,17,-1,-15,-16,-17])for(let k=1;k<8;k++)DIRT[d*k+119]=d;
const ADJ=new Uint8Array(240);for(const o of KO)ADJ[o+119]=1;ADJ[119]=1;
/* durum */
const B=new Int8Array(128),CNT=new Int8Array(16),KS=new Int16Array(2),PL=new Int16Array(32),PN=new Int8Array(2),IX=new Int8Array(128);
let stm=0,castle=0,ep=-1,half=0,full=1,hL=0,hH=0,psM=0,psE=0,phase=0,hpL=0,hpH=0;
const CF=new Int8Array(16),PAC=new Int8Array(256);
const ST=1024;const uM=new Int32Array(ST),uC=new Int8Array(ST),uCa=new Int8Array(ST),uEp=new Int16Array(ST),uHf=new Int16Array(ST),HL=new Int32Array(ST),HH=new Int32Array(ST);let hp=0;
const MV=new Int32Array(MAXPLY*256+256),MS=new Int32Array(MAXPLY*256+256);
const TTB=19,TTN=1<<TTB,TTM=TTN-1;const tK=new Int32Array(TTN),tM=new Int32Array(TTN),tS=new Int32Array(TTN),tD=new Int8Array(TTN),tF=new Uint8Array(TTN),tA=new Uint8Array(TTN);let tGen=0;
const QL=new Int32Array(MAXPLY*64),KIL=new Int32Array(MAXPLY*2),HIS=new Int32Array(2*128*128),CMV=new Int32Array(16*128),PMV=new Int32Array(MAXPLY+2);
const LMR=[];for(let d=0;d<64;d++){LMR[d]=new Int8Array(64);for(let i=0;i<64;i++)LMR[d][i]=d&&i?Math.floor(.75+Math.log(d)*Math.log(i)/2.25):0}
const toSq=n=>(8-(+n[1]))*16+"abcdefgh".indexOf(n[0]);const sqN=s=>"abcdefgh"[s&7]+(8-(s>>4));
const mF=m=>m&127,mT=m=>(m>>7)&127,mP=m=>(m>>14)&7,mFl=m=>m>>17;
function pawnIn(p,s,k){hpL^=ZL[p*128+s];hpH^=ZH[p*128+s];if(p===1){CF[s&7]+=k;let t=s-15;if(!(t&0x88))PAC[t]+=k;t=s-17;if(!(t&0x88))PAC[t]+=k}else{CF[8+(s&7)]+=k;let t=s+15;if(!(t&0x88))PAC[128+t]+=k;t=s+17;if(!(t&0x88))PAC[128+t]+=k}}
function put(p,s){B[s]=p;const c=p>>3;PL[c*16+PN[c]]=s;IX[s]=PN[c]++;CNT[p]++;psM+=TMG[p*128+s];psE+=TEG[p*128+s];phase+=PH[p&7];hL^=ZL[p*128+s];hH^=ZH[p*128+s];if((p&7)===6)KS[p>>3]=s;else if((p&7)===1)pawnIn(p,s,1)}
function take(s){const p=B[s];B[s]=0;{const c=p>>3,i=IX[s],l=--PN[c],q=PL[c*16+l];PL[c*16+i]=q;IX[q]=i}CNT[p]--;psM-=TMG[p*128+s];psE-=TEG[p*128+s];phase-=PH[p&7];hL^=ZL[p*128+s];hH^=ZH[p*128+s];if((p&7)===1)pawnIn(p,s,-1)}
function epHash(){if(ep<0)return;/* yalnızca alınabilecekse */const pw=stm?9:1,a=stm?ep-16:ep+16;if(((a-1)&0x88)===0&&B[a-1]===pw||((a+1)&0x88)===0&&B[a+1]===pw){hL^=ZEL[ep];hH^=ZEH[ep]}}
function setFen(fen){B.fill(0);CF.fill(0);PAC.fill(0);hpL=hpH=0;PN[0]=PN[1]=0;CNT.fill(0);psM=psE=phase=0;hL=hH=0;hp=0;
 const[pl,tu,ca,e,h,f]=String(fen).trim().split(/\s+/);let r=0,c=0;
 for(const ch of pl){if(ch==="/"){r++;c=0;continue}if(ch>="1"&&ch<="8"){c+=+ch;continue}const lo=ch.toLowerCase(),t=" pnbrqk".indexOf(lo);if(t>0)put((ch===lo?8:0)|t,r*16+c);c++}
 stm=tu==="b"?1:0;castle=0;if(ca&&ca!=="-"){if(ca.includes("K"))castle|=1;if(ca.includes("Q"))castle|=2;if(ca.includes("k"))castle|=4;if(ca.includes("q"))castle|=8}
 ep=e&&e!=="-"?toSq(e):-1;half=+h||0;full=+f||1;if(stm){hL^=ZSL;hH^=ZSH}hL^=ZCL[castle];hH^=ZCH[castle];epHash()}
function attacked(s,by){const c=by<<3;let t;
 if(by===0){t=s+15;if(!(t&0x88)&&B[t]===1)return true;t=s+17;if(!(t&0x88)&&B[t]===1)return true}
 else{t=s-15;if(!(t&0x88)&&B[t]===9)return true;t=s-17;if(!(t&0x88)&&B[t]===9)return true}
 const n=c|2,k=c|6,bb=c|3,rr=c|4,q=c|5;
 for(let i=0;i<8;i++){t=s+NO[i];if(!(t&0x88)&&B[t]===n)return true;t=s+KO[i];if(!(t&0x88)&&B[t]===k)return true}
 for(let i=0;i<4;i++){const d=DO[i];t=s+d;while(!(t&0x88)){const p=B[t];if(p){if(p===bb||p===q)return true;break}t+=d}}
 for(let i=0;i<4;i++){const d=RO[i];t=s+d;while(!(t&0x88)){const p=B[t];if(p){if(p===rr||p===q)return true;break}t+=d}}
 return false}
const inChk=()=>attacked(KS[stm],stm^1);
/* make(m)'den sonra: hamleyi yapan taraf (us) şahını açıkta bıraktı mı? chk: hamleden önce şah altındaydı */
function illegal(m,us,chk){const k=KS[us];if(chk||(m>>17)&1||k===((m>>7)&127))return attacked(k,us^1);
 const f=m&127,d=DIRT[f-k+119];if(!d)return false;let t=k+d;while(!(t&0x88)){const p=B[t];if(p){if((p&8)===(us<<3))return false;const y=p&7;return y===5||(y===4?(d===1||d===-1||d===16||d===-16):y===3?(d===15||d===-15||d===17||d===-17):false)}t+=d}return false}
/* hamle: from | to<<7 | terfi<<14 | bayrak<<17 (1 geçerken alma, 2 rok, 4 çift adım) */
function gen(base,caps){let n=base;const us=stm<<3,them=us^8;
 const lb=stm*16,le=lb+PN[stm];for(let li=lb;li<le;li++){const s=PL[li];const p=B[s];const t=p&7;
  if(t===1){const dir=stm?16:-16,one=s+dir,last=stm?7:0,r=s>>4;
   if(!B[one]){if((one>>4)===last){for(let pr=5;pr>=2;pr--)MV[n++]=s|one<<7|pr<<14}else if(!caps){MV[n++]=s|one<<7;if(r===(stm?1:6)&&!B[one+dir])MV[n++]=s|(one+dir)<<7|4<<17}}
   for(let k=-1;k<=1;k+=2){const to=one+k;if(to&0x88)continue;const c=B[to];
    if(c&&(c&8)===them){if((to>>4)===last){for(let pr=5;pr>=2;pr--)MV[n++]=s|to<<7|pr<<14}else MV[n++]=s|to<<7}
    else if(to===ep)MV[n++]=s|to<<7|1<<17}
   continue}
  if(t===2||t===6){const O=t===2?NO:KO;for(let i=0;i<8;i++){const to=s+O[i];if(to&0x88)continue;const c=B[to];if(c){if((c&8)===them)MV[n++]=s|to<<7}else if(!caps)MV[n++]=s|to<<7}
   if(t===6&&!caps){if(stm===0&&s===116){if(castle&1&&!B[117]&&!B[118]&&B[119]===4&&!attacked(116,1)&&!attacked(117,1)&&!attacked(118,1))MV[n++]=116|118<<7|2<<17;
     if(castle&2&&!B[115]&&!B[114]&&!B[113]&&B[112]===4&&!attacked(116,1)&&!attacked(115,1)&&!attacked(114,1))MV[n++]=116|114<<7|2<<17}
    else if(stm===1&&s===4){if(castle&4&&!B[5]&&!B[6]&&B[7]===12&&!attacked(4,0)&&!attacked(5,0)&&!attacked(6,0))MV[n++]=4|6<<7|2<<17;
     if(castle&8&&!B[3]&&!B[2]&&!B[1]&&B[0]===12&&!attacked(4,0)&&!attacked(3,0)&&!attacked(2,0))MV[n++]=4|2<<7|2<<17}}
   continue}
  const O=t===3?DO:t===4?RO:null;
  if(O){for(let i=0;i<4;i++){const d=O[i];let to=s+d;while(!(to&0x88)){const c=B[to];if(!c){if(!caps)MV[n++]=s|to<<7}else{if((c&8)===them)MV[n++]=s|to<<7;break}to+=d}}}
  else{for(let i=0;i<8;i++){const d=KO[i];let to=s+d;while(!(to&0x88)){const c=B[to];if(!c){if(!caps)MV[n++]=s|to<<7}else{if((c&8)===them)MV[n++]=s|to<<7;break}to+=d}}}}
 return n}
function make(m){const f=m&127,t=(m>>7)&127,pr=(m>>14)&7,fl=m>>17;const p=B[f];
 uM[hp]=m;uCa[hp]=castle;uEp[hp]=ep;uHf[hp]=half;HL[hp]=hL;HH[hp]=hH;
 let cap=0;if(fl&1){const cs=stm?t-16:t+16;cap=B[cs];take(cs)}else if(B[t]){cap=B[t];take(t)}uC[hp]=cap;hp++;
 if(ep>=0)epHash();
 take(f);put(pr?(p&8)|pr:p,t);
 if(fl&2){if(t>f){const rk=B[t+1];take(t+1);put(rk,t-1)}else{const rk=B[t-2];take(t-2);put(rk,t+1)}}
 hL^=ZCL[castle];hH^=ZCH[castle];castle&=CR[f]&CR[t];hL^=ZCL[castle];hH^=ZCH[castle];
 half=((p&7)===1||cap)?0:half+1;if(stm)full++;
 stm^=1;hL^=ZSL;hH^=ZSH;ep=(fl&4)?(f+t)>>1:-1;if(ep>=0)epHash()}
function unmake(){hp--;const m=uM[hp],f=m&127,t=(m>>7)&127,pr=(m>>14)&7,fl=m>>17;stm^=1;
 if(fl&2){if(t>f){const rk=B[t-1];take(t-1);put(rk,t+1)}else{const rk=B[t+1];take(t+1);put(rk,t-2)}}
 const p=B[t];take(t);put(pr?(stm<<3)|1:p,f);
 const cap=uC[hp];if(cap){if(fl&1)put(cap,stm?t-16:t+16);else put(cap,t)}
 castle=uCa[hp];ep=uEp[hp];half=uHf[hp];if(stm)full--;hL=HL[hp];hH=HH[hp]}
function makeNull(){uM[hp]=0;uCa[hp]=castle;uEp[hp]=ep;uHf[hp]=half;HL[hp]=hL;HH[hp]=hH;uC[hp]=0;hp++;if(ep>=0)epHash();ep=-1;stm^=1;hL^=ZSL;hH^=ZSH;half++}
function unmakeNull(){hp--;stm^=1;castle=uCa[hp];ep=uEp[hp];half=uHf[hp];hL=HL[hp];hH=HH[hp]}
function perftR(d){if(d===0)return 1;const base=hp*256,n=gen(base,false);let c=0;const us=stm,ck=inChk();for(let i=base;i<n;i++){make(MV[i]);if(!illegal(MV[i],us,ck))c+=d===1?1:perftR(d-1);unmake()}return c}
/* değerlendirme */
const wMax=new Int8Array(8),bMin=new Int8Array(8),wC=new Int8Array(8),bC=new Int8Array(8),PA=new Int32Array(256);let PAS=0;
const LAZY=450;const CDIST=new Int8Array(128);for(let s=0;s<128;s++){const r=s>>4,f=s&7;CDIST[s]=Math.max(3-Math.min(r,7-r),3-Math.min(f,7-f))+Math.min(Math.abs(r-3.5),Math.abs(f-3.5))|0}
const wnp0=()=>CNT[2]*320+CNT[3]*330+CNT[4]*500+CNT[5]*900,bnp0=()=>CNT[10]*320+CNT[11]*330+CNT[12]*500+CNT[13]*900;const PSM=[0,5,5,12,25,45,75,0],PSE=[0,10,15,25,45,75,120,0];
const dist=(a,b)=>Math.max(Math.abs((a>>4)-(b>>4)),Math.abs((a&7)-(b&7)));
const ECN=1<<16,ECM=ECN-1,ecL=new Int32Array(ECN),ecH=new Int32Array(ECN),ecV=new Int32Array(ECN);ecH[0]=1;ecL[0]=1;
function evaluate(la,lb){let mg=psM,eg=psE;
 if(la!==undefined){const ph=phase>24?24:phase;let f=((mg*ph+eg*(24-ph))/24)|0;if(stm)f=-f;if(f+LAZY<=la||f-LAZY>=lb)return f}
 const ei=(hL>>>8)&ECM;if(ecL[ei]===hL&&ecH[ei]===hH)return ecV[ei];
 const v=evalFull(mg,eg);ecL[ei]=hL;ecH[ei]=hH;ecV[ei]=v;return v}
/* piyon tablosu: piyon yapısı (çift, yalnız, geçer piyon taban puanı) + geçer piyon kareleri; anahtar yalnızca piyonlardan */
const PHB=14,PHN=1<<PHB,PHM=PHN-1,phL=new Int32Array(PHN),phH=new Int32Array(PHN),phMG=new Int32Array(PHN),phEG=new Int32Array(PHN),phN=new Uint8Array(PHN),phS=new Uint8Array(PHN*16);phL[0]=1;
function pawnEval(ei){wMax.fill(-1);bMin.fill(8);
 for(let li=0;li<PN[0];li++){const s=PL[li];if(B[s]===1){const f=s&7,r=s>>4;if(r>wMax[f])wMax[f]=r}}
 for(let li=16;li<16+PN[1];li++){const s=PL[li];if(B[s]===9){const f=s&7,r=s>>4;if(r<bMin[f])bMin[f]=r}}
 let mg=0,eg=0,np=0;const o=ei*16;
 for(let li=0;li<32;li++){if((li&15)>=PN[li>>4]){li=(li|15);continue}const s=PL[li];const p=B[s];if((p&7)!==1)continue;const w=p<8,f=s&7,r=s>>4,ob=w?0:8;
  if(CF[ob+f]>1){mg+=w?-5:5;eg+=w?-10:10}
  if((f===0||CF[ob+f-1]===0)&&(f===7||CF[ob+f+1]===0)){mg+=w?-10:10;eg+=w?-12:12}
  if(w){let ps=true;for(let x=f-1;x<=f+1;x++)if(x>=0&&x<8&&bMin[x]<r){ps=false;break}if(ps){const rr=7-r;mg+=PSM[rr];eg+=PSE[rr];phS[o+np++]=s}}
  else{let ps=true;for(let x=f-1;x<=f+1;x++)if(x>=0&&x<8&&wMax[x]>r){ps=false;break}if(ps){const rr=r;mg-=PSM[rr];eg-=PSE[rr];phS[o+np++]=s|128}}}
 phL[ei]=hpL;phH[ei]=hpH;phMG[ei]=mg;phEG[ei]=eg;phN[ei]=np}
function evalFull(mg,eg){
 const pi=(hpL>>>10)&PHM;if(phL[pi]!==hpL||phH[pi]!==hpH)pawnEval(pi);mg+=phMG[pi];eg+=phEG[pi];
 const wk=KS[0],bk=KS[1];
 {const o=pi*16,e=o+phN[pi];for(let j=o;j<e;j++){const x=phS[j];if(x&128){const s=x&127,rr=s>>4,st=s+16;eg-=((dist(wk,st)*4-dist(bk,st)*2)*rr>>1);if(B[st])eg+=PSE[rr]>>2}
   else{const s=x,rr=7-(s>>4),st=s-16;eg+=((dist(bk,st)*4-dist(wk,st)*2)*rr>>1);if(B[st])eg-=PSE[rr]>>2}}}
 let wAU=0,wAN=0,bAU=0,bAN=0;
 for(let side=0;side<2;side++){const w=side===0,us=w?0:8,ek=w?bk:wk,pa=w?128:0,sg=w?1:-1,lb=side*16,le=lb+PN[side];let AU=0,AN=0;
  for(let li=lb;li<le;li++){const s=PL[li];const t=B[s]&7;if(t===1||t===6)continue;let mob=0,hit=0;
   if(PAC[pa+s]){mg-=45*sg;eg-=30*sg}
   if(t===2){for(let i=0;i<8;i++){const to=s+NO[i];if(to&0x88)continue;const c=B[to];if(c&&(c&8)===us)continue;if(!PAC[pa+to])mob++;if(ADJ[to-ek+119])hit=1}
    const v=(mob-4)*4*sg;mg+=v;eg+=v;if(hit){AU+=2;AN++}continue}
   if(t===3){for(let i=0;i<4;i++){const d=DO[i];let to=s+d;while(!(to&0x88)){const c=B[to];if(c&&(c&8)===us)break;if(!PAC[pa+to])mob++;if(ADJ[to-ek+119])hit=1;if(c)break;to+=d}}
    const v=(mob-7)*5*sg;mg+=v;eg+=v;if(hit){AU+=2;AN++}}
   else if(t===4){for(let i=0;i<4;i++){const d=RO[i];let to=s+d;while(!(to&0x88)){const c=B[to];if(c&&(c&8)===us)break;if(!PAC[pa+to])mob++;if(ADJ[to-ek+119])hit=1;if(c)break;to+=d}}
    mg+=(mob-7)*2*sg;eg+=(mob-7)*4*sg;const f=s&7,oc=CF[us+f],tc=CF[(us^8)+f];if(!oc){if(!tc){mg+=30*sg;eg+=10*sg}else{mg+=14*sg;eg+=7*sg}}
    if((s>>4)===(w?1:6))eg+=15*sg;if(hit){AU+=3;AN++}}
   else{for(let i=0;i<8;i++){const d=KO[i];let to=s+d;while(!(to&0x88)){const c=B[to];if(c&&(c&8)===us)break;if(!PAC[pa+to])mob++;if(ADJ[to-ek+119])hit=1;if(c)break;to+=d}}
    mg+=(mob-14)*sg;eg+=(mob-14)*2*sg;if(hit){AU+=5;AN++}}}
  if(w){wAU=AU;wAN=AN}else{bAU=AU;bAN=AN}}
 if(CNT[3]>=2){mg+=30;eg+=55}if(CNT[11]>=2){mg-=30;eg-=55}
 if(wAN>=2&&CNT[5])mg+=Math.min(500,(wAU*wAU*5)>>1);if(bAN>=2&&CNT[13])mg-=Math.min(500,(bAU*bAU*5)>>1);
 /* şah önündeki piyon kalkanı */
 {const r=wk>>4,f=wk&7;if(r>=6){let sh=0;for(let x=f-1;x<=f+1;x++){if(x<0||x>7)continue;if(B[(r-1)*16+x]===1)sh+=12;else if(r>=2&&B[(r-2)*16+x]===1)sh+=6;else sh-=10;if(!CF[x])sh-=8}mg+=sh}else mg-=20}
 {const r=bk>>4,f=bk&7;if(r<=1){let sh=0;for(let x=f-1;x<=f+1;x++){if(x<0||x>7)continue;if(B[(r+1)*16+x]===9)sh+=12;else if(r<=5&&B[(r+2)*16+x]===9)sh+=6;else sh-=10;if(!CF[8+x])sh-=8}mg-=sh}else mg+=20}
 mg+=stm?-12:12;
 {const wm=wnp0(),bm=bnp0();/* bitirme: güçlü taraf karşı şahı kenara iter, şahını yaklaştırır */
  if(wm-bm>=400&&!CNT[9]&&bm<=330){const cd=CDIST[bk],kd=dist(wk,bk);eg+=cd*12+(7-kd)*6}
  else if(bm-wm>=400&&!CNT[1]&&wm<=330){const cd=CDIST[wk],kd=dist(wk,bk);eg-=cd*12+(7-kd)*6}}
 const ph=phase>24?24:phase;let sc=((mg*ph+eg*(24-ph))/24)|0;
 /* piyonsuz küçük üstünlük berabere eğilimli */
 const wnp=CNT[2]*320+CNT[3]*330+CNT[4]*500+CNT[5]*900,bnp=CNT[10]*320+CNT[11]*330+CNT[12]*500+CNT[13]*900;
 if(sc>0&&!CNT[1]&&wnp-bnp<400)sc>>=3;else if(sc<0&&!CNT[9]&&bnp-wnp<400)sc=-((-sc)>>3);
 return stm?-sc:sc}
/* SEE: alıştan sonraki malzeme kazancı */
const SG=new Int32Array(40),SR=new Int16Array(40),SP=new Int8Array(40);
function lva(t,side){const c=side<<3;let s;
 if(side===0){s=t+15;if(!(s&0x88)&&B[s]===1)return s;s=t+17;if(!(s&0x88)&&B[s]===1)return s}else{s=t-15;if(!(s&0x88)&&B[s]===9)return s;s=t-17;if(!(s&0x88)&&B[s]===9)return s}
 for(let i=0;i<8;i++){s=t+NO[i];if(!(s&0x88)&&B[s]===(c|2))return s}
 let bs=-1,bv=99;
 for(let i=0;i<4;i++){const d=DO[i];s=t+d;while(!(s&0x88)){const p=B[s];if(p){if((p&8)===c){const y=p&7;if((y===3||y===5)&&y<bv){bv=y;bs=s}}break}s+=d}}
 if(bv===3)return bs;
 for(let i=0;i<4;i++){const d=RO[i];s=t+d;while(!(s&0x88)){const p=B[s];if(p){if((p&8)===c){const y=p&7;if((y===4||y===5)&&y<bv){bv=y;bs=s}}break}s+=d}}
 if(bs>=0)return bs;
 for(let i=0;i<8;i++){s=t+KO[i];if(!(s&0x88)&&B[s]===(c|6))return s}
 return -1}
function see(m){const f=m&127,t=(m>>7)&127,fl=m>>17;if(fl&2)return 0;let cap=(fl&1)?100:VAL[B[t]&7];let nr=0;
 SG[0]=cap;let av=VAL[B[f]&7];if((m>>14)&7){av=VAL[(m>>14)&7];SG[0]+=av-100}
 SR[nr]=f;SP[nr]=B[f];nr++;B[f]=0;let epq=-1;if(fl&1){epq=stm?t-16:t+16;SR[nr]=epq;SP[nr]=B[epq];nr++;B[epq]=0}
 let side=stm^1,d=0;
 while(true){const s=lva(t,side);if(s<0)break;const pv=B[s]&7;if(pv===6&&lva(t,side^1)>=0){/* şah korunan kareye alamaz */
    // geri dönmeden önce bu alışın yapılmasını engelle
    break}
  d++;SG[d]=av-SG[d-1];av=VAL[pv];SR[nr]=s;SP[nr]=B[s];nr++;B[s]=0;side^=1;if(d>=38)break}
 for(let i=nr-1;i>=0;i--)B[SR[i]]=SP[i];
 while(d>0){d--;if(-SG[d+1]<SG[d])SG[d]=SG[d];else SG[d]=-SG[d+1];}
 return SG[0]}
/* arama */
let gameN0=0,nodes=0,stopF=false,t0=0,hardT=0,ngame=0,selD=0;
let rootBest=0,rootScore=0;
function timeUp(){if(hardT&&Date.now()-t0>=hardT)stopF=true;return stopF}
function isRep(){let lim=hp-half;if(lim<=gameN||lim<0)lim=0;for(let i=hp-2;i>=lim;i-=1)if(HL[i]===hL&&HH[i]===hH)return true;return false}
function insuff(){if(CNT[1]||CNT[9]||CNT[4]||CNT[12]||CNT[5]||CNT[13])return false;const wm=CNT[2]+CNT[3],bm=CNT[10]+CNT[11];return wm<=1&&bm<=1}
function ttStore(d,sc,fl,m,ply){const i=hL&TTM;if((tK[i]!==hH&&(tA[i]!==tGen||d>=tD[i]-3))||(tK[i]===hH&&(d>=tD[i]-2||fl===1))){tA[i]=tGen;if(!m&&tK[i]===hH)m=tM[i];if(sc>MB)sc+=ply;else if(sc<-MB)sc-=ply;tK[i]=hH;tM[i]=m;tS[i]=sc;tD[i]=d;tF[i]=fl}}
function score(base,n,ply,ttm,caps){const k1=KIL[ply*2],k2=KIL[ply*2+1],pm=PMV[ply],cm=pm?CMV[(B[(pm>>7)&127]&15)*128+((pm>>7)&127)]:0,hb=stm*16384;
 for(let i=base;i<n;i++){const m=MV[i];if(m===ttm){MS[i]=1<<30;continue}const t=(m>>7)&127,c=B[t],pr=(m>>14)&7;
  if(c||(m>>17)&1){const vt=c?c&7:1,at=B[m&127]&7;let s=vt*10-at;if(VAL[at]>VAL[vt]&&see(m)<0)s-=200000000;MS[i]=100000000+s+(pr===5?900:0)}
  else if(pr){MS[i]=pr===5?99000000:-300000000+pr}
  else if(m===k1)MS[i]=90000000;else if(m===k2)MS[i]=89000000;else if(m===cm)MS[i]=88000000;
  else MS[i]=HIS[hb+(m&127)*128+t]}}
function pick(i,n){let bi=i,bs=MS[i];for(let j=i+1;j<n;j++)if(MS[j]>bs){bs=MS[j];bi=j}if(bi!==i){const m=MV[i],s=MS[i];MV[i]=MV[bi];MS[i]=MS[bi];MV[bi]=m;MS[bi]=s}return MV[i]}
function qs(a,b,ply){nodes++;if((nodes&1023)===0&&timeUp())return 0;if(ply>selD)selD=ply;
 const chk=inChk();
 if(ply>=MAXPLY-2)return chk?0:evaluate();
 const ti=hL&TTM;let ttm=0;if(tK[ti]===hH){ttm=tM[ti];let s=tS[ti];if(s>MB)s-=ply;else if(s<-MB)s+=ply;const fl=tF[ti];if(fl===1||(fl===2&&s>=b)||(fl===3&&s<=a))return s}
 let best=-INF,sp=0,bm=0;const oa=a;
 if(!chk){sp=evaluate(a,b);if(sp>=b)return sp;if(sp>a)a=sp;best=sp}
 const base=ply*256,n=gen(base,!chk);score(base,n,ply,ttm,true);let legal=0;const us=stm;
 for(let i=base;i<n;i++){const m=pick(i,n);
  if(!chk){if(MS[i]<0)break;/* kötü alışlar (SEE<0) */const c=B[(m>>7)&127],pr=(m>>14)&7;if(!pr&&sp+(c?VAL[c&7]:100)+200<a)continue}
  make(m);if(illegal(m,us,chk)){unmake();continue}legal++;
  const s=-qs(-b,-a,ply+1);unmake();if(stopF)return 0;
  if(s>best){best=s;bm=m;if(s>a){a=s;if(s>=b){ttStore(0,s,2,m,ply);return s}}}}
 if(chk&&!legal)return -MATE+ply;
 ttStore(0,best,best>oa?1:3,bm,ply);
 return best}
function ab(d,a,b,ply,cut){
 if(ply>0){if((nodes&1023)===0&&timeUp())return 0;if(half>=100||isRep()||insuff())return 0;
  const ma=-MATE+ply;if(a<ma)a=ma;const mb=MATE-ply-1;if(b>mb)b=mb;if(a>=b)return a}
 const chk=inChk();if(chk)d++;
 if(d<=0)return qs(a,b,ply);
 nodes++;if(ply>selD)selD=ply;if(ply>=MAXPLY-2)return evaluate();
 const pv=b-a>1;const ti=hL&TTM;let ttm=0,ttHit=false,ttS=0,ttD=0,ttF=0;
 if(tK[ti]===hH){ttHit=true;ttm=tM[ti];ttS=tS[ti];if(ttS>MB)ttS-=ply;else if(ttS<-MB)ttS+=ply;ttD=tD[ti];ttF=tF[ti];
  if(!pv&&ply>0&&ttD>=d&&(ttF===1||(ttF===2&&ttS>=b)||(ttF===3&&ttS<=a)))return ttS}
 let ev=chk?-INF:evaluate();
 if(ttHit&&!chk&&(ttF===1||(ttF===2&&ttS>ev)||(ttF===3&&ttS<ev)))ev=ttS;
 const us=stm,npm=us?CNT[10]+CNT[11]+CNT[12]+CNT[13]:CNT[2]+CNT[3]+CNT[4]+CNT[5];
 if(!pv&&!chk&&ply>0){
  if(d<=7&&ev-80*d>=b&&Math.abs(b)<MB)return ev;
  if(d>=2&&ev>=b&&npm&&PMV[ply]!==0){const R=3+(d>>2)+Math.min(3,((ev-b)/200)|0);makeNull();PMV[ply+1]=0;const s=-ab(d-1-R,-b,-b+1,ply+1,!cut);unmakeNull();if(stopF)return 0;if(s>=b)return s>MB?b:s}
  if(d<=3&&ev+200+250*d<=a){const s=qs(a,b,ply);if(s<=a)return s}}
 if(!ttm&&d>=4&&(pv||cut))d--;
 const base=ply*256,n=gen(base,false);score(base,n,ply,ttm,false);
 let best=-INF,bm=0,legal=0,quiets=0;const oa=a;const qs0=ply*64;let nq=0;const fut=!pv&&!chk&&d<=6&&ev+100+90*d<=a;
 for(let i=base;i<n;i++){const m=pick(i,n);const t=(m>>7)&127,isCap=B[t]!==0||((m>>17)&1),pr=(m>>14)&7,quiet=!isCap&&!pr;
  if(ply>0&&best>-MB&&!chk){
   if(quiet&&!pv&&d<=4&&quiets>=3+d*d*2)continue;
   if(!quiet&&!pv&&d<=4&&MS[i]<0&&see(m)<-90*d)continue}
  make(m);if(illegal(m,us,chk)){unmake();continue}legal++;
  const gc=inChk();
  if(quiet&&ply>0&&best>-MB&&!gc&&fut){unmake();quiets++;continue}
  if(quiet){quiets++;if(nq<64)QL[qs0+nq++]=m}
  PMV[ply+1]=m;let s;
  if(legal===1)s=-ab(d-1,-b,-a,ply+1,false);
  else{let r=0;if(d>=3&&legal>2&&quiet&&!gc){r=LMR[Math.min(d,63)][Math.min(legal,63)];if(pv)r--;if(cut)r++;if(MS[i]>=88000000)r--;const h=HIS[us*16384+(m&127)*128+t];r-=(h/6000)|0;if(r<0)r=0;if(r>d-2)r=d-2}
   s=-ab(d-1-r,-a-1,-a,ply+1,true);if(s>a&&r>0)s=-ab(d-1,-a-1,-a,ply+1,!cut);if(s>a&&s<b)s=-ab(d-1,-b,-a,ply+1,false)}
  unmake();if(stopF)return 0;
  if(s>best){best=s;bm=m;if(ply===0){rootBest=m;rootScore=s}
   if(s>a){a=s;if(s>=b){if(quiet){if(KIL[ply*2]!==m){KIL[ply*2+1]=KIL[ply*2];KIL[ply*2]=m}const pm=PMV[ply];if(pm)CMV[(B[(pm>>7)&127]&15)*128+((pm>>7)&127)]=m;
       const bon=Math.min(1600,d*d*16),hb=us*16384;for(let j=0;j<nq;j++){const q=QL[qs0+j],ix=hb+(q&127)*128+((q>>7)&127);const v=q===m?bon:-bon;HIS[ix]+=v-((HIS[ix]*Math.abs(v))>>14)}}
     break}}}}
 if(!legal)return chk?-MATE+ply:0;
 ttStore(d,best,best>=b?2:best>oa?1:3,bm,ply);
 return best}
function hashKey(fen){setFen(fen);return[hL,hH]}
/* oyun geçmişi (o.keys, saatsiz FEN'ler) tekrar taraması için yığının başına konur */
let gameN=0;
function prep(fen,o){const ks=[];if(o&&o.keys&&o.keys.length){for(const k of o.keys.slice(-150))ks.push(hashKey(k))}
 setFen(fen);let n=ks.length;if(n&&ks[n-1][0]===hL&&ks[n-1][1]===hH)n--;
 for(let i=0;i<n;i++){HL[i]=ks[i][0];HH[i]=ks[i][1];uM[i]=0}
 hp=n;gameN=n;return n}
function rootMoves(){const base=MAXPLY*256-256+0;const n=gen(0,false);const out=[];const us=stm;for(let i=0;i<n;i++){const m=MV[i];make(m);if(!attacked(KS[us],us^1))out.push(m);unmake()}return out}
const uciOf=m=>sqN(m&127)+sqN((m>>7)&127)+((m>>14)&7?" pnbrqk"[(m>>14)&7]:"");
function run(fen,o){o=o||{};tGen=(tGen+1)&255;nodes=0;stopF=false;t0=Date.now();selD=0;
 prep(fen,o);
 KIL.fill(0);PMV.fill(0);for(let i=0;i<HIS.length;i++)HIS[i]>>=2;
 const rm=rootMoves();
 if(!rm.length){return{u:null,score:inChk()?-MATE:0,all:null,depth:0,nodes:0}}
 const tl=+o.time||0;
 if(o.all){const d=Math.max(1,o.depth||2);hardT=tl?tl*3:0;const res=[];
  for(const m of rm){make(m);PMV[1]=m;let s;if(half>=100||isRep())s=0;else s=-ab(d-1,-INF,INF,1,false);unmake();res.push({u:uciOf(m),s,m})}
  res.sort((x,y)=>y.s-x.s);return{u:res[0].u,score:res[0].s,all:res.map(x=>({u:x.u,s:x.s})),depth:d,nodes}}
 hardT=tl;const maxD=Math.min(64,o.depth&&!tl?o.depth:(o.depth&&o.depth>20?o.depth:64));
 let best=rm[0],bestS=0,done=0;
 if(rm.length===1&&tl){best=rm[0];/* tek hamle: kısa bakış */hardT=Math.min(tl,50)}
 for(let d=1;d<=maxD;d++){rootBest=0;let a=-INF,b=INF,w=30;if(d>=4){a=bestS-w;b=bestS+w}
  let s;while(true){s=ab(d,a,b,0,false);if(stopF)break;if(s<=a){a=Math.max(-INF,a-w);w*=2;if(w>500)a=-INF}else if(s>=b){b=Math.min(INF,b+w);w*=2;if(w>500)b=INF}else break}
  if(stopF){if(rootBest&&d>1&&rootScore>bestS-30){best=rootBest;bestS=rootScore}break}
  if(rootBest){best=rootBest;bestS=s}done=d;
  if(Math.abs(s)>MB&&d>6)break;
  if(tl&&Date.now()-t0>tl*.5)break}
 
 return{u:uciOf(best),score:bestS,all:null,depth:done,nodes}}
function perft(fen,d){setFen(fen||START);return perftR(d)}
const START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/* açılış kitabı: {"<FEN'in ilk 4 alanı>":["e2e4",...]}; o.book===false ise kullanılmaz */
let BOOK=null;
function setBook(b){BOOK=b&&typeof b==="object"?b:null;return !!BOOK}
function loadBook(src){try{if(src&&typeof src==="object")return setBook(src);
  const pr=typeof process!=="undefined"&&process.getBuiltinModule?process.getBuiltinModule:null;const fs=typeof require==="function"?require("fs"):pr?pr("fs"):null;
  if(fs&&src&&fs.existsSync(src))return setBook(JSON.parse(fs.readFileSync(src,"utf8")))}catch(e){}return false}
function bookMove(fen){if(!BOOK)return null;const k=String(fen).trim().split(/\s+/).slice(0,4).join(" ");const L=BOOK[k];if(!L||!L.length)return null;
 setFen(fen);const ok=[];for(const m of rootMoves()){const u=uciOf(m);if(L.includes(u))ok.push(u)}return ok.length?ok[(Math.random()*ok.length)|0]:null}
function search(fen,o){o=o||{};if(o.book!==false&&!o.all){const u=bookMove(fen||START);if(u)return{u,score:0,all:null,depth:0,nodes:0,book:true}}return run(fen||START,o)}
function bestMove(fen,o){const r=search(fen||START,o||{});return{uci:r.u,score:r.score,depth:r.depth,nodes:r.nodes,book:!!r.book}}
function evalFen(fen){setFen(fen);return evaluate()}
function clear(){ecL.fill(0);ecH.fill(0);phL.fill(0);phH.fill(0);ecL[0]=1;phL[0]=1;tK.fill(0);tM.fill(0);tD.fill(0);tF.fill(0);HIS.fill(0);CMV.fill(0)}
return{name:"Anka",v:1,MATE,search,bestMove,perft,setBook,loadBook,get book(){return BOOK},evalFen,clear,_see:(fen,u)=>{setFen(fen);const n=gen(0,false);for(let i=0;i<n;i++)if(uciOf(MV[i])===u)return see(MV[i]);return null}}})();
root.Anka=Anka;
if(typeof module!=="undefined"&&module&&typeof module==="object"){module.exports=Anka;try{if(typeof __dirname!=="undefined")Anka.loadBook(__dirname+"/anka-kitap.json")}catch(e){}}
/* Web Worker içinde: app.js engineRun ile aynı ileti biçimi */
if(typeof window==="undefined"&&typeof importScripts==="function"&&typeof postMessage==="function"){
 self.onmessage=e=>{const d=e.data||{};if(d.ping){postMessage({pong:1,name:"Anka"});return}let r;try{r=Anka.search(d.fen,d.o||{})}catch(err){r={u:null,score:0,all:null,err:String(err)}}postMessage({id:d.id,r,anka:1})};
 try{fetch(new URL("anka-kitap.json"+(self.location.search||""),self.location.href)).then(r=>r.ok?r.json():null).then(b=>{if(b)Anka.setBook(b)}).catch(()=>{})}catch(e){}
 postMessage({ready:1,name:"Anka"})}
})(typeof self!=="undefined"?self:typeof globalThis!=="undefined"?globalThis:this);
