/* 7.5.0 testi: node t.js <genişlik>. Pusula, sohbet penceresi, Rota başlığında soru hakkı, giriş ekranı, Clawd yok. */
const {open}=require('../m70/lib.js');const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const W=+process.argv[2]||390;let ok=0,bad=0;const chk=(c,n,x)=>{if(c){ok++;console.log("OK  ",n)}else{bad++;console.log("FAIL",n,x===undefined?"":JSON.stringify(x))}};
(async()=>{
 /* 1) giriş ekranı kaymaz */
 {const HTML='/home/user/kadrajapp/index.html',BASE='http://kadraj.test/';for(const [w,h] of [[W,844],[W,640]]){const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:w,height:h},hasTouch:true})).newPage();
  await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(BASE)){const q=decodeURIComponent(new URL(u).pathname);const f=q==='/'?HTML:path.join(path.dirname(HTML),q);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f)});return r.fulfill({status:404,body:''})}return r.abort()});
  await p.goto(BASE+'index.html');await p.waitForTimeout(2500);await p.evaluate(()=>fbWelcome());await p.waitForTimeout(1000);
  const r=await p.evaluate(()=>{const m=document.getElementById("main");return{s:m.scrollHeight,c:m.clientHeight,btn:!!document.getElementById("wReg")&&document.getElementById("wReg").getBoundingClientRect().bottom<=innerHeight}});
  chk(r.s<=r.c&&r.btn,`karşılama ekranı ${w}x${h} kaymıyor, düğmeler görünür`,r);await b.close()}}
 const {b,p,errors}=await open(W,844);
 const reqs=[];p.on('request',r=>reqs.push(r.url()));
 /* 2) Clawd yok */
 await p.waitForTimeout(3200);
 chk(await p.evaluate(()=>typeof window.CLAWD==="undefined"&&!document.querySelector(".cwr-w,.cwd"))&&!reqs.some(u=>/clawd\.js/.test(u)),"Clawd maskotu yüklenmiyor");
 await p.evaluate(()=>tab("settings"));await p.waitForTimeout(500);chk(await p.evaluate(()=>!document.querySelector("[data-cw2]")),"Ayarlar'da Clawd anahtarı yok");
 /* 3) Rota başlığında soru hakkı */
 const hd=await p.evaluate(async()=>{kAI.ready=()=>true;rqSet({used:12,limit:60});openChat("u:bot:rota");await new Promise(r=>setTimeout(r,500));
  const d=document.querySelector("#top .chat-head .t div:last-child");const a=d&&d.textContent;rqSet({used:57,limit:60});const b=d&&document.querySelector("#top .chat-head .t div:last-child");
  const c=b&&b.textContent,lc=b&&b.classList.contains("low");rqSet({used:60,limit:60});const e=document.querySelector("#top .chat-head .t div:last-child");
  return{a,c,lc,e:e&&e.textContent,none:e&&e.classList.contains("none"),old:!!document.querySelector("#main .rq7406"),fit:e&&e.scrollWidth<=e.clientWidth+1}});
 chk(hd.a==="Bugün 48 / 60 soru hakkın"&&!hd.old,"soru hakkı başlıkta, yazma kutusunun üstünde değil",hd);
 chk(hd.lc&&/Bugün 3/.test(hd.c),"5 ve altında turuncu",hd);chk(hd.none&&/doldu/.test(hd.e),"bitince kırmızı ve doldu yazar",hd);
 /* 4) sohbet penceresi */
 await p.evaluate(async()=>{const c=cidFor("u1","u2");const T=Date.now();for(let i=0;i<200;i++)await DB.set(`chats/${c}/msgs/w${i}`,{from:i%3?"u2":"u1",at:T-5e6+i*1000,text:"eski mesaj "+i,...(i===190?{reply:{mid:"w5",from:"u2",text:"eski mesaj 5"}}:{})});openChat("u:u2")});
 await p.waitForTimeout(1500);
 const w1=await p.evaluate(()=>({rows:document.querySelectorAll("#msgs .mrow").length,old:!!document.querySelector("#msgs .k75-old"),hero:!!document.querySelector("#msgs .hero"),w5:!!document.getElementById("m-w5")}));
 chk(w1.rows<=70&&w1.old&&!w1.hero&&!w1.w5,"200+ mesajda yalnızca son 60 çizilir, Daha eski mesajlar düğmesi var",w1);
 const w2=await p.evaluate(async()=>{const box=document.getElementById("msgs");box.scrollTop=400;await new Promise(r=>setTimeout(r,300));const ref=[...box.querySelectorAll(".mrow")].find(r=>r.getBoundingClientRect().top>box.getBoundingClientRect().top);const y0=ref.getBoundingClientRect().top;
  document.querySelector("#msgs .k75-old").click();await new Promise(r=>setTimeout(r,400));return{rows:box.querySelectorAll(".mrow").length,dy:Math.round(ref.getBoundingClientRect().top-y0),conn:ref.isConnected}});
 chk(w2.rows>=110&&w2.conn&&Math.abs(w2.dy)<=2,"Daha eski mesajlar 60 daha getirir, okunan yer kaymaz",w2);
 const w3=await p.evaluate(async()=>{S.mw.from=null;renderMsgs();await new Promise(r=>setTimeout(r,200));const had=!!document.getElementById("m-w5");const q=document.querySelector('#m-w190 .quote,[data-k="w190"] .quote');if(!q)return{had,q:false};q.click();await new Promise(r=>setTimeout(r,500));const e=document.getElementById("m-w5"),bx=document.getElementById("msgs");const br=bx.getBoundingClientRect(),er=e?e.getBoundingClientRect():{top:-1,bottom:1e9};return{had,q:true,w5:!!e,vis:er.top>=br.top&&er.bottom<=br.bottom}});
 chk(!w3.had&&w3.q&&w3.w5&&w3.vis,"yanıt alıntısına dokununca eski mesaj çizilir ve ekrana gelir",w3);
 const w4=await p.evaluate(async()=>{const box=document.getElementById("msgs");box.scrollTop=box.scrollHeight;await new Promise(r=>setTimeout(r,300));const keep=document.getElementById("m-w199");const c=cidFor("u1","u2");await DB.set(`chats/${c}/msgs/zz1`,{from:"u2",at:Date.now(),text:"yeni geldi"});await new Promise(r=>setTimeout(r,1600));
  return{same:keep===document.getElementById("m-w199")&&keep.isConnected,nw:!!document.getElementById("m-zz1"),bottom:box.scrollHeight-box.scrollTop-box.clientHeight<4}});
 chk(w4.same&&w4.nw,"yeni mesajda eski balonlar yerinde kalır (yeniden kurulmaz)",w4);chk(w4.bottom,"yeni mesajda en altta kalır",w4);
 /* 5) Pusula: kurucu değilken açılmaz */
 await p.evaluate(()=>{tab("feed")});await p.waitForTimeout(300);
 chk(await p.evaluate(async()=>{ACT.pusula();await new Promise(r=>setTimeout(r,600));return!document.querySelector('#overlay [data-layer="pusula"]')}),"kurucu değilken Pusula açılmaz");
 await p.evaluate(async()=>{const pr={...S.profiles.u1,username:K51_OWNER};await DB.set("profiles/u1",pr);S.profiles={...S.profiles,u1:pr};tab("settings")});await p.waitForTimeout(700);
 chk(await p.evaluate(()=>!!document.querySelector('#k724S [data-act="pusula"]')),"Ayarlar'da Pusula satırı (kurucu)");
 await p.evaluate(()=>tab("profile"));await p.waitForTimeout(600);chk(await p.evaluate(()=>!!document.querySelector('.prof .btns [data-act="pusula"]')),"profilde Pusula düğmesi");
 await p.evaluate(()=>{kAI.ready=()=>false;ACT.pusula()});await p.waitForTimeout(1500);
 chk(await p.evaluate(()=>!!document.querySelector('#overlay [data-layer="pusula"] .pu-hi')),"Pusula açılır, karşılama yazısı");
 const send=async t=>{await p.fill('#puIn',t);await p.click('.pu-go');await p.waitForTimeout(700)};
 await send("ayse'yi 1 gün sustur");
 chk(await p.evaluate(()=>{const c=[...document.querySelectorAll(".pu-card b")].pop();return c&&/@ayse/.test(c.textContent)&&/1 gün sustur/.test(c.textContent)}),"köprü yokken yerel komut: sustur kartı");
 chk(await p.evaluate(()=>!(S.adm&&S.adm.mute&&S.adm.mute.list&&S.adm.mute.list.u2&&S.adm.mute.list.u2.until>Date.now())),"Yap'a basmadan işlem yapılmaz");
 await p.click('[data-puy]');await p.waitForTimeout(1200);
 const mu=await p.evaluate(()=>({m:!!(S.adm&&S.adm.mute&&S.adm.mute.list&&S.adm.mute.list.u2&&S.adm.mute.list.u2.until>Date.now()),st:(document.querySelector(".pu-st.ok")||{}).textContent||"",adm:S.admin}));
 chk(mu.m&&/susturuldu/.test(mu.st),"Yap: kişi susturuldu",mu);
 await send("can hesabını sil");
 chk(await p.evaluate(()=>{const c=[...document.querySelectorAll(".pu-card")].pop();return c&&c.classList.contains("dg")&&/@can hesabını kapat ve sil/.test(c.textContent)&&!!c.querySelector(".pu-red")}),"hesap silme kartı kırmızı onaylı");
 await p.click('[data-pun]');await p.waitForTimeout(500);
 chk(await p.evaluate(()=>!!S.profiles.u3&&/Vazgeçildi/.test([...document.querySelectorAll(".pu-card")].pop().textContent)),"Vazgeç: hesap silinmez");
 await send("mert hesabını sil");await p.click('[data-puy]');await p.waitForTimeout(2000);
 chk(await p.evaluate(()=>!S.profiles.u5&&!!(admBan().u5&&admBan().u5.at)),"Yap: hesap kapatıldı ve silindi");
 await send(K51_FIX="bilolotr hesabını sil");
 chk(await p.evaluate(()=>!document.querySelectorAll(".pu-card .pu-bt").length&&/Kendi hesabına/.test(document.querySelector(".pu-log").textContent)),"kendi hesabını silmeye izin vermez");
 /* yapay zekâ yolu: köprü JSON önerir */
 await p.evaluate(()=>{kAI.ready=()=>true;window.__rotaAsk=0;kAI.ask=async()=>{window.__rotaAsk++;return{text:"{}"}};kAI.pusula=async o=>{window.__puSys=o.system;LS.set("kadraj_puq_"+S.uid,{d:rqDay(),used:7,limit:200});return{provider:"gemini",model:"gemini-flash-latest",text:'Tamam! {"say":"Duyuruyu hazırladım, onaylarsan yayınlarım.","do":[{"a":"duyuru","metin":"Yarın 10:00 bakım var"},{"a":"sustur","u":"bilinmeyenkisi"}]}'}}});
 await send("yarın bakım olacak diye duyuru yap");
 const ai=await p.evaluate(()=>({say:/Duyuruyu hazırladım/.test(document.querySelector(".pu-log").textContent),card:/Yarın 10:00 bakım var/.test([...document.querySelectorAll(".pu-card b")].pop().textContent),
  nf:/bulamadım/.test(document.querySelector(".pu-log").textContent),ctx:/@ayse/.test(window.__puSys)&&!/@/.test("")&&/Kullanıcılar:/.test(window.__puSys),mail:/@[a-z0-9.]+\.(com|net)/i.test(window.__puSys)}));
 chk(ai.say&&ai.card,"yapay zekâ önerisi kart olur",ai);
 chk(await p.evaluate(()=>window.__rotaAsk===0&&/Gemini · bugün 7 \/ 200 soru/.test(document.getElementById("puSub").textContent)),"Pusula kendi kapısını kullanır (Rota'nın hakkı değil), başlıkta kendi hakkı");chk(ai.nf,"bilinmeyen kişi için kart yerine açıklama",ai);chk(ai.ctx&&!ai.mail,"modele kullanıcı adları gider, e-posta gitmez",ai);
 await p.click('[data-puy]');await p.waitForTimeout(1200);chk(await p.evaluate(()=>!!(S.adm&&S.adm.duyuru&&S.adm.duyuru.text==="Yarın 10:00 bakım var")),"Yap: duyuru yayında");
 await p.evaluate(()=>{kAI.pusula=async()=>{throw new Error("ağ")}});await send("duyuruyu kaldır");
 chk(await p.evaluate(()=>/Duyuruyu kaldır/.test([...document.querySelectorAll(".pu-card b")].pop().textContent)&&!!document.querySelector(".pu-src")),"köprü hata verirse yerel çözücü devreye girer");
 const keep=await p.evaluate(async()=>{closeLayer("pusula");await new Promise(r=>setTimeout(r,500));ACT.pusula();await new Promise(r=>setTimeout(r,700));return document.querySelectorAll('#overlay [data-layer="pusula"] .pu-m').length});
 chk(keep>=10,"geçmiş kapatıp açınca kalır",keep);
 const fit=await p.evaluate(()=>{const l=document.querySelector('#overlay [data-layer="pusula"] .sheet');const r=l.getBoundingClientRect();const f=document.querySelector(".pu-f").getBoundingClientRect();return{w:document.documentElement.scrollWidth<=innerWidth,f:f.bottom<=innerHeight+1,r:r.right<=innerWidth+1}});
 chk(fit.w&&fit.f&&fit.r,"Pusula ekrana sığar",fit);
 await p.screenshot({path:`/tmp/claude-0/s/213978481960/scratchpad/pu-${W}.png`});
 /* Yönetici › Pusula: anahtar kutusu, kaydetme isteği slot:pusula */
 const adm=await p.evaluate(async()=>{closeAll();S.admin=true;FB={auth:{currentUser:{getIdToken:async()=>"t"}}};kAI.pusula=async()=>({provider:"gemini",model:"gemini-flash-latest",text:"OK"});kAI.url=()=>"https://kopru.test";window.__cfg=[];window.fetch=async(u,o)=>{if(/\/health$/.test(u))return new Response(JSON.stringify({ok:true,pusula:false}),{status:200});if(/ai-config\/gemini/.test(u)){window.__cfg.push(JSON.parse(o.body));return new Response("{\"ok\":true}",{status:200})}return new Response("{}",{status:404})};
  go("admin");await new Promise(r=>setTimeout(r,600));try{admAccGo("pusula")}catch(e){}await new Promise(r=>setTimeout(r,600));const k=document.getElementById("puGK");if(!k)return{box:false};
  const st=document.getElementById("puGM").textContent;k.value="AIzaSyTEST-pusula-anahtari-1234567890";document.getElementById("puGS").click();await new Promise(r=>setTimeout(r,800));
  return{box:true,st,cfg:window.__cfg[0],msg:document.getElementById("puGM").textContent,cleared:k.value===""}});
 chk(adm.box&&/anahtarı yok/.test(adm.st),"Yönetici › Pusula'da anahtar kutusu ve durum",adm);
 chk(adm.cfg&&adm.cfg.slot==="pusula"&&adm.cfg.apiKey.startsWith("AIza")&&adm.cleared,"anahtar Pusula yuvasına kaydedilir, kutu boşalır",adm);
 chk(/Sınama başarılı/.test(adm.msg||""),"kaydettikten sonra sınar",adm);
 chk(errors.length===0,"sayfa hatası yok",errors);
 console.log(`\n${ok}/${ok+bad}`);await b.close();process.exit(bad?1:0)})();
