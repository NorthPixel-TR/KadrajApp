/* Kadraj maç izleyici (10.4.0). Sohbette, Akış'ta ya da satranç sayfasında "Maçı izle"ye dokununca yüklenir (app.js bölge 10400: macLoad/macPlay).
   window.MAC.open(mac): mac = {w,b (adlar), r ("1-0"|"0-1"|"1/2"), y (bitiş nedeni), m ("e2e4 e7e5 …"), n (not, isteğe bağlı)}; app.js macOk denetler.
   Taşlar kimlikle izlenir (ids): her hamleden sonraki dizilim baştan hesaplanır, çizimde yalnızca yerler değişir; ileri, geri ve çubukla atlama aynı yoldan geçer.
   Rozetler (10.4.22): izlerken Stockfish hamleleri arkada puanlar (app.js rvEval/rvClassify, oyun incelemesiyle aynı karar ve önbellek; rozBasla/rozKare).
   Oyun incelemesi "Kapalı"yken, Lichess maçı sürerken ve veri tasarrufunda satranç dışındayken (Stockfish ~7 MB) yok. Firebase'e dokunmaz. */
(function(){"use strict";
let L=null,G=null,T=0;
const DBL=d=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const PAUSE=DBL("M8 5v14M16 5v14");
const CSS=`.mcv{position:absolute;inset:0;background:#302e2b;color:#fff;pointer-events:auto;display:flex;flex-direction:column;align-items:center;overflow-y:auto;padding-block:env(safe-area-inset-top,0px) max(12px,env(safe-area-inset-bottom,0px));animation:up .22s ease;user-select:none;-webkit-user-select:none}
.mcv>*{width:100%;max-width:var(--mb);flex:none}.mcv-h{display:flex;align-items:center;gap:8px;padding:10px 0;margin-top:auto}.mcv-h h1{margin:0;flex:1;min-width:0;font-size:1.05rem;font-weight:800;color:#fff}
.mcv-h button,.mcv-c button{border:0;background:#454341;color:#fff;display:grid;place-items:center;cursor:pointer}.mcv-h button{width:42px;height:42px;border-radius:50%;flex:none}.mcv button svg{width:21px;height:21px}
.mcv-p{display:flex;align-items:center;gap:9px;padding:8px 2px;font-weight:700;font-size:.98rem;color:#fff}.mcv-p i{width:15px;height:15px;border-radius:4px;flex:none;box-shadow:0 0 0 1px #8b8987}.mcv-p span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mcv-p b{margin-left:auto;font-size:1.05rem;color:#fff;flex:none}
.mcv-b{position:relative;height:var(--mb);border-radius:5px;overflow:hidden}.mcv-q{position:absolute;inset:0;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr)}.mcv-q u{display:block}
.mcv-q u.o{box-shadow:inset 0 0 0 100px rgba(255,235,59,.45)}.mcv-q u.k{box-shadow:inset 0 0 0 100px rgba(226,62,60,.72)}
.mcv-b img{position:absolute;left:0;top:0;width:12.5%;height:12.5%;transition:transform .24s ease,opacity .16s;pointer-events:none}.mcv-b img.g{opacity:0}.mcv-b.nt img{transition:none}
.mcv-rz{position:absolute;left:0;top:0;width:12.5%;height:12.5%;pointer-events:none;z-index:3}.mcv-rz b{position:absolute;top:-12%;right:-12%;width:48%;height:48%;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}.mcv-rz.ex b{right:2%}.mcv-rz.ey b{top:2%}.mcv-rz.rzp b{animation:rvPop .4s cubic-bezier(.3,1.6,.5,1) both}
.mcv-s .hr{display:inline-flex;align-items:center;gap:7px}.mcv-s .hr .rvi{width:21px;height:21px;flex:none}.mcv-p em{flex:none;font:700 .8rem/1 var(--f-body);color:#fff;background:#454341;border-radius:7px;padding:5px 7px}
.mcv-s{min-height:3.4em;padding:12px 0 6px;text-align:center;font-size:1rem;line-height:1.35;color:#fff}.mcv-s small{display:block;color:#c3c1bf;font-size:.86rem;font-weight:400}
.mcv-r{padding:4px 0 10px}.mcv-r input{width:100%;height:28px;accent-color:#81b64c;margin:0;display:block}
.mcv-c{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.mcv-c button{height:48px;border-radius:12px;font-size:1rem;font-weight:800}.mcv-c .pl{background:#81b64c;color:#fff}.mcv-c button:disabled{opacity:.4}
.mcv-a{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding-top:8px;margin-bottom:auto}.mcv-a button{min-height:46px;border:0;border-radius:12px;background:#454341;color:#fff;font-weight:700;font-size:.92rem;display:flex;align-items:center;justify-content:center;gap:7px;padding:6px 8px;cursor:pointer}.mcv-a svg{width:18px!important;height:18px!important;flex:none}
.mcv-v{position:absolute;inset:0;max-width:none;z-index:9;background:rgba(20,19,18,.82);display:grid;place-items:center;padding:20px}.mcv-v[hidden]{display:none}.mcv-vk{width:min(100%,23rem);max-height:100%;overflow:auto;background:#3a3835;border-radius:16px;padding:18px;display:grid;gap:12px;text-align:center;color:#fff}.mcv-vk b{font-size:1.08rem}.mcv-vk small{color:#c3c1bf;font-size:.88rem;line-height:1.4}.mcv-vk progress{width:100%;height:9px;accent-color:#81b64c}.mcv-vk video{width:100%;max-height:min(46vh,26rem);border-radius:10px;background:#000;display:block}
.mcv-vk .bt{display:grid;gap:8px}.mcv-vk .bt button{min-height:46px;border:0;border-radius:12px;background:#524f4b;color:#fff;font-weight:700;font-size:.96rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}.mcv-vk .bt .an{background:#81b64c}.mcv-vk .bt svg{width:19px;height:19px}
@media (max-height:500px) and (orientation:landscape){.mcv{display:grid;grid-template-columns:var(--mb) minmax(0,22rem);column-gap:18px;justify-content:center;align-content:center;padding:6px 12px}.mcv>*{grid-column:2;max-width:none}.mcv-b{grid-column:1;grid-row:1/9}.mcv-h{margin:0;padding:0 0 4px}.mcv-p{padding:3px 2px}.mcv-s{padding:4px 0;min-height:2.8em}.mcv-c button{height:40px}.mcv-a{margin:0}.mcv-v{grid-column:1/-1}.mcv-vk video{max-height:34vh}}
@media (prefers-reduced-motion:reduce){.mcv,.mcv-b img,.mcv-rz b{animation:none;transition:none}}`;
/* her yarım hamleden sonraki dizilim: P[i] = Map(kimlik → [taş, kare]) */
function kur(mac){const g=CC.fromFen(CC.START),ids=Array(64).fill(-1),P=[],K=[],R={st:"",n:0,f:[CC.toFen(g)],k:[CC.toFen(g,true)],sd:[g.turn],res:[]},V=[];let n=0;for(let s=0;s<64;s++)if(g.b[s])ids[s]=n++;
 const al=()=>{const o=new Map();for(let s=0;s<64;s++)if(g.b[s])o.set(ids[s],[g.b[s],s]);return o};P.push(al());K.push(null);
 for(const u of mac.m.split(" ")){const m=CC.fromUci(g,u);if(!m)break;const san=CC.san(g,m),no=g.turn?"… ":". ",eski=g.b.slice();CC.make(g,m);
  for(let s=0;s<64;s++)if(!g.b[s]&&s!==m.f&&eski[s]&&(eski[s]&7)===1)ids[s]=-1;/* geçerken alınan piyon */
  ids[m.t]=ids[m.f];ids[m.f]=-1;if((m.p&7)===6&&Math.abs(m.t-m.f)===2){const r=m.t>m.f?m.f+3:m.f-4,d=m.t>m.f?m.f+1:m.f-1;ids[d]=ids[r];ids[r]=-1}
  V.push({u,san,m});R.f.push(CC.toFen(g));R.k.push(CC.toFen(g,true));R.sd.push(g.turn);R.n=V.length;P.push(al());K.push({f:m.f,t:m.t,c:!!m.c,s:Math.ceil((P.length-1)/2)+no+san,ch:CC.inCheck(g)?g.b.findIndex(p=>p&&(p&7)===6&&!!(p&8)===!!g.turn):-1})}
 return{P,K,n,R,V}}
const yer=s=>{let r=s>>3,f=s&7;if(G.flip){r=7-r;f=7-f}return`translate(${f*100}%,${r*100}%)`};
const son=()=>G.K.length-1;
/* --- rozetler --- */
const li=()=>{const g=window.LICHESS&&LICHESS._g&&LICHESS._g();return!!((g&&g.st==="started")||(CH&&CH.li&&!CH.over))};
const rozVar=()=>rvMode()!=="off"&&!li()&&!(settings.dataSaver&&!RVS.sf&&!(G&&G.zor)&&!/^chess/.test((S.route||{}).name||""));
function rozSay(o){for(let i=0;i<o.R.n;i++){const r=o.R.res[i];if(r&&r.fin)continue;try{o.R.res[i]=rvClassify(o.R,i,o.V)||undefined}catch(e){console.warn("mac",e)}}}
const rozBit=o=>{for(let i=0;i<o.R.n;i++)if(!o.R.res[i])return false;return true};
/* önce ekrandaki hamleden ileriye, sonra kalanlar; gizliyken ve kapanınca durur */
async function rozBasla(o){if(!rozVar()){Promise.resolve().then(()=>{o.is=null});return}RVS.iz=o;rozSay(o);if(G===o)rozCiz();const bek=ms=>new Promise(r=>setTimeout(r,ms));await bek(350);
 while(G===o&&L&&rozVar()){if(document.hidden||RVS.busy){await bek(150);continue}
  let i=-1;const n=o.R.n,ilk=Math.max(0,o.i-1);for(let j=0;j<n;j++){const q=(ilk+j)%n;if(RVS.cache.has(o.R.k[q])||rvIsBook(o.R,q)||o.yok&&o.yok.has(q))continue;i=q;break}
  if(i<0)break;RVS.busy=true;let d=null;try{d=await rvEval(o.R.f[i],o.R.k[i])}catch(e){console.warn("mac",e)}finally{RVS.busy=false}
  if(!d)(o.yok=o.yok||new Set()).add(i);if(G!==o||!L)break;rozSay(o);rozCiz();await bek(20)}
 if(RVS.iz===o)rozBirak()}
function rozBirak(){RVS.iz=null;if(rvActive())rvKick();else if(RVS.sf&&!/^chess/.test((S.route||{}).name||"")){const f=RVS.stop;if(f)f();else try{RVS.sf.terminate()}catch{}RVS.sf=null}}
/* ekrandaki hamlenin rozeti, yazısı ve (hepsi bitince) doğruluk yüzdeleri */
function rozCiz(){if(!L||!G)return;const r=G.i&&rozVar()?G.R.res[G.i-1]:null,e=L.querySelector(".mcv-rz"),y=L.querySelector(".mcv-s .hr"),k=G.K[G.i],id=r?G.i+r.c+(G.flip?1:0):"";
 if(e.dataset.k!==id){e.dataset.k=id;let x=0,q=0;if(r){x=k.t&7;q=k.t>>3;if(G.flip){x=7-x;q=7-q}e.style.transform=yer(k.t)}e.className="mcv-rz"+(r?" rzp":"")+(x===7?" ex":"")+(q===0?" ey":"");e.innerHTML=r?`<b>${rvIcon(r.c)}</b>`:""}
 if(y){const h=r?rvIcon(r.c)+`<span>${esc(k.s)} · ${RVC[r.c][0]}</span>`:esc(k.s);if(y._h!==h){y._h=h;y.innerHTML=h}}
 if(rozVar()&&rozBit(G)){const st=rvStats(G.R).st;for(const m of L.querySelectorAll("[data-mcd]")){const a=st[m.dataset.mcd==="w"?0:8].acc;m.hidden=a==null;m.textContent="%"+rvPct(a)}}}
function bitis(){const m=G.mac,w=m.r==="1/2"?"Berabere":(m.r==="1-0"?m.w:m.b)+" kazandı",y=REASON[m.y]||"";return`${w}<small>${esc(y)}${m.n?(y?" · ":"")+esc(m.n):""}</small>`}
function ciz(anlik){const b=L.querySelector(".mcv-b"),o=G.P[G.i],k=G.K[G.i];b.classList.toggle("nt",!!anlik);
 for(let id=0;id<G.n;id++){const e=G.el[id],x=o.get(id);if(!x){e.classList.add("g");continue}e.classList.remove("g");if(e._p!==x[0]){e._p=x[0];e.src=chPimg(x[0])}e.style.transform=yer(x[1])}
 L.querySelectorAll(".mcv-q u").forEach((u,j)=>{const s=G.flip?63-j:j;u.className=k?(k.ch===s?"k":k.f===s||k.t===s?"o":""):""});
 const bit=G.i===son(),q=s=>L.querySelector(s);q(".mcv-s").innerHTML=G.i===0?`Başlangıç<small>${Math.ceil(son()/2)} hamlelik maç${G.mac.n?" · "+esc(G.mac.n):""}</small>`:bit?bitis():`<span class="hr"></span><small>${G.i} / ${son()}</small>`;
 q(".mcv-r input").value=G.i;q('[data-mc="ilk"]').disabled=q('[data-mc="geri"]').disabled=!G.i;q('[data-mc="ileri"]').disabled=bit;
 const pl=q('[data-mc="oyna"]');pl.innerHTML=G.on?PAUSE:bit?I("rotate"):I("play");pl.setAttribute("aria-label",G.on?"Duraklat":bit?"Baştan izle":"Oynat");
 for(const e of L.querySelectorAll("[data-mcs]"))e.textContent=bit&&G.mac.r!=="*"?(G.mac.r==="1/2"?"½":(G.mac.r==="1-0")===(e.dataset.mcs==="w")?"1":"0"):"";rozCiz()}
/* i. hamlenin sesi (canlı oyundaki sırayla: şah, terfi, rok, alma, sürme) */
const sesAd=(o,i)=>{const k=o.K[i],m=o.V[i-1].m;return k.ch>=0?"check":m.pr?"promote":m.fl&2?"castle":k.c?"capture":"move"};
function ses(){const k=G.K[G.i];if(k)CSND.play(sesAd(G,G.i));const r=rozVar()&&G.R.res[G.i-1];if(r&&(r.c==="br"||r.c==="gr")&&settings.chessSound!==false)try{k84Snd(r.c)}catch{}}
function git(i,oy){G.i=Math.max(0,Math.min(son(),i));if(!oy)dur(1);ciz();}
function dur(sus){clearTimeout(T);T=0;if(G)G.on=false;if(!sus&&L)ciz()}
function adim(){if(!L||!G.on)return;if(G.i>=son())return dur();G.i++;if(G.i>=son()){G.on=false;clearTimeout(T)}ciz();ses();if(G.on)T=setTimeout(adim,G.hiz===2?480:1000)}
function oyna(){if(G.on)return dur();if(G.i>=son())G.i=0;G.on=true;ciz(G.i===0);T=setTimeout(adim,500)}
function tahta(){const th=CTHEMES[chThKey()]||["#eeeed2","#769656"];let q="";for(let i=0;i<64;i++)q+=`<u style="background:${((i&7)+(i>>3))%2?th[1]:th[0]}"></u>`;return`<div class="mcv-q">${q}</div>`}
const kisi=c=>{const m=G.mac;return`<div class="mcv-p"><i style="background:${c==="w"?"#fff":"#111"}"></i><span>${esc(m[c])}</span><em data-mcd="${c}" hidden></em><b data-mcs="${c}"></b></div>`};
function iskelet(){const u=G.flip?"w":"b",a=G.flip?"b":"w";return`<div class="mcv-h"><button type="button" data-mc="x" aria-label="Kapat">${I("back")}</button><h1>Maçı izle</h1><button type="button" data-mc="cevir" aria-label="Tahtayı çevir">${I("rotate")}</button></div>${kisi(u)}<div class="mcv-b nt">${tahta()}</div>${kisi(a)}<div class="mcv-s" aria-live="off"></div>
 <div class="mcv-r"><input type="range" min="0" max="${son()}" value="0" step="1" aria-label="Hamle"></div><div class="mcv-c"><button type="button" data-mc="ilk" aria-label="Başa dön">${DBL("m12 6-6 6 6 6M18 6l-6 6 6 6")}</button><button type="button" data-mc="geri" aria-label="Bir hamle geri">${I("prev")}</button><button type="button" class="pl" data-mc="oyna"></button><button type="button" data-mc="ileri" aria-label="Bir hamle ileri">${I("next")}</button><button type="button" data-mc="hiz" aria-label="Hız">${G.hiz}x</button></div>
 <div class="mcv-a"><button type="button" data-mc="an">${I("anboard")}Analiz</button><button type="button" data-mc="indir">${I("dl708")}İndir</button><button type="button" data-mc="yolla">${I("send")}Paylaş</button></div><div class="mcv-v" role="status" hidden></div>`}
function yap(){L.querySelector(".mcv").innerHTML=iskelet();const b=L.querySelector(".mcv-b");G.el=[];for(let i=0;i<G.n;i++){const e=document.createElement("img");e.alt="";e.draggable=false;b.appendChild(e);G.el.push(e)}b.insertAdjacentHTML("beforeend",`<div class="mcv-rz" aria-hidden="true"></div>`);ciz(true);L.querySelector(".mcv-r input").oninput=e=>git(+e.target.value)}
function tus(e){if(!L||!L.isConnected)return;const ust=document.querySelector("#overlay>[data-layer]:last-child");if(ust&&ust!==L||G.vd)return;const k=e.key;if(k==="ArrowRight")git(G.i+1);else if(k==="ArrowLeft")git(G.i-1);else if(k===" "&&!/^(BUTTON|INPUT)$/.test((e.target||{}).tagName||""))oyna();else return;e.preventDefault()}
/* --- video (macvid.js): önce rozetler tamamlanır, sonra video bu cihazda yapılır ve iner --- */
let vp=null;const vidLoad=()=>vp||(vp=new Promise((res,rej)=>{const s=document.createElement("script"),no=()=>{vp=null;s.remove();rej(Error("indirilemedi"))};s.src="macvid.js?v="+APP_V;s.onload=()=>window.MACVID?res():no();s.onerror=no;document.head.appendChild(s)}));
async function indir(){const o=G,v=L.querySelector(".mcv-v");if(o.vd)return;const h=o.vd={dur:false},bek=ms=>new Promise(r=>setTimeout(r,ms));dur();let wl=null,t0=0;
 v.hidden=false;v.innerHTML=`<div class="mcv-vk"><b>Rozetler hazırlanıyor</b><progress max="1" value="0"></progress><small>Bu ekran açık kalsın, bitince video kendiliğinden iner.</small><div class="bt"><button type="button" data-mc="vdur">Vazgeç</button></div></div>`;
 const yaz=(t,p)=>{const b=v.querySelector("b"),g=v.querySelector("progress");if(!g)return;if(b.textContent!==t)b.textContent=t;g.value=p},bitti=()=>h.dur||G!==o||!L;
 try{try{wl=await navigator.wakeLock.request("screen")}catch{}
  o.zor=1;if(rozVar()&&!rozBit(o)){if(!o.is)o.is=rozBasla(o);let son=0;o.is.then(()=>{son=1});while(!bitti()&&!son&&!rozBit(o)){let n=0;for(let i=0;i<o.R.n;i++)if(o.R.res[i])n++;yaz("Rozetler hazırlanıyor",n/o.R.n);await bek(150)}}
  if(bitti())return;yaz("Video hazırlanıyor %0",0);t0=Date.now();await vidLoad();o.ses=i=>sesAd(o,i);
  const b=await MACVID.yap(o,{flip:o.flip,rozet:rozVar(),dur:bitti,ilerle:p=>yaz(`Video hazırlanıyor %${Math.round(p*100)}`,p)});if(!b||bitti())return;
  o.ms=Date.now()-t0;vidHazir(v,b,o)}
 catch(e){console.warn("macvid",e);if(!bitti()){v.hidden=true;toast(e.message==="cihaz"?"Bu tarayıcı video hazırlayamıyor. Chrome'da dene.":e.message==="indirilemedi"?"Video yazılımı inmedi. İnternetini kontrol et.":"Video hazırlanamadı. Yeniden dene.")}}
 finally{if(wl)wl.release().catch(()=>{});if(o.vd===h&&(h.dur||!v.querySelector("video")))o.vd=null;if(h.dur)v.hidden=true}}
const vidAd=m=>"satranc-"+[m.w,m.b].map(x=>x.toLocaleLowerCase("tr").replace(/[çğıöşü]/g,c=>"cgiosu"["çğıöşü".indexOf(c)]).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"x").join("-")+".mp4";
function vidHazir(v,b,o){const f=new File([b],vidAd(o.mac),{type:"video/mp4"}),u=o.vu=URL.createObjectURL(b),ap=kgal(),pay=!ap&&navigator.canShare&&navigator.canShare({files:[f]});
 const kaydet=async()=>{if(!ap){const a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();return}
  /* Android uygulaması dosya kaydedemez: video sohbet videoları gibi buluta konur, telefonun tarayıcısı indirir */
  if(!cldOn()||!ap.ac)return toast("Uygulamada indirilemiyor. Kadraj'ı Chrome'da açıp oradan indir.");const d=v.querySelector('[data-vk="k"]');d.disabled=true;d.textContent="Yükleniyor…";
  try{const r=await cldUpload(f);await ap.ac({url:r.replace("/video/upload/","/video/upload/fl_attachment/")});toast("İndirme tarayıcıda açıldı")}catch(e){console.warn("macvid",e);toast("Yüklenemedi. İnternetini kontrol et.")}d.disabled=false;d.textContent="Kaydet"};
 v.innerHTML=`<div class="mcv-vk"><b>${ap?"Video hazır":"Video indirildi"}</b><video src="${u}" controls playsinline loop></video><small>${(b.size/1048576).toLocaleString("tr-TR",{maximumFractionDigits:1})} MB</small><div class="bt">${pay?`<button type="button" class="an" data-vk="p">${I("send")}Gönder</button>`:""}<button type="button" class="${pay?"":"an"}" data-vk="k">${I("dl708")}${ap?"Kaydet":"Yeniden indir"}</button><button type="button" data-mc="vdur">Kapat</button></div></div>`;
 v.onclick=e=>{const k=e.target.closest("[data-vk]");if(!k)return;if(k.dataset.vk==="k")kaydet();else navigator.share({files:[f]}).catch(()=>{})};if(!ap)kaydet()}
function vidKapat(){const v=L&&L.querySelector(".mcv-v");if(!v||!G.vd)return false;G.vd.dur=true;G.vd=null;v.hidden=true;v.innerHTML="";if(G.vu){const u=G.vu;G.vu="";setTimeout(()=>URL.revokeObjectURL(u),60000)}return true}
function gizli(){if(document.hidden&&G&&G.on)dur()}
const boy=()=>{const w=innerWidth,h=innerHeight;return Math.max(200,Math.floor(h<=500&&w>h?Math.min(h-12,w-300):Math.min(w-20,560,h-(h<700?330:356)*Math.max(1,(parseFloat(getComputedStyle(document.documentElement).fontSize)||16)/16))))};
function sig(){if(L)L.querySelector(".mcv").style.setProperty("--mb",boy()+"px")}
function open(mac,o={}){if(!document.getElementById("mcvCss")){const s=document.createElement("style");s.id="mcvCss";s.textContent=CSS;document.head.appendChild(s)}
 closeLayer("macv");G={mac,flip:!!o.flip,i:0,on:false,hiz:1,...kur(mac)};if(son()<1)return toast("Maç gösterilemiyor.");
 L=openLayer("macv",`<div class="mcv" role="dialog" aria-modal="true" aria-label="Maçı izle" style="--mb:${boy()}px"></div>`,{noScrim:true,onClose:()=>{vidKapat();dur(1);document.removeEventListener("keydown",tus,true);document.removeEventListener("visibilitychange",gizli);removeEventListener("resize",sig);L=null;if(RVS.iz)rozBirak()}});
 yap();document.addEventListener("keydown",tus,true);document.addEventListener("visibilitychange",gizli);addEventListener("resize",sig);
 L.addEventListener("click",e=>{const b=e.target.closest("[data-mc]");if(!b||b.disabled)return;const a=b.dataset.mc;
  if(a==="x")return closeLayer("macv");if(a==="indir")return indir();if(a==="vdur")return vidKapat();if(a==="oyna")return oyna();if(a==="ilk")return git(0);if(a==="geri")return git(G.i-1);if(a==="ileri"){git(G.i+1);return ses()}
  if(a==="hiz"){G.hiz=G.hiz===1?2:1;b.textContent=G.hiz+"x";return}if(a==="cevir"){G.flip=!G.flip;const on=G.on;yap();G.on=on;return ciz(true)}
  dur();if(a==="an"){const m=G.mac.m.split(" "),f=G.flip;closeLayer("macv");return anGo({moves:m,flip:f})}if(a==="yolla")macShare(G.mac,0,G.flip)});
 if(!o.dur&&!o.vid)oyna();G.is=rozBasla(G);if(o.vid)indir()}
window.MAC={open,vid:()=>L&&indir(),_g:()=>G,_kur:kur};
})();
