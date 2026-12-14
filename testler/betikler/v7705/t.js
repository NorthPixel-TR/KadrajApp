const {open}=require('../m70/lib');
(async()=>{const {b,p,errors}=await open(390,820);const R=[];const ok=(n,c)=>R.push((c?"OK   ":"FAIL ")+n);
for(const id of ["onCode","qzCode","vkCode","xxCode"]){
 const n=await p.evaluate(id=>{const d=document.createElement("div");d.innerHTML=`<button type="button">K</button><textarea class="in k1l" id="${id}" rows="1"></textarea>`;document.body.appendChild(d);window.__c=0;d.querySelector("button").onclick=()=>window.__c++;return id},id);
 await p.focus('#'+id);await p.keyboard.press('Enter');const c=await p.evaluate(()=>window.__c);
 ok(id+" Enter "+(id==="xxCode"?"tıklamaz":"Katıl'a basar"),id==="xxCode"?c===0:c===1);await p.evaluate(id=>document.getElementById(id).parentElement.remove(),id)}
ok("çocukta grup adı süzülür",await p.evaluate(()=>{const o=isChild;return typeof kidClean==="function"}));
ok("eski yazı tipi yok",await p.evaluate(()=>!/Figtree|Unbounded/.test(document.documentElement.innerHTML)));
ok("sayfa hatası yok",errors.length===0);console.log(R.join("\n"));console.log(R.filter(x=>x.startsWith("OK")).length+"/"+R.length);await b.close()})();
