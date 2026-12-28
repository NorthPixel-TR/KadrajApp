/* 10.7.4: rozetler derin denetimle verilir, Kadraj'ın eski satranç motoru kalmadı. Gerçek Stockfish ve Shark. node t.js <genişlik> [dark] [klasik] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,dark=process.argv.includes('dark'),ui=process.argv.includes('klasik')?'klasik':'vizor';
/* eski yöntemin haksız yere kötü dediği, 5 sn'lik Stockfish'in iyi bulduğu Usta hamleleri */
const IYI=[["8/6p1/3p3k/5q2/5P1p/5Q2/7K/8 b - - 3 64","f5g6"],["2r3k1/1q2p2p/4Ppp1/3R4/2r2P2/1Pp5/2P3PP/1K1QR3 b - - 0 31","b7a8"],["r5r1/1ppkb3/p5q1/3Pp2P/4p3/2P5/PP2Q1NP/R4R1K b - - 0 25","g6g4"],["3q2kr/pp2b1p1/2p1p1Pp/4P2Q/4N1P1/3r4/1P3B1P/5RK1 w - - 2 26","e4c3"],["4k2r/R4p2/3b4/7p/6N1/6P1/4r2P/5R1K b - - 1 37","d6b8"],["r1b1k1r1/p3np2/1pnq4/3pp1B1/5PPP/P1pQ4/2P1N3/1R2KB1R w Kq - 0 20","e2c3"],["4k1r1/1p2bp2/r1p3p1/2nPP1Np/p6P/P1B1P1P1/1PB1K3/5R2 w - - 0 26","e3e4"],["r1b4r/1p5p/2p1kp2/p2np3/1b3P2/1BN5/1PPP2PP/R1B2RK1 b - - 0 14","c8d7"]];
const KOTU=[["r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3","a7a6"],["rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2","d1g4"],["r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4","c4f7"]];
(async()=>{let ok=0,no=0;const t=(n,v,x)=>{v?ok++:no++;console.log((v?'ok  ':'HATA ')+n+(v?'':' '+JSON.stringify(x)))};
const ac=async bl=>{if(bl)process.env.KBLOCK=bl;else delete process.env.KBLOCK;const o=await open(W,800,{dark,ui});await o.p.evaluate(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();settings.accent='cam';settings.kar26=false;applyTheme();applyAccent();window.W=ms=>new Promise(r=>setTimeout(r,ms));window.TO=[];const f=toast;toast=function(x,...a){TO.push(String(x));return f(x,...a)};go('chess')});await o.p.waitForTimeout(700);return o};
const G=process.env.SHOT;
const ana=async()=>{const {b,p,errors}=await ac();const ev=(f,a)=>p.evaluate(f,a);const net=[];p.on('request',q=>net.push(q.url()));
 let r=await ev(()=>[typeof CC.search,typeof CC.evaluate,...['cwOld','packR','rvLocal','chcOn','chcBot','CHC_LV','chBubble','chMood'].map(n=>{try{return eval('typeof '+n)}catch{return'undefined'}})]);t('eski motor ve Clawd/Rota rakipleri yok',r.every(x=>x==='undefined'),r);
 r=await ev(async()=>(await fetch('motor.js')).status);t('motor.js yok',r===404,r);
 const puan=(L)=>ev(async L=>{const o=[];for(const[f,u]of L){const g=CC.fromFen(f),P={st:f,n:1,f:[f],k:[CC.toFen(g,true)],sd:[g.turn],res:[]},m=CC.fromUci(g,u);CH={mode:'local',moves:[],g};RVS.iz={};await rvEval(f,P.k[0],u);const r=rvClassify(P,0,[{u,m,san:CC.san(g,m)}]);o.push([u,r&&r.c,r&&+r.l.toFixed(3)])}CH=null;RVS.iz=null;return o},L);
 r=await puan(IYI);t("Usta'nın 8 iyi hamlesine kötü rozet yok",r.every(x=>x[1]&&!['in','mi','bl','ms','mw'].includes(x[1])),r);console.log('   ',r.map(x=>x[0]+' '+x[1]).join(', '));
 r=await puan(KOTU);t('gerçek hatalar yine yakalanıyor',r.every(x=>['in','mi','bl','mw'].includes(x[1])),r);console.log('   ',r.map(x=>x[0]+' '+x[1]).join(', '));
 /* Usta'yla maç: botun hamlelerine kötü rozet basılmaz, listede eski ? işareti yok */
 r=await ev(async()=>{settings.chessEng='sf';settings.chessLevel=4;settings.chessColor='w';settings.chessClock='0';settings.chessReview='live';chStartBot();await W(500);for(let k=0;k<5;k++){const y=await engineRun(CC.toFen(CH.g),{time:300,keys:CH.keys});const m=CC.fromUci(CH.g,y.u);chUser(m);for(let i=0;i<60&&(CH.thinking||CH.g.turn!==0);i++)await W(100)}for(let i=0;i<100&&c9Pending(rvPos());i++)await W(100);await W(300);const P=rvClassAll();return{n:CH.moves.length,c:P.res.map(x=>x&&x.c),em:document.querySelectorAll('#cMoves em:not(.rvq)').length,rz:!!document.querySelector('#cRv .rvbd'),ad:document.querySelector('#top h1')?.textContent}});
 t("Usta'yla maç: 10 hamle, hepsi rozetli",r.n===10&&r.c.length===10&&r.c.every(Boolean),r);t("Usta'ya kötü rozet yok",r.c.filter((x,i)=>i%2).every(x=>!['in','mi','bl','ms','mw'].includes(x)),r);t('listede eski işaret yok, tahtada rozet var',!r.em&&r.rz,r);
 if(G)await p.screenshot({path:`${G}/mac${W}${dark?'k':''}.png`});
 /* Tekrar dene: listede olmayan hamle o an puanlanır */
 r=await ev(async()=>{const f='6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';chNew('local',{fen:f});const g=CH.g;chApply(CC.fromUci(g,'g1f1'));const P=rvPos();RVS.iz={};await rvEval(P.f[0],P.k[0],'g1f1');const c=rvClassify(P,0).c;const y=CC.legal(CC.fromFen(f)).map(CC.uci).find(u=>!rvVar(P.k[0],u));/* listede olmayan bir hamle */const v0=rvVar(P.k[0],y);await rvEval(P.f[0],P.k[0],y);RVS.iz=null;return[c,v0,rvVar(P.k[0],y),rvVar(P.k[0],'g1f1'),RVS.cache.get(P.k[0])[0].u]});
 t('sonradan sorulan hamle eklenir, eskisi kalır',r[1]===false&&r[2]&&r[3]&&r[4]==='d1d8',r);t('kaçan mat görülür',['ms','mw','bl'].includes(r[0]),r);
 /* analiz tahtası */
 await ev(()=>{CH=null;go('chess');anGo({moves:['e2e4','e7e5','d1g4']})});await p.waitForTimeout(4500);
 r=await ev(()=>[document.querySelector('#anIn .an-cl')?.textContent,!!document.querySelector('.an-bdg .rvi'),RVS.an]);t('analiz tahtasında rozet aynı karardan',/Hata|Hatalı/.test(r[0]||'')&&r[1]&&r[2]===1,r);
 if(G)await p.screenshot({path:`${G}/analiz${W}${dark?'k':''}.png`});
 r=await ev(async()=>{closeLayer('analiz');await W(200);const a=RVS.an;go('feed');await W(500);return[a,RVS.sf]});t('satrançtan çıkınca rozet motoru kapanır',r[0]===0&&!r[1],r);
 await ev(()=>{go('chess')});await p.waitForTimeout(600);if(G)await p.screenshot({path:`${G}/lobi${W}${dark?'k':''}.png`});
 r=await ev(()=>[document.querySelectorAll('.c6bot .copp button').length,document.querySelectorAll('.c6bot .lvl').length,document.documentElement.scrollWidth<=innerWidth,/Rota|Clawd/.test(document.querySelector('#main').innerText)]);t('lobi yerinde, Rota ve Clawd geçmiyor',r[0]===2&&r[1]===5&&r[2]&&!r[3],r);
 t('sayfa hatası yok',!errors.length,errors);await b.close()};
const oyna=async(eng,ad)=>[eng,ad];
const sharkYok=async()=>{const {b,p,errors}=await ac('/anka.js');const ev=(f,a)=>p.evaluate(f,a);
 let r=await ev(async()=>{settings.chessEng='anka';settings.chessLvA=1;settings.chessColor='w';chStartBot();await W(500);chUser(CC.fromUci(CH.g,'e2e4'));await W(3500);return[CH.thinking,CH.moves.length,TO.join('|')]});t('Shark açılamazsa söyler, donmaz',!r[0]&&r[1]===1&&/Shark açılamadı/.test(r[2]),r);
 r=await ev(async()=>{CH=null;settings.chessEng='sf';settings.chessLevel=1;chStartBot();await W(500);chUser(CC.fromUci(CH.g,'e2e4'));for(let i=0;i<120&&CH.moves.length<2;i++)await W(100);const n=CH.moves.length;TO=[];await chessAct('hint');return[n,TO.join('|'),CH.hu|0]});t('Stockfish yine oynar; ipucu açılamadı der ve sayılmaz',r[0]===2&&/açılamadı/.test(r[1])&&!r[2],r);await b.close()};
const sfYok=async()=>{const {b,p}=await ac('/stockfish/sf.js');const ev=(f,a)=>p.evaluate(f,a);
 let r=await ev(async()=>{settings.chessEng='sf';settings.chessLevel=2;settings.chessColor='w';chStartBot();await W(400);chUser(CC.fromUci(CH.g,'e2e4'));for(let i=0;i<200&&CH.moves.length<2;i++)await W(100);await W(300);return[CH.moves.length,CH.anka,document.querySelector('#cplT').innerText]});t('Stockfish açılamazsa Shark oynar ve adı yazar',r[0]===2&&r[1]===1&&/Shark/.test(r[2]),r);
 r=await ev(async()=>{for(let i=0;i<250&&c9Pending(rvPos());i++)await W(100);return[c9Pending(rvPos()),RVS.sf]});t('rozetler Shark ile biter',r[0]===0,r);await b.close()};
await ana();await sharkYok();await sfYok();
console.log(ok+' geçti, '+no+' kaldı');process.exit(no?1:0)})();
