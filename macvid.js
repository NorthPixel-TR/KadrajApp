/* Kadraj maç videosu (10.4.22). Maç izleyicide "İndir"e basınca yüklenir (mac.js).
   window.MACVID.yap(G,{flip,rozet,ilerle(0-1),dur()}) → Blob (video/mp4). Her şey telefonda yapılır, hiçbir yere yüklenmez.
   Görüntü: 1080x1350 tuval → VideoEncoder (H.264). Kare aralığı sabit değil: taş kayarken 30, tahta dururken 6 kare/sn (hem hızlı hem küçük).
   Ses: Yönetici › Satranç sesleri'nde yüklü olanlar, yoksa Kadraj'ın kendi ürettiği ses (aynı kod, OfflineAudioContext'e). AAC, cihaz yapamıyorsa Opus.
   mp4() küçük bir MP4 yazıcısı: moov başta, tek parça. */
(function(){"use strict";
const W=1080,H=1350,B=1000,BX=40,BY=130,Z=B/8,SR=48000,KAY=.26,BAS=1.2,HAM=1,OVS=2,SON=3.8;/* OVS: !!, ! ve !? hamlesinin süresi (efekt 1,2 sn) */
/* --- mp4 --- */
const u8=(...a)=>Uint8Array.from(a),u16=n=>u8(n>>8&255,n&255),u32=n=>u8(n>>>24,n>>>16&255,n>>>8&255,n&255),yz=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
function bir(a){let n=0;for(const x of a)n+=x.length;const o=new Uint8Array(n);n=0;for(const x of a){o.set(x,n);n+=x.length}return o}
const kutu=(t,...a)=>{const g=bir(a);return bir([u32(g.length+8),yz(t),g])},tam=(t,f,...a)=>kutu(t,u32(f),...a);
const MAT=bir([65536,0,0,0,65536,0,0,0,0x40000000].map(u32));
const ard=l=>{const o=[];for(const x of l){const s=o[o.length-1];if(s&&s[1]===x)s[0]++;else o.push([1,x])}return o};
function esds(a){const L=(t,g)=>bir([u8(t,0x80,0x80,0x80,g.length),g]);return tam("esds",0,L(3,bir([u8(0,1,0),L(4,bir([u8(0x40,0x15,0,0,0),u32(128000),u32(96000),L(5,a.acik)])),L(6,u8(2))])))}
/* OpusHead (küçük uçlu) → dOps (büyük uçlu) */
function dops(d){const v=d&&d.length>=19?new DataView(d.buffer,d.byteOffset,d.length):null;return kutu("dOps",u8(0,v?v.getUint8(9):1),u16(v?v.getUint16(10,true):312),u32(SR),u16(0),u8(0))}
function iz(t,off){const v=t.tur==="v",top=t.sure.reduce((a,b)=>a+b,0),ms=Math.round(top/t.ol*1000);
 const ent=v?kutu("avc1",u32(0),u16(0),u16(1),u32(0),u32(0),u32(0),u32(0),u16(W),u16(H),u32(0x480000),u32(0x480000),u32(0),u16(1),new Uint8Array(32),u16(24),u16(65535),kutu("avcC",t.acik))
  :kutu(t.opus?"Opus":"mp4a",u32(0),u16(0),u16(1),u32(0),u32(0),u16(1),u16(16),u32(0),u32(SR*65536),t.opus?dops(t.acik):esds(t));
 const st=ard(t.sure),anahtar=[];t.boy.forEach((_,i)=>{if(v&&t.key[i])anahtar.push(i+1)});
 return kutu("trak",tam("tkhd",3,u32(0),u32(0),u32(v?1:2),u32(0),u32(ms),u32(0),u32(0),u16(0),u16(0),u16(v?0:256),u16(0),MAT,u32(v?W*65536:0),u32(v?H*65536:0)),
  kutu("mdia",tam("mdhd",0,u32(0),u32(0),u32(t.ol),u32(top),u16(0x55c4),u16(0)),tam("hdlr",0,u32(0),yz(v?"vide":"soun"),u32(0),u32(0),u32(0),yz("Kadraj\0")),
   kutu("minf",v?tam("vmhd",1,u32(0),u32(0)):tam("smhd",0,u32(0)),kutu("dinf",tam("dref",0,u32(1),tam("url ",1))),
    kutu("stbl",tam("stsd",0,u32(1),ent),tam("stts",0,u32(st.length),...st.map(x=>bir(x.map(u32)))),...(v?[tam("stss",0,u32(anahtar.length),...anahtar.map(u32))]:[]),
     tam("stsc",0,u32(1),u32(1),u32(1),u32(1)),tam("stsz",0,u32(0),u32(t.boy.length),...t.boy.map(u32)),tam("stco",0,u32(off.length),...off.map(u32))))))}
/* örnekler zamana göre sıralı yazılır (her örnek kendi parçası) */
function mp4(izler){const hep=[];izler.forEach((t,k)=>{let z=0;t.veri.forEach((d,i)=>{hep.push([z/t.ol,k,i,d]);z+=t.sure[i]})});hep.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const f=kutu("ftyp",yz("isom"),u32(512),yz("isomiso2avc1mp41")),ms=Math.round(Math.max(...izler.map(t=>t.sure.reduce((a,b)=>a+b,0)/t.ol))*1000);
 const kafa=bas=>{const off=izler.map(t=>Array(t.veri.length).fill(0));let p=bas;for(const[,k,i,d]of hep){off[k][i]=p;p+=d.length}
  return[kutu("moov",tam("mvhd",0,u32(0),u32(0),u32(1000),u32(ms),u32(65536),u16(256),u16(0),u32(0),u32(0),MAT,...Array(6).fill(u32(0)),u32(3)),...izler.map((t,k)=>iz(t,off[k]))),p-bas]};
 const m=kafa(0)[0].length,[moov,n]=kafa(f.length+m+8);return new Blob([f,moov,u32(n+8),yz("mdat"),...hep.map(x=>x[3])],{type:"video/mp4"})}
/* --- sesler --- */
const SES={};
async function uretSes(k){const c=new OfflineAudioContext(1,Math.round(SR*2.8),SR);try{c.resume=null}catch{}const e=settings.chessSound;settings.chessSound=true;
 try{if(/^(end|lose|draw|br|gr|tu)$/.test(k))k84Snd(k,c,c.destination);else CSND.uret.call({ctx:c,out:c.destination},k)}finally{settings.chessSound=e}return c.startRendering()}
async function yukSes(u){const r=await fetch(u);if(!r.ok)throw Error("ses "+r.status);const c=new OfflineAudioContext(1,SR,SR);return c.decodeAudioData(await r.arrayBuffer())}
/* yönetici sesi (varsa), yoksa üretilen; "win" yalnızca yüklüyse var */
async function sesAl(k){const u=c9Snd()[k],id=u||k;if(SES[id])return SES[id];let b=null;if(u)try{b=await yukSes(u)}catch(e){console.warn("macvid",k,e)}
 if(!b&&k==="win")return null;if(!b)b=await uretSes(k);return SES[id]=b}
async function sesKur(l,sure){const c=new OfflineAudioContext(1,Math.ceil(sure*SR),SR),k=c.createDynamicsCompressor(),g=c.createGain();k.threshold.value=-14;k.ratio.value=6;g.gain.value=.9;k.connect(g);g.connect(c.destination);
 for(const[t,ad]of l){const b=await sesAl(ad);if(!b)continue;const s=c.createBufferSource();s.buffer=b;s.connect(k);s.start(Math.max(0,t))}return c.startRendering()}
async function sesKodla(b,dur){const pcm=b.getChannelData(0);let cfg=null;for(const codec of["mp4a.40.2","opus"]){const x={codec,sampleRate:SR,numberOfChannels:1,bitrate:96000};try{if((await AudioEncoder.isConfigSupported(x)).supported){cfg=x;break}}catch{}}if(!cfg)return null;
 const t={tur:"a",ol:SR,opus:cfg.codec==="opus",veri:[],boy:[],sure:[],acik:null};let hata=null;
 const e=new AudioEncoder({output(c,m){const d=new Uint8Array(c.byteLength);c.copyTo(d);t.veri.push(d);t.boy.push(d.length);t.sure.push(t.opus?Math.round((c.duration||20000)*SR/1e6):1024);const x=m&&m.decoderConfig&&m.decoderConfig.description;if(x&&!t.acik)t.acik=bayt(x)},error(x){hata=x}});e.configure(cfg);
 const N=SR/10;for(let i=0;i<pcm.length;i+=N){if(dur())break;const p=pcm.slice(i,i+N),a=new AudioData({format:"f32-planar",sampleRate:SR,numberOfFrames:p.length,numberOfChannels:1,timestamp:Math.round(i/SR*1e6),data:p});e.encode(a);a.close();if(e.encodeQueueSize>30)await ara()}
 await e.flush();e.close();if(hata)throw hata;return t.veri.length&&(t.opus||t.acik)?t:null}
const bayt=x=>x instanceof ArrayBuffer?new Uint8Array(x):new Uint8Array(x.buffer,x.byteOffset,x.byteLength).slice();
const ara=()=>new Promise(r=>setTimeout(r,2));
/* --- çizim --- */
const svgImg=(s,w)=>loadImg("data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s.replace(/<svg([^>]*)>/,(m,a)=>`<svg${a.replace(/ (class|width|height|xmlns)="[^"]*"/g,"")} xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}">`)));
async function bit(im,w){const c=document.createElement("canvas");c.width=c.height=Math.round(w);const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(im,0,0,c.width,c.height);return c}
const F=(b,p)=>`${b} ${p}px "Plus Jakarta Sans",sans-serif`,yum=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3),zip=t=>t<=0?0:t>=1?1:1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2);
async function hazir(G,o){const D={G,flip:o.flip,tas:{},roz:{},im:{}};const ad=G.mac.w+G.mac.b;await Promise.all([700,800].map(w=>document.fonts.load(F(w,40),ad+"Şşğİı")).map(p=>p.catch(()=>0)));
 const t=new Set();for(const m of G.P)for(const x of m.values())t.add(x[0]);for(const p of t)D.tas[p]=await bit(await loadImg(chPimg(p)),Z);
 if(o.rozet)for(const c of new Set(G.R.res.filter(Boolean).map(r=>r.c))){D.roz[c]=await bit(await svgImg(rvIcon(c),128),128);if(OV_AD[c])D.im[c]=await bit(await svgImg(rvIcon(c).replace(/<circle[^>]*>/g,""),160),160)}
 D.tac=await bit(await svgImg(K92_HONOR,96),96);D.bay=await bit(await svgImg(K92_FLAG,96),96);
 const th=CTHEMES[chThKey()]||["#eeeed2","#769656"],c=D.zem=document.createElement("canvas");c.width=c.height=B;const x=c.getContext("2d");x.font=F(700,24);
 for(let i=0;i<64;i++){const a=i&7,b=i>>3,k=(a+b)%2;x.fillStyle=th[k];x.fillRect(a*Z,b*Z,Z,Z);x.fillStyle=th[1-k];if(!a){x.textAlign="left";x.textBaseline="top";x.fillText(D.flip?b+1:8-b,6,b*Z+6)}if(b===7){x.textAlign="right";x.textBaseline="alphabetic";x.fillText("abcdefgh"[D.flip?7-a:a],(a+1)*Z-6,B-8)}}
 if(o.rozet){const s=rvStats(G.R).st;D.acc={w:s[0].acc,b:s[8].acc}}return D}
