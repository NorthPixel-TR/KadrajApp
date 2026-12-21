// 9.3.7 Kadraj satranç puanı = Lichess Rapid puanı (sahte lichess.org)
const W=+process.argv[2]||390;let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};
(async()=>{const {b,p,errors}=await require('/home/user/kadrajapp/testler/betikler/m70/lib.js').open(W,800);
const st={gs:false,moves:[],status:"started",winner:null,body:"",rt:1523};const cors={"Access-Control-Allow-Origin":"*"};
await p.route(/lichess\.org/,async r=>{const u=new URL(r.request().url()),m=r.request().method(),pa=u.pathname;
 if(m==="OPTIONS")return r.fulfill({status:204,headers:{...cors,"Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"*"}});
 const J=(o,s=200)=>r.fulfill({status:s,headers:{...cors,"content-type":"application/json"},body:JSON.stringify(o)});const N=a=>r.fulfill({status:200,headers:{...cors,"content-type":"application/x-ndjson"},body:a.map(x=>JSON.stringify(x)).join("\n")+"\n"});
 if(pa==="/api/account")return J({username:"KadrajTest",perfs:{rapid:{rating:st.rt}}});
 if(pa==="/api/stream/event")return N(st.gs?[{type:"gameStart",game:{gameId:"abcd1234",color:"white",source:"lobby"}}]:[]);
 if(pa==="/api/board/seek"){st.body=r.request().postData()||"";st.gs=true;return N([])}
 if(pa==="/api/board/game/stream/abcd1234")return N([{type:"gameFull",id:"abcd1234",white:{id:"kadrajtest",name:"KadrajTest",rating:st.rt},black:{id:"magnus_tr",name:"Magnus_TR",rating:1610},initialFen:"startpos",state:{type:"gameState",moves:st.moves.join(" "),wtime:600000,btime:600000,winc:0,binc:0,status:st.status,winner:st.winner}}]);
 if(pa.endsWith("/resign")||pa.endsWith("/abort")){st.status="resign";st.winner="black";st.rt=1508;return J({ok:true})}
 return J({error:"?"},404)});
await p.evaluate(async()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();const c={r:792,w:3,l:4,d:1,g:8};await DB.update("profiles/"+S.uid,{chess:c});S.profiles[S.uid].chess=c;go("chess")});await p.waitForTimeout(500);
await p.click('[data-act="lichess"]');await p.waitForSelector('#liTok');await p.fill('#liTok','lip_sahteAnahtar123');await p.click('[data-li="tok"]');await p.waitForSelector('[data-li="seek"]');await p.waitForTimeout(600);
let r=await p.evaluate(async()=>({s:chessStats(S.uid).r,d:(await DB.get("profiles/"+S.uid)).chess.r}));t(r.s===1523&&r.d===1523,'bağlanınca Kadraj puanı = Lichess 1523 '+JSON.stringify(r));
t(await p.evaluate(()=>/Puanlı oyun/.test(document.querySelector('.li-c').textContent)),'Puanlı yazıyor');
await p.click('[data-li="seek"]');await p.waitForSelector('#liBd .li-s',{timeout:8000});
t(/rated=true/.test(st.body)&&/ratingRange=1223-1823/.test(st.body),'seek puanlı + aralık '+st.body);
await p.evaluate(()=>{window.confirm=()=>true});await p.click('[data-li="res"]');await p.waitForTimeout(6500);
r=await p.evaluate(()=>chessStats(S.uid).r);t(r===1508,'oyun bitince Lichess puanı geldi 1508 → '+r);
r=await p.evaluate(async()=>{const d=await chRate(800,1);const s=chessStats(S.uid);return{d,r:s.r,w:s.w,g:s.g}});t(r.d===0&&r.r===1508&&r.w===4&&r.g===9,'Stockfish galibiyeti puanı değiştirmez, sayar '+JSON.stringify(r));
r=await p.evaluate(async()=>{LS.del("kadraj_li");const d=await chRate(800,1);return{d,r:chessStats(S.uid).r}});t(r.d!==0&&r.r!==1508,'bağlantı yokken eski puanlama '+JSON.stringify(r));
t(!errors.length,'hata yok '+errors.join(" | "));console.log(ok+"/"+n);await b.close()})();
