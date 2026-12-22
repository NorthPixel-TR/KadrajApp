// m6 evalFen ile yerel ikili karşılaştırması; ayrıca SEE işaretleri
const fs=require("fs"),{execFileSync:x}=require("child_process");const M=require(process.argv[2]),B=process.argv[3],N=process.argv[4]||"20000";
const o={maxBuffer:1<<28,encoding:"utf8"};const F=x(B,["genfens",N,"5"],o).trim().split("\n");
const r=x(B,["eval"],{...o,input:F.join("\n")}).trim().split("\n");let bad=0,sum=0;
F.forEach((f,i)=>{const v=M.evalFen(f);sum+=Math.abs(v);if(v!=+r[i]&&bad++<8)console.log(f,v,r[i])});
console.log(`eval: ${F.length} konum, ${bad} fark, ort |puan| ${(sum/F.length)|0}`);
const G=F.slice(0,3000),s=x(B,["see"],{...o,input:G.join("\n")}).split("\n");let n=0,b2=0;
G.forEach((f,i)=>{for(const t of (s[i]||"").split(" ")){if(!t)continue;const[u,v]=t.split(":");const w=M._see(f,u);n++;if(w!==null&&w!=+v&&b2++<6)console.log("SEE",f,u,w,v)}});console.log(`SEE: ${n} hamle, ${b2} fark`)
