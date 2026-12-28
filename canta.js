/* Kadraj 7.3.0 Okul Çantası: ders programı, ödevler, sınav geri sayımları ve Clawd'la odak (ders çalışma) zamanlayıcısı.
   app.js bölge 7300 ilk kullanımda yükler (ctLoad/ctGo). Kadraj'ın genel adlarını kullanır (S, LS, P, esc, I, openLayer, closeLayer, dialog, toast,
   write, DB, humans, avatar, cwSvg, kbReduce, gunConfetti, vib, sysNote, OKUL_LGS).
   Veri cihazda (10.2'den beri program, ödev, sınav ve denemeler data/users/<uid>/canta'da da; aşağıda "eşitleme"): kadraj_canta_<uid> = {prog:{1..5:[ders adı|""]}, bell:{s:"08:30",l:40,b:10,lu:4,lul:40,n:8},
     hw:[{id,d,t,due(YYYY-MM-DD),done}], ex:[{id,t,at(YYYY-MM-DD)}], foc:{n,log:{YYYY-MM-DD:dk}}, run:{end,len,d,t0}}.
   Tek Firebase yazması: odak başlayınca profiles.cal={u:bitiş,d:ders}, bitince/iptalde {u:0} (arkadaşlar "şu an ders çalışıyor" görür; yüklü
   profillerden okunur, ek dinleyici yok; kural değişikliği yok). Zamanlayıcı bitiş anını saklar, kapanıp açılınca sürer; saniye göstergesi yalnızca
   pencere açıkken 1 sn'de bir (sonsuz CSS animasyonu yok). Bitince ses, titreşim, uygulama arka plandaysa telefon bildirimi. Testler için window.CANTA._t. */
(()=>{"use strict";
if(window.CANTA)return;
const DERS=["Türkçe","Matematik","Fen Bilimleri","Sosyal Bilgiler","T.C. İnkılap Tarihi","İngilizce","Din Kültürü","Beden Eğitimi","Müzik","Görsel Sanatlar","Bilişim","Teknoloji ve Tasarım","Seçmeli","Rehberlik"];
const GUN=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"],TAB=[["bugun","Bugün"],["prog","Program"],["hw","Ödevler"],["ex","Sınavlar"],["den","Deneme"],["yan","Yanlışlar"],["odak","Odak"]];
const K=()=>"kadraj_canta_"+(S.uid||"x");
let L=null,tab="bugun",iv=0,TT={now:()=>Date.now()};
const now=()=>TT.now();
function st(){const o=LS.get(K(),null)||{};o.prog=o.prog||{1:[],2:[],3:[],4:[],5:[]};o.bell=Object.assign({s:"08:30",l:40,b:10,lu:4,lul:40,n:8},o.bell||{});o.hw=o.hw||[];o.ex=o.ex||[];o.foc=o.foc||{n:0,log:{}};o.den=o.den||[];o.kn=o.kn||{};o.x=o.x||{};o.yn=o.yn||[];return o}
/* ---------- eşitleme (10.2): kişinin kendi belgesi data/users/<uid>/canta; pencere açılınca bir kez okunur, değişince 4 sn sonra bir okuma + bir yazma.
   Öğeler (hw, ex, den, yn) kimliğe göre birleşir: m = son değişiklik, x[id] = silinme anı; program/saatler/hedef tek parça (pm); kn = konu → son çalışılan an. */
const LST=["hw","ex","den","yn"],ay=o=>JSON.stringify([o.prog,o.bell,o.hdf||0]);
function save(o){const e=st(),t=Date.now();for(const k of LST){const M=new Map(e[k].map(v=>[v.id,v]));for(const v of o[k]){const p=M.get(v.id);M.delete(v.id);if(!p||JSON.stringify(p)!==JSON.stringify(v))v.m=t}for(const id of M.keys())o.x[id]=t}
 if(ay(e)!==ay(o))o.pm=t;const ds=Object.keys(o.x).sort((a,b)=>o.x[b]-o.x[a]);for(const id of ds.slice(300))delete o.x[id];
 const same=JSON.stringify(yuk(e))===JSON.stringify(yuk(o));if(!same)o.yz=1;LS.set(K(),o);if(!same){clearTimeout(esT);esT=setTimeout(esit,TT.es||4000)}}
const yuk=o=>JSON.parse(JSON.stringify({hw:o.hw,ex:o.ex,den:o.den,yn:o.yn,x:o.x,kn:o.kn,prog:o.prog,bell:o.bell,hdf:o.hdf||0,pm:o.pm||0}));
function kat(a,b){const o={...a,x:{...b.x}};for(const [i,t] of Object.entries(a.x))o.x[i]=Math.max(t,o.x[i]||0);
 for(const k of LST){const M=new Map();for(const v of [...(b[k]||[]),...a[k]]){const p=M.get(v.id);if(!p||(v.m||0)>=(p.m||0))M.set(v.id,v)}o[k]=[...M.values()].filter(v=>!(o.x[v.id]>(v.m||0)))}
 o.kn={...b.kn};for(const [i,t] of Object.entries(a.kn))o.kn[i]=Math.max(t,o.kn[i]||0);
 const dolu=q=>Object.values(q.prog||{}).some(g=>g.some(Boolean));if((b.pm||0)>(a.pm||0)||!a.pm&&!dolu(a)&&dolu(b)){o.prog=b.prog;o.bell=b.bell;o.hdf=b.hdf;o.pm=b.pm}return o}
let esT=0,esB=0;
async function esit(){clearTimeout(esT);const u=S.uid,k=K();if(!u||S.guest||navigator.onLine===false)return;if(esB){esB=2;return}esB=1;
 try{const d=await DB.get("data/users/"+u+"/canta");if(S.uid!==u)return;const a=st(),b={hw:[],ex:[],den:[],yn:[],x:{},kn:{},...(d||{})},o=kat(a,b),y=yuk(o),bos=!d&&!LST.some(q=>o[q].length)&&!o.pm&&!Object.values(o.prog).some(g=>g.some(Boolean));
  const deg=JSON.stringify(yuk(a))!==JSON.stringify(y);if(deg)LS.set(k,o);
  if(!bos&&JSON.stringify(sir(d||{}))!==JSON.stringify(sir(y)))await write(()=>DB.set("data/users/"+u+"/canta",y),{quiet:true});
  const s=st();if(JSON.stringify(yuk(s))===JSON.stringify(y)&&s.yz){delete s.yz;LS.set(k,s)}if(deg&&L)paint()}catch(e){}finally{/* eşitlenirken yeni değişiklik geldiyse o da gitsin */const y2=esB===2;esB=0;if(y2)esT=setTimeout(esit,600)}}
/* Firestore alan sırasını korumaz: karşılaştırmadan önce sırala */
const sir=v=>Array.isArray(v)?v.map(sir):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sir(v[k])])):v;
const ymd=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dayOf=s=>{const [y,m,d]=String(s).split("-").map(Number);return new Date(y,m-1,d).getTime()};
const daysTo=s=>Math.round((dayOf(s)-dayOf(ymd(now())))/864e5);
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const dc=s=>`hsl(${hue(s)} 70% 45%)`;
const hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
function slots(b){const [h,mi]=String(b.s).split(":").map(Number);const s0=h*60+mi,out=[];let t=s0;for(let i=0;i<b.n;i++){out.push([t,t+b.l]);t+=b.l+(i+1===b.lu?b.lul:b.b)}return out}
function today(o){const d=new Date(now()),wd=d.getDay();if(wd<1||wd>5)return null;const sl=slots(o.bell),pr=o.prog[wd]||[],m=d.getHours()*60+d.getMinutes();
 const L2=sl.map((x,i)=>({i,ad:pr[i]||"",a:x[0],b:x[1]})).filter(x=>x.ad);const cur=L2.find(x=>m>=x.a&&m<x.b),next=L2.find(x=>x.a>m);return{wd,list:L2,cur,next,m}}
