/* Kadraj Ortak tahta (10.8.0). İlk kullanımda yüklenir (app.js bölge 10800: otLoad). window.ORTAK: open(key, tht, o), msg() (sohbet yeniden çizilince), _x (test).
   tht = {id, k (22 harflik anahtar), f:1 (fotoğraflı)}; app.js otOk denetler. Tahta games/ot-<id> belgesinde (kural değişikliği yok, dinleyici yalnızca pencere açıkken):
   {ot:1, at, z (son temizleme), f:{n (sürüm), w, h}, s:{uid:{çizgi kimliği: şifreli çizgi | "" (silindi)}}, on:{uid: son görülme (0 = ayrıldı)}}.
   Çizgiler ve fotoğraf mesajdaki anahtarla AES-GCM şifrelidir (games'i giriş yapan herkes okuyabilir, anahtar yalnızca sohbetin üyelerinde). Fotoğraf vchunks/ot-<id>'de.
   Düz çizgi yazısı: tür (k kalem, v vurgulayıcı, c düz çizgi, t yazı) + renk + kalınlık + noktalar (sayı başına iki 36'lık hane) [+ yazı]. Tahta 960 x 1280 birimdir. */
(function(){"use strict";
let X=null;
const W=960,H=1280,TAZE=80e3,DOLU=720e3,YAZ=650,RENK=["#111827","#2563EB","#DC2626","#16A34A","#EA8A00","#9333EA"],KAL=[4,7,12];
const ARAC=[["k","Kalem","pen"],["v","Vurgulayıcı","ot_v"],["c","Düz çizgi","ot_c"],["t","Yazı","type"],["s","Silgi","eraser"]];
Object.assign(IP,{ot_v:'<path d="m9 11 6 6"/><path d="M14.5 4.5 7 12l5 5 7.5-7.5a1.5 1.5 0 0 0 0-2.1l-2.9-2.9a1.5 1.5 0 0 0-2.1 0Z"/><path d="m8.5 14.5-3 3L8 20l3-3"/><path d="M4 21h7"/>',ot_c:'<path d="M6 18 18 6"/><circle cx="4.6" cy="19.4" r="1.9"/><circle cx="19.4" cy="4.6" r="1.9"/>',ot_n:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'});
const ad=u=>u===S.uid?"Sen":(P(u).name||P(u).username||"Biri").split(" ")[0];
const el=q=>X.l.querySelector(q),yol=()=>"games/ot-"+X.id,yaz=o=>write(()=>DB.update(yol(),o),{quiet:true})/* merge değil: silinmiş tahtayı diriltmesin */;
const burada=()=>Object.keys(X.on).filter(u=>X.on[u]>0&&(u===S.uid||now()-(X.gor[u]||0)<TAZE)&&P(u));
const sinir=(v,a,b)=>Math.max(a,Math.min(b,v)),azalt=()=>settings.reduceMotion||matchMedia("(prefers-reduced-motion:reduce)").matches;

/* --- şifre --- */
const sif=async t=>{const iv=crypto.getRandomValues(new Uint8Array(12)),e=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},X.ke,typeof t==="string"?new TextEncoder().encode(t):t)),o=new Uint8Array(12+e.length);o.set(iv);o.set(e,12);return o};
const coz=async(u,k)=>new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},k,u.slice(12)));
const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

/* --- çizgi yazısı --- */
const s36=n=>sinir(Math.round(n),0,1295).toString(36).padStart(2,"0");
const yazi36=c=>c.t+c.c+c.w+c.p.map(p=>s36(p[0])+s36(p[1])).join("")+(c.t==="t"?"|"+c.x:"");
function oku36(s){const t=s[0],c=+s[1],w=+s[2];if(!"kvct".includes(t)||!RENK[c]||!KAL[w])return null;let x="",g=s.slice(3);if(t==="t"){const i=g.indexOf("|");x=g.slice(i+1).slice(0,120);g=g.slice(0,i)}
 const p=[];for(let i=0;i+4<=g.length;i+=4){const a=parseInt(g.substr(i,2),36),b=parseInt(g.substr(i+2,2),36);if(!(a>=0&&b>=0))return null;p.push([a,b])}return p.length?{t,c,w,p,x}:null}
/* gereksiz noktaları at (Douglas-Peucker) */
function sade(p,e){if(p.length<3)return p;const k=new Uint8Array(p.length),y=[[0,p.length-1]];k[0]=k[p.length-1]=1;while(y.length){const[a,b]=y.pop(),A=p[a],B=p[b],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);let m=0,j=0;for(let i=a+1;i<b;i++){const d=L?Math.abs(dy*(p[i][0]-A[0])-dx*(p[i][1]-A[1]))/L:Math.hypot(p[i][0]-A[0],p[i][1]-A[1]);if(d>m){m=d;j=i}}if(m>e){k[j]=1;y.push([a,j],[j,b])}}return p.filter((_,i)=>k[i])}

