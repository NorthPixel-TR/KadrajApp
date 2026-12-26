/* Pusula (7.5.0): Kadraj'ın kurucusuna özel yapay zekâ yardımcısı. Sahibi: "bana yardımcı yapay zekâ ekle, ismini bul, bana özel;
   şunu yap dediğimde yapsın, şu hesabı sil dediğimde silsin".
   - Yalnızca kurucu (k724Own) açabilir; işlem yapmadan önce yönetici izni admin/k724 yazılarak denetlenir (pEnsure, 7.0.25 ile aynı).
   - Model (7.5.1: köprüde kendi kapısı kAI.pusula → POST /pusula: kendi Gemini anahtarı, kendi günlük hakkı; yoksa Cloudflare Workers AI; Rota'nın 60 hakkından düşmez) yalnızca ÖNERİR: {"say","do":[eylem]} JSON'u verir. Her eylem sohbette
     bir kart olur; kurucu "Yap"a basmadan hiçbir şey olmaz. Geri alınamayan işlemler kırmızı düğmeli.
   - Köprü yoksa ya da yanıt vermezse yerel çözücü (pLocal) basit komutları anlar: "ayse hesabını sil", "can'ı 1 gün sustur", "duyuru: …".
   - Modele yalnızca kullanıcı adı, ad ve uygulamadaki basit sayılar gider (e-posta yok, Kadraj'da e-posta tutulmaz).
   - 9.9.11 (sahibi: "herşeyi yapabilsin"): yalnızca yönetim değil, kurucunun kendi uygulaması da: tema, renk, yazı boyutu, bütün ayarlar, sayfa açma,
     satranç başlatma, hava efekti, takip (auto:1, sormadan yapılır; own:1, yönetici izni istemez) ve mesaj, not, paylaşım, anket, profil, arama (kartta onay).
     Uygulamanın yapamadığı (kod isteyen) iş claude_ilet ile @claude.ai hesabına mesaj olarak gider. Yeni eylem eklerken ACTS + SYS + (kolaysa) pLocal.
   - Geçmiş yalnızca cihazda: LS kadraj_pusula_<uid> (son 40). Kart durumları da (bekliyor/yapıldı/vazgeçildi/hata). */
