/* hata5/4 çekirdek: NODE_PATH ve KADRAJ_HTML ile çalışır; eski kodda FAIL, yenide OK beklenir. node t.js [genişlik] [dark] */
const path=require('path');process.env.TZ='Europe/Istanbul';
const {open}=require('../m70/lib.js');
const W=+process.argv[2]||600,dark=process.argv[3]==='dark';let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,860,{ui:'klasik',dark});const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};settings.accent='cam';applyTheme()});
t(await ev(async()=>{YOL.now=()=>Date.parse('2026-12-31T12:00:00+03:00');LS.del('kadraj_yol_u1');tab('feed');await sleep(300);return /2026 yolculuğun/.test((document.querySelector('.yolc')||{}).innerText||'')}),'31 Aralık 2026 kartında biten yıl yazar');
t(await ev(()=>{Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});k718Clear();const a=!!document.querySelector('#overlay .layer');closeAll();ACT.clearcache();const c=!!document.querySelector('#overlay .layer');closeAll();return !a&&!c}),'internetsizken önbellek silme başlamaz');
t(await ev(()=>{Object.defineProperty(navigator,'onLine',{get:()=>true,configurable:true});k718Clear();const a=!!document.querySelector('#overlay .layer');closeAll();return a}),'internet varken eskisi gibi sorar');
await ev(()=>{OB.m.x1={cid:'c',key:'u:u2',at:Date.now(),p:{text:'a'},q:1};CMD.pX={v:'yarım yorum',c:null};tab('profile');go('settings');logout();[...document.querySelectorAll('#overlay button')].find(b=>/Çıkış yap/.test(b.textContent)).click()});await p.waitForTimeout(500);
t(await ev(()=>!OB.m.x1&&!CMD.pX),'sıradaki mesaj ve yarım yorum öteki hesaba geçmez');
for(let i=1;i<=2;i++){await ev(()=>{history.back()});await p.waitForTimeout(500);t(await ev(()=>!!document.querySelector('.auth')),'çıkıştan sonra '+i+'. geri: giriş ekranı yerinde')}
t(await ev(()=>kBack()===0&&!!document.querySelector('.auth')),'uygulamanın geri tuşu da giriş ekranını bozmaz');
t(await ev(()=>{const x=k=>'"'+'a'.repeat(k)+'"';localStorage.setItem('kadraj_wpc_a',x(9e5));let i=0,k=1e6;while(k>1){try{localStorage.setItem('kadraj_wp_d'+i++,x(k))}catch{k=Math.floor(k/2)}}S.uid='u1';draftSet('u:u2','yarım mesaj '.repeat(20));const r=draftOf('u:u2').length>100&&LS.set('kadraj_seen_ver',APP_V);for(let j=0;j<i;j++)LS.del('kadraj_wp_d'+j);return r}),'depolama doluyken taslak ve sürüm kaydı yazılır');
await ev(()=>{settings.accent='turkuaz';saveSettings()});await p.reload();await p.waitForTimeout(1200);
t(await ev(()=>document.documentElement.dataset.accent==='turkuaz'),'Turkuaz rengi yeniden açılışta korunur');
t(!errors.length,'sayfa hatası yok '+errors.slice(0,2));console.log(ok+'/'+n);await b.close()})().catch(e=>{console.log('PATLADI',String(e.message).slice(0,300));process.exit(1)});