/* --- çizim (g zaten tahta birimlerine ölçekli) --- */
const boyT=w=>[30,42,60][w];
function ciz(g,c,n){const p=n==null?c.p:c.p.slice(0,Math.max(1,n));g.save();g.strokeStyle=g.fillStyle=RENK[c.c];
 if(c.t==="t"){g.font=`600 ${boyT(c.w)}px "Plus Jakarta Sans",system-ui,sans-serif`;g.textBaseline="top";satir(g,c).forEach((s,i)=>g.fillText(s,p[0][0],p[0][1]+i*boyT(c.w)*1.25));g.restore();return}
 g.lineCap=g.lineJoin="round";g.lineWidth=KAL[c.w];if(c.t==="v"){g.globalAlpha=.32;g.lineWidth=KAL[c.w]*4.5;g.globalCompositeOperation="multiply"}g.beginPath();g.moveTo(p[0][0],p[0][1]);
 if(p.length===1)g.lineTo(p[0][0]+.1,p[0][1]);else if(p.length===2||c.t==="c")g.lineTo(p[p.length-1][0],p[p.length-1][1]);
 else{for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(p[p.length-1][0],p[p.length-1][1])}g.stroke();g.restore()}
/* yazı tahtanın sağına sığmazsa alt satıra geçer */
function satir(g,c){if(c._s)return c._s;const en=Math.max(160,W-20-c.p[0][0]),o=[];let s="";for(const k of c.x.split(" ")){const y=s?s+" "+k:k;if(s&&g.measureText(y).width>en){o.push(s);s=k}else s=y}o.push(s);c._e=Math.max(...o.map(t=>g.measureText(t).width));return c._s=o}
const fkutu=()=>{const f=X.f;if(!f||!f.im)return null;const k=Math.min(W/f.w,H/f.h),w=f.w*k,h=f.h*k;return[(W-w)/2,0,w,h]};
function kagit(g){g.fillStyle="#fff";g.fillRect(0,0,W,H);g.strokeStyle="#E4EAF1";g.lineWidth=1.2;g.beginPath();for(let x=40;x<W;x+=40){g.moveTo(x,0);g.lineTo(x,H)}for(let y=40;y<H;y+=40){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();const f=fkutu();if(f){g.imageSmoothingQuality="high";g.drawImage(X.f.im,...f)}}
const sirali=()=>X.sr||(X.sr=[...X.L.values()].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0));
const olcek=()=>X.b*X.v.s;
function ayar(c){const d=Math.min(2.5,devicePixelRatio||1),g=c.getContext("2d"),k=olcek()*d;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(k,0,0,k,X.v.x*d,X.v.y*d);g.beginPath();g.rect(0,0,W,H);return g}
function resim(){if(!X)return;X.raf=0;const t=performance.now();
 if(X.kir){X.kir=0;const g=ayar(X.c0);g.save();g.clip();kagit(g);for(const c of sirali())if(!X.an.has(c.u+c.id)&&!(X.sil&&X.sil.has(c.u+c.id)))ciz(g,c);g.restore()}
 const g=ayar(X.c1);g.save();g.clip();let surer=0;for(const[k,a]of X.an){const c=X.L.get(k);if(!c){X.an.delete(k);X.kir=1;continue}const y=(t-a.t)/a.d;if(y>=1){X.an.delete(k);X.kir=1;ciz(g,c)}else{ciz(g,c,a.n+Math.ceil((c.p.length-a.n)*y));surer=1}}
 if(X.cur)ciz(g,X.cur);g.restore();if(surer||X.kir)boya()}
function boya(k){if(!X)return;if(k)X.kir=1;if(!X.raf)X.raf=requestAnimationFrame(resim)}
function sigdir(){const s=el(".otk-s"),w=s.clientWidth,h=s.clientHeight;if(!w||!h)return;const d=Math.min(2.5,devicePixelRatio||1);for(const c of[X.c0,X.c1]){c.width=Math.round(w*d);c.height=Math.round(h*d)}X.w=w;X.h=h;X.b=Math.min((w-12)/W,(h-12)/H);yerles();boya(1)}
function yerles(){const k=olcek(),bw=W*k,bh=H*k,v=X.v,o=(b,s,x)=>b<=s-12?(s-b)/2:sinir(x,s-b-6,6);v.x=o(bw,X.w,v.x);v.y=o(bh,X.h,v.y);const z=el(".otk-z");z.hidden=v.s<1.02;z.textContent=`%${Math.round(v.s*100)} · Sığdır`}
function yakin(s,x,y){const v=X.v,e=v.s;v.s=sinir(s,1,6);const k=v.s/e;v.x=x-(x-v.x)*k;v.y=y-(y-v.y)*k;yerles();isimler();boya(1)}

