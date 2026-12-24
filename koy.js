/* Kadraj Vampir Köylü (7.6.0). İlk kullanımda yüklenir (app.js bölge 7600: vkLoad/vkGo, Oyunlar penceresi data-gm="vk",
   sohbette + › Oyunlar "vk" → KOY.invite(key), davet mesajı m.vk = oda kodu → "Köye katıl" [data-vkjoin]).
   window.KOY = {open(), join(kod), invite(key), _t}. Kadraj'ın genel adlarını doğrudan kullanır (openLayer, closeLayer, esc, I, toast, LS, S, DB, write, dialog, copyText, sendMessage, cleanText).
   Oyun: herkes gizli bir rol alır (Vampir, Doktor, Gözcü, Köylü; 7.8.0'dan beri 6+ kişide Avcı, 8+ kişide Muhtar).
   Avcı her gece birine nişan alır (s.hm); ısırılır ya da sürgün edilirse nişanlısı da gider (s.ak, dd.by "a"). Muhtar'ın gündüz oyu iki sayılır (voteCount). Gece vampirler birini ısırır, doktor birini korur, gözcü birine bakar;
   sabah ısırılan (korunmadıysa) ruh olur. Gündüz herkes konuşur ve oy verir; en çok oy alan köyden sürgün edilir, rolü açılır.
   Bütün vampirler giderse köy, vampirler diğerleriyle eşit sayıya ulaşırsa vampirler kazanır. Ruhlar herkesin rolünü görür.
   İki kip:
   - Botlarla: yalnızca cihazda, sen + 5 bot (Firebase'e hiçbir şey yazılmaz).
   - Arkadaşlarla: oda games/vk-<KOD> = {vk:1,host,seats:[uid|bot:x…≤10],names,st:lobby|play|over,s:JSON,rl:{uid:sayı},ac:{uid:{g,n,t}},oy:{uid:{g,d,t}},sy:{uid:{g,d,t,at}},gone,at}.
     s (yalnızca kurucu yazar) = {g, sd tohum, ph rol|gece|sabah|gun|surgun, n gün no, al:[canlılar], dd:{uid:{r,n,by v|o}}, kill, saved, ex, tie, win}.
     Roller rl ve gece seçimleri ac tohumla karıştırılmış sayılar (göz ucuyla okunmasın diye; gerçek gizlilik değil, arkadaş oyunu).
     Oylar (oy) ve sohbet (sy: herkesin son satırı, istemci biriktirir) açık. Botları kurucu oynatır. Süre her cihazda aşama geldiği andan sayılır.
     Tek canlı dinleyici yalnızca odadayken (watchDoc). players alanı yok, kural değişikliği yok. Kurucu çıkınca oda kapanır.
   İstatistik LS kadraj_vk_<uid> {games,wins,vw (vampirken kazanma)}. Başarım "koylu" (3 galibiyet) app.js'te. */
