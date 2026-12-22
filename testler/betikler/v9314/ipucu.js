// 9.3.14 İpucu: Stockfish'e karşı sınırsız, arkadaş oyununda puana göre (oyun başına), Lichess'te yok
const W=+process.argv[2]||390;const L=require('/home/user/kadrajapp/testler/betikler/m70/lib.js');const SP='/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/';
(async()=>{const{b,p,errors}=await L.open(W,844);let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();closeAll();window.achCheck=()=>{};S.profiles[S.uid].chess={r:792,w:1,l:1,d:0,g:2};settings.chessColor="w";chNew("bot",{my:"w",level:0});go("chessgame")});
await p.waitForTimeout(1200);await p.evaluate(()=>{CH.thinking=false;CH.my=CH.g.turn;CH.hu=40;chUI()});
const g=()=>p.evaluate(()=>{const h=document.querySelector('#cCtl [data-chs="hint"]');return h?{dis:h.disabled,b:h.querySelector('.hb93')?.textContent||""}:null});
let r=await g();t(r&&!r.dis&&r.b==="","Stockfish: 40 ipucundan sonra da açık, rozet yok "+JSON.stringify(r));
await p.evaluate(()=>{const gid="g_ip1";S.profiles.u_ip={uid:"u_ip",username:"ali",name:"Ali"};S.games={...S.games,[gid]:{id:gid,players:[S.uid,"u_ip"],w:S.uid,b:"u_ip",from:S.uid,to:"u_ip",status:"active",moves:[],at:Date.now()}};chOpenOnline(gid)});
await p.waitForTimeout(1200);await p.evaluate(()=>{CH.thinking=false;chUI()});
r=await g();t(r&&!r.dis&&r.b==="3","arkadaş oyunu: 792 puanla 3 hak "+JSON.stringify(r));
await p.click('#cCtl [data-chs="hint"]');await p.waitForTimeout(2500);
r=await p.evaluate(()=>({u:LS.get("kadraj_hu_g_ip1",0),hint:!!CH.hint,t:[...document.querySelectorAll('#toasts *')].map(x=>x.textContent).join("|")}));t(r.u===1&&r.hint&&/İpucu:/.test(r.t),"ipucu verildi, sayıldı "+JSON.stringify(r));
r=await g();t(r.b==="2","rozet 2 "+JSON.stringify(r));
await p.screenshot({path:SP+'ip'+W+'.png'});
await p.evaluate(()=>{LS.set("kadraj_hu_g_ip1",3);chUI()});r=await g();t(r.dis&&r.b==="","3 hak bitince gri");
r=await p.evaluate(()=>{S.profiles[S.uid].chess.r=1900;chUI();return chHintMax()});t(r===0,"1900 puanla 0 hak");
r=await p.evaluate(()=>{CH.li="x";chUI();const h=!!document.querySelector('#cCtl [data-chs="hint"]');CH.li=null;return h});t(!r,"Lichess oyununda ipucu düğmesi yok");
t(!errors.length,"hata yok "+errors.join("|"));console.log(ok+"/"+n);await b.close()})();
