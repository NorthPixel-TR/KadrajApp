/* Pusula (7.5.0): Kadraj'ın kurucusuna özel yapay zekâ yardımcısı. Sahibi: "bana yardımcı yapay zekâ ekle, ismini bul, bana özel;
   şunu yap dediğimde yapsın, şu hesabı sil dediğimde silsin".
   - Yalnızca kurucu (k724Own) açabilir; işlem yapmadan önce yönetici izni admin/k724 yazılarak denetlenir (pEnsure, 7.0.25 ile aynı).
   - Model (7.5.1: köprüde kendi kapısı kAI.pusula → POST /pusula: kendi Gemini anahtarı, kendi günlük hakkı; yoksa Cloudflare Workers AI; Rota'nın 60 hakkından düşmez) yalnızca ÖNERİR: {"say","do":[eylem]} JSON'u verir. Her eylem sohbette
     bir kart olur; kurucu "Yap"a basmadan hiçbir şey olmaz. Geri alınamayan işlemler kırmızı düğmeli.
   - Köprü yoksa ya da yanıt vermezse yerel çözücü (pLocal) basit komutları anlar: "ayse hesabını sil", "can'ı 1 gün sustur", "duyuru: …".
   - Modele yalnızca kullanıcı adı, ad ve uygulamadaki basit sayılar gider (e-posta yok, Kadraj'da e-posta tutulmaz).
   - Geçmiş yalnızca cihazda: LS kadraj_pusula_<uid> (son 40). Kart durumları da (bekliyor/yapıldı/vazgeçildi/hata). */