const CSS=`.ct{position:absolute;inset:0;margin:0 auto;max-width:620px;background:var(--bg);color:var(--fg);pointer-events:auto;display:flex;flex-direction:column;animation:ctIn .3s ease both}
.ct-h{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 4px}
.ct-h button{width:40px;height:40px;border:0;border-radius:12px;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer}.ct-h h1{flex:1;margin:0;font:800 1.15rem/1.2 var(--f-body)}
.ct-tabs{display:flex;gap:6px;padding:4px 12px 10px;overflow-x:auto;scrollbar-width:none}.ct-tabs::-webkit-scrollbar{display:none}
.ct-tabs button{flex:none;padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:700 .88rem/1 var(--f-body);cursor:pointer}.ct-tabs button.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.ct-b{flex:1;overflow:auto;padding:0 14px calc(18px + env(safe-area-inset-bottom));display:grid;gap:12px;align-content:start}
.ct-card{padding:14px;border-radius:18px;background:var(--surface);border:1px solid var(--line);display:grid;gap:8px}
.ct-card h3{margin:0;font:800 1rem/1.2 var(--f-body);display:flex;align-items:center;gap:8px}.ct-card h3 .sp{flex:1}
.ct-now{background:linear-gradient(135deg,#4F46E5,#7C3AED);color:#fff;border:0}.ct-now small{opacity:.85;font-weight:700}.ct-now b{font:800 1.5rem/1.15 var(--f-body)}.ct-now span{opacity:.9}
.ct-l{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:var(--surface-2)}
.ct-l i{flex:none;width:8px;height:30px;border-radius:4px;background:var(--c)}.ct-l b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ct-l small{color:var(--muted);font:700 .8rem/1 var(--f-mono)}
.ct-l.on{outline:2px solid #FF8A4C}.ct-l.past{opacity:.5}
.ct-grid{display:grid;grid-template-columns:44px repeat(5,minmax(0,1fr));gap:4px;font-size:.72rem}
.ct-grid .hd{font:800 .72rem/1.2 var(--f-body);text-align:center;color:var(--muted);padding:4px 0}.ct-grid .tm{font:700 .66rem/1.2 var(--f-mono);color:var(--muted);display:grid;place-items:center}
.ct-grid button{min-height:40px;border-radius:8px;border:1px dashed var(--line);background:var(--surface);color:var(--fg);font:700 .68rem/1.15 var(--f-body);padding:2px;cursor:pointer;overflow:hidden;overflow-wrap:anywhere}
.ct-grid button.f{border:0;background:var(--c);color:#fff}.ct-grid .td{color:var(--accent)}
.ct-chips{display:flex;flex-wrap:wrap;gap:6px}.ct-chips button{padding:8px 12px;border-radius:10px;border:0;background:var(--c,var(--surface-2));color:#fff;font:700 .85rem/1 var(--f-body);cursor:pointer}
.ct-chips button.x{background:var(--surface-2);color:var(--fg)}
.ct-form{display:grid;gap:8px}.ct-form .row{display:flex;gap:8px}.ct-form .row>*{flex:1;min-width:0}
.ct-hw{display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--surface-2)}.ct-hw.done{opacity:.55}.ct-hw.done .t{text-decoration:line-through}
.ct-hw .ck{flex:none;width:26px;height:26px;border-radius:8px;border:2px solid var(--muted);background:transparent;display:grid;place-items:center;cursor:pointer;color:#fff;padding:0}.ct-hw.done .ck{background:#16A34A;border-color:#16A34A}.ct-hw .ck svg{width:16px;height:16px}
.ct-hw .tx{flex:1;min-width:0;display:grid;gap:2px}.ct-hw .t{font-weight:700;overflow-wrap:anywhere}.ct-hw small{color:var(--muted)}.ct-hw small.late{color:#E11D48;font-weight:700}.ct-hw .dl{border:0;background:none;color:var(--muted);cursor:pointer;padding:6px}
.ct-ex{display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:var(--surface-2)}.ct-ex .n{flex:none;min-width:58px;text-align:center;font:800 1.5rem/1 var(--f-body);color:color-mix(in srgb,var(--c,var(--accent)) 58%,var(--fg))}.ct-ex .n small{display:block;font:700 .7rem/1.2 var(--f-body);color:var(--muted)}.ct-ex .tx{flex:1;min-width:0}.ct-ex b{display:block;overflow-wrap:anywhere}.ct-ex .tx small{color:var(--muted)}
.ct-odak{display:grid;justify-items:center;gap:10px;text-align:center}
.ct-ring{position:relative;width:220px;height:220px}.ct-ring svg.ct-rs{width:100%;height:100%;transform:rotate(-90deg)}.ct-ring circle{fill:none;stroke-width:12}.ct-ring .bg{stroke:var(--surface-2)}.ct-ring .fg{stroke:#FF8A4C;stroke-linecap:round;transition:stroke-dashoffset .9s linear}
.ct-ring .ct-in{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:2px}.ct-ring .ct-in b{font:800 2.4rem/1 var(--f-mono)}.ct-ring .ct-in small{color:var(--muted);font-weight:700}
.ct-cw{width:84px}.ct-cw svg{width:100%;height:auto;display:block}
.ct-len{display:flex;gap:6px}.ct-len button{padding:9px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:800 .9rem/1 var(--f-body);cursor:pointer}.ct-len button.on{background:var(--accent);color:#fff;border-color:var(--accent)}
.ct-fr{display:flex;align-items:center;gap:10px}.ct-fr b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ct-fr small{color:var(--muted)}
.ct-wk{display:flex;align-items:flex-end;gap:6px;height:70px}.ct-wk div{flex:1;display:grid;justify-items:center;gap:3px;font-size:.66rem;color:var(--muted)}.ct-wk i{display:block;width:100%;border-radius:4px 4px 0 0;background:#FF8A4C;min-height:2px}
.ct-dh{display:flex;align-items:flex-end;gap:10px}.ct-dh>span{flex:1;min-width:0;display:grid;gap:4px}.ct-dh small{color:var(--muted);font:600 .82rem/1.3 var(--f-body)}.ct-dh>span>b{font:800 2.1rem/1 var(--f-body)}.ct-dh>span i{font:600 .9rem/1 var(--f-body);color:var(--muted);margin-left:3px}
.ct-dh em{display:grid;justify-items:end;font:700 1rem/1.2 var(--f-body)}.ct em.up,.ct em.dn{font-style:normal}.ct em.up{color:color-mix(in srgb,#16A34A 78%,var(--fg))}.ct em.dn{color:color-mix(in srgb,#E11D48 78%,var(--fg))}
.ct-gr{width:100%;max-width:460px;margin:0 auto;height:auto;display:block;touch-action:pan-y}.ct-gr text{font:600 10.5px var(--f-body);fill:var(--muted)}.ct-gr .iz{stroke:var(--line);stroke-width:1}.ct-gr .hd{stroke:var(--fg);stroke-width:1.2;stroke-dasharray:4 4;opacity:.55}.ct-gr polyline{fill:none;stroke:var(--accent);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.ct-gr circle{fill:var(--accent);stroke:var(--surface);stroke-width:2}.ct-gr rect{cursor:pointer}
.ct-df{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:.88rem}
.ct-dr{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) 58px 44px;align-items:center;gap:8px;font-size:.88rem;min-height:26px}.ct-dr>span{overflow-wrap:anywhere;line-height:1.2}.ct-dr>i{height:8px;border-radius:4px;background:var(--surface-2);overflow:hidden}.ct-dr u{display:block;height:100%;border-radius:4px;background:var(--accent)}.ct-dr>b{text-align:right;font-variant-numeric:tabular-nums}.ct-dr small{color:var(--muted);font-weight:600}.ct-dr em{font:700 .78rem/1 var(--f-body);text-align:right}
.ct-on{margin:2px 0 0;padding:10px 12px;border-radius:12px;background:var(--surface-2);line-height:1.4}
.ct-l.ct-kn>span,.ct-l.ct-dl>span{flex:1;min-width:0;display:grid;gap:3px}.ct-l.ct-kn b,.ct-l.ct-dl span b{white-space:normal;overflow-wrap:anywhere;line-height:1.2}.ct-l.ct-kn small,.ct-l.ct-dl small{font:600 .8rem/1.2 var(--f-body)}.ct-l.ct-dl{border:0;width:100%;text-align:left;color:inherit;font:inherit;cursor:pointer}.ct-l.ct-dl>b{flex:none}
.ct .ib2{flex:none;width:40px;height:40px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--fg);display:grid;place-items:center;cursor:pointer}.ct .ib2 svg{width:18px;height:18px}
.ct-dg{padding:4px 16px 20px}.ct-dgr{display:grid;grid-template-columns:minmax(0,1fr) 62px 62px 52px;gap:7px 8px;align-items:center}.ct-dgr>span{font-weight:700;line-height:1.2}.ct-dgr small{display:block;color:var(--muted);font:600 .76rem/1.3 var(--f-body)}.ct-dgr>small{text-align:center}.ct-dgr .in{text-align:center;padding:10px 4px;min-width:0}.ct-dgr>b{text-align:center;font-variant-numeric:tabular-nums}.ct-dgr b.bad,.ct-dg .err{color:#E11D48}.ct-dg .err{margin:0;font-size:.86rem}.ct-dg .err:empty{display:none}
.ct-dtp{display:flex;justify-content:space-between;margin:2px 0;padding:10px 12px;border-radius:12px;background:var(--surface-2);font-weight:700}.ct-dg h5{margin:4px 0 0;font:700 .95rem/1.3 var(--f-body)}.ct-dg h5 small{color:var(--muted);font-weight:600}
.ct-dg .ct-chips button.on{background:var(--fg);color:var(--bg)}.ct-dg .ct-chips button.sec{background:var(--accent);color:#fff}
.ct-yb .btn{justify-self:start;margin-top:6px;background:#fff!important;color:#3730A3!important}.ct-yh .btn{min-height:36px;padding:0 14px}
.ct-l.ct-yl>.ct-yn{flex:none;display:flex;gap:4px}.ct-yn u{width:8px;height:8px;border-radius:50%;background:color-mix(in srgb,var(--fg) 24%,transparent)}.ct-yn u.d{background:#16A34A}
.ct-yr{display:block;width:100%;max-height:62vh;object-fit:contain;border-radius:12px;background:#fff;border:1px solid var(--line)}.ct-yr.kck{max-height:26vh}
.ct-ym{display:flex;align-items:center;gap:8px;margin:0;color:var(--muted);font-weight:600}.ct-ym .sp{flex:1}.ct-yk{padding:5px 10px;border-radius:999px;background:var(--c);color:#fff;font-size:.8rem;font-weight:700}
.ct-dg .ib2{flex:none;width:40px;height:40px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--fg);display:grid;place-items:center;cursor:pointer}.ct-dg .ib2 svg{width:18px;height:18px}
.ct-sk{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.ct-sk button{display:grid;place-items:center;min-height:48px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--fg);font:800 1.05rem/1 var(--f-body);cursor:pointer}.ct-sk button.on{background:var(--fg);color:var(--bg)}
.ct-sk button.y-dg{background:#15803D;border-color:#15803D;color:#fff}.ct-sk button.y-yl{background:#DC2626;border-color:#DC2626;color:#fff}.ct-yc,.ct-ys{display:grid;gap:8px}.ct-yc[hidden]{display:none}.ct-ys:empty{display:none}
.ct-ys .ct-on{margin:0}.ct-yc .row,.ct-ys .row{padding:0;min-height:0}.ct-on.up{box-shadow:inset 4px 0 0 #16A34A}.ct-on.dn{box-shadow:inset 4px 0 0 #DC2626}
.ct-e{color:var(--muted);text-align:center;padding:14px 0}
@keyframes ctIn{from{opacity:0;transform:translateY(12px)}}
@media (prefers-reduced-motion:reduce){.ct{animation:none}.ct-ring .fg{transition:none}}`;
function css(){if(document.getElementById("ctCss"))return;const s=document.createElement("style");s.id="ctCss";s.textContent=CSS;document.head.appendChild(s)}
/* ---------- görünümler ---------- */
function vBugun(o){const t=today(o),h=[];
 if(t){if(t.cur)h.push(`<div class="ct-card ct-now"><small>Şu an</small><b>${esc(t.cur.ad)}</b><span>${hm(t.cur.b)}'de bitiyor, ${t.cur.b-t.m} dk kaldı${t.next?" · sonra "+esc(t.next.ad):""}</span></div>`);
  else if(t.next)h.push(`<div class="ct-card ct-now"><small>Sıradaki ders</small><b>${esc(t.next.ad)}</b><span>${hm(t.next.a)} · ${t.next.a-t.m} dk sonra</span></div>`);
  h.push(`<div class="ct-card"><h3>${I("clock")}${GUN[t.wd-1]} dersleri</h3>${t.list.length?t.list.map(x=>`<div class="ct-l${t.cur===x?" on":x.b<=t.m?" past":""}" style="--c:${dc(x.ad)}"><i></i><b>${esc(x.ad)}</b><small>${hm(x.a)}-${hm(x.b)}</small></div>`).join(""):`<p class="ct-e">Bugünün programı boş. Program sekmesinden ekle.</p>`}</div>`)}
 else h.push(`<div class="ct-card ct-now"><small>Hafta sonu</small><b>Bugün okul yok</b><span>Pazartesi için ödevlerine bir bak.</span></div>`);
 const yv=vakti(o).length;if(yv)h.push(`<div class="ct-card ct-yh"><h3>${I("flag")}${yv} yanlış soru tekrar bekliyor<span class="sp"></span><button type="button" class="btn" data-ct="ygo">Başla</button></h3></div>`);
 const hw=o.hw.filter(x=>!x.done).sort((a,b)=>a.due<b.due?-1:1).slice(0,4);h.push(`<div class="ct-card"><h3>${I("edit")}Ödevler<span class="sp"></span><button type="button" class="lnk" data-ct-tab="hw">Tümü</button></h3>${hw.length?hw.map(hwRow).join(""):`<p class="ct-e">Bekleyen ödev yok.</p>`}</div>`);
 const ex=exList(o)[0];if(ex)h.push(`<div class="ct-card"><h3>${I("flag")}En yakın sınav</h3>${exRow(ex)}</div>`);
 h.push(friendsCard());return h.join("")}
