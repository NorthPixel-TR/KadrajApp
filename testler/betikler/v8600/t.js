/* 8.6.0: açılış adları ve Son maçlar. node t.js <genişlik> [kayıt klasörü] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,D=process.argv[3];let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,800);
 let r=await p.evaluate(()=>{const g=u=>{const o=opName(u.split(" "));return o?o.n:""};return[g("e2e4"),g("e2e4 e7e5 g1f3 b8c6 f1c4 f8c5"),g("e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3"),g("d2d4 d7d5 c2c4 d5c4"),g("a2a3")]});
 t(r[0]==="Şah Piyonu Açılışı"&&r[1]==="Giuoco Piano"&&r[2]==="Sicilya, Najdorf"&&r[3]==="Vezir Gambiti Kabul"&&r[4]==="",'açılış adları '+r.join(" / "));
 /* bütün açılış dizileri yasal mı */
 r=await p.evaluate(()=>{const bad=[];for(const o of OP86){const g=CC.fromFen(CC.START);for(const u of o.m){const m=CC.fromUci(g,u);if(!m){bad.push(o.n+":"+u);break}CC.make(g,m)}}return bad});
 t(!r.length,'bütün açılış hamleleri yasal '+r.slice(0,3).join(","));
 await p.evaluate(()=>{document.getElementById("webGate")?.remove();closeAll();LS.del(chhKey());settings.chessClock="0";chNew("local",{});chOpen()});await p.waitForTimeout(800);
 const mv=async u=>{await p.evaluate(u=>{const m=CC.fromUci(CH.g,u);(typeof chMove==="function"?chMove:chApply)(m);chUI()},u);await p.waitForTimeout(350)};
 for(const u of ["e2e4","e7e5","g1f3","b8c6","f1b5"])await mv(u);
 r=await p.evaluate(()=>$("#op86")&&$("#op86").textContent);t(/C60.*İspanyol Oyunu/.test(r||""),'oyunda açılış şeridi '+r);
 if(D)await p.screenshot({path:D+'/acilis.png'});
 /* bot maçını bitir: Rota'ya karşı mat (çoban matı) */
 await p.evaluate(()=>{closeAll();chNew("bot",{my:0,level:0});CH.opp="rota";chReplay(["e2e4","e7e5","f1c4","b8c6","d1h5","g8f6","h5f7"])});
 await p.evaluate(()=>{const st=CC.status(CH.g,CH.keys);CH.over=st;return chOver()}).catch(()=>{});await p.waitForTimeout(600);
 r=await p.evaluate(()=>chhList()[0]);t(r&&r.r==="w"&&r.why==="mat"&&/Rota/.test(r.op),'biten maç kaydedildi '+JSON.stringify(r&&{r:r.r,why:r.why,op:r.op,o:r.o}));
 await p.evaluate(()=>{chOver()});await p.waitForTimeout(300);r=await p.evaluate(()=>chhList().length);t(r===1,'aynı maç iki kez yazılmaz '+r);
 await p.evaluate(()=>{const l=chhList();l.push({at:Date.now()-864e5,k:"bot",my:8,op:"Clawd · Orta",r:"l",why:"teslim",n:30,mv:["d2d4","d7d5"],o:"D00|Kapalı Oyun"},{at:Date.now()-2*864e5,k:"bot",my:0,op:"Rota · Zor",r:"d",why:"pat",n:80,mv:["e2e4"],o:"B00|Şah Piyonu Açılışı"});LS.set(chhKey(),l);closeAll();go("chess")});await p.waitForTimeout(700);
 r=await p.evaluate(()=>{const e=$(".c6h86");return e&&e.textContent});t(/Son maçlar.*1 galibiyet · 1 berabere · 1 yenilgi/.test(r||""),'lobide Son maçlar kutusu '+r);
 await p.click('.c6h86');await p.waitForTimeout(800);
 r=await p.evaluate(()=>({rows:$$('#overlay .chh-r').length,st:$('#overlay .chh-st')&&$('#overlay .chh-st').textContent}));t(r.rows===3&&/3maç/.test((r.st||"").replace(/\s/g,"")),'Son maçlar penceresi '+JSON.stringify(r));
 if(D)await p.screenshot({path:D+'/sonmaclar.png'});
 await p.click('#overlay .chh-r');await p.waitForTimeout(1500);r=await p.evaluate(()=>!!document.querySelector('.an')&&window.ANALIZ&&ANALIZ._s().g&&1);t(!!r,'maça dokununca Analiz tahtası açılır');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);t(!ov,'yatay taşma yok');
 t(!errors.length,'hata yok '+errors.slice(0,2).join(' | '));
 console.log(ok+'/'+n);await b.close()})();