(function(){"use strict";
const MAXP=10,MINP=4;
let TR=9000,TN=30000,TM=6500,TD=75000,TX=7000;/* rol, gece, sabah, gündüz, sürgün sonucu (ms) */
const RO={v:["Vampir","#DC2626","Her gece bir kişiyi ısır. Gündüz kendini belli etme. Vampirler diğerleriyle eşit sayıya ulaşınca kazanır."],
 d:["Doktor","#16A34A","Her gece birini koru, kendini de koruyabilirsin. Vampir o kişiyi seçerse kurtulur."],
 g:["Gözcü","#2563EB","Her gece birine bak, vampir mi değil mi öğren. Bildiğini gündüz akıllıca kullan."],
 k:["Köylü","#B45309","Gündüz konuş, şüphelendiğine oy ver. Bütün vampirler sürgün edilirse köy kazanır."],
 a:["Avcı","#0F766E","Her gece birine nişan al. Isırılırsan ya da sürgün edilirsen son okunla nişan aldığın kişiyi de götürürsün."],
 m:["Muhtar","#7C3AED","Köyün sözü dinlenen kişisi. Gündüz oylamasında senin oyun iki sayılır. Oy verince sayılardan anlaşılabilirsin, zamanını iyi seç."]};
const DI={v:"Vampirdi",d:"Doktordu",g:"Gözcüydü",k:"Köylüydü",a:"Avcıydı",m:"Muhtardı"},DIN={v:"Vampirdin",d:"Doktordun",g:"Gözcüydün",k:"Köylüydün",a:"Avcıydın",m:"Muhtardın"};
const RK="vdgkam",BOTN=["Rota","Muhtar","Çoban Ali","Değirmenci","Ebe Nine","Bekçi","Kâhya","Ressam","Demirci"];
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},pick=a=>a[rnd(a.length)];
const fnv=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const rp=c=>"games/vk-"+c,isBot=u=>/^bot:/.test(u||""),myNm=()=>{const p=(S.profiles||{})[S.uid]||{};return String(p.name||p.username||"Oyuncu").slice(0,20)};
const stK=()=>"kadraj_vk_"+(S.uid||"x"),st=()=>LS.get(stK(),{})||{};
/* rol ve seçim karıştırma */
const RL=RK.length,rEnc=(sd,u,r)=>{const k=fnv(sd+":"+u);return((RK.indexOf(r)+k)%RL)+RL*((k>>>5)%997)},rDec=(sd,u,x)=>{const k=fnv(sd+":"+u);return RK[(((+x||0)%RL)-(k%RL)+RL*2)%RL]};
const aEnc=(sd,u,n,i)=>(i+fnv(sd+":a:"+u+":"+n))%10007,aDec=(sd,u,n,x)=>(((+x||0)-fnv(sd+":a:"+u+":"+n))%10007+10007*2)%10007;
function deal(n){const v=n<=6?1:n<=9?2:3,a=[];for(let i=0;i<v;i++)a.push("v");a.push("d");if(n>=5)a.push("g");if(n>=6)a.push("a");if(n>=8)a.push("m");while(a.length<n)a.push("k");return shuf(a)}
/* ---------- piksel çizim ---------- */
function pix(rows,col,s){let h="";rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=col[r[x]];if(c)h+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`}});return`<svg viewBox="0 0 ${rows[0].length} ${rows.length}" width="${s}" height="${s}" shape-rendering="crispEdges" aria-hidden="true">${h}</svg>`}
const ICON={v:[["..aaaaa..",".aaaaaaa.","aabbbbbaa","abcbbbcba","abbbbbbba","abbebebba",".abbbbba.","aaaaaaaaa","aa.aaa.aa"],{a:"#7F1D1D",b:"#E5E7EB",c:"#DC2626",e:"#fff"}],
 d:[["...aaa...","..abbba..",".abbcbba.","abbcccbba","abbbcbbba",".abbbbba.","..abbba..","...aaa...","........."],{a:"#14532D",b:"#F0FDF4",c:"#16A34A"}],
 g:[[".........","..aaaaa..",".abbbbba.","abbcccbba","abbcdcbba","abbcccbba",".abbbbba.","..aaaaa..","........."],{a:"#1E3A8A",b:"#EFF6FF",c:"#2563EB",d:"#0B1030"}],

 k:[["...aaa...","..aaaaa..","aaaaaaaaa","..bbbbb..","..bcbcb..","..bbbbb..","..bdddb..","...bbb...",".eeeeeee."],{a:"#CA8A04",b:"#FCD9B6",c:"#1F2937",d:"#B45309",e:"#92400E"}],
 a:[["......aa.",".....abba","....a.b.a","...a..b..","aaccccccd","...a..b..","....a.b.a",".....abba","......aa."],{a:"#0F766E",b:"#99F6E4",c:"#78350F",d:"#F59E0B"}],
 m:[["..aaaaa..","..aaaaa..","aaaaaaaaa","..bbbbb..","..bcbcb..","..bbbbb..","..bdddb..","..eeeee..",".eefffee."],{a:"#4C1D95",b:"#FCD9B6",c:"#1F2937",d:"#B45309",e:"#7C3AED",f:"#FDE68A"}],
 x:[["..aaaaa..",".abbbbba.","abcbbbcba","abbbbbbba","abbbbbbba","abbbbbbba","abbbbbbba","ab.b.b.ba","a.a.a.a.a"],{a:"#CBD5E1",b:"#F8FAFC",c:"#334155"}]};
const icon=(r,s)=>pix(ICON[r][0],ICON[r][1],s||64);
function scene(night){/* 80x26 piksellik köy */let h=`<svg class="vk-sc" viewBox="0 0 80 26" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true"><defs><linearGradient id="vkSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night?"#0B1030":"#38BDF8"}"/><stop offset="1" stop-color="${night?"#26306B":"#BAE6FD"}"/></linearGradient></defs><rect width="80" height="26" fill="url(#vkSky)"/>`;
 if(night){for(const [x,y] of [[6,9],[15,11],[24,8],[30,10],[44,9],[52,8],[58,11],[73,8],[78,10],[11,12],[38,8]])h+=`<rect class="vk-tw" x="${x}" y="${y}" width="1" height="1" fill="#FDE68A"/>`;h+=`<rect x="62" y="7" width="5" height="6" fill="#FEF3C7"/><rect x="61" y="8" width="7" height="4" fill="#FEF3C7"/><rect x="64" y="7" width="4" height="4" fill="#1B2552"/>`}
 else h+=`<rect class="vk-sun" x="61" y="7" width="7" height="7" fill="#FDE047"/><rect x="60" y="8" width="9" height="5" fill="#FDE047"/><rect x="13" y="9" width="9" height="2" fill="#fff"/><rect x="15" y="8" width="5" height="1" fill="#fff"/><rect x="36" y="8" width="7" height="2" fill="#fff"/><rect x="38" y="7" width="3" height="1" fill="#fff"/>`;
 h+=`<rect y="20" width="80" height="6" fill="${night?"#1B3A2A":"#4ADE80"}"/><rect y="20" width="80" height="1" fill="${night?"#24533A":"#86EFAC"}"/>`;
 for(const [x,w,hh,c,r] of [[4,10,7,"#7C2D12","#451A03"],[19,8,6,"#92400E","#7F1D1D"],[33,12,8,"#78350F","#451A03"],[52,9,6,"#9A3412","#7F1D1D"],[66,10,7,"#7C2D12","#451A03"]]){const y=20-hh;
  for(let k=0;k<4;k++)h+=`<rect x="${x-1+k}" y="${y-1-k}" width="${w+2-2*k}" height="1" fill="${r}"/>`;h+=`<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${night?"#3B2414":c}"/>`;
  h+=`<rect x="${x+2}" y="${y+2}" width="2" height="2" fill="${night?"#FBBF24":"#BAE6FD"}"/><rect x="${x+w-4}" y="${y+2}" width="2" height="2" fill="${night?"#FBBF24":"#BAE6FD"}"/><rect x="${x+Math.floor(w/2)-1}" y="${20-3}" width="2" height="3" fill="${night?"#1C1009":"#451A03"}"/>`}
 h+=`<rect x="47" y="14" width="2" height="6" fill="#5B3A1A"/><rect x="45" y="10" width="6" height="5" fill="${night?"#14532D":"#16A34A"}"/><rect x="46" y="9" width="4" height="1" fill="${night?"#14532D":"#16A34A"}"/></svg>`;return h}
/* ---------- görünüm ---------- */
let L=null,R=null,run=0;/* R: {c (null = botlarla), d, un, solo, shown, t0, ht:[], log:[], sySeen:{}, bk:{}, my:{}} */
const CSS=`.vk{position:absolute;inset:0;margin:0 auto;max-width:560px;background:#0E1330;color:#F1F5FF;pointer-events:auto;display:flex;flex-direction:column;padding-block:env(safe-area-inset-top,0px) env(safe-area-inset-bottom,0px);font-family:var(--f-body);animation:up .25s ease;user-select:none;-webkit-user-select:none;transition:background .6s}
.vk.day{background:#F0F9FF;color:#0F172A}.vk.vk-re{animation:none}
.vk-h{display:flex;align-items:center;gap:8px;padding:10px 12px}.vk-h h1{margin:0;font:800 1.05rem var(--f-display);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vk-h button{width:40px;height:40px;border-radius:50%;background:rgba(127,127,160,.18);display:grid;place-items:center;color:inherit;flex:none}.vk-h button svg{width:20px;height:20px}
.vk-ph{font:800 .72rem var(--f-body);letter-spacing:.04em;padding:5px 10px;border-radius:99px;background:rgba(127,127,160,.2);white-space:nowrap}
.vk-b{flex:1;min-height:0;overflow-y:auto;padding:0 14px 18px;display:flex;flex-direction:column;gap:12px}
.vk-sc{display:block;width:calc(100% + 28px);margin:0 -14px;height:min(30vw,136px);flex:none;image-rendering:pixelated}
.vk-tw{animation:vkTw 1.6s ease-in-out 3 alternate}@keyframes vkTw{to{opacity:.25}}
.vk-bar{height:6px;border-radius:9px;background:rgba(127,127,160,.25);overflow:hidden;flex:none}.vk-bar i{display:block;height:100%;width:100%;background:#FF8A4C;transform-origin:left;transform:scaleX(var(--s,1));transition:transform var(--d,0s) linear}
.vk-card{border-radius:20px;padding:18px 16px;background:rgba(255,255,255,.07);display:grid;justify-items:center;text-align:center;gap:8px;border:2px solid var(--c,#475569)}.vk.day .vk-card{background:#fff}
.vk-card h2{margin:0;font:800 1.45rem var(--f-display);color:var(--c)}.vk-card p{margin:0;font-size:.92rem;line-height:1.45;opacity:.9}
.vk-flip{animation:vkFlip .7s ease both}@keyframes vkFlip{from{transform:rotateY(90deg) scale(.9);opacity:0}to{transform:none;opacity:1}}
.vk-q{font:800 1.05rem var(--f-display);text-align:center;margin:2px 0 0}.vk-st{font-size:.85rem;opacity:.8;text-align:center;margin:0}
.vk-pl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.vk-p{position:relative;display:flex;align-items:center;gap:8px;padding:10px;border-radius:14px;background:rgba(127,127,160,.16);color:inherit;text-align:left;min-width:0;border:2px solid transparent;font:inherit}
.vk.day .vk-p{background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.08)}
.vk-p b{font-size:.9rem;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vk-p small{font-size:.72rem;opacity:.75;white-space:nowrap}
.vk-p.sel{border-color:#FF8A4C}.vk-p.dead{opacity:.45}.vk-p.dead b{text-decoration:line-through}.vk-p:disabled{cursor:default}
.vk-p .vk-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:800 .8rem var(--f-body);color:#fff;flex:none;background:var(--c,#475569)}
.vk-p .vk-n{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;border-radius:10px;padding:0 5px;background:#DC2626;color:#fff;font:800 .72rem/20px var(--f-body);text-align:center}
.vk-p .vk-r{position:absolute;bottom:-6px;right:6px;font:800 .62rem var(--f-body);padding:1px 6px;border-radius:7px;color:#fff;background:var(--c)}
.vk-res{border-radius:18px;padding:16px;text-align:center;font:800 1.1rem var(--f-display);background:rgba(127,127,160,.16);animation:vkFlip .5s ease both}.vk-res small{display:block;font:500 .88rem var(--f-body);margin-top:6px;opacity:.85}
.vk-log{display:flex;flex-direction:column;gap:6px;max-height:190px;overflow-y:auto;padding:8px;border-radius:14px;background:rgba(127,127,160,.12)}.vk.day .vk-log{background:#fff}
.vk-log p{margin:0;font-size:.86rem;line-height:1.35;overflow-wrap:anywhere}.vk-log p b{margin-right:4px}.vk-log p.sys{opacity:.7;font-style:italic}.vk-log:empty::before{content:"Henüz kimse konuşmadı.";opacity:.6;font-size:.84rem}
.vk-say{display:flex;gap:8px}.vk-say textarea{flex:1;min-width:0;height:44px;resize:none;border-radius:12px;border:0;padding:11px 12px;font:500 .92rem var(--f-body);background:rgba(127,127,160,.18);color:inherit}.vk.day .vk-say textarea{background:#fff;box-shadow:inset 0 0 0 1px #CBD5E1}
.vk-btn{border:0;border-radius:14px;padding:13px 16px;font:800 .95rem var(--f-body);background:#FF8A4C;color:#1C1009}.vk-btn.sec{background:rgba(127,127,160,.22);color:inherit}.vk-btn:disabled{opacity:.45}
.vk-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.vk-row .vk-btn{flex:1;min-width:120px}
.vk-m{display:grid;grid-template-columns:48px 1fr;column-gap:12px;align-items:center;text-align:left;border:0;border-radius:18px;padding:14px;background:rgba(255,255,255,.08);color:inherit;font:inherit}.vk-m i{grid-row:span 2;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--c);font:800 1.4rem var(--f-display);font-style:normal;color:#fff}.vk-m b{font-size:1rem}.vk-m small{opacity:.75;font-size:.8rem}
.vk-join{grid-template-columns:48px 1fr auto}.vk-in{grid-column:2;height:40px;border-radius:10px;border:0;padding:9px 10px;font:800 1rem var(--f-mono,monospace);letter-spacing:.2em;text-transform:uppercase;background:rgba(255,255,255,.12);color:inherit;resize:none;width:100%;min-width:0}
.vk-code{text-align:center;padding:14px;border-radius:18px;background:rgba(255,255,255,.08)}.vk-code b{display:block;font:800 2rem var(--f-mono,monospace);letter-spacing:.25em;margin:4px 0 10px}
.vk-roles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.vk-roles div{display:flex;gap:8px;align-items:center;padding:8px;border-radius:12px;background:rgba(255,255,255,.06);font-size:.78rem;line-height:1.3}.vk-roles b{color:var(--c);display:block;font-size:.85rem}
.vk-hero{display:grid;justify-items:center;text-align:center;gap:6px;margin-top:4px}.vk-hero h2{margin:0;font:800 1.5rem var(--f-display)}.vk-hero p{margin:0;opacity:.8;font-size:.9rem;max-width:34ch}
@media (prefers-reduced-motion:reduce){.vk,.vk-flip,.vk-res,.vk-tw{animation:none}.vk{transition:none}}`;
function css(){if(document.getElementById("vkCss"))return;const s=document.createElement("style");s.id="vkCss";s.textContent=CSS;document.head.appendChild(s)}
function shell(title,body,o={}){const h=`<div class="vk${o.day?" day":""}${L&&L.isConnected?" vk-re":""}" role="dialog" aria-label="${esc(title)}"><div class="vk-h"><button type="button" data-vk="${o.top?"x":"menu"}" aria-label="Geri">${I("back")}</button><h1>${esc(title)}</h1>${o.ph?`<span class="vk-ph">${esc(o.ph)}</span>`:""}</div><div class="vk-b" id="vkB">${body}</div></div>`;
 if(!L||!L.isConnected){L=openLayer("koy",h,{noScrim:true,onClose:()=>{leave();L=null}});
  L._guard=()=>{if(R&&R.d&&R.d.st==="play"){dialog("Oyundan çıkılsın mı?",R.solo?"Bu oyun yarıda kalır.":R.d.host===(S.uid||"me")?"Köyü sen kurdun, çıkarsan köy herkes için dağılır.":"Köyden ayrılırsın, oyun sensiz sürer.",[{label:"Vazgeç",cls:"sec"},{label:"Çık",cls:"danger",fn:()=>menu()}]);return true}if(R){menu();return true}return false};
  L.addEventListener("click",onClick);L.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="vkSay"){e.preventDefault();say()}if(e.key==="Enter"&&e.target&&e.target.id==="vkCode"){e.preventDefault();join()}})}
 else L.innerHTML=h}
