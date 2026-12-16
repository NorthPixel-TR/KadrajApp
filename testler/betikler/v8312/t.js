/* 8.3.12: açık sekmeye yeniden basınca yeniden çizim yok, dok noktası soldan kaymaz, aşağı çekip yenile. node t.js <genişlik> */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390;let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,860);const cdp=await p.context().newCDPSession(p);
 await p.evaluate(()=>{const g=document.getElementById("webGate");if(g)g.remove()});
 const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await p.evaluate(()=>{window.__r=0;const r0=render;render=function(...a){window.__r++;return r0.apply(this,a)}});
 await p.click('#dock [data-tab="chats"]');await p.waitForTimeout(700);
 const r1=await p.evaluate(()=>__r);await p.click('#dock [data-tab="chats"]');await p.waitForTimeout(500);
 t(await p.evaluate(()=>__r)===r1,'Sohbet açıkken Sohbet\'e basınca yeniden çizilmedi');
 t(await p.evaluate(()=>S.route.name)==='chats','hâlâ sohbetler');
 // dok yeniden kurulunca nokta yerinden başlar
 const pos=await p.evaluate(async()=>{const b=document.querySelector('#dock button[aria-current="page"]');const d=$("#dock");d.innerHTML="";renderDock();
  const f=document.querySelector('#dock .vz-focus');const x0=new DOMMatrix(getComputedStyle(f).transform).m41||parseFloat(getComputedStyle(f).translate)||0;
  const nb=document.querySelector('#dock button[aria-current="page"]');return {x0,want:nb.offsetLeft}});
 t(Math.abs(pos.x0-pos.want)<2,`nokta yeniden çizimde yerinde (${pos.x0} ~ ${pos.want})`);
 // profil: kendi profilinde Ben'e basınca çizim yok
 await p.click('#dock [data-tab="profile"]');await p.waitForTimeout(700);const r2=await p.evaluate(()=>__r);
 await p.click('#dock [data-tab="profile"]');await p.waitForTimeout(500);t(await p.evaluate(()=>__r)===r2,'Ben\'e yeniden basınca çizim yok');
 // aşağı çek
 for(const pg of ["explore","feed","chats"]){await p.click(`#dock [data-tab="${pg}"]`);await p.waitForTimeout(700);
  await p.evaluate(()=>$("#main").scrollTop=0);const r3=await p.evaluate(()=>__r);
  const y=await p.evaluate(()=>{$$("#achPop,.ach-pop").forEach(e=>e.remove());const r=$("#top").getBoundingClientRect();return r.bottom+24});const x=W/2+40;
  await touch("touchStart",x,y);for(let i=1;i<=12;i++){await touch('touchMove',x,y+i*16);await p.waitForTimeout(16)}
  const vis=await p.evaluate(()=>{const e=$("#ptr");return e&&+e.style.opacity>0.9&&e.classList.contains("go")});
  await touch('touchEnd',x,y+192);await p.waitForTimeout(1200);
  t(vis,`${pg}: çekince halka göründü`);t(await p.evaluate(()=>__r)>r3,`${pg}: bırakınca yenilendi`);
  t(await p.evaluate(()=>+$("#ptr").style.opacity===0),`${pg}: halka kayboldu`)}
 // kısa çekme yenilemez
 const r4=await p.evaluate(()=>__r);const y=200,x=W/2;await touch('touchStart',x,y);for(let i=1;i<=4;i++){await touch('touchMove',x,y+i*15)}await touch('touchEnd',x,y+60);await p.waitForTimeout(1000);
 t(await p.evaluate(()=>__r)===r4,'kısa çekme yenilemedi');
 t(errors.length===0,'sayfa hatası yok '+errors.join('|'));console.log(`${ok}/${n}`);await b.close()})();
