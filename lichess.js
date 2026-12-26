/* Kadraj × Lichess (9.3.4, sahibinin isteği: "dünyanın her yanından, Kadraj'ı bilmeyen biriyle oyna"). İlk kullanımda yüklenir (app.js bölge 9304: liLoad/liGo, ACT.lichess).
   Lichess Board API: kişi kendi Lichess hesabıyla bağlanır (tarayıcıda OAuth PKCE "Lichess ile bağlan"; Android uygulamasında lichess.org WebView'a izinli olmadığı için
   "Anahtarla bağlan": lichess.org/account/oauth/token/create'te board:play anahtarı oluşturup yapıştırır). Anahtar yalnızca bu cihazda LS kadraj_li (Firebase'e gitmez).
   Rakip bul: önce /api/stream/event akışı açılır, sonra /api/board/seek (akış açık kaldıkça arama sürer; Board API yalnızca Rapid ve üstü: 10+0, 10+5, 15+10, 30+0).
   gameStart gelince /api/board/game/stream/<id> (gameFull + gameState satırları) ile oyun çizilir; hamle POST /api/board/game/<id>/move/<uci>.
   Lichess kuralı: motor yardımı yasak. Bu ekranda değerlendirme çubuğu, Stockfish, ipucu ya da gizli hamle yok. Bağlanınca açık oyun varsa event akışı onu da gönderir, oyuna dönülür.
   Kadraj adları: CC, chPimg, CTHEMES, chThKey, openLayer, closeLayer, sheet, toast, esc, I, LS, CSND, settings. */
