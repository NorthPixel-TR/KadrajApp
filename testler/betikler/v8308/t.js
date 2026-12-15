// 8.3.8 (ekranda 4.7.8): Rota grupta kendiliğinden araya girer. node t.js <genişlik>
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const W=+(process.argv[2]||390);const {b,p,errors}=await open(W,820);
 await p.evaluate(async()=>{const g=document.getElementById("webGate");if(g)g.remove();window.__rpopTest=1;window.__rpopWait=50;
  kAI.ready=()=>true;kAI.url=()=>"https://x.test";window.__asked=[];S.caps.sample=async(pr)=>{__asked.push(pr);return{text:"Rota: Bu grup yine kaynıyor, patlamış mısırımı aldım 🍿"}};
  const t=Date.now();await DB.set("chats/gr-t",{group:1,name:"Sınıf",members:[S.uid,"u2"],createdBy:S.uid,updatedAt:t,last:{text:"",from:"u2",at:t}});
  for(let i=0;i<4;i++)await DB.set("chats/gr-t/msgs/m"+i,{from:i%2?"u2":S.uid,text:"mesaj "+i,at:t-60000+i*1000});
  LS.del("kadraj_rpop_"+S.uid);openChat("g:gr-t")});
 await p.waitForTimeout(900);
 const cnt=()=>p.evaluate(()=>(S.msgs||[]).filter(m=>m.from==="bot:rota").length);
 // şans 0: araya girmez
 await p.evaluate(()=>{window.__rpopP=0;return sendMessage("g:gr-t",{text:"selam millet"})});await p.waitForTimeout(500);
 ok(await cnt()===0,"şans tutmayınca girmez");
 // şans 1: girer
 await p.evaluate(()=>{window.__rpopP=1;return sendMessage("g:gr-t",{text:"bugün maç var mı"})});await p.waitForTimeout(2500);
 ok(await cnt()===1,"araya girdi");
 const last=await p.evaluate(()=>{const m=S.msgs.filter(m=>m.from==="bot:rota").pop();return m&&m.text});ok(last&&!/^Rota:/.test(last)&&/patlamış/.test(last),"metin temiz: "+last);
 ok(await p.evaluate(()=>/kendiliğinden/.test(__asked[0]||"")&&/bugün maç var mı/.test(__asked[0]||"")),"istemde konuşma ve kendiliğinden");
 ok(await p.evaluate(async()=>{const d=await DB.get("chats/gr-t");return d.last.from==="bot:rota"}),"son mesaj Rota");
 // bekleme: hemen tekrar girmez
 await p.evaluate(async()=>{for(let i=0;i<6;i++)await sendMessage("g:gr-t",{text:"devam "+i})});await p.waitForTimeout(800);
 ok(await cnt()===1,"12 dk dolmadan tekrar girmez");
 // @rota ve sys tetiklemez (rotaPop değil), DM'de yok
 ok(await p.evaluate(()=>{const k=keyInfo("u:u2");return rpopOk(k,{text:"selam"})===false}),"DM'de yok");
 ok(await p.evaluate(()=>{S.msgs=S.msgs.map(m=>m.from==="bot:rota"?{...m,at:m.at-20*60e3}:m);return rpopOk(keyInfo("g:gr-t"),{text:"@rota naber"})===false&&rpopOk(keyInfo("g:gr-t"),{text:"x",sys:"rpop"})===false}),"@rota ve sistem notu tetiklemez");
 ok(await p.evaluate(()=>rpopOk(keyInfo("g:gr-t"),{text:"hadi bakalım"})===true),"20 dk sonra yine girebilir");
 // ayar
 await p.evaluate(()=>chatInfo("g:gr-t"));await p.waitForTimeout(500);
 const row=await p.evaluate(()=>{const r=document.querySelector('[data-ci="rpop"]');return r&&{t:r.textContent,on:!!r.querySelector(".gel-sw.on"),w:r.getBoundingClientRect().right}});
 ok(row&&row.on&&/araya girsin/.test(row.t),"ayrıntılarda açık anahtar");ok(row&&row.w<=W+.5,"taşmıyor");
 await p.click('[data-ci="rpop"]');await p.waitForTimeout(700);
 ok(await p.evaluate(async()=>(await DB.get("chats/gr-t")).rotaOff===1&&!!document.querySelector('[data-ci="rpop"] .gel-sw:not(.on)')),"kapatınca rotaOff ve anahtar kapalı");
 ok(await p.evaluate(()=>S.msgs.some(m=>m.sys==="rpop"&&/kapattı/.test(m.text))),"sohbete not düştü");
 ok(await p.evaluate(()=>rpopOk(keyInfo("g:gr-t"),{text:"selam"})===false),"kapalıyken girmez");
 await p.click('[data-ci="rpop"]');await p.waitForTimeout(600);
 ok(await p.evaluate(async()=>!(await DB.get("chats/gr-t")).rotaOff),"yeniden açılır");
 // köprü hata verirse sessiz
 await p.evaluate(async()=>{closeAll();S.caps.sample=async()=>{throw new Error("x")};S.msgs=S.msgs.map(m=>m.from==="bot:rota"?{...m,at:m.at-60*60e3}:m);window.__rpopP=1;LS.del("kadraj_rpop_"+S.uid);await sendMessage("g:gr-t",{text:"son soru"})});
 await p.waitForTimeout(1200);ok(await cnt()===1,"hata olursa hiçbir şey yazmaz");
 ok(await p.evaluate(()=>!S.botTyping),"yazıyor göstergesi kalmadı");
 ok(!errors.length,"sayfa hatası yok "+errors.join(" | "));
 console.log(`${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0)})();
