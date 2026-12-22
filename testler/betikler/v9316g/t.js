// 9.3.16: görüldü fotoğrafı yeni mesaja kaymadan ışınlanır, "Görüldü" yazısı yok; fotoğrafsız kişinin bildirim simgesi baş harfli PNG avatar
const L=require('/home/user/kadrajapp/testler/betikler/m70/lib.js');const SP='/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/';
(async()=>{const{b,p,errors}=await L.open(390,844);let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};
await p.evaluate(()=>{document.querySelector('#webGate')?.remove();closeAll();window.achCheck=()=>{};const T=Date.now()-60000;
 S.botchats.test={msgs:[1,2,3].map(i=>({id:"t"+i,from:S.uid,at:T+i*1000,text:"mesaj "+i,sn:i===1?T+5000:0}))};go("chat",{key:"u:bot:test"});window._b1=String(T+1000);window._b3=String(T+3000)});
await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>{const r=document.querySelector('#msgs .seenrow:not(.sr-ph)');const a=r&&r.querySelector('.seenav');const prev=r&&r.previousElementSibling&&r.previousElementSibling.querySelector('.msg');
 return{b1:window._b1,b3:window._b3,has:!!r,pm:prev&&(prev.dataset.mid||prev.dataset.bmc),bef:a?getComputedStyle(a,'::before').content:"",txt:/Görüldü/.test(r?r.textContent:""),k70:document.querySelector('#msgs').className,en:CF.en.has("av:bot:test"),it:CF.items.has("av:bot:test")}});
let r=await st();t(r.has&&r.pm==r.b1&&!r.txt&&(r.bef==="none"||r.bef==="normal"),"ilk yer t1, Görüldü yazısı yok "+JSON.stringify(r));
await p.evaluate(()=>{CF.en.delete("av:bot:test");const m=S.botchats.test.msgs;m[2].sn=Date.now();renderMsgs()});await p.waitForTimeout(60);
r=await p.evaluate(()=>{const r=document.querySelector('#msgs .seenrow:not(.sr-ph)');const prev=r.previousElementSibling.querySelector('.msg');return{pm:(prev.dataset.mid||prev.dataset.bmc),en:CF.en.has("av:bot:test"),it:CF.items.has("av:bot:test")}});
t(r.pm!==r.b1&&r.en&&!r.it,"t3'e ışınlandı (kayma yok, belirme var) "+JSON.stringify(r));
await p.waitForTimeout(600);await p.screenshot({path:SP+'seen.png'});
r=await p.evaluate(()=>{S.profiles.u_e={uid:"u_e",name:"Ergen",username:"ergenbey"};const a=avPng("u_e");const b=k781Av({from:"u_e"});return{a:a.slice(0,22),same:a===b,len:a.length}});
t(r.a==="data:image/png;base64,"&&r.same&&r.len>500,"fotoğrafsız kişinin bildirim simgesi PNG avatar "+JSON.stringify(r));
t(!errors.length,"hata yok "+errors.join("|"));console.log(ok+"/"+n);await b.close()})();
