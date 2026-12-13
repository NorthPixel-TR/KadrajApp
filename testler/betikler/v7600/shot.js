// Vampir Köylü ekran görüntüleri: node shot.js <klasör>
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const HTML='/home/user/kadrajapp/index.html',BASE='http://kadraj.test/',OUT=process.argv[2]||'.';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(BASE)){const q=decodeURIComponent(new URL(u).pathname);if(q==='/'||q==='/index.html')return r.fulfill({body:fs.readFileSync(HTML),contentType:'text/html; charset=utf-8'});const f=path.join(path.dirname(HTML),q);if(fs.existsSync(f))return r.fulfill({body:fs.readFileSync(f)});return r.fulfill({status:404,body:''})}return r.abort()});
 await p.goto(BASE+'index.html');await p.waitForTimeout(1200);
 await p.evaluate(async()=>{await bootLocal();await DB.set("profiles/u1",{uid:"u1",username:"bilal",name:"Bilal Kara",following:{},createdAt:Date.now()});S.uid="u1";await enterApp(false);closeAll();await new Promise(r=>vkGo(K=>{K._t.set({TR:2500,TN:60000,TM:2500,TD:60000,TX:2500});K.open();r()}))});
 await p.waitForTimeout(700);await p.screenshot({path:OUT+'/1menu.png'});
 await p.click('[data-vk="solo"]');await p.waitForTimeout(900);await p.screenshot({path:OUT+'/2rol.png'});
 await p.waitForFunction(()=>JSON.parse(KOY._t.R().d.s).ph==="gece",null,{timeout:6000});await p.waitForTimeout(2500);await p.screenshot({path:OUT+'/3gece.png'});
 const en=await p.evaluate(()=>[...document.querySelectorAll('#vkPl .vk-p:not(:disabled)')].map(b=>b.dataset.vk));await p.click(`[data-vk="${en[0]}"]`);
 await p.waitForFunction(()=>JSON.parse(KOY._t.R().d.s).ph==="sabah",null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(400);await p.screenshot({path:OUT+'/4sabah.png'});
 await p.waitForFunction(()=>JSON.parse(KOY._t.R().d.s).ph==="gun",null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(9000);await p.screenshot({path:OUT+'/5gun.png'});
 await b.close()})();
