// 10.5.4 vurgu renginin üstündeki yazı ve simgeler her renkte okunuyor: node t.js <genişlik> [dark] [klasik]
const W=+process.argv[2]||390,DARK=process.argv.includes('dark'),KL=process.argv.includes('klasik'),{open}=require('../m70/lib.js');
(async()=>{const{b,p,errors}=await open(W,820,{dark:DARK,ui:KL?'klasik':undefined});let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'FAIL ')+m)},w=ms=>p.waitForTimeout(ms);
 const olc=(ad,hazir,sec)=>p.evaluate(async([ad,hz,sec])=>{const pr=v=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle=v;c.fillRect(0,0,1,1);return[...c.getImageData(0,0,1,1).data].slice(0,3)},L=c=>{const a=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]},k=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
   await eval('(async()=>{'+hz+'})()');await new Promise(r=>setTimeout(r,500));const el=document.querySelector(sec);if(!el)return{yok:sec};let en=[99,''];for(const c of Object.keys(accentPal())){settings.accent=c;applyAccent();await new Promise(r=>setTimeout(r,330));const s=getComputedStyle(el),v=k(pr(s.color),pr(s.backgroundColor));if(v<en[0])en=[+v.toFixed(2),c,s.color,s.backgroundColor]}return{en}},[ad,hazir,sec]).then(r=>t(r.en&&r.en[0]>=2.9,ad+' '+JSON.stringify(r)));
 await p.evaluate(()=>{document.querySelector('#webGate')?.remove();settings.kar26=false;closeAll()});await w(200);
 await olc('ana fotoğraf yazısı','go("edit")','#main .k704-t b');
 await olc('sohbette kamera','openChat("u:u2")','#composer .k693-cam');
 await olc('gönder düğmesi','const i=document.querySelector("#msgIn");i.value="selam";i.dispatchEvent(new Event("input",{bubbles:true}))','#sendBtn');
 await p.evaluate(()=>{const i=document.querySelector('#msgIn');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))});
 await olc('bildirim simgesi','go("activity")','#main .act-ic');
 t(!errors.length,'hata yok '+errors.join('|'));console.log(ok+'/'+n);await b.close()})().catch(e=>{console.log('PATLADI',e.message.slice(0,400));process.exit(1)});
