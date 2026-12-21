/* 8.9.0: Planlar. node t.js <genişlik> [kayıt klasörü] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,D=process.argv[3];let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
const shot=async(p,f)=>{if(D)await p.screenshot({path:D+'/'+f})};
(async()=>{const {b,p,errors}=await open(W,800);
 await p.evaluate(()=>document.getElementById("webGate")?.remove());
 const T0=await p.evaluate(()=>{const d=new Date();d.setHours(10,0,0,0);const t=+d;PN.now=()=>t;return t});
 await p.evaluate(()=>{closeAll();openChat("u:u2")});await p.waitForTimeout(700);
 await p.evaluate(()=>plusMenu());await p.waitForTimeout(400);
 let r=await p.evaluate(()=>!!$('#overlay #ppn89'));t(r,'+ menüsünde Plan yap');
 await p.click('#overlay #ppn89');await p.waitForTimeout(500);
 await p.type('#pnT','Sinema');await p.click('#overlay [data-pni="film"]');
 const tm=await p.evaluate(()=>{const b=$$('#overlay [data-pnd]')[1];b.click();return b.dataset.pnd});
 await p.$eval('#pnH',e=>{e.value="15:00";e.dispatchEvent(new Event("input"))});await p.waitForTimeout(150);
 r=await p.evaluate(()=>$('#pnPv').textContent);t(/^Yarın 15:00 · 1 gün 5 sa sonra$/.test(r),'önizleme '+r);
 await shot(p,'yeni.png');
 await p.click('#pnGo');await p.waitForTimeout(900);
 const AT=T0+864e5+5*36e5;
 r=await p.evaluate(async()=>{const c=await DB.get("chats/"+cidFor("u1","u2"));const L=Object.values(c.pn||{});return L.map(x=>({t:x.t,at:x.at,ic:x.ic,me:x.rs&&x.rs.u1}))});
 t(r.length===1&&r[0].t==="Sinema"&&r[0].at===AT&&r[0].ic==="film"&&r[0].me===1,'plan sohbet belgesine yazıldı '+JSON.stringify(r));
 r=await p.evaluate(()=>(S.msgs||[]).some(m=>m.sys==="pn"&&/bir plan kurdu: Sinema, Yarın 15:00/.test(m.text)));t(r,'sohbete plan notu');
 r=await p.evaluate(()=>{const b=$('#pn89');return b&&b.textContent});t(r&&/Sinema/.test(r)&&/1 geliyor/.test(r)&&/1 gün 5 sa/.test(r),'sohbet üstünde geri sayım '+r);
 await shot(p,'serit.png');
 await p.evaluate(()=>$('#pn89').click());await p.waitForTimeout(500);
 await p.click('#overlay [data-pnr][data-v="0"]');await p.waitForTimeout(300);
 r=await p.evaluate(async()=>{const c=await DB.get("chats/"+cidFor("u1","u2"));return Object.values(c.pn)[0].rs.u1});t(r===0,'Gelemem yazıldı');
 await p.click('#overlay [data-pnr][data-v="1"]');await p.waitForTimeout(300);
 await p.evaluate(async()=>{const cid=cidFor("u1","u2"),id=Object.keys(S.chats[cid].pn)[0];await DB.update("chats/"+cid,{pn:{[id]:{rs:{u2:1}}}});S.chats[cid].pn[id].rs.u2=1;const l=$('#overlay [data-layer="pn89"]');l._pnPaint();pnBar()});await p.waitForTimeout(200);
 r=await p.evaluate(()=>({s:$('#overlay .pn89-n').textContent,av:$$('#overlay .pn89-av .av').length,bar:$('#pn89').textContent}));t(/2 geliyor/.test(r.s)&&r.av===2&&/2 geliyor/.test(r.bar),'kim geliyor '+JSON.stringify(r));
 await shot(p,'liste.png');
 await p.evaluate(()=>closeAll());
 await p.evaluate(()=>chatInfo());await p.waitForTimeout(500);r=await p.evaluate(()=>{const b=$('#overlay [data-ci="pn"]');return b&&b.textContent});t(r&&/Planlar/.test(r)&&/Sinema · Yarın 15:00/.test(r),'Ayrıntılar satırı '+r);
 await p.evaluate(()=>closeAll());
 await p.evaluate(()=>{pnNew("u:u2")});await p.waitForTimeout(400);await p.type('#pnT','Eski');await p.$eval('#pnH',e=>{e.value="08:00";e.dispatchEvent(new Event("input"))});await p.evaluate(()=>$$('#overlay [data-pnd]')[0].click());
 await p.click('#pnGo');await p.waitForTimeout(400);r=await p.evaluate(async()=>Object.keys((await DB.get("chats/"+cidFor("u1","u2"))).pn).length);t(r===1,'geçmiş saate plan kurulmaz');
 await p.evaluate(()=>closeAll());
 /* Akış kartı */
 await p.evaluate(at=>{PN.now=()=>at-3*36e5;go("feed");render(true)},AT);await p.waitForTimeout(600);
 r=await p.evaluate(()=>{const c=$('#main .pn89c');return c&&c.textContent});t(r&&/Sinema · Bugün 15:00/.test(r)&&/3 sa kaldı/.test(r),'Akış kartı '+r);
 await shot(p,'akis.png');
 await p.evaluate(()=>$('#main .pn89c').click());await p.waitForTimeout(600);r=await p.evaluate(()=>S.route.name+" "+S.route.params.key);t(r==="chat u:u2",'kart sohbeti açar');
 /* hatırlatma */
 await p.evaluate(at=>{LS.del("kadraj_pnr_u1");PN.now=()=>at-29*6e4;pnTick();pnTick()},AT);await p.waitForTimeout(300);
 r=await p.evaluate(()=>[...document.querySelectorAll('#toasts *')].map(e=>e.textContent).filter(x=>/30 dakika kaldı/.test(x)).length);t(r>=1,'30 dakika kala hatırlatma');
 r=await p.evaluate(()=>Object.keys(LS.get("kadraj_pnr_u1",{})).length);t(r===1,'hatırlatma bir kez');
 await p.evaluate(at=>{PN.now=()=>at+6e4;pnTick()},AT);r=await p.evaluate(()=>Object.keys(LS.get("kadraj_pnr_u1",{})).length);t(r===2,'başlarken hatırlatma');
 /* iptal */
 await p.evaluate(at=>{PN.now=()=>at-36e5;pnSheet("u:u2")},AT);await p.waitForTimeout(400);
 await p.click('#overlay [data-pnx]');await p.waitForTimeout(300);await p.click('#overlay .dialog button.danger, #overlay button.danger');await p.waitForTimeout(600);
 r=await p.evaluate(async()=>({db:Object.values((await DB.get("chats/"+cidFor("u1","u2"))).pn||{}).filter(Boolean).length,bar:!!$('#pn89')}));t(r.db===0&&!r.bar,'iptal edilince kalkar '+JSON.stringify(r));
 await p.evaluate(()=>closeAll());
 /* grup */
 await p.evaluate(()=>{openChat("g:gr-1")});await p.waitForTimeout(600);await p.evaluate(()=>plusMenu());await p.waitForTimeout(300);r=await p.evaluate(()=>!!$('#overlay #ppn89'));t(r,'grupta da Plan yap');
 await p.evaluate(()=>closeAll());
 r=await p.evaluate(()=>[FAQ.some(([re])=>re.test("plan nasıl yapılır")),WN_ITEMS.filter(i=>i.v===80900).length,VER_NAMES[89],verShow("8.9.0")]);t(r[0]&&r[1]===3&&r[2]==="Spil"&&r[3]==="4.13",'FAQ, Neler yeni, sürüm '+r);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);t(!ov,'yatay taşma yok');
 t(!errors.length,'hata yok '+errors.slice(0,2).join(' | '));
 console.log(ok+'/'+n);await b.close()})();
