// node mac.js A B <oyun> <ms> [başlangıç] ; motor = m6 gibi .js ya da "dosya.wasm[+ağ.nnue]"; açılış başına renk değişimli
const fs=require("fs"),AN=require("/tmp/claude-0/-home-user/de2b9ee9-f1cc-5362-a195-b9aefa1af271/scratchpad/wasm/dist/anka.js"),ap=fs.readFileSync("/home/user/kadrajapp/app.js","utf8");
const CC=new Function(ap.slice(ap.indexOf("function ChessCore(){"),ap.indexOf("const CC=ChessCore();"))+";return ChessCore()")();
const load=p=>{const[f,n]=p.split("+");if(f.endsWith(".wasm")){const e=AN.create(fs.readFileSync(f));if(n&&!e.setNet(fs.readFileSync(n)))throw Error("ağ");return e}
 const m={exports:{}};new Function("module","exports","self","window","__dirname",fs.readFileSync(f,"utf8"))(m,m.exports,{},{},undefined);return m.exports};
const[fa,fb,N=100,MS=100,I0=0]=process.argv.slice(2),E=[load(fa),load(fb)];
const BASE=["e2e4 e7e5 g1f3 b8c6","d2d4 d7d5 c2c4 e7e6","e2e4 c7c5 g1f3 d7d6","d2d4 g8f6 c2c4 g7g6","e2e4 e7e6 d2d4 d7d5","c2c4 e7e5 b1c3 g8f6","e2e4 c7c6 d2d4 d7d5","g1f3 d7d5 g2g3 g8f6","d2d4 g8f6 c2c4 e7e6 b1c3 f8b4","e2e4 e7e5 f1c4 g8f6"].map(s=>s.split(" "));
let sd=12345;const rnd=()=>sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;const OP=[],seen=new Set();
while(OP.length<300){const b=BASE[OP.length%10].slice(),g=CC.fromFen(CC.START);for(const u of b)CC.make(g,CC.fromUci(g,u));for(let k=0;k<2;k++){const L=CC.legal(g),m=L[(rnd()>>8)%L.length];b.push(CC.uci(m));CC.make(g,m)}const k=b.join(" ");if(!seen.has(k)){seen.add(k);OP.push(b)}}
function game(W,B,op){const g=CC.fromFen(CC.START),keys=[CC.toFen(g,true)];for(const u of op){CC.make(g,CC.fromUci(g,u));keys.push(CC.toFen(g,true))}
 let adj=0;for(let i=0;i<300;i++){const st=CC.status(g,keys);if(st.over)return[st.result,st.reason];const r=(g.turn?B:W).bestMove(CC.toFen(g),{time:+MS,keys:keys.slice(-120),book:false}),m=r.uci&&CC.fromUci(g,r.uci);
  if(!m)return[g.turn?"1-0":"0-1","GEÇERSİZ"];adj=Math.abs(r.score)>1200?adj+1:0;if(adj>=6)return[(g.turn?-r.score:r.score)>0?"1-0":"0-1","adj"];CC.make(g,m);keys.push(CC.toFen(g,true))}return["1/2","300"]}
let w=0,d=0,l=0;const why={};for(let i=+I0;i<+I0+ +N;i++){const aw=!(i&1);E[0].clear();E[1].clear();const[r,y]=game(E[+!aw],E[+aw],OP[(i>>1)%300]);r==="1/2"?d++:(r==="1-0")===aw?w++:l++;why[y]=(why[y]||0)+1;console.log(i,w,d,l)}
console.log("SON",w,d,l,JSON.stringify(why));
