// 9.3.9 Lichess oyunu Kadraj satranç ekranında (sahte lichess.org)
const W=+process.argv[2]||390;let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};
(async()=>{const {b,p,errors}=await require('/home/user/kadrajapp/testler/betikler/m70/lib.js').open(W,844);
const st={gs:false,moves:[],status:"started",winner:null,posts:[]};const cors={"Access-Control-Allow-Origin":"*"};
await p.route(/flagcdn\.com/,r=>r.fulfill({status:200,contentType:"image/png",body:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAAFElEQVR4nGNgYPj/n+E/A8N/BgYAJvwE/u8T/+EAAAAASUVORK5CYII=","base64")}));
await p.route(/lichess\.org/,async r=>{const u=new URL(r.request().url()),m=r.request().method(),pa=u.pathname;
 if(m==="OPTIONS")return r.fulfill({status:204,headers:{...cors,"Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"}});
 const J=(o,s=200)=>r.fulfill({status:s,headers:{...cors,"content-type":"application/json"},body:JSON.stringify(o)});const N=a=>r.fulfill({status:200,headers:{...cors,"content-type":"application/x-ndjson"},body:a.map(x=>JSON.stringify(x)).join("\n")+"\n"});
 if(m==="POST")st.posts.push(pa);
 if(pa==="/api/account")return J({username:"KadrajTest",perfs:{rapid:{rating:1500}}});
 if(pa==="/api/user/magnus_tr")return J({id:"magnus_tr",username:"Magnus_TR",title:"FM",profile:{flag:"DE",bio:"Satranç severim"},count:{all:812},createdAt:Date.UTC(2019,3,1),perfs:{rapid:{rating:1610}}});
 if(pa==="/api/stream/event")return N(st.gs?[{type:"gameStart",game:{gameId:"abcd1234",color:"white",source:"lobby"}}]:[]);
 if(pa==="/api/board/seek"){st.gs=true;return N([])}
 if(pa==="/api/board/game/stream/abcd1234"){await new Promise(z=>setTimeout(z,st.wait||0));return N([{type:"gameFull",id:"abcd1234",clock:{initial:600000,increment:0},white:{id:"kadrajtest",name:"KadrajTest",rating:1500},black:{id:"magnus_tr",name:"Magnus_TR",rating:1610},initialFen:"startpos",state:{type:"gameState",moves:st.moves.join(" "),wtime:600000,btime:598000,winc:0,binc:0,status:st.status,winner:st.winner}}])}
 const mv=pa.match(/^\/api\/board\/game\/abcd1234\/move\/(\w+)$/);if(mv){st.moves.push(mv[1]);if(st.moves.length===1)st.moves.push("e7e5");return J({ok:true})}
 if(pa.endsWith("/resign")){st.status="resign";st.winner="black";return J({ok:true})}
 return J({error:"?"},404)});
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();go("chess")});await p.waitForTimeout(500);
await p.click('[data-act="lichess"]');await p.waitForSelector('#liTok');await p.fill('#liTok','lip_sahte123456');await p.click('[data-li="tok"]');await p.waitForSelector('[data-li="seek"]');
await p.click('[data-li="seek"]');await p.waitForFunction(()=>(typeof CH!=="undefined")&&CH&&CH.li,null,{timeout:9000});await p.waitForTimeout(800);
let r=await p.evaluate(()=>({route:S.route.name,mode:CH.mode,gid:CH.gid,layer:!!document.querySelector('.li'),my:CH.my,txt:document.querySelector('#main').innerText,tc:!!CH.tc,chat:(document.querySelector('#cChat')||{}).hidden,ev:(document.querySelector('#cEval')||{hidden:true}).hidden,games:Object.keys(S.games||{}).filter(k=>k.startsWith("li-")).length}));
t(r.route==="chessgame"&&r.mode==="online"&&r.gid==="li-abcd1234"&&!r.layer,"Kadraj satranç ekranı açıldı "+JSON.stringify({...r,txt:0}));
t(/Magnus_TR/.test(r.txt)&&/10:00|9:5/.test(r.txt),"rakip adı ve saat");t(r.tc,"saat kuruldu");t(r.chat!==false&&r.ev,"sohbet ve değerlendirme gizli");t(r.games===0,"S.games'e sızmadı");
await p.evaluate(()=>{const m=CH.targets?null:null;const c=CC.legal(CH.g).find(x=>CC.uci(x)==="e2e4");chUser(c)});await p.waitForTimeout(2600);
t(st.posts.some(x=>/move\/e2e4/.test(x)),"hamle Lichess'e gitti");
r=await p.evaluate(()=>CH.moves.map(x=>x.u).join(" "));t(r==="e2e4 e7e5","rakibin hamlesi tahtada "+r);
await p.screenshot({path:'/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/lik'+W+'.png'});t(await p.evaluate(()=>getComputedStyle(document.querySelector("#op86")||document.body).display==="none"||!document.querySelector("#op86")),"açılış adı gizli");t(await p.evaluate(()=>!!document.querySelector("#cplT .lifl")&&/1610/.test(document.querySelector("#cplT").innerText)),"bayrak ve puan çubukta");
await p.evaluate(()=>{const s=document.querySelector('#cplT');s.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await p.waitForTimeout(1200);
r=await p.evaluate(()=>(document.querySelector('.lip')||{}).innerText||"");t(/Almanya/.test(r)&&/1610/.test(r)&&/812/.test(r)&&/FM/.test(r),"rakip profili: ülke, puan "+r.replace(/\n/g," | "));
await p.screenshot({path:'/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/lip'+W+'.png'});
await p.evaluate(()=>closeAll());
await p.evaluate(()=>chFinishOnline(CH.my===0?"0-1":"1-0","teslim"));await p.waitForTimeout(3500);
t(st.posts.some(x=>/resign$/.test(x)),"teslim Lichess'e gitti");
r=await p.evaluate(()=>({over:!!CH.over,res:CH.over&&CH.over.reason,card:!!document.querySelector('#cOv.on')}));t(r.over&&r.res==="teslim","oyun bitti "+JSON.stringify(r));
await p.screenshot({path:'/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/lie'+W+'.png'});
t(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),"taşma yok");
t(!errors.length,'hata yok '+errors.join(" | "));console.log(ok+"/"+n);await b.close()})();