/* --- yazma --- */
const bytes=()=>{let n=0;for(const v of X.sf.values())n+=v.length+40;return n};
function koy(u,id,c){const k=u+id;if(c)X.L.set(k,Object.assign(c,{u,id}));else X.L.delete(k);X.sr=null;X.bk.set(k,{u,id,m:c?yazi36(c):"",n:(X.bk.get(k)||{n:0}).n+1,git:0});akit()}
function akit(hemen){if(!X||X.zg&&!hemen)return;const x=X,b=hemen?0:Math.max(0,YAZ-(now()-(x.sy||0)));clearTimeout(x.zg);const is=async()=>{x.zg=0;const D=[...x.bk.values()].filter(q=>!q.git);if(!D.length)return;x.sy=now();const s={};
  for(const q of D){q.git=1;const e=q.m?b64(await sif2(x,q.m)):"";if(x.bk.get(q.u+q.id)!==q)continue;q.e=e;x.sf.set(q.u+q.id,e);(s[q.u]=s[q.u]||{})[q.id]=e}
  if(!Object.keys(s).length||x.bitti===2)return;const z=x.z;write(()=>z===x.z?DB.update("games/ot-"+x.id,{s}):Promise.resolve(),{quiet:true})};if(b)x.zg=setTimeout(is,b);else is()}
const sif2=(x,m)=>{const e=X;if(e===x)return sif(m);X=x;const r=sif(m);X=e;return r};
/* gelen belge */
async function gelen(d){const x=X;if(!x||!d||!d.ot)return;const t0=now(),ilk=!x.acik;x.acik=1;if(ilk){ortu("");x.zn||kalp(x)}
 const on=d.on||{};for(const u of Object.keys(on)){if(on[u]!==x.on[u]&&on[u]>0){if(u!==S.uid&&!ilk&&!(x.on[u]>0&&t0-(x.gor[u]||0)<TAZE))bilgi(ad(u)+" katıldı");if(u===S.uid||!ilk||Math.abs(t0-on[u])<TAZE)x.gor[u]=t0}else if(u!==S.uid&&x.on[u]>0&&!(on[u]>0))bilgi(ad(u)+" ayrıldı")}
 x.on={...on,[S.uid]:x.on[S.uid]||t0};kisiler();
 if((d.z||0)!==x.z){const e=x.z;x.z=d.z||0;if(!ilk&&x.zb!==x.z){x.L.clear();x.sf.clear();x.bk.clear();x.an.clear();x.ger=[];x.sr=null;boya(1);if(e!==null)bilgi("Tahta temizlendi")}}
 if(d.f&&d.f.n&&(!x.f||x.f.n!==d.f.n))foto(d.f);
 const s=d.s||{},is=[];for(const u of Object.keys(s))for(const id of Object.keys(s[u]||{})){const e=s[u][id],k=u+id,b=x.bk.get(k);if(typeof e!=="string")continue;if(b){if(b.git&&b.e===e)x.bk.delete(k);continue}if(x.sf.get(k)===e)continue;x.sf.set(k,e);
  if(!e){if(x.L.delete(k)){x.sr=null;boya(1)}continue}is.push([k,u,id,e])}
 if(!is.length)return ilk&&ciftmi();const R=await Promise.all(is.map(async([k,u,id,e])=>{try{return[k,u,id,e,oku36(new TextDecoder().decode(await coz(ub64(e),x.kd)))]}catch{return null}}));if(X!==x)return;
 for(const r of R){if(!r||!r[4])continue;const[k,u,id,e,c]=r;if(x.sf.get(k)!==e||x.bk.has(k))continue;if(c.t==="t")c.x=cleanText(c.x);const es=x.L.get(k);x.L.set(k,Object.assign(c,{u,id}));
  if(!ilk&&!azalt()&&c.t!=="t"&&c.p.length>1&&!document.hidden){const n=c.t==="c"?0:es?Math.max(0,Math.min(es.p.length,c.p.length)-1):0;x.an.set(k,{t:performance.now(),n,d:sinir((c.p.length-n)*16,120,700)})}
  if(!ilk&&u!==S.uid)isim(u,c)}
 x.sr=null;boya(1);if(ilk)ciftmi()}