(function(){"use strict";
const API="https://lichess.org",CID="kadraj-northpixel",TCS=[["10+0",10,0],["10+5",10,5],["15+10",15,10],["30+0",30,0]];
const APP=/KadrajApp|Capacitor/i.test(navigator.userAgent||"")||!!window.Capacitor;
let L=null,ST=null,EV=null,SK=null,GS=null,tick=0;
const tok=()=>(LS.get("kadraj_li",null)||{}).t||"";const HD=()=>({Authorization:"Bearer "+tok()});
const TH=()=>{try{return CTHEMES[chThKey()]||["#eeeed2","#769656"]}catch(e){return["#eeeed2","#769656"]}};
const CSS=`.li{position:absolute;inset:0;background:var(--bg);color:var(--fg);pointer-events:auto;display:flex;flex-direction:column;padding-inline:max(0px,calc((100% - 560px)/2));padding-block:env(safe-area-inset-top,0px) env(safe-area-inset-bottom,0px);user-select:none;-webkit-user-select:none}
.li-h{display:flex;align-items:center;gap:8px;padding:10px 12px}.li-h h1{margin:0;font:800 1.05rem var(--f-display);flex:1;min-width:0}.li-h button{width:40px;height:40px;border-radius:50%;background:var(--surface-2);display:grid;place-items:center;color:var(--fg);flex:none}.li-h button svg{width:20px;height:20px}
.li-b{flex:1;min-height:0;overflow-y:auto;padding:0 14px 16px;display:flex;flex-direction:column;gap:12px;align-items:center}
.li-c{width:100%;max-width:var(--bw);display:flex;flex-direction:column;gap:10px}.li-c p{margin:0;font-size:.88rem;color:var(--muted);line-height:1.4}.li-c p b{color:var(--fg)}
.li-logo{width:64px;height:64px;border-radius:16px;background:var(--surface-2);color:var(--fg);display:grid;place-items:center;margin:8px auto 0}.li-logo svg{width:60%;height:60%}
.li-me{display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;background:var(--surface-2)}.li-me b{flex:1}.li-me small{color:var(--muted)}
.li-tc{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.li-tc button{padding:12px 4px;border-radius:10px;background:var(--surface-2);font-weight:800;color:var(--fg)}.li-tc button.on{background:var(--fg);color:var(--bg)}
.li .btn{width:100%}.li textarea{width:100%;min-height:3.4em;font:500 .8rem var(--f-mono);resize:none}
.li-p{width:100%;max-width:var(--bw);display:flex;align-items:center;gap:10px;padding:2px 0}.li-pf{color:inherit;text-decoration:underline;text-underline-offset:3px}.li-p b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.li-p small{color:var(--muted);font-weight:600}
.li-k{font:800 1.05rem var(--f-mono);padding:6px 10px;border-radius:8px;background:var(--surface-2);min-width:76px;text-align:center}.li-k.on{background:var(--fg);color:var(--bg)}.li-k.lo{background:#E0393E;color:#fff}
.li-bd{position:relative;width:var(--bw);height:var(--bw);display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border-radius:6px;overflow:hidden;flex:none;touch-action:manipulation}
.li-s{position:relative;padding:0;border:0;border-radius:0;min-width:0;min-height:0;display:grid;place-items:center;background:var(--c)}.li-s img{width:92%;height:92%;pointer-events:none;display:block}
.li-s.lm{box-shadow:inset 0 0 0 100px rgba(255,214,10,.36)}.li-s.sel{box-shadow:inset 0 0 0 100px rgba(0,149,246,.4)}.li-s.tg::after{content:"";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(0,0,0,.25)}.li-s.ck{box-shadow:inset 0 0 0 100px rgba(224,57,62,.5)}
.li-pr{position:absolute;inset:0;background:rgba(0,0,0,.55);display:grid;place-items:center;z-index:3}.li-pr div{display:flex;gap:8px;padding:10px;border-radius:12px;background:var(--surface)}.li-pr button{width:56px;height:56px;border-radius:10px;background:var(--surface-2)}.li-pr img{width:100%;height:100%}
.li-st{width:100%;max-width:var(--bw);text-align:center;font-size:.9rem;color:var(--muted);min-height:1.3em}.li-st b{color:var(--fg)}
.li-ac{width:100%;max-width:var(--bw);display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.li-ac button,.li-ac a{display:grid;place-items:center;text-align:center;text-decoration:none;padding:11px 4px;border-radius:10px;background:var(--surface-2);color:var(--fg);font-weight:700;font-size:.84rem}.li-ac button:disabled{opacity:.35}
.li-wt{text-align:center;padding:24px 0 8px}.li-wt b{display:block;font-size:1.1rem;margin-bottom:4px}`;
const LOGO=()=>I("knight");
function css(){if(document.getElementById("liCss"))return;const s=document.createElement("style");s.id="liCss";s.textContent=CSS;document.head.appendChild(s)}
function q(s){return L&&L.querySelector(s)}
async function api(p,o={}){const r=await fetch(API+p,{...o,headers:{...HD(),...(o.headers||{})}});if(r.status===401){LS.del("kadraj_li");throw new Error("401")}return r}
async function nd(p,on,sig,o={}){const r=await fetch(API+p,{...o,headers:{...HD(),...(o.headers||{})},signal:sig});if(r.status===401){LS.del("kadraj_li");throw new Error("401")}if(!r.ok)throw new Error(String(r.status));
 if(!r.body||!r.body.getReader){const t=await r.text();for(const l of t.split("\n"))if(l.trim())try{on(JSON.parse(l))}catch(e){}return}
 const rd=r.body.getReader(),td=new TextDecoder();let buf="";for(;;){const{value,done}=await rd.read();if(done)break;buf+=td.decode(value,{stream:true});let i;while((i=buf.indexOf("\n"))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(l)try{on(JSON.parse(l))}catch(e){}}}
 if(buf.trim())try{on(JSON.parse(buf))}catch(e){}}
const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,x=>"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[x%62]).join("")};
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const RU=()=>location.origin+location.pathname;
async function login(){if(!crypto.subtle)return toast("Bu tarayıcı desteklemiyor, anahtarla bağlan");const v=rnd(64),st=rnd(20);const ch=b64u(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)));LS.set("kadraj_li_pk",{v,st,at:Date.now()});
 location.href=`${API}/oauth?response_type=code&client_id=${CID}&redirect_uri=${encodeURIComponent(RU())}&code_challenge_method=S256&code_challenge=${ch}&scope=board:play&state=${st}`}
