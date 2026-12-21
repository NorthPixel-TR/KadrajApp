// 9.3.4 Dünyayla oyna (Lichess): sahte lichess.org ile anahtarla bağlan, rakip bul, hamle, teslim
const W=+process.argv[2]||390;let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};
(async()=>{const {b,p,errors}=await require('/home/user/kadrajapp/testler/betikler/m70/lib.js').open(W,800);
const st={gs:false,moves:[],status:"started",winner:null,seek:0,auth:[]};const cors={"Access-Control-Allow-Origin":"*"};
await p.route(/lichess\.org/,async r=>{const u=new URL(r.request().url()),m=r.request().method(),pa=u.pathname;st.auth.push(r.request().headers().authorization||"");
 if(m==="OPTIONS")return r.fulfill({status:204,headers:{...cors,"Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"}});
 const J=(o,s=200)=>r.fulfill({status:s,headers:{...cors,"content-type":"application/json"},body:JSON.stringify(o)});const N=a=>r.fulfill({status:200,headers:{...cors,"content-type":"application/x-ndjson"},body:a.map(x=>JSON.stringify(x)).join("\n")+"\n"});
 if(pa==="/api/account")return J({username:"KadrajTest",perfs:{rapid:{rating:1523}}});
 if(pa==="/api/stream/event")return N(st.gs?[{type:"gameStart",game:{gameId:"abcd1234",color:"white",source:"lobby"}}]:[]);
 if(pa==="/api/board/seek"){st.seek++;st.gs=true;return N([])}
 if(pa==="/api/board/game/stream/abcd1234")return N([{type:"gameFull",id:"abcd1234",white:{id:"kadrajtest",name:"KadrajTest",rating:1523},black:{id:"magnus_tr",name:"Magnus_TR",rating:1610},initialFen:"startpos",state:{type:"gameState",moves:st.moves.join(" "),wtime:600000,btime:600000,winc:0,binc:0,status:st.status,winner:st.winner}}]);
 const mv=pa.match(/^\/api\/board\/game\/abcd1234\/move\/(\w+)$/);if(mv){st.moves.push(mv[1]);if(st.moves.length===1)st.moves.push("e7e5");return J({ok:true})}
 if(pa.endsWith("/resign")){st.status="resign";st.winner="black";return J({ok:true})}
 return J({error:"?"},404)});
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();go("chess")});await p.waitForTimeout(500);
t(await p.$('[data-act="lichess"]'),'lobide Dünyayla oyna');await p.click('[data-act="lichess"]');await p.waitForSelector('#liTok');
t(await p.$('[data-li="login"]'),'tarayıcıda Lichess ile bağlan düğmesi');
await p.fill('#liTok','lip_sahteAnahtar123');await p.click('[data-li="tok"]');await p.waitForSelector('[data-li="seek"]');
t(await p.evaluate(()=>/KadrajTest/.test(document.querySelector('.li-me').textContent)&&/1523/.test(document.querySelector('.li-me').textContent)),'hesap görünüyor');
t(await p.evaluate(()=>LS.get("kadraj_li").t==="lip_sahteAnahtar123"),'anahtar cihazda');
await p.click('[data-litc="15+10"]');t(await p.evaluate(()=>document.querySelector('[data-litc="15+10"]').classList.contains("on")),'süre seçildi');
await p.click('[data-li="seek"]');await p.waitForSelector('#liBd .li-s',{timeout:8000});
t(st.seek===1,'seek gönderildi');t(st.auth.some(a=>a==="Bearer lip_sahteAnahtar123"),'anahtar başlıkta');
t(await p.evaluate(()=>{const g=LICHESS._g();return g&&g.my===0&&g.pl[8].n==="Magnus_TR"}),'oyun açıldı, beyazım, rakip adı');
t(await p.evaluate(()=>/Sıra sende/.test(document.querySelector('#liSt').textContent)),'sıra sende');
t(await p.evaluate(()=>!document.querySelector('.li .an-ev,.li .cevalbar')),'değerlendirme yok');
await p.click('[data-lis="52"]');await p.click('[data-lis="36"]');await p.waitForTimeout(2200);
t(st.moves[0]==="e2e4",'hamle gönderildi e2e4');t(await p.evaluate(()=>LICHESS._g().mv.join(" ")==="e2e4 e7e5"),'rakibin hamlesi geldi');
await p.evaluate(()=>{window.confirm=()=>true});await p.click('[data-li="res"]');await p.waitForTimeout(2200);
t(await p.evaluate(()=>/Kaybettin/.test(document.querySelector('#liSt').textContent)),'teslim: Kaybettin');
t(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'taşma yok');
await p.screenshot({path:'/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/li'+W+'.png'});
t(!errors.length,'hata yok '+errors.join(" | "));console.log(ok+"/"+n);await b.close()})();
