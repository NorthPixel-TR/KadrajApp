/* Kadraj Yıllığı (7.7.0 Süphan). İlk kullanımda yüklenir (app.js bölge 7700: ybLoad/ybGo, ACT.yillik, Keşfet'te .ybk satırı,
   Ayarlar › Yardım ve hakkında'daki Zirve kutusunda düğme, 31 Mart-6 Nisan 2027 Akış'ta "Yıllık açıldı" kartı).
   window.YILLIK = {open(sekme), CATS, _t}. Kadraj'ın genel adlarını doğrudan kullanır (sheet, closeLayer, esc, I, toast, LS, S, DB, write,
   setMeta, cleanText, humans, P, ZIRVE, zrNow, guard, vib, achCheck).
   Arkadaşlar birbirine olumlu ünvanlar oylar (her ünvana bir kişi, kendine olmaz) ve kişi başı bir yıllık notu yazar. Hepsi 31 Mart 2027
   Zirve'ye kadar mühürlü: önce yalnızca kaç kişinin oy verdiği görünür, Zirve'de (Türkiye saati) yıllık açılır, her kişinin sayfasında
   kazandığı ünvanlar ve ona yazılan notlar görünür; açıldıktan sonra oy ve not değişmez.
   Veri tek belge: meta/yillik-2027 = {yb:1, v:{oyveren:{kategori:hedef}}, n:{yazan:{hedef:{t,at}}}} (setMeta ile; meta kuralı girişli herkese
   açık, kural değişikliği yok; mühür yalnızca arayüzde, gerçek gizlilik değil). Okuma: pencere açılınca bir kez DB.get (S.meta'da varsa o),
   canlı dinleyici yok. LS kadraj_yb_<uid> = {c: seçilen ünvan sayısı, n: not sayısı} (Keşfet satırı ve başarım için). */
