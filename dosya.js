/* Kadraj: sohbette dosya gönderme ve açma (9.9.3). app.js'teki dosyaLoad ilk kullanımda yükler: window.DOSYA {send(key,files), open(d,m), save(d)}.
   Mesajdaki dos = {n ad, s bayt, e uzantı, id, k anahtar, c parça sayısı, p sayfa, im küçük resim}. Dosya 900 KB'lik parçalara bölünüp her parça AES-GCM ile
   şifrelenir (iv 12 + veri) ve vchunks/<id>-<i>'ye konur; anahtar yalnızca mesajdadır, vchunks'ı gören biri dosyayı açamaz.
   PDF: pdf/pdf.js + pdf/worker.js (Mozilla pdf.js 4.10.38, Apache 2.0), ilk PDF'te iner. Yazı ve resim de içeride açılır, ötekiler yalnızca indirilir. */
(function(){"use strict";
const CH=9e5,MAX=8*1024*1024,N=5,KOTU=/^(exe|msi|bat|cmd|com|scr|pif|vbs|vbe|js|jse|wsf|ps1|jar|apk|xapk|lnk|reg|hta|html?|xhtml|svg|dll|sh|app|dmg|iso)$/;
const RES=/^(jpe?g|png|webp|gif)$/,YAZI=/^(txt|csv|md|log|json|srt)$/,MIME={pdf:"application/pdf",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif"};
const C=new Map();/* açılan dosyalar bellekte: id → Blob, en çok 5 */
const keep=(id,b)=>{C.delete(id);C.set(id,b);if(C.size>5)C.delete(C.keys().next().value)};
const temiz=n=>String(n||"").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,"").replace(/[\\/:*?"<>|]/g,"-").replace(/\s+/g," ").trim();
function ad(n){n=temiz(n)||"dosya";const m=n.match(/^(.*)\.([^.]{1,8})$/),e=m?m[2].toLowerCase():"";let g=m?m[1]:n;if(isChild(S.uid))g=cleanText(g);return{n:(g.slice(0,90).trim()||"dosya")+(e?"."+e:""),e}}
let pdfP=null;function pdf(){return pdfP||(pdfP=import("./pdf/pdf.js?v=4").then(L=>{L.GlobalWorkerOptions.workerSrc=new URL("pdf/worker.js?v=4",document.baseURI).href;return L}).catch(e=>{pdfP=null;throw e}))}
async function pdfOpen(b,onPass){const L=await pdf(),t=L.getDocument({data:new Uint8Array(await b.arrayBuffer()),isEvalSupported:false,enableXfa:false,standardFontDataUrl:new URL("pdf/fonts/",document.baseURI).href});if(onPass)t.onPassword=onPass;t.promise.catch(()=>{});return t}
const cv=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
/* mesajdaki küçük resim: PDF'in ilk sayfasının üstü ya da fotoğraf (en çok ~30 KB) */
async function onizle(b,e){const o={p:0,im:""};const jpg=c=>{let u="";for(const q of[.72,.55,.4]){u=c.toDataURL("image/jpeg",q);if(u.length<32e3)return u}return u.length<6e4?u:""};
 if(e==="pdf"){const t=await pdfOpen(b);const to=setTimeout(()=>t.destroy(),9000);try{const d=await t.promise;o.p=d.numPages;const pg=await d.getPage(1),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:440/v0.width}),c=cv(440,Math.min(v.height,250)),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;o.im=jpg(c)}finally{clearTimeout(to);t.destroy()}}
 else if(RES.test(e)){const u=URL.createObjectURL(b);try{const i=await loadImg(u),w=i.naturalWidth,h=i.naturalHeight,c=cv(440,250),s=Math.max(440/w,250/h),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,440,250);x.drawImage(i,(440-w*s)/2,(250-h*s)/2,w*s,h*s);o.im=jpg(c)}finally{URL.revokeObjectURL(u)}}
 return o}
async function yukle(f,q,prog,stop){const u8=new Uint8Array(await f.arrayBuffer()),n=Math.max(1,Math.ceil(u8.length/CH)),id="f"+hdB64(crypto.getRandomValues(new Uint8Array(12))),k=crypto.getRandomValues(new Uint8Array(16)),K=await hdKey(k,"encrypt");let i=0;
 try{for(;i<n;i++){if(stop())throw Error("iptal");prog(i/n);const iv=crypto.getRandomValues(new Uint8Array(12)),e=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},K,u8.subarray(i*CH,(i+1)*CH))),o=new Uint8Array(12+e.length);o.set(iv);o.set(e,12);
   let d;if(S.mode==="cloud"&&FB&&FB.F)d={b:FB.F.Bytes.fromUint8Array(o)};else{let s="";for(let j=0;j<o.length;j+=8192)s+=String.fromCharCode(...o.subarray(j,j+8192));d={d:btoa(s)}}
   await Promise.race([DB.set(`vchunks/${id}-${i}`,d),new Promise((_,r)=>setTimeout(()=>r(Error("süre")),6e4))])}if(stop())throw Error("iptal");prog(1)}
 catch(e){for(let j=0;j<=Math.min(i,n-1);j++)DB.del(`vchunks/${id}-${j}`).catch(()=>{});throw e}
 keep(id,f);return{n:q.n,s:u8.length,e:q.e,id,k:hdB64(k),c:n,...(q.p?{p:q.p}:{}),...(q.im?{im:q.im}:{})}}