function onClick(e){const b=e.target.closest("[data-vk]");if(!b||b.disabled)return;const a=b.dataset.vk;
 if(a==="x")return closeLayer("koy");if(a==="menu"){if(L._guard())return;return closeLayer("koy")}
 if(a==="solo")return solo();if(a==="make")return make();if(a==="join")return join();if(a==="go")return start();if(a==="copy")return share();if(a==="chat")return chatInvite();
 if(a==="bot+")return botAdd(1);if(a==="bot-")return botAdd(-1);if(a==="again")return R&&R.solo?solo():start();if(a==="leave")return menu();if(a==="say")return say();if(a==="rules")return rules();
 if(a.startsWith("p:"))return choose(a.slice(2))}
function rolesHtml(){return`<div class="vk-roles">${RK.split("").map(r=>`<div style="--c:${RO[r][1]}">${icon(r,34)}<span><b>${RO[r][0]}</b>${esc(RO[r][2].split(".")[0])}.</span></div>`).join("")}</div>`}
function menu(){leave();const o=st();
 shell("Vampir Köylü",`${scene(1)}<div class="vk-hero">${icon("v",56)}<h2>Vampir Köylü</h2><p>Köyde vampirler saklanıyor. Gece ısırırlar, gündüz herkes konuşup oy verir. Kim yalan söylüyor?</p></div>
 <button class="vk-m" type="button" data-vk="make" style="--c:#FF8A4C"><i>+</i><b>Köy kur</b><small>Kodu arkadaşlarına gönder, ${MINP}-${MAXP} kişi (eksikleri bot tamamlar)</small></button>
 <div class="vk-m vk-join" style="--c:#2563EB"><i>#</i><b>Kodla katıl</b><button class="vk-btn" type="button" data-vk="join" style="grid-row:span 2">Katıl</button><textarea class="vk-in k1l" id="vkCode" rows="1" maxlength="5" placeholder="KOD" autocomplete="off" spellcheck="false"></textarea></div>
 <button class="vk-m" type="button" data-vk="solo" style="--c:#4F46E5"><i>${icon("x",30)}</i><b>Botlarla dene</b><small>Sen ve 5 bot, kuralları öğrenmek için</small></button>
 ${rolesHtml()}<p class="vk-st">${o.games?`${o.games} oyun, ${o.wins||0} galibiyet${o.vw?" · vampirken "+o.vw:""}`:"İlk oyununu oyna, rolünü kimseye söyleme."}</p>`,{top:1})}
