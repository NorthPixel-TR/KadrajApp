/* Kadraj'ın hamle rozetleri (app.js ile aynı çizim) */
const RVC={br:["Muhteşem","#18a8a2","!!","#107571"],gr:["Harika","#7296ba","!","#4f6982"],tu:["Tuzaklı","#9a63d6","!?","#683f96"],be:["En iyi","#7eb048","","#587b32"],ex:["Mükemmel","#7eb048","","#587b32"],go:["İyi","#73915f","","#506542"],bk:["Kitap","#a28466","","#715c47"],
 in:["Hatalı","#f5c32d","?!","#ab881f"],mi:["Hata","#ff9f52","?","#b26f39"],ms:["Kaçırılan","#ff7369","","#b25049"],mw:["Kaçan galibiyet","#d7aa14","","#96760e"],bl:["Büyük hata","#c63030","??","#8a2121"],fo:["Zorunlu","#96ae8a","","#697960"]};
const RV_GLY={be:'<path d="M12 4.3l2.25 4.95 5.4.6-4.05 3.65 1.15 5.3L12 16.1l-4.75 2.7 1.15-5.3L4.35 9.85l5.4-.6z"/>',
 ex:'<path d="M5.5 10.9h2.7v7H5.5zM9.3 11.4l2.6-5.6c.2-.5.7-.7 1.2-.5.9.3 1.4 1.1 1.2 2l-.5 2.7h3.5c1.1 0 1.8 1 1.5 2l-1.2 4.4c-.2.9-1 1.5-1.9 1.5H9.3z"/>',
 go:'<path d="M5.4 12.6l2-2.1 3 2.9 6.2-6.4 2.1 2-8.2 8.6z"/>',
 bk:'<path d="M4.6 7.1c2.4-.9 4.7-.7 6.8.7v9.9c-2.1-1.4-4.4-1.6-6.8-.7zM19.4 7.1c-2.4-.9-4.7-.7-6.8.7v9.9c2.1-1.4 4.4-1.6 6.8-.7z"/>',
 ms:'<path d="M7.9 5.9L12 10l4.1-4.1 2 2L14 12l4.1 4.1-2 2L12 14l-4.1 4.1-2-2L10 12 5.9 7.9z"/>',
 mw:'<path d="M5.8 10.4h12.4v3.3H5.8z"/>',
 fo:'<path d="M4.8 10h6.7V6l7.7 6-7.7 6v-4H4.8z"/>'};
function rvIcon(c,cls){const d=RVC[c];if(!d)return"";const t=d[2];
 const ex=x=>`<path d="M${x-1.65} 5h3.3l-.3 9h-2.7zM${x-1.45} 15.7h2.9v2.9h-2.9z"/>`;
 const qu=x=>`<path d="M${x-3} 8.7C${x-2.6} 6.8 ${x-1.4} 5.8 ${x+.1} 5.8c1.8 0 3 1.1 3 2.7 0 1.5-.8 2.3-1.7 3-.9.7-1.3 1.2-1.3 2.1v.9" fill="none" stroke-width="2.6" stroke-linejoin="miter"/><path d="M${x-1.05} 16.1h2.2v2.2h-2.2z"/>`;
 const T={"!!":ex(9)+ex(15),"!":ex(12),"?":qu(12),"??":qu(7.5)+qu(16.4),"?!":qu(8.6)+ex(16.4),"!?":ex(7.4)+qu(15.3)};
 const g=t?T[t]||"":RV_GLY[c]||"",k=/\?/.test(t)&&t.length>1?.85:.93;
 return`<svg class="rvi ${cls||""}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.8" r="11" fill="#000" opacity=".26"/><circle cx="12" cy="11.6" r="11.2" fill="${d[1]}"/><g transform="translate(12 11.5) scale(${k}) translate(-12 -11.8)" stroke-width=".7" stroke-linejoin="round"><g transform="translate(0 .75)" fill="${d[3]}" stroke="${d[3]}">${g}</g><g fill="#fff" stroke="#fff">${g}</g></g></svg>`}
const OV_AD={br:["Muhteşem!",146],gr:["Harika!",118],tu:["Tuzaklı!",128]};
