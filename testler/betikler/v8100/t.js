// 8.1.0 (ekranda 4.5 Bolkar): Rota'ya sor, Ne kaçırdın?, Rota'ya sesli soru. node t.js <genişlik>
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const W=+(process.argv[2]||390);const {b,p,errors}=await open(W,820);
 await p.evaluate(async()=>{const g=document.getElementById("webGate");if(g)g.remove();window.__b=[];S.adm={...(S.adm||{}),ai:{url:"https://kopru.test"}};kAI.ready=()=>true;FB={...(typeof FB==="object"&&FB||{}),auth:{currentUser:{getIdToken:async()=>"t"}}};
  window.fetch=async(u,o)=>{const bd=o&&o.body?JSON.parse(o.body):{};__b.push([u,bd]);const J=x=>new Response(JSON.stringify(x),{status:200,headers:{"content-type":"application/json"}});
   if(/\/stt$/.test(u))return J({text:"Türkiye'nin başkenti neresi"});if(/\/quota$/.test(u))return J({quota:{used:1,limit:60}});
   const t=JSON.stringify(bd);return J({text:/3 kısa/.test(t)?"1. Tamam görüşürüz\n2. Olur, saat kaçta?\n3. Yarın konuşuruz":/kaçırdığım/.test(t)?"- Ayşe yarın görüşmeyi önerdi.\n- Matematik ödevi soruldu.":/İngilizce/.test(t)?"See you tomorrow":"Yarın buluşalım diyor.",quota:{used:2,limit:60}})};
  const T=Date.now(),c=cidFor("u1","u2");await DB.update("chats/"+c,{reads:{u1:T-1e5}});for(let i=0;i<7;i++)await DB.set(`chats/${c}/msgs/n${i}`,{from:"u2",at:T-9e4+i*1000,text:"yeni mesaj "+i+(i===3?" matematik ödevi ne":"")})});
 ok(await p.evaluate(()=>APP_VER==="4.5"&&APP_NAME==="Bolkar"),"görünen sürüm 4.5 Bolkar");
 await p.evaluate(()=>openChat("u:u2"));await p.waitForTimeout(900);
 ok(await p.isVisible('#k81Sum .k81-sb'),"çok okunmamışta Rota özetlesin hapı");
 ok(/8 yeni mesaj/.test(await p.textContent('#k81Sum').catch(()=>"")),"hap okunmamış sayısını yazıyor: "+await p.textContent('#k81Sum').catch(()=>""));
 await p.click('#k81Sum .k81-sb');await p.waitForSelector('#overlay [data-layer="k81"] .k81-ans',{timeout:5000}).catch(()=>{});
 ok(/Ayşe yarın/.test(await p.textContent('#overlay [data-layer="k81"]').catch(()=>"")),"özet penceresi");
 ok(await p.evaluate(()=>{const x=__b.filter(a=>/\/ask$/.test(a[0])).pop();const t=JSON.stringify(x&&x[1]);return /yeni mesaj 6/.test(t)&&/matematik/.test(t)&&!/selam! naber/.test(t)}),"Rota'ya yalnızca okunmamışlar gitti");
 await p.evaluate(()=>closeLayer("k81"));await p.waitForTimeout(300);
 await p.evaluate(()=>renderMsgs());await p.waitForTimeout(200);ok(await p.$$eval('#k81Sum',x=>x.length)===1,"hap yeniden çizimde tek");
 await p.click('#k81Sum [data-k81x]');ok(!(await p.$('#k81Sum')),"hap kapatılabiliyor");
 await p.evaluate(()=>renderMsgs());await p.waitForTimeout(200);ok(!(await p.$('#k81Sum')),"kapatılan hap geri gelmiyor");
 // Rota'ya sor
 await p.evaluate(()=>msgMenu("m7"));await p.waitForTimeout(400);
 ok(await p.$('#overlay [data-layer="menu"] #mmK81'),"mesaj menüsünde Rota'ya sor");
 ok(await p.evaluate(()=>{const l=$('#overlay [data-layer="menu"]');const a=[...l.querySelectorAll(".opt")];return a.indexOf(l.querySelector("#mmK81"))<a.indexOf(l.querySelector('.opt[data-act="close"]'))}),"Vazgeç'ten önce");
 await p.click('#mmK81');await p.waitForTimeout(400);ok(await p.$$eval('#overlay [data-layer="rotaask"] [data-k81k]',x=>x.length)===3,"Açıkla / Çevir / Yanıt öner");
 await p.click('[data-k81k="explain"]');await p.waitForSelector('#overlay [data-layer="k81"] .k81-ans',{timeout:5000}).catch(()=>{});
 ok(/buluşalım/.test(await p.textContent('#overlay [data-layer="k81"]').catch(()=>"")),"açıklama geldi");
 await p.evaluate(()=>closeLayer("k81"));await p.waitForTimeout(300);
 await p.evaluate(()=>{msgMenu("m7")});await p.waitForTimeout(300);await p.click('#mmK81');await p.waitForTimeout(300);await p.click('[data-k81k="tr"]');await p.waitForSelector('#overlay [data-layer="k81"] .k81-ans',{timeout:5000}).catch(()=>{});
 ok(/See you tomorrow/.test(await p.textContent('#overlay [data-layer="k81"]').catch(()=>"")),"Türkçe mesaj İngilizceye çevrildi");
 await p.evaluate(()=>closeLayer("k81"));await p.waitForTimeout(300);
 await p.evaluate(()=>{msgMenu("m7")});await p.waitForTimeout(300);await p.click('#mmK81');await p.waitForTimeout(300);await p.click('[data-k81k="reply"]');await p.waitForSelector('.k81-chip',{timeout:5000}).catch(()=>{});
 ok(await p.$$eval('.k81-chip',x=>x.length)===3,"üç yanıt önerisi (numarasız)");ok((await p.textContent('.k81-chip'))==="Tamam görüşürüz","numara temizlendi");
 await p.click('.k81-chip >> nth=1');await p.waitForTimeout(300);ok(await p.inputValue('#msgIn')==="Olur, saat kaçta?"&&!(await p.$('#overlay [data-layer="k81"]')),"öneri yazma kutusuna geldi");
 await p.fill('#msgIn','');
 // köprü yokken yok
 await p.evaluate(()=>{kAI.ready=()=>false;closeAll();msgMenu("m7")});await p.waitForTimeout(300);ok(!(await p.$('#mmK81')),"köprü yokken Rota'ya sor yok");
 await p.evaluate(()=>{closeAll();kAI.ready=()=>true});
 // sesli soru
 await p.addInitScript(()=>{});await p.evaluate(()=>{Object.defineProperty(navigator,"mediaDevices",{configurable:true,value:{getUserMedia:async()=>{const ac=new AudioContext();const o=ac.createOscillator();const d=ac.createMediaStreamDestination();o.connect(d);o.start();return d.stream}}});openChat("u:bot:rota")});await p.waitForTimeout(700);
 ok(await p.isVisible('#composer .k81-mic'),"Rota sohbetinde mikrofon");ok(await p.$$eval('#composer .k81-mic',x=>x.length)===1,"tek mikrofon");
 await p.click('#composer .k81-mic');await p.waitForTimeout(1500);ok(await p.evaluate(()=>$("#composer .k81-mic").classList.contains("on")),"kayıt sürüyor");
 await p.click('#composer .k81-mic');await p.waitForTimeout(2500);
 ok(await p.evaluate(()=>__b.some(a=>/\/stt$/.test(a[0])&&/^data:audio/.test(a[1].audio||""))),"ses köprüye gitti");
 ok(await p.evaluate(()=>[...document.querySelectorAll("#msgs .msg")].some(m=>/başkenti/.test(m.textContent))),"yazıya dönen soru Rota'ya gönderildi");
 ok(await p.evaluate(()=>!$("#composer .k81-mic").classList.contains("on")),"kayıt bitti");
 await p.evaluate(()=>openChat("u:u2"));await p.waitForTimeout(500);ok(!(await p.$('#composer .k81-mic')),"insan sohbetinde Rota mikrofonu yok");
 ok(errors.length===0,"sayfa hatası yok "+errors.join(" | "));console.log(pass+"/"+(pass+fail));await b.close()})();
