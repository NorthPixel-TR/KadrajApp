/* 8.7.1: çevrim içi satrançta süre. node t.js <genişlik> [klasör] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,D=process.argv[3];let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,800);
 const mk=async(id,extra)=>p.evaluate(async([id,extra])=>{document.getElementById("webGate")?.remove();closeAll();const at=Date.now();
  const doc={players:[S.uid,"u_op"],w:S.uid,b:"u_op",from:S.uid,to:"u_op",status:"active",moves:[],at,updatedAt:at,drawOffer:null,tc:"1+0",...extra};
  await DB.set("games/"+id,doc);S.profiles.u_op=S.profiles.u_op||{uid:"u_op",username:"rakip",name:"Rakip"};S.games={...S.games,[id]:{id,...doc}};chOpenOnline(id)},[id,extra]);
 /* davet süreyi yazar */
 let r=await p.evaluate(async()=>{settings.chessClock="3+2";S.profiles.u_op={uid:"u_op",username:"rakip",name:"Rakip"};const o=DB.set;let doc;DB.set=(k,d)=>{if(k.startsWith("games/"))doc=d;return o.call(DB,k,d)};try{await chCreateOnline("u_op")}catch(e){}DB.set=o;return doc&&doc.tc});
 t(r==="3+2",'davet belgesine süre yazılır '+r);
 r=await p.evaluate(()=>{const e=$("#cOv");return e&&e.textContent});t(/Süre: 3\+2/.test(r||""),'davet ekranında süre yazar');
 await mk("cg-t1");await p.waitForTimeout(700);
 r=await p.evaluate(()=>({tc:CH.tc&&CH.tc.k,run:CH.clk&&CH.clk.run,dgt:!!$("#dgt85")}));t(r.tc==="1+0"&&r.run===-1&&r.dgt,'çevrim içi oyunda saat görünür, ilk hamleye kadar durur '+JSON.stringify(r));
 await p.evaluate(()=>{const m=CC.fromUci(CH.g,"e2e4");chApply(m);chUI();chPush()});await p.waitForTimeout(300);
 r=await p.evaluate(async()=>{const d=await DB.get("games/cg-t1");return{ck:d.ck,run:CH.clk.run}});t(r.ck&&r.ck[0]===60000&&r.run===8,'hamle sonrası ck yazılır, sıra siyahta '+JSON.stringify(r.ck));
 /* rakibin hamlesi gelir: rakibin yazdığı süre esas */
 await p.evaluate(async()=>{const d=await DB.get("games/cg-t1");chSync({id:"cg-t1",...d,moves:["e2e4","e7e5"],ck:{0:60000,8:51234,at:Date.now()},lastBy:"u_op"})});await p.waitForTimeout(300);
 r=await p.evaluate(()=>({o:CH.clk[8],run:CH.clk.run,at:!!CH.clk.at}));t(r.o===51234&&r.run===0&&r.at,'rakibin hamlesi: onun süresi belgeden, benim saatim işler '+JSON.stringify(r));
 if(D)await p.screenshot({path:D+'/online.png'});
 /* sayfadan çıkınca saatim durmaz */
 await p.evaluate(()=>{go("chess")});await p.waitForTimeout(500);r=await p.evaluate(()=>!!CH.clk.at);t(r,'sayfadan çıkınca da saat işler');
 await p.evaluate(()=>go("chessgame"));await p.waitForTimeout(400);
 /* benim sürem biter: yenilgi yazılır */
 await p.evaluate(()=>{CH.clk[0]=400;CH.clk.at=Date.now();clkTick()});await p.waitForTimeout(1500);
 r=await p.evaluate(async()=>{const d=await DB.get("games/cg-t1");return{st:d.status,res:d.result,why:d.reason}});t(r.st==="over"&&r.res==="0-1"&&r.why==="sure",'süre bitince yenilgi yazılır '+JSON.stringify(r));
 /* rakibin süresi biter: 2,5 sn bekler, sonra galibiyet */
 await p.evaluate(()=>closeAll());await mk("cg-t2",{moves:["e2e4"],ck:{0:60000,8:300,at:Date.now()}});await p.waitForTimeout(1200);
 r=await p.evaluate(()=>({over:!!CH.over,run:CH.clk.run}));t(!r.over&&r.run===8,'rakibin süresi 0 ama hemen bitirilmez '+JSON.stringify(r));
 await p.waitForTimeout(2500);r=await p.evaluate(async()=>{const d=await DB.get("games/cg-t2");return{st:d.status,res:d.result}});t(r.st==="over"&&r.res==="1-0",'2,5 sn sonra galibiyet '+JSON.stringify(r));
 /* süresiz çevrim içi oyunda saat yok */
 await p.evaluate(()=>closeAll());await mk("cg-t3",{tc:null});await p.waitForTimeout(600);r=await p.evaluate(()=>({tc:!!CH.tc,dgt:!!$("#dgt85")}));t(!r.tc&&!r.dgt,'süresiz oyunda saat yok');
 t(!errors.length,'hata yok '+errors.slice(0,2).join(' | '));
 console.log(ok+'/'+n);await b.close()})();
