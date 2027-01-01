/* 3 kişilik satranç: kurallar, bot ve rozet kararı (sayfa, Worker ve Node).
   Tahta 14x11, alt iki köşe yok; 18 genişlikte çerçeveli dizi, geçersiz kare -1.
   Taş = tür(1 P,2 A,3 F,4 K,5 V,6 Ş) | sahip<<3 (3 = gri, oynamaz) | piyon yönü<<5. Koltuk: 0 beyaz (sol), 1 kırmızı (sağ), 2 siyah (alt). */
(function(g){"use strict";
const sq=(r,c)=>(r+2)*18+c+2,RC=s=>[(s/18|0)-2,s%18-2],SQ=[];for(let r=0;r<11;r++)for(let c=0;c<14;c++)if(r<8||c>2&&c<11)SQ.push(sq(r,c));
const FW=[1,-1,-18],YN=[18,18,1],ATD=[17,19,35,37,-17,-19,-35,-37,16,20,-16,-20].filter(d=>[35,37,16,20].includes(Math.abs(d))),FD=[17,19,-17,-19],KD=[1,-1,18,-18],HD=KD.concat(FD),DZ=[4,2,3,5,6,3,2,4];
const ev=(p,i)=>p===0?sq(i,0):p===1?sq(7-i,13):sq(10,3+i);
function yeni(){const b=new Int8Array(270).fill(-1);SQ.forEach(s=>b[s]=0);for(let p=0;p<3;p++)for(let i=0;i<8;i++){b[ev(p,i)]=DZ[i]|p<<3|p<<5;b[ev(p,i)+FW[p]]=1|p<<3|p<<5}return{b,t:0,al:[1,1,1],cas:[[1,1],[1,1],[1,1]],n:0,bos:0,over:0,win:-1,ev:[],son:null}}
const own=x=>x>>3&3;
function gen(b,p,cap){const L=[];for(const s of SQ){const x=b[s];if(x<=0||own(x)!==p)continue;const t=x&7;
 if(t===1){const d=x>>5,f=FW[d],y=YN[d];for(const e of[s+f+y,s+f-y])if(b[e]>0&&own(b[e])!==p)L.push(s|e<<9);if(!cap&&b[s+f]===0){L.push(s|s+f<<9);if(b[s-f-f]===-1&&b[s-f]!==-1&&b[s+2*f]===0)L.push(s|s+2*f<<9)}}
 else if(t===2||t===6)for(const d of t===2?ATD:HD){const e=s+d,z=b[e];if(z===-1||z===undefined)continue;if(z===0?!cap:own(z)!==p)L.push(s|e<<9)}
 else for(const d of t===3?FD:t===4?KD:HD)for(let e=s+d;;e+=d){const z=b[e];if(z===-1)break;if(z===0){if(!cap)L.push(s|e<<9);continue}if(own(z)!==p)L.push(s|e<<9);break}}return L}
function tehdit(b,s,p){const A=[],ek=e=>{const o=own(b[e]);if(b[e]>0&&o!==p&&o!==3)A.push(e)};
 for(let d=0;d<3;d++)for(const y of[YN[d],-YN[d]]){const e=s-FW[d]+y;if(b[e]>0&&(b[e]&7)===1&&b[e]>>5===d)ek(e)}
 for(const d of ATD)if(b[s+d]>0&&(b[s+d]&7)===2)ek(s+d);
 for(const d of HD){const kd=Math.abs(d)===1||Math.abs(d)===18;for(let e=s+d,k=1;;e+=d,k++){const z=b[e];if(z===-1||z===undefined)break;if(!z)continue;const t=z&7;if(t===5||t===(kd?4:3)||t===6&&k===1)ek(e);break}}return A}
const sah=(b,p)=>{const k=6|p<<3;for(const s of SQ)if(b[s]>0&&(b[s]&31)===k)return s;return 0},cek=(G,p)=>{const k=sah(G.b,p);return k?tehdit(G.b,k,p):[]};
function yaz(b,m){const f=m&511,t=m>>9,x=b[f],c=b[t];b[t]=x;b[f]=0;if((x&7)===1&&b[t+FW[x>>5]]===-1)b[t]=x&~7|5;return c}
function yasal(G,p){const b=G.b,L=[];for(const m of gen(b,p,0)){if((b[m>>9]&7)===6)continue;const f=m&511,x=b[f],c=yaz(b,m),k=sah(b,p);if(!tehdit(b,k,p).length)L.push(m);b[f]=x;b[m>>9]=c}
 const k=ev(p,4);if((b[k]&31)===(6|p<<3)&&b[k]>0&&(G.cas[p][0]||G.cas[p][1])&&!tehdit(b,k,p).length){const r=i=>b[ev(p,i)],kl=i=>(r(i)&31)===(4|p<<3),ok=i=>!tehdit(b,ev(p,i),p).length;if(G.cas[p][1]&&kl(7)&&!r(5)&&!r(6)&&ok(5)&&ok(6))L.push(k|ev(p,6)<<9);if(G.cas[p][0]&&kl(0)&&!r(1)&&!r(2)&&!r(3)&&ok(3)&&ok(2))L.push(k|ev(p,2)<<9)}return L}
const rokMu=(b,m)=>{const f=m&511,x=b[f];if((x&7)!==6)return 0;const p=own(x);return f===ev(p,4)?m>>9===ev(p,6)?1:m>>9===ev(p,2)?-1:0:0};
function dus(G,p,kime){G.al[p]=0;for(const s of SQ){const x=G.b[s];if(x>0&&own(x)===p)G.b[s]=(x&7)===6?0:x&~24|kime<<3}}
function bitti(G){const k=[0,1,2].filter(i=>G.al[i]);if(k.length<2){G.over=1;G.win=k.length?k[0]:-1}return G.over}
function sira(G,son){for(let k=0;k<3&&!G.over;k++){do G.t=(G.t+1)%3;while(!G.al[G.t]);const p=G.t;if(yasal(G,p).length)return;const A=cek(G,p);if(A.length){const o=A.map(s=>own(G.b[s])),w=o.includes(son)?son:o[0];dus(G,p,w);G.ev.push(["mat",p,w])}else{G.ev.push(["pat",p]);if(G.al[0]+G.al[1]+G.al[2]===2){G.over=1;G.win=-1;return}dus(G,p,3)}bitti(G)}}
/* hamleyi oynar; kurala uymuyorsa hiçbir şey yapmaz, false döner (herkes aynı listeyi aynı şekilde oynatır) */
function oyna(G,p,m){if(G.over)return false;G.ev=[];if(m===-1){if(!G.al[p])return false;dus(G,p,3);G.ev.push(["birak",p]);G.n++;G.son=null;if(!bitti(G)&&G.t===p)sira(G,-1);return true}
 if(p!==G.t||!yasal(G,p).includes(m))return false;const b=G.b,f=m&511,t=m>>9,x=b[f],rk=rokMu(b,m),c=yaz(b,m);if(rk){const a=ev(p,rk>0?7:0);b[ev(p,rk>0?5:3)]=b[a];b[a]=0}
 if((x&7)===6)G.cas[p]=[0,0];for(let i=0;i<3;i++){if(f===ev(i,0)||t===ev(i,0))G.cas[i][0]=0;if(f===ev(i,7)||t===ev(i,7))G.cas[i][1]=0}
 G.son=m;G.al2=c;G.n++;G.bos=c||(x&7)===1?0:G.bos+1;if(G.bos>=120){G.over=1;G.win=-1;G.ev.push(["ber"]);return true}sira(G,p);return true}
/* ---- arama: iki rakip de bana karşı oynuyor sayılır ---- */
const V=[0,100,320,330,500,900,0],SH=1e5,PST=[];for(let t=0;t<8;t++){PST[t]=new Int16Array(270);for(const s of SQ){const[r,c]=RC(s),d=Math.max(Math.abs(r-4),Math.abs(c-6.5)*.8);PST[t][s]=[0,0,26-7*d,14-3*d,0,6-d,8*d-30,0][t]}}
const deg=(x,s)=>{const t=x&7;let v=V[t]+PST[t][s];if(t===1){const[r,c]=RC(s),d=x>>5,k=d===0?c-1:d===1?12-c:9-r;v+=Math.min(k,4)*7+(k>7?(k-7)*25:0)+(Math.abs((d===2?c-6.5:r-3.5))<1?6:0)}return v};
function puan(b,p){let S=0;for(const s of SQ){const x=b[s];if(x>0){const o=own(x);if(o!==3)S+=o===p?deg(x,s):-deg(x,s)}}return S}
function arama(G,p){const b=Int8Array.from(G.b),al=G.al.slice(),nx=q=>{do q=(q+1)%3;while(!al[q]);return q};let N=0;
 const sirala=L=>L.sort((m,n)=>k(n)-k(m)),k=m=>{const c=b[m>>9];return c>0?10*V[c&7]+((c&7)===6?SH:0)-V[b[m&511]&7]/10+1:0};
 const dene=(q,m,S,fn,ply)=>{const f=m&511,t=m>>9,x=b[f],c=b[t],i=q===p?1:-1;let o=-1;if(c>0){o=own(c);if((c&7)===6){if(q!==p&&o!==p)return null;return o===p?-SH+ply:SH-ply}}const D=-i*deg(x,f)+(o<0||o===3?0:o===p?-deg(c,t):deg(c,t));yaz(b,m);const v=fn(S+D+i*deg(b[t],t));b[f]=x;b[t]=c;return v};
 const qs=(q,a,be,S,d,ply)=>{N++;if(q===p){if(S>=be||!d)return S;if(S>a)a=S}else{if(S<=a||!d)return S;if(S<be)be=S}let v=S;const L=gen(b,q,1).filter(m=>{const o=own(b[m>>9]);return o!==3&&(q===p||o===p)});
  for(const m of sirala(L)){const w=dene(q,m,S,s=>qs(nx(q),a,be,s,d-1,ply+1),ply);if(w===null)continue;if(q===p){if(w>v)v=w;if(v>a)a=v}else{if(w<v)v=w;if(v<be)be=v}if(a>=be)break}return v};
 const dug=(q,d,a,be,S,ply)=>{if(!d)return qs(q,a,be,S,5,ply);N++;let v=null;for(const m of sirala(gen(b,q,0))){const w=dene(q,m,S,s=>dug(nx(q),d-1,a,be,s,ply+1),ply);if(w===null)continue;if(q===p){if(v===null||w>v)v=w;if(v>a)a=v}else{if(v===null||w<v)v=w;if(v<be)be=v}if(a>=be)break}return v===null?S:v};
 const S0=puan(b,p);return{S0,n:()=>N,kok:(m,a,be)=>dene(p,m,S0+(rokMu(b,m)?45:0),s=>dug(nx(p),2,a,be,s,1),0),sirala}}
function enIyi(G,p,haric){const A=arama(G,p);let a=-1e9,M=0;for(const m of A.sirala(yasal(G,p))){if(haric&&haric.includes(m))continue;const v=A.kok(m,a,1e9);if(v>a){a=v;M=m}}return{m:M,v:a,A}}
function rozet(G,p,m){const L=yasal(G,p);if(L.length<2)return null;const E=enIyi(G,p),A=E.A,v=m===E.m?E.v:A.kok(m,-1e9,1e9),f=(E.v-v)/100,x=G.b[m&511],c=G.b[m>>9],al=c>0?V[c&7]:0;
 if(f<.35&&(x&7)>1&&(x&7)<6&&v<SH/2&&v>=A.S0-40){const H=Int8Array.from(G.b),t=m>>9;yaz(H,m);const T=tehdit(H,t,p),en=Math.min(9e3,...T.map(s=>V[H[s]&7]||2e3)),ko=Int8Array.from(H);ko[t]=ko[t]&~24|((p+1)%3)<<3;const sav=tehdit(ko,t,(p+1)%3).some(s=>own(ko[s])===p);if(T.length&&V[x&7]-al-(sav?en:0)>=200&&(sav||en<9e3))return"br"}
 if(m===E.m||f<.02){if(!(c>0&&G.al2>0&&G.son&&G.son>>9===m>>9)&&v>-600){const I=enIyi(G,p,[m]);if(E.v-I.v>=(al>=300?450:220)&&al<900&&!(al>V[x&7]))return"gr"}return"be"}
 return f<.35?"ex":f<.9?"go":f<1.8?"in":f<3.5?"mi":"bl"}
g.UCLU={yeni,oyna,yasal,cek,sah,enIyi,rozet,puan,RC,sq,SQ,own,ev,V,rokMu};
})(typeof self!=="undefined"?self:globalThis);
if(typeof module!=="undefined")module.exports=globalThis.UCLU;
if(typeof WorkerGlobalScope!=="undefined"&&self instanceof WorkerGlobalScope){let G=UCLU.yeni(),K="",n=0;onmessage=e=>{const{h,is,id,k}=e.data;if(k!==K||h.length<n){G=UCLU.yeni();n=0;K=k}while(n<h.length){const[p,m]=h[n];let r=null;if(is==="rozet"&&n===h.length-1&&m>=0&&p===G.t&&!G.over&&UCLU.yasal(G,p).includes(m))r=UCLU.rozet(G,p,m);UCLU.oyna(G,p,m);n++;if(is==="rozet"&&n===h.length)postMessage({id,r})}if(is==="bot"){if(G.over)return postMessage({id});const p=G.t,H=[];let E=UCLU.enIyi(G,p);for(let i=0;i<4&&E.v>200;i++){const q=structuredClone(G);UCLU.oyna(q,p,E.m);if(!(q.over&&q.win<0)&&!q.ev.some(e=>e[0]==="pat"))break;H.push(E.m);const F=UCLU.enIyi(G,p,H);if(!F.m)break;E=F}postMessage({id,m:E.m,s:p})}}}
