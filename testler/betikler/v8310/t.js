// 8.3.10 (ekranda 4.7.10): akıllı küfür süzgeci. node t.js <genişlik>
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const W=+(process.argv[2]||390);const {b,p,errors}=await open(W,820);
 await p.evaluate(()=>{const g=document.getElementById("webGate");if(g)g.remove()});
 // gizli kelimeler: kelime sınırı
 const r1=await p.evaluate(()=>{settings.hideW=["am","salak","kafa yapma"];settings.hwBad=false;
  return ["selam","yapam","çalışcam","am","Am!","salaklar","kafa yapma lan","kafayı yapma"].map(t=>hwHit(t))});
 ok(r1.slice(0,3).every(x=>!x),"selam/yapam/çalışcam örtülmez");ok(r1[3]&&r1[4],"tek başına am örtülür");
 ok(r1[5],"4+ harfte ek yakalanır");ok(r1[6]&&!r1[7],"ifade kelime sınırında");
 // yapay zekâ ikinci görüş
 await p.evaluate(()=>{settings.hideW=[];settings.hwBad=true;LS.del("kadraj_mod");kAI.ready=()=>true;window.__mod=[];
  kAI.mod=async(ts)=>{__mod.push(ts);return ts.map(t=>/amk|siktir/.test(t)?1:0)}});
 ok(await p.evaluate(()=>hwHit("okul bok gibi")&&hwHit("amk ya")),"önce örtülü (karar bekleniyor)");
 await p.waitForTimeout(700);
 ok(await p.evaluate(()=>__mod.length===1&&__mod[0].length===2),"tek istekte toplandı");
 ok(await p.evaluate(()=>!hwHit("okul bok gibi")&&hwHit("amk ya")),"yapay zekâ kararı uygulandı");
 ok(await p.evaluate(()=>{hwHit("okul bok gibi");hwHit("OKUL  bok gibi");return __mod.length===1}),"aynı metin bir daha sorulmaz");
 ok(await p.evaluate(()=>Object.keys(LS.get("kadraj_mod")||{}).length===2),"karar cihazda saklandı");
 ok(await p.evaluate(()=>hwHit("merhaba")===false&&__mod.length===1),"temiz metin sorulmaz");
 // köprü hata: örtülü kalır, tekrar sormaz
 await p.evaluate(()=>{kAI.mod=async()=>{__mod.push(1);throw new Error("x")}});
 ok(await p.evaluate(()=>hwHit("siktir git")),"hata öncesi örtülü");await p.waitForTimeout(700);
 ok(await p.evaluate(()=>{const a=hwHit("siktir git");return a&&__mod.length===2}),"hata sonrası örtülü, bir daha sorulmaz");
 // sohbette örtü kalkıyor
 await p.evaluate(async()=>{kAI.mod=async(ts)=>{__mod.push(ts);await new Promise(r=>setTimeout(r,300));return ts.map(()=>0)};
  const t=Date.now();const c=cidFor(S.uid,"u2");await DB.set("chats/"+c,{members:[S.uid,"u2"],updatedAt:t,last:{text:"",from:"u2",at:t}});
  await DB.set("chats/"+c+"/msgs/a1",{from:"u2",text:"yarın sınav var aptal gibi çalışcam",at:t-1000});await DB.set("chats/"+c+"/msgs/a2",{from:"u2",text:"selam",at:t});
  S.profiles.u2=S.profiles.u2||{uid:"u2",username:"iki",name:"İki"};openChat("u:u2")});
 await p.waitForTimeout(300);
 const st=()=>p.evaluate(()=>[...document.querySelectorAll("#msgs .msg[data-mid]")].map(e=>e.dataset.mid+":"+(e.classList.contains("hw")?1:0)).join(","));
 const s1=await st();ok(/:1/.test(s1),"ilk çizimde örtülü: "+s1);
 await p.waitForTimeout(1200);const s2=await st();ok(s2&&!/:1/.test(s2)&&!(await p.evaluate(()=>!!document.querySelector("#msgs .hw-b"))),"yapay zekâ sonrası açık: "+s2);
 ok(errors.length===0,"hata yok "+errors.join(" | "));
 console.log(`${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0)})();