async function getir(d,prog){if(C.has(d.id))return C.get(d.id);const K=await hdKey(hdU8(d.k),"decrypt"),P=Array(d.c);let nx=0,done=0;
 const w=async()=>{while(nx<d.c){const i=nx++,x=await Promise.race([DB.get(`vchunks/${d.id}-${i}`),new Promise((_,r)=>setTimeout(()=>r(Error("süre")),45e3))]);if(!x)throw Error("yok");const u=x.b&&x.b.toUint8Array?x.b.toUint8Array():hdU8(x.d||"");P[i]=await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},K,u.slice(12));prog&&prog(++done/d.c)}};
 await Promise.all([w(),w(),w()]);const b=new Blob(P,{type:MIME[d.e]||"application/octet-stream"});keep(d.id,b);return b}

/* ---- gönderme penceresi: liste, isteğe bağlı mesaj, ilerleme ---- */
async function send(key,files,yazi=""){const L=[];let son="";for(const f of files.slice(0,N)){const q=ad(f.name);if(KOTU.test(q.e)){son=`Güvenlik için .${q.e} dosyası gönderilemiyor.`;continue}if(!f.size){son="Bu dosya boş.";continue}if(f.size>MAX){son=`${q.n} çok büyük. En çok 8 MB gönderebilirsin.`;continue}L.push({f,...q,im:"",p:0,st:""})}
 if(files.length>N)son=`Bir seferde en çok ${N} dosya gönderebilirsin.`;if(son)toast(son);if(!L.length)return;
 let busy=false,stop=false;const reply=S.replyTo&&S.route.name==="chat"&&S.route.params.key===key?S.replyTo:null;
 const l=sheet("dosg",L.length>1?"Dosya gönder":"Dosya gönder",`<div class="dsg"><div class="dsg-l" id="dsgL"></div><textarea class="in" id="dsgT" rows="1" maxlength="500" placeholder="Mesaj ekle (isteğe bağlı)"></textarea><button type="button" class="btn block" id="dsgG">Gönder</button></div>`,{onClose:()=>{stop=true}});
 const G=$("#dsgG",l),T=$("#dsgT",l);if(yazi.length<=500)T.value=yazi;else capBack(key,yazi);/* Paylaş menüsünden dosyayla gelen yazı */const row=q=>`<div class="dsg-r${q.st==="ok"?" ok":""}">${q.im?`<img src="${esc(q.im)}" alt="">`:dsIc(q.e)}<span class="t"><b>${esc(q.n)}</b><small>${q.st==="ok"?"Gönderildi":q.st==="hata"?"Gönderilemedi, yeniden dene":esc(dsAlt({e:q.e,s:q.f.size,p:q.p}))}</small>${typeof q.st==="number"?`<i class="dsg-p"><u style="width:${Math.max(4,Math.round(q.st*100))}%"></u></i>`:""}</span>${busy||q.st==="ok"?"":`<button type="button" class="ib plain" data-dsx aria-label="Çıkar">${I("close")}</button>`}</div>`;
 const draw=()=>{const b=$("#dsgL",l);if(!l.isConnected||!b)return;b.innerHTML=L.map(row).join("");$$(".dsg-r",b).forEach((r,i)=>{const x=$("[data-dsx]",r);if(x)x.onclick=()=>{L.splice(i,1);if(!L.length)return closeLayer("dosg");draw()}});G.disabled=busy;const k=L.filter(q=>q.st!=="ok").length;G.textContent=busy?"Gönderiliyor…":k>1?`${k} dosyayı gönder`:"Gönder"};
 draw();for(const q of L)onizle(q.f,q.e).then(o=>{Object.assign(q,o);draw()}).catch(e=>console.warn("dosya önizleme",e));
 G.onclick=async()=>{if(busy||!kvCanSend(key))return;if(!navigator.onLine)return toast("Dosya göndermek için internet gerekiyor.");busy=true;T.readOnly=true;let ilk=!L.some(q=>q.st==="ok"),hata=0;/* yeniden denemede yazı ikinci kez gitmesin */
  for(const q of L.slice()){if(q.st==="ok"){ilk=false;continue}if(stop)break;try{q.st=0;draw();const dos=await yukle(q.f,q,v=>{q.st=v;draw()},()=>stop);if(stop){sil(dos);break}
    const r=await sendMessage(key,{text:ilk?T.value.trim():"",dos,...(ilk&&reply?{reply}:{})});if(r!==true){sil(dos);throw Error("mesaj")}if(ilk&&reply&&S.replyTo===reply){S.replyTo=null;drawReply()}ilk=false;q.st="ok";draw()}
   catch(e){if(stop)break;console.warn("dosya",e);q.st="hata";hata++;draw()}}
  busy=false;T.readOnly=false;if(stop)return;if(hata){draw();toast("Dosya gönderilemedi. İnternetini kontrol edip yeniden dene.")}else closeLayer("dosg")}}
