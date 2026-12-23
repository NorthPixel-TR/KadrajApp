/* 10.0.0: Shark koç, sürüm numarası, Neler yeni. Gerçek Shark motoruyla. node t.js <genişlik> [dark] (SHOT=klasör) */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,dark=process.argv[3]==='dark';
(async()=>{const {b,p,errors}=await open(W,800,{dark,ui:dark?'vizor':'klasik'});let ok=0,no=0;
const t=(n,v,x)=>{v?ok++:no++;console.log((v?'ok  ':'HATA ')+n+(v?'':' '+JSON.stringify(x)))};
const ev=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms);const sh=n=>process.env.SHOT?p.screenshot({path:`${process.env.SHOT}/koc-${n}-${W}.png`}):0;
const M1='e2e4 e7e5 b1c3 f8c5 f1c4 d7d6 d1h5 g8f6 h5f7',M2='e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3e5 d8g5 e5f7 g5g2 h1f1 g2e4 c4e2 d4f3';
await ev(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();settings.accent='cam';applyTheme();applyAccent();window.W=ms=>new Promise(r=>setTimeout(r,ms))});await w(300);
let r=await ev(()=>[verShow('10.0.0'),verShow('10.1.2'),verShow('9.9.18'),verShow(100000),APP_NAME,verGap(90918),verGap(90800),wnItems().length]);
t('sürüm 6.0 görünür, eskisi iki sürüm geride sayılmaz',r[0]==='6.0'&&r[1]==='6.1.2'&&r[2]==='5.9.18'&&r[3]==='6.0'&&r[4]==='Karçal'&&r[5]===-1&&r[6]===-2&&r[7]===3,r);
await ev(()=>{LS.set('kadraj_koc_'+S.uid,null);LS.set(chhKey(),[]);go('chess')});await w(400);
r=await ev(()=>{const k=[...document.querySelectorAll('.c6koc')];return[k.length,k[0]&&k[0].innerText,document.documentElement.scrollWidth<=innerWidth]});
t('lobide Shark koç',r[0]===1&&/Kendi hatalarını/.test(r[1])&&r[2],r);
await ev(()=>document.querySelector('.c6koc').scrollIntoView({block:'center'}));await sh('lobi');
await ev(()=>ACT.koc());await p.waitForSelector('#kocB .c9say');
t('maç yokken açıklama ve düğme',await ev(()=>/Daha bakacak maçın yok/.test($('#kocB').innerText)&&!!$('#kocB .c9btn')));await sh('bos');
await ev(()=>closeLayer('koc'));
await ev(([a,c])=>{const n=Date.now();LS.set(chhKey(),[
 {at:n-1e3,k:'bot',my:8,op:'Shark · Basilisk',r:'l',why:'mat',n:9,mv:a.split(' '),o:''},
 {at:n-2e6,k:'online',my:0,op:'@cokuzunkullaniciadiolanarkadas',r:'l',why:'mat',n:14,mv:c.split(' '),o:''},
 {at:n-3e6,k:'local',my:0,op:'Aynı telefonda',r:'w',why:'mat',n:9,mv:a.split(' '),o:''},
 {at:n-4e6,k:'bot',my:0,op:'Stockfish · Acemi',r:'w',why:'mat',n:9,mv:a.split(' '),o:''}]);ACT.koc()},[M1,M2]);
