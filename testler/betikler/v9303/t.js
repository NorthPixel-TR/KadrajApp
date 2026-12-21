// 9.3.3 Rastgele rakip + hava deneme düğmeleri
const W=+process.argv[2]||390;let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};
(async()=>{const {b,p,errors}=await require('/home/user/kadrajapp/testler/betikler/m70/lib.js').open(W,800);
await p.route(/geojs|open-meteo/,r=>r.abort());
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();go("chess")});await p.waitForTimeout(500);
t(await p.$('[data-act="rr93"]'),'lobide Rastgele rakip');
// 1) bekleyen biri var → eşleş
await p.evaluate(async()=>{await DB.set("profiles/u_x",{uid:"u_x",username:"rakip",name:"Rakip",following:{}});await DB.set("games/cq-u_x",{cq:1,uid:"u_x",at:now(),tc:"3+2",g:null})});
await p.click('[data-act="rr93"]');await p.waitForTimeout(2500);
const r1=await p.evaluate(()=>({cq:S.games&&Object.values(S.games).find(g=>g.rnd),mode:CH&&CH.mode,q:LocalDB?null:null}));
t(r1.cq&&r1.cq.players.includes("u_x")&&r1.cq.status==="active"&&r1.cq.tc==="3+2",'oyun kuruldu (süre rakibinki)');t(r1.mode==="online",'oyun açıldı');
t(await p.evaluate(async()=>(await DB.get("games/cq-u_x")).g),'rakibin kuyruğuna oyun yazıldı');
// 2) kimse yok → bekle, başkası bulunca aç
await p.evaluate(async()=>{closeAll();CH=null;go("chess")});await p.waitForTimeout(400);await p.click('[data-act="rr93"]');await p.waitForTimeout(1200);
const me=await p.evaluate(async()=>DB.get("games/cq-"+S.uid));t(me&&me.cq===1&&!me.g,'kuyruğa yazıldı');
t(await p.$('#overlay [data-layer="rr93"] .rr93-s'),'arama penceresi');
await p.evaluate(async()=>{const gid="cg-test2",at=now();await DB.set("games/"+gid,{players:["u_x",S.uid],w:"u_x",b:S.uid,from:"u_x",to:S.uid,status:"active",moves:[],at,updatedAt:at,tc:null,rnd:1});await DB.update("games/cq-"+S.uid,{g:gid,by:"u_x"})});
await p.waitForTimeout(2500);t(await p.evaluate(()=>CH&&CH.mode==="online"&&CH.gid==="cg-test2"&&CH.my===8),'karşı taraf kurunca oyun açıldı (siyah)');
t(!(await p.evaluate(async()=>DB.get("games/cq-"+S.uid))),'kuyruk belgesi kaldırıldı');
// 3) vazgeç
await p.evaluate(()=>{closeAll();CH=null;go("chess")});await p.waitForTimeout(400);await p.click('[data-act="rr93"]');await p.waitForTimeout(1000);await p.click('[data-rrx]');await p.waitForTimeout(500);
t(!(await p.evaluate(async()=>DB.get("games/cq-"+S.uid)))&&!(await p.evaluate(()=>RQ93.on)),'vazgeçince durur ve silinir');
// 4) hava deneme
await p.evaluate(()=>{closeAll();ACT.hv83()});await p.waitForTimeout(400);t((await p.$$('[data-hvtry]')).length===3,'hava deneme düğmeleri');
await p.click('[data-hvtry="kar"]');await p.waitForTimeout(1500);t(await p.evaluate(()=>S.route.name==="feed"&&!!document.querySelector('#hv83c')),'kar efekti oynadı');
t(!errors.length,'hata yok '+errors.join(" | "));console.log(ok+"/"+n);await b.close()})();
