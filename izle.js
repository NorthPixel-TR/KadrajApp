/* Kadraj Birlikte izle (10.6.0). İlk kullanımda yüklenir (app.js bölge 10600: izLoad). window.IZLE: open(key, izl), sec(key), msg() (sohbet yeniden çizilince), _x (test).
   izl = {id, k: "y" (YouTube video kimliği) | "p" (Klaket, paylaşım kimliği) | "m" (sohbetteki video mesajı), v}; app.js izOk denetler.
   Oturum games/iz-<id> belgesinde (kural değişikliği yok, dinleyici yalnızca pencere açıkken): {iz:1, at, k, v (o an izlenen), s:{p (1 oynuyor), t (saniye), n (sıra), by, at, h},
   on:{uid: son görülme (0 = ayrıldı)}, r:{u, k, n} (uçan tepki)}. s'yi yalnızca bir şey yapan yazar; ötekiler geldiği ana göre konumu hesaplar (iki telefonun saati farklı olabilir).
   Biri katılınca oynatan (yoksa en küçük uid) o anki yeri yeniden yazar (h:1, "durdurdu" yazısı çıkmaz). YouTube kendi düğmeleriyle kullanılır (altyazı, kalite):
   kullanıcının yaptığı durum bildirimlerinden anlaşılır; reklam ve yavaş internet geri kalma sayılır, 3 sn'lik denetimde yetişir. */
