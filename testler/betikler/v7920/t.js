// 7.9.2: video hikâye, sesli mesajı yazıya çevir, gelince haber ver
const {chromium}=require('playwright');const {execSync}=require('child_process');const fs=require('fs');const os=require('os');const path=require('path');
let ok=0,n=0;const T=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL')+' '+m)};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'k7920-'));
execSync(`ffmpeg -loglevel error -y -f lavfi -i testsrc=size=360x640:rate=24:duration=3 -f lavfi -i sine=frequency=500:duration=3 -c:v libvpx -b:v 300k -c:a libopus -shortest ${tmp}/v.webm`);
execSync(`ffmpeg -loglevel error -y -f lavfi -i sine=frequency=300:duration=2 -c:a libopus ${tmp}/a.webm`);
const V=fs.readFileSync(tmp+'/v.webm').toString('base64'),A=fs.readFileSync(tmp+'/a.webm').toString('base64');
(async()=>{const W=+(process.argv[2]||390);const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:W,height:800}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.route(/gstatic|googleapis|firebase|supabase/,r=>r.abort());
 let sttBody=null;await p.route('https://kopru.test/stt',async r=>{sttBody=JSON.parse(r.request().postData()||'{}');await r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({text:'Yarın okulda görüşürüz.'})})});
 await p.goto('file:///home/user/kadrajapp/index.html');await p.waitForFunction(()=>typeof bootLocal==='function');await p.addStyleTag({content:'#acil,#toasts{display:none!important}'});
 await p.evaluate(async()=>{await bootLocal();S.uid="u_a";await saveNewProfile("Ali","ali",null);await DB.set("profiles/u_b",{uid:"u_b",username:"berk",name:"Berk",createdAt:now(),following:{}});await new Promise(r=>setTimeout(r,400))});
 // ---------- video hikâye
 await p.evaluate(async v=>{const bin=Uint8Array.from(atob(v),c=>c.charCodeAt(0));const f=new File([bin],"v.webm",{type:"video/webm"});
  S.cmp={kind:"story",filter:0,ar:"1/1",slides:[],fx:"zoom",music:"lofi",text:"",bg:0,options:["",""],mode:"slides"};window.__ok=await svPrep(S.cmp,f);drawComposer()},V);
 T(await p.evaluate(()=>window.__ok===true&&S.cmp.img&&S.cmp.vdur>2.5),"video hazırlandı (kapak ve süre)");
 await p.waitForTimeout(500);
 T(await p.$('#overlay [data-layer="composer"] #svcV'),"oluşturda video önizleme");
 T(await p.$('#overlay [data-layer="composer"] #svcRe')&&await p.$('#overlay [data-layer="composer"] #svcPh'),"başka video / fotoğraf koy düğmeleri");
 await p.click('#svcM');T(await p.evaluate(()=>!$('#svcV').muted),"önizlemede ses açılır");
 await p.click('#cmpGo');await p.waitForFunction(()=>!$('#overlay [data-layer="composer"]'),null,{timeout:20000}).catch(()=>{});
 T(!(await p.$('#overlay [data-layer="composer"]')),"paylaşınca oluştur penceresi kapandı");
 const st=await p.evaluate(()=>Object.values(S.stories).find(s=>s.uid===S.uid&&s.video));
 T(st&&/^chunk:/.test(st.video)&&st.img&&st.dur>2.5&&st.dur<=60,"hikâye video, kapak ve süreyle kaydedildi");
 await p.evaluate(()=>openStories(S.uid));await p.waitForTimeout(400);
 T(await p.$('#overlay [data-layer="story"] #svVid'),"izleyicide video");
 await p.waitForFunction(()=>{const v=$('#svVid');return v&&!v.paused&&v.currentTime>0.3},null,{timeout:8000}).then(()=>T(true,"video oynuyor")).catch(()=>T(false,"video oynuyor"));
 const w1=await p.evaluate(()=>parseFloat($$('#overlay .sv .bars b')[0].style.width)||0);await p.waitForTimeout(800);const w2=await p.evaluate(()=>parseFloat($$('#overlay .sv .bars b')[0].style.width)||0);
 T(w2>w1&&w2-w1<45,"çubuk videonun süresine göre ilerliyor ("+w1.toFixed(0)+"→"+w2.toFixed(0)+")");
 // basılı tutma = paused: odak alan yanıt kutusu yok (kendi hikâyem); paused'ı dolaylı deneriz: görüntüleyenler penceresi
 await p.click('#svViews');await p.waitForTimeout(400);
 T(await p.evaluate(()=>$('#svVid').paused),"pencere açılınca video duruyor");
 await p.evaluate(()=>closeLayer("views"));await p.waitForTimeout(500);
 T(await p.evaluate(()=>!$('#svVid').paused),"kapanınca devam ediyor");
 await p.evaluate(()=>closeLayer("story"));await p.waitForTimeout(500);
 T(await p.evaluate(()=>!document.querySelector('#svVid')),"hikâye kapanınca video kalktı");
 // eski istemci: video alanı yok sayılır, kapak resmi var
 T(st&&/^data:image\/(jpeg|webp)/.test(st.img),"kapak resmi eski istemciler için");
 // ---------- sesli mesajı yazıya çevir
 await p.evaluate(async a=>{await sendMessage("u:u_b",{audio:"data:audio/webm;base64,"+a,dur:2,text:""});go("chat",{key:"u:u_b"})},A);await p.waitForTimeout(900);
 T(!(await p.$('#msgs [data-stt]')),"köprü yokken düğme yok");
 await p.evaluate(()=>{S.mode="cloud";S.authed=true;FB={auth:{currentUser:{getIdToken:async()=>"tok"}}};S.adm={...(S.adm||{}),ai:{url:"https://kopru.test"}};renderMsgs()});await p.waitForTimeout(500);
 T(await p.$('#msgs .msg [data-stt]'),"sesli mesajın altında Yazıya çevir");
 await p.click('#msgs [data-stt]');await p.waitForSelector('#msgs .stt7921.t',{timeout:5000}).catch(()=>{});
 T((await p.textContent('#msgs .stt7921.t').catch(()=>''))==='Yarın okulda görüşürüz.',"yazı balonda göründü");
 T(sttBody&&/^data:audio\/webm;base64,/.test(sttBody.audio),"köprüye ses gitti");
 await p.waitForTimeout(400);
 T(await p.evaluate(async()=>{const k=keyInfo("u:u_b");const m=S.msgs.find(x=>x.audio);const d=await DB.get("chats/"+k.cid+"/msgs/"+m.id);return d&&d.stt==="Yarın okulda görüşürüz."}),"yazı mesaja kaydedildi (karşı taraf da görür)");
 await p.evaluate(()=>renderMsgs());await p.waitForTimeout(200);
 T(await p.$$eval('#msgs .stt7921',x=>x.length)===1,"yeniden çizimde çoğalmıyor");
 // ---------- gelince haber ver
 await p.evaluate(()=>{S.mode="local";chatInfo("u:u_b")});await p.waitForTimeout(500);
 T(await p.$('#overlay [data-ci="gel"]'),"Ayrıntılar'da Gelince haber ver");
 await p.click('#overlay [data-ci="gel"]');await p.waitForTimeout(500);
 T(await p.evaluate(()=>gelOn("u_b")&&!!$('#overlay [data-ci="gel"] .gel-sw.on')),"açıldı, anahtar yeşil");
 const toasts=[];await p.exposeFunction('__t',x=>toasts.push(x));await p.evaluate(()=>{const f=toast;window.toast=toast;});
 await p.evaluate(()=>{S.online.add("u_b");gelTick()});await p.waitForTimeout(500);
 T(await p.evaluate(()=>!gelOn("u_b")),"kişi gelince istek kapandı");
 T(await p.evaluate(()=>[...document.querySelectorAll('#toasts *')].some(e=>/şimdi Kadraj'da/.test(e.textContent))),"uyarı çıktı");
 // gönderen taraf: uygulama kapalı arkadaşa push
 const pushes=await p.evaluate(()=>{const calls=[];const o=KP.send;KP.send=(u,pl)=>{calls.push([u,pl.body]);return Promise.resolve()};S.mode="cloud";
  S.profiles.u_b={...S.profiles.u_b,wo:{[S.uid]:now()-1000}};gelPing();gelPing();KP.send=o;S.mode="local";return calls});
 T(pushes.length===1&&pushes[0][0][0]==="u_b"&&/@ali şimdi Kadraj'da/.test(pushes[0][1]),"istek başına bir kez bildirim gönderildi");
 T(await p.evaluate(()=>{const calls=[];const o=KP.send;KP.send=(u)=>{calls.push(u)};S.mode="cloud";settings.showActive=false;S.profiles.u_b.wo={[S.uid]:now()};gelPing();settings.showActive=true;KP.send=o;S.mode="local";return calls.length===0}),"aktifliğini gizleyen haber vermez");
 T(errs.length===0,"sayfa hatası yok "+errs.join(';'));
 console.log(`\n${ok}/${n}`);await b.close();fs.rmSync(tmp,{recursive:true,force:true})})();
