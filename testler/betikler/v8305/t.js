// 8.3.5 (ekranda 4.7.5): Rota ısı göstergesi. node t.js <genişlik>
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const W=+(process.argv[2]||390);const {b,p,errors}=await open(W,820);
 await p.evaluate(()=>{const g=document.getElementById("webGate");if(g)g.remove();kAI.ready=()=>true;kAI.url=()=>"https://x.test";
  kAI.ask=async()=>({text:"selam",provider:"groq",quota:{used:3,limit:60}});LS.set("kadraj_rq_"+S.uid,{d:rqDay(),used:2,limit:60});LS.del("kadraj_heat_"+S.uid);openChat("u:bot:rota")});
 await p.waitForTimeout(700);
 const st=()=>p.evaluate(()=>{const e=$("#top .chat-head .ht84");if(!e)return null;return{d:e.querySelector("b").textContent,l:e.querySelector("i").textContent,h:+e.querySelector(".ht84-f").getAttribute("height"),c:getComputedStyle(e).getPropertyValue("--ht"),vis:e.getBoundingClientRect().width>0,right:e.getBoundingClientRect().right}});
 let s=await st();ok(s&&s.vis,"termometre başlıkta "+JSON.stringify(s));ok(s&&s.d==="20°"&&s.l==="Serin","başta Serin 20°");
 ok(await p.evaluate(()=>/soru hakkın/.test($("#top .chat-head .t div:last-child").textContent)),"soru hakkı yazısı duruyor");
 for(let i=0;i<4;i++){await p.evaluate(()=>sendToBot("bot:rota",{text:"soru "+Math.random()}));await p.waitForTimeout(150)}
 await p.waitForTimeout(300);s=await st();ok(s.l==="Isınıyor"&&parseInt(s.d)>40&&parseInt(s.d)<70,"4 soruda ısınıyor "+s.d);
 ok(s.h>5,"dolgu yükseldi "+s.h);
 ok(await p.evaluate(()=>$("#top .chat-head .ht84").classList.contains("ht84-p")),"ısınınca sallanma");
 // zamanı 30 sn ileri al
 await p.evaluate(()=>{const k="kadraj_heat_"+S.uid;LS.set(k,LS.get(k).map(x=>x-30000));ht84Paint()});s=await st();ok(s.l==="Soğuyor"&&parseInt(s.d)<50,"30 sn sonra soğuyor "+s.d);
 // sınır: çok sıcak
 await p.evaluate(()=>ht84Push(true));s=await st();ok(s.l==="Çok sıcak"&&parseInt(s.d)>=90,"sınırda çok sıcak "+s.d+" "+s.c);
 await p.evaluate(()=>{const k="kadraj_heat_"+S.uid;LS.set(k,LS.get(k).map(x=>x-61000));ht84Paint()});s=await st();ok(s.l==="Serin","1 dk sonra serin");
 ok(s.right<=W+0.5,"taşmıyor "+s.right);
 // başka sohbette yok
 await p.evaluate(()=>go("feed"));await p.waitForTimeout(300);ok(await p.evaluate(()=>!$("#top .ht84")),"Akış'ta yok");
 ok(!errors.length,"sayfa hatası yok "+errors.join(" | "));
 console.log(`${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0)})();