const kare=(D,s)=>{let x=s&7,y=s>>3;if(D.flip){x=7-x;y=7-y}return[BX+x*Z,BY+y*Z]};
function yuv(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r);x.fill()}
function kisi(x,D,c,y,son){const m=D.G.mac;x.fillStyle="#8b8987";yuv(x,BX+2,y-21,42,42,11);x.fillStyle=c==="w"?"#fff":"#111";yuv(x,BX+4,y-19,38,38,9);x.textAlign="left";x.textBaseline="middle";x.fillStyle="#fff";x.font=F(700,40);
 let t=m[c];while(t.length>3&&x.measureText(t).width>620)t=t.slice(0,-2)+"…";x.fillText(t,BX+60,y+2);let a=BX+60+x.measureText(t).width+20;
 if(D.acc&&D.acc[c]!=null){const p="%"+rvPct(D.acc[c]);x.font=F(700,30);const w=x.measureText(p).width+28;x.fillStyle="#454341";yuv(x,a,y-24,w,48,12);x.fillStyle="#fff";x.fillText(p,a+14,y+2)}
 if(son){x.font=F(800,46);x.textAlign="right";x.fillStyle="#fff";x.fillText(m.r==="1/2"?"½":(m.r==="1-0")===(c==="w")?"1":"0",BX+B-6,y+2)}}
