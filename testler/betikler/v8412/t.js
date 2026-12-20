/* 8.4.12: maç sonu animasyonu. node t.js <genişlik> [kayıt klasörü] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||390,D=process.argv[3];let n=0,ok=0;
const t=(a,m)=>{n++;if(a)ok++;console.log((a?'OK  ':'FAIL ')+m)};
(async()=>{const {b,p,errors}=await open(W,800);
 const play=async(mv,res,reason)=>{await p.evaluate(([mv,res,reason])=>{document.getElementById("webGate")?.remove();closeAll();chNew("bot",{my:0,level:0});for(const u of mv)chApply(CC.fromUci(CH.g,u));CH.over={result:res,reason};chOpen();chOver()},[mv,res,reason]);await p.waitForTimeout(3600)};
 await play(["f2f3","e7e5","g2g4","d8h4"],"0-1","mat");
 let r=await p.evaluate(()=>({lo:!!$("#cFx .k84b.lo"),wi:!!$("#cFx .k84b.wi"),txt:($("#cFx .k84b.lo span")||{}).textContent,fall:!!$(".pc.k84-fall"),card:!!$("#cOv .c6end.k84in.loss")}));
 t(r.lo&&r.wi,'kırmızı ve yeşil rozet');t(r.txt==="#",'mat rozeti #');t(r.fall,'şah devrildi');t(r.card,'kayıp kartı yaylanarak geldi');
 if(D)await p.screenshot({path:D+'/lose.png'});
 await play(["e2e4","e7e5","f1c4","b8c6","d1h5","g8f6","h5f7"],"1-0","mat");
 r=await p.evaluate(()=>({win:!!$(".pc.k84-win"),card:!!$("#cOv .c6end.k84in.win .k84r")}));t(r.win,'kazanan şah zıpladı');t(r.card,'kazanma ışınları');
 if(D)await p.screenshot({path:D+'/win.png'});
 t(!errors.length,'hata yok '+errors.slice(0,2).join(' | '));
 console.log(ok+'/'+n);await b.close()})();
