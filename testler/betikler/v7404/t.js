// 7.4.4 Rota Gemini: köprü durumunda model adı, panelde Gemini sınaması (çalışıyor / anahtar geçersiz / anahtar yok), "hangi modelsin" cevabı, kalıntı yok. node t.js
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const {b,p,errors}=await open(390,820);
 let r=await p.evaluate(async()=>{const R={};S.adm={...(S.adm||{}),ai:{url:"https://kopru.test"}};
  window.fetch=async(u)=>({ok:true,json:async()=>({ok:true,key:true,provider:"gemini",model:"gemini-flash-latest"})});
  R.h=(await kAI.health()).message;
  const src=document.documentElement.outerHTML;R.left=/gemini-3\.8|KadrajApp2/.test(aiSetupHtml());
  // panel sınaması
  S.admin=true;FB={...(typeof FB==="object"&&FB||{}),auth:{currentUser:{getIdToken:async()=>"t"}}};window.ak5Status=async()=>{};
  const d=document.createElement("div");d.innerHTML=aiSetupHtml();document.body.appendChild(d);
  const run=async(res)=>{kAI.ask=async()=>res;d.querySelector('[data-kai="gemini-test"]').click();await new Promise(r=>setTimeout(r,300));return d.querySelector("#kaiGeminiSt").textContent};
  R.ok=await run({text:"OK",provider:"gemini",model:"gemini-2.5-flash"});
  R.bad=await run({text:"selam",provider:"free",model:"x",geminiError:"gemini_key"});
  R.none=await run({text:"selam",provider:"free",model:"x",geminiError:""});
  R.copy=d.querySelector(".kai-gemini-copy").textContent;R.link=[...d.querySelectorAll("a")].map(a=>a.href).join(" ");
  return R});
 ok(/Gemini \(gemini-flash-latest\)/.test(r.h),"köprü durumu: "+r.h);ok(!r.left,"eski model adı ve KadrajApp2 bağlantısı yok");
 ok(/Gemini \(gemini-2\.5-flash\) çalışıyor/.test(r.ok),"sınama başarılı: "+r.ok);
 ok(/anahtarı geçersiz/.test(r.bad)&&/ücretsiz modelle/.test(r.bad),"anahtar geçersiz: "+r.bad);
 ok(/GEMINI_API_KEY/.test(r.none),"anahtar yoksa ne yapılacağı yazıyor: "+r.none.slice(0,80));
 ok(/GEMINI_API_KEY/.test(r.copy)&&/NorthPixel-TR\/KadrajApp\/blob/.test(r.link),"panel açıklaması ve kurulum bağlantısı doğru");
 // "hangi modelsin" sorusu
 r=await p.evaluate(async()=>{const f=kaiSample();return (await f("x\nKonuşma:\nBilal: hangi modelsin\n\nRota olarak son mesaja yanıt ver.",{})).text});ok(/Gemini \(gemini-flash-latest\)/.test(r),"Rota model sorusu: "+r);
 r=await p.evaluate(()=>({v:APP_V,ver:APP_VER,full:APP_FULL}));ok(r.v===70404&&r.ver==="4.31.4","sürüm "+JSON.stringify(r));
 ok(errors.length===0,"sayfa hatası yok "+errors.join(" | "));console.log(pass+"/"+(pass+fail));await b.close()})();