async function finish(){const u=new URLSearchParams(location.search),code=u.get("code"),st=u.get("state"),pk=LS.get("kadraj_li_pk",null);
 try{history.replaceState(null,"",RU()+location.hash)}catch(e){}LS.del("kadraj_li_pk");
 if(u.get("error"))return toast("Lichess bağlantısı iptal edildi");if(!code||!pk||pk.st!==st||Date.now()-pk.at>15*60e3)return;
 try{const r=await fetch(API+"/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"authorization_code",code,code_verifier:pk.v,redirect_uri:RU(),client_id:CID})});
  const j=await r.json();if(!j.access_token)throw 0;LS.set("kadraj_li",{t:j.access_token,k:S.uid});await me();toast("Lichess'e bağlandın");open()}catch(e){toast("Lichess'e bağlanılamadı, yeniden dene")}}
async function me(){const r=await api("/api/account");if(!r.ok)throw new Error(String(r.status));const j=await r.json();const fl=String(((j.profile||{}).flag||(j.profile||{}).country||"")).split("-")[0].toUpperCase();const o={...(LS.get("kadraj_li",{})||{}),u:j.username,r:((j.perfs||{}).rapid||{}).rating||1500,cc:/^[A-Z]{2}$/.test(fl)?fl:"",k:S.uid};LS.set("kadraj_li",o);try{typeof liSync==="function"&&liSync(o.r)}catch(e){}return o}
function bw(){return Math.max(220,Math.min(Math.floor(Math.min(innerWidth,560)-28),Math.floor(innerHeight-300),520))}
function shell(title,body){return`<div class="li" style="--bw:${bw()}px" role="dialog" aria-label="Lichess"><div class="li-h"><button type="button" data-li="x" aria-label="Kapat">${I("back")}</button><h1>${esc(title)}</h1></div><div class="li-b">${body}</div></div>`}
function setBody(title,body){if(!L)return;L.querySelector(".li-h h1").textContent=title;L.querySelector(".li-b").innerHTML=body}
function vLogin(){return`<div class="li-c"><div class="li-logo">${LOGO()}</div><p style="text-align:center"><b>Dünyayla oyna</b><br>Lichess dünyanın en büyük ücretsiz satranç sitesi. Kendi Lichess hesabını bağla, her ülkeden gerçek bir rakiple Kadraj'da oyna.</p>
 ${APP?"":`<button class="btn" type="button" data-li="login">Lichess ile bağlan</button>`}
 <p>${APP?"":"Ya da "}<b>anahtarla bağlan:</b> aşağıdaki bağlantıda Lichess'e gir, <b>Create</b>'e bas, çıkan anahtarı kopyalayıp buraya yapıştır.</p>
 <a class="btn ghost" href="${API}/account/oauth/token/create?scopes[]=board:play&description=Kadraj" target="_blank" rel="noopener">Lichess'te anahtar oluştur</a>
 <textarea class="in" id="liTok" placeholder="lip_..." autocomplete="off" spellcheck="false" aria-label="Lichess anahtarı"></textarea><button class="btn" type="button" data-li="tok">Anahtarla bağlan</button>
 <p>Hesabın yoksa lichess.org'da ücretsiz açabilirsin. Anahtar yalnızca bu telefonda saklanır.</p></div>`}
function vHome(o){const tc=LS.get("kadraj_li_tc","10+0");return`<div class="li-c"><div class="li-me"><div class="li-logo" style="margin:0;width:40px;height:40px;border-radius:10px">${LOGO()}</div><b>${esc(o.u||"Lichess")}</b><small>Rapid ${esc(String(o.r||""))}</small></div>
 <p>Süre seç (Lichess bu bağlantıda yalnızca 10 dakika ve üstüne izin veriyor):</p><div class="li-tc">${TCS.map(t=>`<button type="button" data-litc="${t[0]}" class="${t[0]===tc?"on":""}">${t[0]}</button>`).join("")}</div>
 <button class="btn" type="button" data-li="seek">Rakip bul</button><p>Puanlı oyun: Lichess puanın değişir ve Kadraj satranç puanın da aynısı olur. Lichess kuralı: oyun sırasında motor ya da başka yardım kullanmak yasak, bu ekranda değerlendirme yok.</p>
 <button class="btn sm ghost" type="button" data-li="out">Lichess bağlantısını kes</button></div>`}
function stopSeek(){try{SK&&SK.abort()}catch(e){}SK=null;clearInterval(tick);tick=0}
function stopEv(){try{EV&&EV.abort()}catch(e){}EV=null}
function stopGame(){try{GS&&GS.ac.abort()}catch(e){}GS=null;clearInterval(tick);tick=0}
function events(){if(EV)return;EV=new AbortController();const my=EV;
 nd("/api/stream/event",e=>{if(e.type==="gameStart"&&e.game&&(!e.game.source||e.game.source==="lobby"||e.game.source==="pool"||e.game.source==="friend")){if(GS&&GS.id===e.game.gameId)return;stopSeek();game(e.game.gameId)}},my.signal)
  .catch(()=>{}).finally(()=>{if(EV===my){EV=null;if(SK&&!GS)setTimeout(()=>{if(SK&&!GS)events()},1000)}})}
async function seek(){const tc=TCS.find(t=>t[0]===LS.get("kadraj_li_tc","10+0"))||TCS[0];events();await new Promise(r=>setTimeout(r,250));if(GS)return;
 setBody("Rakip aranıyor",`<div class="li-c li-wt"><b>Dünyada rakip aranıyor…</b><span class="muted" id="liT">0 sn</span><p>${esc(tc[0])} · Puanlı</p><button class="btn ghost" type="button" data-li="cancel">Vazgeç</button></div>`);
 const t0=Date.now();clearInterval(tick);tick=setInterval(()=>{const e=q("#liT");if(e)e.textContent=Math.round((Date.now()-t0)/1000)+" sn"},1000);
 SK=new AbortController();const my=SK;
 try{await nd("/api/board/seek",()=>{},my.signal,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(Object.assign({rated:"true",time:String(tc[1]),increment:String(tc[2])},(()=>{const r=+((LS.get("kadraj_li",{})||{}).r)||0;return r?{ratingRange:Math.max(400,r-300)+"-"+(r+300)}:{}})()))})}
 catch(e){if(SK===my&&!GS){stopSeek();toast(String(e.message)==="429"?"Lichess biraz beklemeni istiyor, 1 dakika sonra dene":"Arama durdu, yeniden dene");home()}return}
 if(SK===my&&!GS){events();setTimeout(()=>{if(SK===my&&!GS){stopSeek();toast("Rakip bulunamadı, yeniden dene");home()}},6000)}}
