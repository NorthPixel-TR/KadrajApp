// m6.js içindeki ayarlı P dizisini src/params.rs'e çevirir (mg/eg paketli)
const fs=require("fs");let s=fs.readFileSync(process.argv[2],"utf8");
s=s.replace("return{name:\"Anka\"","return{_P:P,_POF:POF,name:\"Anka\"");
const m={exports:{}};new Function("module","self","window","__dirname",s)(m,{},{},undefined);const {_P:P,_POF:O}=m.exports;
const pair=(n,a,b,len)=>`pub static ${n}: [i32; ${len}] = [${Array.from({length:len},(_,i)=>`s(${a==null?0:P[O[a]+i]},${b==null?0:P[O[b]+i]})`)}];\n`;
const one=(n,a,b)=>`pub const ${n}: i32 = s(${a==null?0:P[O[a]]},${b==null?0:P[O[b]]});\n`;
let o="// arac/params.js üretti (kaynak m6.js, Texel ayarlı); elle düzenleme\npub const fn s(mg: i32, eg: i32) -> i32 { (eg << 16) + mg }\n";
o+=pair("PST","PSTM","PSTE",384);
for(const [n,l] of [["PAS",8],["PBL",8],["CON",8],["THR",8],["OUT",2],["HANG",16],["PFREE",8],["PDEF",8],["SCHK",8],["TAT",64]])o+=pair(n,n+"M",n+"E",l);
for(const [n,l] of [["N",9],["B",14],["R",15],["Q",28]])o+=pair("MOB"+n,`MOB${n}M`,`MOB${n}E`,l);
for(const n of ["PKT","PKU"])o+=pair(n,null,n,8);
for(const n of ["KAT","KAT1","KAT2","KAT3"])o+=pair(n,n,null,48);
for(const n of ["DBL","ISO","ROP","RSE","R7","BP","TEMPO","BPC","BKW","MBP"])o+=one(n,n+"M",n+"E");
for(const n of ["SH0","SH1","SH2","SHO","KNB"])o+=one(n,n,null);
fs.writeFileSync(process.argv[3],o);console.log(Object.keys(O).join(" "));
