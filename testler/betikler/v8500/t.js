/* 8.5.0: turnuva saati ve Bullet. node t.js <genişlik> [kayıt klasörü] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,D=process.argv[3];let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,800);
 const tc=await p.evaluate(()=>TCS.map(x=>x[0]).join(","));t(tc==="0,1+0,2+1,3+2,5+0,10+0",'Bullet süreleri '+tc);
 await p.evaluate(()=>{document.getElementById("webGate")?.remove();closeAll();settings.chessClock="3+2";chNew("local",{});chOpen()});
 await p.waitForTimeout(900);
 let r=await p.evaluate(()=>({el:!!$("#dgt85"),nx:$("#dgt85")&&$("#dgt85").nextElementSibling&&$("#dgt85").nextElementSibling.id,dig:$$('#dgt85 .dgt-n svg').length}));
 t(r.el&&r.nx==="cplT",'saat tahtanın üstünde '+JSON.stringify(r));t(r.dig===2,'iki ekran rakamlı');
 if(D)await p.screenshot({path:D+'/saat0.png'});
 const mv=async u=>{await p.evaluate(u=>{const m=CC.fromUci(CH.g,u);(typeof chMove==="function"?chMove:chApply)(m)},u);await p.waitForTimeout(700)};
 await mv("e2e4");r=await p.evaluate(()=>({t:$("#dgt85").dataset.t,run:CH.clk.run,on:$('#dgt85 .dgt-scr[data-s="8"]').classList.contains("on")}));
 t(r.run===8&&r.t==="l"&&r.on,'beyaz oynadı: kol beyaz tarafa bastı, siyahın saati işliyor '+JSON.stringify(r));
 if(D)await p.screenshot({path:D+'/saat1.png'});
 await mv("e7e5");r=await p.evaluate(()=>({t:$("#dgt85").dataset.t,run:CH.clk.run}));t(r.run===0&&r.t==="r",'siyah oynadı: kol siyah tarafa '+JSON.stringify(r));
 await p.evaluate(()=>{CH.clk[0]=15000;clkPaint()});r=await p.evaluate(()=>$('#dgt85 .dgt-scr[data-s="0"]').classList.contains("low"));t(r,'süre azalınca ekran sararır');
 if(D)await p.screenshot({path:D+'/saat2.png'});
 t(!errors.length,'hata yok '+errors.slice(0,2).join(' | '));
 console.log(ok+'/'+n);await b.close()})();