function fenOf(){const g=CC.fromFen(GS.start);for(const u of GS.mv){const m=CC.fromUci(g,u);if(!m)break;CC.make(g,m)}return g}
function clockTxt(ms){ms=Math.max(0,ms);const s=Math.ceil(ms/1000),m=Math.floor(s/60);return m+":"+String(s%60).padStart(2,"0")+(ms<10000?"."+Math.floor(ms%1000/100):"")}
function curClk(c){const G=GS;let ms=c===0?G.wt:G.bt;if(G.st==="started"&&G.mv.length>=2&&(G.mv.length%2===0?0:8)===c)ms-=Date.now()-G.rcv;return ms}
const END={mate:"Şah mat",resign:"Teslim",stalemate:"Pat",timeout:"Rakip ayrıldı",draw:"Berabere",outoftime:"Süre bitti",aborted:"Oyun iptal edildi",noStart:"Oyun başlamadı",cheat:"Hile tespit edildi",variantEnd:"Oyun bitti"};
function gameView(){const G=GS,me=G.my,op=me^8,O=G.pl[op],M=G.pl[me];
 return`<div class="li-p">${O.id?`<a class="li-pf" href="${API}/@/${encodeURIComponent(O.id)}" target="_blank" rel="noopener"><b>${esc(O.n)}</b></a>`:`<b>${esc(O.n)}</b>`}<small>${esc(String(O.r||""))}</small><span class="li-k" id="liK${op}"></span></div><div class="li-bd" id="liBd"></div><div class="li-p"><b>${esc(M.n)}</b><small>${esc(String(M.r||""))}</small><span class="li-k" id="liK${me}"></span></div>
 <div class="li-st" id="liSt"></div><div class="li-ac"><button type="button" data-li="draw">Beraberlik</button><button type="button" data-li="res">Teslim ol</button><a href="${API}/${esc(G.id)}" target="_blank" rel="noopener">Lichess'te aç</a></div>`}
