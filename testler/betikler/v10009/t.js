/* 10.0.9: yakın arkadaş hikâyesi arşivden herkese açılmaz. KADRAJ_HTML=<kopya>/index.html node t.js <genişlik> [dark] */
const {open}=require(__dirname+'/../m70/lib.js');const W=+process.argv[2]||600,dark=process.argv[3]==='dark';
(async()=>{const {b,p,errors}=await open(W,800,{dark,ui:'klasik'});let ok=0,no=0;const ev=f=>p.evaluate(f);
const T=async(n,f,c)=>{let r;try{r=await ev(f)}catch(e){r='ERR '+e.message.slice(0,200)}let v=false;try{v=!!c(r)}catch{}v?ok++:no++;console.log((v?'ok   ':'HATA ')+n+(v?'':' '+JSON.stringify(r)))};
await ev(async()=>{const g=document.querySelector('#webGate');if(g)g.hidden=true;achCheck=()=>{};closeAll();settings.accent='cam';applyTheme();applyAccent();window.W=ms=>new Promise(r=>setTimeout(r,ms));
 window.btn=t=>[...$$('#overlay .layer:last-child button')].find(x=>x.textContent.trim()===t);
 window.pay=async cf=>{const c=document.createElement('canvas');c.width=90;c.height=160;c.getContext('2d').fillRect(0,0,90,160);const im=await loadImg(c.toDataURL('image/jpeg'));
  S.cmp={kind:'story',filter:0,ar:'1/1',slides:[],fx:'zoom',music:'lofi',text:'',bg:0,options:['',''],mode:'slides',img:im,src:null,cf};drawComposer();await W(500);await publishComposer();await W(900);closeAll()};
 window.ac=async i=>{closeAll();await arsSheet();await W(200);$$('[data-arso]')[i].click();await W(200)};
 await pay(true);await pay(false)});
await T('arşiv yakın arkadaş hikâyesini işaretler',async()=>(await K62.list('arsiv')).map(x=>x.cf||0).join(),r=>r==='0,1');
await T('arşivde "Yakın arkadaşlar" yazar, ötekinde yazmaz',async()=>{const o=[];for(const i of[0,1]){await ac(i);o.push(/Yakın arkadaşlar/.test($('.arsv-top').innerText))}return o.join()},r=>r==='false,true');
await T('yeniden paylaşınca yalnızca yakın arkadaşlar açık gelir',async()=>{const o=[];for(const i of[0,1]){await ac(i);$('#arsR').click();await W(500);o.push(!!S.cmp.cf,$('#cCf').getAttribute('aria-pressed'));S.cmp.img=null;closeAll()}return o.join()},r=>r==='false,false,true,true');
await T('öne çıkarırken sorar, Vazgeç eklemez',async()=>{await ac(1);$('#arsH').click();await W(300);const a=/yalnızca yakın arkadaşların görmüştü/.test($('#overlay').innerText);btn('Vazgeç').click();await W(300);const c=/Herkes görebilsin mi/.test($('#overlay').innerText);return[a,c,!!$('#arsH')].join()},r=>r==='true,false,true');
await T('onaylayınca öne çıkarma penceresi açılır',async()=>{const n=$$('#overlay .layer').length;$('#arsH').click();await W(300);btn('Öne çıkar').click();await W(3200);return $$('#overlay .layer').length>n},r=>r);
await T('herkese açık hikâyede sormaz',async()=>{await ac(0);$('#arsH').click();await W(500);const a=/Herkes görebilsin mi/.test($('#overlay').innerText);closeAll();return a},r=>r===false);
errors.length?no++:ok++;console.log(errors.length?'HATA sayfa hatası '+JSON.stringify(errors.slice(0,4)):'ok   sayfa hatası yok');console.log(ok+' geçti, '+no+' kaldı');await b.close();process.exit(no?1:0)})();
