/* 10.5.6: Rota kendiliğinden paylaşım yapar (önceden her açılışta hata verip duruyordu). node t.js <genişlik> [dark]; yapay zekâ taklit */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,dark=process.argv[3]==='dark';
(async()=>{const {b,p,errors}=await open(W,860,{dark,ui:dark?'vizor':'klasik'});let ok=0,no=0;const t=(n,v,x)=>{v?ok++:no++;console.log((v?'ok  ':'HATA ')+n+(v?'':' '+JSON.stringify(x)))};
const uy=[];p.on('console',m=>{if(/^rap/.test(m.text()))uy.push(m.text())});
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};settings.accent='cam';applyAccent();window.W=ms=>new Promise(r=>setTimeout(r,ms));Math.random=()=>.3;
 kAI.ready=()=>true;window.IST=0;kAI.ask=async()=>{IST++;return{text:window.YAN}};
 window.dene=async(y,{once=0,sil=1}={})=>{for(const x of Object.values(S.posts).filter(x=>x.uid==='bot:rota'&&x.auto)){await DB.del('posts/'+x.id);delete S.posts[x.id]}await W(80);if(once){await DB.set('posts/rota-eski',{uid:'bot:rota',at:now()-once*36e5,kind:'note',text:'eski not burada',bg:1,auto:1});await W(150)}LS.del('kadraj_rap');YAN=y;IST=0;const m=S.mode;S.mode='cloud';await rotaAutoPost();S.mode=m;await W(200);return Object.values(S.posts).filter(x=>x.uid==='bot:rota'&&x.auto&&x.id!=='rota-eski').map(x=>x.text)}});
let r=await p.evaluate(()=>dene('"Yağmurlu günde pencere kenarı tam fotoğraflık. Bugün ne çektiniz?"'));
t('Rota paylaşır',r.length===1&&r[0]==='Yağmurlu günde pencere kenarı tam fotoğraflık. Bugün ne çektiniz?',r);t('hata uyarısı yok',!uy.length,uy);
await p.evaluate(async()=>{tab('feed',1);closeAll();await W(700);document.querySelector('[data-pid^="rota-"]')?.scrollIntoView({block:'center'});await W(400)});
r=await p.evaluate(()=>{const e=document.querySelector('[data-pid^="rota-"]');return e&&[/rota/i.test(e.innerText),/pencere kenarı/.test(e.innerText),document.documentElement.scrollWidth<=innerWidth]});t('Akış\'ta Rota adıyla görünür',r&&r.every(Boolean),r);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/rota${W}.png`});
r=await p.evaluate(async()=>{const id=Object.keys(S.posts).find(x=>x.startsWith('rota-'));go('post',{id});await W(600);const a=/pencere kenarı/.test(document.querySelector('#main').innerText);await setMeta(id,{likes:{u1:now()}});await W(150);const l=!!metaOf(id).likes.u1;const y=await addComment(id,'evet yağdı');await W(200);const c=Object.values(metaOf(id).comments||{}).length;tab('feed',1);await W(300);return[a,l,c>0]});t('açılır, beğenilir, yorum yazılır',r.every(Boolean),r);
r=await p.evaluate(async()=>{const m=S.mode;S.mode='cloud';IST=0;await rotaAutoPost();S.mode=m;return IST});t('üç saat geçmeden yeniden sormaz',r===0,r);
r=await p.evaluate(()=>dene('Yeni bir not olur mu?',{once:3}));t('son paylaşımından 7 saat geçmeden paylaşmaz',r.length===0&&await p.evaluate(()=>IST)===0,r);
r=await p.evaluate(()=>dene('Yeni bir not daha geldi.',{once:9}));t('7 saatten sonra paylaşır',r.length===1,r);
r=await p.evaluate(()=>dene('**Kalın** yazı ve çok uzun bir cümle burada başlıyor ve bitiyor. '.repeat(8)));t('uzun yazı cümle sonunda biter',r.length===1&&r[0].length<=200&&/bitiyor\.$/.test(r[0])&&!/\*/.test(r[0]),r);
r=await p.evaluate(()=>dene(''));t('boş yanıt paylaşılmaz',r.length===0,r);
t('sayfa hatası yok',!errors.length,errors);console.log(ok+' geçti, '+no+' kaldı');await b.close();process.exit(no?1:0)})();