function paint(){if(!L||!GS)return;const G=GS,g=fenOf(),th=TH(),legal=G.st==="started"?CC.legal(g):[],chk=CC.inCheck(g),k=chk?g.k[g.turn>>3]:-1,last=G.mv.length?G.mv[G.mv.length-1]:"",lf=last?CC.sqIdx(last.slice(0,2)):-1,lt=last?CC.sqIdx(last.slice(2,4)):-1;
 G.g=g;G.legal=legal;let h="";const flip=G.my===8;
 for(let i=0;i<64;i++){const s=flip?63-i:i,r=s>>3,f=s&7,p=g.b[s],c=["li-s"];if(s===lf||s===lt)c.push("lm");if(s===G.sel)c.push("sel");if(G.tg.some(m=>m.t===s))c.push("tg");if(s===k)c.push("ck");
  h+=`<button type="button" class="${c.join(" ")}" data-lis="${s}" style="--c:${(r+f)%2?th[1]:th[0]}" aria-label="${CC.sqName(s)}">${p?`<img src="${chPimg(p)}" alt="">`:""}</button>`}
 if(G.pr)h+=`<div class="li-pr"><div>${[5,4,3,2].map(t=>`<button type="button" data-lipr="${t}"><img src="${chPimg(G.my|t)}" alt=""></button>`).join("")}</div></div>`;
 const bd=q("#liBd");if(bd)bd.innerHTML=h;const st=q("#liSt");
 if(st){if(G.st!=="started"&&G.st!=="created"){const w=G.win==="white"?0:G.win==="black"?8:-1;st.innerHTML=`<b>${w<0?"Berabere":w===G.my?"Kazandın!":"Kaybettin"}</b> · ${esc(END[G.st]||G.st)}`}else st.innerHTML=G.dr?"<b>Rakip beraberlik teklif ediyor</b> · kabul için Beraberlik'e bas":(g.turn===G.my?"<b>Sıra sende</b>":"Rakip düşünüyor…")}
 const over=G.st!=="started"&&G.st!=="created";const rb=q('[data-li="res"]');if(rb){rb.disabled=over;rb.textContent=G.mv.length<2?"İptal et":"Teslim ol"}const db=q('[data-li="draw"]');if(db)db.disabled=over||G.mv.length<2;clocks()}
function clocks(){if(!GS)return;for(const c of[0,8]){const e=q("#liK"+c);if(!e)continue;const ms=curClk(c);e.textContent=clockTxt(ms);const on=GS.st==="started"&&(GS.mv.length%2===0?0:8)===c;e.className="li-k"+(on?" on":"")+(on&&ms<20000?" lo":"")}}
function onState(s,q){const G=GS;if(!G)return;const mv=(s.moves||"").split(" ").filter(Boolean);const nw=mv.length>G.mv.length;const cap=nw&&G.g&&(()=>{const m=CC.fromUci(G.g,mv[mv.length-1]);return m&&(m.c||G.g.b[m.t])})();
 G.mv=mv;G.wt=s.wtime;G.bt=s.btime;G.rcv=Date.now();const was=G.st;G.st=s.status;G.win=s.winner;G.dr=G.my===0?!!s.bdraw:!!s.wdraw;if(!(G.my===0?s.wdraw:s.bdraw))G.md=0;G.sel=-1;G.tg=[];G.pr=null;
 if(G.br){if(was==="started"&&G.st!=="started")setTimeout(()=>me().catch(()=>{}),4000);if(!q)syncK();return}paint();
 try{if(nw&&settings.chessSound!==false)CSND.play(cap?"capture":"move");if(was==="started"&&G.st!=="started")setTimeout(()=>me().catch(()=>{}),4000);if(was==="started"&&G.st!=="started"&&settings.chessSound!==false){const w=G.win==="white"?0:G.win==="black"?8:-1;CSND.play(w<0?"draw":w===G.my?"end":"lose")}}catch(e){}}
