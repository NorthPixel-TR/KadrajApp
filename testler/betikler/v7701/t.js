// 7.7.1 bildirim düğmeleri: sahte Capacitor (KadrajGaleri SURUM 12) ile oturumun uygulamaya yazılması, abonelikte nv, KP.send'de nv, çıkışta oturum silinmesi
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const HTML='/home/user/kadrajapp/index.html',BASE='http://kadraj.test/';let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:800}});const errors=[];const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(BASE)){const q=decodeURIComponent(new URL(u).pathname);if(q==='/'||q==='/index.html')return r.fulfill({body:fs.readFileSync(HTML),contentType:'text/html; charset=utf-8'});const f=path.join(path.dirname(HTML),q);if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({body:fs.readFileSync(f)});return r.fulfill({status:404,body:''})}if(u.startsWith('data:')||u.startsWith('blob:'))return r.continue();return r.abort()});
 await p.goto(BASE+'index.html');await p.waitForTimeout(1200);
 await p.evaluate(async()=>{if(S.mode!=="local"||!DB)await bootLocal();const T=Date.now();for(const [uid,name,un] of [["u1","Bilal Kara","bilal"],["u2","Ayşe Yılmaz","ayse"]])await DB.set("profiles/"+uid,{uid,username:un,name,bio:"",avatar:null,following:{},botFollowers:{},private:false,createdAt:T});S.uid="u1";await enterApp(false)});
 await p.evaluate(()=>{window.__ot=[];window.Capacitor={isNativePlatform:()=>true,Plugins:{KadrajGaleri:{surum:async()=>({surum:12,oturum:true,fcm:true}),oturum:async o=>{__ot.push(o)}}}};
  S.mode="cloud";FB={auth:{currentUser:{uid:"u1",refreshToken:"RT-1"}},cfg:{apiKey:"AK",projectId:"kadraj-6f1e0"}}});
 await p.evaluate(()=>k7701Sync());const ot=await p.evaluate(()=>__ot[0]);
 ok(ot&&ot.rt==="RT-1"&&ot.api==="AK"&&ot.uid==="u1"&&ot.proj==="kadraj-6f1e0"&&ot.ad==="Bilal Kara"&&ot.rr===true&&/^https?:/.test(ot.org)&&"kopru" in ot,"oturum uygulamaya yazıldı "+JSON.stringify(ot&&{...ot,rt:"*"}));
 ok(await p.evaluate(()=>KPN.nv===12),"yerel sürüm 12 okundu");
 await p.evaluate(async()=>{S.mode="local";await KPN.save("TOKEN-abcdefghijklmnopqrstuvwxyz")});
 const pd=await p.evaluate(()=>DB.get("push/u1"));ok(pd&&Object.values(pd.subs).some(s=>s.fcm==="TOKEN-abcdefghijklmnopqrstuvwxyz"&&s.nv===12),"abonelikte nv:12");
 const subs=await p.evaluate(()=>k7604Subs({subs:{a:{fcm:"T1xxxxxxxxxxxxxxxxxxxx",nv:12,at:Date.now()},b:{fcm:"T2xxxxxxxxxxxxxxxxxxxx",at:Date.now()}}}));
 ok(subs.length===2&&subs[0].nv===12&&!("nv" in subs[1]),"test botu aboneliklerinde nv");
 /* KP.send gövdesi */
 await p.evaluate(async()=>{await DB.set("push/u2",{uid:"u2",subs:{x:{fcm:"T3xxxxxxxxxxxxxxxxxxxx",nv:12,at:Date.now()}},prefs:{}});window.__fb=null;
  const of=window.fetch;window.fetch=async(u,o)=>{if(String(u).endsWith("/push")){__fb=JSON.parse(o.body);return new Response(JSON.stringify({ok:true,results:[{i:0,status:200}]}),{status:200})}return of(u,o)};
  KP.can=()=>true;FB.auth.currentUser.getIdToken=async()=>"ID";KP.doc=async u=>DB.get("push/"+u);await KP.send(["u2"],{title:"Bilal",body:"selam",kind:"msg",key:"u:u1",tag:"m-x",cid:"x"},"nMsg")});
 const fb=await p.evaluate(()=>__fb);ok(fb&&fb.subscriptions[0].nv===12&&fb.subscriptions[0].fcm==="T3xxxxxxxxxxxxxxxxxxxx","KP.send köprüye nv'yi iletiyor");
 await p.evaluate(()=>{S.mode="cloud";endSession()});await p.waitForTimeout(100);ok(await p.evaluate(()=>__ot.some(o=>!o.rt)),"çıkışta oturum silindi");
 ok(errors.length===0,"sayfa hatası yok "+errors.slice(0,2).join(" | "));
 console.log(`\n${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0)})();
