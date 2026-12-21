/* w9 rota: hak bitince mesajlar. KADRAJ_HTML=<index.html> node t.js 390 */
const {open}=require('../m70/lib.js');let n=0,ok=0;const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(+process.argv[2]||390,800);
 const r=await p.evaluate(()=>[String(sendToBot),rqHeadTxt.toString(),k81Err({message:"limit"})]);
 t(!/ısındım|yoruldu|dinleneyim/.test(r[0]+r[1]),'çocukça hak metinleri yok');t(r[2]==="Kullanım hakkın bitti. 00:00'da yenilenir.",'k81Err '+r[2]);
 t(!errors.length,'hata yok '+errors.slice(0,2).join(' | '));console.log(ok+'/'+n);await b.close()})();