function vProg(o){const sl=slots(o.bell),wd=new Date(now()).getDay();let h=`<div class="ct-card"><h3>${I("grid")}Haftalık program</h3><p class="muted" style="margin:0;font-size:.84rem">Boş kareye dokun, dersi seç.</p><div class="ct-grid"><span></span>${["Pzt","Sal","Çar","Per","Cum"].map((g,i)=>`<span class="hd${i+1===wd?" td":""}">${g}</span>`).join("")}`;
 sl.forEach((x,i)=>{h+=`<span class="tm">${hm(x[0])}</span>`;for(let d=1;d<=5;d++){const ad=(o.prog[d]||[])[i]||"";h+=`<button type="button" class="${ad?"f":""}" style="--c:${dc(ad)}" data-ct-cell="${d}_${i}">${esc(ad)}</button>`}});
 h+=`</div></div><div class="ct-card"><h3>${I("gear")}Ders saatleri</h3><div class="ct-form"><div class="row"><label>İlk ders<input class="in" type="time" id="ctS" value="${esc(o.bell.s)}"></label><label>Ders (dk)<input class="in" type="number" id="ctL" min="20" max="90" value="${o.bell.l}"></label></div>
 <div class="row"><label>Teneffüs (dk)<input class="in" type="number" id="ctB" min="0" max="40" value="${o.bell.b}"></label><label>Ders sayısı<input class="in" type="number" id="ctN" min="1" max="10" value="${o.bell.n}"></label></div>
 <div class="row"><label>Öğle arası şu dersten sonra<input class="in" type="number" id="ctLU" min="1" max="10" value="${o.bell.lu}"></label><label>Öğle arası (dk)<input class="in" type="number" id="ctLL" min="0" max="90" value="${o.bell.lul}"></label></div>
 <button type="button" class="btn" data-ct="bell">Saatleri kaydet</button></div></div>`;return h}
const hwRow=x=>{const d=daysTo(x.due);return`<div class="ct-hw${x.done?" done":""}" data-ct-hw="${esc(x.id)}"><button type="button" class="ck" data-ct-done="${esc(x.id)}" aria-label="Bitti">${x.done?I("check"):""}</button><span class="tx"><span class="t">${esc(x.t)}</span><small class="${!x.done&&d<0?"late":""}">${esc(x.d)} · ${d<0?Math.abs(d)+" gün gecikti":d===0?"bugün teslim":d===1?"yarın teslim":d+" gün sonra"}</small></span><button type="button" class="dl" data-ct-del="hw:${esc(x.id)}" aria-label="Sil">${I("trash")}</button></div>`};
function vHw(o){const L2=o.hw.slice().sort((a,b)=>(a.done-b.done)||(a.due<b.due?-1:1));
 return`<div class="ct-card"><h3>${I("add")}Ödev ekle</h3><div class="ct-form"><div class="ct-chips" id="ctHwD">${dersler(o).map(d=>`<button type="button" style="--c:${dc(d)}" data-ct-hwd="${esc(d)}">${esc(d)}</button>`).join("")}</div>
 <textarea class="in" id="ctHwT" rows="2" maxlength="140" placeholder="Ödev ne? Örn. 45. sayfadaki sorular"></textarea><div class="row"><input class="in" type="date" id="ctHwDue" value="${ymd(now()+864e5)}"><button type="button" class="btn" data-ct="hwadd">Ekle</button></div></div></div>
 <div class="ct-card"><h3>${I("edit")}Ödevlerin</h3>${L2.length?L2.map(hwRow).join(""):`<p class="ct-e">Henüz ödev yok.</p>`}</div>`}
function exList(o){const L2=o.ex.filter(x=>daysTo(x.at)>=0).map(x=>({...x}));try{if(typeof OKUL_LGS!=="undefined"&&OKUL_LGS>now())L2.push({id:"lgs",t:"LGS",at:ymd(+OKUL_LGS),fix:1})}catch(e){}return L2.sort((a,b)=>a.at<b.at?-1:1)}
const exRow=x=>{const d=daysTo(x.at);return`<div class="ct-ex" style="--c:${dc(x.t)}"><span class="n">${d===0?"Bugün":d}${d?`<small>gün</small>`:""}</span><span class="tx"><b>${esc(x.t)}</b><small>${new Date(dayOf(x.at)).toLocaleDateString("tr-TR",{day:"numeric",month:"long",weekday:"long"})}</small></span>${x.fix?"":`<button type="button" class="dl" data-ct-del="ex:${esc(x.id)}" aria-label="Sil" style="border:0;background:none;color:var(--muted);cursor:pointer">${I("trash")}</button>`}</div>`};
function vEx(o){const L2=exList(o);return`<div class="ct-card"><h3>${I("add")}Sınav ekle</h3><div class="ct-form"><input class="in" id="ctExT" maxlength="40" placeholder="Örn. Matematik 1. yazılı"><div class="row"><input class="in" type="date" id="ctExAt" value="${ymd(now()+7*864e5)}"><button type="button" class="btn" data-ct="exadd">Ekle</button></div></div></div>
 <div class="ct-card"><h3>${I("flag")}Geri sayımlar</h3>${L2.length?L2.map(exRow).join(""):`<p class="ct-e">Yaklaşan sınav yok.</p>`}</div>`}
