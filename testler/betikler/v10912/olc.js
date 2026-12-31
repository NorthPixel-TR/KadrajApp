/* 10.9.12: art arda atılan mesajların telefon bildirimi. node olc.js <genişlik> [sunucu ms] */
const {open}=require('../m70/lib.js');const W=+process.argv[2]||600,MS=+process.argv[3]||1200;
(async()=>{const {b,p,errors}=await open(W,900,{ui:'klasik'});const ev=(f,a)=>p.evaluate(f,a);
const r=await ev(async MS=>{document.querySelector('#webGate')?.remove();achCheck=()=>{};closeAll();const zz=ms=>new Promise(r=>setTimeout(r,ms));
 const u=Object.keys(S.profiles).find(x=>x!==S.uid&&!BOT[x]&&!x.startsWith('bot'))||'u_kisi';if(!S.profiles[u])S.profiles[u]={uid:u,username:'kisi',name:'Kişi',following:{},createdAt:1};
 const key='u:'+u;go('chat',{key});await zz(500);KP.can=()=>true;const G=[];KP.send=async(l,d)=>{G.push([d.body,d.mid,Date.now()])};
 let q=Promise.resolve();for(const n of['set','update','merge']){const f=DB[n].bind(DB);DB[n]=function(yol,...a){if(!String(yol).startsWith('chats/'))return f(yol,...a);const z=q.then(()=>zz(MS));q=z;return z.then(()=>f(yol,...a))}}
 const T={};for(let i=11;i>0;i--){T[i]=Date.now();sendMessage(key,{text:String(i)});await zz(1000)}
 const son=Date.now();while(G.length<11&&Date.now()-son<22000)await zz(300);await q;await zz(400);
 const ad={};for(const m of S.msgs)ad[m.id]=m.text;return{n:G.length,g:G.map(x=>[x[0],((x[2]-T[x[0]])/1000).toFixed(1),ad[x[1]]===x[0]])}},MS);
console.log(MS+' ms:',r.n+'/11 bildirim',r.g.map(x=>x[0]+':'+x[1]+'sn'+(x[2]?'':' (yanlış mesaj)')).join(' '),errors.length?errors:'');await b.close()})();
