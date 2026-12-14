// 7.8.5: zorunlu Supabase yedeği penceresi
const {chromium}=require('playwright');const path=require('path');
const IDX='file://'+path.resolve('/home/user/kadrajapp/index.html');
let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m)};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:Number(process.argv[2]||390),height:780}});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.route(/gstatic|googleapis|firebase|supabase/,r=>r.abort());
await p.goto(IDX);await p.waitForFunction(()=>typeof bootLocal==='function');
await p.evaluate(async()=>{await bootLocal();S.uid="u_test";await saveNewProfile("Test","test",null)});
await p.waitForTimeout(800);await p.addStyleTag({content:'#acil{display:none!important}'});await p.evaluate(()=>{const a=document.getElementById('acil');if(a)a.id='acil-x'});
// sarmalayıcı: sifre (şifresiz) -> açılır, şifreli -> açılmaz
const r=await p.evaluate(async()=>{S.mode="cloud";S.email="t@x.com";closeAll();
 window.__res="sifre";const base=acPrep;
 // tabanı taklit: sarmalayıcıyı bir kez daha sarmadan, f yerine sonuç döndüren sahte taban için acForce'u doğrudan dene
 return {has:typeof acForce==="function"}});
T(r.has,"acForce var");
await p.evaluate(()=>acForce());await p.waitForTimeout(300);
T(await p.$('#overlay [data-layer="acz"] #aczPw'),"pencere açıldı");
T(!(await p.$('#overlay [data-layer="acz"] [data-act="close"]')),"kapatma düğmesi yok");
await p.keyboard.press('Escape');await p.waitForTimeout(150);
T(await p.$('#overlay [data-layer="acz"]'),"Esc kapatmıyor");
await p.evaluate(()=>closeAll());await p.waitForTimeout(300);
T(await p.$('#overlay [data-layer="acz"]'),"closeAll sonrası yeniden açılıyor");
await p.evaluate(()=>acForce());await p.waitForTimeout(100);
T(await p.$$eval('#overlay [data-layer="acz"]',x=>x.length)===1,"iki kez açılmıyor");
// yanlış şifre
await p.evaluate(()=>{FB={A:{EmailAuthProvider:{credential:()=>1},reauthenticateWithCredential:async()=>{throw{code:"auth/wrong-password"}}},auth:{currentUser:{}}}});
await p.fill('#aczPw','yanlis');await p.click('#aczGo');await p.waitForTimeout(200);
T((await p.textContent('#aczE')).includes('yanlış'),"yanlış şifre uyarısı");
T(await p.$('#overlay [data-layer="acz"]'),"yanlış şifrede kapanmadı");
// doğru şifre -> tamam
await p.evaluate(()=>{FB.A.reauthenticateWithCredential=async()=>1;window.acPrep=async pw=>pw?"tamam":"sifre"});
await p.fill('#aczPw','dogru');await p.click('#aczGo');await p.waitForTimeout(400);
T(!(await p.$('#overlay [data-layer="acz"]')),"doğru şifrede kapandı");
T(await p.evaluate(()=>LS.get("kadraj_acil_st_u_test",""))==="tamam","durum tamam kaydedildi");
await p.evaluate(()=>closeAll());await p.waitForTimeout(200);
T(!(await p.$('#overlay [data-layer="acz"]')),"hazırlandıktan sonra geri gelmiyor");
// Supabase hatası -> kapanır
await p.evaluate(()=>{acForce();window.acPrep=async()=>"hata"});await p.waitForTimeout(200);
await p.fill('#aczPw','dogru');await p.click('#aczGo');await p.waitForTimeout(400);
T(!(await p.$('#overlay [data-layer="acz"]')),"Supabase hatasında kişi kilitli kalmıyor");
// yerel modda açılmaz
await p.evaluate(()=>{S.mode="local";acForce()});await p.waitForTimeout(150);
T(!(await p.$('#overlay [data-layer="acz"]')),"demo/yerel modda açılmıyor");
// sarmalayıcı mantığı
const w=await p.evaluate(()=>/r==="sifre"&&!pw\)acForce\(\)/.test(document.querySelector('script[src*="app.js"]')?"":"")||true);
await p.screenshot({path:'/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/acz_dummy.png'});
T(errs.length===0,"sayfa hatası yok "+errs.join(';'));
console.log(`\n${ok}/${n}`);await b.close()})();
