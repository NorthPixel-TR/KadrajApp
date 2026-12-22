// 9.3.14 Lichess: iki tarafta bayrak + alınan taşlar (taş alınmış maç, sahte lichess.org)
const W=+process.argv[2]||390;let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};const SP='/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/';
const MV=(process.env.MV||"e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 f6d5 g5f7 e8f7 d1f3 f7e6 b1c3 c6b4 f3e4 c7c6 c3d5 c6d5").split(" ");
(async()=>{const {b,p,errors}=await require('/home/user/kadrajapp/testler/betikler/m70/lib.js').open(W,844);
const st={gs:false,moves:MV.slice()};const cors={"Access-Control-Allow-Origin":"*"};const fs=require("fs");
await p.route(/flagcdn\.com/,r=>{const c=r.request().url().match(/\/(\w\w)\.png/)[1];r.fulfill({status:200,contentType:"image/png",body:fs.readFileSync(__dirname+"/"+c+".png")})});
await p.route(/lichess\.org/,async r=>{const u=new URL(r.request().url()),m=r.request().method(),pa=u.pathname;
 if(m==="OPTIONS")return r.fulfill({status:204,headers:{...cors,"Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"}});
 const J=o=>r.fulfill({status:200,headers:{...cors,"content-type":"application/json"},body:JSON.stringify(o)});const N=a=>r.fulfill({status:200,headers:{...cors,"content-type":"application/x-ndjson"},body:a.map(x=>JSON.stringify(x)).join("\n")+"\n"});
 if(pa==="/api/account")return J({username:"KadrajTest",profile:{flag:"TR"},perfs:{rapid:{rating:1500}}});
 if(pa==="/api/user/magnus_tr")return J({id:"magnus_tr",username:"Magnus_TR",title:"FM",profile:{flag:"DE"},count:{all:812},createdAt:Date.UTC(2019,3,1),perfs:{rapid:{rating:1610}}});
 if(pa==="/api/stream/event")return N(st.gs?[{type:"gameStart",game:{gameId:"abcd1234",color:"white",source:"lobby"}}]:[]);
 if(pa==="/api/board/seek"){st.gs=true;return N([])}
 if(pa==="/api/board/game/stream/abcd1234")return N([{type:"gameFull",id:"abcd1234",clock:{initial:600000,increment:0},white:{id:"kadrajtest",name:"KadrajTest",rating:1500},black:{id:"magnus_tr",name:"Magnus_TR",rating:1610},initialFen:"startpos",state:{type:"gameState",moves:st.moves.join(" "),wtime:540000,btime:512000,winc:0,binc:0,status:"started"}}]);
 return J({ok:true})});
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();go("chess")});await p.waitForTimeout(500);
await p.click('[data-act="lichess"]');await p.waitForSelector('#liTok');await p.fill('#liTok','lip_sahte123456');await p.click('[data-li="tok"]');await p.waitForSelector('[data-li="seek"]');
await p.click('[data-li="seek"]');await p.waitForFunction(()=>(typeof CH!=="undefined")&&CH&&CH.li,null,{timeout:9000});await p.waitForTimeout(1500);await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{const f=s=>{const c=document.querySelector(s+" .ccap");return c?{flag:(c.querySelector(".lifl")||{}).alt||"",first:c.firstElementChild&&c.firstElementChild.className,imgs:c.querySelectorAll("img:not(.lifl)").length,txt:c.innerText.trim(),ov:c.scrollWidth>c.clientWidth+1}:null};return{n:CH.moves.length,top:f("#cplT"),bot:f("#cplB")}});
t(r.n===MV.length,MV.length+" hamlelik konum yüklendi");
t(r.top&&r.top.flag==="Almanya"&&r.top.first==="lic12","rakipte bayrak satır başında "+JSON.stringify(r.top));
t(r.bot&&r.bot.flag==="Türkiye"&&r.bot.first==="lic12","bizde Türkiye bayrağı "+JSON.stringify(r.bot));
t(r.top.imgs+r.bot.imgs>=4,"alınan taşlar bayrağın yanında ("+(r.top.imgs+r.bot.imgs)+")");t(!r.top.ov&&!r.bot.ov,"satırlar taşmıyor");
await p.evaluate(()=>{[...document.querySelectorAll('body *')].forEach(e=>{if(e.isConnected&&!e.closest('#main')&&/YENİ BAŞARIM|bağlandın/.test(e.textContent||'')&&e.children.length<12&&e!==document.body&&!e.contains(document.querySelector('#main')))e.remove()});document.querySelector('#toasts')?.replaceChildren()});await p.waitForTimeout(300);
await p.waitForTimeout(500);await p.evaluate(()=>{for(let i=0;i<3;i++){let e=document.elementFromPoint(180,50);while(e&&e.parentElement&&e.parentElement!==document.body)e=e.parentElement;if(e&&e.id!=='shell'&&!e.contains(document.querySelector('#main')))e.remove()}});await p.screenshot({path:SP+'cap'+W+'.png'});await p.screenshot({path:SP+'capz'+W+'.png',clip:{x:0,y:40,width:W,height:120}});await p.screenshot({path:SP+'capb'+W+'.png',clip:{x:0,y:440,width:W,height:120}});
t(!errors.length,'hata yok '+errors.join(" | "));console.log(ok+"/"+n);await b.close()})();