/* boş tahtada iki kişi ayrı renkle başlar */
function ciftmi(){if(X.rs)return;const u=[...new Set([...Object.keys(X.on),S.uid])].sort().indexOf(S.uid);X.renk=[1,2,3,5,4,0][sinir(u,0,5)];arac()}
function isim(u,c){let e=X.is.get(u);if(!e){e=document.createElement("span");e.className="otk-n";e.textContent=ad(u);el(".otk-s").appendChild(e);X.is.set(u,e)}const p=c.p[c.p.length-1];e._p=p;e.style.background=RENK[c.c];e.classList.add("on");clearTimeout(e._z);e._z=setTimeout(()=>e.classList.remove("on"),1900);isimler()}
function isimler(){for(const e of X.is.values()){const k=olcek();e.style.transform=`translate(${sinir(X.v.x+e._p[0]*k+10,4,Math.max(4,X.w-90))}px,${sinir(X.v.y+e._p[1]*k-26,4,Math.max(4,X.h-28))}px)`}}

/* --- fotoğraf --- */
async function foto(f){const x=X,n=f.n;x.f={n,w:+f.w||1,h:+f.h||1};try{let v=null;for(let i=0;i<4&&!v;i++){if(i)await sleep(1500*i);v=await DB.get("vchunks/ot-"+x.id);if(v&&v.n!==n)v=null}if(X!==x||x.f.n!==n)return;if(!v)throw Error("yok");
  const u=v.b&&v.b.toUint8Array?v.b.toUint8Array():ub64(v.d),r=URL.createObjectURL(new Blob([await coz(u,x.kd)],{type:"image/jpeg"})),im=new Image();im.src=r;await im.decode();if(X!==x||x.f.n!==n)return URL.revokeObjectURL(r);x.f.im=im;x.ur.push(r);boya(1)}
 catch(e){console.warn("ortak foto",e);if(X===x&&x.f.n===n){x.f.n=0;bilgi("Fotoğraf inmedi, internetini kontrol et.")}}}
async function fotoKoy(img){const x=X,iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw||!ih)return;const s=Math.min(1,1400/Math.max(iw,ih)),c=document.createElement("canvas");c.width=Math.round(iw*s);c.height=Math.round(ih*s);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
 const n=now();x.f={n,w:c.width,h:c.height,im:c};boya(1);let b=null;for(let q=.86;q>.4;q-=.1){b=await new Promise(z=>c.toBlob(z,"image/jpeg",q));if(!b||b.size<=420e3)break}if(!b||b.size>850e3)return toast("Fotoğraf konamadı, başka birini dene.");
 const o=await sif2(x,new Uint8Array(await b.arrayBuffer())),v=S.mode==="cloud"&&FB&&FB.F?{n,b:FB.F.Bytes.fromUint8Array(o)}:{n,d:b64(o)};
 if(await write(()=>DB.set("vchunks/ot-"+x.id,v)))await write(()=>DB.update("games/ot-"+x.id,{f:{n,w:c.width,h:c.height}}),{quiet:true})}

/* --- ekran --- */
function ortu(t,b){const o=el(".otk-o");o.hidden=!t;o.innerHTML=t?(t==="…"?'<span class="spin"></span>':`<span>${esc(t)}</span>${b?`<button type="button" class="btn sec" data-ot="yine">Yeniden dene</button>`:""}`):""}
function bilgi(t){const e=el(".otk-d");clearTimeout(X.zb2);e.textContent=t;e.classList.add("on");X.zb2=setTimeout(()=>e.isConnected&&e.classList.remove("on"),2600)}
function kisiler(){const b=burada(),h=b.join();if(X.kh===h)return;X.kh=h;el(".otk-k").textContent=b.length<2?"Şimdilik yalnızca sen":b.length===2?`${ad(b.find(u=>u!==S.uid))} de burada`:`${b.length} kişi burada`;el(".otk-a").innerHTML=b.filter(u=>u!==S.uid).slice(0,4).map(u=>`<img src="${esc(P(u).avatar)}" alt="${esc(ad(u))}">`).join("")}
function arac(){for(const b of X.l.querySelectorAll("[data-ota]")){const s=b.dataset.ota===X.ar;b.setAttribute("aria-pressed",s);const i=b.querySelector("i");i.className="b"+X.kal}for(const b of X.l.querySelectorAll("[data-otr]"))b.setAttribute("aria-pressed",+b.dataset.otr===X.renk);el('[data-ot="geri"]').disabled=!X.ger.length;el(".otk-s").dataset.a=X.ar}
function msg(){if(!X)return;const b=el(".otk-m"),alt=b.scrollHeight-b.scrollTop-b.clientHeight<70,hid=(S.hidden&&S.hidden.msgs)||{},L=msgsOf(X.cid).filter(m=>m&&!m.del&&!m.sys&&!(m.at>now())&&!hid[m.id]&&!blkAny(m.from)).slice(-40);
 const h=L.map((m,i)=>{const o=L[i-1],y=!o||o.from!==m.from,q=!!(m.tht||!m.text);return`<div class="izl-s${m.from===S.uid?" me":""}${y?" y":""}${m.at>=X.t0?" yeni":""}">${y&&m.from!==S.uid?`<b>${esc(ad(m.from))}</b>`:""}<span${q?' class="ek"':""}>${m.from!==S.uid?`<em>${esc(ad(m.from))}: </em>`:""}${lkWrap(m.tht?m.from===S.uid?"Ortak tahta açtın":"Ortak tahtaya çağırdı":m.text||msgPreview(m),m.from==="bot:rota"?md:esc)}</span></div>`}).join("");
 if(b._h!==h){b._h=h;b.innerHTML=h;if(X.w)requestAnimationFrame(()=>X&&(el(".otk-s").clientHeight!==X.h||el(".otk-s").clientWidth!==X.w)&&sigdir())}if(alt||!b._a){b._a=1;b.scrollTop=b.scrollHeight}}