function friendsCard(){const L2=(typeof humans==="function"?humans():[]).filter(u=>u!==S.uid).map(u=>[u,(P(u)||{}).cal]).filter(([,c])=>c&&+c.u>Date.now());
 return`<div class="ct-card"><h3>${I("users")}Şu an ders çalışanlar</h3>${L2.length?L2.map(([u,c])=>`<div class="ct-fr">${avatar(u,30,{click:false,ring:false})}<b>${esc(P(u).name||P(u).username||"")}</b><small>${c.d?esc(c.d)+" · ":""}${Math.ceil((c.u-Date.now())/6e4)} dk</small></div>`).join(""):`<p class="ct-e" style="padding:6px 0">Şu an kimse çalışmıyor. Odak'tan başlat, arkadaşların görsün.</p>`}</div>`}
const dersler=o=>{const s=new Set();for(let d=1;d<=5;d++)for(const x of o.prog[d]||[])if(x)s.add(x);return[...s,...DERS.filter(x=>!s.has(x))].slice(0,14)};
function vOdak(o){const r=o.run&&o.run.end>now()?o.run:null,len=r?r.len:(o.lastLen||25);const C=2*Math.PI*96;
 const wk=[];for(let i=6;i>=0;i--){const k=ymd(now()-i*864e5);wk.push([new Date(dayOf(k)).toLocaleDateString("tr-TR",{weekday:"short"}),o.foc.log[k]||0])}const mx=Math.max(25,...wk.map(x=>x[1]));const tot=wk.reduce((a,x)=>a+x[1],0);
 return`<div class="ct-card ct-odak"><div class="ct-cw">${typeof cwSvg==="function"?cwSvg(r?{prop:"book",eyes:"down"}:{eyes:"happy",arms:"up"}):""}</div>
 <div class="ct-ring"><svg class="ct-rs" viewBox="0 0 220 220"><circle class="bg" cx="110" cy="110" r="96"/><circle class="fg" id="ctRing" cx="110" cy="110" r="96" stroke-dasharray="${C}" stroke-dashoffset="${r?C*(1-(r.end-now())/(r.len*6e4)):0}"/></svg><div class="ct-in"><b id="ctTm">${r?tfmt(r.end-now()):hm(len).replace(/^00:/,"")+":00"}</b><small>${r?esc(r.d||"Odak"):"hazır"}</small></div></div>
 ${r?`<button type="button" class="btn sec" data-ct="stop">Bitir</button>`:`<div class="ct-len">${[15,25,45].map(n=>`<button type="button" class="${n===len?"on":""}" data-ct-len="${n}">${n} dk</button>`).join("")}</div><div class="ct-chips">${dersler(o).slice(0,8).map(d=>`<button type="button" class="${o.lastD===d?"":"x"}" style="--c:${dc(d)}" data-ct-od="${esc(d)}">${esc(d)}</button>`).join("")}</div><button type="button" class="btn" data-ct="go">${I("play")}Başlat</button>`}
 <p class="muted" style="margin:0;font-size:.84rem">Clawd seninle çalışır. Başlatınca arkadaşların "şu an ders çalışıyor" diye görür.</p></div>
 <div class="ct-card"><h3>${I("trophy")}Bu hafta ${Math.floor(tot/60)?Math.floor(tot/60)+" sa ":""}${tot%60} dk<span class="sp"></span><small class="muted">${o.foc.n} oturum</small></h3><div class="ct-wk">${wk.map(([g,m])=>`<div><i style="height:${Math.max(2,m/mx*52)}px"></i>${esc(g)}</div>`).join("")}</div></div>${friendsCard()}`}
/* ---------- LGS denemeleri (10.2) ----------
   den:[{id,t,at(YYYY-MM-DD),r:{tr:[d,y]…},k:["mat|Üslü İfadeler"…]}]; net = doğru − yanlış/3. Boş bırakılan ders denemede yok sayılır; toplam grafiğe altı dersi de olanlar girer. */
const LG=[["tr","Türkçe",20,4],["mat","Matematik",20,4],["fen","Fen Bilimleri",20,4],["ink","T.C. İnkılap Tarihi",10,1],["din","Din Kültürü",10,1],["ing","İngilizce",10,1]];
const KONU={tr:["Sözcükte Anlam","Cümlede Anlam","Paragraf","Sözel Mantık","Görsel ve Tablo","Fiilimsiler","Cümlenin Ögeleri","Fiilde Çatı","Cümle Türleri","Anlatım Bozukluğu","Yazım Kuralları","Noktalama","Söz Sanatları","Metin Türleri"],
 mat:["Çarpanlar ve Katlar","Üslü İfadeler","Kareköklü İfadeler","Veri Analizi","Olasılık","Cebirsel İfadeler","Özdeşlikler","Doğrusal Denklemler","Eşitsizlikler","Üçgenler","Eşlik ve Benzerlik","Dönüşüm Geometrisi","Geometrik Cisimler"],
 fen:["Mevsimler ve İklim","DNA ve Genetik Kod","Basınç","Madde ve Endüstri","Basit Makineler","Enerji ve Çevre","Elektrik"],
 ink:["Bir Kahraman Doğuyor","Milli Uyanış","Ya İstiklal Ya Ölüm","Atatürkçülük","Demokratikleşme","Dış Politika","Atatürk'ün Ölümü ve Sonrası"],
 din:["Kader İnancı","Zekât ve Sadaka","Din ve Hayat","Hz. Muhammed'in Örnekliği","Kur'an ve Özellikleri"],
 ing:["Friendship","Teen Life","In the Kitchen","On the Phone","The Internet","Adventures","Tourism","Chores","Science","Natural Forces"]};
const net=r=>r?r[0]-r[1]/3:0,nf=(v,k)=>(Math.round(v*100)/100).toFixed(k??2).replace(/(\.\d*?)0+$/,"$1").replace(/\.$/,"").replace(".",","),tam=x=>LG.every(g=>x.r[g[0]]),top=x=>LG.reduce((a,g)=>a+net(x.r[g[0]]),0);
const denS=o=>o.den.slice().sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:(a.c||0)-(b.c||0)),tar=(s,f)=>new Date(dayOf(s)).toLocaleDateString("tr-TR",f||{day:"numeric",month:"short"});
function ders3(o){const D=denS(o);return LG.map(([k,ad,n,kt])=>{const v=D.filter(x=>x.r[k]).map(x=>net(x.r[k])),a=v.slice(-3),b=v.slice(-6,-3),f=q=>q.reduce((x,y)=>x+y,0)/q.length;return{k,ad,n,kt,s:a.length,o:a.length?f(a):0,e:b.length?f(a)-f(b):null}})}
/* eksik konular: yanlış işaretlenip o denemeden sonra "çalıştım" denmemiş olanlar */
function eksik(o){const M={};for(const x of o.den)for(const k of x.k||[]){const t=x.c||dayOf(x.at);if((o.kn[k]||0)>t)continue;const q=M[k]=M[k]||{k,n:0,t:0};q.n++;q.t=Math.max(q.t,t)}return Object.values(M).sort((a,b)=>b.n-a.n||b.t-a.t)}
const dersAd=k=>(LG.find(g=>g[0]===k.split("|")[0])||[])[1]||"",konuAd=k=>k.split("|").slice(1).join("|");
function grafik(T,hdf,sec){const V=T.slice(-10),W=320,H=132,y0=14,y1=108,v=V.map(top),mn=Math.max(0,Math.floor((Math.min(...v,hdf||90)-4)/20)*20),mx=Math.min(100,Math.max(mn+20,Math.ceil((Math.max(...v,hdf||0)+1)/20)*20)),Y=q=>y1-(q-mn)/(mx-mn)*(y1-y0),X=i=>V.length<2?170:40+i*(258/(V.length-1));
 const iz=[];for(let q=mn;q<=mx;q+=(mx-mn)/2)iz.push(q);
 return`<svg class="ct-gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Son ${V.length} denemenin toplam neti: ${v.map(q=>nf(q)).join(", ")}">${iz.map(q=>`<line class="iz" x1="30" x2="312" y1="${Y(q)}" y2="${Y(q)}"/><text x="24" y="${Y(q)+3.5}" text-anchor="end">${nf(q,0)}</text>`).join("")}
 ${hdf?`<line class="hd" x1="30" x2="312" y1="${Y(hdf)}" y2="${Y(hdf)}"/>`:""}${V.length>1?`<polyline points="${v.map((q,i)=>X(i).toFixed(1)+","+Y(q).toFixed(1)).join(" ")}"/>`:""}
 ${V.map((x,i)=>`<circle class="${x.id===sec?"on":""}" cx="${X(i).toFixed(1)}" cy="${Y(v[i]).toFixed(1)}" r="${x.id===sec?6:4}"/>`).join("")}
 ${V.map((x,i)=>i===0||i===V.length-1?`<text x="${X(i).toFixed(1)}" y="126" text-anchor="${V.length<2?"middle":i?"end":"start"}">${esc(tar(x.at))}</text>`:"").join("")}
 ${V.map((x,i)=>{const g=Math.max(12,129/Math.max(1,V.length-1)),a=Math.max(0,X(i)-g);return`<rect data-ct-dsec="${esc(x.id)}" x="${a.toFixed(1)}" y="0" width="${(Math.min(W,X(i)+g)-a).toFixed(1)}" height="${H}" fill="transparent"/>`}).join("")}</svg>`}