function rules(){sheet("vkkural","Nasıl oynanır?",`<div style="display:grid;gap:10px;padding:4px 2px 10px;font-size:.92rem;line-height:1.5">${RK.split("").map(r=>`<div style="display:flex;gap:10px;align-items:flex-start">${icon(r,40)}<div><b style="color:${RO[r][1]}">${RO[r][0]}</b><br>${esc(RO[r][2])}</div></div>`).join("")}<p class="muted" style="margin:0">Isırılan ya da sürgün edilen kişi ruh olur: herkesin rolünü görür ama konuşamaz. Oylar eşitse kimse sürgün edilmez.</p></div>`)}
/* ---------- oda ---------- */
function code(){const A="ABCDEFGHJKLMNPRSTUVYZ23456789";let c="";for(let i=0;i<5;i++)c+=A[rnd(A.length)];return c}
function clearT(){if(R&&R.ht){for(const t of R.ht)clearTimeout(t);R.ht=[]}}
function leave(){run++;if(!R)return;clearT();const r=R;R=null;if(r.un)try{r.un()}catch(e){}if(r.solo||!r.c)return;const d=r.d;
 try{if(d&&d.host===S.uid)write(()=>DB.update(rp(r.c),{st:"over",s:"",at:Date.now()}),{quiet:true});else if(d)write(()=>DB.update(rp(r.c),{gone:{[S.uid]:1},...(d.st==="lobby"?{seats:(d.seats||[]).filter(u=>u!==S.uid)}:{})}),{quiet:true})}catch(e){}}
function put(patch){if(!R)return;if(R.solo){const d=R.d;for(const k in patch){const v=patch[k];if(v&&typeof v==="object"&&!Array.isArray(v)&&["rl","ac","oy","sy","names","gone"].includes(k)){d[k]=d[k]||{};Object.assign(d[k],v)}else d[k]=v}const my=run;setTimeout(()=>{if(my===run&&R&&R.solo)onDoc(JSON.parse(JSON.stringify(d)))},0);return}
 const c=R.c;write(()=>DB.update(rp(c),patch),{quiet:true})}
async function make(silent){if(!S.uid||S.guest){toast("Arkadaşlarla oynamak için giriş yap.");return null}if(typeof guard==="function"&&!guard())return null;leave();const c=code(),d={vk:1,host:S.uid,seats:[S.uid],names:{[S.uid]:myNm()},st:"lobby",s:"",rl:{},ac:{},oy:{},sy:{},gone:{},at:Date.now()};
 if(!await write(()=>DB.set(rp(c),d)))return null;watch(c);return c}