function cikti(){let y=X.f&&X.f.im?fkutu()[3]:0;for(const c of X.L.values()){for(const p of c.p)y=Math.max(y,p[1]+KAL[c.w]*2);if(c.t==="t")y=Math.max(y,c.p[0][1]+boyT(c.w)*1.3*(c._s||[1]).length)}y=Math.round(sinir(y+40,480,H));const c=document.createElement("canvas"),k=1.4;c.width=W*k;c.height=Math.round(y*k);const g=c.getContext("2d");g.scale(k,k);kagit(g);sirali().forEach(q=>ciz(g,q));return c}
const bosMu=()=>!X.L.size&&!(X.f&&X.f.im);
function menu(){const x=X,l=sheet("otm","Ortak tahta",[["foto","image",x.f&&x.f.n?"Fotoğrafı değiştir":"Fotoğraf koy"],["gonder","send","Sohbete resim olarak gönder"],["kaydet","dl708","Kaydet"],["temiz","trash","Tahtayı temizle"]].map(([a,i,t])=>`<button type="button" class="opt" data-otm="${a}">${I(i)}${t}</button>`).join(""));
 l.addEventListener("click",async e=>{const b=e.target.closest("[data-otm]");if(!b||X!==x)return;const a=b.dataset.otm;closeLayer("otm");
  if(a==="foto"){const r=await pickImage({title:"Tahtaya fotoğraf koy",draw:false});if(r&&r.img&&X===x)fotoSec(r.img);return}
  if(a!=="temiz"&&bosMu())return toast("Tahta daha boş.");
  if(a==="gonder"){const ok=await kvSendImg(x.key,cikti());if(ok===true)toast("Sohbete gönderildi")}
  if(a==="kaydet")cikti().toBlob(b=>{if(!b)return toast("Kaydedilemedi.");const u=URL.createObjectURL(b);dlMedia(u,"foto");setTimeout(()=>URL.revokeObjectURL(u),60000)},"image/jpeg",.92);
  if(a==="temiz"){if(!x.L.size)return toast("Silinecek çizgi yok.");dialog("Tahtayı temizle?","Herkesin çizdikleri silinir"+(x.f&&x.f.n?", fotoğraf kalır.":"."),[{label:"Temizle",cls:"danger",fn:()=>X===x&&temizle()},{label:"Vazgeç"}])}})}
/* bütün belge yeniden yazılır ki küçülsün */
function temizle(){const x=X;x.z=x.zb=now();x.L.clear();x.sf.clear();x.bk.clear();x.an.clear();x.ger=[];x.sr=null;arac();boya(1);bilgi("Tahtayı temizledin");const f=x.f&&x.f.n?{n:x.f.n,w:x.f.w,h:x.f.h}:null;write(()=>DB.set(yol(),{ot:1,at:x.at||now(),z:x.z,s:{},on:{...x.on,[S.uid]:now()},...(f?{f}:{})}))}
/* göndermeden önce kırpma: soru sayfanın tamamı olmasın */
async function fotoSec(img){const x=X,q=await kpvOpen(null,[{img}],{sade:"Soruyu kırp"});if(X===x&&q&&q[0])fotoKoy(q[0].img)}

