// arayüz denetimi (Node)
const A=require("../dist/anka.js"),fs=require("fs");let ok=0,no=0;const T=(n,c,x)=>{c?ok++:no++;console.log(c?"OK ":"HATA",n,c?"":JSON.stringify(x))};
const S="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
T("perft",A.perft(S,4)===197281);let r=A.search(S,{time:50});T("kitap",r.book&&A.book[S.split(" ").slice(0,4).join(" ")].includes(r.u),r);
r=A.search(S,{time:200,book:false});T("süre",r.depth>5&&r.u,r);let t=Date.now();A.search(S,{time:300,book:false});t=Date.now()-t;T("süre sınırı "+t,t<330);
r=A.search("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1",{depth:4});T("mat 1",r.u==="a1a8"&&r.score===99999,r);
r=A.search(S,{all:true,depth:3});T("all",r.all.length===20&&r.all[0].s>=r.all[19].s&&r.u===r.all[0].u&&r.depth===3,r);
r=A.search("r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",{all:true,depth:12,time:100});T("all+süre",r.all.length===27&&r.depth<12&&r.nodes>0,[r.depth]);
r=A.search("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");T("pat",r.u===null&&r.score===0,r);r=A.search("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1");T("mat",r.u===null&&r.score===-100000,r);
r=A.search("8/P6k/8/8/8/8/8/K7 w - - 0 1",{depth:6});T("terfi",r.u==="a7a8q"||r.u==="a7a8r",r);
// tekrar: beyaz vezir önde, ama Vb4'e dönüş 2. kez aynı konum → 0
const K=[];{const seq=["4k3/8/8/8/8/8/3Q4/4K3 b - - 1 1","5k2/8/8/8/8/8/3Q4/4K3 w - - 2 2","5k2/8/8/8/1Q6/8/8/4K3 b - - 3 2","4k3/8/8/8/1Q6/8/8/4K3 w - - 4 3"];K.push(...seq)}
r=A.search(K[3],{all:true,depth:3,keys:K});const q=r.all.find(x=>x.u==="b4d2");T("tekrar 0, diğerleri kazanır",q.s===0&&r.all[0].s>500,[q,r.all[0]]);
T("bozuk FEN",A.search("abc",{time:10}).u===null);
T("ağ",A.setNet(fs.readFileSync(__dirname+"/../t/r128.nnue"))===128&&A.evalFen(S)!==0);const v=A.evalFen(S);T("ağ bozuk → 0",A.setNet(new Uint8Array(40))===0);T("ağ kaldırınca",A.setNet(null)===0&&A.evalFen(S)!==v,v);
console.log(ok,"tamam",no,"hata")
