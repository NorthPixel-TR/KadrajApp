// 8.2.0 (ekranda 4.6 Aladağlar): hikâyede Kaydırıcı, Sıra sende, soru yanıtını hikâyende paylaş. node t.js <genişlik>
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const W=+(process.argv[2]||390);const {b,p,errors}=await open(W,820);
 await p.evaluate(()=>{const g=document.getElementById("webGate");if(g)g.remove();window.__cv=()=>{const c=document.createElement("canvas");c.width=720;c.height=1280;const x=c.getContext("2d");x.fillStyle="#3a6";x.fillRect(0,0,720,1280);return c}});
 ok(await p.evaluate(()=>APP_VER==="4.6"&&APP_NAME==="Aladağlar"),"görünen sürüm 4.6 Aladağlar");
 // oluştur: çıkartmalar
 await p.evaluate(()=>{S.cmp={kind:"story",filter:0,ar:"1/1",slides:[],fx:"zoom",music:"lofi",text:"",bg:0,options:["",""],mode:"slides",img:__cv(),src:null};drawComposer()});await p.waitForTimeout(400);
 await p.click('#cStk');await p.waitForTimeout(300);
 ok(await p.$('[data-layer="stadd"] [data-stt="sld"]')&&await p.$('[data-layer="stadd"] [data-stt="ay"]'),"Çıkartma ekle'de Kaydırıcı ve Sıra sende");
 await p.click('[data-stt="sld"]');await p.waitForTimeout(300);await p.fill('#st82Q','Bu şarkı ne kadar güzel?');await p.click('.st82-ics [data-ic="star"]');await p.click('#st82F button[type=submit]');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>{const k=S.cmp.st.find(k=>k.t==="sld");return k&&k.ic==="star"&&k.q==="Bu şarkı ne kadar güzel?"}),"kaydırıcı eklendi (simge yıldız)");
 await p.click('#cStk');await p.waitForTimeout(300);await p.click('[data-stt="sld"]');await p.waitForTimeout(300);ok(!(await p.$('[data-layer="st82"]')),"ikinci kaydırıcı eklenmiyor");
 await p.click('#cStk');await p.waitForTimeout(300);await p.click('[data-stt="ay"]');await p.waitForTimeout(300);await p.click('#st82F button[type=submit]');await p.waitForTimeout(200);ok(await p.$('[data-layer="st82"]'),"Sıra sende boş soruyla kapanmıyor");
 await p.fill('#st82Q','Bugün ne dinliyorsun?');await p.click('#st82F button[type=submit]');await p.waitForTimeout(300);
 const doc=await p.evaluate(()=>{const cv=document.createElement("canvas");cv.width=720;cv.height=1280;const o=stDoc(S.cmp,cv);return o.st});
 ok(doc&&doc.find(k=>k.t==="sld"&&k.ic==="star")&&doc.find(k=>k.t==="ay"&&k.q==="Bugün ne dinliyorsun?"&&!k.r),"belgeye kaydırıcı ve Sıra sende yazılıyor: "+JSON.stringify(doc));
 ok(await p.evaluate(()=>{const cv=$("#cCv");const x=cv.getContext("2d");const d=x.getImageData(360,980,1,1).data;return d[0]>200&&d[1]>200&&d[2]>200}),"önizlemede kart çiziliyor");
 await p.evaluate(()=>closeAll());await p.waitForTimeout(300);
 // izleyici: u2'nin hikâyesi
 await p.evaluate(async()=>{const T=Date.now();const img=__cv().toDataURL("image/jpeg",.5);
  await DB.set("stories/s1",{uid:"u2",at:T-6e4,img,st:[{t:"sld",q:"Bu şarkı ne kadar güzel?",ic:"star",x:.5,y:.3},{t:"ay",q:"Bugün ne dinliyorsun?",x:.5,y:.72}]});
  await DB.set("stories/s2",{uid:"u3",at:T-3e4,img,st:[{t:"ay",q:"Bugün ne dinliyorsun?",r:"s1",x:.5,y:.6}]});
  await DB.set("stories/s3",{uid:"u1",at:T-2e4,img,st:[{t:"sld",q:"Benim hikâye?",ic:"heart",x:.5,y:.4}],sv:{u2:80,u3:40,u4:"x"}})});
 await p.waitForTimeout(800);
 await p.evaluate(()=>openStories("u2"));await p.waitForTimeout(900);
 ok(await p.isVisible('.stk-sld')&&await p.isVisible('.stk-ay'),"izleyicide kaydırıcı ve Sıra sende görünüyor");
 ok(/2 kişi katıldı/.test(await p.textContent('.stk-ay').catch(()=>"")),"Sıra sende katılan sayısı: "+await p.textContent('.stk-ay').catch(()=>""));
 const r=await p.$eval('.stk-sld .sld-t',e=>{const b=e.getBoundingClientRect();return{x:b.left,y:b.top+b.height/2,w:b.width}});
 await p.mouse.move(r.x+2,r.y);await p.mouse.down();await p.mouse.move(r.x+r.w*.5,r.y,{steps:4});await p.mouse.move(r.x+r.w*.75,r.y,{steps:4});await p.mouse.up();await p.waitForTimeout(400);
 const v=await p.evaluate(()=>S.stories.s1&&S.stories.s1.sv&&S.stories.s1.sv.u1);ok(v>=70&&v<=80,"kaydırıp bırakınca oy yazıldı: "+v);
 ok(await p.evaluate(async()=>{const d=await DB.get("stories/s1");return d&&d.sv&&d.sv.u1>=70}),"veritabanına yazıldı");
 ok(await p.isVisible('.stk-sld.res .sld-avg'),"oydan sonra ortalama işareti");
 await p.mouse.move(r.x+2,r.y);await p.mouse.down();await p.mouse.move(r.x+10,r.y);await p.mouse.up();await p.waitForTimeout(300);
 ok(await p.evaluate(v=>S.stories.s1.sv.u1===v,v),"ikinci kez oy değişmiyor");
 ok(await p.evaluate(()=>!!$('#overlay [data-layer="story"]')),"kaydırırken hikâye kapanmadı");
 // katılanlar listesi
 await p.click('.stk-ay [data-ayp]');await p.waitForTimeout(300);ok(await p.$$eval('[data-layer="ayppl"] [data-ayu]',x=>x.length)===2,"katılanlar penceresi iki kişi");
 await p.evaluate(()=>closeLayer("ayppl"));await p.waitForTimeout(200);
 // katıl
 await p.evaluate(()=>{pickImage=async()=>({img:__cv(),src:null})});await p.click('.stk-ay [data-ayj]');await p.waitForTimeout(700);
 ok(await p.evaluate(()=>S.cmp&&S.cmp.kind==="story"&&S.cmp.st&&S.cmp.st[0].t==="ay"&&S.cmp.st[0].r==="s1"&&S.cmp.st[0].q==="Bugün ne dinliyorsun?"),"Katıl: oluştur ekranı zincir çıkartmasıyla açıldı");
 ok(await p.evaluate(()=>{const cv=document.createElement("canvas");cv.width=720;cv.height=1280;const o=stDoc(S.cmp,cv);return o.st&&o.st[0].r==="s1"}),"katılımda zincir kimliği belgeye gidiyor");
 await p.evaluate(()=>closeAll());await p.waitForTimeout(300);
 // u3'ün katılım hikâyesinde Katıl var, sayı aynı
 await p.evaluate(()=>openStories("u3"));await p.waitForTimeout(800);ok(/2 kişi katıldı/.test(await p.textContent('.stk-ay').catch(()=>""))&&await p.$('.stk-ay [data-ayj]'),"katılımcının hikâyesinde de zincir sayısı ve Katıl");
 await p.evaluate(()=>closeAll());await p.waitForTimeout(300);
 // sahibi: sonuçlar
 await p.evaluate(()=>openStories("u1"));await p.waitForTimeout(800);
 ok(/2 yanıt · ortalama %60/.test(await p.textContent('.stk-sld').catch(()=>"")),"sahibi ortalamayı görüyor (bozuk değer atlandı): "+await p.textContent('.stk-sld small').catch(()=>""));
 await p.click('.stk-sld');await p.waitForTimeout(300);ok(await p.$$eval('[data-layer="stres"] .row',x=>x.length)===2,"sahibi kimin kaç verdiğini görüyor");
 await p.evaluate(()=>closeAll());await p.waitForTimeout(300);
 // soru yanıtını hikâyende paylaş
 await p.evaluate(async()=>{const c=cidFor("u1","u2");await DB.set(`chats/${c}/msgs/q1`,{from:"u2",at:Date.now(),text:"Hikâyendeki “Favori yemeğin?” sorusuna yanıt: mantı tabii ki"});openChat("u:u2")});await p.waitForTimeout(900);
 await p.evaluate(()=>msgMenu("q1"));await p.waitForTimeout(300);ok(await p.$('#overlay [data-layer="menu"] #mm82'),"yanıt mesajında Hikâyende paylaş");
 await p.click('#mm82');await p.waitForTimeout(500);ok(await p.evaluate(()=>S.cmp&&S.cmp.kind==="story"&&S.cmp.img&&S.cmp.img.width===720),"soru-yanıt kartıyla hikâye oluştur açıldı");
 await p.evaluate(()=>{closeAll();msgMenu("m7")});await p.waitForTimeout(300);ok(!(await p.$('#mm82')),"sıradan mesajda Hikâyende paylaş yok");
 await p.evaluate(()=>closeAll());
 ok(!errors.length,"sayfa hatası yok "+errors.join(" | "));
 console.log(`${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0)})();