/* --- el --- */
function kalp(x){x.zn=setInterval(()=>{if(!document.hidden&&X===x){x.on[S.uid]=now();yaz({on:{[S.uid]:now()}})}},30000)}
const tah=e=>{const r=X.c1.getBoundingClientRect(),k=olcek();return[(e.clientX-r.left-X.v.x)/k,(e.clientY-r.top-X.v.y)/k]};
function el_(s){const x=X,P0=new Map();let pin=null,kay=null,t0=0,son=0;
 const vazgec=()=>{if(x.cur){const k=S.uid+x.cur.id;if(x.bk.has(k)||x.sf.has(k))koy(S.uid,x.cur.id,null);x.cur=null;boya()}x.sil=null};
 const nokta=e=>{const c=x.cur,[a,b]=tah(e),q=[sinir(a,0,W),sinir(b,0,H)];if(c.t==="c"){const o=c.p[0];let[u,w]=q;if(Math.abs(u-o[0])<Math.abs(w-o[1])*.06)u=o[0];else if(Math.abs(w-o[1])<Math.abs(u-o[0])*.06)w=o[1];c.p=[o,[u,w]];return}const l=c.p[c.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>Math.max(1.6,1.6/olcek()))c.p.push(q)};
 const silgi=e=>{const[a,b]=tah(e),r=Math.max(9,13/olcek());for(const c of x.L.values()){const k=c.u+c.id;if(x.sil.has(k))continue;let v=false;if(c.t==="t"){const h=boyT(c.w)*1.25*(c._s||[1]).length;v=a>c.p[0][0]-r&&a<c.p[0][0]+(c._e||200)+r&&b>c.p[0][1]-r&&b<c.p[0][1]+h+r}
   else{const d=r+KAL[c.w]*(c.t==="v"?2.2:.5);if(c.p.length===1)v=Math.hypot(a-c.p[0][0],b-c.p[0][1])<d;for(let i=1;i<c.p.length&&!v;i++){const A=c.p[i-1],B=c.p[i],dx=B[0]-A[0],dy=B[1]-A[1],t=sinir(((a-A[0])*dx+(b-A[1])*dy)/(dx*dx+dy*dy||1),0,1);v=Math.hypot(a-A[0]-t*dx,b-A[1]-t*dy)<d}}
   if(v){x.sil.set(k,c);boya(1)}}};
 s.addEventListener("pointerdown",e=>{if(e.target.closest("button,input,.otk-o"))return;if(X!==x||!x.acik)return;e.preventDefault();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  if(e.pointerType==="pen")x.pen=1;P0.set(e.pointerId,{x:e.clientX,y:e.clientY,ty:e.pointerType});try{s.setPointerCapture(e.pointerId)}catch{}
  const dok=[...P0.values()].filter(p=>p.ty==="touch");if(dok.length>=2){if(x.cur&&(performance.now()-t0<350||x.cur.p.length<14)||x.sil)vazgec();if(x.cur)return;const[a,b]=dok;kay=null;pin={d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:x.v.s,x:(a.x+b.x)/2,y:(a.y+b.y)/2};return}
  if(e.pointerType==="mouse"&&e.button||x.pen&&e.pointerType==="touch"){kay={x:e.clientX,y:e.clientY};return}/* kalem kullanan elini tahtaya koyabilsin: dokunuş yalnızca kaydırır */
  if(x.cur||x.sil||pin)return;x.no=e.pointerId;t0=performance.now();const[a,b]=tah(e);if(a<-20||b<-20||a>W+20||b>H+20)return;
  if(x.ar==="s"){x.sil=new Map();silgi(e);return}if(x.ar==="t")return void(x.yz=[a,b]);
  if(bytes()>DOLU){bilgi("Tahta doldu. ⋯ menüsünden temizle.");return}
  x.cur={t:x.ar,c:x.renk,w:x.kal,p:[[sinir(a,0,W),sinir(b,0,H)]],id:now().toString(36)+Math.random().toString(36).slice(2,5),u:S.uid};son=now();boya()});
 s.addEventListener("pointermove",e=>{if(X!==x)return;const p=P0.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
  if(pin){const d=[...P0.values()].filter(q=>q.ty==="touch");if(d.length<2)return;const[a,b]=d,cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,r=s.getBoundingClientRect();x.v.x+=cx-pin.x;x.v.y+=cy-pin.y;pin.x=cx;pin.y=cy;return yakin(pin.s*Math.hypot(a.x-b.x,a.y-b.y)/pin.d,cx-r.left,cy-r.top)}
  if(kay){x.v.x+=e.clientX-kay.x;x.v.y+=e.clientY-kay.y;kay={x:e.clientX,y:e.clientY};yerles();isimler();return boya(1)}
  if(e.pointerId!==x.no)return;if(x.sil)return silgi(e);if(!x.cur)return;const L=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of L.length?L:[e])nokta(q);boya();
  /* uzun çizgi bitmeden de karşıda ilerler */
  if(now()-son>1100&&x.cur.t!=="c"&&x.cur.p.length>6){son=now();const c=x.cur;x.bk.set(S.uid+c.id,{u:S.uid,id:c.id,m:yazi36({...c,p:sade(c.p,1)}),n:1,git:0});akit()}});
 const bit=e=>{if(!P0.delete(e.pointerId)||X!==x)return;if(pin){if([...P0.values()].filter(q=>q.ty==="touch").length<2)pin=null;return}if(kay){kay=null;return}if(e.pointerId!==x.no)return;x.no=null;
  if(x.yz){const q=x.yz;x.yz=null;if(e.type==="pointerup")yaziKutu(q);return}
  if(x.sil){const m=x.sil;x.sil=null;if(m.size){for(const c of m.values())koy(c.u,c.id,null);x.ger.push({s:[...m.values()]});arac()}return boya(1)}
  const c=x.cur;if(!c)return;x.cur=null;if(e.type==="pointercancel"&&c.p.length<3){if(x.bk.has(S.uid+c.id))koy(S.uid,c.id,null);return boya()}if(c.t!=="c")c.p=sade(c.p,.8);else if(c.p.length<2||Math.hypot(c.p[1][0]-c.p[0][0],c.p[1][1]-c.p[0][1])<6)return boya();koy(S.uid,c.id,c);x.ger.push({e:c.id});if(x.ger.length>60)x.ger.shift();arac();boya(1)};
 s.addEventListener("pointerup",bit);s.addEventListener("pointercancel",bit);s.addEventListener("contextmenu",e=>e.preventDefault());
 s.addEventListener("wheel",e=>{e.preventDefault();const r=s.getBoundingClientRect();yakin(x.v.s*(e.deltaY<0?1.15:1/1.15),e.clientX-r.left,e.clientY-r.top)},{passive:false})}