function vDen(o){const D=denS(o),T=D.filter(tam),h=[],lgs=typeof OKUL_LGS!=="undefined"&&OKUL_LGS>now()?daysTo(ymd(+OKUL_LGS)):0;
 if(!D.length)return`<div class="ct-card"><h3>${I("flag")}LGS denemeleri</h3><p style="margin:0">Deneme sonuçlarını gir. Netlerin nasıl gidiyor, en çok neti hangi derste kaybediyorsun, hangi konular eksik, hepsi burada çıksın.</p>${lgs?`<small class="muted">LGS'ye ${lgs} gün var.</small>`:""}<button type="button" class="btn" data-ct="denadd">${I("add")}İlk denemeni gir</button></div>`;
 const x=T.find(q=>q.id===(L&&L._ds))||T[T.length-1];
 if(x){const i=T.indexOf(x),f=i?top(x)-top(T[i-1]):null;h.push(`<div class="ct-card ct-dt"><div class="ct-dh"><span><small>${esc(x.t)} · ${tar(x.at,{day:"numeric",month:"long"})}</small><b>${nf(top(x))}<i>/90 net</i></b></span>${f!=null&&Math.abs(f)>=.01?`<em class="${f>0?"up":"dn"}">${f>0?"▲":"▼"} ${nf(Math.abs(f))}<small>öncekine göre</small></em>`:""}</div>
  ${T.length>1?grafik(T,o.hdf,x.id):""}<div class="ct-df">${o.hdf?`<span>Hedef ${nf(o.hdf)} net${top(T[T.length-1])>=o.hdf?", ulaştın":`, ${nf(o.hdf-top(T[T.length-1]))} kaldı`}</span>`:"<span></span>"}<button type="button" class="lnk" data-ct="hdf">${o.hdf?"Hedefi değiştir":"Hedef koy"}</button></div></div>`)}
 h.push(`<button type="button" class="btn" data-ct="denadd">${I("add")}Deneme ekle</button>`);
 const A=ders3(o).filter(q=>q.s),en=A.slice().sort((a,b)=>(b.n-b.o)*b.kt-(a.n-a.o)*a.kt)[0];
 h.push(`<div class="ct-card"><h3>${I("grid")}Ders ders<span class="sp"></span><small class="muted">son 3 deneme</small></h3>${A.map(q=>`<div class="ct-dr"><span>${esc(q.ad)}</span><i><u style="width:${Math.max(0,q.o/q.n*100).toFixed(1)}%"></u></i><b>${nf(q.o,1)}<small>/${q.n}</small></b><em class="${q.e==null||Math.abs(q.e)<.05?"":q.e>0?"up":"dn"}">${q.e==null||Math.abs(q.e)<.05?"":(q.e>0?"▲":"▼")+nf(Math.abs(q.e),1)}</em></div>`).join("")}
  ${en&&en.n-en.o>=1?`<p class="ct-on">En çok <b>${esc(en.ad)}</b> kazandırır: ortalama ${nf(en.n-en.o,1)} net boşta${en.kt>1?`, üstelik ${en.kt} katsayılı`:""}.</p>`:""}</div>`);
 const E=eksik(o);h.push(`<div class="ct-card"><h3>${I("edit")}Eksik konular${E.length?`<span class="sp"></span><small class="muted">${E.length} konu</small>`:""}</h3>${E.length?E.slice(0,L&&L._ek?99:6).map(q=>`<div class="ct-l ct-kn" style="--c:${dc(dersAd(q.k))}"><i></i><span><b>${esc(konuAd(q.k))}</b><small>${esc(dersAd(q.k))} · ${q.n} denemede yanlış</small></span><button type="button" class="ib2" data-ct-ko="${esc(q.k)}" aria-label="Bu dersi çalış">${I("play")}</button><button type="button" class="ib2" data-ct-kc="${esc(q.k)}" aria-label="Çalıştım">${I("check")}</button></div>`).join("")+(E.length>6&&!(L&&L._ek)?`<button type="button" class="lnk" data-ct="ek">${E.length-6} konu daha</button>`:"")+`<small class="muted">Çalışınca tike dokun. Sonraki denemede yine yanlış çıkarsa geri gelir.</small>`:`<p class="ct-e">Deneme eklerken yanlış çıkan konuları işaretle, burada birikir.</p>`}</div>`);
 h.push(`<div class="ct-card"><h3>${I("flag")}Denemelerin</h3>${D.slice().reverse().map(q=>`<button type="button" class="ct-l ct-dl" data-ct-den="${esc(q.id)}"><span><b>${esc(q.t)}</b><small>${tar(q.at,{day:"numeric",month:"long",year:"numeric"})}</small></span><b>${nf(top(q))}<small>/${LG.filter(g=>q.r[g[0]]).reduce((a,g)=>a+g[2],0)}</small></b></button>`).join("")}</div>`);
 return h.join("")}
function denSheet(id){const o=st(),x=id?o.den.find(q=>q.id===id):null,K2=new Set(x&&x.k||[]);let ac="";
 const l=sheet("ctden",x?"Denemeyi düzenle":"Deneme ekle",`<div class="ct-form ct-dg"><div class="row"><input class="in" id="dnT" maxlength="40" placeholder="Denemenin adı" value="${esc(x?x.t:"")}"><input class="in" type="date" id="dnA" max="${ymd(now())}" value="${x?x.at:ymd(now())}"></div>
 <div class="ct-dgr"><span></span><small>Doğru</small><small>Yanlış</small><small>Net</small>${LG.map(([k,ad,n])=>`<span>${esc(ad)}<small>${n} soru</small></span>${[0,1].map(j=>`<input class="in" inputmode="numeric" pattern="[0-9]*" maxlength="2" data-dn="${k}${j}" aria-label="${esc(ad)} ${j?"yanlış":"doğru"}" value="${x&&x.r[k]?x.r[k][j]:""}">`).join("")}<b data-dnn="${k}">–</b>`).join("")}</div>
 <p class="ct-dtp"><span>Toplam</span><b id="dnTop">0</b></p><h5>Hangi konularda yanlış çıktı? <small>istersen</small></h5><div class="ct-chips" id="dnD">${LG.map(([k,ad])=>`<button type="button" class="x" data-dnd="${k}">${esc(ad)}</button>`).join("")}</div><div class="ct-chips" id="dnK"></div>
 <p class="err" id="dnE" role="alert"></p><button type="button" class="btn" data-dnok>Kaydet</button>${x?`<button type="button" class="btn sec" data-dnsil>Denemeyi sil</button>`:""}</div>`,{tall:true});
 const q=s=>l.querySelector(s),al=k=>[0,1].map(j=>q(`[data-dn="${k}${j}"]`).value.trim());
 const hes=()=>{let t=0,e="";const r={};for(const [k,ad,n] of LG){const v=al(k),el=q(`[data-dnn="${k}"]`);if(!v[0]&&!v[1]){el.textContent="–";continue}const a=v.map(z=>/^\d*$/.test(z)?+z:NaN),kt=a.some(isNaN)||a[0]+a[1]>n;el.classList.toggle("bad",kt);if(kt){el.textContent="!";e=e||`${ad}: doğru ve yanlış toplamı en çok ${n} olabilir.`;continue}r[k]=a;t+=net(a);el.textContent=nf(net(a))}q("#dnTop").textContent=nf(t)+" net";q("#dnE").textContent=e;return e?null:r};
 const kz=()=>{for(const b of l.querySelectorAll("[data-dnd]")){const n=[...K2].filter(k=>k.startsWith(b.dataset.dnd+"|")).length;b.classList.toggle("on",b.dataset.dnd===ac);b.textContent=LG.find(g=>g[0]===b.dataset.dnd)[1]+(n?" "+n:"")}
  q("#dnK").innerHTML=ac?KONU[ac].map(a=>{const k=ac+"|"+a;return`<button type="button" class="x${K2.has(k)?" sec":""}" aria-pressed="${K2.has(k)}" data-dnk="${esc(k)}">${esc(a)}</button>`}).join(""):""};
 l.addEventListener("input",hes);hes();kz();
 l.addEventListener("click",e=>{const d=e.target.closest("[data-dnd]");if(d){ac=ac===d.dataset.dnd?"":d.dataset.dnd;return kz()}
  const k=e.target.closest("[data-dnk]");if(k){const v=k.dataset.dnk;K2.has(v)?K2.delete(v):K2.add(v);return kz()}
  if(e.target.closest("[data-dnsil]"))return dialog("Deneme silinsin mi?",esc(x.t)+" ve netleri silinir.",[{label:"Vazgeç",cls:"sec"},{label:"Sil",cls:"danger",fn:()=>{const o2=st();o2.den=o2.den.filter(z=>z.id!==id);save(o2);closeLayer("ctden");paint()}}]);
  if(!e.target.closest("[data-dnok]"))return;const r=hes();if(!r)return;if(!Object.keys(r).length)return void(q("#dnE").textContent="En az bir dersin sonucunu yaz.");
  const at=q("#dnA").value;if(!/^\d{4}-\d\d-\d\d$/.test(at)||daysTo(at)>0)return void(q("#dnE").textContent="Denemenin tarihini seç.");
  const o2=st();let t=q("#dnT").value.trim().slice(0,40);t=t?(typeof cleanText==="function"?cleanText(t):t):x?x.t:(o2.den.length+1)+". deneme";
  const eski=denS(o2).filter(tam).filter(z=>z.id!==id).map(top),y={id:id||Math.random().toString(36).slice(2,9),t,at,r,k:[...K2],c:x&&x.c||Date.now()};
  o2.den=id?o2.den.map(z=>z.id===id?y:z):[...o2.den,y].slice(-150);save(o2);if(L)L._ds=y.id;closeLayer("ctden");paint();
  const rekor=!id&&tam(y)&&eski.length&&top(y)>Math.max(...eski);toast(rekor?"Yeni rekorun: "+nf(top(y))+" net!":"Deneme kaydedildi");if(rekor&&!kbReduce()&&typeof gunConfetti==="function")gunConfetti(false)})}
