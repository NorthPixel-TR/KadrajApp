/* w9 arayüz (9000U) testi: node t.js <genişlik> [koyu]   (KADRAJ_HTML ile başka kopya)
   renk belirteçleri, sistem yazı tipi, el çizimi logo, Kurucular, süs kalıntıları, ≥900 px'te dikey menü, taşma */
const {open,HTML}=require('../m70/lib');const fs=require('fs'),path=require('path');
const W=+process.argv[2]||390,dark=process.argv.includes("koyu");let ok=0,n=0;
const T=(ad,c,x)=>{n++;if(c){ok++;console.log("ok  ",ad)}else console.log("FAIL",ad,x===undefined?"":JSON.stringify(x))};
(async()=>{const {b,p,errors}=await open(W,860,{dark});await p.evaluate(()=>{document.getElementById("webGate")?.remove();window.achCheck=()=>{}});
 const w=ms=>p.waitForTimeout(ms);
 const tok=await p.evaluate(()=>{closeAll();tab("feed");const c=getComputedStyle(document.documentElement);return{acc:c.getPropertyValue("--accent").trim().toUpperCase(),bg:c.getPropertyValue("--bg").trim().toUpperCase(),line:c.getPropertyValue("--line").trim().toUpperCase(),font:getComputedStyle(document.body).fontFamily,r:c.getPropertyValue("--r").trim()}});
 T("vurgu mavi",dark?tok.acc==="#4C8DF6":tok.acc==="#0095F6",tok);
 T("zemin düz",dark?tok.bg==="#000000":tok.bg==="#FFFFFF",tok);
 T("çizgi",dark?tok.line==="#262626":tok.line==="#DBDBDB",tok);
 T("sistem yazı tipi",/apple-system|Roboto|Segoe/.test(tok.font)&&!/Jakarta/.test(tok.font),tok.font);
 T("köşe küçük",parseInt(tok.r)<=12,tok.r);
 await w(400);
 const dk=await p.evaluate(()=>{const f=document.querySelector("#dock .vz-focus"),c=document.querySelector("#dock .create");const d=document.querySelector("#dock").getBoundingClientRect();
  return{focus:f?getComputedStyle(f).display:"none",dot:c?getComputedStyle(c,"::after").display:"none",cbg:c?getComputedStyle(c).backgroundColor:"",nr:getComputedStyle(document.querySelector("#dock nav")).borderRadius,dw:d.width,dh:d.height,home:/M3.5 10.2/.test(document.querySelector('#dock [data-tab="feed"] svg.i').innerHTML)}});
 T("alt menüde turuncu piksel yok",dk.focus==="none"&&dk.dot==="none",dk);
 T("+ düğmesi dolu kare değil",/rgba\(0, 0, 0, 0\)|transparent/.test(dk.cbg),dk.cbg);
 T("alt menü düz",dk.nr==="0px",dk.nr);
 T("menü simgeleri yeni",dk.home,dk);
 if(W>=900)T("tablette solda dikey menü",dk.dw<100&&dk.dh>400,dk);else T("telefonda alt çubuk",dk.dw>=W-2&&dk.dh<90,dk);
 const lg=await p.evaluate(()=>({vf:VF.includes(HM9_F),wn:WN_MARK.includes('class="hm-l"')&&WN_MARK.includes(HM9_F),k70:K70_MARK.includes(HM9_F),orange:/FF8A4C/.test(VF+WN_MARK+K70_MARK)}));
 T("logo yerleri el çizimi",lg.vf&&lg.wn&&lg.k70&&!lg.orange,lg);
 const html=fs.readFileSync(HTML,"utf8"),dir=path.dirname(HTML);
 T("açılış logosu kalemle çizilir",/class="in-vf hm9"/.test(html)&&(html.match(/class="hm-l"/g)||[]).length===5);
 T("favicon/manifest ?v=9000",/icon-192\.png\?v=9000/.test(html)&&/\?v=9000/.test(fs.readFileSync(dir+"/manifest.webmanifest","utf8")));
 const png=f=>fs.readFileSync(dir+"/"+f).readUInt32BE(16);
 T("simgeler",png("icon-512.png")===512&&png("icon-192.png")===192&&png("badge-96.png")===96&&png("icon-maskable-512.png")===512);
 await p.evaluate(()=>{closeAll();npAbout()});await w(900);
 const np=await p.evaluate(async()=>{const l=document.querySelector("#overlay .np-ab");const t=l?l.innerText:"";const im=l&&l.querySelector(".fd9-cl img");if(im&&!im.complete)await new Promise(r=>{im.onload=im.onerror=r;setTimeout(r,2000)});
  return{h:/Kurucular/i.test(t),b:/BiloloTR/.test(t),c:/Claude Opus/.test(t),img:im?im.naturalWidth:0,src:im?im.getAttribute("src"):"",rows:l?l.querySelectorAll(".fd9-r").length:0}});
 T("NorthPixel › Kurucular",np.h&&np.b&&np.c&&np.rows===2,np);
 T("Claude logosu yüklendi",np.img>0&&np.src==="img/claude.jpg",np);
 await p.evaluate(()=>{closeAll();go("settings")});await w(700);
 T("Ayarlar › Kurucular satırı",await p.evaluate(()=>!!document.querySelector("#main #k9F [data-act=kurucular]")));
 await p.evaluate(()=>document.querySelector("#main #k9F [data-act=kurucular]").click());await w(600);
 const fs9=await p.evaluate(()=>{const s=document.querySelector('#overlay [data-layer="kurucular"]');return s?s.innerText:""});
 T("Kurucular penceresi",/BiloloTR/.test(fs9)&&/Claude Opus/.test(fs9),fs9.slice(0,120));
 const deco=[];for(const t of ["feed","explore","chats","profile"]){await p.evaluate(t=>{closeAll();tab(t)},t);await w(600);
  deco.push(...await p.evaluate(()=>[...document.querySelectorAll("#main :is(.banner,.yolc,.zrc,.hmc,.pdk,.square,.chesscard,.jar88,.okc)")].filter(e=>{const c=getComputedStyle(e);return c.backgroundImage!=="none"||c.boxShadow!=="none"||parseFloat(c.borderRadius)>12}).map(e=>e.className)))}
 T("kutularda degrade/gölge/büyük köşe yok",deco.length===0,deco.slice(0,4));
 const over=[];for(const [ad,fn] of [["feed",()=>{closeAll();tab("feed")}],["explore",()=>{closeAll();tab("explore")}],["chats",()=>{closeAll();tab("chats")}],["dm",()=>{closeAll();openChat("u:u2")}],["profile",()=>{closeAll();tab("profile")}],["settings",()=>{closeAll();go("settings")}],["np",()=>{closeAll();npAbout()}],["kurucular",()=>{closeAll();foundersSheet()}]]){
  await p.evaluate(fn);await w(600);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1||[...document.querySelectorAll("#main *, #overlay *")].some(e=>{const cs=getComputedStyle(e);if(cs.position==="fixed")return false;const r=e.getBoundingClientRect();if(!r.width||r.right<=innerWidth+2)return false;let a=e.parentElement;while(a&&a!==document.body){if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX)&&a.getBoundingClientRect().right<=innerWidth+2)return false;a=a.parentElement}return true})))over.push(ad)}
 T("taşma yok",over.length===0,over);
 T("sayfa hatası yok",errors.length===0,errors.slice(0,3));
 console.log(`${ok}/${n}`);await b.close()})();