/* 9.3.9 köprü: oyun Kadraj'ın arkadaşla oynanan satranç ekranında (CH.mode "online", gid "li-<id>", CH.li) açılır.
   Rakip profili LIP["li_<ad>"] (app.js P() sarmalayıcısı okur). Lichess durumu kdoc() ile Kadraj oyun belgesine çevrilip chSync'e verilir;
   hamle/teslim/beraberlik app.js bölge 9309'daki chPush/chFinishOnline sarmalayıcılarından LICHESS.move/resign/draw ile gelir. */
const BR=()=>typeof chOpenOnline==="function"&&typeof chSync==="function";
const RSN={mate:"mat",resign:"teslim",stalemate:"pat",timeout:"li_ayr",draw:"anlasma",outoftime:"sure",aborted:"iptal",noStart:"iptal",cheat:"li_hile",variantEnd:"li_bitti"};
function oppU(G){return"li_"+String(G.pl[G.my^8].id||G.pl[G.my^8].n||"rakip").toLowerCase()}
function kdoc(){const G=GS,o=oppU(G),act=G.st==="started"||G.st==="created",w=G.win==="white"?0:G.win==="black"?8:-1;
 const d={id:"li-"+G.id,li:G.id,players:[S.uid,o],w:G.my===0?S.uid:o,b:G.my===8?S.uid:o,from:o,to:S.uid,status:act?"active":"over",moves:G.mv.slice(),at:G.t0,updatedAt:G.rcv,lastBy:G.mv.length%2===(G.my===0?1:0)?S.uid:o,drawOffer:G.dr?o:G.md?S.uid:null,tc:G.tc||null,ck:{0:G.wt,8:G.bt,at:G.rcv}};
 if(!act){d.result=w<0?"1/2":w===0?"1-0":"0-1";d.reason=RSN[G.st]||G.st}return d}
function toKadraj(){const G=GS;if(!G||!BR())return;/* önceki oyunun incelemesi, analiz ya da koç açıkken yeni oyun başlarsa motor yardımı ekranda kalmasın */for(const k of["analiz","anfen","koc","c9rv","rvsheet","sksec","macv","macp"])try{closeLayer(k)}catch(e){}const o=oppU(G),O=G.pl[G.my^8];window.LIP=window.LIP||{};
 LIP[o]=Object.assign({name:O.n},LIP[o]||{},{uid:o,username:O.n,chess:{r:O.r||0},li:O.id||""});const d=kdoc();
 if(L){const l=L;L=null;try{closeLayer("lichess")}catch(e){}if(l.isConnected)l.remove()}
 if(O.id&&!LIP[o].f){LIP[o].f=1;fetch(API+"/api/user/"+encodeURIComponent(O.id)).then(r=>r.ok?r.json():null).then(j=>{if(!j)return;const x=LIP[o],pf=j.profile||{};
  let c=String(pf.flag||pf.country||"").split("-")[0];try{if(/^[A-Z]{2}$/.test(c)){x.cc=c.toLowerCase();x.cn=new Intl.DisplayNames(["tr"],{type:"region"}).of(c)}}catch(e){}
  x.title=j.title||"";x.ng=(j.count||{}).all||0;x.at=j.createdAt||0;x.bio=String(pf.bio||"").slice(0,200);x.rr=((j.perfs||{}).rapid||{}).rating||x.chess.r;x.name=O.n;try{typeof CH!=="undefined"&&CH&&CH.li&&chUI()}catch(e){}}).catch(()=>{})}
 S.games={...S.games,[d.id]:d};try{chOpenOnline(d.id);if(CH&&CH.gid===d.id){CH.li=G.id;chUI()}}finally{const g={...S.games};delete g[d.id];S.games=g}}