function hdfSheet(){const o=st();const l=sheet("cthdf","Hedef netin",`<div class="ct-form ct-dg"><p class="muted" style="margin:0">LGS'de toplam 90 soru var. Grafikte hedefin çizgi olarak görünür.</p><input class="in" id="hdN" inputmode="numeric" maxlength="2" placeholder="Örn. 70" value="${o.hdf||""}"><p class="err" role="alert"></p><button type="button" class="btn" data-hd>Kaydet</button>${o.hdf?`<button type="button" class="btn sec" data-hd0>Hedefi kaldır</button>`:""}</div>`);
 l.addEventListener("click",e=>{const o2=st();if(e.target.closest("[data-hd0]"))o2.hdf=0;else if(e.target.closest("[data-hd]")){const v=l.querySelector("#hdN").value.trim();if(!/^\d+$/.test(v)||+v<1||+v>90)return void(l.querySelector(".err").textContent="1 ile 90 arasında bir sayı yaz.");o2.hdf=+v}else return;save(o2);closeLayer("cthdf");paint()})}
/* ---------- yanlış defteri (10.3) ----------
   yn:[{id,k(ders),t(konu),cv("A"…"D"|""),nt(not),c(eklendi),n(kaç kez üst üste doğru),s(sıradaki gün YYYY-MM-DD),b(öğrenildi),m}]; sorunun resmi kişinin kendi belgesi
   data/users/<uid>/yd-<id> = {i:dataURL}, yalnızca soru açılınca okunur (YR bellekte tutar). Tekrar aralığı ARA gün; yanlışta başa döner. */
const ARA=[1,3,7,21],YR=new Map(),yrY=id=>"data/users/"+S.uid+"/yd-"+id,bug=()=>ymd(now()),gun=n=>{const d=new Date(now());d.setDate(d.getDate()+n);return ymd(d.getTime())};
const vakti=o=>o.yn.filter(x=>!x.b&&x.s<=bug()).sort((a,b)=>a.s<b.s?-1:a.s>b.s?1:a.c-b.c);
const lgAd=k=>(LG.find(g=>g[0]===k)||[])[1]||"Soru",neZ=x=>{if(x.b)return"öğrenildi";const d=daysTo(x.s);return d<=0?"bugün":d===1?"yarın":d+" gün sonra"};
async function yrAl(id){if(YR.has(id))return YR.get(id);const d=await DB.get(yrY(id));const i=d&&typeof d.i==="string"&&/^data:image\/jpeg;base64,/.test(d.i)?d.i:"";if(i)YR.set(id,i);return i}
function vYan(o){const A=o.yn;if(!A.length)return`<div class="ct-card"><h3>${I("flag")}Yanlış defteri</h3><p style="margin:0">Yapamadığın sorunun fotoğrafını çek. Kadraj onu 1, 3, 7 ve 21 gün sonra sana yeniden sorsun. Dördünü de bilince soru öğrenildi sayılır.</p><button type="button" class="btn" data-ct="yadd">${I("camera")}İlk soruyu ekle</button></div>`;
 const V=vakti(o),h=[],yk=A.filter(x=>!x.b).sort((a,b)=>a.s<b.s?-1:1)[0];
 h.push(V.length?`<div class="ct-card ct-now ct-yb"><small>Tekrar zamanı</small><b>${V.length} soru seni bekliyor</b><button type="button" class="btn" data-ct="ygo">${I("play")}Başla</button></div>`:`<div class="ct-card"><h3>${I("check")}Bugünlük tamam</h3><p class="muted" style="margin:0">${yk?`Sıradaki soru ${neZ(yk)}.`:"Defterindeki bütün soruları öğrendin."}</p></div>`);
 h.push(`<button type="button" class="btn" data-ct="yadd">${I("camera")}Soru ekle</button>`);
 const say=k=>A.filter(x=>x.k===k&&!x.b).length,D=LG.filter(g=>say(g[0])),f=L&&D.some(g=>g[0]===L._yf)?L._yf:"";const G=A.filter(x=>!x.b&&(!f||x.k===f)).sort((a,b)=>a.s<b.s?-1:a.s>b.s?1:a.c-b.c),B=A.filter(x=>x.b).sort((a,b)=>(b.m||0)-(a.m||0));
 const sat=x=>`<button type="button" class="ct-l ct-dl ct-yl" style="--c:${dc(lgAd(x.k))}" data-ct-y="${esc(x.id)}"><i></i><span><b>${esc(x.t||lgAd(x.k))}</b><small>${x.t?esc(lgAd(x.k))+" · ":""}${neZ(x)}</small></span><span class="ct-yn" aria-label="${x.b?4:x.n}/4">${ARA.map((_,i)=>`<u class="${x.b||i<x.n?"d":""}"></u>`).join("")}</span></button>`;
 if(G.length||f)h.push(`<div class="ct-card"><h3>${I("edit")}Soruların<span class="sp"></span><small class="muted">${G.length} soru</small></h3>${D.length>1?`<div class="ct-chips">${D.map(g=>`<button type="button" class="${f===g[0]?"":"x"}" style="--c:${dc(g[1])}" aria-pressed="${f===g[0]}" data-ct-yf="${g[0]}">${esc(g[1])} ${say(g[0])}</button>`).join("")}</div>`:""}${G.slice(0,L&&L._yh?999:20).map(sat).join("")}${G.length>20&&!(L&&L._yh)?`<button type="button" class="lnk" data-ct="yh">${G.length-20} soru daha</button>`:""}</div>`);
 if(B.length)h.push(`<div class="ct-card"><h3>${I("trophy")}Öğrendiklerin<span class="sp"></span><small class="muted">${B.length} soru</small></h3>${L&&L._yb?B.map(sat).join(""):`<button type="button" class="lnk" data-ct="yb">Göster</button>`}</div>`);
 return h.join("")}
async function yanEkle(){if(st().yn.length>=200)return toast("Defter doldu (200 soru). Öğrendiklerinden birkaçını sil.");const r=await pickImage({title:"Sorunun fotoğrafı",draw:false});if(!r||!r.img||!L)return;
 const q=await kpvOpen(null,[{img:r.img}],{sade:"Soruyu kırp"});if(!q||!q[0]||!L)return;const im=q[0].img,w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=Math.min(1,1200/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
 const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);yanForm(null,encode(c,330000,.82))}
function yanForm(id,img){const o=st(),x=id?o.yn.find(q=>q.id===id):null;if(id&&!x)return;let k=x?x.k:o.sonY||"mat",t=x?x.t:"",cv=x?x.cv:"";
 const l=sheet("ctyf",x?"Soruyu düzenle":"Deftere ekle",`<div class="ct-form ct-dg">${img?`<img class="ct-yr kck" src="${img}" alt="Sorunun fotoğrafı">`:""}<h5>Ders</h5><div class="ct-chips" id="yfD"></div><h5>Konu <small>istersen</small></h5><div class="ct-chips" id="yfK"></div><h5>Doğru cevap <small>biliyorsan</small></h5><div class="ct-sk" id="yfC"></div>
 <h5>Püf noktası <small>istersen</small></h5><textarea class="in" id="yfN" rows="2" maxlength="160" placeholder="Örn. Önce paydaları eşitle">${esc(x?x.nt:"")}</textarea><button type="button" class="btn" data-yfok>Kaydet</button></div>`,{tall:true});
 const q=s=>l.querySelector(s),ciz=()=>{q("#yfD").innerHTML=LG.map(g=>`<button type="button" class="x${k===g[0]?" on":""}" aria-pressed="${k===g[0]}" data-yfd="${g[0]}">${esc(g[1])}</button>`).join("");q("#yfK").innerHTML=KONU[k].map(a=>`<button type="button" class="x${t===a?" sec":""}" aria-pressed="${t===a}" data-yfk="${esc(a)}">${esc(a)}</button>`).join("");
  q("#yfC").innerHTML=["A","B","C","D"].map(a=>`<button type="button" class="${cv===a?"on":""}" aria-pressed="${cv===a}" data-yfc="${a}">${a}</button>`).join("")};ciz();let is=0;
 l.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.yfd){if(k!==b.dataset.yfd){k=b.dataset.yfd;t=""}return ciz()}if(b.dataset.yfk){t=t===b.dataset.yfk?"":b.dataset.yfk;return ciz()}if(b.dataset.yfc){cv=cv===b.dataset.yfc?"":b.dataset.yfc;return ciz()}
  if(!b.matches("[data-yfok]")||is)return;is=1;b.disabled=true;let nt=q("#yfN").value.replace(/\s+/g," ").trim().slice(0,160);if(typeof cleanText==="function")nt=cleanText(nt);
  if(x){const o2=st();o2.yn=o2.yn.map(z=>z.id===id?{...z,k,t,cv,nt}:z);save(o2);closeLayer("ctyf");paint();return toast("Kaydedildi")}
  const n=Math.random().toString(36).slice(2,10);YR.set(n,img);const uid=S.uid;if(!await write(()=>DB.set(yrY(n),{i:img,at:Date.now()}))||S.uid!==uid){is=0;b.disabled=false;return}
  const o2=st();o2.sonY=k;o2.yn=[...o2.yn,{id:n,k,t,cv,nt,c:Date.now(),n:0,s:gun(ARA[0]),b:0}];save(o2);closeLayer("ctyf");paint();toast("Deftere eklendi. Yarın soracağım.")})}
