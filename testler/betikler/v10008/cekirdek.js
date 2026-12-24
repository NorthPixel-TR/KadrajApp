/* 10.0.8 çekirdek: sessiz mod bandı, Lichess bağlantısı hesaba ait, bağlantı yokken açılış. node cekirdek.js [genişlik] [dark] [vizor] */
const {open}=require('../m70/lib.js');
const W=+process.argv[2]||600,dark=process.argv.includes('dark'),ui=process.argv.includes('vizor')?'vizor':'klasik';let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK   ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,860,{ui,dark});const ev=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms);
await ev(()=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};settings.accent='cam';settings.quietBy={u1:Date.now()+3500};saveSettings();applyTheme();return enterApp(false)});await w(500);
t(await ev(()=>!!document.querySelector('.qmb')),'sessiz mod bandı görünür');await w(4500);t(await ev(()=>!quietOn()&&!document.querySelector('.qmb')),'yeniden açılıştan sonra süre dolunca bant kalkar');
const r=await ev(async()=>{const gec=async u=>{teardownUser();S.authed=false;S.uid=u;await enterApp(false)},o={};LS.set('kadraj_li',{t:'lip_a',u:'bilal',r:2100});await enterApp(false);o.a=liLinked();await gec('u2');o.b=liLinked();if(liLinked())liSync(LS.get('kadraj_li',{}).r);o.bp=chessStats('u2').r;await gec('u1');o.a2=liLinked()&&LS.get('kadraj_li').r===2100;LS.del('kadraj_li');await gec('u2');await gec('u1');o.a3=liLinked();return o});
t(r.a,'bağlı hesapta Lichess açık');t(!r.b&&r.bp!==2100,'öteki hesaba Lichess puanı yazılmaz ('+r.bp+')');t(r.a2,'hesaba dönünce bağlantı yerinde');t(!r.a3,'kesilen bağlantı geri gelmez');
const kp=await ev(()=>{const D=Date,sab=+new D(2027,0,1,0,30),n0=D.now;D.now=()=>sab;try{return capRowHtml({capAt:0}).match(/min="([^"]*)"/)[1]}finally{D.now=n0}});
t(kp==='2027-01-02','1 Ocak 00:30: kapsül için en erken gün yarın ('+kp+')');
await ev(()=>{LS.del('kadraj_demo');LS.del('kadraj_fb_cfg')});await p.reload();/* tarayıcıdaki web kapısı boot'u durdurur; uygulamadaki gibi aç */await ev(()=>{document.querySelector('#webGate')?.remove();webGateNeed=()=>false;boot()});await p.waitForFunction(()=>/Kadraj'ı kur|Bağlanılamadı/.test(document.querySelector('#main').innerText),null,{timeout:30000}).catch(()=>{});
const x=await ev(()=>document.querySelector('#main').innerText);t(/Bağlanılamadı/.test(x)&&!/Firebase/.test(x),'bağlantı yokken kurulum ekranı çıkmaz');
await ev(()=>{window.__iz=1;dispatchEvent(new Event('online'))});await w(3000);t(await ev(()=>!window.__iz),'bağlantı gelince kendiliğinden yeniden açılır');
t(!errors.length,'sayfa hatası yok '+errors.slice(0,2));console.log(ok+'/'+n);await b.close()})().catch(e=>{console.log('PATLADI',String(e.message).slice(0,300));process.exit(1)});