async function join(c0){if(!S.uid||S.guest)return toast("Arkadaşlarla oynamak için giriş yap.");const el=L&&L.querySelector("#vkCode"),c=String(c0||el&&el.value||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(c.length!==5)return toast("Kod 5 harf olmalı.");
 for(let t=0;t<3;t++){let d=null;try{d=await DB.get(rp(c))}catch(e){}if(!d||!d.vk)return toast("Bu kodla köy yok.");
  if((d.seats||[]).includes(S.uid)&&!(d.gone||{})[S.uid])return watch(c);if(d.st==="over"&&!d.s)return toast("Bu köy dağılmış.");if(d.st==="play")return toast("Bu köyde oyun başlamış, bitince yeniden dene.");if((d.seats||[]).length>=MAXP)return toast("Köy dolu.");
  if(!await write(()=>DB.update(rp(c),{seats:[...(d.seats||[]).filter(u=>u!==S.uid),S.uid],names:{[S.uid]:myNm()},gone:{[S.uid]:0}})))return;
  try{const e=await DB.get(rp(c));if(e&&(e.seats||[]).includes(S.uid))return watch(c)}catch(e){}}
 toast("Köye girilemedi, yeniden dene.")}
function fresh(c,solo,d){return{c,d:d||null,un:null,solo,ht:[],log:[],sySeen:{},bk:{},my:{},shown:""}}
function watch(c){leave();const my=++run;R=fresh(c,false);R.un=DB.watchDoc(rp(c),d=>{if(my===run&&R&&R.c===c)onDoc(d)})}
function solo(){leave();const me=S.uid||"me",bots=shuf(BOTN.slice()).slice(0,5),seats=[me],names={[me]:myNm()};bots.forEach((n,i)=>{const u="bot:"+i;seats.push(u);names[u]=n});
 const d={vk:1,host:me,seats,names,st:"lobby",s:"",rl:{},ac:{},oy:{},sy:{},gone:{},at:Date.now()};++run;R=fresh(null,true,d);start()}
function botAdd(k){if(!R||!R.d||R.d.host!==S.uid||R.d.st!=="lobby")return;const d=R.d,seats=(d.seats||[]).filter(u=>!(d.gone||{})[u]);
 if(k>0){if(seats.length>=MAXP)return toast("Köy dolu.");const used=new Set(Object.values(d.names||{}));let i=0;while(seats.includes("bot:"+i))i++;const n=BOTN.find(x=>!used.has(x))||("Bot "+(i+1));put({seats:[...seats,"bot:"+i],names:{["bot:"+i]:n}})}
 else{const b=[...seats].reverse().find(isBot);if(b)put({seats:seats.filter(u=>u!==b)})}}
function players(d){const g=d.gone||{};return(d.seats||[]).filter(u=>!g[u]||isBot(u))}
function start(){if(!R||!R.d)return;const d=R.d,me=S.uid||"me";if(d.host!==me)return;const seats=players(d);if(seats.length<MINP)return toast(`En az ${MINP} kişi gerekir, bot ekleyebilirsin.`);
 let old={};try{old=JSON.parse(d.s||"{}")||{}}catch(e){}const sd=code()+Date.now().toString(36),rs=deal(seats.length),rl={};seats.forEach((u,i)=>rl[u]=rEnc(sd,u,rs[i]));
 put({st:"play",rl,seats,s:JSON.stringify({g:(old.g||0)+1,sd,ph:"rol",n:1,al:seats.slice(),dd:{},kill:null,saved:0,ex:null,tie:0,win:null}),at:Date.now()})}
function share(){const t="Kadraj'da Vampir Köylü! Oyunlar › Vampir Köylü › Kodla katıl: "+(R&&R.c||"");try{if(navigator.share)return navigator.share({text:t}).catch(()=>{})}catch(e){}copyText(t,"Kod kopyalandı")}
function chatInvite(){if(!R||!R.c)return;const c=R.c;const ch=Object.entries(S.chats||{}).filter(([id,x])=>x&&(x.members||[]).includes(S.uid)&&id!=="meydan").sort((a,b)=>(b[1].updatedAt||0)-(a[1].updatedAt||0)).slice(0,20);
 const rows=ch.map(([id,x])=>{let key,nm;if(x.group){key="g:"+id;nm=x.name||"Grup"}else{const o=(x.members||[]).find(u=>u!==S.uid);if(!o)return"";key="u:"+o;const p=(S.profiles||{})[o]||{};nm=p.name||p.username||"Kişi"}return`<button class="opt" type="button" data-vkk="${esc(key)}">${esc(nm)}</button>`}).join("");
 const l=sheet("vkinv","Sohbette davet et",rows||`<p class="muted" style="padding:8px 4px">Henüz sohbetin yok. Kodu paylaşabilirsin.</p>`);
 l.addEventListener("click",async e=>{const b=e.target.closest("[data-vkk]");if(!b)return;closeLayer("vkinv");const ok=await sendMessage(b.dataset.vkk,{text:"Vampir Köylü oynayalım! Kod: "+c,vk:c});if(ok)toast("Davet gönderildi")})}
async function invite(key){css();menu();const c=await make();if(!c)return;const ok=await sendMessage(key,{text:"Vampir Köylü oynayalım! Kod: "+c,vk:c});if(ok)toast("Davet gönderildi")}
/* ---------- durum ---------- */
function stOf(d){try{return JSON.parse(d.s||"null")}catch(e){return null}}
const nmOf=(d,u)=>String((d.names||{})[u]||"Oyuncu"),roleOf=(d,s,u)=>rDec(s.sd,u,(d.rl||{})[u]);
const PCOL=["#DC2626","#2563EB","#16A34A","#D97706","#7C3AED","#DB2777","#0891B2","#65A30D","#EA580C","#475569"];
const colOf=(d,u)=>PCOL[Math.max(0,(d.seats||[]).indexOf(u))%PCOL.length];
function avs(d,u){return`<span class="vk-av" style="--c:${colOf(d,u)}">${esc(nmOf(d,u).slice(0,1).toUpperCase())}</span>`}
function onDoc(d){if(!R)return;const me=S.uid||"me";R.d=d;
 if(!d||(d.st==="over"&&!d.s)){toast(R.solo?"Oyun bitti.":"Köy dağıldı.");return menu()}
 if(!(d.seats||[]).includes(me)||((d.gone||{})[me]&&d.st==="lobby")){toast("Bu köyde yerin yok.");return menu()}
 if(d.st==="lobby")return lobby(d);const s=stOf(d);if(!s||!s.sd)return;if(d.st==="over"&&!alive(s,me)&&!(s.dd||{})[me])return lobby(d);/* oyun bittikten sonra gelen, yenisini bekler */
 if(R.g!==s.g){R.g=s.g;R.log=[];R.sySeen={};R.bk={};R.my={}}
 syncLog(d,s);
 const key=s.g+":"+s.ph+":"+s.n+":"+d.st;
 if(key!==R.shown){R.shown=key;clearT();R.t0=performance.now();R.pick=null;
  if(d.st==="over")over(d,s);else if(s.ph==="rol")roleView(d,s);else if(s.ph==="gece")night(d,s);else if(s.ph==="sabah")morning(d,s);else if(s.ph==="gun")day(d,s);else if(s.ph==="surgun")exile(d,s)}
 else if(d.st==="play"){if(s.ph==="gece")nightPaint(d,s);else if(s.ph==="gun")dayPaint(d,s)}
 if(d.host===me)hostTick(d,s)}
function syncLog(d,s){const sy=d.sy||{};for(const u in sy){const m=sy[u];if(!m||m.g!==s.g||!m.t||!m.at)continue;if((R.sySeen[u]||0)>=m.at)continue;R.sySeen[u]=m.at;R.log.push({u,t:String(m.t).slice(0,90),at:m.at,d:m.d})}
 R.log.sort((a,b)=>a.at-b.at);if(R.log.length>80)R.log.splice(0,R.log.length-80)}
function bar(ms){return`<div class="vk-bar"><i id="vkBar"></i></div>`}
function barGo(ms){const b=L&&L.querySelector("#vkBar");if(!b)return;b.style.setProperty("--s","1");void b.offsetWidth;requestAnimationFrame(()=>{b.style.setProperty("--d",ms/1000+"s");b.style.setProperty("--s","0")})}
const alive=(s,u)=>(s.al||[]).includes(u);
function lobby(d){const me=S.uid,host=d.host===me,ps=players(d);R.shown="lobby";
 shell("Vampir Köylü · Köy",`<div class="vk-code"><small>Köy kodu</small><b>${esc(R.c||"")}</b><div class="vk-row"><button class="vk-btn sec" type="button" data-vk="copy">Kodu paylaş</button><button class="vk-btn sec" type="button" data-vk="chat">Sohbette davet et</button></div></div>
 <div class="vk-pl">${ps.map(u=>`<div class="vk-p">${avs(d,u)}<b>${esc(nmOf(d,u))}</b><small>${u===d.host?"kurucu":isBot(u)?"bot":u===me?"sen":"hazır"}</small></div>`).join("")}</div>
 ${host?`<div class="vk-row"><button class="vk-btn sec" type="button" data-vk="bot-" ${ps.some(isBot)?"":"disabled"}>Bot çıkar</button><button class="vk-btn sec" type="button" data-vk="bot+" ${ps.length>=MAXP?"disabled":""}>Bot ekle</button></div>
 <div class="vk-row"><button class="vk-btn" type="button" data-vk="go" ${ps.length<MINP?"disabled":""}>Oyunu başlat</button></div><p class="vk-st">${ps.length<MINP?`En az ${MINP} kişi gerekir. Arkadaşlarını çağır ya da bot ekle.`:ps.length+" kişi · "+deal(ps.length).filter(x=>x==="v").length+" vampir saklanacak"}</p>`:`<p class="vk-st">Köyü kuranın başlatması bekleniyor…</p>`}
 <button class="vk-btn sec" type="button" data-vk="rules">Nasıl oynanır?</button>`)}
function title(){return R&&R.solo?"Vampir Köylü · Botlarla":"Vampir Köylü"}
function roleView(d,s){const me=S.uid||"me",r=roleOf(d,s,me),mates=r==="v"?(s.al||[]).filter(u=>u!==me&&roleOf(d,s,u)==="v"):[];
 shell(title(),`${scene(1)}${bar()}<div class="vk-card vk-flip" style="--c:${RO[r][1]}">${icon(r,84)}<small>Senin rolün</small><h2>${RO[r][0]}</h2><p>${esc(RO[r][2])}</p>${mates.length?`<p><b>Diğer vampir${mates.length>1?"ler":""}:</b> ${mates.map(u=>esc(nmOf(d,u))).join(", ")}</p>`:""}</div><p class="vk-st">Rolünü kimseye söyleme. Gece birazdan çöküyor…</p>`,{ph:"Roller dağıtıldı"});barGo(TR)}
const NQ={v:"Bu gece kimi ısıracaksın?",d:"Bu gece kimi koruyacaksın?",g:"Bu gece kime bakacaksın?",k:"Kimden şüpheleniyorsun?",a:"Bu gece kime nişan alacaksın?",m:"Kimden şüpheleniyorsun?"};
function nightTargets(d,s,me,r){return(s.al||[]).filter(u=>r==="d"?true:r==="v"?roleOf(d,s,u)!=="v":u!==me)}
function night(d,s){const me=S.uid||"me",r=roleOf(d,s,me),al=alive(s,me);
 shell(title(),`${scene(1)}${bar()}<p class="vk-q">${al?NQ[r]:"Ruh olarak izliyorsun"}</p><p class="vk-st" id="vkMsg">${al?(r==="k"||r==="m"?"Gece işin yok, ama tahmin et ve uyu.":r==="a"?"Düşersen nişan aldığın kişi de seninle gider.":r==="v"?"Diğer vampirlerle aynı kişiyi seçin.":"Seçimini yap."):"Herkesin rolünü görebilirsin."}</p><div class="vk-pl" id="vkPl"></div>`,{ph:s.n+". gece"});barGo(TN);nightPaint(d,s)}
function nightPaint(d,s){const el=L&&L.querySelector("#vkPl");if(!el)return;const me=S.uid||"me",r=roleOf(d,s,me),al=alive(s,me),ac=d.ac||{};
 const mine=ac[me]&&ac[me].g===s.g&&ac[me].n===s.n?aDec(s.sd,me,s.n,ac[me].t):null,seats=d.seats||[],sel=mine!=null?seats[mine]:R.pick;
 const tg=al?nightTargets(d,s,me,r):[];const vp={};if(al&&r==="v")for(const u of s.al||[]){if(roleOf(d,s,u)!=="v"||u===me)continue;const a=ac[u];if(a&&a.g===s.g&&a.n===s.n){const t=seats[aDec(s.sd,u,s.n,a.t)];if(t)(vp[t]=vp[t]||[]).push(nmOf(d,u))}}
 el.innerHTML=(d.seats||[]).filter(u=>alive(s,u)||!al).map(u=>{const ok=tg.includes(u),rr=(!al||(r==="v"&&roleOf(d,s,u)==="v"))?roleOf(d,s,u):null,dead=!alive(s,u);
  return`<button type="button" class="vk-p${sel===u?" sel":""}${dead?" dead":""}" data-vk="p:${esc(u)}" ${ok&&mine==null?"":"disabled"}>${avs(d,u)}<b>${esc(nmOf(d,u))}${u===me?" (sen)":""}</b>${vp[u]?`<small>${esc(vp[u].join(", "))}</small>`:""}${rr?`<span class="vk-r" style="--c:${RO[rr][1]}">${RO[rr][0]}</span>`:""}</button>`}).join("");
 const m=L.querySelector("#vkMsg");if(m&&al&&mine!=null){const t=seats[mine];m.textContent=r==="g"?`${nmOf(d,t)} ${roleOf(d,s,t)==="v"?"bir VAMPİR!":"vampir değil."} Bunu gündüz kullan.`:r==="v"?`${nmOf(d,t)} seçildi. Sabahı bekle…`:r==="d"?`${nmOf(d,t)} bu gece korunuyor.`:r==="a"?`Nişan ${nmOf(d,t)} üstünde.`:"Tahminin alındı. İyi uykular…";if(r==="g")R.bk.me=R.bk.me||{},R.bk.me[t]=roleOf(d,s,t)}}
function choose(u){if(!R||!R.d||R.d.st!=="play")return;const d=R.d,s=stOf(d),me=S.uid||"me";if(!s)return;
 if(s.ph==="gece"){if(!alive(s,me))return;const r=roleOf(d,s,me);if(!nightTargets(d,s,me,r).includes(u))return;const i=(d.seats||[]).indexOf(u);if(i<0)return;const ac=(d.ac||{})[me];if(ac&&ac.g===s.g&&ac.n===s.n)return;
  R.pick=u;try{vib&&vib(12)}catch(e){}put({ac:{[me]:{g:s.g,n:s.n,t:aEnc(s.sd,me,s.n,i)}}})}
 else if(s.ph==="gun"){if(!alive(s,me)||!alive(s,u)||u===me)return;const o=(d.oy||{})[me];if(o&&o.g===s.g&&o.d===s.n&&o.t===u)return;try{vib&&vib(12)}catch(e){}put({oy:{[me]:{g:s.g,d:s.n,t:u}}})}}
function deathLine(d,s,u,how){const r=(s.dd[u]||{}).r||roleOf(d,s,u);return`<b>${esc(nmOf(d,u))}</b> ${how}. O bir <b style="color:${RO[r][1]}">${DI[r]}</b>.`}
function morning(d,s){const me=S.uid||"me";
 shell(title(),`${scene(0)}${bar()}<div class="vk-res">${s.kill?`${s.kill===me?"Bu gece ısırıldın":"Köy yasta"}<small>${deathLine(d,s,s.kill,"bu gece ısırıldı")}</small>`:`Günaydın köy!<small>${s.saved?"Vampirler birine saldırdı ama doktor onu kurtardı.":"Bu gece kimse ısırılmadı."}</small>`}</div>${s.kill&&s.ak?`<div class="vk-res">Avcının son oku<small>${deathLine(d,s,s.ak,"avcının okuyla gitti")}</small></div>`:""}
 ${s.kill===me||s.ak===me?`<p class="vk-st">Artık bir ruhsun: herkesin rolünü görebilir, konuşmaları izleyebilirsin.</p>`:`<p class="vk-st">Birazdan herkes meydanda toplanacak.</p>`}`,{day:1,ph:s.n+". sabah"});barGo(TM)}
function voteCount(d,s){const oy=d.oy||{},c={};for(const u of s.al||[]){const o=oy[u];if(o&&o.g===s.g&&o.d===s.n&&alive(s,o.t)&&o.t!==u)c[o.t]=(c[o.t]||0)+(roleOf(d,s,u)==="m"?2:1)}return c}
function day(d,s){const me=S.uid||"me",al=alive(s,me);
 shell(title(),`${scene(0)}${bar()}<p class="vk-q">${al?"Vampir kim? Konuşun ve oy verin.":"Ruh olarak izliyorsun"}</p><div class="vk-log" id="vkLog"></div>
 ${al?`<div class="vk-say"><textarea id="vkSay" class="k1l" rows="1" maxlength="80" placeholder="Bir şey söyle…" autocomplete="off"></textarea><button class="vk-btn" type="button" data-vk="say">Söyle</button></div>`:""}
 <p class="vk-st" id="vkMsg">${al?"Şüphelendiğin kişiye dokun. Fikrini değiştirebilirsin.":""}</p><div class="vk-pl" id="vkPl"></div>`,{day:1,ph:s.n+". gün"});barGo(TD);dayPaint(d,s)}
function dayPaint(d,s){const el=L&&L.querySelector("#vkPl");if(!el)return;const me=S.uid||"me",al=alive(s,me),oy=d.oy||{},c=voteCount(d,s),mine=oy[me]&&oy[me].g===s.g&&oy[me].d===s.n?oy[me].t:null,seen=!al;
 el.innerHTML=(d.seats||[]).map(u=>{const dead=!alive(s,u),rr=dead?(s.dd[u]||{}).r:seen?roleOf(d,s,u):(R.bk.me&&R.bk.me[u])||null,who=(s.al||[]).filter(x=>oy[x]&&oy[x].g===s.g&&oy[x].d===s.n&&oy[x].t===u).map(x=>nmOf(d,x).split(" ")[0]);
  return`<button type="button" class="vk-p${mine===u?" sel":""}${dead?" dead":""}" data-vk="p:${esc(u)}" ${al&&!dead&&u!==me?"":"disabled"}>${avs(d,u)}<b>${esc(nmOf(d,u))}${u===me?" (sen)":""}</b>${who.length?`<small>${esc(who.join(", "))}</small>`:""}${c[u]?`<span class="vk-n">${c[u]}</span>`:""}${rr?`<span class="vk-r" style="--c:${RO[rr][1]}">${RO[rr][0]}</span>`:""}</button>`}).join("");
 const lg=L.querySelector("#vkLog");if(lg){const nb=lg.scrollHeight-lg.scrollTop-lg.clientHeight<30;lg.innerHTML=R.log.filter(m=>m.d===s.n).map(m=>`<p><b style="color:${colOf(d,m.u)}">${esc(nmOf(d,m.u))}</b>${esc(m.t)}</p>`).join("");if(nb)lg.scrollTop=lg.scrollHeight}}
function say(){if(!R||!R.d)return;const d=R.d,s=stOf(d),me=S.uid||"me",t=L&&L.querySelector("#vkSay");if(!s||s.ph!=="gun"||!alive(s,me)||!t)return;let v=String(t.value||"").replace(/\s+/g," ").trim().slice(0,80);if(!v)return;
 const n=Date.now();if(R.lastSay&&n-R.lastSay<1500)return toast("Biraz yavaş, herkes okuyabilsin.");R.lastSay=n;if(typeof cleanText==="function")v=cleanText(v);t.value="";put({sy:{[me]:{g:s.g,d:s.n,t:v,at:n}}})}
function exile(d,s){const me=S.uid||"me",c=s.vc||{},top=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3);
 shell(title(),`${scene(0)}${bar()}<div class="vk-res">${s.ex?(s.ex===me?"Köy seni sürgün etti":"Köy kararını verdi")+`<small>${deathLine(d,s,s.ex,"köyden sürgün edildi")}</small>`:`Kimse sürgün edilmedi<small>${s.tie?"Oylar eşit çıktı.":"Yeterli oy verilmedi."}</small>`}</div>${s.ex&&s.ak?`<div class="vk-res">Avcının son oku<small>${deathLine(d,s,s.ak,"avcının okuyla gitti")}</small></div>`:""}
 ${top.length?`<p class="vk-st">${top.map(([u,k])=>esc(nmOf(d,u))+": "+k+" oy").join(" · ")}</p>`:""}<p class="vk-st">Güneş batıyor…</p>`,{day:1,ph:s.n+". gün"});barGo(TX)}