function geri(){const g=X.ger.pop();if(!g)return;if(g.e)koy(S.uid,g.e,null);else for(const c of g.s)if(!X.L.has(c.u+c.id))koy(c.u,c.id,c);arac();boya(1)}
function yaziKutu(q){const x=X,s=el(".otk-s"),e=s.querySelector(".otk-y");if(e)e.remove();const i=document.createElement("input"),k=olcek();i.className="otk-y";i.maxLength=120;i.placeholder="Yaz, Enter'a bas";i.setAttribute("aria-label","Tahtaya yazı");i.enterKeyHint="done";i.autocomplete="off";i.style.cssText=`left:${sinir(x.v.x+q[0]*k,4,Math.max(4,x.w-190))}px;top:${sinir(x.v.y+q[1]*k-6,4,Math.max(4,x.h-46))}px;color:${RENK[x.renk]}`;s.appendChild(i);let bt=0;
 const son=()=>{if(bt)return;bt=1;const t=cleanText(i.value.replace(/\s+/g," ").trim());i.remove();if(!t||X!==x)return;const id=now().toString(36)+"t";koy(S.uid,id,{t:"t",c:x.renk,w:x.kal,p:[[sinir(q[0],0,W-60),sinir(q[1],0,H-50)]],x:t});x.ger.push({e:id});arac();boya(1)};
 i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();son()}else if(e.key==="Escape"){e.stopPropagation();bt=1;i.remove()}};i.onblur=son;i.focus()}

