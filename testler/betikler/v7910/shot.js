// 7.9.1 Yozgat teması: ekran görüntüleri (gün/akşam/gece)
const {chromium}=require('playwright');const OUT=process.argv[2]||'.';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:700},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.route(/gstatic|googleapis|firebase|supabase/,r=>r.abort());
 await p.goto('file:///home/user/kadrajapp/index.html');await p.waitForFunction(()=>typeof bootLocal==='function');await p.addStyleTag({content:'#acil,#toasts{display:none!important}'});
 await p.evaluate(async()=>{await bootLocal();S.uid="u_b";await saveNewProfile("Bilal","bilolotr",null)});await p.waitForTimeout(900);
 await p.evaluate(()=>DB.update("profiles/"+S.uid,{pth:"yozgat"}));await p.waitForTimeout(500);
 for(const ph of ["gun","aksam","gece"]){await p.evaluate(ph=>{window.yzPhase=()=>ph;go("profile",{uid:S.uid})},ph);await p.waitForTimeout(1500);
  const el=await p.$('#main .prof>.pth');await el.screenshot({path:OUT+'/yz-'+ph+'.png'})}
 await p.screenshot({path:OUT+'/yz-sayfa.png'});console.log('errs',errs);await b.close()})();
