/* 8.3.14: satranç incelemesinde ileri/geri sayfayı yukarı atmaz, bitmiş oyunda tahtaya dokunmak son konuma atmaz. node t.js <genişlik> */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390;let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,+process.env.H||300);
 await p.evaluate(()=>{document.getElementById("webGate")?.remove();chNew("bot",{my:0,level:0});for(const u of ["e2e4","e7e5","g1f3","b8c6","f1c4","g8f6","f3g5","d7d5","e4d5","f6d5","g5f7","e8f7","d1f3","f7e6","b1c3","c6b4","f3e4","c7c6","a2a3","b4a6"]){const m=CC.fromUci(CH.g,u);chApply(m)}CH.over={reason:"x",w:0};chOpen()});await p.waitForTimeout(1500);
 await p.evaluate(()=>{$$("#cOv").forEach(e=>e.classList.remove("on"));closeAll()});
 const info=()=>p.evaluate(()=>({st:$("#main").scrollTop,v:CH.view,sl:($("#cMoves")||{}).scrollLeft}));
 await p.evaluate(()=>{$("#main").scrollTop=99999});const i0=await info();t(i0.st>100,'sayfa aşağı kaydı ('+i0.st+')');
 t(await p.evaluate(()=>$("#cMoves").getBoundingClientRect().bottom<$("#main").getBoundingClientRect().top+60),'hamle şeridi ekranın üstünde kaldı');
 for(let k=0;k<6;k++){await p.evaluate(()=>document.querySelector('[data-chs="prev"]').click());await p.waitForTimeout(120)}
 const i1=await info();t(i1.st===i0.st,`6 kez geri: sayfa yerinde (${i1.st})`);t(i1.v===14,'görünüm 14. hamlede ('+i1.v+')');
 await p.evaluate(()=>document.querySelector('[data-chs="next"]').click());await p.waitForTimeout(900);const i2=await info();
 t(i2.st===i0.st&&i2.v===15,`ileri: sayfa yerinde, 15. hamle (${i2.st}, ${i2.v})`);
 {const r=await p.evaluate(()=>{const m=$("#cMoves"),c=m.querySelector(".cur");const a=m.getBoundingClientRect(),q=c.getBoundingClientRect();return q.left>=a.left-1&&q.right<=a.right+1?true:JSON.stringify([a.left,a.right,q.left,q.right,m.scrollLeft])});t(r===true,'seçili hamle şeritte görünüyor '+(r===true?'':r))}
 await p.evaluate(()=>$("#main").scrollTop=0);await p.waitForTimeout(100);
 const bb=await (await p.$('#cBoard, .cboard')).boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(250);
 t((await info()).v===15,'bitmiş oyunda tahtaya dokunmak son konuma atmadı');
 await p.evaluate(()=>{CH.over=null;CH.view=3;chDraw();$('#cBoard, .cboard').scrollIntoView({block:'center'})});const bb2=await (await p.$('#cBoard, .cboard')).boundingBox();await p.mouse.click(bb2.x+bb2.width/2,bb2.y+bb2.height/2);if(0)await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(250);
 t((await info()).v===null,'süren oyunda tahtaya dokunmak son konuma döner');
 t(errors.length===0,'sayfa hatası yok '+errors.join('|'));console.log(`${ok}/${n}`);await b.close()})();
