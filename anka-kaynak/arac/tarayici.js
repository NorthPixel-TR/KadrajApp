// Chromium'da Worker denetimi: node tarayici.js <playwright yolu> [chromium yolu]
const http=require("http"),fs=require("fs"),D=__dirname+"/../dist/",pw=require(process.argv[2]);let block=null;const hit=[];
const MT={js:"text/javascript",wasm:"application/wasm",json:"application/json"};
const s=http.createServer((q,r)=>{const f=q.url.split("?")[0].slice(1);if(!f){r.setHeader("content-type","text/html");return r.end("<p>")}hit.push(q.url);if(block&&block.test(f)||!fs.existsSync(D+f)){r.statusCode=404;return r.end()}r.setHeader("content-type",MT[f.split(".").pop()]||"");r.end(fs.readFileSync(D+f))}).listen(0,async()=>{
 const b=await pw.chromium.launch({executablePath:process.argv[3]||undefined}),p=await b.newPage();await p.goto("http://127.0.0.1:"+s.address().port+"/");
 const run=()=>p.evaluate(()=>new Promise(res=>{const w=new Worker("anka.js?v=90324"),o=[];const t0=performance.now();w.onerror=e=>res("onerror "+e.message);
  w.onmessage=e=>{o.push({t:performance.now()-t0|0,...e.data});if(e.data.id===2){w.terminate();res(o)}};
  const S="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";w.postMessage({id:1,fen:S,o:{time:300,book:false}});w.postMessage({id:2,fen:S,o:{all:true,depth:3}})}));
 console.log("wasm:",JSON.stringify(await run()).slice(0,420),"\n",hit.join(" "));
 block=/wasm$/;hit.length=0;console.log("wasm yok → onerror beklenir:",JSON.stringify(await run()).slice(0,300),"\n",hit.join(" "));
 block=null;console.log("sayfada:",await p.evaluate(async()=>{const s=document.createElement("script");s.src="anka.js?v=1";document.head.append(s);await new Promise(r=>s.onload=r);await Anka.ready;return JSON.stringify([Anka.simd,Anka.perft(null,4),Anka.search(null,{depth:6,book:false})])}));
 await b.close();s.close()})