(function(){"use strict";
const PU={log:[],busy:false,open:false};
const KEY=()=>"kadraj_pusula_"+S.uid;
const fold=s=>String(s||"").toLocaleLowerCase("tr-TR").replace(/[ıi̇]/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/â/g,"a").replace(/î/g,"i").replace(/û/g,"u");
function load(){const v=LS.get(KEY());PU.log=Array.isArray(v)?v.slice(-40):[]}
function save(){LS.set(KEY(),PU.log.slice(-40))}
const users=()=>admUsers().filter(p=>p&&p.username);
/* kullanıcı bulma: @ad, kullanıcı adı, tam ad; "ayşe'yi", "canın" gibi ekleri de dener */
function pFind(q,strict){q=fold(String(q||"").replace(/^@/,"").trim());if(!q)return{};const L=users();
 const ex=L.filter(p=>fold(p.username)===q);if(ex.length===1)return{p:ex[0]};
 const nm=L.filter(p=>fold(p.name)===q);if(nm.length===1)return{p:nm[0]};
 const st=L.filter(p=>q.startsWith(fold(p.username))&&q.length-fold(p.username).length<=4);if(st.length===1)return{p:st[0]};
 if(strict)return{};
 const fn=L.filter(p=>fold(p.name).split(/\s+/)[0]===q.split(/\s+/)[0]);if(fn.length===1)return{p:fn[0]};
 const pr=L.filter(p=>fold(p.username).startsWith(q)||fold(p.name).startsWith(q));if(pr.length===1)return{p:pr[0]};
 return{many:[...ex,...nm,...st,...fn,...pr].filter((p,i,a)=>a.indexOf(p)===i).slice(0,5)}}
function pAgo(t){if(!t)return"hiç";const d=Date.now()-t;if(d<120e3)return"şimdi";if(d<3600e3)return Math.round(d/60e3)+" dk önce";if(d<864e5)return Math.round(d/3600e3)+" sa önce";return Math.round(d/864e5)+" gün önce"}
function pCtx(){const L=users();const posts=Object.values(S.posts||{});const day=Date.now()-864e5;
 const rows=L.slice(0,150).map(p=>{const n=posts.filter(x=>x.uid===p.uid).length;const f=[];if(p.uid===S.uid)f.push("sen");if(S.online&&S.online.has(p.uid))f.push("çevrimiçi");else f.push("son görülme "+pAgo(lastSeenAt(p.uid)));
  if(isVerified(p.uid))f.push("onaylı");try{if((rzManual()[p.uid]||[]).includes("hayran"))f.push("No.1 Hayran")}catch{}if(muteOf(p.uid))f.push("susturulmuş");try{if(isChild(p.uid))f.push("çocuk modu")}catch{}
  return`@${p.username} (${p.name||"-"}) · ${n} paylaşım · ${Object.keys(p.following||{}).length} takip · ${f.join(", ")}`});
 const an=S.adm&&S.adm.duyuru&&S.adm.duyuru.text;
 return`Bugün ${new Date().toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric",weekday:"long"})}, saat ${new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}.
Kullanıcı sayısı ${L.length}, şu an çevrimiçi ${(S.online?S.online.size:0)+1}, son 24 saatte ${posts.filter(p=>p.at>day).length} paylaşım, açık şikayet ${(S.reports||[]).length}.
Bakım modu ${bakimOn()?"açık":"kapalı"}. Duyuru: ${an?"\""+an.slice(0,120)+"\"":"yok"}. Kapatılmış hesap ${admBanned().length}.
Kullanıcılar:
${rows.join("\n")}`}
const SYS=`Sen Pusula'sın: Kadraj'ın kurucusu @${K51_OWNER}'un özel yönetici yardımcısısın. Seninle yalnızca o konuşur. Sıcak ama kısa ve net, Türkçe yanıt ver.
Kadraj'daki yönetim işlerini onun yerine HAZIRLARSIN: her eylem ona bir kart olarak gösterilir, o "Yap"a basmadan hiçbir şey olmaz. Bu yüzden "yaptım" deme, "hazırladım, onaylarsan yaparım" de.
YANITINI YALNIZCA şu JSON biçiminde ver, başka hiçbir şey yazma:
{"say":"ona söyleyeceğin kısa yanıt","do":[{"a":"eylem_adı", ...alanlar}]}
Eylemler (alanlarıyla):
- hesap_sil {u}: hesabı kapatır ve siler (profil, paylaşımlar, hikâyeler; geri alınamaz, sonradan yalnızca yeniden açılabilir)
- sustur {u, sure: "1s" | "1g" | "1h" | "suresiz"}: kişi paylaşım, yorum ve mesaj gönderemez (1s=1 saat, 1g=1 gün, 1h=1 hafta)
- susturma_kaldir {u}
- onay_ver {u} / onay_kaldir {u}: Onaylı rozeti
- hayran_ver {u} / hayran_kaldir {u}: No.1 Hayran rozeti
- paylasimlari_sil {u} / hikayeleri_sil {u}
- duyuru {metin}: herkese görünen duyuru şeridi; duyuru_kaldir {}
- bildirim {baslik, metin}: herkese telefon bildirimi
- bakim_ac {metin} / bakim_kapat {}: bakım modunda kurucu dışında kimse uygulamayı kullanamaz
- meydan_temizle {}: Meydan'daki bütün mesajları siler
- eski_hikayeleri_sil {}: 24 saati geçmiş hikâyeleri siler
- profil_ac {u} / panel_ac {}
Kurallar: "u" alanına yalnızca aşağıdaki listedeki kullanıcı adını yaz (@ olmadan). Kimi kastettiğinden emin değilsen eylem koyma, "do":[] bırak ve kibarca sor.
Kurucunun kendi hesabını (@${K51_OWNER}) silme, susturma. Geri alınamayan işlemleri yalnızca açıkça istendiğinde koy. Bilgi sorularını (kim çevrimiçi, kaç paylaşım…) listeye bakarak yanıtla, "do":[] olsun.
Kaba, zarar verici ya da birini küçük düşüren bir duyuru/bildirim yazma; böyle istenirse nazikçe başka bir şey öner.`;
/* eylemler: lbl kartta görünen yazı, run işi yapar ve sonuç cümlesi döndürür */
const SURE={"1s":[3600e3,"1 saat"],"1g":[864e5,"1 gün"],"1h":[6048e5,"1 hafta"],"suresiz":[1e13,"süresiz"]};
const U=x=>P(x.uid)||{};
const ACTS={
 hesap_sil:{u:1,danger:1,btn:"Hesabı sil",lbl:x=>`@${U(x).username} hesabını kapat ve sil`,sub:"Profil, paylaşımlar ve hikâyeler silinir; geri alınamaz.",run:async x=>{await admDestroy(x.uid);return`@${x.un} kapatıldı ve silindi.`}},
 sustur:{u:1,lbl:x=>`@${U(x).username} kullanıcısını ${(SURE[x.sure]||SURE["1g"])[1]} sustur`,run:async x=>{const d=(SURE[x.sure]||SURE["1g"])[0];const list={...((S.adm&&S.adm.mute&&S.adm.mute.list)||{}),[x.uid]:{until:now()+d,name:U(x).name}};if(!await admSet("mute",{list}))throw 0;admLog(`@${x.un} susturuldu (Pusula)`);return`@${x.un} susturuldu.`}},
 susturma_kaldir:{u:1,lbl:x=>`@${U(x).username} susturmasını kaldır`,run:async x=>{const list={...((S.adm&&S.adm.mute&&S.adm.mute.list)||{}),[x.uid]:{until:0,name:U(x).name}};if(!await admSet("mute",{list}))throw 0;admLog(`@${x.un} susturması kaldırıldı (Pusula)`);return`@${x.un} artık yazabilir.`}},
 onay_ver:{u:1,lbl:x=>`@${U(x).username} kullanıcısına Onaylı rozeti ver`,run:x=>pVer(x,true)},
 onay_kaldir:{u:1,lbl:x=>`@${U(x).username} kullanıcısının Onaylı rozetini kaldır`,run:x=>pVer(x,false)},
 hayran_ver:{u:1,lbl:x=>`@${U(x).username} kullanıcısına No.1 Hayran rozeti ver`,run:x=>pRz(x,true)},
 hayran_kaldir:{u:1,lbl:x=>`@${U(x).username} kullanıcısının No.1 Hayran rozetini kaldır`,run:x=>pRz(x,false)},
 paylasimlari_sil:{u:1,danger:1,btn:"Sil",lbl:x=>`@${U(x).username} kullanıcısının bütün paylaşımlarını sil`,sub:"Geri alınamaz.",run:async x=>{const k=await admWipe(x.uid,{stories:false});admLog(`@${x.un} paylaşımları silindi (Pusula)`);render(false);return`${k} paylaşım silindi.`}},
 hikayeleri_sil:{u:1,danger:1,btn:"Sil",lbl:x=>`@${U(x).username} kullanıcısının hikâyelerini sil`,run:async x=>{const k=await admWipe(x.uid,{posts:false});render(false);return`${k} hikâye silindi.`}},
 duyuru:{t:1,lbl:x=>`Duyuru yayınla: “${x.metin}”`,run:async x=>{if(!await admSet("duyuru",{text:x.metin,at:now()}))throw 0;admLog("Duyuru yayınlandı (Pusula): "+x.metin.slice(0,50));render(false);return"Duyuru yayında."}},
 duyuru_kaldir:{lbl:()=>"Duyuruyu kaldır",run:async()=>{if(!await admSet("duyuru",{text:"",at:now()}))throw 0;render(false);return"Duyuru kaldırıldı."}},
 bildirim:{t:1,lbl:x=>`Herkese bildirim gönder: “${x.baslik?x.baslik+" · ":""}${x.metin}”`,run:async x=>{if(!KP.can||!KP.can())throw new Error("Bildirim köprüsü kapalı");await KP.send(admUsers().map(p=>p.uid),{title:(x.baslik||"Kadraj").slice(0,60),body:x.metin.slice(0,200),tag:"duyuru",key:""});return"Bildirim gönderildi."}},
 bakim_ac:{danger:1,btn:"Bakımı başlat",lbl:x=>`Bakım modunu aç${x.metin?`: “${x.metin}”`:""}`,sub:"Senin dışında kimse uygulamayı kullanamaz.",run:async x=>{if(!await admSet("bakim",{on:true,msg:(x.metin||"").slice(0,200)}))throw 0;admLog("Bakım modu açıldı (Pusula)");render(false);return"Bakım modu açık."}},
 bakim_kapat:{lbl:()=>"Bakım modunu kapat",run:async()=>{const c=(S.adm&&S.adm.bakim)||{};if(!await admSet("bakim",{on:false,msg:c.msg||""}))throw 0;admLog("Bakım modu kapatıldı (Pusula)");render(false);return"Bakım bitti, herkes girebilir."}},
 meydan_temizle:{danger:1,btn:"Temizle",lbl:()=>"Meydan'daki bütün mesajları sil",sub:"Herkes için silinir.",run:async()=>{const ds=await admOnce("chats/meydan/msgs");let k=0;for(const d of ds){await DB.del("chats/meydan/msgs/"+d.id).catch(()=>{});k++}admLog("Meydan temizlendi (Pusula)");return`${k} mesaj silindi.`}},
 eski_hikayeleri_sil:{lbl:()=>"24 saati geçmiş hikâyeleri sil",run:async()=>{const ds=await admOnce("stories");const lim=now()-24*H;let k=0;for(const d of ds)if(!(d.at>lim)){await DB.del("stories/"+d.id).catch(()=>{});k++}return k?`${k} eski hikâye silindi.`:"Silinecek eski hikâye yoktu."}},
 profil_ac:{u:1,nav:1,lbl:x=>`@${U(x).username} profilini aç`,run:async x=>{closeLayer("pusula");go("profile",{uid:x.uid});return"Açıldı."}},
 panel_ac:{nav:1,lbl:()=>"Yönetici panelini aç",run:async()=>{closeLayer("pusula");go("admin");return"Açıldı."}}};
async function pVer(x,on){const cur={...((S.adm&&S.adm.verified&&S.adm.verified.list)||{})};if(on)cur[x.uid]=now();else delete cur[x.uid];if(!await admSet("verified",{list:cur}))throw 0;admLog(`@${x.un} Onaylı ${on?"verildi":"kaldırıldı"} (Pusula)`);return on?`@${x.un} artık onaylı.`:"Rozet kaldırıldı."}
async function pRz(x,on){const has=(rzManual()[x.uid]||[]).includes("hayran");if(has===on)return on?"Zaten vardı.":"Zaten yoktu.";if(await rzToggle(x.uid,"hayran")===false)throw 0;return on?`@${x.un} No.1 Hayran oldu.`:"Rozet kaldırıldı."}
/* modelin ya da yerel çözücünün eylemini doğrula: bilinmeyen eylem, bulunamayan kişi, kurucunun kendisi → kart yerine açıklama */
function pPrep(d){const A=ACTS[d&&d.a];if(!A)return{err:"Bu işlemi bilmiyorum."};const x={a:d.a};
 if(A.u){const f=pFind(d.u);if(!f.p)return{err:f.many&&f.many.length?`“${d.u}” ile birden çok kişi eşleşti: ${f.many.map(p=>"@"+p.username).join(", ")}. Hangisi?`:`“${d.u||"?"}” adında bir kullanıcı bulamadım.`};
  if(f.p.uid===S.uid&&d.a!=="profil_ac"&&!/_ver$|_kaldir$/.test(d.a))return{err:"Kendi hesabına bunu yapamam."};x.uid=f.p.uid;x.un=f.p.username}
 if(A.t){x.metin=String(d.metin||"").trim().slice(0,200);x.baslik=String(d.baslik||"").trim().slice(0,60);if(!x.metin)return{err:"Ne yazayım? Metni de söyle."};try{if(typeof cleanText==="function"&&cleanText(x.metin)!==x.metin)return{err:"Bu metinde kaba bir söz var, değiştirip yeniden yazar mısın?"}}catch{}}
 if(d.a==="sustur")x.sure=SURE[d.sure]?d.sure:"1g";if(d.a==="bakim_ac")x.metin=String(d.metin||"").trim().slice(0,200);
 x.st="wait";return{x}}
/* yerel çözücü: köprü yokken de temel komutlar çalışsın */
function pLocal(t){const f=fold(t);const one=a=>({say:"Hazırladım, onaylarsan yaparım.",do:[a]});
 const who=()=>{const m=t.match(/@([\wçğıöşüÇĞİÖŞÜ.]+)/);if(m)return m[1];const words=t.split(/[\s,.!?:;]+/).filter(Boolean);
  for(const w of words){if(w.length<3)continue;const r=pFind(w.replace(/['’].*$/,""),true);if(r.p)return r.p.username}return""};
 let m;
 if(m=t.match(/^\s*duyuru\s*[:\-]\s*(.+)$/i))return one({a:"duyuru",metin:m[1]});
 if(m=t.match(/^\s*bildirim\s*[:\-]\s*(.+)$/i))return one({a:"bildirim",metin:m[1]});
 if(/duyuru/.test(f)&&/kaldir|sil|kapat/.test(f))return one({a:"duyuru_kaldir"});
 if(/bakim/.test(f))return one({a:/kapat|bitir|kaldir/.test(f)?"bakim_kapat":"bakim_ac"});
 if(/meydan/.test(f)&&/temizle|sil/.test(f))return one({a:"meydan_temizle"});
 if(/eski hikaye/.test(f))return one({a:"eski_hikayeleri_sil"});
 if(/panel/.test(f)&&/ac|git/.test(f))return one({a:"panel_ac"});
 const u=who();if(!u)return null;
 if(/susturma(yi|sini)? (kaldir|ac|bitir)|sesini ac/.test(f))return one({a:"susturma_kaldir",u});
 if(/sustur/.test(f))return one({a:"sustur",u,sure:/sure(siz|cli)|kalici|sonsuza/.test(f)?"suresiz":/hafta/.test(f)?"1h":/saat/.test(f)?"1s":"1g"});
 if(/paylasim/.test(f)&&/sil/.test(f))return one({a:"paylasimlari_sil",u});
 if(/hikaye/.test(f)&&/sil/.test(f))return one({a:"hikayeleri_sil",u});
 if(/hayran/.test(f))return one({a:/kaldir|al|sil/.test(f)?"hayran_kaldir":"hayran_ver",u});
 if(/onay/.test(f))return one({a:/kaldir|al|sil/.test(f)?"onay_kaldir":"onay_ver",u});
 if(/(hesab|kullanici).*(sil|kapat)|sil.*(hesab)|^\s*\S+\s+sil\s*$/.test(f))return one({a:"hesap_sil",u});
 if(/profil/.test(f))return one({a:"profil_ac",u});
 return null}
function pJson(s){s=String(s||"").trim();const a=s.indexOf("{"),b=s.lastIndexOf("}");if(a<0||b<a)return null;try{const o=JSON.parse(s.slice(a,b+1));return o&&typeof o==="object"?o:null}catch{return null}}
async function pEnsure(){if(S.admin)return true;if(!k724Own())return false;
 if(S.mode==="cloud"){try{await DB.set("admin/k724",{at:now(),by:S.uid})}catch(e){return false}}
 S.admin=true;LS.set("kadraj_admin_"+S.uid,true);try{admWatchReports()}catch{}try{admLog("Yönetici izni (Pusula)")}catch{}return true}
/* ---- çizim ---- */
const MARK=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4.6l2.3 7.4L12 19.4 9.7 12z" fill="currentColor" opacity=".28"/><path d="M12 4.6l2.3 7.4H9.7z" fill="#FF8A4C"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>`;
function card(x,i,j){const A=ACTS[x.a]||{};let lb="";try{lb=A.lbl(x)}catch{lb=x.a}
 const st=x.st==="ok"?`<span class="pu-st ok">${I("check")}${esc(x.msg||"Yapıldı")}</span>`:x.st==="no"?`<span class="pu-st">Vazgeçildi</span>`:x.st==="err"?`<span class="pu-st bad">${esc(x.msg||"Olmadı")}</span>`:x.st==="run"?`<span class="pu-st">Yapılıyor…</span>`:
  `<span class="pu-bt"><button type="button" class="btn sm${A.danger?" pu-red":""}" data-puy="${i}.${j}">${esc(A.btn||"Yap")}</button><button type="button" class="btn sm sec" data-pun="${i}.${j}">Vazgeç</button></span>`;
 return`<div class="pu-card${A.danger?" dg":""}"><b>${esc(lb)}</b>${A.sub&&x.st==="wait"?`<small>${esc(A.sub)}</small>`:""}${st}</div>`}
function row(e,i){if(e.r==="me")return`<div class="pu-m me"><span>${esc(e.t)}</span></div>`;
 return`<div class="pu-m"><span class="pu-av">${MARK}</span><div class="pu-b">${e.t?`<span>${esc(e.t)}</span>`:""}${(e.acts||[]).map((x,j)=>card(x,i,j)).join("")}${e.src==="yerel"?`<small class="pu-src">Yapay zekâ köprüsüne ulaşılamadı; komutu kendim anladım.</small>`:""}</div></div>`}
const CHIPS=["Kim çevrimiçi?","Bugün neler oldu?","Duyuru: ","Birini sustur","Bakım modunu aç"];
function paint(){const L=$("#overlay [data-layer=\"pusula\"] .pu-log");if(!L)return;
 L.innerHTML=(PU.log.length?"":`<div class="pu-hi"><span class="pu-big">${MARK}</span><b>Merhaba, ben Pusula.</b><span>Kadraj'ı yönetmende sana yardım ederim. Ne yapmamı istediğini yaz; her işlemden önce sana sorarım.</span></div>`)+PU.log.map(row).join("")+(PU.busy?`<div class="pu-m"><span class="pu-av">${MARK}</span><div class="pu-b"><span class="pu-ty"><i></i><i></i><i></i></span></div></div>`:"");
 L.scrollTop=L.scrollHeight}
function paintHd(){const e=$("#puSub");if(!e)return;const q=typeof puQuota==="function"?puQuota():null;const pv=PU.prov==="gemini"?"Gemini":PU.prov?"Cloudflare":"";e.textContent=["Sana özel",pv,q?`bugün ${q.used} / ${q.limit} soru`:""].filter(Boolean).join(" · ")}
function open(){if(!k724Own())return toast("Pusula yalnızca kurucuya açık");load();PU.open=true;
 const l=sheet("pusula","",`<div class="pu"><div class="pu-hd"><span class="pu-av">${MARK}</span><div><b>Pusula</b><small id="puSub">Sana özel yönetim yardımcısı</small></div><button type="button" class="ib plain" id="puClr" aria-label="Sohbeti temizle">${I("trash")}</button><button type="button" class="ib plain" data-act="close" aria-label="Kapat">${I("close")}</button></div>
  <div class="pu-log" aria-live="polite"></div><div class="pu-chips">${CHIPS.map(c=>`<button type="button" class="chip" data-puc="${esc(c)}">${esc(c.replace(/: $/,""))}</button>`).join("")}</div>
  <form class="pu-f" id="puF"><textarea class="in k1l" id="puIn" rows="1" maxlength="500" placeholder="Pusula'ya yaz… (ör. ayse'yi 1 gün sustur)" aria-label="Pusula'ya yaz"></textarea><button class="ib pu-go" aria-label="Gönder">${I("send")}</button></form></div>`,{tall:true,onClose:()=>{PU.open=false}});
 paint();paintHd();const f=$("#puF",l),inp=$("#puIn",l);
 f.onsubmit=e=>{e.preventDefault();const t=inp.value.trim();if(!t||PU.busy)return;inp.value="";ask(t)};
 $("#puClr",l).onclick=()=>{PU.log=[];save();paint()};
 l.addEventListener("click",e=>{const c=e.target.closest("[data-puc]");if(c){const v=c.dataset.puc;if(/: $/.test(v)){inp.value=v;inp.focus()}else ask(v);return}
  const y=e.target.closest("[data-puy]"),n=e.target.closest("[data-pun]");if(!y&&!n)return;const [i,j]=(y||n).dataset[y?"puy":"pun"].split(".").map(Number);const x=PU.log[i]&&PU.log[i].acts&&PU.log[i].acts[j];if(!x||x.st!=="wait")return;
  if(n){x.st="no";save();paint();return}doAct(x)});
 setTimeout(()=>{try{inp.focus()}catch{}},250)}
async function doAct(x){const A=ACTS[x.a];x.st="run";paint();
 try{if(!A.nav&&!await pEnsure())throw new Error("Yönetici izni alınamadı");x.msg=String(await A.run(x)||"Yapıldı");x.st="ok";vib(20)}catch(e){x.st="err";x.msg=e&&e.message?e.message:"Olmadı, yetki ya da bağlantı sorunu olabilir"}
 save();paint()}
async function ask(t){PU.log.push({r:"me",t});PU.busy=true;save();paint();let out=null,src="ai";
 try{if(kAI.ready()){const hist=PU.log.slice(-9,-1).map(e=>({role:e.r==="me"?"user":"assistant",content:e.r==="me"?e.t:JSON.stringify({say:e.t||"",do:(e.acts||[]).map(a=>({a:a.a,u:a.un,durum:a.st}))})}));
   const r=await (kAI.pusula?kAI.pusula.bind(kAI):kAI.ask.bind(kAI))({system:SYS+"\n\n"+pCtx(),messages:[...hist,{role:"user",content:t}],timeout:45000});PU.prov=r&&r.provider;paintHd();out=pJson(r&&r.text);if(!out&&r&&r.text)out={say:String(r.text).slice(0,800),do:[]}}}catch(e){out=null}
 if(!out||(!out.say&&!(out.do||[]).length)){const l=pLocal(t);if(l){out=l;src="yerel"}else out={say:kAI.ready()?"Şu an yanıt veremedim, biraz sonra yeniden dener misin?":"Yapay zekâ köprüsü kapalı. Basit komutları yine anlarım: “ayse'yi 1 gün sustur”, “can hesabını sil”, “duyuru: yarın bakım var”.",do:[]}}
 const acts=[],notes=[];for(const d of (Array.isArray(out.do)?out.do:[]).slice(0,6)){const r=pPrep(d);if(r.x)acts.push(r.x);else notes.push(r.err)}
 PU.log.push({r:"pu",t:[String(out.say||"").slice(0,1200),...notes].filter(Boolean).join("\n"),acts,src:src==="yerel"?"yerel":""});PU.busy=false;save();if(PU.open)paint()}
window.PUSULA={open,_t:{pFind,pLocal,pPrep,pJson,pCtx,ACTS,PU}};
})();