await w(700);await sh('tara');t('bakarken ilerleme görünür',await ev(()=>!!$('#kocP')||!KOC._t.K.run));
await p.waitForFunction(()=>!KOC._t.K.run&&$$('.koc-m').length===3,null,{timeout:80000});
r=await ev(()=>{const d=KOC._t.rd();return{p:d.p.map(x=>[x.op,x.s,x.bs,x.tip,x.l,x.j]),m:$$('.koc-m').map(x=>x.innerText),g:Object.keys(d.g).length}});console.log(JSON.stringify(r));
t('aynı telefondaki maça bakmaz',r.g===3,r.g);t('mat yediren hamleyi bulur',r.p.some(x=>x[5]===7&&x[1]==='Af6'&&x[3]==='matver'),r.p);t('hatasız maçta "Büyük hata yok"',/Büyük hata yok/.test(r.m[2]),r.m);
r=await ev(()=>{const B=$('#kocB').getBoundingClientRect();return $$('#kocB *').filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.right>B.right+1||q.left<B.left-1)}).length});t('taşma yok',r===0,r);await sh('ev');
await ev(()=>$('.koc-m').click());await w(200);
const kare=async s=>{const q=await ev(s=>{const x=KOC._t.K.q[KOC._t.K.i],r=$('#c9Bd').getBoundingClientRect();let c='abcdefgh'.indexOf(s[0]),y=8-s[1];if(x.c===8){c=7-c;y=7-y}return[r.left+(c+.5)*r.width/8,r.top+(y+.5)*r.height/8]},s);await p.mouse.click(q[0],q[1]);await w(60)};
const oyna=async u=>{await kare(u.slice(0,2));await kare(u.slice(2,4))};
r=await ev(()=>{const B=$('#c9Bd').getBoundingClientRect(),n=$('.koc .c9acts').getBoundingClientRect();return[B.left>=0&&B.right<=innerWidth,n.bottom<=innerHeight,$('#kocB').innerText]});t('soru ekrana sığar',r[0]&&r[1]&&/Siyah sende/.test(r[2]),r);await sh('soru');
await ev(()=>{const K=KOC._t.K;K.i=K.q.findIndex(x=>x.j===7);KOC._t.ciz()});
await oyna('g8f6');t('maçtaki hamle yine yanlış sayılır',await ev(()=>/maçta oynadığın hamle/.test($('#kocB').innerText)));
await oyna('a7a6');await p.waitForFunction(()=>!KOC._t.K.d.bekle,null,{timeout:9000});t('kötü hamle kabul edilmez',await ev(()=>!KOC._t.K.d.ok&&/yetmiyor/.test($('#kocB').innerText)));
r=await ev(()=>KOC._t.K.q[KOC._t.K.i].b);await oyna(r);await w(100);
r=await ev(()=>{const x=KOC._t.K.q[KOC._t.K.i],y=KOC._t.rd().p.find(z=>z.id===x.id);return[KOC._t.K.d.ok,y.ok,y.due>Date.now(),$('#kocB').innerText]});t('doğru hamle; hata yapıldıysa öğrenilmedi sayılır',r[0]&&r[1]===0&&r[2]&&/Doğru!/.test(r[3])&&/önlüyordu|vez|at|kal/.test(r[3])&&!/yerleştiriyordu/.test(r[3]),r);await sh('dogru');
const gun=async()=>{const u=await ev(()=>{const T=KOC._t,d=T.rd(),x=d.p.find(z=>z.j===7&&z.c===8);x.due=0;T.wr(d);T.basla([x]);return x.b});await w(60);await oyna(u);return ev(()=>KOC._t.rd().p.find(z=>z.j===7&&z.c===8).ok)};
r=[await gun(),await gun()];t('iki ayrı günde hatasız = öğrendin',r[0]===1&&r[1]===2,r);
await ev(()=>$('[data-koc="ileri"]').click());await w(80);t('sonuç yazısı',await ev(()=>/Hepsi ilk denemede[\s\S]*artık öğrendin/.test($('#kocB').innerText)));await sh('son');
await ev(()=>$('#kocX').click());await w(80);t('geri tuşu önce listeye döner',await ev(()=>!!$('#kocB')&&/öğrendin/.test($('#kocB').innerText)));
await ev(()=>$('#kocX').click());await w(100);t('sonra kapanır',await ev(()=>!$('#kocB')));
await ev(async()=>{go('chess');await W(200);chNew('bot',{level:0,my:8,ak:1});go('chessgame')});await w(300);
r=await ev(async M=>{CH.thinking=true;const g=CC.fromFen(CC.START);CH.g=g;CH.moves=[];chReplay(M.split(' '));CH.over={over:true,result:'1-0',reason:'mat'};await chOver();await W(400);return[!!$('.c9end .c9co img[src*="shark"]'),CH._hAt,CH.moves.length]},M1);t('sonuç kartında Shark',r[0]&&r[1]&&r[2]===9,r);await sh('sonuc');
await ev(()=>c9Review());await p.waitForSelector('[data-c9="koc"]',{timeout:60000}).catch(()=>{});await sh('inceleme');
r=await ev(()=>[!!$('[data-c9="koc"]'),/Claude/.test($('#overlay').innerText)]);t('incelemede Hatalarımı çalış, Claude yazmıyor',r[0]&&!r[1],r);
await ev(()=>$('[data-c9="koc"]')?.click());await p.waitForSelector('#kocB').catch(()=>{});t('oradan koç açılır',await ev(()=>!!$('#kocB')&&!$('#c9RvB')));
await ev(()=>{closeAll();CH={li:'x',over:null,moves:[]};kocGo()});await w(100);t('Lichess maçı sürerken kapalı',await ev(()=>!$('#kocB')));
t('sayfa hatası yok',!errors.length,errors);console.log(ok+' geçti, '+no+' kaldı');await b.close();process.exit(no?1:0)})().catch(e=>{console.log('ÇÖKTÜ',e.message);process.exit(2)});
