/* 9.3.11 Okunmamış mesajlar çizgisi + En alta in düğmesi. node t.js <genişlik> [dark] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,DK=process.argv[3]==="dark";let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};const SP='/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/';
(async()=>{const {b,p,errors}=await open(W,800);
 await p.evaluate(async dk=>{document.getElementById("webGate")?.remove();achCheck=()=>{};closeAll();if(dk){settings.theme="dark";saveSettings();try{applyTheme()}catch(e){}}
  const o="u_b93",me=S.uid;await DB.set("profiles/"+o,{uid:o,username:"ayse",name:"Ayşe",following:{[me]:1},createdAt:Date.now()});
  const cid=cidFor(me,o),t0=Date.now()-36e5;window._cid=cid;window._o=o;
  await DB.set("chats/"+cid,{members:[me,o].sort(),updatedAt:Date.now(),reads:{[me]:t0,[o]:Date.now()},last:{text:"son",from:o,at:Date.now()-1000}});
  for(let i=0;i<30;i++)await DB.set(`chats/${cid}/msgs/a${String(i).padStart(2,"0")}`,{from:i%2?me:o,at:t0-(30-i)*6e4,text:"Eski mesaj "+i});
  for(let i=0;i<40;i++)await DB.set(`chats/${cid}/msgs/b${String(i).padStart(2,"0")}`,{from:o,at:t0+(i+1)*6e4,text:"Yeni mesaj "+i+(i===3?" — bu biraz daha uzun bir mesaj, satır kaydırmasını ve çizginin yerini görelim":"")})},DK);
 await p.waitForTimeout(600);await p.evaluate(()=>go("chat",{key:"u:"+_o}));await p.waitForTimeout(1500);
 let r=await p.evaluate(()=>{const d=document.querySelector("#msgs .unr93"),box=document.querySelector("#msgs");const nx=d&&d.nextElementSibling;
  return{txt:d&&d.textContent,next:nx&&nx.textContent.slice(0,14),vis:d&&(()=>{const a=d.getBoundingClientRect(),c=box.getBoundingClientRect();return a.top>=c.top&&a.bottom<=c.bottom})(),notBottom:box.scrollHeight-box.scrollTop-box.clientHeight>40,cnt:document.querySelectorAll("#msgs .unr93").length}});
 t(r.txt==="40 okunmamış mesaj"&&r.cnt===1,"çizgi: "+r.txt);t(/Yeni mesaj 0/.test(r.next),"çizgi ilk okunmamışın önünde ("+r.next+")");t(r.vis&&r.notBottom,"ilk açılışta çizgiye kaydırıldı");
 r=await p.evaluate(()=>{const box=document.querySelector("#msgs");return{j:!!document.querySelector("#jmp93"),cf:!!(CFN.el&&CFN.el.isConnected),d:box.scrollHeight-box.scrollTop-box.clientHeight}});t(r.j,"en alta in düğmesi görünüyor "+JSON.stringify(r));
 await p.screenshot({path:SP+`un${W}${DK?"d":""}.png`});
 // yukarıdayken yeni mesaj gelir → rozet
 await p.evaluate(async()=>{const box=document.querySelector("#msgs");box.scrollTop=0;box.dispatchEvent(new Event("scroll"));
  await DB.set(`chats/${_cid}/msgs/c01`,{from:_o,at:Date.now(),text:"Az önce geldi"});await DB.set(`chats/${_cid}/msgs/c02`,{from:_o,at:Date.now()+1,text:"Bir tane daha"})});await p.waitForTimeout(1200);
 r=await p.evaluate(()=>({pill:!!document.querySelector(".cf-new"),j:!!document.querySelector("#jmp93")}));t(r.pill&&!r.j,"yeni mesaj hapı varken düğme gizlenir (çift olmasın) "+JSON.stringify(r));
 await p.evaluate(()=>{cfNewHide();const box=document.querySelector("#msgs");box.scrollTop=0;box.dispatchEvent(new Event("scroll"))});await p.waitForTimeout(300);
 await p.screenshot({path:SP+`un2${W}${DK?"d":""}.png`});
 r=await p.evaluate(()=>{const b=document.querySelector("#jmp93").getBoundingClientRect(),c=document.querySelector("#composer").getBoundingClientRect();return b.bottom<=c.top&&b.right<=innerWidth});t(r,"düğme mesaj kutusunun üstünde, ekranda");
 await p.evaluate(()=>document.querySelector("#jmp93").click());await p.waitForTimeout(900);
 r=await p.evaluate(()=>{const box=document.querySelector("#msgs");return{d:box.scrollHeight-box.scrollTop-box.clientHeight,b:!!document.querySelector("#jmp93")}});t(r.d<40&&!r.b,"dokununca en alta indi, düğme gitti");
 // kendi mesajım çizgiyi kaldırır
 await p.evaluate(()=>sendMessage("u:"+_o,{text:"tamam"}));await p.waitForTimeout(900);t(!(await p.evaluate(()=>!!document.querySelector("#msgs .unr93"))),"mesaj gönderince çizgi kalkar");
 // sohbetten çıkınca düğme kalmaz; okunmamışsız sohbet çizgisiz
 await p.evaluate(()=>{const box=document.querySelector("#msgs");box.scrollTop=0;box.dispatchEvent(new Event("scroll"))});await p.waitForTimeout(300);
 await p.evaluate(()=>go("chats"));await p.waitForTimeout(700);t(!(await p.evaluate(()=>!!document.querySelector("#jmp93"))),"sohbetten çıkınca düğme gider");
 await p.evaluate(()=>go("chat",{key:"u:"+_o}));await p.waitForTimeout(1200);
 r=await p.evaluate(()=>{const box=document.querySelector("#msgs");return{d:!!document.querySelector("#msgs .unr93"),bot:box.scrollHeight-box.scrollTop-box.clientHeight<40}});t(!r.d&&r.bot,"okunmuş sohbet çizgisiz, en altta açılır");
 t(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),"taşma yok");
 t(!errors.length,"hata yok "+errors.join(" | "));console.log(ok+"/"+n);await b.close()})();