async function open(key,tht,o){o=o||{};if(!otOk(tht))return toast("Tahta açılamadı.");if(X)closeLayer("otk");const k=keyInfo(key);
 const l=openLayer("otk",`<div class="otk" role="dialog" aria-modal="true" aria-label="Ortak tahta"><header class="izl-h"><button type="button" class="ib plain" data-act="close" aria-label="Kapat">${I("close")}</button><div><h1>Ortak tahta</h1><small class="otk-k">Açılıyor…</small></div><span class="izl-a otk-a"></span><button type="button" class="ib plain" data-ot="menu" aria-label="Tahta menüsü">${I("ot_n")}</button></header>
 <div class="otk-s"><canvas aria-hidden="true"></canvas><canvas aria-label="Çizim alanı"></canvas><span class="otk-d" role="status"></span><button type="button" class="otk-z" data-ot="sigdir" hidden></button><div class="otk-o"><span class="spin"></span></div></div>
 <div class="otk-t"><div role="group" aria-label="Araç">${ARAC.map(([a,t,i])=>`<button type="button" data-ota="${a}" aria-label="${t}" title="${t}">${I(i)}<i></i></button>`).join("")}<button type="button" data-ot="geri" aria-label="Geri al" title="Geri al" disabled>${I("undo")}</button></div><div role="group" aria-label="Renk">${RENK.map((c,i)=>`<button type="button" class="otk-r" data-otr="${i}" style="--c:${c}" aria-label="${["Siyah","Mavi","Kırmızı","Yeşil","Turuncu","Mor"][i]}"></button>`).join("")}</div></div>
 <div class="otk-m izl-m"></div><form class="izl-f"><input class="in" maxlength="500" placeholder="Mesaj yaz" aria-label="Mesaj" autocomplete="off" enterkeyhint="send"><button class="ib" aria-label="Gönder">${I("send")}</button></form></div>`,{noScrim:true,onClose:kapat});
 const u=hdU8(tht.k),cs=l.querySelectorAll("canvas"),x=X={id:tht.id,key,cid:k.cid,uid:S.uid,l,c0:cs[0],c1:cs[1],on:{[S.uid]:now()},gor:{},L:new Map(),sf:new Map(),bk:new Map(),an:new Map(),is:new Map(),ger:[],ur:[],v:{s:1,x:0,y:0},b:1,w:0,h:0,ar:"k",renk:1,kal:1,z:o.yeni?0:null,t0:now(),at:now()};
 try{x.ke=await hdKey(u,"encrypt");x.kd=await hdKey(u,"decrypt")}catch(e){console.warn("ortak",e);if(X===x)closeLayer("otk");return toast("Bu cihazda tahta açılamıyor.")}if(X!==x)return;
 msg();sigdir();arac();el_(el(".otk-s"));x.ro=new ResizeObserver(()=>{if(X===x&&(el(".otk-s").clientWidth!==x.w||el(".otk-s").clientHeight!==x.h))sigdir()});x.ro.observe(el(".otk-s"));
 l.addEventListener("click",e=>{if(X!==x)return;const a=e.target.closest("[data-ota]"),r=e.target.closest("[data-otr]"),b=e.target.closest("[data-ot]");if(a){if(x.ar===a.dataset.ota&&x.ar!=="s")x.kal=(x.kal+1)%3;x.ar=a.dataset.ota;return arac()}
  if(r){x.renk=+r.dataset.otr;x.rs=1;if(x.ar==="s")x.ar="k";return arac()}if(!b)return;const q=b.dataset.ot;if(q==="menu"){if(x.acik)menu()}else if(q==="geri")geri();else if(q==="sigdir"){x.v.s=1;yerles();isimler();boya(1)}else if(q==="yine")bagla()});
 x.kd2=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||"")&&[...document.querySelectorAll("#overlay .layer")].pop()===l){e.preventDefault();geri()}};addEventListener("keydown",x.kd2);
 el(".izl-f").onsubmit=async e=>{e.preventDefault();const i=el(".izl-f input"),t=i.value.trim();if(!t||x.gd)return;x.gd=1;i.value="";const ok=await sendMessage(key,{text:t});x.gd=0;if(X!==x)return;if(ok===false||ok===undefined)i.value=i.value||t;el(".otk-m")._a=0;msg()};
 try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>{if(X!==x)w.release();else x.wl=w}).catch(()=>{})}catch{}
 x.zk=setInterval(kisiler,10000);
 if(o.yeni){x.acik=1;x.rs=0;ortu("");kisiler();ciftmi();kalp(x);await write(()=>DB.set(yol(),{ot:1,at:x.at,z:0,s:{},on:{[S.uid]:now()}}));if(X!==x)return;if(o.img)fotoKoy(o.img)}
 bagla(o.yeni);return true}
function bagla(yeni){const x=X;if(x.un)try{x.un()}catch{}if(!yeni){ortu("…");clearTimeout(x.zz);x.zz=setTimeout(async()=>{if(X!==x||x.acik)return;let d;try{d=await Promise.race([DB.get(yol()),sleep(5000).then(()=>{throw 0})])}catch{if(X===x&&!x.acik)ortu("Bağlanılamadı. İnternetini kontrol et.",1);return}if(X===x&&!x.acik&&!d)ortu("Bu tahta silinmiş.")},5000)}
 let ilk=!yeni;x.un=DB.watchDoc(yol(),d=>{if(X!==x)return;if(!d||!d.ot){if(x.acik){x.acik=0;ortu("Bu tahta silinmiş.")}return}if(ilk){ilk=false;yaz({on:{[S.uid]:x.on[S.uid]=now()}})}gelen(d)})}
function kapat(){const x=X;if(!x)return;if(x.cur){const c=x.cur;x.cur=null;if(c.t!=="c"){c.p=sade(c.p,.8);koy(S.uid,c.id,c)}}
 if(x.acik&&S.uid===x.uid){akit(1);yaz({on:{[S.uid]:0}})}for(const z of["zn","zk"])clearInterval(x[z]);for(const z of["zz","zb2"])clearTimeout(x[z]);cancelAnimationFrame(x.raf);removeEventListener("keydown",x.kd2);try{x.un&&x.un()}catch{}if(x.ro)x.ro.disconnect();if(x.wl)x.wl.release().catch(()=>{});for(const u of x.ur)URL.revokeObjectURL(u);X=null}
window.ORTAK={open,msg,get _x(){return X},_cikti:()=>cikti(),_oku:oku36,_yaz:yazi36};
})();
