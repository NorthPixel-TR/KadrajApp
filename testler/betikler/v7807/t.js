// 7.8.7: zorunlu uygulama güncellemesi
const {chromium}=require('playwright');
let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m)};
async function run(b,w,sur,paket){const p=await b.newPage({viewport:{width:w,height:780}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.route(/gstatic|googleapis|firebase|supabase/,r=>r.abort());
 await p.addInitScript(([sur,paket])=>{window.__g=0;window.__br=0;if(sur==null)return;window.Capacitor={isNativePlatform:()=>true,Plugins:{KadrajGaleri:{surum:async()=>({surum:sur,paket}),guncelle:async()=>{window.__g++;return{ok:true}},ac:async()=>{window.__br++},addListener:()=>({remove(){}})}}}},[sur,paket]);
 await p.goto('file:///home/user/kadrajapp/index.html');await p.waitForFunction(()=>typeof bootLocal==='function');
 await p.addStyleTag({content:'#acil{display:none!important}'});
 await p.evaluate(async()=>{await bootLocal();S.uid="u_test";await saveNewProfile("Test","test",null)});await p.waitForTimeout(4200);
 return {p,errs}}
(async()=>{const b=await chromium.launch();const W=+(process.argv[2]||390);
 let {p,errs}=await run(b,W,10,"io.github.kadrajsosyalmedya.kadrajapp");
 T(await p.$('#overlay [data-layer="apkz"] #apzGo'),"eski uygulamada ekran açıldı");
 T((await p.textContent('#apzGo')).trim()==="Güncelle","yeni pakette düğme Güncelle");
 T((await p.textContent('.apkz p')).includes('sürüm 10'),"sürüm yazıyor");
 T(!(await p.$('#overlay [data-layer="apkz"] [data-act="close"]')),"kapatma yok");
 await p.keyboard.press('Escape');await p.waitForTimeout(150);T(await p.$('#overlay [data-layer="apkz"]'),"Esc kapatmıyor");
 await p.evaluate(()=>closeAll());await p.waitForTimeout(250);T(await p.$('#overlay [data-layer="apkz"]'),"closeAll sonrası geri geliyor");
 T(await p.$$eval('#overlay [data-layer="apkz"]',x=>x.length)===1,"tek ekran");
 await p.click('#apzGo');await p.waitForTimeout(300);T(await p.evaluate(()=>window.__g)===1,"Güncelle uygulama içinden indiriyor");
 await p.click('#apzBr');await p.waitForTimeout(200);T(await p.evaluate(()=>window.__br)===1,"Tarayıcıdan indir çalışıyor");
 // izin penceresi ekranın üstünde görünür
 await p.evaluate(()=>{Capacitor.Plugins.KadrajGaleri.guncelle=async()=>({izin:false})});await p.click('#apzGo');await p.waitForTimeout(300);
 const top=await p.evaluate(()=>{const d=[...document.querySelectorAll('#overlay .layer')].pop();const r=d.querySelector('button')?.getBoundingClientRect();if(!r)return false;const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return d.dataset.layer!=="apkz"&&d.contains(e)});
 T(top,"izin penceresi ekranın üstünde, tıklanabilir");
 T(await p.evaluate(()=>apkCheck(true))===true&&await p.$$eval('#overlay .layer',x=>x.filter(d=>d.dataset.layer==="apkz").length)===1,"eski günlük pencere ayrıca çıkmıyor");
 T(errs.length===0,"sayfa hatası yok "+errs.join(';'));await p.close();
 ({p,errs}=await run(b,W,9,"io.github.kadrajsosyalmedya.kadraj"));
 T((await p.textContent('#apzGo')).trim()==="İndir","eski pakette düğme İndir");await p.click('#apzGo');await p.waitForTimeout(200);T(await p.evaluate(()=>window.__br)===1,"eski pakette tarayıcıdan indiriyor");await p.close();
 ({p,errs}=await run(b,W,16,"io.github.kadrajsosyalmedya.kadrajapp"));T(!(await p.$('#overlay [data-layer="apkz"]')),"güncel uygulamada çıkmıyor");await p.close();
 ({p,errs}=await run(b,W,null,""));T(!(await p.$('#overlay [data-layer="apkz"]')),"tarayıcıda çıkmıyor");T(errs.length===0,"sayfa hatası yok");await p.close();
 console.log(`\n${ok}/${n}`);await b.close()})();
