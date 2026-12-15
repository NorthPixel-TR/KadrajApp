// 8.3.0 (ekranda 4.7 Ilgaz): fotoğrafı ayarla + yıldızlı mesajlar. node t.js <genişlik>
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const W=+(process.argv[2]||390);const {b,p,errors}=await open(W,820);
 await p.evaluate(()=>{const g=document.getElementById("webGate");if(g)g.remove();window.__cv=(v)=>{const c=document.createElement("canvas");c.width=600;c.height=600;const x=c.getContext("2d");x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(0,0,600,600);x.fillStyle=`rgb(${v+10},${v},${v-10})`;x.fillRect(100,100,200,200);return c}});
 ok(await p.evaluate(()=>APP_VER==="4.7"&&APP_NAME==="Ilgaz"),"görünen sürüm 4.7 Ilgaz");
 const px=()=>p.evaluate(()=>{const d=$("#cCv").getContext("2d").getImageData(10,10,1,1).data;return d[0]});
 await p.evaluate(()=>{const img=__cv(40);S.cmp={kind:"photo",filter:0,ar:"1/1",imgs:[{img,src:null}],cur:0,img,src:null,caption:"",loc:""};drawComposer()});await p.waitForTimeout(400);
 ok(await p.isVisible('.adj83 #adjT')&&await p.isVisible('#adjA'),"oluşturda Ayarla ve Otomatik");
 const p0=await px();
 await p.click('#adjT');await p.waitForTimeout(200);ok(await p.$$eval('.adj83-p [data-adj]',x=>x.length)===5,"5 kaydırıcı");
 await p.$eval('[data-adj="b"]',e=>{e.value=80;e.dispatchEvent(new Event("input"));e.dispatchEvent(new Event("change"))});await p.waitForTimeout(150);
 const p1=await px();ok(p1>p0+5,`parlaklık önizlemeye işlendi ${p0} → ${p1}`);
 ok(await p.evaluate(()=>/brightness\(1\.32\)/.test(phCss(S.cmp))),"phCss: "+await p.evaluate(()=>phCss(S.cmp)));
 ok(await p.isVisible('#adjR'),"Sıfırla göründü");
 // basılı tut: orijinal
 const bx=await p.$eval('#cCv',e=>{e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}});
 await p.mouse.move(bx.x,bx.y);await p.mouse.down();await p.waitForTimeout(500);const po=await px();ok(Math.abs(po-p0)<3&&await p.$('.pv.adj83-o'),"basılı tutunca orijinal "+po);
 await p.mouse.up();await p.waitForTimeout(100);ok(Math.abs(await px()-p1)<3,"bırakınca ayarlı");
 // filtre değişince ayar kalır
 await p.click('[data-flt="3"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>/grayscale/.test(phCss(S.cmp))&&/brightness\(1\.32\)/.test(phCss(S.cmp))),"filtre + ayar birlikte");
 await p.click('[data-ar="4/5"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>{const c=$("#cCv"),x=c.getContext("2d");const v=x.getImageData(10,10,1,1).data[0];const t=document.createElement("canvas");t.width=t.height=4;const y=t.getContext("2d");y.filter=phCss(S.cmp);y.drawImage(S.cmp.img,0,0,4,4);return c.height>c.width&&Math.abs(v-y.getImageData(0,0,1,1).data[0])<4}),"oran değişince ayar korunuyor");
 // sıfırla
 await p.click('#adjR');await p.waitForTimeout(200);ok(await p.evaluate(()=>!S.cmp.adj&&!$("#adjR")),"Sıfırla");
 // otomatik: karanlık fotoğraf
 await p.click('#adjA');await p.waitForTimeout(250);ok(await p.evaluate(()=>S.cmp.adj&&S.cmp.adj.b>20),"Otomatik karanlığı aydınlattı: "+JSON.stringify(await p.evaluate(()=>S.cmp.adj)));
 // dengeli fotoğrafta öneri yok
 ok(await p.evaluate(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");for(let i=0;i<64;i++)for(let j=0;j<64;j++){x.fillStyle=`hsl(${(i*6)%360},55%,${30+(((i>>3)+(j>>3))%2)*40}%)`;x.fillRect(i,j,1,1)}return adjAuto(c)===null}),"dengeli fotoğrafta öneri yok");
 // paylaşım
 await p.fill('#overlay [data-layer="composer"] textarea, #overlay [data-layer="composer"] #cCap').catch(()=>{});
 const before=await p.evaluate(()=>Object.keys(S.posts||{}).length);
 await p.evaluate(()=>publishComposer());await p.waitForTimeout(1500);
 const post=await p.evaluate(()=>{const a=Object.values(S.posts||{}).filter(x=>x.uid===S.uid&&x.kind==="photo").sort((a,b)=>b.at-a.at)[0];return a&&{exif:a.exif,css:a.css||""}});
 ok(post&&/Ayarlandı/.test(post.exif),"paylaşım kaydı: "+JSON.stringify(post));
 // çoklu fotoğraf: css'e yazılır
 const multi=await p.evaluate(async()=>{const c={kind:"photo",filter:1,ar:"1/1",imgs:[{img:__cv(90),src:null},{img:__cv(120),src:null}],cur:0,adj:{k:20}};const go={textContent:""};const r=await phPack(c,go);return r.css});
 ok(/contrast\(1\.1\)/.test(multi)&&/sepia/.test(multi),"çoklu fotoğrafta css: "+multi);
 ok(await p.evaluate(()=>adjCss({b:999,f:-5,zz:3})==="brightness(1.4)"),"kötü değerler süzülüyor");
 await p.evaluate(()=>closeAll());await p.waitForTimeout(300);
 // yıldızlı mesajlar
 await p.evaluate(()=>openChat("u:u2"));await p.waitForTimeout(900);
 const mid=await p.evaluate(()=>{const m=(S.msgs||[]).filter(x=>!x.del&&!x.sys&&x.text);return m[0]&&m[0].id});
 await p.evaluate(m=>msgMenu(m),mid);await p.waitForTimeout(300);ok(await p.$('#overlay [data-layer="menu"] #mm83'),"mesaj menüsünde Yıldızla");
 await p.click('#mm83');await p.waitForTimeout(300);
 ok(await p.evaluate(m=>isStar(m)&&!!document.querySelector("#m-"+m+".k83-st"),mid),"yıldızlandı ve balonda yıldız");
 await p.evaluate(m=>msgMenu(m),mid);await p.waitForTimeout(300);ok(/Yıldızı kaldır/.test(await p.textContent('#mm83')),"menüde Yıldızı kaldır");await p.evaluate(()=>closeAll());
 const mid2=await p.evaluate(()=>{const m=(S.msgs||[]).filter(x=>!x.del&&!x.sys&&x.text);return m[m.length-1].id});
 await p.evaluate(m=>{msgMenu(m)},mid2);await p.waitForTimeout(250);await p.click('#mm83');await p.waitForTimeout(200);
 await p.evaluate(()=>chatInfo());await p.waitForTimeout(400);ok(/2 mesaj/.test(await p.textContent('[data-ci="star"]').catch(()=>"")),"Sohbet ayrıntılarında 2 yıldızlı");
 await p.click('[data-ci="star"]');await p.waitForTimeout(400);ok(await p.$$eval('[data-layer="k83star"] .k83-r',x=>x.length)===2,"yıldızlı mesajlar penceresi 2 satır");
 await p.evaluate(()=>{$("#msgs").scrollTop=0});
 await p.click(`[data-k83g="${mid}"]`);await p.waitForTimeout(800);ok(!(await p.$('[data-layer="k83star"]'))&&await p.evaluate(m=>{const e=document.getElementById("m-"+m);return e&&e.classList.contains("flash")},mid),"dokununca mesaja gitti");
 // ayarlar
 await p.evaluate(()=>{closeAll();go("settings")});await p.waitForTimeout(700);
 ok(await p.$('#k83S'),"Ayarlar'da Yıldızlı mesajlar kutusu");
 ok(await p.evaluate(()=>!!document.querySelector('.sg[data-g="bildirim"] #k83S')),"kutu Bildirimler ve sohbet grubunda");
 await p.evaluate(()=>ACT.k83star());await p.waitForTimeout(300);ok(/Bütün yıldızlı/.test(await p.textContent('[data-layer="k83star"]'))&&await p.$$eval('[data-layer="k83star"] .k83-r',x=>x.length)===2,"bütün yıldızlı mesajlar");
 await p.click('[data-layer="k83star"] .k83-x');await p.waitForTimeout(250);ok(await p.evaluate(()=>starAll().length===1)&&await p.$$eval('[data-layer="k83star"] .k83-r',x=>x.length)===1,"yıldızı kaldır");
 await p.click('[data-layer="k83star"] [data-k83g]');await p.waitForTimeout(1500);ok(await p.evaluate(()=>S.route.name==="chat"&&S.route.params.key==="u:u2"),"başka sayfadan sohbete gidiyor");
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);ok(!ov,"yatay taşma yok");
 ok(!errors.length,"sayfa hatası yok "+errors.join(" | "));
 console.log(`${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0)})();
