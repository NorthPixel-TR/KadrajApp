// node hiz.js m6.js [ağ] : aynı konumlarda sabit süre, düğüm/sn ve derinlik
const fs=require("fs"),D=__dirname+"/../dist/",A=require(D+"anka.js"),M=require(process.argv[2]);
const F=["rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1","r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1","r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10","r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 9","2r2rk1/pb1nqppp/1p2pn2/8/2BP4/P1N2N2/1P2QPPP/3R1RK1 b - - 4 15","8/5pk1/4p1p1/3pP2p/1r1P1P1P/6P1/R4K2/8 w - - 0 40","r2q1rk1/1b2bppp/p1n1pn2/1p6/3P4/1BN2N2/PP2QPPP/R1BR2K1 b - - 3 12","4rrk1/pp1n3p/3q2pQ/2p1pb2/2PP4/2P3N1/P2B2PP/4RRK1 b - - 7 19"];
const E={"JS m6":M,"wasm skaler":A.create(fs.readFileSync(D+"anka.wasm")),"wasm simd":A.create(fs.readFileSync(D+"anka-simd.wasm"))};
if(process.argv[3]){const n=fs.readFileSync(process.argv[3]);for(const k of["skaler","simd"]){const e=A.create(fs.readFileSync(D+(k==="simd"?"anka-simd.wasm":"anka.wasm")));e.setNet(n);E["wasm "+k+" + ağ"]=e}}
const R={};for(const k in E)R[k]=[0,0,0];
E["JS m6"].search(F[1],{time:1500,book:false});
for(const f of F)for(const k in E){E[k].clear();const t=performance.now(),r=E[k].search(f,{time:700,book:false});R[k][0]+=r.nodes;R[k][1]+=performance.now()-t;R[k][2]+=r.depth}
for(const k in R)console.log(k.padEnd(20),(R[k][0]/R[k][1]).toFixed(0),"bin düğüm/sn, ort derinlik",(R[k][2]/F.length).toFixed(1))
