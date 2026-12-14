// 7.9.0: sohbette ortak liste
const {chromium}=require('playwright');
let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m)};
function wav(sec){const sr=8000,N=sr*sec,b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);for(let i=0;i<N;i++)b.writeInt16LE(Math.round(Math.sin(i/8)*3000),44+i*2);return b}
(async()=>{const W=+(process.argv[2]||390);const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:W,height:800}});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.route(/gstatic|googleapis|firebase|supabase/,r=>r.abort());
 await p.route(/audio-ssl\.itunes\.apple\.com/,r=>r.fulfill({status:200,contentType:'audio/wav',body:wav(1)}));
 await p.goto('file:///home/user/kadrajapp/index.html');await p.waitForFunction(()=>typeof bootLocal==='function');
 await p.addStyleTag({content:'#acil{display:none!important}'});
 await p.evaluate(async()=>{await bootLocal();S.uid="u_test";await saveNewProfile("Test","test",null)});await p.waitForTimeout(800);
 const key=await p.evaluate(async()=>{const u2="u_iki";await DB.set("profiles/"+u2,{uid:u2,username:"iki",name:"İki",createdAt:now(),following:{}});
  const cid=cidFor(S.uid,u2);await DB.set("chats/"+cid,{members:[S.uid,u2].sort(),updatedAt:now(),last:{text:"selam",from:u2,at:now()}});await new Promise(r=>setTimeout(r,400));go("chat",{key:"u:"+u2});return "u:"+u2});
 await p.waitForTimeout(700);
 await p.evaluate(k=>chatInfo(k),key);await p.waitForTimeout(400);
 T(await p.$('#overlay [data-layer="cinfo"] [data-ci="pl"]'),"Ayrıntılar'da Ortak liste satırı");
 await p.click('#overlay [data-ci="pl"]');await p.waitForTimeout(300);
 T(await p.$('#overlay [data-layer="plist"] .ci-empty'),"boş liste yazısı");
 // itPick'i taklit et
 await p.evaluate(()=>{let i=0;window.itPick=(cur,on)=>{i++;on({u:"it:10"+i,t:"Şarkı "+i,p:"https://audio-ssl.itunes.apple.com/a"+i+".m4a",a:null,e:0,s:0})}});
 await p.click('#plAdd');await p.waitForTimeout(500);await p.click('#plAdd');await p.waitForTimeout(500);
 T(await p.$$eval('#overlay .pl-it',x=>x.length)===2,"iki şarkı eklendi");
 const doc=await p.evaluate(async k=>{const c=await DB.get("chats/"+keyInfo(k).cid);return Object.values(c.pl||{}).filter(Boolean).map(v=>[v.t,v.by])},key);
 T(doc.length===2&&doc.every(x=>x[1]==="u_test"),"belgeye yazıldı (by)");
 await p.waitForTimeout(500);
 T(await p.evaluate(()=>(S.msgs||[]).some(m=>m.sys==="pl"&&/ortak listeye ekledi: Şarkı 1/.test(m.text))),"sohbete not düştü");
 await p.evaluate(()=>{window.itPick=(c,on)=>on({u:"it:101",t:"Şarkı 1",p:"https://audio-ssl.itunes.apple.com/a1.m4a",a:null,e:0,s:0})});await p.click('#plAdd');await p.waitForTimeout(400);
 T(await p.$$eval('#overlay .pl-it',x=>x.length)===2,"aynı şarkı iki kez eklenmiyor");
 // hepsini çal: ilk biter, ikinciye geçer
 await p.click('#plAll');await p.waitForTimeout(500);
 T(await p.evaluate(()=>!!IT.el&&IT.el.closest('.pl-it')&&IT.el.closest('.pl-it').querySelector('.pl-n').textContent==="1"),"1. şarkı çalıyor");
 await p.waitForTimeout(2200);
 T(await p.evaluate(()=>!!IT.el&&IT.el.closest('.pl-it').querySelector('.pl-n').textContent==="2"),"2. şarkıya kendisi geçti");
 await p.waitForTimeout(2200);
 T(await p.evaluate(()=>!PLQ.on&&!IT.el),"liste bitince durdu");
 T((await p.textContent('#plAll')).includes('Hepsini çal'),"düğme geri döndü");
 // kaldır
 await p.click('#overlay [data-plx]');await p.waitForTimeout(400);
 T(await p.$$eval('#overlay .pl-it',x=>x.length)===1,"kaldır çalışıyor");
 // başkasının şarkısında kaldır yok
 await p.evaluate(async k=>{const cid=keyInfo(k).cid;await DB.update("chats/"+cid,{pl:{pz:{u:"it:999",t:"Onun şarkısı",p:"https://audio-ssl.itunes.apple.com/z.m4a",a:null,e:0,s:0,by:"u_iki",at:now()}}});await new Promise(r=>setTimeout(r,400));S.chats[cid]=await DB.get("chats/"+cid);$('#overlay [data-layer="plist"]')&&$$('#overlay [data-layer="plist"]')[0]._plPaint&&0},key);
 await p.evaluate(()=>{closeLayer("plist")});await p.evaluate(k=>plSheet(k),key);await p.waitForTimeout(300);
 const rows=await p.$$eval('#overlay .pl-it',x=>x.map(r=>[r.textContent.includes('Onun şarkısı'),!!r.querySelector('[data-plx]')]));
 T(rows.some(r=>r[0]&&!r[1]),"başkasının şarkısında Kaldır yok");
 // kapatınca çalma durur
 await p.click('#plAll');await p.waitForTimeout(300);await p.evaluate(()=>closeLayer("plist"));await p.waitForTimeout(200);
 T(await p.evaluate(()=>!PLQ.on&&!IT.el),"pencere kapanınca durdu");
 // çocukta açık içerik görünmez
 T(await p.evaluate(()=>{const pr=S.profiles[S.uid],o=pr.child;pr.child=Date.now();const r=plList({pl:{a:{u:"it:1",t:"x",p:"https://audio-ssl.itunes.apple.com/1.m4a",e:1,at:1},b:{u:"it:2",t:"y",p:"https://audio-ssl.itunes.apple.com/2.m4a",e:0,at:2}}}).length;pr.child=o;return r===1}),"Çocuk Modu'nda açık içerik gizli");
 T(await p.evaluate(()=>plCount({pl:{a:null,b:{u:"bozuk"}}})===0),"bozuk kayıtlar sayılmıyor");
 T(errs.length===0,"sayfa hatası yok "+errs.join(';'));
 console.log(`\n${ok}/${n}`);await b.close()})();
