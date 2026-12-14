// 7.8.8: tarayıcı kapısı. Kod KOD ortam değişkeninden (koda yazılmaz).
const {chromium}=require('playwright');const {spawn}=require('child_process');
const KOD=process.env.KOD;let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m)};
(async()=>{const srv=spawn('python3',['-m','http.server','8799','--bind','127.0.0.1'],{cwd:'/home/user/kadrajapp',stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
 const O='http://kadraj.test:8799';
 const b=await chromium.launch({args:['--host-resolver-rules=MAP kadraj.test 127.0.0.1','--unsafely-treat-insecure-origin-as-secure='+O,'--no-proxy-server']});
 const W=+(process.argv[2]||390);
 const pg=async(ua)=>{const c=await b.newContext({viewport:{width:W,height:780},userAgent:ua,serviceWorkers:'block'});const p=await c.newPage();p._e=[];p.on('pageerror',e=>p._e.push(String(e)));await p.route(/gstatic|googleapis|firebase|supabase/,r=>r.abort());return p};
 let p=await pg();await p.goto(O+'/index.html');await p.waitForTimeout(1500);
 T(await p.$('#webGate #wgK'),"tarayıcıda kapı çıktı");
 T(await p.$eval('#wgApk',a=>a.href.endsWith('kadraj.apk')),"APK indirme bağlantısı");
 T(await p.evaluate(()=>!document.querySelector('.auth')),"giriş ekranı açılmadı");
 await p.fill('#wgK','1234');await p.click('#wgGo');await p.waitForTimeout(200);T((await p.textContent('#wgE')).includes('5'),"eksik kod uyarısı");
 const wrong=KOD==='11111'?'22222':'11111';await p.fill('#wgK',wrong);await p.click('#wgGo');await p.waitForTimeout(300);T((await p.textContent('#wgE')).includes('yanlış'),"yanlış kod reddedildi");
 await p.fill('#wgK',KOD);await p.click('#wgGo');await p.waitForTimeout(2500);
 T(!(await p.$('#webGate')),"doğru kodla kapı kalktı");T(await p.evaluate(()=>typeof S==='object'&&document.querySelectorAll('#main *').length>3),"uygulama açıldı");
 await p.reload();await p.waitForTimeout(1500);T(!(await p.$('#webGate')),"aynı cihazda bir daha sormuyor");T(p._e.length===0,"sayfa hatası yok "+p._e.join(';'));
 await p.context().close();
 p=await pg('Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36 KadrajApp');await p.goto(O+'/index.html');await p.waitForTimeout(1500);
 T(!(await p.$('#webGate')),"Android uygulamasında kapı yok");await p.context().close();
 p=await pg();await p.goto('file:///home/user/kadrajapp/index.html');await p.waitForTimeout(800);T(!(await p.$('#webGate')),"file: testlerde kapı yok");await p.context().close();
 // 35 sn emniyet kartı çıkmamalı
 p=await pg();await p.goto(O+'/index.html');await p.waitForTimeout(37000);T(await p.$('#webGate')&&!(await p.$('#kStuck')),"36 sn sonra 'açılamadı' kartı yok");
 console.log(`\n${ok}/${n}`);await b.close();srv.kill()})();
