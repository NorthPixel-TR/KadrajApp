/* 7.0.20 hata avı: bütün sayfaları ve pencereleri açar; sayfa hatası, konsol hatası, yatay taşma, "undefined/NaN/[object" yazısı arar.
   node crawl.js <genişlik> [koyu] [klasik] */
const {open}=require('../m70/lib');const fs=require('fs');
const W=+process.argv[2]||390,dark=process.argv.some(x=>x==="koyu"||x==="dark"),ui=process.argv.includes("klasik")?"klasik":process.env.UI||"vizor";
const OUT=`/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/hunt/${W}${dark?"d":""}${ui[0]}/`;fs.mkdirSync(OUT,{recursive:true});
const probs=[];
(async()=>{const {b,p,errors}=await open(W,860,{dark,ui});const cons=[];p.on('console',m=>{if(m.type()==="error"&&!/Failed to load resource|net::ERR|favicon/.test(m.text()))cons.push(m.text().slice(0,200))});
 await p.evaluate(async()=>{document.querySelector('#webGate')?.remove();window.achCheck=()=>{};const T=Date.now();const img=(h)=>{const c=document.createElement('canvas');c.width=600;c.height=600;const g=c.getContext('2d');g.fillStyle=`hsl(${h},55%,55%)`;g.fillRect(0,0,600,600);g.fillStyle="#fff";g.fillRect(150,150,300,300);return c.toDataURL('image/jpeg',.7)};
  await DB.set("posts/h1",{uid:"u2",at:T-3600e3,kind:"photo",src:img(20),more:[img(120),img(220)],caption:"Deniz kenarı #yaz @bilal",loc:"İzmir",css:"",ar:"1/1"});
  await DB.set("posts/h2",{uid:"u3",at:T-7200e3,kind:"note",text:"Bugün çok güzel bir gün",bg:2});
  await DB.set("posts/h3",{uid:"u1",at:T-9000e3,kind:"poll",question:"Hangisi?",options:["Kedi","Köpek","Kuş"]});
  await DB.set("posts/h4",{uid:"u1",at:T-1e7,kind:"photo",src:img(300),caption:"Benim fotoğrafım"});
  await DB.set("posts/h5",{uid:"u4",at:T-2e7,kind:"reel",slides:[img(50),img(90)],fx:"zoom",music:"lofi",caption:"Klaket deneme"});
  await DB.set("meta/h1",{likes:{u1:T,u3:T},comments:{c1:{uid:"u3",text:"çok güzel",at:T-1000},c2:{uid:"u1",text:"teşekkürler",at:T-500,re:"c1"}}});
  await DB.set("stories/s1",{uid:"u2",at:T-3600e3,img:img(180),views:{}});await DB.set("stories/s2",{uid:"u1",at:T-1800e3,img:img(260),views:{u2:T}});
  await DB.update("profiles/u2",{note:{text:"tatildeyim",at:T-1000},bio:"Merhaba ben Ayşe"});await DB.update("profiles/u1",{note:{text:"ders çalışıyorum",at:T-1000}});
  closeAll();tab("feed")});
 await p.waitForTimeout(1200);
 const check=async(name)=>{await p.waitForTimeout(700);
  const r=await p.evaluate(()=>{const iw=innerWidth;const over=[];
   for(const e of document.querySelectorAll("#main *, #overlay *, #top *, #dock *")){const cs=getComputedStyle(e);if(cs.display==="none"||cs.visibility==="hidden"||cs.position==="fixed")continue;const rc=e.getBoundingClientRect();if(rc.width>0&&rc.height>0&&(rc.right>iw+2||rc.left<-2)){let a=e.parentElement,clip=false;while(a&&a!==document.body){const s=getComputedStyle(a);if(/(auto|scroll|hidden|clip)/.test(s.overflowX)&&a.getBoundingClientRect().right<=iw+2){clip=true;break}a=a.parentElement}if(!clip)over.push((e.id?"#"+e.id:"")+"."+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).split(" ").slice(0,2).join(".")+" "+Math.round(rc.left)+"→"+Math.round(rc.right))}}
   const txt=(document.querySelector("#main")?.innerText||"")+"\n"+(document.querySelector("#overlay")?.innerText||"")+"\n"+(document.querySelector("#top")?.innerText||"");
   const bad=(txt.match(/.{0,30}(undefined|NaN|\[object |null\b).{0,20}/g)||[]).filter(x=>!/Supabase|null$/.test(x)).slice(0,3);
   /* okunmayan yazı: kontrast 2,4'ün altı (arkasında resim/degrade olan ve kapalı düğmeler hariç) */
   const con=[],P=c=>{const m=(c.match(/[\d.]+/g)||[]).map(Number);return/^rgb/.test(c)?[m[0],m[1],m[2],m[3]==null?1:m[3]]:/^color\(srgb/.test(c)?[m[0]*255,m[1]*255,m[2]*255,m[3]==null?1:m[3]]:null},Lu=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return.2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
   for(const e of document.querySelectorAll("#main *,#overlay *,#top *,#dock *")){const tx=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue.trim()).join(" ").trim();if(!tx||!/[\p{L}\d]/u.test(tx))continue;const rc=e.getBoundingClientRect();if(rc.width<4||rc.height<4)continue;const cs=getComputedStyle(e);if(e.closest(".k6-seg>.chip,.tile>.c,.yer,.cevalbar,.fl"))continue;/* arkasında ayrı katman ya da resim var */if(cs.visibility==="hidden"||cs.webkitTextFillColor==="rgba(0, 0, 0, 0)")continue;
    let a=e,st=[],op=1,skip=false;while(a&&a.nodeType===1){const s=getComputedStyle(a);if(a.disabled||s.display==="none"||s.backgroundImage!=="none"||s.mixBlendMode!=="normal"){skip=true;break}op*=+s.opacity;const c=P(s.backgroundColor);if(c&&c[3]>0){st.push(c);if(c[3]>=.99)break}a=a.parentElement}if(skip||op<.1)continue;
    let bg=[255,255,255];if(st.length&&st[st.length-1][3]>=.99)bg=st.pop().slice(0,3);else if(!a)bg=P(getComputedStyle(document.body).backgroundColor)||bg;for(const c of st.reverse())bg=bg.map((v,i)=>v*(1-c[3])+c[i]*c[3]);
    const c=P(cs.color);if(!c)continue;const o=c[3]*op,fg=bg.map((v,i)=>v*(1-o)+c[i]*o),x=Lu(fg),y=Lu(bg),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(k<2.4)con.push(k.toFixed(1)+" "+(e.className&&e.className.baseVal==null?"."+String(e.className).split(" ")[0]:e.tagName)+" <"+(e.parentElement.className||e.parentElement.tagName)+"> “"+tx.slice(0,26)+"”")}
   /* basılamayan düğme (5.6.6): odaklanınca kaybolan/kayan ya da ortası başka öğeyle örtülü düğme */
   const bas=[],lay=[...document.querySelectorAll("#overlay .layer")].at(-1),nm=e=>e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+"."+String(e.className.baseVal??e.className).split(" ")[0]+" “"+(e.getAttribute("aria-label")||e.textContent||"").trim().slice(0,24)+"”",act0=document.activeElement;
   for(const e of (lay||document).querySelectorAll("button,a[href],[role=button],input,textarea,select")){if(e.disabled||e.closest("#webGate,#toasts,.ach-t,[inert],[aria-hidden=true]"))continue;const cs=getComputedStyle(e);let q=e.getBoundingClientRect();if(q.width<6||q.height<6||cs.visibility!=="visible"||cs.pointerEvents==="none"||+cs.opacity<.05)continue;
    const x=q.left+q.width/2,y=q.top+q.height/2;if(x<1||y<1||x>iw-1||y>innerHeight-1)continue;
    let v=true,a=e.parentElement;while(a&&a!==document.body){const s=getComputedStyle(a);if(+s.opacity<.05||s.visibility==="hidden"){v=false;break}if(/(auto|scroll|hidden|clip)/.test(s.overflowX+s.overflowY)){const k=a.getBoundingClientRect();if(x<k.left||x>k.right||y<k.top||y>k.bottom){v=false;break}}a=a.parentElement}if(!v)continue;
    const h=document.elementsFromPoint(x,y).find(z=>!z.closest("#webGate"));if(h&&h!==e&&!e.contains(h)&&!h.contains(e)&&!h.closest("#toasts,label,#top,#dock,#netbar,.thfoot,#setQ,[class*=ach]")&&!(e.labels&&[...e.labels].some(l=>l.contains(h))))bas.push("örtülü "+nm(e)+" ← "+nm(h));
    if(/^(BUTTON|A)$/.test(e.tagName)){e.focus({preventScroll:true});const z=e.getBoundingClientRect();if(!e.isConnected||z.width<2||Math.abs(z.left+z.width/2-x)>q.width/2||Math.abs(z.top+z.height/2-y)>q.height/2)bas.push("kaçıyor "+nm(e));if(document.activeElement===e)e.blur()}}
   if(act0&&act0.focus&&act0!==document.body)act0.focus({preventScroll:true});
   /* kesik (6.4.2): gizli taşan kutunun ya da ekranın yan kenarında yarım kalan yazı ve düğme (yana kayan şeritler ve "…" ile kısalanlar hariç) */
   const kes=[];for(const e of (lay||document).querySelectorAll("*")){if(e.closest("svg,#webGate,#toasts,.ach-t,[aria-hidden=true],.sr,.vh"))continue;const cs=getComputedStyle(e);if(cs.visibility!=="visible"||cs.display==="none"||+cs.opacity<.05)continue;
    const rs=[];for(const t of e.childNodes)if(t.nodeType===3&&t.nodeValue.trim()){const g=document.createRange();g.selectNodeContents(t);rs.push(...g.getClientRects())}if(/^(BUTTON|INPUT|TEXTAREA|SELECT)$/.test(e.tagName))rs.push(e.getBoundingClientRect());if(!rs.length)continue;
    let L=0,R=iw,B=1e9,U=-1e9,sk=false;for(let a=e;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(/(auto|scroll)/.test(s.overflowX)&&a.scrollWidth>a.clientWidth+2||s.textOverflow==="ellipsis"||(s.webkitLineClamp||"none")!=="none"&&s.webkitLineClamp){sk=true;break}if(/hidden|clip/.test(s.overflowX)){const k=a.getBoundingClientRect();if(k.width<6)sk=true;L=Math.max(L,k.left);R=Math.min(R,k.right)}if(/hidden|clip|auto|scroll/.test(s.overflowY)){const k=a.getBoundingClientRect();U=Math.max(U,k.top);B=Math.min(B,k.bottom)}}if(sk)continue;
    for(const q of rs){if(q.width<4||q.height<4||q.bottom<U||q.top>B||q.right<=L||q.left>=R)continue;const d=Math.max(L-q.left,q.right-R);if(d>2){kes.push(Math.round(d)+"px "+nm(e));break}}}
   con.push(...esKutu([...document.querySelectorAll('#overlay .layer')].at(-1)||document.body).map(x=>'eş '+x));
   return {kes:[...new Set(kes)].slice(0,8),bas:[...new Set(bas)].slice(0,8),con:[...new Set(con)].slice(0,8),sw:document.documentElement.scrollWidth>iw+1,over:over.slice(0,4),bad}});
  const e=errors.splice(0),c=cons.splice(0);
  if(process.env.RES)await p.screenshot({path:process.env.RES+"/"+name.replace(/\W+/g,"_")+".png"});
  if(e.length||c.length||r.sw||r.over.length||r.bad.length||r.con.length||r.bas.length||r.kes.length){probs.push({name,err:e,cons:c,...r});await p.screenshot({path:OUT+name.replace(/\W+/g,"_")+".png"});console.log("SORUN",name,JSON.stringify({e,c,...r}).slice(0,600))}else console.log("ok  ",name)};
 const step=async(name,fn,arg)=>{try{await p.evaluate(fn,arg)}catch(ex){probs.push({name,ex:ex.message.slice(0,200)});console.log("HATA",name,ex.message.slice(0,200));return}await check(name)};
 const C=()=>closeAll();
 /* sayfalar */
 for(const t of ["feed","explore","chats","activity","profile"])await step("sekme "+t,t=>{closeAll();tab(t)},t);
 await step("klaket",()=>{closeAll();go("reels")});
 await step("ayarlar",()=>{closeAll();go("settings")});
 await step("ayarlar grupları",async()=>{for(const h of document.querySelectorAll("#main .sg-h, #main [data-sg]")){h.click();await new Promise(r=>setTimeout(r,150))}});
 await step("ayarlar arama",()=>{const q=$("#setQ");if(q){q.value="tema";q.dispatchEvent(new Event("input",{bubbles:true}))}});
 await step("profil başkası",()=>{closeAll();go("profile",{uid:"u2"})});
 await step("profil düzenle",()=>{closeAll();go("edit")});
 await step("kişiler",()=>{closeAll();go("people",{uid:"u1",t:"followers"})});
 await step("davet",()=>{closeAll();go("invite")});
 await step("paylaşım sayfası",()=>{closeAll();go("post",{id:"h1"})});
 await step("satranç lobi",()=>{closeAll();go("chess")});
 await step("DM",()=>{closeAll();openChat("u:u2")});
 await step("DM + menüsü",()=>{plusMenu&&plusMenu(S.route.params.key)});
 await step("DM ayrıntılar",()=>{closeAll();chatInfo(S.route.params.key)});
 await step("mesaj menüsü",()=>{closeAll();const m=document.querySelector("#msgs .msg[data-mid]");if(m)msgMenu(m.dataset.mid)});
 await step("grup",()=>{closeAll();openChat("g:gr-1")});
 await step("grup ayrıntılar",()=>{closeAll();chatInfo(S.route.params.key)});
 await step("Meydan",()=>{closeAll();openChat("meydan")});
 await step("Rota sohbeti",()=>{closeAll();openChat("u:bot:rota")});
 await step("bildirim sekme 2",()=>{closeAll();tab("activity")});
 /* pencereler */
 await step("oluştur",()=>{closeAll();tab("feed");openCreate()});
 for(const k of ["photo","note","poll","story","reel"])await step("oluştur "+k,k=>{closeAll();openComposer(k)},k);
 await step("yorumlar",()=>{closeAll();tab("feed");openComments("h1")});
 await step("paylaş",()=>{closeAll();openShare("h1")});
 await step("paylaşım menüsü (başkası)",()=>{closeAll();postMenu("h1")});
 await step("paylaşım menüsü (benim)",()=>{closeAll();postMenu("h4")});
 await step("profil menüsü",()=>{closeAll();go("profile",{uid:"u2"});setTimeout(()=>profMenu("u2"),100)});
 await step("hikâye",()=>{closeAll();tab("feed");openStories("u2")});
 await step("kendi hikâyem",()=>{closeAll();openStories("u1")});
 await step("not yaz",()=>{closeAll();openNote()});
 await step("not gör",()=>{closeAll();viewNote("u2")});
 await step("Neler yeni",()=>{closeAll();showWhatsNew(true)});
 await step("oyunlar",()=>{closeAll();gmHub()});
 await step("hesaplar",()=>{closeAll();typeof accSheet==="function"?accSheet():0});
 await step("bu ayın özeti",()=>{closeAll();ozetSheet()});
 await step("geçirdiğin süre",()=>{closeAll();tmSheet()});
 await step("arşiv",()=>{closeAll();arcSheet()});
 await step("yakın arkadaşlar",()=>{closeAll();cfSheet()});
 await step("sessize alınanlar",()=>{closeAll();muListSheet()});
 await step("zirve",()=>{closeAll();zrInfo()});
 await step("zirve mektup",()=>{closeAll();zrLetter()});
 await step("sohbet teması",()=>{closeAll();openChat("u:u2");setTimeout(()=>wallpaperMenu(),200)});
 await step("çıkartma yap",()=>{closeAll();stkMake&&stkMake("u:u2")});
 await step("doğum günü",()=>{closeAll();bdSheet()});
 await step("yazılı önizleme",()=>{closeAll();openChat("u:u2");const c=document.createElement("canvas");c.width=300;c.height=200;kvChatSend("u:u2",[{img:c},{img:c}])});
 await step("kırpma",()=>{$('[data-kpv="crop"]').click()});
 await step("sohbette ara",()=>{closeAll();chatSearch()});
 await step("sohbet karnesi",()=>{closeAll();ACT.karne&&ACT.karne()});
 await step("satranç oyunu",()=>{closeAll();go("chess");setTimeout(()=>{const b=document.querySelector("#main .c6bot .btn,#main [data-act='c6play']");b&&b.click()},300)});
 await step("okul çantası",()=>{closeAll();tab("feed");ACT.canta&&ACT.canta()});
 await step("günün kelimesi",()=>{closeAll();ACT.gunkelime&&ACT.gunkelime()});
 await step("başarımlar",()=>{closeAll();ACT.kurucular&&ACT.kurucular()});
 await step("onay kutusu",()=>{closeAll();dialog("Silinsin mi?","Bu geri alınamaz.",[{label:"Sil",cls:"danger"},{label:"Vazgeç",cls:"sec"}])});
 await step("yönetici",()=>{closeAll();S.admin=true;go("admin")});
 await step("yönetici bölümleri",async()=>{for(const h of document.querySelectorAll("#main [id^=admH-]")){if(/s4|tbot/.test(h.id))continue;h.click();await new Promise(r=>setTimeout(r,250))}});
 await step("bakım çıkış",()=>{closeAll();S.admin=false;tab("feed")});
 fs.writeFileSync(OUT+"probs.json",JSON.stringify(probs,null,1));console.log("SORUN SAYISI",probs.length);await b.close()})();