function syncK(){const G=GS;if(!G||!BR()||!(typeof CH!=="undefined"&&CH)||CH.gid!=="li-"+G.id)return;try{chSync(kdoc())}catch(e){console.warn("li sync",e)}}
async function post(p){const r=await api(p,{method:"POST"});if(!r.ok)throw new Error(String(r.status));return r}
async function kMove(u){const G=GS;if(!G||!u)return;if(G.mv[G.mv.length-1]===u&&G.mv.length%2===(G.my===0?1:0))return;
 try{await post(`/api/board/game/${G.id}/move/${u}`)}catch(e){toast("Hamle Lichess'e gönderilemedi");syncK()}}
async function kResign(){const G=GS;if(!G)return;try{await post(`/api/board/game/${G.id}/${G.mv.length<2?"abort":"resign"}`)}catch(e){toast("Gönderilemedi, yeniden dene")}}
async function kDraw(){const G=GS;if(!G)return;try{await post(`/api/board/game/${G.id}/draw/yes`);if(!G.dr){G.md=1;toast("Beraberlik teklif edildi")}syncK()}catch(e){toast("Gönderilemedi, yeniden dene")}}
async function game(id){stopGame();const o=LS.get("kadraj_li",{})||{};GS={id,t0:Date.now(),br:BR(),ac:new AbortController(),mv:[],st:"created",sel:-1,tg:[],pr:null,my:0,pl:{0:{n:"?"},8:{n:"?"}},start:CC.START,wt:0,bt:0,rcv:Date.now()};const my=GS;
 setBody("Lichess oyunu",`<div class="li-wt"><b>Oyun açılıyor…</b></div>`);
 const run=()=>nd("/api/board/game/stream/"+id,e=>{if(GS!==my)return;my.got=(my.got||0)+1;if(e.type==="gameFull"){const W=e.white||{},B=e.black||{};my.pl={0:{n:W.name||W.id||(W.aiLevel?"Lichess yapay zekâ":"Beyaz"),r:W.rating,id:W.id},8:{n:B.name||B.id||(B.aiLevel?"Lichess yapay zekâ":"Siyah"),r:B.rating,id:B.id}};
   my.my=(B.id&&o.u&&B.id===String(o.u).toLowerCase())?8:0;my.start=e.initialFen&&e.initialFen!=="startpos"?e.initialFen:CC.START;const ck=e.clock||{};if(ck.initial)my.tc=Math.round(ck.initial/60000)+"+"+Math.round((ck.increment||0)/1000);
   if(my.br&&my.start===CC.START){onState(e.state||{},1);if(!(typeof CH!=="undefined"&&CH)||CH.gid!=="li-"+id)toKadraj();else syncK()}else{my.br=false;setBody("Lichess oyunu",gameView());onState(e.state||{})}}
  else if(e.type==="gameState")onState(e);else if(e.type==="opponentGone"&&e.gone&&GS)toast(e.claimWinInSeconds?"Rakip ayrıldı":"Rakip bağlantısını kaybetti")},my.ac.signal);
 let tries=0;const loop=async()=>{while(GS===my&&tries<4){const n0=my.got||0;try{await run()}catch(e){if(String(e.message)==="401"){toast("Lichess bağlantısı geçersiz, yeniden bağlan");stopGame();return vOpen()}}if(GS!==my||(my.st!=="started"&&my.st!=="created"))break;tries=(my.got||0)>n0?0:tries+1;await new Promise(r=>setTimeout(r,1500))}};loop();
 clearInterval(tick);tick=setInterval(()=>{if(GS===my&&!my.br)clocks()},200)}
