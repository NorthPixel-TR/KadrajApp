/* koc.js: Shark koç (sahibinin 6.0 listesinden). window.KOC.open({at}) ; app.js kocGo ile ilk kullanımda yüklenir.
   Son maçlar listesindeki (chhList, yalnızca cihaz) maçlara Shark bakar: kendi hamlelerinden kazanma şansını en çok düşürenler
   (en çok 3) bulmaca olur, en büyüğü "iş burada bozuldu". Hepsi LS kadraj_koc_<uid> {v,g:{<maç at>:özet},p:[bulmaca]}; Firebase yok.
   Bulmaca iki ayrı günde hatasız çözülünce öğrenilmiş sayılır; yanlış, ipucu ya da Göster sayacı sıfırlar, ertesi gün yine sorulur.
   Motor yalnızca pencere açıkken çalışır; Lichess maçı sürerken açılmaz (kocGo). Tahta c9Board (bölge 9000C). KOC._t testler için. */
(function(){"use strict";
const MAC=12,PMAX=120,ARA=16*36e5,T1=160,T2=600;
const K={tok:0,scr:"ev",run:null,q:[],i:0,d:null,ilk:0,at:0};
const key=()=>"kadraj_koc_"+S.uid;
const rd=()=>{const d=LS.get(key());return d&&d.v===1&&d.g&&Array.isArray(d.p)?d:{v:1,g:{},p:[]}};
function wr(d){const g=Object.keys(d.g).map(Number).sort((a,b)=>b-a);for(const x of g.slice(40))delete d.g[x];
 while(d.p.length>PMAX){let k=-1;d.p.forEach((x,i)=>{if(x.ok>=2&&(k<0||x.at<d.p[k].at))k=i});if(k<0)k=d.p.reduce((m,x,i)=>x.at<d.p[m].at?i:m,0);d.p.splice(k,1)}
 LS.set(key(),d)}
const maclar=()=>chhList().filter(x=>x.k!=="local"&&x.why!=="iptal"&&Array.isArray(x.mv)&&x.mv.length>=4&&(x.my===0||x.my===8));
const bekleyen=d=>d.p.filter(x=>x.ok<2&&(x.due||0)<=Date.now()).sort((a,b)=>(b.at===K.at)-(a.at===K.at)||a.ok-b.ok||b.at-a.at||b.l-a.l);
const sq=s=>CC.sqIdx(s.slice(0,2)),no=j=>Math.floor(j/2)+1;
const bak=async(fen,t)=>{const r=await engineRun(fen,{time:t,book:false});return r&&r.u?{u:r.u,s:r.score}:null};

/* konumdaki puan, sırası gelene göre; oyun bittiyse motora sormaz */
async function puan(fen,t){const g=CC.fromFen(fen);if(!CC.legal(g).length)return{u:"",s:CC.inCheck(g)?-CC.MATE:0};return bak(fen,t)}

/* bir maça bak → {tp, p:[…]}; pencere kapanırsa null */
async function incele(m,tok,ilerle){const g=CC.fromFen(CC.START),f=[CC.toFen(g)],k=[CC.toFen(g,true)],san=[];
 for(const u of m.mv){const h=CC.fromUci(g,u);if(!h)break;san.push(CC.san(g,h));CC.make(g,h);f.push(CC.toFen(g));k.push(CC.toFen(g,true))}
 const n=san.length,B=rvBook(),ev={};const kitap=j=>j<30&&B.has(rvKey(k[j+1]))&&(j===0||B.has(rvKey(k[j])));
 const al=async(i,t)=>{if(!ev[i]||ev[i].t<t){const r=await puan(f[i],t);if(!r)return null;ev[i]={...r,t}}return ev[i]};
 const A=[];for(let j=m.my===8?1:0;j<n;j+=2){ilerle&&ilerle(j/n);if(kitap(j))continue;const a=await al(j,T1);if(tok!==K.tok)return null;if(!a||!a.u||a.u===m.mv[j])continue;
  const b=await al(j+1,T1);if(tok!==K.tok)return null;if(!b)continue;const wB=rvWp(a.s),wP=rvWp(-b.s),l=wB-wP;if(l>=.14&&wB>=.2&&wP<.85)A.push({j,l})}
 A.sort((x,y)=>y.l-x.l);const p=[];
 for(const x of A.slice(0,6)){if(p.length>=3)break;const j=x.j,a=await al(j,T2);if(tok!==K.tok)return null;const b=await al(j+1,T2);if(tok!==K.tok)return null;if(!a||!b||a.u===m.mv[j])continue;
  const l=rvWp(a.s)-rvWp(-b.s);if(l<.13)continue;const q=CC.fromFen(f[j]),mb=CC.fromUci(q,a.u),mu=CC.fromUci(q,m.mv[j]);if(!mb||!mu)continue;
  let tip="yer",hg=0;const bas=CC.san(q,mb);const kaz=mb.c&&!(mb.fl&1)&&rvSee(q.b,mb.f,mb.t)>=200;CC.make(q,mu);const th=rvThreat(q);const bitti=!CC.legal(q).length;CC.unmake(q);
  if(a.s>RV_M)tip="mat";else if(-b.s<-RV_M)tip="matver";else if(!bitti&&th[0]>=200){tip="tas";hg=th[2]}else if(kaz)tip="al";
  const buyuk=q.b.reduce((t,c)=>t+(c&&(c&7)>1&&(c&7)<6?1:0),0);
  p.push({id:m.at+"-"+j,f:f[j],pu:j?m.mv[j-1]:"",u:m.mv[j],s:san[j],b:a.u,bs:bas,sb:a.s,l:Math.round(l*100)/100,at:m.at,op:chhNm(m.op),j,c:m.my,tip,hg,ev:j<20?"acilis":buyuk<=6?"son":"orta",ok:0,due:0})}
 p.sort((x,y)=>y.l-x.l);return{p,tp:p[0]?{j:p[0].j,s:p[0].s}:null}}

/* bakılmamış maçlar, en yeniden eskiye; her maç bitince kaydedilir */
async function tara(){const tok=K.tok,uid=S.uid;const d0=rd();let l=maclar().slice(0,MAC).filter(m=>!d0.g[m.at]);if(K.at){const o=maclar().find(m=>m.at===K.at);if(o&&!d0.g[o.at])l=[o,...l.filter(m=>m!==o)]}
 if(!l.length){K.run=null;return ciz()}
 for(let i=0;i<l.length;i++){K.run={i,n:l.length,y:0};ciz();let r=null;try{r=await incele(l[i],tok,y=>{if(K.run){K.run.y=y;cubuk()}})}catch(e){console.warn("koç",e);r={p:[],tp:null}}
  if(!r||tok!==K.tok||S.uid!==uid)return;const d=rd(),m=l[i];d.g[m.at]={op:chhNm(m.op),r:m.r,n:r.p.length,tp:r.tp};d.p=d.p.filter(x=>x.at!==m.at).concat(r.p);wr(d)}
 K.run=null;ciz()}

/* --- çizim --- */
const yuz=(s=52)=>`<span class="koc-y" style="--s:${s}px"><img class="shk" src="img/shark5-k.svg?v=1" alt="" width="${s}" height="${s}"></span>`;
const balon=(b,t,ok)=>`<div class="c9say-row${ok?" ok":""}">${yuz()}<div class="c9say">${b?`<b>${esc(b)}</b>`:""}<span>${esc(t)}</span></div></div>`;
const kutu=()=>document.getElementById("kocB");
function cubuk(){const c=document.getElementById("kocP");if(c&&K.run)c.style.width=Math.round((K.run.i+K.run.y)/K.run.n*100)+"%"}
const TIP={mat:"mat fırsatını kaçırmak",matver:"şahını açıkta bırakmak",tas:"taşını korumasız bırakmak",al:"bedava taşı almamak",yer:"taşı yanlış yere koymak"},EV={acilis:"oyunun başında",orta:"oyun ortasında",son:"oyun sonunda"};
function zayif(d){if(d.p.length<5)return"";const en=k=>{const o={};for(const x of d.p)o[x[k]]=(o[x[k]]||0)+1;return Object.entries(o).sort((a,b)=>b[1]-a[1])[0]};const a=en("tip"),b=en("ev");let t="";
 if(a[1]/d.p.length>=.35)t=`En sık hatan ${TIP[a[0]]}.`;if(b[1]/d.p.length>=.5)t+=(t?" ":"")+`Hataların çoğu ${EV[b[0]]}.`;return t}
function evHtml(){const d=rd(),q=bekleyen(d),M=maclar(),ogr=d.p.filter(x=>x.ok>=2).length,kal=d.p.length-ogr,bk=Object.keys(d.g).length;let t;
 if(!M.length&&!bk)t="Daha bakacak maçın yok. Shark'la, Stockfish'le ya da bir arkadaşınla bir maç bitir, hatalarını beraber çalışalım.";
 else if(K.run)t=q.length?`Maçlarına bakıyorum. ${q.length} hata buldum bile, istersen başla.`:"Maçlarına bakıyorum, birazdan bitiyor.";
 else if(q.length)t=`${q.length} hatan seni bekliyor. Hepsi kendi maçlarından. O anlara dönüp daha iyisini bul.`;
 else if(kal)t=`Bugünlük bu kadar. ${kal} konumu yarın bir daha soracağım, akılda kalsın.`;
 else if(ogr)t="Bulduğum bütün hatalarını öğrendin. Yeni bir maç yap, yine bakayım.";
 else t="Son maçlarında büyük bir hata bulamadım. Böyle devam!";
 const z=zayif(d);const sat=Object.entries(d.g).map(([a,x])=>({a:+a,...x})).sort((x,y)=>y.a-x.a);
 return balon("",t)+(K.run?`<div class="c9pg" role="progressbar" aria-label="Maçlara bakılıyor"><i id="kocP" style="width:${Math.round((K.run.i+K.run.y)/K.run.n*100)}%"></i></div><small class="c9pgt">Maç ${K.run.i+1}/${K.run.n}</small>`:"")
 +(q.length?`<button type="button" class="c9btn g wide" data-koc="basla">${I("play")}Başla</button>`:!M.length&&!bk?`<button type="button" class="c9btn g wide" data-act="close">Maç yap</button>`:"")
 +(d.p.length?`<div class="koc-s"><span><b>${kal}</b><small>çalışılacak</small></span><span><b>${ogr}</b><small>öğrendin</small></span><span><b>${bk}</b><small>maça baktım</small></span></div>`:"")
 +(z?`<p class="koc-z">${esc(z)}</p>`:"")
 +(sat.length?`<div class="koc-l"><small>Maçların</small>${sat.map(x=>{const hp=d.p.filter(p=>p.at===x.a),bt=hp.length&&hp.every(p=>p.ok>=2);const y=!x.tp?"Büyük hata yok":x.r==="w"?`En büyük hatan ${no(x.tp.j)}. hamlede: ${x.tp.s}`:`İş ${no(x.tp.j)}. hamlede bozuldu: ${x.tp.s}`;
  return`<button type="button" class="koc-m" data-kocm="${x.a}" ${hp.length?"":"disabled"}><i class="chh-d ${esc(x.r)}"></i><span><b>${esc(x.op)}</b><small>${esc(y)}</small></span><em>${bt?"öğrendin":hp.length?hp.length+" konum":x.r==="w"?"kazandın":""}</em></button>`}).join("")}</div>`:"")}
function tahta(x,o){const eski=CH;try{CH={flip:x.c===8};return c9Board(x.f,o)}finally{CH=eski}}
function anlat(x,s){const g=CC.fromFen(x.f);let t=`Maçta ${x.s} oynadın`;t+=x.tip==="mat"?" ve mat fırsatı kaçtı.":x.tip==="matver"?" ve rakibe mat yolu açıldı.":x.tip==="tas"&&x.hg?`, ${C9_NOM[x.hg].toLocaleLowerCase("tr")} korumasız kaldı.`:".";let w=c9BestWhy(g,x.b);if(/yerleştiriyordu/.test(w))w=x.tip==="matver"?"matı önlüyordu":"";/* genel geçer neden yazma */
 return t+(w?` ${s||x.bs} ${w}.`:s?"":` ${x.bs} daha iyiydi.`)}
function soruHtml(){const x=K.q[K.i],D=K.d,o={sel:D.sel,targets:D.tg};const pm=x.pu&&{f:sq(x.pu),t:sq(x.pu.slice(2))};if(pm&&!D.ok)o.hl=[pm.f,pm.t];if(D.ip&&!D.ok&&D.sel<0)o.sel=sq(x.b);
 if(D.ok||D.gos){const m=CC.fromUci(CC.fromFen(x.f),D.cv||x.b);if(m)o.arrow=[m.f,m.t]}
 const son=K.i+1>=K.q.length;
 return balon(D.ok?"Doğru!":D.gos?"En iyi hamle":`${x.op} maçı, ${no(x.j)}. hamle`,D.msg||`İş burada karıştı, sen ${x.s} oynadın. ${x.c?"Siyah":"Beyaz"} sende: daha iyisini bul.`,D.ok)
 +`<div class="c9brd koc-t"><div class="c9bd-f">${tahta(x,o)}</div></div>`
 +`<div class="c9acts">${D.ok||D.gos?`<button type="button" class="c9btn" data-koc="mac">${I("eye")}Maçı aç</button><button type="button" class="c9btn g" data-koc="ileri">${son?"Bitir":"Sıradaki"}</button>`:`<button type="button" class="c9btn" data-koc="ipucu" ${D.ip||D.bekle?"disabled":""}>${I("bulb")}İpucu</button><button type="button" class="c9btn" data-koc="goster" ${D.bekle?"disabled":""}>${I("eye")}Göster</button>`}</div>`}
function sonHtml(){const n=K.q.length,d=rd(),kal=K.q.filter(x=>{const y=d.p.find(p=>p.id===x.id);return y&&y.ok<2}).length;return balon(K.ilk===n?"Hepsi ilk denemede!":"Bitti!",K.ilk===n?kal?"Yarın bir kez daha soracağım, akılda kalsın.":"Bunları artık öğrendin, bir daha sormayacağım.":`${n} konumun ${K.ilk} tanesini ilk denemede buldun. Kalanları yarın yine soracağım.`,true)+`<button type="button" class="c9btn g wide" data-koc="ev">Tamam</button>`}
function ciz(){const b=kutu();if(!b)return;const h=K.scr==="soru"?soruHtml():K.scr==="son"?sonHtml():evHtml();if(b._h!==h||K.scr==="soru"){b._h=h;const st=b.scrollTop;b.innerHTML=h;b.scrollTop=K.scr===b._s?st:0;b._s=K.scr}
 const t=document.getElementById("kocN");if(t)t.textContent=K.scr==="soru"?`${K.i+1}/${K.q.length}`:""}

/* --- çalışma --- */
const yeni=()=>({sel:-1,tg:[],bad:0,ip:false,gos:false,ok:false,bekle:false,msg:"",cv:""});
function basla(q){if(!q.length)return;K.q=q.slice(0,10);K.i=0;K.ilk=0;K.d=yeni();K.scr="soru";ciz()}
function yaz(x,temiz){const d=rd(),y=d.p.find(p=>p.id===x.id);if(!y)return;y.ok=temiz?Math.min(2,(y.due||0)>Date.now()?y.ok:y.ok+1):0;y.due=(y.due||0)>Date.now()&&temiz?y.due:Date.now()+ARA;wr(d)}/* aynı gün ikinci çözüş sayılmaz */
async function dene(x,m,g){const D=K.d,u=CC.uci(m),s=CC.san(g,m);D.sel=-1;D.tg=[];
 let iyi=u===x.b||/#$/.test(s);
 if(!iyi&&u!==x.u){D.bekle=true;D.msg=`${s} mi? Bakıyorum…`;ciz();CC.make(g,m);const r=await puan(CC.toFen(g),450);if(K.d!==D||!kutu())return;D.bekle=false;iyi=!!r&&rvWp(x.sb)-rvWp(-r.s)<=.05}
 if(iyi){D.ok=true;D.cv=u;const temiz=!D.bad&&!D.ip;if(temiz)K.ilk++;yaz(x,temiz);D.msg=u===x.b?`${s} en iyi hamle. ${anlat(x,s)}`:`${s} de en iyi hamle (${x.bs}) kadar iyi. ${anlat(x,"")}`;try{CSND.play(m.c?"capture":"move")}catch{}vib(12)}
 else{D.bad++;D.msg=u===x.u?`${s} maçta oynadığın hamle, iş onunla bozulmuştu. Başka bir şey dene.`:`${s} yetmiyor.${D.bad>=2?" İpucu ya da Göster'e basabilirsin.":" Bir daha dene."}`;try{CSND.play("bad")}catch{}}
 ciz()}
function dokun(e,bd){const x=K.q[K.i],D=K.d;if(!x||D.ok||D.gos||D.bekle)return;const r=bd.getBoundingClientRect();let a=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(a<0||a>7||y<0||y>7)return;if(x.c===8){a=7-a;y=7-y}
 const s=y*8+a,g=CC.fromFen(x.f);if(D.sel>=0){const ms=D.tg.filter(m=>m.t===s);if(ms.length)return dene(x,ms.find(q=>!q.pr||(q.pr&7)===5)||ms[0],g)}
 const p=g.b[s];if(p&&(p&8)===g.turn&&D.sel!==s){D.sel=s;D.tg=CC.legal(g).filter(m=>m.f===s)}else{D.sel=-1;D.tg=[]}ciz()}
function tik(e){const t=e.target;if(!t.closest)return;const bd=t.closest("#c9Bd");if(bd)return dokun(e,bd);
 const m=t.closest("[data-kocm]");if(m){const at=+m.dataset.kocm;return basla(rd().p.filter(x=>x.at===at).sort((a,b)=>a.j-b.j))}
 const b=t.closest("[data-koc]");if(!b||b.disabled)return;const a=b.dataset.koc,x=K.q[K.i],D=K.d;vib(5);
 if(a==="basla")return basla(bekleyen(rd()));
 if(a==="ev"){K.scr="ev";return ciz()}
 if(!x||!D)return;
 if(a==="ipucu"){D.ip=true;D.sel=-1;D.tg=[];const g=CC.fromFen(x.f);D.msg=`İşaretlediğim taşı oyna: ${C9_NOM[g.b[sq(x.b)]&7].toLocaleLowerCase("tr")}.`}
 else if(a==="goster"){D.gos=true;D.sel=-1;D.tg=[];D.msg=anlat(x);yaz(x,false)}
 else if(a==="ileri"){K.i++;if(K.i>=K.q.length)K.scr="son";else K.d=yeni()}
 else if(a==="mac"){const h=chhList().find(y=>y.at===x.at);if(!h)return toast("Bu maç artık Son maçlar'da yok");closeLayer("koc");return anGo({moves:h.mv,flip:h.my===8})}
 ciz()}
function geri(){if(K.scr==="ev")return true;K.scr="ev";K.d=null;ciz();return false}
function open(o){o=o||{};K.tok++;K.scr="ev";K.d=null;K.run=null;K.at=o.at||0;
 const l=openLayer("koc",`<div class="full c9rv koc" role="dialog" aria-label="Shark koç"><div class="c9rv-hd"><button type="button" class="c9x" id="kocX" aria-label="Geri">${I("back")}</button><b>Shark koç</b><span class="c9rv-tag" id="kocN"></span></div><div class="c9rv-b" id="kocB"></div></div>`,{noScrim:true,onClose:()=>{K.tok++;K.run=null;K.d=null;if(S.route&&S.route.name==="chess")try{render(false)}catch{}}});
 l.addEventListener("click",tik);document.getElementById("kocX").onclick=()=>{if(geri())closeLayer("koc")};ciz();tara()}
window.KOC={open,_t:{K,rd,wr,incele,maclar,bekleyen,zayif,basla,ciz}};
})();
