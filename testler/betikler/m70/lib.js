/* 7.0 sohbet testleri için ortak düzenek. KADRAJ_HTML ile index.html yolu, BOY=1.2 ile yazı boyutu, RENK=cam ile renk teması, UI=klasik ile görünüm, TARIH=2027-01-01T10:00 ile sahte tarih verilebilir. */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const HTML=process.env.KADRAJ_HTML||'/home/user/kadrajapp/index.html',BASE='https://kadraj.test/';
const OUT='/tmp/claude-0/-home-user-Kadraj/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/70CHAT/';
async function open(W,H,{dark=false,ui=process.env.UI||"vizor",touch=true,anim="akici"}={}){const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:H||860},hasTouch:touch,deviceScaleFactor:1,colorScheme:dark?"dark":"light"});const p=await ctx.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=r.request().url();
  if(u.startsWith(BASE)){const q=decodeURIComponent(new URL(u).pathname);if(q==='/'||q==='/index.html')return r.fulfill({body:fs.readFileSync(HTML),contentType:'text/html; charset=utf-8'});
   if((process.env.KBLOCK||'').split(',').includes(q))return r.fulfill({status:404,body:''});const f=path.join(path.dirname(HTML),q);if(fs.existsSync(f)&&fs.statSync(f).isFile()&&/\.mp4$/.test(q)){const g=fs.readFileSync(f),ar=/bytes=(\d+)-(\d*)/.exec(r.request().headers().range||'bytes=0-'),x=+ar[1],z=Math.min(ar[2]?+ar[2]:g.length-1,g.length-1);return r.fulfill({status:206,body:g.subarray(x,z+1),contentType:'video/mp4',headers:{'Accept-Ranges':'bytes','Content-Range':`bytes ${x}-${z}/${g.length}`}})}/* 10.6.0: videoda sarmak için */
   if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f),...(/\.js$/.test(q)?{contentType:'text/javascript'}:/\.svg$/.test(q)?{contentType:'image/svg+xml'}:/\.wasm$/.test(q)?{contentType:'application/wasm'}:{})});return r.fulfill({status:404,body:''})}
  if(u.startsWith('data:')||u.startsWith('blob:'))return r.continue();return r.abort()});
 /* 10.9.3: TARIH=2027-01-01T10:00 ile sayfanın saati o ana kurulur (saat yine ilerler) */
 if(process.env.TARIH)await p.addInitScript(t=>{const D=Date,f=t-D.now();const Y=class extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+f)}static now(){return D.now()+f}};window.Date=Y},new Date(process.env.TARIH).getTime());
 await p.goto(BASE+'index.html');await p.waitForTimeout(1500);
 /* 10.4.8: yerel veritabanı her şeyi kabul eder, Firestore etmez. Reddedilecek ya da orada farklı sonuç verecek yazmalar errors'a "FS: …" diye düşer */
 p.on('console',m=>{const t=m.text();if(t.startsWith('FS: '))errors.push(t)});
 await p.evaluate(()=>{const bak=(v,y,ic,o)=>{if(v===undefined){if(ic)o.push(y+' dizide undefined');return}if(typeof v==='function'||typeof v==='symbol'||typeof v==='bigint'){o.push(y+' '+typeof v);return}if(!v||typeof v!=='object')return;if(Array.isArray(v)){if(ic)o.push(y+' iç içe dizi');v.forEach((x,i)=>bak(x,y+'['+i+']',1,o));return}for(const[k,x]of Object.entries(v)){if(!k)o.push(y+' boş alan adı');if(/^__.*__$/.test(k))o.push(y+' ayrılmış ad '+k);bak(x,y+'.'+k,0,o)}};
  const bos=(v,e,y,o)=>{for(const[k,x]of Object.entries(v||{}))if(x&&typeof x==='object'&&!Array.isArray(x)){const q=e&&e[k];if(!Object.keys(x).length){if(q&&typeof q==='object'&&Object.keys(q).length)o.push(y+'.'+k+' boş nesne: sunucuda '+Object.keys(q).length+' alanı siler')}else bos(x,q,y+'.'+k,o)}};
  const say=(p,o,ne,e)=>{const h=[];if(p.split('/').length%2||p.split('/').some(x=>!x||x==='undefined'||x==='null'))h.push('yol '+p);bak(o,'',0,h);if(ne!=='set')bos(o,e,'',h);let n=0;try{n=new Blob([JSON.stringify(ne==='set'?o:{...e,...o})]).size}catch{}if(n>1048000)h.push('belge '+n+' bayt');if(h.length)console.log('FS: '+ne+' '+p+' '+h.slice(0,3).join('; '))};
  for(const ne of['set','update','merge']){const f=LocalDB[ne];LocalDB[ne]=async function(p,o){const e=await LocalDB.get(p);say(p,o,ne,e);if(ne==='update'&&!e)console.log('FS: olmayan belgeye update '+p);return f.call(this,p,o)}}
  const g=LocalDB.get;LocalDB.get=async p=>{if(p.split('/').length%2||p.split('/').some(x=>!x))console.log('FS: get yolu '+p);return g(p)}});
 await p.evaluate(async({dark,ui,anim,boy,renk})=>{if(S.mode!=="local"||!DB)await bootLocal();const T=Date.now();settings.theme=dark?"dark":"light";settings.ui=ui;settings.anim=anim;if(boy){settings.scale=boy;document.documentElement.style.setProperty("--scale",boy)}try{saveSettings()}catch{}if(typeof vzApply==="function")vzApply();/* 10.4.6: Klasik gerçekten uygulansın */
  for(const [uid,name,un] of [["u1","Bilal Kara","bilal"],["u2","Ayşe Yılmaz","ayse"],["u3","Can Demir","can"],["u4","Zeynep Ak","zeynep"],["u5","Mert Şahin","mert"]])await DB.set("profiles/"+uid,{uid,username:un,name,bio:"",avatar:null,following:{u1:1,u2:1,u3:1,u4:1,u5:1},botFollowers:{},private:false,createdAt:T-1e6,...(uid==="u2"?{note:{text:"Kahve içen var mı?",at:T-6e5}}:{})});
  const c12=cidFor("u1","u2");await DB.set("chats/"+c12,{members:["u1","u2"],last:{text:"yarın görüşürüz",from:"u2",at:T-60000},updatedAt:T-60000,reads:{u1:T-3e6,u2:T-120000}});
  const ms=[["u2",-4e6,"selam! naber"],["u2",-3.99e6,"bugün okul nasıldı?"],["u1",-3.9e6,"iyiydi, matematik sınavı vardı"],["u1",-3.89e6,"sen?"],["u2",-3.8e6,"bende de fizik vardı ama kolaydı"],["u1",-2e5,"akşam çıkıyor muyuz"],["u2",-60000,"yarın görüşürüz"]];
  let i=0;for(const [f,d,t] of ms)await DB.set(`chats/${c12}/msgs/m${++i}`,{from:f,at:T+d,text:t,...(i===3?{reacts:{u2:"heart"}}:{}),...(i===5?{reply:{mid:"m4",from:"u1",text:"sen?"}}:{})});
  const c13=cidFor("u1","u3");await DB.set("chats/"+c13,{members:["u1","u3"],last:{text:"tamamdır",from:"u1",at:T-3.6e6},updatedAt:T-3.6e6,reads:{u1:T,u3:T}});
  await DB.set(`chats/${c13}/msgs/a1`,{from:"u1",at:T-3.6e6,text:"tamamdır"});
  const c14=cidFor("u1","u4");await DB.set("chats/"+c14,{members:["u1","u4"],last:{text:"Fotoğraf",from:"u4",at:T-8.64e7},updatedAt:T-8.64e7,reads:{u1:T,u4:T}});
  await DB.set("chats/gr-1",{group:true,name:"Sınıf 8-B",members:["u1","u2","u3","u5"],createdBy:"u1",last:{text:"yarın erken gelin",from:"u5",at:T-3e5},updatedAt:T-3e5,reads:{u1:T-4e5}});
  await DB.set(`chats/gr-1/msgs/g1`,{from:"u5",at:T-3e5,text:"yarın erken gelin"});
  S.uid="u1";LS.set("kadraj_session","u1");await enterApp(false);if(renk)settings.accent=renk;try{applyTheme&&applyTheme()}catch{}},{dark,ui,anim,boy:+process.env.BOY||0,renk:process.env.RENK||""});
 await p.waitForTimeout(800);await p.evaluate(()=>{try{closeAll()}catch{}});
 /* 10.4.7: zemini bulunduğu yerle aynı renk olduğu için görünmeyen kutu ve düğmeler */
 await p.evaluate(()=>{const P=c=>{const m=(c.match(/[\d.]+/g)||[]).map(Number);return /^color\(/.test(c)?[m[0]*255,m[1]*255,m[2]*255,m[3]??1]:[m[0],m[1],m[2],m[3]??1]};
  window.esKutu=root=>{const o=[];for(const e of root.querySelectorAll('button,.btn,a,input,textarea,div,span,label')){const s=getComputedStyle(e);if(s.backgroundImage!=='none'||s.boxShadow!=='none'||parseFloat(s.borderTopLeftRadius)<5||s.visibility==='hidden'||+s.opacity<.1||e.closest('svg')||e.matches('.sheet,.dialog,.full'))continue;const c=P(s.backgroundColor);if(c[3]<.5)continue;const q=e.getBoundingClientRect();if(q.width<24||q.height<18||q.bottom<0||q.top>innerHeight)continue;
   let a=e.parentElement,z=null;for(;a;a=a.parentElement){const t=getComputedStyle(a);if(t.backgroundImage!=='none')break;const b=P(t.backgroundColor);if(b[3]>.95){z=b;break}}if(!z)continue;const ay=x=>Math.max(...[0,1,2].map(i=>Math.abs(x[i]*x[3]+z[i]*(1-x[3])-z[i])));if(ay(c)>=5)continue;if(parseFloat(s.borderTopWidth)>0&&ay(P(s.borderTopColor))>=5)continue;
   o.push(e.tagName.toLowerCase()+'.'+String(e.className).split(' ').slice(0,2).join('.')+' "'+(e.textContent||e.placeholder||'').trim().slice(0,20)+'"')}return[...new Set(o)].slice(0,6)}});
 return {b,ctx,p,errors}}
module.exports={open,OUT,HTML};