function yanSil(id,son){dialog("Soru silinsin mi?","Fotoğrafı ve notu silinir.",[{label:"Vazgeç",cls:"sec"},{label:"Sil",cls:"danger",fn:()=>{const o=st();o.yn=o.yn.filter(z=>z.id!==id);save(o);YR.delete(id);write(()=>DB.del(yrY(id)),{quiet:true});son&&son();paint()}}])}
/* soru penceresi: SR = sıradaki soruların kimlikleri. Zamanı gelmemiş soruyu doğru yapmak sayılmaz, yanlış yapmak başa döndürür */
function yanSor(SR,top0){const id=SR[0],x=st().yn.find(q=>q.id===id);if(!x)return SR.length>1?yanSor(SR.slice(1),top0):undefined;const N=top0||SR.length,v=!x.b&&x.s<=bug();let bit=0;
 const l=sheet("ctys",N>1?`Soru ${N-SR.length+1} / ${N}`:x.t||lgAd(x.k),`<div class="ct-form ct-dg"><p class="ct-ym"><span class="ct-yk" style="--c:${dc(lgAd(x.k))}">${esc(lgAd(x.k))}</span>${x.t&&N>1?`<span>${esc(x.t)}</span>`:""}<span class="sp"></span><button type="button" class="ib2" data-yduz aria-label="Düzenle">${I("edit")}</button><button type="button" class="ib2" data-ysil aria-label="Sil">${I("trash")}</button></p>
 <div class="ct-yr0"><p class="ct-e">Soru yükleniyor…</p></div><div class="ct-yc">${x.cv?`<div class="ct-sk">${["A","B","C","D"].map(a=>`<button type="button" data-yc="${a}">${a}</button>`).join("")}</div><button type="button" class="btn sec" data-yc="-">Bilmiyorum</button>`:`<div class="row"><button type="button" class="btn sec" data-yc="-">Yapamadım</button><button type="button" class="btn" data-yc="+">Çözdüm</button></div>`}</div><div class="ct-ys" role="status"></div></div>`,{tall:true});
 yrAl(id).catch(()=>"").then(i=>{const e=l.querySelector(".ct-yr0");if(e)e.innerHTML=i?`<img class="ct-yr" src="${i}" alt="Sorunun fotoğrafı">`:`<p class="ct-e">Fotoğraf açılamadı. İnternetini kontrol et.</p>`});
 const son=()=>{closeLayer("ctys");if(SR.length>1)setTimeout(()=>L&&yanSor(SR.slice(1),N),60)};
 l.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;if(b.matches("[data-ysil]"))return yanSil(id,son);if(b.matches("[data-yduz]")){closeLayer("ctys");return yanForm(id,await yrAl(id).catch(()=>""))}
  if(b.matches("[data-yson]"))return son();if(b.matches("[data-yrota]"))return yanRota(id);if(b.matches("[data-yark]")){const i=await yrAl(id).catch(()=>"");if(!i)return toast("Fotoğraf açılamadı.");return otKisi(i,()=>{closeLayer("ctys");closeLayer("canta")})}const c=b.dataset.yc;if(!c||bit)return;bit=1;
  const ok=c==="+"||x.cv&&c===x.cv,o=st(),z=o.yn.find(q=>q.id===id);let m="";if(!z)return son();
  if(!ok){const t0=z.b;z.n=0;z.b=0;z.s=gun(ARA[0]);m=(x.cv?`Doğru cevap <b>${x.cv}</b>. `:"")+(t0?"Yeniden defterde, yarın soracağım.":"Yarın yine soracağım.")}
  else if(v){z.n++;if(z.n>=ARA.length){z.b=1;m="Bu soruyu öğrendin!"}else{z.s=gun(ARA[z.n]);m=`Doğru! ${ARA[z.n]} gün sonra yine soracağım.`}}else m=x.b?"Doğru! Hâlâ biliyorsun.":"Doğru! Sırası gelince yine soracağım.";
  if(!ok||v)save(o);vib(ok?15:30);if(ok&&z.b&&v&&!kbReduce()&&typeof gunConfetti==="function")gunConfetti(false);
  for(const a of l.querySelectorAll("[data-yc]")){a.disabled=true;if(x.cv&&a.dataset.yc===x.cv)a.classList.add("y-dg");else if(a===b&&!ok&&c!=="-")a.classList.add("y-yl")}
  if(!x.cv)l.querySelector(".ct-yc").hidden=true;else l.querySelector('.ct-yc>.btn').hidden=true;
  const y=l.querySelector(".ct-ys");y.innerHTML=`<p class="ct-on ${ok?"up":"dn"}">${m}</p>${x.nt?`<p class="ct-on"><small class="muted">Püf noktası</small><br>${esc(x.nt)}</p>`:""}${typeof otKisi==="function"&&!S.guest?`<button type="button" class="btn sec ct-ark" data-yark>${I("pen")}Arkadaşınla çöz</button>`:""}<div class="row">${typeof sendToBot==="function"&&BOT["bot:rota"]?`<button type="button" class="btn sec" data-yrota>${I("spark")}Rota'ya sor</button>`:""}<button type="button" class="btn" data-yson>${SR.length>1?"Sıradaki":"Bitti"}</button></div>`;y.scrollIntoView({block:"nearest"});paint()})}
async function yanRota(id){const x=st().yn.find(q=>q.id===id),i=await yrAl(id).catch(()=>"");if(!x||!i)return toast("Fotoğraf açılamadı.");closeLayer("ctys");closeLayer("canta");openChat("u:bot:rota");
 sendToBot("bot:rota",{img:i,text:`Bu ${lgAd(x.k)} sorusunu yapamadım${x.t?` (konu: ${x.t})`:""}${x.cv?`, doğru cevap ${x.cv} şıkkı`:""}. Adım adım, basitçe anlatır mısın?`})}
const tfmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
/* aynı sekme yeniden çizilince (odak bitti, ödev işaretlendi…) yarım yazılanlar ve seçili ders kalsın */
function paint(yeni){if(!L)return;const o=st();const b=L.querySelector("#ctB2");if(!b)return;const es=L._pt===tab&&!yeni?[...b.querySelectorAll("input[id],textarea[id]")].map(x=>[x.id,x.value,x===document.activeElement]):[];L._pt=tab;b.innerHTML=tab==="prog"?vProg(o):tab==="hw"?vHw(o):tab==="ex"?vEx(o):tab==="den"?vDen(o):tab==="yan"?vYan(o):tab==="odak"?vOdak(o):vBugun(o);
 for(const [id,v,f] of es){const x=document.getElementById(id);if(x&&b.contains(x)){x.value=v;if(f)x.focus({preventScroll:true})}}if(tab==="hw"&&L._hwd)hwdSec();
 for(const x of L.querySelectorAll("[data-ct-tab]"))if(x.closest(".ct-tabs"))x.classList.toggle("on",x.dataset.ctTab===tab);if(L._ts!==tab){L._ts=tab;requestAnimationFrame(()=>{const q=L&&L.querySelector(".ct-tabs"),x=q&&q.querySelector(".on");if(x)q.scrollLeft=x.offsetLeft-(q.clientWidth-x.offsetWidth)/2})}}
const hwdSec=()=>{for(const b of L.querySelectorAll("[data-ct-hwd]"))b.classList.toggle("x",b.dataset.ctHwd!==L._hwd)};
function tick(){const o=st();const r=o.run;if(r&&r.end<=now()&&!r.fin){finish(o,true);return}if(!L)return;if(tab==="odak"&&r&&r.end>now()){const t=L.querySelector("#ctTm"),g=L.querySelector("#ctRing");if(t)t.textContent=tfmt(r.end-now());if(g)g.style.strokeDashoffset=2*Math.PI*96*(1-(r.end-now())/(r.len*6e4))}
 if(tab==="bugun"&&Date.now()%60000<1000)paint()}
function calSet(v){if(!S.uid||S.guest)return;write(()=>DB.update("profiles/"+S.uid,{cal:v}),{quiet:true})}
function start(){const o=st();const len=o.lastLen||25,d=o.lastD||"";o.run={end:now()+len*6e4,len,d,t0:now()};save(o);calSet({u:o.run.end,d});vib(10);paint()}
function finish(o,done){const r=o.run;if(!r)return;const mins=done?r.len:Math.floor((now()-r.t0)/6e4);if(mins>0){const k=ymd(Math.min(now(),r.end));/* uygulama kapalıyken biten oturum bittiği güne yazılır */o.foc.log[k]=(o.foc.log[k]||0)+mins;const keys=Object.keys(o.foc.log).sort();while(keys.length>40)delete o.foc.log[keys.shift()]}
 if(done)o.foc.n++;o.run=null;save(o);calSet({u:0,d:""});
 if(done){try{const ac=new (window.AudioContext||window.webkitAudioContext)();[660,880,990].forEach((f,i)=>{const os=ac.createOscillator(),g=ac.createGain();os.frequency.value=f;g.gain.setValueAtTime(.06,ac.currentTime+i*.18);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+i*.18+.3);os.connect(g).connect(ac.destination);os.start(ac.currentTime+i*.18);os.stop(ac.currentTime+i*.18+.32)})}catch(e){}
  vib&&vib([80,60,80]);if(document.hidden&&typeof sysNote==="function")try{sysNote("Odak bitti","Harika! "+r.len+" dakika çalıştın. Biraz mola ver.","ct-odak")}catch(e){}
  toast("Odak bitti! "+r.len+" dk çalıştın, mola zamanı.");if(!kbReduce()&&typeof gunConfetti==="function"&&L)gunConfetti(false);try{achCheck(true)}catch(e){}}paint()}