function over(d,s){const me=S.uid||"me",r=roleOf(d,s,me),vt=s.win==="v",won=vt?r==="v":r!=="v";
 if(R.saved!==s.g){R.saved=s.g;const o=st();o.games=(o.games||0)+1;if(won){o.wins=(o.wins||0)+1;if(r==="v")o.vw=(o.vw||0)+1}LS.set(stK(),o);try{typeof achCheck==="function"&&setTimeout(()=>achCheck(1),800)}catch(e){}}
 const host=d.host===me;
 shell("Sonuç",`${scene(vt?1:0)}<div class="vk-hero vk-flip">${icon(vt?"v":"k",72)}<h2 style="color:${vt?"#DC2626":"#B45309"}">${vt?"Vampirler kazandı":"Köy kazandı"}</h2><p>${won?"Tebrikler, kazanan taraftasın!":"Bu sefer olmadı. Bir dahakine!"} Sen bir ${DIN[r]}.</p></div>
 <div class="vk-pl">${(d.seats||[]).filter(u=>alive(s,u)||(s.dd||{})[u]).map(u=>{const rr=roleOf(d,s,u),dead=!alive(s,u);return`<div class="vk-p${dead?" dead":""}">${avs(d,u)}<b>${esc(nmOf(d,u))}${u===me?" (sen)":""}</b><span class="vk-r" style="--c:${RO[rr][1]}">${RO[rr][0]}</span></div>`}).join("")}</div>
 <div class="vk-row">${R.solo||host?`<button class="vk-btn" type="button" data-vk="again">Yeniden oyna</button>`:""}<button class="vk-btn sec" type="button" data-vk="leave">Çık</button></div>${!R.solo&&!host?`<p class="vk-st">Yeni oyunu köyü kuran başlatır.</p>`:""}`,{day:!vt});
 if(won&&typeof gunConfetti==="function"&&!(typeof kbReduce==="function"&&kbReduce()))try{gunConfetti()}catch(e){}}
