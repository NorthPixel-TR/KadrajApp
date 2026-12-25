/* Kadraj maç izleyici (10.4.0). Sohbette, Akış'ta ya da satranç sayfasında "Maçı izle"ye dokununca yüklenir (app.js bölge 10400: macLoad/macPlay).
   window.MAC.open(mac): mac = {w,b (adlar), r ("1-0"|"0-1"|"1/2"), y (bitiş nedeni), m ("e2e4 e7e5 …"), n (not, isteğe bağlı)}; app.js macOk denetler.
   Taşlar kimlikle izlenir (ids): her hamleden sonraki dizilim baştan hesaplanır, çizimde yalnızca yerler değişir; ileri, geri ve çubukla atlama aynı yoldan geçer.
   Motor çalıştırmaz, Firebase'e dokunmaz. */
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
.mcv-s{min-height:3.4em;padding:12px 0 6px;text-align:center;font-size:1rem;line-height:1.35;color:#fff}.mcv-s small{display:block;color:#c3c1bf;font-size:.86rem;font-weight:400}
.mcv-r{padding:4px 0 10px}.mcv-r input{width:100%;height:28px;accent-color:#81b64c;margin:0;display:block}
.mcv-c{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.mcv-c button{height:48px;border-radius:12px;font-size:1rem;font-weight:800}.mcv-c .pl{background:#81b64c;color:#fff}.mcv-c button:disabled{opacity:.4}
.mcv-a{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:8px;margin-bottom:auto}.mcv-a button{min-height:46px;border:0;border-radius:12px;background:#454341;color:#fff;font-weight:700;font-size:.92rem;display:flex;align-items:center;justify-content:center;gap:7px;padding:6px 8px;cursor:pointer}.mcv-a svg{width:18px!important;height:18px!important;flex:none}
@media (max-height:500px) and (orientation:landscape){.mcv{display:grid;grid-template-columns:var(--mb) minmax(0,22rem);column-gap:18px;justify-content:center;align-content:center;padding:6px 12px}.mcv>*{grid-column:2;max-width:none}.mcv-b{grid-column:1;grid-row:1/9}.mcv-h{margin:0;padding:0 0 4px}.mcv-p{padding:3px 2px}.mcv-s{padding:4px 0;min-height:2.8em}.mcv-c button{height:40px}.mcv-a{margin:0}}
@media (prefers-reduced-motion:reduce){.mcv,.mcv-b img{animation:none;transition:none}}`;
/* her yarım hamleden sonraki dizilim: P[i] = Map(kimlik → [taş, kare]) */
function kur(mac){const g=CC.fromFen(CC.START),ids=Array(64).fill(-1),P=[],K=[];let n=0;for(let s=0;s<64;s++)if(g.b[s])ids[s]=n++;
 const al=()=>{const o=new Map();for(let s=0;s<64;s++)if(g.b[s])o.set(ids[s],[g.b[s],s]);return o};P.push(al());K.push(null);
 for(const u of mac.m.split(" ")){const m=CC.fromUci(g,u);if(!m)break;const san=CC.san(g,m),no=g.turn?"… ":". ",eski=g.b.slice();CC.make(g,m);
  for(let s=0;s<64;s++)if(!g.b[s]&&s!==m.f&&eski[s]&&(eski[s]&7)===1)ids[s]=-1;/* geçerken alınan piyon */
  ids[m.t]=ids[m.f];ids[m.f]=-1;if((m.p&7)===6&&Math.abs(m.t-m.f)===2){const r=m.t>m.f?m.f+3:m.f-4,d=m.t>m.f?m.f+1:m.f-1;ids[d]=ids[r];ids[r]=-1}
  P.push(al());K.push({f:m.f,t:m.t,c:!!m.c,s:Math.ceil((P.length-1)/2)+no+san,ch:CC.inCheck(g)?g.b.findIndex(p=>p&&(p&7)===6&&!!(p&8)===!!g.turn):-1})}
 return{P,K,n}}
const yer=s=>{let r=s>>3,f=s&7;if(G.flip){r=7-r;f=7-f}return`translate(${f*100}%,${r*100}%)`};
const son=()=>G.K.length-1;
function bitis(){const m=G.mac,w=m.r==="1/2"?"Berabere":(m.r==="1-0"?m.w:m.b)+" kazandı",y=REASON[m.y]||"";return`${w}<small>${esc(y)}${m.n?(y?" · ":"")+esc(m.n):""}</small>`}
function ciz(anlik){const b=L.querySelector(".mcv-b"),o=G.P[G.i],k=G.K[G.i];b.classList.toggle("nt",!!anlik);
 for(let id=0;id<G.n;id++){const e=G.el[id],x=o.get(id);if(!x){e.classList.add("g");continue}e.classList.remove("g");if(e._p!==x[0]){e._p=x[0];e.src=chPimg(x[0])}e.style.transform=yer(x[1])}
 L.querySelectorAll(".mcv-q u").forEach((u,j)=>{const s=G.flip?63-j:j;u.className=k?(k.ch===s?"k":k.f===s||k.t===s?"o":""):""});
 const bit=G.i===son(),q=s=>L.querySelector(s);q(".mcv-s").innerHTML=G.i===0?`Başlangıç<small>${Math.ceil(son()/2)} hamlelik maç${G.mac.n?" · "+esc(G.mac.n):""}</small>`:bit?bitis():esc(k.s)+`<small>${G.i} / ${son()}</small>`;
 q(".mcv-r input").value=G.i;q('[data-mc="ilk"]').disabled=q('[data-mc="geri"]').disabled=!G.i;q('[data-mc="ileri"]').disabled=bit;
 const pl=q('[data-mc="oyna"]');pl.innerHTML=G.on?PAUSE:bit?I("rotate"):I("play");pl.setAttribute("aria-label",G.on?"Duraklat":bit?"Baştan izle":"Oynat");
 for(const e of L.querySelectorAll("[data-mcs]"))e.textContent=bit&&G.mac.r!=="*"?(G.mac.r==="1/2"?"½":(G.mac.r==="1-0")===(e.dataset.mcs==="w")?"1":"0"):""}
function ses(){const k=G.K[G.i];if(k)CSND.play(k.ch>=0?"check":k.c?"capture":"move")}
function git(i,oy){G.i=Math.max(0,Math.min(son(),i));if(!oy)dur(1);ciz();}
function dur(sus){clearTimeout(T);T=0;if(G)G.on=false;if(!sus&&L)ciz()}
function adim(){if(!L||!G.on)return;if(G.i>=son())return dur();G.i++;if(G.i>=son()){G.on=false;clearTimeout(T)}ciz();ses();if(G.on)T=setTimeout(adim,G.hiz===2?480:1000)}
function oyna(){if(G.on)return dur();if(G.i>=son())G.i=0;G.on=true;ciz(G.i===0);T=setTimeout(adim,500)}
function tahta(){const th=CTHEMES[chThKey()]||["#eeeed2","#769656"];let q="";for(let i=0;i<64;i++)q+=`<u style="background:${((i&7)+(i>>3))%2?th[1]:th[0]}"></u>`;return`<div class="mcv-q">${q}</div>`}
const kisi=c=>{const m=G.mac;return`<div class="mcv-p"><i style="background:${c==="w"?"#fff":"#111"}"></i><span>${esc(m[c])}</span><b data-mcs="${c}"></b></div>`};
function iskelet(){const u=G.flip?"w":"b",a=G.flip?"b":"w";return`<div class="mcv-h"><button type="button" data-mc="x" aria-label="Kapat">${I("back")}</button><h1>Maçı izle</h1><button type="button" data-mc="cevir" aria-label="Tahtayı çevir">${I("rotate")}</button></div>${kisi(u)}<div class="mcv-b nt">${tahta()}</div>${kisi(a)}<div class="mcv-s" aria-live="off"></div>
 <div class="mcv-r"><input type="range" min="0" max="${son()}" value="0" step="1" aria-label="Hamle"></div><div class="mcv-c"><button type="button" data-mc="ilk" aria-label="Başa dön">${DBL("m12 6-6 6 6 6M18 6l-6 6 6 6")}</button><button type="button" data-mc="geri" aria-label="Bir hamle geri">${I("prev")}</button><button type="button" class="pl" data-mc="oyna"></button><button type="button" data-mc="ileri" aria-label="Bir hamle ileri">${I("next")}</button><button type="button" data-mc="hiz" aria-label="Hız">${G.hiz}x</button></div>
 <div class="mcv-a"><button type="button" data-mc="an">${I("anboard")}Analiz et</button><button type="button" data-mc="yolla">${I("send")}Paylaş</button></div>`}
function yap(){L.querySelector(".mcv").innerHTML=iskelet();const b=L.querySelector(".mcv-b");G.el=[];for(let i=0;i<G.n;i++){const e=document.createElement("img");e.alt="";e.draggable=false;b.appendChild(e);G.el.push(e)}ciz(true);L.querySelector(".mcv-r input").oninput=e=>git(+e.target.value)}
function tus(e){if(!L||!L.isConnected)return;const ust=document.querySelector("#overlay>[data-layer]:last-child");if(ust&&ust!==L)return;const k=e.key;if(k==="ArrowRight")git(G.i+1);else if(k==="ArrowLeft")git(G.i-1);else if(k===" "&&!/^(BUTTON|INPUT)$/.test((e.target||{}).tagName||""))oyna();else return;e.preventDefault()}
function gizli(){if(document.hidden&&G&&G.on)dur()}
const boy=()=>{const w=innerWidth,h=innerHeight;return Math.max(200,Math.floor(h<=500&&w>h?Math.min(h-12,w-300):Math.min(w-20,560,h-(h<700?330:356)*Math.max(1,(parseFloat(getComputedStyle(document.documentElement).fontSize)||16)/16))))};
function sig(){if(L)L.querySelector(".mcv").style.setProperty("--mb",boy()+"px")}
function open(mac,o={}){if(!document.getElementById("mcvCss")){const s=document.createElement("style");s.id="mcvCss";s.textContent=CSS;document.head.appendChild(s)}
 closeLayer("macv");G={mac,flip:!!o.flip,i:0,on:false,hiz:1,...kur(mac)};if(son()<1)return toast("Maç gösterilemiyor.");
 L=openLayer("macv",`<div class="mcv" role="dialog" aria-modal="true" aria-label="Maçı izle" style="--mb:${boy()}px"></div>`,{noScrim:true,onClose:()=>{dur(1);document.removeEventListener("keydown",tus,true);document.removeEventListener("visibilitychange",gizli);removeEventListener("resize",sig);L=null}});
 yap();document.addEventListener("keydown",tus,true);document.addEventListener("visibilitychange",gizli);addEventListener("resize",sig);
 L.addEventListener("click",e=>{const b=e.target.closest("[data-mc]");if(!b||b.disabled)return;const a=b.dataset.mc;
  if(a==="x")return closeLayer("macv");if(a==="oyna")return oyna();if(a==="ilk")return git(0);if(a==="geri")return git(G.i-1);if(a==="ileri"){git(G.i+1);return ses()}
  if(a==="hiz"){G.hiz=G.hiz===1?2:1;b.textContent=G.hiz+"x";return}if(a==="cevir"){G.flip=!G.flip;const on=G.on;yap();G.on=on;return ciz(true)}
  dur();if(a==="an"){const m=G.mac.m.split(" "),f=G.flip;closeLayer("macv");return anGo({moves:m,flip:f})}if(a==="yolla")macShare(G.mac,0,G.flip)});
 if(!o.dur)oyna()}
window.MAC={open,_g:()=>G,_kur:kur};
})();
