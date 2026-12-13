// 7.4.6 Rota günlük soru hakkı: sohbette satır, /quota ile ilk bilgi, her yanıtta güncellenir, azalınca turuncu, bitince kırmızı, köprü yoksa yok. node t.js [genişlik]
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
const W=+(process.argv[2]||390);
(async()=>{const {b,p,errors}=await open(W,820);
 let r=await p.evaluate(async()=>{const R={};openChat("u:bot:rota");await new Promise(r=>setTimeout(r,300));R.none=!document.querySelector("#main .rq7406");return R});
 ok(r.none,"köprü yokken (demo) satır çıkmaz");
 r=await p.evaluate(async()=>{const R={calls:[]};S.adm={...(S.adm||{}),ai:{url:"https://kopru.test"}};
  kAI.ready=()=>true;FB={...(typeof FB==="object"&&FB||{}),auth:{currentUser:{getIdToken:async()=>"t"}}};
  let used=7;window.fetch=async(u,o)=>{R.calls.push(String(u).replace("https://kopru.test",""));
   if(/\/quota$/.test(u))return{ok:true,json:async()=>({quota:{used,limit:60}})};
   if(/\/ask$/.test(u)){used++;return{ok:true,json:async()=>({text:"Merhaba!",provider:"gemini",model:"gemini-flash-latest",quota:{used,limit:60}})}}
   return{ok:false,json:async()=>({})}};
  go("feed");await new Promise(r=>setTimeout(r,100));openChat("u:bot:rota");await new Promise(r=>setTimeout(r,500));
  const el=document.querySelector("#main .rq7406");R.t1=el&&el.textContent;R.before=el&&el.nextElementSibling&&el.nextElementSibling.id;
  await kAI.ask({system:"s",messages:[{role:"user",content:"selam"}]});await new Promise(r=>setTimeout(r,50));
  R.t2=document.querySelector("#main .rq7406").textContent;
  rqSet({used:57,limit:60});R.low=document.querySelector("#main .rq7406").className;
  window.fetch=async()=>({ok:false,status:429,json:async()=>({error:"rate_limited",message:"Bugünkü 60 soru hakkın doldu, gece yarısı yenilenir.",quota:{used:60,limit:60}})});
  try{await kAI.ask({system:"s",messages:[{role:"user",content:"x"}]})}catch(e){R.err=e.message}
  const e2=document.querySelector("#main .rq7406");R.t3=e2.textContent;R.cls=e2.className;
  const bx=e2.getBoundingClientRect();R.fit=bx.right<=innerWidth&&bx.left>=0&&bx.height<40;
  go("feed");await new Promise(r=>setTimeout(r,100));openChat("u:bot:rota");await new Promise(r=>setTimeout(r,300));
  R.n=R.calls.filter(c=>c==="/quota").length;R.keep=document.querySelector("#main .rq7406").textContent;
  openChat("meydan");await new Promise(r=>setTimeout(r,300));R.meydan=!document.querySelector("#main .rq7406");
  return R});
 ok(/53 \/ 60/.test(r.t1),"açılınca köprüden: "+r.t1);ok(r.before==="replyBar","yazma kutusunun üstünde");
 ok(/52 \/ 60/.test(r.t2),"soru sorunca azalır: "+r.t2);ok(/low/.test(r.low),"5 ve altında turuncu");
 ok(/doldu/.test(r.t3)&&/none/.test(r.cls)&&/doldu/.test(r.err),"bitince kırmızı ve anlaşılır: "+r.t3);
 ok(r.fit,"ekrana sığıyor ("+W+")");ok(r.n===1,"/quota günde bir kez soruluyor ("+r.n+")");ok(/doldu/.test(r.keep),"yeniden açınca kayıtlı bilgi");
 ok(r.meydan,"başka sohbette yok");
 r=await p.evaluate(()=>({v:APP_V,ver:APP_VER}));ok(r.v===70406&&r.ver==="4.31.6","sürüm "+JSON.stringify(r));
 ok(errors.length===0,"sayfa hatası yok "+errors.join(" | "));console.log(pass+"/"+(pass+fail));await b.close()})();
