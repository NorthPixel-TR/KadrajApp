// 7.5.0 Rota akışlı yanıt: köprü NDJSON yollar, sohbette yazı parça parça görünür, son satırda kota, boş akışta normal yola düşer. node rota.js
const {open}=require('../m70/lib');let pass=0,fail=0;const ok=(c,m)=>{console.log((c?"OK  ":"FAIL")+" "+m);c?pass++:fail++};
(async()=>{const {b,p,errors}=await open(390,820);
 const r=await p.evaluate(async()=>{const R={};S.adm={...(S.adm||{}),ai:{url:"https://kopru.test"}};kAI.ready=()=>true;FB={...(typeof FB==="object"&&FB||{}),auth:{currentUser:{getIdToken:async()=>"t"}}};
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));let mode="stream",bodies=[];
  window.fetch=async(u,o)=>{if(/\/quota$/.test(u))return{ok:true,headers:new Headers({"content-type":"application/json"}),json:async()=>({quota:{used:1,limit:60}})};
   const bd=JSON.parse(o.body);bodies.push(bd);
   if(mode==="stream"&&bd.stream){const enc=new TextEncoder();const parts=["Merhaba ","Bilal, ","bugün ","nasılsın?"];
    const st=new ReadableStream({async start(c){for(const x of parts){c.enqueue(enc.encode(JSON.stringify({d:x})+"\n"));await sleep(200)}c.enqueue(enc.encode(JSON.stringify({done:{provider:"gemini",model:"gemini-2.5-flash",quota:{used:5,limit:60}}})+"\n"));c.close()}});
    return new Response(st,{status:200,headers:{"content-type":"application/x-ndjson"}})}
   if(mode==="empty"&&bd.stream){return new Response(JSON.stringify({err:{error:"gemini_empty"}})+"\n",{status:200,headers:{"content-type":"application/x-ndjson"}})}
   return new Response(JSON.stringify({text:"Normal yanıt",provider:"gemini",model:"m",quota:{used:6,limit:60}}),{status:200,headers:{"content-type":"application/json"}})};
  // doğrudan kAI.ask
  const seen=[];const a=await kAI.ask({messages:[{role:"user",content:"selam"}],onDelta:t=>seen.push(t)});
  R.text=a.text;R.deltas=seen.length;R.grow=seen.every((x,i)=>!i||x.length>=seen[i-1].length);R.q=LS.get("kadraj_rq_"+S.uid);R.stream=bodies[0].stream===true;
  mode="empty";const a2=await kAI.ask({messages:[{role:"user",content:"x"}],onDelta:()=>{}});R.fb=a2.text;R.fbReq=bodies.slice(-1)[0].stream;
  mode="plain";const a3=await kAI.ask({messages:[{role:"user",content:"x"}]});R.plain=a3.text;R.plainReq=bodies.slice(-1)[0].stream;
  // Rota sohbetinde parça parça
  mode="stream";kaiSync();openChat("u:bot:rota");await sleep(400);const inp=$("#msgIn");inp.value="selam rota";inp.dispatchEvent(new Event("input",{bubbles:true}));
  $("#composer").requestSubmit();const snaps=[];for(let i=0;i<14;i++){await sleep(150);const m=[...document.querySelectorAll("#msgs .msg.ai")].pop();snaps.push(m?m.textContent:"")}
  R.snaps=snaps;await sleep(800);R.final=[...document.querySelectorAll("#msgs .msg.ai")].pop().textContent;return R});
 ok(r.stream,"Rota akış isteği yolluyor");ok(r.text==="Merhaba Bilal, bugün nasılsın?","akıştan tam metin: "+r.text);ok(r.deltas>=3&&r.grow,"yazı parça parça büyüyor ("+r.deltas+")");
 ok(r.q&&r.q.used===5,"son satırdaki kota kaydedildi");ok(r.fb==="Normal yanıt"&&r.fbReq===undefined,"boş akışta bir kez normal yoldan");ok(r.plain==="Normal yanıt"&&r.plainReq===undefined,"onDelta yoksa eskisi gibi");
 const partial=r.snaps.filter(x=>x&&x.length<"Merhaba Bilal, bugün nasılsın?".length);ok(partial.length>=2,"sohbette yarım yazı göründü ("+partial.length+" kare): "+JSON.stringify(r.snaps.slice(0,6)));
 ok(/nasılsın\?/.test(r.final),"son hali tam: "+r.final);
 ok(errors.length===0,"sayfa hatası yok "+errors.join(" | "));console.log(pass+"/"+(pass+fail));await b.close()})();
