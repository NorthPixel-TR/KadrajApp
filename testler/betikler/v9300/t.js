/* 9.3.0 Sohbet karnesi. node t.js <genişlik> [klasör] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,D=process.argv[3];let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,800);
 await p.evaluate(()=>{document.getElementById("webGate")?.remove();closeAll()});
 const r0=await p.evaluate(async()=>{await krnLoad();const me=S.uid,o="u_krn";S.profiles[o]={uid:o,username:"ayse",name:"Ayşe",following:{}};
  const W=["maç","okul","yarın","sinema","maç","pizza","maç","okul"],L=[];let t=Date.now()-5*864e5;
  for(let i=0;i<60;i++){t+=(i%9===0?5*36e5:(30+i*7)*1e3);const f=i%3?me:o;L.push({id:"m"+i,from:f,at:t,text:W[i%8]+" "+(i%5?"bugün":"harika")+" ve",img:i===7?"x":undefined,reacts:i%10===0?{[f===me?o:me]:"heart"}:undefined})}
  L.push({id:"s",from:me,at:t+1,sys:"pl",text:"x"});window._L=L;
  const st=KARNE._t.stats(L);return{n:st.n,top:st.ppl[0]===me,w:st.top[0][0],sp:st.speed.length,sum:KARNE._t.summary(st),cards:KARNE._t.cards(st).length}});
 t(r0.n===60,'sistem mesajı sayılmaz ('+r0.n+')');t(r0.top,'en çok yazan doğru');t(r0.w==="bugün",'en sık kelime bugün ('+r0.w+')');t(r0.sp===2,'iki kişinin cevap hızı');t(/Sohbet karnemiz/.test(r0.sum)&&!/undefined|NaN/.test(r0.sum),'özet: '+r0.sum);t(r0.cards>=7,'kart sayısı '+r0.cards);
 const few=await p.evaluate(()=>{KARNE.open("u:u_krn",window._L.slice(0,10));return !!document.querySelector('[data-layer="krn"]')});t(!few,'20 mesajdan azsa açılmaz');
 await p.evaluate(()=>KARNE.open("u:u_krn",window._L));await p.waitForTimeout(600);
 let bad=0;for(let i=0;i<r0.cards;i++){const s=await p.evaluate(()=>{const c=document.querySelector("#krnC");const r=document.querySelector(".krn").getBoundingClientRect();return{tx:c.textContent,ov:document.documentElement.scrollWidth>innerWidth,cur:[...document.querySelectorAll(".krn-pr i")].findIndex(x=>x.className==="cur")}});
  if(/undefined|NaN/.test(s.tx)||s.ov)bad++;if(D&&i<5)await p.screenshot({path:`${D}/k${i}.png`});if(i<r0.cards-1)await p.click(".krn-tap.r",{force:true});await p.waitForTimeout(250)}
 t(!bad,'kartlarda undefined/NaN/taşma yok');
 const last=await p.evaluate(()=>!!document.querySelector('[data-krn="send"]')&&document.querySelector(".krn-tap.r").hidden);t(last,'son kartta Sohbete gönder');
 await p.click(".krn-tap.l",{force:true});await p.waitForTimeout(200);t(await p.evaluate(()=>[...document.querySelectorAll(".krn-pr i")].findIndex(x=>x.className==="cur"))===r0.cards-2,'geri dokunma');
 await p.click(".krn-tap.r",{force:true});await p.waitForTimeout(200);
 const sent=await p.evaluate(async()=>{let got=null;const f=sendMessage;window.sendMessage=sendMessage=async(k,pl)=>{got=[k,pl.text];return true};document.querySelector('[data-krn="send"]').click();await new Promise(r=>setTimeout(r,200));sendMessage=f;return got});
 t(sent&&sent[0]==="u:u_krn"&&/Sohbet karnemiz/.test(sent[1]),'özet sohbete gider');t(await p.evaluate(()=>!document.querySelector('[data-layer="krn"]')),'gönderince kapanır');
 const row=await p.evaluate(()=>{S.route={name:"chat",params:{key:"u:u_krn"}};try{chatInfo("u:u_krn")}catch(e){return "hata "+e.message}return !!document.querySelector('[data-ci="krn"]')});t(row===true,'Sohbet ayrıntılarında satır ('+row+')');
 t(!errors.length,'hata yok '+errors.slice(0,2).join(' | '));console.log(ok+'/'+n);await b.close()})();