(function(){"use strict";
let X=null;
const YT="https://www.youtube-nocookie.com",TAZE=80e3;
const PAUSE=`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>`;
const sure=t=>{t=Math.max(0,Math.floor(+t||0));const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=String(t%60).padStart(2,"0");return h?`${h}:${String(m).padStart(2,"0")}:${s}`:`${m}:${s}`};
const ad=u=>u===S.uid?"Sen":(P(u).name||P(u).username||"Biri").split(" ")[0];
const yol=()=>"games/iz-"+X.id;
const burada=()=>Object.keys(X.on).filter(u=>X.on[u]>0&&(u===S.uid||now()-(X.gor[u]||0)<TAZE)&&P(u));
const bek=()=>{const s=X.s;let t=s.p?s.t+(now()-s.rx)/1000:s.t;const d=X.o&&X.o.dur();return d>1?Math.min(t,d):t};
const el=q=>X.l.querySelector(q);
const yaz=o=>write(()=>DB.merge(yol(),o),{quiet:true});

/* --- oynatıcılar: play, pause, seek(t), cur, dur, oynuyor, bitir --- */
function videoO(src){const v=document.createElement("video");v.playsInline=true;v.setAttribute("webkit-playsinline","");v.preload="auto";v.src=src;let olu=0;el(".izl-v").prepend(v);
 const o={yerel:1,v,play(){const p=v.play();if(p)p.catch(e=>{if(olu||e.name!=="NotAllowedError")return;ortu("Videoya dokun, başlasın",1)})},pause(){v.pause()},seek(t){try{v.currentTime=Math.max(0,t)}catch{}},cur:()=>v.currentTime||0,dur:()=>isFinite(v.duration)?v.duration||0:0,oynuyor:()=>!v.paused&&!v.ended,bitir(){olu=1;v.pause();v.removeAttribute("src");v.load();v.remove()}};
 v.onloadedmetadata=()=>{if(X&&X.o===o){o.hazir=1;ortu("");uygula(1);cubuk()}};v.ontimeupdate=cubuk;v.onplay=v.onpause=cubuk;v.onended=()=>{cubuk()};
 v.onerror=()=>{if(!olu)ortu("Video açılamadı. İnternetini kontrol et.",2)};return o}
function ytO(id,bas){const f=document.createElement("iframe");const tr=isTurkceAlt();let st=-1,t=bas||0,ts=now(),d=0,olu=0,dinle=0,bekle=0;
 f.src=`${YT}/embed/${id}?enablejsapi=1&playsinline=1&rel=0&hl=tr&origin=${encodeURIComponent(location.origin)}${bas>1?"&start="+Math.floor(bas):""}${tr}`;
 f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";f.title="YouTube videosu";el(".izl-v").prepend(f);
 const gonder=o=>{try{f.contentWindow.postMessage(JSON.stringify(o),YT)}catch{}},kom=(func,...args)=>gonder({event:"command",func,args,id:1,channel:"widget"});
 const cur=()=>st===1?t+(now()-ts)/1000:t;
 const o={cur,dur:()=>d,oynuyor:()=>st===1||st===3,durum:()=>st,play(){kom("playVideo");clearTimeout(o.zk);o.zk=setTimeout(()=>{if(!olu&&X&&X.o===o&&X.s.p&&st!==1&&st!==3)yazi("Başlamadıysa videonun oynat düğmesine dokun.")},3000)},pause(){if(st===1||st===3)kom("pauseVideo")},
  seek(x){if(st===-1||st===5){o.git=x;return}kom("seekTo",Math.max(0,x),true);t=x;ts=now()},bitir(){olu=1;clearInterval(dinle);clearTimeout(bekle);clearTimeout(o.zk);removeEventListener("message",al);f.remove()}};
 function durum(y){if(y===st)return;const once=st;st=y;if(!X||X.o!==o||!o.hazir)return;clearTimeout(bekle);
  if(y===1){yazi("");if(o.git!=null){const g=o.git;o.git=null;if(Math.abs(cur()-g)>1.5){sus(1500);kom("seekTo",g,true);t=g;ts=now()}}if(sustu())return;if(!X.s.p)it(1,cur());else if(once===-1||once===5)duzelt(1)}
  else if(y===2)bekle=setTimeout(()=>{if(!olu&&X&&X.o===o&&st===2&&!sustu()&&X.s.p)it(0,t)},380)}
 function al(e){if(olu||e.source!==f.contentWindow||e.origin!==YT)return;let m;try{m=typeof e.data==="string"?JSON.parse(e.data):e.data}catch{return}if(!m||!m.event)return;clearInterval(dinle);dinle=0;
  if(m.event==="onError"||m.info&&m.event==="infoDelivery"&&m.info.errorCode)return hata(+(m.info&&m.info.errorCode||m.info)||0);
  if(!o.hazir&&(m.event==="onReady"||m.event==="initialDelivery"||m.event==="infoDelivery")){o.hazir=1;kom("addEventListener","onStateChange");kom("addEventListener","onError");setTimeout(()=>{if(!olu&&X&&X.o===o){ortu("");uygula(1)}},60)}
  if(m.event==="onStateChange"&&typeof m.info==="number")return durum(m.info);
  const n=m.info;if(!n||typeof n!=="object")return;if(n.duration>0)d=n.duration;if(n.videoData&&n.videoData.title&&X&&X.o===o)baslik(n.videoData.title);
  if(typeof n.currentTime==="number"){const tah=cur(),y=n.currentTime,atla=Math.abs(y-tah)>1.8&&st!==-1&&st!==5;t=y;ts=now();if(atla&&o.hazir&&X&&X.o===o&&!sustu()&&Math.abs(y-bek())>1.8)it(X.s.p,y)}
  if(typeof n.playerState==="number")durum(n.playerState)}
 /* 101/150 hem "sahibi izin vermiyor" hem "robot musun" denetimi için gelir: YouTube'un kendi ekranı doğrusunu yazar, üstünü örtme */
 function hata(k){if(!X||X.o!==o||o.ht)return;o.ht=1;console.warn("izle yt",k);if(k!==100&&X.yd!==id){X.yd=id;ortu("…");setTimeout(()=>{if(X&&X.o===o)kur()},1200);return}/* YouTube bazen boşuna geri çeviriyor, bir kez yeniden denenir */
  ortu("");clearTimeout(o.zk);yazi(k===100?"Bu video kaldırılmış ya da gizli.":"YouTube bu videoyu burada açmadı. Sağ üstteki film simgesinden başka video seçebilirsin.")}
 addEventListener("message",al);f.onload=()=>{clearInterval(dinle);let n=0;const g=()=>{if(++n>40||olu)return clearInterval(dinle);gonder({event:"listening",id:1,channel:"widget"})};g();dinle=setInterval(g,250)};
 return o}
/* Kadraj'da altyazı açıksa YouTube da altyazıyla başlar */
const isTurkceAlt=()=>settings.cc?"&cc_load_policy=1&cc_lang_pref=tr":"";

/* --- eşitleme --- */
const sus=ms=>{X.sus=now()+ms},sustu=()=>now()<X.sus;
function it(p,t,h){const s={p:p?1:0,t:Math.max(0,Math.round(t*100)/100),n:X.s.n+1,by:S.uid,at:now(),h:h?1:0};const e=X.s;X.s={...s,rx:now()};if(!h){soyle(S.uid,e,s);X.son=now()}cubuk();clearTimeout(X.zi);X.zi=setTimeout(()=>{if(X)yaz({s})},h?0:160)}
function uygula(ilk){const o=X&&X.o;if(!o||!o.hazir)return;const t=bek();sus(1600);
 if(X.s.p){if(Math.abs(o.cur()-t)>.7)o.seek(t);if(!o.oynuyor())o.play()}
 else{o.pause();if(Math.abs(o.cur()-t)>.4&&!(ilk&&!o.yerel))o.seek(t)}cubuk()}
function duzelt(hemen){const o=X&&X.o;if(!o||!o.hazir||!X.s.p||sustu()&&!hemen||document.hidden)return;const f=o.cur()-bek();if(o.dur()>1&&bek()>=o.dur()-1)return;
 if(o.oynuyor()&&(o.yerel||o.durum()===1)&&Math.abs(f)>1.5&&(hemen||now()-(X.dz||0)>5000)){X.dz=now();sus(1500);o.seek(bek()+.15)}}
function soyle(u,e,s){const k=u===S.uid?["Başlattın","Durdurdun","Sardın"]:[ad(u)+" başlattı",ad(u)+" durdurdu",ad(u)+" sardı"];
 yazi(!!e.p!==!!s.p?s.p?k[0]:k[1]:Math.abs((e.p?e.t+(now()-e.rx)/1000:e.t)-s.t)>1.5?`${k[2]} · ${sure(s.t)}`:"",1)}
function gelen(d){if(!X||!d)return;const t0=now(),on=d.on||{};let yeni=0;
 for(const u of Object.keys(on)){if(on[u]!==X.on[u]&&on[u]>0){if(u!==S.uid&&!(X.on[u]>0&&t0-(X.gor[u]||0)<TAZE)&&X.acik)yeni=u;X.gor[u]=t0}}
 const cikan=X.acik&&Object.keys(X.on).find(u=>u!==S.uid&&X.on[u]>0&&!(on[u]>0));X.on={...on,[S.uid]:X.on[S.uid]||t0};
 if((d.k!==X.k||d.v!==X.v)&&d.v&&izOk({id:X.id,k:d.k,v:d.v})&&!(X.kv&&X.kv===d.k+d.v)){X.k=d.k;X.v=d.v;X.kv="";X.s={...d.s,rx:t0};yazi((d.s&&d.s.by&&d.s.by!==S.uid?ad(d.s.by):"Biri")+" videoyu değiştirdi",1);kur()}
 else if(d.k===X.k&&d.v===X.v)X.kv="";
 const s=d.s;if(s&&(s.n>X.s.n||s.n===X.s.n&&s.by!==X.s.by&&s.by!==S.uid)&&s.by!==S.uid){const e=X.s;X.s={p:s.p?1:0,t:+s.t||0,n:+s.n||0,by:s.by,at:s.at,rx:t0};if(!s.h)soyle(s.by,e,X.s);uygula()}
 if(yeni){const b=burada().filter(u=>u!==yeni).sort(),l=b.includes(X.s.by)?X.s.by:b[0];yazi(ad(yeni)+" katıldı",1);if(l===S.uid)setTimeout(()=>{if(X)it(X.s.p,X.o&&X.o.hazir&&X.o.oynuyor()?X.o.cur():bek(),1)},250)}
 else if(cikan)yazi(ad(cikan)+" ayrıldı",1);
 const r=d.r;if(r&&r.n&&r.n!==X.rn){if(X.rn!=null&&r.u!==S.uid&&RX[r.k])uc(r.k,r.u);X.rn=r.n}else if(X.rn==null)X.rn=0;
 kisiler()}

/* --- ekran --- */
function ortu(t,dugme){/* dugme: 1 başlat, 2 yeniden dene */const o=el(".izl-o");o.hidden=!t;o.classList.toggle("tk",dugme===1);o.innerHTML=t?(dugme===2?`<div><span>${esc(t)}</span><button type="button" class="btn sec" data-iz="yine">Yeniden dene</button></div>`:dugme?`<button type="button" class="izl-bb" data-iz="baslat">${I("play")}<span>${esc(t)}</span></button>`:t==="…"?`<span class="spin"></span>`:`<span>${esc(t)}</span>`):""}
function yazi(t,g){const e=el(".izl-d");clearTimeout(X.zy);e.textContent=t||"";e.classList.toggle("on",!!t);if(t&&g)X.zy=setTimeout(()=>{if(X){e.textContent="";e.classList.remove("on")}},3500)}
function baslik(t){t=cleanText(String(t||"").replace(/\s+/g," ").trim()).slice(0,120);if(t&&X.t!==t){X.t=t;el("h1").textContent=t}}
function kisiler(){const b=burada(),h=b.join();el(".izl-k").textContent=b.length<2?"Şimdilik yalnızca sen":b.length===2?`${ad(b.find(u=>u!==S.uid))} ile izliyorsun`:`${b.length} kişi izliyor`;if(X.kh===h)return;X.kh=h;el(".izl-a").innerHTML=b.filter(u=>u!==S.uid).slice(0,4).map(u=>`<img src="${esc(P(u).avatar)}" alt="${esc(ad(u))}">`).join("")}
function cubuk(){if(!X||!X.o||!X.o.yerel)return;const o=X.o,d=o.dur(),b=el(".izl-c"),r=b.querySelector("input"),p=b.querySelector("[data-iz=oynat]"),oy=o.oynuyor();if(!X.tut){r.max=d||1;r.value=o.cur()}b.querySelector("small").textContent=`${sure(X.tut?r.value:o.cur())} / ${sure(d)}`;if(p._o!==oy){p._o=oy;p.innerHTML=oy?PAUSE:I("play");p.setAttribute("aria-label",oy?"Durdur":"Oynat")}}
function uc(k,u){if(settings.reduceMotion||matchMedia("(prefers-reduced-motion:reduce)").matches){yazi(`${ad(u)}: ${RX[k].l}`,1);return}const b=document.createElement("span");b.className="izl-u";b.style.left=12+Math.random()*70+"%";b.innerHTML=rxSvg(k)+(u===S.uid?"":`<em>${esc(ad(u))}</em>`);el(".izl-v").appendChild(b);setTimeout(()=>b.remove(),2300)}
async function kur(){const x=X;if(x.o){x.o.bitir();x.o=null}ortu("…");el(".izl-c").hidden=x.k==="y";x.l.classList.toggle("yer",x.k!=="y");x.t="";
 if(x.k==="y"){baslik("YouTube videosu");x.o=ytO(x.v,bek());clearTimeout(x.zg);x.zg=setTimeout(()=>{if(X===x&&x.o&&!x.o.hazir)ortu("YouTube açılmadı. İnternetini kontrol et; okul ağı engelliyor olabilir.",2)},15000);return}
 let ref="",ba="";if(x.k==="p"){let p=postById(x.v);if(!p)p=await DB.get("posts/"+x.v).catch(()=>null);if(p&&!canSee(p))p=null;ref=p&&p.video;ba=p?`${P(p.uid).name||P(p.uid).username} · Klaket`:"";if(p&&p.poster)x.kapak=R(p.poster)}
 else{let m=msgsOf(x.cid).find(m=>m.id===x.v)||await DB.get(`chats/${x.cid}/msgs/${x.v}`).catch(()=>null);if(m&&m.del)m=null;ref=m&&m.video;ba=m?(m.from===S.uid?"Senin videon":ad(m.from)+" adlı kişinin videosu"):""}
 if(X!==x)return;baslik(ba||"Video");if(!ref)return ortu("Bu video artık yok.");const u=String(ref).startsWith("chunk:")?await resolveVideo(ref).catch(()=>null):RV(ref);if(X!==x)return;if(!u)return ortu("Video açılamadı. İnternetini kontrol et.",2);x.o=videoO(u)}
function msg(){if(!X)return;const b=el(".izl-m"),alt=b.scrollHeight-b.scrollTop-b.clientHeight<70,hid=(S.hidden&&S.hidden.msgs)||{},L=msgsOf(X.cid).filter(m=>m&&!m.del&&!m.sys&&!(m.at>now())&&!hid[m.id]&&!blkAny(m.from)).slice(-40);
 const h=L.map((m,i)=>{const o=L[i-1],y=!o||o.from!==m.from,t=m.izl?"Birlikte izlemeye çağırdı":m.text||msgPreview(m);return`<div class="izl-s${m.from===S.uid?" me":""}${y?" y":""}">${y&&m.from!==S.uid?`<b>${esc(ad(m.from))}</b>`:""}<span${m.izl||!m.text?' class="ek"':""}>${lkWrap(t,m.from==="bot:rota"&&!m.izl?md:esc)}</span></div>`}).join("")||`<p class="muted">Yazdıkların sohbete de düşer.</p>`;
 if(b._h!==h){b._h=h;b.innerHTML=h}if(alt||!b._a){b._a=1;b.scrollTop=b.scrollHeight}}

async function open(key,izl){if(!izOk(izl))return toast("Video açılamadı.");if(X)closeLayer("izl");closeLayer("izs");const k=keyInfo(key);if(izl.k==="y"&&isChild(S.uid))return toast("Çocuk Modu'nda YouTube açılmıyor.");
 try{Music.stop()}catch{}document.querySelectorAll("video,audio").forEach(v=>{try{v.pause()}catch{}});
 const l=openLayer("izl",`<div class="izl" role="dialog" aria-modal="true" aria-label="Birlikte izle"><header class="izl-h"><button type="button" class="ib plain" data-act="close" aria-label="Kapat">${I("close")}</button><div><h1></h1><small class="izl-k"></small></div><span class="izl-a"></span><button type="button" class="ib plain" data-iz="degis" aria-label="Başka video">${I("film")}</button></header>
 <div class="izl-v"><div class="izl-o"></div></div><div class="izl-c" hidden><button type="button" class="ib plain" data-iz="oynat" aria-label="Oynat">${I("play")}</button><input type="range" min="0" max="1" step="0.1" value="0" aria-label="Videoda ilerle"><small>0:00</small></div>
 <div class="izl-t"><span class="izl-d" role="status"></span><div>${REACTS.map(([t,a])=>`<button type="button" data-izr="${t}" aria-label="${a} gönder">${rxSvg(t)}</button>`).join("")}</div></div>
 <div class="izl-m"></div><form class="izl-f"><input class="in" maxlength="500" placeholder="Mesaj yaz" aria-label="Mesaj" autocomplete="off" enterkeyhint="send"><button class="ib" aria-label="Gönder">${I("send")}</button></form></div>`,{noScrim:true,onClose:kapat});
 const x=X={id:izl.id,k:izl.k,v:izl.v,key,cid:k.cid,uid:S.uid,l,on:{},gor:{},s:{p:0,t:0,n:0,by:S.uid,at:now(),rx:now()},sus:0,rn:null};
 ortu("…");baslik(izl.k==="y"?"YouTube videosu":"Birlikte izle");msg();kisiler();
 l.addEventListener("click",e=>{const r=e.target.closest("[data-izr]");if(r)return tepki(r.dataset.izr);const b=e.target.closest("[data-iz]");if(b){if(b.dataset.iz==="degis")return sec(key,1);if(b.dataset.iz==="yine")return kur();if(x.o&&x.o.yerel)oynat(b.dataset.iz==="baslat");return}if(x.o&&x.o.yerel&&e.target.closest(".izl-v"))oynat()});
 const oynat=z=>{ortu("");const o=x.o;if(!o.hazir)return;if(z&&x.s.p)return uygula();const bitti=o.dur()>1&&o.cur()>=o.dur()-.3;const p=o.oynuyor()?0:1;if(p&&bitti)o.seek(0);if(p)o.play();else o.pause();it(p,p&&bitti?0:o.cur())};
 const r=el(".izl-c input");r.oninput=()=>{x.tut=1;cubuk()};r.onchange=()=>{x.tut=0;if(!x.o||!x.o.hazir)return;const t=+r.value;x.o.seek(t);it(x.s.p,t)};
 el(".izl-f").onsubmit=async e=>{e.preventDefault();const i=el(".izl-f input"),t=i.value.trim();if(!t||x.gd)return;x.gd=1;i.value="";const ok=await sendMessage(key,{text:t});x.gd=0;if(X!==x)return;if(ok===false||ok===undefined)i.value=i.value||t;const b=el(".izl-m");b._a=0;msg()};
 try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>{if(X!==x)w.release();else x.wl=w}).catch(()=>{})}catch{}
 let d=null,yok=0;try{d=await Promise.race([DB.get(yol()),sleep(7000).then(()=>{throw Error("zaman")})])}catch(e){yok=1}if(X!==x)return;
 if(yok){ortu("Bağlanılamadı. İnternetini kontrol et.");return}const t0=now();x.on[S.uid]=t0;
 if(d&&d.s){if(izOk({id:x.id,k:d.k,v:d.v})&&!(d.k==="y"&&isChild(S.uid))){x.k=d.k;x.v=d.v}const o=Object.entries(d.on||{}).filter(([u,a])=>u!==S.uid&&a>0&&Math.abs(t0-a)<TAZE);for(const[u,a]of o){x.on[u]=a;x.gor[u]=t0}
  const son=Math.max(0,...Object.values(d.on||{}).map(a=>Math.abs(a)));x.s={p:o.length&&d.s.p?1:0,t:+d.s.t||0,n:+d.s.n||0,by:d.s.by,at:d.s.at,rx:t0};if(d.s.p)x.s.t+=Math.min(6*36e5,Math.max(0,((o.length?t0:Math.max(son,d.s.at))-d.s.at)/1000));
  x.rn=d.r&&d.r.n||0;yaz(o.length?{on:{[S.uid]:t0}}:{on:{[S.uid]:t0},s:{p:0,t:Math.round(x.s.t*100)/100,n:++x.s.n,by:S.uid,at:t0,h:1}});if(!o.length)x.s.by=S.uid}
 else{x.s.n=1;yaz({iz:1,at:t0,k:x.k,v:x.v,s:{p:0,t:0,n:1,by:S.uid,at:t0,h:1},on:{[S.uid]:t0}})}
 x.un=DB.watchDoc(yol(),d=>{if(X===x)gelen(d)});x.acik=1;kisiler();kur();
 x.zd=setInterval(()=>duzelt(),3000);x.zn=setInterval(()=>{if(!document.hidden&&X===x){x.on[S.uid]=now();yaz({on:{[S.uid]:now()}})}},30000);x.zk=setInterval(kisiler,10000)}