async function send(m){const G=GS,u=CC.uci(m);const prev=G.mv.slice();G.mv=G.mv.concat(u);if(G.mv.length>=2){if(G.my===0)G.wt=curClk(0);else G.bt=curClk(8)}G.rcv=Date.now();G.sel=-1;G.tg=[];G.pr=null;paint();try{settings.chessSound!==false&&CSND.play(m.c?"capture":"move")}catch(e){}
 try{const r=await api(`/api/board/game/${G.id}/move/${u}`,{method:"POST"});if(!r.ok)throw 0}catch(e){if(GS===G&&G.mv.length===prev.length+1){G.mv=prev;paint()}toast("Hamle gönderilemedi")}}
function tap(s){const G=GS;if(!G||G.st!=="started"||G.pr)return;const g=G.g;if(g.turn!==G.my)return;const hit=G.tg.filter(m=>m.t===s);
 if(hit.length){if(hit.length>1){G.pr=hit;return paint()}return send(hit[0])}const p=g.b[s];if(p&&(p&8)===G.my){G.sel=s;G.tg=G.legal.filter(m=>m.f===s)}else{G.sel=-1;G.tg=[]}paint()}
function home(){const o=LS.get("kadraj_li",null);if(!o||!o.t)return setBody("Dünyayla oyna",vLogin());setBody("Dünyayla oyna",vHome(o));me().then(x=>{if(L&&!GS&&!SK)setBody("Dünyayla oyna",vHome(x))}).catch(e=>{if(String(e.message)==="401"){toast("Lichess bağlantısı geçersiz, yeniden bağlan");home()}})}
async function click(e){const b=e.target.closest("button,a");if(!b||!L)return;const d=b.dataset;
 if(d.lis!=null)return tap(+d.lis);if(d.lipr){const m=GS.pr.find(x=>(x.pr&7)===+d.lipr)||GS.pr[0];return send(m)}
 if(d.litc){LS.set("kadraj_li_tc",d.litc);return home()}
 const a=d.li;if(!a)return;if(a==="x")return closeLayer("lichess");if(a==="login")return login();
 if(a==="tok"){const t=(q("#liTok").value||"").trim();if(!/^[A-Za-z0-9_]{10,600}$/.test(t))return toast("Anahtar geçersiz görünüyor");LS.set("kadraj_li",{t,k:S.uid});try{await me();toast("Lichess'e bağlandın");events();home()}catch(e){LS.del("kadraj_li");toast("Bu anahtar çalışmadı. board:play izniyle oluşturduğundan emin ol.")}return}
 if(a==="seek")return seek();if(a==="cancel"){stopSeek();return home()}
 if(a==="out"){try{await api("/api/token",{method:"DELETE"})}catch(e){}LS.del("kadraj_li");stopEv();toast("Lichess bağlantısı kesildi");return home()}
 if(a==="res"&&GS){const p=GS.mv.length<2?"abort":"resign";if(p==="resign"&&!confirm("Teslim olmak istediğine emin misin?"))return;try{await api(`/api/board/game/${GS.id}/${p}`,{method:"POST"})}catch(e){toast("Gönderilemedi")}return}
 if(a==="draw"&&GS){try{await api(`/api/board/game/${GS.id}/draw/yes`,{method:"POST"});if(!GS.dr)toast("Beraberlik teklif edildi")}catch(e){toast("Gönderilemedi")}return}}
function vOpen(){home()}
function open(){if(GS&&GS.br&&(GS.st==="started"||GS.st==="created")&&BR())return toKadraj();css();if(L){try{closeLayer("lichess")}catch(e){}}
 const me0=openLayer("lichess",shell("Dünyayla oyna",""),{noScrim:true,onClose:()=>{if(L!==me0)return;stopSeek();stopGame();stopEv();L=null}});L=me0;L.addEventListener("click",click);home();if(tok())events()}
window.LICHESS={open,finish,move:kMove,resign:kResign,draw:kDraw,_g:()=>GS};
})();
