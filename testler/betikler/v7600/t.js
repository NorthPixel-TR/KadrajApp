// 7.6.0 Vampir Köylü: Oyunlar girişi, rol dağıtımı/karıştırma, botlarla tam oyun, iki sekmede köy (kur, katıl, bot ekle, roller, gece, sabah,
// gündüz sohbeti ve oylama, sürgün, ayrılan oyuncu ruh olur, kurucu çıkınca köy dağılır), sohbet daveti, taşma ve sayfa hatası
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const HTML='/home/user/kadrajapp/index.html',BASE='http://kadraj.test/';const W=+process.argv[2]||390;let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
async function page(ctx,errors){const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(BASE)){const q=decodeURIComponent(new URL(u).pathname);if(q==='/'||q==='/index.html')return r.fulfill({body:fs.readFileSync(HTML),contentType:'text/html; charset=utf-8'});const f=path.join(path.dirname(HTML),q);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f)});return r.fulfill({status:404,body:''})}if(u.startsWith('data:')||u.startsWith('blob:'))return r.continue();return r.abort()});
 await p.goto(BASE+'index.html');await p.waitForTimeout(1200);return p}
const over=p=>p.evaluate(()=>{const iw=innerWidth,o=[];for(const e of document.querySelectorAll("#overlay .vk *")){const r=e.getBoundingClientRect();if(r.width&&(r.right>iw+1||r.left<-1)&&!e.closest(".vk-sc")&&!e.classList.contains("vk-sc"))o.push(e.className.baseVal||e.className+" "+Math.round(r.right))}return o.slice(0,3)});
const S_=p=>p.evaluate(()=>{const R=KOY._t.R();return R&&R.d?{st:R.d.st,s:JSON.parse(R.d.s||"null")}:null});
const role=(p,u)=>p.evaluate(u=>{const R=KOY._t.R(),s=JSON.parse(R.d.s);return KOY._t.rDec(s.sd,u,R.d.rl[u])},u);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:800},hasTouch:true});const errors=[];
 const A=await page(ctx,errors);
 await A.evaluate(async()=>{if(S.mode!=="local"||!DB)await bootLocal();const T=Date.now();for(const [uid,name,un] of [["u1","Bilal Kara","bilal"],["u2","Ayşe Yılmaz","ayse"]])await DB.set("profiles/"+uid,{uid,username:un,name,bio:"",avatar:null,following:{u2:1,u1:1},botFollowers:{},private:false,createdAt:T});
  await DB.set("chats/"+cidFor("u1","u2"),{members:["u1","u2"],last:{text:"selam",from:"u2",at:T-1000},updatedAt:T-1000,reads:{}});S.uid="u1";await enterApp(false)});
 await A.evaluate(()=>{closeAll();gmHub()});await A.waitForTimeout(400);
 ok(await A.$('[data-layer="games"] [data-gm="vk"]'),"Oyunlar penceresinde Vampir Köylü");
 await A.click('[data-gm="vk"]');await A.waitForFunction(()=>window.KOY&&document.querySelector('.vk [data-vk="solo"]'),null,{timeout:8000}).catch(()=>{});
 ok(await A.evaluate(()=>!!window.KOY&&!!document.querySelector('.vk [data-vk="make"]')&&document.querySelectorAll(".vk-roles>div").length===4),"koy.js yüklendi: menü, 4 rol açıklaması");
 ok((await over(A)).length===0,"menüde taşma yok "+(await over(A)).join());
 /* veri */
 const dv=await A.evaluate(()=>{const t=KOY._t,o={};for(let n=4;n<=10;n++){const a=t.deal(n);o[n]={n:a.length,v:a.filter(x=>x==="v").length,d:a.filter(x=>x==="d").length,g:a.filter(x=>x==="g").length}}
  let rt=true;for(const r of "vdgk")for(const u of ["u1","u2","bot:3"])if(t.rDec("sd1",u,t.rEnc("sd1",u,r))!==r)rt=false;
  let at=true;for(let i=0;i<10;i++)if(t.aDec("sd",("u"+i),3,t.aEnc("sd","u"+i,3,i))!==i)at=false;
  const plain=new Set(["u1","u2","u3","u4"].map(u=>t.rEnc("x",u,"v"))).size;return{o,rt,at,plain}});
 ok(Object.values(dv.o).every((x,i)=>x.n===i+4&&x.d===1)&&dv.o[4].v===1&&dv.o[4].g===0&&dv.o[6].v===1&&dv.o[7].v===2&&dv.o[10].v===3&&dv.o[5].g===1,"rol dağıtımı: 4-6 kişide 1, 7-9'da 2, 10'da 3 vampir, her köyde 1 doktor, 5+ kişide gözcü");
 ok(dv.rt&&dv.at,"rol ve gece seçimi karıştırılıp doğru çözülüyor");ok(dv.plain>1,"aynı rol farklı kişide farklı sayı (göz ucuyla okunmaz)");
 /* botlarla tam oyun */
 await A.evaluate(()=>KOY._t.set({TR:900,TN:4000,TM:700,TD:6000,TX:700}));await A.click('[data-vk="solo"]');await A.waitForTimeout(300);
 const st0=await S_(A);ok(st0&&st0.s.ph==="rol"&&st0.s.al.length===6,"botlarla: 6 kişi, rol aşaması");
 ok(await A.evaluate(()=>!!document.querySelector(".vk-card h2")&&/Senin rolün/.test(document.querySelector(".vk-card").textContent)),"rol kartı görünüyor");
 const myR=await role(A,"u1");ok("vdgk".includes(myR),"benim rolüm: "+myR);
 let phases=new Set(),nights=0,days=0,gseen=false,vexcl=true,chat=false,rounds=0;
 for(let k=0;k<40;k++){const x=await S_(A);if(!x)break;if(x.st==="over")break;phases.add(x.s.ph);
  if(x.s.ph==="gece"&&x.s.al.includes("u1")){const n=x.s.n;await A.waitForSelector('#vkPl .vk-p:not(:disabled)',{timeout:3000}).catch(()=>{});
   const info=await A.evaluate(()=>{const R=KOY._t.R(),s=JSON.parse(R.d.s),me="u1",r=KOY._t.rDec(s.sd,me,R.d.rl[me]);const en=[...document.querySelectorAll('#vkPl .vk-p:not(:disabled)')].map(b=>b.dataset.vk.slice(2));return{r,en,vamps:s.al.filter(u=>KOY._t.rDec(s.sd,u,R.d.rl[u])==="v")}});
   if(info.r==="v"&&info.en.some(u=>info.vamps.includes(u)))vexcl=false;
   if(info.en.length){await A.click(`#vkPl [data-vk="p:${info.en[0]}"]`);await A.waitForTimeout(250);if(info.r==="g"){gseen=await A.evaluate(()=>/vampir/i.test(document.querySelector("#vkMsg").textContent))}}
   nights++;await A.waitForFunction(n=>{const s=JSON.parse(KOY._t.R().d.s||"{}");return s.ph!=="gece"||s.n!==n},n,{timeout:7000}).catch(()=>{});continue}
  if(x.s.ph==="gun"&&x.s.al.includes("u1")){const n=x.s.n;if(!chat){await A.fill("#vkSay","Bence Rota vampir");await A.click('[data-vk="say"]');await A.waitForTimeout(300);chat=await A.evaluate(()=>/Bence Rota vampir/.test(document.querySelector("#vkLog").textContent))}
   const en=await A.evaluate(()=>[...document.querySelectorAll('#vkPl .vk-p:not(:disabled)')].map(b=>b.dataset.vk.slice(2)));if(en.length){await A.click(`#vkPl [data-vk="p:${en[0]}"]`);await A.waitForTimeout(250)}
   days++;await A.waitForFunction(n=>{const s=JSON.parse(KOY._t.R().d.s||"{}");return s.ph!=="gun"||s.n!==n},n,{timeout:9000}).catch(()=>{});continue}
  await A.waitForTimeout(400);rounds++}
 const fin=await S_(A);ok(fin&&fin.st==="over"&&(fin.s.win==="v"||fin.s.win==="k"),"botlarla oyun bitti: "+(fin&&fin.s.win==="v"?"vampirler":"köy")+" kazandı ("+(fin&&fin.s.n)+". gün)");
 ok(phases.has("gece")&&(phases.has("sabah")||fin.s.n===1),"gece ve sabah aşamaları geçildi: "+[...phases].join(","));
 if(myR==="v")ok(vexcl,"vampirken diğer vampirler seçilemiyor");if(myR==="g")ok(gseen,"gözcü baktığının rolünü hemen öğreniyor");
 ok(nights>0||!fin.s.al.includes("u1"),"geceleri seçim yapıldı ("+nights+" gece, "+days+" gün)");
 if(days)ok(chat,"gündüz sohbeti yazıyorum, günlükte görünüyor");
 const fv=await A.evaluate(()=>{const R=KOY._t.R(),s=JSON.parse(R.d.s),v=s.al.filter(u=>KOY._t.rDec(s.sd,u,R.d.rl[u])==="v").length;return{v,al:s.al.length,dd:Object.keys(s.dd).length,rows:document.querySelectorAll(".vk-pl .vk-r").length,again:!!document.querySelector('[data-vk="again"]'),lsg:(LS.get("kadraj_vk_u1",{})||{}).games}});
 ok(fv.al+fv.dd===6,"herkes ya canlı ya ruh (canlı "+fv.al+", ruh "+fv.dd+")");
 ok(fin.s.win==="k"?fv.v===0:fv.v>=fv.al-fv.v,"kazanma koşulu doğru (canlı vampir "+fv.v+"/"+fv.al+")");
 ok(fv.rows===6&&fv.again,"sonuç ekranında herkesin rolü açık, Yeniden oyna");ok(fv.lsg===1,"oyun sayısı cihazda saklandı");
 ok((await over(A)).length===0,"sonuç ekranında taşma yok");
 ok(await A.evaluate(()=>!Object.keys(JSON.parse(localStorage.kadraj_db||"{}")).some(k=>/vk-/.test(k))),"botlarla kip veritabanına yazmıyor");
 /* sohbet daveti */
 await A.evaluate(async()=>{closeAll();openChat("u:u2");await new Promise(r=>setTimeout(r,500));await sendMessage("u:u2",{text:"Vampir Köylü oynayalım! Kod: ABCDE",vk:"ABCDE"})});await A.waitForTimeout(900);
 ok(await A.evaluate(()=>!!document.querySelector('#msgs [data-vkjoin="ABCDE"]')),"sohbetteki davette Köye katıl düğmesi");
 await A.click('[data-vkjoin="ABCDE"]');await A.waitForTimeout(900);ok(await A.evaluate(()=>!!document.querySelector(".vk")),"davete dokununca oyun açılıyor (köy yoksa uyarı)");
 /* iki sekme: köy */
 const B=await page(ctx,errors);await B.evaluate(async()=>{if(S.mode!=="local"||!DB)await bootLocal();S.uid="u2";await enterApp(false)});
 for(const p of [A,B])await p.evaluate(()=>new Promise(r=>vkGo(K=>{closeAll();K._t.set({TR:1500,TN:5000,TM:1000,TD:7000,TX:1000});K.open();r()})));await A.waitForTimeout(300);
 await A.click('[data-vk="make"]');await A.waitForTimeout(800);const code=await A.evaluate(()=>KOY._t.R().c);ok(/^[A-Z0-9]{5}$/.test(code||""),"köy kuruldu: "+code);
 ok(await A.evaluate(()=>document.querySelector('[data-vk="go"]').disabled),"1 kişiyken Başlat kapalı");
 await B.fill("#vkCode",code.toLowerCase());await B.click('[data-vk="join"]');await B.waitForTimeout(1200);
 await A.click('[data-vk="bot+"]');await A.waitForTimeout(500);await A.click('[data-vk="bot+"]');await A.waitForTimeout(800);
 const lob=await Promise.all([A,B].map(p=>p.evaluate(()=>[...document.querySelectorAll(".vk-pl .vk-p b")].map(x=>x.textContent).join(","))));
 ok(lob[0]===lob[1]&&lob[0].split(",").length===4&&/Bilal Kara,Ayşe Yılmaz/.test(lob[0]),"iki ekranda aynı köy: "+lob[0]);
 ok(await A.evaluate(()=>!document.querySelector('[data-vk="go"]').disabled)&&await B.evaluate(()=>!document.querySelector('[data-vk="go"]')&&/bekleniyor/.test(document.querySelector("#vkB").textContent)),"4 kişiyle kurucuda Başlat açık, katılan bekliyor");
 ok((await over(B)).length===0,"köy ekranında taşma yok");
 await A.click('[data-vk="go"]');await A.waitForTimeout(1000);
 const r1=await Promise.all([A,B].map(p=>p.evaluate(()=>({h:(document.querySelector(".vk-card h2")||{}).textContent,ph:JSON.parse(KOY._t.R().d.s).ph}))));
 const rA=await role(A,"u1"),rB=await role(B,"u2");const RN={v:"Vampir",d:"Doktor",g:"Gözcü",k:"Köylü"};
 ok(r1[0].ph==="rol"&&r1[0].h===RN[rA]&&r1[1].h===RN[rB],"herkes kendi rolünü görüyor: "+RN[rA]+" / "+RN[rB]);
 ok(await A.evaluate(()=>{const R=KOY._t.R(),s=JSON.parse(R.d.s);return s.al.map(u=>KOY._t.rDec(s.sd,u,R.d.rl[u])).sort().join("")})==="dkkv","4 kişide 1 vampir, 1 doktor, 2 köylü");
 const rA2=await role(B,"u1");ok(rA2===rA,"iki ekran rolleri aynı çözüyor");
 /* gece: iki insan seçer */
 await A.waitForFunction(()=>JSON.parse(KOY._t.R().d.s).ph==="gece",null,{timeout:5000}).catch(()=>{});await B.waitForTimeout(300);
 for(const p of [A,B]){const en=await p.evaluate(()=>[...document.querySelectorAll('#vkPl .vk-p:not(:disabled)')].map(b=>b.dataset.vk.slice(2)));if(en.length)await p.click(`#vkPl [data-vk="p:${en[0]}"]`)}
 const nb=await A.evaluate(()=>{const R=KOY._t.R(),s=JSON.parse(R.d.s),seats=R.d.seats;return{n:s.n,al:s.al.slice(),vt:null}});
 await A.waitForFunction(()=>{const s=JSON.parse(KOY._t.R().d.s);return s.ph!=="gece"},null,{timeout:8000}).catch(()=>{});
 const af=await S_(A);ok(af.s.ph==="sabah"||af.st==="over","gece bitti, sabah oldu");
 ok(af.s.al.length>=nb.al.length-1&&(!af.s.kill||(af.s.dd[af.s.kill]&&af.s.dd[af.s.kill].by==="v")),"gecede en çok bir kişi ısırıldı"+(af.s.kill?" ("+af.s.kill+")":af.s.saved?" (doktor kurtardı)":" (kimse)"));
 if(af.st!=="over"){
  const mt=await B.evaluate(()=>(document.querySelector(".vk-res")||{}).textContent||"");ok(/ısırıldı|Günaydın/.test(mt),"sabah haberi: "+mt.slice(0,60));
  /* gündüz: sohbet ve oy */
  await A.waitForFunction(()=>JSON.parse(KOY._t.R().d.s).ph==="gun",null,{timeout:5000}).catch(()=>{});await A.waitForTimeout(300);
  const al=(await S_(A)).s.al;const aAl=al.includes("u1"),bAl=al.includes("u2");
  if(aAl){await A.fill("#vkSay","Ayşe çok sessiz bence");await A.click('[data-vk="say"]');await B.waitForTimeout(900);ok(await B.evaluate(()=>/Ayşe çok sessiz bence/.test(document.querySelector("#vkLog").textContent)),"sohbet öbür ekrana geliyor")}
  if(aAl&&bAl){await A.click('#vkPl [data-vk="p:u2"]');await B.waitForTimeout(800);ok(await B.evaluate(()=>{const b=document.querySelector('#vkPl [data-vk="p:u2"]');return!!b&&!!b.querySelector(".vk-n")&&/Bilal/.test(b.textContent)}),"oy herkese görünüyor: sayaç ve oy veren adı")}
  ok(await B.evaluate(()=>!document.querySelector('#vkPl [data-vk="p:u2"]')||document.querySelector('#vkPl [data-vk="p:u2"]').disabled),"kendine oy veremiyorsun");
  /* B ayrılır: ruh olur, oyun sürer */
  await B.evaluate(()=>KOY._t.R()&&document.querySelector('[data-vk="menu"]')&&(()=>{const L=document.querySelector('[data-layer="koy"]');L._guard();document.querySelector('.dialog .danger, [data-layer="dlg"] .danger')})());
  await B.evaluate(()=>{const b=[...document.querySelectorAll("#overlay button")].find(x=>x.textContent.trim()==="Çık");if(b)b.click()});await A.waitForTimeout(1500);
  const lv=await S_(A);ok(lv.st==="over"||(!lv.s.al.includes("u2")&&lv.s.dd.u2&&lv.s.dd.u2.by===(bAl?"x":lv.s.dd.u2.by)),"ayrılan oyuncu ruh oldu, oyun sürüyor"+(bAl?"":" (zaten ruhtu)"));
  ok(await B.evaluate(()=>!KOY._t.R()&&!!document.querySelector('.vk [data-vk="make"]')),"ayrılan menüye döndü");}
 /* kurucu çıkar: köy dağılır */
 await B.evaluate(()=>{KOY.open()});await B.fill("#vkCode",code);await B.click('[data-vk="join"]');await B.waitForTimeout(800);
 await A.evaluate(()=>closeAll());await B.waitForTimeout(1200);
 ok(await A.evaluate(c=>{const d=JSON.parse(localStorage.kadraj_db||"{}");const x=d["games/vk-"+c]||Object.entries(d).find(([k])=>k.includes("vk-"+c));const doc=Array.isArray(x)?x[1]:x;return!!doc&&doc.st==="over"&&!doc.s},code),"kurucu çıkınca köy kapandı");
 /* başarım ve Neler yeni */
 ok(await A.evaluate(()=>!!ACHM.koylu&&ACH.findIndex(a=>a[0]==="koylu")<ACH.findIndex(a=>a[0]==="zirve")),"başarım Köyün kahramanı (zirveden önce)");
 ok(await A.evaluate(()=>WN_ITEMS.length===2&&WN_ITEMS.every(x=>x.v===70600)&&VER_NAMES[76]==="Palandöken"&&APP_VER==="4.33"),"Neler yeni 7.6 maddeleri, Palandöken, görünen sürüm "+await A.evaluate(()=>APP_VER));
 await A.evaluate(()=>{closeAll();ACT.wnGo(null,{r:"koy"})});await A.waitForTimeout(500);ok(await A.evaluate(()=>!!document.querySelector('.vk [data-vk="make"]')),"Neler yeni Dene düğmesi oyunu açıyor");
 ok(errors.length===0,"sayfa hatası yok "+errors.slice(0,2).join(" | "));
 console.log(pass+"/"+(pass+fail));await b.close()})();
