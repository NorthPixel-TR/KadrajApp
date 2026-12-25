/* 10.4.10: Shark 4.9 (yeni beyin i4), alt seviyeler ağsız aynı çalışır; Klasik'te sohbet açılırken sayfa yana taşmaz. node t.js <genişlik> [dark] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,dark=process.argv[3]==='dark';
(async()=>{const {b,p,errors}=await open(W,800,{dark,ui:dark?'vizor':'klasik'});let ok=0,no=0;const t=(n,v,x)=>{v?ok++:no++;console.log((v?'ok  ':'HATA ')+n+(v?'':' '+JSON.stringify(x)))};const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();settings.accent='cam';applyTheme();applyAccent();settings.chessEng='anka';go('chess');window.W=ms=>new Promise(r=>setTimeout(r,ms))});
await p.waitForTimeout(900);
let r=await ev(()=>document.querySelector('.c6bot [data-chs=botnew]').innerText.trim());t('lobide Shark 4.9',/Shark 4\.9/.test(r),r);
const F='r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
r=await ev(async f=>{await engineRun(f,{time:200,book:false});const o=[];for(const s of[600,1500]){const a=performance.now(),y=await engineRun(f,{time:s,book:false});o.push([s,Math.round(performance.now()-a),y.u,y.depth])}return o},F);
t('verilen süreyi kullanır, aşmaz',r.every(x=>x[1]>x[0]*.8&&x[1]<x[0]+400&&x[3]>7),r);
r=await ev(async()=>{const y=await engineRun('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',{time:1500,book:false});return y.u});t('matı görür',r==='d1d8',r);
r=await ev(async f=>{const y=await engineRun(f,{depth:8,net:false,book:false});return[y.u,y.score,y.nodes]},F);t('ağsız arama 4.2 ile aynı',r[0]==='e2a6'&&r[1]===-35,r);console.log('   ',r);
r=await ev(()=>[APP_VER,document.documentElement.scrollWidth<=innerWidth]);t('sürüm 6.4.10, taşma yok',r[0]==='6.4.10'&&r[1],r);
r=await ev(async()=>{const f=await fetch('anka.nnue');return(await f.arrayBuffer()).byteLength});t('yeni beyin (256)',r===394768,r);
r=await ev(async()=>{const E=engineRun,o=[];window.engineRun=engineRun=async(f,x)=>{o.push(x.time);return{u:CC.uci(CC.legal(CC.fromFen(f))[0]),score:0}};settings.chessLvA=4;settings.chessClock='1+0';settings.chessColor='w';chStartBot();await W(200);for(const k of[60000,12000,2500]){chNew('bot',{my:0,level:4,tc:'1+0'});CH.ak=CH.anka=1;chOpen();await W(80);CH.clk[8]=k;chUser(CC.fromUci(CH.g,'e2e4'));for(let i=0;i<30&&CH.moves.length<2;i++)await W(100)}engineRun=E;settings.chessClock='0';return o});t('süre azalınca hızlı oynar',r.length===3&&r[0]===2000&&r[1]<250&&r[2]===50,r);
r=await ev(async()=>{const o=[],w=sfInit(),f=w.postMessage.bind(w);w.postMessage=x=>{if(/^go/.test(x))o.push(x);f(x)};const F0='r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';await sfMove(F0,4,'',300);await sfMove(F0,4,'');return o});t('izleme "Hızlı": Usta da kısa düşünür',r[0]==='go movetime 300'&&r[1]==='go movetime 1600',r);
r=await ev(async()=>{const o=[];for(const u of['klasik','vizor']){settings.ui=u;vzApply();tab('chats');await W(500);openChat('u:u2');await W(40);o.push(document.documentElement.scrollWidth-innerWidth);await W(700)}return o});t('sohbet açılırken yana taşma yok',r.every(x=>x<=0),r);
t('sayfa hatası yok',!errors.length,errors);console.log(ok+' geçti, '+no+' kaldı');await b.close();process.exit(no?1:0)})();
