// 8.0.0 (ekranda 4.4): Rota fotoğrafa bakar. node t.js <genişlik>
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const W=+(process.argv[2]||390);const {b,p,errors}=await open(W,820);await p.evaluate(()=>{const g=document.getElementById("webGate");if(g)g.remove()});
 await p.evaluate(()=>{window.__bodies=[];S.adm={...(S.adm||{}),ai:{url:"https://kopru.test"}};kAI.ready=()=>true;FB={...(typeof FB==="object"&&FB||{}),auth:{currentUser:{getIdToken:async()=>"t"}}};
  window.fetch=async(u,o)=>{if(/\/quota$/.test(u))return new Response(JSON.stringify({quota:{used:1,limit:60}}),{status:200,headers:{"content-type":"application/json"}});__bodies.push(JSON.parse(o.body));
   return new Response(JSON.stringify({text:"Kırmızı bir kare görüyorum",provider:"gemini",model:"m",quota:{used:2,limit:60}}),{status:200,headers:{"content-type":"application/json"}})};
  kaiSync();openChat("u:bot:rota")});await p.waitForTimeout(600);
 ok(await p.evaluate(()=>APP_VER==="4.4"&&APP_FULL.includes("4.4")),"görünen sürüm 4.4: "+await p.evaluate(()=>APP_FULL));
 ok(await p.isVisible('#composer .cplus.rp-btn'),"Rota sohbetinde fotoğraf düğmesi görünüyor");
 await p.evaluate(()=>{window.pickImage=async()=>{const c=document.createElement("canvas");c.width=1600;c.height=800;const g=c.getContext("2d");g.fillStyle="red";g.fillRect(0,0,1600,800);const im=new Image();im.src=c.toDataURL("image/jpeg");await im.decode();return{img:im,src:null}}});
 await p.click('#composer .rp-btn');await p.waitForSelector('#rp7930 img',{timeout:3000}).catch(()=>{});
 ok(await p.isVisible('#rp7930 img'),"seçilen fotoğraf önizleniyor");
 await p.fill('#msgIn','bu ne renk');await p.click('#sendBtn');await p.waitForTimeout(2500);
 const r=await p.evaluate(()=>({n:__bodies.length,img:JSON.stringify(__bodies[0]||{}).includes('"type":"image"'),txt:JSON.stringify(__bodies[0]||{}).includes("bu ne renk"),prev:!!$("#rp7930"),
  bubs:[...document.querySelectorAll("#msgs .msg")].slice(-2).map(m=>m.textContent),im:!!document.querySelector("#msgs .msg img")}));
 ok(r.n===1&&r.img&&r.txt,"köprüye fotoğraf ve soru birlikte gitti");ok(!r.prev,"gönderince önizleme kalktı");ok(r.im,"fotoğraf sohbette görünüyor");ok(/Kırmızı/.test(r.bubs[1]||""),"Rota cevap verdi: "+r.bubs[1]);
 await p.click('#composer .rp-btn');await p.waitForSelector('#rp7930');await p.click('#rp7930 [data-rpx]');ok(!(await p.$('#rp7930')),"fotoğraf kaldırılabiliyor");
 await p.click('#composer .rp-btn');await p.waitForSelector('#rp7930');await p.click('#sendBtn');await p.waitForTimeout(2500);
 ok(await p.evaluate(()=>__bodies.length===2&&JSON.stringify(__bodies[1]).includes('"type":"image"')),"yazısız fotoğraf da gidiyor");
 await p.evaluate(()=>{S.rpImg="data:image/jpeg;base64,xx";go("feed")});await p.waitForTimeout(300);ok(await p.evaluate(()=>!S.rpImg),"sohbetten çıkınca bekleyen fotoğraf silinir");
 await p.evaluate(()=>openChat("u:bot:rota"));await p.waitForTimeout(400);ok(await p.$$eval('#composer .rp-btn',x=>x.length)===1,"düğme çoğalmıyor");
 ok(errors.length===0,"sayfa hatası yok "+errors.join(" | "));console.log(pass+"/"+(pass+fail));await b.close()})();
