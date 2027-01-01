const U=require('../../uclu/oyun.js');let mx=0,mr=0,ro={},t0=Date.now();
for(let g=0;g<3&&Date.now()-t0<45000;g++){const G=U.yeni();let s=g*7+1;const rnd=()=>(s=s*16807%2147483647)/2147483647;const E=[];if(!g)console.log('ilk hamle',U.yasal(G,0).length,U.yasal(G,1).length,U.yasal(G,2).length);
 while(!G.over&&G.n<400&&Date.now()-t0<(g+1)*15000){const p=G.t,L=U.yasal(G,p);let a=Date.now(),m=rnd()<(G.n<6?.9:.06)?L[rnd()*L.length|0]:U.enIyi(G,p).m;mx=Math.max(mx,Date.now()-a);if(G.n%4===0){a=Date.now();const r=U.rozet(G,p,m);mr=Math.max(mr,Date.now()-a);ro[r]=(ro[r]||0)+1;if(r==='br')E.push('!!'+G.n)}if(!U.oyna(G,p,m))throw'yasadışı';G.ev.forEach(e=>E.push(G.n+':'+e.join()))}
 console.log(g,'hamle',G.n,'bitti',G.over,'kazanan',G.win,'canlı',G.al.join(),E.join(' '))}
console.log('bot en uzun',mx,'rozet en uzun',mr,ro);