/* ovKoy'un (app.js) aynısı, tuvalde: kare parlar, hapta adı ve büyük işaret, sonra köşe rozetine döner. s: kare, e: efektin saniyesi */
const ara2=(a,b,q)=>a+(b-a)*q,yumi=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function efekt(x,D,c,s,e){const u=e/1.2;if(u<0||u>=1)return;const[a0,b0]=kare(D,s),X=Math.round((a0-BX)/Z),Y=Math.round((b0-BY)/Z),[ad,W1]=OV_AD[c],rk=RVC[c][1],g=Math.min(1,u/.14),q=yumi(Math.max(0,(u-.79)/.21)),p=v=>v*Z/100;
 const L=Math.min(31,(8-X)*100-W1-2),T=(Y?-8:2)+14*(1-g),B=X===7?52:67,R=Y?-13:2;x.save();
 x.globalAlpha=.82*g*(1-q);x.fillStyle=rk;x.fillRect(a0,b0,Z,Z);
 const l=p(ara2(L,B+2,q)),t=p(ara2(T,R+1,q)),w=p(ara2(W1,43,q)),h=p(ara2(38,43,q));x.globalAlpha=g;x.shadowColor="rgba(0,0,0,.35)";x.shadowBlur=6;x.shadowOffsetY=2;x.fillStyle="#fff";yuv(x,a0+l,b0+t,w,h,h/2);x.shadowColor="transparent";if(q){x.globalAlpha=q;x.fillStyle=rk;yuv(x,a0+l,b0+t,w,h,h/2)}
 const m=1-Math.min(1,Math.max(0,(u-.79)/.11));if(m){x.globalAlpha=g*m;x.fillStyle={gr:"#4f7599",tu:"#8249c2"}[c]||rk;x.font=F(800,p(24));x.textAlign="center";x.textBaseline="middle";x.fillText(ad,a0+l+w/2,b0+t+h/2+1)}
 const im=D.im[c],k=p(46)*ara2(ara2(1.5,2.05,g),1,q);if(im){x.globalAlpha=g;x.drawImage(im,a0+p(ara2(50,B+23,q))-k/2,b0+p(ara2(60,R+23,q))-k/2,k,k)}x.restore()}
