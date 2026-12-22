/* 9.3.10 Sesli mesajda gerçek ses dalgası. node t.js <genişlik> [dark] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,DK=process.argv[3]==="dark";let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};const SP='/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/';
(async()=>{const {b,p,errors}=await open(W,800);
 await p.evaluate(dk=>{document.getElementById("webGate")?.remove();achCheck=()=>{};closeAll();if(dk){settings.theme="dark";saveSettings();try{applyTheme()}catch(e){}}
  window._wav=(sec,shape)=>{const sr=8000,N=sr*sec,b=new ArrayBuffer(44+N*2),v=new DataView(b);const w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
   w(0,"RIFF");v.setUint32(4,36+N*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,N*2,true);
   for(let i=0;i<N;i++){const a=shape(i/N);v.setInt16(44+i*2,Math.round(Math.sin(i*2*Math.PI*220/sr)*a*30000),true)}let s="";new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x));return"data:audio/wav;base64,"+btoa(s)}},DK);
 await p.evaluate(()=>go("chat",{key:"meydan"}));await p.waitForTimeout(900);
 await p.evaluate(async()=>{await sendMessage("meydan",{audio:_wav(3,x=>x<.5?x*2:(1-x)*2),dur:3,text:""});await sendMessage("meydan",{text:"Uzun bir yazı mesajı ki sesli mesajın yanında nasıl göründüğünü görelim, taşma olmasın."})});await p.waitForTimeout(1500);
 let r=await p.evaluate(()=>{const m=S.msgs.filter(x=>x.audio).pop();const bar=document.querySelector(`#msgs .bar[data-wb="${CSS.escape(m.id)}"]`);return{wf:m.wf||"",mask:bar&&bar.style.cssText.includes("svg"),wfc:bar&&bar.classList.contains("awf"),w:bar&&bar.getBoundingClientRect().width}});
 t(/^[0-9]{40}$/.test(r.wf),"kayıtta dalga mesaja yazıldı "+r.wf);t(r.wf&&+r.wf[20]>+r.wf[2]&&+r.wf[20]>+r.wf[38],"dalga sesin şekline uyuyor (ortası yüksek)");t(r.mask&&r.wfc,"dalga maskesi çubukta");t(r.w>100,"dalga genişliği "+Math.round(r.w));await p.evaluate(()=>{const m=S.msgs.filter(x=>x.audio).pop();PLAYING=m.id;const i=document.querySelector(`#ab-${CSS.escape(m.id)}`);if(i)i.style.width="45%"});await p.screenshot({path:SP+`wf${W}${DK?"d":""}.png`});await p.evaluate(()=>{PLAYING=null});
 await p.screenshot({path:SP+`wf${W}${DK?"d":""}.png`});
 // eski mesaj: wf yok, cihazda hesaplanır
 r=await p.evaluate(async()=>{const m=S.msgs.filter(x=>x.audio).pop();delete WFC[m.id];const old={...m,id:"eski1",wf:undefined,audio:_wav(2,x=>x<.5?1:.1)};S.msgs=[...S.msgs,old];renderMsgs();await new Promise(z=>setTimeout(z,2500));
  const bar=document.querySelector('#msgs .bar[data-wb="eski1"]');return{c:WFC.eski1||"",mask:bar&&bar.style.cssText.includes("svg"),ls:!!(LS.get("kadraj_wf",{})||{}).eski1}});
 t(/^[0-9]{40}$/.test(r.c)&&+r.c[5]>+r.c[35],"eski mesajın dalgası hesaplandı "+r.c);t(r.mask,"eski mesaj çubuğu boyandı");t(r.ls,"dalga cihazda saklandı");
 // bozuk ses: hata yok, varsayılan görünüm
 r=await p.evaluate(async()=>{S.msgs=[...S.msgs,{id:"bozuk",from:S.uid,at:Date.now(),audio:"data:audio/webm;base64,AAAA",dur:2}];renderMsgs();await new Promise(z=>setTimeout(z,1500));return{c:WFC.bozuk||"",bar:!!document.querySelector('#msgs .bar[data-wb="bozuk"]')}});
 t(!r.c&&r.bar,"çözülemeyen seste varsayılan çubuk kalır");
 // dokunup sarma
 r=await p.evaluate(async()=>{const m=S.msgs.filter(x=>x.audio&&x.wf).pop();const bar=document.querySelector(`#msgs .bar[data-wb="${CSS.escape(m.id)}"]`);const rc=bar.getBoundingClientRect();
  bar.dispatchEvent(new MouseEvent("click",{bubbles:true,clientX:rc.left+rc.width*.5,clientY:rc.top+5}));await new Promise(z=>setTimeout(z,900));return{pl:PLAYING===m.id,ct:AUD?AUD.currentTime:-1}});
 t(r.pl&&r.ct>1.2&&r.ct<2.4,"dalgaya dokununca ortadan çalar "+JSON.stringify(r));
 t(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),"taşma yok");
 t(!errors.length,"hata yok "+errors.join(" | "));console.log(ok+"/"+n);await b.close()})();
