/* ANKA_API v2 */
/* Anka: Kadraj'ın kendi satranç motoru, Rust → WebAssembly (kaynak: anka/ crate'i). motor.js ile aynı arayüz.
   Web Worker'da (new Worker("anka.js")), sayfada (self.Anka, önce `await Anka.ready`) ve Node'da (require, eşzamanlı) çalışır.
     Anka.search(fen,{time,depth,all,keys,book,nodes,net}) → {u,score,all:[{u,s}]|null,depth,nodes,book?}
     Anka.bestMove(fen,o) → {uci,score,depth,nodes,book}    Anka.perft(fen,d)    Anka.evalFen(fen)
     Anka.setBook(nesne) / loadBook(yol|nesne)              Anka.setNet(Uint8Array|null) → H (0 = elle yazılmış değerlendirme)
     Anka.create(wasmBaytları) → ayrı kopya (yalnızca eşzamanlı derleme olan yerde)
   Worker iletisi: {id,fen,o} → {id,r,anka:1}; {ping} → {pong}. Hazır olmadan gelen iletiler sıraya alınır.
   simd128 yoksa anka.wasm (skaler). wasm hiç açılmazsa Worker motor.js'e düşer.
   Puan: hamle sırası olan taraf açısından santipiyon; mat = ±(100000 - yarım hamle). */
(function(root){"use strict";
const NET="anka.nnue";/* "beyin": elle yazılmış değerlendirmeye düzeltme ekleyen küçük sinir ağı (ANKN v2); yüklenemezse ağsız oynar */
const START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",MATE=100000;
const SIMD=(()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch(e){return false}})();
const FILE=SIMD?"anka-simd.wasm":"anka.wasm";
const clock=typeof performance!=="undefined"&&performance.now?()=>performance.now():()=>Date.now();
const IMP={env:{now:clock}};
const sq=s=>"abcdefgh"[s&7]+((s>>3)+1),uci=m=>sq(m&63)+sq(m>>6&63)+(m>>12>=4?"nbrq"[(m>>12)-4]:"");
function make(){let X=null,BOOK=null,NB=null,ON=false,LK=[];/* NB ağ baytları, ON şu an wasm'da yüklü mü, LK son oyunun konum anahtarları */
 const netSet=b=>{const h=X.load_net(b?putB(b):0);ON=h>0;X.clear();return h};
 /* metin/ikili girdiyi wasm belleğine yazar; bellek büyüyebildiği için görünüm her seferinde yeniden alınır */
 const putB=b=>{const p=X.buf(b.length);new Uint8Array(X.memory.buffer,p,b.length).set(b);return b.length};
 const put=s=>{s=String(s);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return putB(b)};
 const out=n=>new Int32Array(X.memory.buffer,X.out(),n);
 const legal=fen=>{const n=X.moves(put(fen));return n>0?Array.from(out(n),uci):[]};
 function bookMove(fen){if(!BOOK)return null;const L=BOOK[String(fen).trim().split(/\s+/).slice(0,4).join(" ")];if(!L||!L.length)return null;
  const ok=legal(fen).filter(u=>L.includes(u));return ok.length?ok[Math.random()*ok.length|0]:null}
 function search(fen,o){o=o||{};fen=fen||START;if(!X)return{u:null,score:0,all:null,depth:0,nodes:0,err:"hazır değil"};
  if(NB&&ON!==(o.net!==false))netSet(ON?null:NB);/* o.net:false = ağsız (zayıf seviyelerin gücü değişmesin) */
  if(o.book!==false&&!o.all){const u=bookMove(fen);if(u)return{u,score:0,all:null,depth:0,nodes:0,book:true}}
  /* yeni oyun (ya da Geri al): önceki oyunda öğrenilen puan düzeltmesi yeni oyunu yanıltıyor, silinir */
  if(ON&&o.keys){const n=LK.length;if(n&&(o.keys.length<n||o.keys[n-1]!==LK[n-1]))X.clear();LK=o.keys.slice()}
  X.hist_clear();if(o.keys)for(const k of o.keys.slice(-150))X.hist_push(put(k));
  const nodes=X.search(put(fen),+o.time||0,o.depth|0,o.all?1:0,+o.nodes||0);
  if(nodes<0)return{u:null,score:0,all:null,depth:0,nodes:0,err:"FEN"};
  const h=out(4),n=h[3],r={u:h[0]?uci(h[0]):null,score:h[1],all:null,depth:h[2],nodes};
  if(n){const a=out(4+2*n);r.all=[];for(let i=0;i<n;i++)r.all.push({u:uci(a[4+2*i]),s:a[5+2*i]})}
  return r}
 const A={name:"Anka",v:2,MATE,simd:SIMD,search,legal,
  bestMove(fen,o){const r=search(fen,o);return{uci:r.u,score:r.score,depth:r.depth,nodes:r.nodes,book:!!r.book}},
  perft:(fen,d)=>X.perft(put(fen||START),d),evalFen:fen=>X.eval_fen(put(fen)),clear(){X.clear()},
  setBook(b){BOOK=b&&typeof b==="object"?b:null;return !!BOOK},get book(){return BOOK},
  loadBook(src){try{if(src&&typeof src==="object")return A.setBook(src);const fs=nodeFs();if(fs&&src&&fs.existsSync(src))return A.setBook(JSON.parse(fs.readFileSync(src,"utf8")))}catch(e){}return false},
  setNet(b){NB=b&&b.length?new Uint8Array(b):null;const h=netSet(NB);if(!h)NB=null;return h},get net(){return ON},
  _use(i){X=i.exports}};
 return A}
function nodeFs(){return typeof process!=="undefined"&&process.versions&&process.versions.node?(typeof require==="function"?require("fs"):process.getBuiltinModule?process.getBuiltinModule("fs"):null):null}
const sync=b=>{const a=make();a._use(new WebAssembly.Instance(new WebAssembly.Module(b),IMP));return a};
const Anka=make();Anka.create=sync;root.Anka=Anka;
const inNode=typeof module!=="undefined"&&module&&typeof module==="object";
if(inNode){module.exports=Anka;const fs=nodeFs(),d=__dirname+"/";
 Anka._use(new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(d+FILE)),IMP));Anka.loadBook(d+"anka-kitap.json");
 if(NET&&fs.existsSync(d+NET))Anka.setNet(fs.readFileSync(d+NET));Anka.ready=Promise.resolve(Anka);return}