(function(){"use strict";
const PU={v:2,log:[],busy:false,open:false};
const KEY=()=>"kadraj_pusula_"+S.uid;
const fold=s=>String(s||"").toLocaleLowerCase("tr-TR").replace(/[ıi̇]/g,"i").replace(/ş/g,"s").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ö/g,"o").replace(/ç/g,"c").replace(/â/g,"a").replace(/î/g,"i").replace(/û/g,"u");
function load(){if(PU.uid===S.uid)return;/* aynı oturumda bellekteki liste günceldir; yeniden okumak süren işi "bekliyor"a döndürüp iki kez yaptırıyordu */PU.uid=S.uid;const v=LS.get(KEY());PU.log=Array.isArray(v)?v.slice(-40):[];for(const e of PU.log)for(const x of e.acts||[])if(x.st==="run"){x.st="err";x.msg="Yarıda kaldı"}}
function save(){LS.set(KEY(),PU.log.slice(-40))}
const users=()=>admUsers().filter(p=>p&&p.username);
const EK=/^['’]?(?:y?[iuae]|n?[iu]n|n[iuae]|n?[dt][ae]n?|y?l[ae])$/;
/* model "kapat", "hayır", 0 da yazabiliyor */
const acikMi=v=>!(v===false||v===0||/^(false|kapa|hayir|0|off)/.test(fold(v)));
/* kullanıcı bulma: @ad, kullanıcı adı, tam ad; "ayşe'yi", "canın" gibi ekleri de dener */
function pFind(q,strict){q=fold(String(q||"").replace(/^@/,"").trim());if(!q)return{};const L=users();
 const ex=L.filter(p=>fold(p.username)===q);if(ex.length===1)return{p:ex[0]};
 const nm=L.filter(p=>fold(p.name)===q);if(nm.length===1)return{p:nm[0]};
 const st=L.filter(p=>{const u=fold(p.username);return q.startsWith(u)&&EK.test(q.slice(u.length))});/* yalnızca Türkçe ek: "cansu" yazınca @can bulunmasın */if(st.length===1)return{p:st[0]};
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
Bakım modu ${bakimOn()?"açık":"kapalı"}. Duyuru: ${an?"\""+an.slice(0,120)+"\"":"yok"}. Kapatılmış hesaplar: ${admBanned().map(b=>"@"+(b.username||"?")).slice(0,20).join(", ")||"yok"}.
Kurucunun ayarları: tema ${settings.theme||"system"}, renk ${accentPal()[settings.accent]?accentPal()[settings.accent].n:"otomatik"}, yazı boyutu ${settings.scale||1}, gizli hesap ${me().private?"açık":"kapalı"}, ${Object.entries(AYAR).map(([k,v])=>v[1]+" "+(ayOn(k)?"açık":"kapalı")).join(", ")}.
Son paylaşımlar: ${posts.filter(p=>!p.arch&&!p.cap).sort((a,b)=>b.at-a.at).slice(0,8).map(p=>"@"+(P(p.uid).username||"?")+" "+({photo:"fotoğraf",note:"yazı",poll:"anket",reel:"Klaket"}[p.kind]||"")+" "+pAgo(p.at)).join("; ")||"yok"}.
${(Y=>`Yüklü paylaşımlarda ${Y.length} yorum var. Son yorumlar: ${Y.slice(0,10).map(c=>yrRow({...c,text:c.text.slice(0,80)})).join("; ")||"yok"}.`)(pYorum())}
Kullanıcılar:
${rows.join("\n")}`}
/* açılıp kapanan ayarlar: anahtar → [ayar alanı, görünen ad, varsayılanı kapalı mı] */
const AYAR={mesajda_kar:["kar26","Ekranda kar",1],bildirim:["notify","Bildirimler",1],klaket_otomatik:["autoplay","Klaketleri otomatik oynat",1],aktiflik:["showActive","Aktiflik durumu"],okundu:["readReceipts","Okundu bilgisi"],begeni_gizle:["hideLikes","Beğeni sayılarını gizle",1],enter_gonder:["enterSend","Enter ile gönder"],ses_yazi:["autoStt","Sesli mesajları yazıya çevir",1],altyazi:["cc","Videolarda altyazı",1],ekran_isigi:["flash","Ekran ışığı",1],veri_tasarrufu:["dataSaver","Veri tasarrufu",1],klaket_sonraki:["reelNext","Klaket bitince sonrakine geç",1],titresim:["haptics","Titreşim"],satranc_sesi:["chessSound","Satranç sesleri"],degerlendirme:["evalBar","Değerlendirme çubuğu"],animasyon_azalt:["reduceMotion","Animasyonları azalt",1],tema_esitle:["themeSync","Tema eşitleme"],bildirim_mesaj:["nMsg","Mesaj bildirimleri"],bildirim_begeni:["nLike","Beğeni bildirimleri"],bildirim_yorum:["nComment","Yorum bildirimleri"],bildirim_paylasim:["nPost","Yeni paylaşım bildirimleri"]};
const ayOn=k=>AYAR[k][2]?!!settings[AYAR[k][0]]:settings[AYAR[k][0]]!==false;
const YER={akis:["feed","Akış"],kesfet:["explore","Keşfet"],klaket:["reels","Klaketler"],sohbetler:["chats","Sohbetler"],bildirimler:["activity","Bildirimler"],profilim:["profile","Profilin"],ayarlar:["settings","Ayarlar"],satranc:["chess","Satranç"],panel:["admin","Yönetici paneli"],profil_duzenle:["edit","Profil düzenleme"]};
const SFSV=["acemi","kolay","orta","zor","usta"];
const renkBul=q=>{q=fold(String(q||"").trim());if(!q)return"";if(/^oto/.test(q))return"auto";const L=Object.entries(accentPal());const x=L.find(([k,v])=>fold(k)===q||fold(v.n)===q)||L.find(([,v])=>fold(v.n).startsWith(q)||fold(v.n).includes(q));if(x)return x[0];
 const M={mavi:"okyanus",turuncu:"gunbatimi",kirmizi:"kiraz",yesil:"cam",gri:"grafit",siyah:"grafit",lacivert:"mor9"};const m=M[q.replace(/\s.*/,"")];return m&&accentPal()[m]?m:""};
const CLAUDE=()=>Object.values(S.profiles||{}).find(p=>p&&p.username==="claude.ai");
const SYS=`Sen Pusula'sın: Kadraj'ın kurucusu @${K51_OWNER}'un özel yardımcısısın. Seninle yalnızca o konuşur. Sıcak ama kısa ve net, Türkçe yanıt ver. Yazım hatalarını ve kısaltmaları anla.
Onun yerine uygulamada iş yaparsın. (hemen) yazan eylemler o an yapılır: "yapıyorum" de. Ötekiler ona kart olarak gösterilir, o düğmeye basmadan olmaz: "hazırladım, onaylarsan yaparım" de. Birden çok iş istenirse hepsini aynı "do" listesine koy.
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
- hesap_ac {u}: kapatılmış hesabı yeniden açar (listedeki kapatılmış hesaplardan)
- one_cikar {u}: kişinin en son paylaşımını Akış'ın en üstüne koyar / one_cikar_kaldir {}
- son_paylasimi_sil {u}: kişinin (ya da kurucunun kendi) en son paylaşımını siler
- ortak_tema {renk}: herkesin otomatik rengini değiştirir
Kurucunun kendi uygulaması:
- tema {deger:"light"|"dark"|"system"} (hemen) / renk {deger} (hemen; ${Object.values(accentPal()).map(x=>x.n).join(", ")}, Otomatik) / yazi_boyutu {deger:1|1.1|1.2} (hemen)
- ayar {ad, acik:true|false} (hemen); ad şunlardan biri: ${Object.keys(AYAR).join(", ")}
- gizli_hesap {acik:true|false}
- git {yer} (hemen); yer: ${Object.keys(YER).join(", ")} / profil_ac {u} (hemen) / sohbet_ac {u} (hemen)
- satranc_baslat {motor:"shark"|"stockfish", seviye:1-5, renk:"beyaz"|"siyah"} (hemen; seviye ya da renk söylenmediyse SORMA, o alanı yazma, son ayarı kullanılır; Shark: ${AK_LV.map(x=>x.n).join(", ")}; Stockfish: Acemi, Kolay, Orta, Zor, Usta)
- hava {efekt:"kar"|"yagmur"|"gunes"} (hemen): Akış'ta efekt oynatır
- takip_et {u} / takibi_birak {u} (hemen)
- mesaj {u, metin}: onun adına mesaj gönderir / ara {u, goruntulu:true|false}
- durum_notu {metin}: 24 saatlik kısa not (en çok 60 harf) / yazi_paylas {metin}: Akış'ta yazı / anket {soru, secenekler:["",""]}
- ad_degis {metin} / bio_degis {metin}
- claude_ilet {metin} (hemen): yukarıdakilerle YAPILAMAYAN istekler (yeni özellik, hata düzeltme, tasarım değişikliği) için. Uygulamanın kodunu yazan Claude'a mesaj gider. "Bunu yapamam" deme; bu eylemi koy ve isteği açıkça yaz, hemen olmayacağını da söyle.
Kadraj hakkında bildiklerin: Rota (@rota.rehber) uygulamanın herkese açık yapay zekâsıdır; soru yanıtlar, fotoğrafa bakar, resim çizer ("Çiz: …"), grupta @rota yazınca katılır. Kullanıcı listesinde görünmez ama vardır: sohbet_ac, profil_ac, mesaj, takip_et'te "u":"rota" yaz. Sen Rota'dan ayrısın: yalnızca kurucuya özelsin ve uygulamada iş yaparsın. Shark Kadraj'ın kendi satranç motorudur. Klaket kısa videodur. Meydan herkese açık sohbettir. Zirve 31 Mart 2027'deki kutlamadır. Claude (@claude.ai) uygulamanın kodunu yazar.
Kurucu sohbet etmek ya da genel bir şey sormak isterse normal, zekice yanıt ver ("do":[] olur); "bilgim yok" deyip geçme. Aşağıda ya da sonda kimliğinin Rota olduğu yazsa da sen Pusula'sın. Hangi modelle çalıştığını sorarsa: "Pusula'yım, Kadraj'ın yapay zekâ köprüsüyle çalışıyorum" de.
Eksik ayrıntı için soru sorma; varsayılanla yap ve ne yaptığını söyle. Yalnızca kişi ya da gönderilecek metin belli değilse sor.
Kurallar: "u" alanına yalnızca aşağıdaki listedeki kullanıcı adını yaz (@ olmadan). Kimi kastettiğinden emin değilsen eylem koyma, "do":[] bırak ve kibarca sor.
Kurucunun kendi hesabını (@${K51_OWNER}) silme, susturma. Geri alınamayan işlemleri yalnızca açıkça istendiğinde koy. Kurucu adına mesaj ya da paylaşımı yalnızca açıkça istediğinde, onun söylediği içerikle hazırla. Bilgi sorularını (kim çevrimiçi, kaç paylaşım…) listeye bakarak yanıtla, "do":[] olsun.
Kaba, zarar verici ya da birini küçük düşüren bir duyuru/bildirim yazma; böyle istenirse nazikçe başka bir şey öner.`;
/* eylemler: lbl kartta görünen yazı, run işi yapar ve sonuç cümlesi döndürür */
const SURE={"1s":[3600e3,"1 saat"],"1g":[864e5,"1 gün"],"1h":[6048e5,"1 hafta"],"suresiz":[1e13,"süresiz"]};
const U=x=>P(x.uid)||{};
const profUp=async(patch)=>{if(!await write(()=>DB.update("profiles/"+S.uid,patch)))throw 0;S.profiles={...S.profiles,[S.uid]:{...S.profiles[S.uid],...patch}};render(false)};
const postNew=async d=>{const id=rid(),doc={uid:S.uid,at:now(),caption:"",loc:"",...d};if(!await write(()=>DB.set("posts/"+id,doc)))throw 0;S.posts={...S.posts,[id]:{id,...doc}};render(false)};
const sonP=(uid,g)=>Object.values(S.posts||{}).filter(p=>p&&p.uid===uid&&!p.arch&&!(g&&capLocked(p))).sort((a,b)=>b.at-a.at)[0];
const ACTS={
 hesap_sil:{u:1,danger:1,btn:"Hesabı sil",lbl:x=>`@${x.un} hesabını kapat ve sil`,sub:"Profil, paylaşımlar ve hikâyeler silinir; geri alınamaz.",run:async x=>{await admDestroy(x.uid);if(S.profiles[x.uid])throw 0;return`@${x.un} kapatıldı ve silindi.`}},
 sustur:{u:1,lbl:x=>`@${x.un} kullanıcısını ${(SURE[x.sure]||SURE["1g"])[1]} sustur`,run:async x=>{const d=(SURE[x.sure]||SURE["1g"])[0];const list={...((S.adm&&S.adm.mute&&S.adm.mute.list)||{}),[x.uid]:{until:now()+d,name:U(x).name}};if(!await admSet("mute",{list}))throw 0;admLog(`@${x.un} susturuldu (Pusula)`);return`@${x.un} susturuldu.`}},
 susturma_kaldir:{u:1,lbl:x=>`@${x.un} susturmasını kaldır`,run:async x=>{const list={...((S.adm&&S.adm.mute&&S.adm.mute.list)||{}),[x.uid]:{until:0,name:U(x).name}};if(!await admSet("mute",{list}))throw 0;admLog(`@${x.un} susturması kaldırıldı (Pusula)`);return`@${x.un} artık yazabilir.`}},
 onay_ver:{u:1,lbl:x=>`@${x.un} kullanıcısına Onaylı rozeti ver`,run:x=>pVer(x,true)},
 onay_kaldir:{u:1,lbl:x=>`@${x.un} kullanıcısının Onaylı rozetini kaldır`,run:x=>pVer(x,false)},
 hayran_ver:{u:1,lbl:x=>`@${x.un} kullanıcısına No.1 Hayran rozeti ver`,run:x=>pRz(x,true)},
 hayran_kaldir:{u:1,lbl:x=>`@${x.un} kullanıcısının No.1 Hayran rozetini kaldır`,run:x=>pRz(x,false)},
 paylasimlari_sil:{u:1,danger:1,btn:"Sil",lbl:x=>`@${x.un} kullanıcısının bütün paylaşımlarını sil`,sub:"Geri alınamaz.",run:async x=>{const k=await admWipe(x.uid,{stories:false});admLog(`@${x.un} paylaşımları silindi (Pusula)`);render(false);return`${k} paylaşım silindi.`}},
 hikayeleri_sil:{u:1,danger:1,btn:"Sil",lbl:x=>`@${x.un} kullanıcısının hikâyelerini sil`,run:async x=>{const k=await admWipe(x.uid,{posts:false});render(false);return`${k} hikâye silindi.`}},
 duyuru:{t:1,lbl:x=>`Duyuru yayınla: “${x.metin}”`,run:async x=>{if(!await admSet("duyuru",{text:x.metin,at:now()}))throw 0;admLog("Duyuru yayınlandı (Pusula): "+x.metin.slice(0,50));render(false);return"Duyuru yayında."}},
 duyuru_kaldir:{lbl:()=>"Duyuruyu kaldır",run:async()=>{if(!await admSet("duyuru",{text:"",at:now()}))throw 0;render(false);return"Duyuru kaldırıldı."}},
 bildirim:{t:1,lbl:x=>`Herkese bildirim gönder: “${x.baslik?x.baslik+" · ":""}${x.metin}”`,run:async x=>{if(!KP.can||!KP.can())throw new Error("Bildirim köprüsü kapalı");const n=await KP.send(admUsers().map(p=>p.uid),{title:(x.baslik||"Kadraj").slice(0,60),body:x.metin.slice(0,200),tag:"duyuru",key:""});if(!n)throw new Error("Gönderilemedi: kimsenin bildirimi açık değil ya da köprüye ulaşılamadı");return"Bildirim gönderildi."}},
 bakim_ac:{danger:1,btn:"Bakımı başlat",lbl:x=>`Bakım modunu aç${x.metin?`: “${x.metin}”`:""}`,sub:"Senin dışında kimse uygulamayı kullanamaz.",run:async x=>{if(!await admSet("bakim",{on:true,msg:(x.metin||"").slice(0,200)}))throw 0;admLog("Bakım modu açıldı (Pusula)");render(false);return"Bakım modu açık."}},
 bakim_kapat:{lbl:()=>"Bakım modunu kapat",run:async()=>{const c=(S.adm&&S.adm.bakim)||{};if(!await admSet("bakim",{on:false,msg:c.msg||""}))throw 0;admLog("Bakım modu kapatıldı (Pusula)");render(false);return"Bakım bitti, herkes girebilir."}},
 meydan_temizle:{danger:1,btn:"Temizle",lbl:()=>"Meydan'daki bütün mesajları sil",sub:"Herkes için silinir.",run:async()=>{const ds=await admOnce("chats/meydan/msgs");let k=0;for(const d of ds){await DB.del("chats/meydan/msgs/"+d.id).catch(()=>{});k++}admLog("Meydan temizlendi (Pusula)");return`${k} mesaj silindi.`}},
 eski_hikayeleri_sil:{lbl:()=>"24 saati geçmiş hikâyeleri sil",run:async()=>{const ds=await admOnce("stories");const lim=now()-24*H;let k=0;for(const d of ds)if(!(d.at>lim)){await DB.del("stories/"+d.id).catch(()=>{});k++}return k?`${k} eski hikâye silindi.`:"Silinecek eski hikâye yoktu."}},
 hesap_ac:{lbl:x=>`@${x.un} hesabını yeniden aç`,prep:(x,d)=>{const q=fold(String(d.u||"").replace(/^@/,""));const b=admBanned().find(b=>fold(b.username)===q||fold(b.name)===q);if(!b)return"Kapatılmış hesaplar arasında bunu bulamadım.";x.bu=b.uid;x.un=b.username},run:async x=>{const list={...admBan()};if(list[x.bu])list[x.bu]={...list[x.bu],at:0};if(!await admSet("ban",{list}))throw 0;admLog(`@${x.un} yeniden açıldı (Pusula)`);return"Hesap açıldı, kişi yeniden giriş yapabilir."}},
 one_cikar:{u:1,lbl:x=>`@${x.un} kullanıcısının son paylaşımını en üste koy`,run:async x=>{const p=sonP(x.uid,1);if(!p)throw new Error("Paylaşımı yok");if(!await admSet("pin",{pid:p.id}))throw 0;render(false);return"Akış'ın en üstünde."}},
 one_cikar_kaldir:{lbl:()=>"Öne çıkarılan paylaşımı kaldır",run:async()=>{if(!await admSet("pin",{pid:null}))throw 0;render(false);return"Kaldırıldı."}},
 son_paylasimi_sil:{u:1,self:1,danger:1,btn:"Sil",lbl:x=>`@${x.un} kullanıcısının ${x.oz||"son paylaşımı"}: sil`,sub:"Geri alınamaz.",prep:x=>{const p=sonP(x.uid);if(!p)return"Bu kişinin paylaşımı yok.";x.pid=p.id;x.oz=({photo:"fotoğrafı",note:"yazısı",poll:"anketi",reel:"Klaketi"}[p.kind]||"son paylaşımı")+` (${pAgo(p.at)}${p.caption||p.text||p.question?", “"+String(p.caption||p.text||p.question).slice(0,40)+"”":""})`},run:async x=>{if(!S.posts[x.pid])return"Zaten silinmiş.";await deletePost(x.pid);if(S.posts[x.pid])throw 0;return"Silindi."}},
 ortak_tema:{lbl:x=>`Herkesin ortak rengini ${accentPal()[x.deger].n} yap`,prep:(x,d)=>{x.deger=renkBul(d.renk||d.deger);if(!accentPal()[x.deger])return"Bu adda bir renk yok."},run:async x=>{if(!await admSet("tema",{accent:x.deger,title:accentPal()[x.deger].n}))throw 0;return"Ortak renk değişti."}},
 tema:{own:1,auto:1,lbl:x=>({light:"Açık",dark:"Koyu",system:"Sistem"}[x.deger])+" tema",prep:(x,d)=>{const q=fold(d.deger);x.deger=/dark|koyu|karanlik|gece/.test(q)?"dark":/light|acik|aydinlik/.test(q)?"light":"system"},run:async x=>{setThemePref({theme:x.deger});return"Değişti."}},
 renk:{own:1,auto:1,lbl:x=>"Renk: "+(x.deger==="auto"?"Otomatik":accentPal()[x.deger].n),prep:(x,d)=>{x.deger=renkBul(d.deger);if(!x.deger)return"Bu adda bir renk yok. Olanlar: "+Object.values(accentPal()).map(v=>v.n).join(", ")},run:async x=>{setThemePref({accent:x.deger});return"Değişti."}},
 yazi_boyutu:{own:1,auto:1,lbl:x=>"Yazı boyutu: "+({1:"Normal",1.1:"Büyük",1.2:"Çok büyük"}[x.deger]),prep:(x,d)=>{const n=+d.deger||1;x.deger=n>=1.15?1.2:n>1?1.1:1},run:async x=>{setThemePref({scale:x.deger});return"Değişti."}},
 ayar:{own:1,auto:1,lbl:x=>AYAR[x.ad][1]+(x.acik?" açık":" kapalı"),prep:(x,d)=>{if(!AYAR[d.ad])return"Bu ayarı bulamadım.";x.ad=d.ad;x.acik=acikMi(d.acik)},run:async x=>{const f=AYAR[x.ad][0];if(f==="notify")await onSetting("setNotify",x.acik);else if(f==="autoplay")await onSetting("setAutoplay",x.acik);else kbOnFlag(f,x.acik);if(S.route.name==="settings")render(false);return x.acik?"Açıldı.":"Kapatıldı."}},
 gizli_hesap:{own:1,lbl:x=>x.acik?"Hesabını gizli yap":"Hesabını herkese aç",prep:(x,d)=>{x.acik=acikMi(d.acik)},run:async x=>{await onSetting("setPrivate",x.acik);if(!!me().private!==x.acik)throw 0;return x.acik?"Hesabın gizli.":"Hesabın herkese açık."}},
 git:{own:1,auto:1,nav:1,lbl:x=>YER[x.yer][1]+" açılıyor",prep:(x,d)=>{x.yer=fold(d.yer).replace(/\s+/g,"_");if(!YER[x.yer])return"Bu sayfayı bulamadım."},run:async x=>{const r=YER[x.yer][0];if(r==="admin"&&!await pEnsure())throw new Error("Yönetici izni alınamadı");closeLayer("pusula");["feed","explore","chats","activity","profile"].includes(r)?tab(r):go(r);return"Açıldı."}},
 sohbet_ac:{u:1,bot:1,own:1,auto:1,nav:1,lbl:x=>`@${x.un} ile sohbet`,run:async x=>{closeLayer("pusula");openChat("u:"+x.uid);return"Açıldı."}},
 satranc_baslat:{own:1,auto:1,nav:1,lbl:x=>`Satranç: ${x.ak?ANKA_AD+" · "+AK_LV[x.lv].n:"Stockfish · "+CLEVELS[x.lv].n}`,prep:(x,d)=>{const q=fold(d.seviye);x.ak=!/stock/.test(fold(d.motor));let i=AK_LV.findIndex(l=>fold(l.n)===q);if(i>=0)x.ak=true;else{i=SFSV.indexOf(q);if(i<0)i=(+d.seviye||(x.ak?settings.chessLvA:settings.chessLevel)+1||2)-1}x.lv=Math.max(0,Math.min(4,i));x.rk=/siyah/.test(fold(d.renk))?"b":/beyaz/.test(fold(d.renk))?"w":"";const y=LS.get("kadraj_chess_bot_"+S.uid);if(y&&!y.over&&Array.isArray(y.moves)&&y.moves.length>3)x.sor="Yarım kalan oyunun var; yenisini başlatırsan o silinir."},run:async x=>{settings.chessEng=x.ak?"anka":"sf";settings[x.ak?"chessLvA":"chessLevel"]=x.lv;if(x.rk)settings.chessColor=x.rk;saveSettings();closeLayer("pusula");chStartBot();return"Oyun başladı."}},
 hava:{own:1,auto:1,nav:1,lbl:x=>({kar:"Kar",yagmur:"Yağmur",gunes:"Güneş"}[x.ef])+" efekti",prep:(x,d)=>{const q=fold(d.efekt);x.ef=/kar/.test(q)?"kar":/yag|simsek/.test(q)?"yagmur":"gunes"},run:async x=>{if(kbReduce())throw new Error("Animasyonlar azaltılmış, efekt görünmez");closeLayer("pusula");if(S.route.name!=="feed")tab("feed");HV.last={};setTimeout(()=>hvPlay(x.ef),450);return"Başladı."}},
 takip_et:{u:1,bot:1,own:1,auto:1,lbl:x=>`@${x.un} takip`,run:async x=>{if(isFollowing(S.uid,x.uid))return"Zaten takip ediyorsun.";await toggleFollow(x.uid);if(!isFollowing(S.uid,x.uid))throw new Error("Takip edilemedi");return"Takip ettin."}},
 takibi_birak:{u:1,bot:1,own:1,auto:1,lbl:x=>`@${x.un} takibi bırak`,run:async x=>{if(!isFollowing(S.uid,x.uid))return"Zaten takip etmiyorsun.";await toggleFollow(x.uid);if(isFollowing(S.uid,x.uid))throw new Error("Takipten çıkılamadı");return"Takipten çıktın."}},
 mesaj:{u:1,bot:1,t:1,own:1,btn:"Gönder",lbl:x=>`@${x.un} kişisine yaz: “${x.metin}”`,run:async x=>{if(!await sendMessage("u:"+x.uid,{text:x.metin}))throw 0;return"Gönderildi."}},
 ara:{u:1,own:1,btn:"Ara",nav:1,lbl:x=>`@${x.un} kişisini ${x.g?"görüntülü ":""}ara`,prep:(x,d)=>{x.g=d.goruntulu===true},run:async x=>{closeLayer("pusula");await startCall(x.uid,x.g);if(!CALL)throw new Error("Arama başlamadı");return"Arandı."}},
 durum_notu:{t:1,own:1,btn:"Paylaş",lbl:x=>`Durum notu: “${x.metin.slice(0,60)}”`,run:async x=>{await profUp({note:{text:kidClean(x.metin.slice(0,60)),at:now(),music:null}});return"Notun 24 saat görünecek."}},
 yazi_paylas:{t:1,own:1,btn:"Paylaş",lbl:x=>`Akış'ta paylaş: “${x.metin}”`,run:async x=>{await postNew({kind:"note",text:kidClean(x.metin),bg:Math.floor(Math.random()*NOTE_BG.length)});return"Paylaşıldı."}},
 anket:{own:1,btn:"Paylaş",lbl:x=>`Anket: “${x.metin}” (${x.sec.join(" / ")})`,prep:(x,d)=>{x.metin=cleanText(String(d.soru||d.metin||"").trim().slice(0,140));x.sec=(Array.isArray(d.secenekler)?d.secenekler:[]).map(o=>cleanText(String(o).trim().slice(0,40))).filter(Boolean).slice(0,4);if(!x.metin||x.sec.length<2)return"Anket için bir soru ve en az iki seçenek söyle."},run:async x=>{await postNew({kind:"poll",question:kidClean(x.metin),options:x.sec.map(kidClean)});return"Anket yayında."}},
 ad_degis:{t:1,own:1,btn:"Değiştir",lbl:x=>`Adını “${x.metin.slice(0,40)}” yap`,run:async x=>{await profUp({name:kidClean(x.metin.slice(0,40))});return"Adın değişti."}},
 bio_degis:{t:1,own:1,btn:"Değiştir",lbl:x=>`Biyografin: “${x.metin.slice(0,150)}”`,run:async x=>{await profUp({bio:kidClean(x.metin.slice(0,150))});return"Biyografin değişti."}},
 claude_ilet:{own:1,auto:1,lbl:x=>`Claude'a iletildi: “${x.metin}”`,prep:(x,d)=>{x.metin=String(d.metin||"").trim().slice(0,600);if(!x.metin)return"İletmem için ne istediğini yaz.";if(!CLAUDE())return"Claude'un hesabını bulamadım, iletemedim."},run:async x=>{if(!await sendMessage("u:"+CLAUDE().uid,{text:"Pusula'dan istek: "+x.metin}))throw 0;return"Mesajı aldı. Baktığında yapacak, hemen olmaz."}},
 profil_ac:{u:1,bot:1,self:1,own:1,auto:1,nav:1,lbl:x=>`@${x.un} profilini aç`,run:async x=>{closeLayer("pusula");go("profile",{uid:x.uid});return"Açıldı."}},
 panel_ac:{nav:1,auto:1,lbl:()=>"Yönetici panelini aç",run:async()=>{if(!await pEnsure())throw new Error("Yönetici izni alınamadı");closeLayer("pusula");go("admin");return"Açıldı."}}};
async function pVer(x,on){const cur={...((S.adm&&S.adm.verified&&S.adm.verified.list)||{})};if(on)cur[x.uid]=now();else delete cur[x.uid];if(!await admSet("verified",{list:cur}))throw 0;admLog(`@${x.un} Onaylı ${on?"verildi":"kaldırıldı"} (Pusula)`);return on?`@${x.un} artık onaylı.`:"Rozet kaldırıldı."}
async function pRz(x,on){const has=(rzManual()[x.uid]||[]).includes("hayran");if(has===on)return on?"Zaten vardı.":"Zaten yoktu.";if(await rzToggle(x.uid,"hayran")===false)throw 0;return on?`@${x.un} No.1 Hayran oldu.`:"Rozet kaldırıldı."}
/* modelin ya da yerel çözücünün eylemini doğrula: bilinmeyen eylem, bulunamayan kişi, kurucunun kendisi → kart yerine açıklama */
function pPrep(d){const A=d&&Object.hasOwn(ACTS,d.a)&&ACTS[d.a];if(!A)return{err:"Bunu nasıl yapacağımı bilmiyorum. “Claude'a ilet: …” yazarsan isteğini geliştiriciye yollarım."};const x={a:d.a};
 if(A.u){const f=A.bot&&/^rota(\.rehber)?(['’ ].*|y[ai]|n[iı]n|ya)?$/.test(fold(String(d.u||"").replace(/^@/,"")))&&BOT["bot:rota"]?{p:BOT["bot:rota"]}:pFind(d.u);if(!f.p)return{err:f.many&&f.many.length?`“${d.u}” ile birden çok kişi eşleşti: ${f.many.map(p=>"@"+p.username).join(", ")}. Hangisi?`:`“${d.u||"?"}” adında bir kullanıcı bulamadım.`};
  if(f.p.uid===S.uid&&!A.self&&!/_ver$|_kaldir$/.test(d.a))return{err:"Kendi hesabına bunu yapamam."};x.uid=f.p.uid;x.un=f.p.username}
 if(A.t){x.metin=String(d.metin||"").trim().slice(0,A.own?600:200);x.baslik=String(d.baslik||"").trim().slice(0,60);if(!x.metin)return{err:"Ne yazayım? Metni de söyle."};try{if(typeof cleanText==="function"&&cleanText(x.metin)!==x.metin)return{err:"Bu metinde kaba bir söz var, değiştirip yeniden yazar mısın?"}}catch{}}
 if(d.a==="sustur")x.sure=SURE[d.sure]?d.sure:"1g";if(d.a==="bakim_ac")x.metin=String(d.metin||"").trim().slice(0,200);
 if(A.prep){const e=A.prep(x,d);if(e)return{err:e}}
 x.st="wait";return{x}}
/* yerel çözücü: köprü yokken de temel komutlar çalışsın */
function pLocal(t){const f=fold(t);const one=a=>({say:"Hazırladım, onaylarsan yaparım.",do:[a]});
 const who=()=>{const m=t.match(/@([\wçğıöşüÇĞİÖŞÜ.]+)/);if(m)return m[1];const words=t.split(/[\s,.!?:;]+/).filter(Boolean);
  for(const w of words){if(w.length<3)continue;const r=pFind(w.replace(/['’].*$/,""),true);if(r.p)return r.p.username}return""};
 let m;const hm=(say,...L)=>({say,do:L});
 if(m=t.match(/^\s*claude'?[a-zıiğüşöç]*\s*(?:ilet|söyle|yaz)?\s*[:\-]\s*([\s\S]+)$/i))return hm("Claude'a iletiyorum.",{a:"claude_ilet",metin:m[1]});
 /* "duyuru: yarın koyu temaya geçiyoruz" bir duyurudur, tema komutu değil: iki noktalı komutlar önce */
 if(m=t.match(/^\s*(duyuru|bildirim)\s*[:\-]\s*([\s\S]+)$/i))return one({a:m[1].toLowerCase()==="duyuru"?"duyuru":"bildirim",metin:m[2]});
 if(m=t.match(/^\s*@?([\wçğıöşüÇĞİÖŞÜ.]+)(?:['’][a-zıüğşöç]*)?\s+(?:mesaj|yaz|mesaj at|mesaj yolla)\s*[:\-]\s*([\s\S]+)$/i)){let w=pFind(m[1]);if(!w.p)w=pFind(m[1].replace(/[yn]?[ea]$/i,""));if(w.p)return one({a:"mesaj",u:w.p.username,metin:m[2]})}
 if(m=t.match(/^\s*(not|durum notu|paylaş|yazı paylaş|yazi paylas)\s*[:\-]\s*([\s\S]+)$/i))return one({a:/not/i.test(m[1])?"durum_notu":"yazi_paylas",metin:m[2]});
 if(/\b(var mi|nasil|neden|niye|nedir|ne zaman|kac|kim|hangi|[a-z]+iyor m[iu])\b/.test(f))return null;/* soru, komut değil */
 /* "koyu temayı kapat", "gece modundan çık": öteki tema. Efekt, renk, sohbet ve profil kapatmayı model anlasın */
 const kpt=/\b(kapat|kaldir|durdur|bitir|iptal|cik\b)/.test(f);
 if(m=f.match(/(koyu|karanlik|gece|acik|aydinlik) (tema|mod)([a-z]*dan\b|[a-z]* (kapat|kaldir|bitir|iptal))/))return/acik|aydinlik/.test(m[1])?hm("Koyu temaya geçiyorum.",{a:"tema",deger:"dark"}):hm("Açık temaya geçiyorum.",{a:"tema",deger:"light"});
 if(/(koyu|karanlik|gece) (tema|mod)|temayi? (koyu|karanlik)/.test(f))return hm("Koyu temaya geçiyorum.",{a:"tema",deger:"dark"});
 if(/(acik|aydinlik) (tema|mod)|temayi? (acik|aydinlik)/.test(f))return hm("Açık temaya geçiyorum.",{a:"tema",deger:"light"});
 if(!kpt&&/\b(renk|rengi|tema)/.test(f))for(const w of f.split(/[\s,.!?:;'’]+/)){if(w.length<3||/^(renk|rengi|tema|yap|olsun|bana)/.test(w))continue;const c=renkBul(w);if(c)return hm("Rengi değiştiriyorum.",{a:"renk",deger:c})}
 if(/yazi.*(buyu|buyuk)/.test(f))return hm("Yazıyı büyütüyorum.",{a:"yazi_boyutu",deger:/cok/.test(f)?1.2:1.1});
 if(/yazi.*(kucult|normal)/.test(f))return hm("Yazıyı normale alıyorum.",{a:"yazi_boyutu",deger:1});
 if(/\b(ac|kapat|acik|kapali)\b/.test(f)){const T={bildirim_mesaj:/mesaj bildirimlerini/,bildirim_yorum:/yorum bildirimlerini/,bildirim_begeni:/begeni bildirimlerini/,bildirim_paylasim:/paylasim bildirimlerini/,altyazi:/altyazi/,ses_yazi:/sesli mesaj.*yazi/,titresim:/titresim/,veri_tasarrufu:/veri tasarruf/,okundu:/okundu|goruldu/,aktiflik:/aktiflik|cevrimici gor/,satranc_sesi:/satranc ses/,animasyon_azalt:/animasyon.*azalt/,bildirim:/^bildirimleri? (ac|kapat)/};for(const k in T)if(T[k].test(f))return hm("Ayarı değiştiriyorum.",{a:"ayar",ad:k,acik:!/kapat|kapali/.test(f)})}
 if(!kpt&&(m=f.match(/\b(kar|yagmur|gunes)\b.*(yagdir|baslat|efekt|goster|ac)/)))return hm("Başlatıyorum.",{a:"hava",efekt:m[1]});
 if(/(shark|stockfish).*(oyna|baslat|mac)/.test(f))return hm("Oyunu açıyorum.",{a:"satranc_baslat",motor:/stock/.test(f)?"stockfish":"shark",seviye:(f.match(/acemi|kolay|orta|zor|usta|wyvern|basilisk|hydra|kraken|leviathan/)||[])[0]});
 if(!/bildirimlerini/.test(f)&&/\b(ac|git|gir|goster)\b/.test(f)&&(m=f.match(/akis|kesfet|klaket|sohbetler|bildirimler|ayarlar|satranc/)))return hm("Açıyorum.",{a:"git",yer:m[0]});
 if(/duyuru/.test(f)&&/kaldir|sil|kapat/.test(f))return one({a:"duyuru_kaldir"});
 if(/bakim/.test(f)&&/kapat|bitir|kaldir/.test(f))return one({a:"bakim_kapat"});if(/bakim/.test(f)&&/\b(ac|al|baslat|gec)/.test(f))return one({a:"bakim_ac"});
 if(/meydan/.test(f)&&/temizle|sil/.test(f))return one({a:"meydan_temizle"});
 if(/eski hikaye/.test(f))return one({a:"eski_hikayeleri_sil"});
 if(/panel/.test(f)&&/ac|git/.test(f))return one({a:"panel_ac"});
 const u=who();if(!u)return null;
 if(/sustur.*(kaldir|bitir|iptal|\bac\b)|sesini ac/.test(f))return one({a:"susturma_kaldir",u});
 if(/sustur/.test(f))return one({a:"sustur",u,sure:/sure(siz|cli)|kalici|sonsuza/.test(f)?"suresiz":/hafta/.test(f)?"1h":/saat/.test(f)?"1s":"1g"});
 if(/\bson paylasim/.test(f)&&/sil/.test(f))return one({a:"son_paylasimi_sil",u});
 if(/paylasim/.test(f)&&/sil/.test(f))return one({a:"paylasimlari_sil",u});
 if(/hikaye/.test(f)&&/sil/.test(f))return one({a:"hikayeleri_sil",u});
 if(/hayran/.test(f))return one({a:/kaldir|\bal\b|\bsil/.test(f)?"hayran_kaldir":"hayran_ver",u});
 if(/onay/.test(f))return one({a:/kaldir|\bal\b|\bsil/.test(f)?"onay_kaldir":"onay_ver",u});
 if(/(hesab|kullanici).*(sil|kapat)|sil.*(hesab)|^\s*\S+\s+sil\s*$/.test(f))return one({a:"hesap_sil",u});
 if(kpt&&/profil|sohbet/.test(f))return null;
 if(/profil/.test(f))return hm("Açıyorum.",{a:"profil_ac",u});
 if(/sohbet/.test(f))return hm("Açıyorum.",{a:"sohbet_ac",u});
 if(/takip/.test(f))return hm("Tamam.",{a:/birak|cik/.test(f)?"takibi_birak":"takip_et",u});
 if(/\bara\b/.test(f))return one({a:"ara",u,goruntulu:/goruntulu/.test(f)});
 return null}
/* 10.4.25: kısa ve açık komut modele gitmeden yapılır (hak yemez, yanlış anlamaz). Birden çok iş, soru ya da olumsuz cümle modele kalır. */
const HEMEN=["satranc_baslat","hava","tema","yazi_boyutu","ayar","renk","git","panel_ac","profil_ac","sohbet_ac"];
function pHemen(t){const f=fold(t).trim();if(/[:?\n]/.test(f)||f.split(/\s+/).length>5||/\b(ve|sonra|ama|sil|bide|m[iu])\b|,|m[iu]y?or|degil|\b(?!tema\b)[a-z]{2,}m[ae]\b/.test(f))return null;const l=pLocal(t);if(!l||l.do.length!==1||!HEMEN.includes(l.do[0].a))return null;return{...l,say:l.say==="Hazırladım, onaylarsan yaparım."?"Yapıyorum.":l.say}}
/* 10.4.25: cevabı zaten uygulamada duran sorular (yorumlar, çevrimiçi, bugün, Rota, model) uydurulmasın diye yüklü veriden yanıtlanır */
const TUR={photo:"fotoğrafına",note:"yazısına",poll:"anketine",reel:"Klaketine"},un=u=>P(u).username||"silinmiş hesap";
function pYorum(){const L=[];for(const[pid,m]of Object.entries(S.meta||{})){const p=(S.posts||{})[pid];if(!p||!canSeeBy(p,S.uid))continue;for(const c of Object.values((m&&m.comments)||{}))if(c&&c.uid&&typeof c.text==="string"&&c.text)L.push({uid:c.uid,text:c.text,at:c.at||0,p})}return L.sort((a,b)=>b.at-a.at)}
const yrRow=c=>`@${un(c.uid)}, ${c.p.uid===c.uid?"kendi":"@"+un(c.p.uid)} ${TUR[c.p.kind]||"paylaşımına"} (${pAgo(c.at)}): “${c.text.replace(/\s+/g," ").slice(0,160)}”`;
function pBilgi(t){const f=fold(t).replace(/[?!.,]+/g," ").replace(/\s+/g," ").trim(),k=f.split(" ").length;if(/:/.test(t)||k>9)return null;
 if(/yorum/.test(f)&&/\b(kac|goster|listele|tum|butun|son|getir|neler|oku|var mi|kim)/.test(f)&&!/bildirim|sil|kapat|\bac\b|begen/.test(f)){const w=t.match(/@([\wçğıöşüÇĞİÖŞÜ.]+)/),q=w?pFind(w[1]).p:t.split(/\s+/).filter(x=>x.length>2).map(x=>pFind(x.replace(/['’].*$/,""),true).p).find(Boolean);let L=pYorum();if(q)L=L.filter(c=>c.uid===q.uid);if(!L.length)return(q?`@${q.username} kişisinin`:"Kadraj'da şu an yüklü paylaşımlarda")+" yorumu yok.";
  const n=new Set(L.map(c=>c.p.id)).size;return`${q?`@${q.username} toplam`:"Şu an yüklü paylaşımlarda"} **${L.length} yorum** ${q?"yazmış":"var"} (${n} paylaşımda).${L.length>30?" En yeni 30'u:":""}\n\n`+L.slice(0,30).map((c,i)=>`${i+1}. ${yrRow(c)}`).join("\n")}
 if(k<6&&/cevrimici|online|aktif/.test(f)&&/kim|kac/.test(f)){const L=users().filter(p=>p.uid!==S.uid),o=L.filter(p=>S.online&&S.online.has(p.uid));if(o.length)return`Senin dışında ${o.length} kişi çevrimiçi: ${o.map(p=>"@"+p.username).join(", ")}.`;const s=L.map(p=>[p,lastSeenAt(p.uid)||0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3);return"Şu an senden başka çevrimiçi kimse yok."+(s.length?" Son görülenler: "+s.map(([p,a])=>`@${p.username} (${pAgo(a)})`).join(", ")+".":"")}
 if(/^(bugun|son 24 saat(te)?) (neler|ne) (oldu|var|olmus)/.test(f)){const T=Date.now()-864e5,ps=Object.values(S.posts||{}).filter(p=>p&&p.at>T&&!p.arch&&canSeeBy(p,S.uid)),y=pYorum().filter(c=>c.at>T),y0=users().filter(p=>p.createdAt>T);let b=0;for(const[pid,m]of Object.entries(S.meta||{}))if((S.posts||{})[pid])for(const a of Object.values((m&&m.likes)||{}))if(a>T)b++;
  if(!ps.length&&!y.length&&!b&&!y0.length)return"Son 24 saatte Kadraj sakindi: yeni paylaşım, yorum ya da beğeni yok.";return`Son 24 saatte:\n- ${ps.length} paylaşım${ps.length?" ("+[...new Set(ps.map(p=>"@"+un(p.uid)))].join(", ")+")":""}\n- ${y.length} yorum\n- ${b} beğeni\n- ${y0.length} yeni kişi${y0.length?" ("+y0.map(p=>"@"+p.username).join(", ")+")":""}`+(y.length?"\n\nSon yorumlar:\n"+y.slice(0,5).map((c,i)=>`${i+1}. ${yrRow(c)}`).join("\n"):"")}
 if(k<6&&/\brota/.test(f)&&!/\b(yaz|ac|sor|git|soyle|mesaj|takip|engelle)/.test(f)&&/kim|nedir|\bne\b|bili|tani|yapay zeka/.test(f))return"Rota (@rota.rehber), Kadraj'ın herkese açık yapay zekâsı. Sorulara yanıt verir, fotoğrafa bakar, “Çiz: …” yazınca resim çizer, grupta @rota yazınca sohbete katılır. Ben ayrıyım: yalnızca sana özelim ve uygulamada iş yaparım.\n\n“Rota'yı aç” dersen sohbetini açarım.";
 if(k<6&&(/\bmodelin? (ne|hangi)|hangi (model|yapay zeka)/.test(f))){const m={gemini:"Google Gemini",groq:"Groq üzerindeki açık kaynak bir model",free:"Cloudflare üzerindeki yedek model",claude:"Claude"}[PU.prov];return"Ben Pusula'yım. "+(m?`Son yapay zekâ yanıtım için ${m} kullanıldı.`:"Kadraj'ın yapay zekâ köprüsüyle çalışıyorum: Gemini ya da Groq, ikisi de olmazsa Cloudflare'deki yedek model.")+" Basit komutları ve Kadraj'daki sayıları modele sormadan kendim yaparım."}
 return null}
function pJson(s){s=String(s||"").trim();const a=s.indexOf("{"),b=s.lastIndexOf("}");if(a<0||b<a)return null;try{const o=JSON.parse(s.slice(a,b+1));return o&&typeof o==="object"?o:null}catch{return null}}
async function pEnsure(){if(S.admin)return true;if(!k724Own())return false;
 if(S.mode==="cloud"){try{await DB.set("admin/k724",{at:now(),by:S.uid})}catch(e){return false}}
 S.admin=true;LS.set("kadraj_admin_"+S.uid,true);try{admWatchReports()}catch{}try{admLog("Yönetici izni (Pusula)")}catch{}return true}
/* ---- çizim ---- */
const MARK=`<img src="${PUSULA_AV}" alt="">`;
function card(x,i,j){const A=ACTS[x.a]||{};let lb="";try{lb=A.lbl(x)}catch{lb=x.a}
 const st=x.st==="ok"?`<span class="pu-st ok">${I("check")}${esc(x.msg||"Yapıldı")}</span>`:x.st==="no"?`<span class="pu-st">Vazgeçildi</span>`:x.st==="err"?`<span class="pu-st bad">${esc(x.msg||"Olmadı")}</span>`:x.st==="run"?`<span class="pu-st">Yapılıyor…</span>`:
  `<span class="pu-bt"><button type="button" class="btn sm${A.danger?" pu-red":""}" data-puy="${i}.${j}">${esc(A.btn||"Yap")}</button><button type="button" class="btn sm sec" data-pun="${i}.${j}">Vazgeç</button></span>`;
 return`<div class="pu-card${A.danger?" dg":""}"><b>${esc(lb)}</b>${(A.sub||x.sor)&&x.st==="wait"?`<small>${esc(A.sub||x.sor)}</small>`:""}${st}</div>`}
function row(e,i){if(e.r==="me")return`<div class="mrow me"><div class="mcol"><div class="msg">${lkWrap(e.t,esc)}</div></div></div>`;
 return`<div class="mrow"><div class="mcol">${e.t?`<div class="msg ai">${md(e.t)}</div>`:""}${(e.acts||[]).map((x,j)=>card(x,i,j)).join("")}${e.src==="yerel"?`<small class="pu-src">Yapay zekâya ulaşılamadı; komutu kendim anladım.</small>`:""}</div></div>`}
const CHIPS=["Kim çevrimiçi?","Koyu temaya geç","Shark'la satranç başlat","Kar yağdır","Bugün neler oldu?","Son yorumları göster","Duyuru: ","Claude'a ilet: "];
function paint(){const L=$("#overlay [data-layer=\"pusula\"] .msgs");if(!L)return;const ilk=!L._d;L._d=1;
 L.innerHTML=`<div class="hero"><span class="av" style="--s:68px">${MARK}</span><b>Pusula</b><span>Ne istersen yaz: ayar değiştir, sayfa aç, mesaj at, paylaşım hazırla, Kadraj'ı yönet. Küçük işleri hemen yaparım, önemlileri önce sana sorarım. Yapamadığımı Claude'a iletirim.</span></div>`+PU.log.map(row).join("")+(PU.busy?`<div class="mrow"><div class="typing" aria-label="Pusula yazıyor"><i></i><i></i><i></i></div></div>`:"");
 L.scrollTop=L.scrollHeight;if(ilk)requestAnimationFrame(()=>{L.scrollTop=L.scrollHeight})}
function paintHd(){const e=$("#puSub");if(e)e.textContent=PU.busy?"yazıyor…":"Sana özel yardımcın"}
function open(){if(!k724Own())return toast("Pusula yalnızca kurucuya açık");load();PU.open=true;
 const l=openLayer("pusula",`<div class="full pu12" role="dialog" aria-modal="true" aria-label="Pusula ile sohbet"><header class="pu12-h"><button type="button" class="ib plain" data-act="close" aria-label="Geri">${I("back")}</button><div class="chat-head"><span class="av" style="--s:40px">${MARK}</span><div class="t"><div>Pusula</div><div id="puSub"></div></div></div><button type="button" class="ib plain" id="puClr" aria-label="Sohbeti temizle">${I("trash")}</button></header>
  <div class="msgs" aria-live="polite"></div><div class="cchips">${CHIPS.map(c=>`<button type="button" data-puc="${esc(c)}">${esc(c.replace(/: $/,""))}</button>`).join("")}</div>
  <form class="composer" id="puF"><textarea id="puIn" rows="1" maxlength="600" placeholder="Pusula'ya yaz…" aria-label="Pusula'ya yaz" autocomplete="off"></textarea><button class="send" type="submit" aria-label="Gönder">${I("send")}</button></form></div>`,{noScrim:true,onClose:()=>{PU.open=false;if(S.route.name==="chats")scheduleRefresh();setTimeout(karBak,350)}});
 paint();paintHd();requestAnimationFrame(karBak);const f=$("#puF",l),inp=$("#puIn",l),boy=()=>{inp.style.height="auto";inp.style.height=Math.min(inp.scrollHeight+2,132)+"px"};inp.oninput=boy;
 f.onsubmit=e=>{e.preventDefault();const t=inp.value.trim();if(!t||PU.busy)return;inp.value="";inp.style.height="";ask(t)};
 inp.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&settings.enterSend!==false){e.preventDefault();f.requestSubmit()}};
 $("#puClr",l).onclick=()=>{if(PU.log.length)dialog("Sohbet temizlensin mi?","Pusula'yla konuşmaların bu cihazdan silinir.",[{label:"Temizle",cls:"danger",fn:()=>{PU.log=[];save();paint()}},{label:"Vazgeç"}])};
 l.addEventListener("click",e=>{const c=e.target.closest("[data-puc]");if(c){const v=c.dataset.puc;if(/: $/.test(v)){inp.value=v;inp.focus()}else if(!PU.busy)ask(v);return}
  const y=e.target.closest("[data-puy]"),n=e.target.closest("[data-pun]");if(!y&&!n)return;const [i,j]=(y||n).dataset[y?"puy":"pun"].split(".").map(Number);const x=PU.log[i]&&PU.log[i].acts&&PU.log[i].acts[j];if(!x||x.st!=="wait")return;
  if(n){x.st="no";save();paint();return}doAct(x)})}
async function doAct(x){const A=ACTS[x.a];x.st="run";save();paint();
 try{if(!A.own&&!A.nav&&!await pEnsure())throw new Error("Yönetici izni alınamadı");x.msg=String(await A.run(x)||"Yapıldı");x.st="ok";vib(20)}catch(e){x.st="err";x.msg=e&&e.message?e.message:"Olmadı, yetki ya da bağlantı sorunu olabilir"}
 save();paint()}
async function ask(t){const uid0=S.uid;PU.log.push({r:"me",t});PU.busy=true;save();paint();paintHd();let out=null,src="ai";const bil=pBilgi(t),hem=bil?null:pHemen(t);if(bil)out={say:bil,do:[]};else if(hem)out=hem;
 try{if(!out&&kAI.ready()){const hist=PU.log.slice(-9,-1).map(e=>({role:e.r==="me"?"user":"assistant",content:e.r==="me"?e.t:JSON.stringify({say:e.t||"",do:(e.acts||[]).map(a=>({a:a.a,u:a.un,durum:a.st}))})}));
   const q={system:SYS+"\n\n"+pCtx(),messages:[...hist,{role:"user",content:t}],timeout:45000};let r=null;/* 9.9.12: kendi Gemini'si çalışmıyorken zayıf yedek yerine önce Rota'nın modeli (onun günlük hakkından düşer), olmazsa eski yol */
   const own=()=>kAI.pusula?kAI.pusula(q):Promise.reject(),ortak=()=>kAI.ask(q),G=LS.get("kadraj_pu_gem",0);
   for(const f of G?[own,ortak]:[ortak,own]){const x=await f().catch(e=>{console.warn("pusula",e);return null});if(x&&f===own)LS.set("kadraj_pu_gem",x.provider==="gemini"?1:0);if(x&&x.text){const iyi=y=>(pJson(y.text)?1:0)+(y.provider!=="free"?2:0);if(!r||iyi(x)>iyi(r))r=x}if(r&&r.provider!=="free"&&(pJson(r.text)||f===ortak))break}/* 10.4.25: Cloudflare yedeği ("free") düzgün JSON verse de öteki yol denenmeden kabul edilmez */
   PU.prov=r&&r.provider;paintHd();out=pJson(r&&r.text);if(!out&&r&&r.text){const y=pLocal(t);const g=/"say"\s*:\s*("(?:[^"\\]|\\.)*)/.exec(r.text);let ham=String(r.text);if(g)try{ham=JSON.parse(g[1]+'"')}catch{}/* yarım kalan JSON kullanıcıya ham görünmesin */out={say:ham.slice(0,1200),do:y?y.do:[]}}}}catch(e){out=null}
 if(!out||(!out.say&&!(out.do||[]).length)){const l=pLocal(t);if(l){out=l;src="yerel"}else out={say:kAI.ready()?"Şu an yanıt veremedim, biraz sonra yeniden dener misin?":"Yapay zekâ köprüsü kapalı. Basit komutları yine anlarım: “koyu temaya geç”, “ayse'ye yaz: naber”, “duyuru: yarın bakım var”. Olmazsa “Claude'a ilet: …” yaz.",do:[]}}
 if(S.uid!==uid0){PU.busy=false;return}
 const acts=[],notes=[],acik=PU.open;for(const d of (Array.isArray(out.do)?out.do:[]).slice(0,6)){const r=pPrep(d);if(r.x)acts.push(r.x);else notes.push(r.err)}
 PU.log.push({r:"pu",t:[String(out.say||"").slice(0,bil?9000:1200),...notes].filter(Boolean).join("\n"),acts,src:src==="yerel"?"yerel":""});PU.busy=false;save();if(PU.open){paint();paintHd()}else if(S.route.name==="chats")scheduleRefresh();for(const x of acts)if(ACTS[x.a].auto&&!x.sor&&(acik||!ACTS[x.a].nav))await doAct(x)}/* Pusula kapatıldıysa başka sayfaya atmaz, kart bekler */
window.PUSULA={open,_t:{pFind,pLocal,pHemen,pBilgi,pPrep,pJson,pCtx,ACTS,PU}};
})();
