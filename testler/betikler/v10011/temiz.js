/* 10.0.11: Shark yeni oyuna önceki oyunun puan düzeltmesini taşımaz (anka.js LK). node temiz.js */
const A=require(__dirname+'/../../../anka.js');const F="r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N2N2/PP2BPPP/R1BQ1RK1 w - - 0 9",G="2r3k1/pp3ppp/4p3/3pP3/3P4/2P2N2/PP3PPP/4R1K1 b - - 0 20";
const s=(f,k,o)=>A.search(f,{depth:10,book:false,keys:k,...o}).nodes;
A.clear();const t=s(G,[G]);A.clear();const f=s(F,[F]);const c=s(G,[G]);/* farklı oyun: sıfırdan */
s(F,["a","b","c",F]);const k=s(F,["a","b","c",F,"d","e",F]);/* devam: hafıza kalır */const sh=s(F,["a",F]);
A.clear();const f2=s(F,["a",F]);A.clear();const w1=s(F,[F],{net:false});s(G,[G],{net:false});const w2=s(F,[F],{net:false});
console.log({t,c,ayni:t===c,f,k,devam:k!==f,kisalan:sh===f2,agsiz_hafiza:w1!==w2});
process.exit(t===c&&k!==f&&sh===f2?0:1)