function open(t){css();tab=t||"bugun";if(L&&L.isConnected){paint();return}
 L=openLayer("canta",`<div class="ct" role="dialog" aria-label="Okul Çantası"><div class="ct-h"><button type="button" data-ct="x" aria-label="Geri">${I("back")}</button><h1>Okul Çantası</h1></div><div class="ct-tabs">${TAB.map(([k,n])=>`<button type="button" data-ct-tab="${k}">${n}</button>`).join("")}</div><div class="ct-b" id="ctB2"></div></div>`,{noScrim:true,onClose:()=>{L=null;if(st().yz)esit()}});
 L.addEventListener("click",onClick);paint();esit()}
function cellSheet(d,i){const o=st();const cur=(o.prog[d]||[])[i]||"";
 const l=sheet("ctcell",GUN[d-1]+" · "+(i+1)+". ders",`<div class="ct-form" style="padding:4px 16px 18px"><div class="ct-chips">${DERS.map(x=>`<button type="button" style="--c:${dc(x)}" data-ct-pick="${esc(x)}">${esc(x)}</button>`).join("")}</div>
 <div class="row" style="display:flex;gap:8px"><input class="in" id="ctOwn" maxlength="24" placeholder="Başka bir ders adı" value="${esc(DERS.includes(cur)?"":cur)}" style="flex:1"><button type="button" class="btn" data-ct-pick="__own">Koy</button></div>${cur?`<button type="button" class="btn sec" data-ct-pick="">Boşalt</button>`:""}</div>`);
 l.addEventListener("click",e=>{const b=e.target.closest("[data-ct-pick]");if(!b)return;let v=b.dataset.ctPick;if(v==="__own")v=String(l.querySelector("#ctOwn").value||"").trim().slice(0,24);if(b.dataset.ctPick==="__own"&&!v)return;
  v=typeof cleanText==="function"?cleanText(v):v;const o2=st();const a=o2.prog[d]=(o2.prog[d]||[]).slice();while(a.length<=i)a.push("");a[i]=v;save(o2);closeLayer("ctcell");paint()})}
function onClick(e){const t=e.target;if(t.closest('[data-ct="x"]'))return closeLayer("canta");
 const tb=t.closest("[data-ct-tab]");if(tb){tab=tb.dataset.ctTab;return paint()}
 const c=t.closest("[data-ct-cell]");if(c){const [d,i]=c.dataset.ctCell.split("_").map(Number);return cellSheet(d,i)}
 const a=t.closest("[data-ct]");const o=st();
 if(a&&a.dataset.ct==="bell"){const v=id=>L.querySelector(id).value;const n=(x,lo,hi,df)=>{x=parseInt(x,10);return isFinite(x)?Math.max(lo,Math.min(hi,x)):df};
  o.bell={s:/^\d\d:\d\d$/.test(v("#ctS"))?v("#ctS"):"08:30",l:n(v("#ctL"),20,90,40),b:n(v("#ctB"),0,40,10),n:n(v("#ctN"),1,10,8),lu:n(v("#ctLU"),1,10,4),lul:n(v("#ctLL"),0,90,40)};save(o);toast("Ders saatleri kaydedildi");return paint(1)}
 const hd=t.closest("[data-ct-hwd]");if(hd){L._hwd=hd.dataset.ctHwd;return hwdSec()}
 if(a&&a.dataset.ct==="hwadd"){const tx=String(L.querySelector("#ctHwT").value||"").trim().slice(0,140),due=L.querySelector("#ctHwDue").value;if(!tx)return toast("Ödevi yaz.");if(!/^\d{4}-\d\d-\d\d$/.test(due))return toast("Teslim tarihini seç.");
  o.hw.push({id:Math.random().toString(36).slice(2,9),d:L._hwd||"Ödev",t:typeof cleanText==="function"?cleanText(tx):tx,due,done:0});if(o.hw.length>80)o.hw=o.hw.filter(x=>!x.done).slice(-80);save(o);L._hwd="";toast("Ödev eklendi");return paint(1)}
 const dn=t.closest("[data-ct-done]");if(dn){const x=o.hw.find(y=>y.id===dn.dataset.ctDone);if(x){x.done=x.done?0:1;save(o);if(x.done){vib(15);if(o.hw.every(y=>y.done)&&!kbReduce()&&typeof gunConfetti==="function")gunConfetti(false)}}return paint()}
 const dl=t.closest("[data-ct-del]");if(dl){const [k,id]=dl.dataset.ctDel.split(":");o[k]=o[k].filter(y=>y.id!==id);save(o);return paint()}
 if(a&&a.dataset.ct==="exadd"){const tx=String(L.querySelector("#ctExT").value||"").trim().slice(0,40),at=L.querySelector("#ctExAt").value;if(!tx)return toast("Sınavın adını yaz.");if(!/^\d{4}-\d\d-\d\d$/.test(at)||daysTo(at)<0)return toast("İleri bir tarih seç.");
  o.ex.push({id:Math.random().toString(36).slice(2,9),t:typeof cleanText==="function"?cleanText(tx):tx,at});o.ex=o.ex.filter(x=>daysTo(x.at)>=-1).slice(-40);save(o);toast("Sınav eklendi");return paint(1)}
 if(a&&a.dataset.ct==="denadd")return denSheet();if(a&&a.dataset.ct==="hdf")return hdfSheet();if(a&&a.dataset.ct==="ek"){L._ek=1;return paint()}
 if(a&&a.dataset.ct==="yadd")return yanEkle();if(a&&a.dataset.ct==="ygo"){const q=vakti(o).map(x=>x.id);return q.length?yanSor(q):paint()}if(a&&(a.dataset.ct==="yh"||a.dataset.ct==="yb")){L["_"+a.dataset.ct]=1;return paint()}
 const yf=t.closest("[data-ct-yf]");if(yf){L._yf=L._yf===yf.dataset.ctYf?"":yf.dataset.ctYf;return paint()}
 const yl=t.closest("[data-ct-y]");if(yl)return yanSor([yl.dataset.ctY]);
 const ds=t.closest("[data-ct-dsec]");if(ds){L._ds=ds.dataset.ctDsec;return paint()}
 const de=t.closest("[data-ct-den]");if(de)return denSheet(de.dataset.ctDen);
 const kc=t.closest("[data-ct-kc]");if(kc){const k=kc.dataset.ctKc;o.kn[k]=Date.now();save(o);vib(15);toast(konuAd(k)+" tamam");return paint()}
 const ko=t.closest("[data-ct-ko]");if(ko){const k=ko.dataset.ctKo;if(o.run&&o.run.end>now())return toast("Zaten bir odak sürüyor.");o.lastD=dersAd(k);save(o);tab="odak";paint();return toast(konuAd(k)+" için süreyi seç, Başlat'a dokun.")}
 const ln=t.closest("[data-ct-len]");if(ln){o.lastLen=+ln.dataset.ctLen;save(o);return paint()}
 const od=t.closest("[data-ct-od]");if(od){o.lastD=o.lastD===od.dataset.ctOd?"":od.dataset.ctOd;save(o);return paint()}
 if(a&&a.dataset.ct==="go")return start();
 if(a&&a.dataset.ct==="stop")return dialog("Odak bitirilsin mi?","Şimdiye kadar çalıştığın süre kaydedilir.",[{label:"Devam et",cls:"sec"},{label:"Bitir",cls:"danger",fn:()=>finish(st(),false)}])}
iv=setInterval(tick,1000);
window.CANTA={open,esit,state:st,today:()=>today(st()),_t:{TT,slots,daysTo,ymd,finish:()=>finish(st(),true),set:o=>Object.assign(TT,o)}};
})();
