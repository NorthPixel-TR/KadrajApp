/* 10.9.0 Yılın kareleri (ilk kullanımda yüklenir, app.js bölge 10900). window.YILKARE: open().
   Kişinin o yıl paylaştığı fotoğraflardan (Klaket kapakları dahil) en çok beğeni ve yorum alanları tek resimde toplar. Yalnızca zaten yüklü
   veri kullanılır (S.posts, S.meta), Firebase'e yazmaz. Fotoğrafa dokununca yerine başka bir karesi konur. Çıktı: hikâye 1080x1920, Akış,
   sohbet ve kaydetme 1080x1350. Sayılar o yılın paylaşımlarından, Kadraj'da görünen beğeni ve yorumlardır. */
(()=>{"use strict";
const ZEM=[["Lacivert","#0B1226","#FFFFFF","#9FB0D0"],["Beyaz","#FFFFFF","#111318","#6B7280"],["Siyah","#000000","#FFFFFF","#A3A3A3"],["Krem","#F4EADB","#2B2118","#7C6A58"]];
let Y=null;const F="'Plus Jakarta Sans',system-ui,sans-serif";
const adet=n=>n>=9?9:n>=6?6:n>=4?4:n;
/* hücreler 0-1 arası [x,y,g,y] */
function duzen(n,hik){const g=(s,r)=>Array.from({length:s*r},(_,i)=>[(i%s)/s,Math.floor(i/s)/r,1/s,1/r]);
 return n===9?g(3,3):n===6?(hik?g(2,3):g(3,2)):n===4?g(2,2):n===3?[[0,0,1,.58],[0,.58,.5,.42],[.5,.58,.5,.42]]:n===2?(hik?g(1,2):g(2,1)):[[0,0,1,1]]}
function hucre(W,H){const hik=H>1500,m=60,t=hik?430:236,b=hik?330:146,bw=W-2*m,bh=H-t-b,a=5;
 return duzen(Y.sec.length,hik).map(r=>[m+r[0]*bw+(r[0]>.001?a:0),t+r[1]*bh+(r[1]>.001?a:0),r[2]*bw-(r[0]>.001?a:0)-(r[0]+r[2]<.999?a:0),r[3]*bh-(r[1]>.001?a:0)-(r[1]+r[3]<.999?a:0)])}
function ciz(cv,W,H){const x=cv.getContext("2d"),z=ZEM[Y.zem],hik=H>1500,m=60;cv.width=W;cv.height=H;x.fillStyle=z[1];x.fillRect(0,0,W,H);x.textBaseline="alphabetic";
 x.textAlign="left";x.fillStyle=z[2];x.font=`800 ${hik?170:112}px ${F}`;const by=hik?300:136;x.fillText(String(Y.y),m-6,by);const w=x.measureText(String(Y.y)).width;
 x.font=`700 ${hik?46:36}px ${F}`;if(hik)x.fillText("En sevilen karelerim",m,372,W-2*m);else{x.fillText("En sevilen karelerim",m,196,W-2*m)}
 x.textAlign="right";x.fillStyle=z[3];x.font=`600 ${hik?38:32}px ${F}`;x.fillText("@"+Y.ad,W-m,by,W-2*m-w-30);
 hucre(W,H).forEach(([a,b,g,h],i)=>{const k=Y.sec[i];x.save();x.beginPath();if(x.roundRect)x.roundRect(a,b,g,h,14);else x.rect(a,b,g,h);x.clip();x.fillStyle=z[3];x.fillRect(a,b,g,h);
  if(k&&k.im){x.filter=k.css||"none";const iw=k.im.naturalWidth,ih=k.im.naturalHeight,r=Math.max(g/iw,h/ih);x.drawImage(k.im,a+(g-iw*r)/2,b+(h-ih*r)*.42,iw*r,ih*r)}x.restore()});
 const S3=[[Y.top.p,"paylaşım"],[Y.top.b,"beğeni"],[Y.top.c,"yorum"]].filter(q=>q[0]>0);x.textAlign="left";let px=m;const sy=H-(hik?200:62);
 for(const[n,l]of S3){x.fillStyle=z[2];x.font=`800 ${hik?62:46}px ${F}`;const s=fmt(n);x.fillText(s,px,sy);px+=x.measureText(s).width+12;x.fillStyle=z[3];x.font=`600 ${hik?34:28}px ${F}`;x.fillText(l,px,sy);px+=x.measureText(l).width+(hik?46:34)}
 const ms=hik?2.6:1.9;x.save();x.translate(W-m-24*ms,sy-(hik?48:36));kjMark(x,ms,z[2]);x.restore();return cv}
function topla(){const u=S.uid,y=Y.y,a=new Date(y,0,1).getTime(),b=new Date(y+1,0,1).getTime();const L=[],top={p:0,b:0,c:0};
 for(const p of Object.values(S.posts||{})){if(!p||p.uid!==u||p.bot||p.arch||p.embed||p.at<a||p.at>=b)continue;const m=(S.meta||{})[p.id]||{},lk=Object.values(m.likes||{}).filter(Boolean).length,cm=Object.values(m.comments||{}).filter(Boolean).length;
  top.p++;top.b+=lk;top.c+=cm;const src=p.kind==="photo"?phList(p)[0]:p.kind==="reel"&&!p.kvy?p.poster:"";if(src)L.push({id:p.id,src,css:p.css||"",n:lk*2+cm,lk,cm,at:p.at})}
 L.sort((q,r)=>r.n-q.n||r.at-q.at);return{L,top}}
const resim=k=>k.im?Promise.resolve(k):new Promise(r=>{const i=new Image();if(/^https?:/.test(k.src)&&!k.src.startsWith(location.origin))i.crossOrigin="anonymous";i.onload=()=>{k.im=i;r(k)};i.onerror=()=>{k.bad=1;r(k)};i.src=R(k.src)});
function boya(){const l=$('#overlay [data-layer="yk"]');if(!l||!Y)return;const cv=$("#ykC",l);ciz(cv,1080,1920);$("#ykH",l).innerHTML=hucre(1080,1920).map((h,i)=>`<button type="button" data-yki="${i}" aria-label="${i+1}. fotoğrafı değiştir" style="left:${h[0]/10.8}%;top:${h[1]/19.2}%;width:${h[2]/10.8}%;height:${h[3]/19.2}%"></button>`).join("");
 $$("[data-ykz]",l).forEach(b=>{const o=+b.dataset.ykz===Y.zem;b.classList.toggle("on",o);b.setAttribute("aria-pressed",o)})}
function degis(i){const l=sheet("yks","Fotoğrafı değiştir",`<div class="yk-g">${Y.L.map(k=>{const j=Y.sec.indexOf(k);return`<button type="button" data-yks="${esc(k.id)}" class="${j===i?"on":""}" aria-label="${esc(new Date(k.at).toLocaleDateString("tr-TR",{day:"numeric",month:"long"}))}${j>=0?", resimde var":""}"><img src="${esc(R(k.src))}" alt="" loading="lazy" decoding="async"${k.css?` style="filter:${esc(k.css)}"`:""}><span>${I("heart")}${k.lk}</span>${j>=0?`<i>${j+1}</i>`:""}</button>`}).join("")}</div>`,{tall:Y.L.length>9});
 l.addEventListener("click",async e=>{const b=e.target.closest("[data-yks]");if(!b||!Y)return;const k=Y.L.find(q=>q.id===b.dataset.yks);closeLayer("yks");if(!k)return;await resim(k);if(!Y)return;if(!k.im)return toast("Bu fotoğraf açılamadı.");
  const j=Y.sec.indexOf(k);if(j>=0&&j!==i)Y.sec[j]=Y.sec[i];Y.sec[i]=k;boya()})}
const TEMEL=()=>({filter:0,ar:"1/1",slides:[],fx:"zoom",music:"lofi",text:"",bg:0,options:["",""],mode:"slides"});
async function yap(a){if(!Y||!guard())return;const c=document.createElement("canvas");
 if(a==="hik"){if(!S.admin&&k51Flag("storyOff"))return toast("Yönetici hikâye paylaşımını bir süreliğine kapattı.");ciz(c,1080,1920);closeLayer("yk");S.cmp={...TEMEL(),kind:"story",img:c,src:null,st:[]};return drawComposer()}
 ciz(c,1080,1350);if(a==="akis"){const y=Y.y;closeLayer("yk");S.cmp={...TEMEL(),kind:"photo",ar:"4/5",img:c,src:null,imgs:[{img:c,src:null}],cur:0,caption:`${yilEk(y,"de")} en sevilen karelerim. #yılınkareleri`,loc:""};return drawComposer()}
 if(a==="soh")return fwdSheet({img:encode(c,260000,.86),_yeni:1});
 if(a==="kay")return dlMedia(c.toDataURL("image/jpeg",.92),"foto")}
async function open(yil){if(!S.uid||S.guest)return toast("Bunun için giriş yap.");Y={y:yil,ad:(me()||{}).username||"",zem:0,sec:[],L:[],top:{}};const me0=Y,t=topla();
 if(!t.L.length){Y=null;return toast(`${yil} içinde paylaştığın fotoğraf yok.`)}
 let i=0,iyi=[];const hed=adet(t.L.length);while(iyi.length<hed&&i<t.L.length){const g=t.L.slice(i,i+hed-iyi.length);i+=g.length;iyi.push(...(await Promise.all(g.map(resim))).filter(k=>k.im))}
 if(Y!==me0)return;if(!iyi.length){Y=null;return toast("Fotoğraflar açılamadı, bağlantını kontrol et.")}
 Y.L=t.L.filter(k=>!k.bad);Y.top=t.top;Y.sec=iyi.slice(0,adet(iyi.length));try{await document.fonts.load("800 40px 'Plus Jakarta Sans'","2026")}catch{}if(Y!==me0)return;
 const l=openLayer("yk",`<div class="full yk" role="dialog" aria-label="Yılın kareleri"><div class="hd"><button class="ib plain" data-act="close" aria-label="Kapat">${I("close")}</button><h1>${yilEk(yil,"in")} kareleri</h1></div><div class="body">
 <div class="yk-p"><canvas id="ykC" role="img" aria-label="${yil} içinde en çok beğenilen fotoğrafların"></canvas><div id="ykH"></div></div>
 <div class="yk-a">${Y.L.length>1?`<p class="muted">Değiştirmek istediğin fotoğrafa dokun.</p>`:""}<div class="yk-z" role="group" aria-label="Zemin rengi">${ZEM.map((z,i)=>`<button type="button" data-ykz="${i}" style="--c:${z[1]}" aria-label="${z[0]}"></button>`).join("")}</div>
 <button type="button" class="btn" data-yk="hik">${I("camera")}Hikâyende paylaş</button><div class="yk-b"><button type="button" class="btn ghost" data-yk="akis">${I("image")}<span>Akış</span></button><button type="button" class="btn ghost" data-yk="soh">${I("send")}<span>Sohbet</span></button><button type="button" class="btn ghost" data-yk="kay">${I("dl708")}<span>Kaydet</span></button></div></div></div></div>`,{noScrim:true,onClose:()=>{Y=null}});
 l.addEventListener("click",e=>{const b=e.target.closest("[data-yki],[data-ykz],[data-yk]");if(!b||!Y)return;if(b.dataset.yki){if(Y.L.length>1)degis(+b.dataset.yki)}else if(b.dataset.ykz){Y.zem=+b.dataset.ykz;boya()}else yap(b.dataset.yk).catch(er=>{console.warn("yk",er);toast("Resim hazırlanamadı.")})});boya()}
window.YILKARE={open,get _y(){return Y}}})();
