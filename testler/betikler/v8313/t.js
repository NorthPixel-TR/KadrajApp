/* 8.3.13: sohbet mesajları önbellekten hemen gelir; Sohbetler açılınca en yeni sohbetler önceden okunur. Ağ gecikmesi 1,2 sn taklit edilir. node t.js <genişlik> */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390;let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,860);
 await p.evaluate(()=>{const g=document.getElementById("webGate");if(g)g.remove();window.__w=0;
  const w0=DB.watchCol.bind(DB);DB.watchCol=(col,cb,o)=>{if(!/\/msgs$/.test(col))return w0(col,cb,o);window.__w++;let off=false,u=null;const tm=setTimeout(()=>{if(!off)u=w0(col,d=>{if(!off)cb(d)},o)},1200);return()=>{off=true;clearTimeout(tm);if(u)u()}}});
 const cnt=()=>p.evaluate(()=>document.querySelectorAll('#main .msg[data-mid]').length);
 const c12=await p.evaluate(()=>cidFor("u1","u2"));const c14=await p.evaluate(()=>cidFor("u1","u3"));
 await p.evaluate(k=>openChat(k),"u:u2");await p.waitForTimeout(200);t(await cnt()===0,'ilk açılışta (önbellek yok) mesaj henüz yok');
 await p.waitForTimeout(1300);const full=await cnt();t(full>3,`mesajlar geldi (${full})`);
 await p.evaluate(()=>tab("chats"));await p.waitForTimeout(300);
 await p.evaluate(k=>openChat(k),"u:u2");await p.waitForTimeout(80);t(await cnt()===full,`yeniden açınca hemen ${full} mesaj`);
 await p.waitForTimeout(1400);t(await cnt()===full,'canlı veri gelince sayı aynı');
 // önceden okuma
 await p.evaluate(()=>tab("chats"));await p.waitForTimeout(2800);
 const pre=await p.evaluate(k=>!!MSGC[k]&&MSGC[k].length,c14);t(pre>0,'Sohbetler açılınca u3 sohbeti önceden okundu');
 t(await p.evaluate(k=>!!MSGC[k],"gr-1"),'grup da önceden okundu');
 await p.evaluate(k=>openChat(k),"u:u3");await p.waitForTimeout(80);t(await cnt()>0,'önceden okunan sohbet hemen açıldı');
 // önceden okuma dinleyicisi kapandı: yalnızca açık sohbetin dinleyicisi kaldı mı
 await p.evaluate(()=>tab("chats"));await p.waitForTimeout(400);
 await p.evaluate(async k=>{await DB.set(`chats/${k}/msgs/zz`,{from:"u3",at:Date.now(),text:"yeni"})},c14);await p.waitForTimeout(1600);
 t(await p.evaluate(k=>!MSGC[k].some(m=>m.id==="zz"||m.text==="yeni"),c14),'önceden okuma dinleyicisi açık kalmadı');
 t(errors.length===0,'sayfa hatası yok '+errors.join('|'));console.log(`${ok}/${n}`);await b.close()})();
