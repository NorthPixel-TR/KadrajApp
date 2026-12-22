// 9.3.17: videonun içine işlenmiş siyah kenarlar kırpılır (sohbet kutusu + tam ekran)
const W=+process.argv[2]||600,H=+process.argv[3]||1000;const L=require('../m70/lib.js');const SP=process.env.SHOT||require('os').tmpdir();
(async()=>{const{b,p,errors}=await L.open(W,H);let ok=0,n=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?"OK  ":"FAIL ")+m)};
const r=await p.evaluate(async()=>{document.querySelector('#webGate')?.remove();closeAll();window.achCheck=()=>{};
 const mk=(w,h,x,y,cw,ch,bg)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle=bg;g.fillRect(x,y,cw,ch);g.fillStyle='#ddd';for(let i=0;i<8;i++)g.fillRect(x+cw*.1,y+ch*(.08+i*.11),cw*.6,ch*.03);return c.toDataURL('image/jpeg',.66)};
 const im={dikey:mk(360,202,119,0,122,202,'#121212'),yatay:mk(202,360,0,123,202,114,'#234'),normal:mk(360,202,0,0,360,202,'#345'),koyu:mk(360,202,0,0,360,202,'#000'),yan:mk(360,202,0,0,122,202,'#456')};
 const box=document.createElement('div');document.querySelector('#main').append(box);const out={};
 for(const[k,u]of Object.entries(im)){box.innerHTML=kvpHtml({src:"x.mp4",poster:u,ar:"16/9",cls:"kvp-msg"});const e=box.firstElementChild;kvCrop(e);await new Promise(r=>setTimeout(r,250));const q=e.getBoundingClientRect();out[k]={crop:e.classList.contains('kvp-crop'),ar:+(q.width/q.height).toFixed(2),w:Math.round(q.width),h:Math.round(q.height)}}
 box.innerHTML=kvpHtml({src:"x.mp4",poster:im.dikey,ar:"16/9",cls:"kvp-msg"});kvpFs(box.firstElementChild);await new Promise(r=>setTimeout(r,500));
 const f=document.querySelector('.kvfs .kvp').getBoundingClientRect();out.fs={w:Math.round(f.width),h:Math.round(f.height),l:Math.round(f.left)};return out});
console.log(JSON.stringify(r));
t(r.dikey.crop&&Math.abs(r.dikey.ar-.6)<.03&&r.dikey.h>400,"yatay karedeki dikey video dikey ve büyük");
t(r.yatay.crop&&r.yatay.ar>1.6,"dikey karedeki yatay video yatay");
t(!r.normal.crop&&!r.koyu.crop&&!r.yan.crop,"normal, simsiyah ve tek yanı siyah video kırpılmaz");
t(r.fs.w>=W-2||r.fs.h>=H-2,"tam ekran ekranı dolduruyor");
await p.screenshot({path:SP+'/vfs'+W+'.png'});
t(!errors.length,"hata yok "+errors.join("|"));console.log(ok+"/"+n);await b.close()})();
