/* karne.js (9.3.0): Sohbet karnesi. window.KARNE.open(key, msgs).
   Açık sohbetin zaten yüklü mesajlarından (son 300) hikâye gibi kartlar çıkarır: kim çok yazıyor, en sık kelimeler,
   saat haritası, cevap hızı, sohbeti kim başlatır, medya ve tepkiler. Firebase'e okuma/yazma yok; yalnızca son kartta
   "Sohbete gönder" düz bir mesaj yollar. Sonsuz animasyon yok, kartlar bir kez belirir. KARNE._t testler için. */
(function(){"use strict";
const STOP=new Set("ve bir bu şu da de ne mi mı mu mü için ile ama çok var yok ben sen biz siz onlar şey gibi daha en ki ya ki̇ diye olan oldu olur olsun öyle böyle şimdi sonra bana sana beni seni onu ona bunu buna şunu niye neden nasıl hani zaten yani işte tamam evet hayır abi kanka hadi bile kadar her hiç falan filan değil değilim misin musun mısın müsün miyim muyum the and you".split(" "));
const MIN=20,HR=36e5;
const nm=u=>{try{return P(u).username||"?"}catch{return"?"}};
const pct=(a,b)=>b?Math.round(a*100/b):0;
const dur=ms=>ms<6e4?Math.max(1,Math.round(ms/1e3))+" sn":ms<HR?Math.round(ms/6e4)+" dk":(ms/HR).toFixed(1).replace(".",",")+" sa";
const hh=h=>(h<10?"0":"")+h+".00";
function stats(msgs){
 const L=(msgs||[]).filter(m=>m&&m.from&&!m.sys&&!m.del&&!m.sch&&+m.at>0&&!String(m.from).startsWith("bot")).sort((a,b)=>a.at-b.at);
 const by={},words={},hours=new Array(24).fill(0),night={},rep={},start={},rx={},med={img:0,audio:0,stk:0,video:0};
 let prev=null;
 for(const m of L){const u=m.from;by[u]=(by[u]||0)+1;const h=new Date(+m.at).getHours();hours[h]++;if(h<5)night[u]=(night[u]||0)+1;
  if(m.img)med.img++;if(m.audio)med.audio++;if(m.stk||m.gif)med.stk++;if(m.video)med.video++;
  if(m.reacts)for(const[r,t]of Object.entries(m.reacts))if(t&&r!==u)rx[r]=(rx[r]||0)+1;
  if(m.text&&!m.hn){for(let w of String(m.text).toLocaleLowerCase("tr").split(/[^a-zçğıöşüâîû0-9]+/)){if(w.length<3||STOP.has(w)||/^\d+$/.test(w)||/^http/.test(w))continue;
   try{if(typeof cleanText==="function"&&cleanText(w)!==w)continue}catch{}words[w]=(words[w]||0)+1}}
  if(!prev||m.at-prev.at>3*HR)start[u]=(start[u]||0)+1;
  else if(prev.from!==u&&m.at-prev.at<6*HR)(rep[u]=rep[u]||[]).push(m.at-prev.at);
  prev=m}
 const ppl=Object.keys(by).sort((a,b)=>by[b]-by[a]);
 const speed=Object.entries(rep).filter(([,a])=>a.length>=3).map(([u,a])=>{a.sort((x,y)=>x-y);return[u,a[a.length>>1]]}).sort((a,b)=>a[1]-b[1]);
 const top=Object.entries(words).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const peak=hours.indexOf(Math.max(...hours));
 return{n:L.length,from:L.length?L[0].at:0,ppl,by,top,hours,peak,night,speed,start,rx,med}}
function cards(st){const C=[],n=st.n,tot=st.ppl.length;
 C.push({c:"#0b3b8f",h:`<em>Sohbet karnesi</em><div class="krn-avs">${st.ppl.slice(0,5).map(u=>avatar(u,56,{ring:false,click:false,online:false})).join("")}</div><b class="krn-big">${n}</b><p>mesaja baktım${st.from?`, ${new Date(st.from).toLocaleDateString("tr-TR",{day:"numeric",month:"long"})} gününden beri`:""}. Hazırsan başlayalım.</p>`});
 const mx=st.by[st.ppl[0]];
 C.push({c:"#5b21b6",h:`<em>Kim çok yazıyor?</em><b class="krn-t">${esc(nm(st.ppl[0]))}</b><p>her 100 mesajın ${pct(mx,n)} tanesi onun.</p><div class="krn-bars">${st.ppl.slice(0,6).map((u,i)=>`<div class="krn-b"><span>${esc(nm(u))}</span><i style="--w:${Math.max(4,st.by[u]*100/mx)}%;--d:${i*90}ms"></i><b>${st.by[u]}</b></div>`).join("")}</div>`});
 if(st.top.length)C.push({c:"#9a3412",h:`<em>En sık kelimeler</em><b class="krn-t">“${esc(st.top[0][0])}”</b><p>${st.top[0][1]} kez yazılmış.</p><div class="krn-ws">${st.top.map(([w,k],i)=>`<span style="--d:${i*80}ms;--s:${1+(k/st.top[0][1])*.5}">${esc(w)} <small>${k}</small></span>`).join("")}</div>`});
 const hm=Math.max(...st.hours)||1,nu=Object.entries(st.night).sort((a,b)=>b[1]-a[1])[0];
 C.push({c:"#0f172a",h:`<em>Saat haritası</em><b class="krn-t">${hh(st.peak)}</b><p>sohbetin en hareketli saati.</p><div class="krn-hs">${st.hours.map((v,i)=>`<i class="${i===st.peak?"pk":""}" style="--h:${Math.max(3,v*100/hm)}%;--d:${i*25}ms"></i>`).join("")}</div><div class="krn-hl"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>${nu&&nu[1]>=2?`<p class="krn-sm">Gece kuşu: <b>${esc(nm(nu[0]))}</b>, gece yarısından sonra ${nu[1]} mesaj.</p>`:""}`});
 if(st.speed.length&&tot>1)C.push({c:"#065f46",h:`<em>Cevap hızı</em><b class="krn-t">${esc(nm(st.speed[0][0]))}</b><p>genelde ${dur(st.speed[0][1])} içinde cevap veriyor.</p><div class="krn-bars">${st.speed.slice(0,6).map(([u,ms],i)=>`<div class="krn-b"><span>${esc(nm(u))}</span><i style="--w:${Math.max(6,st.speed[0][1]*100/ms)}%;--d:${i*90}ms"></i><b>${dur(ms)}</b></div>`).join("")}</div>`});
 const sp=Object.entries(st.start).sort((a,b)=>b[1]-a[1]);const ts=sp.reduce((a,[,v])=>a+v,0);
 if(sp.length&&tot>1&&ts>=2)C.push({c:"#9d174d",h:`<em>Sohbeti kim başlatır?</em><b class="krn-t">${esc(nm(sp[0][0]))}</b><p>uzun bir sessizlikten sonra ilk yazan genelde o: ${ts} kez içinden ${sp[0][1]}.</p>`});
 const md=st.med,rx=Object.entries(st.rx).sort((a,b)=>b[1]-a[1]);
 C.push({c:"#1e3a8a",h:`<em>Fotoğraf, ses, tepki</em><div class="krn-g">${[["Fotoğraf",md.img],["Sesli mesaj",md.audio],["Çıkartma, GIF",md.stk],["Video",md.video]].map(([t,v],i)=>`<div style="--d:${i*90}ms"><b>${v}</b><span>${t}</span></div>`).join("")}</div>${rx.length?`<p class="krn-sm">En çok tepki bırakan: <b>${esc(nm(rx[0][0]))}</b> (${rx[0][1]} tepki)</p>`:""}`});
 C.push({c:"#111",end:1,h:`<em>Karne bitti</em><b class="krn-t">Sohbetinize ${n>200?"pekiyi":n>80?"iyi":"geçer"} not</b><p>Arkadaşların da görsün mü?</p><div class="krn-btns"><button class="btn" type="button" data-krn="send">Sohbete gönder</button><button class="btn sec" type="button" data-krn="close">Kapat</button></div>`});
 return C}
function summary(st){const a=[`Sohbet karnemiz (son ${st.n} mesaj):`,`En çok yazan ${nm(st.ppl[0])} (100 mesajın ${pct(st.by[st.ppl[0]],st.n)} tanesi)`];
 if(st.top.length)a.push(`en sık kelime "${st.top[0][0]}" (${st.top[0][1]} kez)`);a.push(`en hareketli saat ${hh(st.peak)}`);
 if(st.speed.length&&st.ppl.length>1)a.push(`en hızlı cevap veren ${nm(st.speed[0][0])} (${dur(st.speed[0][1])})`);return a[0]+" "+a.slice(1).join(", ")+"."}
function open(key,msgs){const st=stats(msgs);if(st.n<MIN)return toast(`Karne için bu sohbette en az ${MIN} mesaj olmalı`);
 const C=cards(st);let i=0;
 const l=openLayer("krn",`<div class="krn" role="dialog" aria-label="Sohbet karnesi"><div class="krn-pr">${C.map(()=>"<i></i>").join("")}</div><button class="ib krn-x" data-krn="close" aria-label="Kapat">${I("close")}</button><div class="krn-c" id="krnC"></div><button class="krn-tap l" data-krn="prev" aria-label="Önceki"></button><button class="krn-tap r" data-krn="next" aria-label="Sonraki"></button></div>`,{noScrim:true});
 const show=()=>{const c=C[i],el=l.querySelector("#krnC");l.querySelector(".krn").style.background=`linear-gradient(160deg,${c.c},#000 140%)`;el.innerHTML=`<div class="krn-in">${c.h}</div>`;
  l.querySelectorAll(".krn-pr i").forEach((b,j)=>b.className=j<i?"on":j===i?"cur":"");l.querySelector(".krn-tap.r").hidden=!!c.end};
 l.addEventListener("click",async e=>{const b=e.target.closest("[data-krn]");if(!b)return;const a=b.dataset.krn;
  if(a==="close")return closeLayer("krn");if(a==="next"&&i<C.length-1){i++;show()}if(a==="prev"&&i>0){i--;show()}
  if(a==="send"){b.disabled=true;const ok=await sendMessage(key,{text:summary(st)});closeLayer("krn");if(ok!==false)toast("Karne sohbete gönderildi")}});
 show()}
window.KARNE={open,_t:{stats,summary,cards}};
})();