/* tarayıcı: dosyalar bu betiğin yanında, aynı ?v= ile */
const isW=typeof window==="undefined"&&typeof importScripts==="function";
const me=isW?self.location.href:(document.currentScript&&document.currentScript.src)||document.baseURI;
const url=f=>{const u=new URL(f,me);u.search=new URL(me).search;return u.href};
const bytes=f=>fetch(url(f)).then(r=>{if(!r.ok)throw new Error(f+" "+r.status);return r.arrayBuffer()});
const net=NET?bytes(NET).catch(()=>null):Promise.resolve(null);
Anka.ready=bytes(FILE).then(b=>WebAssembly.instantiate(b,IMP)).then(async r=>{Anka._use(r.instance);const n=await net;if(n)Anka.setNet(new Uint8Array(n));return Anka});
bytes("anka-kitap.json").then(b=>Anka.setBook(JSON.parse(new TextDecoder().decode(b)))).catch(()=>{});
if(isW){let q=[];
 const run=d=>{if(d.ping){postMessage({pong:1,name:"Anka"});return}let r;try{r=Anka.search(d.fen,d.o||{})}catch(err){r={u:null,score:0,all:null,err:String(err)}}postMessage({id:d.id,r,anka:1})};
 self.onmessage=e=>{const d=e.data||{};if(q)q.push(d);else run(d)};
 Anka.ready.then(()=>{const w=q;q=null;postMessage({ready:1,name:"Anka",wasm:1,simd:SIMD});w.forEach(run)})
  .catch(()=>{const w=q;q=[];try{importScripts(url("motor.js"))}catch(e){setTimeout(()=>{throw e});return}/* onerror tetiklensin, app.js eski motora geçsin */w.forEach(d=>self.onmessage({data:d}))})}
else Anka.ready.catch(()=>{});
})(typeof self!=="undefined"?self:typeof globalThis!=="undefined"?globalThis:this);