(function(){"use strict";
const DOC="yillik-2027",NMAX=160;
const CATS=[["komik","Kahkaha makinesi","Herkesi en çok güldüren","#F59E0B"],["calis","Sınıfın çalışkanı","Ödevi hep ilk bitiren","#0D9488"],
 ["dost","En iyi dost","Zor günde hep yanında olan","#E11D48"],["oyun","Oyun ustası","Satrançta, Okey'de, her oyunda önde","#4F46E5"],
 ["foto","Kadraj fotoğrafçısı","En güzel fotoğrafları paylaşan","#0EA5E9"],["sohbet","Sohbetin kalbi","Grubu hiç sessiz bırakmayan","#8B5CF6"],
 ["yaratici","En yaratıcı","Aklına hep yeni bir şey gelen","#EC4899"],["sakin","En sakin","Ortalık karışınca bile soğukkanlı","#14B8A6"],
 ["unlu","Gelecekte ünlü olacak","Bir gün adını her yerde duyacağımız","#F97316"],["enerji","Enerji bombası","Hiç yorulmayan","#EAB308"],
 ["lider","Doğal lider","Herkesi bir araya getiren","#2563EB"],["kalp","Altın kalp","Herkese iyi davranan","#16A34A"]];
const CSS=`.yb{display:flex;flex-direction:column;gap:12px;padding:0 16px 12px;box-sizing:border-box}
.yb-cv{position:relative;border-radius:20px;padding:16px;background:linear-gradient(135deg,#1E1B4B,#4F46E5 60%,#FF8A4C);color:#fff;display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:center;overflow:hidden}
.yb-cv svg{width:64px;height:64px}.yb-cv b{display:block;font:800 1.15rem var(--f-display,inherit)}.yb-cv small{display:block;opacity:.88;font-size:.84rem;line-height:1.35;margin-top:2px}
.yb-st{display:flex;gap:8px}.yb-st span{flex:1;min-width:0;text-align:center;border:1px solid var(--line);border-radius:14px;padding:8px 4px;background:var(--surface);font-size:.78rem;color:var(--muted)}.yb-st b{display:block;font-size:1.15rem;color:var(--fg)}
.yb-tb{display:flex;gap:6px;background:var(--surface-2);padding:4px;border-radius:14px}.yb-tb button{flex:1;border:0;border-radius:11px;padding:8px;background:transparent;color:var(--muted);text-align:center;min-height:44px;font:600 .9rem var(--f-body);cursor:pointer}.yb-tb button.on{background:var(--surface);color:var(--fg);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.yb-l{display:flex;flex-direction:column;gap:8px}
.yb-r{display:grid;grid-template-columns:12px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);border-radius:16px;padding:10px 12px;background:var(--surface);color:var(--fg);font:inherit;cursor:pointer}
.yb-r>i{width:12px;height:36px;border-radius:6px;background:var(--c)}.yb-r b{display:block;font-size:.95rem}.yb-r small{display:block;color:var(--muted);font-size:.8rem;overflow-wrap:anywhere}
.yb-who{display:flex;align-items:center;gap:6px;max-width:44vw;font-size:.84rem;font-weight:600}.yb-who img{width:28px;height:28px;border-radius:50%;object-fit:cover;flex:none}.yb-who span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.yb-pick{color:var(--accent);font-weight:700;font-size:.86rem}
.yb-ppl{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}
.yb-p{display:flex;flex-direction:column;align-items:center;gap:6px;border:1px solid var(--line);border-radius:16px;padding:12px 6px;background:var(--surface);color:var(--fg);font:inherit;cursor:pointer;min-width:0}
.yb-p img{width:56px;height:56px;border-radius:50%;object-fit:cover}.yb-p b{font-size:.84rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yb-p small{font-size:.74rem;color:var(--muted)}
.yb-p.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
.yb-note{border:1px solid var(--line);border-radius:16px;padding:12px;background:var(--surface)}.yb-note p{margin:0 0 6px;line-height:1.45;overflow-wrap:anywhere}.yb-note small{color:var(--muted);font-size:.78rem}
.yb-pg{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}.yb-pg img{width:96px;height:96px;border-radius:50%;object-fit:cover;border:4px solid var(--surface);box-shadow:0 0 0 3px var(--sun,#FF8A4C)}.yb-pg h3{margin:4px 0 0;font-size:1.25rem}
.yb-ttl{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.yb-ttl span{border-radius:999px;padding:6px 12px;background:var(--c);color:#fff;font-size:.82rem;font-weight:700}
.yb-e{color:var(--muted);text-align:center;font-size:.88rem;padding:14px 4px}
.yb-ta{width:100%;box-sizing:border-box;min-height:96px;resize:none}
.yb-in{animation:ybIn .45s ease both}@keyframes ybIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.yb-in{animation:none}}`;
function css(){if(document.getElementById("ybCss"))return;const s=document.createElement("style");s.id="ybCss";s.textContent=CSS;document.head.appendChild(s)}
const cover=`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="6" width="44" height="52" rx="6" fill="#fff" opacity=".95"/><rect x="10" y="6" width="8" height="52" rx="3" fill="#C7D2FE"/><path d="M22 42 32 26l6 9 4-5 8 12z" fill="#4F46E5"/><rect x="40" y="14" width="6" height="6" rx="1.5" fill="#FF8A4C"/></svg>`;
const open_=()=>zrNow()>=ZIRVE.at;
const daysLeft=()=>Math.max(0,Math.ceil((ZIRVE.at-zrNow())/864e5));
function doc(){return (S.meta&&S.meta[DOC])||null}
let LD=0;/* 1: okundu, 2: okunamadı */
async function load(){LD=0;try{const d=await DB.get("meta/"+DOC);LD=1;if(d)S.meta={...S.meta,[DOC]:d}}catch(e){LD=2;console.warn("yb",e)}return doc()}
const V=d=>(d&&d.v&&typeof d.v==="object")?d.v:{};const N=d=>(d&&d.n&&typeof d.n==="object")?d.n:{};
const okU=u=>typeof u==="string"&&/^[\w:-]{1,80}$/.test(u)&&!!(S.profiles&&S.profiles[u]);
function friends(){let l=[];try{l=humans()}catch(e){l=Object.keys(S.profiles||{}).filter(u=>u!==S.uid)}return l.filter(u=>!String(u).startsWith("bot:")).sort((a,b)=>String(P(a).name||"").localeCompare(String(P(b).name||""),"tr"))}
function av(u,c){const p=P(u);return`<img src="${esc(p.avatar||"")}" alt="" ${c?`class="${c}"`:""}>`}
function mine(d){const m=V(d)[S.uid];return m&&typeof m==="object"?m:{}}
function myNotes(d){const m=N(d)[S.uid];return m&&typeof m==="object"?m:{}}
function cache(d){try{const m=mine(d),n=myNotes(d);LS.set("kadraj_yb_"+S.uid,{c:CATS.filter(c=>okU(m[c[0]])).length,n:Object.keys(n).filter(u=>n[u]&&n[u].t).length})}catch(e){}}
function stats(d){const v=V(d),n=N(d);let notes=0;for(const a in n){const o=n[a];if(o&&typeof o==="object")for(const b in o)if(o[b]&&o[b].t)notes++}
 return{voters:Object.keys(v).filter(u=>v[u]&&Object.keys(v[u]).length).length,notes}}
/* Kazananlar: her ünvanda en çok oy alan(lar) */
function winners(d){const v=V(d),out={};for(const c of CATS){const cnt={};for(const a in v){const t=v[a]&&v[a][c[0]];if(okU(t)&&t!==a)cnt[t]=(cnt[t]||0)+1}
 const mx=Math.max(0,...Object.values(cnt));out[c[0]]=mx?Object.keys(cnt).filter(u=>cnt[u]===mx).map(u=>({u,n:mx})):[]}return out}
function titlesOf(d,u){const w=winners(d);return CATS.filter(c=>w[c[0]].some(x=>x.u===u)).map(c=>({c,n:w[c[0]].find(x=>x.u===u).n}))}
function notesTo(d,u){const n=N(d),out=[];for(const a in n){const o=n[a];if(a!==u&&o&&o[u]&&o[u].t&&okU(a))out.push({from:a,t:String(o[u].t).slice(0,NMAX),at:+o[u].at||0})}return out.sort((x,y)=>x.at-y.at)}
let L=null,TAB="u";
function head(d){const st=stats(d),op=open_();
 return`<div class="yb-cv yb-in">${cover}<span><b>Kadraj Yıllığı 2027</b><small>${op?"Yıllık açıldı! Arkadaşlarının sana verdiği ünvanlara ve notlara bak.":`Mühürlü. 31 Mart'ta Zirve'de açılacak · ${daysLeft()} gün kaldı. O güne kadar kimse sonuçları göremez.`}</small></span></div>
 <div class="yb-st"><span><b>${st.voters}</b>kişi oy verdi</span><span><b>${st.notes}</b>not yazıldı</span><span><b>${CATS.length}</b>ünvan</span></div>`}
function draw(){if(!L||!L.isConnected)return;const d=doc(),b=L.querySelector(".yb-body");if(!b)return;const op=open_();
 if(!d&&LD!==1&&(op||LD===0)){b.innerHTML=`<div class="yb-e">${LD?"Yıllık okunamadı. İnternetini kontrol edip yeniden aç.":"Yükleniyor…"}</div>`;return}
 let h=head(d);
 if(op){h+=`<div class="yb-tb"><button type="button" data-ybt="u" class="${TAB!=="n"&&TAB!=="all"?"on":""}">Sayfam</button><button type="button" data-ybt="all" class="${TAB==="all"||TAB.startsWith("pg:")?"on":""}">Herkes</button><button type="button" data-ybt="n" class="${TAB==="n"?"on":""}">Ünvanlar</button></div>`;
  if(TAB.startsWith("pg:")){const u=TAB.slice(3);h+=page(d,okU(u)?u:S.uid)}
  else if(TAB==="all"){const ppl=[S.uid,...friends()].filter((u,i,a)=>a.indexOf(u)===i);h+=`<div class="yb-ppl">${ppl.map(u=>`<button type="button" class="yb-p yb-in" data-ybpg="${esc(u)}">${av(u)}<b>${esc(u===S.uid?"Sen":P(u).name||"")}</b><small>${titlesOf(d,u).length} ünvan · ${notesTo(d,u).length} not</small></button>`).join("")}</div>`}
  else if(TAB==="n"){const w=winners(d);h+=`<div class="yb-l">${CATS.map(c=>{const x=w[c[0]];return`<div class="yb-r yb-in" style="--c:${c[3]}"><i></i><span><b>${esc(c[1])}</b><small>${esc(c[2])}</small></span>${x.length?`<span class="yb-who">${av(x[0].u)}<span>${esc(x.map(y=>P(y.u).name||"").join(", "))}</span></span>`:`<small>Oy yok</small>`}</div>`}).join("")}</div>`}
  else h+=page(d,S.uid)}
 else{h+=`<div class="yb-tb"><button type="button" data-ybt="u" class="${TAB!=="n"?"on":""}">Ünvanlar</button><button type="button" data-ybt="n" class="${TAB==="n"?"on":""}">Notlar</button></div>`;
  const fr=friends();
  if(!fr.length)h+=`<div class="yb-e">Önce birkaç arkadaşını takip et; yıllığa onları yazabilirsin.</div>`;
  else if(TAB==="n"){const n=myNotes(d);h+=`<div class="yb-e" style="padding:0 4px">Her arkadaşına bir yıllık notu yaz. Zirve'de açılacak, o güne kadar yalnızca sen görürsün.</div><div class="yb-l">${fr.map(u=>{const t=n[u]&&n[u].t;return`<button type="button" class="yb-r" style="--c:${t?"var(--accent)":"var(--line)"}" data-ybn="${esc(u)}"><i></i><span><b>${esc(P(u).name||"")}</b><small>${t?esc(String(t).slice(0,70))+(String(t).length>70?"…":""):"Henüz not yazmadın"}</small></span><span class="yb-pick">${t?"Düzenle":"Yaz"}</span></button>`}).join("")}</div>`}
  else{const m=mine(d);h+=`<div class="yb-e" style="padding:0 4px">Her ünvan için bir arkadaşını seç. Sonuçlar Zirve'ye kadar gizli.</div><div class="yb-l">${CATS.map(c=>{const t=okU(m[c[0]])?m[c[0]]:"";return`<button type="button" class="yb-r" style="--c:${c[3]}" data-ybc="${c[0]}"><i></i><span><b>${esc(c[1])}</b><small>${esc(c[2])}</small></span>${t?`<span class="yb-who">${av(t)}<span>${esc(P(t).name||"")}</span></span>`:`<span class="yb-pick">Seç</span>`}</button>`}).join("")}</div>`}}
 b.innerHTML=h}
function page(d,u){const p=P(u),tt=titlesOf(d,u),nt=notesTo(d,u);
 return`<div class="yb-pg yb-in">${av(u)}<h3>${esc(u===S.uid?(p.name||"")+" (sen)":p.name||"")}</h3><small style="color:var(--muted)">@${esc(p.username||"")}</small>
 <div class="yb-ttl">${tt.length?tt.map(x=>`<span style="--c:${x.c[3]}">${esc(x.c[1])} · ${x.n} oy</span>`).join(""):`<small style="color:var(--muted)">Bu yıl ünvan çıkmadı. Belki gelecek yıl!</small>`}</div></div>
 <div class="yb-l">${nt.length?nt.map(x=>`<div class="yb-note yb-in"><p>${esc(x.t)}</p><small>${esc(P(x.from).name||"")}</small></div>`).join(""):`<div class="yb-e">${u===S.uid?"Sana":"Ona"} yazılmış not yok.</div>`}</div>`}
/* pencere gece yarısını açık geçirdiyse geç oy ve not gitmez */
function gec(k){if(!open_())return false;closeLayer(k);toast("Yıllık açıldı, artık oy ve not değişmez.");draw();return true}
function pick(cat){if(open_())return;const c=CATS.find(x=>x[0]===cat);if(!c)return;const cur=mine(doc())[cat];
 const l=sheet("ybpick",c[1],`<div class="yb"><div class="yb-e" style="padding:0">${esc(c[2])}</div><div class="yb-ppl">${friends().map(u=>`<button type="button" class="yb-p${u===cur?" on":""}" data-ybu="${esc(u)}">${av(u)}<b>${esc(P(u).name||"")}</b><small>@${esc(P(u).username||"")}</small></button>`).join("")}</div></div>`,{tall:true});
 l.addEventListener("click",async e=>{const b=e.target.closest("[data-ybu]");if(!b)return;const u=b.dataset.ybu;if(!okU(u)||u===S.uid||gec("ybpick"))return;
  const ok=await write(()=>setMeta(DOC,{yb:1,v:{[S.uid]:{[cat]:u}}}));if(!ok)return;closeLayer("ybpick");vib(10);toast(c[1]+": "+(P(u).name||""));cache(doc());draw();try{achCheck(true)}catch(e){}})}
function note(u){if(open_()||!okU(u))return;const cur=(myNotes(doc())[u]||{}).t||"";
 const l=sheet("ybnote",(P(u).name||"")+" için yıllık notu",`<div class="yb"><textarea class="in yb-ta" id="ybT" maxlength="${NMAX}" rows="4" placeholder="Bu yıl onunla en sevdiğin an, ona bir dilek…">${esc(cur)}</textarea><div class="yb-e" style="padding:0;text-align:right"><span id="ybN">${cur.length}</span>/${NMAX}</div><button type="button" class="btn block" id="ybGo">${I("send")}Kaydet</button></div>`);
 const ta=l.querySelector("#ybT");ta.addEventListener("input",()=>{l.querySelector("#ybN").textContent=ta.value.length});
 l.querySelector("#ybGo").addEventListener("click",async()=>{if(gec("ybnote"))return;const t=cleanText(String(ta.value||"").replace(/\s+/g," ").trim()).slice(0,NMAX);
  const ok=await write(()=>setMeta(DOC,{yb:1,n:{[S.uid]:{[u]:t?{t,at:Date.now()}:null}}}));if(!ok)return;closeLayer("ybnote");vib(10);toast(t?"Not mühürlendi":"Not silindi");cache(doc());draw()});
 setTimeout(()=>ta.focus(),250)}
async function open(tab){if(!S.uid||S.guest)return toast("Yıllık için giriş yap.");css();TAB=tab||"u";
 L=sheet("yillik","Kadraj Yıllığı",`<div class="yb yb-body"><div class="yb-e">Yükleniyor…</div></div>`,{tall:true});
 L.addEventListener("click",e=>{const t=e.target.closest("[data-ybt]"),c=e.target.closest("[data-ybc]"),n=e.target.closest("[data-ybn]"),g=e.target.closest("[data-ybpg]");
  if(t){TAB=t.dataset.ybt;draw()}else if(c)pick(c.dataset.ybc);else if(n)note(n.dataset.ybn);
  else if(g){const u=g.dataset.ybpg;if(!okU(u)&&u!==S.uid)return;TAB=u===S.uid?"u":"pg:"+u;draw()}});
 draw();await load();cache(doc());draw()}
window.YILLIK={open,CATS,_t:{winners,titlesOf,notesTo,stats,DOC}};
})();
