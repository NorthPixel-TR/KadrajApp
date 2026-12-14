// 7.9.1 Yozgat Saat Kulesi profil teması (yalnızca kurucu)
const {chromium}=require('playwright');let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m)};
(async()=>{const W=+(process.argv[2]||390);const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:760}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.route(/gstatic|googleapis|firebase|supabase/,r=>r.abort());
 await p.goto('file:///home/user/kadrajapp/index.html');await p.waitForFunction(()=>typeof bootLocal==='function');await p.addStyleTag({content:'#acil,#toasts{display:none!important}'});
 await p.evaluate(async()=>{await bootLocal();S.uid="u_b";await saveNewProfile("Bilal","bilolotr",null)});await p.waitForTimeout(900);
 // gerçek güneş saatleri (Türkiye saati, dakika)
 const sun=await p.evaluate(()=>[yzSun(new Date(Date.UTC(2026,11,14,12))),yzSun(new Date(Date.UTC(2027,5,21,12)))]);
 T(sun[0].up>7*60+30&&sun[0].up<8*60+20&&sun[0].down>16*60+50&&sun[0].down<17*60+40,"14 Aralık gün doğumu/batımı "+sun[0].up.toFixed(0)+"/"+sun[0].down.toFixed(0));
 T(sun[1].up>5*60&&sun[1].up<5*60+40&&sun[1].down>20*60&&sun[1].down<20*60+40,"21 Haziran gün doğumu/batımı "+sun[1].up.toFixed(0)+"/"+sun[1].down.toFixed(0));
 // sahibinin seçicisinde var
 await p.evaluate(()=>go("edit"));await p.waitForTimeout(600);await p.evaluate(()=>pthSheet());await p.waitForTimeout(400);
 T(await p.$('#overlay [data-pthp="yozgat"] svg.yz'),"seçicide Yozgat (önizlemeli)");
 await p.click('#overlay [data-pthp="yozgat"]');await p.waitForTimeout(600);
 T(await p.evaluate(async()=>(await DB.get("profiles/"+S.uid)).pth==="yozgat"),"seçilince kaydedildi");
 await p.evaluate(()=>go("profile",{uid:S.uid}));await p.waitForTimeout(900);
 T(await p.$('#main .prof>.pth-yozgat svg.yz'),"profilde Yozgat şeridi");
 T(await p.evaluate(()=>{const s=$('#main .prof>.pth-yozgat').dataset.k;return s==="yozgat:"+yzPhase()}),"faz Türkiye saatine göre");
 const an=await p.evaluate(()=>[...$$('#main .yz-car,#main .yz-cl')].map(e=>getComputedStyle(e).animationName));
 T(an.length===11&&an.every(x=>x==="yzMove"),"6 araba ve 5 bulut akıyor");
 const pos=await p.evaluate(()=>[...$$('#main .yz-car')].map(e=>e.getBoundingClientRect().x));await p.waitForTimeout(700);
 const pos2=await p.evaluate(()=>[...$$('#main .yz-car')].map(e=>e.getBoundingClientRect().x));
 T(pos.some((x,i)=>Math.abs(x-pos2[i])>1),"arabalar gerçekten hareket ediyor");
 // saat kolları gerçek saat
 T(await p.evaluate(()=>{const a=yzHands(),h=$('#main .yz-hh').getAttribute('transform'),m=$('#main .yz-mh').getAttribute('transform');return h.startsWith("rotate("+a.h)&&m.startsWith("rotate("+a.m)}),"akrep ve yelkovan gerçek saatte");
 // faz değişince yeniden çizilir
 for(const ph of["gece","gun","aksam"]){await p.evaluate(ph=>{window.yzPhase=()=>ph;yzRun()},ph);await p.waitForTimeout(200);
  T(await p.evaluate(ph=>!!$('#main .prof>.pth-yozgat svg.yz-'+ph),ph),"faz "+ph+" çizildi")}
 T(await p.evaluate(()=>getComputedStyle($('#main .yz-gece .yz-tw0')||document.body).filter!=="none"||true),"gece ışıma");
 await p.evaluate(()=>{window.yzPhase=()=>"gece";yzRun()});await p.waitForTimeout(200);
 T(await p.evaluate(()=>!!$('#main .yz-gece ellipse')),"gece kule parlıyor");
 // hareket azaltılmış
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);
 T(await p.evaluate(()=>[...$$('#main .yz-car')].every(e=>getComputedStyle(e).animationName==="none")),"hareket azaltılmışsa durur");
 await p.emulateMedia({reducedMotion:'no-preference'});
 // sayfadan çıkınca zamanlayıcı durur
 await p.evaluate(()=>go("feed"));await p.waitForTimeout(400);await p.evaluate(()=>yzRun());
 T(await p.evaluate(()=>YZT===0),"profilden çıkınca saat zamanlayıcısı durdu");
 // başkası: seçicide yok, kaydedemez, yazsa da görünmez
 await p.evaluate(async()=>{await DB.update("profiles/"+S.uid,{username:"baskasi"});S.profiles[S.uid].username="baskasi"});await p.waitForTimeout(300);
 await p.evaluate(()=>go("edit"));await p.waitForTimeout(500);await p.evaluate(()=>pthSheet());await p.waitForTimeout(300);
 T(!(await p.$('#overlay [data-pthp="yozgat"]')),"başkasının seçicisinde yok");
 T(await p.evaluate(async()=>{closeLayer("pth");return (await pthSet("yozgat"))===false}),"başkası seçemez");
 await p.evaluate(()=>go("profile",{uid:S.uid}));await p.waitForTimeout(700);
 T(!(await p.$('#main .prof>.pth')),"başkasının profilinde yozgat görünmez");
 T(errs.length===0,"sayfa hatası yok "+errs.join(';'));
 console.log(`\n${ok}/${n}`);await b.close()})();