/* ---------- kurucu ---------- */
function winOf(d,s,al){const v=al.filter(u=>roleOf(d,s,u)==="v").length;return v===0?"k":v>=al.length-v?"v":null}
function after(ms,fn){const my=run;R.ht.push(setTimeout(()=>{if(my===run&&R)fn()},ms))}
function hostTick(d,s){if(d.st!=="play"||!R)return;const hk=s.g+":"+s.ph+":"+s.n,me=S.uid||"me",pad=R.solo?300:1500;
 const gn=(s.al||[]).filter(u=>!isBot(u)&&(d.gone||{})[u]);if(gn.length){if(R.gk===hk+gn.join())return;R.gk=hk+gn.join();/* oyundan ayrılan insan ruh olur */const al=(s.al||[]).filter(u=>!gn.includes(u)),dd=Object.assign({},s.dd);for(const u of gn)dd[u]={r:roleOf(d,s,u),n:s.n,by:"x"};const win=winOf(d,s,al);
  return put({...(win?{st:"over"}:{}),s:JSON.stringify(Object.assign({},s,{al,dd,...(win?{ph:"son",win}:{})})),at:Date.now()})}
 if(R.hk!==hk){R.hk=hk;
  if(s.ph==="rol")after(TR+pad,()=>toPhase(s,"gece"));
  else if(s.ph==="gece"){after(TN+pad,()=>endNight(s.g,s.n));botsNight(d,s)}
  else if(s.ph==="sabah")after(TM+pad,()=>toPhase(s,"gun"));
  else if(s.ph==="gun"){after(TD+pad,()=>endDay(s.g,s.n));botsDay(d,s)}
  else if(s.ph==="surgun")after(TX+pad,()=>{const c=cur();if(c&&c.g===s.g&&c.ph==="surgun"&&c.n===s.n)put({s:JSON.stringify(Object.assign({},c,{ph:"gece",n:c.n+1,kill:null,saved:0})),at:Date.now()})})}
 if(s.ph==="gece"){const ac=d.ac||{};if((s.al||[]).every(u=>{const a=ac[u];return a&&a.g===s.g&&a.n===s.n})&&R.ne!==hk){R.ne=hk;after(R.solo?900:600,()=>endNight(s.g,s.n))}}
 if(s.ph==="gun"){const oy=d.oy||{};if((s.al||[]).every(u=>{const o=oy[u];return o&&o.g===s.g&&o.d===s.n})&&R.de!==hk){R.de=hk;after(R.solo?2500:3000,()=>endDay(s.g,s.n))}}
 if(s.ph==="gun")botsHear(d,s)}
const cur=()=>R&&R.d&&stOf(R.d);
function toPhase(s,ph){const c=cur();if(!c||c.g!==s.g||c.ph!==s.ph||c.n!==s.n)return;put({s:JSON.stringify(Object.assign({},c,{ph})),at:Date.now()})}
function endNight(g,n){const d=R&&R.d,s=cur();if(!s||s.g!==g||s.n!==n||s.ph!=="gece"||d.st!=="play")return;R.ne=null;const ac=d.ac||{},seats=d.seats||[],tg={};let prot=null,hm=s.hm&&alive(s,s.hm)?s.hm:null;
 for(const u of s.al||[]){const a=ac[u];if(!a||a.g!==g||a.n!==n)continue;const t=seats[aDec(s.sd,u,n,a.t)];if(!t||!alive(s,t))continue;const r=roleOf(d,s,u);if(r==="v"&&roleOf(d,s,t)!=="v")tg[t]=(tg[t]||0)+1;else if(r==="d")prot=t;else if(r==="a")hm=t}
 const mx=Math.max(0,...Object.values(tg)),cand=Object.keys(tg).filter(u=>tg[u]===mx);let kill=cand.length?pick(cand):null,saved=0;if(kill&&kill===prot){kill=null;saved=1}
 let al=(s.al||[]).filter(u=>u!==kill);const dd=Object.assign({},s.dd);if(kill)dd[kill]={r:roleOf(d,s,kill),n,by:"v"};
 const ak=kill&&roleOf(d,s,kill)==="a"&&hm&&hm!==kill&&al.includes(hm)?hm:null;if(ak){al=al.filter(u=>u!==ak);dd[ak]={r:roleOf(d,s,ak),n,by:"a"}}const win=winOf(d,s,al);
 put({...(win?{st:"over"}:{}),s:JSON.stringify(Object.assign({},s,{ph:win?"son":"sabah",al,dd,kill,saved,ak,hm,ex:null,tie:0,vc:{},win})),at:Date.now()})}
