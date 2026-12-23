/* 10.0.1: sohbete yeniden girince aynı liste ikinci kez çizilmez, değişen liste çizilir. node t.js <genişlik> [dark] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,dark=process.argv[3]==='dark';
(async()=>{const {b,p,errors}=await open(W,800,{dark,ui:dark?'vizor':'klasik'});let ok=0,no=0;
const t=(n,v,x)=>{v?ok++:no++;console.log((v?'ok  ':'HATA ')+n+(v?'':' '+JSON.stringify(x)))};const ev=(f,a)=>p.evaluate(f,a);
await ev(async()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();settings.accent='cam';applyTheme();applyAccent();window.W=ms=>new Promise(r=>setTimeout(r,ms));
 window.cid=cidFor('u1','u2');for(let i=0;i<60;i++)await DB.set(`chats/${cid}/msgs/m${1000+i}`,{from:i%3?'u1':'u2',at:Date.now()-(200-i)*6e4,text:'mesaj '+i});
 const f=renderMsgs;window.N=0;renderMsgs=function(...a){N++;return f.apply(this,a)}});
let r=await ev(()=>[msgEq([{a:1,b:{c:[1]}}],[{a:1,b:{c:[1]}}]),msgEq([{a:1}],[{a:1,b:2}]),msgEq([{a:{x:1}}],[{a:{x:2}}]),msgEq([1],[1,2]),msgEq([null],[{}]),msgEq([],{})]);
t('karşılaştırma doğru',r[0]&&r.slice(1).every(x=>!x),r);
const gir=()=>ev(async()=>{go('chats');await W(400);N=0;openChat('u:u2');await W(1500);const m=$('#msgs');return{n:N,son:/mesaj 59|yeni/.test(m.innerText),alt:m.scrollHeight-m.scrollTop-m.clientHeight}});
await gir();r=await gir();t('ikinci girişte bir kez çizilir',r.n===1&&r.son,r);t('en altta açılır',r.alt<4,r);
r=await ev(async()=>{go('chats');await W(300);await DB.set(`chats/${cid}/msgs/m2000`,{from:'u2',at:Date.now(),text:'yeni mesaj'});openChat('u:u2');await W(1500);return/yeni mesaj/.test($('#msgs').innerText)});t('ayrıyken gelen mesaj görünür',r);
r=await ev(async()=>{go('chats');await W(300);await DB.update(`chats/${cid}/msgs/m1058`,{text:'değişti'});openChat('u:u2');await W(1500);return/değişti/.test($('#msgs').innerText)});t('ayrıyken düzenlenen mesaj görünür',r);
r=await ev(async()=>{await DB.update(`chats/${cid}/msgs/m1057`,{reacts:{u2:'fire'}});await W(500);return!!$('.mrow [data-rxl]')});t('açıkken gelen tepki görünür',r);
r=await ev(async()=>{go('chats');await W(300);openChat('u:can');await W(900);return $('#msgs').innerText.length>0});t('boş sohbet açılır',r);
t('sayfa hatası yok',!errors.length,errors);console.log(ok+' geçti, '+no+' kaldı');await b.close();process.exit(no?1:0)})().catch(e=>{console.log('ÇÖKTÜ',e.message);process.exit(2)});