/* i. hamlenin t saniyesi (i=0: başlangıç); t2: maç sonu gösterisinin saniyesi */
function ciz(x,D,i,t,t2){const G=D.G,k=G.K[i],o=G.P[i],e=i?G.P[i-1]:o,q=i?yum(t/KAY):1,son=t2>=0,mat=son&&G.mac.r!=="1/2"?G.mac.r==="1-0"?"w":"b":"";
 x.fillStyle="#302e2b";x.fillRect(0,0,W,H);kisi(x,D,D.flip?"w":"b",70,son);kisi(x,D,D.flip?"b":"w",BY+B+52,son);
 x.save();x.beginPath();x.roundRect(BX,BY,B,B,10);x.clip();x.drawImage(D.zem,BX,BY);
 const boya=(s,r)=>{const[a,b]=kare(D,s);x.fillStyle=r;x.fillRect(a,b,Z,Z)};if(k){const oc=D.acc&&G.R.res[i-1]&&OV_AD[G.R.res[i-1].c]&&t>=KAY?G.R.res[i-1].c:"";x.globalAlpha=oc?.6:1;const rk=oc?RVC[oc][1]:"rgba(255,235,59,.45)";boya(k.f,rk);boya(k.t,rk);x.globalAlpha=1;if(k.ch>=0&&q===1)boya(k.ch,"rgba(226,62,60,.72)")}
 const sah={};for(const[p,s]of o.values())if((p&7)===6)sah[p&8?"b":"w"]=s;const kay=mat==="w"?"b":mat==="b"?"w":"",g=son?yum(t2/.45):0;
 if(mat){x.globalAlpha=g;boya(sah[kay],"#d9403c");boya(sah[mat],"#6fae3f");x.globalAlpha=1}
 const ust=[];for(const[id,[p,s]]of e){const y=o.get(id),[a,b]=kare(D,s);if(!y){if(q<1){x.globalAlpha=1-Math.max(0,q-.6)/.4;x.drawImage(D.tas[p],a,b);x.globalAlpha=1}continue}
  if(y[1]!==s)ust.push([q<1?p:y[0],a,b,...kare(D,y[1])]);else if(mat&&s===sah[kay]&&G.mac.y==="mat"){x.save();x.translate(a+Z/2,b+Z/2);x.rotate(g*Math.PI/2);x.drawImage(D.tas[y[0]],-Z/2,-Z/2);x.restore()}else x.drawImage(D.tas[y[0]],a,b)}
 for(const[p,a,b,c,d]of ust)x.drawImage(D.tas[p],a+(c-a)*q,b+(d-b)*q);x.restore();
 const kose=(s,im,z,w=58)=>{if(z<=0)return;let[a,b]=kare(D,s);a=Math.min(a+Z-7,BX+B-w/2-2);b=Math.max(b+7,BY+w/2+2);x.save();x.translate(a,b);x.scale(z,z);im(w);x.restore()};
 const r=D.acc&&i?G.R.res[i-1]:null,ik=r&&D.roz[r.c],ov=r&&OV_AD[r.c]&&D.im[r.c];if(ov&&!son)efekt(x,D,r.c,k.t,t-KAY);if(ik&&!(mat&&(k.t===sah[mat]))&&(!ov||son||t-KAY>=1.19))kose(k.t,w=>{x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=6;x.shadowOffsetY=2;x.drawImage(ik,-w/2,-w/2,w,w)},ov?1:zip((t-KAY+.04)/.34));
 if(son){const d=(s,rk,im)=>kose(s,w=>{x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=6;x.fillStyle=rk;x.beginPath();x.arc(0,0,w/2,0,7);x.fill();x.shadowColor="transparent";if(typeof im==="string"){x.fillStyle="#fff";x.font=F(800,34);x.textAlign="center";x.textBaseline="middle";x.fillText(im,0,2)}else x.drawImage(im,-w*.36,-w*.36,w*.72,w*.72)},zip((t2-.25)/.4),62);
  if(mat){d(sah[mat],"#5e9a32",D.tac);if(G.mac.y!=="mat")d(sah[kay],"#fff",D.bay)}else{d(sah.w,"#8b8987","½");d(sah.b,"#8b8987","½")}}
 /* alt yazı */
 x.textAlign="center";x.textBaseline="middle";const Y=BY+B+142;
 if(son&&t2>.1){const wn=G.mac.r==="1/2"?"Berabere":(G.mac.r==="1-0"?G.mac.w:G.mac.b)+" kazandı";x.fillStyle="#a5d077";x.font=F(800,48);x.fillText(wn,W/2,Y-6,W-80);const y=REASON[G.mac.y]||"";if(y){x.fillStyle="#c3c1bf";x.font=F(700,32);x.fillText(y,W/2,Y+46,W-80)}}
 else if(!i){x.fillStyle="#c3c1bf";x.font=F(700,38);x.fillText(`${Math.ceil((G.K.length-1)/2)} hamlelik maç`,W/2,Y+14,W-80)}
 else{const y=k.s+(r&&t>=KAY?" · "+RVC[r.c][0]:"");x.font=F(700,44);const w=x.measureText(y).width,b=r&&ik&&t>=KAY?66:0;let a=(W-w-b)/2;if(b){x.drawImage(ik,a,Y-12,50,50);a+=b}x.textAlign="left";x.fillStyle="#fff";x.fillText(y,a,Y+15)}}