const sil=d=>{for(let i=0;i<d.c;i++)DB.del(`vchunks/${d.id}-${i}`).catch(()=>{})};

/* ---- indirme ---- */
async function save(d,b){const ap=!!kgal();if(ap&&!tkVar())return toast("Bunun için Kadraj uygulamasını güncellemen gerekiyor.");
 try{if(!b){toast("İndiriliyor…");b=await getir(d)}if(ap)return tkBitti(await tkKaydet(new Blob([b],{type:MIME[d.e]||""}),temiz(d.n)||"dosya"));const u=URL.createObjectURL(new Blob([b],{type:MIME[d.e]||"application/octet-stream"})),a=document.createElement("a");a.href=u;a.download=temiz(d.n)||"dosya";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast("Dosya indirildi")}catch(e){console.warn("dosya",e);toast(e.message==="yok"?"Bu dosya artık yok.":tkHata(e)||"İndirilemedi. İnternetini kontrol edip yeniden dene.")}}

/* ---- görüntüleyici ---- */
function open(d,m){if(!d||$('#overlay [data-layer="dosv"]'))return;let bit=false,task=null,io=null,url="",blob=null;const app=!!kgal()&&!tkVar();
 const l=openLayer("dosv",`<div class="full dsv" role="dialog" aria-label="${esc(d.n)}"><div class="hd"><button class="ib plain" data-act="close" aria-label="Kapat">${I("back")}</button><div class="dsv-n"><b>${esc(d.n)}</b><small>${esc(dsAlt(d))}</small></div>${m&&fwdPay(m)?`<button class="ib plain" id="dsvF" aria-label="İlet">${I("send")}</button>`:""}${app?"":`<button class="ib plain" id="dsvS" aria-label="İndir">${I("dl708")}</button>`}</div><div class="dsv-b" id="dsvB" tabindex="0"></div><span class="dsv-c" id="dsvC" hidden></span></div>`,{noScrim:true,onClose:()=>{bit=true;if(io)io.disconnect();if(task)task.destroy();if(url)URL.revokeObjectURL(url)}});
 const B=$("#dsvB",l),K=$("#dsvC",l),F=$("#dsvF",l),SV=$("#dsvS",l);if(F)F.onclick=()=>fwdSheet(m);if(SV)SV.onclick=()=>save(d,blob);
 const durum=(t,s,b,fn)=>{B.innerHTML=`<div class="dsv-e">${dsIc(d.e)}<b>${esc(t)}</b>${s?`<p>${esc(s)}</p>`:""}${b?`<button type="button" class="btn sm">${esc(b)}</button>`:""}</div>`;if(b)$(".btn",B).onclick=fn};
 const basla=async()=>{B.innerHTML=`<div class="dsv-e">${dsIc(d.e)}<b>Açılıyor…</b><i class="dsg-p"><u style="width:4%"></u></i></div>`;
  try{blob=await getir(d,v=>{const u=$(".dsg-p u",B);if(u)u.style.width=Math.round(v*100)+"%"})}catch(e){if(bit)return;console.warn("dosya",e);return e.message==="yok"&&navigator.onLine?durum("Bu dosya artık yok","Gönderen mesajı silmiş olabilir."):durum("Dosya açılamadı",navigator.onLine?"Bağlantı yavaş olabilir.":"İnternet yok.","Yeniden dene",basla)}
  if(bit)return;try{if(d.e==="pdf")await pdfCiz();else if(RES.test(d.e))await resim();else if(YAZI.test(d.e))await yazi();else durum("Bu tür Kadraj'da açılmıyor",app?"Kadraj'ı tarayıcıda açıp oradan indirebilirsin.":"İndirip kendi uygulamasında açabilirsin.",app?"":"İndir",()=>save(d,blob))}
  catch(e){if(bit)return;console.warn("dosya",e);durum("Dosya açılamadı","Bozuk ya da desteklenmeyen bir dosya olabilir.",app?"":"İndir",()=>save(d,blob))}};
 async function yazi(){const u=new Uint8Array(await blob.arrayBuffer());let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(u)}catch{t=new TextDecoder("windows-1254").decode(u)}const k=t.length>3e5;const p=document.createElement("pre");p.className="dsv-x";p.textContent=k?t.slice(0,3e5)+"\n\n… (devamı için dosyayı indir)":t;B.replaceChildren(p)}
 async function resim(){url=URL.createObjectURL(blob);const i=await loadImg(url);if(bit)return;const p=sayfa(i.naturalWidth,i.naturalHeight);i.alt=d.n;p.appendChild(i);B.replaceChildren(kap(p));yakin(()=>{})}
 const sayfa=(w,h)=>{const p=document.createElement("div");p.className="dsv-p";p.style.aspectRatio=w+"/"+h;return p},kap=(...p)=>{const k=document.createElement("div");k.className="dsv-k";k.append(...p);return k};
 let z=1;
 /* yakınlaştırma: iki parmak, çift dokunma, Ctrl+tekerlek; sayfaların genişliği büyür, parmakların altındaki yer sabit kalır */
 function yakin(son){const k=B.firstElementChild,koy=(v,x,y)=>{v=Math.min(5,Math.max(1,v));if(Math.abs(v-z)<.003)return;const r=B.getBoundingClientRect(),q=v/z,cx=x-r.left,cy=y-r.top,sl=B.scrollLeft,st=B.scrollTop;z=v;k.style.width=z*100+"%";B.scrollLeft=(sl+cx)*q-cx;B.scrollTop=(st+cy)*q-cy};
  let p=null,t0=0,tx=0,ty=0,kay=false;const uz=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),dur=()=>{clearTimeout(yakin.t);yakin.t=setTimeout(son,140)};
  B.ontouchstart=e=>{if(e.touches.length===2){p={d:uz(e.touches),z};kay=true}else{kay=false;tx=e.touches[0].clientX;ty=e.touches[0].clientY}};
  B.ontouchmove=e=>{if(p&&e.touches.length===2){e.preventDefault();const t=e.touches;koy(p.z*uz(t)/p.d,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)}else if(Math.hypot(e.touches[0].clientX-tx,e.touches[0].clientY-ty)>10)kay=true};
  B.ontouchend=e=>{if(p&&e.touches.length<2){p=null;dur();return}if(kay||e.touches.length)return;const n=performance.now(),c=e.changedTouches[0];if(n-t0<300){e.preventDefault();t0=0;koy(z>1.2?1:2.2,c.clientX,c.clientY);dur()}else t0=n};B.ontouchcancel=()=>{p=null;dur()};
  B.ondblclick=e=>{koy(z>1.2?1:2.2,e.clientX,e.clientY);dur()};B.addEventListener("wheel",e=>{if(!e.ctrlKey)return;e.preventDefault();koy(z*Math.exp(-e.deltaY/300),e.clientX,e.clientY);dur()},{passive:false});B.focus({preventScroll:true})}
 async function pdfCiz(){let sifre=false;task=await pdfOpen(blob,(cb,neden)=>{if(bit)return;sifre=true;B.innerHTML=`<form class="dsv-e">${dsIc(d.e)}<b>Bu PDF şifreli</b><p>${neden===2?"Şifre yanlış, yeniden dene.":"Açmak için şifresini yaz."}</p><input class="in" type="password" autocomplete="off" aria-label="PDF şifresi"><button class="btn sm">Aç</button></form>`;const f=$("form",B),i=$("input",B);i.focus();f.onsubmit=e=>{e.preventDefault();if(i.value)cb(i.value)}});
  if(bit)return task.destroy();const D=await task.promise;if(bit)return;const n=D.numPages,P=[],v0=(await D.getPage(1)).getViewport({scale:1});if(bit)return;
  for(let i=0;i<n;i++){const e=sayfa(v0.width,v0.height);e.dataset.p=i+1;P.push({e,c:null,w:0,run:null,on:false,no:0})}B.replaceChildren(kap(...P.map(x=>x.e)));
  const ciz=async(x,i)=>{const no=++x.no;if(x.run){x.run.cancel();x.run=null}if(!x.on||bit)return;try{const pg=await D.getPage(i+1);if(no!==x.no||bit)return;const v=pg.getViewport({scale:1});x.e.style.aspectRatio=v.width+"/"+v.height;const en=x.e.clientWidth*Math.min(3,window.devicePixelRatio||1),s=Math.min(en/v.width,Math.sqrt(9e6/(v.width*v.height)));
    if(x.c&&Math.abs(x.w-s)<.02)return;const vp=pg.getViewport({scale:s}),c=cv(vp.width,vp.height);x.run=pg.render({canvasContext:c.getContext("2d",{alpha:false}),viewport:vp});await x.run.promise;x.run=null;if(no!==x.no||!x.on)return;if(x.c)x.c.width=0;x.c=c;x.w=s;x.e.replaceChildren(c)}
   catch(e){if(e&&e.name==="RenderingCancelledException")return;if(!bit&&no===x.no&&!x.c){console.warn("pdf",e);x.e.textContent="Bu sayfa çizilemedi"}}};
  io=new IntersectionObserver(L=>{for(const o of L){const i=+o.target.dataset.p-1,x=P[i];if(o.isIntersecting===x.on)continue;x.on=o.isIntersecting;if(x.on)ciz(x,i);else{x.no++;if(x.run){x.run.cancel();x.run=null}if(x.c){x.c.width=0;x.c=null;x.e.replaceChildren()}}}},{root:B,rootMargin:"120% 0px"});P.forEach(x=>io.observe(x.e));
  if(n>1){let r=0;const say=()=>{r=0;const o=B.getBoundingClientRect().top+B.clientHeight/2;let a=0,b=n-1;while(a<b){const c=a+b>>1;P[c].e.getBoundingClientRect().bottom<o?a=c+1:b=c}K.textContent=`${a+1} / ${n}`;K.hidden=false};B.onscroll=()=>{if(!r)r=requestAnimationFrame(say)};requestAnimationFrame(say)}
  const yeni=()=>P.forEach((x,i)=>x.on&&ciz(x,i));yakin(yeni);const ro=new ResizeObserver(()=>{clearTimeout(ro.t);ro.t=setTimeout(yeni,160)});ro.observe(B)}
 basla()}
window.DOSYA={send,open,save,_t:{ad,C,MAX}}})();