function endDay(g,n){const d=R&&R.d,s=cur();if(!s||s.g!==g||s.n!==n||s.ph!=="gun"||d.st!=="play")return;const c=voteCount(d,s),e=Object.entries(c).sort((a,b)=>b[1]-a[1]);
 let ex=null,tie=0;if(e.length&&(e.length===1||e[0][1]>e[1][1]))ex=e[0][0];else if(e.length)tie=1;
 let al=(s.al||[]).filter(u=>u!==ex);const dd=Object.assign({},s.dd);if(ex)dd[ex]={r:roleOf(d,s,ex),n,by:"o"};
 const ak=ex&&roleOf(d,s,ex)==="a"&&s.hm&&s.hm!==ex&&al.includes(s.hm)?s.hm:null;if(ak){al=al.filter(u=>u!==ak);dd[ak]={r:roleOf(d,s,ak),n,by:"a"}}const win=winOf(d,s,al);
 put({...(win?{st:"over"}:{}),s:JSON.stringify(Object.assign({},s,{ph:win?"son":"surgun",al,dd,ex,ak,tie,vc:c,win})),at:Date.now()})}
/* ---------- botlar (kurucuda) ---------- */
function botsNight(d,s){const seats=d.seats||[];for(const u of s.al||[]){if(!isBot(u))continue;const r=roleOf(d,s,u);
  after(TN*(.06+Math.random()*(R.solo?.12:.3)),()=>{const D=R.d,c=cur();if(!c||c.g!==s.g||c.n!==s.n||c.ph!=="gece")return;const a=(D.ac||{})[u];if(a&&a.g===s.g&&a.n===s.n)return;let t;
   if(r==="v"){const mate=(c.al||[]).find(x=>x!==u&&roleOf(D,c,x)==="v"&&(D.ac||{})[x]&&D.ac[x].g===c.g&&D.ac[x].n===c.n);t=mate?seats[aDec(c.sd,mate,c.n,D.ac[mate].t)]:null;if(!t||roleOf(D,c,t)==="v")t=pick((c.al||[]).filter(x=>roleOf(D,c,x)!=="v"))}
   else if(r==="d")t=Math.random()<.25?u:pick(c.al||[]);
   else{const k=R.bk[u]||{};const pool=(c.al||[]).filter(x=>x!==u&&!(x in k));t=pick(pool.length?pool:(c.al||[]).filter(x=>x!==u));if(r==="g"&&t){R.bk[u]=Object.assign(k,{[t]:roleOf(D,c,t)})}}
   const i=seats.indexOf(t);if(i>=0)put({ac:{[u]:{g:c.g,n:c.n,t:aEnc(c.sd,u,c.n,i)}}})})}}
const LINES={any:["Dün gece bir ses duydum…","Acele etmeyelim, düşünelim.","Ben köylüyüm, söz veriyorum.","{x} çok sessiz, şüpheli.","Bence {x}.","{x} neden bir şey demiyor?","Herkes kendini anlatsın.","Sabah {x} bir garip bakıyordu."],kill:["{k} gitti, çok üzüldüm.","{k} masumdu, vampir aramızda!"],save:["Doktor iyi iş çıkardı!"]};
function botSay(u,t){const c=cur();if(!c||c.ph!=="gun"||!alive(c,u))return;put({sy:{[u]:{g:c.g,d:c.n,t:String(t).slice(0,80),at:Date.now()}}})}
function suspects(D,c,u){/* sohbette "X vampir" diyenleri dinle */const said={};for(const m of R.log){if(m.d!==c.n||m.u===u)continue;const low=m.t.toLocaleLowerCase("tr");if(!/vampir/.test(low))continue;for(const x of c.al||[]){if(x===m.u)continue;const n=nmOf(D,x).split(" ")[0].toLocaleLowerCase("tr");if(n.length>1&&low.includes(n)&&!/değil|temiz|masum/.test(low))said[x]=(said[x]||0)+1}}return said}
function botVote(u){const D=R.d,c=cur();if(!c||c.ph!=="gun"||!alive(c,u))return;const r=roleOf(D,c,u),oth=(c.al||[]).filter(x=>x!==u),k=R.bk[u]||{};let t=null;
 const known=oth.find(x=>k[x]==="v");if(r==="g"&&known)t=known;
 else{const cnt=voteCount(D,c);if(r==="v"){const ok=oth.filter(x=>roleOf(D,c,x)!=="v");const lead=ok.sort((a,b)=>(cnt[b]||0)-(cnt[a]||0))[0];t=lead&&cnt[lead]&&Math.random()<.7?lead:pick(ok)}
  else{const sus=suspects(D,c,u),sk=Object.keys(sus).filter(x=>x!==u&&alive(c,x)&&k[x]!=="k");const lead=oth.slice().sort((a,b)=>(cnt[b]||0)-(cnt[a]||0))[0];
   t=sk.length&&Math.random()<.75?sk.sort((a,b)=>sus[b]-sus[a])[0]:lead&&cnt[lead]&&Math.random()<.5?lead:pick(oth.filter(x=>k[x]!=="k").length?oth.filter(x=>k[x]!=="k"):oth)}}
 if(t)put({oy:{[u]:{g:c.g,d:c.n,t}}})}
function botsDay(d,s){const bots=(s.al||[]).filter(isBot),sc=R.solo?.55:1;let first=1;
 for(const u of shuf(bots.slice())){const r=roleOf(d,s,u),k=R.bk[u]||{},known=(s.al||[]).find(x=>k[x]==="v");
  after(TD*(.04+Math.random()*.14)*sc,()=>{const D=R.d,c=cur();if(!c||c.ph!=="gun")return;const others=(c.al||[]).filter(x=>x!==u&&!(r==="v"&&roleOf(D,c,x)==="v"));const x=nmOf(D,pick(others.length?others:c.al||[u])).split(" ")[0];
   let t;if(r==="g"&&known)t=`Gözcüyüm! ${nmOf(D,known).split(" ")[0]} bir vampir.`;else if(first&&c.kill&&Math.random()<.6)t=pick(LINES.kill).replace("{k}",nmOf(D,c.kill).split(" ")[0]);else if(first&&c.saved&&Math.random()<.6)t=pick(LINES.save);else t=pick(LINES.any).replace("{x}",x);first=0;botSay(u,t)});
  after(TD*(.2+Math.random()*.3)*sc,()=>botVote(u))}}
function botsHear(d,s){/* biri "X vampir" deyince köylü botlar bir kez daha düşünür */const n=R.log.filter(m=>m.d===s.n).length;if(R.heard===s.g+":"+s.n+":"+n)return;R.heard=s.g+":"+s.n+":"+n;
 const last=R.log[R.log.length-1];if(!last||last.d!==s.n||isBot(last.u)||!/vampir/i.test(last.t))return;for(const u of(s.al||[]).filter(isBot)){if(roleOf(d,s,u)==="v")continue;after(1500+rnd(4000),()=>{if(Math.random()<.6)botVote(u)})}}
window.KOY={open(){css();menu()},join(c){css();if(!L||!L.isConnected)menu();join(c)},invite,_t:{deal,rEnc,rDec,aEnc,aDec,winOf,voteCount,endNight,endDay,R:()=>R,RO,set(o){if(o.TR)TR=o.TR;if(o.TN)TN=o.TN;if(o.TM)TM=o.TM;if(o.TD)TD=o.TD;if(o.TX)TX=o.TX}}};
})();
