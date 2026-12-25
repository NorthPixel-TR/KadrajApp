/* 10.0.3, 10.4.19: yeniden ölçülen seviye puanları. node t.js <genişlik> [dark] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,dark=process.argv[3]==='dark';
(async()=>{const {b,p,errors}=await open(W,800,{dark,ui:dark?'vizor':'klasik'});let ok=0,no=0;const t=(n,v,x)=>{v?ok++:no++;console.log((v?'ok  ':'HATA ')+n+(v?'':' '+JSON.stringify(x)))};const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();settings.accent='cam';applyTheme();applyAccent();window.W=ms=>new Promise(r=>setTimeout(r,ms))});
let r=await ev(()=>[CLEVELS.map(x=>x.r),AK_LV.map(x=>x.r)]);
t('puanlar',String(r[0])==='250,1550,2550,3050,3500'&&String(r[1])==='250,1750,2100,2600,3250',r);
for(const [e,x] of [['sf',['2550','3050','3500']],['anka',['1750','2600','3250']]]){
 r=await ev(async e=>{settings.chessEng=e;tab('feed');await W(200);go('chess');await W(800);const q=[...document.querySelectorAll('.c6bot button')];return[document.querySelector('.c6bot').innerText,q.filter(z=>z.scrollWidth>z.clientWidth+1).map(z=>z.innerText),document.querySelector('#main').scrollWidth-document.querySelector('#main').clientWidth]},e);
 t(e+' lobisinde yeni puanlar, taşma yok',x.every(y=>r[0].includes(y))&&!r[1].length&&r[2]<=0,r);if(process.env.RES)await p.screenshot({path:process.env.RES+'/'+e+W+'.png'})}
r=await ev(async()=>{settings.chessLvA=4;settings.chessColor='w';settings.chessEng='anka';chStartBot();await W(900);return document.querySelector('#main').innerText});
t('oyunda Leviathan · 3250',/Leviathan · 3250|3250/.test(r),r);
t('sayfa hatası yok',!errors.length,errors);console.log(ok+' geçti, '+no+' kaldı');await b.close();process.exit(no?1:0)})();
