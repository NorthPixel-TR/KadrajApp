const W=+process.argv[2]||390;const L=require('/home/user/kadrajapp/testler/betikler/m70/lib.js');
(async()=>{const{b,p,errors}=await L.open(W,844);let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;else console.log("FAIL",m)};
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();closeAll();window.achCheck=()=>{};anGo({moves:["e2e4","e7e5","d1h5","b8c6","f1c4","g8f6"]})});
const st=()=>p.evaluate(()=>({b:[...document.querySelectorAll('#anBd .an-bdg')].length,cl:document.querySelector('#anIn .an-cl')?.textContent||""}));
let r;for(let i=0;i<40;i++){await p.waitForTimeout(500);r=await st();if(r.cl)break}
t(r.b===1&&r.cl==="Büyük hata","Nf6 büyük hata "+JSON.stringify(r));
await p.screenshot({path:'/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/an1.png'});
await p.click('[data-an="best"]');for(let i=0;i<40;i++){await p.waitForTimeout(500);r=await st();if(r.cl)break}
t(r.cl==="En iyi","Qxf7 en iyi "+JSON.stringify(r));
await p.click('[data-an="first"]');await p.waitForTimeout(400);r=await st();t(r.b===0&&!r.cl,"başta rozet yok");
t(!errors.length,"hata "+errors.join("|"));console.log(ok+"/"+n);await b.close()})();