function kapat(){const x=X;if(!x)return;const son=x.acik&&S.uid===x.uid?{on:{[S.uid]:0}}:null;if(son){if(burada().length<2){const o=x.o;son.s={p:0,t:Math.round((o&&o.hazir&&o.cur()>0?o.cur():bek())*100)/100,n:x.s.n+1,by:S.uid,at:now(),h:1}}yaz(son)}
 for(const z of["zd","zn","zk"])clearInterval(x[z]);for(const z of["zi","zy","zg"])clearTimeout(x[z]);try{x.un&&x.un()}catch{}if(x.o)x.o.bitir();if(x.wl)x.wl.release().catch(()=>{});X=null}
function tepki(k){const t=now();if(!X||t-(X.rt||0)<400||!X.acik)return;X.rt=t;uc(k,S.uid);vib(8);X.rn=t;yaz({r:{u:S.uid,k,n:t}})}

/* --- video seçme --- */
function sec(key,degis){const cid=keyInfo(key).cid,cocuk=isChild(S.uid),V=msgsOf(cid).filter(m=>m.video&&!m.del&&!m.once&&m.id).slice(-6).reverse(),K=allPosts().filter(p=>p.kind==="reel"&&p.video&&!p.kv&&(S.posts[p.id]||/^rv-/.test(p.id))&&canSee(p)&&!capLocked(p)).slice(0,9);
 const kt=(d,im,t)=>`<button type="button" class="izs-k" ${d} aria-label="${esc(t)}">${im?`<img src="${esc(im)}" alt="" loading="lazy">`:""}<i>${I("play")}</i><small>${esc(t)}</small></button>`;
 const l=sheet("izs",degis?"Başka video seç":"Birlikte izle",`<div class="izs">${degis?"":`<p class="muted">Video ikinizde aynı anda oynar; biri durdurunca ötekinde de durur.</p>`}${cocuk?"":`<form><input class="in" inputmode="url" placeholder="YouTube bağlantısını yapıştır" aria-label="YouTube bağlantısı" autocomplete="off"><button class="btn">${degis?"Aç":"Başlat"}</button></form><a class="izs-y" href="https://m.youtube.com/" target="_blank" rel="noopener noreferrer">Bağlantın yoksa YouTube'u aç, videoda Paylaş › Bağlantıyı kopyala</a>`}
 ${V.length?`<h5>Bu sohbetteki videolar</h5><div class="izs-g">${V.map(m=>kt(`data-izm="${esc(m.id)}"`,m.poster||"",m.from===S.uid?"Senin videon":ad(m.from))).join("")}</div>`:""}${K.length?`<h5>Klaketler</h5><div class="izs-g">${K.map(p=>kt(`data-izp="${esc(p.id)}"`,p.poster?R(p.poster):"","@"+P(p.uid).username)).join("")}</div>`:""}</div>`);
 const git=(k,v)=>{closeLayer("izs");if(!degis||!X)return izBasla(key,k,v);if(X.k===k&&X.v===v)return;X.k=k;X.v=v;X.kv=k+v;clearTimeout(X.zi);X.s={p:0,t:0,n:X.s.n+1,by:S.uid,at:now(),h:0};yaz({k,v,s:{...X.s}});X.s.rx=now();kur()};
 const f=l.querySelector("form");if(f)f.onsubmit=e=>{e.preventDefault();const v=ytId(f.querySelector("input").value);if(!v)return toast("Bu bir YouTube video bağlantısı değil.");git("y",v)};
 l.addEventListener("click",e=>{const m=e.target.closest("[data-izm]"),p=e.target.closest("[data-izp]");if(m)git("m",m.dataset.izm);else if(p)git("p",p.dataset.izp)})}
window.IZLE={open,sec,msg,get _x(){return X},_bek:()=>bek()};
})();
