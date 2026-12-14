// 7.8.0 Vampir Köylü: Avcı ve Muhtar. Rol dağıtımı, karıştırma, avcının son oku (gece ve sürgün), muhtarın çift oyu, menü/kurallar, taşma.
const {open}=require('../m70/lib');const W=+process.argv[2]||390;
(async()=>{const {b,p,errors}=await open(W,820);const R=[];const ok=(c,m)=>R.push((c?"OK   ":"FAIL ")+m);
 await p.evaluate(()=>{closeAll();gmHub()});await p.waitForTimeout(300);await p.click('[data-gm="vk"]');
 await p.waitForFunction(()=>window.KOY&&document.querySelector('.vk [data-vk="solo"]'),null,{timeout:8000});
 ok(await p.evaluate(()=>document.querySelectorAll(".vk-roles>div").length===6&&/Avcı/.test(document.querySelector(".vk-roles").textContent)&&/Muhtar/.test(document.querySelector(".vk-roles").textContent)),"menüde 6 rol (Avcı, Muhtar)");
 const ov=await p.evaluate(()=>[...document.querySelectorAll("#overlay .vk *")].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)}).length);ok(ov===0,"menüde taşma yok");
 const dv=await p.evaluate(()=>{const t=KOY._t,o={};for(let n=4;n<=10;n++){const a=t.deal(n);o[n]={n:a.length,v:a.filter(x=>x==="v").length,a:a.filter(x=>x==="a").length,m:a.filter(x=>x==="m").length}}
  let rt=true;for(const r of "vdgkam")for(const u of ["u1","u2","bot:3"])if(t.rDec("sd1",u,t.rEnc("sd1",u,r))!==r)rt=false;return{o,rt}});
 ok(dv.rt,"6 rolün hepsi karıştırılıp doğru çözülüyor");
 ok(Object.values(dv.o).every((x,i)=>x.n===i+4)&&dv.o[5].a===0&&dv.o[6].a===1&&dv.o[7].m===0&&dv.o[8].m===1&&dv.o[10].v===3&&dv.o[10].a===1,"Avcı 6+, Muhtar 8+ kişide; vampir sayısı aynı");
 await p.evaluate(()=>KOY._t.set({TR:300,TN:600000,TM:600000,TD:600000,TX:600000}));await p.click('[data-vk="solo"]');
 await p.waitForFunction(()=>{const R=KOY._t.R();return R&&R.d&&JSON.parse(R.d.s||"{}").ph==="gece"},null,{timeout:5000});
 /* rolleri elle koy: u1 avcı, bot:0 vampir */
 const setRoles=m=>p.evaluate(m=>{const R=KOY._t.R(),s=JSON.parse(R.d.s);for(const [u,r] of Object.entries(m))R.d.rl[u]=KOY._t.rEnc(s.sd,u,r)},m);
 await setRoles({u1:"a","bot:0":"v","bot:1":"k","bot:2":"d","bot:3":"g","bot:4":"k"});
 const night1=await p.evaluate(()=>{const t=KOY._t,R=t.R(),s=JSON.parse(R.d.s),se=R.d.seats,i=u=>se.indexOf(u);R.d.ac={};
  R.d.ac.u1={g:s.g,n:s.n,t:t.aEnc(s.sd,"u1",s.n,i("bot:1"))};R.d.ac["bot:0"]={g:s.g,n:s.n,t:t.aEnc(s.sd,"bot:0",s.n,i("u1"))};
  t.endNight(s.g,s.n);const x=JSON.parse(R.d.s);return{ph:x.ph,kill:x.kill,ak:x.ak,al:x.al,by:(x.dd["bot:1"]||{}).by}});
 ok(night1.kill==="u1"&&night1.ak==="bot:1"&&night1.by==="a"&&!night1.al.includes("bot:1"),"gece ısırılan avcı nişanlısını götürdü");
 await p.waitForTimeout(300);ok(await p.evaluate(()=>/Avcının son oku/.test(document.querySelector("#overlay .vk").textContent)),"sabah ekranında 'Avcının son oku'");
 /* yeni oyun: avcı sürgün edilir */
 await p.evaluate(()=>{closeAll()});await p.evaluate(()=>{gmHub()});await p.waitForTimeout(200);await p.click('[data-gm="vk"]');await p.waitForSelector('.vk [data-vk="solo"]');await p.click('[data-vk="solo"]');
 await p.waitForFunction(()=>{const R=KOY._t.R();return R&&R.d&&JSON.parse(R.d.s||"{}").ph==="gece"},null,{timeout:5000});
 await setRoles({u1:"m","bot:0":"v","bot:1":"a","bot:2":"d","bot:3":"g","bot:4":"k"});
 const day=await p.evaluate(()=>{const t=KOY._t,R=t.R();let s=JSON.parse(R.d.s);const se=R.d.seats,i=u=>se.indexOf(u);R.d.ac={};
  R.d.ac["bot:1"]={g:s.g,n:s.n,t:t.aEnc(s.sd,"bot:1",s.n,i("bot:4"))};t.endNight(s.g,s.n);s=JSON.parse(R.d.s);const hm=s.hm;
  s.ph="gun";R.d.s=JSON.stringify(s);R.d.oy={u1:{g:s.g,d:s.n,t:"bot:1"},"bot:0":{g:s.g,d:s.n,t:"bot:3"},"bot:2":{g:s.g,d:s.n,t:"bot:3"}};
  const vc=t.voteCount(R.d,s);t.endDay(s.g,s.n);const x=JSON.parse(R.d.s);return{hm,vc,ex:x.ex,ak:x.ak,al:x.al}});
 ok(day.vc["bot:1"]===2&&day.vc["bot:3"]===2,"Muhtar'ın oyu iki sayılıyor");
 ok(day.ex===null,"2-2 eşitlikte kimse sürgün edilmiyor");
 const day2=await p.evaluate(()=>{const t=KOY._t,R=t.R();let s=JSON.parse(R.d.s);s.ph="gun";s.n=s.n+1;R.d.s=JSON.stringify(s);
  R.d.oy={u1:{g:s.g,d:s.n,t:"bot:1"},"bot:0":{g:s.g,d:s.n,t:"bot:3"}};t.endDay(s.g,s.n);const x=JSON.parse(R.d.s);return{ex:x.ex,ak:x.ak,al:x.al,hm:x.hm}});
 ok(day2.ex==="bot:1"&&day2.ak==="bot:4"&&!day2.al.includes("bot:4"),"sürgün edilen avcı nişanlısını götürdü");
 await p.waitForTimeout(300);ok(await p.evaluate(()=>/Avcının son oku/.test(document.querySelector("#overlay .vk").textContent)),"sürgün ekranında 'Avcının son oku'");
 ok(errors.length===0,"sayfa hatası yok "+errors.join(" | "));console.log(R.join("\n"));console.log(R.filter(x=>x.startsWith("OK")).length+"/"+R.length);await b.close()})();