/* --- yapım --- */
async function yap(G,o){if(typeof VideoEncoder==="undefined"||typeof AudioEncoder==="undefined"||typeof OfflineAudioContext==="undefined")throw Error("cihaz");
 let cfg=null;for(const codec of["avc1.640028","avc1.4D4028","avc1.42E028"]){const x={codec,width:W,height:H,bitrate:3200000,framerate:30,avc:{format:"avc"}};try{if((await VideoEncoder.isConfigSupported(x)).supported){cfg=x;break}}catch{}}if(!cfg)throw Error("cihaz");
 const n=G.K.length-1,D=await hazir(G,o),dur=o.dur||(()=>false),sur=i=>D.acc&&G.R.res[i-1]&&OV_AD[G.R.res[i-1].c]?OVS:HAM,bas=[0,BAS],benim="@"+me_un();for(let i=1;i<=n;i++)bas.push(bas[i]+sur(i));const top=bas[n+1]+SON;/* bas[i]: i. hamlenin başladığı saniye */
 /* ses çizelgesi: canlı oyunla aynı seçim (chSoundFor, k92 oyun sonu) */
 const l=[[.2,"start"]];for(let i=1;i<=n;i++){const z=bas[i];l.push([z+.12,G.ses(i)]);const r=D.acc&&G.R.res[i-1];if(r&&OV_AD[r.c])l.push([z+KAY+.05,r.c])}
 {const z=bas[n+1],m=G.mac,s=c9Snd(),yen=(m.r==="1-0"&&m.b===benim&&m.w!==benim)||(m.r==="0-1"&&m.w===benim&&m.b!==benim),e=!!s.end,u=yen?"lose":"win";if(m.r==="1/2")l.push([z,e?"end":"draw"]);else if(e||s[u]){if(e)l.push([z,"end"]);if(s[u])l.push([z+(e?.65:0),u])}else l.push([z,yen?"lose":"end"])}
 const ses=await sesKur(l,top),sa=await sesKodla(ses,dur);if(dur())return null;if(o.ilerle)o.ilerle(.06);
 const v={tur:"v",ol:90000,veri:[],boy:[],sure:[],key:[],acik:null};let hata=null;
 const enc=new VideoEncoder({output(c,m){const d=new Uint8Array(c.byteLength);c.copyTo(d);v.veri.push(d);v.boy.push(d.length);v.key.push(c.type==="key");const x=m&&m.decoderConfig&&m.decoderConfig.description;if(x&&!v.acik)v.acik=bayt(x)},error(e){hata=e}});enc.configure(cfg);
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d",{alpha:false});x.imageSmoothingQuality="high";
 /* kareler: [başlangıç, hamle, hamledeki t, sondaki t] */
 const K=[],ek=(z0,sure,hiz,f)=>{let t=0;while(t<sure-1e-6){K.push([z0+t,...f(t)]);t+=t<hiz?1/30:1/6}};ek(0,BAS,0,t=>[0,t,-1]);for(let i=1;i<=n;i++)ek(bas[i],sur(i),sur(i)>HAM?1.52:.64,t=>[i,t,-1]);ek(bas[n+1],SON,.8,t=>[n,9,t]);
 let sonKey=-9;try{for(let j=0;j<K.length;j++){if(hata)throw hata;if(dur())return null;const[z,i,t,t2]=K[j],s=(j+1<K.length?K[j+1][0]:top)-z;ciz(x,D,i,t,t2);
  const f=new VideoFrame(cv,{timestamp:Math.round(z*1e6),duration:Math.round(s*1e6)}),key=z-sonKey>=4;if(key)sonKey=z;enc.encode(f,{keyFrame:key});f.close();v.sure.push(Math.round((z+s)*90000)-Math.round(z*90000));
  while(enc.encodeQueueSize>4&&!hata)await ara();if(j%8===0){if(o.ilerle)o.ilerle(.06+.92*j/K.length);await ara()}}
  await enc.flush()}finally{try{enc.close()}catch{}}
 if(hata)throw hata;if(!v.acik||v.veri.length!==v.sure.length)throw Error("video "+v.veri.length+"/"+v.sure.length);return mp4(sa?[v,sa]:[v])}
window.MACVID={yap,_mp4:mp4,_ses:SES};
})();
